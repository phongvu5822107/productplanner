//! Việc cần làm (khung "Việc"): việc, nhật ký tiến độ, gắn mã, nhắc — port app/todo.py.
//!
//! Dữ liệu nằm trong `todo.db`, `ATTACH` vào chính kết nối của `productplanner.db` dưới
//! schema `todo`: một kết nối, một khoá cho mọi route, JOIN thẳng sang `main.products`.
//! `productplanner.db` dựng lại được từ Excel; `todo.db` thì KHÔNG — dữ liệu duy nhất của
//! người dùng. `task_skus.sku_id` không có khoá ngoại xuyên file: mã mất hiện "missing".
//!
//! Mọi hàm ngày nhận `today`; thời điểm lưu (`created_at`, `updated_at`, `touched_at`) là
//! ISO giờ máy đến giây — `tick` giữ chúng tăng ngặt.
use std::path::Path;

use chrono::{Duration, NaiveDate, NaiveDateTime, Timelike};
use rusqlite::types::Value as SqlValue;
use rusqlite::{Connection, OptionalExtension, params_from_iter};
use serde_json::{Map, Value, json};

use crate::db;
use crate::py::{self, PyLoi};
use crate::search::{la_truthy, tham_so_sql};

pub const TODO_SCHEMA_VERSION: i64 = 1;
pub const SAP_HAN: i64 = 3;
pub const LAU_KHONG_DUNG: i64 = 14;
pub const STATUSES: [&str; 3] = ["todo", "doing", "done"];
pub const PRIORITIES: [&str; 3] = ["high", "normal", "low"];
/// Năm hợp lệ của mọi mốc ngày (WebView2 bắn change "0002-10-08" khi đang gõ dở năm).
pub const NAM_TU: i32 = 2000;
pub const NAM_DEN: i32 = 2099;

const SCHEMA: &str = "
CREATE TABLE IF NOT EXISTS todo.tasks (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT NOT NULL CHECK (length(trim(title)) > 0),
  description TEXT,
  status      TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'doing', 'done')),
  priority    TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('high', 'normal', 'low')),
  due_date    TEXT,
  remind_date TEXT,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  touched_at  TEXT NOT NULL,
  done_at     TEXT
);
CREATE TABLE IF NOT EXISTS todo.task_logs (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id    INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  text       TEXT NOT NULL,
  created_at TEXT NOT NULL,
  edited_at  TEXT
);
CREATE INDEX IF NOT EXISTS todo.idx_task_logs_task ON task_logs(task_id, id);
CREATE TABLE IF NOT EXISTS todo.task_skus (
  task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  sku_id  INTEGER NOT NULL,
  PRIMARY KEY (task_id, sku_id)
);
CREATE INDEX IF NOT EXISTS todo.idx_task_skus_sku ON task_skus(sku_id);
CREATE TABLE IF NOT EXISTS todo.meta (
  key   TEXT PRIMARY KEY,
  value TEXT
);
";

/// Ngoại lệ lọt ra khỏi module: lỗi SQLite (người gọi phân biệt được, như `except
/// sqlite3.Error`) hoặc ngoại lệ Python khác (ValueError ngày hỏng…).
#[derive(Debug)]
pub enum TodoLoi {
    Sql(rusqlite::Error),
    Py(PyLoi),
}

impl From<rusqlite::Error> for TodoLoi {
    fn from(e: rusqlite::Error) -> Self {
        TodoLoi::Sql(e)
    }
}

impl From<PyLoi> for TodoLoi {
    fn from(e: PyLoi) -> Self {
        TodoLoi::Py(e)
    }
}

impl TodoLoi {
    /// Như Python in ra: "<Lớp>: <câu>".
    pub fn py(self) -> PyLoi {
        match self {
            TodoLoi::Sql(e) => PyLoi::tu_chuoi(&db::loi_sqlite(e)),
            TodoLoi::Py(e) => e,
        }
    }
}

type Kq<T> = Result<T, TodoLoi>;

/// `_Loi` (dữ liệu người dùng gửi sai → `{"error"}`) hoặc ngoại lệ thật.
enum Loi {
    NguoiDung(String),
    That(TodoLoi),
}

impl From<rusqlite::Error> for Loi {
    fn from(e: rusqlite::Error) -> Self {
        Loi::That(TodoLoi::Sql(e))
    }
}

impl From<PyLoi> for Loi {
    fn from(e: PyLoi) -> Self {
        Loi::That(TodoLoi::Py(e))
    }
}

impl From<TodoLoi> for Loi {
    fn from(e: TodoLoi) -> Self {
        Loi::That(e)
    }
}

fn nguoi_dung<T>(cau: impl Into<String>) -> Result<T, Loi> {
    Err(Loi::NguoiDung(cau.into()))
}

fn loi_map(cau: &str) -> Value {
    json!({"error": cau})
}

// --- thời gian ---------------------------------------------------------------------------

/// `datetime.now().replace(microsecond=0)` — giờ máy.
fn bay_gio() -> NaiveDateTime {
    let n = chrono::Local::now().naive_local();
    n.with_nanosecond(0).unwrap_or(n)
}

fn iso(t: NaiveDateTime) -> String {
    t.format("%Y-%m-%dT%H:%M:%S").to_string()
}

/// `datetime.fromisoformat` cho các dạng app này ghi (không múi giờ); hỏng → None.
fn tu_iso(s: &str) -> Option<NaiveDateTime> {
    for f in ["%Y-%m-%dT%H:%M:%S%.f", "%Y-%m-%d %H:%M:%S%.f", "%Y-%m-%dT%H:%M", "%Y-%m-%d %H:%M"] {
        if let Ok(t) = NaiveDateTime::parse_from_str(s, f) {
            return Some(t);
        }
    }
    NaiveDate::parse_from_str(s, "%Y-%m-%d").ok().and_then(|d| d.and_hms_opt(0, 0, 0))
}

/// Thời điểm mới dạng ISO đến giây, LUÔN lớn hơn `prev` (`updated_at` là phiên bản chống
/// ghi đè: hai lần sửa cùng một giây không được ra cùng một chuỗi).
pub fn tick(prev: Option<&str>) -> String {
    let mut now = bay_gio();
    if let Some(truoc) = prev.filter(|p| !p.is_empty()).and_then(tu_iso)
        && now <= truoc
    {
        now = truoc + Duration::seconds(1);
    }
    iso(now)
}

