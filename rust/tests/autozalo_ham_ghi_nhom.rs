//! Plan P3 Task 8: 20 hàm ghi Nhóm & cộng đồng (không có ảnh) khớp zca-js @7d514b9 (fixture `yeu_cau/`, nhóm
//! `ghi_nhom`); `clientId`/tên mặc định lấy từ `HeThong::epoch_ms`; mặc định vẫn khoá; tham số sai không gửi đi.
mod common;

use common::yeu_cau::{self, ngu_canh};
use productplanner::autozalo::ham::LoiGoi;
use serde_json::json;

const DS: [&str; 20] = [
    "addGroupBlockedMember", "addGroupDeputy", "addUserToGroup", "changeGroupName", "createGroup", "disableGroupLink",
    "enableGroupLink", "inviteUserToGroups", "joinGroupInviteBox", "joinGroupLink", "removeGroupBlockedMember",
    "removeGroupDeputy", "reviewPendingMemberRequest", "updateGroupSettings", "changeGroupOwner", "deleteGroupInviteBox",
    "disperseGroup", "leaveGroup", "removeUserFromGroup", "upgradeGroupToCommunity",
];

#[test]
fn ghi_nhom_khop_zca_js() {
    yeu_cau::kiem_ham(&DS, 33);
}

#[test]
fn ghi_nhom_van_khoa() {
    yeu_cau::kiem_van_khoa(&DS);
}

#[test]
fn tham_so_sai_ghi_nhom_khong_goi_zalo() {
    let nc = ngu_canh();
    for (ham, dau_vao) in [
        ("addUserToGroup", json!({"memberId": 1e19, "groupId": "1"})),
        ("addGroupDeputy", json!({"memberId": "1", "groupId": 1e19})),
        ("createGroup", json!({})),
        ("createGroup", json!({"options": {"members": "1"}})),
        ("createGroup", json!({"options": {"members": ["1"], "avatarSource": "C:/anh.png"}})),
        ("changeGroupName", json!({"name": 5, "groupId": "1"})),
        ("inviteUserToGroups", json!({"userId": "1", "groupId": []})),
        ("joinGroupLink", json!({})),
        ("reviewPendingMemberRequest", json!({"groupId": "1"})),
        ("updateGroupSettings", json!({"groupId": "1"})),
        ("leaveGroup", json!({"groupId": 1e19})),
        ("deleteGroupInviteBox", json!({"groupId": [1]})),
    ] {
        let (kq, chrome) = yeu_cau::chay(ham, &json!({"dau_vao": dau_vao, "yeu_cau": []}), &nc);
        assert!(matches!(kq, Err(LoiGoi::ThamSo(_))), "{ham} {dau_vao}: {kq:?}");
        assert!(chrome.da_goi().is_empty(), "{ham} {dau_vao}: không được gửi lệnh CDP");
    }
}

#[test]
fn create_group_bao_dung_loi_members() {
    let nc = ngu_canh();
    for (members, mong) in [
        (json!([]), "Group must have at least one member"),
        (json!([1e19]), "members phải là chuỗi hoặc mảng chuỗi khác rỗng"),
    ] {
        let ca = json!({"dau_vao": {"options": {"members": members}}, "yeu_cau": []});
        let (kq, _) = yeu_cau::chay("createGroup", &ca, &nc);
        assert_eq!(kq, Err(LoiGoi::ThamSo(mong.into())), "members {members}");
    }
}
