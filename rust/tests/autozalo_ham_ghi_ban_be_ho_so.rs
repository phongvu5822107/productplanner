//! Plan P3 Task 7: 11 hàm ghi Bạn bè và 7 hàm ghi Hồ sơ (không có ảnh) khớp zca-js @7d514b9 (fixture `yeu_cau/`, nhóm
//! `ghi_ban_be_ho_so`); mặc định vẫn khoá; tham số sai kiểu không gửi đi.
mod common;

use common::yeu_cau::{self, ngu_canh};
use productplanner::autozalo::ham::LoiGoi;
use serde_json::json;

const DS: [&str; 18] = [
    "acceptFriendRequest", "rejectFriendRequest", "sendFriendRequest", "unblockUser", "undoFriendRequest", "blockUser",
    "removeFriend", "sendReport", "blockViewFeed", "changeFriendAlias", "removeFriendAlias", "reuseAvatar",
    "updateActiveStatus", "updateProfile", "updateProfileBio", "deleteAvatar", "updateLang", "updateSettings",
];

#[test]
fn ghi_ban_be_ho_so_khop_zca_js() {
    yeu_cau::kiem_ham(&DS, 29);
}

#[test]
fn ghi_ban_be_ho_so_van_khoa() {
    yeu_cau::kiem_van_khoa(&DS);
}

#[test]
fn tham_so_sai_ghi_ban_be_ho_so_khong_goi_zalo() {
    let nc = ngu_canh();
    for (ham, dau_vao) in [
        ("acceptFriendRequest", json!({"friendId": 1e19})),
        ("sendFriendRequest", json!({"msg": "x", "userId": 1e19})),
        ("sendFriendRequest", json!({"msg": 5, "userId": "1"})),
        ("blockUser", json!({})),
        ("sendReport", json!({"threadId": "1"})),
        ("sendReport", json!({"options": {"reason": "1"}, "threadId": "1"})),
        ("sendReport", json!({"options": {"reason": 1}, "threadId": "1", "type": 2})),
        ("changeFriendAlias", json!({"alias": "a", "friendId": 1e19})),
        ("reuseAvatar", json!({"photoId": 5})),
        ("updateProfile", json!({})),
        ("updateProfile", json!({"payload": {"biz": {}}})),
        ("deleteAvatar", json!({"photoId": [1]})),
        ("updateSettings", json!({"value": 1})),
        ("updateSettings", json!({"type": "view_birthday", "value": "1"})),
    ] {
        let (kq, chrome) = yeu_cau::chay(ham, &json!({"dau_vao": dau_vao, "yeu_cau": []}), &nc);
        assert!(matches!(kq, Err(LoiGoi::ThamSo(_))), "{ham} {dau_vao}: {kq:?}");
        assert!(chrome.da_goi().is_empty(), "{ham} {dau_vao}: không được gửi lệnh CDP");
    }
}
