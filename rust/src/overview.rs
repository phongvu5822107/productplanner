//! Số liệu tổng hợp và hai danh sách cần xử lý — port `app/overview.py`. Chỉ đọc.
//!
//! - **Thiếu Giá List** đọc từ products, chỉ đếm `list_price IS NULL` (giá 0 là đã điền).
//! - **Trùng mã** KHÔNG đọc từ products (model_norm UNIQUE): nguồn là run_warnings
//!   DUP_MODEL của lần chạy OK gần nhất — đếm số DÒNG EXCEL bị bỏ qua.
use rusqlite::Connection;
use rusqlite::types::Value as SqlValue;
use serde_json::{Map, Value, json};

use crate::stock::{self, rows};

pub const MAX_RECENT: i64 = 12;
pub const MISSING_PRICE_COL: &str = "list_price";

fn mang(v: Vec<Map<String, Value>>) -> Value {
    Value::Array(v.into_iter().map(Value::Object).collect())
}

/// Số SKU ĐANG CÓ và tiền vốn tồn kho theo hãng; hãng trống gom vào "Chưa phân loại".
/// `stock_value` cùng công thức với `stock::summary` (ROUND từng dòng rồi SUM).
pub fn brands(conn: &Connection) -> Result<Vec<Map<String, Value>>, String> {
    rows(conn, "SELECT COALESCE(NULLIF(TRIM(brand), ''), 'Chưa phân loại') AS brand, \
                COUNT(*) AS total, \
                CAST(SUM(ROUND(COALESCE(price_nk_vnd, 0) * COALESCE(stock_total, 0))) AS INTEGER) AS stock_value \
                FROM products WHERE is_present = 1 GROUP BY 1 ORDER BY total DESC, brand", &[])
}

/// SKU CÓ ô Tổng tồn kho (kể cả 0) theo Trạng thái, kèm tiền vốn; trạng thái trống → None.
pub fn statuses(conn: &Connection) -> Result<Vec<Map<String, Value>>, String> {
    rows(conn, "SELECT NULLIF(TRIM(sale_status), '') AS status, \
                COUNT(*) AS total, \
                CAST(SUM(ROUND(COALESCE(price_nk_vnd, 0) * stock_total)) AS INTEGER) AS stock_value \
                FROM products WHERE is_present = 1 AND stock_total IS NOT NULL \
                GROUP BY 1 ORDER BY stock_value DESC, total DESC, status", &[])
}

/// Lần chạy gần nhất đã kết thúc (bỏ RUNNING); `only_ok` → chỉ OK.
pub fn latest_run(conn: &Connection, only_ok: bool) -> Result<Option<Map<String, Value>>, String> {
    let where_ = if only_ok { "status = 'OK'" } else { "status <> 'RUNNING'" };
    Ok(rows(conn, &format!("SELECT run_id, status, started_at, finished_at, trigger, \
                            rows_read, rows_new, rows_changed, rows_gone, rows_returned, \
                            cells_changed, note, error FROM sync_runs WHERE {where_} \
                            ORDER BY run_id DESC LIMIT 1"), &[])?.into_iter().next())
}

pub fn recent_changes(conn: &Connection, run_id: Option<i64>, limit: i64) -> Result<Vec<Map<String, Value>>, String> {
    let Some(run_id) = run_id else { return Ok(Vec::new()) };
    rows(conn, "SELECT c.model_norm, p.model, p.brand, p.series, \
                c.kind AS change_type, c.field AS column_key, c.label AS column_label, \
                c.old_value, c.new_value, c.changed_at \
                FROM changes c LEFT JOIN products p ON p.sku_id = c.sku_id \
                WHERE c.run_id = ? ORDER BY c.id DESC LIMIT ?",
         &[SqlValue::Integer(run_id), SqlValue::Integer(limit)])
}

