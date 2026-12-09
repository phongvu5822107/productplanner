//! Hàm đọc bạn bè & liên hệ (zca-js `getAllFriends.ts`; P3: `findUser.ts`, `findUserByUsername.ts`, `getAliasList.ts`,
//! `getAvatarUrlProfile.ts`, `getExtraFriendInfo.ts`, `getFriendBoardList.ts`, `getFriendRecommendations.ts`,
//! `getFriendRequestStatus.ts`, `getMiniProfiles.ts`, `getMultiUsersByPhones.ts`, `getRelatedFriendGroup.ts`,
//! `getSentFriendRequest.ts`). Không có `getCloseFriends`, `getFriendOnlines`: Zalo Web trả 404 (R10).
//! Ghi (P3 Task 7, đều khoá mặc định): `acceptFriendRequest.ts`, `rejectFriendRequest.ts`, `sendFriendRequest.ts`,
//! `unblockUser.ts`, `undoFriendRequest.ts`, `blockUser.ts`, `removeFriend.ts`, `sendReport.ts`, `blockViewFeed.ts`,
//! `changeFriendAlias.ts`, `removeFriendAlias.ts`.
use serde_json::{json, Value};

use super::chung::{dich_vu, goi_ma_hoa, goi_va_giai, loai_hoi_thoai, ma_hoa_tham_so, tao_url, LoaiHoiThoai};
use super::{
    chuoi_bat_buoc, chuoi_duoc_rong, doi_tuong, mot_hay_nhieu_chuoi, so_duoc_0, tham_so_hoac, LoiGoi, MoiTruong, ANH_LON, ANH_NHO,
    ANH_VUA,
};
use crate::autozalo::mo_hinh::la_truthy;
use crate::autozalo::mahoa::json_kieu_js;
use crate::autozalo::phien::NguCanh;
use crate::autozalo::vanchuyen::YeuCauHttp;

