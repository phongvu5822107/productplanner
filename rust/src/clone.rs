//! Clone sheet Master Data từ Excel sang SQLite — port `app/clone.py`.
//!
//! 1. File .xlsx CHỈ ĐƯỢC ĐỌC (Excel đang khoá thì chép ra chỗ tạm rồi đọc bản chép).
//! 2. Thiếu cột bắt buộc thì dừng hẳn, không ghi một phần.
//! 3. Không bao giờ xoá dòng — SKU rời khỏi Excel chỉ bị tắt cờ is_present.
//! 4. Cả một lần clone nằm trong một transaction (mở ở INSERT sync_runs, như transaction
//!    ngầm của sqlite3 Python); phần ghi dữ liệu nằm trong savepoint, hỏng thì chỉ phần
//!    đó quay về, dòng sync_runs vẫn thành FAILED. `finish_run` là điểm COMMIT duy nhất.
//! 5. Log chỉ ghi khoá TRACKED_KEYS, sự kiện model, tham số dòng 2; tồn kho ghi bảng
//!    riêng stock_changes, một dòng đủ ba cặp.
//!
//! Mọi chuỗi so sánh đi qua `to_text` (spec §7.1) — lệch một ký tự là "sửa" giả (A2).
use std::collections::{BTreeMap, HashMap, HashSet};
use std::io::Read;
use std::path::{Path, PathBuf};

use indexmap::IndexMap;
use rusqlite::types::Value as SqlValue;
use rusqlite::{Connection, params};
use serde_json::{Map, Value};
use sha1::Digest;

use crate::columns::{self as c, HeaderMap, Kind};
use crate::db::{self, loi_sqlite};
use crate::excel::{OCell, Workbook};
use crate::he_thong::HeThong;
use crate::py;

const CHUNK: usize = 1 << 20;
/// Làm tròn trước khi so, tránh nhiễu dấu phẩy động của Excel.
pub const NUM_PRECISION: i32 = 6;
/// Sheet tồn kho ERP xuất, cùng file Master. Chỉ đọc cột "Số lượng đã giữ".
pub const STOCK_SHEET: &str = "Stockuptodate";

pub const KIND_ADDED: &str = "MODEL_ADDED";
pub const KIND_REMOVED: &str = "MODEL_REMOVED";
pub const KIND_VALUE: &str = "VALUE";
pub const KIND_PARAM: &str = "PARAM";

/// `datetime.now().isoformat(timespec="seconds")`.
pub fn now(he: &dyn HeThong) -> String {
    he.bay_gio().format("%Y-%m-%dT%H:%M:%S").to_string()
}

pub fn sha256_file(p: &Path) -> std::io::Result<String> {
    let mut f = std::fs::File::open(p)?;
    let mut h = sha2::Sha256::new();
    let mut buf = vec![0u8; CHUNK];
    loop {
        let n = f.read(&mut buf)?;
        if n == 0 {
            break;
        }
        h.update(&buf[..n]);
    }
    Ok(hex(&h.finalize()))
}

fn hex(b: &[u8]) -> String {
    b.iter().map(|x| format!("{x:02x}")).collect()
}

/// `str(int(x))` cho số thực hữu hạn: chữ số đúng của phần nguyên (Python int lớn).
fn int_str(x: f64) -> String {
    format!("{:.0}", x.trunc() + 0.0)
}

/// Chuỗi dùng để so sánh và lưu vào change log: số → `round(float(v), 6)` rồi `str`
/// (int: `str(int(…))`); chữ → `str(v)`; trống → None.
pub fn to_text(v: &OCell, kind: Kind) -> Option<String> {
    if v.la_trong() {
        return None;
    }
    if kind.la_so() {
        let x = match v {
            OCell::Int(i) => *i as f64,
            OCell::Float(f) => *f,
            OCell::Bool(b) => *b as i64 as f64,
            khac => {
                let s = khac.py_str().unwrap_or_default();
                match py::float_str(&s) {
                    Some(f) => f,
                    None => return Some(s), // không tới được: coerce đã ép kiểu
                }
            }
        };
        let r = py::round_n(x, NUM_PRECISION);
        return Some(if kind == Kind::Int && r.is_finite() { int_str(r) } else { py::float_repr(r) });
    }
    v.py_str()
}

/// sha1 hex của các giá trị nối bằng "\x1f" (None → "").
pub fn row_hash(values: &[Option<String>]) -> String {
    let joined: Vec<&str> = values.iter().map(|v| v.as_deref().unwrap_or("")).collect();
    let mut h = sha1::Sha1::new();
    h.update(joined.join("\u{1f}").as_bytes());
    hex(&h.finalize())
}

#[derive(Clone, Debug)]
pub struct CloneOpts {
    /// None → đọc `source_path` trong settings.
    pub source_path: Option<PathBuf>,
    pub trigger: String,
    /// Bỏ qua kiểm tra hash — clone lại dù file không đổi.
    pub force: bool,
    /// Chỉ cho test: `update` ném lỗi này (= mock.patch clone._update) để thử savepoint.
    #[doc(hidden)]
    pub hong_update: Option<String>,
}

impl Default for CloneOpts {
    fn default() -> Self {
        CloneOpts { source_path: None, trigger: "manual".into(), force: false, hong_update: None }
    }
}

/// Ngoại lệ lọt ra khỏi `clone.run` của Python (không thành dòng FAILED): đọc file nguồn
/// để băm hỏng, lỗi SQLite ngoài savepoint… Chuỗi dạng `"<Kiểu>: <câu>"`.
#[derive(Debug, Clone, PartialEq)]
pub struct CloneLoi(pub String);

