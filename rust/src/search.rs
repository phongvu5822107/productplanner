//! Quick search và lọc trên bảng products — port `app/search.py`.
//!
//! FTS5 nếu SQLite có (bản bundled luôn có), không thì LIKE. Tham số đến thẳng từ JSON
//! của API (như Python: `order`, `offset`, giá trị lọc đi nguyên vào SQL / được trả lại),
//! nên nhận `Value` ở những chỗ Python nhận "bất cứ gì". Err = câu lỗi 500 kiểu Python.
use std::collections::{HashMap, HashSet};

use rusqlite::Connection;
use rusqlite::types::Value as SqlValue;
use serde_json::{Map, Value, json};

use crate::columns as c;
use crate::db;
use crate::py;

pub const MAX_LIMIT: i64 = 500;
/// Tra nhiều mã một lần: dài hơn thế gần như chắc chắn là dán nhầm cả cột Excel.
pub const MAX_LOOKUP: usize = 500;
/// SQLite mặc định chỉ nhận 999 tham số một câu lệnh.
const CHUNK: usize = 400;

/// `_fts_query`: mỗi từ thành một CỤM trong ngoặc kép kết bằng `*`; ký tự không phải
/// chữ/số thành DẤU CÁCH (cắt ở đúng chỗ tokenizer `unicode61` cắt). Rỗng = không lọc.
pub fn fts_query(text: &str) -> String {
    let mut tokens = Vec::new();
    for raw in py::split(text) {
        let chu: String = raw.chars().map(|ch| if py::isalnum(ch) { ch } else { ' ' }).collect();
        let cum = py::split(&chu).join(" ");
        if !cum.is_empty() {
            tokens.push(format!("\"{cum}\"*"));
        }
    }
    tokens.join(" AND ")
}

/// Độ "thật" của một giá trị JSON theo Python (`if x:`).
pub fn la_truthy(v: &Value) -> bool {
    match v {
        Value::Null => false,
        Value::Bool(b) => *b,
        Value::Number(n) => n.as_f64().is_some_and(|f| f != 0.0),
        Value::String(s) => !s.is_empty(),
        Value::Array(a) => !a.is_empty(),
        Value::Object(o) => !o.is_empty(),
    }
}

pub use crate::py::ten_kieu;

/// Giá trị JSON → tham số SQLite như sqlite3 Python bind (list/dict: lỗi).
pub fn tham_so_sql(v: &Value, thu_tu: usize) -> Result<SqlValue, String> {
    Ok(match v {
        Value::Null => SqlValue::Null,
        Value::Bool(b) => SqlValue::Integer(*b as i64),
        Value::Number(n) => match n.as_i64() {
            Some(i) => SqlValue::Integer(i),
            None => SqlValue::Real(n.as_f64().unwrap_or(f64::NAN)),
        },
        Value::String(s) => match crate::py::thuc_dau(s) {
            Some(f) => SqlValue::Real(f),
            None => SqlValue::Text(s.clone()),
        },
        khac => return Err(format!("ProgrammingError: Error binding parameter {thu_tu}: type '{}' is not supported",
                                   ten_kieu(khac))),
    })
}

/// `key in dict` của Python: list/dict không băm được → TypeError.
fn khoa_bam(v: &Value) -> Result<Option<&str>, String> {
    match v {
        Value::Array(_) | Value::Object(_) => Err(format!("TypeError: unhashable type: '{}'", ten_kieu(v))),
        Value::String(s) => Ok(Some(s)),
        _ => Ok(None),
    }
}

/// `_filters` (stock dùng chung): (mệnh đề WHERE, tham số).
pub fn filters(f: &Map<String, Value>) -> Result<(Vec<String>, Vec<Value>), String> {
    let mut where_ = Vec::new();
    let mut args = Vec::new();
    for (khoa, cot) in [("brand", "p.brand"), ("category", "p.category"), ("series", "p.series"), ("status", "p.sale_status")] {
        if let Some(v) = f.get(khoa).filter(|v| la_truthy(v)) {
            where_.push(format!("{cot} = ?"));
            args.push(v.clone());
        }
    }
    // "Có tổng tồn" = ô Tổng tồn kho CÓ giá trị, kể cả 0 — trống khác 0.
    if f.get("stock") == Some(&Value::String("has".into())) {
        where_.push("p.stock_total IS NOT NULL".into());
    }
    // SKU đã rời Excel bị loại khỏi MỌI tra cứu, không tuỳ chọn (`presence` cũ bỏ qua).
    where_.push("p.is_present = 1".into());
    for (khoa, dk) in [("has", "IS NOT NULL"), ("missing", "IS NULL")] {
        if let Some(v) = f.get(khoa).filter(|v| la_truthy(v)) {
            if let Some(k) = khoa_bam(v)?.filter(|k| c::core_by_key(k).is_some()) {
                where_.push(format!("p.\"{k}\" {dk}"));
            }
        }
    }
    Ok((where_, args))
}

