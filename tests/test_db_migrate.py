"""Nâng cấp DB v1 (cell_changes, 5 cột nằm trong extra) lên v2. Một chiều.

Ghi chú lệch so với brief: model_norm hạt giống dùng 'ABC-100'/'XYZ-200' (giữ
dấu gạch ngang) thay vì 'ABC100'/'XYZ200'. db.normalize_model chỉ bỏ khoảng
trắng và dấu tiếng Việt, KHÔNG bỏ dấu gạch ngang (xem test_clone.py dùng
product("ABC-100") y hệt) — 'ABC100' không khớp giá trị normalize_model thật
sự sinh ra cho model 'ABC-100', nên test_clone_ngay_sau_nang_cap_khong_sinh_value_gia
sẽ không bao giờ khớp được sku cũ và luôn thấy MODEL_ADDED/MODEL_REMOVED giả.
"""
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import clone, columns as C, db  # noqa: E402
from tests.helpers import make_workbook, sku  # noqa: E402

COT_MOI = ["pct_ship", "pct_sales_staff", "pct_marketing", "pct_other", "list_factor"]


def _ddl_products_v1():
    cols = ",\n  ".join(f'"{c.key}" {db._SQL_TYPE[c.kind]}'
                        for c in C.CORE if c.key != "model" and c.key not in COT_MOI)
    return f"""
CREATE TABLE products (
  sku_id INTEGER PRIMARY KEY AUTOINCREMENT, model_norm TEXT NOT NULL UNIQUE,
  model TEXT NOT NULL, {cols}, extra TEXT, row_hash TEXT, excel_row INTEGER,
  first_seen_run INTEGER, last_seen_run INTEGER, is_present INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE sync_runs (run_id INTEGER PRIMARY KEY AUTOINCREMENT, started_at TEXT NOT NULL,
  finished_at TEXT, trigger TEXT NOT NULL, source_path TEXT, source_mtime REAL,
  source_size INTEGER, source_sha256 TEXT, status TEXT NOT NULL, rows_read INTEGER DEFAULT 0,
  rows_new INTEGER DEFAULT 0, rows_changed INTEGER DEFAULT 0, rows_gone INTEGER DEFAULT 0,
  rows_returned INTEGER DEFAULT 0, cells_changed INTEGER DEFAULT 0, note TEXT, error TEXT);
CREATE TABLE cell_changes (id INTEGER PRIMARY KEY AUTOINCREMENT, run_id INTEGER NOT NULL,
  sku_id INTEGER NOT NULL, model_norm TEXT NOT NULL, column_key TEXT, column_label TEXT,
  old_value TEXT, new_value TEXT, change_type TEXT NOT NULL, changed_at TEXT NOT NULL);
CREATE INDEX idx_changes_sku ON cell_changes(sku_id, run_id);
CREATE TABLE schema_log (id INTEGER PRIMARY KEY AUTOINCREMENT, run_id INTEGER NOT NULL,
  position INTEGER, header_text TEXT, mapped_to TEXT, status TEXT NOT NULL);
CREATE TABLE run_warnings (id INTEGER PRIMARY KEY AUTOINCREMENT, run_id INTEGER NOT NULL,
  kind TEXT NOT NULL, model TEXT, excel_row INTEGER, detail TEXT);
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT);
INSERT INTO settings VALUES ('db_version', '1');
"""


EXTRA_V1 = {
    "% Chi phí vận chuyển\n(từ kho đến khách hàng)": "0.005",
    "% Chi phí lương nhân sự trực tiếp bán hàng": "0.03",
    "% Chi phí Marketing": "0.02",
    "% Chi phí khác (dịch vụ, commission...)": "0.03",
    "Hệ số giá list": "2.2",
    "SO T1": "5",
}


