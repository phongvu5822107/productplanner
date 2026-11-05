//! `history` — port lớp TestTuaNguoc của tests/test_clone.py + golden do bản Python sinh
//! (parity/gen/tao_golden_tong_quan.py) cho history / stock / overview trên DB clone hai
//! lần (master_mau.xlsx rồi master_mau_sua.xlsx).
mod common;

use std::path::Path;

use common::ca::{Ca, i, s};
use common::mau_excel::{Wb, cot, sku, so};
use productplanner::clone::{self, CloneOpts};
use productplanner::he_thong::HeThongThat;
use productplanner::{db, history, overview, stock};
use serde_json::{Map, Value, json};

// --- test_clone.py :: TestTuaNguoc ------------------------------------------------

#[test]
fn test_tua_nguoc_change_log_ve_trang_thai_cu() {
    let ca = Ca::moi();
    let r1 = ca.dung(&[sku("ABC-100", &[("FOB", so(10.0))])], &Wb::default());
    ca.dung(&[sku("ABC-100", &[("FOB", so(12.0))])], &Wb::default());
    ca.dung(&[sku("ABC-100", &[("FOB", so(15.0))])], &Wb::default());
    assert_eq!(history::value_at(&ca.conn, "ABC-100", "fob_usd", i(&r1["run_id"])).unwrap(), json!("10.0"));
}

#[test]
fn test_lich_su_sku_va_run_detail_dung_hinh_dang_cu() {
    let ca = Ca::moi();
    ca.dung(&[sku("ABC-100", &[("FOB", so(10.0))])], &Wb::default());
    let r = ca.dung(&[sku("ABC-100", &[("FOB", so(12.0))])], &Wb::default());
    let hist = history::sku_history(&ca.conn, &json!(ca.sku_id("ABC-100")), 200).unwrap();
    assert_eq!(hist[0]["change_type"], "VALUE");
    assert_eq!((s(&hist[0]["column_key"]), s(&hist[0]["column_label"])), ("fob_usd", "FOB"));
    assert!(hist[0].contains_key("started_at"));
    let det = history::run_detail(&ca.conn, &r["run_id"]).unwrap().unwrap();
    assert_eq!(det["changes"][0]["model"], "ABC-100");
    assert_eq!(det["changes"][0]["change_type"], "VALUE");
}

#[test]
fn test_run_detail_xep_param_truoc_model_truoc_value_va_khong_cat() {
    let ca = Ca::moi();
    let o = |w: f64| Wb { extra_headers: cot(&[(23, "Giá NK (VND)")]), params: vec![("W".into(), so(w))], ..Default::default() };
    ca.dung(&(0..5).map(|k| sku(&format!("M-{k}"), &[("FOB", so(1.0))])).collect::<Vec<_>>(), &o(1.0));
    let mut rows: Vec<_> = (0..4).map(|k| sku(&format!("M-{k}"), &[("FOB", so(2.0))])).collect();
    rows.push(sku("NEW-1", &[]));
    let r = ca.dung(&rows, &o(2.0));
    let det = history::run_detail(&ca.conn, &r["run_id"]).unwrap().unwrap();
    let kinds: Vec<&str> = det["changes"].as_array().unwrap().iter().map(|c| s(&c["change_type"])).collect();
    let mut mong = vec!["PARAM", "MODEL_ADDED", "MODEL_REMOVED"];
    mong.extend(["VALUE"; 4]);
    assert_eq!(kinds, mong);
}

// --- Golden từ bản Python -----------------------------------------------------------

/// Bỏ cột giờ và đường dẫn / mtime của file nguồn (hai bản clone ở hai chỗ, hai lúc).
fn bo(v: &Value) -> Value {
    match v {
        Value::Object(o) => Value::Object(o.iter()
            .filter(|(k, _)| !matches!(k.as_str(), "started_at" | "finished_at" | "changed_at" | "created_at" | "updated_at"
                                                   | "source_path" | "source_mtime"))
            .map(|(k, x)| (k.clone(), bo(x))).collect()),
        Value::Array(a) => Value::Array(a.iter().map(bo).collect()),
        x => x.clone(),
    }
}

fn mang<T: Into<Value>>(v: Vec<T>) -> Value {
    Value::Array(v.into_iter().map(Into::into).collect())
}

