"""Khung Đặt hàng — dữ liệu: cột Hàng đang về (Master_Data) và KD giữ hàng
(sheet Stockuptodate) đi vào products qua clone; DB v5 → v6."""
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import clone, columns as C, db  # noqa: E402
from tests.helpers import BASIC_HEADERS, make_workbook, sku  # noqa: E402

HDR = BASIC_HEADERS + [(60, "Tổng tồn kho"), (61, "Hàng đang về")]


class TestDuLieuDatHang(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "master.xlsx"
        self.conn = db.open_db(self.tmp / "pp.db")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def _clone(self, rows, **kw):
        make_workbook(self.xlsx, rows, headers=HDR, **kw)
        return clone.run(self.conn, str(self.xlsx), trigger="test", force=True)

    def _p(self, model):
        return self.conn.execute("SELECT * FROM products WHERE model=?", (model,)).fetchone()

    def test_hang_dang_ve_vao_cot_loi(self):
        r = self._clone([sku("A", **{"Hàng đang về": 350, "Tổng tồn kho": 5}), sku("B")],
                        stock_rows=[])
        self.assertEqual(r["status"], "OK")
        self.assertEqual(self._p("A")["incoming_qty"], 350)
        self.assertIsNone(self._p("B")["incoming_qty"])
        self.assertNotIn("Hàng đang về", json.loads(self._p("A")["extra"] or "{}"))
        self.assertIn("incoming_qty", dict(C.GROUPS)["Tồn kho"])

    def test_gom_so_luong_da_giu_theo_model_chuan(self):
        self._clone([sku("A"), sku("B"), sku("C")],
                    stock_rows=[("A", 3), ("A", 4), ("B", 0), ("KHÔNG CÓ", 9)])
        self.assertEqual(self._p("A")["reserved_qty"], 7)
        self.assertEqual(self._p("B")["reserved_qty"], 0)
        self.assertEqual(self._p("C")["reserved_qty"], 0)

    def test_thieu_sheet_stockuptodate_van_clone_ok(self):
        r = self._clone([sku("A")], stock_rows=None)
        self.assertEqual(r["status"], "OK")
        self.assertIsNone(self._p("A")["reserved_qty"])
        kinds = [x[0] for x in self.conn.execute(
            "SELECT kind FROM run_warnings WHERE run_id=?", (r["run_id"],))]
        self.assertIn("NO_STOCK_SHEET", kinds)

    def test_doi_giu_khong_sinh_dong_sua(self):
        self._clone([sku("A")], stock_rows=[("A", 1)])
        r = self._clone([sku("A")], stock_rows=[("A", 5)])
        self.assertEqual(r["rows_changed"], 0)
        self.assertEqual(self._p("A")["reserved_qty"], 5)


class TestNangCapV5LenV6(unittest.TestCase):
    """DB v5 lên v6: thêm incoming_qty (điền từ extra "Hàng đang về") và reserved_qty."""

    def setUp(self):
        from tests.test_db_migrate import _ddl_v2
        self.tmp = Path(tempfile.mkdtemp())
        self.path = self.tmp / "pp.db"
        conn = db.connect(self.path)
        conn.executescript(_ddl_v2(["incoming_qty"]).replace("('db_version', '2')", "('db_version', '5')"))
        conn.execute("ALTER TABLE sync_runs ADD COLUMN stock_changed INTEGER NOT NULL DEFAULT 0")
        for stmt in db._DDL_STOCK:
            conn.execute(stmt)
        conn.execute(
            "INSERT INTO products(model_norm, model, brand, extra, is_present, created_at, updated_at) "
            "VALUES('ABC-100','ABC-100','Tengen',?,1,'t','t')",
            (json.dumps({"Hàng đang về": "150", "Cột lạ": "x"}, ensure_ascii=False),))
        conn.commit()
        conn.close()

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_migrate_v5_v6_dien_incoming_tu_extra(self):
        conn = db.open_db(self.path)
        try:
            self.assertEqual(db.SCHEMA_VERSION, 6)
            self.assertEqual(db.get_setting(conn, "db_version"), "6")
            r = conn.execute("SELECT incoming_qty, reserved_qty, extra FROM products").fetchone()
            self.assertEqual(r["incoming_qty"], 150)
            self.assertIsNone(r["reserved_qty"])
            self.assertEqual(json.loads(r["extra"]), {"Cột lạ": "x"})
        finally:
            conn.close()
        self.assertEqual([b.name for b in self.tmp.glob("*.bak")], ["pp-v5.bak"])


if __name__ == "__main__":
    unittest.main()
