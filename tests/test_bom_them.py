"""Khung BOM — phần thêm: tắt Claude, bài học nhập tay, học từ Excel đã sửa, xoá lịch sử/bài học."""
import base64
import io
import json
import os
import shutil
import sys
import tempfile
import time
import unittest
from pathlib import Path

import openpyxl

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from app import api, export, ui_settings  # noqa: E402
from app.bom import chay, kho  # noqa: E402
from bom_helpers import mo_db_danh_muc  # noqa: E402

GIA = Path(__file__).resolve().parent / "fixtures" / "bom" / "claude_gia.py"
_ENV = ("PP_CLAUDE", "CLAUDE_GIA", "CLAUDE_GIA_ARGV", "CLAUDE_GIA_PID")
CSV = "Tên,SL\nMCB 3P 20A 6kA,4\nCông tơ 3P,1\nMCB 1P 40A 6kA,10\n"


def b64(b):
    return base64.b64encode(b).decode()


class Case(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp, True)
        self.conn = mo_db_danh_muc(self.tmp)
        self.addCleanup(self.conn.close)
        goc = export.OUT_DIR
        export.OUT_DIR = self.tmp / "outputs"
        self.addCleanup(setattr, export, "OUT_DIR", goc)
        cu = {k: os.environ.get(k) for k in _ENV}

        def tra():
            for k, v in cu.items():
                if v is None:
                    os.environ.pop(k, None)
                else:
                    os.environ[k] = v
        self.addCleanup(tra)
        self.addCleanup(lambda: (chay.huy(), chay.dung_khi_thoat()))
        os.environ["PP_CLAUDE"] = json.dumps([sys.executable, str(GIA)])
        os.environ["CLAUDE_GIA_ARGV"] = str(self.tmp / "argv.json")
        os.environ.pop("CLAUDE_GIA", None)

    def goi(self, name, p=None):
        return api.handle(self.conn, name, p or {})

    def bat_dau(self, **p):
        p = {"cham_toan_bo": False, "model": "sonnet", "effort": "medium", **p}
        return self.goi("bom_start", p)

    def cho(self, buoc=("xong", "loi", "huy"), han=30):
        het = time.monotonic() + han
        while time.monotonic() < het:
            t, _ = self.goi("bom_status")
            if t["buoc"] in buoc:
                return t
            time.sleep(0.05)
        self.fail(f"quá giờ chờ {buoc}: {t}")

    def id_(self, model):
        return self.conn.execute("SELECT sku_id FROM products WHERE model=?", (model,)).fetchone()[0]

    def chay_csv(self, **p):
        r, code = self.bat_dau(ten_file="bom.csv", du_lieu_b64=b64(CSV.encode()), **p)
        self.assertEqual(code, 200, r)
        t = self.cho()
        self.assertEqual(t["buoc"], "xong", t)
        return r["run_id"], t


class TestKhongDungClaude(Case):
    def test_setting_bat_tat_claude_la_bool(self):
        self.assertIs(ui_settings.validate("ui.bomClaude", False), False)
        with self.assertRaises(ValueError):
            ui_settings.validate("ui.bomClaude", "co")

    def test_tat_claude_khong_goi_claude_ke_ca_dong_chua_chac(self):
        _, t = self.chay_csv(dung_claude=False)
        self.assertEqual(t["ket_qua"]["claude_status"], "khong_dung")
        self.assertEqual(t["ket_qua"]["n_gui"], 0)
        self.assertFalse((self.tmp / "argv.json").exists())

    def test_tat_claude_thi_tu_choi_anh_pdf(self):
        r, code = self.bat_dau(ten_file="bom.png", du_lieu_b64=b64(b"\x89PNG"), dung_claude=False)
        self.assertEqual(code, 400)
        self.assertIn("bật Claude", r["error"])

    def test_tom_tat_ghi_so_lan_chay(self):
        run_id, t = self.chay_csv(dung_claude=False)
        tt = openpyxl.load_workbook(export.OUT_DIR / t["ket_qua"]["out_file"])["Tóm tắt"]
        hang = {tt.cell(i, 1).value: tt.cell(i, 2).value for i in range(1, tt.max_row + 1)}
        self.assertEqual(hang["Lần chạy"], f"#{run_id}")


