# Tồn kho: cột lõi, changelog riêng, panel — Implementation Plan

> **Trạng thái: ĐÃ SHIP — đối soát 2026-09-18.**
> Bằng chứng: `C.STOCK_KEYS` + 3 cột `stock_*`; `SCHEMA_VERSION = 3`, bảng
> `stock_changes`, `sync_runs.stock_changed`; `clone._log_stock`/`_stock_doi`;
> `app/stock.py` (`list_stock`, `sku_stock_history`, `summary`); route `stock`;
> `StockPanel.tsx` + `stock.css`; Drum "sáu mặt"; README mục "Tồn kho";
> `tests/test_ton_kho.py` (17) + `tests/test_stock_api.py` (16) xanh.
> Commit: `45422ba`, `6a1d729`, `7b9c25b`, `440e9ab`, `fb2b59a`, `0e4e969`, `4e12b9f`.


> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đọc ba cột tồn kho `Miền bắc`/`Miền Nam`/`Tổng` của `Master_Data` vào ba cột lõi, ghi thay đổi vào bảng riêng `stock_changes`, hiện tồn hiện tại trong panel "Tồn kho" mới và lịch sử tồn kho trong card SKU.

**Architecture:** Ba cột đi vào `products` qua cơ chế CORE sẵn có (không bắt buộc, không theo dõi qua `changes`). `clone._apply` so ba cột sau vòng so cột giá và ghi một dòng `stock_changes` chứa đủ ba cặp cũ→mới. Module mới `app/stock.py` phục vụ panel, card và tổng quan. DB v2→v3 thêm bảng/cột, không xoá gì. Frontend thêm mặt thứ sáu (slot 3) trên trống xoay.

**Tech Stack:** Python 3.11 + sqlite3 + openpyxl (backend, unittest); React 18 + TypeScript + Vite + Vitest/Testing Library (frontend).

**Spec:** `docs/superpowers/specs/2026-09-17-stock-changelog-design.md`

## Global Constraints

- Excel chỉ đọc (`read_only=True`), không bao giờ ghi.
- Không đọc sheet `Stockuptodate`; nguồn duy nhất là ba cột trong `Master_Data`.
- Trống ≠ 0: trống↔0 là sự kiện (D4). Một dòng `stock_changes` / model / lần chạy, đủ ba cặp (D5).
- Ba cột KHÔNG vào `REQUIRED_KEYS`, KHÔNG vào `TRACKED_KEYS`; `cells_changed` giữ nguyên nghĩa.
- Migrate nguyên tử (BEGIN…commit/rollback), điều kiện chạy theo cấu trúc thật; từ chối `db_version > 3`; v2→v3 không VACUUM.
- Không commit riêng trong `_apply`/`_log_stock`; `_finish_run` là điểm commit duy nhất.
- Không tạo route mới ngoài `stock`; `product`/`overview`/`runs` chỉ THÊM khoá, không đổi khoá cũ.
- Commit message không kèm trailer `Co-Authored-By`/`Claude-Session`.
- Chạy toàn bộ suite Python (`python3 -m unittest discover -s tests`) và Vitest (`cd frontend && npx vitest run`) xanh trước mỗi commit chạm code tương ứng.

---

### Task 1: Ba cột lõi, `STOCK_KEYS`, nhóm "Tồn kho", DB v3

**Files:**
- Modify: `app/columns.py` (sau `bonus_year` trong `_CORE`; sau `TRACKED_KEYS`; `GROUPS`)
- Modify: `app/db.py` (`SCHEMA_VERSION`, `SCHEMA`, `migrate`)
- Modify: `tests/helpers.py` (thêm `STOCK_HEADERS`)
- Modify: `tests/test_db_migrate.py` (assert version theo `db.SCHEMA_VERSION`; thêm lớp v2→v3)
- Create: `tests/test_ton_kho.py` (phần cột)

**Interfaces:**
- Produces: `C.STOCK_KEYS = ["stock_mb", "stock_mn", "stock_total"]`; cột `products.stock_mb/stock_mn/stock_total REAL`; bảng `stock_changes`; cột `sync_runs.stock_changed INTEGER NOT NULL DEFAULT 0`; `db.SCHEMA_VERSION == 3`; `tests.helpers.STOCK_HEADERS`.

- [x] **Step 1: Viết test cột (fail trước)**

Tạo `tests/test_ton_kho.py`:

```python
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
```

Thêm vào cuối `tests/helpers.py`:

```python
# Ba cột tồn kho BQ/BR/BS như Excel thật. Không nằm trong BASIC_HEADERS để
# các test cũ không bỗng nhiên có thêm ba cột; test tồn kho truyền qua
# extra_headers=STOCK_HEADERS.
STOCK_HEADERS = [(69, "Miền bắc"), (70, "Miền Nam"), (71, "Tổng")]
```

- [x] **Step 2: Chạy test, xác nhận fail**

Run: `python3 -m unittest tests.test_ton_kho -v`
Expected: FAIL/ERROR — `AttributeError: module 'app.columns' has no attribute 'STOCK_KEYS'`, bảng `stock_changes` không có.

- [x] **Step 3: `app/columns.py`**

Trong `_CORE`, ngay sau dòng `("bonus_year", ...)` và trước comment "Lợi nhuận phân quyền — kênh Tủ Bảng", thêm:

```python
    # Tồn kho — ba cột BQ/BR/BS dưới tiêu đề khối "Dữ liệu tồn kho" (tháng
    # 9/2026). Excel tính Tổng, tool chỉ lưu và so. Không bắt buộc, không đi
    # qua bảng changes: thay đổi ghi vào stock_changes riêng, xem STOCK_KEYS.
    ("stock_mb",           "Miền bắc",                        "num",  None),
    ("stock_mn",           "Miền Nam",                        "num",  None),
    ("stock_total",        "Tổng",                            "num",  None),
```

Sau `TRACKED_KEYS = [...]` thêm:

```python
# Ba cột tồn kho. Không nằm trong TRACKED_KEYS: đổi tồn kho ghi MỘT dòng
# stock_changes chứa đủ ba cặp cũ→mới (bảng có cột cố định), không phải ba
# dòng VALUE trong changes. Thứ tự này là thứ tự cột old_/new_ trong bảng.
STOCK_KEYS = ["stock_mb", "stock_mn", "stock_total"]
```

Trong `GROUPS`, sau tuple `("Giá bán", [...])` thêm:

```python
    ("Tồn kho", ["stock_mb", "stock_mn", "stock_total"]),
```

- [x] **Step 4: `app/db.py` — schema v3**

`SCHEMA_VERSION = 3`.

Trong `SCHEMA`, bảng `sync_runs`: sau dòng `cells_changed INTEGER DEFAULT 0,` thêm `stock_changed INTEGER NOT NULL DEFAULT 0,`.

Sau khối `CREATE INDEX IF NOT EXISTS idx_chg_sku ON changes(sku_id, id);` thêm:

```sql
CREATE TABLE IF NOT EXISTS stock_changes (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id     INTEGER NOT NULL REFERENCES sync_runs(run_id),
  sku_id     INTEGER NOT NULL REFERENCES products(sku_id),
  model_norm TEXT    NOT NULL,
  old_mb     REAL,
  new_mb     REAL,
  old_mn     REAL,
  new_mn     REAL,
  old_total  REAL,
  new_total  REAL,
  changed_at TEXT    NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_stk_sku ON stock_changes(sku_id, id);
CREATE INDEX IF NOT EXISTS idx_stk_run ON stock_changes(run_id);
```

