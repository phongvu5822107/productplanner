//! Khung Đặt hàng — port tests/test_dat_hang_tinh.py, tests/test_dat_hang_kho.py và các ca
//! không Xuất của tests/test_dat_hang_api.py; thêm golden `tach_dong` (NBSP, CRLF, tab cuối
//! dòng, mã NFD, "1,478", "10 cái").
mod common;

use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::thread;

use chrono::NaiveDate;
use common::he_thong_gia::HeThongGia;
use common::http::post;
use common::mau_excel::{BASIC_HEADERS, Dong, Wb, cot, make_workbook, so, sku};
use productplanner::api::AppState;
use productplanner::clone::{self, CloneOpts};
use productplanner::dat_hang::{kho, tinh};
use productplanner::he_thong::HeThongThat;
use productplanner::paths::Paths;
use productplanner::{db, server, ui_settings};
use rusqlite::Connection;
use serde_json::{Map, Value, json};

fn hdr() -> Vec<(u32, String)> {
    let mut h = cot(&BASIC_HEADERS);
    h.extend(cot(&[(56, "SO T7"), (57, "SO T8"), (58, "SO T9"), (60, "Tổng tồn kho"), (61, "Hàng đang về")]));
    h
}

fn ngay() -> NaiveDate {
    NaiveDate::from_ymd_opt(2026, 10, 20).unwrap()
}

fn clone_vao(conn: &Connection, xlsx: &Path, rows: &[Dong], headers: Vec<(u32, String)>, stock: Option<Vec<(&str, f64)>>) {
    let wb = Wb {
        headers: Some(headers),
        stock_rows: stock.map(|v| v.into_iter().map(|(m, n)| (m.to_string(), so(n))).collect()),
        ..Default::default()
    };
    make_workbook(xlsx, rows, &wb);
    clone::run(conn, &HeThongThat, &CloneOpts { source_path: Some(xlsx.to_path_buf()), trigger: "test".into(), force: true,
                                                ..Default::default() }).unwrap();
}

/// So số không phân biệt int/float (Python `10 == 10.0`).
fn so_bang(v: &Value, x: f64) -> bool {
    v.as_f64() == Some(x)
}

// --- TestTachDong ------------------------------------------------------------------------------

fn tom(dong: &[tinh::Dong]) -> Vec<(i64, String, f64)> {
    dong.iter().map(|d| (d.stt, d.ma.clone(), d.sl)).collect()
}

#[test]
fn test_tab_va_so_cuoi_dong() {
    let (dong, loi) = tinh::tach_dong("TGB1N-63 2P C63\t1475\nTGR1-18 12-18A 20\nX\t1,478\n\n");
    assert!(loi.is_empty(), "{loi:?}");
    assert_eq!(tom(&dong), [(1, "TGB1N-63 2P C63".into(), 1475.0), (2, "TGR1-18 12-18A".into(), 20.0), (3, "X".into(), 1478.0)]);
}

#[test]
fn test_sl_khong_hop_le_bao_loi_bo_dong() {
    let (dong, loi) = tinh::tach_dong("Y 0\nchỉ chữ\nSZB0-10\nZ\t5");
    // Chữ cuối không giống số → cả dòng là mã, SL 1; "0" giống số mà ≤ 0 → lỗi.
    assert_eq!(tom(&dong), [(2, "chỉ chữ".into(), 1.0), (3, "SZB0-10".into(), 1.0), (4, "Z".into(), 5.0)]);
    assert_eq!(loi.len(), 1, "{loi:?}");
    assert!(loi[0].starts_with("Dòng 1:"), "{}", loi[0]);
}

/// Khung nhập là bảng Model · SL: mỗi dòng gửi lên đúng dạng "model\tsl".
#[test]
fn test_thieu_model_bao_thieu_ma_khong_doc_sl_thanh_ma() {
    let (dong, loi) = tinh::tach_dong("\t20\nA\t\n\t\nB\t5");
    // "\t" một mình là dòng trống: bỏ qua, không tính số thứ tự. "A\t" (ô SL trống) → SL 1.
    assert_eq!(tom(&dong), [(2, "A".into(), 1.0), (3, "B".into(), 5.0)]);
    assert_eq!(loi, ["Dòng 1: thiếu mã — \"20\""]);
}