// --- nối todo.db -----------------------------------------------------------------------------

fn da_attach(conn: &Connection) -> rusqlite::Result<bool> {
    let mut st = conn.prepare("PRAGMA database_list")?;
    let ten: Vec<String> = st.query_map([], |r| r.get(1))?.collect::<Result<_, _>>()?;
    Ok(ten.iter().any(|t| t == "todo"))
}

fn commit(conn: &Connection) -> rusqlite::Result<()> {
    if !conn.is_autocommit() {
        conn.execute_batch("COMMIT")?;
    }
    Ok(())
}

fn rollback(conn: &Connection) -> rusqlite::Result<()> {
    if !conn.is_autocommit() {
        conn.execute_batch("ROLLBACK")?;
    }
    Ok(())
}

/// `with conn:` của sqlite3 Python (BEGIN ngầm trước lệnh ghi đầu tiên): xong thì COMMIT,
/// lỗi thì ROLLBACK rồi ném tiếp.
fn giao_dich<T, E: From<rusqlite::Error>>(conn: &Connection, f: impl FnOnce() -> Result<T, E>) -> Result<T, E> {
    if conn.is_autocommit() {
        conn.execute_batch("BEGIN")?;
    }
    match f() {
        Ok(v) => {
            commit(conn)?;
            Ok(v)
        }
        Err(e) => {
            let _ = rollback(conn);
            Err(e)
        }
    }
}

fn attach_thu(conn: &Connection, path: &Path) -> Result<(), String> {
    let sq = |e: rusqlite::Error| db::loi_sqlite(e);
    commit(conn).map_err(sq)?; // ATTACH/DETACH không chạy được giữa một giao dịch
    if da_attach(conn).map_err(sq)? {
        conn.execute_batch("DETACH DATABASE todo").map_err(sq)?;
    }
    if let Some(cha) = path.parent().filter(|c| !c.as_os_str().is_empty()) {
        std::fs::create_dir_all(cha).map_err(|e| crate::clone::loi_os(&e, &cha.to_string_lossy()))?;
    }
    conn.execute("ATTACH DATABASE ? AS todo", [path.to_string_lossy()]).map_err(sq)?;
    conn.execute_batch("PRAGMA foreign_keys = ON").map_err(sq)?; // ON DELETE CASCADE cần cờ này
    commit(conn).map_err(sq)?; // = executescript: COMMIT trước rồi chạy script
    conn.execute_batch(SCHEMA).map_err(sq)?;
    if conn.is_autocommit() {
        conn.execute_batch("BEGIN").map_err(sq)?;
    }
    conn.execute("INSERT INTO todo.meta(key, value) VALUES('schema_version', ?) \
                  ON CONFLICT(key) DO UPDATE SET value = excluded.value", [TODO_SCHEMA_VERSION.to_string()])
        .map_err(sq)?;
    commit(conn).map_err(sq)
}

/// ATTACH `todo.db` vào `conn` và dựng bảng. Không bao giờ lỗi: hỏng thì trả
/// `{"ok": false, "error"}` và gỡ schema `todo` (app vẫn chạy, chỉ khung Việc báo lỗi).
/// `import_from`: TodoList.txt để nhập một lần; dict luôn có `imported`/`skipped`, thêm
/// `import_error` khi lần nhập hỏng (todo.db vẫn dùng được).
pub fn attach(conn: &Connection, path: &Path, import_from: Option<&Path>) -> Map<String, Value> {
    if let Err(e) = attach_thu(conn, path) {
        let _ = rollback(conn);
        if da_attach(conn).unwrap_or(false) {
            let _ = conn.execute_batch("DETACH DATABASE todo");
        }
        let mut m = Map::new();
        m.insert("ok".into(), Value::Bool(false));
        m.insert("error".into(), Value::String(e));
        return m;
    }
    let mut kq = Map::new();
    kq.insert("ok".into(), Value::Bool(true));
    kq.insert("imported".into(), json!(0));
    kq.insert("skipped".into(), json!(0));
    if let Some(f) = import_from {
        kq.extend(nhap_neu_can(conn, f));
    }
    kq
}

/// Đường dẫn todo.db cho thông báo lỗi: lần attach gần nhất (`lan_cuoi`, server giữ) hoặc
/// mặc định `<data>/todo.db`.
pub fn duong_dan(data: &Path, lan_cuoi: Option<&Path>) -> std::path::PathBuf {
    lan_cuoi.map(Path::to_path_buf).unwrap_or_else(|| data.join("todo.db"))
}

/// Có schema `todo` và bảng `todo.tasks` đọc được?
pub fn available(conn: &Connection) -> bool {
    da_attach(conn).unwrap_or(false)
        && conn.prepare("SELECT 1 FROM todo.tasks LIMIT 1").and_then(|mut s| s.query([])?.next().map(|_| ())).is_ok()
}

// --- kiểm dữ liệu gửi lên ------------------------------------------------------------------

/// Chữ số thập phân Unicode như `\d` của regex Python.
fn so(c: char) -> Option<u32> {
    py::thap_phan(c)
}

/// `datetime.strptime(s, "%Y-%m-%d")` trên chuỗi đã khớp `\d{4}-\d{2}-\d{2}`: năm 4 chữ số
/// Unicode; tháng `1[0-2]|0[1-9]` (ASCII); ngày `3[01]|[12]\d|0[1-9]`.
fn strptime_ngay(c: &[char]) -> bool {
    let nam = c[..4].iter().try_fold(0u32, |a, x| so(*x).map(|d| a * 10 + d));
    let thang = match (c[5], c[6]) {
        ('1', '0'..='2') | ('0', '1'..='9') => Some((c[5] as u32 - 48) * 10 + (c[6] as u32 - 48)),
        _ => None,
    };
    let ngay = match (c[8], c[9]) {
        ('3', '0' | '1') | ('0', '1'..='9') => Some((c[8] as u32 - 48) * 10 + (c[9] as u32 - 48)),
        ('1' | '2', d) => so(d).map(|x| (c[8] as u32 - 48) * 10 + x),
        _ => None,
    };
    match (nam, thang, ngay) {
        (Some(n), Some(t), Some(d)) => n >= 1 && NaiveDate::from_ymd_opt(n as i32, t, d).is_some(),
        _ => false,
    }
}

