//! Truy vấn lịch sử clone và change log — port `app/history.py`.
//!
//! Không có snapshot theo ngày — trạng thái quá khứ dựng lại bằng cách tua ngược
//! `changes` từ hiện tại.
use rusqlite::Connection;
use rusqlite::types::Value as SqlValue;
use serde_json::{Map, Value, json};

use crate::columns as c;
use crate::db;
use crate::search;
use crate::stock::{hoac_0, rows};

pub const SELECT_CHANGE: &str = "
    SELECT c.id, c.run_id, c.sku_id, c.model_norm, c.kind AS change_type,
           c.field AS column_key, c.label AS column_label,
           c.old_value, c.new_value, c.changed_at, p.model, p.brand, p.series
    FROM changes c LEFT JOIN products p ON p.sku_id = c.sku_id
";

/// PARAM lên đầu (ảnh hưởng cả danh mục), rồi model thêm/xoá, rồi từng ô.
pub const ORDER_KIND: &str =
    "CASE c.kind WHEN 'PARAM' THEN 0 WHEN 'MODEL_ADDED' THEN 1 WHEN 'MODEL_REMOVED' THEN 1 ELSE 2 END";

/// Lịch sử clone, mới nhất trước. `limit` None (JSON null) → TẤT CẢ (không cắt: con số
/// giao diện đếm phải đúng mãi). limit/offset đi nguyên vào SQL như Python.
pub fn runs(conn: &Connection, limit: &Value, offset: &Value) -> Result<Vec<Map<String, Value>>, String> {
    if limit.is_null() {
        return rows(conn, "SELECT * FROM sync_runs ORDER BY run_id DESC", &[]);
    }
    rows(conn, "SELECT * FROM sync_runs ORDER BY run_id DESC LIMIT ? OFFSET ?",
         &[search::tham_so_sql(limit, 1)?, search::tham_so_sql(offset, 2)?])
}

/// Một lần chạy: dòng sync_runs + thay đổi (PARAM → model → ô) + cảnh báo + schema.
pub fn run_detail(conn: &Connection, run_id: &Value) -> Result<Option<Map<String, Value>>, String> {
    let id = search::tham_so_sql(run_id, 1)?;
    let mut run = rows(conn, "SELECT * FROM sync_runs WHERE run_id=?", std::slice::from_ref(&id))?;
    if run.is_empty() {
        return Ok(None);
    }
    let changes = rows(conn, &format!("{SELECT_CHANGE}WHERE c.run_id=? ORDER BY {ORDER_KIND}, c.id"),
                       std::slice::from_ref(&id))?;
    let warnings = rows(conn, "SELECT * FROM run_warnings WHERE run_id=? ORDER BY id", std::slice::from_ref(&id))?;
    let schema = rows(conn, "SELECT * FROM schema_log WHERE run_id=? ORDER BY position", std::slice::from_ref(&id))?;
    let mang = |v: Vec<Map<String, Value>>| Value::Array(v.into_iter().map(Value::Object).collect());
    let mut ra = Map::new();
    ra.insert("run".into(), Value::Object(run.remove(0)));
    ra.insert("changes".into(), mang(changes));
    ra.insert("warnings".into(), mang(warnings));
    ra.insert("schema".into(), mang(schema));
    Ok(Some(ra))
}

/// Thay đổi của một SKU, mới nhất trước, kèm giờ bắt đầu lần chạy.
pub fn sku_history(conn: &Connection, sku_id: &Value, limit: i64) -> Result<Vec<Map<String, Value>>, String> {
    rows(conn, "SELECT c.id, c.run_id, c.sku_id, c.model_norm, c.kind AS change_type, \
                c.field AS column_key, c.label AS column_label, \
                c.old_value, c.new_value, c.changed_at, r.started_at \
                FROM changes c JOIN sync_runs r ON r.run_id = c.run_id \
                WHERE c.sku_id = ? ORDER BY c.id DESC LIMIT ?",
         &[search::tham_so_sql(sku_id, 1)?, SqlValue::Integer(limit)])
}

/// Giá trị của một ô tại thời điểm kết thúc run_id, tua ngược từ hiện tại: thay đổi đầu
/// tiên của ô SAU run_id thì giá trị cũ của nó là giá trị tại run_id; không có thì giá
/// trị hiện tại (qua to_text). SKU từng rời rồi quay lại không dựng lại được khoảng vắng.
pub fn value_at(conn: &Connection, model_norm: &str, column_key: &str, run_id: i64) -> Result<Value, String> {
    let sku = rows(conn, "SELECT sku_id FROM products WHERE model_norm=?", &[SqlValue::Text(model_norm.into())])?;
    let Some(sku) = sku.into_iter().next() else { return Ok(Value::Null) };
    let sku_id = sku["sku_id"].as_i64().unwrap_or_default();
    let later = rows(conn, "SELECT old_value FROM changes WHERE sku_id=? AND field=? \
                            AND kind='VALUE' AND run_id > ? ORDER BY run_id ASC, id ASC LIMIT 1",
                     &[SqlValue::Integer(sku_id), SqlValue::Text(column_key.into()), SqlValue::Integer(run_id)])?;
    if let Some(l) = later.into_iter().next() {
        return Ok(l["old_value"].clone());
    }
    let Some(col) = c::core_by_key(column_key) else { return Ok(Value::Null) };
    let v = conn.query_row(&format!("SELECT \"{column_key}\" AS v FROM products WHERE sku_id=?"), [sku_id], |r| {
        Ok(match r.get_ref(0)? {
            rusqlite::types::ValueRef::Null => crate::excel::OCell::Trong,
            rusqlite::types::ValueRef::Integer(i) => crate::excel::OCell::Int(i),
            rusqlite::types::ValueRef::Real(f) => crate::excel::OCell::Float(f),
            rusqlite::types::ValueRef::Text(t) | rusqlite::types::ValueRef::Blob(t) => {
                crate::excel::OCell::Chu(String::from_utf8_lossy(t).into_owned())
            }
        })
    }).map_err(db::loi_sqlite)?;
    Ok(crate::clone::to_text(&v, col.kind).map(Value::String).unwrap_or(Value::Null))
}

/// `total` = số SKU ĐANG CÓ; lần chạy OK/SKIPPED gần nhất; số lần cần xem lại.
pub fn stats(conn: &Connection) -> Result<Map<String, Value>, String> {
    let present = rows(conn, "SELECT SUM(is_present) present FROM products", &[])?.remove(0);
    let last = rows(conn, "SELECT * FROM sync_runs WHERE status IN ('OK','SKIPPED') ORDER BY run_id DESC LIMIT 1", &[])?;
    let review: i64 = conn.query_row("SELECT COUNT(*) c FROM sync_runs WHERE status='NEEDS_REVIEW'", [], |r| r.get(0))
        .map_err(db::loi_sqlite)?;
    let mut ra = Map::new();
    ra.insert("total".into(), hoac_0(present["present"].clone()));
    ra.insert("last_run".into(), last.into_iter().next().map(Value::Object).unwrap_or(Value::Null));
    ra.insert("needs_review".into(), json!(review));
    Ok(ra)
}
