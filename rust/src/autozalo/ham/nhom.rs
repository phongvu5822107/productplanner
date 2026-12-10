//! Hàm về nhóm (zca-js `getAllGroups.ts`, `getGroupInfo.ts`, `getGroupMembersInfo.ts`; P3: các hàm đọc
//! `getExtraGroupInfo.ts`, `getGroupBlockedMember.ts`, `getGroupInviteBoxInfo.ts`, `getGroupInviteBoxList.ts`,
//! `getGroupLinkDetail.ts`, `getGroupLinkInfo.ts`, `getPendingGroupMembers.ts`). Ghi (P3 Task 8, khoá mặc định): 20 hàm
//! nhóm không có ảnh, xem `BANG`.
use serde_json::{json, Map, Value};

use super::chung::{dich_vu, goi_ma_hoa, goi_va_giai, ma_hoa_tham_so, tao_url};
use super::{
    chuoi_bat_buoc, chuoi_duoc_rong, doi_tuong, doi_tuong_bat_buoc, khac_rong_hoac, mot_hay_nhieu_chuoi, parse_kieu_js, LoiGoi,
    MoiTruong, ANH_NHO,
};
use super::tai_len::{doc_tep, goi_multipart, gio_phut_ngay, hoac_1080, kiem_anh, phan_tep, url_co_params};
use crate::autozalo::mo_hinh::la_truthy;
use crate::autozalo::vanchuyen::YeuCauHttp;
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

// P3 Task 8: ghi nhóm không có ảnh (khoá mặc định).

/// `${group[0]}<duong_dan>`: GET (tham số trong URL) hoặc POST (tham số trong body).
fn ghi_nhom(mt: &MoiTruong, method: &'static str, duong_dan: &str, ts: Value) -> Result<Value, LoiGoi> {
    let url = format!("{}{duong_dan}", dich_vu(mt.nc, "group")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, method, Some(&ts), true)?)
}

/// Cờ boolean của zca-js (`x ? 1 : 0`, truthy của JS).
fn co(o: &Value, ten: &str) -> i32 {
    i32::from(o.get(ten).is_some_and(la_truthy))
}

/// `addGroupBlockedMember(memberId, groupId)`: GET `/api/group/blockedmems/add`.
pub fn add_group_blocked_member(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"grid": chuoi_bat_buoc(p, "groupId")?, "members": mot_hay_nhieu_chuoi(p, "memberId")?});
    ghi_nhom(mt, "GET", "/api/group/blockedmems/add", ts)
}

/// `addGroupDeputy(memberId, groupId)`: GET `/api/group/admins/add`.
pub fn add_group_deputy(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"grid": chuoi_bat_buoc(p, "groupId")?, "members": mot_hay_nhieu_chuoi(p, "memberId")?, "imei": mt.nc.imei});
    ghi_nhom(mt, "GET", "/api/group/admins/add", ts)
}

/// `addUserToGroup(memberId, groupId)`: POST `/api/group/invite/v2`, `memberTypes` toàn -1.
pub fn add_user_to_group(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tv = mot_hay_nhieu_chuoi(p, "memberId")?;
    let so = tv.len();
    let ts = json!({
        "grid": chuoi_bat_buoc(p, "groupId")?,
        "members": tv,
        "memberTypes": vec![-1; so],
        "imei": mt.nc.imei,
        "clientLang": mt.nc.language,
    });
    ghi_nhom(mt, "POST", "/api/group/invite/v2", ts)
}

/// `changeGroupName(name, groupId)`: POST `/api/group/updateinfo`; tên rỗng → `Date.now().toString()`.
pub fn change_group_name(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ten = chuoi_duoc_rong(p, "name")?;
    let ten = if ten.is_empty() { mt.he.epoch_ms().to_string() } else { ten };
    let ts = json!({"grid": chuoi_bat_buoc(p, "groupId")?, "gname": ten, "imei": mt.nc.imei});
    ghi_nhom(mt, "POST", "/api/group/updateinfo", ts)
}