/// Review gửi "mã\t" cho dòng để trống SL; dán tay chỉ có mã (kể cả mã có dấu cách) → SL 1.
#[test]
fn test_chi_ma_la_sl_1() {
    let (dong, loi) = tinh::tach_dong("SZB0-10\nTGM1NE-160L/3300 160A\nA\t\nB\t \t");
    assert!(loi.is_empty(), "{loi:?}");
    assert_eq!(tom(&dong), [(1, "SZB0-10".into(), 1.0), (2, "TGM1NE-160L/3300 160A".into(), 1.0), (3, "A".into(), 1.0),
                            (4, "B".into(), 1.0)]);
}

/// Chữ cuối GIỐNG SỐ mà không phải SL hợp lệ (0, âm, 1e3, cả dòng là số) → vẫn báo lỗi, không thành mã.
#[test]
fn test_chu_cuoi_giong_so_van_loi() {
    let (dong, loi) = tinh::tach_dong("Y 0\nB -5\nC 1e3\n4");
    assert!(dong.is_empty(), "{:?}", tom(&dong));
    assert_eq!(loi.len(), 4, "{loi:?}");
    for (i, l) in loi.iter().enumerate() {
        assert!(l.starts_with(&format!("Dòng {}: thiếu số lượng hợp lệ", i + 1)), "{l}");
    }
}

/// Dán cả dòng tiêu đề Excel: ô SL có chữ → lỗi dòng 1, không thành mã "Model".
#[test]
fn tieu_de_excel_la_loi_dong_1() {
    let (dong, loi) = tinh::tach_dong("Model\tSL\nA\t5");
    assert_eq!(tom(&dong), [(2, "A".into(), 5.0)]);
    assert_eq!(loi.len(), 1, "{loi:?}");
    assert!(loi[0].starts_with("Dòng 1:"), "{}", loi[0]);
}

#[test]
fn tach_dong_nbsp_crlf_nfd() {
    let g: Value = serde_json::from_str(include_str!("fixtures/tach_golden.json")).unwrap();
    for ca in g.as_array().unwrap() {
        let (dong, loi) = tinh::tach_dong(ca["text"].as_str().unwrap());
        let dong: Vec<Value> = dong.iter().map(tinh::Dong::json).collect();
        assert_eq!(Value::Array(dong), ca["dong"], "{:?}", ca["text"]);
        assert_eq!(json!(loi), ca["loi"], "{:?}", ca["text"]);
    }
}

// --- TestThang ---------------------------------------------------------------------------------

#[test]
fn test_thang_ban_va_plan() {
    assert_eq!(tinh::thang_ban(ngay()), [9, 8, 7]);
    assert_eq!(tinh::thang_ban(NaiveDate::from_ymd_opt(2027, 2, 5).unwrap()), [1, 12, 11]);
    assert_eq!(tinh::thang_plan_mac_dinh(ngay()), 11);
    assert_eq!(tinh::thang_plan_mac_dinh(NaiveDate::from_ymd_opt(2026, 12, 3).unwrap()), 1);
}

// --- TestReview (tinh) -------------------------------------------------------------------------

struct CaReview {
    t: tempfile::TempDir,
    conn: Connection,
    rows: Vec<Dong>,
}

impl CaReview {
    fn moi() -> CaReview {
        let t = tempfile::tempdir().unwrap();
        let conn = db::open_db(&t.path().join("pp.db")).unwrap();
        let rows = vec![
            sku("A", &[("Tổng tồn kho", so(10.0)), ("Hàng đang về", so(5.0))]),
            sku("B", &[("SO T7", so(2.0)), ("SO T8", so(3.0))]),
            sku("C", &[("SO T7", so(3.0)), ("SO T8", so(3.0)), ("SO T9", so(3.0))]),
            sku("TGM1N-1250M/3300 1000A(small volumn)", &[]),
            sku("TGR1-18 12-18", &[]),
            sku("D", &[("Tổng tồn kho", so(1.0))]),
        ];
        clone_vao(&conn, &t.path().join("m.xlsx"), &rows, hdr(), Some(vec![("A", 3.0)]));
        CaReview { t, conn, rows }
    }

