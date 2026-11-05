//! `api` — port tests/test_api.py (TestApi, TestDinhTuyenXuat; TestApiViec → Task 15,
//! TestBaoVeFileGoc → tests/quet_nguon.rs) và các test gọi route còn treo của Task 8–11:
//! test_tra_nhieu_ma (2), test_tong_quan (2), test_stock_api (3), test_ui_settings TestApi (5),
//! test_xuat_file (1).
mod common;

use std::path::Path;
use std::sync::Arc;

use common::mau_excel::{STOCK_HEADERS, Wb, chu, cot, make_workbook, sku, sku_hang, so};
use productplanner::api::{self, AppState};
use productplanner::clone::{self, CloneOpts};
use productplanner::he_thong::HeThongThat;
use productplanner::paths::Paths;
use productplanner::{db, ui_settings};
use serde_json::{Value, json};

struct Ca {
    t: tempfile::TempDir,
    xlsx: std::path::PathBuf,
    app: Arc<AppState>,
}

impl Ca {
    fn moi(rows: &[common::mau_excel::Dong], o: &Wb) -> Ca {
        let t = tempfile::tempdir().unwrap();
        let paths = Paths::tai(t.path(), Some(t.path().join("data")), Some(t.path().join("outputs")));
        let app = AppState::moi(paths, Arc::new(HeThongThat), db::open_db(Path::new(":memory:")).unwrap());
        let ca = Ca { xlsx: t.path().join("master.xlsx"), app, t };
        ca.clone(rows, o);
        ca
    }

    fn clone(&self, rows: &[common::mau_excel::Dong], o: &Wb) {
        make_workbook(&self.xlsx, rows, o);
        let x = self.xlsx.clone();
        self.app.run_locked(|c| {
            clone::run(c, &HeThongThat, &CloneOpts { source_path: Some(x), trigger: "test".into(), ..Default::default() })
                .unwrap()
        });
    }

    fn goi(&self, ten: &str, p: Value) -> (Value, u16) {
        self.app.goi(ten, &p)
    }

    fn call(&self, ten: &str, p: Value) -> Value {
        let (r, code) = self.goi(ten, p);
        assert_eq!(code, 200, "{r}");
        r
    }

    fn sku_id(&self, model: &str) -> i64 {
        self.app.run_locked(|c| c.query_row("SELECT sku_id FROM products WHERE model=?", [model], |r| r.get(0)).unwrap())
    }
}

fn ca_api() -> Ca {
    Ca::moi(&[sku("ABC-100", &[("Giá List", so(1000.0))]), sku_hang("XYZ-200", "Shizuma", &[])], &Wb::default())
}

// --- test_api.py :: TestApi -------------------------------------------------------------

#[test]
fn test_meta_tra_ve_cot_va_nhom() {
    let m = ca_api().call("meta", json!({}));
    assert!(m["columns"].as_array().unwrap().len() > 40);
    assert!(!m["groups"].as_array().unwrap().is_empty());
    assert_eq!(m["numeric_kinds"], json!(["int", "num"]));
    assert_eq!(m["fts"], json!(true));
    assert_eq!(m["columns"][0], json!({"key": "brand", "label": "Hãng", "full_label": "Hãng", "kind": "text"}));
}

#[test]
fn test_search_va_product() {
    let ca = ca_api();
    let res = ca.call("search", json!({"query": "ABC"}));
    assert_eq!(res["total"], 1);
    let sku_id = res["items"][0]["sku_id"].clone();
    let d = ca.call("product", json!({"sku_id": sku_id}));
    assert_eq!(d["product"]["model"], "ABC-100");
    assert!(!d["history"].as_array().unwrap().is_empty());
}

#[test]
fn test_runs_va_run_detail() {
    let ca = ca_api();
    let runs = ca.call("runs", json!({}));
    assert_eq!(runs["items"].as_array().unwrap().len(), 1);
    let d = ca.call("run_detail", json!({"run_id": runs["items"][0]["run_id"]}));
    assert_eq!(d["run"]["status"], "OK");
}

#[test]
fn test_endpoint_khong_ton_tai_tra_404() {
    assert_eq!(ca_api().goi("khong-co-dau", json!({})), (json!({"error": "Không có endpoint 'khong-co-dau'"}), 404));
}

