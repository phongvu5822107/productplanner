//! `data/dat_hang.db`: các lần xuất phiếu của khung Đặt hàng — port `app/dat_hang/kho.py`.
//! File riêng, `ATTACH … AS dh` vào kết nối chính như `todo.db`; không dựng lại được từ
//! Excel; chỉ ghi khi bấm Xuất. "Đặt lần trước" của một mã = SL đặt của dòng
//! `trong_phieu = 1` ở lần xuất gần nhất có mã đó (chỉ tham khảo).
use std::path::Path;

use rusqlite::types::Value as SqlValue;
use rusqlite::{Connection, params_from_iter};
use serde_json::{Map, Value, json};

use crate::db;
use crate::py::PyLoi;
use crate::search::{la_truthy, tham_so_sql};

pub const DH_SCHEMA_VERSION: i64 = 1;

const SCHEMA: &str = "
CREATE TABLE IF NOT EXISTS dh.meta (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS dh.lan (
    id INTEGER PRIMARY KEY, xuat_luc TEXT NOT NULL, ngay_phieu TEXT NOT NULL,
    thang_plan INTEGER NOT NULL, nguoi_de_nghi TEXT,
    so_dong INTEGER, so_du INTEGER, so_thieu INTEGER, so_moi INTEGER,
    file_trinh_chieu TEXT, file_trinh_ky TEXT, file_check_erp TEXT);
CREATE TABLE IF NOT EXISTS dh.dong (
    id INTEGER PRIMARY KEY, lan_id INTEGER NOT NULL, stt INTEGER, ma_nhap TEXT,
    sku_id INTEGER, plan REAL, ton REAL, dang_ve REAL, giu REAL, kha_dung REAL,
    ban_1 REAL, ban_2 REAL, ban_3 REAL, den TEXT, sl_dat REAL,
    trong_phieu INTEGER NOT NULL DEFAULT 0, ly_do TEXT);
CREATE INDEX IF NOT EXISTS dh.dong_sku ON dong(sku_id, lan_id);
";

pub const FILES: [&str; 3] = ["trinh_chieu", "trinh_ky", "check_erp"];

fn da_attach(conn: &Connection) -> rusqlite::Result<bool> {
    let mut st = conn.prepare("PRAGMA database_list")?;
    let ten: Vec<String> = st.query_map([], |r| r.get(1))?.collect::<Result<_, _>>()?;
    Ok(ten.iter().any(|t| t == "dh"))
}

fn commit(conn: &Connection) -> rusqlite::Result<()> {
    if !conn.is_autocommit() {
        conn.execute_batch("COMMIT")?;
    }
    Ok(())
}

fn attach_thu(conn: &Connection, path: &Path) -> Result<(), String> {
    let sq = db::loi_sqlite;
    commit(conn).map_err(sq)?;
    if da_attach(conn).map_err(sq)? {
        conn.execute_batch("DETACH DATABASE dh").map_err(sq)?;
    }
    if let Some(cha) = path.parent().filter(|c| !c.as_os_str().is_empty()) {
        std::fs::create_dir_all(cha).map_err(|e| crate::clone::loi_os(&e, &cha.to_string_lossy()))?;
    }
    conn.execute("ATTACH DATABASE ? AS dh", [path.to_string_lossy()]).map_err(sq)?;
    conn.execute_batch(SCHEMA).map_err(sq)?;
    conn.execute_batch("BEGIN").map_err(sq)?;
    conn.execute("INSERT INTO dh.meta(key, value) VALUES('schema_version', ?) \
                  ON CONFLICT(key) DO UPDATE SET value = excluded.value", [DH_SCHEMA_VERSION.to_string()]).map_err(sq)?;
    commit(conn).map_err(sq)
}

/// ATTACH dat_hang.db và dựng bảng. Không lỗi: hỏng → `{"error"}` (và gỡ schema `dh`).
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
                let _ = conn.execute_batch("DETACH DATABASE dh");
            }
            m.insert("error".into(), json!(e));
        }
    }
    m
}