Thêm helper cạnh `_co_bang`:

```python
def _co_cot(conn, table, name):
    return any(r[1] == name for r in conn.execute(f"PRAGMA table_info({table})"))
```

Sửa `migrate()`:

```python
    co_cu = _co_bang(conn, "cell_changes")
    hien_co = {r[1] for r in conn.execute("PRAGMA table_info(products)")}
    thieu = [c.key for c in C.CORE if c.key != "model" and c.key not in hien_co]
    thieu_stock_changed = not _co_cot(conn, "sync_runs", "stock_changed")
    thieu_bang_stock = not _co_bang(conn, "stock_changes")
    chua_dung_ban = phien_ban < SCHEMA_VERSION
    if not (co_cu or thieu or thieu_stock_changed or thieu_bang_stock or chua_dung_ban):
        return False

    conn.execute("BEGIN")
    try:
        if co_cu:
            conn.execute("DROP TABLE cell_changes")
        for key in thieu:
            conn.execute(f'ALTER TABLE products ADD COLUMN "{key}" {_SQL_TYPE[C.CORE_BY_KEY[key].kind]}')
        if thieu_stock_changed:
            conn.execute("ALTER TABLE sync_runs ADD COLUMN stock_changed INTEGER NOT NULL DEFAULT 0")
        if thieu_bang_stock:
            # init() đã executescript(SCHEMA) trước migrate() nên bình thường
            # bảng đã có; nhánh này chỉ chạy khi migrate() được gọi trực tiếp.
            # Không dùng executescript ở đây — nó COMMIT transaction đang mở.
            for stmt in _DDL_STOCK:
                conn.execute(stmt)
        khoa_can_dien = list(dict.fromkeys(
            thieu + (_COT_GIA_TU_EXTRA if co_cu else [])))
        if khoa_can_dien:
            _dien_cot_tu_extra(conn, khoa_can_dien)
        set_setting(conn, "db_version", str(SCHEMA_VERSION))
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    if co_cu:
        # Chỉ đường v1→v2 mới xoá gì đó đáng thu hồi. v2→v3 chỉ thêm — VACUUM
        # ở đây là chép lại cả file để không được gì.
        _vacuum_an_toan(conn)
    return True
```

Định nghĩa ngay trên `SCHEMA`:

```python
_DDL_STOCK = [
    """CREATE TABLE IF NOT EXISTS stock_changes (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id     INTEGER NOT NULL REFERENCES sync_runs(run_id),
  sku_id     INTEGER NOT NULL REFERENCES products(sku_id),
  model_norm TEXT    NOT NULL,
  old_mb     REAL,
  new_mb     REAL,
  old_mn     REAL,
  new_mn     REAL,
  old_total  REAL,
  new_total  REAL,
  changed_at TEXT    NOT NULL
)""",
    "CREATE INDEX IF NOT EXISTS idx_stk_sku ON stock_changes(sku_id, id)",
    "CREATE INDEX IF NOT EXISTS idx_stk_run ON stock_changes(run_id)",
]
```

và trong `SCHEMA` (f-string) chèn `{";".join(_DDL_STOCK)};` thay cho khối SQL viết tay ở trên — một nguồn DDL, dùng được cả trong `executescript` lẫn từng `execute` trong transaction của `migrate()`.

Cập nhật docstring `migrate()`: thêm đoạn "v2→v3: thêm ba cột tồn kho (đi qua `thieu`, điền từ extra như mọi cột lõi mới), bảng stock_changes, cột sync_runs.stock_changed. Không xoá gì nên không VACUUM."

Sửa `_dien_cot_tu_extra` docstring câu đầu: "Chuyển giá trị cột lõi từ products.extra sang cột riêng" (không còn "5 cột").

- [x] **Step 5: Cập nhật `tests/test_db_migrate.py`**

Bốn chỗ `self.assertEqual(db.get_setting(conn, "db_version"), "2")` (dòng ~91, ~134, ~209, ~220) đổi thành `str(db.SCHEMA_VERSION)`. Test `test_open_db_nang_cap_mot_lan` thêm hai assert:

```python
            self.assertIn("stock_changes", self._bang(conn))
            self.assertTrue({"stock_mb", "stock_mn", "stock_total"} <= cols)
            cot_runs = {r[1] for r in conn.execute("PRAGMA table_info(sync_runs)")}
            self.assertIn("stock_changed", cot_runs)
```

Thêm lớp mới ở cuối file (trước `if __name__`):

```python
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
        conn.executescript(_ddl_v2(C.STOCK_KEYS))
        extra = {"Miền bắc": "5", "Miền Nam": "0", "Tổng": "5", "SO T1": "9"}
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
            self.assertEqual(db.get_setting(conn, "db_version"), "3")
            self.assertIn("stock_changes", self._bang(conn))
            self.assertIn("changes", self._bang(conn))
            row = conn.execute("SELECT * FROM products WHERE model_norm='ABC-100'").fetchone()
            self.assertEqual((row["stock_mb"], row["stock_mn"], row["stock_total"]), (5.0, 0.0, 5.0))
            self.assertEqual(json.loads(row["extra"]), {"SO T1": "9"})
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
            self.assertEqual(db.get_setting(conn, "db_version"), "3")
            row = conn.execute("SELECT stock_mb FROM products").fetchone()
            self.assertEqual(row["stock_mb"], 5.0)
        finally:
            conn.close()

    def test_mo_lan_hai_khong_lam_gi(self):
        db.open_db(self.path).close()
        conn = db.connect(self.path)
        try:
            self.assertFalse(db.migrate(conn))
        finally:
            conn.close()

    def test_tu_choi_v4(self):
        db.open_db(self.path).close()
        conn = db.connect(self.path)
        db.set_setting(conn, "db_version", "4")
        conn.commit()
        conn.close()
        with self.assertRaises(RuntimeError):
            db.open_db(self.path)
```

Lưu ý cho `test_hong_giua_chung_rollback_roi_lam_not`: `init()` chạy `executescript(SCHEMA)` TRƯỚC `migrate()`, nên bảng `stock_changes` đã được tạo ngoài transaction — test chỉ khẳng định `db_version` và cột `products`, không khẳng định bảng chưa có.

- [x] **Step 6: Chạy test**

Run: `python3 -m unittest tests.test_ton_kho tests.test_db_migrate -v`
Expected: PASS toàn bộ.

Run: `python3 -m unittest discover -s tests 2>&1 | tail -3`
Expected: OK (một số test ở `test_cot_theo_doi.py`/`test_giao_dien.py` đếm cột hoặc nhóm có thể cần cập nhật số — sửa con số, không nới lỏng assert).

- [x] **Step 7: Commit**

```bash
git add app/columns.py app/db.py tests/helpers.py tests/test_ton_kho.py tests/test_db_migrate.py
git commit -m "columns+db: ba cột tồn kho, bảng stock_changes, sync_runs.stock_changed, DB v3"
```

---

### Task 2: Clone ghi `stock_changes`

**Files:**
- Modify: `app/clone.py` (`_apply`, `_finish_run`, hàm mới `_log_stock`, `_stock_doi`, module docstring mục 5)
- Modify: `tests/test_ton_kho.py` (thêm lớp clone)

