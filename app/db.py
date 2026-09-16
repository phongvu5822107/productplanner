"""Kết nối, schema và migration cho SQLite.

Module duy nhất biết cấu trúc bảng. Mọi module khác đi qua đây.

Sáu bảng:
  products      gương của sheet Master Data, sku_id bền vững
  sync_runs     một dòng mỗi lần clone
  changes       sự kiện: model thêm/xoá, ô theo dõi đổi, tham số đổi
  schema_log    header quan sát được, để lần lại lịch sử cột
  run_warnings  mã trùng, dòng lỗi
  settings      đường dẫn Excel, giờ chạy, tham số đọc từ dòng 2
"""
import json
import re
import sqlite3
import unicodedata
from pathlib import Path

from . import columns as C

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
DB_PATH = DATA_DIR / "productplanner.db"
LOG_PATH = DATA_DIR / "clone.log"

SCHEMA_VERSION = 2


def normalize_model(value):
    """Chuẩn hoá mã sản phẩm: bỏ dấu tiếng Việt, bỏ mọi khoảng trắng, viết hoa.

    TGB1NLE-63Y/3P C16 30mA  ->  TGB1NLE-63Y/3PC1630MA

    Giữ nguyên từ bản v1, đã qua kiểm thử. Đây là khoá đối chiếu giữa các lần
    clone, nên hành vi của nó không được đổi nếu không migrate lại toàn bộ DB.
    """
    if value is None:
        return ""
    s = str(value)
    s = unicodedata.normalize("NFD", s)
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = s.replace("đ", "d").replace("Đ", "D")
    s = re.sub(r"\s+", "", s)
    return s.upper()


def normalize_label(value):
    """Chuẩn hoá tên nhóm/series: gộp khoảng trắng, cắt hai đầu. Giữ nguyên dấu."""
    if value is None:
        return None
    s = re.sub(r"\s+", " ", str(value)).strip()
    return s or None


_SQL_TYPE = {"text": "TEXT", "num": "REAL", "int": "INTEGER"}


def _product_columns_ddl():
    return ",\n  ".join(
        f'"{c.key}" {_SQL_TYPE[c.kind]}' for c in C.CORE if c.key != "model"
    )


SCHEMA = f"""
CREATE TABLE IF NOT EXISTS products (
  sku_id         INTEGER PRIMARY KEY AUTOINCREMENT,
  model_norm     TEXT NOT NULL UNIQUE,
  model          TEXT NOT NULL,
  {_product_columns_ddl()},
  extra          TEXT,
  row_hash       TEXT,
  excel_row      INTEGER,
  first_seen_run INTEGER,
  last_seen_run  INTEGER,
  is_present     INTEGER NOT NULL DEFAULT 1,
  created_at     TEXT NOT NULL,
  updated_at     TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_products_brand    ON products(brand);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_series   ON products(series);
CREATE INDEX IF NOT EXISTS idx_products_present  ON products(is_present);

CREATE TABLE IF NOT EXISTS sync_runs (
  run_id        INTEGER PRIMARY KEY AUTOINCREMENT,
  started_at    TEXT NOT NULL,
  finished_at   TEXT,
  trigger       TEXT NOT NULL,
  source_path   TEXT,
  source_mtime  REAL,
  source_size   INTEGER,
  source_sha256 TEXT,
  status        TEXT NOT NULL,
  rows_read     INTEGER DEFAULT 0,
  rows_new      INTEGER DEFAULT 0,
  rows_changed  INTEGER DEFAULT 0,
  rows_gone     INTEGER DEFAULT 0,
  rows_returned INTEGER DEFAULT 0,
  cells_changed INTEGER DEFAULT 0,
  note          TEXT,
  error         TEXT
);
CREATE INDEX IF NOT EXISTS idx_runs_started ON sync_runs(started_at DESC);

CREATE TABLE IF NOT EXISTS changes (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id      INTEGER NOT NULL REFERENCES sync_runs(run_id),
  kind        TEXT NOT NULL,
  sku_id      INTEGER REFERENCES products(sku_id),
  model_norm  TEXT,
  field       TEXT,
  label       TEXT,
  old_value   TEXT,
  new_value   TEXT,
  changed_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_chg_run ON changes(run_id);
CREATE INDEX IF NOT EXISTS idx_chg_sku ON changes(sku_id, id);

CREATE TABLE IF NOT EXISTS schema_log (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id      INTEGER NOT NULL REFERENCES sync_runs(run_id),
  position    INTEGER,
  header_text TEXT,
  mapped_to   TEXT,
  status      TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_schema_run ON schema_log(run_id);

CREATE TABLE IF NOT EXISTS run_warnings (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id    INTEGER NOT NULL REFERENCES sync_runs(run_id),
  kind      TEXT NOT NULL,
  model     TEXT,
  excel_row INTEGER,
  detail    TEXT
);
CREATE INDEX IF NOT EXISTS idx_warn_run ON run_warnings(run_id);

CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT
);
"""