/// `_ngay`: None/"" là không có ngày; còn lại phải đúng YYYY-MM-DD, năm 2000–2099.
fn ngay(v: &Value, ten: &str) -> Result<Option<String>, Loi> {
    if v.is_null() {
        return Ok(None);
    }
    let s = py::strip(&py::str_json(v)).to_string();
    if s.is_empty() {
        return Ok(None);
    }
    let c: Vec<char> = s.chars().collect();
    let dung_mau = c.len() == 10 && c[4] == '-' && c[7] == '-'
        && [0, 1, 2, 3, 5, 6, 8, 9].iter().all(|&i| so(c[i]).is_some());
    if !dung_mau || !strptime_ngay(&c) {
        return nguoi_dung(format!("{ten} phải có dạng YYYY-MM-DD"));
    }
    let nam = c[..4].iter().fold(0i32, |a, x| a * 10 + so(*x).unwrap_or(0) as i32);
    if !(NAM_TU..=NAM_DEN).contains(&nam) {
        return nguoi_dung(format!("{ten} phải nằm trong các năm {NAM_TU}–{NAM_DEN}"));
    }
    Ok(Some(s))
}

/// `_ma`: mảng số sku_id, bỏ trùng giữ thứ tự.
fn ma(v: &Value) -> Result<Vec<Value>, Loi> {
    let Value::Array(a) = v else {
        return nguoi_dung("Danh sách mã gắn phải là một mảng số");
    };
    let mut ids: Vec<Value> = Vec::new();
    for x in a {
        let la_int = matches!(x, Value::Number(n) if n.is_i64() || n.is_u64());
        if !la_int {
            return nguoi_dung("Mã gắn phải là số sku_id");
        }
        if !ids.contains(x) {
            ids.push(x.clone());
        }
    }
    Ok(ids)
}

/// Các khoá CÓ MẶT trong `data` (khoá vắng = giữ nguyên, khác None = xoá).
#[derive(Default)]
struct Patch {
    title: Option<String>,
    description: Option<Option<String>>,
    status: Option<String>,
    priority: Option<String>,
    due_date: Option<Option<String>>,
    remind_date: Option<Option<String>>,
    sku_ids: Option<Vec<Value>>,
}

fn chu_hoac_rong(v: &Value) -> String {
    py::strip(&py::str_json(py::hoac(v, &Value::String(String::new())))).to_string()
}

fn chuan_hoa(data: &Map<String, Value>) -> Result<Patch, Loi> {
    let mut out = Patch::default();
    if let Some(v) = data.get("title") {
        let t = chu_hoac_rong(v);
        if t.is_empty() {
            return nguoi_dung("Tên việc không được để trống");
        }
        out.title = Some(t);
    }
    if let Some(v) = data.get("description") {
        let m = chu_hoac_rong(v);
        out.description = Some(if m.is_empty() { None } else { Some(m) });
    }
    if let Some(v) = data.get("status") {
        match v.as_str().filter(|s| STATUSES.contains(s)) {
            Some(s) => out.status = Some(s.to_string()),
            None => return nguoi_dung("Trạng thái phải là todo, doing hoặc done"),
        }
    }
    if let Some(v) = data.get("priority") {
        match v.as_str().filter(|s| PRIORITIES.contains(s)) {
            Some(s) => out.priority = Some(s.to_string()),
            None => return nguoi_dung("Ưu tiên phải là high, normal hoặc low"),
        }
    }
    if let Some(v) = data.get("due_date") {
        out.due_date = Some(ngay(v, "Hạn chót")?);
    }
    if let Some(v) = data.get("remind_date") {
        out.remind_date = Some(ngay(v, "Ngày nhắc lại")?);
    }
    if let Some(v) = data.get("sku_ids") {
        out.sku_ids = Some(ma(v)?);
    }
    Ok(out)
}

/// `_text`: `str(value or "").strip()`, rỗng → lỗi.
fn chu(v: &Value, ten: &str) -> Result<String, Loi> {
    let s = chu_hoac_rong(v);
    if s.is_empty() {
        return nguoi_dung(format!("{ten} không được để trống"));
    }
    Ok(s)
}

// --- đọc -------------------------------------------------------------------------------------

const COT_VIEC: [&str; 11] = ["id", "title", "description", "status", "priority", "due_date", "remind_date",
                               "created_at", "updated_at", "touched_at", "done_at"];

fn tham_so(v: &Value, i: usize) -> Result<SqlValue, TodoLoi> {
    tham_so_sql(v, i).map_err(|e| TodoLoi::Py(PyLoi::tu_chuoi(&e)))
}

fn mot_dong(conn: &Connection, sql: &str, ts: Vec<SqlValue>) -> Kq<Option<Map<String, Value>>> {
    Ok(conn.query_row(sql, params_from_iter(ts), db::dong_map).optional()?)
}

fn nhieu_dong(conn: &Connection, sql: &str, ts: Vec<SqlValue>) -> Kq<Vec<Map<String, Value>>> {
    let mut st = conn.prepare(sql)?;
    let v = st.query_map(params_from_iter(ts), db::dong_map)?.collect::<Result<_, _>>()?;
    Ok(v)
}

fn row_task(conn: &Connection, task_id: &Value) -> Kq<Option<Map<String, Value>>> {
    mot_dong(conn, "SELECT * FROM todo.tasks WHERE id = ?", vec![tham_so(task_id, 1)?])
}

fn row_log(conn: &Connection, log_id: &Value) -> Kq<Option<Map<String, Value>>> {
    mot_dong(conn, "SELECT * FROM todo.task_logs WHERE id = ?", vec![tham_so(log_id, 1)?])
}

fn chu_cua<'a>(m: &'a Map<String, Value>, k: &str) -> Option<&'a str> {
    m.get(k).and_then(Value::as_str)
}

