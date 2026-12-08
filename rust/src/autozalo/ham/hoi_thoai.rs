//! Hàm về hội thoại (zca-js `getPinConversations.ts`, `getArchivedChatList.ts`, `getUnreadMark.ts`, `getLabels.ts`;
//! P3: các hàm đọc `getAutoDeleteChat.ts`, `getHiddenConversations.ts`).
use serde_json::{json, Map, Value};

use super::chung::{dich_vu, goi_ma_hoa, LoiZalo};
use super::{parse_kieu_js, LoiGoi, MoiTruong};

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
    let d = goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({})), true)?;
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
    let d = goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({"imei": mt.nc.imei})), true)?;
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