pub const TIEBREAK: &str = "p.model COLLATE NOCASE ASC";

/// `str(direction).lower() == "desc"`.
fn la_giam(direction: &Value) -> bool {
    matches!(direction, Value::String(s) if py::lower(s) == "desc")
}

/// `_order_sql`: whitelist khoá sắp; ô trống (NULL hoặc '') xuống cuối ở cả hai chiều;
/// luôn kết bằng model để phân trang ổn định.
fn order_sql(order: &Value, direction: &Value, has_fts: bool) -> Result<String, String> {
    let dirn = if la_giam(direction) { "DESC" } else { "ASC" };
    if order == "relevance" && has_fts {
        return Ok(format!("bm25(products_fts) {dirn}, {TIEBREAK}"));
    }
    if order == "recent" {
        return Ok(format!("p.updated_at {dirn}, {TIEBREAK}"));
    }
    let Some(col) = khoa_bam(order)?.and_then(c::core_by_key) else { return Ok(TIEBREAK.into()) };
    let quoted = format!("p.\"{}\"", col.key);
    if col.key == "model" {
        return Ok(format!("{quoted} COLLATE NOCASE {dirn}"));
    }
    let empty_last = format!("({quoted} IS NULL OR {quoted} = '') ASC");
    let value = if col.kind.la_so() { quoted.clone() } else { format!("{quoted} COLLATE NOCASE") };
    Ok(format!("{empty_last}, {value} {dirn}, {TIEBREAK}"))
}

fn tham_so(args: &[Value]) -> Result<Vec<SqlValue>, String> {
    args.iter().enumerate().map(|(i, v)| tham_so_sql(v, i + 1)).collect()
}

/// `search(conn, query, filters, limit, offset, order, direction)` — `query` đã qua
/// `(query or "").strip()` của bên gọi thì càng tốt (ở đây strip lại cho chắc), `limit`
/// đã qua `int()`. Trả `{"total", "limit", "offset", "order", "direction", "items"}`.
pub fn search(conn: &Connection, query: &str, f: &Map<String, Value>, limit: i64, offset: &Value, order: &Value,
              direction: &Value) -> Result<Map<String, Value>, String> {
    let limit = limit.clamp(1, MAX_LIMIT);
    let (mut where_, mut args) = filters(f)?;
    let query = py::strip(query);
    let mut has_fts = false;
    let mut tu_fts = None;
    if !query.is_empty() {
        if db::has_fts5(conn) {
            let expr = fts_query(query);
            if !expr.is_empty() {
                tu_fts = Some(expr);
                has_fts = true;
            }
        } else {
            let like = format!("%{query}%");
            let cols: Vec<String> = c::SEARCH_KEYS.iter().map(|k| format!("p.\"{k}\" LIKE ?")).collect();
            where_.push(format!("({})", cols.join(" OR ")));
            args.extend(std::iter::repeat_n(Value::String(like), c::SEARCH_KEYS.len()));
        }
    }
    let order_sql = order_sql(order, direction, has_fts)?;
    // Sắp theo độ khớp cần bm25() nên phải JOIN bảng FTS (như Python); còn lại dùng truy
    // vấn con `IN (… MATCH ?)` — cùng tập dòng, thứ tự toàn phần nhờ khoá phá hoà, nhanh hơn.
    let mut join = "";
    if let Some(expr) = tu_fts {
        if order == "relevance" {
            join = "JOIN products_fts f ON f.rowid = p.sku_id";
            where_.push("products_fts MATCH ?".into());
        } else {
            where_.push("p.sku_id IN (SELECT rowid FROM products_fts WHERE products_fts MATCH ?)".into());
        }
        args.push(Value::String(expr));
    }
    let clause = if where_.is_empty() { String::new() } else { format!("WHERE {}", where_.join(" AND ")) };
    let tham = tham_so(&args)?;
    let total: i64 = conn.query_row(&format!("SELECT COUNT(*) c FROM products p {join} {clause}"),
                                    rusqlite::params_from_iter(tham.iter()), |r| r.get(0)).map_err(db::loi_sqlite)?;
    let mut tham_trang = tham;
    tham_trang.push(SqlValue::Integer(limit));
    tham_trang.push(tham_so_sql(offset, args.len() + 2)?);
    let mut st = conn.prepare(&format!("SELECT p.* FROM products p {join} {clause} ORDER BY {order_sql} LIMIT ? OFFSET ?"))
        .map_err(db::loi_sqlite)?;
    let items: Vec<Value> = st.query_map(rusqlite::params_from_iter(tham_trang.iter()), shape)
        .map_err(db::loi_sqlite)?
        .map(|r| r.map(Value::Object))
        .collect::<rusqlite::Result<_>>().map_err(db::loi_sqlite)?;
    let mut ra = Map::new();
    ra.insert("total".into(), json!(total));
    ra.insert("limit".into(), json!(limit));
    ra.insert("offset".into(), offset.clone());
    ra.insert("order".into(), order.clone());
    ra.insert("direction".into(), json!(if la_giam(direction) { "desc" } else { "asc" }));
    ra.insert("items".into(), Value::Array(items));
    Ok(ra)
}