/// `getAllFriends(count = 20000, page = 1, avatarSize = 120)`: GET `${profile}/api/social/friend/getfriends`.
pub fn get_all_friends(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({
        "incInvalid": 1,
        "page": tham_so_hoac(p, "page", json!(1)),
        "count": tham_so_hoac(p, "count", json!(20000)),
        "avatar_size": tham_so_hoac(p, "avatarSize", json!(ANH_NHO)),
        "actiontime": 0,
        "imei": mt.nc.imei,
    });
    let url = format!("{}/api/social/friend/getfriends", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// Số điện thoại như zca-js: bắt đầu bằng `0` thì đổi thành `84…` khi `language == "vi"`.
fn so_dien_thoai(nc: &NguCanh, so: String) -> String {
    match so.strip_prefix('0') {
        Some(con) if nc.language == "vi" => format!("84{con}"),
        _ => so,
    }
}

/// `findUser(phoneNumber, avatarSize = 240)`: GET `${friend}/api/friend/profile/get`. zca-js thêm `params` vào URL
/// hai lần (một lần vào URL dịch vụ, một lần qua `makeURL`); giữ y như vậy.
pub fn find_user(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let so = so_dien_thoai(mt.nc, chuoi_bat_buoc(p, "phoneNumber")?);
    let ts = json!({
        "phone": so,
        "avatar_size": tham_so_hoac(p, "avatarSize", json!(ANH_LON)),
        "language": mt.nc.language,
        "imei": mt.nc.imei,
        "reqSrc": 40,
    });
    let ma = ma_hoa_tham_so(mt.nc, &ts)?;
    let co_ban = tao_url(&format!("{}/api/friend/profile/get", dich_vu(mt.nc, "friend")?), &[], true, mt.nc);
    let url = tao_url(&co_ban, &[("params", ma.clone()), ("params", ma)], true, mt.nc);
    Ok(goi_va_giai(mt.kenh, mt.tab, mt.nc, &YeuCauHttp { url, method: "GET", body: None }, true)?)
}

/// `findUserByUsername(username, avatarSize = 240)`: GET `${friend}/api/friend/search/by-user-name`.
pub fn find_user_by_username(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({
        "user_name": chuoi_bat_buoc(p, "username")?,
        "avatar_size": tham_so_hoac(p, "avatarSize", json!(ANH_LON)),
    });
    let url = format!("{}/api/friend/search/by-user-name", dich_vu(mt.nc, "friend")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `getAliasList(count = 100, page = 1)`: GET `${alias}/api/alias/list`.
pub fn get_alias_list(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({
        "page": tham_so_hoac(p, "page", json!(1)),
        "count": tham_so_hoac(p, "count", json!(100)),
        "imei": mt.nc.imei,
    });
    let url = format!("{}/api/alias/list", dich_vu(mt.nc, "alias")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `getAvatarUrlProfile(friendIds, avatarSize = 240)`: GET `${profile}/api/social/profile/avatar-url`.
pub fn get_avatar_url_profile(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({
        "friend_ids": mot_hay_nhieu_chuoi(p, "friendIds")?,
        "avatar_size": tham_so_hoac(p, "avatarSize", json!(ANH_LON)),
        "srcReq": -1,
    });
    let url = format!("{}/api/social/profile/avatar-url", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `getExtraFriendInfo(friendID)`: POST `${friend}/api/friend/context/multiget`.
pub fn get_extra_friend_info(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"fids": mot_hay_nhieu_chuoi(p, "friendID")?, "imei": mt.nc.imei});
    let url = format!("{}/api/friend/context/multiget", dich_vu(mt.nc, "friend")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&ts), true)?)
}

/// `getFriendBoardList(conversationId)`: GET `${friend_board}/api/friendboard/list`.
pub fn get_friend_board_list(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"conversationId": chuoi_bat_buoc(p, "conversationId")?, "version": 0, "imei": mt.nc.imei});
    let url = format!("{}/api/friendboard/list", dich_vu(mt.nc, "friend_board")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `getFriendRecommendations()`: GET `${friend}/api/friend/recommendsv2/list`.
pub fn get_friend_recommendations(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/friend/recommendsv2/list", dich_vu(mt.nc, "friend")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({"imei": mt.nc.imei})), true)?)
}

/// `getFriendRequestStatus(friendId)`: GET `${friend}/api/friend/reqstatus`.
pub fn get_friend_request_status(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"fid": chuoi_bat_buoc(p, "friendId")?, "imei": mt.nc.imei});
    let url = format!("{}/api/friend/reqstatus", dich_vu(mt.nc, "friend")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `getMiniProfiles(userId, avatarSize = 160)`: POST `${profile}/api/social/friend/getminiprofiles`.
pub fn get_mini_profiles(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({
        "friend_ids": mot_hay_nhieu_chuoi(p, "userId")?,
        "avatar_size": tham_so_hoac(p, "avatarSize", json!(ANH_VUA)),
        "incInvalid": 1,
        "srcReq": 5,
    });
    let url = format!("{}/api/social/friend/getminiprofiles", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&ts), true)?)
}

/// `getMultiUsersByPhones(phoneNumbers, avatarSize = 240)`: GET `${friend}/api/friend/profile/multiget`; số bắt đầu
/// bằng `0` đổi như `findUser`.
pub fn get_multi_users_by_phones(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let so: Vec<String> =
        mot_hay_nhieu_chuoi(p, "phoneNumbers")?.into_iter().map(|s| so_dien_thoai(mt.nc, s)).collect();
    let ts = json!({
        "phones": so,
        "avatar_size": tham_so_hoac(p, "avatarSize", json!(ANH_LON)),
        "language": mt.nc.language,
    });
    let url = format!("{}/api/friend/profile/multiget", dich_vu(mt.nc, "friend")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `getRelatedFriendGroup(friendId)`: POST `${friend}/api/friend/group/related`; `friend_ids` là chuỗi JSON của mảng.
pub fn get_related_friend_group(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ids = mot_hay_nhieu_chuoi(p, "friendId")?;
    let ts = json!({"friend_ids": json_kieu_js(&json!(ids)), "imei": mt.nc.imei});
    let url = format!("{}/api/friend/group/related", dich_vu(mt.nc, "friend")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&ts), true)?)
}

/// `getSentFriendRequest()`: GET `${friend}/api/friend/requested/list`.
pub fn get_sent_friend_request(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/friend/requested/list", dich_vu(mt.nc, "friend")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({"imei": mt.nc.imei})), true)?)
}

/// POST `${friend[0]}<duong_dan>`, tham số trong body (các hàm ghi bạn bè).
fn ghi_ban_be(mt: &MoiTruong, duong_dan: &str, ts: Value) -> Result<Value, LoiGoi> {
    let url = format!("{}{duong_dan}", dich_vu(mt.nc, "friend")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&ts), true)?)
}

/// `acceptFriendRequest(friendId)`: POST `/api/friend/accept`, `{fid, language}`.
pub fn accept_friend_request(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    ghi_ban_be(mt, "/api/friend/accept", json!({"fid": chuoi_bat_buoc(p, "friendId")?, "language": mt.nc.language}))
}

/// `rejectFriendRequest(friendId)`: POST `/api/friend/reject`, `{fid}`.
pub fn reject_friend_request(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    ghi_ban_be(mt, "/api/friend/reject", json!({"fid": chuoi_bat_buoc(p, "friendId")?}))
}