/// `createGroup(options)`: POST `/api/group/create/v2`, tham số trong URL (không body). `members` phải là mảng có ít
/// nhất một id (zca-js: "Group must have at least one member"). Ảnh nhóm (`avatarSource`/`avatarPath`) chưa nhận:
/// tạo nhóm rồi dùng `changeGroupAvatar`.
pub fn create_group(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tc = doi_tuong_bat_buoc(p, "options")?;
    if ["avatarSource", "avatarPath"].iter().any(|k| tc.get(*k).is_some_and(la_truthy)) {
        return Err(LoiGoi::ThamSo("createGroup chưa nhận ảnh nhóm: tạo nhóm rồi dùng changeGroupAvatar".into()));
    }
    match tc.get("members") {
        Some(Value::Array(a)) if a.is_empty() => {
            return Err(LoiGoi::ThamSo("Group must have at least one member".into()));
        }
        Some(Value::Array(_)) => {}
        _ => return Err(LoiGoi::ThamSo("options.members phải là mảng id".into())),
    }
    let tv = mot_hay_nhieu_chuoi(&tc, "members")?;
    let bay_gio = mt.he.epoch_ms();
    let (ten, doi_ten) = match tc.get("name").and_then(Value::as_str).filter(|t| !t.is_empty()) {
        Some(t) => (t.to_owned(), 1),
        None => (bay_gio.to_string(), 0),
    };
    let so = tv.len();
    let ts = json!({
        "clientId": bay_gio,
        "gname": ten,
        "gdesc": null,
        "members": tv,
        "membersTypes": vec![-1; so],
        "nameChanged": doi_ten,
        "createLink": 1,
        "clientLang": mt.nc.language,
        "imei": mt.nc.imei,
        "zsource": 601,
    });
    let co_ban = tao_url(&format!("{}/api/group/create/v2", dich_vu(mt.nc, "group")?), &[], true, mt.nc);
    let url = tao_url(&co_ban, &[("params", ma_hoa_tham_so(mt.nc, &ts)?)], true, mt.nc);
    Ok(goi_va_giai(mt.kenh, mt.tab, mt.nc, &YeuCauHttp { url, method: "POST", body: None }, true)?)
}

/// `disableGroupLink(groupId)`: GET `/api/group/link/disable`.
pub fn disable_group_link(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    ghi_nhom(mt, "GET", "/api/group/link/disable", json!({"grid": chuoi_bat_buoc(p, "groupId")?}))
}

/// `enableGroupLink(groupId)`: GET `/api/group/link/new`.
pub fn enable_group_link(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    ghi_nhom(mt, "GET", "/api/group/link/new", json!({"grid": chuoi_bat_buoc(p, "groupId")?, "imei": mt.nc.imei}))
}

/// `inviteUserToGroups(userId, groupId)`: GET `/api/group/invite/multi`.
pub fn invite_user_to_groups(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({
        "grids": mot_hay_nhieu_chuoi(p, "groupId")?,
        "member": chuoi_bat_buoc(p, "userId")?,
        "memberType": -1,
        "srcInteraction": 2,
        "clientLang": mt.nc.language,
    });
    ghi_nhom(mt, "GET", "/api/group/invite/multi", ts)
}

/// `joinGroupInviteBox(groupId)`: GET `/api/group/inv-box/join`.
pub fn join_group_invite_box(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    ghi_nhom(mt, "GET", "/api/group/inv-box/join", json!({"grid": chuoi_bat_buoc(p, "groupId")?, "lang": mt.nc.language}))
}

/// `joinGroupLink(link)`: GET `/api/group/link/join`.
pub fn join_group_link(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    ghi_nhom(mt, "GET", "/api/group/link/join", json!({"link": chuoi_bat_buoc(p, "link")?, "clientLang": mt.nc.language}))
}

/// `removeGroupBlockedMember(memberId, groupId)`: GET `/api/group/blockedmems/remove`.
pub fn remove_group_blocked_member(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"grid": chuoi_bat_buoc(p, "groupId")?, "members": mot_hay_nhieu_chuoi(p, "memberId")?});
    ghi_nhom(mt, "GET", "/api/group/blockedmems/remove", ts)
}

/// `removeGroupDeputy(memberId, groupId)`: GET `/api/group/admins/remove`.
pub fn remove_group_deputy(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"grid": chuoi_bat_buoc(p, "groupId")?, "members": mot_hay_nhieu_chuoi(p, "memberId")?, "imei": mt.nc.imei});
    ghi_nhom(mt, "GET", "/api/group/admins/remove", ts)
}

/// `reviewPendingMemberRequest(payload, groupId)`: GET `/api/group/pending-mems/review`, `isApprove` 1/0.
pub fn review_pending_member_request(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong_bat_buoc(p, "payload")?;
    let ts = json!({
        "grid": chuoi_bat_buoc(p, "groupId")?,
        "members": mot_hay_nhieu_chuoi(&tt, "members")?,
        "isApprove": co(&tt, "isApprove"),
    });
    ghi_nhom(mt, "GET", "/api/group/pending-mems/review", ts)
}

