//! Hàm về hội thoại (zca-js `getPinConversations.ts`, `getArchivedChatList.ts`, `getUnreadMark.ts`, `getLabels.ts`;
//! P3: các hàm đọc `getAutoDeleteChat.ts`, `getHiddenConversations.ts`). Ghi (P3 Task 9, khoá mặc định): 11 hàm, xem
//! `BANG`.
use chrono::{NaiveDateTime, Timelike};
use serde_json::{json, Map, Value};

use super::chung::{dich_vu, goi_ma_hoa, loai_hoi_thoai, tao_url, LoaiHoiThoai, LoiZalo};
use super::{
    chuoi_bat_buoc, co_bat_buoc, doi_tuong, doi_tuong_bat_buoc, mot_hay_nhieu_chuoi, parse_kieu_js, so_duoc_0, LoiGoi,
    MoiTruong,
};
use crate::autozalo::mahoa::{json_kieu_js, md5_hex};

/// `getPinConversations()`: GET `${conversation}/api/pinconvers/list`, `{imei}`.
pub fn get_pin_conversations(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/pinconvers/list", dich_vu(mt.nc, "conversation")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({"imei": mt.nc.imei})), true)?)
}

/// `getArchivedChatList()`: GET `${label}/api/archivedchat/list`, `{version: 1, imei}`.
pub fn get_archived_chat_list(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/archivedchat/list", dich_vu(mt.nc, "label")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({"version": 1, "imei": mt.nc.imei})), true)?)
}

/// `getUnreadMark()`: GET `${conversation}/api/conv/getUnreadMark`, `{}`; `data` là chuỗi JSON thì trả
/// `{data: <đã parse>, status}`, không thì trả nguyên.
pub fn get_unread_mark(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/conv/getUnreadMark", dich_vu(mt.nc, "conversation")?);
    ket_qua_danh_dau(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({})), true)?)
}

/// Kết quả của getUnreadMark/addUnreadMark/removeUnreadMark: `data` là chuỗi JSON thì `{data: <đã parse>, status}`,
/// không thì trả nguyên.
fn ket_qua_danh_dau(d: Value) -> Result<Value, LoiGoi> {
    let Some(Value::String(chuoi)) = d.get("data") else {
        return Ok(d);
    };
    let mut ra = Map::new();
    ra.insert("data".into(), serde_json::from_str(chuoi).map_err(|_| LoiZalo::GiaiMa)?);
    if let Some(st) = d.get("status") {
        ra.insert("status".into(), st.clone());
    }
    Ok(Value::Object(ra))
}

/// `getLabels()`: GET `${label}/api/convlabel/get`, `{imei}`; trả `{labelData: JSON.parse(labelData), version,
/// lastUpdateTime}`.
pub fn get_labels(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/convlabel/get", dich_vu(mt.nc, "label")?);
    ket_qua_nhan(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({"imei": mt.nc.imei})), true)?)
}

/// Kết quả của getLabels/updateLabels: `{labelData: JSON.parse(labelData), version, lastUpdateTime}`.
fn ket_qua_nhan(d: Value) -> Result<Value, LoiGoi> {
    let mut ra = Map::new();
    ra.insert("labelData".into(), parse_kieu_js(d.get("labelData"))?);
    for k in ["version", "lastUpdateTime"] {
        if let Some(v) = d.get(k) {
            ra.insert(k.into(), v.clone()); // undefined trong JS thì JSON bỏ khoá
        }
    }
    Ok(Value::Object(ra))
}

/// `getAutoDeleteChat()`: GET `${conversation}/api/conv/autodelete/getConvers` với tham số `{}`.
pub fn get_auto_delete_chat(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/conv/autodelete/getConvers", dich_vu(mt.nc, "conversation")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({})), true)?)
}

/// `getHiddenConversations()`: GET `${conversation}/api/hiddenconvers/get-all`.
pub fn get_hidden_conversations(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/hiddenconvers/get-all", dich_vu(mt.nc, "conversation")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({"imei": mt.nc.imei})), true)?)
}

// P3 Task 9: ghi hội thoại (khoá mặc định).

