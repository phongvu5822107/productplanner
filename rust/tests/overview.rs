//! `overview` — port tests/test_tong_quan.py (route `overview` / `meta` → tests/api.rs) và
//! tests/test_trang_thai.py.
mod common;

use std::path::Path;

use common::ca::{Ca, Dict, i, models, s};
use common::mau_excel::{Dong, PRICE_NK_HEADERS, STOCK_HEADERS, Wb, chu, cot, sku, sku_hang, so};
use productplanner::{db, overview, search, stock};
use serde_json::{Value, json};

fn ca_tq() -> Ca {
    let ca = Ca::moi();
    ca.dung(&[sku_hang("TG-1", "Tengen", &[("Series", chu("TGM1")), ("Giá List", so(1000.0))]),
              sku_hang("TG-2", "Tengen", &[("Series", chu("TGM1")), ("Giá List", so(2000.0))]),
              sku_hang("TG-3", "Tengen", &[("Series", chu("TGB"))]),
              sku_hang("MG-1", "Megmeet", &[("Series", chu("MV820"))])], &Wb::default());
    ca
}

fn build(ca: &Ca) -> Dict {
    overview::build(&ca.conn).unwrap()
}

fn mang(v: &Value) -> &Vec<Value> {
    v.as_array().unwrap()
}

// --- tổng hợp theo hãng -------------------------------------------------------

#[test]
fn test_tong_khop_so_sku() {
    assert_eq!(build(&ca_tq())["totals"], json!({"total": 4}));
}

#[test]
fn test_moi_hang_co_gia_tri_ton() {
    for b in mang(&build(&ca_tq())["brands"]) {
        assert!(b["stock_value"].is_i64(), "{b}");
    }
}

#[test]
fn test_hang_khong_co_ton_thi_gia_tri_bang_0_khong_phai_none() {
    for b in mang(&build(&ca_tq())["brands"]) {
        assert!(!b["stock_value"].is_null());
    }
}

#[test]
fn test_tong_cac_hang_bang_tong_sku() {
    let d = build(&ca_tq());
    let tong: i64 = mang(&d["brands"]).iter().map(|b| i(&b["total"])).sum();
    assert_eq!(tong, i(&d["totals"]["total"]));
}

#[test]
fn test_hang_sap_theo_so_luong_giam_dan() {
    let d = build(&ca_tq());
    let hang: Vec<&str> = mang(&d["brands"]).iter().map(|b| s(&b["brand"])).collect();
    assert_eq!(hang, ["Tengen", "Megmeet"]);
}

#[test]
fn test_hang_trong_gom_vao_chua_phan_loai() {
    let ca = ca_tq();
    ca.conn.execute("UPDATE products SET brand=NULL WHERE model='MG-1'", []).unwrap();
    let d = build(&ca);
    assert_eq!(mang(&d["brands"]).iter().map(|b| i(&b["total"])).sum::<i64>(), 4);
    assert!(mang(&d["brands"]).iter().any(|b| b["brand"] == "Chưa phân loại"));
}

#[test]
fn test_tong_chi_dem_sku_dang_co() {
    let ca = ca_tq();
    ca.dung(&[sku_hang("TG-1", "Tengen", &[("Giá List", so(1000.0))])], &Wb::default());
    let d = build(&ca);
    assert_eq!(d["totals"], json!({"total": 1}));
    assert_eq!(d["brands"], json!([{"brand": "Tengen", "total": 1, "stock_value": 0}]));
}

// --- thiếu Giá List -----------------------------------------------------------

#[test]
fn test_dem_dung_so_sku_thieu_gia() {
    assert_eq!(build(&ca_tq())["missing_price"]["count"], 2);
}

#[test]
fn test_gia_bang_0_khong_tinh_la_thieu() {
    let ca = ca_tq();
    ca.conn.execute("UPDATE products SET list_price=0 WHERE model='TG-3'", []).unwrap();
    assert_eq!(build(&ca)["missing_price"]["count"], 1);
}

#[test]
fn test_sku_da_roi_khong_tinh_vao_thieu_gia() {
    let ca = ca_tq();
    ca.dung(&[sku_hang("TG-1", "Tengen", &[("Giá List", so(1000.0))])], &Wb::default());
    assert_eq!(build(&ca)["missing_price"]["count"], 0);
}

