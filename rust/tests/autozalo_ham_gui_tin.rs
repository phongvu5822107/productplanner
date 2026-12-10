//! Plan P3 Task 13: nhóm Gửi tin (khoá cứng) khớp zca-js @7d514b9 (fixture `yeu_cau/`, nhóm `gui_tin`): sendMessage (chữ,
//! styles, mentions, quote, urgency, ttl, tệp đính kèm theo đúng thứ tự zca-js), sendVideo, sendVoice (HEAD trong tab
//! lấy content-length; lỗi hay bị chặn → fileSize 0). Khoá cứng: mở nhóm bị từ chối, 0 lệnh CDP.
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

#[test]
fn gui_tin_khoa_cung_3_ham() {
    let t = tempfile::tempdir().unwrap();
    let h = productplanner::server::build(0, productplanner::paths::Paths::tai(t.path(), None, None),
                                          std::sync::Arc::new(HeThongGia::moi()), false).unwrap();
    h.app.autozalo.dat_cong(std::net::TcpListener::bind("127.0.0.1:0").unwrap().local_addr().unwrap().port());
    let c = ChromeGia::tab_zalo();
    h.app.autozalo.dat_cho_test(std::sync::Arc::new(c.clone()), tab(), ngu_canh());
    for (k, v) in [("gioi_han.moi_giay", json!(1000)), ("gioi_han.don_toi_da", json!(1000))] {
        assert_eq!(h.app.goi("autozalo_cai_dat_set", &json!({"khoa": k, "gia_tri": v})).1, 200);
    }
    let (kq, ma) = h.app.goi("autozalo_cai_dat_set", &json!({"khoa": "mo_khoa.gui", "gia_tri": true, "xac_nhan": "Gửi tin/file"}));
    assert_eq!((ma, kq["error"].clone()), (400, json!("Khoá cứng trong bản này")), "{kq}");
    for ham in DS {
        let ca = &cac_ca(ham)[0];
        let (kq, _) = h.app.goi("autozalo_goi", &json!({"ham": ham, "tham_so": ca["dau_vao"], "xac_nhan": ham}));
        assert!(kq["error"].as_str().is_some_and(|e| e.starts_with("Đang khoá")), "{ham}: {kq}");
    }
    assert!(c.da_goi().is_empty(), "nhóm Gửi tin khoá cứng không tạo lệnh CDP nào");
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
