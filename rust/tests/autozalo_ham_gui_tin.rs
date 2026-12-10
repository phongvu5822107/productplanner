//! Plan P3 Task 13: nhóm Gửi tin (khoá cứng) khớp zca-js @7d514b9 (fixture `yeu_cau/`, nhóm `gui_tin`): sendMessage (chữ,
//! styles, mentions, quote, urgency, ttl, tệp đính kèm theo đúng thứ tự zca-js), sendVideo, sendVoice (HEAD trong tab
//! lấy content-length; lỗi hay bị chặn → fileSize 0). Khoá (R11): mặc định khoá, mở bằng đúng tên nhóm, khoá lại thì chặn.
mod common;

use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Arc;

use common::yeu_cau::{self, cac_ca, ngu_canh, ngu_canh_cua_ca, tab, NgheFixture};
use common::{ChromeGia, HeThongGia};
use productplanner::autozalo::ham::chung::LoiZalo;
use productplanner::autozalo::ham::{goi_ham, LoiGoi, MoiTruong};
use serde_json::json;

const DS: [&str; 3] = ["sendMessage", "sendVideo", "sendVoice"];

#[test]
fn gui_tin_khop_zca_js() {
    yeu_cau::kiem_ham(&DS, 26);
}

#[test]
fn gui_tin_van_khoa() {
    yeu_cau::kiem_van_khoa(&DS);
}

/// App thật (route) có Chrome giả theo `ca`, giới hạn tần suất nới rộng, nhóm Gửi tin/file đã mở bằng đúng tên (R11).
fn app_mo_gui(ca: &serde_json::Value) -> (tempfile::TempDir, productplanner::server::ServerHandle, ChromeGia) {
    let t = tempfile::tempdir().unwrap();
    let h = productplanner::server::build(0, productplanner::paths::Paths::tai(t.path(), None, None),
                                          Arc::new(HeThongGia::moi()), false).unwrap();
    h.app.autozalo.dat_cong(std::net::TcpListener::bind("127.0.0.1:0").unwrap().local_addr().unwrap().port());
    let c = yeu_cau::chrome_cho_ca(ca);
    h.app.autozalo.dat_cho_test(Arc::new(c.clone()), tab(), ngu_canh_cua_ca(ca, &ngu_canh()));
    for (k, v) in [("gioi_han.moi_giay", json!(1000)), ("gioi_han.don_toi_da", json!(1000))] {
        assert_eq!(h.app.goi("autozalo_cai_dat_set", &json!({"khoa": k, "gia_tri": v})).1, 200);
    }
    // chưa mở: bị chặn, không lệnh CDP nào
    let (kq, _) = h.app.goi("autozalo_goi", &json!({"ham": "sendMessage", "tham_so": ca["dau_vao"]}));
    assert!(kq["error"].as_str().is_some_and(|e| e.starts_with("Đang khoá")), "{kq}");
    assert!(c.da_goi().is_empty());
    let (kq, ma) = h.app.goi("autozalo_cai_dat_set", &json!({"khoa": "mo_khoa.gui", "gia_tri": true, "xac_nhan": "Gửi tin/file"}));
    assert_eq!(ma, 200, "{kq}");
    (t, h, c)
}

/// Ca sendMessage chỉ có chữ, gửi tới bạn bè (một yêu cầu `sms`).
fn ca_tin_chu() -> serde_json::Value {
    cac_ca("sendMessage").into_iter()
        .find(|c| c.get("ket_qua_mong_doi").is_some() && c["yeu_cau"].as_array().is_some_and(|a| a.len() == 1)
              && c["yeu_cau"][0]["url"].as_str().unwrap().contains("/api/message/sms"))
        .unwrap()
}

