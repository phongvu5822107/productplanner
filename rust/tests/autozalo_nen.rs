//! Chạy nền AutoZalo (autozalo::nen): nhịp nối lại / đánh thức / ghi lô / dọn dẹp, không tự mở Chrome hay tạo
//! tab, tự tải lại tab tối đa một lần cho mỗi lần nối, đăng xuất và mất tab, dòng khay không bị chặn khi chờ CDP.
mod common;

use std::net::TcpListener;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{mpsc, Arc, Mutex};
use std::thread;
use std::time::{Duration, Instant};

use base64::engine::general_purpose::STANDARD;
use base64::Engine;
use common::khung_ws::{doc_khung_gui, khoa_gia, khung_khoa, khung_ma_hoa, nhan};
use common::{ChromeGia, HeThongGia, LanGoi};
use productplanner::autozalo::cdp::SuKienCdp;
use productplanner::autozalo::ham::{BoNgheHam, LOI_KHONG_CO_KENH_WS};
use productplanner::autozalo::chrome::TabZalo;
use productplanner::autozalo::kenh_ws::{YeuCauWs, HET_GIO_WS, LOI_CMD_CAM};
use productplanner::autozalo::nen::{chay_nen, mot_vong, HanhDongNen, MayNen, TrangThaiChung, LOI_CHUA_CO_KHOA};
use productplanner::autozalo::nghe::LOI_SOCKET_DONG;
use productplanner::autozalo::phien::NguCanh;
use productplanner::he_thong::HeThongThat;
use productplanner::paths::Paths;
use productplanner::server::{self, ServerHandle};
use serde_json::{json, Value};

const UID: &str = "8000000000000000001";

fn app() -> (tempfile::TempDir, ServerHandle) {
    let t = tempfile::tempdir().unwrap();
    let h = server::build(0, Paths::tai(t.path(), None, None), Arc::new(HeThongGia::moi()), false).unwrap();
    (t, h)
}

fn cong_trong() -> u16 {
    TcpListener::bind("127.0.0.1:0").unwrap().local_addr().unwrap().port()
}

fn tab() -> TabZalo {
    TabZalo { target_id: "T-ZALO".into(), phien: "S-ZALO".into() }
}

fn nc() -> NguCanh {
    NguCanh {
        imei: "imei-gia".into(),
        ua: "UA".into(),
        language: "vi".into(),
        api_type: 30,
        api_version: 701,
        zpw_enk: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=".into(),
        uid: UID.into(),
        service_map: json!({}),
        ws: vec!["wss://ws1-msg.chat.zalo.me".into()],
        settings: json!({}),
        extra_ver: json!({}),
    }
}

/// Chrome giả có tab Zalo đã đăng nhập; `an` = tab đang ẩn.
fn chrome(an: bool) -> ChromeGia {
    let c = ChromeGia::moi();
    c.tra_loi("Target.getTargetInfo", Ok(json!({"targetInfo": {"targetId": "T-ZALO", "type": "page", "url": "https://chat.zalo.me/"}})));
    c.tra_loi("Page.getFrameTree", Ok(json!({"frameTree": {"frame": {"id": "F1", "url": "https://chat.zalo.me/"}}})));
    c.tra_loi("Page.createIsolatedWorld", Ok(json!({"executionContextId": 5})));
    c.tra_loi_khi("Runtime.evaluate", |p| p["expression"].as_str().unwrap_or("").contains("visibilityState"),
                  Ok(json!({"result": {"type": "string", "value": if an { "hidden" } else { "visible" }}})));
    c
}

fn noi(h: &ServerHandle, c: &ChromeGia) {
    h.app.autozalo.dat_cho_test(Arc::new(c.clone()), tab(), nc());
}

fn khung(ten: &str) -> String {
    let p = format!("{}/tests/fixtures/autozalo/khung/khung_{ten}.json", env!("CARGO_MANIFEST_DIR"));
    let v: Value = serde_json::from_str(&std::fs::read_to_string(p).unwrap()).unwrap();
    v["khung_b64"].as_str().unwrap().to_owned()
}

fn khung_nhan(id: &str, b64: &str) -> SuKienCdp {
    SuKienCdp { phien: Some("S-ZALO".into()), method: "Network.webSocketFrameReceived".into(),
                params: json!({"requestId": id, "timestamp": 1.0, "response": {"opcode": 2, "mask": false, "payloadData": b64}}) }
}

fn su_kien_target(method: &str, params: Value) -> SuKienCdp {
    SuKienCdp { phien: None, method: method.into(), params }
}

fn dem(c: &ChromeGia, method: &str) -> usize {
    c.da_goi().iter().filter(|(_, m, _)| m == method).count()
}

fn loai_su_kien(h: &ServerHandle) -> Vec<String> {
    h.app.autozalo.su_kien_tu(0).0.iter().map(|(_, v)| v["loai"].as_str().unwrap().to_owned()).collect()
}

#[test]
fn may_nen_thu_noi_moi_30_giay() {
    let mut m = MayNen::moi();
    assert!(m.buoc(0, false, 0).contains(&HanhDongNen::ThuNoi));
    assert!(!m.buoc(10_000, false, 0).contains(&HanhDongNen::ThuNoi));
    assert!(!m.buoc(29_999, false, 0).contains(&HanhDongNen::ThuNoi));
    assert!(m.buoc(30_000, false, 0).contains(&HanhDongNen::ThuNoi));
    // đang nối thì không thử nối
    assert!(!m.buoc(90_000, true, 0).contains(&HanhDongNen::ThuNoi));
}

#[test]
fn may_nen_danh_thuc_moi_60_giay() {
    let mut m = MayNen::moi();
    assert!(!m.buoc(0, false, 0).contains(&HanhDongNen::DanhThuc));
    assert!(m.buoc(1_000, true, 0).contains(&HanhDongNen::DanhThuc));
    assert!(!m.buoc(31_000, true, 0).contains(&HanhDongNen::DanhThuc));
    assert!(m.buoc(61_000, true, 0).contains(&HanhDongNen::DanhThuc));
    assert!(!m.buoc(121_000, false, 0).contains(&HanhDongNen::DanhThuc));
}

#[test]
fn may_nen_ghi_lo_1_giay_hoac_200() {
    let mut m = MayNen::moi();
    let ghi = |m: &mut MayNen, t: i64, n: usize| m.buoc(t, true, n).contains(&HanhDongNen::GhiLo);
    assert!(!ghi(&mut m, 0, 0));
    assert!(!ghi(&mut m, 100, 5)); // lô bắt đầu
    assert!(!ghi(&mut m, 900, 6));
    assert!(ghi(&mut m, 1_100, 7)); // đủ 1 giây
    assert!(!ghi(&mut m, 1_200, 0));
    assert!(ghi(&mut m, 1_300, 200)); // đủ 200
    assert!(!ghi(&mut m, 1_400, 3));
    // dọn dẹp mỗi ngày một lần
    let mut m = MayNen::moi();
    assert!(m.buoc(0, false, 0).contains(&HanhDongNen::DonDep));
    assert!(!m.buoc(3_600_000, false, 0).contains(&HanhDongNen::DonDep));
    assert!(m.buoc(86_400_000, false, 0).contains(&HanhDongNen::DonDep));
}

