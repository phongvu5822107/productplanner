//! Công tắc Tailscale — port tests/test_tailscale.py. Không chạy Tailscale thật: lệnh
//! `tailscale` đi qua HeThongGia với một bảng lệnh giả — mỗi lệnh (args) trả (mã thoát,
//! stdout, stderr) hoặc lỗi, đúng những gì chạy tiến trình làm ngoài đời.
mod common;

use std::collections::VecDeque;
use std::sync::Mutex;
use std::sync::atomic::AtomicBool;
use std::time::Duration;

use common::he_thong_gia::{HeThongGia, LanGoi};
use productplanner::he_thong::KetQuaLenh;
use productplanner::{api, server, tailscale};
use serde_json::{Value, json};

const DNS: &str = "may-nha.tail1234.ts.net.";
const URL: &str = "https://may-nha.tail1234.ts.net";

fn st(state: &str) -> String {
    json!({"BackendState": state, "Self": {"DNSName": DNS}}).to_string()
}

fn serve_on() -> String {
    json!({"TCP": {"443": {"HTTPS": true}},
           "Web": {"may-nha.tail1234.ts.net:443": {"Handlers": {"/": {"Proxy": "http://127.0.0.1:8760"}}}}}).to_string()
}

const SERVE_OFF: &str = "{}";

#[derive(Clone)]
enum Kq {
    Xong(i32, String, String),
    /// FileNotFoundError — không có lệnh `tailscale`.
    KhongCo,
    /// subprocess.TimeoutExpired kèm stdout đã đọc.
    HetGio(String),
    /// Ngoại lệ khác (RuntimeError("boom")).
    Loi,
}

fn ok(code: i32, out: &str, err: &str) -> Kq {
    Kq::Xong(code, out.to_string(), err.to_string())
}

const STATUS: &[&str] = &["status", "--json"];
const SERVE_ST: &[&str] = &["serve", "status", "--json"];
const SERVE_BG: &[&str] = &["serve", "--bg", "8760"];
const UP: &[&str] = &["up"];
const DOWN: &[&str] = &["down"];
const RESET: &[&str] = &["serve", "--https=443", "off"];

fn khong_chay() -> Kq {
    ok(1, "", "failed to connect to local tailscaled; it doesn't appear to be running")
}

/// Bảng lệnh giả: args → danh sách kết quả (nhiều phần tử thì trả lần lượt, phần tử cuối
/// dùng mãi). Lệnh lạ → panic (= AssertionError của bản Python).
fn gia(bang: Vec<(&[&str], Vec<Kq>)>) -> HeThongGia {
    let he = HeThongGia::moi();
    let bang: Mutex<Vec<(Vec<String>, VecDeque<Kq>)>> = Mutex::new(bang.into_iter()
        .map(|(a, k)| (a.iter().map(|s| s.to_string()).collect(), k.into_iter().collect())).collect());
    he.dat_tra_loi(move |lenh, _| {
        assert_eq!(lenh[0], "tailscale");
        let args = &lenh[1..];
        let mut b = bang.lock().unwrap();
        let (_, ds) = b.iter_mut().find(|(a, _)| a == args).unwrap_or_else(|| panic!("lệnh không mong đợi: {args:?}"));
        let kq = if ds.len() > 1 { ds.pop_front().unwrap() } else { ds[0].clone() };
        match kq {
            Kq::Xong(c, o, e) => Ok(KetQuaLenh { ma: Some(c), stdout: o.into_bytes(), stderr: e.into_bytes(), het_gio: false }),
            Kq::KhongCo => Err(std::io::Error::from(std::io::ErrorKind::NotFound)),
            Kq::HetGio(o) => Ok(KetQuaLenh { ma: None, stdout: o.into_bytes(), stderr: Vec::new(), het_gio: true }),
            Kq::Loi => Err(std::io::Error::other("boom")),
        }
    });
    he
}

/// Các lệnh đã gọi (bỏ chữ "tailscale").
fn da_goi(he: &HeThongGia) -> Vec<Vec<String>> {
    he.da_goi().into_iter().filter_map(|g| match g {
        LanGoi::Chay(l, _) => Some(l[1..].to_vec()),
        _ => None,
    }).collect()
}

fn v(a: &[&str]) -> Vec<String> {
    a.iter().map(|s| s.to_string()).collect()
}

fn status(bang: Vec<(&[&str], Vec<Kq>)>) -> Value {
    Value::Object(tailscale::status(&gia(bang)).unwrap())
}

fn bat(bang: Vec<(&[&str], Vec<Kq>)>) -> (Value, HeThongGia) {
    let he = gia(bang);
    let kq = Value::Object(tailscale::on(&he, &AtomicBool::new(false)).unwrap());
    (kq, he)
}

