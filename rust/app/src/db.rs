//! Kết nối, schema và phiên bản cho SQLite — port `app/db.py`.
//!
//! Module duy nhất biết cấu trúc bảng. Câu CREATE lấy NGUYÊN từ DB do bản Python tạo
//! (`sql/schema_v6.sql`, sinh bằng rust/parity/gen/tao_schema.py) — sqlite_master của
//! DB do hai bản tạo giống hệt, nên bản Python mở lại được DB bản Rust đã ghi (đường lùi).
//!
//! Spec §9.1: bản Rust chỉ mở DB v6 (và tạo mới). DB cũ hơn → mở bằng bản Python
//! `python-final` một lần để nâng cấp. Phần sao lưu `.bak` giữ lại cho lần nâng sau.
use std::path::{Path, PathBuf};

use rusqlite::Connection;
use rusqlite::functions::FunctionFlags;
use rusqlite::types::{Value as SqlValue, ValueRef};
use serde_json::{Map, Value};

use crate::py;

pub const SCHEMA_VERSION: i64 = 6;

const SCHEMA_SQL: &str = include_str!("sql/schema_v6.sql");

#[derive(Debug)]
pub enum DbLoi {
    MoiHon(i64),
    CuHon(i64),
    Sqlite(rusqlite::Error),
    Io(std::io::Error),
}

impl std::fmt::Display for DbLoi {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            DbLoi::MoiHon(v) => write!(f, "DB phiên bản {v} mới hơn bản code này ({SCHEMA_VERSION}) — cập nhật Product Planner"),
            DbLoi::CuHon(v) => write!(f, "DB phiên bản {v} cũ hơn bản Rust ({SCHEMA_VERSION}) — mở bằng bản Python \
                                          python-final một lần để nâng cấp, rồi mở lại bằng bản Rust"),
            DbLoi::Sqlite(e) => write!(f, "{e}"),
            DbLoi::Io(e) => write!(f, "{e}"),
        }
    }
}

impl std::error::Error for DbLoi {}

impl From<rusqlite::Error> for DbLoi {
    fn from(e: rusqlite::Error) -> Self {
        DbLoi::Sqlite(e)
    }
}

impl From<std::io::Error> for DbLoi {
    fn from(e: std::io::Error) -> Self {
        DbLoi::Io(e)
    }
}

/// Câu CREATE của phần chính và phần FTS5 (sau dòng "-- FTS5").
fn phan_schema() -> (&'static str, &'static str) {
    SCHEMA_SQL.split_once("-- FTS5\n").expect("schema_v6.sql có dòng -- FTS5")
}

/// Chuẩn hoá mã sản phẩm: bỏ dấu tiếng Việt, bỏ mọi khoảng trắng, viết hoa.
///
/// TGB1NLE-63Y/3P C16 30mA  ->  TGB1NLE-63Y/3PC1630MA
///
/// Đây là khoá đối chiếu giữa các lần clone, nên hành vi của nó không được đổi nếu
/// không migrate lại toàn bộ DB — kể cả từng ký tự khoảng trắng Unicode và chữ hoa
/// theo Python (`py`).
pub fn normalize_model(v: &str) -> String {
    let s = py::bo_mn(&py::nfd(v)).replace('đ', "d").replace('Đ', "D");
    let s: String = s.chars().filter(|c| !py::isspace(*c)).collect();
    py::upper(&s)
}

/// Chuẩn hoá tên nhóm/series: gộp khoảng trắng, cắt hai đầu. Giữ nguyên dấu.
pub fn normalize_label(v: &str) -> Option<String> {
    let s = py::split(v).join(" ");
    (!s.is_empty()).then_some(s)
}

/// `has_fts5`: SQLite có bật FTS5 không (thiếu thì search hạ xuống LIKE).
pub fn has_fts5(conn: &Connection) -> bool {
    conn.execute_batch("CREATE VIRTUAL TABLE temp.__fts_probe USING fts5(x); DROP TABLE temp.__fts_probe;").is_ok()
}