#[test]
fn nen_khong_mo_chrome_khong_tao_tab() {
    // không có Chrome ở cổng: chỉ báo mất Chrome, không mở shortcut
    let he = Arc::new(HeThongGia::moi());
    let t = tempfile::tempdir().unwrap();
    let h = server::build(0, Paths::tai(t.path(), None, None), he.clone(), false).unwrap();
    h.app.autozalo.dat_cong(cong_trong());
    let mut m = MayNen::moi();
    for i in 0..5 {
        mot_vong(&h.app, &mut m, i * 30_000);
    }
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::MatChrome);
    assert!(he.da_goi().iter().all(|g| !matches!(g, LanGoi::MoMacDinh(_))), "{:?}", he.da_goi());
    // có Chrome, tab riêng đã mất: không tìm, không gắn, không tạo tab
    let c = chrome(true);
    noi(&h, &c);
    c.day_su_kien(su_kien_target("Target.targetDestroyed", json!({"targetId": "T-ZALO"})));
    c.tra_loi("Target.getTargets", Ok(json!({"targetInfos": [{"targetId": "T-MISA", "type": "page", "url": "https://actapp.misa.vn/"}]})));
    let mut m = MayNen::moi();
    for i in 0..5 {
        mot_vong(&h.app, &mut m, i * 30_000);
    }
    assert_eq!(dem(&c, "Target.getTargets"), 0);
    assert_eq!(dem(&c, "Target.createTarget"), 0);
    assert_eq!(dem(&c, "Target.attachToTarget"), 0);
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::ChuaDangNhap);
    assert!(he.da_goi().iter().all(|g| !matches!(g, LanGoi::MoMacDinh(_))));
}

#[test]
fn tu_tai_lai_chi_mot_lan() {
    let (_t, h) = app();
    let c = chrome(true);
    noi(&h, &c);
    let mut m = MayNen::moi();
    // nối khi socket đã mở: khung đầu không giải được (thiếu khoá), tab ẩn → tự tải lại
    c.day_su_kien(khung_nhan("R9", &khung("1_501_0_p0")));
    mot_vong(&h.app, &mut m, 0);
    assert_eq!(dem(&c, "Page.reload"), 1);
    for i in 1..6 {
        c.day_su_kien(khung_nhan("R9", &khung("1_501_0_p0")));
        mot_vong(&h.app, &mut m, i * 60_000);
    }
    assert_eq!(dem(&c, "Page.reload"), 1, "chỉ tự tải lại một lần cho mỗi lần nối");
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::ThieuKhoa);
    let (phien, _, _) = c.da_goi().into_iter().find(|(_, m, _)| m == "Page.reload").unwrap();
    assert_eq!(phien.as_deref(), Some("S-ZALO"));
    // nối lại (lần nối mới) thì được tự tải lại thêm một lần
    noi(&h, &c);
    c.day_su_kien(khung_nhan("R10", &khung("1_501_0_p0")));
    mot_vong(&h.app, &mut m, 400_000);
    assert_eq!(dem(&c, "Page.reload"), 2);
}

#[test]
fn tab_dang_hien_thi_cho_nguoi_dung() {
    let (_t, h) = app();
    let c = chrome(false);
    noi(&h, &c);
    let mut m = MayNen::moi();
    c.day_su_kien(khung_nhan("R9", &khung("1_501_0_p0")));
    mot_vong(&h.app, &mut m, 0);
    assert_eq!(dem(&c, "Page.reload"), 0);
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::ThieuKhoa);
    assert_eq!(h.app.autozalo.dong_khay(), "AutoZalo: chờ tải lại tab Zalo");
}

#[test]
fn dang_xuat_trong_chrome_thanh_chua_dang_nhap() {
    let (_t, h) = app();
    let c = chrome(true);
    noi(&h, &c);
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::DangKetNoi);
    let id = "https://id.zalo.me/account?continue=https%3A%2F%2Fchat.zalo.me%2F";
    c.tra_loi("Target.getTargetInfo", Ok(json!({"targetInfo": {"targetId": "T-ZALO", "type": "page", "url": id}})));
    c.day_su_kien(su_kien_target("Target.targetInfoChanged", json!({"targetInfo": {"targetId": "T-ZALO", "type": "page", "url": id}})));
    let mut m = MayNen::moi();
    mot_vong(&h.app, &mut m, 0);
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::ChuaDangNhap);
    assert_eq!(h.app.autozalo.dong_khay(), "AutoZalo: chưa đăng nhập");
    assert!(loai_su_kien(&h).contains(&"closed".to_string()));
    // không gọi hàm Zalo nào khi chưa đăng nhập; đăng nhập lại → dựng lại ngữ cảnh
    let truoc = c.da_goi().len();
    c.tra_loi("Target.getTargetInfo", Ok(json!({"targetInfo": {"targetId": "T-ZALO", "type": "page", "url": "https://chat.zalo.me/"}})));
    c.day_su_kien(su_kien_target("Target.targetInfoChanged", json!({"targetInfo": {"targetId": "T-ZALO", "type": "page", "url": "https://chat.zalo.me/"}})));
    mot_vong(&h.app, &mut m, 30_000);
    assert!(c.da_goi()[truoc..].iter().any(|(_, m, p)| m == "Runtime.evaluate" && p["expression"].as_str().unwrap_or("").contains("z_uuid")),
            "phải thử dựng lại ngữ cảnh");
}

/// Chrome giả có sẵn một tab Zalo cũ (T-CU) và cho tạo tab riêng T-MOI.
fn chrome_co_tab_cu() -> ChromeGia {
    let c = chrome(true);
    c.tra_loi("Target.getTargets", Ok(json!({"targetInfos": [
        {"targetId": "T-CU", "type": "page", "url": "https://chat.zalo.me/"},
        {"targetId": "T-MISA", "type": "page", "url": "https://actapp.misa.vn/"},
    ]})));
    c.tra_loi("Target.createTarget", Ok(json!({"targetId": "T-MOI"})));
    c.tra_loi("Target.attachToTarget", Ok(json!({"sessionId": "S-MOI"})));
    c
}

fn da_dong(c: &ChromeGia) -> Vec<Value> {
    c.da_goi().into_iter().filter(|(_, m, _)| m == "Target.closeTarget").map(|(_, _, p)| p["targetId"].clone()).collect()
}

fn target_zalo(method: &str, id: &str, url: &str) -> SuKienCdp {
    su_kien_target(method, json!({"targetInfo": {"targetId": id, "type": "page", "url": url}}))
}

#[test]
fn tu_mo_tab_mot_lan_khi_khoi_dong() {
    let (_t, h) = app();
    let c = chrome_co_tab_cu();
    h.app.autozalo.dat_kenh_cho_test(Arc::new(c.clone()));
    let mut m = MayNen::moi();
    mot_vong(&h.app, &mut m, 0);
    assert_eq!(da_dong(&c), vec![json!("T-CU")], "đóng tab Zalo sót, không đụng MISA");
    let tao: Vec<Value> = c.da_goi().into_iter().filter(|(_, m, _)| m == "Target.createTarget").map(|(_, _, p)| p).collect();
    assert_eq!(tao, vec![json!({"url": "about:blank", "background": true})]);
    // người dùng đóng tab riêng: không tự mở lại
    c.day_su_kien(su_kien_target("Target.targetDestroyed", json!({"targetId": "T-MOI"})));
    for i in 1..6 {
        mot_vong(&h.app, &mut m, i * 30_000);
    }
    assert_eq!(dem(&c, "Target.createTarget"), 1);
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::ChuaDangNhap);
}

