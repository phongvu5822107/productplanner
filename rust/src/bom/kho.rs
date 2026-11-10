//! `data/bom.db`: lịch sử các lần bốc BOM, từng dòng, và bài học — port `app/bom/kho.py`.
//!
//! File riêng, `ATTACH … AS bom` vào kết nối chính như `todo.db` — một kết nối, một khoá cho
//! các route. Lần chạy nền thì mở kết nối riêng (`ket_noi_rieng`) để không giữ khoá của
//! server trong vài phút Claude chạy. Không dựng lại được từ Excel: bài học là thứ người dùng
//! đã duyệt tay.
//!
//! Bài học là DỮ LIỆU mà bộ khớp mã đọc vào — không phải code. Bốn khuôn:
//!   ghi_nho     mã gốc / tên chuẩn hoá  → sku_id
//!   dong_nghia  cụm từ (chữ hoa)        → loại thiết bị
//!   mac_dinh    "<loại>.<thông số>"     → giá trị khi BOM không ghi
//!   giai_ma     regex trên mã gốc       → {thông số: giá trị}  ("$1" = nhóm bắt 1)
//!
//! Giao dịch như sqlite3 của Python (isolation_level mặc định): lệnh ghi đầu tiên tự mở giao
//! dịch, `commit()` đóng — `ghi` / `commit` dưới đây.
use std::path::Path;
use std::sync::LazyLock;
use std::time::Duration;

use rusqlite::types::Value as SqlValue;
use rusqlite::{Connection, params_from_iter};
use serde_json::{Map, Value, json};

use crate::db;
use crate::py::{self, PyLoi};
use crate::search::{la_truthy, tham_so_sql};

pub const BOM_SCHEMA_VERSION: i64 = 1;
pub const KINDS: [&str; 4] = ["ghi_nho", "dong_nghia", "mac_dinh", "giai_ma"];

