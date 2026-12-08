//! Hàm về tin nhắn (zca-js, P3: các hàm đọc `getCloudMessage.ts`, `getGroupChatHistory.ts`, `parseLink.ts`,
//! `scanURL.ts`).
use serde_json::{json, Map, Value};

use super::chung::{dich_vu, goi_ma_hoa, goi_va_giai, ma_hoa_tham_so, tao_url};
use super::{chuoi_bat_buoc, doi_tuong, khac_rong_hoac, parse_kieu_js, tham_so_hoac, LoiGoi, MoiTruong};
use crate::autozalo::mo_hinh::{la_truthy, tin_nhan};
use crate::autozalo::vanchuyen::YeuCauHttp;

/// `CloudMessageSource.OVERFLOW` (lần đầu, tin mới nhất) và `LOADMORE` (tải thêm từ con trỏ) của zca-js.
const NGUON_TRAN: i64 = 1;
const NGUON_THEM: i64 = 3;

/// `data` là chuỗi JSON thì parse thêm một lần (`typeof data === "string"` của zca-js).
fn parse_neu_chuoi(d: Value) -> Result<Value, LoiGoi> {
    if d.is_string() {
        Ok(parse_kieu_js(Some(&d))?)
    } else {
        Ok(d)
    }
}

/// `getCloudMessage(groupId, lastMsgId?, options?)`: GET `${group_cloud_message}/api/cm/getrecentv2` (`getoldv2` khi
/// `options.isOld`), thêm `nretry=0`. `g` đầu groupId bị bỏ; `globalMsgId = lastMsgId || "0"`; `src` 3 khi có
/// `lastMsgId`, 1 khi không; `isOA: 1` khi `options.isOA`. Kết quả: `{...data, groupMsgs: GroupMessage[]}`.
pub fn get_cloud_message(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let nhom = chuoi_bat_buoc(p, "groupId")?;
    let nhom = nhom.strip_prefix('g').map(str::to_owned).unwrap_or(nhom);
    let cuoi = match p.get("lastMsgId") {
        None | Some(Value::Null) => None,
        Some(Value::String(s)) => (!s.is_empty()).then(|| s.clone()),
        Some(_) => return Err(LoiGoi::ThamSo("lastMsgId phải là chuỗi".into())),
    };
    let tuy_chon = doi_tuong(p, "options")?;
    let cu = la_truthy(&khac_rong_hoac(&tuy_chon, "isOld", json!(false)));
    let mut ts = Map::new();
    ts.insert("groupId".into(), json!(nhom));
    ts.insert("globalMsgId".into(), json!(cuoi.clone().unwrap_or_else(|| "0".into())));
    ts.insert("count".into(), json!(50));
    ts.insert("msgIds".into(), khac_rong_hoac(&tuy_chon, "localMsgIds", json!([])));
    ts.insert("imei".into(), json!(mt.nc.imei));
    if tuy_chon.get("isOA").is_some_and(la_truthy) {
        ts.insert("isOA".into(), json!(1));
    }
    ts.insert("src".into(), json!(if cuoi.is_some() { NGUON_THEM } else { NGUON_TRAN }));
    let duong_dan = if cu { "/api/cm/getoldv2" } else { "/api/cm/getrecentv2" };
    let co_ban = tao_url(&format!("{}{duong_dan}", dich_vu(mt.nc, "group_cloud_message")?), &[], true, mt.nc);
    let ma = ma_hoa_tham_so(mt.nc, &Value::Object(ts))?;
    let url = tao_url(&co_ban, &[("params", ma), ("nretry", "0".into())], true, mt.nc);
    let d = goi_va_giai(mt.kenh, mt.tab, mt.nc, &YeuCauHttp { url, method: "GET", body: None }, true)?;
    let mut ra = match parse_neu_chuoi(d)? {
        Value::Object(m) => m,
        _ => Map::new(), // `{...null}` = {}
    };
    let tin: Vec<Value> = match ra.get("groupMsgs") {
        Some(Value::Array(ds)) => ds.iter().cloned().map(|m| tin_nhan(&mt.nc.uid, m, true)).collect(),
        _ => Vec::new(),
    };
    ra.insert("groupMsgs".into(), Value::Array(tin));
    Ok(Value::Object(ra))
}

/// `getGroupChatHistory(groupId, count = 50)`: GET `${group}/api/group/history`; `data` có thể là chuỗi JSON; mỗi tin
/// trong `groupMsgs` dựng thành `GroupMessage`.
pub fn get_group_chat_history(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"grid": chuoi_bat_buoc(p, "groupId")?, "count": tham_so_hoac(p, "count", json!(50))});
    let url = format!("{}/api/group/history", dich_vu(mt.nc, "group")?);
    let mut d = parse_neu_chuoi(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)?;
    if let Some(ds) = d.get_mut("groupMsgs").and_then(Value::as_array_mut) {
        for m in ds.iter_mut() {
            *m = tin_nhan(&mt.nc.uid, m.take(), true);
        }
    }
    Ok(d)
}

/// `parseLink(link)`: GET `${file}/api/message/parselink`, `version: 1` (có `error_maps`).
pub fn parse_link(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"link": chuoi_bat_buoc(p, "link")?, "version": 1, "imei": mt.nc.imei});
    let url = format!("{}/api/message/parselink", dich_vu(mt.nc, "file")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `scanURL(url)`: POST `${file}/api/message/scanurl`.
pub fn scan_url(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"url": chuoi_bat_buoc(p, "url")?});
    let url = format!("{}/api/message/scanurl", dich_vu(mt.nc, "file")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&ts), true)?)
}