/// `_py_lower`: chuỗi → `str.lower()` của Python; giá trị khác giữ nguyên.
fn py_lower(v: ValueRef) -> SqlValue {
    match v {
        ValueRef::Text(t) => SqlValue::Text(py::lower(&String::from_utf8_lossy(t))),
        ValueRef::Null => SqlValue::Null,
        ValueRef::Integer(i) => SqlValue::Integer(i),
        ValueRef::Real(f) => SqlValue::Real(f),
        ValueRef::Blob(b) => SqlValue::Blob(b.to_vec()),
    }
}

/// `connect`: PRAGMA như Python, đăng ký hàm SQL `py_lower` (LIKE của SQLite chỉ gập
/// hoa/thường ASCII — "Ổ" không khớp "ổ"; tiếng Việt cần lower() của Python).
pub fn connect(path: &Path) -> rusqlite::Result<Connection> {
    let ten = path.to_string_lossy();
    if ten != ":memory:" {
        if let Some(cha) = path.parent().filter(|p| !p.as_os_str().is_empty()) {
            let _ = std::fs::create_dir_all(cha);
        }
    }
    let conn = Connection::open(path)?;
    conn.create_scalar_function("py_lower", 1, FunctionFlags::SQLITE_UTF8 | FunctionFlags::SQLITE_DETERMINISTIC,
                                |ctx| Ok(py_lower(ctx.get_raw(0))))?;
    conn.execute_batch("PRAGMA foreign_keys = ON")?;
    // ổ mạng không hỗ trợ WAL: chế độ mặc định vẫn chạy đúng
    let _ = conn.query_row("PRAGMA journal_mode = WAL", [], |_| Ok(()));
    Ok(conn)
}

/// Cột lõi của products (trừ `model`) = `C.CORE` của Python — đọc thẳng từ
/// schema_v6.sql (do Python sinh từ C.CORE): các cột nằm giữa `model` và `extra`.
pub fn cot_loi() -> &'static [String] {
    static COT: std::sync::OnceLock<Vec<String>> = std::sync::OnceLock::new();
    COT.get_or_init(|| {
        let mem = Connection::open_in_memory().expect("SQLite trong bộ nhớ");
        mem.execute_batch(phan_schema().0).expect("schema_v6.sql chạy được");
        let ten: Vec<String> = mem.prepare("PRAGMA table_info(products)").unwrap()
            .query_map([], |r| r.get::<_, String>(1)).unwrap().map(Result::unwrap).collect();
        let dau = ten.iter().position(|c| c == "model").expect("cột model") + 1;
        let cuoi = ten.iter().position(|c| c == "extra").expect("cột extra");
        ten[dau..cuoi].to_vec()
    })
}

fn co_bang(conn: &Connection, ten: &str) -> bool {
    conn.query_row("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?", [ten], |_| Ok(())).is_ok()
}

fn co_cot(conn: &Connection, bang: &str, ten: &str) -> bool {
    conn.prepare(&format!("PRAGMA table_info({bang})"))
        .and_then(|mut s| s.query_map([], |r| r.get::<_, String>(1)).map(|it| it.flatten().any(|c| c == ten)))
        .unwrap_or(false)
}

/// Phần kiểm phiên bản của `migrate`: v6 đúng cấu trúc → false (không làm gì);
/// mới hơn → MoiHon (không đụng gì); cũ hơn hoặc còn dấu vết bản cũ → CuHon.
pub fn migrate(conn: &Connection) -> Result<bool, DbLoi> {
    let raw = get_setting(conn, "db_version");
    let phien_ban = raw.as_deref().and_then(|v| v.trim().parse::<i64>().ok()).unwrap_or(1);
    if phien_ban > SCHEMA_VERSION {
        return Err(DbLoi::MoiHon(phien_ban));
    }
    let thieu_cot = cot_loi().iter().any(|k| !co_cot(conn, "products", k));
    let cu = co_bang(conn, "cell_changes") || thieu_cot || !co_cot(conn, "sync_runs", "stock_changed")
        || !co_bang(conn, "stock_changes") || !co_cot(conn, "products", "reserved_qty");
    if phien_ban < SCHEMA_VERSION || cu {
        return Err(DbLoi::CuHon(phien_ban));
    }
    Ok(false)
}