**Interfaces:**
- Consumes: `C.STOCK_KEYS`, bảng `stock_changes`, cột `sync_runs.stock_changed` (Task 1).
- Produces: `clone._log_stock(conn, run_id, sku_id, model_norm, old, new)`; `clone._stock_doi(old_row, current) -> bool`; `counts["stock_changed"]`; `run()` trả về dict có `stock_changed`.

- [x] **Step 1: Viết test clone (fail trước)**

Thêm vào `tests/test_ton_kho.py`, sau `TestSchemaV3`:

```python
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
```

Thêm `from unittest import mock` vào đầu file test.

- [x] **Step 2: Chạy test, xác nhận fail**

Run: `python3 -m unittest tests.test_ton_kho.TestCloneTonKho -v`
Expected: FAIL — `KeyError: 'stock_changed'` hoặc `stock_rows` rỗng.

- [x] **Step 3: `app/clone.py`**

Module docstring, mục 5 → "5. Log chỉ ghi khoá trong columns.TRACKED_KEYS, sự kiện model, tham số dòng 2. Tồn kho (columns.STOCK_KEYS) ghi vào bảng riêng stock_changes, một dòng đủ ba cặp. Cột khác chỉ được cập nhật."

Sau `_log(...)` thêm:

```python
def _so_stock(value):
    """Chuỗi to_text của một ô tồn kho → số để lưu vào cột REAL. None giữ None."""
    return None if value is None else float(value)


def _stock_doi(old_row, current):
    """Ba cột tồn kho có ô nào khác giữa DB và Excel không.

    So bằng to_text như cột giá: trống ≠ 0 (quy tắc D4 của spec) — ô bị xoá
    trắng là một sự kiện, không phải "về 0".
    """
    return any(to_text(old_row[k], "num") != current[k] for k in C.STOCK_KEYS)


def _log_stock(conn, run_id, sku_id, model_norm, old, new):
    """Một dòng stock_changes chứa đủ ba cặp cũ→mới.

    old/new: dict khoá STOCK_KEYS → chuỗi to_text hoặc None (old có thể là
    None hoàn toàn khi model mới/quay lại — khi đó ba ô cũ đều NULL).
    """
    old = old or {}
    conn.execute(
        "INSERT INTO stock_changes(run_id, sku_id, model_norm, old_mb, new_mb, "
        "old_mn, new_mn, old_total, new_total, changed_at) VALUES(?,?,?,?,?,?,?,?,?,?)",
        (run_id, sku_id, model_norm,
         _so_stock(old.get("stock_mb")), _so_stock(new["stock_mb"]),
         _so_stock(old.get("stock_mn")), _so_stock(new["stock_mn"]),
         _so_stock(old.get("stock_total")), _so_stock(new["stock_total"]),
         now()))


def _co_ton(current):
    return any(current[k] is not None for k in C.STOCK_KEYS)
```

Trong `_apply`:

- `counts = dict(rows_read=0, rows_new=0, rows_changed=0, rows_gone=0, rows_returned=0, cells_changed=0, stock_changed=0)`.
- Nhánh `if old is None:` — sau `counts["cells_changed"] += 1` và trước `continue`:

```python
            if _co_ton(current):
                _log_stock(conn, run_id, sku_id, model_norm, None, current)
                counts["stock_changed"] += 1
```

- Nhánh `if returned:` — sau `_log(conn, run_id, KIND_ADDED, ...)`:

```python
            if _co_ton(current):
                _log_stock(conn, run_id, sku_id, model_norm, None, current)
                counts["stock_changed"] += 1
```

- Trong khối `if not returned:` (vòng so `TRACKED_KEYS`), sau vòng `for col in C.CORE:` và trước `counts["rows_changed"] += 1`:

```python
            if _stock_doi(old, current):
                cu = {k: to_text(old[k], "num") for k in C.STOCK_KEYS}
                _log_stock(conn, run_id, sku_id, model_norm, cu, current)
                counts["stock_changed"] += 1
```

Đọc kỹ cấu trúc `if not returned:` hiện tại (hai khối tách nhau: một cho vòng so, một cho `rows_changed`) — đặt đoạn tồn kho trong khối vòng so, ngay sau `for`.

`_finish_run`: thêm `stock_changed=?` vào câu UPDATE (sau `cells_changed=?`) và `counts.get("stock_changed", 0)` vào tuple đúng vị trí.

- [x] **Step 4: Chạy test**

Run: `python3 -m unittest tests.test_ton_kho -v`
Expected: PASS.

Run: `python3 -m unittest discover -s tests 2>&1 | tail -3`
Expected: OK. `test_clone_savepoint.py` có thể khẳng định danh sách cột của `sync_runs` hoặc dict trả về — nếu vỡ vì thêm khoá `stock_changed`, cập nhật kỳ vọng cho đúng.

- [x] **Step 5: Commit**

```bash
git add app/clone.py tests/test_ton_kho.py
git commit -m "clone: ghi stock_changes một dòng đủ ba cặp, đếm stock_changed"
```

---

### Task 3: `app/stock.py` + API + tổng quan

**Files:**
- Create: `app/stock.py`
- Modify: `app/api.py` (`product`, `ROUTES`, hàm `do_stock`)
- Modify: `app/overview.py` (`build`)
- Create: `tests/test_stock_api.py`

**Interfaces:**
- Consumes: cột `products.stock_*`, bảng `stock_changes` (Task 1/2).
- Produces: `stock.list_stock(conn, q=None, order="total", direction="desc", limit=40, offset=0)`; `stock.sku_stock_history(conn, sku_id, limit=200)`; `stock.summary(conn)`; route `stock`; `product` trả thêm `stock_history`; `overview.build()` trả thêm `stock`.

- [x] **Step 1: Viết test (fail trước)**

Tạo `tests/test_stock_api.py`:

```python
"""API tồn kho: danh sách, lịch sử một SKU, tổng hợp."""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import api, clone, db, overview, stock  # noqa: E402
from tests.helpers import STOCK_HEADERS, make_workbook, sku  # noqa: E402


def ton(mb=None, mn=None, tong=None):
    d = {}
    if mb is not None: d["Miền bắc"] = mb
    if mn is not None: d["Miền Nam"] = mn
    if tong is not None: d["Tổng"] = tong
    return d


class StockCase(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "master.xlsx"
        self.conn = db.open_db(":memory:")
        self.rows = [
            sku("AAA-1", brand="Tengen",  **ton(5, 2, 7)),
            sku("BBB-2", brand="Megmeet", **ton(0, 9, 9), **{"Sản phẩm": "Biến tần lớn"}),
            sku("CCC-3", brand="Tengen",  **ton(mn=1)),          # Tổng trống
            sku("DDD-4", brand="Tengen"),                         # không có tồn
        ]
        make_workbook(self.xlsx, self.rows, extra_headers=STOCK_HEADERS)
        clone.run(self.conn, str(self.xlsx), trigger="test")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def call(self, name, payload=None):
        result, code = api.handle(self.conn, name, payload or {})
        self.assertEqual(code, 200, result)
        return result

    def models(self, res):
        return [it["model"] for it in res["items"]]


class TestDanhSach(StockCase):
    def test_chi_sku_co_it_nhat_mot_o(self):
        res = stock.list_stock(self.conn)
        self.assertEqual(res["total"], 3)
        self.assertNotIn("DDD-4", self.models(res))

    def test_mac_dinh_tong_giam_dan_null_cuoi(self):
        self.assertEqual(self.models(stock.list_stock(self.conn)), ["BBB-2", "AAA-1", "CCC-3"])

    def test_tang_dan_null_van_cuoi(self):
        res = stock.list_stock(self.conn, direction="asc")
        self.assertEqual(self.models(res), ["AAA-1", "BBB-2", "CCC-3"])

    def test_sap_theo_mb_mn_model(self):
        self.assertEqual(self.models(stock.list_stock(self.conn, order="mb")), ["AAA-1", "BBB-2", "CCC-3"])
        self.assertEqual(self.models(stock.list_stock(self.conn, order="mn")), ["BBB-2", "AAA-1", "CCC-3"])
        self.assertEqual(self.models(stock.list_stock(self.conn, order="model", direction="asc")),
                         ["AAA-1", "BBB-2", "CCC-3"])

    def test_order_la_thi_ve_total(self):
        res = stock.list_stock(self.conn, order="DROP TABLE", direction="sideways")
        self.assertEqual(self.models(res), ["BBB-2", "AAA-1", "CCC-3"])

    def test_loc_theo_model_va_ten(self):
        self.assertEqual(self.models(stock.list_stock(self.conn, q="bbb")), ["BBB-2"])
        self.assertEqual(self.models(stock.list_stock(self.conn, q="biến tần")), ["BBB-2"])
        self.assertEqual(stock.list_stock(self.conn, q="zzz")["total"], 0)

    def test_phan_trang_va_kep_limit(self):
        res = stock.list_stock(self.conn, limit=2, offset=0)
        self.assertEqual(len(res["items"]), 2)
        self.assertEqual(res["total"], 3)
        res2 = stock.list_stock(self.conn, limit=2, offset=2)
        self.assertEqual(self.models(res2), ["CCC-3"])
        self.assertEqual(stock.list_stock(self.conn, limit=0)["limit"], 1)
        self.assertEqual(stock.list_stock(self.conn, limit=9999)["limit"], 500)

    def test_hinh_dang_item(self):
        it = stock.list_stock(self.conn, q="AAA")["items"][0]
        self.assertEqual(set(it), {"sku_id", "brand", "model", "product_name",
                                   "stock_mb", "stock_mn", "stock_total"})

    def test_sku_da_roi_khong_hien(self):
        make_workbook(self.xlsx, self.rows[1:], extra_headers=STOCK_HEADERS)
        clone.run(self.conn, str(self.xlsx), trigger="test")
        self.assertNotIn("AAA-1", self.models(stock.list_stock(self.conn)))

    def test_route_stock(self):
        res = self.call("stock", {"q": "aaa", "order": "mb", "direction": "asc", "limit": 10})
        self.assertEqual(self.models(res), ["AAA-1"])


class TestLichSuVaTongHop(StockCase):
    def test_product_co_stock_history_moi_nhat_truoc(self):
        sku_id = self.conn.execute("SELECT sku_id FROM products WHERE model='AAA-1'").fetchone()["sku_id"]
        rows = list(self.rows)
        rows[0] = sku("AAA-1", brand="Tengen", **ton(6, 2, 8))
        make_workbook(self.xlsx, rows, extra_headers=STOCK_HEADERS)
        clone.run(self.conn, str(self.xlsx), trigger="test")
        detail = self.call("product", {"sku_id": sku_id})
        h = detail["stock_history"]
        self.assertEqual(len(h), 2)
        self.assertEqual((h[0]["old_mb"], h[0]["new_mb"]), (5.0, 6.0))
        self.assertIsNone(h[1]["old_mb"])
        self.assertIn("started_at", h[0])
        self.assertIn("history", detail)      # khoá cũ vẫn còn

    def test_overview_stock(self):
        d = overview.build(self.conn)
        self.assertEqual(d["stock"], {"skus": 2, "total_mb": 5.0, "total_mn": 12.0})

    def test_overview_stock_khong_co_gi(self):
        conn = db.open_db(":memory:")
        try:
            self.assertEqual(overview.build(conn)["stock"], {"skus": 0, "total_mb": 0, "total_mn": 0})
        finally:
            conn.close()

    def test_runs_co_stock_changed(self):
        res = self.call("runs")
        self.assertEqual(res["items"][0]["stock_changed"], 3)
```

- [x] **Step 2: Chạy test, xác nhận fail**

Run: `python3 -m unittest tests.test_stock_api -v`
Expected: ERROR — `ImportError: cannot import name 'stock'`.

- [x] **Step 3: `app/stock.py`**

```python
"""Tồn kho: danh sách tồn hiện tại, lịch sử một SKU, tổng hợp.

Chỉ đọc. Nguồn là ba cột lõi stock_mb/stock_mn/stock_total của `products`
(đọc từ Master_Data, Excel tính Tổng) và bảng `stock_changes` do clone ghi.
"""
from . import columns as C

ORDERS = {"total": "stock_total", "mb": "stock_mb", "mn": "stock_mn", "model": "model"}
MAX_LIMIT = 500

_CO_TON = " OR ".join(f'"{k}" IS NOT NULL' for k in C.STOCK_KEYS)


def _rows(conn, sql, args=()):
    return [dict(r) for r in conn.execute(sql, args).fetchall()]


def list_stock(conn, q=None, order="total", direction="desc", limit=40, offset=0):
    """SKU đang có, có ít nhất một ô tồn không NULL.

    NULL xếp cuối ở mọi chiều: một ô trống không phải "nhỏ nhất", nó là
    "không biết", và đứng đầu bảng khi sắp giảm dần sẽ đánh lừa người xem.
    """
    if order not in ORDERS:
        order = "total"
    col = ORDERS[order]
    direction = "asc" if direction == "asc" else "desc"
    limit = max(1, min(int(limit), MAX_LIMIT))
    offset = max(0, int(offset))

    where = f"is_present = 1 AND ({_CO_TON})"
    args = []
    if q:
        where += " AND (model LIKE ? COLLATE NOCASE OR product_name LIKE ? COLLATE NOCASE)"
        like = f"%{q.strip()}%"
        args += [like, like]

    items = _rows(conn, f"""
        SELECT sku_id, brand, model, product_name, stock_mb, stock_mn, stock_total
        FROM products WHERE {where}
        ORDER BY ("{col}" IS NULL), "{col}" {direction.upper()}, model COLLATE NOCASE
        LIMIT ? OFFSET ?
    """, [*args, limit, offset])
    total = conn.execute(f"SELECT COUNT(*) n FROM products WHERE {where}", args).fetchone()["n"]
    return {"total": total, "limit": limit, "offset": offset,
            "order": order, "direction": direction, "items": items}


def sku_stock_history(conn, sku_id, limit=200):
    """Dòng stock_changes của một SKU, mới nhất trước, kèm giờ bắt đầu lần chạy."""
    return _rows(conn, """
        SELECT s.id, s.run_id, r.started_at, s.old_mb, s.new_mb, s.old_mn, s.new_mn,
               s.old_total, s.new_total, s.changed_at
        FROM stock_changes s JOIN sync_runs r ON r.run_id = s.run_id
        WHERE s.sku_id = ? ORDER BY s.id DESC LIMIT ?
    """, (sku_id, limit))


def summary(conn):
    """skus = SKU có Tổng > 0; total_mb/total_mn = tổng theo miền. SUM NULL → 0."""
    row = conn.execute("""
        SELECT SUM(CASE WHEN stock_total > 0 THEN 1 ELSE 0 END) AS skus,
               SUM(stock_mb) AS total_mb, SUM(stock_mn) AS total_mn
        FROM products WHERE is_present = 1
    """).fetchone()
    return {"skus": row["skus"] or 0, "total_mb": row["total_mb"] or 0, "total_mn": row["total_mn"] or 0}
```

