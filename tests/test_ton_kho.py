"""Tồn kho: ba cột lõi, bảng stock_changes riêng, luồng clone."""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import clone, columns as C, db, stock  # noqa: E402
from tests.helpers import STOCK_HEADERS, make_workbook, sku  # noqa: E402


class TestCotTonKho(unittest.TestCase):
    def test_ba_khoa_dung_thu_tu_va_kieu_num(self):
        self.assertEqual(C.STOCK_KEYS, ["stock_mb", "stock_mn", "stock_total"])
        for k in C.STOCK_KEYS:
            self.assertEqual(C.CORE_BY_KEY[k].kind, "num")

    def test_nhan_khop_tieu_de_excel(self):
        self.assertEqual(C.CORE_BY_KEY["stock_mb"].label, "Miền bắc")
        self.assertEqual(C.CORE_BY_KEY["stock_mn"].label, "Miền Nam")
        self.assertEqual(C.CORE_BY_KEY["stock_total"].label, "Tổng")

    def test_khong_bat_buoc_khong_theo_doi(self):
        for k in C.STOCK_KEYS:
            self.assertNotIn(k, C.REQUIRED_KEYS)
            self.assertNotIn(k, C.TRACKED_KEYS)

    def test_nhom_ton_kho_sau_gia_ban(self):
        titles = [t for t, _ in C.GROUPS]
        self.assertEqual(titles.index("Tồn kho"), titles.index("Giá bán") + 1)
        self.assertEqual(dict(C.GROUPS)["Tồn kho"], C.STOCK_KEYS)

    def test_map_headers_khong_phan_biet_hoa_thuong(self):
        header_row = [None] * 71          # index 0 = cột A
        header_row[0], header_row[4] = "Hãng", "Model"
        header_row[68], header_row[69], header_row[70] = "Miền Bắc", "MIỀN NAM", "Tổng "
        hm = C.map_headers(header_row)
        self.assertEqual(hm.resolved["stock_mb"], 69)
        self.assertEqual(hm.resolved["stock_mn"], 70)
        self.assertEqual(hm.resolved["stock_total"], 71)