impl std::fmt::Display for CloneLoi {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(&self.0)
    }
}

impl std::error::Error for CloneLoi {}

impl From<rusqlite::Error> for CloneLoi {
    fn from(e: rusqlite::Error) -> Self {
        CloneLoi(loi_sqlite(e))
    }
}

/// OSError của Python cho một lỗi I/O trên `ten`: lớp theo errno, câu
/// `[Errno N] strerror: 'tên'` (Windows: `[WinError N] …` bỏ dấu chấm cuối như Python).
pub fn loi_os(e: &std::io::Error, ten: &str) -> String {
    let ma = e.raw_os_error();
    let kieu = match (cfg!(windows), ma) {
        (true, Some(2 | 3)) | (false, Some(2)) => "FileNotFoundError",
        (true, Some(5 | 32 | 33)) | (false, Some(1 | 13)) => "PermissionError",
        (false, Some(21)) => "IsADirectoryError",
        (false, Some(20)) => "NotADirectoryError",
        (false, Some(17)) | (true, Some(183)) => "FileExistsError",
        _ => "OSError",
    };
    let chu = e.to_string();
    let chu = match chu.rfind(" (os error ") {
        Some(i) => chu[..i].to_string(),
        None => chu,
    };
    match ma {
        Some(n) if cfg!(windows) => {
            let chu = chu.trim_end_matches(|ch: char| ch.is_whitespace() || ch == '.');
            format!("{kieu}: [WinError {n}] {chu}: {}", py::repr_str(ten))
        }
        Some(n) => format!("{kieu}: [Errno {n}] {chu}: {}", py::repr_str(ten)),
        None => format!("{kieu}: {chu}"),
    }
}

// ---------------------------------------------------------------------------
// Đọc Excel
// ---------------------------------------------------------------------------

/// Thư mục tạm duy nhất (= tempfile.mkdtemp).
fn thu_muc_tam() -> std::io::Result<PathBuf> {
    mkdtemp("pp-clone-")
}

/// `tempfile.mkdtemp(prefix=tien_to)`: thư mục mới, tên chưa ai dùng, trong thư mục tạm.
pub(crate) fn mkdtemp(tien_to: &str) -> std::io::Result<PathBuf> {
    let goc = std::env::temp_dir();
    for n in 0..1000u32 {
        let t = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap_or_default().as_nanos();
        let d = goc.join(format!("{tien_to}{}-{t}-{n}", std::process::id()));
        match std::fs::create_dir(&d) {
            Ok(()) => return Ok(d),
            Err(e) if e.kind() == std::io::ErrorKind::AlreadyExists => continue,
            Err(e) => return Err(e),
        }
    }
    Err(std::io::Error::other("không tạo được thư mục tạm"))
}

/// Mở chỉ đọc; Excel đang khoá file (mở lỗi I/O) thì chép ra chỗ tạm rồi đọc bản chép.
fn open_readonly(path: &Path) -> Result<(Workbook, Option<PathBuf>), String> {
    match Workbook::mo(path) {
        Ok(wb) => Ok((wb, None)),
        Err(crate::excel::ExcelLoi::KhongMo(_)) => {
            let ten = path.to_string_lossy().into_owned();
            let tam = thu_muc_tam().map_err(|e| loi_os(&e, &std::env::temp_dir().to_string_lossy()))?;
            let ban = tam.join(path.file_name().unwrap_or_default());
            if let Err(e) = std::fs::copy(path, &ban) {
                let _ = std::fs::remove_dir_all(&tam);
                return Err(loi_os(&e, &ten));
            }
            match Workbook::mo(&ban) {
                Ok(wb) => Ok((wb, Some(tam))),
                Err(e) => {
                    let _ = std::fs::remove_dir_all(&tam);
                    Err(e.loi_python())
                }
            }
        }
        Err(e) => Err(e.loi_python()),
    }
}

/// Dùng chung cách mở file nguồn và đóng workbook trước khi dọn bản chép trên Windows.
fn voi_workbook<T>(path: &Path, doc: impl FnOnce(&mut Workbook) -> Result<T, String>) -> Result<T, String> {
    let (mut wb, tam) = open_readonly(path)?;
    let ra = doc(&mut wb);
    drop(wb);
    if let Some(t) = tam {
        let _ = std::fs::remove_dir_all(t);
    }
    ra
}

/// Kiểm cấu trúc nguồn trước khi lưu đường dẫn. Không đọc sheet tồn kho hay ghi vào DB.
pub fn kiem_nguon(path: &Path) -> Result<(), String> {
    let sheet = voi_workbook(path, |wb| wb.doc(c::SHEET_NAME, true).map_err(|e| e.loi_python()))
        .map_err(|e| format!("Không mở được file: {e}"))?
        .ok_or_else(|| format!("File không có sheet '{}'", c::SHEET_NAME))?;
    let header = sheet.hang.get(c::ROW_HEADER - 1).map(Vec::as_slice).unwrap_or_default();
    let block = sheet.hang.get(c::ROW_BLOCK_TITLE - 1).map(Vec::as_slice);
    let mut thieu = c::map_headers(header, block).blocking();
    if thieu.is_empty() {
        return Ok(());
    }
    thieu.sort_by_key(|k| *k != "model");
    let nhan: Vec<_> = thieu.iter().map(|k| c::core_by_key(k).expect("cột bắt buộc thuộc CORE").label).collect();
    Err(format!("Sheet {} thiếu cột {}", c::SHEET_NAME, nhan.join(", ")))
}

