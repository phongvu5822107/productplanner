//! Plan P3 Task 11: 11 hàm ghi Tin nhắn không có tệp khớp zca-js @7d514b9 (fixture `yeu_cau/`, nhóm `ghi_tin_nhan`):
//! addReaction (bảng Reactions, icon tuỳ chỉnh, parseInt như JS), sendDeliveredEvent/sendSeenEvent (mảng tin như sự kiện
//! `message`), sendTypingEvent, deleteMessage, undo; nhóm Gửi tin khoá cứng: sendSticker, sendCard (getQR trước),
//! sendLink (parseLink trước), sendBankCard, forwardMessage. Mặc định vẫn khoá; tham số sai không gửi đi.
mod common;

use common::yeu_cau::{self, cac_ca, ngu_canh, tab};
use common::{ChromeGia, HeThongGia};
use productplanner::autozalo::ham::LoiGoi;
use serde_json::json;

const DS: [&str; 11] = [
    "addReaction", "sendDeliveredEvent", "sendSeenEvent", "sendTypingEvent", "deleteMessage", "undo", "sendSticker",
    "sendCard", "sendLink", "sendBankCard", "forwardMessage",
];
const GUI: [&str; 5] = ["sendSticker", "sendCard", "sendLink", "sendBankCard", "forwardMessage"];

#[test]
fn ghi_tin_nhan_khop_zca_js() {
    yeu_cau::kiem_ham(&DS, 48);
}

#[test]
fn ghi_tin_nhan_van_khoa() {
    yeu_cau::kiem_van_khoa(&DS);
}

#[test]
fn gui_tin_khoa_mac_dinh_mo_duoc() {
    let t = tempfile::tempdir().unwrap();
    let h = productplanner::server::build(0, productplanner::paths::Paths::tai(t.path(), None, None),
                                          std::sync::Arc::new(HeThongGia::moi()), false).unwrap();
    h.app.autozalo.dat_cong(std::net::TcpListener::bind("127.0.0.1:0").unwrap().local_addr().unwrap().port());
    let c = ChromeGia::tab_zalo();
    h.app.autozalo.dat_cho_test(std::sync::Arc::new(c.clone()), tab(), ngu_canh());
    for (k, v) in [("gioi_han.moi_giay", json!(1000)), ("gioi_han.don_toi_da", json!(1000))] {
        assert_eq!(h.app.goi("autozalo_cai_dat_set", &json!({"khoa": k, "gia_tri": v})).1, 200);
    }
    for ham in GUI {
        let ca = &cac_ca(ham)[0];
        let (kq, _) = h.app.goi("autozalo_goi", &json!({"ham": ham, "tham_so": ca["dau_vao"], "xac_nhan": ham}));
        assert!(kq["error"].as_str().is_some_and(|e| e.starts_with("Đang khoá")), "{ham}: {kq}");
    }
    assert!(c.da_goi().is_empty(), "nhóm Gửi tin đang khoá không tạo lệnh CDP nào");
    // R11: mở được bằng đúng tên nhóm
    let (kq, ma) = h.app.goi("autozalo_cai_dat_set", &json!({"khoa": "mo_khoa.gui", "gia_tri": true, "xac_nhan": "Gửi tin/file"}));
    assert_eq!((ma, kq["mo_khoa"]["gui"].clone()), (200, json!(true)), "{kq}");
}

#[test]
fn tham_so_sai_ghi_tin_nhan_khong_goi_zalo() {
    let nc = ngu_canh();
    let tin = json!({"msgId": "1", "cliMsgId": "2", "uidFrom": "3", "idTo": "4", "msgType": "webchat", "st": 3, "at": 0,
                     "cmd": 501, "ts": "1"});
    let mut tin_ts_doi_tuong = tin.clone();
    tin_ts_doi_tuong["ts"] = json!({});
    let dich = json!({"data": {"msgId": "1", "cliMsgId": "2"}, "threadId": "1", "type": 0});
    let xoa = json!({"data": {"cliMsgId": "1", "msgId": "2", "uidFrom": "3"}, "threadId": "1"});
    for (ham, dau_vao) in [
        ("addReaction", json!({"icon": 5, "dest": dich})),
        ("addReaction", json!({"icon": "/-heart", "dest": {"data": {"msgId": "abc", "cliMsgId": "2"}, "threadId": "1", "type": 0}})),
        ("addReaction", json!({"icon": {"rType": 5, "source": 6, "icon": "/-heart"}, "dest": {"data": {"msgId": "1", "cliMsgId": "2"},
                               "threadId": 1e19, "type": 0}})),
        ("addReaction", json!({"icon": "/-heart"})),
        ("sendDeliveredEvent", json!({"messages": tin})),
        ("sendDeliveredEvent", json!({"isSeen": true, "messages": [{"msgId": "1"}]})),
        ("sendDeliveredEvent", json!({"isSeen": true, "messages": "x"})),
        ("sendSeenEvent", json!({"messages": [tin_ts_doi_tuong]})),
        ("sendSeenEvent", json!({"messages": tin, "type": 2})),
        ("sendTypingEvent", json!({"threadId": "1", "destType": 2})),
        ("sendTypingEvent", json!({"threadId": 1e19})),
        ("deleteMessage", json!({"dest": {"data": {"cliMsgId": "1", "msgId": "2"}, "threadId": "1"}, "onlyMe": true})),
        ("deleteMessage", json!({"dest": xoa, "onlyMe": "co"})),
        ("undo", json!({"payload": {"msgId": "1"}, "threadId": "1"})),
        ("undo", json!({"payload": {"msgId": true, "cliMsgId": "1"}, "threadId": "1"})),
        ("sendSticker", json!({"sticker": {"id": 1, "cateId": 1}, "threadId": "1"})),
        ("sendSticker", json!({"sticker": {"id": 1, "cateId": 1, "type": 7}})),
        ("sendCard", json!({"options": {}, "threadId": "1"})),
        ("sendCard", json!({"options": {"userId": "1", "ttl": "1"}, "threadId": "1"})),
        ("sendLink", json!({"options": {"msg": "x"}, "threadId": "1"})),
        ("sendLink", json!({"options": {"link": "x", "msg": 5}, "threadId": "1"})),
        ("sendBankCard", json!({"payload": {"binBank": "970436", "numAccBank": "1"}, "threadId": "1"})),
        ("sendBankCard", json!({"payload": {"binBank": 970436, "numAccBank": "1", "nameAccBank": 5}, "threadId": "1"})),
        ("forwardMessage", json!({"payload": {"message": "x", "reference": {"id": "1"}}, "threadIds": ["1"]})),
        ("forwardMessage", json!({"payload": {"message": "x"}, "threadIds": [1e19]})),
    ] {
        let (kq, chrome) = yeu_cau::chay(ham, &json!({"dau_vao": dau_vao, "yeu_cau": []}), &nc);
        assert!(matches!(kq, Err(LoiGoi::ThamSo(_))), "{ham} {dau_vao}: {kq:?}");
        assert!(chrome.da_goi().is_empty(), "{ham} {dau_vao}: không được gửi lệnh CDP");
    }
}
