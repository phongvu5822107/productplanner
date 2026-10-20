"""Nâng cấp DB v1 (cell_changes, 5 cột nằm trong extra) lên v2. Một chiều.

model_norm hạt giống dùng 'ABC-100'/'XYZ-200' (giữ dấu gạch ngang) vì
db.normalize_model không bỏ dấu gạch ngang — xem test_clone.py.
"""
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import clone, columns as C, db  # noqa: E402
from tests.helpers import make_workbook, sku  # noqa: E402

COT_MOI = ["pct_ship", "pct_sales_staff", "pct_marketing", "pct_other", "list_factor"]
# 20 cột của bản v4. DB v1/v2/v3 thật không có chúng, nên DDL giả lập cũng không.
COT_V4 = [k for k in C.CORE_KEYS if k.startswith(("cost_", "so_", "sale_"))]
# Cột của bản v5.
COT_V5 = ["carton_qty"]


def _ddl_products_v1():
    cols = ",\n  ".join(f'"{c.key}" {db._SQL_TYPE[c.kind]}'
                        for c in C.CORE if c.key != "model" and c.key not in COT_MOI + COT_V4 + COT_V5)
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
    "Cột lạ": "5",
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
            self.assertEqual(db.get_setting(conn, "db_version"), str(db.SCHEMA_VERSION))
            cols = {r[1] for r in conn.execute("PRAGMA table_info(products)")}
            self.assertTrue(set(COT_MOI) <= cols)
            self.assertIn("stock_changes", self._bang(conn))
            self.assertTrue({"stock_mb", "stock_mn", "stock_total"} <= cols)
            cot_runs = {r[1] for r in conn.execute("PRAGMA table_info(sync_runs)")}
            self.assertIn("stock_changed", cot_runs)
        finally:
            conn.close()

    def test_nam_cot_dien_tu_extra_va_khoa_bien_khoi_extra(self):
        conn = db.open_db(self.path)
        try:
            row = conn.execute("SELECT * FROM products WHERE model_norm='ABC-100'").fetchone()
            self.assertEqual(row["pct_ship"], 0.005)
            self.assertEqual(row["pct_sales_staff"], 0.03)
            self.assertEqual(row["list_factor"], 2.2)
            self.assertEqual(json.loads(row["extra"]), {"Cột lạ": "5"})
            row2 = conn.execute("SELECT * FROM products WHERE model_norm='XYZ-200'").fetchone()
            self.assertIsNone(row2["pct_ship"])
            self.assertIsNone(row2["extra"])
        finally:
            conn.close()

    def test_vacuum_thu_nho_file(self):
        conn = db.open_db(self.path)
        # VACUUM ở chế độ WAL không thu nhỏ .db ngay nếu không checkpoint —
        # kiểm ngay khi conn còn mở, trước khi đóng tự động checkpoint hộ.
        wal = Path(str(self.path) + "-wal")
        if wal.exists():
            self.assertLessEqual(wal.stat().st_size, 1 << 20)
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
            self.assertEqual(db.get_setting(conn, "db_version"), str(db.SCHEMA_VERSION))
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
                   (34, "Hệ số giá list"), (57, "Cột lạ")]   # 33 đã là "Giá List" trong BASIC_HEADERS
            make_workbook(xlsx, [sku("ABC-100", **{
                "% Chi phí vận chuyển\n(từ kho đến khách hàng)": 0.005,
                "% Chi phí lương nhân sự trực tiếp bán hàng": 0.03,
                "% Chi phí Marketing": 0.02, "% Chi phí khác (dịch vụ, commission...)": 0.03,
                "Hệ số giá list": 2.2, "Cột lạ": 5}), sku("XYZ-200")], extra_headers=hdr)
            r = clone.run(conn, str(xlsx), trigger="test")
            self.assertEqual(r["status"], "OK")
            kinds = [x[0] for x in conn.execute("SELECT kind FROM changes WHERE run_id=?", (r["run_id"],))]
            self.assertEqual(kinds, [])
        finally:
            conn.close()

    def test_ban_cu_ghi_nguoc_roi_mo_lai_van_dien_du(self):
        """Bản code cũ mở được một DB v2: nó không biết 5 cột mới, tạo lại
        cell_changes và ghi ngược 5 giá trị vào extra, để cột NULL rồi hạ
        db_version về '1'. Lần mở kế bằng code mới phải dọn cell_changes VÀ
        điền lại 5 cột dù chúng không 'thiếu' — cột đã có sẵn, chỉ là rỗng."""
        db.open_db(self.path).close()

        conn = db.connect(self.path)
        conn.execute("CREATE TABLE cell_changes(id INTEGER PRIMARY KEY)")
        conn.execute(
            "UPDATE products SET pct_ship=NULL, extra=? WHERE model_norm='ABC-100'",
            (json.dumps(EXTRA_V1, ensure_ascii=False),))
        conn.execute("UPDATE settings SET value='1' WHERE key='db_version'")
        conn.commit()
        conn.close()

        conn = db.open_db(self.path)
        try:
            self.assertNotIn("cell_changes", self._bang(conn))
            row = conn.execute(
                "SELECT * FROM products WHERE model_norm='ABC-100'").fetchone()
            self.assertEqual(row["pct_ship"], 0.005)
            self.assertEqual(json.loads(row["extra"]), {"Cột lạ": "5"})
        finally:
            conn.close()

    def test_hong_giua_chung_thi_lan_mo_sau_lam_not(self):
        """migrate() phải nguyên tử: hỏng giữa chừng (ở đây giả bằng C.coerce
        ném lỗi trong lúc điền cột từ extra) không được để lại DB nửa vời —
        cell_changes đã xoá, cột mới NULL, khoá còn kẹt trong extra, mà
        db_version vẫn '1' nên lần mở sau không nhận ra còn dở."""
        with mock.patch.object(C, "coerce", side_effect=RuntimeError("boom")):
            with self.assertRaises(RuntimeError):
                db.open_db(self.path)

        # Kết nối MỚI, không phải conn vừa hỏng: DB phải y hệt trước migrate.
        kiem = db.connect(self.path)
        try:
            self.assertIn("cell_changes", self._bang(kiem))
            self.assertEqual(db.get_setting(kiem, "db_version"), "1")
        finally:
            kiem.close()

        # Lần mở sau, không patch, phải tự làm nốt — không cờ resume riêng.
        conn = db.open_db(self.path)
        try:
            self.assertNotIn("cell_changes", self._bang(conn))
            row = conn.execute("SELECT * FROM products WHERE model_norm='ABC-100'").fetchone()
            self.assertEqual(row["pct_ship"], 0.005)
            self.assertEqual(db.get_setting(conn, "db_version"), str(db.SCHEMA_VERSION))
        finally:
            conn.close()

    def test_vacuum_hong_khong_chan_khoi_dong(self):
        """VACUUM chỉ là dọn dẹp thêm sau khi migrate đã commit — hỏng thì
        open_db vẫn phải trả về một DB đã nâng cấp đầy đủ, không ném lỗi."""
        with mock.patch.object(db, "_vacuum", side_effect=RuntimeError("boom")):
            conn = db.open_db(self.path)
        try:
            self.assertNotIn("cell_changes", self._bang(conn))
            self.assertEqual(db.get_setting(conn, "db_version"), str(db.SCHEMA_VERSION))
        finally:
            conn.close()

    def test_db_phien_ban_moi_hon_thi_tu_choi(self):
        """migrate() so chuỗi db_version trước đây coi MỌI khác biệt (kể cả
        MỚI hơn) là 'chưa đúng bản', rồi ghi đè db_version về SCHEMA_VERSION —
        tức là tự hạ cấp một DB tương lai. Phải từ chối thẳng, không đụng gì."""
        conn = db.open_db(self.path)
        db.set_setting(conn, "db_version", "99")
        conn.commit()
        conn.close()

        with self.assertRaises(RuntimeError):
            db.open_db(self.path)

        kiem = db.connect(self.path)
        try:
            self.assertEqual(db.get_setting(kiem, "db_version"), "99")
            self.assertIn("changes", self._bang(kiem))
        finally:
            kiem.close()

    def test_fts5_co_san_tu_truoc_khong_hong_sau_migrate(self):
        """Biến thể fixture thứ hai: một DB v1 thật đã bật FTS5 từ trước (đây
        là trường hợp thường gặp — FTS5 có từ trước Task 3), khác fixture
        chính ở trên vốn không có FTS5. migrate() (DROP/ALTER trên products)
        không được làm hỏng chỉ mục fts5 external-content đã tồn tại và đã
        được lập đầy đủ qua trigger từ lúc insert."""
        probe = db.connect(":memory:")
        co_fts5 = db.has_fts5(probe)
        probe.close()
        if not co_fts5:
            self.skipTest("SQLite ở máy này không có FTS5")

        path = self.tmp / "v1_fts.db"
        conn = db.connect(path)
        conn.executescript(_ddl_products_v1())
        conn.executescript(db.FTS_SCHEMA)
        conn.execute(
            "INSERT INTO products(model_norm, model, brand, extra, is_present, created_at, updated_at) "
            "VALUES('ABC-100','ABC-100','Tengen',?,1,'t','t')", (json.dumps(EXTRA_V1, ensure_ascii=False),))
        conn.execute(
            "INSERT INTO products(model_norm, model, brand, is_present, created_at, updated_at) "
            "VALUES('XYZ-200','XYZ-200','Tengen',1,'t','t')")
        conn.commit()
        conn.close()

        conn = db.open_db(path)
        try:
            xlsx = self.tmp / "m_fts.xlsx"
            make_workbook(xlsx, [sku("ABC-100"), sku("NEW-1")])
            r = clone.run(conn, str(xlsx), trigger="test")
            self.assertEqual(r["status"], "OK")
            try:
                conn.execute("INSERT INTO products_fts(products_fts) VALUES('integrity-check')")
            except Exception as exc:                            # noqa: BLE001
                self.fail(f"chỉ mục fts5 hỏng sau migrate: {exc}")
        finally:
            conn.close()