fn task_dict(conn: &Connection, row: &Map<String, Value>, today: NaiveDate) -> Kq<Value> {
    let mut t = Map::new();
    for k in COT_VIEC {
        t.insert(k.into(), row.get(k).cloned().unwrap_or(Value::Null));
    }
    let (nhom, ngay, ly_do) = classify(&t, today)?;
    t.insert("group".into(), json!(nhom));
    t.insert("days".into(), json!(ngay));
    t.insert("reason".into(), json!(ly_do));
    // Nhắc nằm sau hạn chót: cho phép, card hiện chữ mờ "sau hạn chót".
    let sau = match (la_truthy(&t["remind_date"]), la_truthy(&t["due_date"]), chu_cua(&t, "remind_date"), chu_cua(&t, "due_date")) {
        (true, true, Some(r), Some(d)) => r > d,
        _ => false,
    };
    t.insert("remind_after_due".into(), Value::Bool(sau));
    let tid = SqlValue::from(row.get("id").and_then(Value::as_i64).unwrap_or(0));
    let dem: i64 = conn.query_row("SELECT COUNT(*) FROM todo.task_logs WHERE task_id = ?", [&tid], |r| r.get(0))?;
    t.insert("log_count".into(), json!(dem));
    let last = mot_dong(conn, "SELECT text, created_at FROM todo.task_logs WHERE task_id = ? \
                               ORDER BY created_at DESC, id DESC LIMIT 1", vec![tid.clone()])?;
    t.insert("last_log".into(), match last {
        Some(l) => json!({"text": l["text"], "created_at": l["created_at"]}),
        None => Value::Null,
    });
    let skus = nhieu_dong(conn, "SELECT ts.sku_id AS sku_id, p.model AS model, p.is_present AS is_present, \
                                        p.sku_id AS pid \
                                 FROM todo.task_skus ts LEFT JOIN main.products p ON p.sku_id = ts.sku_id \
                                 WHERE ts.task_id = ? ORDER BY ts.rowid", vec![tid])?;
    t.insert("skus".into(), Value::Array(skus.into_iter().map(|r| json!({
        "sku_id": r["sku_id"], "model": r["model"],
        "present": r["is_present"] == json!(1), "missing": r["pid"].is_null(),
    })).collect()));
    Ok(Value::Object(t))
}

fn log_dict(row: &Map<String, Value>) -> Value {
    let mut m = Map::new();
    for k in ["id", "task_id", "text", "created_at", "edited_at"] {
        m.insert(k.into(), row.get(k).cloned().unwrap_or(Value::Null));
    }
    Value::Object(m)
}

pub fn get_task(conn: &Connection, task_id: &Value, today: NaiveDate) -> Kq<Value> {
    let Some(row) = row_task(conn, task_id)? else {
        return Ok(loi_map("Không tìm thấy việc"));
    };
    let logs = nhieu_dong(conn, "SELECT * FROM todo.task_logs WHERE task_id = ? ORDER BY created_at DESC, id DESC",
                          vec![tham_so(task_id, 1)?])?;
    Ok(json!({"task": task_dict(conn, &row, today)?, "logs": logs.iter().map(log_dict).collect::<Vec<_>>()}))
}

// --- phân loại nhắc, tổng hợp, danh sách ---------------------------------------------------------

/// `date.fromisoformat(iso[:10]) if iso else None`.
fn ngay_cua(v: &Value) -> Result<Option<NaiveDate>, PyLoi> {
    match v {
        Value::Null => Ok(None),
        Value::String(s) if s.is_empty() => Ok(None),
        Value::String(s) => {
            let d: String = s.chars().take(10).collect();
            let ok = (d.len() == 10 && d.as_bytes()[4] == b'-' && d.as_bytes()[7] == b'-'
                      && d.bytes().enumerate().all(|(i, b)| i == 4 || i == 7 || b.is_ascii_digit()))
                .then(|| NaiveDate::parse_from_str(&d, "%Y-%m-%d").ok()).flatten()
                .or_else(|| (d.len() == 8 && d.bytes().all(|b| b.is_ascii_digit()))
                    .then(|| NaiveDate::parse_from_str(&d, "%Y%m%d").ok()).flatten());
            ok.map(Some).ok_or_else(|| PyLoi::value(format!("Invalid isoformat string: {}", py::repr_str(&d))))
        }
        khac if !la_truthy(khac) => Ok(None),
        khac => Err(PyLoi::new("TypeError", format!("'{}' object is not subscriptable", py::ten_kieu(khac)))),
    }
}

/// (nhóm, số ngày, lý do) của một việc theo `today`. Việc chưa `done` thuộc NHÓM ĐẦU TIÊN
/// khớp: overdue (due < hôm nay; days = số ngày trễ) · due (due = hôm nay → days 0 lý do
/// "due", hoặc remind ≤ hôm nay → days kể từ ngày nhắc, lý do "remind") · soon (due ≤ hôm
/// nay + SAP_HAN) · stale (không cả hai mốc và touched_at ≤ hôm nay − LAU_KHONG_DUNG) ·
/// other.
pub fn classify(task: &Map<String, Value>, today: NaiveDate)
                -> Result<(&'static str, Option<i64>, Option<&'static str>), PyLoi> {
    let lay = |k: &str| task.get(k).cloned().unwrap_or(Value::Null);
    if lay("status") == json!("done") {
        return Ok(("done", None, None));
    }
    let (due, remind) = (ngay_cua(&lay("due_date"))?, ngay_cua(&lay("remind_date"))?);
    if let Some(d) = due {
        if d < today {
            return Ok(("overdue", Some((today - d).num_days()), None));
        }
        if d == today {
            return Ok(("due", Some(0), Some("due")));
        }
    }
    if let Some(r) = remind.filter(|r| *r <= today) {
        return Ok(("due", Some((today - r).num_days()), Some("remind")));
    }
    if let Some(d) = due.filter(|d| *d <= today + Duration::days(SAP_HAN)) {
        return Ok(("soon", Some((d - today).num_days()), None));
    }
    if due.is_none() && remind.is_none() {
        let cham = ngay_cua(&lay("touched_at"))?.ok_or_else(|| PyLoi::new("TypeError",
            "'<=' not supported between instances of 'NoneType' and 'datetime.date'"))?;
        if cham <= today - Duration::days(LAU_KHONG_DUNG) {
            return Ok(("stale", Some((today - cham).num_days()), None));
        }
    }
    Ok(("other", None, None))
}