#[test]
fn test_chia_theo_hang_cong_du_va_bo_hang_khong_thieu() {
    let d = build(&ca_tq());
    let m = &d["missing_price"];
    assert_eq!(mang(&m["by_brand"]).iter().map(|b| i(&b["missing"])).sum::<i64>(), i(&m["count"]));
    assert!(!mang(&m["by_brand"]).iter().any(|b| b["brand"] == "Tengen" && b["missing"] == 0));
}

#[test]
fn test_chia_theo_hang_sap_theo_so_thieu_giam_dan() {
    let rows: Vec<i64> = mang(&build(&ca_tq())["missing_price"]["by_brand"]).iter().map(|r| i(&r["missing"])).collect();
    let mut sx = rows.clone();
    sx.sort_by(|a, b| b.cmp(a));
    assert_eq!(rows, sx);
}

#[test]
fn test_danh_sach_thieu_gia_phan_trang() {
    let ca = ca_tq();
    let page = overview::missing_price_items(&ca.conn, 1, 0).unwrap();
    assert_eq!(page["total"], 2);
    assert_eq!(mang(&page["items"]).len(), 1);
    let nxt = overview::missing_price_items(&ca.conn, 1, 1).unwrap();
    assert_ne!(page["items"][0]["sku_id"], nxt["items"][0]["sku_id"]);
}

#[test]
fn test_phan_trang_khong_lap_khong_sot() {
    let ca = ca_tq();
    let mut seen = Vec::new();
    for off in 0..4 {
        seen.extend(mang(&overview::missing_price_items(&ca.conn, 1, off).unwrap()["items"]).iter().map(|x| i(&x["sku_id"])));
    }
    assert_eq!(seen.len(), 2);
    seen.dedup();
    assert_eq!(seen.len(), 2);
}

#[test]
fn test_limit_bi_kep_khong_cho_keo_ca_bang() {
    assert!(i(&overview::missing_price_items(&ca_tq().conn, 99999, 0).unwrap()["limit"]) <= 500);
}

// --- trùng mã -----------------------------------------------------------------

#[test]
fn test_trung_ma_lay_tu_canh_bao_khong_lay_tu_products() {
    let ca = ca_tq();
    assert_eq!(ca.dem("SELECT COUNT(*) FROM (SELECT model_norm FROM products GROUP BY model_norm HAVING COUNT(*)>1)"), 0);
    ca.dung(&[sku_hang("TG-1", "Tengen", &[("Giá List", so(1000.0))]), sku_hang("TG-1", "Tengen", &[("Giá List", so(1500.0))]),
              sku_hang("TG-9", "Tengen", &[("Giá List", so(900.0))])], &Wb::default());
    let dup = overview::duplicates(&ca.conn).unwrap();
    assert_eq!(dup["count"], 1);
    assert!(dup["items"][0].get("excel_row").is_some());
    assert!(dup["items"][0].get("detail").is_some());
}

#[test]
fn test_trung_ma_chi_lay_lan_chay_gan_nhat() {
    let ca = ca_tq();
    ca.dung(&[sku_hang("TG-1", "Tengen", &[]), sku_hang("TG-1", "Tengen", &[])], &Wb::default());
    assert_eq!(overview::duplicates(&ca.conn).unwrap()["count"], 1);
    ca.wb(&[sku_hang("TG-1", "Tengen", &[]), sku_hang("TG-2", "Tengen", &[])], &Wb::default());
    ca.clone_opts(true, None);
    assert_eq!(overview::duplicates(&ca.conn).unwrap()["count"], 0, "vẫn còn đếm cảnh báo của lần chạy trước");
}

#[test]
fn test_trung_ma_bo_qua_lan_chay_that_bai() {
    let ca = ca_tq();
    ca.dung(&[sku("TG-1", &[]), sku("TG-1", &[])], &Wb::default());
    let ok_run = overview::duplicates(&ca.conn).unwrap()["run_id"].clone();
    productplanner::clone::run(&ca.conn, &productplanner::he_thong::HeThongThat, &productplanner::clone::CloneOpts {
        source_path: Some("/khong/co/file.xlsx".into()), trigger: "test".into(), ..Default::default() }).unwrap();
    assert_eq!(overview::duplicates(&ca.conn).unwrap()["run_id"], ok_run);
}

#[test]
fn test_tom_tat_trung_ma_khop_danh_sach() {
    let ca = ca_tq();
    ca.dung(&[sku("TG-1", &[]), sku("TG-1", &[]), sku("TG-1", &[])], &Wb::default());
    assert_eq!(i(&build(&ca)["duplicates"]["count"]) as usize, mang(&overview::duplicates(&ca.conn).unwrap()["items"]).len());
}