/// Review Focus 5 của plan R11: mở nhóm rồi chạy qua route → đúng như zca-js.
#[test]
fn gui_tin_mo_khoa_thi_chay_duoc() {
    let ca = ca_tin_chu();
    let (_t, h, c) = app_mo_gui(&ca);
    let (kq, _) = h.app.goi("autozalo_goi", &json!({"ham": "sendMessage", "tham_so": ca["dau_vao"]}));
    let mut mong = ca["ket_qua_mong_doi"].clone();
    productplanner::autozalo::mahoa::so_lon_thanh_chuoi(&mut mong);
    assert_eq!((kq["ok"].clone(), kq["ket_qua"].clone()), (json!(true), mong), "{kq}");
    assert_eq!(c.cac_fetch().len(), 1);
}

/// Review Focus 2 của plan R11: khoá lại thì lời gọi kế tiếp bị chặn ngay, không thêm lệnh CDP.
#[test]
fn gui_tin_mo_roi_khoa_lai() {
    let ca = ca_tin_chu();
    let (_t, h, c) = app_mo_gui(&ca);
    assert_eq!(h.app.goi("autozalo_goi", &json!({"ham": "sendMessage", "tham_so": ca["dau_vao"]})).0["ok"], true);
    let (kq, ma) = h.app.goi("autozalo_cai_dat_set", &json!({"khoa": "mo_khoa.gui", "gia_tri": false}));
    assert_eq!((ma, kq["mo_khoa"]["gui"].clone()), (200, json!(false)), "{kq}");
    let truoc = c.da_goi().len();
    let (kq, _) = h.app.goi("autozalo_goi", &json!({"ham": "sendMessage", "tham_so": ca["dau_vao"]}));
    assert!(kq["error"].as_str().is_some_and(|e| e.starts_with("Đang khoá")), "{kq}");
    assert_eq!(c.da_goi().len(), truoc, "đã khoá lại thì không lệnh CDP nào");
}

#[test]
fn mat_tab_giua_chung_dung_ngay() {
    // Ảnh có chú thích: tải ảnh rồi mới gửi tin (chú thích nằm trong tin ảnh). Tab mất sau khi tải → không gửi tin.
    let ca = cac_ca("sendMessage").into_iter()
        .find(|c| c["yeu_cau"].as_array().is_some_and(|a| a.len() == 2 && a[1]["url"].as_str().unwrap().contains("photo_original/send")))
        .unwrap();
    let c = yeu_cau::chrome_cho_ca(&ca);
    let dem = Arc::new(AtomicUsize::new(0));
    c.tra_loi_khi("Target.getTargetInfo", move |_| dem.fetch_add(1, Ordering::SeqCst) >= 1,
                  Err("No target with given id found".into()));
    let nc = ngu_canh_cua_ca(&ca, &ngu_canh());
    let he = yeu_cau::he_thong_cua_ca(&ca);
    let nghe = NgheFixture::cua_ca(&ca);
    let kq = goi_ham(&MoiTruong { kenh: &c, tab: &tab(), nc: &nc, he: &he, nghe: Some(&nghe) }, "sendMessage", &ca["dau_vao"]);
    assert!(matches!(kq, Err(LoiGoi::Zalo(LoiZalo::Tab(_)))), "{kq:?}");
    assert_eq!(c.cac_fetch().len(), 1, "chỉ yêu cầu tải ảnh, không gửi tin");
}

/// Ca có chữ và tệp `.txt` (`sms` → `asyncfile/upload` → `asyncfile/msg`): tin chữ đi trước, rồi mất tab.
fn ca_chu_va_tep_txt() -> serde_json::Value {
    cac_ca("sendMessage").into_iter()
        .find(|c| c["yeu_cau"].as_array().is_some_and(|a| a.len() == 3 && a[1]["url"].as_str().unwrap().contains("asyncfile/upload")))
        .unwrap()
}