/// `sendFriendRequest(msg, userId)`: POST `/api/friend/sendreq`, `reqsrc: 30`, `srcParams` là chuỗi JSON `{uidTo}`.
pub fn send_friend_request(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ban = chuoi_bat_buoc(p, "userId")?;
    let ts = json!({
        "toid": ban,
        "msg": chuoi_duoc_rong(p, "msg")?,
        "reqsrc": 30,
        "imei": mt.nc.imei,
        "language": mt.nc.language,
        "srcParams": json_kieu_js(&json!({"uidTo": ban})),
    });
    ghi_ban_be(mt, "/api/friend/sendreq", ts)
}

/// `unblockUser(userId)`: POST `/api/friend/unblock`, `{fid, imei}`.
pub fn unblock_user(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    ghi_ban_be(mt, "/api/friend/unblock", json!({"fid": chuoi_bat_buoc(p, "userId")?, "imei": mt.nc.imei}))
}

/// `undoFriendRequest(friendId)`: POST `/api/friend/undo`, `{fid}`.
pub fn undo_friend_request(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    ghi_ban_be(mt, "/api/friend/undo", json!({"fid": chuoi_bat_buoc(p, "friendId")?}))
}

/// `blockUser(userId)`: POST `/api/friend/block`, `{fid, imei}`.
pub fn block_user(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    ghi_ban_be(mt, "/api/friend/block", json!({"fid": chuoi_bat_buoc(p, "userId")?, "imei": mt.nc.imei}))
}

/// `removeFriend(friendId)`: POST `/api/friend/remove`, `{fid, imei}`.
pub fn remove_friend(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    ghi_ban_be(mt, "/api/friend/remove", json!({"fid": chuoi_bat_buoc(p, "friendId")?, "imei": mt.nc.imei}))
}

/// `sendReport(options, threadId, type = User)`: POST `${profile}/api/report/abuse-v2` (cá nhân, `reason` thành chuỗi)
/// hoặc `/api/social/profile/reportabuse` (nhóm, `type: 14`). `content` chỉ có khi `reason` là `Other` (0); ở nhánh
/// nhóm, `reason` khác 0 thì `content: ""`. Trường undefined bị bỏ (`removeUndefinedKeys`).
pub fn send_report(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tuy_chon = doi_tuong(p, "options")?;
    let ly_do = so_duoc_0(&tuy_chon, "reason")?;
    let khac = ly_do.as_f64() == Some(0.0);
    let noi_dung = tuy_chon.get("content").cloned();
    let dich = chuoi_bat_buoc(p, "threadId")?;
    let (duong_dan, mut ts) = match loai_hoi_thoai(p, "type")? {
        LoaiHoiThoai::CaNhan => (
            "/api/report/abuse-v2",
            json!({"idTo": dich, "objId": "person.profile", "reason": so_thanh_chuoi(&ly_do)}),
        ),
        LoaiHoiThoai::Nhom => (
            "/api/social/profile/reportabuse",
            json!({"uidTo": dich, "type": 14, "reason": ly_do, "content": "", "imei": mt.nc.imei}),
        ),
    };
    match (khac, noi_dung) {
        (true, Some(nd)) => ts["content"] = nd,
        (true, None) => {
            ts.as_object_mut().map(|m| m.remove("content"));
        }
        (false, _) => {}
    }
    let url = format!("{}{duong_dan}", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&ts), true)?)
}

/// `Number.prototype.toString()` cho số nguyên của enum (`1` → `"1"`).
fn so_thanh_chuoi(v: &Value) -> String {
    match (v.as_i64(), v.as_f64()) {
        (Some(n), _) => n.to_string(),
        (None, Some(f)) => f.to_string(),
        _ => v.to_string(),
    }
}

/// `blockViewFeed(isBlockFeed, userId)`: POST `/api/friend/feed/block`, `isBlockFeed` 1/0 theo truthy của JS.
pub fn block_view_feed(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let chan = p.get("isBlockFeed").is_some_and(la_truthy);
    let ts = json!({"fid": chuoi_bat_buoc(p, "userId")?, "isBlockFeed": if chan { 1 } else { 0 }, "imei": mt.nc.imei});
    ghi_ban_be(mt, "/api/friend/feed/block", ts)
}

/// `changeFriendAlias(alias, friendId)`: GET `${alias[0]}/api/alias/update`.
pub fn change_friend_alias(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"friendId": chuoi_bat_buoc(p, "friendId")?, "alias": chuoi_duoc_rong(p, "alias")?, "imei": mt.nc.imei});
    let url = format!("{}/api/alias/update", dich_vu(mt.nc, "alias")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `removeFriendAlias(friendId)`: GET `${alias[0]}/api/alias/remove`.
pub fn remove_friend_alias(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/alias/remove", dich_vu(mt.nc, "alias")?);
    let ts = json!({"friendId": chuoi_bat_buoc(p, "friendId")?});
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}
