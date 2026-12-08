//! Chrome Automating và tab Zalo (autozalo::chrome): không tự mở Chrome khi không được phép, mở shortcut một
//! lần khi được phép; chỉ gắn vào tab chat.zalo.me có sẵn (không đụng tab khác, không tự tạo tab).
mod common;

use std::io::{Read, Write};
use std::net::TcpListener;
use std::path::PathBuf;
use std::thread;
use std::time::{Duration, Instant};

use common::{ChromeGia, HeThongGia, LanGoi};
use productplanner::autozalo::chrome::{
    dam_bao_chrome, danh_thuc_tab, dua_tab_len, mo_tab_moi, tim_tab, trang_thai_tab, CauHinhChrome, LoiChrome, TabZalo,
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
    let url = dam_bao_chrome(&he, &cau_hinh(cong, Duration::from_secs(2)), true).unwrap();
    assert_eq!(url, format!("ws://127.0.0.1:{cong}/devtools/browser/b1"));
    assert!(lan_mo(&he).is_empty());
}

#[test]
fn mo_shortcut_mot_lan_khi_duoc_mo() {
    let he = HeThongGia::moi();
    let cong = cong_trong();
    chrome_len_sau(cong, Duration::from_millis(1200));
    let ch = cau_hinh(cong, Duration::from_secs(10));
    let bat_dau = Instant::now();
    let url = dam_bao_chrome(&he, &ch, true).unwrap();
    assert_eq!(url, format!("ws://127.0.0.1:{cong}/devtools/browser/b1"));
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

fn lenh_mang(c: &ChromeGia, chuoi: &str) -> Vec<String> {
    c.da_goi().into_iter().filter(|(_, _, p)| p.to_string().contains(chuoi)).map(|(_, m, _)| m).collect()
}

#[test]
fn tim_tab_khong_dung_tab_misa() {
    let c = chrome_co(vec![
        target("T-MISA", "page", "https://actapp.misa.vn/app/popup/INReport"),
        target("T-GIA", "page", "https://chat.zalo.me.evil.example/"),
        target("T-ZALO", "page", "https://chat.zalo.me/"),
    ]);
    let tab = tim_tab(&c).unwrap().unwrap();
    assert_eq!(tab, TabZalo { target_id: "T-ZALO".into(), phien: "S-ZALO".into() });
    let goi = c.da_goi();
    assert_eq!(goi.len(), 2);
    assert_eq!(goi[0].1, "Target.getTargets");
    assert_eq!(goi[1], (None, "Target.attachToTarget".to_string(), json!({"targetId": "T-ZALO", "flatten": true})));
    assert!(lenh_mang(&c, "T-MISA").is_empty());
    assert!(lenh_mang(&c, "T-GIA").is_empty());
}

#[test]
fn tim_tab_bo_qua_service_worker() {
    let c = chrome_co(vec![target("T-SW", "service_worker", "https://chat.zalo.me/sw.js")]);
    assert_eq!(tim_tab(&c).unwrap(), None);
    let c = chrome_co(vec![
        target("T-SW", "service_worker", "https://chat.zalo.me/sw.js"),
        target("T-W", "worker", "https://chat.zalo.me/w.js"),
        target("T-ZALO", "page", "https://chat.zalo.me/?t=1"),
    ]);
    assert_eq!(tim_tab(&c).unwrap().unwrap().target_id, "T-ZALO");
    assert!(lenh_mang(&c, "T-SW").is_empty() && lenh_mang(&c, "T-W").is_empty());
}

#[test]
fn tim_tab_nhan_tab_id_zalo_cho_dang_nhap() {
    let c = chrome_co(vec![
        target("T-KHAC", "page", "https://id.zalo.me/account?continue=https%3A%2F%2Fzalo.me%2Fpc"),
        target("T-ID", "page", "https://id.zalo.me/account?continue=https%3A%2F%2Fchat.zalo.me%2F"),
    ]);
    assert_eq!(tim_tab(&c).unwrap().unwrap().target_id, "T-ID");
    assert!(lenh_mang(&c, "T-KHAC").is_empty());
    // có cả tab chat.zalo.me thì ưu tiên tab đó
    let c = chrome_co(vec![
        target("T-ID", "page", "https://id.zalo.me/account?continue=https%3A%2F%2Fchat.zalo.me%2F"),
        target("T-ZALO", "page", "https://chat.zalo.me/"),
    ]);
    assert_eq!(tim_tab(&c).unwrap().unwrap().target_id, "T-ZALO");
}

#[test]
fn tim_tab_khong_tao_tab() {
    let c = chrome_co(vec![target("T-MISA", "page", "https://actapp.misa.vn/")]);
    assert_eq!(tim_tab(&c).unwrap(), None);
    let goi = c.da_goi();
    assert_eq!(goi.len(), 1);
    assert_eq!(goi[0].1, "Target.getTargets");
    assert!(goi.iter().all(|(_, m, _)| m != "Target.createTarget" && m != "Target.attachToTarget"));
}

#[test]
fn tim_tab_bao_loi_cdp() {
    let c = ChromeGia::moi();
    c.tra_loi("Target.getTargets", Err("CDP Target.getTargets: hết giờ sau 10000 ms".into()));
    assert!(tim_tab(&c).unwrap_err().contains("hết giờ"));
}

#[test]
fn mo_tab_moi_nen() {
    let c = ChromeGia::moi();
    c.tra_loi("Target.createTarget", Ok(json!({"targetId": "T-MOI"})));
    c.tra_loi("Target.attachToTarget", Ok(json!({"sessionId": "S-MOI"})));
    assert_eq!(mo_tab_moi(&c).unwrap(), TabZalo { target_id: "T-MOI".into(), phien: "S-MOI".into() });
    let goi = c.da_goi();
    assert_eq!(goi[0], (None, "Target.createTarget".to_string(), json!({"url": "https://chat.zalo.me/", "background": true})));
    assert_eq!(goi[1], (None, "Target.attachToTarget".to_string(), json!({"targetId": "T-MOI", "flatten": true})));
    assert_eq!(goi.len(), 2);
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