/// `${dich_vu}<duong_dan>`: GET (tham số trong URL) hoặc POST (tham số trong body).
fn ghi(mt: &MoiTruong, dv: &str, method: &'static str, duong_dan: &str, ts: Value) -> Result<Value, LoiGoi> {
    let url = format!("{}{duong_dan}", dich_vu(mt.nc, dv)?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, method, Some(&ts), true)?)
}

/// Khoá mảng của hội thoại đang xét và của loại còn lại (`convsUser`/`convsGroup`).
fn khoa_hoi_thoai(loai: LoaiHoiThoai) -> (&'static str, &'static str) {
    match loai {
        LoaiHoiThoai::CaNhan => ("convsUser", "convsGroup"),
        LoaiHoiThoai::Nhom => ("convsGroup", "convsUser"),
    }
}

/// `updateAutoDeleteChat(ttl, threadId, type = User)`: POST `${conversation}/api/conv/autodelete/updateConvers`.
pub fn update_auto_delete_chat(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ttl = so_duoc_0(p, "ttl")?;
    let ts = json!({
        "threadId": chuoi_bat_buoc(p, "threadId")?,
        "isGroup": i32::from(loai_hoi_thoai(p, "type")? == LoaiHoiThoai::Nhom),
        "ttl": ttl,
        "clientLang": mt.nc.language,
    });
    ghi(mt, "conversation", "POST", "/api/conv/autodelete/updateConvers", ts)
}

/// `deleteChat(lastMessage, threadId, type = User)`: POST `${chat}/api/message/deleteconver` (User, `toid`) hay
/// `${group}/api/group/deleteconver` (Group, `grid`), URL thêm `nretry=0`; `conver` là nguyên `lastMessage`.
pub fn delete_chat(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tin = doi_tuong_bat_buoc(p, "lastMessage")?;
    for k in ["ownerId", "cliMsgId", "globalMsgId"] {
        chuoi_bat_buoc(&tin, k).map_err(|_| LoiGoi::ThamSo(format!("lastMessage.{k} phải là chuỗi khác rỗng")))?;
    }
    let id = chuoi_bat_buoc(p, "threadId")?;
    let (dv, duong_dan, khoa_id) = match loai_hoi_thoai(p, "type")? {
        LoaiHoiThoai::CaNhan => ("chat", "/api/message/deleteconver", "toid"),
        LoaiHoiThoai::Nhom => ("group", "/api/group/deleteconver", "grid"),
    };
    let mut ts = Map::new();
    ts.insert(khoa_id.into(), json!(id));
    ts.insert("cliMsgId".into(), json!(mt.he.epoch_ms().to_string()));
    ts.insert("conver".into(), tin);
    ts.insert("onlyMe".into(), json!(1));
    ts.insert("imei".into(), json!(mt.nc.imei));
    let url = tao_url(&format!("{}{duong_dan}", dich_vu(mt.nc, dv)?), &[("nretry", "0".into())], true, mt.nc);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&Value::Object(ts)), true)?)
}

/// `addUnreadMark(threadId, type = User)`: POST `${conversation}/api/conv/addUnreadMark`, `param` là chuỗi JSON.
pub fn add_unread_mark(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let id = chuoi_bat_buoc(p, "threadId")?;
    let (co, khac) = khoa_hoi_thoai(loai_hoi_thoai(p, "type")?);
    let bay_gio = mt.he.epoch_ms();
    let mut trong = Map::new();
    trong.insert(co.into(), json!([{"id": id, "cliMsgId": bay_gio.to_string(), "fromUid": "0", "ts": bay_gio}]));
    trong.insert(khac.into(), json!([]));
    trong.insert("imei".into(), json!(mt.nc.imei));
    let ts = json!({"param": json_kieu_js(&Value::Object(trong))});
    ket_qua_danh_dau(ghi(mt, "conversation", "POST", "/api/conv/addUnreadMark", ts)?)
}

