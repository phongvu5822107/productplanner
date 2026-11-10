//! `stock` — port tests/test_ton_kho.py và phần gọi module của test_stock_api.py
//! (route `stock` / `product` / `runs` → tests/api.rs).
mod common;

use std::path::Path;

use common::ca::{Ca, Dict, f, i, models, s};
use common::mau_excel::{GiaTri, PRICE_NK_HEADERS, STOCK_HEADERS, Wb, chu, cot, sku, sku_hang, so};
use productplanner::columns::{self as c, Kind};
use productplanner::{db, stock};
use serde_json::{Map, Value, json};

/// `ton(mb, mn, tong)` → các ô tồn cho sku().
fn ton(mb: Option<f64>, mn: Option<f64>, tong: Option<f64>) -> Vec<(&'static str, GiaTri)> {
    let mut d = Vec::new();
    if let Some(x) = mb {
        d.push(("Miền bắc", so(x)));
    }
    if let Some(x) = mn {
        d.push(("Miền Nam", so(x)));
    }
    if let Some(x) = tong {
        d.push(("Tổng", so(x)));
    }
    d
}

fn wb_ton() -> Wb {
    Wb { extra_headers: cot(&STOCK_HEADERS), ..Default::default() }
}

fn ds(ca: &Ca) -> Dict {
    stock::list_stock(&ca.conn, "", &json!("total"), &json!("desc"), 40, 0, &Map::new()).unwrap()
}

fn ds_voi(ca: &Ca, q: &str, order: &str, direction: &str, limit: i64, offset: i64, filters: Value) -> Dict {
    stock::list_stock(&ca.conn, q, &json!(order), &json!(direction), limit, offset, filters.as_object().unwrap()).unwrap()
}

fn sap(mut v: Vec<String>) -> Vec<String> {
    v.sort();
    v
}

// --- test_ton_kho.py :: TestCotTonKho -------------------------------------------

#[test]
fn test_ba_khoa_dung_thu_tu_va_kieu_num() {
    assert_eq!(c::STOCK_KEYS, ["stock_mb", "stock_mn", "stock_total"]);
    for k in c::STOCK_KEYS {
        assert_eq!(c::core_by_key(k).unwrap().kind, Kind::Num);
    }
}

#[test]
fn test_nhan_khop_tieu_de_excel() {
    assert_eq!(c::core_by_key("stock_mb").unwrap().label, "Miền Bắc");
    assert_eq!(c::core_by_key("stock_mn").unwrap().label, "Miền Nam");
    assert_eq!(c::core_by_key("stock_total").unwrap().label, "Tổng tồn kho");
}

#[test]
fn test_khong_bat_buoc_khong_theo_doi() {
    for k in c::STOCK_KEYS {
        assert!(!c::REQUIRED_KEYS.contains(&k));
        assert!(!c::TRACKED_KEYS.contains(&k));
    }
}

#[test]
fn test_nhom_ton_kho_sau_gia_ban() {
    let titles: Vec<&str> = c::GROUPS.iter().map(|(t, _)| *t).collect();
    let vi = |t: &str| titles.iter().position(|x| *x == t).unwrap();
    assert_eq!(vi("Tồn kho"), vi("Giá bán") + 1);
    assert_eq!(c::GROUPS[vi("Tồn kho")].1, ["stock_mb", "stock_mn", "stock_total", "incoming_qty"]);
}

#[test]
fn test_map_headers_khong_phan_biet_hoa_thuong() {
    use productplanner::excel::OCell;
    let mut h = vec![OCell::Trong; 71];
    h[0] = OCell::Chu("Hãng".into());
    h[4] = OCell::Chu("Model".into());
    h[68] = OCell::Chu("Miền Bắc".into());
    h[69] = OCell::Chu("MIỀN NAM".into());
    h[70] = OCell::Chu("Tổng ".into());
    let hm = c::map_headers(&h, None);
    assert_eq!(hm.resolved["stock_mb"], 69);
    assert_eq!(hm.resolved["stock_mn"], 70);
    assert_eq!(hm.resolved["stock_total"], 71);
}

// --- TestSchemaV3 -----------------------------------------------------------------