// --- lần chạy -----------------------------------------------------------------

#[test]
fn test_lay_dung_lan_chay_gan_nhat() {
    let d = build(&ca_tq());
    assert_eq!(d["latest_run"]["status"], "OK");
    assert_eq!(d["latest_run"]["rows_new"], 4);
}

#[test]
fn test_bo_qua_run_dang_chay() {
    let ca = ca_tq();
    ca.conn.execute("INSERT INTO sync_runs (started_at, trigger, status) VALUES ('2026-08-28T23:59:59','manual','RUNNING')", [])
        .unwrap();
    assert_eq!(build(&ca)["latest_run"]["status"], "OK");
}

#[test]
fn test_thay_doi_gan_nhat_gioi_han_12() {
    assert!(mang(&build(&ca_tq())["recent_changes"]).len() <= overview::MAX_RECENT as usize);
}

// --- database rỗng ------------------------------------------------------------

#[test]
fn test_database_rong_van_tra_ve_on_dinh() {
    let empty = db::open_db(Path::new(":memory:")).unwrap();
    let d = overview::build(&empty).unwrap();
    assert_eq!(d["totals"], json!({"total": 0}));
    assert_eq!(d["brands"], json!([]));
    assert!(d["latest_run"].is_null());
    assert_eq!(d["missing_price"], json!({"count": 0, "by_brand": []}));
    assert_eq!(d["duplicates"], json!({"count": 0, "run_id": null}));
    assert_eq!(overview::duplicates(&empty).unwrap()["items"], json!([]));
    assert_eq!(overview::missing_price_items(&empty, 40, 0).unwrap()["items"], json!([]));
}

// --- chỉ đọc ------------------------------------------------------------------

#[test]
fn test_khong_ghi_gi_vao_database() {
    let ca = ca_tq();
    let dem = |ca: &Ca| (ca.dem("SELECT COUNT(*) FROM products"), ca.dem("SELECT COUNT(*) FROM sync_runs"),
                         ca.dem("SELECT COUNT(*) FROM run_warnings"));
    let truoc = dem(&ca);
    for _ in 0..2 {
        build(&ca);
        overview::duplicates(&ca.conn).unwrap();
        overview::missing_price_items(&ca.conn, 40, 0).unwrap();
    }
    assert_eq!(truoc, dem(&ca));
}

#[test]
fn test_module_khong_chua_cau_lenh_ghi() {
    let src = std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/src/overview.rs")).unwrap().to_uppercase();
    for verb in ["INSERT ", "UPDATE ", "DELETE ", "DROP ", "CREATE "] {
        assert!(!src.contains(verb), "overview.rs có câu lệnh {}", verb.trim());
    }
}

// --- test_trang_thai.py :: TrangThaiCase ------------------------------------------

/// `dong(model, tt, ton, gia=100, mb=None)`: ton = ô Tổng (None = trống); mb mặc định = ton.
fn dong(model: &str, tt: Option<&str>, ton: Option<f64>, gia: f64, mb: Option<f64>) -> Dong {
    let mut d = vec![("Giá NK (VND)", so(gia))];
    if let Some(t) = tt {
        d.push(("Trạng thái", chu(t)));
    }
    if let Some(t) = ton {
        d.push(("Tổng", so(t)));
    }
    if let Some(m) = mb.or(ton) {
        d.push(("Miền bắc", so(m)));
    }
    sku(model, &d)
}

fn ca_tt() -> Ca {
    let ca = Ca::moi();
    let mut h = cot(&STOCK_HEADERS);
    h.extend(cot(&PRICE_NK_HEADERS));
    h.push((72, "Trạng thái".into()));
    let o = Wb { extra_headers: h, ..Default::default() };
    let rows = vec![
        dong("A-1", Some("TỒN CHẾT"), Some(10.0), 100.0, None),
        dong("B-2", Some("TỒN CHẾT"), Some(5.0), 100.0, None),
        dong("C-3", Some("DƯ"), Some(20.0), 200.0, None),
        dong("D-4", Some("NGỦ"), Some(0.0), 100.0, None),
        dong("E-5", None, Some(1.0), 50.0, None),
        dong("F-6", Some("DƯ"), None, 100.0, None),
        dong("H-8", Some("ĐẶT NGAY"), Some(0.0), 100.0, None),
        dong("I-9", Some("DƯ"), None, 100.0, Some(3.0)),
    ];
    let mut co_g = rows.clone();
    co_g.push(dong("G-7", Some("TỒN CHẾT"), Some(3.0), 100.0, None));
    ca.dung(&co_g, &o);
    ca.wb(&rows, &o); // G-7 rời Excel
    ca.clone_opts(true, None);
    ca
}

