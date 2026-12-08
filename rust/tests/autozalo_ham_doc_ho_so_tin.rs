//! Plan P3 Task 5: 6 hàm đọc Hồ sơ & tài khoản, 2 hàm đọc Hội thoại, 4 hàm đọc Tin nhắn khớp zca-js @7d514b9 (fixture
//! `yeu_cau/`, nhóm `doc_ho_so_tin`); tin nhóm dựng như `GroupMessage`; id sai kiểu không gửi đi.
mod common;

use common::yeu_cau::{self, ngu_canh};
use productplanner::autozalo::ham::LoiGoi;
use serde_json::json;

const DS: [&str; 12] = [
    "decryptGlobalID", "encryptGlobalID", "getAvatarList", "getFullAvatar", "getListDevice", "getQR",
    "getAutoDeleteChat", "getHiddenConversations", "getCloudMessage", "getGroupChatHistory", "parseLink", "scanURL",
];

#[test]
fn doc_ho_so_tin_khop_zca_js() {
    yeu_cau::kiem_ham(&DS, 20);
}

#[test]
fn tham_so_sai_doc_ho_so_tin_khong_goi_zalo() {
    let nc = ngu_canh();
    for (ham, dau_vao) in [
        ("decryptGlobalID", json!({"globalID": [1e19]})),
        ("encryptGlobalID", json!({"globalID": 1e19})),
        ("getFullAvatar", json!({"friendId": 1e19})),
        ("getQR", json!({"userId": 1e19})),
        ("getCloudMessage", json!({"groupId": 1e19})),
        ("getCloudMessage", json!({"groupId": "1", "lastMsgId": 1e19})),
        ("getGroupChatHistory", json!({"groupId": 1e19})),
        ("parseLink", json!({})),
        ("scanURL", json!({"url": 5})),
    ] {
        let (kq, chrome) = yeu_cau::chay(ham, &json!({"dau_vao": dau_vao, "yeu_cau": []}), &nc);
        assert!(matches!(kq, Err(LoiGoi::ThamSo(_))), "{ham} {dau_vao}: {kq:?}");
        assert!(chrome.da_goi().is_empty(), "{ham} {dau_vao}: không được gửi lệnh CDP");
    }
}