/// Đếm SKU chưa có Giá List, và chia theo hãng (bỏ hãng không thiếu).
pub fn missing_price_summary(conn: &Connection) -> Result<Map<String, Value>, String> {
    let total = rows(conn, &format!("SELECT COUNT(*) n FROM products WHERE is_present = 1 AND \"{MISSING_PRICE_COL}\" IS NULL"),
                     &[])?.remove(0);
    let by_brand = rows(conn, &format!(
        "SELECT COALESCE(NULLIF(TRIM(brand), ''), 'Chưa phân loại') AS brand, COUNT(*) AS total, \
         SUM(CASE WHEN \"{MISSING_PRICE_COL}\" IS NULL THEN 1 ELSE 0 END) AS missing \
         FROM products WHERE is_present = 1 GROUP BY 1 HAVING missing > 0 ORDER BY missing DESC, brand"), &[])?;
    let mut ra = Map::new();
    ra.insert("count".into(), total["n"].clone());
    ra.insert("by_brand".into(), mang(by_brand));
    Ok(ra)
}

pub fn missing_price_items(conn: &Connection, limit: i64, offset: i64) -> Result<Map<String, Value>, String> {
    let limit = limit.clamp(1, 500);
    let offset = offset.max(0);
    let items = rows(conn, &format!(
        "SELECT sku_id, model, product_name, brand, series FROM products \
         WHERE is_present = 1 AND \"{MISSING_PRICE_COL}\" IS NULL \
         ORDER BY brand, model COLLATE NOCASE LIMIT ? OFFSET ?"), &[SqlValue::Integer(limit), SqlValue::Integer(offset)])?;
    let total = rows(conn, &format!("SELECT COUNT(*) n FROM products WHERE is_present = 1 AND \"{MISSING_PRICE_COL}\" IS NULL"),
                     &[])?.remove(0);
    let mut ra = Map::new();
    ra.insert("total".into(), total["n"].clone());
    ra.insert("limit".into(), json!(limit));
    ra.insert("offset".into(), json!(offset));
    ra.insert("items".into(), mang(items));
    Ok(ra)
}

/// Dòng Excel bị bỏ qua vì trùng mã, ở lần chạy OK gần nhất (không cộng dồn lịch sử).
pub fn duplicates(conn: &Connection) -> Result<Map<String, Value>, String> {
    let mut ra = Map::new();
    let Some(run) = latest_run(conn, true)? else {
        ra.insert("count".into(), json!(0));
        ra.insert("run_id".into(), Value::Null);
        ra.insert("started_at".into(), Value::Null);
        ra.insert("items".into(), json!([]));
        return Ok(ra);
    };
    let items = rows(conn, "SELECT id, model, excel_row, detail FROM run_warnings \
                            WHERE run_id = ? AND kind = 'DUP_MODEL' ORDER BY excel_row",
                     &[SqlValue::Integer(run["run_id"].as_i64().unwrap_or_default())])?;
    ra.insert("count".into(), json!(items.len()));
    ra.insert("run_id".into(), run["run_id"].clone());
    ra.insert("started_at".into(), run["started_at"].clone());
    ra.insert("items".into(), mang(items));
    Ok(ra)
}

/// Gộp cho màn Tổng quan.
pub fn build(conn: &Connection) -> Result<Map<String, Value>, String> {
    let run = latest_run(conn, false)?;
    let totals = rows(conn, "SELECT SUM(CASE WHEN is_present=1 THEN 1 ELSE 0 END) AS total FROM products", &[])?.remove(0);
    let dup = duplicates(conn)?;
    let run_id = run.as_ref().and_then(|r| r["run_id"].as_i64());
    let mut ra = Map::new();
    ra.insert("totals".into(), json!({"total": stock::hoac_0(totals["total"].clone())}));
    ra.insert("brands".into(), mang(brands(conn)?));
    ra.insert("latest_run".into(), run.map(Value::Object).unwrap_or(Value::Null));
    ra.insert("recent_changes".into(), mang(recent_changes(conn, run_id, MAX_RECENT)?));
    ra.insert("missing_price".into(), Value::Object(missing_price_summary(conn)?));
    ra.insert("duplicates".into(), json!({"count": dup["count"], "run_id": dup["run_id"]}));
    ra.insert("stock".into(), Value::Object(stock::summary(conn)?));
    ra.insert("statuses".into(), mang(statuses(conn)?));
    Ok(ra)
}
