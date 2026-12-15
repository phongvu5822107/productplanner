//! Chrome Automating và tab Zalo (autozalo::chrome): không tự mở Chrome khi không được phép, mở shortcut một
//! lần khi được phép; tab Zalo riêng do AutoZalo mở, đóng tab Zalo khác (không đụng tab không phải Zalo).
mod common;

use std::io::{Read, Write};
use std::net::TcpListener;
use std::path::PathBuf;
use std::thread;
use std::time::{Duration, Instant};

use common::{ChromeGia, HeThongGia, LanGoi};
use productplanner::autozalo::chrome::{
    dam_bao_chrome, danh_thuc_tab, dong_tab_zalo_khac, dua_tab_len, la_tab_zalo, mo_tab_rieng, mo_tab_tren_tab_trong, trang_thai_tab, CauHinhChrome, ChromeSan, LoiChrome, TabZalo,
    TrangThaiTab,
};
use serde_json::{json, Value};

fn cong_trong() -> u16 {
    TcpListener::bind("127.0.0.1:0").unwrap().local_addr().unwrap().port()
}

fn cau_hinh(cong: u16, cho_mo: Duration) -> CauHinhChrome {
    CauHinhChrome { shortcut: PathBuf::from("C:/Auto/automation_erp/Automating - Chrome.lnk"), cong, cho_mo }
}

fn lan_mo(he: &HeThongGia) -> Vec<PathBuf> {
    he.da_goi()
        .into_iter()
        .filter_map(|g| match g {
            LanGoi::MoMacDinh(p) => Some(p),
            _ => None,
        })
        .collect()
}

