//! `api` — port tests/test_api.py (TestApi, TestDinhTuyenXuat, TestApiViec; TestBaoVeFileGoc
//! → tests/quet_nguon.rs) và các test gọi route còn treo của Task 8–11:
//! test_tra_nhieu_ma (2), test_tong_quan (2), test_stock_api (3), test_ui_settings TestApi (5),
//! test_xuat_file (1).
mod common;

use std::path::Path;
use std::sync::Arc;

use common::mau_excel::{STOCK_HEADERS, Wb, chu, cot, make_workbook, sku, sku_hang, so};
use productplanner::api::{self, AppState};
use productplanner::clone::{self, CloneOpts};
use productplanner::he_thong::{HeThong, HeThongThat};
use productplanner::paths::Paths;
use productplanner::{db, todo, ui_settings};
use serde_json::{Value, json};

struct Ca {
    t: tempfile::TempDir,
    xlsx: std::path::PathBuf,
    app: Arc<AppState>,
}

impl Ca {
    fn moi(rows: &[common::mau_excel::Dong], o: &Wb) -> Ca {
        Self::voi_he(rows, o, Arc::new(HeThongThat))
    }

    fn voi_he(rows: &[common::mau_excel::Dong], o: &Wb, he: Arc<dyn HeThong>) -> Ca {
        let t = tempfile::tempdir().unwrap();
        let paths = Paths::tai(t.path(), Some(t.path().join("data")), Some(t.path().join("outputs")));
        let app = AppState::moi(paths, he, db::open_db(Path::new(":memory:")).unwrap());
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

/// Bảng route: 54 route Product Planner + 25 route `flow_*` của FlowDeck + 19 route `autozalo_*`, không trùng; mọi
/// route "chỉ tại máy" có trong bảng. (Route ↔ `api.ts` của hai giao diện: `quet_nguon.rs`.)
#[test]
fn bang_route_khong_trung_va_du_route_tai_may() {
    let rs: Vec<&str> = api::routes().iter().map(|(t, _)| *t).collect();
    let flow = rs.iter().filter(|t| t.starts_with("flow_")).count();
    let az = rs.iter().filter(|t| t.starts_with("autozalo_")).count();
    assert_eq!((rs.len() - flow - az, flow, az), (54, 25, 19), "(route Product Planner, route FlowDeck, route AutoZalo)");
    let khac: std::collections::BTreeSet<&str> = rs.iter().copied().collect();
    assert_eq!(khac.len(), rs.len(), "route trùng tên");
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
fn test_route_nhan_sl() {
    let (r, code) = ca_tra().goi("lookup_many", json!({"models": ["TGM1NE-160L"], "sl": ["4"]}));
    assert_eq!(code, 200, "{r}");
    assert_eq!(r["rows"][0]["sl"].as_f64(), Some(4.0));
}

#[test]
fn test_route_sl_lech_do_dai_bao_loi() {
    let (r, _) = ca_tra().goi("lookup_many", json!({"models": ["A", "B"], "sl": ["1"]}));
    assert_eq!(r["error"], "sl phải có cùng số phần tử với models");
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
    let he = common::HeThongGia { windows: false, ..common::HeThongGia::moi() };
    let ca = Ca::voi_he(&[sku("TG-001", &[])], &Wb::default(), Arc::new(he));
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

// --- TestApiViec: chín route todo_* và khoá `todo` của overview, qua api như HTTP thật ----

/// Cố tình xa đồng hồ thật: route nào quên dùng `he.hom_nay()` sẽ tính nhóm sai.
fn viec() -> (tempfile::TempDir, Arc<AppState>) {
    let t = tempfile::tempdir().unwrap();
    let conn = db::open_db(&t.path().join("t.db")).unwrap();
    assert_eq!(todo::attach(&conn, &t.path().join("todo.db"), None)["ok"], true);
    let he = common::he_thong_gia::HeThongGia::moi();
    he.dat_gio(chrono::NaiveDate::from_ymd_opt(2031, 3, 15).unwrap().and_hms_opt(9, 0, 0).unwrap());
    let paths = Paths::tai(t.path(), Some(t.path().to_path_buf()), Some(t.path().join("outputs")));
    (t, AppState::moi(paths, Arc::new(he), conn))
}

fn goi_ma(app: &AppState, ten: &str, p: Value, ma: u16) -> Value {
    let (r, code) = app.goi(ten, &p);
    assert_eq!(code, ma, "{ten}: {r}");
    r
}

fn tao(app: &AppState, data: Value) -> Value {
    goi_ma(app, "todo_save", json!({"task": data}), 200)["task"].clone()
}

#[test]
fn test_chin_route_deu_co_trong_bang() {
    let ten: Vec<&str> = api::routes().iter().map(|(t, _)| *t).collect();
    for r in ["todo_list", "todo_get", "todo_save", "todo_delete", "todo_log_add", "todo_log_edit", "todo_log_delete",
              "todo_for_sku", "todo_summary"] {
        assert!(ten.contains(&r), "{r}");
    }
}

#[test]
fn test_vong_doi_mot_viec_qua_api() {
    let (_t, app) = viec();
    let t = tao(&app, json!({"title": "Chụp ảnh ATS", "due_date": "2031-03-14"}));
    assert_eq!((t["group"].clone(), t["days"].clone()), (json!("overdue"), json!(1))); // `today` do api truyền vào
    let res = goi_ma(&app, "todo_get", json!({"id": t["id"]}), 200);
    assert_eq!(res.as_object().unwrap().keys().collect::<Vec<_>>(), ["task", "logs"]);
    assert_eq!((res["task"]["group"].clone(), res["task"]["days"].clone()), (json!("overdue"), json!(1)));
    assert_eq!(res["logs"], json!([]));
    let log = goi_ma(&app, "todo_log_add", json!({"task_id": t["id"], "text": "Đã gọi hãng"}), 200);
    assert_eq!(log.as_object().unwrap().keys().collect::<Vec<_>>(), ["log", "task"]);
    assert_eq!(log["task"]["log_count"], 1);
    assert_eq!(log["task"]["group"], "overdue");
    let sua = goi_ma(&app, "todo_log_edit", json!({"id": log["log"]["id"], "text": "Đã gọi hãng lần 2"}), 200);
    assert_eq!(sua["log"]["text"], "Đã gọi hãng lần 2");
    assert!(sua["log"]["edited_at"].as_str().is_some_and(|s| !s.is_empty()));
    assert_eq!(sua["task"]["group"], "overdue");
    let xoa = goi_ma(&app, "todo_log_delete", json!({"id": log["log"]["id"]}), 200);
    assert_eq!(xoa["task"]["log_count"], 0);
    assert_eq!(xoa["task"]["group"], "overdue");
    assert_eq!(goi_ma(&app, "todo_delete", json!({"id": t["id"]}), 200), json!({"ok": true}));
    goi_ma(&app, "todo_get", json!({"id": t["id"]}), 400);
}

#[test]
fn test_list_bao_ket_qua_nhap_mot_lan() {
    let (t, app) = viec();
    let f = t.path().join("TodoList.txt");
    std::fs::write(&f, "-A | Tiến độ: chưa có\ndòng lạc\n").unwrap();
    let kq = app.run_locked(|c| todo::attach(c, &t.path().join("todo.db"), Some(&f)));
    assert_eq!(kq["ok"], true);
    assert_eq!(goi_ma(&app, "todo_list", json!({}), 200)["import_note"], json!({"imported": 1, "skipped": 1}));
    assert!(goi_ma(&app, "todo_list", json!({}), 200)["import_note"].is_null());
}

#[test]
fn test_list_loc_va_tong() {
    let (_t, app) = viec();
    let a = tao(&app, json!({"title": "Alpha đàm phán", "due_date": "2031-03-01", "priority": "high"}));
    tao(&app, json!({"title": "Beta"}));
    tao(&app, json!({"title": "Gamma xong", "status": "done"}));
    let res = goi_ma(&app, "todo_list", json!({"status": "open", "order": "default"}), 200);
    assert_eq!(res.as_object().unwrap().keys().collect::<Vec<_>>(), ["items", "total", "summary", "import_note"]);
    let ten: Vec<&str> = res["items"].as_array().unwrap().iter().map(|x| x["title"].as_str().unwrap()).collect();
    assert_eq!(ten, ["Alpha đàm phán", "Beta"]);
    assert_eq!(res["items"][0]["group"], "overdue");
    assert_eq!(goi_ma(&app, "todo_list", json!({"status": "all"}), 200)["total"], 3);
    assert_eq!(goi_ma(&app, "todo_list", json!({"status": "done"}), 200)["total"], 1);
    let q = goi_ma(&app, "todo_list", json!({"q": "dam phan"}), 200);
    assert_eq!(q["items"].as_array().unwrap().iter().map(|x| x["id"].clone()).collect::<Vec<_>>(), [a["id"].clone()]);
    assert_eq!(goi_ma(&app, "todo_list", json!({"group": "need"}), 200)["total"], 1);
    // Bộ lọc rỗng/None từ client không được thành lỗi.
    assert_eq!(goi_ma(&app, "todo_list", json!({"priority": null, "group": "", "q": ""}), 200)["total"], 2);
    assert_eq!(goi_ma(&app, "todo_list", json!({}), 200)["total"], 2);
}

#[test]
fn test_list_loc_sai_tra_400() {
    let (_t, app) = viec();
    goi_ma(&app, "todo_list", json!({"status": "xong"}), 400);
    goi_ma(&app, "todo_list", json!({"order": "ngẫu nhiên"}), 400);
}

#[test]
fn test_save_ten_rong_tra_400() {
    let (_t, app) = viec();
    let res = goi_ma(&app, "todo_save", json!({"task": {"title": "  "}}), 400);
    assert!(res["error"].as_str().unwrap().contains("Tên"));
}

#[test]
fn test_save_thieu_task_tra_400() {
    let (_t, app) = viec();
    goi_ma(&app, "todo_save", json!({}), 400);
}

#[test]
fn test_save_xung_dot_tra_400_kem_ban_hien_tai() {
    let (_t, app) = viec();
    let t = tao(&app, json!({"title": "Bản đầu"}));
    let moi = goi_ma(&app, "todo_save", json!({"task": {"id": t["id"], "updated_at": t["updated_at"], "title": "Bản hai"}}), 200)["task"].clone();
    let res = goi_ma(&app, "todo_save", json!({"task": {"id": t["id"], "updated_at": t["updated_at"], "title": "Bản ba"}}), 400);
    assert_eq!(res["error"], "Việc vừa được sửa ở nơi khác");
    assert_eq!(res["task"]["title"], "Bản hai");
    assert_eq!(res["task"]["updated_at"], moi["updated_at"]);
}

#[test]
fn test_log_rong_va_thieu_id_tra_400() {
    let (_t, app) = viec();
    let t = tao(&app, json!({"title": "A"}));
    goi_ma(&app, "todo_log_add", json!({"task_id": t["id"], "text": "  "}), 400);
    let thieu = goi_ma(&app, "todo_log_add", json!({"task_id": t["id"]}), 400);
    assert!(thieu["error"].as_str().unwrap().contains("Dòng nhật ký")); // không phải "Thiếu tham số 'text'"
    goi_ma(&app, "todo_log_add", json!({"text": "x"}), 400);
    goi_ma(&app, "todo_log_edit", json!({"id": 424242, "text": "x"}), 400);
    goi_ma(&app, "todo_log_delete", json!({"id": 424242}), 400);
}

#[test]
fn test_for_sku_va_summary() {
    let (_t, app) = viec();
    let a = app.run_locked(|c| {
        c.execute("INSERT INTO products(model_norm, model, created_at, updated_at) \
                   VALUES ('AAA1', 'AAA-1', '2026-01-01T00:00:00', '2026-01-01T00:00:00')", []).unwrap();
        c.last_insert_rowid()
    });
    let x = tao(&app, json!({"title": "Có mã", "sku_ids": [a], "due_date": "2031-03-15"}));
    tao(&app, json!({"title": "Mã đã xong", "sku_ids": [a], "status": "done"}));
    tao(&app, json!({"title": "Không mã"}));
    let res = goi_ma(&app, "todo_for_sku", json!({"sku_id": a}), 200);
    assert_eq!(res.as_object().unwrap().keys().collect::<Vec<_>>(), ["items"]);
    assert_eq!(res["items"].as_array().unwrap().iter().map(|t| t["id"].clone()).collect::<Vec<_>>(), [x["id"].clone()]);
    assert_eq!(res["items"][0]["skus"][0]["model"], "AAA-1");
    assert_eq!(res["items"][0]["group"], "due");
    goi_ma(&app, "todo_for_sku", json!({}), 400);
    // Việc không ngày có touched_at theo đồng hồ thật, cách "hôm nay" giả 2031 cả năm → stale.
    assert_eq!(goi_ma(&app, "todo_summary", json!({}), 200),
               json!({"overdue": 0, "due": 1, "soon": 0, "stale": 1, "need": 1, "open": 2}));
}

#[test]
fn test_chua_attach_thi_moi_route_tra_400_noi_ten_todo_db() {
    let t = tempfile::tempdir().unwrap();
    let paths = Paths::tai(t.path(), Some(t.path().to_path_buf()), None);
    let app = AppState::moi(paths, Arc::new(HeThongThat), db::open_db(Path::new(":memory:")).unwrap());
    *app.todo_path.lock().unwrap() = Some(t.path().join("todo-loi.db"));
    for (ten, p) in [("todo_list", json!({})), ("todo_get", json!({"id": 1})), ("todo_save", json!({"task": {"title": "x"}})),
                     ("todo_delete", json!({"id": 1})), ("todo_log_add", json!({"task_id": 1, "text": "x"})),
                     ("todo_log_edit", json!({"id": 1, "text": "x"})), ("todo_log_delete", json!({"id": 1})),
                     ("todo_for_sku", json!({"sku_id": 1})), ("todo_summary", json!({}))] {
        let (r, code) = app.goi(ten, &p);
        assert_eq!(code, 400, "{ten}: {r}");
        let e = r["error"].as_str().unwrap();
        assert!(e.contains("todo.db") && e.contains("todo-loi.db"), "{ten}: {e}");
    }
}

#[test]
fn test_overview_co_khoa_todo() {
    let (_t, app) = viec();
    tao(&app, json!({"title": "A", "due_date": "2031-03-01"}));
    tao(&app, json!({"title": "B"}));
    let res = goi_ma(&app, "overview", json!({}), 200);
    assert_eq!(res["todo"], json!({"overdue": 1, "due": 0, "soon": 0, "stale": 1, "need": 1, "open": 2}));
    // Phần còn lại của Tổng quan vẫn nguyên.
    for k in ["totals", "brands", "stock", "statuses", "duplicates"] {
        assert!(res.get(k).is_some(), "{k}");
    }
}

#[test]
fn test_overview_todo_none_khi_khong_attach() {
    let t = tempfile::tempdir().unwrap();
    let app = AppState::moi(Paths::tai(t.path(), None, None), Arc::new(HeThongThat), db::open_db(Path::new(":memory:")).unwrap());
    let res = goi_ma(&app, "overview", json!({}), 200);
    assert!(res["todo"].is_null());
    assert!(res.get("totals").is_some());
}

/// Bản Python vá `todo.summary` ném DatabaseError; ở đây làm hỏng thật một cột mà
/// summary đọc (todo.tasks vẫn đọc được nên available() vẫn đúng).
#[test]
fn test_overview_khong_vo_khi_tom_tat_viec_loi() {
    let (_t, app) = viec();
    tao(&app, json!({"title": "A"}));
    app.run_locked(|c| c.execute_batch("ALTER TABLE todo.tasks RENAME COLUMN touched_at TO cham").unwrap());
    let res = goi_ma(&app, "overview", json!({}), 200);
    assert!(res["todo"].is_null());
    assert!(res.get("totals").is_some());
}