/// Dòng dữ liệu: (số dòng Excel, giá trị các ô).
pub type DongDuLieu = (usize, Vec<OCell>);
/// Tham số dòng 2: {cột 1-based: giá trị} (bỏ ô trống).
pub type ThamSo = BTreeMap<usize, OCell>;
/// {model_norm: tổng "Số lượng đã giữ" mọi kho}.
pub type Giu = HashMap<String, f64>;

/// `read_sheet`: (header_map, dòng, tham số dòng 2). Không bao giờ ghi vào file nguồn.
pub fn read_sheet(path: &Path) -> Result<(HeaderMap, Vec<DongDuLieu>, ThamSo), String> {
    read_workbook(path).map(|(h, d, t, _)| (h, d, t))
}

/// `_doc_giu`: None khi thiếu sheet/cột. Nhận cột theo TIÊU ĐỀ dòng 1; gom theo
/// "Model chuẩn", thiếu cột đó thì theo "Model".
fn doc_giu(wb: &mut Workbook) -> Result<Option<Giu>, String> {
    if !wb.sheetnames().iter().any(|t| t == STOCK_SHEET) {
        return Ok(None);
    }
    let Some(sheet) = wb.doc(STOCK_SHEET, true).map_err(|e| e.loi_python())? else { return Ok(None) };
    let mut rows = sheet.hang.into_iter();
    let Some(dau) = rows.next() else { return Ok(None) };
    let hdr: Vec<String> = dau.iter().map(c::norm_header).collect();
    let tim = |t: &str| hdr.iter().position(|x| x == t);
    let (Some(i_giu), Some(i_ma)) = (tim("số lượng đã giữ"), tim("model chuẩn").or_else(|| tim("model"))) else {
        return Ok(None);
    };
    let mut giu: Giu = HashMap::new();
    for r in rows {
        let ma = r.get(i_ma).cloned().unwrap_or(OCell::Trong);
        let Some(chu) = ma.py_str() else { continue };
        if py::strip(&chu).is_empty() {
            continue;
        }
        let n = match c::coerce(r.get(i_giu).unwrap_or(&OCell::Trong), Kind::Num) {
            Ok(OCell::Float(f)) if f != 0.0 => f, // `coerce(...) or 0`: None / 0.0 → 0
            _ => 0.0,
        };
        *giu.entry(db::normalize_model(&chu)).or_insert(0.0) += n;
    }
    Ok(Some(giu))
}

/// `read_workbook`: read_sheet + KD giữ hàng — một lần mở file cho cả hai sheet.
/// Err = `"<Kiểu>: <câu>"` của ngoại lệ Python tương ứng.
pub fn read_workbook(path: &Path) -> Result<(HeaderMap, Vec<DongDuLieu>, ThamSo, Option<Giu>), String> {
    voi_workbook(path, |wb| {
        if !wb.sheetnames().iter().any(|t| t == c::SHEET_NAME) {
            return Err(format!("RuntimeError: File không có sheet '{}'", c::SHEET_NAME));
        }
        let sheet = wb.doc(c::SHEET_NAME, true).map_err(|e| e.loi_python())?
            .ok_or_else(|| format!("RuntimeError: File không có sheet '{}'", c::SHEET_NAME))?;
        let mut header_row = Vec::new();
        let mut block_title_row = Vec::new();
        let mut params = BTreeMap::new();
        let mut data_rows = Vec::new();
        for (i, row) in sheet.hang.into_iter().enumerate() {
            let idx = i + 1;
            if idx == c::ROW_BLOCK_TITLE {
                block_title_row = row;
            } else if idx == c::ROW_PARAMS {
                params = row.into_iter().enumerate().filter(|(_, v)| !v.la_trong()).map(|(j, v)| (j + 1, v)).collect();
            } else if idx == c::ROW_HEADER {
                header_row = row;
            } else if idx >= c::ROW_DATA_START
                && row.iter().any(|v| v.py_str().is_some_and(|s| !py::strip(&s).is_empty()))
            {
                data_rows.push((idx, row));
            }
        }
        let giu = doc_giu(wb)?;
        Ok((c::map_headers(&header_row, Some(&block_title_row)), data_rows, params, giu))
    })
}

// ---------------------------------------------------------------------------
// Ghi log
// ---------------------------------------------------------------------------

/// Mở transaction như sqlite3 Python mở ngầm trước câu ghi đầu tiên.
fn bat_dau(conn: &Connection) -> rusqlite::Result<()> {
    if conn.is_autocommit() {
        conn.execute_batch("BEGIN")?;
    }
    Ok(())
}

struct Stat {
    mtime: f64,
    size: i64,
}

fn start_run(conn: &Connection, he: &dyn HeThong, path: &str, trigger: &str, stat: Option<&Stat>,
             digest: Option<&str>) -> rusqlite::Result<i64> {
    bat_dau(conn)?;
    conn.execute(
        "INSERT INTO sync_runs(started_at, trigger, source_path, source_mtime, \
         source_size, source_sha256, status) VALUES(?,?,?,?,?,?,'RUNNING')",
        params![now(he), trigger, path, stat.map(|s| s.mtime), stat.map(|s| s.size), digest],
    )?;
    Ok(conn.last_insert_rowid())
}

/// Bộ đếm của một lần chạy (thứ tự = cột sync_runs).
#[derive(Clone, Copy, Debug, Default)]
struct Dem {
    rows_read: i64,
    rows_new: i64,
    rows_changed: i64,
    rows_gone: i64,
    rows_returned: i64,
    cells_changed: i64,
    stock_changed: i64,
}