/// `init`: dựng schema (chạy nhiều lần được), cài đặt mặc định, kiểm phiên bản, FTS5.
pub fn init(conn: &Connection) -> Result<(), DbLoi> {
    let (chinh, fts) = phan_schema();
    // Kiểm phiên bản TRƯỚC mọi câu ghi khi DB đã có: DB mới hơn / cũ hơn không được đụng.
    if co_bang(conn, "settings") {
        if let Some(v) = get_setting(conn, "db_version") {
            let n = v.trim().parse::<i64>().unwrap_or(1);
            if n > SCHEMA_VERSION {
                return Err(DbLoi::MoiHon(n));
            }
            if n < SCHEMA_VERSION {
                return Err(DbLoi::CuHon(n));
            }
        } else if co_bang(conn, "products") {
            return Err(DbLoi::CuHon(1));
        }
    } else if co_bang(conn, "products") {
        return Err(DbLoi::CuHon(1));
    }
    conn.execute_batch(chinh)?;
    for (k, v) in [("source_path", ""), ("db_version", "6")] {
        conn.execute("INSERT INTO settings(key, value) VALUES(?, ?) ON CONFLICT(key) DO NOTHING", [k, v])?;
    }
    let da_nang_cap = migrate(conn)?;
    if !da_nang_cap {
        // VACUUM của lần nâng cấp trước có thể đã thất bại — freelist lớn thì thử lại.
        let freelist: i64 = conn.query_row("PRAGMA freelist_count", [], |r| r.get(0)).unwrap_or(0);
        if freelist > 1000 {
            vacuum_an_toan(conn);
        }
    }
    if has_fts5(conn) {
        let fts_moi = !co_bang(conn, "products_fts");
        conn.execute_batch(fts)?;
        if fts_moi {
            rebuild_fts(conn)?;
        }
    }
    Ok(())
}

/// `open_db`: chỉ v6; chưa có file thì tạo.
pub fn open_db(path: &Path) -> Result<Connection, DbLoi> {
    let conn = connect(path)?;
    init(&conn)?;
    Ok(conn)
}

pub fn get_setting(conn: &Connection, key: &str) -> Option<String> {
    conn.query_row("SELECT value FROM settings WHERE key = ?", [key], |r| r.get::<_, Option<String>>(0))
        .ok().flatten()
}

/// `set_setting` (value None → NULL).
pub fn set_setting(conn: &Connection, key: &str, value: Option<&str>) -> rusqlite::Result<()> {
    conn.execute(
        "INSERT INTO settings(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
        rusqlite::params![key, value],
    )?;
    Ok(())
}

/// Dựng lại chỉ mục tìm kiếm từ đầu.
pub fn rebuild_fts(conn: &Connection) -> rusqlite::Result<bool> {
    if !has_fts5(conn) {
        return Ok(false);
    }
    conn.execute_batch("INSERT INTO products_fts(products_fts) VALUES('rebuild')")?;
    Ok(true)
}

/// `_vacuum`: VACUUM ngoài transaction + checkpoint(TRUNCATE) để file -wal thu nhỏ.
fn vacuum(conn: &Connection) -> rusqlite::Result<()> {
    conn.execute_batch("VACUUM")?;
    conn.query_row("PRAGMA wal_checkpoint(TRUNCATE)", [], |_| Ok(()))?;
    Ok(())
}

/// `_vacuum_an_toan`: VACUUM chỉ là dọn dẹp thêm, không bao giờ làm hỏng open_db.
fn vacuum_an_toan(conn: &Connection) {
    if let Err(e) = vacuum(conn) {
        eprintln!("Cảnh báo: VACUUM thất bại, bỏ qua ({e}).");
    }
}

/// `_sao_luu`: chép DB ra `<tên>-v<phiên bản cũ>.bak` trước khi nâng cấp. Không bao giờ
/// ghi đè bản đã có; ghi ra file tạm rồi mới đổi tên (hỏng giữa chừng không để lại
/// bản dở mang đúng cái tên README bảo dùng để khôi phục). DB trong bộ nhớ → None.
pub fn sao_luu(conn: &Connection, phien_ban: i64) -> Result<Option<PathBuf>, DbLoi> {
    sao_luu_voi(conn, phien_ban, chep)
}