/// `removeUnreadMark(threadId, type = User)`: POST `${conversation}/api/conv/removeUnreadMark`, `param` là chuỗi JSON.
pub fn remove_unread_mark(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let id = chuoi_bat_buoc(p, "threadId")?;
    let (co, khac) = khoa_hoi_thoai(loai_hoi_thoai(p, "type")?);
    let mut trong = Map::new();
    trong.insert(co.into(), json!([id]));
    trong.insert(khac.into(), json!([]));
    trong.insert(format!("{co}Data"), json!([{"id": id, "ts": mt.he.epoch_ms()}]));
    trong.insert(format!("{khac}Data"), json!([]));
    let ts = json!({"param": json_kieu_js(&Value::Object(trong))});
    ket_qua_danh_dau(ghi(mt, "conversation", "POST", "/api/conv/removeUnreadMark", ts)?)
}

/// `resetHiddenConversPin()`: GET `${conversation}/api/hiddenconvers/reset`, tham số `{}`.
pub fn reset_hidden_convers_pin(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    ghi(mt, "conversation", "GET", "/api/hiddenconvers/reset", json!({}))
}

/// `setHiddenConversations(hidden, threadId, type = User)`: POST `${conversation}/api/hiddenconvers/add-remove`;
/// `add_threads`/`del_threads` là chuỗi JSON, khoá của việc đang làm đứng trước.
pub fn set_hidden_conversations(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let an = co_bat_buoc(p, "hidden")?;
    let ds = mot_hay_nhieu_chuoi(p, "threadId")?;
    let la_nhom = i32::from(loai_hoi_thoai(p, "type")? == LoaiHoiThoai::Nhom);
    let cac_muc: Vec<Value> = ds.iter().map(|id| json!({"thread_id": id, "is_group": la_nhom})).collect();
    let (co, khac) = if an { ("add_threads", "del_threads") } else { ("del_threads", "add_threads") };
    let mut ts = Map::new();
    ts.insert(co.into(), json!(json_kieu_js(&json!(cac_muc))));
    ts.insert(khac.into(), json!("[]"));
    ts.insert("imei".into(), json!(mt.nc.imei));
    ghi(mt, "conversation", "POST", "/api/hiddenconvers/add-remove", Value::Object(ts))
}

/// Số giây tới 8 giờ sáng gần nhất theo giờ máy (`MuteDuration.UNTIL_8AM`): từ 8 giờ trở đi là 8 giờ sáng mai.
fn giay_toi_8h_sang(bay_gio: NaiveDateTime) -> i64 {
    let mut moc = bay_gio.date().and_hms_opt(8, 0, 0).expect("08:00:00 hợp lệ");
    if bay_gio.hour() >= 8 {
        moc += chrono::Duration::days(1);
    }
    (moc - bay_gio).num_milliseconds().div_euclid(1000)
}

/// `setMute(params = {}, threadID, type = User)`: POST `${profile}/api/social/profile/setmute`. `params.action` 1 (tắt
/// thông báo, mặc định) hoặc 3 (bật lại, `duration` thành -1); `params.duration` số giây, -1 (mãi mãi, mặc định) hoặc
/// `"until8AM"` (tới 8 giờ sáng theo giờ máy).
pub fn set_mute(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tc = doi_tuong(p, "params")?;
    let hanh_dong = match tc.get("action") {
        None | Some(Value::Null) => 1,
        Some(v) if v.as_f64() == Some(1.0) => 1,
        Some(v) if v.as_f64() == Some(3.0) => 3,
        Some(_) => return Err(LoiGoi::ThamSo("params.action phải là 1 (tắt thông báo) hoặc 3 (bật lại)".into())),
    };
    let thoi_luong = match tc.get("duration") {
        None | Some(Value::Null) => json!(-1),
        Some(Value::String(s)) if s == "until8AM" => json!(giay_toi_8h_sang(mt.he.bay_gio())),
        Some(v @ Value::Number(_)) => v.clone(),
        Some(_) => {
            return Err(LoiGoi::ThamSo("params.duration phải là số giây, -1 (mãi mãi) hoặc \"until8AM\"".into()));
        }
    };
    let thoi_luong = if hanh_dong == 3 || thoi_luong.as_f64() == Some(-1.0) { json!(-1) } else { thoi_luong };
    let ts = json!({
        "toid": chuoi_bat_buoc(p, "threadID")?,
        "duration": thoi_luong,
        "action": hanh_dong,
        "startTime": mt.he.epoch_ms().div_euclid(1000),
        "muteType": if loai_hoi_thoai(p, "type")? == LoaiHoiThoai::CaNhan { 1 } else { 2 },
        "imei": mt.nc.imei,
    });
    ghi(mt, "profile", "POST", "/api/social/profile/setmute", ts)
}