class TestNangCap(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.path = self.tmp / "v1.db"
        conn = db.connect(self.path)
        conn.executescript(_ddl_products_v1())
        conn.execute(
            "INSERT INTO products(model_norm, model, brand, extra, is_present, created_at, updated_at) "
            "VALUES('ABC-100','ABC-100','Tengen',?,1,'t','t')", (json.dumps(EXTRA_V1, ensure_ascii=False),))
        conn.execute(
            "INSERT INTO products(model_norm, model, brand, is_present, created_at, updated_at) "
            "VALUES('XYZ-200','XYZ-200','Tengen',1,'t','t')")
        conn.execute("INSERT INTO sync_runs(started_at, trigger, status) VALUES('t','test','OK')")
        conn.executemany(
            "INSERT INTO cell_changes(run_id, sku_id, model_norm, column_key, old_value, new_value, "
            "change_type, changed_at) VALUES(1,1,'ABC-100','x',?,?,'CELL_UPDATE','t')",
            [("a" * 200, "b" * 200)] * 20000)
        conn.commit()
        conn.close()
        self.size_v1 = self.path.stat().st_size

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def _bang(self, conn):
        return {r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'")}

    def test_open_db_nang_cap_mot_lan(self):
        conn = db.open_db(self.path)
        try:
            self.assertNotIn("cell_changes", self._bang(conn))
            self.assertIn("changes", self._bang(conn))
            self.assertEqual(db.get_setting(conn, "db_version"), "2")
            cols = {r[1] for r in conn.execute("PRAGMA table_info(products)")}
            self.assertTrue(set(COT_MOI) <= cols)
        finally:
            conn.close()

    def test_nam_cot_dien_tu_extra_va_khoa_bien_khoi_extra(self):
        conn = db.open_db(self.path)
        try:
            row = conn.execute("SELECT * FROM products WHERE model_norm='ABC-100'").fetchone()
            self.assertEqual(row["pct_ship"], 0.005)
            self.assertEqual(row["pct_sales_staff"], 0.03)
            self.assertEqual(row["list_factor"], 2.2)
            self.assertEqual(json.loads(row["extra"]), {"SO T1": "5"})
            row2 = conn.execute("SELECT * FROM products WHERE model_norm='XYZ-200'").fetchone()
            self.assertIsNone(row2["pct_ship"])
            self.assertIsNone(row2["extra"])
        finally:
            conn.close()

    def test_vacuum_thu_nho_file(self):
        conn = db.open_db(self.path)
        conn.close()
        self.assertLess(self.path.stat().st_size, self.size_v1 // 2)

    def test_mo_lan_hai_khong_lam_gi(self):
        db.open_db(self.path).close()
        conn = db.open_db(self.path)
        try:
            self.assertFalse(db.migrate(conn))
        finally:
            conn.close()

    def test_db_moi_khong_can_nang_cap(self):
        conn = db.open_db(":memory:")
        try:
            self.assertFalse(db.migrate(conn))
            self.assertNotIn("cell_changes", self._bang(conn))
            self.assertEqual(db.get_setting(conn, "db_version"), "2")
        finally:
            conn.close()

    def test_clone_ngay_sau_nang_cap_khong_sinh_value_gia(self):
        """Năm cột đã được điền từ extra, nên lần clone kế không thấy chúng đi
        từ trống lên giá trị."""
        conn = db.open_db(self.path)
        try:
            xlsx = self.tmp / "m.xlsx"
            hdr = [(24, "% Chi phí vận chuyển\n(từ kho đến khách hàng)"),
                   (25, "% Chi phí lương nhân sự trực tiếp bán hàng"),
                   (26, "% Chi phí Marketing"), (27, "% Chi phí khác (dịch vụ, commission...)"),
                   (34, "Hệ số giá list"), (57, "SO T1")]   # 33 đã là "Giá List" trong BASIC_HEADERS
            make_workbook(xlsx, [sku("ABC-100", **{
                "% Chi phí vận chuyển\n(từ kho đến khách hàng)": 0.005,
                "% Chi phí lương nhân sự trực tiếp bán hàng": 0.03,
                "% Chi phí Marketing": 0.02, "% Chi phí khác (dịch vụ, commission...)": 0.03,
                "Hệ số giá list": 2.2, "SO T1": 5}), sku("XYZ-200")], extra_headers=hdr)
            r = clone.run(conn, str(xlsx), trigger="test")
            self.assertEqual(r["status"], "OK")
            kinds = [x[0] for x in conn.execute("SELECT kind FROM changes WHERE run_id=?", (r["run_id"],))]
            self.assertEqual(kinds, [])
        finally:
            conn.close()


if __name__ == "__main__":
    unittest.main()
