//! Plan P3 Task 3: 12 hàm đọc nhóm Bạn bè & liên hệ (getCloseFriends, getFriendOnlines đã xoá: Zalo Web trả 404, R10) khớp zca-js @7d514b9 (fixture `yeu_cau/`, nhóm `doc_ban_be`):
//! URL, method, body, tham số giải mã, kết quả; id hay số điện thoại sai kiểu không tạo lệnh CDP nào.
mod common;

use common::yeu_cau::{self, ngu_canh};
use productplanner::autozalo::ham::LoiGoi;
use serde_json::json;

const DS: [&str; 12] = [
    "findUser", "findUserByUsername", "getAliasList", "getAvatarUrlProfile", "getExtraFriendInfo", "getFriendBoardList",
    "getFriendRecommendations", "getFriendRequestStatus", "getMiniProfiles", "getMultiUsersByPhones", "getRelatedFriendGroup", "getSentFriendRequest",
];

#[test]
fn doc_ban_be_khop_zca_js() {
    yeu_cau::kiem_ham(&DS, 25);
}

#[test]
fn tham_so_sai_doc_ban_be_khong_goi_zalo() {
    let nc = ngu_canh();
    // id / số điện thoại là số JSON (số > 2^53 đã mất chữ số) hoặc thiếu → lỗi tham số, không gửi
    for (ham, dau_vao) in [
        ("findUser", json!({"phoneNumber": 1e19})),
        ("findUserByUsername", json!({"username": 1e19})),
        ("getAvatarUrlProfile", json!({"friendIds": 1e19})),
        ("getExtraFriendInfo", json!({"friendID": [1e19]})),
        ("getFriendBoardList", json!({"conversationId": 1e19})),
        ("getFriendBoardList", json!({})),
        ("getFriendRequestStatus", json!({"friendId": 1e19})),
        ("getMiniProfiles", json!({"userId": 1e19})),
        ("getMultiUsersByPhones", json!({"phoneNumbers": [1e19]})),
        ("getRelatedFriendGroup", json!({"friendId": 1e19})),
    ] {
        let (kq, chrome) = yeu_cau::chay(ham, &json!({"dau_vao": dau_vao, "yeu_cau": []}), &nc);
        assert!(matches!(kq, Err(LoiGoi::ThamSo(_))), "{ham} {dau_vao}: {kq:?}");
        assert!(chrome.da_goi().is_empty(), "{ham} {dau_vao}: không được gửi lệnh CDP");
    }
}