    fn review(&self, text: &str, chon: Option<Value>) -> Map<String, Value> {
        let (dong, loi) = tinh::tach_dong(text);
        assert!(loi.is_empty(), "{loi:?}");
        let chon = chon.map(|c| c.as_object().unwrap().clone());
        tinh::review(&self.conn, &dong, ngay(), 11, chon.as_ref()).unwrap()
    }

    fn sku_id(&self, model: &str) -> i64 {
        self.conn.query_row("SELECT sku_id FROM products WHERE model=?", [model], |r| r.get(0)).unwrap()
    }
}

#[test]
fn test_bao_hanh_lam_tron_len() {
    for (plan, bh) in [(1.0, 1), (5.0, 1), (10.0, 1), (11.0, 2), (20.0, 2), (12.5, 2), (0.5, 1), (100.0, 10)] {
        assert_eq!(tinh::bao_hanh(plan), bh, "plan {plan}");
    }
}

/// Mức cần = Plan + 10% bảo hành (làm tròn lên); A khả dụng 12, D khả dụng 1.
#[test]
fn test_muc_can_va_den_theo_bao_hanh() {
    let c = CaReview::moi();
    for (text, den, bh, can, dat) in [("A\t10", "du", 1, 11.0, 0.0), ("A\t11", "thieu", 2, 13.0, 1.0),
                                      ("A\t20", "thieu", 2, 22.0, 10.0), ("D\t1", "thieu", 1, 2.0, 1.0),
                                      ("XYZ\t8", "moi", 1, 9.0, 9.0), ("A", "du", 1, 2.0, 0.0)] {
        let r = c.review(text, None);
        let d = &r["dong"][0];
        assert_eq!((d["den"].clone(), d["bao_hanh"].clone()), (json!(den), json!(bh)), "{text}: {d}");
        assert!(so_bang(&d["muc_can"], can) && so_bang(&d["sl_dat"], dat), "{text}: {d}");
    }
}

/// Biên: khả dụng đúng bằng mức cần là Đủ (E tồn 11; Plan 10 + bảo hành 1 = 11).
#[test]
fn test_kha_dung_bang_muc_can_la_du() {
    let c = CaReview::moi();
    let mut rows = c.rows.clone();
    rows.push(sku("E", &[("Tổng tồn kho", so(11.0))]));
    clone_vao(&c.conn, &c.t.path().join("m.xlsx"), &rows, hdr(), Some(vec![("A", 3.0)]));
    let r = c.review("E\t10", None);
    let d = &r["dong"][0];
    assert!(so_bang(&d["kha_dung"], 11.0) && so_bang(&d["muc_can"], 11.0), "{d}");
    assert_eq!(d["den"], "du");
    assert!(so_bang(&d["sl_dat"], 0.0));
}

#[test]
fn test_du_khi_kha_dung_du_muc_can() {
    let c = CaReview::moi();
    let r = c.review("A\t10", None);
    let d = &r["dong"][0];
    for (k, x) in [("ton", 10.0), ("dang_ve", 5.0), ("giu", 3.0), ("kha_dung", 12.0)] {
        assert!(so_bang(&d[k], x), "{k}: {}", d[k]);
    }
    assert_eq!(d["den"], "du");
    assert!(so_bang(&d["sl_dat"], 0.0));
    assert_eq!(r["thang_ban"], json!([9, 8, 7]));
    assert_eq!(r["co_dang_ve"], true);
    assert_eq!(r["co_giu"], true);
}

#[test]
fn test_thieu_sl_dat_la_phan_thieu_va_plan_cao() {
    let c = CaReview::moi();
    let r = c.review("A\t20\nB\t20\nC\t9", None);
    let (a, b, cc) = (&r["dong"][0], &r["dong"][1], &r["dong"][2]);
    assert_eq!(a["den"], "thieu");
    assert!(so_bang(&a["sl_dat"], 10.0), "{a}"); // 20 + bảo hành 2 − khả dụng 12
    assert!(b["ban"][0].is_null() && so_bang(&b["ban"][1], 3.0) && so_bang(&b["ban"][2], 2.0), "{}", b["ban"]);
    assert_eq!(b["bq3"], 3); // ROUNDUP(AVERAGE(3,2)) như mẫu
    assert_eq!(b["plan_cao"], true); // 20 > 3 × 3
    assert_eq!(cc["bq3"], 3);
    assert_eq!(cc["plan_cao"], false); // 9 không > 9
    assert_eq!(r["dem"], json!({"du": 0, "thieu": 3, "moi": 0, "gop": 0}));
}

