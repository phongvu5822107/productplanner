"""Mẫu phòng ban giả cho lệnh `lam-sach-mau` + kết quả của bản Python (test lam_sach_khop_python).

    python3 rust/parity/gen/tao_lam_sach_mau.py

Ghi vào rust/app/tests/fixtures/lam_sach/:
  vao/trinh_chieu.xlsx, vao/trinh_ky.xlsx   mẫu "như phòng ban gửi": dữ liệu mẫu trong mọi dòng,
      cột Tên hàng là VLOOKUP sang '[1]Bán hàng 2026', dòng tiêu đề phiếu có số phiếu / ngày /
      người — rồi đổi sang kiểu Excel lưu: chuỗi dùng chung (có chữ nhiều định dạng + phiên
      âm), công thức chia sẻ, phần liên kết ngoài, calcChain.
  vao/trinh_ky_con_lien_ket.xlsx           như trên + một ô ngoài vùng dữ liệu còn trỏ '[1]…'.
  py/trinh_chieu.xlsx, py/trinh_ky.xlsx      scripts/lam_sach_mau_dat_hang.py làm sạch hai mẫu.
  loi.json                                  câu SystemExit của bản Python với mẫu còn liên kết.

Chạy từ gốc repo. Không đụng app/dat_hang/mau/ (chỉ đọc làm khung).
"""
import io
import json
import pathlib
import re
import sys
import zipfile
from xml.sax.saxutils import escape

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))
sys.path.insert(0, str(GOC / "scripts"))

import openpyxl  # noqa: E402
from openpyxl.formula.translate import Translator  # noqa: E402
from openpyxl.utils import get_column_letter as L  # noqa: E402

import lam_sach_mau_dat_hang as LS  # noqa: E402
from app.dat_hang import xuat as X  # noqa: E402

OUT = GOC / "rust" / "app" / "tests" / "fixtures" / "lam_sach"
NS_R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
CT_SST = "application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"
CT_EXT = "application/vnd.openxmlformats-officedocument.spreadsheetml.externalLink+xml"
CT_CALC = "application/vnd.openxmlformats-officedocument.spreadsheetml.calcChain+xml"


def dien(loai, con_lien_ket=False):
    """Mẫu sạch của repo → workbook openpyxl có dữ liệu mẫu như phòng ban để lại."""
    bc = X.BO_CUC[loai]
    wb = openpyxl.load_workbook(X.MAU_DIR / bc["file"])
    ws = wb.worksheets[0]
    cot = X.cot_theo_tieu_de(ws, bc["hdr"])
    for c in range(1, ws.max_column + 1):
        t = X._chuan(ws.cell(bc["tieu_de_phieu"], c).value)
        if t.startswith("số phiếu"):
            ws.cell(bc["tieu_de_phieu"], c).value = "Số phiếu : 0123/DNMH-PP"
        elif t.startswith("ngày đề nghị"):
            ws.cell(bc["tieu_de_phieu"], c).value = "Ngày đề nghị : 05/10/2026"
        elif t.startswith("người đề nghị"):
            ws.cell(bc["tieu_de_phieu"], c).value = "Người đề nghị: Trần Văn A"
    cong_thuc = {c for c in range(1, ws.max_column + 1)
                 if isinstance(ws.cell(bc["dau"], c).value, str) and ws.cell(bc["dau"], c).value.startswith("=")}
    gia = {"stt": lambda i: i + 1, "ma": lambda i: f"MA-{i:03d}", "sku": lambda i: "SKU",
           "hang": lambda i: "TENGEN" if i % 2 else "MEGMEET", "dvt": lambda i: "Cái",
           "sl_de_nghi": lambda i: 10 + i, "ton": lambda i: i * 3, "dang_vc": lambda i: 5,
           "da_dat_sx": lambda i: None, "giu": lambda i: i % 4, "du_kien_ban": lambda i: 12.5 + i,
           "kd_de_xuat": lambda i: 10 + i, "ly_do_kd": lambda i: f"  Theo plan {i}  ",
           "stock_khach": lambda i: "Stock"}
    for i, r in enumerate(range(bc["dau"], bc["dau"] + bc["so_mau"])):
        for khoa, f in gia.items():
            c = cot.get(khoa)
            if c and c not in cong_thuc:
                ws.cell(r, c).value = f(i)
        for j, c in enumerate(cot["ban"]):
            ws.cell(r, c).value = (i + j) % 7
        ma = L(cot["ma"])
        ws.cell(r, cot["ten"]).value = f"=VLOOKUP({ma}{r},'[1]Bán hàng 2026'!$A:$C,2,0)"
    if con_lien_ket:
        ws.cell(1, ws.max_column + 2).value = "='[1]Bán hàng 2026'!$B$2&\" (giá tham khảo)\""
    return wb


