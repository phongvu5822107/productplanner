//! Route AutoZalo (autozalo::api): đúng thứ tự tìm hàm → khoá → giới hạn → đã port → nối Chrome; hàm khoá / Chrome /
//! chưa port không tạo lệnh CDP nào; huỷ lời gọi đang chờ; không lộ cookie, zpw_enk, khoá GCM, imei; trang
//! `/autozalo/` chỉ tại máy; `ui.app` nhận `autozalo`; trang mở đầu theo `ui.app`.
mod common;

use std::net::TcpListener;
use std::sync::Arc;
use std::thread;
use std::time::{Duration, Instant};

use base64::Engine;
use common::http::{get, post};
use common::{ChromeGia, HeThongGia, LanGoi};
use productplanner::autozalo::cdp::SuKienCdp;
use productplanner::autozalo::chrome::TabZalo;
use productplanner::autozalo::danh_muc::danh_muc;
use productplanner::autozalo::ham::da_port;
use productplanner::autozalo::mahoa::{dung_khung, ma_hoa_aes};
use productplanner::autozalo::nen::{mot_vong, MayNen};
use productplanner::autozalo::phien::NguCanh;
use productplanner::autozalo::vanchuyen::{bieu_thuc_fetch, YeuCauHttp, LOI_DA_TAI_LAI_TRANG_LOI, LOI_TAB_DANG_TAI};
use productplanner::paths::Paths;
use productplanner::server::{self, ServerHandle};
use productplanner::{api, ui_settings};
use rusqlite::types::ValueRef;
use serde_json::{json, Value};

const UID: &str = "8000000000000000001";

fn khoa_gia() -> String {
    base64::engine::general_purpose::STANDARD.encode((0u8..32).map(|i| i * 3 + 1).collect::<Vec<_>>())
}

fn app_voi(he: Arc<HeThongGia>) -> (tempfile::TempDir, Arc<ServerHandle>) {
    let t = tempfile::tempdir().unwrap();
    let h = Arc::new(server::build(0, Paths::tai(t.path(), None, None), he, false).unwrap());
    h.app.autozalo.dat_cong(TcpListener::bind("127.0.0.1:0").unwrap().local_addr().unwrap().port());
    (t, h)
}

fn app() -> (tempfile::TempDir, Arc<ServerHandle>) {
    app_voi(Arc::new(HeThongGia::moi()))
}

fn tab() -> TabZalo {
    TabZalo { target_id: "T-ZALO".into(), phien: "S-ZALO".into() }
}

fn nc(zpw_enk: &str, imei: &str) -> NguCanh {
    NguCanh {
        imei: imei.into(),
        ua: "UA".into(),
        language: "vi".into(),
        api_type: 30,
        api_version: 701,
        zpw_enk: zpw_enk.into(),
        uid: UID.into(),
        service_map: json!({"group_poll": ["https://tt-group-poll-wpa.chat.zalo.me"], "group": ["https://tt-group-wpa.chat.zalo.me"]}),
        ws: vec!["wss://ws1-msg.chat.zalo.me".into()],
        settings: json!({}),
        extra_ver: json!({}),
    }
}

fn chrome_zalo() -> ChromeGia {
    ChromeGia::tab_zalo()
}

fn tra_fetch(c: &ChromeGia, status: u16, text: &str) {
    c.tra_fetch(status, text);
}

fn noi_lo_luot(h: &ServerHandle) {
    for (k, v) in [("gioi_han.moi_giay", json!(1000)), ("gioi_han.don_toi_da", json!(1000))] {
        assert_eq!(h.app.goi("autozalo_cai_dat_set", &json!({"khoa": k, "gia_tri": v})).1, 200);
    }
}

fn so_lan_mo(he: &HeThongGia) -> usize {
    he.da_goi().iter().filter(|g| matches!(g, LanGoi::MoMacDinh(_))).count()
}

#[test]
fn khoa_chrome_chua_port_khong_tao_lenh_cdp_nao() {
    let he = Arc::new(HeThongGia::moi());
    let (_t, h) = app_voi(he.clone());
    noi_lo_luot(&h);
    let c = chrome_zalo();
    let ham = danh_muc()["ham"].as_array().unwrap();
    for da_noi in [false, true] {
        if da_noi {
            h.app.autozalo.dat_cho_test(Arc::new(c.clone()), tab(), nc(&khoa_gia(), "imei-gia"));
        }
        let (mut khoa, mut chrome, mut chua_port) = (0, 0, 0);
        for f in ham {
            let ten = f["ten"].as_str().unwrap();
            let nhom = f["khoa"].as_str().unwrap();
            if nhom == "doc" && da_port(ten) {
                continue; // hàm đã port thì có lệnh CDP: kiểm ở test khác
            }
            let (kq, ma) = h.app.goi("autozalo_goi", &json!({"ham": ten, "tham_so": {}}));
            assert_eq!(ma, 400, "{ten}: {kq}");
            match nhom {
                "chrome" => {
                    assert_eq!(kq["khoa"], "chrome", "{ten}");
                    chrome += 1
                }
                "doc" => {
                    assert_eq!(kq["chua_port"], true, "{ten}: {kq}");
                    chua_port += 1
                }
                _ => {
                    assert_eq!(kq["khoa"], nhom, "{ten}: {kq}");
                    assert!(kq["error"].as_str().unwrap().starts_with("Đang khoá: "), "{kq}");
                    khoa += 1
                }
            }
        }
        let da_port_doc = ham.iter().filter(|f| f["khoa"] == "doc" && da_port(f["ten"].as_str().unwrap())).count();
        assert_eq!((khoa, chrome, chua_port + da_port_doc), (100, 3, 70));
        assert_eq!(chua_port, 70 - da_port_doc); // P3 port dần các hàm đọc
        assert!(c.da_goi().is_empty(), "không lệnh CDP nào: {:?}", c.da_goi());
        assert_eq!(so_lan_mo(&he), 0);
    }
}

