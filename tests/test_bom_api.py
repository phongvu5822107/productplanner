"""Điều phối một lần bốc BOM + các route bom_* (danh mục MOCKUP, claude giả)."""
import base64
import io
import json
import os
import shutil
import sys
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.request
from pathlib import Path

import openpyxl

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from app import api, export, server  # noqa: E402
from app.bom import chay, kho  # noqa: E402
from bom_helpers import mo_db_danh_muc  # noqa: E402

GIA = Path(__file__).resolve().parent / "fixtures" / "bom" / "claude_gia.py"
_ENV = ("PP_CLAUDE", "CLAUDE_GIA", "CLAUDE_GIA_ARGV", "CLAUDE_GIA_PID")

CSV_CHAC = "Tên,SL\nMCB 3P 20A 6kA,4\nMCB 3P 16A 6kA,2\nMCB 1P 40A 6kA,10\n"
CSV_CO_KIEM = "Tên,SL\nMCB 3P 20A 6kA,4\nCông tơ 3P,1\n"


def b64(b):
    return base64.b64encode(b).decode()


def xlsx(rows):
    wb = openpyxl.Workbook()
    ws = wb.active
    for r in rows:
        ws.append(list(r))
    f = io.BytesIO()
    wb.save(f)
    return f.getvalue()


class BomCase(unittest.TestCase):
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
        self.addCleanup(self.cho_xong)
        os.environ["PP_CLAUDE"] = json.dumps([sys.executable, str(GIA)])
        os.environ["CLAUDE_GIA_ARGV"] = str(self.tmp / "argv.json")
        os.environ.pop("CLAUDE_GIA", None)

    def gia(self, **cfg):
        os.environ["CLAUDE_GIA"] = json.dumps(cfg)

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

    def cho_xong(self):
        chay.huy()
        chay.dung_khi_thoat()

    def id_(self, model):
        return self.conn.execute("SELECT sku_id FROM products WHERE model=?", (model,)).fetchone()[0]

    def file_ra(self):
        d = export.OUT_DIR
        return sorted(p.name for p in d.iterdir()) if d.exists() else []


