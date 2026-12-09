//! Plan P3 Task 9: 21 hàm ghi Bình chọn · Ghi chú · Nhắc hẹn và Hội thoại khớp zca-js @7d514b9 (fixture `yeu_cau/`,
//! nhóm `ghi_binh_chon_hoi_thoai`); `ts`/`cliMsgId`/`startTime` lấy từ `HeThong::epoch_ms`, "until8AM" của `setMute`
//! theo giờ máy (`HeThong::bay_gio`); mặc định vẫn khoá; tham số sai không gửi đi.
mod common;

use common::yeu_cau::{self, ngu_canh};
use productplanner::autozalo::ham::LoiGoi;
use serde_json::json;

const DS: [&str; 21] = [
    "addPollOptions", "createNote", "createPoll", "createReminder", "editNote", "editReminder", "lockPoll", "sharePoll",
    "votePoll", "removeReminder", "updateAutoDeleteChat", "deleteChat", "addUnreadMark", "removeUnreadMark",
    "resetHiddenConversPin", "setHiddenConversations", "setMute", "setPinnedConversations", "updateArchivedChatList",
    "updateHiddenConversPin", "updateLabels",
];

#[test]
fn ghi_binh_chon_hoi_thoai_khop_zca_js() {
    yeu_cau::kiem_ham(&DS, 46);
}

#[test]
fn ghi_binh_chon_hoi_thoai_van_khoa() {
    yeu_cau::kiem_van_khoa(&DS);
}

#[test]
fn tham_so_sai_ghi_binh_chon_hoi_thoai_khong_goi_zalo() {
    let nc = ngu_canh();
    let tin = json!({"ownerId": "1", "cliMsgId": "2", "globalMsgId": "3"});
    for (ham, dau_vao) in [
        ("addPollOptions", json!({})),
        ("addPollOptions", json!({"payload": {"pollId": 4001, "options": [], "votedOptionIds": []}})),
        ("addPollOptions", json!({"payload": {"pollId": "4001", "options": [{"content": "A"}], "votedOptionIds": []}})),
        ("addPollOptions", json!({"payload": {"pollId": 4001, "options": [{"content": "A"}], "votedOptionIds": ["11"]}})),
        ("createNote", json!({"options": {"title": "x"}, "groupId": 1e19})),
        ("createNote", json!({"options": {"title": 5}, "groupId": "1"})),
        ("createPoll", json!({"groupId": "1"})),
        ("createPoll", json!({"options": {"question": "q", "options": "Biển"}, "groupId": "1"})),
        ("createPoll", json!({"options": {"question": "q", "options": ["Biển"], "expiredTime": "mai"}, "groupId": "1"})),
        ("createReminder", json!({"options": {"title": "x"}, "threadId": 1e19})),
        ("createReminder", json!({"options": {"title": "x"}, "threadId": "1", "type": 2})),
        ("createReminder", json!({"options": {"title": "x", "startTime": "mai"}, "threadId": "1"})),
        ("createReminder", json!({"options": {"title": "x", "emoji": 1}, "threadId": "1"})),
        ("editNote", json!({"options": {"title": "x"}, "groupId": "1"})),
        ("editReminder", json!({"options": {"title": "x", "topicId": 1e19}, "threadId": "1"})),
        ("lockPoll", json!({"pollId": "4001"})),
        ("sharePoll", json!({})),
        ("votePoll", json!({"pollId": 4001})),
        ("votePoll", json!({"pollId": 4001, "optionId": ["11"]})),
        ("removeReminder", json!({"reminderId": "1", "threadId": 1e19})),
        ("updateAutoDeleteChat", json!({"ttl": "1 ngày", "threadId": "1"})),
        ("deleteChat", json!({"lastMessage": {"ownerId": "1", "cliMsgId": "2"}, "threadId": "1"})),
        ("deleteChat", json!({"lastMessage": tin, "threadId": 1e19})),
        ("addUnreadMark", json!({"threadId": 1e19})),
        ("removeUnreadMark", json!({"threadId": "1", "type": "1"})),
        ("setHiddenConversations", json!({"threadId": "1"})),
        ("setHiddenConversations", json!({"hidden": true, "threadId": [1e19]})),
        ("setMute", json!({"params": {"duration": "mai"}, "threadID": "1"})),
        ("setMute", json!({"params": {"action": 2}, "threadID": "1"})),
        ("setMute", json!({"threadId": "1"})),
        ("setPinnedConversations", json!({"pinned": true, "threadId": []})),
        ("setPinnedConversations", json!({"threadId": "1"})),
        ("updateArchivedChatList", json!({"conversations": {"id": "1", "type": 0}})),
        ("updateArchivedChatList", json!({"isArchived": true, "conversations": [{"id": 1e19, "type": 0}]})),
        ("updateArchivedChatList", json!({"isArchived": true, "conversations": [{"id": "1", "type": 2}]})),
        ("updateArchivedChatList", json!({"isArchived": true, "conversations": []})),
        ("updateHiddenConversPin", json!({"pin": 1234})),
        ("updateLabels", json!({"payload": {"labelData": "[]", "version": 5}})),
        ("updateLabels", json!({"payload": {"labelData": []}})),
    ] {
        let (kq, chrome) = yeu_cau::chay(ham, &json!({"dau_vao": dau_vao, "yeu_cau": []}), &nc);
        assert!(matches!(kq, Err(LoiGoi::ThamSo(_))), "{ham} {dau_vao}: {kq:?}");
        assert!(chrome.da_goi().is_empty(), "{ham} {dau_vao}: không được gửi lệnh CDP");
    }
}
