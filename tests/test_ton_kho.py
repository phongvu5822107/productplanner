"""Tồn kho: ba cột lõi, bảng stock_changes riêng, luồng clone."""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import clone, columns as C, db  # noqa: E402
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


if __name__ == "__main__":
    unittest.main()