#[test]
fn test_thieu_tham_so_tra_400() {
    assert_eq!(ca_api().goi("product", json!({})), (json!({"error": "Thiếu tham số 'sku_id'"}), 400));
}

#[test]
fn test_status_dem_dung() {
    let s = ca_api().call("status", json!({}));
    assert_eq!(s["total"], 2);
    assert!(s.get("present").is_none() && s.get("gone").is_none());
}

#[test]
fn test_status_total_khong_tinh_sku_da_roi() {
    let ca = ca_api();
    ca.clone(&[sku("ABC-100", &[("Giá List", so(1000.0))])], &Wb::default());
    let s = ca.call("status", json!({}));
    assert_eq!(s["total"], 1);
    assert!(s.get("gone").is_none());
}

#[test]
fn test_product_cua_sku_da_roi_tra_400() {
    let ca = ca_api();
    let gone = ca.sku_id("XYZ-200");
    ca.clone(&[sku("ABC-100", &[("Giá List", so(1000.0))])], &Wb::default());
    let (res, code) = ca.goi("product", json!({"sku_id": gone}));
    assert_eq!(code, 400);
    assert!(res["error"].as_str().unwrap().contains("Không tìm thấy"));
}

// --- TestDinhTuyenXuat -----------------------------------------------------------------

#[test]
fn test_co_endpoint_xuat_va_mo_thu_muc() {
    let ten: Vec<&str> = api::routes().iter().map(|(t, _)| *t).collect();
    assert!(ten.contains(&"export") && ten.contains(&"open_export"));
}

#[test]
fn test_mo_thu_muc_bao_loi_ro_rang_thay_vi_no() {
    let (body, code) = ca_api().goi("open_export", json!({"file": "../x"}));
    assert_eq!(code, 400);
    assert!(body["error"].as_str().unwrap().contains("không hợp lệ"));
}

// --- Bảng route ----------------------------------------------------------------------------

#[test]
fn bang_route_dung_ten_dung_thu_tu_python() {
    let dm: Value = serde_json::from_str(&std::fs::read_to_string(
        concat!(env!("CARGO_MANIFEST_DIR"), "/../parity/danh_muc_python.json")).unwrap()).unwrap();
    let py: Vec<&str> = dm["route"].as_array().unwrap().iter().map(|r| r.as_str().unwrap()).collect();
    let rs: Vec<&str> = api::routes().iter().map(|(t, _)| *t).collect();
    assert_eq!(rs, py);
    for t in api::LOCAL_ONLY.iter().chain(api::LOCAL_DB) {
        assert!(rs.contains(t), "{t}");
    }
}

#[test]
fn payload_khong_phai_dict_bao_loi_nhu_python() {
    let ca = ca_api();
    // `payload or {}`: rỗng → {}; còn lại p.get → AttributeError.
    assert_eq!(ca.goi("search", json!([])).1, 200);
    assert_eq!(ca.goi("search", json!([1])), (json!({"error": "AttributeError: 'list' object has no attribute 'get'"}), 500));
    assert_eq!(ca.goi("product", json!("x")).1, 500);
    assert_eq!(ca.goi("meta", json!([1])).1, 200, "route không đọc p thì không lỗi");
    assert_eq!(ca.goi("search", json!({"limit": "abc"})),
               (json!({"error": "ValueError: invalid literal for int() with base 10: 'abc'"}), 500));
    assert_eq!(ca.goi("search", json!({"query": 5})),
               (json!({"error": "AttributeError: 'int' object has no attribute 'strip'"}), 500));
}

// --- test_tra_nhieu_ma.py (route) ------------------------------------------------------------

fn ca_tra() -> Ca {
    Ca::moi(&[sku_hang("TGM1NE-160L", "Tengen", &[("Giá List", so(4186000.0))]),
              sku_hang("TGM1NE-250L", "Tengen", &[("Giá List", so(6402000.0))])], &Wb::default())
}

#[test]
fn test_route_ton_tai() {
    let (r, code) = ca_tra().goi("lookup_many", json!({"models": ["TGM1NE-160L"]}));
    assert_eq!(code, 200);
    assert_eq!(r["items"].as_array().unwrap().len(), 1);
}