#[test]
fn mat_tab_khong_tu_mo_lai() {
    let (_t, h) = app();
    let c = chrome_co_tab_cu();
    noi(&h, &c);
    c.day_su_kien(su_kien_target("Target.targetDestroyed", json!({"targetId": "T-ZALO"})));
    let mut m = MayNen::moi();
    for i in 0..5 {
        mot_vong(&h.app, &mut m, i * 30_000);
    }
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::ChuaDangNhap);
    assert!(loai_su_kien(&h).contains(&"closed".to_string()));
    assert_eq!(dem(&c, "Target.createTarget"), 0);
    assert_eq!(dem(&c, "Target.attachToTarget"), 0);
    assert!(da_dong(&c).is_empty());
}

#[test]
fn khung_truoc_ngu_canh_duoc_nghe() {
    let (_t, h) = app();
    let c = chrome(true);
    h.app.autozalo.dat_tab_cho_test(Arc::new(c.clone()), tab());
    c.day_su_kien(khung_nhan("R1", &khung("1_1_1_khoa")));
    c.day_su_kien(khung_nhan("R1", &khung("1_501_0_tieng_viet")));
    let mut m = MayNen::moi();
    mot_vong(&h.app, &mut m, 0);
    assert!(loai_su_kien(&h).is_empty(), "chưa có ngữ cảnh: chỉ đệm");
    assert_eq!(h.app.autozalo.so_khung_dem(), 2);
    h.app.autozalo.dat_cho_test(Arc::new(c.clone()), tab(), nc());
    assert_eq!(loai_su_kien(&h), vec!["cipher_key".to_string(), "message".to_string()]);
    assert_eq!(h.app.autozalo.so_khung_dem(), 0);
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::DangNghe);
}

#[test]
fn dem_khung_toi_da_5000() {
    let (_t, h) = app();
    let c = chrome(true);
    h.app.autozalo.dat_tab_cho_test(Arc::new(c.clone()), tab());
    for _ in 0..5010 {
        c.day_su_kien(khung_nhan("R1", &khung("1_501_0_tieng_viet")));
    }
    mot_vong(&h.app, &mut MayNen::moi(), 0);
    assert_eq!(h.app.autozalo.so_khung_dem(), 5000);
}

#[test]
fn mat_tab_bo_khung_dem() {
    let (_t, h) = app();
    let c = chrome(true);
    h.app.autozalo.dat_tab_cho_test(Arc::new(c.clone()), tab());
    c.day_su_kien(khung_nhan("R1", &khung("1_1_1_khoa")));
    c.day_su_kien(su_kien_target("Target.targetDestroyed", json!({"targetId": "T-ZALO"})));
    mot_vong(&h.app, &mut MayNen::moi(), 0);
    assert_eq!(h.app.autozalo.so_khung_dem(), 0);
}

#[test]
fn dong_tab_zalo_la_khi_dang_giu() {
    let (_t, h) = app();
    let c = chrome(true);
    noi(&h, &c);
    let mut m = MayNen::moi();
    c.day_su_kien(target_zalo("Target.targetCreated", "T-LA", "https://chat.zalo.me/"));
    c.day_su_kien(target_zalo("Target.targetInfoChanged", "T-LA2", "https://id.zalo.me/account?continue=https%3A%2F%2Fchat.zalo.me%2F"));
    c.day_su_kien(target_zalo("Target.targetCreated", "T-MISA", "https://actapp.misa.vn/"));
    mot_vong(&h.app, &mut m, 0);
    assert_eq!(da_dong(&c), vec![json!("T-LA"), json!("T-LA2")]);
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::DangKetNoi, "vẫn giữ tab riêng");
}

#[test]
fn khong_dong_tab_zalo_khi_khong_giu() {
    let (_t, h) = app();
    let c = chrome(true);
    noi(&h, &c);
    let mut m = MayNen::moi();
    c.day_su_kien(su_kien_target("Target.targetDestroyed", json!({"targetId": "T-ZALO"})));
    mot_vong(&h.app, &mut m, 0);
    c.day_su_kien(target_zalo("Target.targetCreated", "T-LA", "https://chat.zalo.me/"));
    mot_vong(&h.app, &mut m, 30_000);
    assert!(da_dong(&c).is_empty());
}

#[test]
fn tab_rieng_sang_id_zalo_khong_bi_dong() {
    let (_t, h) = app();
    let c = chrome(true);
    noi(&h, &c);
    c.day_su_kien(target_zalo("Target.targetInfoChanged", "T-ZALO", "https://id.zalo.me/account?continue=https%3A%2F%2Fchat.zalo.me%2F"));
    mot_vong(&h.app, &mut MayNen::moi(), 0);
    assert!(da_dong(&c).is_empty());
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::ChuaDangNhap);
}

#[test]
fn dong_khay_khong_bi_chan_khi_cho_cdp() {
    let (_t, h) = app();
    let c = chrome(true);
    noi(&h, &c);
    c.cham(Duration::from_secs(2));
    let app = h.app.clone();
    let luong = thread::spawn(move || mot_vong(&app, &mut MayNen::moi(), 0)); // đánh thức tab: chờ CDP 2 s
    thread::sleep(Duration::from_millis(150));
    let t = Instant::now();
    let s = h.app.autozalo.dong_khay();
    assert!(t.elapsed() < Duration::from_millis(50), "{:?}", t.elapsed());
    assert_eq!(s, "AutoZalo: đang kết nối Zalo Web");
    luong.join().unwrap();
}

#[test]
fn chay_nen_thoat_trong_1_giay() {
    for co_chrome in [false, true] {
        let (_t, h) = app();
        h.app.autozalo.dat_cong(cong_trong());
        if co_chrome {
            noi(&h, &chrome(true));
        }
        let dung = Arc::new(AtomicBool::new(false));
        let (app, d2) = (h.app.clone(), dung.clone());
        let luong = thread::spawn(move || chay_nen(app, d2));
        thread::sleep(Duration::from_millis(300));
        let t = Instant::now();
        dung.store(true, Ordering::SeqCst);
        luong.join().unwrap();
        assert!(t.elapsed() < Duration::from_secs(1), "{:?}", t.elapsed());
    }
}

#[test]
fn dong_khay_theo_trang_thai() {
    let (_t, h) = app();
    let az = &h.app.autozalo;
    assert!(az.bat());
    assert_eq!(az.trang_thai(), TrangThaiChung::MatChrome);
    assert_eq!(az.dong_khay(), "AutoZalo: mất Chrome");
    let c = chrome(true);
    noi(&h, &c);
    assert_eq!(az.dong_khay(), "AutoZalo: đang kết nối Zalo Web");
    // có khoá → đang nghe; rồi mã 3000 (Zalo Web mở ở nơi khác)
    let mut m = MayNen::moi();
    c.day_su_kien(khung_nhan("R1", &khung("1_1_1_khoa")));
    mot_vong(&h.app, &mut m, 0);
    assert_eq!(az.dong_khay(), "AutoZalo: đang nghe");
    c.day_su_kien(khung_nhan("R1", &khung("1_3000_0")));
    mot_vong(&h.app, &mut m, 0);
    assert_eq!(az.trang_thai(), TrangThaiChung::BiDa);
    assert_eq!(az.dong_khay(), "AutoZalo: Zalo Web mở ở nơi khác");
    az.tat();
    assert!(!az.bat());
    assert_eq!(az.trang_thai(), TrangThaiChung::Tat);
    assert_eq!(az.dong_khay(), "AutoZalo: tắt");
    // tắt rồi thì vòng nền không làm gì
    let truoc = c.da_goi().len();
    mot_vong(&h.app, &mut m, 100_000);
    assert_eq!(c.da_goi().len(), truoc);
}