class TestSchemaV3(unittest.TestCase):
    def test_db_moi_co_bang_va_cot(self):
        conn = db.open_db(":memory:")
        try:
            bang = {r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'")}
            self.assertIn("stock_changes", bang)
            cot_runs = {r[1] for r in conn.execute("PRAGMA table_info(sync_runs)")}
            self.assertIn("stock_changed", cot_runs)
            cot_p = {r[1] for r in conn.execute("PRAGMA table_info(products)")}
            self.assertTrue(set(C.STOCK_KEYS) <= cot_p)
            self.assertEqual(db.get_setting(conn, "db_version"), "3")
            self.assertEqual(db.SCHEMA_VERSION, 3)
        finally:
            conn.close()


class TonKhoCase(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "master.xlsx"
        self.conn = db.open_db(":memory:")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def book(self, rows, **kw):
        kw.setdefault("extra_headers", STOCK_HEADERS)
        make_workbook(self.xlsx, rows, **kw)

    def run_clone(self):
        return clone.run(self.conn, str(self.xlsx), trigger="test")

    def stock_rows(self, run_id=None):
        q, args = "SELECT * FROM stock_changes", ()
        if run_id is not None:
            q, args = q + " WHERE run_id=?", (run_id,)
        return self.conn.execute(q + " ORDER BY id", args).fetchall()

    def changes(self, run_id):
        return self.conn.execute(
            "SELECT * FROM changes WHERE run_id=? ORDER BY id", (run_id,)).fetchall()


def ton(mb=None, mn=None, tong=None):
    d = {}
    if mb is not None: d["Miền bắc"] = mb
    if mn is not None: d["Miền Nam"] = mn
    if tong is not None: d["Tổng"] = tong
    return d


class TestCloneTonKho(TonKhoCase):
    def test_thieu_ba_cot_van_clone_ok(self):
        make_workbook(self.xlsx, [sku("ABC-100")])       # không có STOCK_HEADERS
        r = self.run_clone()
        self.assertEqual(r["status"], "OK")
        row = self.conn.execute("SELECT * FROM products").fetchone()
        self.assertIsNone(row["stock_mb"])
        self.assertEqual(self.stock_rows(), [])
        self.assertEqual(r["stock_changed"], 0)

    def test_dien_lan_dau_mot_dong_old_null(self):
        self.book([sku("ABC-100", **ton(5, 0, 5)), sku("XYZ-200")])
        r = self.run_clone()
        rows = self.stock_rows(r["run_id"])
        self.assertEqual(len(rows), 1)
        s = rows[0]
        self.assertEqual(s["model_norm"], "ABC-100")
        self.assertEqual((s["old_mb"], s["old_mn"], s["old_total"]), (None, None, None))
        self.assertEqual((s["new_mb"], s["new_mn"], s["new_total"]), (5.0, 0.0, 5.0))
        self.assertEqual(r["stock_changed"], 1)

    def test_chi_mot_o_co_gia_tri_van_ghi(self):
        self.book([sku("ABC-100", **ton(mn=3))])
        r = self.run_clone()
        s = self.stock_rows(r["run_id"])[0]
        self.assertEqual((s["new_mb"], s["new_mn"], s["new_total"]), (None, 3.0, None))

    def test_doi_mot_cot_mot_dong_du_ba_cap(self):
        self.book([sku("ABC-100", **ton(5, 2, 7))])
        self.run_clone()
        self.book([sku("ABC-100", **ton(5, 4, 9))])
        r = self.run_clone()
        rows = self.stock_rows(r["run_id"])
        self.assertEqual(len(rows), 1)
        s = rows[0]
        self.assertEqual((s["old_mb"], s["new_mb"]), (5.0, 5.0))
        self.assertEqual((s["old_mn"], s["new_mn"]), (2.0, 4.0))
        self.assertEqual((s["old_total"], s["new_total"]), (7.0, 9.0))

    def test_trong_va_0_khac_nhau(self):
        self.book([sku("ABC-100", **ton(0, 0, 0))])
        self.run_clone()
        self.book([sku("ABC-100", **ton(mn=0, tong=0))])   # MB trống
        r = self.run_clone()
        s = self.stock_rows(r["run_id"])[0]
        self.assertEqual((s["old_mb"], s["new_mb"]), (0.0, None))
        self.book([sku("ABC-100", **ton(0, 0, 0))])
        r3 = self.run_clone()
        s3 = self.stock_rows(r3["run_id"])[0]
        self.assertEqual((s3["old_mb"], s3["new_mb"]), (None, 0.0))

    def test_khong_doi_khong_ghi(self):
        self.book([sku("ABC-100", **ton(5, 2, 7), **{"FOB": 10})])
        self.run_clone()
        self.book([sku("ABC-100", **ton(5, 2, 7), **{"FOB": 12})])   # chỉ giá đổi
        r = self.run_clone()
        self.assertEqual(self.stock_rows(r["run_id"]), [])
        self.assertEqual(r["stock_changed"], 0)
        self.assertEqual(r["cells_changed"], 1)

    def test_chi_ton_kho_doi_khong_dong_cells_changed(self):
        self.book([sku("ABC-100", **ton(5, 2, 7))])
        self.run_clone()
        self.book([sku("ABC-100", **ton(6, 2, 8))])
        r = self.run_clone()
        self.assertEqual(r["cells_changed"], 0)
        self.assertEqual(self.changes(r["run_id"]), [])
        self.assertEqual(r["stock_changed"], 1)
        self.assertEqual(r["rows_changed"], 1)

    def test_model_roi_khong_ghi(self):
        self.book([sku("ABC-100", **ton(5, 2, 7)), sku("XYZ-200")])
        self.run_clone()
        self.book([sku("XYZ-200")])
        r = self.run_clone()
        self.assertEqual(self.stock_rows(r["run_id"]), [])
        self.assertEqual(r["rows_gone"], 1)

    def test_model_quay_lai_co_hang_ghi_old_null(self):
        self.book([sku("ABC-100", **ton(5, 2, 7)), sku("XYZ-200")])
        self.run_clone()
        self.book([sku("XYZ-200")])
        self.run_clone()
        self.book([sku("ABC-100", **ton(5, 2, 7)), sku("XYZ-200")])
        r = self.run_clone()
        rows = self.stock_rows(r["run_id"])
        self.assertEqual(len(rows), 1)
        self.assertEqual((rows[0]["old_mb"], rows[0]["new_mb"]), (None, 5.0))

    def test_model_moi_ca_ba_trong_khong_ghi(self):
        self.book([sku("ABC-100")])
        r = self.run_clone()
        self.assertEqual(self.stock_rows(r["run_id"]), [])

    def test_ghi_trong_cung_savepoint_voi_apply(self):
        """Hỏng sau khi ghi stock_changes (ở _update, gọi ngay sau _log_stock
        trong nhánh đổi) → savepoint quay về, dòng của lần chạy hỏng biến mất,
        dòng lần trước còn nguyên."""
        self.book([sku("ABC-100", **ton(5, 2, 7))])
        self.run_clone()
        self.book([sku("ABC-100", **ton(6, 2, 8))])
        with mock.patch.object(clone, "_update", side_effect=RuntimeError("boom")):
            r = self.run_clone()
        self.assertEqual(r["status"], "FAILED")
        self.assertEqual(len(self.stock_rows()), 1)
        self.assertEqual(self.stock_rows(r["run_id"]), [])



class TestSapXepTheoHang(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "master.xlsx"
        self.conn = db.open_db(":memory:")
        make_workbook(self.xlsx, [
            sku("A-1", brand="Tengen",  **{"Miền bắc": 1, "Tổng": 1}),
            sku("B-2", brand="Megmeet", **{"Miền bắc": 2, "Tổng": 2}),
            sku("C-3", brand="Shizuma", **{"Miền bắc": 3, "Tổng": 3}),
        ], extra_headers=STOCK_HEADERS)
        clone.run(self.conn, str(self.xlsx), trigger="test")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_sap_theo_hang_tang_dan(self):
        r = stock.list_stock(self.conn, order="brand", direction="asc")
        self.assertEqual([i["brand"] for i in r["items"]],
                         ["Megmeet", "Shizuma", "Tengen"])
        self.assertEqual(r["order"], "brand")

    def test_sap_theo_hang_giam_dan(self):
        r = stock.list_stock(self.conn, order="brand", direction="desc")
        self.assertEqual([i["brand"] for i in r["items"]],
                         ["Tengen", "Shizuma", "Megmeet"])

    def test_hang_trong_xep_cuoi_o_ca_hai_chieu(self):
        """Hãng trống là "không biết", không phải "nhỏ nhất". Đứng đầu bảng
        khi sắp giảm dần sẽ đánh lừa người xem — cùng luật mà ba cột số đã
        giữ cho ô tồn trống."""
        make_workbook(self.xlsx, [
            sku("A-1", brand="Tengen", **{"Miền bắc": 1, "Tổng": 1}),
            sku("Z-9", brand="", **{"Miền bắc": 9, "Tổng": 9}),
        ], extra_headers=STOCK_HEADERS)
        clone.run(self.conn, str(self.xlsx), trigger="test")
        for chieu in ("asc", "desc"):
            with self.subTest(chieu=chieu):
                r = stock.list_stock(self.conn, order="brand", direction=chieu)
                self.assertIsNone(r["items"][-1]["brand"])

    def test_order_la_chuoi_la_thi_ve_total(self):
        """Chống injection: mọi chuỗi lạ rơi về 'total', không ghép vào SQL."""
        r = stock.list_stock(self.conn, order="brand; DROP TABLE products")
        self.assertEqual(r["order"], "total")

if __name__ == "__main__":
    unittest.main()