#[test]
fn test_db_moi_co_bang_va_cot() {
    let conn = db::open_db(Path::new(":memory:")).unwrap();
    let bang: Vec<String> = conn.prepare("SELECT name FROM sqlite_master WHERE type='table'").unwrap()
        .query_map([], |r| r.get(0)).unwrap().map(Result::unwrap).collect();
    assert!(bang.contains(&"stock_changes".to_string()));
    let cot = |b: &str| -> Vec<String> {
        conn.prepare(&format!("PRAGMA table_info({b})")).unwrap().query_map([], |r| r.get(1)).unwrap()
            .map(Result::unwrap).collect()
    };
    assert!(cot("sync_runs").contains(&"stock_changed".to_string()));
    let p = cot("products");
    assert!(c::STOCK_KEYS.iter().all(|k| p.contains(&k.to_string())));
    assert_eq!(db::get_setting(&conn, "db_version"), Some(db::SCHEMA_VERSION.to_string()));
    assert_eq!(db::SCHEMA_VERSION, 6);
}

// --- TestCloneTonKho ---------------------------------------------------------------

fn stock_rows(ca: &Ca, run_id: Option<&Value>) -> Vec<Dict> {
    match run_id {
        Some(r) => ca.query("SELECT * FROM stock_changes WHERE run_id=? ORDER BY id", [i(r)]),
        None => ca.query("SELECT * FROM stock_changes ORDER BY id", []),
    }
}

fn ba(s: &Dict, k: [&str; 3]) -> (Option<f64>, Option<f64>, Option<f64>) {
    (s[k[0]].as_f64(), s[k[1]].as_f64(), s[k[2]].as_f64())
}

fn cap(s: &Dict, a: &str, b: &str) -> (Option<f64>, Option<f64>) {
    (s[a].as_f64(), s[b].as_f64())
}