/// Đếm theo nhóm trên mọi việc chưa xong; `need` = quá hạn + đến hạn.
pub fn summary(conn: &Connection, today: NaiveDate) -> Kq<Map<String, Value>> {
    let mut dem = [("overdue", 0i64), ("due", 0), ("soon", 0), ("stale", 0)];
    let mut mo = 0;
    for r in nhieu_dong(conn, "SELECT status, due_date, remind_date, touched_at FROM todo.tasks \
                               WHERE status != 'done'", vec![])? {
        mo += 1;
        let nhom = classify(&r, today)?.0;
        if let Some(x) = dem.iter_mut().find(|(n, _)| *n == nhom) {
            x.1 += 1;
        }
    }
    let mut m = Map::new();
    for (n, v) in dem {
        m.insert(n.into(), json!(v));
    }
    m.insert("need".into(), json!(dem[0].1 + dem[1].1));
    m.insert("open".into(), json!(mo));
    Ok(m)
}

const NHOM_LOC: [&str; 6] = ["overdue", "due", "soon", "stale", "other", "done"];

fn loc_trang_thai(s: &str) -> Option<Option<&'static [&'static str]>> {
    match s {
        "open" => Some(Some(&["todo", "doing"])),
        "todo" => Some(Some(&["todo"])),
        "doing" => Some(Some(&["doing"])),
        "done" => Some(Some(&["done"])),
        "all" => Some(None),
        _ => None,
    }
}

/// Không dấu, không phân biệt hoa thường: NFD, đ→d, bỏ dấu (Mn), casefold.
pub fn khong_dau(s: &str) -> String {
    let s = py::nfd(s).replace('đ', "d").replace('Đ', "D");
    py::casefold(&py::bo_mn(&s))
}

fn khong_dau_v(v: &Value) -> String {
    khong_dau(&py::str_json(py::hoac(v, &Value::String(String::new()))))
}

fn thu_tu_nhom(g: &str) -> usize {
    NHOM_LOC.iter().position(|x| *x == g).unwrap_or(usize::MAX)
}

fn thu_tu_uu_tien(p: &str) -> usize {
    PRIORITIES.iter().position(|x| *x == p).unwrap_or(usize::MAX)
}

fn s<'a>(t: &'a Value, k: &str) -> &'a str {
    t.get(k).and_then(Value::as_str).unwrap_or("")
}

fn sap_xep(items: &mut [Value], order: &str) {
    let id = |t: &Value| t["id"].as_i64().unwrap_or(0);
    let khong_han = |t: &Value| t["due_date"].is_null();
    match order {
        "due" => items.sort_by(|a, b| (khong_han(a), s(a, "due_date"), s(a, "created_at"), id(a))
            .cmp(&(khong_han(b), s(b, "due_date"), s(b, "created_at"), id(b)))),
        "created" => items.sort_by(|a, b| (s(b, "created_at"), id(b)).cmp(&(s(a, "created_at"), id(a)))),
        "touched" => items.sort_by(|a, b| (s(b, "touched_at"), id(b)).cmp(&(s(a, "touched_at"), id(a)))),
        // Nhóm → ưu tiên (high trước) → hạn chót (trống cuối) → tạo trước.
        _ => items.sort_by(|a, b| {
            let k = |t: &Value| (thu_tu_nhom(s(t, "group")), thu_tu_uu_tien(s(t, "priority")), khong_han(t),
                                 s(t, "due_date").to_string(), s(t, "created_at").to_string(), id(t));
            k(a).cmp(&k(b))
        }),
    }
}

/// Danh sách việc đã lọc và sắp, kèm `summary` TOÀN BỘ (không theo bộ lọc). `loc` = các
/// tham số có mặt (như `**kwargs`): status open (mặc định) | todo | doing | done | all;
/// priority; group need | overdue | due | soon | stale | other | done; q (không dấu, mọi
/// từ phải có trong tên hoặc mô tả); order default | due | created | touched.
pub fn list_tasks(conn: &Connection, today: NaiveDate, loc: &Map<String, Value>) -> Kq<Value> {
    let lay = |k: &str, mac_dinh: Value| loc.get(k).cloned().unwrap_or(mac_dinh);
    let (status, priority, group, q, order) =
        (lay("status", json!("open")), lay("priority", Value::Null), lay("group", Value::Null), lay("q", Value::Null),
         lay("order", json!("default")));
    let cac_trang_thai = match &status {
        Value::Array(_) | Value::Object(_) => {
            return Err(PyLoi::new("TypeError", format!("unhashable type: '{}'", py::ten_kieu(&status))).into());
        }
        Value::String(x) => match loc_trang_thai(x) {
            Some(c) => c,
            None => return Ok(loi_map("Bộ lọc trạng thái không hợp lệ")),
        },
        _ => return Ok(loi_map("Bộ lọc trạng thái không hợp lệ")),
    };
    let rong = |v: &Value| v.is_null() || v == "";
    if !rong(&priority) && !priority.as_str().is_some_and(|x| PRIORITIES.contains(&x)) {
        return Ok(loi_map("Bộ lọc ưu tiên không hợp lệ"));
    }
    if !rong(&group) && group != "need" && !group.as_str().is_some_and(|x| NHOM_LOC.contains(&x)) {
        return Ok(loi_map("Bộ lọc nhóm nhắc không hợp lệ"));
    }
    let order = match order.as_str() {
        Some(o @ ("default" | "due" | "created" | "touched")) => o.to_string(),
        _ => return Ok(loi_map("Cách sắp không hợp lệ")),
    };

    let (mut sql, mut dk, mut ts) = ("SELECT * FROM todo.tasks".to_string(), Vec::new(), Vec::new());
    if let Some(c) = cac_trang_thai {
        dk.push(format!("status IN ({})", vec!["?"; c.len()].join(",")));
        ts.extend(c.iter().map(|x| SqlValue::Text(x.to_string())));
    }
    if la_truthy(&priority) {
        dk.push("priority = ?".to_string());
        ts.push(tham_so(&priority, ts.len() + 1)?);
    }
    if !dk.is_empty() {
        sql += &format!(" WHERE {}", dk.join(" AND "));
    }
    let khong_dau_q = khong_dau_v(&q);
    let tu: Vec<&str> = if la_truthy(&q) { py::split(&khong_dau_q) } else { Vec::new() };

    let mut items = Vec::new();
    for row in nhieu_dong(conn, &sql, ts)? {
        let nhom = classify(&row, today)?.0;
        if group == "need" && !matches!(nhom, "overdue" | "due") {
            continue;
        }
        if la_truthy(&group) && group != "need" && group != nhom {
            continue;
        }
        if !tu.is_empty() {
            let mo_ta = py::str_json(py::hoac(&row["description"], &Value::String(String::new())));
            let co = khong_dau(&format!("{} {mo_ta}", py::str_json(&row["title"])));
            if !tu.iter().all(|w| co.contains(w)) {
                continue;
            }
        }
        items.push(task_dict(conn, &row, today)?);
    }
    sap_xep(&mut items, &order);
    let total = items.len();
    Ok(json!({"items": items, "total": total, "summary": summary(conn, today)?}))
}

