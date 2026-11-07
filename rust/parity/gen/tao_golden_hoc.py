"""Golden cho `bom::hoc` / route bom_learn của bản Rust (Task 27).

  python3 rust/parity/gen/tao_golden_hoc.py   (từ gốc repo)

DB: danh mục mẫu (tests/bom_helpers.mo_db_danh_muc) + một lần chạy (CSV 3 dòng, tắt Claude, như
test_bom_them.TestHocTuExcel). Rồi một chuỗi lời gọi route (bom_learn với file Excel đã sửa —
sửa bằng openpyxl từ out_file của lần chạy, lưu ở tests/fixtures/bom_hoc/<ca>.xlsx — xen
bom_lesson_decide / bom_history_delete), mỗi lời gọi ghi trả lời + mã HTTP; cuối cùng bảng
bom.lessons (trừ giờ). Test Rust dựng lại đúng DB + lần chạy rồi gửi lại từng lời gọi theo thứ
tự. "{out_file}" trong payload = tên file kết quả của lần chạy bên đang thử (ngày chạy khác nhau).
"""
import base64
import io
import json
import pathlib
import shutil
import sys
import tempfile
import time
import zipfile

import openpyxl

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))
sys.path.insert(0, str(GOC / "tests"))

from app import api, export  # noqa: E402
from app.bom import chay  # noqa: E402
from bom_helpers import mo_db_danh_muc  # noqa: E402

FX = GOC / "rust" / "app" / "tests" / "fixtures" / "bom_hoc"
CSV = "Tên,SL\nMCB 3P 20A 6kA,4\nCông tơ 3P,1\nMCB 1P 40A 6kA,10\n"


def b64(b):
    return base64.b64encode(b).decode()