/// `_shape`: mọi cột trừ extra (đúng thứ tự cột), rồi `extra` = JSON đã parse hoặc {}.
pub fn shape(row: &rusqlite::Row) -> rusqlite::Result<Map<String, Value>> {
    let mut item = db::dong_map(row)?;
    let extra = item.shift_remove("extra").unwrap_or(Value::Null);
    let gia_tri = match &extra {
        Value::String(s) if !s.is_empty() => serde_json::from_str(s).unwrap_or(Value::Object(Map::new())),
        _ => Value::Object(Map::new()),
    };
    item.insert("extra".into(), gia_tri);
    Ok(item)
}

fn mot_dong(conn: &Connection, sql: &str, tham: SqlValue) -> Result<Option<Map<String, Value>>, String> {
    let mut st = conn.prepare(sql).map_err(db::loi_sqlite)?;
    let mut rows = st.query([tham]).map_err(db::loi_sqlite)?;
    match rows.next().map_err(db::loi_sqlite)? {
        Some(r) => Ok(Some(shape(r).map_err(db::loi_sqlite)?)),
        None => Ok(None),
    }
}

/// `get(conn, sku_id)` — sku_id nguyên giá trị JSON (chuỗi "5" vẫn khớp nhờ affinity).
pub fn get(conn: &Connection, sku_id: &Value) -> Result<Option<Map<String, Value>>, String> {
    mot_dong(conn, "SELECT * FROM products WHERE sku_id = ? AND is_present = 1", tham_so_sql(sku_id, 1)?)
}

pub fn get_by_model(conn: &Connection, model: &str) -> Result<Option<Map<String, Value>>, String> {
    mot_dong(conn, "SELECT * FROM products WHERE model_norm = ? AND is_present = 1",
             SqlValue::Text(db::normalize_model(model)))
}

/// Tra nhiều mã, giữ nguyên thứ tự người dùng nhập: `rows` (mọi mã, product None khi
/// không thấy), `items`, `missing` (nguyên văn đã gõ), `duplicates`, `asked`, `overflow`.
pub fn lookup_many(conn: &Connection, models: &[Value]) -> Result<Map<String, Value>, String> {
    let mut seen = HashSet::new();
    let mut cleaned: Vec<(String, String)> = Vec::new();
    let mut dupes = Vec::new();
    for raw in models {
        if raw.is_null() {
            continue;
        }
        let original = py::strip(&py::str_json(raw)).to_string();
        let norm = db::normalize_model(&original);
        if norm.is_empty() {
            continue;
        }
        if !seen.insert(norm.clone()) {
            dupes.push(Value::String(original));
            continue;
        }
        cleaned.push((original, norm));
    }
    let overflow = cleaned.len().saturating_sub(MAX_LOOKUP);
    cleaned.truncate(MAX_LOOKUP);

    let mut found: HashMap<String, Map<String, Value>> = HashMap::new();
    let keys: Vec<&String> = cleaned.iter().map(|(_, n)| n).collect();
    for chunk in keys.chunks(CHUNK) {
        let holes = vec!["?"; chunk.len()].join(",");
        let mut st = conn.prepare(&format!("SELECT * FROM products WHERE model_norm IN ({holes}) AND is_present = 1"))
            .map_err(db::loi_sqlite)?;
        let rows = st.query_map(rusqlite::params_from_iter(chunk.iter()), shape).map_err(db::loi_sqlite)?;
        for r in rows {
            let item = r.map_err(db::loi_sqlite)?;
            let norm = item.get("model_norm").and_then(|v| v.as_str()).unwrap_or_default().to_string();
            found.insert(norm, item);
        }
    }
    let (mut rows, mut items, mut missing) = (Vec::new(), Vec::new(), Vec::new());
    for (original, norm) in &cleaned {
        let hit = found.get(norm);
        let product = hit.map(|h| Value::Object(h.clone())).unwrap_or(Value::Null);
        rows.push(json!({"input": original, "product": product.clone()}));
        if hit.is_some() {
            items.push(json!({"input": original, "product": product}));
        } else {
            missing.push(Value::String(original.clone()));
        }
    }
    let mut ra = Map::new();
    ra.insert("asked".into(), json!(cleaned.len()));
    ra.insert("rows".into(), Value::Array(rows));
    ra.insert("items".into(), Value::Array(items));
    ra.insert("missing".into(), Value::Array(missing));
    ra.insert("duplicates".into(), Value::Array(dupes));
    ra.insert("overflow".into(), json!(overflow));
    Ok(ra)
}