/// R11 (Review Focus 4): tin chữ đã gửi mà phần tệp hỏng → lỗi ghi rõ phần đã gửi kèm msgId.
#[test]
fn tin_chu_da_gui_thi_bao_ro() {
    let ca = ca_chu_va_tep_txt();
    let c = yeu_cau::chrome_cho_ca(&ca);
    let dem = Arc::new(AtomicUsize::new(0));
    c.tra_loi_khi("Target.getTargetInfo", move |_| dem.fetch_add(1, Ordering::SeqCst) >= 1,
                  Err("No target with given id found".into()));
    let nc = ngu_canh_cua_ca(&ca, &ngu_canh());
    let he = yeu_cau::he_thong_cua_ca(&ca);
    let nghe = NgheFixture::cua_ca(&ca);
    let kq = goi_ham(&MoiTruong { kenh: &c, tab: &tab(), nc: &nc, he: &he, nghe: Some(&nghe) }, "sendMessage", &ca["dau_vao"]);
    let msg_id = ca["ket_qua_mong_doi"]["message"]["msgId"].to_string();
    match kq {
        Err(LoiGoi::DaGuiMotPhan { da_gui, loi }) => {
            assert!(da_gui.contains("tin chữ đã gửi") && da_gui.contains(&msg_id), "{da_gui}");
            assert!(matches!(*loi, LoiGoi::Zalo(LoiZalo::Tab(_))), "{loi:?}");
        }
        khac => panic!("mong DaGuiMotPhan, được {khac:?}"),
    }
    assert_eq!(c.cac_fetch().len(), 1, "chỉ tin chữ đã đi");
}

/// R11: qua route, thông báo lỗi nối phần đã gửi; nhật ký ghi `loi`.
#[test]
fn mot_phan_noi_vao_thong_bao_route() {
    let ca = ca_chu_va_tep_txt();
    let (_t, h, c) = app_mo_gui(&ca);
    let dem = Arc::new(AtomicUsize::new(0));
    c.tra_loi_khi("Target.getTargetInfo", move |_| dem.fetch_add(1, Ordering::SeqCst) >= 1,
                  Err("No target with given id found".into()));
    let (kq, _) = h.app.goi("autozalo_goi", &json!({"ham": "sendMessage", "tham_so": ca["dau_vao"]}));
    let msg_id = ca["ket_qua_mong_doi"]["message"]["msgId"].to_string();
    let loi = kq["error"].as_str().unwrap_or_default();
    assert!(loi.contains(&format!("tin chữ đã gửi (msgId {msg_id})")), "{kq}");
    let (nk, _) = h.app.goi("autozalo_nhat_ky", &json!({}));
    assert_eq!(nk["items"][0]["ket_qua"], "loi", "{nk}");
}

#[test]
fn head_bi_chan_thi_file_size_0() {
    // Ca fixture có fileSize 0; thay HEAD bằng lỗi trong tab (CORS chặn, mất mạng): vẫn gửi đúng như vậy.
    let ca = cac_ca("sendVideo").into_iter().find(|c| c["dau_vao"]["threadId"] == "100000000000000094"
        && c["yeu_cau"][0]["phan_hoi"]["headers"] == json!({})).unwrap();
    let c = yeu_cau::chrome_cho_ca(&ca);
    let head = Arc::new(AtomicUsize::new(0));
    let dem = head.clone();
    c.tra_loi_khi("Runtime.evaluate", move |p| {
        let co = p["expression"].as_str().unwrap_or("").contains("method: \"HEAD\"");
        dem.fetch_add(usize::from(co), Ordering::SeqCst);
        co
    }, Ok(json!({"exceptionDetails": {"text": "Uncaught", "exception": {"description": "TypeError: Failed to fetch"}}})));
    let nc = ngu_canh_cua_ca(&ca, &ngu_canh());
    let he = yeu_cau::he_thong_cua_ca(&ca);
    let kq = goi_ham(&MoiTruong { kenh: &c, tab: &tab(), nc: &nc, he: &he, nghe: None }, "sendVideo", &ca["dau_vao"]);
    assert_eq!(kq.map(|v| v["msgId"].clone()), Ok(json!(6866134540823_i64)));
    assert!(head.load(Ordering::SeqCst) >= 1, "HEAD phải chạy (và bị lỗi)");
}