fn sku_ton(model: &str, t: Vec<(&'static str, GiaTri)>) -> common::mau_excel::Dong {
    sku(model, &t)
}

#[test]
fn test_thieu_ba_cot_van_clone_ok() {
    let ca = Ca::moi();
    let r = ca.dung(&[sku("ABC-100", &[])], &Wb::default());
    assert_eq!(s(&r["status"]), "OK");
    let row = &ca.query("SELECT * FROM products", [])[0];
    assert!(row["stock_mb"].is_null());
    assert!(stock_rows(&ca, None).is_empty());
    assert_eq!(i(&r["stock_changed"]), 0);
}

#[test]
fn test_dien_lan_dau_mot_dong_old_null() {
    let ca = Ca::moi();
    let r = ca.dung(&[sku_ton("ABC-100", ton(Some(5.0), Some(0.0), Some(5.0))), sku("XYZ-200", &[])], &wb_ton());
    let rows = stock_rows(&ca, Some(&r["run_id"]));
    assert_eq!(rows.len(), 1);
    let x = &rows[0];
    assert_eq!(s(&x["model_norm"]), "ABC-100");
    assert_eq!(ba(x, ["old_mb", "old_mn", "old_total"]), (None, None, None));
    assert_eq!(ba(x, ["new_mb", "new_mn", "new_total"]), (Some(5.0), Some(0.0), Some(5.0)));
    assert_eq!(i(&r["stock_changed"]), 1);
}

#[test]
fn test_chi_mot_o_co_gia_tri_van_ghi() {
    let ca = Ca::moi();
    let r = ca.dung(&[sku_ton("ABC-100", ton(None, Some(3.0), None))], &wb_ton());
    let x = &stock_rows(&ca, Some(&r["run_id"]))[0];
    assert_eq!(ba(x, ["new_mb", "new_mn", "new_total"]), (None, Some(3.0), None));
}

#[test]
fn test_doi_mot_cot_mot_dong_du_ba_cap() {
    let ca = Ca::moi();
    ca.dung(&[sku_ton("ABC-100", ton(Some(5.0), Some(2.0), Some(7.0)))], &wb_ton());
    let r = ca.dung(&[sku_ton("ABC-100", ton(Some(5.0), Some(4.0), Some(9.0)))], &wb_ton());
    let rows = stock_rows(&ca, Some(&r["run_id"]));
    assert_eq!(rows.len(), 1);
    let x = &rows[0];
    assert_eq!(cap(x, "old_mb", "new_mb"), (Some(5.0), Some(5.0)));
    assert_eq!(cap(x, "old_mn", "new_mn"), (Some(2.0), Some(4.0)));
    assert_eq!(cap(x, "old_total", "new_total"), (Some(7.0), Some(9.0)));
}

#[test]
fn test_trong_va_0_khac_nhau() {
    let ca = Ca::moi();
    ca.dung(&[sku_ton("ABC-100", ton(Some(0.0), Some(0.0), Some(0.0)))], &wb_ton());
    let r = ca.dung(&[sku_ton("ABC-100", ton(None, Some(0.0), Some(0.0)))], &wb_ton());
    let x = &stock_rows(&ca, Some(&r["run_id"]))[0];
    assert_eq!(cap(x, "old_mb", "new_mb"), (Some(0.0), None));
    let r3 = ca.dung(&[sku_ton("ABC-100", ton(Some(0.0), Some(0.0), Some(0.0)))], &wb_ton());
    let x3 = &stock_rows(&ca, Some(&r3["run_id"]))[0];
    assert_eq!(cap(x3, "old_mb", "new_mb"), (None, Some(0.0)));
}

#[test]
fn test_khong_doi_khong_ghi() {
    let ca = Ca::moi();
    let mut a = ton(Some(5.0), Some(2.0), Some(7.0));
    a.push(("FOB", so(10.0)));
    ca.dung(&[sku_ton("ABC-100", a)], &wb_ton());
    let mut b = ton(Some(5.0), Some(2.0), Some(7.0));
    b.push(("FOB", so(12.0)));
    let r = ca.dung(&[sku_ton("ABC-100", b)], &wb_ton());
    assert!(stock_rows(&ca, Some(&r["run_id"])).is_empty());
    assert_eq!(i(&r["stock_changed"]), 0);
    assert_eq!(i(&r["cells_changed"]), 1);
}

#[test]
fn test_chi_ton_kho_doi_khong_dong_cells_changed() {
    let ca = Ca::moi();
    ca.dung(&[sku_ton("ABC-100", ton(Some(5.0), Some(2.0), Some(7.0)))], &wb_ton());
    let r = ca.dung(&[sku_ton("ABC-100", ton(Some(6.0), Some(2.0), Some(8.0)))], &wb_ton());
    assert_eq!(i(&r["cells_changed"]), 0);
    assert!(ca.query("SELECT * FROM changes WHERE run_id=?", [i(&r["run_id"])]).is_empty());
    assert_eq!(i(&r["stock_changed"]), 1);
    assert_eq!(i(&r["rows_changed"]), 1);
}

#[test]
fn test_model_roi_khong_ghi() {
    let ca = Ca::moi();
    ca.dung(&[sku_ton("ABC-100", ton(Some(5.0), Some(2.0), Some(7.0))), sku("XYZ-200", &[])], &wb_ton());
    let r = ca.dung(&[sku("XYZ-200", &[])], &wb_ton());
    assert!(stock_rows(&ca, Some(&r["run_id"])).is_empty());
    assert_eq!(i(&r["rows_gone"]), 1);
}

#[test]
fn test_model_quay_lai_co_hang_ghi_old_null() {
    let ca = Ca::moi();
    ca.dung(&[sku_ton("ABC-100", ton(Some(5.0), Some(2.0), Some(7.0))), sku("XYZ-200", &[])], &wb_ton());
    ca.dung(&[sku("XYZ-200", &[])], &wb_ton());
    let r = ca.dung(&[sku_ton("ABC-100", ton(Some(5.0), Some(2.0), Some(7.0))), sku("XYZ-200", &[])], &wb_ton());
    let rows = stock_rows(&ca, Some(&r["run_id"]));
    assert_eq!(rows.len(), 1);
    assert_eq!(cap(&rows[0], "old_mb", "new_mb"), (None, Some(5.0)));
}

#[test]
fn test_model_moi_ca_ba_trong_khong_ghi() {
    let ca = Ca::moi();
    let r = ca.dung(&[sku("ABC-100", &[])], &wb_ton());
    assert!(stock_rows(&ca, Some(&r["run_id"])).is_empty());
}

#[test]
fn test_ghi_trong_cung_savepoint_voi_apply() {
    let ca = Ca::moi();
    ca.dung(&[sku_ton("ABC-100", ton(Some(5.0), Some(2.0), Some(7.0)))], &wb_ton());
    ca.wb(&[sku_ton("ABC-100", ton(Some(6.0), Some(2.0), Some(8.0)))], &wb_ton());
    let r = ca.clone_opts(false, Some("RuntimeError: boom"));
    assert_eq!(s(&r["status"]), "FAILED");
    assert_eq!(stock_rows(&ca, None).len(), 1);
    assert!(stock_rows(&ca, Some(&r["run_id"])).is_empty());
}

// --- TestSapXepTheoHang ------------------------------------------------------------

fn ca_hang() -> Ca {
    let ca = Ca::moi();
    ca.dung(&[sku_hang("A-1", "Tengen", &[("Miền bắc", so(1.0)), ("Tổng", so(1.0))]),
              sku_hang("B-2", "Megmeet", &[("Miền bắc", so(2.0)), ("Tổng", so(2.0))]),
              sku_hang("C-3", "Shizuma", &[("Miền bắc", so(3.0)), ("Tổng", so(3.0))])], &wb_ton());
    ca
}

fn brands(r: &Dict) -> Vec<Value> {
    r["items"].as_array().unwrap().iter().map(|x| x["brand"].clone()).collect()
}

#[test]
fn test_sap_theo_hang_tang_dan() {
    let r = ds_voi(&ca_hang(), "", "brand", "asc", 40, 0, json!({}));
    assert_eq!(brands(&r), [json!("Megmeet"), json!("Shizuma"), json!("Tengen")]);
    assert_eq!(r["order"], "brand");
}

#[test]
fn test_sap_theo_hang_giam_dan() {
    let r = ds_voi(&ca_hang(), "", "brand", "desc", 40, 0, json!({}));
    assert_eq!(brands(&r), [json!("Tengen"), json!("Shizuma"), json!("Megmeet")]);
}

#[test]
fn test_hang_trong_xep_cuoi_o_ca_hai_chieu() {
    let ca = ca_hang();
    ca.dung(&[sku_hang("A-1", "Tengen", &[("Miền bắc", so(1.0)), ("Tổng", so(1.0))]),
              sku_hang("Z-9", "", &[("Miền bắc", so(9.0)), ("Tổng", so(9.0))])], &wb_ton());
    for chieu in ["asc", "desc"] {
        let r = ds_voi(&ca, "", "brand", chieu, 40, 0, json!({}));
        assert!(brands(&r).last().unwrap().is_null(), "{chieu}");
    }
}

#[test]
fn test_order_la_chuoi_la_thi_ve_total() {
    let r = ds_voi(&ca_hang(), "", "brand; DROP TABLE products", "desc", 40, 0, json!({}));
    assert_eq!(r["order"], "total");
}

// --- TestLocTonKho ---------------------------------------------------------------------

fn ca_loc() -> Ca {
    let ca = Ca::moi();
    ca.dung(&[
        sku_hang("A-1", "Tengen", &[("Series", chu("TGM1")), ("Miền bắc", so(1.0)), ("Tổng", so(1.0)), ("Giá List", so(100.0))]),
        sku_hang("B-2", "Megmeet", &[("Series", chu("MV520")), ("Miền bắc", so(2.0)), ("Tổng", so(2.0)), ("Giá List", so(200.0))]),
        sku_hang("C-3", "Tengen", &[("Series", chu("MV520")), ("Miền bắc", so(3.0)), ("Tổng", so(3.0))]),
        sku_hang("D-4", "Tengen", &[("Miền bắc", so(4.0)), ("Tổng", so(4.0)), ("Giá List", so(400.0))]),
    ], &wb_ton());
    ca
}

fn loc(ca: &Ca, q: &str, filters: Value) -> Vec<String> {
    sap(models(&ds_voi(ca, q, "total", "desc", 40, 0, filters)))
}

#[test]
fn test_loc_theo_hang() {
    assert_eq!(loc(&ca_loc(), "", json!({"brand": "Tengen"})), ["A-1", "C-3", "D-4"]);
}

#[test]
fn test_loc_theo_nhom() {
    let ca = ca_loc();
    assert_eq!(loc(&ca, "", json!({"category": "MCCB"})), ["A-1", "B-2", "C-3", "D-4"]);
    assert!(loc(&ca, "", json!({"category": "Khong co"})).is_empty());
}

#[test]
fn test_loc_theo_series() {
    assert_eq!(loc(&ca_loc(), "", json!({"series": "MV520"})), ["B-2", "C-3"]);
}

#[test]
fn test_loc_o_trong_dung_cung_nghia_voi_ket_qua() {
    assert_eq!(loc(&ca_loc(), "", json!({"missing": "list_price"})), ["C-3"]);
}

#[test]
fn test_hai_bo_loc_cong_don() {
    assert_eq!(loc(&ca_loc(), "", json!({"brand": "Tengen", "series": "MV520"})), ["C-3"]);
}

#[test]
fn test_tong_dem_theo_bo_loc_chu_khong_phai_toan_bo() {
    assert_eq!(ds_voi(&ca_loc(), "", "total", "desc", 40, 0, json!({"brand": "Megmeet"}))["total"], 1);
}

#[test]
fn test_loc_di_cung_o_loc_chu() {
    let ca = ca_loc();
    assert_eq!(loc(&ca, "A-1", json!({"brand": "Tengen"})), ["A-1"]);
    assert!(loc(&ca, "A-1", json!({"brand": "Megmeet"})).is_empty());
}

#[test]
fn test_khoa_loc_la_bi_bo_qua_khong_ghep_vao_sql() {
    let ca = ca_loc();
    assert_eq!(loc(&ca, "", json!({"brand; DROP TABLE products": "x"})), ["A-1", "B-2", "C-3", "D-4"]);
    assert_eq!(loc(&ca, "", json!({"missing": "khong_co_cot_nay"})), ["A-1", "B-2", "C-3", "D-4"]);
}

#[test]
fn test_khong_loc_thi_ra_het() {
    let ca = ca_loc();
    assert_eq!(sap(models(&ds(&ca))), ["A-1", "B-2", "C-3", "D-4"]);
    assert_eq!(loc(&ca, "", json!({})), ["A-1", "B-2", "C-3", "D-4"]);
}

// --- test_stock_api.py :: TestDanhSach (phần module) ----------------------------------

fn ca_stock() -> Ca {
    let ca = Ca::moi();
    let mut bbb = ton(Some(0.0), Some(9.0), Some(9.0));
    bbb.push(("Sản phẩm", chu("Biến tần lớn")));
    let mut eee = ton(Some(1.0), Some(3.0), Some(4.0));
    eee.push(("Sản phẩm", chu("Ổ CẮM ĐIỆN")));
    ca.dung(&[sku_hang("AAA-1", "Tengen", &ton(Some(5.0), Some(2.0), Some(7.0))),
              sku_hang("BBB-2", "Megmeet", &bbb),
              sku_hang("CCC-3", "Tengen", &ton(None, Some(1.0), None)),
              sku_hang("DDD-4", "Tengen", &[]),
              sku_hang("EEE-5", "Tengen", &eee)], &wb_ton());
    ca
}

#[test]
fn test_chi_sku_co_it_nhat_mot_o() {
    let r = ds(&ca_stock());
    assert_eq!(r["total"], 4);
    assert!(!models(&r).contains(&"DDD-4".to_string()));
}

#[test]
fn test_mac_dinh_tong_giam_dan_null_cuoi() {
    assert_eq!(models(&ds(&ca_stock())), ["BBB-2", "AAA-1", "EEE-5", "CCC-3"]);
}

#[test]
fn test_tang_dan_null_van_cuoi() {
    assert_eq!(models(&ds_voi(&ca_stock(), "", "total", "asc", 40, 0, json!({}))), ["EEE-5", "AAA-1", "BBB-2", "CCC-3"]);
}

#[test]
fn test_sap_theo_mb_mn_model() {
    let ca = ca_stock();
    assert_eq!(models(&ds_voi(&ca, "", "mb", "desc", 40, 0, json!({}))), ["AAA-1", "EEE-5", "BBB-2", "CCC-3"]);
    assert_eq!(models(&ds_voi(&ca, "", "mn", "desc", 40, 0, json!({}))), ["BBB-2", "EEE-5", "AAA-1", "CCC-3"]);
    assert_eq!(models(&ds_voi(&ca, "", "model", "asc", 40, 0, json!({}))), ["AAA-1", "BBB-2", "CCC-3", "EEE-5"]);
}

#[test]
fn test_order_la_thi_ve_total() {
    assert_eq!(models(&ds_voi(&ca_stock(), "", "DROP TABLE", "sideways", 40, 0, json!({}))),
               ["BBB-2", "AAA-1", "EEE-5", "CCC-3"]);
}

#[test]
fn test_loc_theo_model_va_ten() {
    let ca = ca_stock();
    assert_eq!(models(&ds_voi(&ca, "bbb", "total", "desc", 40, 0, json!({}))), ["BBB-2"]);
    assert_eq!(models(&ds_voi(&ca, "biến tần", "total", "desc", 40, 0, json!({}))), ["BBB-2"]);
    assert_eq!(ds_voi(&ca, "zzz", "total", "desc", 40, 0, json!({}))["total"], 0);
}

#[test]
fn test_loc_khong_phan_biet_hoa_thuong_tieng_viet() {
    let ca = ca_stock();
    assert_eq!(models(&ds_voi(&ca, "ổ cắm", "total", "desc", 40, 0, json!({}))), ["EEE-5"]);
    assert_eq!(models(&ds_voi(&ca, "Ổ CẮM", "total", "desc", 40, 0, json!({}))), ["EEE-5"]);
}

#[test]
fn test_loc_chi_khoang_trang_la_khong_loc() {
    let ca = ca_stock();
    assert_eq!(ds_voi(&ca, "   ", "total", "desc", 40, 0, json!({}))["total"], ds(&ca)["total"]);
}

#[test]
fn test_phan_trang_va_kep_limit() {
    let ca = ca_stock();
    let r = ds_voi(&ca, "", "total", "desc", 2, 0, json!({}));
    assert_eq!(r["items"].as_array().unwrap().len(), 2);
    assert_eq!(r["total"], 4);
    assert_eq!(models(&ds_voi(&ca, "", "total", "desc", 2, 2, json!({}))), ["EEE-5", "CCC-3"]);
    assert_eq!(ds_voi(&ca, "", "total", "desc", 0, 0, json!({}))["limit"], 1);
    assert_eq!(ds_voi(&ca, "", "total", "desc", 9999, 0, json!({}))["limit"], 500);
}

#[test]
fn test_hinh_dang_item() {
    let r = ds_voi(&ca_stock(), "AAA", "total", "desc", 40, 0, json!({}));
    let khoa: Vec<&String> = r["items"][0].as_object().unwrap().keys().collect();
    assert_eq!(khoa, ["sku_id", "brand", "model", "product_name", "stock_mb", "stock_mn", "stock_total"]);
}

#[test]
fn test_sku_da_roi_khong_hien() {
    let ca = ca_stock();
    let mut bbb = ton(Some(0.0), Some(9.0), Some(9.0));
    bbb.push(("Sản phẩm", chu("Biến tần lớn")));
    let mut eee = ton(Some(1.0), Some(3.0), Some(4.0));
    eee.push(("Sản phẩm", chu("Ổ CẮM ĐIỆN")));
    ca.dung(&[sku_hang("BBB-2", "Megmeet", &bbb), sku_hang("CCC-3", "Tengen", &ton(None, Some(1.0), None)),
              sku_hang("DDD-4", "Tengen", &[]), sku_hang("EEE-5", "Tengen", &eee)], &wb_ton());
    assert!(!models(&ds(&ca)).contains(&"AAA-1".to_string()));
}

// --- TestLichSuVaTongHop (phần module) ------------------------------------------------

#[test]
fn test_overview_stock() {
    let d = productplanner::overview::build(&ca_stock().conn).unwrap();
    assert_eq!(d["stock"], json!({"skus": 3, "total_mb": 6.0, "total_mn": 15.0, "value_total": 0}));
}

#[test]
fn test_overview_stock_khong_co_gi() {
    let conn = db::open_db(Path::new(":memory:")).unwrap();
    // Python `x or 0`: tổng rỗng là số nguyên 0 (JSON "0", không phải "0.0").
    assert_eq!(productplanner::overview::build(&conn).unwrap()["stock"],
               json!({"skus": 0, "total_mb": 0, "total_mn": 0, "value_total": 0}));
}

#[test]
fn sku_stock_history_moi_nhat_truoc() {
    // Phần module của test_product_co_stock_history_moi_nhat_truoc (route ở tests/api.rs).
    let ca = ca_stock();
    let id = ca.sku_id("AAA-1");
    let mut bbb = ton(Some(0.0), Some(9.0), Some(9.0));
    bbb.push(("Sản phẩm", chu("Biến tần lớn")));
    let mut eee = ton(Some(1.0), Some(3.0), Some(4.0));
    eee.push(("Sản phẩm", chu("Ổ CẮM ĐIỆN")));
    ca.dung(&[sku_hang("AAA-1", "Tengen", &ton(Some(6.0), Some(2.0), Some(8.0))), sku_hang("BBB-2", "Megmeet", &bbb),
              sku_hang("CCC-3", "Tengen", &ton(None, Some(1.0), None)), sku_hang("DDD-4", "Tengen", &[]),
              sku_hang("EEE-5", "Tengen", &eee)], &wb_ton());
    let h = stock::sku_stock_history(&ca.conn, &json!(id), 200).unwrap();
    assert_eq!(h.len(), 2);
    assert_eq!((f(&h[0]["old_mb"]), f(&h[0]["new_mb"])), (5.0, 6.0));
    assert!(h[1]["old_mb"].is_null());
    assert!(h[0].contains_key("started_at"));
}

// --- TestGiaTriTonKho ------------------------------------------------------------------

fn dung_gia(ca: &Ca, rows: &[common::mau_excel::Dong]) {
    let mut h = cot(&STOCK_HEADERS);
    h.extend(cot(&PRICE_NK_HEADERS));
    ca.dung(rows, &Wb { extra_headers: h, ..Default::default() });
}

fn sku_gia(model: &str, t: Vec<(&'static str, GiaTri)>, gia: Option<f64>) -> common::mau_excel::Dong {
    let mut t = t;
    if let Some(g) = gia {
        t.push(("Giá NK (VND)", so(g)));
    }
    sku_hang(model, "Tengen", &t)
}

fn value_total(ca: &Ca) -> Value {
    stock::summary(&ca.conn).unwrap()["value_total"].clone()
}

#[test]
fn test_value_total_bang_tong_gia_nhan_ton() {
    let ca = Ca::moi();
    dung_gia(&ca, &[sku_gia("A-1", ton(Some(2.0), Some(3.0), Some(5.0)), Some(1000.0)),
                    sku_gia("B-2", ton(Some(0.0), Some(4.0), Some(4.0)), Some(250.0))]);
    assert_eq!(value_total(&ca), json!(5 * 1000 + 4 * 250));
}

#[test]
fn test_ton_bang_0_khong_cong_gi() {
    let ca = Ca::moi();
    dung_gia(&ca, &[sku_gia("A-1", ton(Some(0.0), Some(0.0), Some(0.0)), Some(9999.0))]);
    assert_eq!(value_total(&ca), json!(0));
}

#[test]
fn test_o_trong_khong_lam_vo_tong() {
    let ca = Ca::moi();
    dung_gia(&ca, &[sku_gia("A-1", ton(Some(1.0), Some(1.0), Some(2.0)), Some(500.0)), sku_gia("B-2", vec![], None),
                    sku_gia("C-3", ton(Some(9.0), Some(9.0), Some(18.0)), None), sku_gia("D-4", vec![], Some(700.0))]);
    assert_eq!(value_total(&ca), json!(2 * 500));
}

#[test]
fn test_sku_da_roi_excel_khong_duoc_tinh() {
    let ca = Ca::moi();
    dung_gia(&ca, &[sku_gia("A-1", ton(Some(1.0), Some(1.0), Some(2.0)), Some(500.0)),
                    sku_gia("B-2", ton(Some(5.0), Some(5.0), Some(10.0)), Some(100.0))]);
    dung_gia(&ca, &[sku_gia("A-1", ton(Some(1.0), Some(1.0), Some(2.0)), Some(500.0))]);
    assert_eq!(value_total(&ca), json!(2 * 500));
}

#[test]
fn test_database_rong_tra_ve_0() {
    let conn = db::open_db(Path::new(":memory:")).unwrap();
    assert_eq!(stock::summary(&conn).unwrap()["value_total"], json!(0));
}

#[test]
fn list_stock_order_khong_bam_duoc_bao_loi_nhu_python() {
    // `order not in ORDERS` với list → TypeError (api trả 500).
    let ca = ca_stock();
    let e = stock::list_stock(&ca.conn, "", &json!(["total"]), &json!("desc"), 40, 0, &Map::new()).unwrap_err();
    assert_eq!(e, "TypeError: unhashable type: 'list'");
}
