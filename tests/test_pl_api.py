"""Khung P&L — các route pl_* (app/api.py), chỉ tại máy."""
import json
import shutil
import sys
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from datetime import date
from pathlib import Path
from unittest import mock

import openpyxl

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import api, export, server  # noqa: E402
from tests.test_pl import d, dung_master  # noqa: E402

NGAY = date(2026, 10, 24)
ROUTES = ("pl_tinh", "pl_xuat", "pl_mo")


class TestRoute(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.out = self.tmp / "out"
        self.conn = dung_master(self.tmp)
        for p in (mock.patch.object(export, "OUT_DIR", self.out),
                  mock.patch.object(api, "_hom_nay", lambda: NGAY)):
            p.start()
            self.addCleanup(p.stop)

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def goi(self, name, **p):
        return api.handle(self.conn, name, p)

    def test_tinh_tra_tong(self):
        body, code = self.goi("pl_tinh", dong=[d("A", "100", "59,500"), d("XYZ", "1", "5")])
        self.assertEqual(code, 200, body)
        self.assertEqual(body["tong"]["ban"], 5_950_000)
        self.assertEqual(body["tong"]["von"], 4_000_000)
        self.assertEqual(body["chua_tinh"], 1)
        self.assertEqual(body["vat"], 0.08)
        self.assertEqual([x["trang_thai"] for x in body["dong"]], ["tinh", "khong_master"])
        self.assertIsNotNone(body["cap_nhat_luc"])
        json.dumps(body)

    def test_tinh_dong_sai_kieu(self):
        for dong in ("A 1 2", [1, 2], [{"ma": ["A"]}], [{"ma": "A", "sl": True}], None,
                     [{"ma": "A", "sl": {"x": 1}}]):
            with self.subTest(dong=dong):
                body, code = self.goi("pl_tinh", dong=dong)
                self.assertEqual(code, 400, body)
                self.assertIn("error", body)

    def test_xuat_tao_file_gia_von_tu_db(self):
        # client gửi kèm số giả: server bỏ qua, chỉ đọc ma/sl/gia
        dong = [{**d("A", "2", "50000"), "gia_von": 1, "thanh_tien": 9}, d("B", "1", "900")]
        body, code = self.goi("pl_xuat", dong=dong)
        self.assertEqual(code, 200, body)
        self.assertEqual(body["file"], "PL_261024.xlsx")
        ws = openpyxl.load_workbook(self.out / body["file"])["P&L"]
        self.assertEqual(ws["F5"].value, 40000)
        self.assertEqual(ws["F6"].value, 1000)
        self.assertEqual(ws["E5"].value, "=C5*D5")

    def test_xuat_khong_dong_tinh_duoc(self):
        body, code = self.goi("pl_xuat", dong=[d("XYZ", "1", "5"), d("A", "3", "")])
        self.assertEqual(code, 400)
        self.assertEqual(body["error"], "Không có dòng nào tính được để xuất")
        self.assertFalse(self.out.exists() and any(self.out.iterdir()))

    def test_xuat_dong_sai_kieu(self):
        body, code = self.goi("pl_xuat", dong="A")
        self.assertEqual(code, 400)

    def test_mo_ten_la(self):
        for p in ({"file": "../m.xlsx"}, {"file": "PL_261024.xlsx", "kieu": "lạ"},
                  {"file": "khac.xlsx", "kieu": "thu_muc"}):
            with self.subTest(p=p):
                body, code = self.goi("pl_mo", **p)
                self.assertEqual(code, 400, body)


class TestTuXa(unittest.TestCase):
    PORT = 8794
    TS = {"Host": "may-nha.tail1234.ts.net", "Origin": "https://may-nha.tail1234.ts.net",
          "X-Forwarded-Host": "may-nha.tail1234.ts.net", "X-Forwarded-Proto": "https"}

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.httpd = server.build(port=self.PORT, db_path=self.tmp / "t.db")
        threading.Thread(target=server.run, args=(self.httpd,), daemon=True).start()

    def tearDown(self):
        server.stop(self.httpd)
        shutil.rmtree(self.tmp, ignore_errors=True)

    def goi(self, name, headers=None):
        h = {"Content-Type": "application/json", **(headers or {})}
        req = urllib.request.Request(f"http://127.0.0.1:{self.PORT}/api/{name}",
                                     data=json.dumps({"dong": [d("A", "1", "2")]}).encode(),
                                     headers=h)
        try:
            with urllib.request.urlopen(req, timeout=5) as r:
                return r.status
        except urllib.error.HTTPError as e:
            return e.code

    def test_ba_route_chi_tai_may(self):
        self.assertLessEqual(set(ROUTES), api.LOCAL_DB)
        for r in ROUTES:
            with self.subTest(route=r):
                self.assertEqual(self.goi(r, self.TS), 403)
        self.assertEqual(self.goi("pl_tinh"), 200)


if __name__ == "__main__":
    unittest.main()