/// Một ô SL của Review: trống / null → 1; số > 0 → giữ; chữ đọc như SL của Đặt hàng
/// (`1,478` · `1.478` · `12.5`). `None` = không đọc được (gồm ≤ 0).
fn sl_review(v: &Value) -> Option<f64> {
    match v {
        Value::Null => Some(1.0),
        Value::Number(n) => n.as_f64().filter(|x| x.is_finite() && *x > 0.0),
        Value::String(s) if py::strip(s).is_empty() => Some(1.0),
        Value::String(s) => crate::dat_hang::tinh::sl(s),
        _ => None,
    }
}

/// `lookup_many` kèm SL của từng dòng nhập (khung Review): `sl[i]` là SL của `models[i]`.
/// KHÔNG gộp mã trùng: mỗi dòng nhập (có mã) là một phần tử `rows`, đúng thứ tự nhập, với
/// `sl` của chính dòng đó, `gop` = 1 và `sl_loi` (SL không đọc được). `items`/`missing` cũng
/// theo từng dòng; `asked` = số dòng; `duplicates` luôn rỗng; quá `MAX_LOOKUP` dòng thì cắt.
/// Mọi nơi khác (Việc, Xuất, FlowDeck) vẫn dùng `lookup_many` có gộp.
pub fn lookup_many_sl(conn: &Connection, models: &[Value], sl: &[Value]) -> Result<Map<String, Value>, String> {
    let mut dong: Vec<(String, String, Option<f64>)> = Vec::new();
    for (m, s) in models.iter().zip(sl) {
        if m.is_null() {
            continue;
        }
        let original = py::strip(&py::str_json(m)).to_string();
        let norm = db::normalize_model(&original);
        if norm.is_empty() {
            continue;
        }
        dong.push((original, norm, sl_review(s)));
    }
    let overflow = dong.len().saturating_sub(MAX_LOOKUP);
    dong.truncate(MAX_LOOKUP);

    let hoi: Vec<Value> = dong.iter().map(|(o, _, _)| Value::String(o.clone())).collect();
    let goc = lookup_many(conn, &hoi)?;
    let mut sp: HashMap<String, Value> = HashMap::new();
    for row in goc.get("rows").and_then(Value::as_array).into_iter().flatten() {
        let norm = db::normalize_model(row["input"].as_str().unwrap_or_default());
        sp.insert(norm, row["product"].clone());
    }

    let (mut rows, mut items, mut missing) = (Vec::new(), Vec::new(), Vec::new());
    for (original, norm, so) in &dong {
        let product = sp.get(norm).cloned().unwrap_or(Value::Null);
        rows.push(json!({"input": original, "product": product.clone(), "sl": py::so_thuc(so.unwrap_or(0.0)),
                         "gop": 1, "sl_loi": so.is_none()}));
        if product.is_null() {
            missing.push(Value::String(original.clone()));
        } else {
            items.push(json!({"input": original, "product": product}));
        }
    }
    let mut ra = Map::new();
    ra.insert("asked".into(), json!(dong.len()));
    ra.insert("rows".into(), Value::Array(rows));
    ra.insert("items".into(), Value::Array(items));
    ra.insert("missing".into(), Value::Array(missing));
    ra.insert("duplicates".into(), json!([]));
    ra.insert("overflow".into(), json!(overflow));
    Ok(ra)
}

/// `facets.distinct`: giá trị khác nhau của một cột (SKU đang có) kèm số đếm, nhiều trước.
fn distinct(conn: &Connection, col: &str) -> Result<Value, String> {
    let mut st = conn.prepare(&format!(
        "SELECT \"{col}\" v, COUNT(*) n FROM products WHERE is_present = 1 AND \"{col}\" IS NOT NULL \
         GROUP BY \"{col}\" ORDER BY n DESC")).map_err(db::loi_sqlite)?;
    let rows = st.query_map([], |r| Ok(json!({"value": db::gia_tri(r.get_ref(0)?), "count": r.get::<_, i64>(1)?})))
        .map_err(db::loi_sqlite)?;
    Ok(Value::Array(rows.collect::<rusqlite::Result<_>>().map_err(db::loi_sqlite)?))
}

/// Giá trị có thật trong dữ liệu (SKU đang có), kèm số đếm, để dựng các ô lọc.
pub fn facets(conn: &Connection) -> Result<Map<String, Value>, String> {
    let mut ra = Map::new();
    for col in ["brand", "category", "series", "sale_status"] {
        ra.insert(col.into(), distinct(conn, col)?);
    }
    Ok(ra)
}