def kieu_excel(b):
    """Gói openpyxl → gói như Excel lưu: sharedStrings, công thức chia sẻ, liên kết ngoài,
    calcChain. Sửa bằng regex trên XML rất đều của openpyxl."""
    zi = zipfile.ZipFile(io.BytesIO(b))
    goi = {n: zi.read(n) for n in zi.namelist()}
    ws = goi["xl/worksheets/sheet1.xml"].decode("utf-8")

    sst, chi_so = [], {}

    def sang_sst(m):
        chu = m.group(3)
        if chu not in chi_so:
            chi_so[chu] = len(sst)
            sst.append(chu)
        return f'<c {m.group(1)}t="s"{m.group(2)}><v>{chi_so[chu]}</v></c>'
    ws = re.sub(r'<c ([^>]*?)t="inlineStr"([^>]*)><is><t(?: xml:space="preserve")?>(.*?)</t></is></c>', sang_sst, ws)

    # Công thức: gom dải liền nhau trong một cột mà dòng sau là bản dịch của dòng đầu.
    o_f = [(m.group(1), int(m.group(2)), m.group(3))
           for m in re.finditer(r'<c r="([A-Z]+)(\d+)"[^>]*><f>(.*?)</f>', ws)]
    theo_cot = {}
    for c, r, f in o_f:
        theo_cot.setdefault(c, []).append((r, f))
    dai = []
    for c, ds in theo_cot.items():
        ds.sort()
        i = 0
        while i < len(ds):
            r0, f0 = ds[i]
            j = i
            while j + 1 < len(ds) and ds[j + 1][0] == ds[j][0] + 1:
                dich = Translator("=" + f0.replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">"),
                                  origin=f"{c}{r0}").translate_formula(f"{c}{ds[j + 1][0]}")[1:]
                if escape(dich) != ds[j + 1][1]:
                    break
                j += 1
            if j > i:
                dai.append((c, r0, ds[j][0]))
            i = j + 1
    calc = [f"{c}{r}" for c, r, _ in o_f]
    for si, (c, r0, r1) in enumerate(dai):
        ws = re.sub(rf'(<c r="{c}{r0}"[^>]*>)<f>(.*?)</f>',
                    lambda m: f'{m.group(1)}<f t="shared" ref="{c}{r0}:{c}{r1}" si="{si}">{m.group(2)}</f>', ws, count=1)
        for r in range(r0 + 1, r1 + 1):
            ws = re.sub(rf'(<c r="{c}{r}"[^>]*>)<f>.*?</f>', lambda m: f'{m.group(1)}<f t="shared" si="{si}"/>', ws, count=1)
    goi["xl/worksheets/sheet1.xml"] = ws.encode("utf-8")

    # sharedStrings: chuỗi thường; chuỗi số phiếu thành chữ nhiều định dạng + một phiên âm (bỏ khi đọc).
    def si(chu):
        if chu.startswith("Số phiếu"):
            dau, _, sau = chu.partition(" : ")
            return (f'<si><r><rPr><b/></rPr><t>{dau}</t></r><r><t xml:space="preserve"> : {sau}</t></r>'
                    f'<rPh sb="0" eb="1"><t>ソ</t></rPh></si>')
        sp = ' xml:space="preserve"' if chu != chu.strip() else ""
        return f"<si><t{sp}>{chu}</t></si>"
    goi["xl/sharedStrings.xml"] = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        f'<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="{len(sst)}" '
        f'uniqueCount="{len(sst)}">' + "".join(si(s) for s in sst) + "</sst>").encode("utf-8")
    goi["xl/externalLinks/externalLink1.xml"] = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<externalLink xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
        f'xmlns:r="{NS_R}"><externalBook r:id="rId1"><sheetNames><sheetName val="Bán hàng 2026"/>'
        '</sheetNames><sheetDataSet><sheetData sheetId="0"/></sheetDataSet></externalBook></externalLink>').encode("utf-8")
    goi["xl/externalLinks/_rels/externalLink1.xml.rels"] = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        f'<Relationship Id="rId1" Type="{REL}/externalLinkPath" '
        'Target="file:///D:\\BU\\B%C3%A1n%20h%C3%A0ng%202026.xlsx" TargetMode="External"/></Relationships>').encode("utf-8")
    goi["xl/calcChain.xml"] = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<calcChain xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        + "".join(f'<c r="{o}" i="1"/>' for o in calc) + "</calcChain>").encode("utf-8")
    rels = goi["xl/_rels/workbook.xml.rels"].decode("utf-8")
    rels = rels.replace("</Relationships>",
                        f'<Relationship Id="rId91" Type="{REL}/sharedStrings" Target="sharedStrings.xml"/>'
                        f'<Relationship Id="rId92" Type="{REL}/externalLink" Target="externalLinks/externalLink1.xml"/>'
                        f'<Relationship Id="rId93" Type="{REL}/calcChain" Target="calcChain.xml"/></Relationships>')
    goi["xl/_rels/workbook.xml.rels"] = rels.encode("utf-8")
    wbx = goi["xl/workbook.xml"].decode("utf-8")
    assert "</sheets>" in wbx
    wbx = wbx.replace("</sheets>", f'</sheets><externalReferences><externalReference xmlns:r="{NS_R}" '
                                   'r:id="rId92"/></externalReferences>', 1)
    goi["xl/workbook.xml"] = wbx.encode("utf-8")
    ct = goi["[Content_Types].xml"].decode("utf-8")
    ct = ct.replace("</Types>", f'<Override PartName="/xl/sharedStrings.xml" ContentType="{CT_SST}"/>'
                                f'<Override PartName="/xl/externalLinks/externalLink1.xml" ContentType="{CT_EXT}"/>'
                                f'<Override PartName="/xl/calcChain.xml" ContentType="{CT_CALC}"/></Types>')
    goi["[Content_Types].xml"] = ct.encode("utf-8")
    ra = io.BytesIO()
    with zipfile.ZipFile(ra, "w", zipfile.ZIP_DEFLATED) as zo:
        for n in ["[Content_Types].xml"] + [n for n in goi if n != "[Content_Types].xml"]:
            zo.writestr(n, goi[n])
    return ra.getvalue(), len(sst), len(dai)