/// Chrome giả ở `cong` sau `tre`: trả /json/version cho mỗi kết nối.
fn chrome_len_sau(cong: u16, tre: Duration) {
    thread::spawn(move || {
        thread::sleep(tre);
        let nghe = TcpListener::bind(("127.0.0.1", cong)).unwrap();
        for tcp in nghe.incoming().take(3) {
            let mut tcp = tcp.unwrap();
            let mut buf = [0u8; 2048];
            let _ = tcp.read(&mut buf);
            let than = format!(r#"{{"webSocketDebuggerUrl":"ws://127.0.0.1:{cong}/devtools/browser/b1"}}"#);
            let _ = write!(tcp, "HTTP/1.1 200 OK\r\nContent-Length: {}\r\n\r\n{than}", than.len());
        }
    });
}

#[test]
fn cau_hinh_mac_dinh() {
    let ch = CauHinhChrome::mac_dinh(&PathBuf::from("/goc/productplanner"));
    assert_eq!(ch.shortcut, PathBuf::from("/goc/productplanner/../Auto/automation_erp/Automating - Chrome.lnk"));
    assert_eq!(ch.cong, 9222);
    assert_eq!(ch.cho_mo, Duration::from_secs(45));
}

#[test]
fn khong_tu_mo_chrome_khi_duoc_mo_false() {
    let he = HeThongGia::moi();
    assert_eq!(dam_bao_chrome(&he, &cau_hinh(cong_trong(), Duration::from_secs(2)), false), Err(LoiChrome::ChuaChay));
    assert!(lan_mo(&he).is_empty());
}

#[test]
fn chrome_dang_chay_thi_khong_mo() {
    let he = HeThongGia::moi();
    let cong = cong_trong();
    chrome_len_sau(cong, Duration::ZERO);
    thread::sleep(Duration::from_millis(200));
    let san = dam_bao_chrome(&he, &cau_hinh(cong, Duration::from_secs(2)), true).unwrap();
    assert_eq!(san, ChromeSan { url: format!("ws://127.0.0.1:{cong}/devtools/browser/b1"), vua_mo: false });
    assert!(lan_mo(&he).is_empty());
}

#[test]
fn mo_shortcut_mot_lan_khi_duoc_mo() {
    let he = HeThongGia::moi();
    let cong = cong_trong();
    chrome_len_sau(cong, Duration::from_millis(1200));
    let ch = cau_hinh(cong, Duration::from_secs(10));
    let bat_dau = Instant::now();
    let san = dam_bao_chrome(&he, &ch, true).unwrap();
    assert_eq!(san, ChromeSan { url: format!("ws://127.0.0.1:{cong}/devtools/browser/b1"), vua_mo: true });
    assert_eq!(lan_mo(&he), vec![ch.shortcut.clone()]);
    assert!(bat_dau.elapsed() < Duration::from_secs(4), "thử lại mỗi 1 s: {:?}", bat_dau.elapsed());
}

#[test]
fn het_gio_khi_chrome_khong_len() {
    let he = HeThongGia::moi();
    let bat_dau = Instant::now();
    assert_eq!(dam_bao_chrome(&he, &cau_hinh(cong_trong(), Duration::from_millis(1500)), true), Err(LoiChrome::HetGio));
    let da = bat_dau.elapsed();
    assert!(da >= Duration::from_millis(1400) && da < Duration::from_secs(4), "{da:?}");
    assert_eq!(lan_mo(&he).len(), 1);
}

#[test]
fn khong_mo_duoc_shortcut_bao_loi() {
    let he = HeThongGia::moi();
    *he.loi_mo.lock().unwrap() = Some("không thấy tệp".into());
    let bat_dau = Instant::now();
    match dam_bao_chrome(&he, &cau_hinh(cong_trong(), Duration::from_secs(10)), true) {
        Err(LoiChrome::KhongMoDuoc(e)) => assert!(e.contains("không thấy tệp"), "{e}"),
        khac => panic!("{khac:?}"),
    }
    assert!(bat_dau.elapsed() < Duration::from_secs(2), "không chờ khi mở hỏng");
}

fn target(id: &str, loai: &str, url: &str) -> Value {
    json!({"targetId": id, "type": loai, "title": "", "url": url, "attached": false, "browserContextId": "C1"})
}

fn chrome_co(targets: Vec<Value>) -> ChromeGia {
    let c = ChromeGia::moi();
    c.tra_loi("Target.getTargets", Ok(json!({"targetInfos": targets})));
    c.tra_loi("Target.attachToTarget", Ok(json!({"sessionId": "S-ZALO"})));
    c
}


#[test]
fn dong_tab_zalo_khac_chi_dong_tab_zalo() {
    let c = chrome_co(vec![
        target("T-A", "page", "https://chat.zalo.me/"),
        target("T-B", "page", "https://id.zalo.me/account?continue=https%3A%2F%2Fchat.zalo.me%2F"),
        target("T-KHAC", "page", "https://id.zalo.me/account?continue=https%3A%2F%2Fzalo.me%2Fpc"),
        target("T-M", "page", "https://actapp.misa.vn/app/popup/INReport"),
        target("T-GIA", "page", "https://chat.zalo.me.evil.example/"),
        target("T-SW", "service_worker", "https://chat.zalo.me/sw.js"),
        target("T-GIU", "page", "https://chat.zalo.me/?t=1"),
    ]);
    assert_eq!(dong_tab_zalo_khac(&c, Some("T-GIU")).unwrap(), vec!["T-A".to_string(), "T-B".to_string()]);
    let dong: Vec<Value> = c.da_goi().into_iter().filter(|(_, m, _)| m == "Target.closeTarget").map(|(_, _, p)| p).collect();
    assert_eq!(dong, vec![json!({"targetId": "T-A"}), json!({"targetId": "T-B"})]);
    assert!(c.da_goi().iter().all(|(_, m, _)| m != "Target.attachToTarget" && m != "Target.createTarget"));
}

#[test]
fn dong_tab_zalo_khac_bo_qua_loi_dong() {
    let c = chrome_co(vec![target("T-A", "page", "https://chat.zalo.me/"), target("T-B", "page", "https://chat.zalo.me/")]);
    c.tra_loi_khi("Target.closeTarget", |p| p["targetId"] == "T-A", Err("không có target".into()));
    assert_eq!(dong_tab_zalo_khac(&c, None).unwrap(), vec!["T-B".to_string()]);
}

#[test]
fn dong_tab_zalo_khac_bao_loi_cdp() {
    let c = ChromeGia::moi();
    c.tra_loi("Target.getTargets", Err("CDP Target.getTargets: hết giờ sau 10000 ms".into()));
    assert!(dong_tab_zalo_khac(&c, None).unwrap_err().contains("hết giờ"));
}

#[test]
fn la_tab_zalo_theo_url() {
    assert!(la_tab_zalo("https://chat.zalo.me/"));
    assert!(la_tab_zalo("https://id.zalo.me/account?continue=https%3A%2F%2Fchat.zalo.me%2F"));
    assert!(!la_tab_zalo("https://id.zalo.me/account?continue=https%3A%2F%2Fzalo.me%2Fpc"));
    assert!(!la_tab_zalo("https://chat.zalo.me.evil.example/"));
    assert!(!la_tab_zalo("about:blank"));
}

#[test]
fn mo_tab_rieng_dung_thu_tu() {
    let c = ChromeGia::moi();
    c.tra_loi("Target.createTarget", Ok(json!({"targetId": "T-MOI"})));
    c.tra_loi("Target.attachToTarget", Ok(json!({"sessionId": "S-MOI"})));
    assert_eq!(mo_tab_rieng(&c).unwrap(), TabZalo { target_id: "T-MOI".into(), phien: "S-MOI".into() });
    let goi = c.da_goi();
    assert_eq!(goi, vec![
        (None, "Target.createTarget".to_string(), json!({"url": "about:blank", "background": true})),
        (None, "Target.attachToTarget".to_string(), json!({"targetId": "T-MOI", "flatten": true})),
        (Some("S-MOI".to_string()), "Page.enable".to_string(), json!({})),
        (Some("S-MOI".to_string()), "Network.enable".to_string(), json!({})),
        (Some("S-MOI".to_string()), "Page.navigate".to_string(), json!({"url": "https://chat.zalo.me/"})),
    ]);
}

#[test]
fn mo_tab_rieng_loi_tao_tab() {
    let c = ChromeGia::moi();
    c.tra_loi("Target.createTarget", Err("bị cấm".into()));
    assert_eq!(mo_tab_rieng(&c).unwrap_err(), "bị cấm");
    assert_eq!(c.da_goi().len(), 1);
}

fn tab() -> TabZalo {
    TabZalo { target_id: "T-ZALO".into(), phien: "S-ZALO".into() }
}

fn trang_thai_khi_url(url: &str) -> TrangThaiTab {
    let c = ChromeGia::moi();
    c.tra_loi("Target.getTargetInfo", Ok(json!({"targetInfo": target("T-ZALO", "page", url)})));
    let tt = trang_thai_tab(&c, &tab());
    assert_eq!(c.da_goi()[0], (None, "Target.getTargetInfo".to_string(), json!({"targetId": "T-ZALO"})));
    tt
}

#[test]
fn chat_zalo_la_da_dang_nhap() {
    assert_eq!(trang_thai_khi_url("https://chat.zalo.me/"), TrangThaiTab::DaDangNhap);
}

#[test]
fn id_zalo_la_chua_dang_nhap() {
    assert_eq!(
        trang_thai_khi_url("https://id.zalo.me/account?continue=https%3A%2F%2Fchat.zalo.me%2F"),
        TrangThaiTab::ChuaDangNhap
    );
}

#[test]
fn trang_khac_la_khong_phai_zalo() {
    assert_eq!(trang_thai_khi_url("https://www.google.com/"), TrangThaiTab::KhongPhaiZalo);
    assert_eq!(trang_thai_khi_url("https://chat.zalo.me.evil.example/"), TrangThaiTab::KhongPhaiZalo);
}

#[test]
fn tab_bi_dong_la_mat_tab() {
    let c = ChromeGia::moi();
    c.tra_loi("Target.getTargetInfo", Err("No target with given id found (-32602)".into()));
    assert_eq!(trang_thai_tab(&c, &tab()), TrangThaiTab::MatTab);
}

#[test]
fn danh_thuc_gui_lifecycle_active() {
    let c = ChromeGia::moi();
    danh_thuc_tab(&c, &tab()).unwrap();
    assert_eq!(
        c.da_goi(),
        vec![(Some("S-ZALO".to_string()), "Page.setWebLifecycleState".to_string(), json!({"state": "active"}))]
    );
}

#[test]
fn dua_tab_len_kich_hoat_target() {
    let c = ChromeGia::moi();
    dua_tab_len(&c, &tab()).unwrap();
    assert_eq!(c.da_goi(), vec![(None, "Target.activateTarget".to_string(), json!({"targetId": "T-ZALO"}))]);
}

/// Chrome vừa được Kết nối mở: Zalo chạy ngay trên tab trống Chrome mở sẵn (tab đang hiện) — tab nền mới mà tab hiện
/// tại không phải Zalo thì Zalo Web đòi "Kích hoạt".
#[test]
fn mo_tab_tren_tab_trong_dung_tab_mo_san() {
    let c = chrome_co(vec![
        target("T-M", "page", "https://actapp.misa.vn/app/popup/INReport"),
        target("T-SW", "service_worker", "https://chat.zalo.me/sw.js"),
        target("T-NT", "page", "chrome://newtab/"),
    ]);
    c.tra_loi("Target.attachToTarget", Ok(json!({"sessionId": "S-NT"})));
    assert_eq!(mo_tab_tren_tab_trong(&c).unwrap(), TabZalo { target_id: "T-NT".into(), phien: "S-NT".into() });
    assert_eq!(c.da_goi(), vec![
        (None, "Target.getTargets".to_string(), json!({})),
        (None, "Target.attachToTarget".to_string(), json!({"targetId": "T-NT", "flatten": true})),
        (Some("S-NT".to_string()), "Page.enable".to_string(), json!({})),
        (Some("S-NT".to_string()), "Network.enable".to_string(), json!({})),
        (Some("S-NT".to_string()), "Page.navigate".to_string(), json!({"url": "https://chat.zalo.me/"})),
    ]);
}

#[test]
fn mo_tab_tren_tab_trong_nhan_about_blank_va_new_tab_page() {
    for url in ["about:blank", "chrome://new-tab-page/", "chrome://newtab/"] {
        let c = chrome_co(vec![target("T-NT", "page", url)]);
        c.tra_loi("Target.attachToTarget", Ok(json!({"sessionId": "S-NT"})));
        assert_eq!(mo_tab_tren_tab_trong(&c).unwrap().target_id, "T-NT", "{url}");
    }
}

/// Chrome khôi phục phiên cũ, không có tab trống: mở tab mới ở phía trước (không nền), không đụng tab khác.
#[test]
fn mo_tab_tren_tab_trong_khong_co_thi_mo_tab_truoc() {
    let c = chrome_co(vec![target("T-M", "page", "https://actapp.misa.vn/")]);
    c.tra_loi("Target.createTarget", Ok(json!({"targetId": "T-MOI"})));
    c.tra_loi("Target.attachToTarget", Ok(json!({"sessionId": "S-MOI"})));
    assert_eq!(mo_tab_tren_tab_trong(&c).unwrap().target_id, "T-MOI");
    let tao: Vec<Value> = c.da_goi().into_iter().filter(|(_, m, _)| m == "Target.createTarget").map(|(_, _, p)| p).collect();
    assert_eq!(tao, vec![json!({"url": "about:blank"})]);
    assert!(c.da_goi().iter().all(|(_, m, p)| m != "Target.attachToTarget" || p["targetId"] == "T-MOI"));
    assert!(c.da_goi().iter().all(|(_, m, _)| m != "Target.closeTarget"));
}
