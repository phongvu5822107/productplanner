//! Chạy nền AutoZalo (autozalo::nen): nhịp nối lại / đánh thức / ghi lô / dọn dẹp, không tự mở Chrome hay tạo
//! tab, tự tải lại tab tối đa một lần cho mỗi lần nối, đăng xuất và mất tab, dòng khay không bị chặn khi chờ CDP.
mod common;

use std::net::TcpListener;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::thread;
use std::time::{Duration, Instant};

use common::{ChromeGia, HeThongGia, LanGoi};
use productplanner::autozalo::cdp::SuKienCdp;
use productplanner::autozalo::ham::BoNgheHam;
use productplanner::autozalo::chrome::TabZalo;
use productplanner::autozalo::nen::{chay_nen, mot_vong, HanhDongNen, MayNen, TrangThaiChung};
use productplanner::autozalo::phien::NguCanh;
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
    // có Chrome nhưng không có tab Zalo: không tạo tab
    let c = chrome(true);
    noi(&h, &c);
    c.day_su_kien(su_kien_target("Target.targetDestroyed", json!({"targetId": "T-ZALO"})));
    c.tra_loi("Target.getTargets", Ok(json!({"targetInfos": [{"targetId": "T-MISA", "type": "page", "url": "https://actapp.misa.vn/"}]})));
    let mut m = MayNen::moi();
    for i in 0..5 {
        mot_vong(&h.app, &mut m, i * 30_000);
    }
    assert!(dem(&c, "Target.getTargets") >= 4);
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
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::DangNghe);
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

#[test]
fn mat_tab_thi_gan_lai_khi_tab_xuat_hien() {
    let (_t, h) = app();
    let c = chrome(true);
    noi(&h, &c);
    c.day_su_kien(su_kien_target("Target.targetDestroyed", json!({"targetId": "T-ZALO"})));
    c.tra_loi("Target.getTargets", Ok(json!({"targetInfos": []})));
    let mut m = MayNen::moi();
    mot_vong(&h.app, &mut m, 0);
    assert_eq!(h.app.autozalo.trang_thai(), TrangThaiChung::ChuaDangNhap);
    assert!(loai_su_kien(&h).contains(&"closed".to_string()));
    mot_vong(&h.app, &mut m, 30_000);
    assert_eq!(dem(&c, "Target.attachToTarget"), 0);
    c.tra_loi("Target.getTargets", Ok(json!({"targetInfos": [{"targetId": "T-MOI", "type": "page", "url": "https://chat.zalo.me/"}]})));
    c.tra_loi("Target.attachToTarget", Ok(json!({"sessionId": "S-MOI"})));
    mot_vong(&h.app, &mut m, 60_000);
    let gan: Vec<Value> = c.da_goi().into_iter().filter(|(_, m, _)| m == "Target.attachToTarget").map(|(_, _, p)| p).collect();
    assert_eq!(gan, vec![json!({"targetId": "T-MOI", "flatten": true})]);
    assert_eq!(dem(&c, "Target.createTarget"), 0);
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
    assert_eq!(s, "AutoZalo: đang nghe");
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
    assert_eq!(az.dong_khay(), "AutoZalo: đang nghe");
    // khoá rồi mã 3000 (Zalo Web mở ở nơi khác)
    let mut m = MayNen::moi();
    c.day_su_kien(khung_nhan("R1", &khung("1_1_1_khoa")));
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