#[test]
fn get_all_groups_goi_dung_url_va_ghi_nhat_ky() {
    let (_t, h) = app();
    let c = chrome_zalo();
    let khoa = khoa_gia();
    let trong = r#"{"error_code":0,"error_message":"","data":{"version":"1","gridVerMap":{"5123456789012345678":"9"},"so":7161991069879535952}}"#;
    tra_fetch(&c, 200, &json!({"error_code": 0, "error_message": "", "data": ma_hoa_aes(&khoa, trong).unwrap()}).to_string());
    h.app.autozalo.dat_cho_test(Arc::new(c.clone()), tab(), nc(&khoa, "imei-gia"));
    let (kq, ma) = h.app.goi("autozalo_goi", &json!({"ham": "getAllGroups", "tham_so": {}}));
    assert_eq!(ma, 200, "{kq}");
    assert_eq!(kq, json!({"ok": true, "ket_qua": {"version": "1", "gridVerMap": {"5123456789012345678": "9"}, "so": "7161991069879535952"}}));
    let url = "https://tt-group-poll-wpa.chat.zalo.me/api/group/getlg/v4?zpw_ver=701&zpw_type=30";
    let bt = bieu_thuc_fetch(&YeuCauHttp { url: url.into(), method: "GET", body: None }, Duration::from_secs(30));
    assert!(c.da_goi().iter().any(|(_, m, p)| m == "Runtime.evaluate" && p["expression"] == bt.as_str()));
    let (nk, _) = h.app.goi("autozalo_nhat_ky", &json!({}));
    let dong = &nk["items"][0];
    assert_eq!((dong["ham"].clone(), dong["ket_qua"].clone()), (json!("getAllGroups"), json!("ok")));
    // lỗi Zalo: mã lỗi vào nhật ký
    let c2 = chrome_zalo();
    tra_fetch(&c2, 200, r#"{"error_code":114,"error_message":"Tham số sai"}"#);
    h.app.autozalo.dat_cho_test(Arc::new(c2), tab(), nc(&khoa, "imei-gia"));
    let (kq, ma) = h.app.goi("autozalo_goi", &json!({"ham": "getAllGroups"}));
    assert_eq!(ma, 400);
    assert!(kq["error"].as_str().unwrap().contains("Tham số sai"), "{kq}");
    assert_eq!(kq["ma_loi"], 114);
    let (nk, _) = h.app.goi("autozalo_nhat_ky", &json!({}));
    assert_eq!((nk["items"][0]["ket_qua"].clone(), nk["items"][0]["ma_loi"].clone()), (json!("loi"), json!(114)));
}

#[test]
fn khong_lo_bi_mat() {
    let (_t, h) = app();
    let bi_mat = ["BI_MAT_COOKIE", "BI_MAT_KHOA", "BI_MAT_GCM", "BI_MAT_IMEI"];
    let c = chrome_zalo();
    tra_fetch(&c, 200, r#"{"error_code":0,"error_message":"","data":"xyz"}"#);
    c.tra_loi("Network.getCookies", Ok(json!({"cookies": [{"name": "zpw_sek", "value": "BI_MAT_COOKIE", "domain": ".zalo.me", "expires": 1.9e9}]})));
    h.app.autozalo.dat_cho_test(Arc::new(c.clone()), tab(), nc("BI_MAT_KHOA", "BI_MAT_IMEI"));
    let s = |m: &str, p: Value| SuKienCdp { phien: Some("S-ZALO".into()), method: m.into(), params: p };
    c.day_su_kien(s("Network.requestWillBeSentExtraInfo", json!({"requestId": "1",
        "associatedCookies": [{"cookie": {"name": "zpw_sek", "value": "BI_MAT_COOKIE"}}], "headers": {"cookie": "zpw_sek=BI_MAT_COOKIE"}})));
    c.day_su_kien(s("Network.webSocketCreated", json!({"requestId": "R1", "url": "wss://ws1-msg.chat.zalo.me/?t=1"})));
    c.day_su_kien(s("Network.webSocketHandshakeResponseReceived", json!({"requestId": "R1", "response": {"status": 101,
        "requestHeaders": {"Cookie": "zpw_sek=BI_MAT_COOKIE"}}})));
    let khung = dung_khung(1, 1, 1, &json!({"key": "BI_MAT_GCM", "encrypt": 2, "data": "", "error_code": 0}).to_string());
    c.day_su_kien(s("Network.webSocketFrameReceived", json!({"requestId": "R1", "response": {"opcode": 2,
        "payloadData": base64::engine::general_purpose::STANDARD.encode(khung)}})));
    let mut m = MayNen::moi();
    mot_vong(&h.app, &mut m, 0);
    mot_vong(&h.app, &mut m, 5_000); // ghi lô
    noi_lo_luot(&h);
    let mut ra = Vec::new();
    for ten in ["getContext", "getCookie", "getAllGroups"] {
        ra.push(h.app.goi("autozalo_goi", &json!({"ham": ten, "tham_so": {}})).0);
    }
    ra.push(h.app.goi("autozalo_trang_thai", &json!({})).0);
    ra.push(h.app.goi("autozalo_poll", &json!({"since": 0})).0);
    ra.push(h.app.goi("autozalo_su_kien_list", &json!({})).0);
    ra.push(h.app.goi("autozalo_nhat_ky", &json!({})).0);
    let poll = &ra[4];
    assert!(poll["events"].as_array().unwrap().len() >= 2, "{poll}");
    let bang = h.app.run_locked(|conn| {
        let mut chu = String::new();
        for sql in ["SELECT * FROM az.goi", "SELECT * FROM az.su_kien", "SELECT * FROM az.cai_dat"] {
            let mut st = conn.prepare(sql).unwrap();
            let n = st.column_count();
            let mut dong = st.query([]).unwrap();
            while let Some(r) = dong.next().unwrap() {
                for i in 0..n {
                    match r.get_ref(i).unwrap() {
                        ValueRef::Text(t) | ValueRef::Blob(t) => chu.push_str(&String::from_utf8_lossy(t)),
                        khac => chu.push_str(&format!("{khac:?}")),
                    }
                    chu.push('|');
                }
            }
        }
        chu
    });
    assert!(bang.contains("cipher_key") && bang.contains("getAllGroups"), "{bang}");
    let tat_ca = format!("{bang}\n{}", ra.iter().map(Value::to_string).collect::<Vec<_>>().join("\n"));
    for b in bi_mat {
        assert!(!tat_ca.contains(b), "lộ {b}:\n{tat_ca}");
    }
}

#[test]
fn huy_goi_dang_cho() {
    let (_t, h) = app();
    let c = chrome_zalo();
    c.cham(Duration::from_secs(2));
    h.app.autozalo.dat_cho_test(Arc::new(c), tab(), nc(&khoa_gia(), "imei-gia"));
    let app = h.app.clone();
    let t = thread::spawn(move || {
        let bat_dau = Instant::now();
        let kq = app.goi("autozalo_goi", &json!({"ham": "getAllGroups", "tham_so": {}, "id_goi": "g1"}));
        (kq, bat_dau.elapsed())
    });
    thread::sleep(Duration::from_millis(100));
    assert_eq!(h.app.goi("autozalo_huy", &json!({"id_goi": "g1"})).0["da_huy"], true);
    let ((kq, ma), da) = t.join().unwrap();
    assert_eq!((kq["error"].clone(), ma), (json!("Đã huỷ"), 400));
    assert!(da < Duration::from_millis(500), "{da:?}");
    assert_eq!(h.app.goi("autozalo_huy", &json!({"id_goi": "khong-co"})).0["da_huy"], false);
}

#[test]
fn goi_cham_khong_chan_route_khac() {
    let (_t, h) = app();
    let c = chrome_zalo();
    c.cham(Duration::from_secs(2));
    h.app.autozalo.dat_cho_test(Arc::new(c), tab(), nc(&khoa_gia(), "imei-gia"));
    let app = h.app.clone();
    let t = thread::spawn(move || app.goi("autozalo_goi", &json!({"ham": "getAllGroups", "tham_so": {}, "id_goi": "cham"})));
    thread::sleep(Duration::from_millis(100));
    for route in ["ui_settings", "autozalo_trang_thai", "autozalo_nhat_ky", "autozalo_poll"] {
        let bat_dau = Instant::now();
        assert_eq!(h.app.goi(route, &json!({})).1, 200, "{route}");
        assert!(bat_dau.elapsed() < Duration::from_millis(300), "{route}: {:?}", bat_dau.elapsed());
    }
    assert!(!t.is_finished(), "lời gọi phải còn đang chờ trong lúc kiểm các route khác");
    assert_eq!(h.app.goi("autozalo_huy", &json!({"id_goi": "cham"})).0["da_huy"], true);
    assert_eq!(t.join().unwrap().0["error"], "Đã huỷ");
}

#[test]
fn id_goi_dang_dung_bi_tu_choi() {
    let (_t, h) = app();
    let c = chrome_zalo();
    c.cham(Duration::from_secs(2));
    h.app.autozalo.dat_cho_test(Arc::new(c), tab(), nc(&khoa_gia(), "imei-gia"));
    let app = h.app.clone();
    let t = thread::spawn(move || app.goi("autozalo_goi", &json!({"ham": "getAllGroups", "id_goi": "g1"})));
    thread::sleep(Duration::from_millis(100));
    let bat_dau = Instant::now();
    let (kq, ma) = h.app.goi("autozalo_goi", &json!({"ham": "getAllGroups", "id_goi": "g1"}));
    assert_eq!(ma, 400);
    assert_eq!(kq["error"], "id_goi g1 đang được dùng");
    assert!(bat_dau.elapsed() < Duration::from_millis(300));
    // lời gọi đầu vẫn huỷ được
    assert_eq!(h.app.goi("autozalo_huy", &json!({"id_goi": "g1"})).0["da_huy"], true);
    assert_eq!(t.join().unwrap().0["error"], "Đã huỷ");
}

#[test]
fn doi_gioi_han_ap_ngay_va_giu_cua_so_tra_sdt() {
    let (_t, h) = app();
    noi_lo_luot(&h);
    let tra = |h: &ServerHandle| h.app.goi("autozalo_goi", &json!({"ham": "findUser", "tham_so": {"phoneNumber": "0901234567"}})).0;
    // hàm đã port (P3): không có Chrome nên lỗi Chrome; điều cần kiểm là chưa bị giới hạn chặn
    for _ in 0..10 {
        assert!(tra(&h).get("cho_ms").is_none());
    }
    assert!(tra(&h)["cho_ms"].as_u64().unwrap() > 0, "lần 11 trong giờ bị chặn");
    // đổi giới hạn khác không mở lại cửa sổ 1 giờ của tra số điện thoại
    assert_eq!(h.app.goi("autozalo_cai_dat_set", &json!({"khoa": "gioi_han.moi_giay", "gia_tri": 999})).1, 200);
    assert!(tra(&h)["cho_ms"].as_u64().is_some(), "đổi cài đặt không được xoá lịch sử tra trong giờ");
    // nâng mức tra số điện thoại: áp ngay cho cửa sổ đang có
    assert_eq!(h.app.goi("autozalo_cai_dat_set", &json!({"khoa": "gioi_han.tra_sdt_moi_gio", "gia_tri": 11})).1, 200);
    assert!(tra(&h).get("cho_ms").is_none());
    assert!(tra(&h)["cho_ms"].as_u64().is_some());
}

#[test]
fn nhat_ky_khong_chua_so_dien_thoai() {
    let (_t, h) = app();
    let (kq, _) = h.app.goi("autozalo_goi", &json!({"ham": "findUser", "tham_so": {"phoneNumber": "0901234567"}}));
    assert!(kq.get("cho_ms").is_none() && kq.get("khoa").is_none(), "{kq}");
    let (nk, _) = h.app.goi("autozalo_nhat_ky", &json!({}));
    let dong = &nk["items"][0];
    assert_eq!(dong["ham"], "findUser");
    assert_eq!(dong["tham_so_rut_gon"], "phoneNumber(10)");
    let tho: String = h.app.run_locked(|c| c.query_row("SELECT group_concat(ham || tham_so_rut_gon) FROM az.goi", [], |r| r.get(0)).unwrap());
    assert!(!tho.contains("0901234567") && !nk.to_string().contains("0901234567"));
}

#[test]
fn danh_muc_co_trang_thai_ham_va_mo_khoa() {
    let (_t, h) = app();
    let dem = |h: &ServerHandle| {
        let (dm, _) = h.app.goi("autozalo_danh_muc", &json!({}));
        let mut m = std::collections::BTreeMap::new();
        for f in dm["ham"].as_array().unwrap() {
            *m.entry(f["trang_thai_ham"].as_str().unwrap().to_owned()).or_insert(0) += 1;
            if f["trang_thai_ham"] == "khoa" {
                assert!(f["ly_do_khoa"].as_str().unwrap().starts_with("Đang khoá: "));
            }
        }
        assert_eq!(dm["su_kien"].as_array().unwrap().len(), 17);
        m
    };
    let m = dem(&h);
    // P3 port dần: hết hàm Đọc chưa port thì không còn khoá "chua_port"
    let so = |k: &str| m.get(k).copied().unwrap_or(0);
    assert_eq!((so("khoa"), so("chrome"), so("chay") + so("chua_port")), (100, 3, 70));
    // mở nhóm phải gõ đúng tên; Gửi tin/file mở được như nhóm khác (R11)
    let (kq, ma) = h.app.goi("autozalo_cai_dat_set", &json!({"khoa": "mo_khoa.rieng", "gia_tri": true, "xac_nhan": "ghi rieng tu"}));
    assert_eq!(ma, 400, "{kq}");
    let (kq, ma) = h.app.goi("autozalo_cai_dat_set", &json!({"khoa": "mo_khoa.gui", "gia_tri": true, "xac_nhan": "Gửi tin/file"}));
    assert_eq!(ma, 200, "{kq}");
    assert_eq!(kq["mo_khoa"]["gui"], true);
    assert_eq!(kq["nhom_khoa"][0].get("mo_duoc"), None, "{kq}");
    let m = dem(&h);
    assert_eq!((m["khoa"], m["chay"]), (91, 79));
    let (kq, ma) = h.app.goi("autozalo_cai_dat_set", &json!({"khoa": "mo_khoa.rieng", "gia_tri": true, "xac_nhan": "Ghi riêng tư"}));
    assert_eq!(ma, 200, "{kq}");
    assert_eq!(kq["mo_khoa"]["rieng"], true);
    let m = dem(&h);
    assert_eq!(m["khoa"], 74);
    // khoá lại không cần xác nhận
    let (kq, _) = h.app.goi("autozalo_cai_dat_set", &json!({"khoa": "mo_khoa.rieng", "gia_tri": false}));
    assert_eq!(kq["mo_khoa"]["rieng"], false);
    assert_eq!(dem(&h)["khoa"], 91);
    let (kq, _) = h.app.goi("autozalo_cai_dat_set", &json!({"khoa": "mo_khoa.gui", "gia_tri": false}));
    assert_eq!(kq["mo_khoa"]["gui"], false);
    assert_eq!(dem(&h)["khoa"], 100);
    // giá trị sai, khoá lạ
    assert_eq!(h.app.goi("autozalo_cai_dat_set", &json!({"khoa": "gioi_han.moi_giay", "gia_tri": -1})).1, 400);
    assert_eq!(h.app.goi("autozalo_cai_dat_set", &json!({"khoa": "la", "gia_tri": 1})).1, 400);
    let (cd, _) = h.app.goi("autozalo_cai_dat_get", &json!({}));
    assert_eq!(cd["gioi_han"], json!({"moi_giay": 1.0, "don_toi_da": 3, "tra_sdt_moi_gio": 10}));
    assert_eq!(cd["luu_su_kien"], true);
}

/// Cổng P3: mặc định 70 hàm chạy được, không còn hàm "chưa port" hiện ra, 100 khoá, 3 Chrome đảm nhiệm; mở nhóm Phiên thì
/// keepAlive chạy được, syncMessages (chưa port) hiện "chua_port".
#[test]
fn danh_muc_sau_p3() {
    let (_t, h) = app();
    let trang_thai = |h: &ServerHandle| -> std::collections::BTreeMap<String, String> {
        let (dm, _) = h.app.goi("autozalo_danh_muc", &json!({}));
        dm["ham"]
            .as_array()
            .unwrap()
            .iter()
            .map(|f| (f["ten"].as_str().unwrap().to_owned(), f["trang_thai_ham"].as_str().unwrap().to_owned()))
            .collect()
    };
    let dem = |m: &std::collections::BTreeMap<String, String>, k: &str| m.values().filter(|v| *v == k).count();
    let m = trang_thai(&h);
    assert_eq!((dem(&m, "chay"), dem(&m, "chua_port"), dem(&m, "khoa"), dem(&m, "chrome")), (70, 0, 100, 3));
    let (kq, ma) = h.app.goi("autozalo_cai_dat_set", &json!({"khoa": "mo_khoa.phien", "gia_tri": true, "xac_nhan": "Phiên"}));
    assert_eq!(ma, 200, "{kq}");
    let m = trang_thai(&h);
    assert_eq!((m["keepAlive"].as_str(), m["syncMessages"].as_str()), ("chay", "chua_port"));
}

#[test]
fn goi_bi_gioi_han_tra_cho_ms() {
    let (_t, h) = app();
    for _ in 0..3 {
        // getFriendRequestStatus đã port (P3) và thiếu friendId: lỗi tham số, nhưng vẫn tính vào giới hạn
        assert!(h.app.goi("autozalo_goi", &json!({"ham": "getFriendRequestStatus", "tham_so": {}})).0.get("cho_ms").is_none());
    }
    let (kq, ma) = h.app.goi("autozalo_goi", &json!({"ham": "getFriendRequestStatus", "tham_so": {}}));
    assert_eq!(ma, 400);
    assert!(kq["cho_ms"].as_u64().unwrap() > 0, "{kq}");
    let (nk, _) = h.app.goi("autozalo_nhat_ky", &json!({}));
    assert_eq!(nk["items"][0]["ket_qua"], "gioi_han");
    assert_eq!(h.app.goi("autozalo_goi", &json!({"ham": "khongCoHam"})).1, 400);
}

#[test]
fn ket_noi_mo_tab_moi_khi_chua_co() {
    let (_t, h) = app();
    let c = chrome_zalo();
    h.app.autozalo.dat_cho_test(Arc::new(c.clone()), tab(), nc(&khoa_gia(), "imei-gia"));
    c.day_su_kien(SuKienCdp { phien: None, method: "Target.targetDestroyed".into(), params: json!({"targetId": "T-ZALO"}) });
    mot_vong(&h.app, &mut MayNen::moi(), 0);
    c.tra_loi("Target.getTargets", Ok(json!({"targetInfos": []})));
    c.tra_loi("Target.createTarget", Ok(json!({"targetId": "T-MOI"})));
    c.tra_loi("Target.attachToTarget", Ok(json!({"sessionId": "S-MOI"})));
    let (kq, _) = h.app.goi("autozalo_ket_noi", &json!({}));
    assert!(kq["error"].is_string(), "chưa đăng nhập được thì báo lỗi: {kq}");
    let tao: Vec<Value> = c.da_goi().into_iter().filter(|(_, m, _)| m == "Target.createTarget").map(|(_, _, p)| p).collect();
    assert_eq!(tao, vec![json!({"url": "https://chat.zalo.me/", "background": true})]);
    let (tt, _) = h.app.goi("autozalo_trang_thai", &json!({}));
    assert_eq!((tt["chrome"].clone(), tt["tab"].clone(), tt["dang_nhap"].clone()), (json!(true), json!(true), json!(false)));
    // nút Đăng nhập đưa tab lên trước; nút Bắt đầu nhận tin tải lại tab
    assert_eq!(h.app.goi("autozalo_dang_nhap", &json!({})).1, 200);
    assert_eq!(h.app.goi("autozalo_bat_dau_nghe", &json!({})).1, 200);
    let lenh: Vec<(Option<String>, String)> = c.da_goi().into_iter().map(|(s, m, _)| (s, m)).collect();
    assert!(lenh.contains(&(None, "Target.activateTarget".into())));
    assert!(lenh.contains(&(Some("S-MOI".into()), "Page.reload".into())));
}

#[test]
fn trang_thai_va_poll() {
    let (_t, h) = app();
    let (tt, ma) = h.app.goi("autozalo_trang_thai", &json!({}));
    assert_eq!(ma, 200);
    assert_eq!(tt["nghe"], "mat_chrome");
    assert_eq!(tt["moc"], json!({"commit": "7d514b9c1b761521d5763a391858efe64b291430", "phien_ban": "2.4.0+7d514b9"}));
    assert_eq!(tt["cong"], json!(h.app.autozalo.cong()), "giao diện hiện cổng CDP đang dùng");
    h.app.autozalo.dat_cho_test(Arc::new(chrome_zalo()), tab(), nc(&khoa_gia(), "imei-gia"));
    let (tt, _) = h.app.goi("autozalo_trang_thai", &json!({}));
    assert_eq!((tt["chrome"].clone(), tt["dang_nhap"].clone(), tt["nghe"].clone(), tt["uid"].clone()),
               (json!(true), json!(true), json!("dang_nghe"), json!(UID)));
    let (p, _) = h.app.goi("autozalo_poll", &json!({"since": 0}));
    assert_eq!((p["events"].clone(), p["next"].clone(), p["trang_thai"].clone()), (json!([]), json!(0), json!("dang_nghe")));
    h.app.autozalo.tat();
    assert_eq!(h.app.goi("autozalo_trang_thai", &json!({})).0["nghe"], "tat");
}

#[test]
fn moi_route_autozalo_chi_tai_may() {
    let (_t, h) = app();
    let thread = common::chay_server(&h);
    let ten: Vec<&str> = api::routes().iter().map(|(t, _)| *t).filter(|t| t.starts_with("autozalo_")).collect();
    assert_eq!(ten.len(), 16);
    let only = ten.iter().filter(|t| api::LOCAL_ONLY.contains(t)).count();
    let db = ten.iter().filter(|t| api::LOCAL_DB.contains(t)).count();
    assert_eq!((only, db), (9, 7));
    for t in ten {
        assert_eq!(post(h.addr, t, &json!({}), &[("Tailscale-User-Login", "test@example.com")]).ma, 403, "{t}");
    }
    assert_eq!(post(h.addr, "autozalo_trang_thai", &json!({}), &[]).ma, 200);
    server::stop(&h);
    thread.join().unwrap();
}

#[test]
fn trang_autozalo_301_va_403_tu_xa() {
    let (t, h) = app();
    let web = t.path().join("web-autozalo");
    std::fs::create_dir_all(web.join("assets")).unwrap();
    std::fs::write(web.join("index.html"), "AutoZalo <meta name=\"pp-settings\" content=\"\">").unwrap();
    std::fs::write(web.join("assets/a.js"), "hello").unwrap();
    std::fs::create_dir_all(t.path().join("web")).unwrap();
    std::fs::write(t.path().join("web/index.html"), "Product Planner").unwrap();
    let _ = common::chay_server(&h);
    assert_eq!(get(h.addr, "/autozalo", &[]).ma, 301);
    let trang = get(h.addr, "/autozalo/", &[]);
    assert_eq!(trang.ma, 200);
    assert!(trang.chu().contains("AutoZalo"));
    assert_eq!(get(h.addr, "/autozalo/su-kien", &[]).ma, 200);
    assert!(get(h.addr, "/autozalo/assets/a.js", &[]).header("Cache-Control").unwrap().contains("immutable"));
    for duong in ["/autozalo/assets/khong.js", "/autozalo/../data/autozalo.db", "/autozalo/../../web/index.html"] {
        assert_eq!(get(h.addr, duong, &[]).ma, 404, "{duong}");
    }
    for header in [vec![("Tailscale-User-Login", "user")], vec![("Host", "may.tail.ts.net")], vec![("X-Forwarded-For", "127.0.0.1")]] {
        assert_eq!(get(h.addr, "/autozalo/", &header).ma, 403);
    }
    assert_eq!(get(h.addr, "/", &[]).chu(), "Product Planner");
    server::stop(&h);
}

#[test]
fn ui_app_nhan_autozalo() {
    for v in ["planner", "flowdeck", "autozalo"] {
        assert_eq!(ui_settings::validate("ui.app", &json!(v)).unwrap(), json!(v));
    }
    assert!(ui_settings::validate("ui.app", &json!("zalo")).is_err());
    let (_t, h) = app();
    assert_eq!(h.app.goi("ui_settings_set", &json!({"values": {"ui.app": "autozalo"}})).1, 200);
    assert_eq!(h.app.goi("ui_settings", &json!({})).0["values"]["ui.app"], "autozalo");
}

#[test]
fn trang_mo_dau_theo_ui_app_autozalo() {
    let (t, h) = app();
    assert_eq!(productplanner::desktop::duong_mo_dau(&h.app), "/");
    h.app.goi("ui_settings_set", &json!({"values": {"ui.app": "autozalo"}}));
    assert_eq!(productplanner::desktop::duong_mo_dau(&h.app), "/", "chưa có web-autozalo/ thì mở Product Planner");
    std::fs::create_dir_all(t.path().join("web-autozalo")).unwrap();
    std::fs::write(t.path().join("web-autozalo/index.html"), "AutoZalo").unwrap();
    assert_eq!(productplanner::desktop::duong_mo_dau(&h.app), "/autozalo/");
}

#[test]
fn tat_thi_khong_route_nao_noi_chrome() {
    let he = Arc::new(HeThongGia::moi());
    *he.loi_mo.lock().unwrap() = Some("không mở".into());
    let (_t, h) = app_voi(he.clone());
    noi_lo_luot(&h);
    let c = chrome_zalo();
    h.app.autozalo.dat_cho_test(Arc::new(c.clone()), tab(), nc(&khoa_gia(), "imei-gia"));
    h.app.autozalo.tat();
    for (route, p) in [("autozalo_goi", json!({"ham": "getAllGroups"})), ("autozalo_dang_nhap", json!({})), ("autozalo_ket_noi", json!({}))] {
        let (kq, ma) = h.app.goi(route, &p);
        assert_eq!((kq["error"].clone(), ma), (json!("AutoZalo đang tắt"), 400), "{route}");
    }
    assert_eq!(so_lan_mo(&he), 0, "tắt thì không mở Chrome");
    assert!(c.da_goi().is_empty(), "tắt thì không lệnh CDP nào: {:?}", c.da_goi());
    assert_eq!(h.app.goi("autozalo_trang_thai", &json!({})).0["nghe"], "tat");
}

#[test]
fn mau_danh_muc_cua_giao_dien_khop_route() {
    // frontend-autozalo/src/test/danh_muc.json là đầu ra thật của autozalo_danh_muc với cài đặt mặc định; backend đổi
    // (port thêm hàm, đổi lý do khoá…) thì ghi lại bằng: CAP_NHAT_MAU=1 cargo test --test autozalo_api mau_danh_muc
    let (_t, h) = app();
    let (dm, ma) = h.app.goi("autozalo_danh_muc", &json!({}));
    assert_eq!(ma, 200);
    let tep = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../frontend-autozalo/src/test/danh_muc.json");
    if std::env::var_os("CAP_NHAT_MAU").is_some() {
        std::fs::write(&tep, serde_json::to_string_pretty(&dm).unwrap() + "\n").unwrap();
    }
    let mau: Value = serde_json::from_str(&std::fs::read_to_string(&tep).expect("thiếu mẫu danh mục của giao diện")).unwrap();
    assert!(mau == dm, "mẫu danh mục của giao diện lệch route: ghi lại bằng CAP_NHAT_MAU=1");
}

#[test]
fn ket_noi_tai_lai_tab_o_trang_loi_mang() {
    // Máy ngủ dậy: tab Zalo ở trang lỗi mạng của Chrome, Target.getTargetInfo vẫn báo URL chat.zalo.me.
    let (_t, h) = app();
    let c = chrome_zalo();
    h.app.autozalo.dat_cho_test(Arc::new(c.clone()), tab(), nc(&khoa_gia(), "imei-gia"));
    let trang = |href: &str| {
        c.tra_loi_khi("Runtime.evaluate", |p| p["expression"] == "location.href",
                      Ok(json!({"result": {"type": "string", "value": href}})));
    };
    let tai_lai = || c.da_goi().iter().filter(|(s, m, _)| m == "Page.reload" && s.as_deref() == Some("S-ZALO")).count();
    trang("chrome-error://chromewebdata/");
    let (kq, _) = h.app.goi("autozalo_ket_noi", &json!({}));
    assert_eq!(kq["error"], LOI_DA_TAI_LAI_TRANG_LOI, "{kq}");
    assert_eq!(tai_lai(), 1, "Kết nối tải lại tab đang ở trang lỗi mạng");
    // tab đang tải dở: báo chờ, không tải lại
    trang("about:blank");
    let (kq, _) = h.app.goi("autozalo_ket_noi", &json!({}));
    assert_eq!(kq["error"], LOI_TAB_DANG_TAI, "{kq}");
    assert_eq!(tai_lai(), 1);
    // trang Zalo bình thường: Kết nối như cũ
    trang("https://chat.zalo.me/");
    let (kq, _) = h.app.goi("autozalo_ket_noi", &json!({}));
    assert!(kq.get("error").is_none(), "{kq}");
    assert_eq!(tai_lai(), 1);
}

#[test]
fn goi_ham_zalo_da_bo_bao_ro() {
    // R10: hàm bị loại vì Zalo Web đã bỏ endpoint vẫn có trong zca-js; báo đúng lý do, không gửi gì tới Zalo.
    let (_t, h) = app();
    let c = chrome_zalo();
    h.app.autozalo.dat_cho_test(Arc::new(c.clone()), tab(), nc(&khoa_gia(), "imei-gia"));
    let (kq, _) = h.app.goi("autozalo_goi", &json!({"ham": "getGroupChatHistory", "tham_so": {"groupId": "1"}}));
    let loi = kq["error"].as_str().unwrap_or_default();
    assert!(loi.starts_with("Zalo đã bỏ hàm getGroupChatHistory trên bản web"), "{kq}");
    assert!(loi.contains("getCloudMessage"), "gợi ý hàm thay thế: {loi}");
    assert!(c.da_goi().is_empty(), "không gửi lệnh CDP nào");
    let (kq, _) = h.app.goi("autozalo_goi", &json!({"ham": "khongCoHam", "tham_so": {}}));
    assert_eq!(kq["error"], "Không có hàm khongCoHam trong zca-js 7d514b9");
}

#[test]
fn ham_ghi_dut_giua_chung_bao_chua_ro() {
    // spec, Gọi hàm (R10): POST dạng form không có preflight, Zalo có thể đã xử lý dù trình duyệt chặn đọc phản hồi.
    const CHUA_RO: &str = " — chưa rõ Zalo đã thực hiện hay chưa: kiểm tra trên Zalo trước khi gọi lại";
    let (_t, h) = app();
    noi_lo_luot(&h);
    let (kq, ma) = h.app.goi("autozalo_cai_dat_set", &json!({"khoa": "mo_khoa.cong_khai", "gia_tri": true, "xac_nhan": "Ghi công khai"}));
    assert_eq!(ma, 200, "{kq}");
    let doi_ten = json!({"ham": "changeGroupName", "tham_so": {"name": "Nhóm A", "groupId": "1000000000000000019"}});
    let loi_fetch = || {
        let c = chrome_zalo();
        c.tra_loi_khi("Runtime.evaluate", |p| p["expression"].as_str().unwrap_or("").contains("fetch("),
                      Ok(json!({"exceptionDetails": {"text": "Uncaught", "exception": {"description": "TypeError: Failed to fetch"}}})));
        c
    };
    // hàm ghi, fetch hỏng giữa chừng → chưa rõ
    h.app.autozalo.dat_cho_test(Arc::new(loi_fetch()), tab(), nc(&khoa_gia(), "imei-gia"));
    let (kq, _) = h.app.goi("autozalo_goi", &doi_ten);
    assert_eq!(kq["error"], format!("Lỗi trong tab Zalo: TypeError: Failed to fetch{CHUA_RO}"));
    // hàm Đọc: giữ nguyên câu lỗi
    h.app.autozalo.dat_cho_test(Arc::new(loi_fetch()), tab(), nc(&khoa_gia(), "imei-gia"));
    let (kq, _) = h.app.goi("autozalo_goi", &json!({"ham": "getAllGroups", "tham_so": {}}));
    assert_eq!(kq["error"], "Lỗi trong tab Zalo: TypeError: Failed to fetch");
    // phản hồi tới nhưng không giải mã được → chưa rõ
    let c = chrome_zalo();
    tra_fetch(&c, 200, "<html>bảo trì</html>");
    h.app.autozalo.dat_cho_test(Arc::new(c), tab(), nc(&khoa_gia(), "imei-gia"));
    let (kq, _) = h.app.goi("autozalo_goi", &doi_ten);
    assert_eq!(kq["error"], format!("Không giải mã được phản hồi Zalo{CHUA_RO}"));
    // tab đã rời chat.zalo.me trước khi gửi → chắc chắn chưa gửi, không thêm
    let c = ChromeGia::moi();
    c.tra_loi("Target.getTargetInfo", Ok(json!({"targetInfo": {"targetId": "T-ZALO", "type": "page", "url": "https://example.com/"}})));
    h.app.autozalo.dat_cho_test(Arc::new(c), tab(), nc(&khoa_gia(), "imei-gia"));
    let (kq, _) = h.app.goi("autozalo_goi", &doi_ten);
    assert_eq!(kq["error"], "Tab Zalo không còn ở chat.zalo.me");
    // huỷ lúc đang chờ Zalo → chưa rõ
    let c = chrome_zalo();
    c.cham(Duration::from_secs(2));
    h.app.autozalo.dat_cho_test(Arc::new(c), tab(), nc(&khoa_gia(), "imei-gia"));
    let app = h.app.clone();
    let mut yc = doi_ten.clone();
    yc["id_goi"] = json!("g-ghi");
    let t = thread::spawn(move || app.goi("autozalo_goi", &yc));
    thread::sleep(Duration::from_millis(100));
    assert_eq!(h.app.goi("autozalo_huy", &json!({"id_goi": "g-ghi"})).0["da_huy"], true);
    assert_eq!(t.join().unwrap().0["error"], format!("Đã huỷ{CHUA_RO}"));
}

/// R11 (Review Focus 3): lời gọi có tệp chờ 30 s cộng 60 s mỗi tệp (tải theo khúc, chờ `file_done`).
#[test]
fn han_cho_tinh_theo_so_tep() {
    use productplanner::autozalo::api::han_cho_goi;
    let tep = json!({"ten": "a.txt", "mime": "text/plain", "base64": "YQ=="});
    assert_eq!(han_cho_goi(&json!({"groupId": "1"})), Duration::from_secs(30));
    assert_eq!(han_cho_goi(&json!({"sources": tep, "threadId": "1"})), Duration::from_secs(90));
    assert_eq!(han_cho_goi(&json!({"message": {"msg": "x", "attachments": [tep, tep]}, "threadId": "1"})),
               Duration::from_secs(150));
    assert_eq!(han_cho_goi(&json!(null)), Duration::from_secs(30));
}

#[test]
fn huy_thi_ham_nhieu_buoc_khong_gui_tiep() {
    // spec: "huỷ được". Route thôi chờ (huỷ, hết giờ) thì luồng chạy hàm không được gửi tiếp các bước còn lại: logout có 3
    // bước (lấy token, đăng xuất, gọi setsid); huỷ lúc bước đầu còn chạy → không có bước đăng xuất.
    let (_t, h) = app();
    noi_lo_luot(&h);
    let (kq, ma) = h.app.goi("autozalo_cai_dat_set", &json!({"khoa": "mo_khoa.pha_huy", "gia_tri": true, "xac_nhan": "Phá huỷ"}));
    assert_eq!(ma, 200, "{kq}");
    let c = chrome_zalo();
    for (url, text) in [
        ("https://id.zalo.me/jr/logout-token", r#"{"error_code":0,"data":{"token":"tk"}}"#),
        ("https://id.zalo.me/account/logout", r#"<script>x = {listSetSidUrls: ["https://oa.zalo.me/setsid?a=1"]}</script>"#),
        ("https://oa.zalo.me/setsid", ""),
    ] {
        c.tra_loi_khi("Runtime.evaluate", move |p| p["expression"].as_str().unwrap_or("").contains(url),
                      Ok(json!({"result": {"type": "object", "value": {"status": 200, "text": text}}})));
    }
    c.cham(Duration::from_millis(150));
    h.app.autozalo.dat_cho_test(Arc::new(c.clone()), tab(), nc(&khoa_gia(), "imei-gia"));
    let app = h.app.clone();
    let t = thread::spawn(move || app.goi("autozalo_goi", &json!({"ham": "logout", "tham_so": {}, "xac_nhan": "logout", "id_goi": "g-dx"})));
    thread::sleep(Duration::from_millis(60));
    assert_eq!(h.app.goi("autozalo_huy", &json!({"id_goi": "g-dx"})).0["da_huy"], true);
    assert!(t.join().unwrap().0["error"].as_str().is_some_and(|e| e.starts_with("Đã huỷ")));
    // chờ luồng chạy hàm dừng hẳn (không còn lệnh CDP mới trong 1 s)
    let mut truoc = usize::MAX;
    while c.da_goi().len() != truoc {
        truoc = c.da_goi().len();
        thread::sleep(Duration::from_secs(1));
    }
    let fetch = c.cac_fetch();
    assert!(!fetch.iter().any(|f| f.contains("account/logout") || f.contains("setsid")), "{fetch:?}");
    assert_eq!(h.app.goi("autozalo_trang_thai", &json!({})).0["nghe"], "dang_nghe", "chưa đăng xuất thì không dừng nghe");
}

#[test]
fn logout_qua_route_dung_nghe() {
    // R2: logout qua tab thành công thì dừng bộ nghe như khi mất phiên (tay dừng nghe của route).
    let (_t, h) = app();
    noi_lo_luot(&h);
    let (kq, ma) = h.app.goi("autozalo_cai_dat_set", &json!({"khoa": "mo_khoa.pha_huy", "gia_tri": true, "xac_nhan": "Phá huỷ"}));
    assert_eq!(ma, 200, "{kq}");
    let c = chrome_zalo();
    for (url, text) in [
        ("https://id.zalo.me/jr/logout-token", r#"{"error_code":0,"data":{"token":"tk"}}"#),
        ("https://id.zalo.me/account/logout", r#"<script>x = {listSetSidUrls: ["https://oa.zalo.me/setsid?a=1"]}</script>"#),
        ("https://oa.zalo.me/setsid", ""),
    ] {
        c.tra_loi_khi("Runtime.evaluate", move |p| p["expression"].as_str().unwrap_or("").contains(url),
                      Ok(json!({"result": {"type": "object", "value": {"status": 200, "text": text}}})));
    }
    h.app.autozalo.dat_cho_test(Arc::new(c), tab(), nc(&khoa_gia(), "imei-gia"));
    assert_eq!(h.app.goi("autozalo_trang_thai", &json!({})).0["nghe"], "dang_nghe");
    let (kq, ma) = h.app.goi("autozalo_goi", &json!({"ham": "logout", "tham_so": {}, "xac_nhan": "logout"}));
    assert_eq!((ma, kq["ket_qua"].clone()), (200, json!({"status": true})), "{kq}");
    let tt = h.app.goi("autozalo_trang_thai", &json!({})).0;
    assert_eq!((tt["dang_nhap"].clone(), tt["nghe"].clone()), (json!(false), json!("chua_dang_nhap")), "{tt}");
}

// ---- P5 Task 8: công tắc Tự bù tin lỡ ----

#[test]
fn cai_dat_bu_can_luu_su_kien() {
    let (_t, h) = app();
    let dat = |k: &str, v: bool| h.app.goi("autozalo_cai_dat_set", &json!({"khoa": k, "gia_tri": v}));
    assert_eq!(dat("luu_su_kien", false).1, 200);
    let (kq, ma) = dat("bu.bat", true);
    assert_eq!(ma, 400, "{kq}");
    assert_eq!(kq["error"], "Bật Lưu sự kiện trước khi bật Tự bù tin lỡ");
    assert_eq!(h.app.goi("autozalo_cai_dat_get", &json!({})).0["bu"]["bat"], false);
    assert_eq!(dat("luu_su_kien", true).1, 200);
    let (kq, ma) = dat("bu.bat", true);
    assert_eq!(ma, 200, "{kq}");
    assert_eq!(kq["bu"]["bat"], true);
    // tắt Lưu sự kiện thì Tự bù tin lỡ tắt theo
    let (kq, _) = dat("luu_su_kien", false);
    assert_eq!((kq["luu_su_kien"].clone(), kq["bu"]["bat"].clone()), (json!(false), json!(false)));
    assert_eq!(dat("bu.bat", false).1, 200);
    assert_eq!(h.app.goi("autozalo_cai_dat_set", &json!({"khoa": "bu.bat", "gia_tri": "x"})).1, 400);
}

#[test]
fn cai_dat_co_bu_va_moc() {
    let (_t, h) = app();
    let (cd, _) = h.app.goi("autozalo_cai_dat_get", &json!({}));
    assert_eq!(cd["bu"], json!({"bat": false, "moc": {}}));
    h.app.run_locked(|c| productplanner::autozalo::kho::ghi_lo(c, &[], &[("510_1".into(), "123".into())], 1_793_845_800_000).unwrap());
    let (cd, _) = h.app.goi("autozalo_cai_dat_get", &json!({}));
    assert_eq!(cd["bu"], json!({"bat": false, "moc": {"510_1": "123"}}));
}