/// `str(_last_path or DH_PATH)`: lần attach gần nhất (server giữ) hoặc `<data>/dat_hang.db`.
pub fn duong_dan(data: &Path, lan_cuoi: Option<&Path>) -> String {
    lan_cuoi.map(Path::to_path_buf).unwrap_or_else(|| data.join("dat_hang.db")).to_string_lossy().into_owned()
}

pub fn available(conn: &Connection) -> bool {
    da_attach(conn).unwrap_or(false)
        && conn.prepare("SELECT 1 FROM dh.lan LIMIT 1").and_then(|mut s| s.query([])?.next().map(|_| ())).is_ok()
}

fn ts(v: Option<&Value>) -> Result<SqlValue, PyLoi> {
    tham_so_sql(v.unwrap_or(&Value::Null), 1).map_err(|e| PyLoi::tu_chuoi(&e))
}

/// `sl_dat` của một dòng: đã qua `int(sl)` của `_ap_sua` (api) nên float nguyên còn lại là
/// int ngoài khoảng i64 của Python — sqlite3 không ghi được (OverflowError, cả lần xuất bị bỏ).
fn ts_sl_dat(v: Option<&Value>) -> Result<SqlValue, PyLoi> {
    if let Some(Value::Number(n)) = v
        && n.is_f64()
        && n.as_f64().is_some_and(|f| f.fract() == 0.0 && !(i64::MIN as f64..-(i64::MIN as f64)).contains(&f))
    {
        return Err(PyLoi::new("OverflowError", "Python int too large to convert to SQLite INTEGER"));
    }
    ts(v)
}

/// Ghi một lần xuất + mọi dòng của nó (một giao dịch). Trả id lần.
pub fn luu_lan(conn: &Connection, meta: &Map<String, Value>, dong: &[Map<String, Value>]) -> Result<i64, PyLoi> {
    let sq = |e: rusqlite::Error| PyLoi::tu_chuoi(&db::loi_sqlite(e));
    let thieu = |k: &str| PyLoi::new("KeyError", crate::py::repr_str(k));
    let f = meta.get("files").filter(|v| la_truthy(v)).and_then(Value::as_object).cloned().unwrap_or_default();
    let mut lan: Vec<SqlValue> = vec![
        SqlValue::Text(chrono::Local::now().naive_local().format("%Y-%m-%dT%H:%M:%S").to_string()),
        ts(Some(meta.get("ngay_phieu").ok_or_else(|| thieu("ngay_phieu"))?))?,
        ts(Some(meta.get("thang_plan").ok_or_else(|| thieu("thang_plan"))?))?,
    ];
    for k in ["nguoi_de_nghi", "so_dong", "so_du", "so_thieu", "so_moi"] {
        lan.push(ts(meta.get(k))?);
    }
    for k in FILES {
        lan.push(ts(f.get(k))?);
    }
    let mut cac_dong = Vec::new();
    for d in dong {
        let mut r: Vec<SqlValue> = Vec::new();
        for k in ["stt", "ma_nhap", "sku_id", "plan", "ton", "dang_ve", "giu", "kha_dung"] {
            r.push(ts(d.get(k))?);
        }
        let ban = d.get("ban").filter(|v| la_truthy(v)).map(crate::py::lap).transpose()?.unwrap_or_default();
        for i in 0..3 {
            r.push(ts(ban.get(i))?);
        }
        r.push(ts(d.get("den"))?);
        r.push(ts_sl_dat(d.get("sl_dat"))?);
        r.push(SqlValue::Integer(i64::from(d.get("trong_phieu").is_some_and(la_truthy))));
        r.push(ts(d.get("ly_do"))?);
        cac_dong.push(r);
    }
    if conn.is_autocommit() {
        conn.execute_batch("BEGIN").map_err(sq)?;
    }
    let ghi = || -> rusqlite::Result<i64> {
        conn.execute("INSERT INTO dh.lan(xuat_luc, ngay_phieu, thang_plan, nguoi_de_nghi, so_dong, so_du, so_thieu, \
                      so_moi, file_trinh_chieu, file_trinh_ky, file_check_erp) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
                     params_from_iter(lan))?;
        let lan_id = conn.last_insert_rowid();
        let mut st = conn.prepare("INSERT INTO dh.dong(lan_id, stt, ma_nhap, sku_id, plan, ton, dang_ve, giu, kha_dung, \
                                   ban_1, ban_2, ban_3, den, sl_dat, trong_phieu, ly_do) \
                                   VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")?;
        for r in cac_dong {
            st.execute(params_from_iter(std::iter::once(SqlValue::Integer(lan_id)).chain(r)))?;
        }
        Ok(lan_id)
    };
    match ghi() {
        Ok(id) => {
            commit(conn).map_err(sq)?;
            Ok(id)
        }
        Err(e) => {
            let _ = conn.execute_batch("ROLLBACK");
            Err(sq(e))
        }
    }
}