Kiểm tra `direction` tăng dần với NULL cuối: `ORDER BY (col IS NULL), col ASC` — NULL có `IS NULL = 1` nên xuống cuối ở cả hai chiều. Với `order="model"` cột `model` không NULL nên biểu thức vô hại.

- [x] **Step 4: `app/api.py` và `app/overview.py`**

`api.py`: import thêm `stock` (`from . import clone, columns as C, db as D, export, history, overview, search, stock, ui_settings`). Sửa `product`:

```python
def product(conn, p):
    item = search.get(conn, p["sku_id"])
    if not item:
        return {"error": "Không tìm thấy SKU"}
    return {"product": item,
            "history": history.sku_history(conn, p["sku_id"]),
            "stock_history": stock.sku_stock_history(conn, p["sku_id"])}
```

Thêm hàm và route:

```python
def do_stock(conn, p):
    return stock.list_stock(conn, p.get("q"), p.get("order", "total"),
                            p.get("direction", "desc"), p.get("limit", 40), p.get("offset", 0))
```

`ROUTES`: thêm `"stock": do_stock,` ngay sau `"duplicates"`.

`overview.py`: `from . import stock` ở đầu (kiểm tra không vòng import: `stock` chỉ import `columns`). Trong `build()` thêm `"stock": stock.summary(conn),` sau `"duplicates"`.

- [x] **Step 5: Chạy test**

Run: `python3 -m unittest tests.test_stock_api -v`
Expected: PASS.

Run: `python3 -m unittest discover -s tests 2>&1 | tail -3`
Expected: OK. `test_tong_quan.py` / `test_api.py` nếu so khớp tập khoá chính xác của `build()` hoặc `product` thì cập nhật kỳ vọng (thêm `stock` / `stock_history`).

- [x] **Step 6: Commit**

```bash
git add app/stock.py app/api.py app/overview.py tests/test_stock_api.py
git commit -m "api: route stock, product.stock_history, overview.stock"
```

---

### Task 4: Frontend — kiểu, API client, mặt thứ sáu, StockPanel

**Files:**
- Modify: `frontend/src/services/types.ts`, `frontend/src/services/api.ts`, `frontend/src/services/runStatus.ts`
- Modify: `frontend/src/cockpit/Drum.tsx` (`SLOTS`, `clampSlot`, docstring "năm mặt" → "sáu mặt")
- Create: `frontend/src/features/stock/StockPanel.tsx`, `frontend/src/features/stock/stock.css`
- Modify: `frontend/src/app/App.tsx`
- Modify: `frontend/src/test/fixtures.ts`, `frontend/src/test/server.ts`, `frontend/src/test/app.test.tsx`

**Interfaces:**
- Consumes: route `stock`, `overview.stock`, `Run.stock_changed` (Task 3).
- Produces: `api.stock(p)`; kiểu `StockItem`, `StockList`, `StockChange`, `StockOrder`; `Slot` mở rộng tới 3; component `StockPanel({ onOpen })`; `runSummary` có "· N tồn kho".

- [x] **Step 1: Kiểu và API client**

`types.ts` — thêm sau `MissingPage`:

```ts
export interface StockItem {
  sku_id: number
  brand: string | null
  model: string
  product_name: string | null
  stock_mb: number | null
  stock_mn: number | null
  stock_total: number | null
}

export type StockOrder = 'total' | 'mb' | 'mn' | 'model'

export interface StockList {
  total: number
  limit: number
  offset: number
  order: StockOrder
  direction: SortDir
  items: StockItem[]
}

/** Một lần đổi tồn kho của một SKU: đủ ba cặp, NULL = ô trống. */
export interface StockChange {
  id: number
  run_id: number
  started_at: string
  old_mb: number | null; new_mb: number | null
  old_mn: number | null; new_mn: number | null
  old_total: number | null; new_total: number | null
  changed_at: string
}
```

`Run` thêm `stock_changed: number` sau `cells_changed`. `Overview` thêm `stock: { skus: number; total_mb: number; total_mn: number }` sau `duplicates`.

`api.ts`: import thêm `StockList, StockOrder, StockChange`; đổi `product` thành
`post<{ product: Product; history: Change[]; stock_history: StockChange[] }>('product', { sku_id })`;
thêm sau `duplicates`:

```ts
  stock: (p: { q?: string; order?: StockOrder; direction?: SortDir; limit?: number; offset?: number }) =>
    post<StockList>('stock', p),
```

`runStatus.ts` — `runSummary` nhận thêm `stock_changed?: number` và sau dòng `cells_changed` thêm:

```ts
  if (r.stock_changed) parts.push(`${r.stock_changed} tồn kho`)
```

Cập nhật docstring ví dụ: `"3 mới · 47 sửa · 1 mất · 92 sự kiện · 12 tồn kho"`.

- [x] **Step 2: Drum sáu mặt**

`Drum.tsx`: `export const SLOTS = [-2, -1, 0, 1, 2, 3] as const`; `clampSlot`: `Math.max(-2, Math.min(3, n))`. Docstring đầu file: "Trống xoay năm mặt" → "Trống xoay sáu mặt (slot −2…3)"; chú thích nào nói "bốn mặt kia" sửa thành "các mặt kia". CSS không ghi cứng số mặt (mỗi mặt xoay `slot × ANG`), không cần sửa `drum.css`.

- [x] **Step 3: Fixture và server giả (test fail trước)**

`fixtures.ts`: `run` thêm `stock_changed: 12`; `overview` thêm `stock: { skus: 2, total_mb: 5, total_mn: 12 }`; thêm:

```ts
export const stockPage: StockList = {
  total: 3, limit: 40, offset: 0, order: 'total', direction: 'desc',
  items: [
    { sku_id: 2, brand: 'Megmeet', model: 'MV520G1-2S0.4B', product_name: 'Biến tần 220V 1 pha 0.4kW',
      stock_mb: 0, stock_mn: 9, stock_total: 9 },
    { sku_id: 1, brand: 'Megmeet', model: 'MV520G1-4T0.75B', product_name: 'Biến tần 380/480V 3 pha 0.75kW',
      stock_mb: 5, stock_mn: 2, stock_total: 7 },
    { sku_id: 3, brand: 'Tengen', model: 'TGM1NE-160L/3300 160A', product_name: 'Aptomat khối chỉnh dòng 160A 3P',
      stock_mb: null, stock_mn: 1, stock_total: null },
  ],
}

export const stockHistory: StockChange[] = [
  { id: 2, run_id: 5, started_at: '2026-09-17T08:05:00', old_mb: 5, new_mb: 6, old_mn: 2, new_mn: 2,
    old_total: 7, new_total: 8, changed_at: '2026-09-17T08:05:01' },
  { id: 1, run_id: 4, started_at: '2026-09-16T08:05:00', old_mb: null, new_mb: 5, old_mn: null, new_mn: 2,
    old_total: null, new_total: 7, changed_at: '2026-09-16T08:05:01' },
]
```

