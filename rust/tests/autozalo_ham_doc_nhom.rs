//! Plan P3 Task 4: 7 hàm đọc Nhóm & cộng đồng và 4 hàm đọc Bình chọn · Ghi chú · Nhắc hẹn khớp zca-js @7d514b9
//! (fixture `yeu_cau/`, nhóm `doc_nhom`); `loai_hoi_thoai` như `ThreadType` của zca-js; id sai kiểu không gửi đi.
mod common;

use common::yeu_cau::{self, ngu_canh};
use productplanner::autozalo::ham::chung::{loai_hoi_thoai, LoaiHoiThoai};
use productplanner::autozalo::ham::LoiGoi;
use serde_json::json;

const DS: [&str; 11] = [
    "getExtraGroupInfo", "getGroupBlockedMember", "getGroupInviteBoxInfo", "getGroupInviteBoxList",
    "getGroupLinkDetail", "getGroupLinkInfo", "getPendingGroupMembers", "getListReminder", "getPollDetail",
    "getReminder", "getReminderResponses",
];

#[test]
fn doc_nhom_khop_zca_js() {
    yeu_cau::kiem_ham(&DS, 20);
}

#[test]
fn loai_hoi_thoai_nhu_thread_type() {
    assert_eq!(loai_hoi_thoai(&json!({}), "type"), Ok(LoaiHoiThoai::CaNhan)); // mặc định ThreadType.User
    assert_eq!(loai_hoi_thoai(&json!({"type": 0}), "type"), Ok(LoaiHoiThoai::CaNhan));
    assert_eq!(loai_hoi_thoai(&json!({"type": 1}), "type"), Ok(LoaiHoiThoai::Nhom));
    for sai in [json!(2), json!("Group"), json!(null), json!(1.5)] {
        assert!(matches!(loai_hoi_thoai(&json!({"type": sai}), "type"), Err(LoiGoi::ThamSo(_))), "{sai}");
    }
}

#[test]
fn tham_so_sai_doc_nhom_khong_goi_zalo() {
    let nc = ngu_canh();
    for (ham, dau_vao) in [
        ("getExtraGroupInfo", json!({"groupID": 1e19})),
        ("getGroupBlockedMember", json!({"payload": {}, "groupId": 1e19})),
        ("getGroupInviteBoxInfo", json!({"payload": {"groupId": 1e19}})),
        ("getGroupLinkDetail", json!({"groupId": 1e19})),
        ("getGroupLinkInfo", json!({"payload": {}})),
        ("getPendingGroupMembers", json!({"groupId": 1e19})),
        ("getListReminder", json!({"options": {}, "threadId": 1e19})),
        ("getListReminder", json!({"options": {}, "threadId": "1", "type": 3})),
        ("getPollDetail", json!({"pollId": "abc"})),
        ("getReminder", json!({"reminderId": 1e19})),
        ("getReminderResponses", json!({})),
    ] {
        let (kq, chrome) = yeu_cau::chay(ham, &json!({"dau_vao": dau_vao, "yeu_cau": []}), &nc);
        assert!(matches!(kq, Err(LoiGoi::ThamSo(_))), "{ham} {dau_vao}: {kq:?}");
        assert!(chrome.da_goi().is_empty(), "{ham} {dau_vao}: không được gửi lệnh CDP");
    }
}