FTS_SCHEMA = """
CREATE VIRTUAL TABLE IF NOT EXISTS products_fts USING fts5(
  model, product_name, description, specs, series, brand, category,
  content='products', content_rowid='sku_id', tokenize='unicode61'
);
CREATE TRIGGER IF NOT EXISTS products_ai AFTER INSERT ON products BEGIN
  INSERT INTO products_fts(rowid, model, product_name, description, specs, series, brand, category)
  VALUES (new.sku_id, new.model, new.product_name, new.description, new.specs,
          new.series, new.brand, new.category);
END;
CREATE TRIGGER IF NOT EXISTS products_ad AFTER DELETE ON products BEGIN
  INSERT INTO products_fts(products_fts, rowid, model, product_name, description, specs, series, brand, category)
  VALUES ('delete', old.sku_id, old.model, old.product_name, old.description, old.specs,
          old.series, old.brand, old.category);
END;
CREATE TRIGGER IF NOT EXISTS products_au AFTER UPDATE ON products BEGIN
  INSERT INTO products_fts(products_fts, rowid, model, product_name, description, specs, series, brand, category)
  VALUES ('delete', old.sku_id, old.model, old.product_name, old.description, old.specs,
          old.series, old.brand, old.category);
  INSERT INTO products_fts(rowid, model, product_name, description, specs, series, brand, category)
  VALUES (new.sku_id, new.model, new.product_name, new.description, new.specs,
          new.series, new.brand, new.category);
END;
"""

DEFAULT_SETTINGS = {
    "source_path": "",
    "db_version": str(SCHEMA_VERSION),
}


def has_fts5(conn):
    """SQLite trên máy có bật FTS5 không.

    Bản Python chính thức cho Windows có sẵn. Bản đóng gói lại của một số bên
    thì không — khi đó search.py hạ xuống LIKE, ở 1.600 dòng vẫn tức thì.
    """
    try:
        conn.execute("CREATE VIRTUAL TABLE temp.__fts_probe USING fts5(x)")
        conn.execute("DROP TABLE temp.__fts_probe")
        return True
    except sqlite3.OperationalError:
        return False


def connect(path=None, same_thread=True):
    """same_thread=False cho server: ThreadingHTTPServer xử lý mỗi request trên
    một luồng riêng, nhưng server.py bọc mọi lời gọi API trong một Lock nên
    không bao giờ có hai luồng chạm vào connection cùng lúc.
    """
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(path or DB_PATH), check_same_thread=same_thread)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    try:
        conn.execute("PRAGMA journal_mode = WAL")
    except sqlite3.DatabaseError:
        pass  # ổ mạng không hỗ trợ WAL, chế độ mặc định vẫn chạy đúng
    return conn