#[test]
fn test_route_thieu_tham_so_khong_no() {
    let (r, code) = ca_tra().goi("lookup_many", json!({}));
    assert_eq!(code, 200);
    assert_eq!(r["asked"], 0);
}

// --- test_tong_quan.py (route) ---------------------------------------------------------------

#[test]
fn test_ba_route_ton_tai() {
    let ca = ca_api();
    for (ten, khoa) in [("overview", "brands"), ("missing_price", "items"), ("duplicates", "items")] {
        let (r, code) = ca.goi(ten, json!({}));
        assert_eq!(code, 200, "{ten}");
        assert!(r.get(khoa).is_some(), "{ten}");
    }
    // Chưa nối todo.db: khoá todo có mặt, giá trị null.
    assert_eq!(ca.call("overview", json!({}))["todo"], Value::Null);
}

#[test]
fn test_meta_khong_con_bo_chon_cot() {
    let r = ca_api().call("meta", json!({}));
    assert!(r.get("presets").is_none() && r.get("pinned_table_keys").is_none());
    assert!(r.get("columns").is_some() && r.get("groups").is_some());
}

// --- test_stock_api.py (route) ---------------------------------------------------------------

fn ca_ton() -> Ca {
    let o = Wb { extra_headers: cot(&STOCK_HEADERS), ..Default::default() };
    let ton = |mb: f64, mn: f64, tong: f64| vec![("Miền bắc", so(mb)), ("Miền Nam", so(mn)), ("Tổng", so(tong))];
    let mut bbb = ton(0.0, 9.0, 9.0);
    bbb.push(("Sản phẩm", chu("Biến tần lớn")));
    let mut eee = ton(1.0, 3.0, 4.0);
    eee.push(("Sản phẩm", chu("Ổ CẮM ĐIỆN")));
    Ca::moi(&[sku_hang("AAA-1", "Tengen", &ton(5.0, 2.0, 7.0)), sku_hang("BBB-2", "Megmeet", &bbb),
              sku_hang("CCC-3", "Tengen", &[("Miền Nam", so(1.0))]), sku_hang("DDD-4", "Tengen", &[]),
              sku_hang("EEE-5", "Tengen", &eee)], &o)
}

#[test]
fn test_route_stock() {
    let r = ca_ton().call("stock", json!({"q": "aaa", "order": "mb", "direction": "asc", "limit": 10}));
    let m: Vec<&str> = r["items"].as_array().unwrap().iter().map(|x| x["model"].as_str().unwrap()).collect();
    assert_eq!(m, ["AAA-1"]);
}

#[test]
fn test_product_co_stock_history_moi_nhat_truoc() {
    let ca = ca_ton();
    let id = ca.sku_id("AAA-1");
    let o = Wb { extra_headers: cot(&STOCK_HEADERS), ..Default::default() };
    let ton = |mb: f64, mn: f64, tong: f64| vec![("Miền bắc", so(mb)), ("Miền Nam", so(mn)), ("Tổng", so(tong))];
    ca.clone(&[sku_hang("AAA-1", "Tengen", &ton(6.0, 2.0, 8.0))], &o);
    let d = ca.call("product", json!({"sku_id": id}));
    let h = d["stock_history"].as_array().unwrap();
    assert_eq!(h.len(), 2);
    assert_eq!((h[0]["old_mb"].clone(), h[0]["new_mb"].clone()), (json!(5.0), json!(6.0)));
    assert!(h[1]["old_mb"].is_null());
    assert!(h[0].get("started_at").is_some());
    assert!(d.get("history").is_some());
}

#[test]
fn test_runs_co_stock_changed() {
    assert_eq!(ca_ton().call("runs", json!({}))["items"][0]["stock_changed"], 4);
}

// --- test_ui_settings.py :: TestApi -----------------------------------------------------------

fn ca_trong() -> Ca {
    let t = tempfile::tempdir().unwrap();
    let paths = Paths::tai(t.path(), Some(t.path().join("data")), Some(t.path().join("outputs")));
    let app = AppState::moi(paths, Arc::new(HeThongThat), db::open_db(Path::new(":memory:")).unwrap());
    Ca { xlsx: t.path().join("master.xlsx"), app, t }
}