/// `setPinnedConversations(pinned, threadId, type = User)`: POST `${conversation}/api/pinconvers/updatev2`,
/// `actionType` 1 (ghim) / 2 (bỏ ghim), id thêm tiền tố `u`/`g`.
pub fn set_pinned_conversations(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ghim = co_bat_buoc(p, "pinned")?;
    let ds = mot_hay_nhieu_chuoi(p, "threadId")?;
    let tien_to = if loai_hoi_thoai(p, "type")? == LoaiHoiThoai::Nhom { "g" } else { "u" };
    let ts = json!({
        "actionType": if ghim { 1 } else { 2 },
        "conversations": ds.iter().map(|id| format!("{tien_to}{id}")).collect::<Vec<_>>(),
    });
    ghi(mt, "conversation", "POST", "/api/pinconvers/updatev2", ts)
}

/// `updateArchivedChatList(isArchived, conversations)`: POST `${label}/api/archivedchat/update`, `actionType` 0 (lưu
/// trữ) / 1 (bỏ), `ids` là nguyên các `{id, type}`, `version` là `Date.now()`.
pub fn update_archived_chat_list(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let luu = co_bat_buoc(p, "isArchived")?;
    let ds = match p.get("conversations") {
        Some(v @ Value::Object(_)) => vec![v.clone()],
        Some(Value::Array(a)) if !a.is_empty() => a.clone(),
        _ => return Err(LoiGoi::ThamSo("conversations phải là {id, type} hoặc mảng {id, type} khác rỗng".into())),
    };
    let hop_le = |m: &Value| {
        m.is_object() && chuoi_bat_buoc(m, "id").is_ok() && matches!(m["type"].as_f64(), Some(x) if x == 0.0 || x == 1.0)
    };
    if !ds.iter().all(hop_le) {
        return Err(LoiGoi::ThamSo("conversations: mỗi mục là {id: chuỗi, type: 0 (User) | 1 (Group)}".into()));
    }
    let ts = json!({"actionType": if luu { 0 } else { 1 }, "ids": ds, "imei": mt.nc.imei, "version": mt.he.epoch_ms()});
    ghi(mt, "label", "POST", "/api/archivedchat/update", ts)
}

/// `updateHiddenConversPin(pin)`: GET `${conversation}/api/hiddenconvers/update-pin`, `new_pin` là MD5 hex của mã 4 số.
pub fn update_hidden_convers_pin(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let pin = match p.get("pin") {
        Some(Value::String(s)) if s.len() == 4 && s.bytes().all(|b| b.is_ascii_digit()) => s.clone(),
        _ => return Err(LoiGoi::ThamSo("Pin must be a 4-digit number between 0000-9999".into())),
    };
    ghi(mt, "conversation", "GET", "/api/hiddenconvers/update-pin", json!({"new_pin": md5_hex(&pin), "imei": mt.nc.imei}))
}

/// `updateLabels(payload)`: POST `${label}/api/convlabel/update`, `labelData` là chuỗi JSON; kết quả như getLabels.
pub fn update_labels(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong_bat_buoc(p, "payload")?;
    let nhan = match tt.get("labelData") {
        Some(v @ Value::Array(_)) => v.clone(),
        _ => return Err(LoiGoi::ThamSo("payload.labelData phải là mảng nhãn".into())),
    };
    let ts = json!({"labelData": json_kieu_js(&nhan), "version": so_duoc_0(&tt, "version")?, "imei": mt.nc.imei});
    ket_qua_nhan(ghi(mt, "label", "POST", "/api/convlabel/update", ts)?)
}