// --- TestTrangThai --------------------------------------------------------------------------

#[test]
fn test_dang_chia_se_cong_la_bat() {
    let kq = status(vec![(STATUS, vec![ok(0, &st("Running"), "")]), (SERVE_ST, vec![ok(0, &serve_on(), "")])]);
    assert_eq!(kq, json!({"on": true, "url": URL, "problem": null}));
}

#[test]
fn test_ket_noi_nhung_chua_chia_se_la_tat() {
    let kq = status(vec![(STATUS, vec![ok(0, &st("Running"), "")]), (SERVE_ST, vec![ok(0, SERVE_OFF, "")])]);
    assert_eq!(kq["on"], false);
    assert!(kq["url"].is_null());
}

#[test]
fn test_chia_se_cong_khac_khong_tinh() {
    let khac = serve_on().replace("8760", "3000");
    let kq = status(vec![(STATUS, vec![ok(0, &st("Running"), "")]), (SERVE_ST, vec![ok(0, &khac, "")])]);
    assert_eq!(kq["on"], false);
}

#[test]
fn test_tailscale_chua_mo() {
    let kq = status(vec![(STATUS, vec![khong_chay()])]);
    assert_eq!(kq["on"], false);
    assert!(kq["problem"].as_str().unwrap().contains("Tailscale chưa mở"));
}

#[test]
fn test_chua_cai() {
    let kq = status(vec![(STATUS, vec![Kq::KhongCo])]);
    assert!(kq["problem"].as_str().unwrap().to_lowercase().contains("chưa cài"));
}

#[test]
fn test_chua_dang_nhap() {
    let kq = status(vec![(STATUS, vec![ok(0, &st("NeedsLogin"), "")])]);
    assert!(kq["problem"].as_str().unwrap().contains("đăng nhập"));
}

#[test]
fn test_dang_ngat() {
    let kq = status(vec![(STATUS, vec![ok(0, &st("Stopped"), "")])]);
    assert_eq!(kq["on"], false);
    assert!(kq["problem"].as_str().unwrap().contains("ngắt"));
}

// --- TestBat -----------------------------------------------------------------------------------

#[test]
fn test_dang_ngat_thi_up_roi_serve() {
    let (kq, he) = bat(vec![(STATUS, vec![ok(0, &st("Stopped"), ""), ok(0, &st("Running"), "")]),
                            (UP, vec![ok(0, "", "")]), (SERVE_BG, vec![ok(0, "Available within your tailnet", "")]),
                            (SERVE_ST, vec![ok(0, &serve_on(), "")])]);
    assert_eq!(kq, json!({"on": true, "url": URL}));
    let g = da_goi(&he);
    let vt = |a: &[&str]| g.iter().position(|x| *x == v(a)).unwrap();
    assert!(vt(UP) < vt(SERVE_BG));
}

#[test]
fn test_dang_ket_noi_thi_khong_goi_up() {
    let (kq, he) = bat(vec![(STATUS, vec![ok(0, &st("Running"), "")]), (SERVE_BG, vec![ok(0, "", "")]),
                            (SERVE_ST, vec![ok(0, &serve_on(), "")])]);
    assert_eq!(kq["on"], true);
    assert!(!da_goi(&he).contains(&v(UP)));
}

/// `tailscale up` khi chưa đăng nhập sẽ TREO chờ login — không được gọi.
#[test]
fn test_chua_dang_nhap_khong_goi_up() {
    let (kq, he) = bat(vec![(STATUS, vec![ok(0, &st("NeedsLogin"), "")])]);
    assert!(kq["error"].as_str().unwrap().contains("đăng nhập"));
    assert!(!da_goi(&he).contains(&v(UP)));
}

#[test]
fn test_tailscale_chua_mo_khi_bat() {
    let (kq, _) = bat(vec![(STATUS, vec![khong_chay()])]);
    assert!(kq["error"].as_str().unwrap().contains("Tailscale chưa mở"));
}

#[test]
fn test_up_doi_nhac_co_thi_chay_lai_dung_dong_goi_y() {
    let loi = "Error: changing settings via 'tailscale up' requires mentioning all\n\
               non-default flags. To proceed, either re-run your command with --reset or\n\
               use the command below to explicitly mention the current value of\n\
               all non-default settings:\n\n\ttailscale up --unattended\n";
    let (kq, he) = bat(vec![(STATUS, vec![ok(0, &st("Stopped"), ""), ok(0, &st("Running"), "")]),
                            (UP, vec![ok(1, "", loi)]), (&["up", "--unattended"], vec![ok(0, "", "")]),
                            (SERVE_BG, vec![ok(0, "", "")]), (SERVE_ST, vec![ok(0, &serve_on(), "")])]);
    assert_eq!(kq["on"], true);
    assert!(da_goi(&he).contains(&v(&["up", "--unattended"])));
}