(import `StockList, StockChange` từ types.) `meta.columns` thêm ba cột `stock_mb/stock_mn/stock_total` kind `num` với nhãn `Miền bắc/Miền Nam/Tổng`; `meta.groups` thêm `{ title: 'Tồn kho', keys: ['stock_mb', 'stock_mn', 'stock_total'] }` sau "Giá bán"; `product()` mặc định thêm `stock_mb: 6, stock_mn: 2, stock_total: 8`.

`server.ts` — handler `product` trả thêm `stock_history: fx.stockHistory`; thêm handler:

```ts
    stock: (p) => {
      const q = String(p.q ?? '').toLowerCase()
      const order = (p.order as string) ?? 'total'
      const dir = (p.direction as SortDir) ?? 'desc'
      const key = ({ total: 'stock_total', mb: 'stock_mb', mn: 'stock_mn', model: 'model' } as
        Record<string, keyof StockItem>)[order] ?? 'stock_total'
      let list = [...fx.stockPage.items]
      if (q) list = list.filter((d) => `${d.model} ${d.product_name ?? ''}`.toLowerCase().includes(q))
      list.sort((a, b) => {
        const av = a[key], bv = b[key]
        if ((av === null) !== (bv === null)) return av === null ? 1 : -1
        if (av === null || bv === null) return a.model.localeCompare(b.model)
        const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv))
        return dir === 'desc' ? -cmp : cmp
      })
      const off = (p.offset as number) ?? 0
      const lim = (p.limit as number) ?? 40
      return { total: list.length, limit: lim, offset: off, order, direction: dir,
               items: list.slice(off, off + lim) }
    },
```

(import `StockItem` từ types.)

`app.test.tsx` — cập nhật test hiện có:

- "nạp bốn nguồn dữ liệu và dựng đủ năm khung" → "…đủ sáu khung": thêm `/Tồn kho/` vào danh sách heading.
- "không xoay quá hai nấc mỗi bên" → đổi tên "không xoay quá hai nấc trái, ba nấc phải" và thêm:

```ts
    await user.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}')
    expect(nav(/^Tồn kho/)).toHaveAttribute('aria-current', 'true')
```

- "bung xong thì bốn mặt kia thành inert" → thêm `/Tồn kho/` vào vòng `for`.
- "Lịch sử tải runs và mở được chi tiết": row tìm bằng `/7 mới/` vẫn đúng; thêm assert `expect(within(p).getByText(/12 tồn kho/)).toBeInTheDocument()` sau khi mở.

Thêm `describe('Tồn kho', ...)` mới:

```ts
describe('Tồn kho', () => {
  it('khung liệt kê tồn theo Tổng giảm dần và dòng tóm tắt', async () => {
    const user = await boot()
    await user.click(nav(/^Tồn kho/))
    const p = panel(/^Tồn kho$/)
    await within(p).findByText('MV520G1-2S0.4B')
    expect(within(p).getByText(/2 SKU có hàng/)).toBeInTheDocument()
    expect(within(p).getByText(/Miền Bắc 5/)).toBeInTheDocument()
    expect(within(p).getByText(/Miền Nam 12/)).toBeInTheDocument()
    const rows = within(p).getAllByRole('row').slice(1)   // bỏ dòng tiêu đề
    expect(rows[0]).toHaveTextContent('MV520G1-2S0.4B')
    expect(rows[2]).toHaveTextContent('—')                  // Tổng trống hiện gạch
    expect(srv.last('stock')).toMatchObject({ order: 'total', direction: 'desc', offset: 0 })
  })

  it('bấm tiêu đề cột đổi sắp xếp, bấm lại đảo chiều', async () => {
    const user = await boot()
    await user.click(nav(/^Tồn kho/))
    const p = panel(/^Tồn kho$/)
    await within(p).findByText('MV520G1-2S0.4B')
    await user.click(within(p).getByRole('button', { name: /^MB/ }))
    await waitFor(() => expect(srv.last('stock')).toMatchObject({ order: 'mb', direction: 'desc' }))
    await user.click(within(p).getByRole('button', { name: /^MB/ }))
    await waitFor(() => expect(srv.last('stock')).toMatchObject({ order: 'mb', direction: 'asc' }))
  })

  it('ô lọc gửi q đã debounce từ offset 0', async () => {
    const user = await boot()
    await user.click(nav(/^Tồn kho/))
    const p = panel(/^Tồn kho$/)
    await within(p).findByText('MV520G1-2S0.4B')
    await user.type(within(p).getByLabelText('Lọc tồn kho'), 'TGM1')
    await waitFor(() => expect(srv.last('stock')).toMatchObject({ q: 'TGM1', offset: 0 }))
    expect(await within(p).findByText('TGM1NE-160L/3300 160A')).toBeInTheDocument()
    expect(within(p).queryByText('MV520G1-2S0.4B')).not.toBeInTheDocument()
  })

  it('bấm dòng mở card', async () => {
    const user = await boot()
    await user.click(nav(/^Tồn kho/))
    const p = panel(/^Tồn kho$/)
    await user.click(await within(p).findByText('MV520G1-2S0.4B'))
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
  })

  it('không có dữ liệu thì nói rõ ba cột Excel đang trống', async () => {
    srv.setStock([])
    const user = await boot()
    await user.click(nav(/^Tồn kho/))
    expect(await within(panel(/^Tồn kho$/)).findByText(/ba cột Miền bắc/)).toBeInTheDocument()
  })
})
```

Thêm vào `FakeServer` interface và return: `setStock: (items: StockItem[]) => void` — gán vào biến `let stockItems = [...fx.stockPage.items]` mà handler `stock` dùng thay `fx.stockPage.items`.

- [x] **Step 4: Chạy Vitest, xác nhận fail**

Run: `cd frontend && npx vitest run 2>&1 | tail -15`
Expected: FAIL — không tìm thấy nút "Tồn kho", `StockPanel` chưa có.

- [x] **Step 5: `StockPanel.tsx` và `stock.css`**

`frontend/src/features/stock/StockPanel.tsx`:

```tsx
/** Khung Tồn kho: tồn hiện tại theo model, hai miền và Tổng.
 *
 *  Chỉ hiện trạng thái hiện tại. Lịch sử đổi tồn kho nằm trong card từng SKU
 *  — người dùng hỏi "mã này còn bao nhiêu" nhiều hơn "hôm qua mã nào đổi".
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { api, ApiError } from '@/services/api'
import { useApp } from '@/app/store'
import { ErrorState, Spinner } from '@/components/Bits'
import { Empty, LoadMore } from '@/components/List'
import { brandVar } from '@/services/brands'
import { count, num } from '@/services/format'
import type { SortDir, StockItem, StockOrder } from '@/services/types'
import './stock.css'

const PAGE = 40
const DEBOUNCE = 250

const COLS: { key: StockOrder; label: string }[] = [
  { key: 'model', label: 'Model' },
  { key: 'mb', label: 'MB' },
  { key: 'mn', label: 'MN' },
  { key: 'total', label: 'Tổng' },
]

function cell(v: number | null): string {
  return v === null || v === undefined ? '—' : num(v)
}

export function StockPanel({ onOpen }: { onOpen: (sku: number) => void }) {
  const { overview, dataVersion } = useApp()
  const [items, setItems] = useState<StockItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [more, setMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [text, setText] = useState('')
  const [q, setQ] = useState('')
  const [order, setOrder] = useState<StockOrder>('total')
  const [direction, setDirection] = useState<SortDir>('desc')
  const timer = useRef<number | null>(null)

  const load = useCallback(async (offset: number) => {
    try {
      const r = await api.stock({ q: q || undefined, order, direction, limit: PAGE, offset })
      setTotal(r.total)
      setItems((prev) => (offset === 0 ? r.items : [...prev, ...r.items]))
      setError(null)
    } catch (e: unknown) {
      setError(e instanceof ApiError ? e.message : String(e))
    } finally {
      setLoading(false); setMore(false)
    }
  }, [q, order, direction])

  useEffect(() => { setLoading(true); void load(0) }, [load, dataVersion])

  // Debounce ô lọc: gõ từng chữ không bắn từng request.
  const onText = (v: string) => {
    setText(v)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setQ(v.trim()), DEBOUNCE)
  }
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current) }, [])

  const sortBy = (key: StockOrder) => {
    if (key === order) setDirection((d) => (d === 'desc' ? 'asc' : 'desc'))
    else { setOrder(key); setDirection(key === 'model' ? 'asc' : 'desc') }
  }

  const s = overview?.stock
  const empty = !loading && !error && items.length === 0

  return (
    <section className="panel">
      <div className="panel__hd">
        <h2 className="panel__t">Tồn kho</h2>
        <span className="panel__n">{count(s?.skus ?? 0)}</span>
        <span className="panel__sub">
          {s ? `${count(s.skus)} SKU có hàng · Miền Bắc ${num(s.total_mb)} · Miền Nam ${num(s.total_mn)}` : ''}
        </span>
      </div>

      <div className="panel__bd">
        <input
          className="stk__q"
          type="search"
          value={text}
          onChange={(e) => onText(e.target.value)}
          placeholder="Lọc theo model hoặc tên"
          aria-label="Lọc tồn kho"
        />

        {loading && <Spinner />}
        {!loading && error && <ErrorState message={error} onRetry={() => void load(0)} />}

        {empty && (
          <Empty>
            {q
              ? 'Không có model khớp.'
              : 'Chưa có dữ liệu tồn kho — ba cột Miền bắc / Miền Nam / Tổng trong Excel đang trống.'}
          </Empty>
        )}

        {!loading && !error && items.length > 0 && (
          <>
            <table className="stk">
              <thead>
                <tr>
                  <th className="stk__b" aria-label="Hãng" />
                  {COLS.map((c) => (
                    <th key={c.key} className={c.key === 'model' ? '' : 'n'}>
                      <button
                        type="button"
                        className={`stk__sort ${order === c.key ? 'is-on' : ''}`}
                        onClick={() => sortBy(c.key)}
                        aria-sort={order === c.key ? (direction === 'asc' ? 'ascending' : 'descending') : undefined}
                      >
                        {c.label}{order === c.key ? (direction === 'asc' ? ' ↑' : ' ↓') : ''}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.sku_id} className="stk__row" onClick={() => onOpen(it.sku_id)}
                      tabIndex={0}
                      onKeyDown={(e) => { if (e.key === 'Enter') onOpen(it.sku_id) }}>
                    <td className="stk__b">
                      <i aria-hidden="true" style={{ ['--bc' as string]: `var(${brandVar(it.brand)})` }} />
                    </td>
                    <td>
                      <span className="stk__m">{it.model}</span>
                      {it.product_name && <span className="stk__s">{it.product_name}</span>}
                    </td>
                    <td className="n mono">{cell(it.stock_mb)}</td>
                    <td className="n mono">{cell(it.stock_mn)}</td>
                    <td className="n mono stk__t">{cell(it.stock_total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <LoadMore
              left={total - items.length}
              busy={more}
              onClick={() => { setMore(true); void load(items.length) }}
            />
          </>
        )}
      </div>
    </section>
  )
}
```

Kiểm tra `Empty` trong `components/List.tsx` nhận children (đã dùng ở MissingPricePanel). Kiểm tra `brandVar` và `useApp` đúng đường dẫn như MissingPricePanel.

`stock.css` (dùng token sẵn có trong `styles/tokens.css`; kiểm tra tên biến `--line`, `--raise-2`, `--tx-2`, `--tx-3`, `--sakura` tồn tại — nếu không, dùng biến tương đương có trong `list.css`):

```css
.stk__q {
  width: 100%; margin-bottom: 10px; padding: 7px 10px;
  border: 1px solid var(--line); border-radius: var(--r-md, 8px);
  background: var(--raise-1, transparent); color: var(--tx); font: inherit;
}
.stk__q:focus { outline: none; border-color: var(--sakura); }

.stk { width: 100%; border-collapse: collapse; font-size: 12px; }
.stk th { text-align: left; font-weight: 500; color: var(--tx-3); padding: 4px 6px; border-bottom: 1px solid var(--line); }
.stk th.n, .stk td.n { text-align: right; }
.stk__sort { all: unset; cursor: pointer; color: inherit; }
.stk__sort.is-on { color: var(--tx); }
.stk__row { cursor: pointer; }
.stk__row:hover, .stk__row:focus-visible { background: var(--raise-2); outline: none; }
.stk td { padding: 6px; border-bottom: 1px solid var(--line-1, var(--line)); vertical-align: top; }
.stk__b { width: 14px; padding-right: 0 !important; }
.stk__b i { display: inline-block; width: 6px; height: 6px; border-radius: 2px; background: var(--bc); }
.stk__m { display: block; }
.stk__s { display: block; font-size: 10.5px; color: var(--tx-3); }
.stk__t { font-weight: 600; }
```

- [x] **Step 6: Mặt thứ sáu trong `App.tsx`**

Import `StockPanel` từ `@/features/stock/StockPanel`. Trong mảng `faces`, sau mặt `slot: 2` (Lịch sử) thêm:

```tsx
    { slot: 3, label: 'Tồn kho', count: overview?.stock.skus ?? 0,
      node: <StockPanel onOpen={setOpenSku} /> },
```

- [x] **Step 7: Chạy Vitest và typecheck**

Run: `cd frontend && npx tsc --noEmit -p . && npx vitest run 2>&1 | tail -8`
Expected: 0 lỗi kiểu; toàn bộ test PASS (kể cả các test cũ đã cập nhật).

- [x] **Step 8: Commit**

```bash
git add frontend/src
git commit -m "frontend: khung Tồn kho (mặt thứ sáu), api.stock, runSummary đếm tồn kho"
```

---

### Task 5: Card SKU — nhóm Tồn kho và khối "Lịch sử tồn kho"

**Files:**
- Modify: `frontend/src/features/search/ProductCard.tsx`, `frontend/src/features/search/card.css`
- Modify: `frontend/src/test/app.test.tsx`

**Interfaces:**
- Consumes: `api.product(...).stock_history: StockChange[]` (Task 4), fixture `stockHistory`.

- [x] **Step 1: Test (fail trước)**

Thêm vào `describe('Card chi tiết', ...)` trong `app.test.tsx`:

