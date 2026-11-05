//! Tồn kho: danh sách tồn hiện tại, lịch sử một SKU, tổng hợp — port `app/stock.py`.
//! Chỉ đọc. Nguồn là ba cột stock_mb/stock_mn/stock_total của products và bảng
//! stock_changes do clone ghi.
use rusqlite::Connection;
use rusqlite::types::Value as SqlValue;
use serde_json::{Map, Value, json};

use crate::columns as c;
use crate::db;
use crate::py;
use crate::search;

/// Khoá sắp → cột.
pub const ORDERS: [(&str, &str); 5] =
    [("total", "stock_total"), ("mb", "stock_mb"), ("mn", "stock_mn"), ("model", "model"), ("brand", "brand")];
pub const MAX_LIMIT: i64 = 500;

/// `_rows`: mọi dòng thành dict (cột theo thứ tự SELECT).
pub fn rows(conn: &Connection, sql: &str, args: &[SqlValue]) -> Result<Vec<Map<String, Value>>, String> {
    let mut st = conn.prepare(sql).map_err(db::loi_sqlite)?;
    let it = st.query_map(rusqlite::params_from_iter(args.iter()), db::dong_map).map_err(db::loi_sqlite)?;
    it.collect::<rusqlite::Result<_>>().map_err(db::loi_sqlite)
}

/// Python `x or 0`: None, 0, 0.0 → số nguyên 0; còn lại giữ nguyên (kể cả kiểu float).
pub fn hoac_0(v: Value) -> Value {
    match &v {
        Value::Null => json!(0),
        Value::Number(n) if n.as_f64() == Some(0.0) => json!(0),
        _ => v,
    }
}

/// SKU đang có, có ít nhất một ô tồn không NULL. NULL xếp cuối ở mọi chiều ("không biết"
/// không phải "nhỏ nhất"). `filters` đi qua ĐÚNG `search::filters` của khung Kết quả.
/// `q`: lọc chữ trên model / tên (py_lower — LIKE của SQLite chỉ gập ASCII).
pub fn list_stock(conn: &Connection, q: &str, order: &Value, direction: &Value, limit: i64, offset: i64,
                  filters: &Map<String, Value>) -> Result<Map<String, Value>, String> {
    // `order not in ORDERS`: list/dict không băm được → TypeError như Python.
    if let Value::Array(_) | Value::Object(_) = order {
        return Err(format!("TypeError: unhashable type: '{}'", search::ten_kieu(order)));
    }
    let khoa = order.as_str().filter(|o| ORDERS.iter().any(|(k, _)| k == o)).unwrap_or("total");
    let col = ORDERS.iter().find(|(k, _)| *k == khoa).unwrap().1;
    let direction = if direction == "asc" { "asc" } else { "desc" };
    let limit = limit.clamp(1, MAX_LIMIT);
    let offset = offset.max(0);

    let (mut conds, args) = search::filters(filters)?;
    let co_ton: Vec<String> = c::STOCK_KEYS.iter().map(|k| format!("p.\"{k}\" IS NOT NULL")).collect();
    conds.push(format!("({})", co_ton.join(" OR ")));
    let mut tham: Vec<SqlValue> = args.iter().enumerate()
        .map(|(i, v)| search::tham_so_sql(v, i + 1)).collect::<Result<_, _>>()?;
    let q = py::strip(q);
    if !q.is_empty() {
        conds.push("(py_lower(p.model) LIKE ? OR py_lower(p.product_name) LIKE ?)".into());
        let like = format!("%{}%", py::lower(q));
        tham.push(SqlValue::Text(like.clone()));
        tham.push(SqlValue::Text(like));
    }
    let where_ = conds.join(" AND ");
    let mut tham_trang = tham.clone();
    tham_trang.push(SqlValue::Integer(limit));
    tham_trang.push(SqlValue::Integer(offset));
    let items = rows(conn, &format!(
        "SELECT p.sku_id, p.brand, p.model, p.product_name, p.stock_mb, p.stock_mn, p.stock_total \
         FROM products p WHERE {where_} \
         ORDER BY (p.\"{col}\" IS NULL), p.\"{col}\" {}, p.model COLLATE NOCASE LIMIT ? OFFSET ?",
        direction.to_uppercase()), &tham_trang)?;
    let total: i64 = conn.query_row(&format!("SELECT COUNT(*) n FROM products p WHERE {where_}"),
                                    rusqlite::params_from_iter(tham.iter()), |r| r.get(0)).map_err(db::loi_sqlite)?;
    let mut ra = Map::new();
    ra.insert("total".into(), json!(total));
    ra.insert("limit".into(), json!(limit));
    ra.insert("offset".into(), json!(offset));
    ra.insert("order".into(), json!(khoa));
    ra.insert("direction".into(), json!(direction));
    ra.insert("items".into(), Value::Array(items.into_iter().map(Value::Object).collect()));
    Ok(ra)
}

/// Dòng stock_changes của một SKU, mới nhất trước, kèm giờ bắt đầu lần chạy.
pub fn sku_stock_history(conn: &Connection, sku_id: &Value, limit: i64) -> Result<Vec<Map<String, Value>>, String> {
    rows(conn, "SELECT s.id, s.run_id, r.started_at, s.old_mb, s.new_mb, s.old_mn, s.new_mn, \
                s.old_total, s.new_total, s.changed_at \
                FROM stock_changes s JOIN sync_runs r ON r.run_id = s.run_id \
                WHERE s.sku_id = ? ORDER BY s.id DESC LIMIT ?",
         &[search::tham_so_sql(sku_id, 1)?, SqlValue::Integer(limit)])
}

/// skus = SKU có Tổng > 0; total_mb/total_mn = tổng theo miền; value_total = tiền vốn
/// trong kho — ROUND từng dòng rồi mới SUM (tiền phải lặp lại y hệt).
pub fn summary(conn: &Connection) -> Result<Map<String, Value>, String> {
    let r = rows(conn, "SELECT SUM(CASE WHEN stock_total > 0 THEN 1 ELSE 0 END) AS skus, \
                        SUM(stock_mb) AS total_mb, SUM(stock_mn) AS total_mn, \
                        SUM(ROUND(COALESCE(price_nk_vnd, 0) * COALESCE(stock_total, 0))) AS value_total \
                        FROM products WHERE is_present = 1", &[])?.remove(0);
    // int(value_total or 0): REAL → cắt phần lẻ.
    let value_total = match &r["value_total"] {
        Value::Number(n) => n.as_i64().unwrap_or_else(|| n.as_f64().map(|f| f.trunc() as i64).unwrap_or(0)),
        _ => 0,
    };
    let mut ra = Map::new();
    ra.insert("skus".into(), hoac_0(r["skus"].clone()));
    ra.insert("total_mb".into(), hoac_0(r["total_mb"].clone()));
    ra.insert("total_mn".into(), hoac_0(r["total_mn"].clone()));
    ra.insert("value_total".into(), json!(value_total));
    Ok(ra)
}