fn n(ca: &Ca, f: Value) -> i64 {
    i(&stock::list_stock(&ca.conn, "", &json!("total"), &json!("desc"), 40, 0, f.as_object().unwrap()).unwrap()["total"])
}

#[test]
fn test_loc_trang_thai_va_ton_duong() {
    let ca = ca_tt();
    assert_eq!(n(&ca, json!({"status": "TỒN CHẾT"})), 2);
    assert_eq!(n(&ca, json!({"status": "NGỦ"})), 1);
    assert_eq!(n(&ca, json!({"status": "NGỦ", "stock": "has"})), 1);
    assert_eq!(n(&ca, json!({"status": "ĐẶT NGAY", "stock": "has"})), 1);
    assert_eq!(n(&ca, json!({"status": "DƯ"})), 2);
    assert_eq!(n(&ca, json!({"status": "DƯ", "stock": "has"})), 1);
    assert_eq!(n(&ca, json!({"missing": "sale_status", "stock": "has"})), 1);
}

#[test]
fn test_loc_trang_thai_o_khung_ket_qua() {
    let ca = ca_tt();
    let r = search::search(&ca.conn, "", json!({"status": "DƯ"}).as_object().unwrap(), 100, &json!(0), &json!("model"),
                           &json!("asc")).unwrap();
    let mut m = models(&r);
    m.sort();
    assert_eq!(m, ["C-3", "F-6", "I-9"]);
}

#[test]
fn test_stock_la_gia_tri_la_bi_bo_qua() {
    let ca = ca_tt();
    let base = n(&ca, json!({}));
    assert_eq!(n(&ca, json!({"stock": "x"})), base);
}

#[test]
fn test_facets_co_trang_thai() {
    let f = search::facets(&ca_tt().conn).unwrap();
    let mut m: Vec<(String, i64)> = mang(&f["sale_status"]).iter().map(|d| (s(&d["value"]).to_string(), i(&d["count"]))).collect();
    m.sort();
    let mut mong = vec![("TỒN CHẾT".to_string(), 2), ("DƯ".into(), 3), ("NGỦ".into(), 1), ("ĐẶT NGAY".into(), 1)];
    mong.sort();
    assert_eq!(m, mong);
}

#[test]
fn test_bieu_do_dem_moi_ma_co_tong_ton_ke_ca_0() {
    assert_eq!(Value::Array(overview::statuses(&ca_tt().conn).unwrap().into_iter().map(Value::Object).collect()), json!([
        {"status": "DƯ", "total": 1, "stock_value": 4000},
        {"status": "TỒN CHẾT", "total": 2, "stock_value": 1500},
        {"status": null, "total": 1, "stock_value": 50},
        {"status": "NGỦ", "total": 1, "stock_value": 0},
        {"status": "ĐẶT NGAY", "total": 1, "stock_value": 0},
    ]));
}

#[test]
fn test_tong_bieu_do_bang_tile_tong_gia_tri() {
    let ca = ca_tt();
    let tong: i64 = overview::statuses(&ca.conn).unwrap().iter().map(|r| i(&r["stock_value"])).sum();
    assert_eq!(tong, i(&stock::summary(&ca.conn).unwrap()["value_total"]));
}

#[test]
fn test_so_sku_moi_dong_bang_so_dong_khi_bam() {
    let ca = ca_tt();
    for r in overview::statuses(&ca.conn).unwrap() {
        let f = if r["status"].is_null() { json!({"missing": "sale_status", "stock": "has"}) }
                else { json!({"status": r["status"], "stock": "has"}) };
        assert_eq!(n(&ca, f), i(&r["total"]), "{}", r["status"]);
    }
}

#[test]
fn test_build_co_statuses() {
    assert!(build(&ca_tt()).contains_key("statuses"));
}

#[test]
fn test_chua_clone_thi_rong() {
    let c = db::open_db(Path::new(":memory:")).unwrap();
    assert!(overview::statuses(&c).unwrap().is_empty());
}