```ts
  it('mở rộng thì nhóm Tồn kho hiện ba ô và lịch sử tồn kho', async () => {
    const user = await boot()
    const card = await openCard(user)
    await user.click(within(card).getByRole('button', { name: /Mở rộng/ }))
    expect(within(card).getByText('Tồn kho')).toBeInTheDocument()
    expect(within(card).getByText('Miền bắc')).toBeInTheDocument()
    const hist = within(card).getByText('Lịch sử tồn kho').closest('section') as HTMLElement
    const rows = within(hist).getAllByRole('listitem')
    expect(rows).toHaveLength(2)
    expect(rows[0]).toHaveTextContent('MB 5 → 6')
    expect(rows[0]).toHaveTextContent('Tổng 7 → 8')
    expect(rows[1]).toHaveTextContent('MB — → 5')
    // cặp không đổi in mờ
    expect(within(rows[0]).getByText(/MN 2 → 2/).closest('span')).toHaveClass('muted')
  })

  it('không có lịch sử tồn kho thì không hiện khối', async () => {
    srv.setStockHistory([])
    const user = await boot()
    const card = await openCard(user)
    await user.click(within(card).getByRole('button', { name: /Mở rộng/ }))
    expect(within(card).queryByText('Lịch sử tồn kho')).not.toBeInTheDocument()
  })
```

`server.ts`: thêm `setStockHistory: (list: StockChange[]) => void` vào `FakeServer`, biến `let stockHist = [...fx.stockHistory]`, handler `product` dùng `stock_history: stockHist`.

- [x] **Step 2: Chạy, xác nhận fail**

Run: `cd frontend && npx vitest run -t "Card chi tiết" 2>&1 | tail -12`
Expected: FAIL — "Lịch sử tồn kho" không tìm thấy.

- [x] **Step 3: `ProductCard.tsx`**

- Import thêm `StockChange` từ types; state `const [stockHist, setStockHist] = useState<StockChange[]>([])`; trong `.then` thêm `setStockHist(r.stock_history ?? [])`.
- Thêm helper trên component:

```tsx
function Pair({ label, a, b }: { label: string; a: number | null; b: number | null }) {
  const same = a === b
  const f = (v: number | null) => (v === null || v === undefined ? '—' : num(v))
  return (
    <span className={`shist__p mono ${same ? 'muted' : ''}`}>
      {label} {f(a)} → {f(b)}
    </span>
  )
}
```

- Sau `<section className="card__grp card__grp--last">` (Lịch sử thay đổi) — bỏ `card__grp--last` khỏi section đó và thêm section mới ngay sau nó:

```tsx
              {stockHist.length > 0 && (
                <section className="card__grp card__grp--last">
                  <p className="card__gt">Lịch sử tồn kho</p>
                  <ul className="chist">
                    {stockHist.slice(0, 20).map((h) => (
                      <li key={h.id}>
                        <span className="chist__t mono">{when(h.started_at ?? h.changed_at, true)}</span>
                        <span className="chist__d shist">
                          <Pair label="MB" a={h.old_mb} b={h.new_mb} />
                          <Pair label="MN" a={h.old_mn} b={h.new_mn} />
                          <Pair label="Tổng" a={h.old_total} b={h.new_total} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
```

Khi `stockHist` rỗng, section "Lịch sử thay đổi" phải giữ `card__grp--last` để padding đáy không mất: dùng `className={`card__grp ${stockHist.length ? '' : 'card__grp--last'}`}` cho section lịch sử thay đổi.

`card.css` thêm:

```css
.shist { display: flex; gap: 10px; flex-wrap: wrap; }
.shist__p.muted { color: var(--tx-3); }
```

- [x] **Step 4: Chạy Vitest và typecheck**

Run: `cd frontend && npx tsc --noEmit -p . && npx vitest run 2>&1 | tail -8`
Expected: PASS toàn bộ.

- [x] **Step 5: Commit**

```bash
git add frontend/src
git commit -m "card: nhóm Tồn kho và khối Lịch sử tồn kho"
```

---

### Task 6: README, build `web/`, kiểm tra toàn bộ

**Files:**
- Modify: `README.md`
- Modify: `web/` (kết quả `npm run build`)
- Modify: `tests/test_giao_dien.py` (nếu có test đối chiếu `web/` hoặc nhãn)

- [x] **Step 1: README**

Đọc README mục "Lịch sử" (~dòng 260) và bảng phiên bản DB (tìm `db_version` / "v2"). Thêm mục mới **"Tồn kho"** ngay sau mục Lịch sử, nội dung:

```markdown
## Tồn kho

Nguồn: ba cột `Miền bắc`, `Miền Nam`, `Tổng` (BQ–BS) trong `Master_Data`,
dưới tiêu đề khối `Dữ liệu tồn kho`. Tool đọc giá trị đã tính — Excel điền
bằng công thức hay dán số đều được, miễn đã lưu. Sheet `Stockuptodate`
không được đọc. Thiếu ba cột thì clone vẫn chạy, tồn kho để trống.

Khung **Tồn kho** (mặt ngoài cùng bên phải) liệt kê SKU có ít nhất một ô
tồn, mặc định Tổng giảm dần, ô trống xếp cuối và hiện `—`. Lọc theo model
hoặc tên; bấm tiêu đề cột để đổi sắp xếp; bấm dòng mở card.

Thay đổi tồn kho KHÔNG đi vào bảng `changes` và không đếm vào "sự kiện".
Mỗi model đổi bất kỳ ô nào trong ba ô sinh MỘT dòng trong bảng riêng
`stock_changes` chứa đủ ba cặp cũ→mới; ô trống và 0 là hai giá trị khác
nhau. Model mới (hoặc quay lại) có hàng thì dòng đầu có ba ô cũ trống.
Model rời Excel không sinh dòng tồn kho. Dòng lịch sử clone hiện thêm
"· N tồn kho". Lịch sử tồn kho của một SKU xem trong card, khối "Lịch sử
tồn kho", ngay dưới "Lịch sử thay đổi".
```

Bảng phiên bản DB: thêm dòng `3` — "thêm `stock_mb/stock_mn/stock_total`, bảng `stock_changes`, `sync_runs.stock_changed`; không xoá gì, không VACUUM". Câu "Đừng chạy bản cũ…" cập nhật thành áp dụng cho DB v3 (bản cũ ghi tồn kho ngược vào `extra`, cột đứng yên cho tới lần clone kế).

- [x] **Step 2: Build**

Run: `cd frontend && npm run build 2>&1 | tail -5`
Expected: build OK, `web/assets/index-*.js` mới, `web/index.html` trỏ đúng hash. Xoá file chunk cũ trong `web/assets/` mà build không còn tạo (git sẽ hiện `D`).

- [x] **Step 3: Kiểm tra toàn bộ**

Run: `python3 -m unittest discover -s tests 2>&1 | tail -3`
Expected: OK. `test_giao_dien.py` có thể đọc `web/` — nếu nó đếm số mặt hay đối chiếu nhãn nav, cập nhật.

Run: `cd frontend && npx vitest run 2>&1 | tail -5`
Expected: PASS.

Run: `python3 -c "import app.server"` để chắc không vỡ import.

- [x] **Step 4: Commit**

```bash
git add README.md web/ tests/
git commit -m "docs+build: mục Tồn kho, DB v3, build web"
```