fn obj(m: Map<String, Value>) -> Value {
    Value::Object(m)
}

fn khop(ra: Value, mong: &Value, ten: &str) {
    assert_eq!(bo(&ra), bo(mong), "{ten}");
}

#[test]
fn golden_tong_quan_ton_kho_lich_su() {
    let g: Value = serde_json::from_str(&std::fs::read_to_string(
        concat!(env!("CARGO_MANIFEST_DIR"), "/tests/fixtures/tong_quan_golden.json")).unwrap()).unwrap();
    let t = tempfile::tempdir().unwrap();
    let conn = db::open_db(Path::new(":memory:")).unwrap();
    for ten in ["master_mau.xlsx", "master_mau_sua.xlsx"] {
        let x = t.path().join(ten);
        std::fs::copy(Path::new(env!("CARGO_MANIFEST_DIR")).join("../parity/fixtures").join(ten), &x).unwrap();
        let r = clone::run(&conn, &HeThongThat, &CloneOpts { source_path: Some(x), trigger: "test".into(), force: true,
                                                              hong_update: None }).unwrap();
        assert_eq!(r["status"], "OK");
    }
    let c = &conn;
    khop(obj(overview::build(c).unwrap()), &g["build"], "build");
    khop(obj(overview::duplicates(c).unwrap()), &g["duplicates"], "duplicates");
    let mp: Vec<Value> = [(40, 0), (3, 2), (1, 0), (0, 0), (9999, 5), (10, -3)].iter()
        .map(|&(l, o)| obj(overview::missing_price_items(c, l, o).unwrap())).collect();
    khop(mang(mp), &g["missing_price_items"], "missing_price_items");
    khop(mang(overview::brands(c).unwrap()), &g["brands"], "brands");
    khop(mang(overview::statuses(c).unwrap()), &g["statuses"], "statuses");
    let lr = |ok| overview::latest_run(c, ok).unwrap().map(obj).unwrap_or(Value::Null);
    khop(mang(vec![lr(false), lr(true)]), &g["latest_run"], "latest_run");
    khop(mang(vec![mang(overview::recent_changes(c, Some(2), 12).unwrap()), mang(overview::recent_changes(c, Some(1), 5).unwrap()),
                   mang(overview::recent_changes(c, None, 12).unwrap())]), &g["recent_changes"], "recent_changes");
    for ca in g["list_stock"].as_array().unwrap() {
        let a = ca[0].as_array().unwrap();
        let q = a[0].as_str().unwrap_or("");
        let ra = stock::list_stock(c, q, &a[1], &a[2], a[3].as_i64().unwrap(), a[4].as_i64().unwrap(),
                                   a[5].as_object().unwrap()).unwrap();
        khop(obj(ra), &ca[1], &format!("list_stock {}", ca[0]));
    }
    khop(obj(stock::summary(c).unwrap()), &g["summary"], "summary");
    for ca in g["sku_stock_history"].as_array().unwrap() {
        khop(mang(stock::sku_stock_history(c, &ca[0], 200).unwrap()), &ca[1], &format!("sku_stock_history {}", ca[0]));
    }
    let runs = |l: Value, o: Value| mang(history::runs(c, &l, &o).unwrap());
    khop(mang(vec![runs(Value::Null, json!(0)), runs(json!(1), json!(0)), runs(json!(1), json!(1))]), &g["runs"], "runs");
    let rd: Vec<Value> = [1, 2, 99].iter().map(|r| history::run_detail(c, &json!(r)).unwrap().map(obj).unwrap_or(Value::Null)).collect();
    khop(mang(rd), &g["run_detail"], "run_detail");
    for ca in g["sku_history"].as_array().unwrap() {
        khop(mang(history::sku_history(c, &ca[0], 200).unwrap()), &ca[1], &format!("sku_history {}", ca[0]));
    }
    for x in g["value_at"].as_array().unwrap() {
        let ra = history::value_at(c, s(&x[0]), s(&x[1]), i(&x[2])).unwrap();
        assert_eq!(ra, x[3], "value_at({}, {}, {})", x[0], x[1], x[2]);
    }
    khop(obj(history::stats(c).unwrap()), &g["stats"], "stats");
}