#[test]
fn su_kien_vao_bo_dem_va_ghi_lo() {
    let (_t, h) = app();
    let c = chrome(true);
    noi(&h, &c);
    let mut m = MayNen::moi();
    c.day_su_kien(khung_nhan("R1", &khung("1_1_1_khoa")));
    c.day_su_kien(khung_nhan("R1", &khung("1_501_0_tieng_viet")));
    mot_vong(&h.app, &mut m, 0);
    let (ds, next) = h.app.autozalo.su_kien_tu(0);
    assert_eq!(next, 2);
    assert_eq!(ds.iter().map(|(_, v)| v["loai"].clone()).collect::<Vec<_>>(), vec![json!("cipher_key"), json!("message")]);
    assert_eq!(ds[1].1["tom_tat"], "Xin chào 👋 tiếng Việt");
    mot_vong(&h.app, &mut m, 2_000); // đủ 1 giây → ghi lô
    let n: i64 = h.app.run_locked(|c| c.query_row("SELECT COUNT(*) FROM az.su_kien", [], |r| r.get(0)).unwrap());
    assert_eq!(n, 2);
}

#[test]
fn tin_trung_trong_mot_lan_chay_khong_vao_poll() {
    // Zalo giao lại cùng một tin (nối lại, hàng đợi): poll chỉ hiện một lần, DB chỉ ghi một lần.
    let (_t, h) = app();
    let c = chrome(true);
    noi(&h, &c);
    let mut m = MayNen::moi();
    c.day_su_kien(khung_nhan("R1", &khung("1_1_1_khoa")));
    c.day_su_kien(khung_nhan("R1", &khung("1_501_0_tieng_viet")));
    c.day_su_kien(khung_nhan("R1", &khung("1_501_0_tieng_viet")));
    mot_vong(&h.app, &mut m, 0);
    assert_eq!(loai_su_kien(&h), ["cipher_key", "message"]);
    mot_vong(&h.app, &mut m, 2_000);
    let n: i64 = h.app.run_locked(|c| c.query_row("SELECT COUNT(*) FROM az.su_kien", [], |r| r.get(0)).unwrap());
    assert_eq!(n, 2);
}

#[test]
fn vong_nen_khong_tai_lai_tab_o_trang_loi_mang() {
    // Chỉ nút Kết nối mới tải lại tab ở trang lỗi mạng; vòng nền mà tải lại thì lúc mất mạng sẽ tải lại liên tục.
    let (_t, h) = app();
    let c = chrome(true);
    noi(&h, &c);
    let id = "https://id.zalo.me/account?continue=https%3A%2F%2Fchat.zalo.me%2F";
    c.tra_loi("Target.getTargetInfo", Ok(json!({"targetInfo": {"targetId": "T-ZALO", "type": "page", "url": id}})));
    c.day_su_kien(su_kien_target("Target.targetInfoChanged", json!({"targetInfo": {"targetId": "T-ZALO", "type": "page", "url": id}})));
    let mut m = MayNen::moi();
    mot_vong(&h.app, &mut m, 0);
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::ChuaDangNhap);
    // đăng nhập lại nhưng tab đang ở trang lỗi mạng (target vẫn báo URL chat.zalo.me)
    c.tra_loi("Target.getTargetInfo", Ok(json!({"targetInfo": {"targetId": "T-ZALO", "type": "page", "url": "https://chat.zalo.me/"}})));
    c.day_su_kien(su_kien_target("Target.targetInfoChanged", json!({"targetInfo": {"targetId": "T-ZALO", "type": "page", "url": "https://chat.zalo.me/"}})));
    c.tra_loi_khi("Runtime.evaluate", |p| p["expression"].as_str().unwrap_or("").contains("z_uuid"),
                  Ok(json!({"result": {"type": "object", "value": {"trang": "chrome-error://chromewebdata/"}}})));
    c.tra_loi_khi("Runtime.evaluate", |p| p["expression"] == "location.href",
                  Ok(json!({"result": {"type": "string", "value": "chrome-error://chromewebdata/"}})));
    let truoc = c.da_goi().len();
    for i in 1..=3 {
        mot_vong(&h.app, &mut m, 30_000 * i);
    }
    let sau = c.da_goi()[truoc..].to_vec();
    assert!(sau.iter().any(|(_, m, p)| m == "Runtime.evaluate" && p["expression"].as_str().unwrap_or("").contains("z_uuid")),
            "vòng nền vẫn thử dựng ngữ cảnh");
    assert!(!sau.iter().any(|(_, m, _)| m == "Page.reload"), "vòng nền không tải lại tab");
    assert_eq!(h.app.goi("autozalo_trang_thai", &json!({})).0["dang_nhap"], false, "trang lỗi: chưa dựng được phiên");
}

#[test]
fn file_done_den_truoc_van_lay_duoc() {
    // R4: nền giữ các file_done 60 s gần nhất theo fileId; khung tới trước khi uploadAttachment kịp chờ vẫn lấy được.
    let (_t, h) = app();
    let c = chrome(true);
    noi(&h, &c);
    let mut m = MayNen::moi();
    c.day_su_kien(khung_nhan("R1", &khung("1_1_1_khoa")));
    c.day_su_kien(khung_nhan("R1", &khung("1_601_0_file_done")));
    mot_vong(&h.app, &mut m, 0);
    let nghe = h.app.autozalo.tay_nghe(Arc::new(HeThongGia::moi()));
    assert_eq!(nghe.cho_file_done("4412345", Duration::from_millis(10)),
               Ok(json!({"fileUrl": "https://f.zalo.test/tep.pdf", "fileId": 4412345})));
    // đã lấy thì không còn; tệp khác hết giờ
    assert!(nghe.cho_file_done("4412345", Duration::from_millis(10)).is_err());
    assert!(nghe.cho_file_done("999", Duration::from_millis(10)).is_err());
}

#[test]
fn cho_file_done_thuc_day_khi_khung_toi() {
    let (_t, h) = app();
    let c = chrome(true);
    noi(&h, &c);
    let app = h.app.clone();
    let c2 = c.clone();
    let t = std::thread::spawn(move || {
        std::thread::sleep(Duration::from_millis(150));
        let mut m = MayNen::moi();
        c2.day_su_kien(khung_nhan("R1", &khung("1_1_1_khoa")));
        c2.day_su_kien(khung_nhan("R1", &khung("1_601_0_file_done")));
        mot_vong(&app, &mut m, 0);
    });
    let nghe = h.app.autozalo.tay_nghe(Arc::new(HeThongGia::moi()));
    let bat_dau = std::time::Instant::now();
    assert_eq!(nghe.cho_file_done("4412345", Duration::from_secs(5)).map(|v| v["fileId"].clone()), Ok(json!(4412345)));
    assert!(bat_dau.elapsed() < Duration::from_secs(2), "thức dậy khi khung tới, không chờ hết hạn");
    t.join().unwrap();
}

