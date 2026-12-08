//! Hàm về nhóm (zca-js `getAllGroups.ts`, `getGroupInfo.ts`, `getGroupMembersInfo.ts`; P3: các hàm đọc
//! `getExtraGroupInfo.ts`, `getGroupBlockedMember.ts`, `getGroupInviteBoxInfo.ts`, `getGroupInviteBoxList.ts`,
//! `getGroupLinkDetail.ts`, `getGroupLinkInfo.ts`, `getPendingGroupMembers.ts`).
use serde_json::{json, Map, Value};

use super::chung::{dich_vu, goi_ma_hoa};
use super::{chuoi_bat_buoc, doi_tuong, khac_rong_hoac, mot_hay_nhieu_chuoi, parse_kieu_js, LoiGoi, MoiTruong, ANH_NHO};
use crate::autozalo::mahoa::json_kieu_js;

/// `getAllGroups()`: GET `${group_poll}/api/group/getlg/v4` (chỉ zpw_ver/zpw_type), kết quả giải mã.
pub fn get_all_groups(mt: &MoiTruong, _tham_so: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/group/getlg/v4", dich_vu(mt.nc, "group_poll")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", None, true)?)
}

/// `getGroupInfo(groupId)`: POST `${group}/api/group/getmg-v2`; `gridVerMap` là chuỗi JSON `{id: 0, …}` (khoá theo
/// thứ tự thuộc tính JS, id trùng gộp một).
pub fn get_group_info(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let mut ban_do = Map::new();
    for id in mot_hay_nhieu_chuoi(p, "groupId")? {
        ban_do.insert(id, json!(0));
    }
    let ts = json!({"gridVerMap": json_kieu_js(&Value::Object(ban_do))});
    let url = format!("{}/api/group/getmg-v2", dich_vu(mt.nc, "group")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&ts), true)?)
}

/// `getGroupMembersInfo(memberId)`: GET `${profile}/api/social/group/members`; id không tận cùng `_0` thì thêm `_0`.
pub fn get_group_members_info(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let id: Vec<String> = mot_hay_nhieu_chuoi(p, "memberId")?
        .into_iter()
        .map(|i| if i.ends_with("_0") { i } else { format!("{i}_0") })
        .collect();
    let url = format!("{}/api/social/group/members", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({"friend_pversion_map": id})), true)?)
}

/// `getExtraGroupInfo(groupID)`: POST `${group}/api/group/userctx/multiget`.
pub fn get_extra_group_info(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"grids": mot_hay_nhieu_chuoi(p, "groupID")?, "imei": mt.nc.imei});
    let url = format!("{}/api/group/userctx/multiget", dich_vu(mt.nc, "group")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&ts), true)?)
}

/// `getGroupBlockedMember(payload, groupId)`: GET `${group}/api/group/blockedmems/list`, `page ?? 1`, `count ?? 50`.
pub fn get_group_blocked_member(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let pl = doi_tuong(p, "payload")?;
    let ts = json!({
        "grid": chuoi_bat_buoc(p, "groupId")?,
        "page": khac_rong_hoac(&pl, "page", json!(1)),
        "count": khac_rong_hoac(&pl, "count", json!(50)),
        "imei": mt.nc.imei,
    });
    let url = format!("{}/api/group/blockedmems/list", dich_vu(mt.nc, "group")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `getGroupInviteBoxInfo(payload)`: GET `${group}/api/group/inv-box/inv-info`; `groupInfo.topic.params` là chuỗi
/// JSON thì parse, `extra` trong đó là chuỗi JSON thì parse tiếp. Thiếu `topic` thì để nguyên (zca-js lỗi TypeError).
pub fn get_group_invite_box_info(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let pl = doi_tuong(p, "payload")?;
    let ts = json!({
        "grId": chuoi_bat_buoc(&pl, "groupId")?,
        "mcount": khac_rong_hoac(&pl, "mcount", json!(10)),
        "mpage": khac_rong_hoac(&pl, "mpage", json!(1)),
    });
    let url = format!("{}/api/group/inv-box/inv-info", dich_vu(mt.nc, "group")?);
    let mut d = goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?;
    if let Some(topic) = d.pointer_mut("/groupInfo/topic") {
        if topic.get("params").is_some_and(Value::is_string) {
            let mut ps = parse_kieu_js(topic.get("params"))?;
            if ps.get("extra").is_some_and(Value::is_string) {
                let extra = parse_kieu_js(ps.get("extra"))?;
                ps["extra"] = extra;
            }
            topic["params"] = ps;
        }
    }
    Ok(d)
}

/// `getGroupInviteBoxList(payload?)`: GET `${group}/api/group/inv-box/list`.
pub fn get_group_invite_box_list(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let pl = doi_tuong(p, "payload")?;
    let ts = json!({
        "mpage": khac_rong_hoac(&pl, "mpage", json!(1)),
        "page": khac_rong_hoac(&pl, "page", json!(0)),
        "invPerPage": khac_rong_hoac(&pl, "invPerPage", json!(12)),
        "mcount": khac_rong_hoac(&pl, "mcount", json!(10)),
        "lastGroupId": null,
        "avatar_size": ANH_NHO,
        "member_avatar_size": ANH_NHO,
    });
    let url = format!("{}/api/group/inv-box/list", dich_vu(mt.nc, "group")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `getGroupLinkDetail(groupId)`: GET `${group}/api/group/link/detail`.
pub fn get_group_link_detail(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"grid": chuoi_bat_buoc(p, "groupId")?, "imei": mt.nc.imei});
    let url = format!("{}/api/group/link/detail", dich_vu(mt.nc, "group")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `getGroupLinkInfo(payload)`: GET `${group}/api/group/link/ginfo`, `mpage: payload.memberPage ?? 1`.
pub fn get_group_link_info(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let pl = doi_tuong(p, "payload")?;
    let ts = json!({
        "link": chuoi_bat_buoc(&pl, "link")?,
        "avatar_size": ANH_NHO,
        "member_avatar_size": ANH_NHO,
        "mpage": khac_rong_hoac(&pl, "memberPage", json!(1)),
    });
    let url = format!("{}/api/group/link/ginfo", dich_vu(mt.nc, "group")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `getPendingGroupMembers(groupId)`: GET `${group}/api/group/pending-mems/list`.
pub fn get_pending_group_members(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"grid": chuoi_bat_buoc(p, "groupId")?, "imei": mt.nc.imei});
    let url = format!("{}/api/group/pending-mems/list", dich_vu(mt.nc, "group")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}