/// Việc CHƯA xong gắn mã này, sắp mặc định.
pub fn tasks_for_sku(conn: &Connection, sku_id: &Value, today: NaiveDate) -> Kq<Vec<Value>> {
    let rows = nhieu_dong(conn, "SELECT t.* FROM todo.tasks t JOIN todo.task_skus ts ON ts.task_id = t.id \
                                 WHERE ts.sku_id = ? AND t.status != 'done'", vec![tham_so(sku_id, 1)?])?;
    let mut items = rows.iter().map(|r| task_dict(conn, r, today)).collect::<Kq<Vec<_>>>()?;
    sap_xep(&mut items, "default");
    Ok(items)
}

// --- ghi: việc --------------------------------------------------------------------------------------

fn ghi_ma(conn: &Connection, task_id: &SqlValue, sku_ids: &[Value]) -> Kq<()> {
    conn.execute("DELETE FROM todo.task_skus WHERE task_id = ?", [task_id])?;
    let mut st = conn.prepare("INSERT INTO todo.task_skus(task_id, sku_id) VALUES(?, ?)")?;
    for s in sku_ids {
        st.execute(rusqlite::params![task_id, py::int_json(s)?])?;
    }
    Ok(())
}

fn tuy_chon(v: &Option<String>) -> SqlValue {
    v.clone().map(SqlValue::Text).unwrap_or(SqlValue::Null)
}

/// INSERT một việc mới từ `patch` đã chuẩn hoá; trả `id`. Không commit — người gọi giữ
/// giao dịch (save_task một việc, import_todolist cả file một lần).
fn chen(conn: &Connection, patch: &Patch) -> Result<i64, Loi> {
    let Some(title) = &patch.title else {
        return nguoi_dung("Tên việc không được để trống");
    };
    let status = patch.status.clone().unwrap_or_else(|| "todo".into());
    let now = tick(None);
    conn.execute("INSERT INTO todo.tasks(title, description, status, priority, due_date, remind_date, \
                  created_at, updated_at, touched_at, done_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                 rusqlite::params![title, tuy_chon(&patch.description.clone().flatten()), status,
                                   patch.priority.clone().unwrap_or_else(|| "normal".into()),
                                   tuy_chon(&patch.due_date.clone().flatten()),
                                   tuy_chon(&patch.remind_date.clone().flatten()), now, now, now,
                                   if status == "done" { SqlValue::Text(now.clone()) } else { SqlValue::Null }])?;
    let id = conn.last_insert_rowid();
    ghi_ma(conn, &SqlValue::Integer(id), patch.sku_ids.as_deref().unwrap_or(&[]))?;
    Ok(id)
}

fn ket_qua(r: Result<Value, Loi>) -> Kq<Value> {
    match r {
        Ok(v) => Ok(v),
        Err(Loi::NguoiDung(c)) => Ok(loi_map(&c)),
        Err(Loi::That(e)) => Err(e),
    }
}

/// Không có `id` thì tạo; có `id` thì sửa và `data["updated_at"]` phải khớp DB (chống ghi
/// đè). Khi sửa chỉ các khoá có mặt mới đổi.
pub fn save_task(conn: &Connection, data: &Map<String, Value>, today: NaiveDate) -> Kq<Value> {
    ket_qua((|| {
        let patch = chuan_hoa(data)?;
        match data.get("id") {
            None | Some(Value::Null) => tao(conn, &patch, today),
            Some(Value::String(x)) if x.is_empty() => tao(conn, &patch, today),
            Some(id) => sua(conn, id, data, &patch, today),
        }
    })())
}

fn tao(conn: &Connection, patch: &Patch, today: NaiveDate) -> Result<Value, Loi> {
    let id = giao_dich(conn, || chen(conn, patch))?;
    let row = row_task(conn, &json!(id))?.ok_or_else(|| PyLoi::new("TypeError", "'NoneType' object is not subscriptable"))?;
    Ok(json!({"task": task_dict(conn, &row, today)?}))
}

fn xung_dot(conn: &Connection, row: &Map<String, Value>, today: NaiveDate) -> Result<Value, Loi> {
    Ok(json!({"error": "Việc vừa được sửa ở nơi khác", "task": task_dict(conn, row, today)?}))
}