class TestBaiHocTay(Case):
    def them(self, kind, khoa, gia_tri):
        return self.goi("bom_lesson_add", {"kind": kind, "khoa": khoa, "gia_tri": gia_tri})

    def test_them_ghi_nho_duyet_luon(self):
        sku = self.id_("MK1-250L 3P 200A")
        b, code = self.them("ghi_nho", "NXM-250S/3300 200A", sku)
        self.assertEqual(code, 200, b)
        self.assertEqual((b["status"], b["nguon"], b["ten_ma"]), ("da_duyet", "tay", "MK1-250L 3P 200A"))

    def test_trung_khoa_bai_dang_dung_thi_bai_cu_tat(self):
        cu = next(b for b in kho.danh_sach(self.conn, "da_duyet") if b["khoa"] == "Contactor.v")
        b, code = self.them("mac_dinh", "Contactor.v", 380)
        self.assertEqual(code, 200, b)
        self.assertEqual(b["thay_cho"], cu["id"])
        self.assertEqual(kho._mot(self.conn, cu["id"])["status"], "tat")

    def test_trung_ca_gia_tri_bai_da_bo_thi_bat_lai(self):
        r = kho.de_xuat(self.conn, "dong_nghia", "CB HỘP", "MCCB", "", [])
        kho.quyet(self.conn, r["id"], False)
        b, code = self.them("dong_nghia", "CB HỘP", "MCCB")
        self.assertEqual((code, b["id"], b["status"]), (200, r["id"], "da_duyet"))

    def test_gia_tri_sai_bi_tu_choi(self):
        for kind, khoa, gt in (("ghi_nho", "X", 999999), ("mac_dinh", "MCCB.a", "abc"),
                               ("giai_ma", r"^(\w+)+$", {"a": "$1"}), ("dong_nghia", " ", "MCCB"),
                               ("la", "x", 1)):
            with self.subTest(kind=kind):
                r, code = self.them(kind, khoa, gt)
                self.assertEqual(code, 400, r)

    def test_tim_ma_cho_o_ghi_nho(self):
        r, code = self.goi("bom_codes", {"q": "MK1-250L"})
        self.assertEqual(code, 200)
        self.assertEqual({x["model"] for x in r["items"]}, {"MK1-250L 3P 200A", "MK1-250L 3P 250A"})


class TestHocTuExcel(Case):
    def sua(self, out_file, doi):
        """Mở file kết quả, đổi cột Mã Tengen theo {stt: model}, trả bytes."""
        wb = openpyxl.load_workbook(export.OUT_DIR / out_file)
        ws = wb["BOM"]
        for r in range(2, ws.max_row + 1):
            if ws.cell(r, 1).value in doi:
                ws.cell(r, 7).value = doi[ws.cell(r, 1).value]
        f = io.BytesIO()
        wb.save(f)
        return f.getvalue()

    def test_dong_doi_ma_thanh_bai_ghi_nho_cho_duyet(self):
        run_id, t = self.chay_csv(dung_claude=False)
        du = self.sua(t["ket_qua"]["out_file"], {1: "MB1-63 3P C32", 2: "KHONG-CO-MA", 3: "MB1-63 1P C40"})
        r, code = self.goi("bom_learn", {"ten_file": "da sua.xlsx", "du_lieu_b64": b64(du)})
        self.assertEqual(code, 200, r)
        self.assertEqual(r["run_id"], run_id)
        self.assertEqual(r["n_de_xuat"], 1)                 # dòng 3 không đổi (vẫn là mã cũ)
        self.assertTrue(any("KHONG-CO-MA" in x for x in r["loi"]), r["loi"])
        (b,) = kho.danh_sach(self.conn, "cho_duyet")
        self.assertEqual((b["kind"], b["khoa"], b["gia_tri"], b["nguon"]),
                         ("ghi_nho", "MCB 3P 20A 6kA", self.id_("MB1-63 3P C32"), "tay"))
        self.assertEqual(b["bang_chung"], [{"run_id": run_id, "stt": 1}])

    def test_file_cu_khong_co_dong_lan_chay_thi_nhan_theo_ten(self):
        run_id, t = self.chay_csv(dung_claude=False)
        wb = openpyxl.load_workbook(export.OUT_DIR / t["ket_qua"]["out_file"])
        tt = wb["Tóm tắt"]
        for i in range(1, tt.max_row + 1):
            if tt.cell(i, 1).value == "Lần chạy":
                tt.cell(i, 2).value = None
        wb["BOM"].cell(2, 7).value = "MB1-63 3P C32"
        f = io.BytesIO()
        wb.save(f)
        r, code = self.goi("bom_learn", {"ten_file": t["ket_qua"]["out_file"], "du_lieu_b64": b64(f.getvalue())})
        self.assertEqual((code, r["run_id"], r["n_de_xuat"]), (200, run_id, 1))

    def test_khong_phai_file_ket_qua_bom(self):
        wb = openpyxl.Workbook()
        wb.active.append(["Tên", "SL"])
        f = io.BytesIO()
        wb.save(f)
        r, code = self.goi("bom_learn", {"ten_file": "x.xlsx", "du_lieu_b64": b64(f.getvalue())})
        self.assertEqual(code, 400)
        self.assertIn("file kết quả BOM", r["error"])