const SCHEMA: &str = "
CREATE TABLE IF NOT EXISTS bom.meta (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS bom.runs (
    id INTEGER PRIMARY KEY, created_at TEXT NOT NULL, finished_at TEXT,
    kind TEXT NOT NULL, input_name TEXT, input_sha256 TEXT,
    status TEXT NOT NULL DEFAULT 'running', cham_toan_bo INTEGER NOT NULL DEFAULT 0,
    model TEXT, effort TEXT, claude_status TEXT,
    n_dong INTEGER, n_chac INTEGER, n_gui INTEGER, n_sua INTEGER, n_them INTEGER,
    diem REAL, nhan_xet TEXT, out_file TEXT, cost_usd REAL, error TEXT);
CREATE TABLE IF NOT EXISTS bom.lines (
    id INTEGER PRIMARY KEY, run_id INTEGER NOT NULL, stt TEXT NOT NULL,
    ten TEXT, ma_goc TEXT, hang_goc TEXT, dvt TEXT, sl REAL,
    script_sku INTEGER, script_status TEXT, muc TEXT, ghi_chu TEXT,
    final_sku INTEGER, nguon TEXT, ly_do TEXT, them_sau_stt INTEGER);
CREATE INDEX IF NOT EXISTS bom.lines_run ON lines(run_id);
CREATE TABLE IF NOT EXISTS bom.lessons (
    id INTEGER PRIMARY KEY, kind TEXT NOT NULL, khoa TEXT NOT NULL, gia_tri TEXT NOT NULL,
    status TEXT NOT NULL, nguon TEXT NOT NULL, so_lan INTEGER NOT NULL DEFAULT 1,
    ly_do TEXT, bang_chung TEXT NOT NULL DEFAULT '[]', thay_cho INTEGER,
    created_at TEXT NOT NULL, decided_at TEXT);
CREATE INDEX IF NOT EXISTS bom.lessons_khoa ON lessons(kind, khoa);
";

const COT_RUN: [&str; 19] = ["finished_at", "kind", "input_name", "input_sha256", "status", "cham_toan_bo", "model",
                             "effort", "claude_status", "n_dong", "n_chac", "n_gui", "n_sua", "n_them", "diem",
                             "nhan_xet", "out_file", "cost_usd", "error"];
const COT_DONG: [&str; 14] = ["stt", "ten", "ma_goc", "hang_goc", "dvt", "sl", "script_sku", "script_status", "muc",
                              "ghi_chu", "final_sku", "nguon", "ly_do", "them_sau_stt"];

/// Luật-dữ-liệu có sẵn từ đợt thử nghiệm 02/10 (spec mục "Nạp sẵn") = `kho._NAP_SAN`, xuất
/// từ Python bằng rust/parity/gen/tao_tai_nguyen_bom.py.
static NAP_SAN: LazyLock<Vec<(String, String, Value)>> =
    LazyLock::new(|| serde_json::from_str(include_str!("bai_hoc_san.json")).expect("bai_hoc_san.json hỏng"));

/// `_bay_gio`: giờ máy, `isoformat(timespec="seconds")`.
pub fn bay_gio() -> String {
    chrono::Local::now().naive_local().format("%Y-%m-%dT%H:%M:%S").to_string()
}

fn sq(e: rusqlite::Error) -> PyLoi {
    PyLoi::tu_chuoi(&db::loi_sqlite(e))
}

/// Lệnh ghi kiểu sqlite3 của Python: tự mở giao dịch nếu chưa có.
fn ghi(conn: &Connection, sql: &str, ts: Vec<SqlValue>) -> Result<usize, PyLoi> {
    if conn.is_autocommit() {
        conn.execute_batch("BEGIN").map_err(sq)?;
    }
    conn.execute(sql, params_from_iter(ts)).map_err(sq)
}

fn commit(conn: &Connection) -> Result<(), PyLoi> {
    if !conn.is_autocommit() {
        conn.execute_batch("COMMIT").map_err(sq)?;
    }
    Ok(())
}

/// Giá trị Python → tham số SQL (thứ tự `i` cho câu lỗi ProgrammingError).
fn ts(v: &Value, i: usize) -> Result<SqlValue, PyLoi> {
    tham_so_sql(v, i).map_err(|e| PyLoi::tu_chuoi(&e))
}

fn chu(s: &str) -> SqlValue {
    SqlValue::Text(s.to_string())
}

fn da_attach(conn: &Connection) -> rusqlite::Result<bool> {
    let mut st = conn.prepare("PRAGMA database_list")?;
    let ten: Vec<String> = st.query_map([], |r| r.get(1))?.collect::<Result<_, _>>()?;
    Ok(ten.iter().any(|t| t == "bom"))
}

fn attach_thu(conn: &Connection, path: &Path) -> Result<(), String> {
    let s = db::loi_sqlite;
    if !conn.is_autocommit() {
        conn.execute_batch("COMMIT").map_err(s)?;
    }
    if da_attach(conn).map_err(s)? {
        conn.execute_batch("DETACH DATABASE bom").map_err(s)?;
    }
    if let Some(cha) = path.parent().filter(|c| !c.as_os_str().is_empty()) {
        std::fs::create_dir_all(cha).map_err(|e| crate::clone::loi_os(&e, &cha.to_string_lossy()))?;
    }
    conn.execute("ATTACH DATABASE ? AS bom", [path.to_string_lossy()]).map_err(s)?;
    conn.execute_batch(SCHEMA).map_err(s)?;
    let moi = conn.prepare("SELECT value FROM bom.meta WHERE key='schema_version'")
        .and_then(|mut st| st.query([])?.next().map(|r| r.is_none())).map_err(s)?;
    conn.execute_batch("BEGIN").map_err(s)?;
    conn.execute("INSERT INTO bom.meta(key, value) VALUES('schema_version', ?) \
                  ON CONFLICT(key) DO UPDATE SET value = excluded.value", [BOM_SCHEMA_VERSION.to_string()]).map_err(s)?;
    if moi {
        for (kind, khoa, gia_tri) in NAP_SAN.iter() {
            conn.execute("INSERT INTO bom.lessons(kind, khoa, gia_tri, status, nguon, created_at, decided_at) \
                          VALUES(?,?,?,'da_duyet','co_san',?,?)",
                         [kind.clone(), khoa.clone(), py::json_dumps(gia_tri), bay_gio(), bay_gio()]).map_err(s)?;
        }
    }
    // Lần chạy đang dở lúc app tắt: không ai hoàn tất nó nữa.
    conn.execute("UPDATE bom.runs SET status='failed', error='App tắt giữa chừng', finished_at=? WHERE status='running'",
                 [bay_gio()]).map_err(s)?;
    conn.execute_batch("COMMIT").map_err(s)
}

/// ATTACH bom.db và dựng bảng (lần đầu nạp sẵn bài học). Không lỗi: hỏng → `{"error"}` và
/// gỡ schema `bom`.
pub fn attach(conn: &Connection, path: &Path) -> Map<String, Value> {
    let mut m = Map::new();
    match attach_thu(conn, path) {
        Ok(()) => {
            m.insert("ok".into(), json!(true));
        }
        Err(e) => {
            if !conn.is_autocommit() {
                let _ = conn.execute_batch("ROLLBACK");
            }
            if da_attach(conn).unwrap_or(false) {
                let _ = conn.execute_batch("DETACH DATABASE bom");
            }
            m.insert("error".into(), json!(e));
        }
    }
    m
}

/// `str(_last_path or BOM_PATH)`: lần attach gần nhất (server giữ) hoặc `<data>/bom.db`.
pub fn duong_dan(data: &Path, lan_cuoi: Option<&Path>) -> String {
    lan_cuoi.map(Path::to_path_buf).unwrap_or_else(|| data.join("bom.db")).to_string_lossy().into_owned()
}

pub fn available(conn: &Connection) -> bool {
    da_attach(conn).unwrap_or(false)
        && conn.prepare("SELECT 1 FROM bom.runs LIMIT 1").and_then(|mut s| s.query([])?.next().map(|_| ())).is_ok()
}

/// Kết nối mới cho luồng nền: productplanner.db + bom.db attach (= `sqlite3.connect(…,
/// timeout=30)`, không PRAGMA riêng).
pub fn ket_noi_rieng(db_path: &Path, bom_path: &Path) -> Result<Connection, PyLoi> {
    let conn = Connection::open(db_path).map_err(sq)?;
    conn.busy_timeout(Duration::from_secs(30)).map_err(sq)?;
    conn.execute("ATTACH DATABASE ? AS bom", [bom_path.to_string_lossy()]).map_err(sq)?;
    Ok(conn)
}

// --- bài học -------------------------------------------------------------------------------------

fn json_doc(s: &str) -> Result<Value, PyLoi> {
    serde_json::from_str(s).map_err(|e| PyLoi::new("JSONDecodeError", e.to_string()))
}

/// `_dict`: dòng bom.lessons với gia_tri / bang_chung đã giải JSON.
fn dict(mut d: Map<String, Value>) -> Result<Map<String, Value>, PyLoi> {
    let gt = json_doc(&py::str_json(&d["gia_tri"]))?;
    let bc = match &d["bang_chung"] {
        Value::Null => "[]".to_string(),
        Value::String(s) if s.is_empty() => "[]".to_string(),
        v => py::str_json(v),
    };
    let bc = json_doc(&bc)?;
    d.insert("gia_tri".into(), gt);
    d.insert("bang_chung".into(), bc);
    Ok(d)
}

fn cac_dong(conn: &Connection, sql: &str, ts: Vec<SqlValue>) -> Result<Vec<Map<String, Value>>, PyLoi> {
    let mut st = conn.prepare(sql).map_err(sq)?;
    let v = st.query_map(params_from_iter(ts), db::dong_map).map_err(sq)?.collect::<Result<Vec<_>, _>>().map_err(sq)?;
    Ok(v)
}

/// Bài học theo trạng thái (None / "" = tất cả), theo id.
pub fn danh_sach(conn: &Connection, status: Option<&str>) -> Result<Vec<Map<String, Value>>, PyLoi> {
    let rows = match status.filter(|s| !s.is_empty()) {
        Some(s) => cac_dong(conn, "SELECT * FROM bom.lessons WHERE status=? ORDER BY id", vec![chu(s)])?,
        None => cac_dong(conn, "SELECT * FROM bom.lessons ORDER BY id", vec![])?,
    };
    rows.into_iter().map(dict).collect()
}

/// `danh_sach(conn, status)` với status nguyên kiểu API gửi: `if status` của Python; số / bool
/// bind thẳng (không trùng trạng thái nào), list / dict → ProgrammingError như sqlite3.
pub fn danh_sach_theo(conn: &Connection, status: &Value) -> Result<Vec<Map<String, Value>>, PyLoi> {
    let rows = if crate::search::la_truthy(status) {
        cac_dong(conn, "SELECT * FROM bom.lessons WHERE status=? ORDER BY id", vec![ts(status, 1)?])?
    } else {
        cac_dong(conn, "SELECT * FROM bom.lessons ORDER BY id", vec![])?
    };
    rows.into_iter().map(dict).collect()
}

/// `_mot`: một bài học theo id (id như Python nhận từ API — bind nguyên kiểu).
fn mot(conn: &Connection, id: &Value) -> Result<Option<Map<String, Value>>, PyLoi> {
    let r = cac_dong(conn, "SELECT * FROM bom.lessons WHERE id=?", vec![ts(id, 1)?])?;
    r.into_iter().next().map(dict).transpose()
}

fn kiem_kind(kind: &str) -> Result<(), PyLoi> {
    if !KINDS.contains(&kind) {
        return Err(PyLoi::value(format!("Loại bài học lạ: {}", py::repr_str(kind))));
    }
    Ok(())
}

fn cung_khoa(conn: &Connection, kind: &str, khoa: &str) -> Result<Vec<Map<String, Value>>, PyLoi> {
    cac_dong(conn, "SELECT * FROM bom.lessons WHERE kind=? AND khoa=? ORDER BY id", vec![chu(kind), chu(khoa)])
}

fn ket(id: &Value, ket_qua: &str) -> Map<String, Value> {
    let mut m = Map::new();
    m.insert("id".into(), id.clone());
    m.insert("ket_qua".into(), json!(ket_qua));
    m
}

fn loi(cau: &str) -> Value {
    json!({"error": cau})
}

/// Đề xuất một bài học chờ duyệt (Claude, hoặc "tay" khi học từ Excel đã sửa). Trùng giá trị
/// với bài đã bỏ → "bi_bo"; với bài chờ duyệt → tăng số lần + gộp bằng chứng; với bài đã có →
/// "da_co". Khác giá trị một bài đang dùng → bài mới "thay_cho" nó ("sua_bai_cu").
pub fn de_xuat(conn: &Connection, kind: &str, khoa: &str, gia_tri: &Value, ly_do: &Value, bang_chung: &[Value],
               nguon: &str) -> Result<Map<String, Value>, PyLoi> {
    kiem_kind(kind)?;
    let gt = py::json_dumps(gia_tri);
    let cung = cung_khoa(conn, kind, khoa)?;
    for r in &cung {
        if r["gia_tri"].as_str() == Some(gt.as_str()) {
            match r["status"].as_str() {
                Some("da_bo") => return Ok(ket(&r["id"], "bi_bo")),
                Some("cho_duyet") => {
                    let cu = match &r["bang_chung"] {
                        Value::String(s) if !s.is_empty() => json_doc(s)?,
                        _ => json!([]),
                    };
                    let Value::Array(mut bc) = cu else {
                        return Err(PyLoi::new("TypeError",
                                              format!("unsupported operand type(s) for +: '{}' and 'list'", py::ten_kieu(&cu))));
                    };
                    bc.extend(bang_chung.iter().cloned());
                    ghi(conn, "UPDATE bom.lessons SET so_lan=so_lan+1, bang_chung=? WHERE id=?",
                        vec![chu(&py::json_dumps_ascii(&Value::Array(bc))), ts(&r["id"], 2)?])?;
                    commit(conn)?;
                    return Ok(ket(&r["id"], "tang_so_lan"));
                }
                _ => return Ok(ket(&r["id"], "da_co")),
            }
        }
    }
    let cu = cung.iter().find(|r| r["status"] == "da_duyet").map(|r| r["id"].clone()).unwrap_or(Value::Null);
    ghi(conn, "INSERT INTO bom.lessons(kind, khoa, gia_tri, status, nguon, ly_do, bang_chung, thay_cho, created_at) \
               VALUES(?,?,?,'cho_duyet',?,?,?,?,?)",
        vec![chu(kind), chu(khoa), chu(&gt), chu(nguon), ts(ly_do, 5)?,
             chu(&py::json_dumps_ascii(&Value::Array(bang_chung.to_vec()))), ts(&cu, 7)?, chu(&bay_gio())])?;
    let id = conn.last_insert_rowid();
    commit(conn)?;
    Ok(ket(&json!(id), if la_truthy(&cu) { "sua_bai_cu" } else { "moi" }))
}

/// Duyệt / bỏ một bài chờ duyệt; duyệt bài "thay_cho" thì bài cũ (đang dùng) tắt.
pub fn quyet(conn: &Connection, id: &Value, duyet: bool) -> Result<Value, PyLoi> {
    let b = mot(conn, id)?;
    let Some(b) = b.filter(|b| b["status"] == "cho_duyet") else { return Ok(loi("Bài học không còn chờ duyệt")) };
    ghi(conn, "UPDATE bom.lessons SET status=?, decided_at=? WHERE id=?",
        vec![chu(if duyet { "da_duyet" } else { "da_bo" }), chu(&bay_gio()), ts(id, 3)?])?;
    if duyet && la_truthy(&b["thay_cho"]) {
        ghi(conn, "UPDATE bom.lessons SET status='tat', decided_at=? WHERE id=? AND status='da_duyet'",
            vec![chu(&bay_gio()), ts(&b["thay_cho"], 2)?])?;
    }
    commit(conn)?;
    Ok(mot(conn, id)?.map_or(Value::Null, Value::Object))
}

/// Bài học người dùng tự nhập (đã kiểm hợp lệ ở tầng trên): duyệt luôn. Trùng khoá với bài
/// đang dùng mà khác giá trị → bài cũ tắt. Trùng cả giá trị → bật lại bài đó.
pub fn them_tay(conn: &Connection, kind: &str, khoa: &str, gia_tri: &Value) -> Result<Value, PyLoi> {
    kiem_kind(kind)?;
    let (gt, now) = (py::json_dumps(gia_tri), bay_gio());
    let cung = cung_khoa(conn, kind, khoa)?;
    let trung = cung.iter().find(|r| r["gia_tri"].as_str() == Some(gt.as_str()));
    let dang: Vec<Value> = cung.iter()
        .filter(|r| r["status"] == "da_duyet" && trung.is_none_or(|t| r["id"] != t["id"]))
        .map(|r| r["id"].clone()).collect();
    for i in &dang {
        ghi(conn, "UPDATE bom.lessons SET status='tat', decided_at=? WHERE id=?", vec![chu(&now), ts(i, 2)?])?;
    }
    let id = match trung {
        Some(t) => {
            ghi(conn, "UPDATE bom.lessons SET status='da_duyet', decided_at=? WHERE id=?", vec![chu(&now), ts(&t["id"], 2)?])?;
            t["id"].clone()
        }
        None => {
            ghi(conn, "INSERT INTO bom.lessons(kind, khoa, gia_tri, status, nguon, ly_do, thay_cho, created_at, decided_at) \
                       VALUES(?,?,?,'da_duyet','tay','Nhập tay',?,?,?)",
                vec![chu(kind), chu(khoa), chu(&gt), ts(dang.first().unwrap_or(&Value::Null), 4)?, chu(&now), chu(&now)])?;
            json!(conn.last_insert_rowid())
        }
    };
    commit(conn)?;
    Ok(mot(conn, &id)?.map_or(Value::Null, Value::Object))
}

/// Xoá hẳn một bài học (mọi trạng thái, kể cả nạp sẵn).
pub fn xoa_bai_hoc(conn: &Connection, id: i64) -> Result<Value, PyLoi> {
    if mot(conn, &json!(id))?.is_none() {
        return Ok(loi("Không còn bài học này"));
    }
    ghi(conn, "UPDATE bom.lessons SET thay_cho=NULL WHERE thay_cho=?", vec![SqlValue::Integer(id)])?;
    ghi(conn, "DELETE FROM bom.lessons WHERE id=?", vec![SqlValue::Integer(id)])?;
    commit(conn)?;
    Ok(json!({"ok": true}))
}

/// Bật / tắt một bài đã duyệt.
pub fn bat_tat(conn: &Connection, id: &Value, bat: bool) -> Result<Value, PyLoi> {
    let b = mot(conn, id)?;
    if !b.is_some_and(|b| b["status"] == "da_duyet" || b["status"] == "tat") {
        return Ok(loi("Chỉ bật/tắt được bài học đã duyệt"));
    }
    ghi(conn, "UPDATE bom.lessons SET status=?, decided_at=? WHERE id=?",
        vec![chu(if bat { "da_duyet" } else { "tat" }), chu(&bay_gio()), ts(id, 3)?])?;
    commit(conn)?;
    Ok(mot(conn, id)?.map_or(Value::Null, Value::Object))
}

// --- lần chạy ------------------------------------------------------------------------------------

/// Tạo một lần chạy (status 'running'); trả id.
pub fn tao_run(conn: &Connection, kind: &str, input_name: Option<&str>, input_sha256: &str, cham_toan_bo: bool,
               model: &str, effort: &str) -> Result<i64, PyLoi> {
    ghi(conn, "INSERT INTO bom.runs(created_at, kind, input_name, input_sha256, cham_toan_bo, model, effort) \
               VALUES(?,?,?,?,?,?,?)",
        vec![chu(&bay_gio()), chu(kind), input_name.map_or(SqlValue::Null, chu), chu(input_sha256),
             SqlValue::Integer(i64::from(cham_toan_bo)), chu(model), chu(effort)])?;
    let id = conn.last_insert_rowid();
    commit(conn)?;
    Ok(id)
}

/// `{sorted(la)}` của Python cho danh sách cột lạ.
fn cot_la(cot: &Map<String, Value>, duoc: &[&str]) -> Result<(), PyLoi> {
    let mut la: Vec<&str> = cot.keys().map(String::as_str).filter(|k| !duoc.contains(k)).collect();
    if la.is_empty() {
        return Ok(());
    }
    la.sort();
    Err(PyLoi::value(format!("Cột lạ: {}", py::repr_json(&json!(la)))))
}

/// Cập nhật các cột của một lần chạy (`**cot`, theo thứ tự truyền vào); cột lạ → ValueError.
pub fn cap_nhat_run(conn: &Connection, run_id: i64, cot: &Map<String, Value>) -> Result<(), PyLoi> {
    cot_la(cot, &COT_RUN)?;
    if cot.is_empty() {
        return Ok(());
    }
    let dat: Vec<String> = cot.keys().map(|k| format!("{k}=?")).collect();
    let mut tham = Vec::with_capacity(cot.len() + 1);
    for (i, v) in cot.values().enumerate() {
        tham.push(ts(v, i + 1)?);
    }
    tham.push(SqlValue::Integer(run_id));
    ghi(conn, &format!("UPDATE bom.runs SET {} WHERE id=?", dat.join(", ")), tham)?;
    commit(conn)
}

/// Lưu các dòng của một lần chạy (cột theo dict của từng dòng; `stt` lưu `str(v)`). Dòng có
/// cột lạ → ValueError (các dòng trước đó vẫn nằm trong giao dịch đang mở, như Python).
pub fn luu_dong(conn: &Connection, run_id: i64, dong: &[Map<String, Value>]) -> Result<(), PyLoi> {
    for d in dong {
        cot_la(d, &COT_DONG)?;
        let cot: Vec<&str> = d.keys().map(String::as_str).collect();
        let mut tham = vec![SqlValue::Integer(run_id)];
        for (i, (k, v)) in d.iter().enumerate() {
            tham.push(if k == "stt" { chu(&py::str_json(v)) } else { ts(v, i + 2)? });
        }
        ghi(conn, &format!("INSERT INTO bom.lines(run_id, {}) VALUES(?{})", cot.join(", "), ", ?".repeat(cot.len())), tham)?;
    }
    commit(conn)
}

/// Xoá lần chạy (và dòng của nó). `ids` None: xoá tất cả. → số lần đã xoá. File Excel trong
/// outputs/ không đụng tới.
pub fn xoa_run(conn: &Connection, ids: Option<&[Value]>) -> Result<i64, PyLoi> {
    let n = match ids {
        None => {
            ghi(conn, "DELETE FROM bom.lines", vec![])?;
            ghi(conn, "DELETE FROM bom.runs", vec![])?
        }
        Some(ids) => {
            let ids: Vec<SqlValue> = ids.iter().map(|i| py::int_json(i).map(SqlValue::Integer)).collect::<Result<_, _>>()?;
            let dau = vec!["?"; ids.len()].join(",");
            ghi(conn, &format!("DELETE FROM bom.lines WHERE run_id IN ({dau})"), ids.clone())?;
            ghi(conn, &format!("DELETE FROM bom.runs WHERE id IN ({dau})"), ids)?
        }
    };
    commit(conn)?;
    Ok(n as i64)
}

/// `n` lần chạy gần nhất, mới nhất trước.
pub fn lich_su(conn: &Connection, n: i64) -> Result<Vec<Map<String, Value>>, PyLoi> {
    cac_dong(conn, "SELECT * FROM bom.runs ORDER BY id DESC LIMIT ?", vec![SqlValue::Integer(n)])
}

// --- regex của bài giai_ma -----------------------------------------------------------------------

/// `_luong_tu_long`: có nhóm bị lặp mà bên trong cũng có phép lặp — `(\w+)+`, `(a*)*`: dạng
/// gây quay lui hàm mũ (ReDoS) làm treo luồng bốc BOM.
pub fn luong_tu_long(rx: &str) -> bool {
    let c: Vec<char> = rx.chars().collect();
    let mut mo: Vec<usize> = Vec::new();
    let mut i = 0;
    while i < c.len() {
        match c[i] {
            '\\' => {
                i += 2;
                continue;
            }
            '[' => {
                // rx.find("]", i + 2)
                let j = (i + 2..c.len()).find(|&k| c[k] == ']');
                i = j.map_or(c.len(), |j| j + 1);
                continue;
            }
            '(' => mo.push(i),
            ')' => {
                if let Some(s) = mo.pop()
                    && i + 1 < c.len()
                    && matches!(c[i + 1], '+' | '*' | '{')
                {
                    // re.sub(r"\\.", "", rx[s+1:i]) rồi tìm [+*{] ("." không khớp xuống dòng)
                    let doan = &c[s + 1..i];
                    let mut k = 0;
                    while k < doan.len() {
                        if doan[k] == '\\' && k + 1 < doan.len() && doan[k + 1] != '\n' {
                            k += 2;
                            continue;
                        }
                        if matches!(doan[k], '+' | '*' | '{') {
                            return true;
                        }
                        k += 1;
                    }
                }
            }
            _ => {}
        }
        i += 1;
    }
    false
}

/// Regex của bài `giai_ma` dùng được không: là chuỗi, ≤ 200 ký tự, biên dịch được như
/// `re.compile` của Python, không lặp lồng lặp. `re.compile` ném lỗi khác re.error (số lặp
/// quá lớn → OverflowError, cờ a + u → ValueError) thì ném ra như Python.
pub fn kiem_regex(khoa: &Value) -> Result<bool, PyLoi> {
    let Value::String(khoa) = khoa else { return Ok(false) };
    if khoa.chars().count() > 200 {
        return Ok(false);
    }
    match py::re_py::bien_dich(khoa) {
        Ok(_) => Ok(!luong_tu_long(khoa)),
        Err(py::re_py::LoiRe::Re { .. }) => Ok(false),
        Err(py::re_py::LoiRe::Tran(m)) => Err(PyLoi::new("OverflowError", m)),
        Err(py::re_py::LoiRe::GiaTri(m)) => Err(PyLoi::value(m)),
    }
}