#[test]
fn test_doc_rong() {
    assert_eq!(ca_trong().goi("ui_settings", json!({})), (json!({"values": {}}), 200));
}

#[test]
fn test_ghi_roi_doc() {
    let ca = ca_trong();
    let (r, code) = ca.goi("ui_settings_set", json!({"values": {"ui.theme": "dark"}}));
    assert_eq!(code, 200);
    assert_eq!(r["values"], json!({"ui.theme": "dark"}));
    assert_eq!(ca.goi("ui_settings", json!({})).0["values"], json!({"ui.theme": "dark"}));
}

#[test]
fn test_sai_tra_400_va_khong_ghi() {
    let ca = ca_trong();
    let (r, code) = ca.goi("ui_settings_set", json!({"values": {"ui.theme": "dark", "ui.bgBlur": 99}}));
    assert_eq!(code, 400);
    assert!(r["error"].as_str().unwrap().contains("ui.bgBlur"));
    assert_eq!(ca.app.run_locked(|c| ui_settings::read_all(c).unwrap()).len(), 0);
}

#[test]
fn test_window_tu_api_bi_tu_choi() {
    let ca = ca_trong();
    let win = json!({"x": 0, "y": 0, "width": 1600, "height": 900, "maximized": false});
    assert_eq!(ca.goi("ui_settings_set", json!({"values": {"ui.window": win}})).1, 400);
    assert_eq!(ca.app.run_locked(|c| ui_settings::read_all(c).unwrap()).len(), 0);
}

#[test]
fn test_thieu_values_tra_400() {
    assert_eq!(ca_trong().goi("ui_settings_set", json!({})), (json!({"error": "values phải là dict"}), 400));
}

// --- test_xuat_file.py (route) -----------------------------------------------------------------

#[test]
fn test_endpoint_tra_400_chu_khong_phai_500_khi_khoa_cot_la() {
    let ca = Ca::moi(&[sku("TG-001", &[])], &Wb::default());
    let (r, code) = ca.goi("export", json!({"query": "", "cols": ["khong_co_cot_nay"]}));
    assert_eq!(code, 400);
    assert!(r["error"].as_str().unwrap().to_lowercase().contains("cột"));
}

// --- Các route P1 khác ------------------------------------------------------------------------

#[test]
fn set_source_va_clone_now() {
    let ca = ca_api();
    let x = ca.xlsx.to_str().unwrap().to_string();
    assert_eq!(ca.call("set_source", json!({"source_path": x})), json!({"source_path": x}));
    // Bỏ qua source_path trong payload: luôn clone từ đường dẫn đã lưu.
    let r = ca.call("clone_now", json!({"source_path": "/khong/co.xlsx", "force": true}));
    assert_eq!(r["run"]["status"], "OK");
    assert_eq!(r["run"]["source_path"], json!(x));
    assert_eq!(r["run"]["trigger"], "manual");
    assert_eq!(ca.call("set_source", json!({"source_path": null})), json!({"source_path": null}));
    assert_eq!(ca.call("set_source", json!({})), json!({"source_path": ""}));
}

#[test]
fn export_va_open_export_qua_route() {
    let ca = Ca::moi(&[sku("TG-001", &[])], &Wb::default());
    let r = ca.call("export", json!({"models": ["TG-001"]}));
    assert_eq!((r["rows"].clone(), r["missing"].clone()), (json!(1), json!(0)));
    // Linux: không phải Windows → RuntimeError → 500 (Python chỉ bắt ValueError ở đây).
    let (e, code) = ca.goi("open_export", json!({"file": r["file"]}));
    assert_eq!(code, 500);
    assert!(e["error"].as_str().unwrap().starts_with("RuntimeError: Chỉ mở được thư mục trên Windows."));
    assert_eq!(ca.goi("open_export", json!({"file": "ketqua-260101.xlsx"})).0,
               json!({"error": "FileNotFoundError: Không còn file ketqua-260101.xlsx"}));
    let _ = ca.t.path();
}
