"""Golden cho `bom::xuat` của bản Rust (Task 26).

  python3 rust/parity/gen/tao_golden_xuat_bom.py   (từ gốc repo)

Ghi rust/app/tests/fixtures/bom_xuat/: `ca.json` (đầu vào đầy đủ từng ca: dòng, kq, kq_script,
dòng thêm, tóm tắt, tên đầu vào → tên file hoặc lỗi) và `py/<tên file>` do app.bom.xuat.ghi
của Python ghi. Test Rust ghi lại từ đúng đầu vào đó rồi so bằng so_xlsx (0 khác).
Danh mục: tests/bom_helpers.mo_db_danh_muc; dòng đọc bằng doc.doc_chu, kq của khop_bom.
"""
import copy
import json
import pathlib
import shutil
import sys
import tempfile
from dataclasses import asdict
from datetime import date

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))
sys.path.insert(0, str(GOC / "tests"))

from app import export  # noqa: E402
from app.bom import doc, kho, khop, xuat  # noqa: E402
from bom_helpers import mo_db_danh_muc  # noqa: E402

FX = GOC / "rust" / "app" / "tests" / "fixtures" / "bom_xuat"
HOM_NAY = date(2026, 10, 3)

BOM_X = ("MCB 3P 20A 6kA\t\t16\nMCCB 3P 175A 30kA\t\t2\nContactor 3P 25A\t\t4\nCông tơ 3P\t\t1\n"
         "MCB 1P 20A 6kA\tNXB-63 1P C20 6kA\t1478\nĐèn báo pha\t\t2\nRCBO 1P+N 25A 30mA 6kA\t\t3")
BOM_NHOM = ("TỦ ĐIỆN MSB\nMCCB 3P 250A 36kA\tNXM-250S/3300\t1\nShunt trip\tSHT-M3\t1\n"
            "=WEBSERVICE(\"https://x/?\"&S2)\t=1+1\t2\n#N/A\t\t1\nTỦ ĐIỆN ĐIỀU KHIỂN TỤ BÙ\n"
            "Bộ điều khiển tụ bù 6 cấp\t\t1\nBiến dòng 500/5A\t  có khoảng trắng  \t3,5\nMCB 1P 16A\t\t")


def main():
    tmp = pathlib.Path(tempfile.mkdtemp())
    if (FX / "py").exists():
        shutil.rmtree(FX / "py")
    (FX / "py").mkdir(parents=True)
    goc = export.OUT_DIR
    export.OUT_DIR = FX / "py"
    try:
        conn = mo_db_danh_muc(tmp)
        dm = khop.DanhMuc.tu_db(conn)
        bh = khop.BaiHoc.tu_ds(kho.danh_sach(conn, "da_duyet"))

        def I(model):  # noqa: E743
            return next(p.sku_id for p in dm.ds if p.model == model)

        def khop_chu(text):
            d = doc.doc_chu(text)
            return d, khop.khop_bom(d, dm, bh)

        ds = []

        def ca(ten, d, kq, kq_script, them, tom_tat, ten_dau_vao):
            c = {"ten": ten, "dong": [asdict(x) for x in d], "kq": [asdict(k) for k in kq],
                 "kq_script": [asdict(k) for k in kq_script],
                 "them": [[s, asdict(k), sl] for s, k, sl in them], "tom_tat": tom_tat, "ten_dau_vao": ten_dau_vao}
            try:
                c["ra"] = xuat.ghi(d, kq, them, kq_script, dm, tom_tat, ten_dau_vao, HOM_NAY)
            except Exception as e:  # noqa: BLE001
                c["loi"] = f"{type(e).__name__}: {e}"
            ds.append(c)

        d, kq = khop_chu(BOM_X)
        tt = {"Đầu vào": "testbaogia.xlsx", "Trạng thái Claude": "bo_qua"}
        ca("co_ban", d, kq, kq, [], tt, "testbaogia.xlsx")
        ca("trung_ten", d, kq, kq, [], tt, "testbaogia.xlsx")

        sua = copy.deepcopy(kq)
        sua[1].sku_id, sua[1].nguon, sua[1].ly_do, sua[1].trang_thai = I("MK1-250L 3P 200A"), "claude_sua", "cố định", \
            "Claude đổi"
        sua[2].ghi_chu.append("Claude không chấm")
        sua[3].phuong_an = [I("MB1-63 3P C20"), 999999, I("MS-63RA1")]
        sua[3].sku_id, sua[3].trang_thai, sua[3].muc, sua[3].nguon, sua[3].ly_do = None, "Không có mã", "khong", \
            "claude_sua", "không bán công tơ"
        sua[4].ly_do = "giữ"
        sua[6].muc = "la"
        them = [(3, khop.KetQua(stt=3, sku_id=I("MD-22 AC220V Yellow"), trang_thai="Claude thêm", muc="chac",
                                ghi_chu=["thiếu đèn"], nguon="claude_them", ly_do="thiếu đèn"), 2),
                (3, khop.KetQua(stt=3, sku_id=I("MS-63RA1"), trang_thai="Claude thêm", muc="chac",
                                nguon="claude_them", ly_do=""), 2.5),
                (1, khop.KetQua(stt=1, sku_id=I("MK1-250L 3P 200A"), trang_thai="Claude thêm", muc="kiem",
                                nguon="claude_them"), 1e-3),
                (99, khop.KetQua(stt=99, sku_id=I("MS-63RA1"), trang_thai="Claude thêm", nguon="claude_them"), 1)]
        tt2 = {"Lần chạy": "#7", "Đầu vào": "Báo giá Khách Ẩn (v2).xlsx", "Thời điểm": "03/10/2026 09:15",
               "Model + effort": "sonnet / medium", "Số dòng": 7, "Điểm": 86, "Nhận xét của Claude": "=HYPERLINK(\"x\")",
               "Chi phí ước tính": "0.0123 USD", "Lỗi khi chấm": "Lô 2 (3 dòng) không chấm được: quá giờ\nx"}
        ca("claude_sua_them", d, sua, kq, them, tt2, "Báo giá Khách Ẩn (v2).xlsx")

        d2, kq2 = khop_chu(BOM_NHOM)
        ca("nhom_va_chu_dau_bang", d2, kq2, kq2, [(1, khop.KetQua(stt=1, sku_id=I("MS-63RA1"), nguon="claude_them",
                                                                    trang_thai="Claude thêm", muc="chac"), 3)],
           {"Đầu vào": "Dán chữ", "Điểm": "—"}, None)
        ca("rong", [], [], [], [], {}, "x" * 60 + ".pdf")
        d3, kq3 = khop_chu("MCB 3P 20A 6kA\t\t2\nCông tơ\u0001 3P\t\t1")
        ca("ky_tu_cam", d3, kq3, kq3, [], tt, "loi.csv")
        ca("ky_tu_cam_tom_tat", d, kq, kq, [], {"Nhận xét": "a\u0001b"}, "loi2.csv")
        conn.close()
    finally:
        export.OUT_DIR = goc
        shutil.rmtree(tmp, ignore_errors=True)
    (FX / "ca.json").write_text(json.dumps(ds, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print([(c["ten"], c.get("ra") or c.get("loi")) for c in ds])
    print(sorted(p.name for p in (FX / "py").iterdir()))


if __name__ == "__main__":
    main()