fn sua(conn: &Connection, task_id: &Value, data: &Map<String, Value>, patch: &Patch, today: NaiveDate)
       -> Result<Value, Loi> {
    let Some(row) = row_task(conn, task_id)? else {
        return nguoi_dung("Không tìm thấy việc");
    };
    let Some(gui) = data.get("updated_at") else {
        return nguoi_dung("Thiếu updated_at của việc đang sửa");
    };
    if *gui != row["updated_at"] {
        return xung_dot(conn, &row, today);
    }
    let cu = |k: &str| row.get(k).and_then(Value::as_str).map(String::from);
    let title = patch.title.clone().or_else(|| cu("title")).unwrap_or_default();
    let description = patch.description.clone().unwrap_or_else(|| cu("description"));
    let status = patch.status.clone().or_else(|| cu("status")).unwrap_or_default();
    let priority = patch.priority.clone().or_else(|| cu("priority")).unwrap_or_default();
    let due_date = patch.due_date.clone().unwrap_or_else(|| cu("due_date"));
    let remind_date = patch.remind_date.clone().unwrap_or_else(|| cu("remind_date"));
    let done_at = if status != "done" {
        None
    } else if cu("status").as_deref() != Some("done") {
        Some(tick(None))
    } else {
        cu("done_at")
    };
    let id_sql = tham_so(task_id, 1)?;
    let cap_nhat = cu("updated_at").unwrap_or_default();
    giao_dich(conn, || -> Result<Value, Loi> {
        let n = conn.execute(
            "UPDATE todo.tasks SET title = ?, description = ?, status = ?, priority = ?, due_date = ?, \
             remind_date = ?, done_at = ?, updated_at = ?, touched_at = ? WHERE id = ? AND updated_at = ?",
            rusqlite::params![title, tuy_chon(&description), status, priority, tuy_chon(&due_date),
                              tuy_chon(&remind_date), tuy_chon(&done_at), tick(Some(&cap_nhat)),
                              tick(cu("touched_at").as_deref()), id_sql, cap_nhat])?;
        if n != 1 {
            // Có ai chen vào giữa — không xảy ra dưới khoá, nhưng rẻ.
            let r = row_task(conn, task_id)?.unwrap_or_else(|| row.clone());
            return xung_dot(conn, &r, today);
        }
        if let Some(ids) = &patch.sku_ids {
            ghi_ma(conn, &id_sql, ids)?;
        }
        Ok(Value::Null)
    }).and_then(|v| {
        if !v.is_null() {
            return Ok(v);
        }
        let r = row_task(conn, task_id)?.unwrap_or_else(|| row.clone());
        Ok(json!({"task": task_dict(conn, &r, today)?}))
    })
}

pub fn delete_task(conn: &Connection, task_id: &Value) -> Kq<Value> {
    let id = tham_so(task_id, 1)?;
    let n = giao_dich(conn, || conn.execute("DELETE FROM todo.tasks WHERE id = ?", [&id]).map_err(TodoLoi::Sql))?;
    Ok(if n == 0 { loi_map("Không tìm thấy việc") } else { json!({"ok": true}) })
}

// --- ghi: nhật ký ------------------------------------------------------------------------------

/// Đánh dấu việc vừa được đụng tới — không đổi `updated_at`.
fn cham(conn: &Connection, task_id: &SqlValue) -> Kq<()> {
    let prev: Option<Value> = conn.query_row("SELECT touched_at FROM todo.tasks WHERE id = ?", [task_id],
                                             |r| Ok(db::gia_tri(r.get_ref(0)?))).optional()?;
    let prev = prev.ok_or_else(|| PyLoi::new("TypeError", "'NoneType' object is not subscriptable"))?;
    conn.execute("UPDATE todo.tasks SET touched_at = ? WHERE id = ?", rusqlite::params![tick(prev.as_str()), task_id])?;
    Ok(())
}

fn task_sau(conn: &Connection, task_id: &Value, today: NaiveDate) -> Kq<Value> {
    let row = row_task(conn, task_id)?.ok_or_else(|| PyLoi::new("TypeError", "'NoneType' object is not subscriptable"))?;
    task_dict(conn, &row, today)
}

pub fn add_log(conn: &Connection, task_id: &Value, text: &Value, today: NaiveDate) -> Kq<Value> {
    ket_qua((|| {
        let text = chu(text, "Dòng nhật ký")?;
        if row_task(conn, task_id)?.is_none() {
            return nguoi_dung("Không tìm thấy việc");
        }
        let id = tham_so(task_id, 1)?;
        let log_id = giao_dich(conn, || -> Kq<i64> {
            conn.execute("INSERT INTO todo.task_logs(task_id, text, created_at) VALUES (?, ?, ?)",
                         rusqlite::params![id, text, iso(bay_gio())])?;
            let log_id = conn.last_insert_rowid();
            cham(conn, &id)?;
            Ok(log_id)
        })?;
        let log = row_log(conn, &json!(log_id))?.unwrap_or_default();
        Ok(json!({"log": log_dict(&log), "task": task_sau(conn, task_id, today)?}))
    })())
}

pub fn edit_log(conn: &Connection, log_id: &Value, text: &Value, today: NaiveDate) -> Kq<Value> {
    ket_qua((|| {
        let text = chu(text, "Dòng nhật ký")?;
        let Some(row) = row_log(conn, log_id)? else {
            return nguoi_dung("Không tìm thấy dòng nhật ký");
        };
        let task_id = row["task_id"].clone();
        let (id, tid) = (tham_so(log_id, 1)?, tham_so(&task_id, 1)?);
        giao_dich(conn, || -> Kq<()> {
            conn.execute("UPDATE todo.task_logs SET text = ?, edited_at = ? WHERE id = ?",
                         rusqlite::params![text, iso(bay_gio()), id])?;
            cham(conn, &tid)
        })?;
        let log = row_log(conn, log_id)?.unwrap_or_default();
        Ok(json!({"log": log_dict(&log), "task": task_sau(conn, &task_id, today)?}))
    })())
}

pub fn delete_log(conn: &Connection, log_id: &Value, today: NaiveDate) -> Kq<Value> {
    let Some(row) = row_log(conn, log_id)? else {
        return Ok(loi_map("Không tìm thấy dòng nhật ký"));
    };
    let task_id = row["task_id"].clone();
    let (id, tid) = (tham_so(log_id, 1)?, tham_so(&task_id, 1)?);
    giao_dich(conn, || -> Kq<()> {
        conn.execute("DELETE FROM todo.task_logs WHERE id = ?", [&id])?;
        cham(conn, &tid)
    })?;
    Ok(json!({"task": task_sau(conn, &task_id, today)?}))
}

// --- nhập TodoList.txt (một lần) ----------------------------------------------------------------------