#[test]
fn test_ma_viet_khac_khop_va_gop_dong_trung() {
    let c = CaReview::moi();
    let r = c.review("TGM1N-1250M/3300 1000A (Small volumn)\t10\nA\t1\nA\t2", None);
    assert_eq!(r["dong"][0]["model"], "TGM1N-1250M/3300 1000A(small volumn)");
    let a = &r["dong"][1];
    assert!(so_bang(&a["plan"], 3.0));
    assert_eq!((a["gop"].clone(), a["stt_nhap"].clone()), (json!(2), json!([2, 3])));
    assert_eq!(r["dem"]["gop"], 1);
}

#[test]
fn test_ma_moi_co_goi_y_va_chon_thi_gop() {
    let c = CaReview::moi();
    let r = c.review("TGR1-18 12-18A\t20\nTGR1-18 12-18\t5", None);
    let moi = &r["dong"][0];
    assert_eq!((moi["den"].clone(), moi["sku_id"].clone()), (json!("moi"), Value::Null));
    assert!(moi["khoa"].as_str().unwrap().starts_with("moi:"));
    let goi_y: Vec<&str> = moi["goi_y"].as_array().unwrap().iter().map(|g| g["model"].as_str().unwrap()).collect();
    assert!(goi_y.contains(&"TGR1-18 12-18"), "{goi_y:?}");
    let r2 = c.review("TGR1-18 12-18A\t20\nTGR1-18 12-18\t5", Some(json!({"1": c.sku_id("TGR1-18 12-18")})));
    assert_eq!(r2["dong"].as_array().unwrap().len(), 1);
    let d = &r2["dong"][0];
    assert!(so_bang(&d["plan"], 25.0));
    assert_eq!((d["ma_nhap"].clone(), d["gop"].clone()), (json!("TGR1-18 12-18A / TGR1-18 12-18"), json!(2)));
}

#[test]
fn test_ma_da_roi_master_la_moi() {
    let c = CaReview::moi();
    clone_vao(&c.conn, &c.t.path().join("m.xlsx"), &c.rows[..c.rows.len() - 1], hdr(), Some(vec![]));
    let r = c.review("D\t4", None);
    let d = &r["dong"][0];
    assert_eq!((d["den"].clone(), d["roi_master"].clone()), (json!("moi"), json!(true)));
    assert!(so_bang(&d["sl_dat"], 5.0), "{d}"); // mã mới: Plan 4 + bảo hành 1
}

#[test]
fn test_master_khong_co_cot_dang_ve() {
    let c = CaReview::moi();
    clone_vao(&c.conn, &c.t.path().join("m.xlsx"), &[sku("A", &[])], cot(&BASIC_HEADERS), None);
    let r = c.review("A\t1", None);
    assert_eq!(r["co_dang_ve"], false);
    assert_eq!(r["co_giu"], false);
    assert!(so_bang(&r["dong"][0]["kha_dung"], 0.0));
}

// --- TestKho ----------------------------------------------------------------------------------

fn dong_kho(sku_id: i64, sl_dat: f64, trong_phieu: i64, den: &str) -> Map<String, Value> {
    json!({"stt": 1, "ma_nhap": format!("M{sku_id}"), "sku_id": sku_id, "plan": 10, "ton": 1, "dang_ve": 0, "giu": 0,
           "kha_dung": 1, "ban": [1, 2, null], "den": den, "sl_dat": sl_dat, "trong_phieu": trong_phieu,
           "ly_do": "Theo sale plan tháng 11"}).as_object().unwrap().clone()
}

fn meta(ngay: &str, files: [Option<&str>; 3]) -> Map<String, Value> {
    json!({"ngay_phieu": ngay, "thang_plan": 11, "nguoi_de_nghi": "Phong", "so_dong": 2, "so_du": 0, "so_thieu": 2,
           "so_moi": 0, "files": {"trinh_chieu": files[0], "trinh_ky": files[1], "check_erp": files[2]}})
        .as_object().unwrap().clone()
}