def luu(wb, dich):
    b = io.BytesIO()
    wb.save(b)
    du_lieu, n_sst, n_dai = kieu_excel(b.getvalue())
    dich.write_bytes(du_lieu)
    # Kiểm lại: openpyxl đọc được, có liên kết ngoài, có công thức dịch từ dải chia sẻ.
    kt = openpyxl.load_workbook(dich)
    assert len(kt._external_links) == 1, dich
    return n_sst, n_dai


def main():
    (OUT / "vao").mkdir(parents=True, exist_ok=True)
    (OUT / "py").mkdir(parents=True, exist_ok=True)
    LS.MAU_DIR = OUT / "py"          # bản Python ghi kết quả vào fixture, không vào app/dat_hang/mau
    for loai in ("trinh_chieu", "trinh_ky"):
        vao = OUT / "vao" / f"{loai}.xlsx"
        n_sst, n_dai = luu(dien(loai), vao)
        dich = LS.lam_sach(str(vao), loai)
        print(f"{loai}: {n_sst} chuỗi dùng chung, {n_dai} dải công thức chia sẻ → {dich.relative_to(GOC)}")
    vao = OUT / "vao" / "trinh_ky_con_lien_ket.xlsx"
    luu(dien("trinh_ky", con_lien_ket=True), vao)
    try:
        LS.lam_sach(str(vao), "trinh_ky")
        raise AssertionError("mẫu còn liên kết phải bị từ chối")
    except SystemExit as e:
        loi = str(e)
    (OUT / "loi.json").write_text(json.dumps({"file": "vao/trinh_ky_con_lien_ket.xlsx", "loai": "trinh_ky",
                                              "loi": loi}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("loi:", loi)


if __name__ == "__main__":
    main()