#[test]
fn test_up_that_bai_bao_loi() {
    let (kq, _) = bat(vec![(STATUS, vec![ok(0, &st("Stopped"), "")]), (UP, vec![ok(1, "", "backend error: xyz")])]);
    assert!(kq["error"].as_str().unwrap().contains("xyz"));
}

#[test]
fn test_serve_treo_cho_bat_https_tra_link() {
    let het = Kq::HetGio("Serve is not enabled on your tailnet.\nTo enable, visit:\n\n         \
                          https://login.tailscale.com/f/serve?node=abc\n".into());
    let (kq, _) = bat(vec![(STATUS, vec![ok(0, &st("Running"), "")]), (SERVE_ST, vec![ok(0, SERVE_OFF, "")]),
                           (SERVE_BG, vec![het])]);
    let e = kq["error"].as_str().unwrap();
    assert!(e.contains("HTTPS"), "{e}");
    assert!(e.contains("https://login.tailscale.com/f/serve?node=abc"), "{e}");
}

#[test]
fn test_bat_xong_ma_kiem_lai_van_tat_thi_bao_loi() {
    let (kq, _) = bat(vec![(STATUS, vec![ok(0, &st("Running"), "")]), (SERVE_BG, vec![ok(0, "", "")]),
                           (SERVE_ST, vec![ok(0, SERVE_OFF, "")])]);
    assert!(kq.get("error").is_some());
}

// --- TestTatVaDong -----------------------------------------------------------------------------

/// Gỡ đúng `--https=443 off` — KHÔNG `serve reset` (xoá cả chia sẻ khác người dùng đặt).
#[test]
fn test_tat_go_dung_handler_cua_tool_roi_ngat() {
    let he = gia(vec![(STATUS, vec![ok(0, &st("Running"), "")]), (SERVE_ST, vec![ok(0, &serve_on(), "")]),
                      (RESET, vec![ok(0, "", "")]), (DOWN, vec![ok(0, "", "")])]);
    assert_eq!(Value::Object(tailscale::off(&he).unwrap()), json!({"on": false}));
    let g = da_goi(&he);
    assert_eq!(g[g.len() - 2..], [v(RESET), v(DOWN)]);
    assert!(!g.contains(&v(&["serve", "reset"])));
}

#[test]
fn test_tat_khi_khong_chia_se_thi_chi_ngat() {
    let he = gia(vec![(STATUS, vec![ok(0, &st("Running"), "")]), (SERVE_ST, vec![ok(0, SERVE_OFF, "")]),
                      (DOWN, vec![ok(0, "", "")])]);
    assert_eq!(Value::Object(tailscale::off(&he).unwrap()), json!({"on": false}));
    assert!(!da_goi(&he).contains(&v(RESET)));
}

#[test]
fn test_go_chia_se_hong_thi_bao_loi_khong_ngat() {
    let he = gia(vec![(STATUS, vec![ok(0, &st("Running"), "")]), (SERVE_ST, vec![ok(0, &serve_on(), "")]),
                      (RESET, vec![ok(1, "", "permission denied")])]);
    assert!(tailscale::off(&he).unwrap()["error"].as_str().unwrap().contains("permission denied"));
    assert!(!da_goi(&he).contains(&v(DOWN)));
}

#[test]
fn test_tat_khi_tailscale_chua_mo_bao_loi() {
    let he = gia(vec![(STATUS, vec![khong_chay()])]);
    assert!(tailscale::off(&he).unwrap()["error"].as_str().unwrap().contains("Tailscale chưa mở"));
}

/// Đóng cửa sổ giữa lúc đang bật: lệnh bật phải dừng trước khi chia sẻ.
#[test]
fn test_dang_dong_thi_bat_bi_huy() {
    let he = gia(vec![(STATUS, vec![ok(0, &st("Stopped"), "")])]);
    let kq = tailscale::on(&he, &AtomicBool::new(true)).unwrap();
    assert!(kq.contains_key("error"));
    let g = da_goi(&he);
    assert!(!g.contains(&v(UP)) && !g.contains(&v(SERVE_BG)));
}

#[test]
fn test_dong_cua_so_chi_ngat_khi_dang_chia_se() {
    let he = gia(vec![(STATUS, vec![ok(0, &st("Running"), "")]), (SERVE_ST, vec![ok(0, SERVE_OFF, "")])]);
    let dang_dong = AtomicBool::new(false);
    tailscale::close(&he, &dang_dong);
    assert!(!da_goi(&he).contains(&v(DOWN)));
    assert!(dang_dong.load(std::sync::atomic::Ordering::SeqCst), "close bật cờ đang đóng");
}