/// Xoá các lần xuất `ids` (None = tất cả) cùng mọi dòng của chúng. Trả số lần đã xoá.
pub fn xoa_lan(conn: &Connection, ids: Option<&[i64]>) -> rusqlite::Result<usize> {
    if ids.is_some_and(<[i64]>::is_empty) {
        return Ok(0);
    }
    if conn.is_autocommit() {
        conn.execute_batch("BEGIN")?;
    }
    let chay = || -> rusqlite::Result<usize> {
        match ids {
            None => {
                conn.execute("DELETE FROM dh.dong", [])?;
                conn.execute("DELETE FROM dh.lan", [])
            }
            Some(ids) => {
                let holes = vec!["?"; ids.len()].join(",");
                conn.execute(&format!("DELETE FROM dh.dong WHERE lan_id IN ({holes})"), params_from_iter(ids))?;
                conn.execute(&format!("DELETE FROM dh.lan WHERE id IN ({holes})"), params_from_iter(ids))
            }
        }
    };
    match chay() {
        Ok(n) => {
            commit(conn)?;
            Ok(n)
        }
        Err(e) => {
            let _ = conn.execute_batch("ROLLBACK");
            Err(e)
        }
    }
}

/// `n` lần xuất mới nhất trước, mỗi lần kèm `files` {trinh_chieu, trinh_ky, check_erp}.
pub fn lich_su(conn: &Connection, n: i64) -> rusqlite::Result<Vec<Value>> {
    let mut st = conn.prepare("SELECT * FROM dh.lan ORDER BY id DESC LIMIT ?")?;
    let rows: Vec<Map<String, Value>> = st.query_map([n], db::dong_map)?.collect::<Result<_, _>>()?;
    Ok(rows.into_iter().map(|r| {
        let mut d: Map<String, Value> = r.iter().filter(|(k, _)| !k.starts_with("file_")).map(|(k, v)| (k.clone(), v.clone())).collect();
        let files: Map<String, Value> = FILES.iter().map(|k| (k.to_string(), r[&format!("file_{k}")].clone())).collect();
        d.insert("files".into(), Value::Object(files));
        Value::Object(d)
    }).collect())
}

/// {sku_id: {"sl", "ngay"}} của lần xuất gần nhất có mã đó trong phiếu (lần sau đè lần trước).
pub fn dat_lan_truoc(conn: &Connection, sku_ids: &[Value]) -> Result<Map<String, Value>, PyLoi> {
    let sq = |e: rusqlite::Error| PyLoi::tu_chuoi(&db::loi_sqlite(e));
    let ids: Vec<i64> = sku_ids.iter().filter(|v| !v.is_null()).map(crate::py::int_json).collect::<Result<_, _>>()?;
    let mut ra = Map::new();
    for chunk in ids.chunks(400) {
        let holes = vec!["?"; chunk.len()].join(",");
        let mut st = conn.prepare(&format!(
            "SELECT d.sku_id, d.sl_dat, l.ngay_phieu FROM dh.dong d JOIN dh.lan l ON l.id = d.lan_id \
             WHERE d.trong_phieu = 1 AND d.sku_id IN ({holes}) ORDER BY l.id")).map_err(sq)?;
        let rows: Vec<Map<String, Value>> = st.query_map(params_from_iter(chunk), db::dong_map).map_err(sq)?
            .collect::<Result<_, _>>().map_err(sq)?;
        for r in rows {
            ra.insert(crate::py::str_json(&r["sku_id"]), json!({"sl": r["sl_dat"], "ngay": r["ngay_phieu"]}));
        }
    }
    Ok(ra)
}
