//! Hàm hồ sơ và cài đặt tài khoản (zca-js `fetchAccountInfo.ts`, `getUserInfo.ts`, `lastOnline.ts`, `getMute.ts`,
//! `getSettings.ts`; P3: các hàm đọc `decryptGlobalID.ts`, `encryptGlobalID.ts`, `getAvatarList.ts`,
//! `getFullAvatar.ts`, `getListDevice.ts`, `getQR.ts`).
use serde_json::{json, Map, Value};

use super::chung::{dich_vu, goi_ma_hoa, goi_va_giai, ma_hoa_form, ma_hoa_tham_so, tao_url};
use super::{
    chon_truong, chuoi_bat_buoc, chuoi_duoc_rong, doi_tuong_bat_buoc, mot_hay_nhieu_chuoi, so_duoc_0, tham_so_hoac, LoiGoi,
    MoiTruong, ANH_NHO,
};
use crate::autozalo::mo_hinh::la_truthy;
use super::tai_len::{doc_tep, goi_multipart, gio_phut_ngay, hoac_1080, kiem_anh, phan_tep, url_co_params};
use crate::autozalo::vanchuyen::{ThanHttp, YeuCauHttp};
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

// P3 Task 7: ghi hồ sơ không có ảnh (khoá mặc định): `reuseAvatar.ts`, `updateActiveStatus.ts`, `updateProfile.ts`,
// `updateProfileBio.ts`, `deleteAvatar.ts`, `updateLang.ts`, `updateSettings.ts`.

/// GET `${profile[0]}<duong_dan>`, tham số trong URL.
fn ghi_ho_so_get(mt: &MoiTruong, duong_dan: &str, ts: Value) -> Result<Value, LoiGoi> {
    let url = format!("{}{duong_dan}", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `reuseAvatar(photoId)`: GET `/api/social/reuse-avatar`, `isPostSocial: 0`.
pub fn reuse_avatar(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"photoId": chuoi_bat_buoc(p, "photoId")?, "isPostSocial": 0, "imei": mt.nc.imei});
    ghi_ho_so_get(mt, "/api/social/reuse-avatar", ts)
}

/// `updateActiveStatus(active)`: GET `/api/social/profile/ping` (bật) hoặc `/deactive` (tắt), `status` 1/0. Chặt hơn
/// zca-js: thiếu `active` là lỗi tham số (zca-js coi như tắt).
pub fn update_active_status(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let bat = match p.get("active") {
        None | Some(Value::Null) => return Err(LoiGoi::ThamSo("Thiếu active".into())),
        Some(v) => la_truthy(v),
    };
    let duong_dan = if bat { "/api/social/profile/ping" } else { "/api/social/profile/deactive" };
    ghi_ho_so_get(mt, duong_dan, json!({"status": if bat { 1 } else { 0 }, "imei": mt.nc.imei}))
}

/// `updateProfile(payload)`: POST `${profile}/api/social/profile/update`; `profile` và `biz` là chuỗi JSON của các trường
/// có mặt (`biz` thiếu → `"{}"`).
pub fn update_profile(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong_bat_buoc(p, "payload")?;
    let ho_so = doi_tuong_bat_buoc(&tt, "profile")?;
    let biz = tt.get("biz").cloned().unwrap_or(Value::Null);
    let ts = json!({
        "profile": json_kieu_js(&chon_truong(&ho_so, &[("name", "name"), ("dob", "dob"), ("gender", "gender")])),
        "biz": json_kieu_js(&chon_truong(&biz, &[("desc", "description"), ("cate", "cate"), ("addr", "address"),
                                                  ("website", "website"), ("email", "email")])),
        "language": mt.nc.language,
    });
    let url = format!("{}/api/social/profile/update", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&ts), true)?)
}

/// `updateProfileBio(status)`: POST `${profile}/api/social/profile/status`, `params` vừa trong URL vừa trong body.
pub fn update_profile_bio(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ma = ma_hoa_tham_so(mt.nc, &json!({"status": chuoi_duoc_rong(p, "status")?}))?;
    let co_ban = tao_url(&format!("{}/api/social/profile/status", dich_vu(mt.nc, "profile")?), &[], true, mt.nc);
    let url = tao_url(&co_ban, &[("params", ma.clone())], true, mt.nc);
    let yc = YeuCauHttp { url, method: "POST", body: Some(ThanHttp::Form(ma_hoa_form(&[("params", ma)]))) };
    Ok(goi_va_giai(mt.kenh, mt.tab, mt.nc, &yc, true)?)
}

/// `deleteAvatar(photoId)`: GET `/api/social/del-avatars`, `delPhotos` là chuỗi JSON `[{photoId}…]`.
pub fn delete_avatar(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let anh: Vec<Value> = mot_hay_nhieu_chuoi(p, "photoId")?.into_iter().map(|id| json!({"photoId": id})).collect();
    ghi_ho_so_get(mt, "/api/social/del-avatars", json!({"delPhotos": json_kieu_js(&json!(anh)), "imei": mt.nc.imei}))
}

/// `updateLang(language = "VI")`: GET `/api/social/profile/updatelang`.
pub fn update_lang(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    ghi_ho_so_get(mt, "/api/social/profile/updatelang", json!({"language": tham_so_hoac(p, "language", json!("VI"))}))
}

/// `updateSettings(type, value)`: GET `https://wpa.chat.zalo.me/api/setting/update` (cố định như `getSettings`),
/// tham số `{[type]: value}`.
pub fn update_settings(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let mut ts = Map::new();
    ts.insert(chuoi_bat_buoc(p, "type")?, so_duoc_0(p, "value")?);
    let url = "https://wpa.chat.zalo.me/api/setting/update";
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, url, "GET", Some(&Value::Object(ts)), true)?)
}

// P3 Task 12: có tệp (khoá mặc định).

/// `changeAccountAvatar(avatarSource)`: POST multipart `${file}/api/profile/upavatar` (params trong URL); ảnh là phần
/// `fileContent` tên "blob", `image/jpeg` như zca-js; `clientId` = uid + giờ máy `HH:MM dd/mm/YYYY`.
pub fn change_account_avatar(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tep = doc_tep(p, "avatarSource")?;
    let (rong, cao) = kiem_anh(mt.nc, &tep)?;
    let (rong, cao) = (hoac_1080(rong), hoac_1080(cao));
    let meta = json!({"origin": {"width": rong, "height": cao}, "processed": {"width": rong, "height": cao, "size": tep.du_lieu.len()}});
    let ts = json!({
        "avatarSize": 120,
        "clientId": format!("{}{}", mt.nc.uid, gio_phut_ngay(mt.he)),
        "language": mt.nc.language,
        "metaData": json_kieu_js(&meta),
    });
    let url = url_co_params(mt, "file", "/api/profile/upavatar", &ts)?;
    Ok(goi_multipart(mt, url, vec![phan_tep("fileContent", "blob", "image/jpeg", tep.du_lieu)])?)
}