fn finish_run(conn: &Connection, he: &dyn HeThong, run_id: i64, status: &str, dem: Dem, note: Option<&str>,
              error: Option<&str>) -> rusqlite::Result<Map<String, Value>> {
    conn.execute(
        "UPDATE sync_runs SET finished_at=?, status=?, rows_read=?, rows_new=?, \
         rows_changed=?, rows_gone=?, rows_returned=?, cells_changed=?, \
         stock_changed=?, note=?, error=? WHERE run_id=?",
        params![now(he), status, dem.rows_read, dem.rows_new, dem.rows_changed, dem.rows_gone, dem.rows_returned,
                dem.cells_changed, dem.stock_changed, note, error, run_id],
    )?;
    if !conn.is_autocommit() {
        conn.execute_batch("COMMIT")?;
    }
    conn.query_row("SELECT * FROM sync_runs WHERE run_id=?", [run_id], db::dong_map)
}

fn log_schema(conn: &Connection, run_id: i64, hm: &HeaderMap) -> rusqlite::Result<()> {
    let mut st = conn.prepare(
        "INSERT INTO schema_log(run_id, position, header_text, mapped_to, status) VALUES(?,?,?,?,?)")?;
    for (key, idx) in &hm.resolved {
        st.execute(params![run_id, *idx as i64, hm.headers.get(idx), key, "MAPPED"])?;
    }
    for (idx, text) in &hm.extra {
        st.execute(params![run_id, *idx as i64, text, None::<String>, "EXTRA"])?;
    }
    for key in &hm.missing {
        st.execute(params![run_id, None::<i64>, c::core_by_key(key).unwrap().label, key, "MISSING_CORE"])?;
    }
    for (idx, text) in &hm.duplicates {
        st.execute(params![run_id, *idx as i64, text, None::<String>, "DUPLICATE_HEADER"])?;
    }
    Ok(())
}

/// Header lần này có khác lần chạy OK gần nhất không.
fn header_changed(conn: &Connection, run_id: i64, hm: &HeaderMap) -> rusqlite::Result<bool> {
    let prev: Option<i64> = conn.query_row(
        "SELECT run_id FROM sync_runs WHERE status='OK' AND run_id < ? ORDER BY run_id DESC LIMIT 1",
        [run_id], |r| r.get(0)).map(Some).or_else(|e| match e {
            rusqlite::Error::QueryReturnedNoRows => Ok(None),
            e => Err(e),
        })?;
    let Some(prev) = prev else { return Ok(true) };
    let mut st = conn.prepare("SELECT position, header_text FROM schema_log WHERE run_id=? ORDER BY position")?;
    let old: Vec<(Option<i64>, Option<String>)> =
        st.query_map([prev], |r| Ok((r.get(0)?, r.get(1)?)))?.collect::<Result<_, _>>()?;
    if old.is_empty() {
        return Ok(true);
    }
    let old_set: HashSet<(Option<i64>, Option<String>)> = old.into_iter().collect();
    let new_set: HashSet<(Option<i64>, Option<String>)> =
        hm.headers.iter().map(|(i, t)| (Some(*i as i64), Some(t.clone()))).collect();
    Ok(old_set != new_set)
}

fn warn(conn: &Connection, run_id: i64, kind: &str, model: Option<&str>, excel_row: Option<usize>, detail: &str)
        -> rusqlite::Result<()> {
    conn.execute("INSERT INTO run_warnings(run_id, kind, model, excel_row, detail) VALUES(?,?,?,?,?)",
                 params![run_id, kind, model, excel_row.map(|x| x as i64), detail])?;
    Ok(())
}

#[derive(Default)]
struct Log<'a> {
    sku_id: Option<i64>,
    model_norm: Option<&'a str>,
    field: Option<&'a str>,
    label: Option<&'a str>,
    old: Option<&'a str>,
    new: Option<&'a str>,
}

fn log(conn: &Connection, he: &dyn HeThong, run_id: i64, kind: &str, l: Log) -> rusqlite::Result<()> {
    conn.execute(
        "INSERT INTO changes(run_id, kind, sku_id, model_norm, field, label, \
         old_value, new_value, changed_at) VALUES(?,?,?,?,?,?,?,?,?)",
        params![run_id, kind, l.sku_id, l.model_norm, l.field, l.label, l.old, l.new, now(he)],
    )?;
    Ok(())
}

/// Chuỗi to_text của một ô tồn kho → số để lưu vào cột REAL. None giữ None.
fn so_stock(v: Option<&String>) -> Option<f64> {
    v.and_then(|s| py::float_str(s))
}

type Hien = IndexMap<&'static str, Option<String>>;

/// Một dòng stock_changes chứa đủ ba cặp cũ→mới (old None = model mới / quay lại).
fn log_stock(conn: &Connection, he: &dyn HeThong, run_id: i64, sku_id: i64, model_norm: &str,
             old: Option<&HashMap<&str, Option<String>>>, new: &Hien) -> rusqlite::Result<()> {
    let cu = |k: &str| so_stock(old.and_then(|o| o.get(k)).and_then(|v| v.as_ref()));
    let moi = |k: &str| so_stock(new[k].as_ref());
    conn.execute(
        "INSERT INTO stock_changes(run_id, sku_id, model_norm, old_mb, new_mb, \
         old_mn, new_mn, old_total, new_total, changed_at) VALUES(?,?,?,?,?,?,?,?,?,?)",
        params![run_id, sku_id, model_norm, cu("stock_mb"), moi("stock_mb"), cu("stock_mn"), moi("stock_mn"),
                cu("stock_total"), moi("stock_total"), now(he)],
    )?;
    Ok(())
}