class TestChay(BomCase):
    def test_chay_excel_khong_can_claude(self):
        r, code = self.bat_dau(ten_file="bom.csv", du_lieu_b64=b64(CSV_CHAC.encode()))
        self.assertEqual(code, 200, r)
        t = self.cho()
        self.assertEqual(t["buoc"], "xong", t)
        kq = t["ket_qua"]
        self.assertEqual(kq["claude_status"], "bo_qua")
        self.assertEqual((kq["n_dong"], kq["n_chac"], kq["n_gui"]), (3, 3, 0))
        self.assertFalse((self.tmp / "argv.json").exists(), "không được gọi Claude")
        self.assertEqual(self.file_ra(), [kq["out_file"]])
        self.assertTrue(kq["out_file"].startswith("BOM_bom_"))
        h, _ = self.goi("bom_history")
        self.assertEqual(h["items"][0]["status"], "done")
        so_dong = self.conn.execute("SELECT COUNT(*) FROM bom.lines WHERE run_id=?", (r["run_id"],)).fetchone()[0]
        self.assertEqual(so_dong, 3)

    def test_dan_chu(self):
        r, code = self.bat_dau(chu="MCB 3P 20A 6kA\t4\nMCB 1P 40A 6kA\t10")
        self.assertEqual(code, 200, r)
        t = self.cho()
        self.assertEqual(t["buoc"], "xong", t)
        self.assertTrue(t["ket_qua"]["out_file"].startswith("BOM_dan-chu_"))

    def test_chay_co_cham(self):
        moi = self.id_("MK1-250L 3P 200A")
        self.gia(ket_qua={"dong": [{"stt": 2, "ket_luan": "doi", "sku_id": moi, "ly_do": "175A lẻ, lấy 200A"}],
                          "them": [], "nhan_xet": "ổn",
                          "bai_hoc": [{"loai": "ghi_nho", "khoa": "MCCB 3P 175A 30kA", "gia_tri": moi,
                                       "ly_do": "khách hay ghi 175A", "bang_chung": [2]}]})
        du_lieu = xlsx([("STT", "Tên thiết bị", "Mã", "SL"),
                        (1, "MCB 3P 20A 6kA", "", 16), (2, "MCCB 3P 175A 30kA", "", 2),
                        (3, "Contactor 3P 25A", "", 4), (4, "Công tơ 3P", "", 1),
                        (5, "MCB 3P 16A 6kA", "", 3), (6, "MCB 1P 40A 6kA", "", 8)])
        r, code = self.bat_dau(ten_file="Báo giá A.xlsx", du_lieu_b64=b64(du_lieu))
        self.assertEqual(code, 200, r)
        t = self.cho()
        self.assertEqual(t["buoc"], "xong", t)
        kq = t["ket_qua"]
        self.assertEqual(kq["claude_status"], "da_cham")
        self.assertEqual(kq["n_sua"], 1)
        self.assertIsNone(kq["diem"], "chỉ có điểm khi chấm toàn bộ")
        ws = openpyxl.load_workbook(export.OUT_DIR / kq["out_file"])["BOM"]
        self.assertIn("Claude sửa", [c.value for c in ws[3]])
        argv = json.loads((self.tmp / "argv.json").read_text(encoding="utf-8"))["argv"]
        self.assertEqual(argv[argv.index("--model") + 1], "sonnet")
        mcp = json.loads(Path(argv[argv.index("--mcp-config") + 1]).read_text(encoding="utf-8")) \
            if Path(argv[argv.index("--mcp-config") + 1]).exists() else None
        self.assertIsNone(mcp, "thư mục tạm của lần chạy phải được dọn")

        cho, _ = self.goi("bom_lessons", {"status": "cho_duyet"})
        self.assertEqual(len(cho["items"]), 1)
        b = cho["items"][0]
        self.assertEqual(b["ten_ma"], "MK1-250L 3P 200A")
        self.assertEqual(b["bang_chung"], [{"run_id": r["run_id"], "stt": 2}])
        h, _ = self.goi("bom_history")
        self.assertEqual(h["items"][0]["n_sua"], 1)

        d, code = self.goi("bom_lesson_decide", {"id": b["id"], "duyet": True})
        self.assertEqual((code, d["status"]), (200, "da_duyet"))
        d, code = self.goi("bom_lesson_toggle", {"id": b["id"], "bat": False})
        self.assertEqual((code, d["status"]), (200, "tat"))
        d, code = self.goi("bom_lesson_decide", {"id": b["id"], "duyet": True})
        self.assertEqual(code, 400)

    def test_cham_toan_bo_co_diem(self):
        self.gia(ket_qua={"dong": [{"stt": 1, "ket_luan": "giu", "ly_do": "đúng"}],
                          "them": [], "bai_hoc": [], "nhan_xet": ""})
        r, _ = self.bat_dau(ten_file="a.csv", du_lieu_b64=b64("Tên,SL\nMCB 3P 20A 6kA,4\n".encode()),
                            cham_toan_bo=True)
        t = self.cho()
        self.assertEqual(t["buoc"], "xong", t)
        self.assertEqual((t["ket_qua"]["n_gui"], t["ket_qua"]["diem"]), (1, 100))

    def test_claude_loi_khi_cham_van_ghi_excel(self):
        self.gia(kieu="thoat_loi")
        self.bat_dau(ten_file="a.csv", du_lieu_b64=b64(CSV_CO_KIEM.encode()))
        t = self.cho()
        self.assertEqual(t["buoc"], "xong", t)
        self.assertTrue(t["ket_qua"]["claude_status"].startswith("loi: "), t)
        self.assertEqual(len(self.file_ra()), 1)

    def test_danh_sach_khong_co_claude_van_xong(self):
        os.environ["PP_CLAUDE"] = json.dumps([str(self.tmp / "khong-co-claude")])
        self.bat_dau(ten_file="a.csv", du_lieu_b64=b64(CSV_CO_KIEM.encode()))
        t = self.cho()
        self.assertEqual((t["buoc"], t["ket_qua"]["claude_status"]), ("xong", "khong_co_claude"))

    def test_anh_khong_co_claude_bao_loi(self):
        os.environ["PP_CLAUDE"] = json.dumps([str(self.tmp / "khong-co-claude")])
        self.bat_dau(ten_file="bom.png", du_lieu_b64=b64(b"\x89PNG gia"))
        t = self.cho()
        self.assertEqual(t["buoc"], "loi", t)
        self.assertIn("Claude", t["loi"])
        self.assertEqual(self.file_ra(), [])
        h, _ = self.goi("bom_history")
        self.assertEqual(h["items"][0]["status"], "failed")

    def test_anh_claude_doc(self):
        self.gia(ket_qua={"dong": [{"ten": "MCB 3P 20A 6kA", "ma": "", "hang": "", "dvt": "cái", "sl": 4}],
                          "canh_bao": [{"stt": 1, "noi_dung": "SL mờ"}]})
        self.bat_dau(ten_file="bom.png", du_lieu_b64=b64(b"\x89PNG gia"))
        t = self.cho()
        self.assertEqual(t["buoc"], "xong", t)
        stdin = json.loads(json.loads((self.tmp / "argv.json").read_text(encoding="utf-8"))["stdin"])
        self.assertEqual(stdin, {"file": "vao.png"})
        gc = self.conn.execute("SELECT ghi_chu FROM bom.lines WHERE run_id=?", (t["run_id"],)).fetchone()[0]
        self.assertIn("SL mờ", gc)

    def test_huy_khong_ghi_file(self):
        self.gia(kieu="ngu", giay=60)
        r, _ = self.bat_dau(ten_file="a.csv", du_lieu_b64=b64(CSV_CO_KIEM.encode()))
        self.cho(("cham",))
        time.sleep(0.5)
        k, _ = self.goi("bom_cancel")
        self.assertEqual(k, {"ok": True})
        t = self.cho()
        self.assertEqual(t["buoc"], "huy", t)
        self.assertEqual(self.file_ra(), [])
        h, _ = self.goi("bom_history")
        self.assertEqual(h["items"][0]["status"], "cancelled")
        self.assertEqual(self.goi("bom_cancel")[0], {"ok": False})

    def test_dang_chay_thi_tu_choi(self):
        self.gia(kieu="ngu", giay=60)
        self.bat_dau(ten_file="a.csv", du_lieu_b64=b64(CSV_CO_KIEM.encode()))
        self.cho(("cham",))
        r, code = self.bat_dau(chu="MCB 3P 20A 6kA")
        self.assertEqual(code, 400)
        self.assertIn("Đang bốc BOM khác", r["error"])