#[test]
fn xet_cap_nhat_moi_phut() {
    // P4: vòng nền chỉ xét lịch kiểm cập nhật zca-js mỗi phút một lần (không đọc DB mỗi vòng).
    let mut m = MayNen::moi();
    assert!(m.den_luc_xet_cap_nhat(0));
    assert!(!m.den_luc_xet_cap_nhat(30_000));
    assert!(m.den_luc_xet_cap_nhat(60_000));
    assert!(!m.den_luc_xet_cap_nhat(90_000));
}

// ---- P5 Task 4: gửi lên WebSocket của tab rồi chờ câu trả lời ----

const URL_WS: &str = "wss://ws1-msg.chat.zalo.me/?zpw_ver=701";

/// Chrome giả có tab Zalo đã đăng nhập (ẩn) và một WebSocket Zalo đang mở; socket `R1` đã nhận khoá `khoa`.
fn dang_nghe(h: &ServerHandle, khoa: &str) -> (ChromeGia, MayNen) {
    let c = chrome(true);
    c.co_socket_zalo(URL_WS);
    noi(h, &c);
    let mut m = MayNen::moi();
    c.day_su_kien(nhan("R1", &khung_khoa(khoa)));
    mot_vong(&h.app, &mut m, 0);
    assert!(loai_su_kien(h).contains(&"cipher_key".to_string()));
    (c, m)
}

fn la_lenh_send(p: &Value) -> bool {
    p["functionDeclaration"].as_str().unwrap_or("").contains(".send(")
}

/// Khung trong lệnh `.send(`: tiêu đề và id AutoZalo đặt (`reqId`, cả sendWs lẫn sendRequest).
fn khung_cua_lenh(p: &Value) -> ((u8, u16, u8), Value) {
    let (tieu_de, than) = doc_khung_gui(&STANDARD.decode(p["arguments"][0]["value"].as_str().unwrap()).unwrap());
    (tieu_de, than.get("reqId").cloned().unwrap_or(Value::Null))
}

/// Zalo giả: mỗi khung AutoZalo gửi lên được trả bằng một khung cùng cmd/sub, trên socket và khoá đang ở `nguon`,
/// `data.reqId` = id của khung gửi (`co_id` sai: không có id).
fn zalo_tra_loi(c: &ChromeGia, nguon: Arc<Mutex<(String, String)>>, co_id: bool) {
    c.khi_goi("Runtime.callFunctionOn", move |p| {
        if !la_lenh_send(p) {
            return vec![];
        }
        let ((_, cmd, sub), id) = khung_cua_lenh(p);
        let mut data = json!({"msgs": [], "more": 0});
        if co_id {
            data["reqId"] = id;
        }
        let (socket, khoa) = nguon.lock().unwrap().clone();
        let goi = json!({"error_code": 0, "error_message": "", "data": data}).to_string();
        vec![nhan(&socket, &khung_ma_hoa(&khoa, cmd, sub, &goi))]
    });
}

fn dong_ws(id: &str) -> SuKienCdp {
    SuKienCdp { phien: Some("S-ZALO".into()), method: "Network.webSocketClosed".into(), params: json!({"requestId": id, "timestamp": 3.5}) }
}

/// Chạy `f` trên luồng phụ; luồng test chạy vòng nền (sự kiện CDP chỉ được xử lý ở đó) tới khi `f` xong.
fn chay_va_bom<T: Send + 'static>(h: &ServerHandle, m: &mut MayNen, f: impl FnOnce() -> T + Send + 'static) -> (T, Duration) {
    let (tx, rx) = mpsc::channel();
    let bat_dau = Instant::now();
    thread::spawn(move || {
        let _ = tx.send(f());
    });
    loop {
        mot_vong(&h.app, m, 0);
        match rx.recv_timeout(Duration::from_millis(5)) {
            Ok(kq) => return (kq, bat_dau.elapsed()),
            Err(mpsc::RecvTimeoutError::Timeout) => assert!(bat_dau.elapsed() < Duration::from_secs(20), "luồng phụ không xong"),
            Err(mpsc::RecvTimeoutError::Disconnected) => panic!("luồng phụ panic"),
        }
    }
}

fn gui_va_cho_bom(h: &ServerHandle, c: &ChromeGia, m: &mut MayNen, yc: YeuCauWs, het_gio: Duration) -> (Result<Value, String>, Duration) {
    let (app, c2) = (h.app.clone(), c.clone());
    chay_va_bom(h, m, move || app.autozalo.gui_va_cho(&c2, &tab(), &yc, het_gio))
}

#[test]
fn gui_va_cho_khop_tra_loi() {
    let (_t, h) = app();
    let k = khoa_gia(5);
    let (c, mut m) = dang_nghe(&h, &k);
    zalo_tra_loi(&c, Arc::new(Mutex::new(("R1".into(), k.clone()))), true);
    let (kq, _) = gui_va_cho_bom(&h, &c, &mut m, YeuCauWs::tin_cu(510, Some("7161991069879535951")), HET_GIO_WS);
    assert_eq!(kq, Ok(json!({"error_code": 0, "error_message": "", "data": {"msgs": [], "more": 0, "reqId": "az_1"}})));
    let gui = c.cac_khung_gui();
    assert_eq!(gui.len(), 1);
    assert_eq!(doc_khung_gui(&gui[0]),
               ((1, 510, 1), json!({"first": true, "lastId": "7161991069879535951", "preIds": [], "reqId": "az_1"})));
    // sendRequest (590): id ở `reqId`, câu trả lời cùng id
    let (kq, _) = gui_va_cho_bom(&h, &c, &mut m, YeuCauWs::dong_bo(590, json!({"syncId": "s1"})), HET_GIO_WS);
    assert_eq!(kq.map(|v| v["data"]["reqId"].clone()), Ok(json!("az_2")));
    assert_eq!(doc_khung_gui(&c.cac_khung_gui()[1]), ((1, 590, 0), json!({"data": {"syncId": "s1"}, "reqId": "az_2"})));
}