/// `updateGroupSettings(options, groupId)`: GET `/api/group/setting/update`, đủ 9 cờ theo thứ tự của zca-js (cờ thiếu
/// = 0). Chặt hơn zca-js: thiếu `options` là lỗi tham số (không gửi bộ cờ toàn 0).
pub fn update_group_settings(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tc = doi_tuong_bat_buoc(p, "options")?;
    let mut ts = Map::new();
    for k in ["blockName", "signAdminMsg", "setTopicOnly", "enableMsgHistory", "joinAppr", "lockCreatePost", "lockCreatePoll",
              "lockSendMsg", "lockViewMember"] {
        ts.insert(k.into(), json!(co(&tc, k)));
    }
    for k in ["bannFeature", "dirtyMedia", "banDuration"] {
        ts.insert(k.into(), json!(0));
    }
    ts.insert("blocked_members".into(), json!([]));
    ts.insert("grid".into(), json!(chuoi_bat_buoc(p, "groupId")?));
    ts.insert("imei".into(), json!(mt.nc.imei));
    ghi_nhom(mt, "GET", "/api/group/setting/update", Value::Object(ts))
}

/// `changeGroupOwner(memberId, groupId)`: GET `/api/group/change-owner`.
pub fn change_group_owner(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({
        "grid": chuoi_bat_buoc(p, "groupId")?,
        "newAdminId": chuoi_bat_buoc(p, "memberId")?,
        "imei": mt.nc.imei,
        "language": mt.nc.language,
    });
    ghi_nhom(mt, "GET", "/api/group/change-owner", ts)
}

/// `deleteGroupInviteBox(groupId, blockFutureInvite = false)`: GET `/api/group/inv-box/mdel-inv`, `invitations` là chuỗi
/// JSON `[{grid}…]`.
pub fn delete_group_invite_box(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ds: Vec<Value> = mot_hay_nhieu_chuoi(p, "groupId")?.into_iter().map(|g| json!({"grid": g})).collect();
    let ts = json!({"invitations": json_kieu_js(&json!(ds)), "block": co(p, "blockFutureInvite")});
    ghi_nhom(mt, "GET", "/api/group/inv-box/mdel-inv", ts)
}

/// `disperseGroup(groupId)`: POST `/api/group/disperse`.
pub fn disperse_group(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    ghi_nhom(mt, "POST", "/api/group/disperse", json!({"grid": chuoi_bat_buoc(p, "groupId")?, "imei": mt.nc.imei}))
}

/// `leaveGroup(groupId, silent = false)`: POST `/api/group/leave`, một nhóm mỗi lần.
pub fn leave_group(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({
        "grids": [chuoi_bat_buoc(p, "groupId")?],
        "imei": mt.nc.imei,
        "silent": co(p, "silent"),
        "language": mt.nc.language,
    });
    ghi_nhom(mt, "POST", "/api/group/leave", ts)
}

/// `removeUserFromGroup(memberId, groupId)`: POST `/api/group/kickout`.
pub fn remove_user_from_group(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"grid": chuoi_bat_buoc(p, "groupId")?, "members": mot_hay_nhieu_chuoi(p, "memberId")?, "imei": mt.nc.imei});
    ghi_nhom(mt, "POST", "/api/group/kickout", ts)
}

/// `upgradeGroupToCommunity(groupId)`: GET `/api/group/upgrade/community`, khoá `grId`.
pub fn upgrade_group_to_community(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    ghi_nhom(mt, "GET", "/api/group/upgrade/community", json!({"grId": chuoi_bat_buoc(p, "groupId")?, "language": mt.nc.language}))
}

/// `changeGroupAvatar(avatarSource, groupId)` (P3 Task 12): POST multipart `${file}/api/group/upavatar` (params trong
/// URL); `clientId` = "g" + groupId + giờ máy `HH:MM dd/mm/YYYY`; ảnh như changeAccountAvatar.
pub fn change_group_avatar(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tep = doc_tep(p, "avatarSource")?;
    let nhom = chuoi_bat_buoc(p, "groupId")?;
    let (rong, cao) = kiem_anh(mt.nc, &tep)?;
    let ts = json!({
        "grid": nhom,
        "avatarSize": 120,
        "clientId": format!("g{nhom}{}", gio_phut_ngay(mt.he)),
        "imei": mt.nc.imei,
        "originWidth": hoac_1080(rong),
        "originHeight": hoac_1080(cao),
    });
    let url = url_co_params(mt, "file", "/api/group/upavatar", &ts)?;
    Ok(goi_multipart(mt, url, vec![phan_tep("fileContent", "blob", "image/jpeg", tep.du_lieu)])?)
}