def init(conn):
    """Dựng schema. Chạy được nhiều lần, không phá dữ liệu sẵn có.

    products_fts có thể được tạo LẦN ĐẦU trên một DB đã có sẵn dòng trong
    products (DB v1 nâng cấp lên, hoặc test dựng thẳng bảng rồi mới init) —
    khi đó trigger AFTER UPDATE cố xoá một rowid chưa từng được lập chỉ mục,
    và fts5 external-content báo lỗi "database disk image is malformed". Dò
    bảng trước khi executescript, tạo mới thì rebuild lại chỉ mục ngay.
    """
    conn.executescript(SCHEMA)
    migrate(conn)
    if has_fts5(conn):
        fts_moi = not _co_bang(conn, "products_fts")
        conn.executescript(FTS_SCHEMA)
        if fts_moi:
            rebuild_fts(conn)
    for key, value in DEFAULT_SETTINGS.items():
        conn.execute(
            "INSERT INTO settings(key, value) VALUES(?, ?) "
            "ON CONFLICT(key) DO NOTHING", (key, value))
    conn.commit()
    return conn


def open_db(path=None, same_thread=True):
    return init(connect(path, same_thread=same_thread))


def get_setting(conn, key, default=None):
    row = conn.execute("SELECT value FROM settings WHERE key = ?", (key,)).fetchone()
    return row["value"] if row else default


def set_setting(conn, key, value):
    conn.execute(
        "INSERT INTO settings(key, value) VALUES(?, ?) "
        "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
        (key, None if value is None else str(value)))


def rebuild_fts(conn):
    """Dựng lại chỉ mục tìm kiếm từ đầu. Dùng sau khi nạp hàng loạt."""
    if not has_fts5(conn):
        return False
    conn.execute("INSERT INTO products_fts(products_fts) VALUES('rebuild')")
    conn.commit()
    return True


def _co_bang(conn, name):
    return conn.execute(
        "SELECT 1 FROM sqlite_master WHERE type='table' AND name=?", (name,)).fetchone() is not None


def _dien_cot_tu_extra(conn, keys):
    """Chuyển giá trị 5 cột từ products.extra sang cột riêng, xoá khoá khỏi extra.

    Không làm bước này thì lần clone kế thấy 5 cột đi từ NULL lên giá trị trên
    mọi dòng và sinh ~12 nghìn dòng VALUE giả."""
    theo_ten = {C.norm_header(C.CORE_BY_KEY[k].label): k for k in keys}
    rows = conn.execute("SELECT sku_id, extra FROM products WHERE extra IS NOT NULL").fetchall()
    for r in rows:
        try:
            d = json.loads(r["extra"])
        except (TypeError, ValueError):
            continue
        if not isinstance(d, dict):
            continue
        gan = {}
        for nhan in list(d):
            key = theo_ten.get(C.norm_header(nhan))
            if key:
                gan[key] = C.coerce(d.pop(nhan), "num")
        if not gan:
            continue
        sets = ", ".join(f'"{k}" = ?' for k in gan)
        conn.execute(f"UPDATE products SET {sets}, extra = ? WHERE sku_id = ?",
                     [*gan.values(), json.dumps(d, ensure_ascii=False, sort_keys=True) if d else None,
                      r["sku_id"]])


def migrate(conn):
    """Nâng cấp DB bản cũ. Một chiều: xoá cell_changes, thêm cột lõi còn thiếu,
    điền từ extra, ghi db_version. Trả về True nếu có làm gì.

    Xoá lịch sử cũ là quyết định có chủ đích: 617 nghìn dòng trong đó phần
    lớn là cột công thức, và người dùng đã chọn bắt đầu lại."""
    co_cu = _co_bang(conn, "cell_changes")
    hien_co = {r[1] for r in conn.execute("PRAGMA table_info(products)")}
    thieu = [c.key for c in C.CORE if c.key != "model" and c.key not in hien_co]
    if not co_cu and not thieu:
        return False

    if co_cu:
        conn.execute("DROP TABLE cell_changes")
    for key in thieu:
        conn.execute(f'ALTER TABLE products ADD COLUMN "{key}" {_SQL_TYPE[C.CORE_BY_KEY[key].kind]}')
    if thieu:
        _dien_cot_tu_extra(conn, thieu)
    set_setting(conn, "db_version", str(SCHEMA_VERSION))
    conn.commit()
    # VACUUM không chạy được trong transaction — sau commit. Thu hồi ~130 MB
    # của bảng vừa xoá; không có nó file vẫn to nguyên.
    conn.execute("VACUUM")
    return True