/// `_chep`: Connection.backup (không copy file: DB ở chế độ WAL, file .db riêng có
/// thể thiếu những trang còn nằm trong -wal).
fn chep(src: &Connection, dich: &Path) -> rusqlite::Result<()> {
    let mut dst = Connection::open(dich)?;
    let b = rusqlite::backup::Backup::new(src, &mut dst)?;
    b.run_to_completion(i32::MAX, std::time::Duration::ZERO, None)
}

/// `_sao_luu` với hàm chép tiêm vào (= `_chep`, để test giả lập lỗi giữa chừng).
pub fn sao_luu_voi(conn: &Connection, phien_ban: i64,
                   chep: impl Fn(&Connection, &Path) -> rusqlite::Result<()>) -> Result<Option<PathBuf>, DbLoi> {
    let duong: String = conn.query_row("PRAGMA database_list", [], |r| r.get(2))?;
    if duong.is_empty() {
        return Ok(None);
    }
    let goc = PathBuf::from(duong);
    let stem = goc.file_stem().map(|s| s.to_string_lossy().into_owned()).unwrap_or_default();
    let mut dich = goc.with_file_name(format!("{stem}-v{phien_ban}.bak"));
    let mut n = 1;
    while dich.exists() {
        let gio = chrono::Local::now().format("%Y%m%d-%H%M%S");
        dich = goc.with_file_name(format!("{stem}-v{phien_ban}-{gio}-{n}.bak"));
        n += 1;
    }
    let tam = dich.with_file_name(format!("{}.tmp", dich.file_name().unwrap().to_string_lossy()));
    let kq = chep(conn, &tam).map_err(DbLoi::from).and_then(|_| std::fs::rename(&tam, &dich).map_err(DbLoi::from));
    if let Err(e) = kq {
        let _ = std::fs::remove_file(&tam);
        return Err(e);
    }
    Ok(Some(dich))
}

/// Lỗi sqlite3 kiểu Python (`"<Lớp>: <câu>"`): vi phạm ràng buộc / sai kiểu →
/// IntegrityError (như `_pysqlite_seterror`), còn lại OperationalError, kèm câu của SQLite.
pub fn loi_sqlite(e: rusqlite::Error) -> String {
    match &e {
        rusqlite::Error::SqliteFailure(f, msg) => {
            use rusqlite::ErrorCode as E;
            // = get_exception_class của module _sqlite (CPython): CORRUPT, NOTADB… → DatabaseError.
            let kieu = match f.code {
                E::ConstraintViolation | E::TypeMismatch => "IntegrityError",
                E::DatabaseCorrupt | E::NotADatabase | E::NoLargeFileSupport | E::AuthorizationForStatementDenied
                | E::Unknown => "DatabaseError",
                E::TooBig => "DataError",
                E::ApiMisuse | E::ParameterOutOfRange => "InterfaceError",
                E::InternalMalfunction | E::NotFound => "InternalError",
                E::OutOfMemory => "MemoryError",
                _ => "OperationalError",
            };
            format!("{kieu}: {}", msg.clone().unwrap_or_else(|| f.to_string()))
        }
        khac => format!("OperationalError: {khac}"),
    }
}

/// `dict(sqlite3.Row)`: tên cột → giá trị (INTEGER → int, REAL → float, TEXT → chuỗi).
pub fn dong_map(row: &rusqlite::Row) -> rusqlite::Result<Map<String, Value>> {
    let st = row.as_ref();
    let mut m = Map::new();
    for i in 0..st.column_count() {
        let ten = st.column_name(i)?.to_string();
        m.insert(ten, gia_tri(row.get_ref(i)?));
    }
    Ok(m)
}

/// Một ô SQLite → JSON như `json.dumps` của Python làm với giá trị sqlite3 trả.
pub fn gia_tri(v: ValueRef) -> Value {
    match v {
        ValueRef::Null => Value::Null,
        ValueRef::Integer(i) => Value::from(i),
        ValueRef::Real(f) => serde_json::Number::from_f64(f).map(Value::Number).unwrap_or(Value::Null),
        ValueRef::Text(t) => Value::from(String::from_utf8_lossy(t).into_owned()),
        ValueRef::Blob(b) => Value::from(String::from_utf8_lossy(b).into_owned()),
    }
}