#[test]
fn tham_so_sai_gui_tin_khong_goi_zalo() {
    let nc = ngu_canh();
    let anh = json!({"ten": "a.png", "mime": "image/png", "base64": "abc"});
    for (ham, dau_vao) in [
        // id dạng số JSON
        ("sendMessage", json!({"message": "x", "threadId": 1e19})),
        ("sendVideo", json!({"options": {"videoUrl": "https://x/a.mp4", "thumbnailUrl": "https://x/a.jpg"}, "threadId": 1e19})),
        ("sendVoice", json!({"options": {"voiceUrl": "https://x/a.m4a"}, "threadId": 1e19})),
        ("sendMessage", json!({"message": 5, "threadId": "1"})),
        ("sendMessage", json!({"message": {"msg": "x", "urgency": 5}, "threadId": "1"})),
        ("sendMessage", json!({"message": {"msg": "x", "styles": "b"}, "threadId": "1"})),
        ("sendMessage", json!({"message": {"msg": "x", "mentions": "a"}, "threadId": "1", "type": 1})),
        // mention nhóm có pos/len không phải số (zca-js ép kiểu kiểu JS, ở đây báo lỗi thay vì lặng lẽ bỏ)
        ("sendMessage", json!({"message": {"msg": "@Bạn", "mentions": [{"pos": "0", "uid": "5", "len": 4}]}, "threadId": "1", "type": 1})),
        ("sendMessage", json!({"message": {"msg": "@Bạn", "mentions": [{"pos": 0, "uid": "5", "len": "4"}]}, "threadId": "1", "type": 1})),
        ("sendMessage", json!({"message": {"msg": "x", "quote": "a"}, "threadId": "1"})),
        ("sendMessage", json!({"message": {"msg": "x", "attachments": [anh]}, "threadId": "1"})),
        ("sendMessage", json!({"message": {"msg": "x"}, "threadId": "1", "type": 2})),
        // tệp hỏng bị chặn trước cả tin chữ (zca-js gửi chữ trước rồi mới kiểm tệp)
        ("sendMessage", json!({"message": {"msg": "x", "attachments": [{"ten": "cai.exe", "mime": "application/x-msdownload", "base64": "TVo="}]},
                               "threadId": "1"})),
        ("sendMessage", json!({"message": {"msg": "x", "attachments": [{"ten": "rong.txt", "mime": "text/plain", "base64": ""}]},
                               "threadId": "1"})),
        ("sendMessage", json!({"message": {"msg": "x", "attachments": [{"ten": "rong.gif", "mime": "image/gif", "base64": ""}]},
                               "threadId": "1"})),
        ("sendMessage", json!({"message": {"msg": "x", "attachments": [{"ten": "hong.gif", "mime": "image/gif", "base64": "R0lG"}]},
                               "threadId": "1"})),
        ("sendVideo", json!({"options": {"videoUrl": "ftp://x/a.mp4", "thumbnailUrl": "https://x/a.jpg"}, "threadId": "1"})),
        ("sendVideo", json!({"options": {"thumbnailUrl": "https://x/a.jpg"}, "threadId": "1"})),
        ("sendVideo", json!({"options": {"videoUrl": "https://x/a.mp4", "thumbnailUrl": "https://x/a.jpg", "width": "1"}, "threadId": "1"})),
        ("sendVoice", json!({"options": {}, "threadId": "1"})),
        ("sendVoice", json!({"options": {"voiceUrl": "https://x/a.m4a"}})),
    ] {
        let (kq, chrome) = yeu_cau::chay(ham, &json!({"dau_vao": dau_vao, "yeu_cau": []}), &nc);
        assert!(matches!(kq, Err(LoiGoi::ThamSo(_))), "{ham} {dau_vao}: {kq:?}");
        assert!(chrome.da_goi().is_empty(), "{ham} {dau_vao}: không được gửi lệnh CDP");
    }
}