class TestXoa(Case):
    def test_xoa_mot_lan_chay_va_dong_cua_no_file_excel_giu_nguyen(self):
        a, ta = self.chay_csv(dung_claude=False)
        b, _ = self.chay_csv(dung_claude=False)
        r, code = self.goi("bom_history_delete", {"id": a})
        self.assertEqual((code, r), (200, {"ok": True, "xoa": 1}))
        self.assertEqual([x["id"] for x in self.goi("bom_history")[0]["items"]], [b])
        self.assertEqual(self.conn.execute("SELECT COUNT(*) FROM bom.lines WHERE run_id=?", (a,)).fetchone()[0], 0)
        self.assertTrue((export.OUT_DIR / ta["ket_qua"]["out_file"]).exists())

    def test_xoa_tat_ca(self):
        self.chay_csv(dung_claude=False)
        self.chay_csv(dung_claude=False)
        r, _ = self.goi("bom_history_delete", {"tat_ca": True})
        self.assertEqual(r, {"ok": True, "xoa": 2})
        self.assertEqual(self.goi("bom_history")[0]["items"], [])
        self.assertEqual(self.goi("bom_status")[0]["buoc"], "ranh")      # kết quả cũ không còn hiện

    def test_xoa_lan_dang_chay_thi_huy_roi_xoa(self):
        os.environ["CLAUDE_GIA"] = json.dumps({"kieu": "ngu", "giay": 60})
        r, _ = self.bat_dau(ten_file="a.csv", du_lieu_b64=b64(CSV.encode()))
        self.cho(("cham",))
        x, code = self.goi("bom_history_delete", {"id": r["run_id"]})
        self.assertEqual((code, x["xoa"]), (200, 1))
        self.assertEqual(self.goi("bom_history")[0]["items"], [])
        self.assertEqual(self.goi("bom_status")[0]["buoc"], "ranh")
        self.assertFalse(export.OUT_DIR.exists() and any(export.OUT_DIR.iterdir()))

    def test_xoa_bai_hoc_moi_loai_ke_ca_nap_san(self):
        cu = next(b for b in kho.danh_sach(self.conn, "da_duyet") if b["khoa"] == "Contactor.v")
        moi, _ = self.goi("bom_lesson_add", {"kind": "mac_dinh", "khoa": "Contactor.v", "gia_tri": 380})
        r, code = self.goi("bom_lesson_delete", {"id": cu["id"]})
        self.assertEqual((code, r), (200, {"ok": True}))
        self.assertIsNone(kho._mot(self.conn, cu["id"]))
        self.assertIsNone(kho._mot(self.conn, moi["id"])["thay_cho"])     # không trỏ vào bài đã xoá
        r, code = self.goi("bom_lesson_delete", {"id": cu["id"]})
        self.assertEqual(code, 400)


if __name__ == "__main__":
    unittest.main()