#[test]
fn gui_va_cho_chua_co_khoa_bao_loi() {
    let (_t, h) = app();
    let c = chrome(false); // tab đang hiện: không tự tải lại
    c.co_socket_zalo(URL_WS);
    noi(&h, &c);
    let yc = YeuCauWs::tin_cu(510, None);
    assert_eq!(h.app.autozalo.gui_va_cho(&c, &tab(), &yc, HET_GIO_WS), Err(LOI_CHUA_CO_KHOA.to_string()));
    assert!(c.da_goi().is_empty(), "không lệnh CDP nào: {:?}", c.da_goi());
    // nối khi socket đã mở (thiếu khoá): vẫn chưa gửi
    let mut m = MayNen::moi();
    c.day_su_kien(nhan("R9", &khung_ma_hoa(&khoa_gia(5), 501, 0, r#"{"error_code":0,"error_message":"","data":{"msgs":[]}}"#)));
    mot_vong(&h.app, &mut m, 0);
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::ThieuKhoa);
    assert_eq!(h.app.autozalo.gui_va_cho(&c, &tab(), &yc, HET_GIO_WS), Err(LOI_CHUA_CO_KHOA.to_string()));
    assert!(c.cac_khung_gui().is_empty());
    assert_eq!(dem(&c, "Runtime.queryObjects"), 0);
}

#[test]
fn gui_va_cho_het_gio_bo_cho() {
    let (_t, h) = app();
    let k = khoa_gia(5);
    let (c, mut m) = dang_nghe(&h, &k);
    // Zalo không trả lời
    let (kq, t) = gui_va_cho_bom(&h, &c, &mut m, YeuCauWs::tin_cu(510, None), Duration::from_millis(300));
    assert_eq!(kq, Err("Hết giờ: Zalo chưa trả lời lệnh 510 sau 0.3 s".to_string()));
    assert!(t >= Duration::from_millis(300) && t < Duration::from_secs(2), "{t:?}");
    // az_1 đã thôi chờ: câu trả lời (không id) tới sau thuộc lệnh đang chờ az_2, không bị az_1 (cũ hơn) lấy mất
    zalo_tra_loi(&c, Arc::new(Mutex::new(("R1".into(), k.clone()))), false);
    let (kq, _) = gui_va_cho_bom(&h, &c, &mut m, YeuCauWs::tin_cu(510, None), Duration::from_secs(2));
    assert_eq!(kq.map(|v| v["error_code"].clone()), Ok(json!(0)));
    assert_eq!(c.cac_khung_gui().iter().map(|b| doc_khung_gui(b).1["reqId"].clone()).collect::<Vec<_>>(),
               vec![json!("az_1"), json!("az_2")]);
}

#[test]
fn socket_dong_giua_chung_bao_ngay() {
    // socket Zalo đóng khi lệnh đang chờ: báo lỗi ngay, không chờ hết 10 s
    let (_t, h) = app();
    let (c, mut m) = dang_nghe(&h, &khoa_gia(5));
    c.khi_goi("Runtime.callFunctionOn", |p| if la_lenh_send(p) { vec![dong_ws("R1")] } else { vec![] });
    let (kq, t) = gui_va_cho_bom(&h, &c, &mut m, YeuCauWs::tin_cu(510, None), HET_GIO_WS);
    assert_eq!(kq, Err(LOI_SOCKET_DONG.to_string()));
    assert!(t < Duration::from_secs(1), "{t:?}");
    // tab đóng khi lệnh đang chờ (bộ nghe bị bỏ): cũng báo ngay
    let (_t2, h) = app();
    let (c, mut m) = dang_nghe(&h, &khoa_gia(5));
    c.khi_goi("Runtime.callFunctionOn", |p| {
        if la_lenh_send(p) { vec![su_kien_target("Target.targetDestroyed", json!({"targetId": "T-ZALO"}))] } else { vec![] }
    });
    let (kq, t) = gui_va_cho_bom(&h, &c, &mut m, YeuCauWs::dong_bo(590, json!({})), HET_GIO_WS);
    assert_eq!(kq, Err(LOI_SOCKET_DONG.to_string()));
    assert!(t < Duration::from_secs(1), "{t:?}");
}

#[test]
fn socket_doi_thi_tim_lai() {
    let (_t, h) = app();
    let (k1, k2) = (khoa_gia(5), khoa_gia(11));
    let (c, mut m) = dang_nghe(&h, &k1);
    let nguon = Arc::new(Mutex::new(("R1".to_string(), k1.clone())));
    zalo_tra_loi(&c, nguon.clone(), true);
    for _ in 0..2 {
        let (kq, _) = gui_va_cho_bom(&h, &c, &mut m, YeuCauWs::tin_cu(511, None), HET_GIO_WS);
        assert!(kq.is_ok(), "{kq:?}");
    }
    assert_eq!(dem(&c, "Runtime.queryObjects"), 1, "socket đã tìm thì nhớ lại");
    assert_eq!(dem(&c, "Runtime.releaseObjectGroup"), 1);
    // Zalo Web nối lại: socket mới R2 nhận khoá mới
    c.day_su_kien(nhan("R2", &khung_khoa(&k2)));
    mot_vong(&h.app, &mut m, 0);
    *nguon.lock().unwrap() = ("R2".to_string(), k2.clone());
    let truoc = c.da_goi().len();
    let (kq, _) = gui_va_cho_bom(&h, &c, &mut m, YeuCauWs::tin_cu(511, None), HET_GIO_WS);
    assert_eq!(kq.map(|v| v["data"]["reqId"].clone()), Ok(json!("az_3")));
    let sau: Vec<String> = c.da_goi()[truoc..].iter().map(|(_, m, _)| m.clone()).filter(|m| m != "Runtime.callFunctionOn").collect();
    assert_eq!(sau, vec!["Runtime.releaseObjectGroup", "Runtime.evaluate", "Runtime.queryObjects"],
               "bỏ nhóm đối tượng cũ rồi tìm lại socket");
    // gửi hỏng (socket đã nhớ không gửi được): báo lỗi ngay, lần sau tìm lại socket
    let hong = Arc::new(AtomicBool::new(true));
    let h2 = hong.clone();
    c.tra_loi_khi("Runtime.callFunctionOn", move |p| la_lenh_send(p) && h2.load(Ordering::SeqCst),
                  Ok(json!({"exceptionDetails": {"exception": {"description": "Error: socket đóng"}}})));
    let (kq, t) = gui_va_cho_bom(&h, &c, &mut m, YeuCauWs::tin_cu(511, None), HET_GIO_WS);
    assert!(kq.as_ref().unwrap_err().contains("socket đóng"), "{kq:?}");
    assert!(t < Duration::from_secs(1), "{t:?}");
    hong.store(false, Ordering::SeqCst);
    let (kq, _) = gui_va_cho_bom(&h, &c, &mut m, YeuCauWs::tin_cu(511, None), HET_GIO_WS);
    assert!(kq.is_ok(), "{kq:?}");
    assert_eq!(dem(&c, "Runtime.queryObjects"), 3, "gửi hỏng thì bỏ socket đã nhớ");
}

#[test]
fn cho_luot_doi_luot() {
    // Bộ giới hạn mặc định (1 lời gọi/giây, dồn 3) dựng ở lần xin đầu; đồng hồ thật để lượt hồi theo thời gian.
    let (_t, h) = app();
    let az = &h.app.autozalo;
    let t = Instant::now();
    for _ in 0..3 {
        assert_eq!(az.cho_luot("ws:510", &HeThongThat, Duration::from_secs(5)), Ok(()));
    }
    assert!(t.elapsed() < Duration::from_millis(200), "3 lượt dồn đi ngay: {:?}", t.elapsed());
    // hết lượt, hạn 100 ms không đủ đợi lượt sau (~1 s): báo ngay
    let t = Instant::now();
    assert_eq!(az.cho_luot("ws:510", &HeThongThat, Duration::from_millis(100)), Err("Giới hạn tần suất: chờ quá 0 s".to_string()));
    assert!(t.elapsed() < Duration::from_millis(200), "{:?}", t.elapsed());
    // hạn đủ: đợi ~1 s rồi được
    let t = Instant::now();
    assert_eq!(az.cho_luot("ws:510", &HeThongThat, Duration::from_secs(5)), Ok(()));
    assert!(t.elapsed() >= Duration::from_millis(700) && t.elapsed() < Duration::from_secs(2), "{:?}", t.elapsed());
}

#[test]
fn tay_nghe_gui_ws_va_gui_ws_thang() {
    let (_t, h) = app();
    let k = khoa_gia(5);
    let (c, mut m) = dang_nghe(&h, &k);
    zalo_tra_loi(&c, Arc::new(Mutex::new(("R1".into(), k.clone()))), true);
    let nghe = Arc::new(h.app.autozalo.tay_nghe(Arc::new(HeThongThat)));
    // gui_ws: qua kênh được truyền vào
    let (n2, c2) = (nghe.clone(), c.clone());
    let (kq, _) = chay_va_bom(&h, &mut m, move || n2.gui_ws(&c2, &tab(), &YeuCauWs::tin_cu(610, None), HET_GIO_WS));
    assert_eq!(kq.map(|v| v["data"]["reqId"].clone()), Ok(json!("az_1")));
    // gui_ws_thang: qua kết nối CDP và tab của app; chỉ cho 591
    let n2 = nghe.clone();
    let (kq, _) = chay_va_bom(&h, &mut m, move || {
        n2.gui_ws_thang(&YeuCauWs::dong_bo(591, json!({"syncId": "s1", "toDevice": 0, "reason": 0})), HET_GIO_WS)
    });
    assert_eq!(kq.map(|v| v["data"]["reqId"].clone()), Ok(json!("az_2")));
    assert_eq!(nghe.gui_ws_thang(&YeuCauWs::tin_cu(510, None), HET_GIO_WS), Err(LOI_CMD_CAM.to_string()));
    assert_eq!(c.cac_khung_gui().iter().map(|b| doc_khung_gui(b).0).collect::<Vec<_>>(), vec![(1, 610, 1), (1, 591, 0)]);
    assert_eq!(nghe.cho_luot("decryptGlobalID", Duration::from_secs(5)), Ok(()));
    // mặc định của BoNgheHam: không có kênh gửi, không giới hạn
    struct KhongNghe;
    impl BoNgheHam for KhongNghe {
        fn dung_nghe(&self) {}
    }
    let yc = YeuCauWs::dong_bo(591, json!({}));
    assert_eq!(KhongNghe.gui_ws(&c, &tab(), &yc, HET_GIO_WS), Err(LOI_KHONG_CO_KENH_WS.to_string()));
    assert_eq!(KhongNghe.gui_ws_thang(&yc, HET_GIO_WS), Err(LOI_KHONG_CO_KENH_WS.to_string()));
    assert_eq!(KhongNghe.cho_luot("x", Duration::ZERO), Ok(()));
}

// ---- Chống trùng, câu trả lời hàng đợi ----

fn goi_501(msg_id: &str) -> String {
    json!({"error_code": 0, "error_message": "", "data": {"msgs": [{"msgId": msg_id, "uidFrom": "8123456789012345678",
        "idTo": "0", "content": "x", "msgType": "webchat", "ts": "1733300000123"}]}}).to_string()
}

#[test]
fn khong_ghi_trung_ca_dang_cho() {
    let (_t, h) = app();
    let k = khoa_gia(5);
    let (c, mut m) = dang_nghe(&h, &k);
    let x = "1000000000203";
    c.day_su_kien(nhan("R1", &khung_ma_hoa(&k, 501, 0, &goi_501(x))));
    let bu = json!({"error_code": 0, "error_message": "", "data": {"reqId": "web_9", "lastActionId": "5", "msgs": [
        {"msgId": x, "uidFrom": "8123456789012345678", "idTo": "0", "content": "x", "msgType": "webchat", "ts": "1733300000123"}]}});
    c.day_su_kien(nhan("R1", &khung_ma_hoa(&k, 510, 1, &bu.to_string())));
    mot_vong(&h.app, &mut m, 1_000);
    mot_vong(&h.app, &mut m, 3_000);
    let n: i64 = h.app.run_locked(|c| c.query_row("SELECT COUNT(*) FROM az.su_kien WHERE loai = 'message'", [], |r| r.get(0)).unwrap());
    assert_eq!(n, 1);
}

/// Tab riêng mở mới: Zalo Web tự xin hàng đợi 510; AutoZalo luôn lưu từng tin (không cần công tắc nào).
#[test]
fn tra_loi_hang_doi_cua_zalo_web_thanh_tin() {
    let (_t, h) = app();
    let k = khoa_gia(5);
    let (c, mut m) = dang_nghe(&h, &k);
    let goi = json!({"error_code": 0, "error_message": "", "data": {"reqId": "web_9", "lastActionId": "5", "msgs": [
        {"msgId": "1000000000204", "uidFrom": "8123456789012345678", "idTo": "0", "content": "lúc app tắt", "msgType": "webchat", "ts": "1733300000123"}]}});
    c.day_su_kien(nhan("R1", &khung_ma_hoa(&k, 510, 1, &goi.to_string())));
    mot_vong(&h.app, &mut m, 1_000);
    let (ds, _) = h.app.autozalo.su_kien_tu(0);
    let tin: Vec<&Value> = ds.iter().map(|(_, v)| v).filter(|v| v["loai"] == "message").collect();
    assert_eq!(tin.len(), 1, "{ds:?}");
    assert_eq!(tin[0]["tom_tat"], "Tin cũ: lúc app tắt");
}

// ---- P5 Task 12: sự kiện đồng bộ cho syncMessages, tiến trình đồng bộ ----

/// Khung 601 mang một control `transfer_sync2` (sự kiện `sync_event`).
fn khung_dong_bo(k: &str, act: &str, data: Value) -> String {
    let goi = json!({"error_code": 0, "error_message": "", "data": {"controls": [
        {"content": {"act_type": "transfer_sync2", "act": act, "data": data.to_string()}}]}});
    khung_ma_hoa(k, 601, 0, &goi.to_string())
}

#[test]
fn cho_dong_bo_lay_ca_su_kien_toi_truoc() {
    let (_t, h) = app();
    let k = khoa_gia(5);
    let (c, mut m) = dang_nghe(&h, &k);
    c.day_su_kien(nhan("R1", &khung_dong_bo(&k, "transfer_status", json!({"syncId": "S1", "status": 3}))));
    c.day_su_kien(nhan("R1", &khung_dong_bo(&k, "transfer_status", json!({"syncId": "S2", "status": 4}))));
    mot_vong(&h.app, &mut m, 1_000);
    let nghe = h.app.autozalo.tay_nghe(Arc::new(HeThongGia::moi()));
    assert_eq!(nghe.cho_dong_bo("S2", Duration::from_millis(10)),
               Ok(json!({"act": "transfer_status", "data": {"syncId": "S2", "status": 4}})));
    assert_eq!(nghe.cho_dong_bo("S1", Duration::from_millis(10)).map(|v| v["data"]["status"].clone()), Ok(json!(3)));
    assert!(nghe.cho_dong_bo("S1", Duration::from_millis(10)).is_err(), "đã lấy thì không còn");
    // giữ 10 phút: sự kiện cũ hơn bị bỏ khi có sự kiện mới
    c.day_su_kien(nhan("R1", &khung_dong_bo(&k, "upload_batch", json!({"syncId": "S3", "idx": 0}))));
    mot_vong(&h.app, &mut m, 2_000);
    c.day_su_kien(nhan("R1", &khung_dong_bo(&k, "upload_batch", json!({"syncId": "S4", "idx": 0}))));
    mot_vong(&h.app, &mut m, 2_000 + 600_001);
    assert!(nghe.cho_dong_bo("S3", Duration::from_millis(10)).is_err(), "quá 10 phút");
    assert_eq!(nghe.cho_dong_bo("S4", Duration::from_millis(10)).map(|v| v["act"].clone()), Ok(json!("upload_batch")));
}

#[test]
fn cho_dong_bo_thuc_day_khi_khung_toi() {
    let (_t, h) = app();
    let k = khoa_gia(5);
    let (c, mut m) = dang_nghe(&h, &k);
    let (c2, k2) = (c.clone(), k.clone());
    let t = thread::spawn(move || {
        thread::sleep(Duration::from_millis(150));
        c2.day_su_kien(nhan("R1", &khung_dong_bo(&k2, "transfer_status", json!({"syncId": "S9", "status": 1}))));
    });
    let nghe = h.app.autozalo.tay_nghe(Arc::new(HeThongGia::moi()));
    let (kq, da) = chay_va_bom(&h, &mut m, move || nghe.cho_dong_bo("S9", Duration::from_secs(5)));
    assert_eq!(kq.map(|v| v["data"]["status"].clone()), Ok(json!(1)));
    assert!(da < Duration::from_secs(2), "thức dậy khi khung tới, không chờ hết hạn: {da:?}");
    t.join().unwrap();
}

#[test]
fn tien_trinh_dong_bo_va_xoa() {
    let (_t, h) = app();
    let nghe = h.app.autozalo.tay_nghe(Arc::new(HeThongGia::moi()));
    assert_eq!(h.app.autozalo.tien_trinh_dong_bo(), None);
    nghe.bao_tien_trinh(json!({"loai": "dien_thoai", "trang_thai": 3, "chu": "Hãy xác nhận trên điện thoại"}));
    nghe.bao_tien_trinh(json!({"loai": "hoi_thoai", "tong": 12}));
    assert_eq!(h.app.autozalo.tien_trinh_dong_bo(), Some(json!({"loai": "hoi_thoai", "tong": 12})), "giữ tiến trình mới nhất");
    h.app.autozalo.xoa_tien_trinh();
    assert_eq!(h.app.autozalo.tien_trinh_dong_bo(), None);
}

#[test]
fn stop_dong_tab_truoc_khi_ngat() {
    let (_t, h) = app();
    let c = chrome(true);
    noi(&h, &c);
    productplanner::server::stop(&h);
    let dong: Vec<Value> = c.da_goi().into_iter().filter(|(_, m, _)| m == "Target.closeTarget").map(|(_, _, p)| p).collect();
    assert_eq!(dong, vec![json!({"targetId": "T-ZALO"})]);
}

#[test]
fn dong_tab_rieng_het_gio_2_giay() {
    let (_t, h) = app();
    let c = chrome(true);
    noi(&h, &c);
    c.cham(Duration::from_secs(10));
    let bat_dau = std::time::Instant::now();
    h.app.autozalo.dong_tab_rieng(0);
    assert!(bat_dau.elapsed() < Duration::from_secs(3), "{:?}", bat_dau.elapsed());
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::ChuaDangNhap);
}

// ---- Hộp "Kích hoạt" của Zalo Web (Zalo mở ở tab khác hoặc không dùng quá lâu) ----

fn la_kiem_kich_hoat(p: &Value) -> bool {
    p["expression"].as_str().unwrap_or("").contains("zl-modal")
}

fn co_hop_kich_hoat(c: &ChromeGia, co: bool) {
    c.tra_loi_khi("Runtime.evaluate", la_kiem_kich_hoat, Ok(json!({"result": {"type": "boolean", "value": co}})));
}

fn so_lan_kiem_kich_hoat(c: &ChromeGia) -> usize {
    c.da_goi().iter().filter(|(_, m, p)| m == "Runtime.evaluate" && la_kiem_kich_hoat(p)).count()
}

/// Tab đã có ngữ cảnh nhưng chưa có socket Zalo nào: không được báo "đang nghe".
#[test]
fn chua_co_socket_thi_dang_ket_noi() {
    let (_t, h) = app();
    let c = chrome(true);
    co_hop_kich_hoat(&c, false);
    noi(&h, &c);
    mot_vong(&h.app, &mut MayNen::moi(), 0);
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::DangKetNoi);
    assert_eq!(h.app.autozalo.dong_khay(), "AutoZalo: đang kết nối Zalo Web");
    assert_eq!(TrangThaiChung::DangKetNoi.ma(), "dang_ket_noi");
}

