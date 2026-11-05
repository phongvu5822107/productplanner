//! Một ca test kiểu `CloneCase` của Python: DB trong bộ nhớ + file Master tạm + clone.
use std::path::{Path, PathBuf};

use productplanner::clone::{self, CloneOpts};
use productplanner::db;
use productplanner::he_thong::HeThongThat;
use rusqlite::Connection;
use serde_json::{Map, Value};

use super::mau_excel::{Dong, Wb, make_workbook};

pub type Dict = Map<String, Value>;

pub struct Ca {
    pub t: tempfile::TempDir,
    pub xlsx: PathBuf,
    pub conn: Connection,
}

impl Ca {
    pub fn moi() -> Ca {
        let t = tempfile::tempdir().unwrap();
        Ca { xlsx: t.path().join("master.xlsx"), conn: db::open_db(Path::new(":memory:")).unwrap(), t }
    }

    pub fn wb(&self, rows: &[Dong], o: &Wb) {
        make_workbook(&self.xlsx, rows, o);
    }

    pub fn clone_opts(&self, force: bool, hong_update: Option<&str>) -> Dict {
        clone::run(&self.conn, &HeThongThat, &CloneOpts { source_path: Some(self.xlsx.clone()), trigger: "test".into(),
                                                          force, hong_update: hong_update.map(String::from) }).unwrap()
    }

    /// make_workbook + clone (không force).
    pub fn dung(&self, rows: &[Dong], o: &Wb) -> Dict {
        self.wb(rows, o);
        self.clone_opts(false, None)
    }

    pub fn query(&self, sql: &str, args: impl rusqlite::Params) -> Vec<Dict> {
        let mut st = self.conn.prepare(sql).unwrap();
        st.query_map(args, |r| db::dong_map(r)).unwrap().map(Result::unwrap).collect()
    }

    pub fn dem(&self, sql: &str) -> i64 {
        self.conn.query_row(sql, [], |r| r.get(0)).unwrap()
    }

    pub fn sku_id(&self, model: &str) -> i64 {
        self.conn.query_row("SELECT sku_id FROM products WHERE model=?", [model], |r| r.get(0)).unwrap()
    }
}

pub fn s(v: &Value) -> &str {
    v.as_str().unwrap_or_else(|| panic!("không phải chuỗi: {v}"))
}

pub fn i(v: &Value) -> i64 {
    v.as_i64().unwrap_or_else(|| panic!("không phải số nguyên: {v}"))
}

pub fn f(v: &Value) -> f64 {
    v.as_f64().unwrap_or_else(|| panic!("không phải số: {v}"))
}

/// Danh sách `model` của items.
pub fn models(r: &Dict) -> Vec<String> {
    r["items"].as_array().unwrap().iter().map(|x| s(&x["model"]).to_string()).collect()
}
