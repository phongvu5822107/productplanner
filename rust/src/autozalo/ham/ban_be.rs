//! Hàm đọc bạn bè & liên hệ (zca-js `getAllFriends.ts`; P3: `findUser.ts`, `findUserByUsername.ts`, `getAliasList.ts`,
//! `getAvatarUrlProfile.ts`, `getCloseFriends.ts`, `getExtraFriendInfo.ts`, `getFriendBoardList.ts`,
//! `getFriendOnlines.ts`, `getFriendRecommendations.ts`, `getFriendRequestStatus.ts`, `getMiniProfiles.ts`,
//! `getMultiUsersByPhones.ts`, `getRelatedFriendGroup.ts`, `getSentFriendRequest.ts`).
use serde_json::{json, Value};

use super::chung::{dich_vu, goi_ma_hoa, goi_va_giai, ma_hoa_tham_so, tao_url};
use super::{chuoi_bat_buoc, mot_hay_nhieu_chuoi, parse_kieu_js, tham_so_hoac, LoiGoi, MoiTruong, ANH_LON, ANH_NHO, ANH_VUA};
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

/// `getCloseFriends()`: GET `${profile}/api/social/friend/getclosedfriends` với tham số `{}`.
pub fn get_close_friends(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/social/friend/getclosedfriends", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({})), true)?)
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

/// `getFriendOnlines()`: GET `${profile}/api/social/friend/onlines`; `status` dạng chuỗi được `JSON.parse`, nếu ra
/// đối tượng có `status` là chuỗi thì thay bằng chuỗi đó (như zca-js; chuỗi không phải JSON → lỗi giải mã).
pub fn get_friend_onlines(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/social/friend/onlines", dich_vu(mt.nc, "profile")?);
    let mut d = goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({"imei": mt.nc.imei})), true)?;
    if let Some(ds) = d.get_mut("onlines").and_then(Value::as_array_mut) {
        for o in ds {
            if let Some(s) = o.get("status").filter(|s| s.is_string()).cloned() {
                if let Some(st) = parse_kieu_js(Some(&s))?.get("status").filter(|x| x.is_string()) {
                    o["status"] = st.clone();
                }
            }
        }
    }
    Ok(d)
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