const F0: [Option<&str>; 3] = [Some("a.xlsx"), Some("b.xlsx"), None];

struct CaKho {
    t: tempfile::TempDir,
    conn: Connection,
    dh: PathBuf,
}

fn ca_kho() -> CaKho {
    let t = tempfile::tempdir().unwrap();
    let conn = db::open_db(&t.path().join("pp.db")).unwrap();
    let dh = t.path().join("dat_hang.db");
    CaKho { t, conn, dh }
}

fn ids(ls: &[Value]) -> Vec<i64> {
    ls.iter().map(|x| x["id"].as_i64().unwrap()).collect()
}

#[test]
fn test_attach_hai_lan_khong_mat_du_lieu() {
    let c = ca_kho();
    assert_eq!(Value::Object(kho::attach(&c.conn, &c.dh)), json!({"ok": true}));
    assert!(kho::available(&c.conn));
    kho::luu_lan(&c.conn, &meta("2026-10-15", F0), &[dong_kho(1, 5.0, 1, "thieu")]).unwrap();
    assert_eq!(Value::Object(kho::attach(&c.conn, &c.dh)), json!({"ok": true}));
    assert_eq!(kho::lich_su(&c.conn, 10).unwrap().len(), 1);
    assert_eq!(kho::duong_dan(c.t.path(), Some(&c.dh)), c.dh.to_string_lossy());
    assert_eq!(kho::duong_dan(c.t.path(), None), c.t.path().join("dat_hang.db").to_string_lossy());
}

#[test]
fn test_lich_su_moi_nhat_truoc_kem_file() {
    let c = ca_kho();
    kho::attach(&c.conn, &c.dh);
    let a = kho::luu_lan(&c.conn, &meta("2026-10-15", F0), &[dong_kho(1, 5.0, 1, "thieu")]).unwrap();
    let b = kho::luu_lan(&c.conn, &meta("2026-10-20", [Some("x.xlsx"), Some("y.xlsx"), Some("c.xlsx")]),
                         &[dong_kho(1, 7.0, 1, "thieu")]).unwrap();
    let ls = kho::lich_su(&c.conn, 10).unwrap();
    assert_eq!(ids(&ls), [b, a]);
    assert_eq!(ls[0]["files"], json!({"trinh_chieu": "x.xlsx", "trinh_ky": "y.xlsx", "check_erp": "c.xlsx"}));
    assert_eq!(ls[0]["thang_plan"], 11);
}

#[test]
fn test_dat_lan_truoc_lay_dong_trong_phieu_gan_nhat() {
    let c = ca_kho();
    kho::attach(&c.conn, &c.dh);
    kho::luu_lan(&c.conn, &meta("2026-10-15", F0), &[dong_kho(1, 5.0, 1, "thieu"), dong_kho(2, 9.0, 1, "thieu")]).unwrap();
    kho::luu_lan(&c.conn, &meta("2026-10-20", F0), &[dong_kho(1, 0.0, 0, "du")]).unwrap();
    assert_eq!(Value::Object(kho::dat_lan_truoc(&c.conn, &[json!(1), json!(2), json!(3)]).unwrap()),
               json!({"1": {"sl": 5.0, "ngay": "2026-10-15"}, "2": {"sl": 9.0, "ngay": "2026-10-15"}}));
}

