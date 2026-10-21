"""Khung Đặt hàng — các route dat_hang_* (app/api.py) + setting người đề nghị."""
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

from app import api, clone, db, export, server, ui_settings  # noqa: E402
from app.dat_hang import kho  # noqa: E402
from tests.helpers import BASIC_HEADERS, make_workbook, sku  # noqa: E402

HDR = BASIC_HEADERS + [(56, "SO T7"), (57, "SO T8"), (58, "SO T9"),
                       (60, "Tổng tồn kho"), (61, "Hàng đang về")]
NGAY = date(2026, 10, 20)
# A: khả dụng 10 + 5 − 3 = 12 < 20 → Thiếu, đặt 8.  D: khả dụng 1 ≥ 1 → Đủ.
TEXT = "A\t20\nD 1\nx-moi 2\nX-MOI 3\nchỉ chữ"


def _rows():
    return [sku("A", **{"Tổng tồn kho": 10, "Hàng đang về": 5, "SO T9": 4}),
            sku("D", **{"Tổng tồn kho": 1}),
            sku("TGR1-18 12-18")]


class _Nen(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.out = self.tmp / "out"
        self.conn = db.open_db(self.tmp / "pp.db")
        kho.attach(self.conn, self.tmp / "dat_hang.db")
        xlsx = self.tmp / "m.xlsx"
        make_workbook(xlsx, _rows(), headers=HDR, stock_rows=[("A", 3)])
        clone.run(self.conn, str(xlsx), trigger="test", force=True)
        for p in (mock.patch.object(export, "OUT_DIR", self.out),
                  mock.patch.object(api, "_hom_nay", lambda: NGAY)):
            p.start()
            self.addCleanup(p.stop)

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def goi(self, name, **p):
        return api.handle(self.conn, name, p)

    def sku_id(self, model):
        return self.conn.execute("SELECT sku_id FROM products WHERE model = ?", (model,)).fetchone()[0]


class TestReview(_Nen):
    def test_den_loi_nhap_thang_plan_mac_dinh(self):
        body, code = self.goi("dat_hang_review", text=TEXT)
        self.assertEqual(code, 200, body)
        self.assertEqual(body["dem"], {"du": 1, "thieu": 1, "moi": 1, "gop": 1})
        self.assertEqual(body["thang_plan"], 11)
        self.assertEqual(body["thang_ban"], [9, 8, 7])
        self.assertEqual(len(body["loi_nhap"]), 1)
        self.assertTrue(body["loi_nhap"][0].startswith("Dòng 5:"))
        self.assertIsNotNone(body["cap_nhat_luc"])
        self.assertEqual(body["dat_lan_truoc"], {})
        a = body["dong"][0]
        self.assertEqual((a["den"], a["kha_dung"], a["sl_dat"]), ("thieu", 12, 8))

    def test_chon_goi_y_khoa_chuoi_tu_json(self):
        body, _ = self.goi("dat_hang_review", text="TGR1-18 12-18A 20",
                           chon={"1": self.sku_id("TGR1-18 12-18")})
        self.assertEqual(body["dong"][0]["model"], "TGR1-18 12-18")

    def test_thang_plan_sai_bao_loi(self):
        for t in (0, 13, "abc", True):
            with self.subTest(thang_plan=t):
                self.assertEqual(self.goi("dat_hang_review", text=TEXT, thang_plan=t)[1], 400)

    def test_kho_hong_review_van_chay_lich_su_bao_loi(self):
        conn = db.open_db(self.tmp / "khac.db")
        try:
            self.assertEqual(api.handle(conn, "dat_hang_review", {"text": "A 1"})[1], 200)
            body, code = api.handle(conn, "dat_hang_lich_su", {})
            self.assertEqual(code, 400)
            self.assertIn("dat_hang.db", body["error"])
        finally:
            conn.close()


class TestXuat(_Nen):
    def xuat(self, text=TEXT, **p):
        p.setdefault("thang_plan", 11)
        p.setdefault("nguoi_de_nghi", "Phong")
        return self.goi("dat_hang_xuat", text=text, **p)

    def phieu(self, ten, hdr=9):
        """(sheet, số dòng dữ liệu) — đếm dòng có STT là số từ dòng dữ liệu đầu."""
        ws = openpyxl.load_workbook(self.out / ten).worksheets[0]
        r = hdr
        while isinstance(ws.cell(r, 1).value, int):
            r += 1
        return ws, r - hdr

    def test_mac_dinh_chi_dong_thieu_vao_phieu_ma_moi_vao_check_erp(self):
        body, code = self.xuat()
        self.assertEqual(code, 200, body)
        f = body["files"]
        self.assertEqual(f, {"trinh_chieu": "DNMH_TrinhChieu_261020.xlsx",
                             "trinh_ky": "DNMH_TrinhKy_261020.xlsx",
                             "check_erp": "check_ERP_261020.xlsx"})
        for ten in f.values():
            self.assertTrue((self.out / ten).exists(), ten)
        ws, n = self.phieu(f["trinh_chieu"])
        self.assertEqual(n, 1)
        self.assertEqual((ws["B9"].value, ws["G9"].value, ws["H9"].value, ws["I9"].value, ws["K9"].value),
                         ("A", 8, 10, 5, 3))
        self.assertEqual(ws["AG9"].value, "Theo sale plan tháng 11")
        ws_tk, n_tk = self.phieu(f["trinh_ky"], hdr=7)
        self.assertEqual(n_tk, 1)
        erp = openpyxl.load_workbook(self.out / f["check_erp"]).worksheets[0]
        self.assertEqual([[c.value for c in r] for r in erp.iter_rows()], [["Mã", "SL"], ["x-moi", 5]])

    def test_so_lieu_lay_tu_db_khong_tu_client(self):
        kh = f"sku:{self.sku_id('A')}"
        body, code = self.xuat(sua={kh: {"sl_dat": 10, "ly_do": "  Dự phòng  ", "ton": 999,
                                         "plan": 1, "dang_ve": 0}})
        self.assertEqual(code, 200, body)
        ws, _ = self.phieu(body["files"]["trinh_chieu"])
        self.assertEqual((ws["G9"].value, ws["H9"].value, ws["I9"].value, ws["X9"].value, ws["AG9"].value),
                         (10, 10, 5, 20, "Dự phòng"))
        d = self.conn.execute("SELECT * FROM dh.dong WHERE sku_id = ?", (self.sku_id("A"),)).fetchone()
        self.assertEqual((d["ton"], d["plan"], d["sl_dat"], d["trong_phieu"]), (10, 20, 10, 1))

    def test_luu_lich_su_va_dat_lan_truoc(self):
        body, _ = self.xuat()
        ls, code = self.goi("dat_hang_lich_su")
        self.assertEqual(code, 200)
        self.assertEqual(len(ls["items"]), 1)
        lan = ls["items"][0]
        self.assertEqual(lan["id"], body["lan_id"])
        self.assertEqual((lan["ngay_phieu"], lan["thang_plan"], lan["nguoi_de_nghi"]), ("2026-10-20", 11, "Phong"))
        self.assertEqual((lan["so_dong"], lan["so_du"], lan["so_thieu"], lan["so_moi"]), (1, 1, 1, 1))
        self.assertEqual(lan["files"], body["files"])
        self.assertEqual(self.conn.execute("SELECT COUNT(*) FROM dh.dong WHERE lan_id = ?",
                                           (body["lan_id"],)).fetchone()[0], 3)
        rv, _ = self.goi("dat_hang_review", text=TEXT)
        self.assertEqual(rv["dat_lan_truoc"], {self.sku_id("A"): {"sl": 8, "ngay": "2026-10-20"}})

    def test_tick_dong_du_vao_phieu(self):
        kd = f"sku:{self.sku_id('D')}"
        body, code = self.xuat(sua={kd: {"tick": True, "sl_dat": 5}})
        self.assertEqual(code, 200, body)
        ws, n = self.phieu(body["files"]["trinh_chieu"])
        self.assertEqual(n, 2)
        self.assertEqual((ws["B10"].value, ws["G10"].value), ("D", 5))

    def test_bo_tick_dong_thieu(self):
        ka = f"sku:{self.sku_id('A')}"
        body, code = self.xuat(sua={ka: {"tick": False}})
        self.assertEqual(code, 200, body)
        self.assertEqual(body["files"]["trinh_chieu"], None)
        self.assertEqual(body["files"]["trinh_ky"], None)
        self.assertEqual(body["files"]["check_erp"], "check_ERP_261020.xlsx")

    def test_chan_dong_tick_sl_khong_duong(self):
        kd = f"sku:{self.sku_id('D')}"
        ka = f"sku:{self.sku_id('A')}"
        for sua in ({kd: {"tick": True}}, {ka: {"sl_dat": 0}}, {ka: {"sl_dat": -2}},
                    {ka: {"sl_dat": "abc"}}, {ka: {"sl_dat": True}}, {ka: {"sl_dat": float("nan")}},
                    {ka: {"tick": "co"}},
                    {ka: {"ly_do": 5}}, {ka: {"ly_do": "x" * 201}}, "khong-phai-dict"):
            with self.subTest(sua=sua):
                body, code = self.xuat(sua=sua)
                self.assertEqual(code, 400, body)
        self.assertFalse(self.out.exists() and any(self.out.iterdir()))
        self.assertEqual(self.goi("dat_hang_lich_su")[0]["items"], [])

    def test_khong_co_gi_de_xuat(self):
        for text in ("D 1", "", "chỉ chữ"):
            with self.subTest(text=text):
                body, code = self.xuat(text=text)
                self.assertEqual(code, 400, body)
        self.assertEqual(self.goi("dat_hang_lich_su")[0]["items"], [])

    def test_nguoi_de_nghi_luu_setting(self):
        body, code = self.xuat(nguoi_de_nghi="  Vũ Phong  ")
        self.assertEqual(code, 200, body)
        self.assertEqual(ui_settings.read_all(self.conn)["ui.dhNguoiDeNghi"], "Vũ Phong")
        ws, _ = self.phieu(body["files"]["trinh_chieu"])
        self.assertEqual(ws["I4"].value, "Người đề nghị: Vũ Phong")
        self.assertEqual(self.xuat(nguoi_de_nghi="x" * 61)[1], 400)

    def test_xoa_lich_su_tung_lan_va_tat_ca_file_van_giu(self):
        a = self.xuat()[0]
        b = self.xuat()[0]
        body, code = self.goi("dat_hang_xoa_lan", id=a["lan_id"])
        self.assertEqual((code, body), (200, {"ok": True, "xoa": 1}))
        self.assertEqual([x["id"] for x in self.goi("dat_hang_lich_su")[0]["items"]], [b["lan_id"]])
        for ten in a["files"].values():
            self.assertTrue((self.out / ten).exists(), "xoá lịch sử không được xoá file Excel")
        self.assertEqual(self.goi("dat_hang_xoa_lan", tat_ca=True)[0], {"ok": True, "xoa": 1})
        self.assertEqual(self.goi("dat_hang_lich_su")[0]["items"], [])
        for p in ({}, {"id": "abc"}, {"id": True}):
            with self.subTest(p=p):
                self.assertEqual(self.goi("dat_hang_xoa_lan", **p)[1], 400)

    def test_mo_file_ten_la_bi_chan(self):
        for p in ({"file": "../pp.db"}, {"file": "DNMH_TrinhKy_261020.xlsx", "kieu": "la"}):
            with self.subTest(p=p):
                self.assertEqual(self.goi("dat_hang_mo", **p)[1], 400)


class TestSetting(unittest.TestCase):
    def test_nguoi_de_nghi(self):
        self.assertEqual(ui_settings.validate("ui.dhNguoiDeNghi", "  Phong "), "Phong")
        self.assertEqual(ui_settings.validate("ui.dhNguoiDeNghi", "x" * 60), "x" * 60)
        for v in ("x" * 61, 5, None, ["a"]):
            with self.subTest(v=v), self.assertRaises(ValueError):
                ui_settings.validate("ui.dhNguoiDeNghi", v)
        self.assertIn("ui.dhNguoiDeNghi", ui_settings.FRONTEND_KEYS)


class TestTuXa(unittest.TestCase):
    PORT = 8793
    TS = {"Host": "may-nha.tail1234.ts.net", "Origin": "https://may-nha.tail1234.ts.net",
          "X-Forwarded-Host": "may-nha.tail1234.ts.net", "X-Forwarded-Proto": "https"}
    ROUTES = ("dat_hang_review", "dat_hang_xuat", "dat_hang_lich_su", "dat_hang_mo", "dat_hang_xoa_lan")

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
                                     data=json.dumps({"text": "A 1"}).encode(), headers=h)
        try:
            with urllib.request.urlopen(req, timeout=5) as r:
                return r.status
        except urllib.error.HTTPError as e:
            return e.code

    def test_bon_route_chi_tai_may(self):
        self.assertLessEqual(set(self.ROUTES), api.LOCAL_DB)
        for r in self.ROUTES:
            with self.subTest(route=r):
                self.assertEqual(self.goi(r, self.TS), 403)
        self.assertEqual(self.goi("dat_hang_lich_su"), 200)
        self.assertEqual(self.goi("dat_hang_review"), 200)


if __name__ == "__main__":
    unittest.main()