#[test]
fn co_hop_kich_hoat_thi_can_kich_hoat() {
    let (_t, h) = app();
    let c = chrome(true);
    co_hop_kich_hoat(&c, true);
    noi(&h, &c);
    mot_vong(&h.app, &mut MayNen::moi(), 0);
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::CanKichHoat);
    assert_eq!(h.app.autozalo.dong_khay(), "AutoZalo: cần kích hoạt Zalo Web");
    assert_eq!(TrangThaiChung::CanKichHoat.ma(), "can_kich_hoat");
    let bt = c.da_goi().into_iter().find(|(_, m, p)| m == "Runtime.evaluate" && la_kiem_kich_hoat(p)).unwrap().2;
    let bt = bt["expression"].as_str().unwrap();
    assert!(bt.contains("zl-modal__footer__button") && bt.contains("Kích hoạt") && bt.contains("Tab khác") && bt.contains("quá lâu"), "{bt}");
}

#[test]
fn kiem_kich_hoat_moi_5_giay() {
    let (_t, h) = app();
    let c = chrome(true);
    co_hop_kich_hoat(&c, false);
    noi(&h, &c);
    let mut m = MayNen::moi();
    for luc in [0, 1_000, 4_999] {
        mot_vong(&h.app, &mut m, luc);
    }
    assert_eq!(so_lan_kiem_kich_hoat(&c), 1);
    mot_vong(&h.app, &mut m, 5_000);
    assert_eq!(so_lan_kiem_kich_hoat(&c), 2);
}