#[test]
fn test_xoa_lan_xoa_ca_dong_va_dat_lan_truoc() {
    let c = ca_kho();
    kho::attach(&c.conn, &c.dh);
    let a = kho::luu_lan(&c.conn, &meta("2026-10-15", F0), &[dong_kho(1, 5.0, 1, "thieu"), dong_kho(2, 9.0, 1, "thieu")]).unwrap();
    let b = kho::luu_lan(&c.conn, &meta("2026-10-20", F0), &[dong_kho(1, 7.0, 1, "thieu")]).unwrap();
    assert_eq!(kho::xoa_lan(&c.conn, Some(&[b])).unwrap(), 1);
    assert_eq!(ids(&kho::lich_su(&c.conn, 10).unwrap()), [a]);
    let dem = |sql: &str| c.conn.query_row(sql, [], |r| r.get::<_, i64>(0)).unwrap();
    assert_eq!(dem(&format!("SELECT COUNT(*) FROM dh.dong WHERE lan_id = {b}")), 0);
    assert_eq!(Value::Object(kho::dat_lan_truoc(&c.conn, &[json!(1)]).unwrap()), json!({"1": {"sl": 5.0, "ngay": "2026-10-15"}}));
    assert_eq!(kho::xoa_lan(&c.conn, Some(&[b])).unwrap(), 0);
    assert_eq!(kho::xoa_lan(&c.conn, None).unwrap(), 1);
    assert!(kho::lich_su(&c.conn, 10).unwrap().is_empty());
    assert_eq!(dem("SELECT COUNT(*) FROM dh.dong"), 0);
}

#[test]
fn test_file_hong_bao_loi() {
    let c = ca_kho();
    std::fs::write(&c.dh, "khong phai sqlite".repeat(100)).unwrap();
    assert!(kho::attach(&c.conn, &c.dh).contains_key("error"));
    assert!(!kho::available(&c.conn));
}

#[test]
fn test_server_build_attach_canh_db() {
    let c = ca_kho();
    let h = Arc::new(server::build(0, Paths::tai(c.t.path(), Some(c.t.path().to_path_buf()), None), Arc::new(HeThongThat), false).unwrap());
    let h2 = h.clone();
    thread::spawn(move || server::run(&h2));
    assert!(h.app.run_locked(kho::available));
    assert!(c.t.path().join("dat_hang.db").exists());
    server::stop(&h);
}

// --- test_dat_hang_api.py: TestReview, mở file, setting, chỉ tại máy ---------------------------

/// A: khả dụng 10 + 5 − 3 = 12 < 20 → Thiếu, đặt 8. D: khả dụng 1 ≥ 1 → Đủ.
const TEXT: &str = "A\t20\nD 1\nx-moi 2\nX-MOI 3\nY 0";

struct Nen {
    _t: tempfile::TempDir,
    app: Arc<AppState>,
}

fn nen() -> Nen {
    let t = tempfile::tempdir().unwrap();
    let conn = db::open_db(&t.path().join("pp.db")).unwrap();
    kho::attach(&conn, &t.path().join("dat_hang.db"));
    let rows = vec![sku("A", &[("Tổng tồn kho", so(10.0)), ("Hàng đang về", so(5.0)), ("SO T9", so(4.0))]),
                    // D khả dụng 2 = Plan 1 + bảo hành 1: "D 1" là dòng Đủ (đúng biên ≥).
                    sku("D", &[("Tổng tồn kho", so(2.0))]), sku("TGR1-18 12-18", &[])];
    clone_vao(&conn, &t.path().join("m.xlsx"), &rows, hdr(), Some(vec![("A", 3.0)]));
    let he = HeThongGia::moi();
    he.dat_gio(ngay().and_hms_opt(9, 0, 0).unwrap());
    let paths = Paths::tai(t.path(), Some(t.path().to_path_buf()), Some(t.path().join("out")));
    let app = AppState::moi(paths, Arc::new(he), conn);
    Nen { _t: t, app }
}

impl Nen {
    fn goi(&self, ten: &str, p: Value) -> (Value, u16) {
        self.app.goi(ten, &p)
    }

    fn sku_id(&self, model: &str) -> i64 {
        self.app.run_locked(|c| c.query_row("SELECT sku_id FROM products WHERE model = ?", [model], |r| r.get(0)).unwrap())
    }
}

#[test]
fn test_den_loi_nhap_thang_plan_mac_dinh() {
    let n = nen();
    let (body, code) = n.goi("dat_hang_review", json!({"text": TEXT}));
    assert_eq!(code, 200, "{body}");
    assert_eq!(body["dem"], json!({"du": 1, "thieu": 1, "moi": 1, "gop": 1}));
    assert_eq!(body["thang_plan"], 11);
    assert_eq!(body["thang_ban"], json!([9, 8, 7]));
    assert_eq!(body["loi_nhap"].as_array().unwrap().len(), 1);
    assert!(body["loi_nhap"][0].as_str().unwrap().starts_with("Dòng 5:"));
    assert!(!body["cap_nhat_luc"].is_null());
    assert_eq!(body["dat_lan_truoc"], json!({}));
    let a = &body["dong"][0];
    assert_eq!(a["den"], "thieu");
    assert!(so_bang(&a["kha_dung"], 12.0) && so_bang(&a["sl_dat"], 10.0), "{a}"); // 20 + 2 − 12
}