const KHOA_NHAP: &str = "imported_todolist";
/// Kết quả lần nhập ("nhập|bỏ") chờ giao diện đọc một lần (app không console).
const KHOA_BAO: &str = "import_report";

/// `-<tên> | Tiến độ: <ghi chú>`; `\s` của Python gồm cả \x1c–\x1f.
fn re_dong() -> &'static regex::Regex {
    static R: std::sync::LazyLock<regex::Regex> = std::sync::LazyLock::new(|| {
        regex::Regex::new(r"^-[\s\x1c-\x1f]*(?P<ten>.+?)[\s\x1c-\x1f]*\|[\s\x1c-\x1f]*Tiến độ:[\s\x1c-\x1f]*(?P<td>.*)$").unwrap()
    });
    &R
}

/// Nội dung file (bỏ BOM, byte hỏng → U+FFFD, chuẩn NFC); None khi không có file.
fn doc_todolist(path: &Path) -> std::io::Result<Option<String>> {
    match std::fs::read(path) {
        Ok(raw) => {
            let raw: &[u8] = raw.strip_prefix(b"\xef\xbb\xbf").unwrap_or(&raw);
            Ok(Some(py::nfc(&String::from_utf8_lossy(raw))))
        }
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(e),
    }
}

fn kq_nhap(nhap: usize, bo: usize) -> Map<String, Value> {
    let mut m = Map::new();
    m.insert("imported".into(), json!(nhap));
    m.insert("skipped".into(), json!(bo));
    m
}

fn kq_loi_nhap(loi: String) -> Map<String, Value> {
    let mut m = kq_nhap(0, 0);
    m.insert("import_error".into(), Value::String(loi));
    m
}

/// Nhập `TodoList.txt` thành việc: mỗi dòng `-<tên> | Tiến độ: <ghi chú>`; ghi chú khác
/// "chưa có" thành dòng nhật ký đầu. Dòng trống bỏ qua; dòng khác mẫu đếm vào `skipped`.
/// Một giao dịch, ghi luôn `meta.imported_todolist` (kể cả khi không có file) nên không
/// bao giờ nhập lần hai; file gốc không bị sửa. Lỗi đọc/ghi → `import_error`, không nhập
/// gì và không ghi dấu.
pub fn import_todolist(conn: &Connection, path: &Path) -> Map<String, Value> {
    let text = match doc_todolist(path) {
        Ok(t) => t,
        Err(e) => return kq_loi_nhap(crate::clone::loi_os(&e, &py::path_str(&path.to_string_lossy()))),
    };
    let (mut viec, mut bo) = (Vec::new(), 0usize);
    for dong in py::splitlines(text.as_deref().unwrap_or("")) {
        let dong = py::strip(dong);
        if dong.is_empty() {
            continue;
        }
        let Some(m) = re_dong().captures(dong) else {
            bo += 1;
            continue;
        };
        let td = py::split(&m["td"]).join(" ");
        let ghi_chu = if td.is_empty() || py::casefold(&td) == "chưa có" { None } else { Some(td) };
        viec.push((m["ten"].to_string(), ghi_chu));
    }
    let r = giao_dich(conn, || -> Result<(), Loi> {
        for (ten, ghi_chu) in &viec {
            let id = chen(conn, &Patch { title: Some(ten.clone()), ..Default::default() })?;
            if let Some(g) = ghi_chu {
                conn.execute("INSERT INTO todo.task_logs(task_id, text, created_at) VALUES (?, ?, ?)",
                             rusqlite::params![id, g, iso(bay_gio())])?;
            }
        }
        conn.execute("INSERT INTO todo.meta(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                     rusqlite::params![KHOA_NHAP, iso(bay_gio())])?;
        if !viec.is_empty() || bo > 0 {
            conn.execute("INSERT INTO todo.meta(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                         rusqlite::params![KHOA_BAO, format!("{}|{bo}", viec.len())])?;
        }
        Ok(())
    });
    match r {
        Ok(()) => kq_nhap(viec.len(), bo),
        Err(Loi::That(TodoLoi::Sql(e))) => kq_loi_nhap(db::loi_sqlite(e)),
        Err(Loi::That(TodoLoi::Py(e))) => kq_loi_nhap(e.to_string()),
        Err(Loi::NguoiDung(c)) => kq_loi_nhap(c),
    }
}

/// Kết quả lần nhập `{"imported", "skipped"}` — trả đúng MỘT lần rồi xoá; không có → null.
pub fn pop_import_note(conn: &Connection) -> Kq<Value> {
    let gia: Option<Value> = conn.query_row("SELECT value FROM todo.meta WHERE key = ?", [KHOA_BAO],
                                            |r| Ok(db::gia_tri(r.get_ref(0)?))).optional()?;
    let Some(gia) = gia else { return Ok(Value::Null) };
    giao_dich(conn, || conn.execute("DELETE FROM todo.meta WHERE key = ?", [KHOA_BAO]).map_err(TodoLoi::Sql))?;
    let chu = py::str_json(&gia);
    let phan: Vec<&str> = chu.split('|').collect();
    let so = |x: &str| py::int_json(&Value::String(x.to_string())).ok();
    Ok(match phan.as_slice() {
        [a, b] => match (so(a), so(b)) {
            (Some(n), Some(k)) => json!({"imported": n, "skipped": k}),
            _ => Value::Null,
        },
        _ => Value::Null,
    })
}

/// Chỉ nhập khi todo.db còn trống VÀ chưa từng thử nhập.
fn nhap_neu_can(conn: &Connection, path: &Path) -> Map<String, Value> {
    let kiem = || -> rusqlite::Result<bool> {
        let da_thu = conn.query_row("SELECT 1 FROM todo.meta WHERE key = ?", [KHOA_NHAP], |_| Ok(())).optional()?;
        let co_viec = conn.query_row("SELECT 1 FROM todo.tasks LIMIT 1", [], |_| Ok(())).optional()?;
        Ok(da_thu.is_some() || co_viec.is_some())
    };
    match kiem() {
        Err(e) => {
            let mut m = Map::new();
            m.insert("import_error".into(), Value::String(db::loi_sqlite(e)));
            m
        }
        Ok(true) => Map::new(),
        Ok(false) => import_todolist(conn, path),
    }
}
