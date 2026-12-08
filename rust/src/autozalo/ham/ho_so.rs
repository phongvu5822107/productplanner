//! Hàm hồ sơ và cài đặt tài khoản (zca-js `fetchAccountInfo.ts`, `getUserInfo.ts`, `lastOnline.ts`, `getMute.ts`,
//! `getSettings.ts`; P3: các hàm đọc `decryptGlobalID.ts`, `encryptGlobalID.ts`, `getAvatarList.ts`,
//! `getFullAvatar.ts`, `getListDevice.ts`, `getQR.ts`).
use serde_json::{json, Map, Value};

use super::chung::{dich_vu, goi_ma_hoa};
use super::{chuoi_bat_buoc, mot_hay_nhieu_chuoi, tham_so_hoac, LoiGoi, MoiTruong, ANH_NHO};
use crate::autozalo::mahoa::json_kieu_js;

/// `fetchAccountInfo()`: GET `${profile}/api/social/profile/me-v2`.
pub fn fetch_account_info(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/social/profile/me-v2", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", None, true)?)
}

/// `getUserInfo(userId, avatarSize = 120)`: POST `${profile}/api/social/friend/getprofiles/v2`; id chưa có `_` thì
/// thêm `_0`; kèm `phonebook_version` (extra_ver.phonebook), `language`, `imei` của phiên.
pub fn get_user_info(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let id: Vec<String> = mot_hay_nhieu_chuoi(p, "userId")?
        .into_iter()
        .map(|i| if i.split('_').count() > 1 { i } else { format!("{i}_0") })
        .collect();
    let mut ts = Map::new();
    if let Some(v) = mt.nc.extra_ver.get("phonebook") {
        ts.insert("phonebook_version".into(), v.clone()); // undefined trong JS thì JSON.stringify bỏ khoá
    }
    ts.insert("friend_pversion_map".into(), json!(id));
    ts.insert("avatar_size".into(), tham_so_hoac(p, "avatarSize", json!(ANH_NHO)));
    ts.insert("language".into(), json!(mt.nc.language));
    ts.insert("show_online_status".into(), json!(1));
    ts.insert("imei".into(), json!(mt.nc.imei));
    let url = format!("{}/api/social/friend/getprofiles/v2", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&Value::Object(ts)), true)?)
}

/// `lastOnline(uid)`: GET `${profile}/api/social/profile/lastOnline`.
pub fn last_online(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"uid": chuoi_bat_buoc(p, "uid")?, "conv_type": 1, "imei": mt.nc.imei});
    let url = format!("{}/api/social/profile/lastOnline", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `getMute()`: GET `${profile}/api/social/profile/getmute`, `{imei}`.
pub fn get_mute(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/social/profile/getmute", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({"imei": mt.nc.imei})), true)?)
}

/// `getSettings()`: GET `https://wpa.chat.zalo.me/api/setting/me` (địa chỉ cố định trong zca-js), tham số `{}`.
pub fn get_settings(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, "https://wpa.chat.zalo.me/api/setting/me", "GET", Some(&json!({})), true)?)
}

/// `decryptGlobalID(globalID)`: GET `${profile}/api/gid/decrypt`, `globalUids` là chuỗi JSON của mảng.
pub fn decrypt_global_id(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"globalUids": json_kieu_js(&json!(mot_hay_nhieu_chuoi(p, "globalID")?))});
    let url = format!("{}/api/gid/decrypt", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `encryptGlobalID(globalID)`: GET `${profile}/api/gid/encrypt`, `noiseUids` là chuỗi JSON của mảng.
pub fn encrypt_global_id(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"noiseUids": json_kieu_js(&json!(mot_hay_nhieu_chuoi(p, "globalID")?))});
    let url = format!("{}/api/gid/encrypt", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `getAvatarList(count = 50, page = 1)`: GET `${profile}/api/social/avatar-list`.
pub fn get_avatar_list(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({
        "page": tham_so_hoac(p, "page", json!(1)),
        "albumId": "0",
        "count": tham_so_hoac(p, "count", json!(50)),
        "imei": mt.nc.imei,
    });
    let url = format!("{}/api/social/avatar-list", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `getFullAvatar(friendId)`: GET `${profile}/api/social/profile/avatar`.
pub fn get_full_avatar(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"fid": chuoi_bat_buoc(p, "friendId")?, "imei": mt.nc.imei});
    let url = format!("{}/api/social/profile/avatar", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `getListDevice()`: GET `${aext}/api/devices/linked`.
pub fn get_list_device(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/devices/linked", dich_vu(mt.nc, "aext")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({"imei": mt.nc.imei})), true)?)
}

/// `getQR(userId)`: POST `${friend}/api/friend/mget-qr`.
pub fn get_qr(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"fids": mot_hay_nhieu_chuoi(p, "userId")?});
    let url = format!("{}/api/friend/mget-qr", dich_vu(mt.nc, "friend")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&ts), true)?)
}