/// `_apply.cell`: ô thứ `idx` (1-based) của dòng, ngoài dòng → trống.
fn cell(values: &[OCell], idx: usize) -> &OCell {
    if idx >= 1 && idx <= values.len() { &values[idx - 1] } else { &OCell::Trong }
}

/// Ba cột tồn kho có ô nào khác giữa DB và Excel không — so bằng to_text như cột giá:
/// trống ≠ 0 (ô bị xoá trắng là một sự kiện, không phải "về 0").
fn stock_doi(old: &Cu, current: &Hien) -> bool {
    c::STOCK_KEYS.iter().any(|k| to_text(&old.gia_tri[k], Kind::Num) != current[k])
}

fn co_ton(current: &Hien) -> bool {
    c::STOCK_KEYS.iter().any(|k| current[k].is_some())
}

/// Ô SQLite → OCell (như giá trị sqlite3 Python trả).
fn o_tu_sql(v: rusqlite::types::ValueRef) -> OCell {
    use rusqlite::types::ValueRef;
    match v {
        ValueRef::Null => OCell::Trong,
        ValueRef::Integer(i) => OCell::Int(i),
        ValueRef::Real(f) => OCell::Float(f),
        ValueRef::Text(t) | ValueRef::Blob(t) => OCell::Chu(String::from_utf8_lossy(t).into_owned()),
    }
}

/// Dòng products đã có: phần `_apply` cần.
struct Cu {
    sku_id: i64,
    model_norm: String,
    is_present: bool,
    row_hash: Option<String>,
    /// TRACKED_KEYS + STOCK_KEYS
    gia_tri: HashMap<&'static str, OCell>,
}

// ---------------------------------------------------------------------------
// Luồng chính
// ---------------------------------------------------------------------------

/// Chạy một lần clone. Trả về dòng sync_runs (dict). Err = ngoại lệ lọt ra như Python.
pub fn run(conn: &Connection, he: &dyn HeThong, opts: &CloneOpts) -> Result<Map<String, Value>, CloneLoi> {
    let tu_tham_so = opts.source_path.as_ref().map(|p| p.to_string_lossy().into_owned()).filter(|s| !s.is_empty());
    let source = tu_tham_so.or_else(|| db::get_setting(conn, "source_path").filter(|s| !s.is_empty()));
    let Some(source) = source else {
        let run_id = start_run(conn, he, "", &opts.trigger, None, None)?;
        return Ok(finish_run(conn, he, run_id, "FAILED", Dem::default(), None,
                             Some("Chưa cấu hình đường dẫn file Excel"))?);
    };
    // str(Path(source)) — pathlib chuẩn hoá ("/" thừa, ".", "/" → "\\" trên Windows).
    let path_str = py::path_str(&source);
    let path = PathBuf::from(&path_str);
    if !path.exists() {
        let run_id = start_run(conn, he, &path_str, &opts.trigger, None, None)?;
        return Ok(finish_run(conn, he, run_id, "FAILED", Dem::default(), None,
                             Some(&format!("Không tìm thấy file: {path_str}")))?);
    }
    let meta = std::fs::metadata(&path).map_err(|e| CloneLoi(loi_os(&e, &path_str)))?;
    let mtime = match meta.modified() {
        Ok(t) => match t.duration_since(std::time::UNIX_EPOCH) {
            Ok(d) => d.as_secs() as f64 + d.subsec_nanos() as f64 * 1e-9,
            Err(e) => -(e.duration().as_secs() as f64) - e.duration().subsec_nanos() as f64 * 1e-9,
        },
        Err(_) => 0.0,
    };
    let stat = Stat { mtime, size: meta.len() as i64 };
    let digest = sha256_file(&path).map_err(|e| CloneLoi(loi_os(&e, &path_str)))?;
    let run_id = start_run(conn, he, &path_str, &opts.trigger, Some(&stat), Some(&digest))?;

    if !opts.force {
        let prev: Option<Option<String>> = conn.query_row(
            "SELECT source_sha256 FROM sync_runs WHERE status='OK' AND run_id<? ORDER BY run_id DESC LIMIT 1",
            [run_id], |r| r.get(0)).map(Some).or_else(|e| match e {
                rusqlite::Error::QueryReturnedNoRows => Ok(None),
                e => Err(e),
            })?;
        if prev.flatten().as_deref() == Some(digest.as_str()) {
            return Ok(finish_run(conn, he, run_id, "SKIPPED", Dem::default(), Some("File không đổi"), None)?);
        }
    }

    let (hm, data_rows, params, giu) = match read_workbook(&path) {
        Ok(x) => x,
        Err(e) => return Ok(finish_run(conn, he, run_id, "FAILED", Dem::default(), None, Some(&e))?),
    };

    if header_changed(conn, run_id, &hm)? {
        log_schema(conn, run_id, &hm)?;
    }

    let blocking = hm.blocking();
    if !blocking.is_empty() {
        let note = format!("Thiếu cột bắt buộc: {}. Không ghi gì để tránh mất dữ liệu.", blocking.join(", "));
        return Ok(finish_run(conn, he, run_id, "NEEDS_REVIEW", Dem::default(), Some(&note), None)?);
    }

    // Savepoint chứ không rollback cả transaction: dòng sync_runs RUNNING được ghi TRƯỚC
    // điểm này và phải sống sót để thành FAILED kèm lý do thật.
    conn.execute_batch("SAVEPOINT clone_apply")?;
    let ket_qua = apply(conn, he, run_id, &hm, &data_rows, opts.hong_update.as_deref())
        .and_then(|dem| ghi_giu(conn, run_id, giu.as_ref()).map_err(loi_sqlite).map(|_| dem));
    let mut dem = match ket_qua {
        Ok(d) => d,
        Err(e) => {
            conn.execute_batch("ROLLBACK TO SAVEPOINT clone_apply")?;
            conn.execute_batch("RELEASE SAVEPOINT clone_apply")?;
            return Ok(finish_run(conn, he, run_id, "FAILED", Dem::default(), None, Some(&e))?);
        }
    };
    conn.execute_batch("RELEASE SAVEPOINT clone_apply")?;

    save_params(conn, he, run_id, &params, &hm, &mut dem)?;
    db::set_setting(conn, "source_path", Some(&path_str))?;
    db::set_setting(conn, "last_clone_at", Some(&now(he)))?;

    let mut note = hm.summary();
    if !hm.missing.is_empty() {
        note = format!("Thiếu cột: {}. {note}", hm.missing.join(", "));
    }
    Ok(finish_run(conn, he, run_id, "OK", dem, Some(&note), None)?)
}