#[test]
fn test_dong_cua_so_dang_chia_se_thi_ngat() {
    let he = gia(vec![(STATUS, vec![ok(0, &st("Running"), "")]), (SERVE_ST, vec![ok(0, &serve_on(), "")]),
                      (RESET, vec![ok(0, "", "")]), (DOWN, vec![ok(0, "", "")])]);
    tailscale::close(&he, &AtomicBool::new(false));
    let g = da_goi(&he);
    assert_eq!(g[g.len() - 2..], [v(RESET), v(DOWN)]);
}

#[test]
fn test_dong_cua_so_khong_bao_gio_nem_loi() {
    for loi in [Kq::KhongCo, Kq::Loi, Kq::HetGio(String::new())] {
        let he = gia(vec![(STATUS, vec![loi])]);
        tailscale::close(&he, &AtomicBool::new(false));
    }
}

// --- TestHopDong ------------------------------------------------------------------------------

#[test]
fn test_cong_chia_se_bang_cong_server() {
    assert_eq!(tailscale::CONG, server::PORT);
}

#[test]
fn test_ba_route_chi_dung_tai_may() {
    // Ngoài ba route Tailscale: bom_check, bom_claude_login, open_export, source_pick, bảy route FlowDeck
    // không đụng DB (dừng run, poll sự kiện, tự khởi động, hộp thoại chọn file/thư mục, thông
    // tin máy) và chín route AutoZalo chờ Chrome hoặc mạng (đọc/ghi DB bằng run_locked ngắn). Các route flow_* còn
    // lại và bảy route autozalo_* còn lại nằm trong LOCAL_DB.
    let mut lo: Vec<&str> = api::LOCAL_ONLY.to_vec();
    lo.sort();
    assert_eq!(lo, ["autozalo_bat_dau_nghe", "autozalo_cap_nhat_kiem", "autozalo_dang_nhap", "autozalo_danh_muc", "autozalo_goi", "autozalo_huy",
                    "autozalo_ket_noi", "autozalo_ngat", "autozalo_poll", "autozalo_trang_thai",
                    "bom_check", "bom_claude_login",
                    "flow_autostart_get", "flow_autostart_set", "flow_pick_file", "flow_pick_folder", "flow_poll",
                    "flow_stop", "flow_system_info",
                    "open_export", "source_pick", "tailscale_off", "tailscale_on", "tailscale_status"]);
    // Workflow chạy được lệnh tuỳ ý trên máy: không route flow_* nào được lọt ra ngoài hai danh sách.
    for (ten, _) in api::routes().iter().filter(|(t, _)| t.starts_with("flow_")) {
        assert!(api::LOCAL_ONLY.contains(ten) || api::LOCAL_DB.contains(ten), "{ten} chưa khai báo chỉ-tại-máy");
    }
    // Đổi đường dẫn Excel và ghi file xuất ra đĩa máy chủ: chỉ tại máy.
    assert!(api::LOCAL_DB.contains(&"set_source") && api::LOCAL_DB.contains(&"export"));
    assert!(api::LOCAL_ONLY.iter().all(|r| !api::LOCAL_DB.contains(r)));
    let routes: Vec<&str> = api::routes().iter().map(|(t, _)| *t).collect();
    for r in api::LOCAL_ONLY.iter().chain(api::LOCAL_DB) {
        assert!(routes.contains(r), "{r}");
    }
}

#[test]
fn test_chay_lenh_an_cua_so_va_co_timeout() {
    let he = HeThongGia::moi();
    tailscale::ts_run(&he, &["status", "--json"], Duration::from_secs(5)).unwrap();
    let g = he.da_goi();
    let LanGoi::Chay(l, o) = &g[0] else { panic!("{g:?}") };
    assert_eq!(l[..3], v(&["tailscale", "status", "--json"]));
    assert_eq!(o.het_gio, Some(Duration::from_secs(5)));
    assert!(o.an_cua_so, "phải ẩn cửa sổ console (CREATE_NO_WINDOW)");
}

// --- Thêm cho bản Rust -------------------------------------------------------------------------

#[test]
fn shlex_split_nhu_python() {
    assert_eq!(tailscale::shlex_split("tailscale up --unattended").unwrap(), ["tailscale", "up", "--unattended"]);
    assert_eq!(tailscale::shlex_split(r#"tailscale up --hostname="may nha" --x='a b' c\ d"#).unwrap(),
               ["tailscale", "up", "--hostname=may nha", "--x=a b", "c d"]);
    assert!(tailscale::shlex_split("up \"mo").is_err());
}