#[test]
fn dang_nghe_khong_kiem_kich_hoat() {
    let (_t, h) = app();
    let (c, mut m) = dang_nghe(&h, &khoa_gia(5));
    for i in 1..4 {
        mot_vong(&h.app, &mut m, i * 10_000);
    }
    assert_eq!(so_lan_kiem_kich_hoat(&c), 0);
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::DangNghe);
}

/// Người dùng bấm Kích hoạt: Zalo Web nối socket mới, app bắt khoá → đang nghe, không cần Kết nối lại.
#[test]
fn kich_hoat_xong_thi_dang_nghe() {
    let (_t, h) = app();
    let c = chrome(true);
    c.co_socket_zalo(URL_WS);
    co_hop_kich_hoat(&c, true);
    noi(&h, &c);
    let mut m = MayNen::moi();
    mot_vong(&h.app, &mut m, 0);
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::CanKichHoat);
    c.day_su_kien(nhan("R1", &khung_khoa(&khoa_gia(5))));
    mot_vong(&h.app, &mut m, 1_000);
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::DangNghe);
}

#[test]
fn mat_tab_xoa_trang_thai_kich_hoat() {
    let (_t, h) = app();
    let c = chrome(true);
    co_hop_kich_hoat(&c, true);
    noi(&h, &c);
    mot_vong(&h.app, &mut MayNen::moi(), 0);
    c.day_su_kien(su_kien_target("Target.targetDestroyed", json!({"targetId": "T-ZALO"})));
    mot_vong(&h.app, &mut MayNen::moi(), 0);
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::ChuaDangNhap);
    noi(&h, &c);
    co_hop_kich_hoat(&c, false);
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::DangKetNoi, "tab mới chưa kiểm thì không mang trạng thái cũ");
}