def _ddl_v2(cot_bo):
    """DDL của bản v2: đủ bảng changes, thiếu ba cột tồn kho và stock_changed."""
    cols = ",\n  ".join(f'"{c.key}" {db._SQL_TYPE[c.kind]}'
                        for c in C.CORE if c.key != "model" and c.key not in cot_bo)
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
CREATE TABLE changes (id INTEGER PRIMARY KEY AUTOINCREMENT, run_id INTEGER NOT NULL,
  kind TEXT NOT NULL, sku_id INTEGER, model_norm TEXT, field TEXT, label TEXT,
  old_value TEXT, new_value TEXT, changed_at TEXT NOT NULL);
CREATE TABLE schema_log (id INTEGER PRIMARY KEY AUTOINCREMENT, run_id INTEGER NOT NULL,
  position INTEGER, header_text TEXT, mapped_to TEXT, status TEXT NOT NULL);
CREATE TABLE run_warnings (id INTEGER PRIMARY KEY AUTOINCREMENT, run_id INTEGER NOT NULL,
  kind TEXT NOT NULL, model TEXT, excel_row INTEGER, detail TEXT);
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT);
INSERT INTO settings VALUES ('db_version', '2');
"""


class TestNangCapV2LenV3(unittest.TestCase):
    """DB v2 (bản code trước đã clone Excel có ba cột tồn kho → giá trị nằm
    trong extra) lên v3: thêm cột/bảng, điền từ extra, không xoá gì."""

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.path = self.tmp / "v2.db"
        conn = db.connect(self.path)
        conn.executescript(_ddl_v2(C.STOCK_KEYS + COT_V4 + COT_V5))
        extra = {"Miền bắc": "5", "Miền Nam": "0", "Tổng": "5", "Cột lạ": "9"}
        conn.execute(
            "INSERT INTO products(model_norm, model, brand, extra, is_present, created_at, updated_at) "
            "VALUES('ABC-100','ABC-100','Tengen',?,1,'t','t')", (json.dumps(extra, ensure_ascii=False),))
        conn.execute("INSERT INTO sync_runs(started_at, trigger, status) VALUES('t','test','OK')")
        conn.execute("INSERT INTO changes(run_id, kind, sku_id, model_norm, changed_at) "
                     "VALUES(1,'MODEL_ADDED',1,'ABC-100','t')")
        conn.commit()
        conn.close()

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def _bang(self, conn):
        return {r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'")}

    def test_len_v3_du_cot_bang_va_dien_tu_extra(self):
        conn = db.open_db(self.path)
        try:
            self.assertEqual(db.get_setting(conn, "db_version"), str(db.SCHEMA_VERSION))
            self.assertIn("stock_changes", self._bang(conn))
            self.assertIn("changes", self._bang(conn))
            row = conn.execute("SELECT * FROM products WHERE model_norm='ABC-100'").fetchone()
            self.assertEqual((row["stock_mb"], row["stock_mn"], row["stock_total"]), (5.0, 0.0, 5.0))
            self.assertEqual(json.loads(row["extra"]), {"Cột lạ": "9"})
            run = conn.execute("SELECT stock_changed FROM sync_runs").fetchone()
            self.assertEqual(run["stock_changed"], 0)
            n = conn.execute("SELECT COUNT(*) c FROM changes").fetchone()["c"]
            self.assertEqual(n, 1)
        finally:
            conn.close()

    def test_khong_vacuum_khi_chi_them(self):
        with mock.patch.object(db, "_vacuum_an_toan") as v:
            conn = db.open_db(self.path)
            conn.close()
        v.assert_not_called()

    def test_hong_giua_chung_rollback_roi_lam_not(self):
        with mock.patch.object(C, "coerce", side_effect=RuntimeError("boom")):
            with self.assertRaises(RuntimeError):
                db.open_db(self.path)
        kiem = db.connect(self.path)
        try:
            self.assertEqual(db.get_setting(kiem, "db_version"), "2")
            cols = {r[1] for r in kiem.execute("PRAGMA table_info(products)")}
            self.assertNotIn("stock_mb", cols)
        finally:
            kiem.close()
        conn = db.open_db(self.path)
        try:
            self.assertEqual(db.get_setting(conn, "db_version"), str(db.SCHEMA_VERSION))
            row = conn.execute("SELECT stock_mb FROM products").fetchone()
            self.assertEqual(row["stock_mb"], 5.0)
        finally:
            conn.close()

    def test_ban_v1_ghi_nguoc_ton_kho_roi_mo_lai_dien_du(self):
        """Chỉ bản v1 mở được DB v3 (v2 từ chối): nó tạo lại cell_changes và
        ghi tồn kho ngược vào extra, để stock_mb đứng yên ở giá trị cũ. Mở lại
        bằng v3 phải dọn cell_changes VÀ điền lại ba cột tồn kho từ extra."""
        db.open_db(self.path).close()

        conn = db.connect(self.path)
        conn.execute("CREATE TABLE cell_changes(id INTEGER PRIMARY KEY)")
        conn.execute("UPDATE products SET extra=? WHERE model_norm='ABC-100'",
                     (json.dumps({"Miền bắc": "9"}, ensure_ascii=False),))
        conn.commit()
        conn.close()

        conn = db.open_db(self.path)
        try:
            self.assertNotIn("cell_changes", self._bang(conn))
            row = conn.execute("SELECT * FROM products WHERE model_norm='ABC-100'").fetchone()
            self.assertEqual(row["stock_mb"], 9.0)
            self.assertIsNone(row["extra"])
            self.assertEqual(db.get_setting(conn, "db_version"), str(db.SCHEMA_VERSION))
        finally:
            conn.close()

    def test_mo_lan_hai_khong_lam_gi(self):
        db.open_db(self.path).close()
        conn = db.connect(self.path)
        try:
            self.assertFalse(db.migrate(conn))
        finally:
            conn.close()

    def test_tu_choi_ban_moi_hon(self):
        db.open_db(self.path).close()
        conn = db.connect(self.path)
        db.set_setting(conn, "db_version", str(db.SCHEMA_VERSION + 1))
        conn.commit()
        conn.close()
        with self.assertRaises(RuntimeError):
            db.open_db(self.path)


def _ddl_v3():
    """DB v3: đủ tồn kho và stock_changes, thiếu 20 cột v4."""
    return _ddl_v2(COT_V4 + COT_V5).replace("('db_version', '2')", "('db_version', '3')")


EXTRA_V3 = {"Chi phí Marketing": "34174.4", "SO T4": "17", "Total": "20",
            "Trạng thái": "TỒN CHẾT", "Tần suất": "3", "Cột lạ": "x"}


class TestNangCapV3LenV4(unittest.TestCase):
    """DB v3 (20 cột nằm trong extra) lên v4: thêm cột, điền theo KIỂU cột,
    sao lưu trước khi nâng."""

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.path = self.tmp / "pp.db"
        conn = db.connect(self.path)
        conn.executescript(_ddl_v3())
        conn.execute("ALTER TABLE sync_runs ADD COLUMN stock_changed INTEGER NOT NULL DEFAULT 0")
        for stmt in db._DDL_STOCK:
            conn.execute(stmt)
        conn.execute(
            "INSERT INTO products(model_norm, model, brand, extra, is_present, created_at, updated_at) "
            "VALUES('ABC-100','ABC-100','Tengen',?,1,'t','t')",
            (json.dumps(EXTRA_V3, ensure_ascii=False),))
        conn.commit()
        conn.close()

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def _bak(self):
        return sorted(self.tmp.glob("*.bak"))

    def test_dien_theo_kieu_cot(self):
        conn = db.open_db(self.path)
        try:
            self.assertEqual(db.get_setting(conn, "db_version"), str(db.SCHEMA_VERSION))
            r = conn.execute("SELECT * FROM products").fetchone()
            self.assertEqual(r["cost_marketing_vnd"], 34174.4)
            self.assertEqual(r["so_m04"], 17.0)
            self.assertEqual(r["sale_status"], "TỒN CHẾT")   # chữ, không bị ép thành NULL
            self.assertEqual(r["sale_freq"], 3.0)
            self.assertIsNone(r["so_total"])                  # "Total" không khớp mẫu SO <năm>
            self.assertEqual(json.loads(r["extra"]), {"Total": "20", "Cột lạ": "x"})
        finally:
            conn.close()

    def test_sao_luu_truoc_khi_nang(self):
        db.open_db(self.path).close()
        bak = self._bak()
        self.assertEqual([b.name for b in bak], ["pp-v3.bak"])
        k = db.connect(bak[0])
        try:
            self.assertEqual(db.get_setting(k, "db_version"), "3")
            cols = {r[1] for r in k.execute("PRAGMA table_info(products)")}
            self.assertNotIn("sale_status", cols)
        finally:
            k.close()

    def test_khong_ghi_de_ban_sao_luu_cu(self):
        cu = self.tmp / "pp-v3.bak"
        cu.write_bytes(b"ban cu")
        db.open_db(self.path).close()
        self.assertEqual(cu.read_bytes(), b"ban cu")
        self.assertEqual(len(self._bak()), 2)

    def test_mo_lan_hai_khong_sao_luu_them(self):
        db.open_db(self.path).close()
        db.open_db(self.path).close()
        self.assertEqual(len(self._bak()), 1)

    def test_hai_khoa_khop_mau_lay_nam_moi_nhat_khoa_kia_giu_lai(self):
        """Cùng luật với clone: năm mới nhất thắng, khoá năm cũ nằm lại extra."""
        conn = db.connect(self.path)
        conn.execute("UPDATE products SET extra=?", (json.dumps(
            {"SO 2026 (Updating)": "9", "SO 2025": "5"}, ensure_ascii=False),))
        conn.commit()
        conn.close()
        conn = db.open_db(self.path)
        try:
            r = conn.execute("SELECT so_total, extra FROM products").fetchone()
            self.assertEqual(r["so_total"], 9.0)
            self.assertEqual(json.loads(r["extra"]), {"SO 2025": "5"})
        finally:
            conn.close()

    def test_db_moi_khong_sao_luu(self):
        db.open_db(self.tmp / "moi.db").close()
        self.assertFalse(list(self.tmp.glob("moi*.bak")))



class TestNangCapV4LenV5(unittest.TestCase):
    """DB v4 lên v5: thêm cột Quy cách thùng, sao lưu -v4.bak trước."""

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.path = self.tmp / "pp.db"
        conn = db.connect(self.path)
        conn.executescript(_ddl_v2(COT_V5).replace("('db_version', '2')", "('db_version', '4')"))
        conn.execute("ALTER TABLE sync_runs ADD COLUMN stock_changed INTEGER NOT NULL DEFAULT 0")
        for stmt in db._DDL_STOCK:
            conn.execute(stmt)
        conn.execute(
            "INSERT INTO products(model_norm, model, brand, pack_qty, is_present, created_at, updated_at) "
            "VALUES('ABC-100','ABC-100','Tengen',6,1,'t','t')")
        conn.commit()
        conn.close()

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_them_cot_giu_du_lieu_va_sao_luu(self):
        conn = db.open_db(self.path)
        try:
            self.assertEqual(db.get_setting(conn, "db_version"), str(db.SCHEMA_VERSION))
            r = conn.execute("SELECT pack_qty, carton_qty FROM products").fetchone()
            self.assertEqual((r["pack_qty"], r["carton_qty"]), (6, None))
        finally:
            conn.close()
        self.assertEqual([b.name for b in self.tmp.glob("*.bak")], ["pp-v4.bak"])

    def test_sao_luu_hong_giua_chung_khong_de_lai_file_do(self):
        """Bản sao dở mang đúng tên README chỉ để khôi phục là cái bẫy."""
        with mock.patch.object(db, "_chep",
                               side_effect=db.sqlite3.OperationalError("disk full")):
            with self.assertRaises(db.sqlite3.OperationalError):
                db.open_db(self.path)
        self.assertEqual(list(self.tmp.glob("*.bak*")), [])


if __name__ == "__main__":
    unittest.main()