#[test]
fn test_chon_goi_y_khoa_chuoi_tu_json() {
    let n = nen();
    let (body, _) = n.goi("dat_hang_review", json!({"text": "TGR1-18 12-18A 20", "chon": {"1": n.sku_id("TGR1-18 12-18")}}));
    assert_eq!(body["dong"][0]["model"], "TGR1-18 12-18");
}

#[test]
fn test_thang_plan_sai_bao_loi() {
    let n = nen();
    for t in [json!(0), json!(13), json!("abc"), json!(true)] {
        assert_eq!(n.goi("dat_hang_review", json!({"text": TEXT, "thang_plan": t})).1, 400, "{t}");
    }
}

#[test]
fn test_kho_hong_review_van_chay_lich_su_bao_loi() {
    let t = tempfile::tempdir().unwrap();
    let paths = Paths::tai(t.path(), Some(t.path().to_path_buf()), None);
    let app = AppState::moi(paths, Arc::new(HeThongThat), db::open_db(&t.path().join("khac.db")).unwrap());
    assert_eq!(app.goi("dat_hang_review", &json!({"text": "A 1"})).1, 200);
    let (body, code) = app.goi("dat_hang_lich_su", &json!({}));
    assert_eq!(code, 400);
    assert!(body["error"].as_str().unwrap().contains("dat_hang.db"));
}

#[test]
fn test_mo_file_ten_la_bi_chan() {
    let n = nen();
    for p in [json!({"file": "../pp.db"}), json!({"file": "DNMH_TrinhKy_261020.xlsx", "kieu": "la"})] {
        assert_eq!(n.goi("dat_hang_mo", p.clone()).1, 400, "{p}");
    }
}

#[test]
fn test_nguoi_de_nghi() {
    assert_eq!(ui_settings::validate("ui.dhNguoiDeNghi", &json!("  Phong ")).unwrap(), json!("Phong"));
    assert_eq!(ui_settings::validate("ui.dhNguoiDeNghi", &json!("x".repeat(60))).unwrap(), json!("x".repeat(60)));
    for v in [json!("x".repeat(61)), json!(5), Value::Null, json!(["a"])] {
        assert!(ui_settings::validate("ui.dhNguoiDeNghi", &v).is_err(), "{v}");
    }
    assert!(ui_settings::FRONTEND_KEYS.contains(&"ui.dhNguoiDeNghi"));
}

#[test]
fn test_bon_route_chi_tai_may() {
    let t = tempfile::tempdir().unwrap();
    let h = Arc::new(server::build(0, Paths::tai(t.path(), Some(t.path().to_path_buf()), None), Arc::new(HeThongThat), false).unwrap());
    let h2 = h.clone();
    thread::spawn(move || server::run(&h2));
    const ROUTES: [&str; 5] = ["dat_hang_review", "dat_hang_xuat", "dat_hang_lich_su", "dat_hang_mo", "dat_hang_xoa_lan"];
    for r in ROUTES {
        assert!(productplanner::api::LOCAL_DB.contains(&r), "{r}");
    }
    let ts = [("Host", "may-nha.tail1234.ts.net"), ("Origin", "https://may-nha.tail1234.ts.net"),
              ("X-Forwarded-Host", "may-nha.tail1234.ts.net"), ("X-Forwarded-Proto", "https")];
    for r in ROUTES {
        assert_eq!(post(h.addr, r, &json!({"text": "A 1"}), &ts).ma, 403, "{r}");
    }
    assert_eq!(post(h.addr, "dat_hang_lich_su", &json!({"text": "A 1"}), &[]).ma, 200);
    assert_eq!(post(h.addr, "dat_hang_review", &json!({"text": "A 1"}), &[]).ma, 200);
    server::stop(&h);
}