fn apply(conn: &Connection, he: &dyn HeThong, run_id: i64, hm: &HeaderMap, data_rows: &[DongDuLieu],
         hong_update: Option<&str>) -> Result<Dem, String> {
    let mut dem = Dem::default();
    let can_so: Vec<&'static str> = c::TRACKED_KEYS.iter().chain(c::STOCK_KEYS.iter()).copied().collect();
    let mut existing: IndexMap<String, Cu> = IndexMap::new();
    {
        let mut st = conn.prepare("SELECT * FROM products ORDER BY rowid").map_err(loi_sqlite)?;
        let ten: Vec<String> = st.column_names().map(|s| s.to_string()).collect();
        let vi_tri = |k: &str| ten.iter().position(|t| t == k).unwrap();
        let (i_sku, i_norm, i_present, i_hash) = (vi_tri("sku_id"), vi_tri("model_norm"), vi_tri("is_present"), vi_tri("row_hash"));
        let i_cot: Vec<(&'static str, usize)> = can_so.iter().map(|k| (*k, vi_tri(k))).collect();
        let mut rows = st.query([]).map_err(loi_sqlite)?;
        while let Some(r) = rows.next().map_err(loi_sqlite)? {
            let cu = Cu {
                sku_id: r.get(i_sku).map_err(loi_sqlite)?,
                model_norm: r.get(i_norm).map_err(loi_sqlite)?,
                is_present: r.get::<_, Option<i64>>(i_present).map_err(loi_sqlite)?.unwrap_or(0) != 0,
                row_hash: r.get(i_hash).map_err(loi_sqlite)?,
                gia_tri: i_cot.iter().map(|(k, i)| Ok((*k, o_tu_sql(r.get_ref(*i)?)))).collect::<rusqlite::Result<_>>()
                    .map_err(loi_sqlite)?,
            };
            existing.insert(cu.model_norm.clone(), cu);
        }
    }
    let mut seen: HashMap<String, usize> = HashMap::new();
    let model_idx = hm.resolved.get("model").copied();

    for (excel_row, values) in data_rows {
        let excel_row = *excel_row;
        let cell = |idx: usize| cell(values, idx);
        let model = model_idx.and_then(|i| cell(i).py_str()).map(|s| py::strip(&s).to_string());
        let Some(model) = model.filter(|m| !m.is_empty()) else {
            warn(conn, run_id, "EMPTY_MODEL", None, Some(excel_row), "Dòng không có Model").map_err(loi_sqlite)?;
            continue;
        };
        let model_norm = db::normalize_model(&model);
        if let Some(truoc) = seen.get(&model_norm) {
            warn(conn, run_id, "DUP_MODEL", Some(&model), Some(excel_row),
                 &format!("Trùng với dòng {truoc}, dòng này bị bỏ qua")).map_err(loi_sqlite)?;
            continue;
        }
        seen.insert(model_norm.clone(), excel_row);
        dem.rows_read += 1;

        // Giá trị các cột lõi, dạng chuỗi đã chuẩn hoá để so sánh
        let mut current: Hien = IndexMap::new();
        for col in c::CORE.iter() {
            let v = match hm.resolved.get(col.key) {
                Some(&idx) => to_text(&c::coerce(cell(idx), col.kind)?, col.kind),
                None => None,
            };
            current.insert(col.key, v);
        }
        current.insert("model", Some(model.clone()));

        let mut extra: BTreeMap<String, String> = BTreeMap::new();
        for (idx, label) in &hm.extra {
            if let OCell::Chu(v) = c::coerce(cell(*idx), Kind::Text)? {
                extra.insert(label.clone(), v);
            }
        }
        let extra_text = (!extra.is_empty())
            .then(|| py::json_dumps_dict_chu(&extra.into_iter().collect::<Vec<_>>()));

        let mut gia: Vec<Option<String>> = c::CORE_KEYS.iter().map(|k| current[k].clone()).collect();
        gia.push(Some(extra_text.clone().unwrap_or_default()));
        let digest = row_hash(&gia);

        let Some(old) = existing.get(&model_norm) else {
            let sku_id = insert(conn, he, run_id, &model_norm, &current, extra_text.as_deref(), &digest, excel_row)?;
            dem.rows_new += 1;
            log(conn, he, run_id, KIND_ADDED, Log { sku_id: Some(sku_id), model_norm: Some(&model_norm), ..Default::default() })
                .map_err(loi_sqlite)?;
            dem.cells_changed += 1;
            if co_ton(&current) {
                log_stock(conn, he, run_id, sku_id, &model_norm, None, &current).map_err(loi_sqlite)?;
                dem.stock_changed += 1;
            }
            continue;
        };

        let sku_id = old.sku_id;
        let returned = !old.is_present;
        if returned {
            dem.rows_new += 1;
            dem.cells_changed += 1;
            log(conn, he, run_id, KIND_ADDED, Log { sku_id: Some(sku_id), model_norm: Some(&model_norm), ..Default::default() })
                .map_err(loi_sqlite)?;
            if co_ton(&current) {
                log_stock(conn, he, run_id, sku_id, &model_norm, None, &current).map_err(loi_sqlite)?;
                dem.stock_changed += 1;
            }
        }

        if old.row_hash.as_deref() == Some(digest.as_str()) && !returned {
            conn.execute("UPDATE products SET last_seen_run=? WHERE sku_id=?", params![run_id, sku_id])
                .map_err(loi_sqlite)?;
            continue;
        }

        if !returned {
            // Quay lại = ghi như thêm mới: không chạy vòng so cột theo dõi.
            for col in c::CORE.iter() {
                if !c::TRACKED_KEYS.contains(&col.key) {
                    continue;
                }
                let before = to_text(&old.gia_tri[col.key], col.kind);
                let after = current[col.key].clone();
                if before != after {
                    log(conn, he, run_id, KIND_VALUE, Log {
                        sku_id: Some(sku_id), model_norm: Some(&model_norm), field: Some(col.key), label: Some(col.label),
                        old: before.as_deref(), new: after.as_deref(),
                    }).map_err(loi_sqlite)?;
                    dem.cells_changed += 1;
                }
            }
            if stock_doi(old, &current) {
                let cu: HashMap<&str, Option<String>> =
                    c::STOCK_KEYS.iter().map(|k| (*k, to_text(&old.gia_tri[k], Kind::Num))).collect();
                log_stock(conn, he, run_id, sku_id, &model_norm, Some(&cu), &current).map_err(loi_sqlite)?;
                dem.stock_changed += 1;
            }
            dem.rows_changed += 1;
        }
        update(conn, he, run_id, sku_id, &current, extra_text.as_deref(), &digest, excel_row, hong_update)?;
    }

    let gone: Vec<&Cu> = existing.values().filter(|r| !seen.contains_key(&r.model_norm) && r.is_present).collect();
    for row in &gone {
        conn.execute("UPDATE products SET is_present=0, updated_at=? WHERE sku_id=?", params![now(he), row.sku_id])
            .map_err(loi_sqlite)?;
        log(conn, he, run_id, KIND_REMOVED, Log { sku_id: Some(row.sku_id), model_norm: Some(&row.model_norm), ..Default::default() })
            .map_err(loi_sqlite)?;
    }
    dem.rows_gone = gone.len() as i64;
    dem.cells_changed += gone.len() as i64;
    // Không commit ở đây: commit sẽ đóng savepoint của run(). finish_run commit.
    Ok(dem)
}

/// products.reserved_qty từ sheet Stockuptodate. Không đụng row_hash / updated_at.
/// giu = None (thiếu sheet/cột) → NULL cho mọi SKU + một cảnh báo; lần clone vẫn OK.
fn ghi_giu(conn: &Connection, run_id: i64, giu: Option<&Giu>) -> rusqlite::Result<()> {
    let Some(giu) = giu else {
        conn.execute("UPDATE products SET reserved_qty = NULL", [])?;
        return warn(conn, run_id, "NO_STOCK_SHEET", None, None,
                    &format!("Không đọc được cột \"Số lượng đã giữ\" của sheet {STOCK_SHEET}"));
    };
    let rows: Vec<(i64, String)> = conn.prepare("SELECT sku_id, model_norm FROM products ORDER BY rowid")?
        .query_map([], |r| Ok((r.get(0)?, r.get(1)?)))?.collect::<Result<_, _>>()?;
    let mut st = conn.prepare("UPDATE products SET reserved_qty = ? WHERE sku_id = ?")?;
    for (sku_id, norm) in rows {
        st.execute(params![giu.get(&norm).copied().unwrap_or(0.0), sku_id])?;
    }
    Ok(())
}

/// `_typed`: chuỗi so sánh → đúng kiểu để lưu vào cột SQLite.
fn typed(current: &Hien) -> Result<Vec<SqlValue>, String> {
    c::CORE.iter().map(|col| {
        let Some(v) = &current[col.key] else { return Ok(SqlValue::Null) };
        Ok(match col.kind {
            Kind::Int => {
                // int(float(value)): vượt INTEGER 64 bit thì sqlite3 Python ném OverflowError.
                let f = py::float_str(v).ok_or_else(|| format!("ValueError: could not convert string to float: {}", py::repr_str(v)))?;
                let t = f.trunc();
                if !(-9_223_372_036_854_775_808.0..9_223_372_036_854_775_808.0).contains(&t) {
                    return Err("OverflowError: Python int too large to convert to SQLite INTEGER".into());
                }
                SqlValue::Integer(t as i64)
            }
            Kind::Num => SqlValue::Real(py::float_str(v)
                .ok_or_else(|| format!("ValueError: could not convert string to float: {}", py::repr_str(v)))?),
            Kind::Text => SqlValue::Text(v.clone()),
        })
    }).collect()
}

#[allow(clippy::too_many_arguments)]
fn insert(conn: &Connection, he: &dyn HeThong, run_id: i64, model_norm: &str, current: &Hien, extra_text: Option<&str>,
          digest: &str, excel_row: usize) -> Result<i64, String> {
    let gia = typed(current)?;
    let keys = &*c::CORE_KEYS;
    let sql = format!(
        "INSERT INTO products(model_norm, {}, extra, row_hash, excel_row, first_seen_run, last_seen_run, \
         is_present, created_at, updated_at) VALUES(?, {}, ?, ?, ?, ?, ?, 1, ?, ?)",
        keys.join(", "), vec!["?"; keys.len()].join(", "));
    let stamp = now(he);
    let mut v: Vec<SqlValue> = vec![SqlValue::Text(model_norm.to_string())];
    v.extend(gia);
    v.extend([extra_text.map_or(SqlValue::Null, |s| SqlValue::Text(s.into())), SqlValue::Text(digest.into()),
              SqlValue::Integer(excel_row as i64), SqlValue::Integer(run_id), SqlValue::Integer(run_id),
              SqlValue::Text(stamp.clone()), SqlValue::Text(stamp)]);
    conn.execute(&sql, rusqlite::params_from_iter(v)).map_err(loi_sqlite)?;
    Ok(conn.last_insert_rowid())
}

#[allow(clippy::too_many_arguments)]
fn update(conn: &Connection, he: &dyn HeThong, run_id: i64, sku_id: i64, current: &Hien, extra_text: Option<&str>,
          digest: &str, excel_row: usize, hong: Option<&str>) -> Result<(), String> {
    if let Some(e) = hong {
        return Err(e.to_string());
    }
    let gia = typed(current)?;
    let sets: Vec<String> = c::CORE_KEYS.iter().map(|k| format!("{k} = ?")).collect();
    let sql = format!("UPDATE products SET {}, extra=?, row_hash=?, excel_row=?, last_seen_run=?, is_present=1, \
                       updated_at=? WHERE sku_id=?", sets.join(", "));
    let mut v = gia;
    v.extend([extra_text.map_or(SqlValue::Null, |s| SqlValue::Text(s.into())), SqlValue::Text(digest.into()),
              SqlValue::Integer(excel_row as i64), SqlValue::Integer(run_id), SqlValue::Text(now(he)),
              SqlValue::Integer(sku_id)]);
    conn.execute(&sql, rusqlite::params_from_iter(v)).map_err(loi_sqlite)?;
    Ok(())
}

/// `_save_params._chuan`: chuẩn hoá một giá trị dòng 2 về chuỗi để so hai lần clone.
/// bool xử lý TRƯỚC coerce (settings lưu chuỗi "True", coerce sẽ ép thành 1.0).
fn chuan_tham_so(v: &OCell) -> Option<String> {
    match v {
        OCell::Trong => None,
        OCell::Bool(b) => Some(if *b { "True" } else { "False" }.into()),
        OCell::Chu(s) if s == "True" || s == "False" => Some(s.clone()),
        _ => match c::coerce(v, Kind::Num) {
            Ok(n) if !n.la_trong() => to_text(&n, Kind::Num),
            _ => v.py_str(),
        },
    }
}

/// Dòng 2 chứa tỷ giá và các mức %. Lưu riêng trong settings; ô nào khác lần trước thì
/// ghi một dòng PARAM cấp lần chạy. Không commit ở đây.
fn save_params(conn: &Connection, he: &dyn HeThong, run_id: i64, params_: &ThamSo, hm: &HeaderMap, dem: &mut Dem)
               -> Result<(), CloneLoi> {
    let prefix = "excel_param.col";
    let mut cu: BTreeMap<i64, OCell> = BTreeMap::new();
    {
        let mut st = conn.prepare("SELECT key, value FROM settings WHERE key LIKE ?")?;
        let mut rows = st.query([format!("{prefix}%")])?;
        while let Some(r) = rows.next()? {
            let key: String = r.get(0)?;
            let duoi = key.get(prefix.len()..).unwrap_or("");
            let idx: i64 = py::strip(duoi).replace('_', "").parse().map_err(|_| {
                CloneLoi(format!("ValueError: invalid literal for int() with base 10: {}", py::repr_str(duoi)))
            })?;
            cu.insert(idx, o_tu_sql(r.get_ref(1)?));
        }
    }
    let da_co_tham_so = !cu.is_empty();
    let mut tat_ca: Vec<i64> = cu.keys().copied().chain(params_.keys().map(|k| *k as i64)).collect();
    tat_ca.sort();
    tat_ca.dedup();
    for idx in tat_ca {
        let moi = (idx >= 1).then(|| params_.get(&(idx as usize))).flatten();
        let truoc = chuan_tham_so(cu.get(&idx).unwrap_or(&OCell::Trong));
        let sau = chuan_tham_so(moi.unwrap_or(&OCell::Trong));
        if da_co_tham_so && truoc != sau {
            let field = idx.to_string();
            let label = (idx >= 1).then(|| hm.headers.get(&(idx as usize))).flatten();
            log(conn, he, run_id, KIND_PARAM, Log { field: Some(&field), label: label.map(String::as_str),
                                                     old: truoc.as_deref(), new: sau.as_deref(), ..Default::default() })?;
            dem.cells_changed += 1;
        }
        match moi {
            Some(v) => db::set_setting(conn, &format!("{prefix}{idx}"), v.py_str().as_deref())?,
            None => {
                conn.execute("DELETE FROM settings WHERE key = ?", [format!("{prefix}{idx}")])?;
            }
        }
    }
    Ok(())
}
