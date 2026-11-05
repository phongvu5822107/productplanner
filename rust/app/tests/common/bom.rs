//! Tiện ích test khung BOM (port tests/bom_helpers.py): DB danh mục MOCKUP (mã, giá, tồn bịa).
#![allow(dead_code)]
use std::path::{Path, PathBuf};

use productplanner::bom::doc::DongVao;
use productplanner::bom::kho;
use productplanner::db;
use productplanner::search::tham_so_sql;
use rusqlite::Connection;
use serde_json::{Value, json};

const COT: [&str; 13] = ["sku_id", "model", "brand", "category", "series", "product_name", "specs", "stock_mb", "stock_mn",
                         "stock_total", "list_price", "price_dealer", "is_present"];

/// tests/fixtures/bom/danh_muc_mau.json của bản Python.
pub fn mau() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../../tests/fixtures/bom/danh_muc_mau.json")
}

/// productplanner.db tạm chứa danh mục mockup + bom.db attach (bài học nạp sẵn).
pub fn mo_db_danh_muc(tmp: &Path, nguon: Option<&Path>) -> Connection {
    let conn = db::open_db(&tmp.join("p.db")).unwrap();
    let ds: Value = serde_json::from_str(&std::fs::read_to_string(nguon.map_or_else(mau, Path::to_path_buf)).unwrap()).unwrap();
    for r in ds.as_array().unwrap() {
        let mut ts = vec![rusqlite::types::Value::Text(db::normalize_model(r["model"].as_str().unwrap()))];
        for (i, k) in COT.iter().enumerate() {
            ts.push(tham_so_sql(&r[*k], i + 2).unwrap());
        }
        conn.execute(&format!("INSERT INTO products(model_norm, created_at, updated_at, {}) VALUES(?, '2026-10-03', \
                               '2026-10-03', {})", COT.join(", "), vec!["?"; COT.len()].join(", ")),
                     rusqlite::params_from_iter(ts)).unwrap();
    }
    assert_eq!(Value::Object(kho::attach(&conn, &tmp.join("bom.db"))), json!({"ok": true}));
    conn
}

/// `dong(("MCB 1P 20A 6kA", "", 5), "Shunt trip")` → Vec<DongVao> (stt từ 1; sl None → 1).
pub fn dong(items: &[(&str, &str, Option<f64>)]) -> Vec<DongVao> {
    items.iter().enumerate().map(|(i, (ten, ma, sl))| DongVao {
        stt: i as i64 + 1, ten: ten.to_string(), ma: ma.to_string(), hang: String::new(), dvt: String::new(),
        sl: sl.unwrap_or(1.0), co_sl: sl.is_some(), nhom: false,
    }).collect()
}