def main():
    tmp = pathlib.Path(tempfile.mkdtemp())
    if FX.exists():
        shutil.rmtree(FX)
    FX.mkdir(parents=True)
    goc_out = export.OUT_DIR
    export.OUT_DIR = tmp / "outputs"
    try:
        conn = mo_db_danh_muc(tmp)
        r, code = api.handle(conn, "bom_start", {"ten_file": "bom.csv", "du_lieu_b64": b64(CSV.encode()),
                                                 "dung_claude": False, "cham_toan_bo": False, "model": "sonnet",
                                                 "effort": "medium"})
        assert code == 200, r
        het = time.monotonic() + 30
        while (t := api.handle(conn, "bom_status", {})[0])["buoc"] not in ("xong", "loi", "huy"):
            assert time.monotonic() < het, t
            time.sleep(0.05)
        assert t["buoc"] == "xong", t
        out_file = t["ket_qua"]["out_file"]
        goc = export.OUT_DIR / out_file

        def sua(ten, doi=None, stt=None, bo_lan_chay=False, lan_chay=None, them=(), tieu_de=None, xoa_tom_tat=False,
                bom_rong=False, ngan=False):
            """Bản sửa của out_file → fixtures/bom_hoc/<ten>.xlsx; trả tên file fixture."""
            wb = openpyxl.load_workbook(goc)
            ws = wb["BOM"]
            for r in range(2, ws.max_row + 1):
                v = ws.cell(r, 1).value
                if doi and v in doi:
                    ws.cell(r, 7).value = doi[v]
                if stt and v in stt:
                    ws.cell(r, 1).value = stt[v]
            for hang in them:
                ws.append(list(hang))
            if tieu_de:
                ws.cell(1, tieu_de[0]).value = tieu_de[1]
            tt = wb["Tóm tắt"]
            for i in range(1, tt.max_row + 1):
                if tt.cell(i, 1).value == "Lần chạy":
                    if bo_lan_chay:
                        tt.cell(i, 2).value = None
                    elif lan_chay is not None:
                        tt.cell(i, 2).value = lan_chay
            if xoa_tom_tat:
                del wb["Tóm tắt"]
            if bom_rong:
                del wb["BOM"]
                wb.create_sheet("BOM", 0)
            if ngan:
                del wb["BOM"]
                m = wb.create_sheet("BOM", 0)
                m.append([c.value for c in openpyxl.load_workbook(goc)["BOM"][1]])
                m.append([1, "x", "", "", "", 4])
            f = io.BytesIO()
            wb.save(f)
            (FX / f"{ten}.xlsx").write_bytes(f.getvalue())
            return f"{ten}.xlsx"

        def va_xml(ten, cu, moi):
            """Sửa thẳng XML sheet BOM của fixture (openpyxl ghi 1.0 thành "1" — muốn ô số thực thật)."""
            f = FX / ten
            z = zipfile.ZipFile(f)
            phan = {n: z.read(n) for n in z.namelist()}
            z.close()
            x = phan["xl/worksheets/sheet1.xml"].decode()
            assert x.count(cu) == 1, cu
            phan["xl/worksheets/sheet1.xml"] = x.replace(cu, moi).encode()
            with zipfile.ZipFile(f, "w", zipfile.ZIP_DEFLATED) as z:
                for n, b in phan.items():
                    z.writestr(n, b)
            return ten

        ds = []

        def goi(ten, route, payload, file=None):
            p = dict(payload)
            if file:
                p["du_lieu_b64"] = b64((FX / file).read_bytes())
            p = json.loads(json.dumps(p).replace("{out_file}", out_file))
            ra, ma = api.handle(conn, route, p)
            ds.append({"ten": ten, "route": route, "payload": payload, "file": file, "ra": ra, "ma": ma})
            return ra

        f1 = sua("doi_ma", doi={1: "MB1-63 3P C32", 2: "KHONG-CO-MA", 3: "MB1-63 1P C40"})
        goi("đổi mã → bài ghi_nho chờ duyệt", "bom_learn", {"ten_file": "da sua.xlsx"}, f1)
        goi("học lại cùng file → tăng số lần", "bom_learn", {"ten_file": "da sua.xlsx"}, f1)
        f3 = sua("chu_thuong", doi={1: " mb1-63 3p c32 ", 2: "mb1-63 1p c20"})
        goi("mã chữ thường + khoảng trắng; dòng không mã → bài mới", "bom_learn", {"ten_file": "x.xlsx"}, f3)
        cho = [b for b in api.handle(conn, "bom_lessons", {"status": "cho_duyet"})[0]["items"]
               if b["khoa"] == "Công tơ 3P"]
        goi("bỏ bài Công tơ 3P", "bom_lesson_decide", {"id": cho[0]["id"], "duyet": False})
        goi("học lại bài đã bỏ → báo lỗi dòng", "bom_learn", {"ten_file": "x.xlsx"}, f3)
        f6 = sua("stt_float_chu", doi={1: "MB1-63 3P C25", 3: "MB1-63 1P C32"}, stt={1: 1.0, 3: " 3 "})
        goi("STT số thực / chữ có khoảng trắng", "bom_learn", {"ten_file": "x.xlsx"}, f6)
        f7 = sua("them_dong", them=[("3a", "đèn", None, None, None, 2, "MB1-63 3P C20"), (None, "x", None, None, None, 1,
                                                                                      "MB1-63 3P C20"),
                                    ("9", "lạ", None, None, None, 1, "MB1-63 3P C20"), ("1",)])
        goi("dòng thêm / STT trống / STT lạ / dòng ngắn bị bỏ qua", "bom_learn", {"ten_file": "x.xlsx"}, f7)
        f8 = sua("khong_lan_chay", doi={1: "MB1-63 3P C40"}, bo_lan_chay=True)
        goi("Tóm tắt không có Lần chạy → nhận theo tên file", "bom_learn", {"ten_file": "{out_file}"}, f8)
        goi("Tóm tắt không có Lần chạy, tên file lạ", "bom_learn", {"ten_file": "khac.xlsx"}, f8)
        goi("Tóm tắt không có Lần chạy, không tên file", "bom_learn", {}, f8)
        f9 = sua("lan_chay_so", doi={1: "MB1-63 3P C40"}, lan_chay=1)
        goi("Lần chạy là số", "bom_learn", {"ten_file": "x.xlsx"}, f9)
        f10 = sua("lan_chay_99", lan_chay="#99")
        goi("Lần chạy không có trong lịch sử", "bom_learn", {"ten_file": "x.xlsx"}, f10)
        f11 = sua("lan_chay_chu", lan_chay="lần đầu")
        goi("Lần chạy không có số → theo tên file", "bom_learn", {"ten_file": "{out_file}"}, f11)
        f12 = sua("tieu_de_doi", tieu_de=(7, "Mã TG"))
        goi("tiêu đề cột đã đổi", "bom_learn", {"ten_file": "x.xlsx"}, f12)
        f13 = sua("thieu_tom_tat", xoa_tom_tat=True)
        goi("thiếu sheet Tóm tắt", "bom_learn", {"ten_file": "x.xlsx"}, f13)
        f14 = sua("bom_rong", bom_rong=True)
        goi("sheet BOM rỗng", "bom_learn", {"ten_file": "x.xlsx"}, f14)
        f15 = sua("bom_ngan", ngan=True)
        goi("sheet BOM chỉ một dòng ngắn", "bom_learn", {"ten_file": "x.xlsx"}, f15)
        (FX / "khong_phai_xlsx.xlsx").write_bytes(b"abc")
        goi("không phải xlsx", "bom_learn", {"ten_file": "x.xlsx"}, "khong_phai_xlsx.xlsx")
        goi("base64 hỏng", "bom_learn", {"ten_file": "x.xlsx", "du_lieu_b64": "@@@"})
        goi("base64 rỗng", "bom_learn", {"ten_file": "x.xlsx", "du_lieu_b64": ""})
        goi("base64 là số", "bom_learn", {"ten_file": "x.xlsx", "du_lieu_b64": 5})
        goi("thiếu du_lieu_b64", "bom_learn", {"ten_file": "x.xlsx"})
        goi("tên file là số", "bom_learn", {"ten_file": 5}, f8)
        bai1 = [b for b in api.handle(conn, "bom_lessons", {"status": "cho_duyet"})[0]["items"]
                if b["khoa"] == "MCB 3P 20A 6kA"]
        goi("duyệt bài dòng 1", "bom_lesson_decide", {"id": bai1[0]["id"], "duyet": True})
        goi("học lại bài đã duyệt → da_co, không đếm", "bom_learn", {"ten_file": "x.xlsx"}, f1)
        f20 = sua("model_chu_thuong", doi={3: "md-22 ac220v yellow"})
        goi("model danh mục có chữ thường", "bom_learn", {"ten_file": "x.xlsx"}, f20)
        f21 = va_xml(sua("stt_so_thuc", doi={1: "MB1-63 1P C20"}), '<c r="A2" t="n"><v>1</v></c>',
                     '<c r="A2" t="n"><v>1.0</v></c>')
        goi("STT là số thực 1.0 thật trong XML", "bom_learn", {"ten_file": "x.xlsx"}, f21)
        f22 = sua("lan_chay_0", doi={1: "MB1-63 3P C40"}, lan_chay=0)
        goi("Lần chạy = 0 (sai) → theo tên file", "bom_learn", {"ten_file": "{out_file}"}, f22)
        goi("xoá lần chạy", "bom_history_delete", {"id": 1})
        goi("học sau khi xoá lần chạy", "bom_learn", {"ten_file": "x.xlsx"}, f1)
        bai = [{k: v for k, v in dict(r).items() if k not in ("created_at", "decided_at")}
               for r in conn.execute("SELECT * FROM bom.lessons WHERE id > 48 ORDER BY id")]
        conn.close()
    finally:
        chay.dung_khi_thoat()
        export.OUT_DIR = goc_out
        shutil.rmtree(tmp, ignore_errors=True)
    (FX / "golden.json").write_text(json.dumps({"csv": CSV, "goi": ds, "bai_hoc": bai}, ensure_ascii=False, indent=1)
                                    + "\n", encoding="utf-8")
    for x in ds:
        print(x["ma"], x["ten"], json.dumps(x["ra"], ensure_ascii=False)[:150])
    print(len(bai), "bài học mới")


if __name__ == "__main__":
    main()