class TestKiemDauVao(BomCase):
    def loi(self, **p):
        r, code = self.bat_dau(**p)
        self.assertEqual(code, 400, r)
        return r["error"]

    def test_khong_co_dau_vao(self):
        self.assertIn("đầu vào", self.loi())

    def test_ca_file_ca_chu(self):
        self.assertIn("một", self.loi(ten_file="a.csv", du_lieu_b64=b64(b"x"), chu="y"))

    def test_duoi_la(self):
        self.assertIn(".docx", self.loi(ten_file="a.docx", du_lieu_b64=b64(b"x")))

    def test_qua_20mb(self):
        self.assertIn("20 MB", self.loi(ten_file="a.csv", du_lieu_b64=b64(b"x" * (20 * 1024 * 1024 + 1))))

    def test_model_effort_la(self):
        self.assertIn("gpt", self.loi(chu="MCB", model="gpt"))
        self.assertIn("effort", self.loi(chu="MCB", effort="tham"))

    def test_base64_hong(self):
        self.assertIn("hỏng", self.loi(ten_file="a.csv", du_lieu_b64="@@@"))

    def test_chu_toan_khoang_trang_la_khong_co_dau_vao(self):
        self.assertIn("đầu vào", self.loi(chu="   \n\t\n"))
        self.assertEqual(self.goi("bom_history")[0]["items"], [])

    def test_khong_doc_duoc_dong_thiet_bi_nao(self):
        self.bat_dau(ten_file="a.csv", du_lieu_b64=b64("Tên,SL\n".encode()))
        t = self.cho()
        self.assertEqual(t["buoc"], "loi", t)
        self.assertIn("Không đọc được BOM", t["loi"])

    def test_bom_open_kieu_la(self):
        r, code = self.goi("bom_open", {"file": "BOM_a_261003.xlsx", "kieu": "xoa"})
        self.assertEqual(code, 400)

    def test_chua_noi_bom_db(self):
        self.conn.execute("DETACH DATABASE bom")
        r, code = self.goi("bom_lessons")
        self.assertEqual(code, 400)
        self.assertIn("bom.db", r["error"])


class TestQuaServer(unittest.TestCase):
    """bom_* chỉ dùng được tại máy: chặn khi request đi qua `tailscale serve`."""

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.port = 8799
        self.httpd = server.build(port=self.port, db_path=self.tmp / "t.db")
        threading.Thread(target=server.run, args=(self.httpd,), daemon=True).start()
        self.addCleanup(shutil.rmtree, self.tmp, True)
        self.addCleanup(server.stop, self.httpd)

    def post(self, name, headers=None):
        h = {"Content-Type": "application/json", **(headers or {})}
        req = urllib.request.Request(f"http://127.0.0.1:{self.port}/api/{name}", data=b"{}", headers=h)
        return urllib.request.urlopen(req, timeout=5)

    def test_tai_may_thi_chay_va_bom_db_nam_canh(self):
        r = json.loads(self.post("bom_lessons").read())
        self.assertTrue(r["items"], "bài học nạp sẵn")
        self.assertTrue((self.tmp / "bom.db").exists())

    def test_tu_tailscale_bi_chan(self):
        for name in ("bom_status", "bom_lessons", "bom_check", "bom_start", "bom_claude_login"):
            for h in ({"Tailscale-User-Login": "phong@example.com"}, {"X-Forwarded-For": "100.64.0.2"}):
                with self.assertRaises(urllib.error.HTTPError, msg=(name, h)) as ctx:
                    self.post(name, h)
                self.assertEqual(ctx.exception.code, 403, (name, h))


if __name__ == "__main__":
    unittest.main()
