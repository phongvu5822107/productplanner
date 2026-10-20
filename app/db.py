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
import os
import re
import sqlite3
import sys
import time
import unicodedata
from pathlib import Path

from . import columns as C

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
DB_PATH = DATA_DIR / "productplanner.db"
LOG_PATH = DATA_DIR / "clone.log"

SCHEMA_VERSION = 6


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


# DDL của bảng stock_changes, dùng chung cho executescript(SCHEMA) (DB mới)
# lẫn từng execute() riêng trong transaction của migrate() (DB v2→v3) — một
# nguồn DDL duy nhất, vì executescript tự COMMIT nên không gọi được trong
# BEGIN...COMMIT của migrate().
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


SCHEMA = f"""
CREATE TABLE IF NOT EXISTS products (
  sku_id         INTEGER PRIMARY KEY AUTOINCREMENT,
  model_norm     TEXT NOT NULL UNIQUE,
  model          TEXT NOT NULL,
  {_product_columns_ddl()},
  extra          TEXT,
  reserved_qty   REAL,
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
  stock_changed INTEGER NOT NULL DEFAULT 0,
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

{";".join(_DDL_STOCK)};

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

# Năm cột giá được nâng từ extra lên cột lõi ở bản v2 (ba cột tồn kho ở bản
# v3 là C.STOCK_KEYS). Bản code v1 (chưa biết tám cột này) VẪN mở được DB
# v2/v3 — nó tạo lại cell_changes và ghi ngược giá trị vào extra, để cột đứng
# yên (không NULL nhưng lệch). Lần mở kế bằng code mới phải điền lại năm cột
# giá và ba cột tồn kho bất cứ khi nào thấy dấu vết code cũ từng chạm vào
# (cell_changes tồn tại), không chỉ khi chúng "thiếu" hẳn — xem migrate().
_COT_GIA_TU_EXTRA = ["pct_ship", "pct_sales_staff", "pct_marketing",
                     "pct_other", "list_factor"]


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


def _py_lower(s):
    """LIKE của SQLite chỉ gập hoa/thường ASCII ("Ổ" không khớp "ổ"); tiếng
    Việt cần lower() của Python. Đăng ký thành hàm SQL py_lower trong connect()."""
    return s.lower() if isinstance(s, str) else s


def connect(path=None, same_thread=True):
    """same_thread=False cho server: ThreadingHTTPServer xử lý mỗi request trên
    một luồng riêng, nhưng server.py bọc mọi lời gọi API trong một Lock nên
    không bao giờ có hai luồng chạm vào connection cùng lúc.
    """
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(path or DB_PATH), check_same_thread=same_thread)
    conn.row_factory = sqlite3.Row
    conn.create_function("py_lower", 1, _py_lower, deterministic=True)
    conn.execute("PRAGMA foreign_keys = ON")
    try:
        conn.execute("PRAGMA journal_mode = WAL")
    except sqlite3.DatabaseError:
        pass  # ổ mạng không hỗ trợ WAL, chế độ mặc định vẫn chạy đúng
    return conn


def init(conn):
    """Dựng schema. Chạy được nhiều lần, không phá dữ liệu sẵn có.

    Cài đặt mặc định phải ghi TRƯỚC khi gọi migrate(): một DB hoàn toàn mới
    chưa có dòng settings nào, nếu migrate() đọc db_version trước khi có
    dòng mặc định sẽ thấy None != "2" và tưởng cần nâng cấp dù cấu trúc đã
    đúng ngay từ SCHEMA. INSERT ... ON CONFLICT DO NOTHING không đụng tới
    DB cũ đã có sẵn db_version='1'.

    products_fts có thể được tạo LẦN ĐẦU trên một products đã có sẵn dòng —
    DB dùng lần đầu không có FTS5 (build Python không kèm FTS5), hoặc
    fixture test dựng thẳng bảng rồi mới gọi init() — khi đó trigger AFTER
    UPDATE cố xoá một rowid chưa từng được lập chỉ mục, và fts5
    external-content báo lỗi "database disk image is malformed". Dò bảng
    trước khi executescript, tạo mới thì rebuild lại chỉ mục ngay.
    """
    conn.executescript(SCHEMA)
    for key, value in DEFAULT_SETTINGS.items():
        conn.execute(
            "INSERT INTO settings(key, value) VALUES(?, ?) "
            "ON CONFLICT(key) DO NOTHING", (key, value))
    conn.commit()

    da_nang_cap = migrate(conn)
    if not da_nang_cap:
        # VACUUM của lần nâng cấp trước có thể đã thất bại (xem _vacuum) —
        # freelist còn lớn thì thử lại một lần ở đây thay vì chờ mãi.
        freelist = conn.execute("PRAGMA freelist_count").fetchone()[0]
        if freelist > 1000:
            _vacuum_an_toan(conn)

    if has_fts5(conn):
        fts_moi = not _co_bang(conn, "products_fts")
        conn.executescript(FTS_SCHEMA)
        if fts_moi:
            rebuild_fts(conn)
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


def _co_cot(conn, table, name):
    return any(r[1] == name for r in conn.execute(f"PRAGMA table_info({table})"))


def _dien_cot_tu_extra(conn, keys):
    """Chuyển giá trị cột lõi từ products.extra sang cột riêng, xoá khoá khỏi extra.

    Không làm bước này thì lần clone kế thấy 5 cột đi từ NULL lên giá trị trên
    mọi dòng và sinh ~12 nghìn dòng VALUE giả.

    Một giá trị không ép được kiểu số (C.coerce trả None, ví dụ ô ghi "#REF!"
    hay chữ) vẫn bị xoá khỏi extra và cột riêng nhận NULL — đúng hệt cách
    clone.py xử lý ô đó nếu Excel có sẵn cột ấy từ đầu, nên không có gì "mất"
    so với đường clone bình thường. Hai nhãn trong extra chuẩn hoá trùng
    header (ví dụ khác hoa/thường hoặc khác khoảng trắng) thì nhãn xử lý sau
    trong vòng lặp `list(d)` ghi đè giá trị của nhãn trước — extra vốn là một
    dict Python nên đây là hành vi "cái ghi sau thắng" tự nhiên của dict.

    So tên bằng `C.best_match` — cùng hàm clone dùng, nên tên cũ (`Tổng`) và
    mẫu (`SO <năm>`) cũng nhận. Ép theo kiểu của từng cột: `sale_status` là
    chữ, ép về num thì mọi trạng thái thành NULL.
    """
    cot = [C.CORE_BY_KEY[k] for k in keys]
    rows = conn.execute("SELECT sku_id, extra FROM products WHERE extra IS NOT NULL").fetchall()
    for r in rows:
        try:
            d = json.loads(r["extra"])
        except (TypeError, ValueError):
            continue
        if not isinstance(d, dict):
            continue
        # Mỗi khoá chọn MỘT nhãn thắng, cùng luật với clone (map_headers):
        # hạng tốt nhất; cùng hạng nhãn/tên cũ thì cái ghi sau thắng và mọi
        # nhãn cùng hạng đó bị gỡ khỏi extra; cùng hạng MẪU thì năm mới nhất
        # thắng và chỉ nhãn thắng bị gỡ — "SO 2025" là cột khác, giữ lại.
        tot = {}    # key -> (hạng, năm, nhãn)
        khop = {}   # key -> [nhãn khớp nhãn chính / tên cũ]
        for nhan in list(d):
            col = C.best_match(cot, nhan)
            if not col:
                continue
            hang = C.header_rank(col, nhan)
            nam = C.header_year(nhan) if hang == 2 else 0
            if hang < 2:
                khop.setdefault(col.key, []).append(nhan)
            cu = tot.get(col.key)
            if (cu is None or hang < cu[0]
                    or (hang == cu[0] and (hang < 2 or nam > cu[1]))):
                tot[col.key] = (hang, nam, nhan)
        gan = {}
        for key, (hang, _, nhan) in tot.items():
            gan[key] = C.coerce(d[nhan], C.CORE_BY_KEY[key].kind)
            for bo in (khop.get(key, []) if hang < 2 else [nhan]):
                d.pop(bo, None)
        if not gan:
            continue
        sets = ", ".join(f'"{k}" = ?' for k in gan)
        conn.execute(f"UPDATE products SET {sets}, extra = ? WHERE sku_id = ?",
                     [*gan.values(), json.dumps(d, ensure_ascii=False, sort_keys=True) if d else None,
                      r["sku_id"]])


def _vacuum(conn):
    """VACUUM sau migrate, ngoài transaction — SQLite không cho VACUUM chạy
    trong một transaction đang mở.

    Không được để lỗi ở đây chặn khởi động: dữ liệu migrate đã commit xong,
    đây chỉ là dọn dẹp thêm (thu hồi khoảng trống của cell_changes vừa xoá).
    Thất bại (ổ đĩa tạm thời bận, file đang bị khoá...) thì báo ra stderr và
    bỏ qua — init() sẽ thử lại ở lần mở sau nếu freelist vẫn còn lớn.

    VACUUM ở chế độ WAL ghi trang mới vào -wal, không thu nhỏ file .db ngay —
    phải checkpoint(TRUNCATE) ngay sau đó thì file mới thật sự nhỏ lại, và
    file -wal mới về lại kích thước gần 0 thay vì phình to bằng cả DB.
    """
    try:
        conn.execute("VACUUM")
        conn.execute("PRAGMA wal_checkpoint(TRUNCATE)")
    except sqlite3.OperationalError as exc:
        print(f"Cảnh báo: VACUUM thất bại, bỏ qua ({exc}).", file=sys.stderr)


def _vacuum_an_toan(conn):
    """Gọi _vacuum nhưng không để BẤT KỲ lỗi nào — kể cả không phải
    sqlite3.OperationalError — làm hỏng open_db. VACUUM luôn chỉ là dọn dẹp
    thêm sau khi dữ liệu đã commit xong, chưa bao giờ là điều kiện để DB
    dùng được."""
    try:
        _vacuum(conn)
    except Exception as exc:                                    # noqa: BLE001
        print(f"Cảnh báo: VACUUM gặp lỗi, bỏ qua ({exc}).", file=sys.stderr)


def _sao_luu(conn, phien_ban):
    """Chép DB ra `<tên>-v<phiên bản cũ>.bak` trước khi nâng cấp.

    Không bao giờ ghi đè bản sao lưu đã có — nó có thể là bản duy nhất còn
    trước một lần nâng cấp khác. DB trong bộ nhớ thì không có gì để chép.
    Dùng Connection.backup chứ không copy file: DB đang ở chế độ WAL, copy
    riêng file .db có thể thiếu những trang còn nằm trong -wal.
    """
    duong = conn.execute("PRAGMA database_list").fetchone()[2]
    if not duong:
        return None
    goc = Path(duong)
    dich = goc.with_name(f"{goc.stem}-v{phien_ban}.bak")
    n = 1
    while dich.exists():
        dich = goc.with_name(
            f"{goc.stem}-v{phien_ban}-{time.strftime('%Y%m%d-%H%M%S')}-{n}.bak")
        n += 1
    # Ghi ra file tạm rồi mới đổi tên: hỏng giữa chừng (đầy đĩa, phần mềm
    # diệt virus khoá file) thì không để lại một bản dở mang đúng cái tên mà
    # README bảo người dùng chép đè lên để khôi phục.
    tam = dich.with_name(dich.name + ".tmp")
    try:
        dst = sqlite3.connect(tam)
        try:
            _chep(conn, dst)
        finally:
            dst.close()
        os.replace(tam, dich)
    except BaseException:
        tam.unlink(missing_ok=True)
        raise
    return dich


def _chep(src, dst):
    """Connection.backup — tách riêng để test giả lập được lỗi giữa chừng
    (kiểu sqlite3.Connection là bất biến, không vá thẳng được)."""
    src.backup(dst)


def migrate(conn):
    """Nâng cấp DB bản cũ. Một chiều: xoá cell_changes, thêm cột lõi còn thiếu,
    điền từ extra, ghi db_version. Trả về True nếu có làm gì.

    db_version lớn hơn SCHEMA_VERSION nghĩa là DB do một bản code MỚI HƠN ghi
    ra — chạy tiếp sẽ âm thầm hạ cấp nó. Từ chối thẳng bằng RuntimeError,
    trước cả BEGIN, không đụng gì tới DB.

    DROP TABLE và ALTER TABLE tự commit ngay lập tức nếu không có transaction
    tường minh (Python sqlite3, chế độ điều khiển transaction mặc định) — đã
    xác nhận trên Python 3.11.15/SQLite tại đây. Bọc cả DROP, ALTER và điền dữ
    liệu trong một BEGIN...COMMIT: nửa chừng hỏng (SQLITE_BUSY, C.coerce ném
    lỗi, tiến trình bị giết) thì rollback về đúng trạng thái trước migrate —
    không để lại cell_changes đã xoá nhưng cột mới còn NULL và khoá vẫn kẹt
    trong extra. Điều kiện chạy dựa trên CẤU TRÚC thật (bảng/cột/db_version)
    chứ không phải một cờ "đang migrate" riêng, nên lần mở kế tiếp tự nhận ra
    còn dở và làm nốt — không cần logic resume riêng.

    Xoá lịch sử cũ là quyết định có chủ đích: 617 nghìn dòng trong đó phần
    lớn là cột công thức, và người dùng đã chọn bắt đầu lại.

    co_cu=True (còn bảng cell_changes) không chỉ có nghĩa "DB chưa từng nâng
    cấp" — nó cũng là dấu vết bản code v1 vừa mở một DB đã nâng cấp (bản v2
    từ chối mở DB v3, xem RuntimeError ở trên): code v1 không biết các cột
    mới, tạo lại cell_changes và ghi ngược giá trị vào extra, để cột đứng yên
    (lệch, không đồng bộ với extra vừa ghi). Vì vậy hễ co_cu là điền lại cả
    năm cột giá và ba cột tồn kho từ extra, không chỉ những cột đang "thiếu"
    hẳn — xem _COT_GIA_TU_EXTRA.

    v2→v3: thêm ba cột tồn kho (đi qua `thieu`, điền từ extra như mọi cột
    lõi mới), bảng stock_changes, cột sync_runs.stock_changed. Không xoá gì
    nên không VACUUM.

    v3→v4: thêm 20 cột (đi qua `thieu`, điền từ extra theo kiểu cột).
    v4→v5: thêm cột Quy cách thùng (`carton_qty`).
    v5→v6: thêm cột lõi `incoming_qty` ("Hàng đang về", điền từ extra như mọi
    cột lõi mới) và `reserved_qty` (KD giữ hàng, gom từ sheet Stockuptodate lúc
    clone — không phải cột của Master_Data nên không đi qua `thieu`). Mọi lần
    nâng phiên bản đều sao lưu trước, xem `_sao_luu`.
    """
    phien_ban_raw = get_setting(conn, "db_version")
    try:
        phien_ban = int(phien_ban_raw)
    except (TypeError, ValueError):
        phien_ban = 1  # thiếu hoặc rác — coi như DB cũ nhất, an toàn hơn coi như mới nhất
    if phien_ban > SCHEMA_VERSION:
        raise RuntimeError(
            f"DB phiên bản {phien_ban} mới hơn bản code này ({SCHEMA_VERSION}) "
            "— cập nhật Product Planner")

    co_cu = _co_bang(conn, "cell_changes")
    hien_co = {r[1] for r in conn.execute("PRAGMA table_info(products)")}
    thieu = [c.key for c in C.CORE if c.key != "model" and c.key not in hien_co]
    thieu_stock_changed = not _co_cot(conn, "sync_runs", "stock_changed")
    thieu_bang_stock = not _co_bang(conn, "stock_changes")
    thieu_reserved = not _co_cot(conn, "products", "reserved_qty")
    chua_dung_ban = phien_ban < SCHEMA_VERSION
    if not (co_cu or thieu or thieu_stock_changed or thieu_bang_stock or thieu_reserved
            or chua_dung_ban):
        return False

    if chua_dung_ban:
        _sao_luu(conn, phien_ban)

    conn.execute("BEGIN")
    try:
        if co_cu:
            conn.execute("DROP TABLE cell_changes")
        for key in thieu:
            conn.execute(f'ALTER TABLE products ADD COLUMN "{key}" {_SQL_TYPE[C.CORE_BY_KEY[key].kind]}')
        if thieu_stock_changed:
            conn.execute("ALTER TABLE sync_runs ADD COLUMN stock_changed INTEGER NOT NULL DEFAULT 0")
        if thieu_reserved:
            conn.execute("ALTER TABLE products ADD COLUMN reserved_qty REAL")
        if thieu_bang_stock:
            # init() đã executescript(SCHEMA) trước migrate() nên bình thường
            # bảng đã có; nhánh này chỉ chạy khi migrate() được gọi trực tiếp.
            # Không dùng executescript ở đây — nó COMMIT transaction đang mở.
            for stmt in _DDL_STOCK:
                conn.execute(stmt)
        # co_cu=True là dấu vết bản code cũ từng chạm vào DB này (xem
        # _COT_GIA_TU_EXTRA ở trên) — điền lại cả năm cột giá và ba cột tồn
        # kho dù không cột nào "thiếu". _dien_cot_tu_extra tự bỏ qua dòng
        # không có gì để điền nên gọi thêm lần nữa (khi khoá đã trùng với
        # `thieu`) không hại gì.
        khoa_can_dien = list(dict.fromkeys(
            thieu + (_COT_GIA_TU_EXTRA + C.STOCK_KEYS if co_cu else [])))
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
