//! Hàm về tin nhắn (zca-js, P3: các hàm đọc `getCloudMessage.ts`, `parseLink.ts`, `scanURL.ts`). Không có
//! `getGroupChatHistory`: Zalo đã gỡ `/api/group/history` khỏi web (404; zca-js #356), dùng `getCloudMessage` (R10).
//! Ghi (P3 Task 11, khoá mặc định): `addReaction`, `sendDeliveredEvent`, `sendSeenEvent`, `sendTypingEvent`,
//! `deleteMessage`, `undo`; nhóm Gửi tin: `sendCard`, `sendLink`, `forwardMessage`.
use serde_json::{json, Map, Value};

use super::chung::{dich_vu, goi_ma_hoa, goi_va_giai, loai_hoi_thoai, ma_hoa_tham_so, tao_url, LoaiHoiThoai};
use super::{
    chuoi_bat_buoc, co_bat_buoc, doi_tuong, doi_tuong_bat_buoc, khac_rong_hoac, mot_hay_nhieu_chuoi, parse_kieu_js,
    so_hoac, LoiGoi, MoiTruong,
};
use super::chung::{goi_va_giai as goi_yeu_cau, LoiZalo, HET_GIO_GOI};
use super::tai_len::{goi_multipart, kich_thuoc_anh, mot_tep, phan_tep, sharefile, Tep, HET_GIO_FILE_DONE};
use crate::autozalo::vanchuyen::{kich_thuoc_url, ThanHttp};
use super::chung::ma_hoa_form;
use crate::autozalo::mahoa::{chuoi_kieu_js, json_kieu_js, la_khoang_trang_js, md5_hex, parse_int_js};
use crate::autozalo::mo_hinh::{la_truthy, tin_nhan};
use crate::autozalo::phien::NguCanh;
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

// P3 Task 11: ghi tin nhắn không có tệp (khoá mặc định; nhóm Gửi tin).

/// POST `${dich_vu}<duong_dan>` (tham số trong body); `url_them` thêm vào URL trước `zpw_ver` (vd. `nretry=0`).
fn gui(mt: &MoiTruong, dv: &str, duong_dan: &str, url_them: &[(&str, String)], ts: Value) -> Result<Value, LoiGoi> {
    let url = tao_url(&format!("{}{duong_dan}", dich_vu(mt.nc, dv)?), url_them, true, mt.nc);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&ts), true)?)
}

fn nretry() -> [(&'static str, String); 1] {
    [("nretry", "0".into())]
}

/// Bảng `Reactions` của zca-js: icon → `rType` (`source` luôn 6). Icon khác (kể cả "" của `Reactions.NONE`): -1.
const BIEU_CAM: [(&str, i64); 55] = [
    (":>", 0), ("/-strong", 3), ("/-heart", 5), (":o", 32), (":-((", 2), (":-h", 20), (":-*", 8), (":')", 7),
    ("/-shit", 66), ("/-rose", 120), ("/-break", 65), ("/-weak", 4), (";xx", 29), (";-/", 51), (";-)", 45),
    ("/-fade", 121), ("/-li", 67), ("/-bd", 126), ("/-bome", 127), ("/-ok", 68), ("/-v", 69), ("/-thanks", 70),
    ("/-punch", 71), ("/-share", 72), ("_()_", 73), ("/-no", 131), ("/-bad", 132), ("/-loveu", 133), ("--b", 1),
    (":((", 16), ("x-)", 21), ("8-)", 22), (";-d", 23), ("b-)", 26), (":--|", 30), ("p-(", 35), (":-bye", 36),
    ("|-)", 38), (":wipe", 39), (":-dig", 42), ("&-(", 44), (":handclap", 46), (">-|", 47), (":-f", 48), (":-l", 49),
    (":-r", 50), (";-x", 52), (":-o", 53), (";-s", 54), (";-a", 60), (":-<", 61), (":))", 62), ("$-)", 63),
    ("/-beer", 99), ("", -1),
];

/// `parseInt(x)` của JS cho id tin (chuỗi hoặc số); NaN → lỗi tham số.
fn id_so_js(o: &Value, ten: &str) -> Result<Value, LoiGoi> {
    let s = match o.get(ten) {
        Some(Value::String(s)) => s.clone(),
        Some(v @ Value::Number(_)) => chuoi_kieu_js(v),
        _ => return Err(LoiGoi::ThamSo(format!("{ten} phải là chuỗi số"))),
    };
    let x = parse_int_js(&s).ok_or_else(|| LoiGoi::ThamSo(format!("{ten} phải là chuỗi số")))?;
    Ok(json!(x))
}

/// `addReaction(icon, dest)`: POST `${reaction}/api/message/reaction` (User, `toid`) hay `/api/group/reaction` (Group,
/// `grid`, `imei`). `icon` là icon của bảng `Reactions` (icon lạ: `rType` -1) hoặc `{rType, source, icon}`; `dest.type`
/// bắt buộc. Id tin qua `parseInt` như JS. `msgIds` là chuỗi JSON thì parse.
pub fn add_reaction(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let dich = doi_tuong_bat_buoc(p, "dest")?;
    if dich.get("type").is_none_or(Value::is_null) {
        return Err(LoiGoi::ThamSo("Thread type is invalid".into()));
    }
    let loai = loai_hoi_thoai(&dich, "type")?;
    let (r_type, source, r_icon) = match p.get("icon") {
        Some(Value::String(s)) => {
            let r = BIEU_CAM.iter().find(|(icon, _)| icon == s).map_or(-1, |(_, r)| *r);
            (json!(r), json!(6), json!(s))
        }
        Some(Value::Object(o)) => {
            let so = |k: &str| o.get(k).filter(|v| v.is_number()).cloned();
            match (so("rType"), so("source"), o.get("icon").filter(|v| v.is_string())) {
                (Some(r), Some(s), Some(i)) => (r, s, i.clone()),
                _ => return Err(LoiGoi::ThamSo("Invalid reaction: icon tuỳ chỉnh là {rType: số, source: số, icon: chuỗi}".into())),
            }
        }
        _ => return Err(LoiGoi::ThamSo("icon phải là icon của bảng Reactions hoặc {rType, source, icon}".into())),
    };
    let du_lieu = doi_tuong_bat_buoc(&dich, "data")?;
    let thong_diep = json!({
        "rMsg": [{"gMsgID": id_so_js(&du_lieu, "msgId")?, "cMsgID": id_so_js(&du_lieu, "cliMsgId")?, "msgType": 1}],
        "rIcon": r_icon,
        "rType": r_type,
        "source": source,
    });
    let id = chuoi_bat_buoc(&dich, "threadId")?;
    let mut ts = Map::new();
    ts.insert("react_list".into(), json!([{"message": json_kieu_js(&thong_diep), "clientId": mt.he.epoch_ms()}]));
    let duong_dan = match loai {
        LoaiHoiThoai::CaNhan => {
            ts.insert("toid".into(), json!(id));
            "/api/message/reaction"
        }
        LoaiHoiThoai::Nhom => {
            ts.insert("grid".into(), json!(id));
            ts.insert("imei".into(), json!(mt.nc.imei));
            "/api/group/reaction"
        }
    };
    let d = gui(mt, "reaction", duong_dan, &[], Value::Object(ts))?;
    match d.get("msgIds") {
        Some(chuoi @ Value::String(_)) => Ok(json!({"msgIds": parse_kieu_js(Some(chuoi))?})),
        _ => Ok(d),
    }
}

/// `MAX_MESSAGES_PER_SEND` của zca-js.
const TIN_TOI_DA: usize = 50;

/// `messages` của sendDeliveredEvent/sendSeenEvent: một tin hoặc mảng 1–50 tin (đối tượng như sự kiện `message`).
fn ds_tin(p: &Value) -> Result<Vec<Value>, LoiGoi> {
    let ds = match p.get("messages") {
        Some(v @ Value::Object(_)) => vec![v.clone()],
        Some(Value::Array(a)) => a.clone(),
        None | Some(Value::Null) => {
            return Err(LoiGoi::ThamSo("messages are missing or not in a valid array format.".into()));
        }
        Some(_) => return Err(LoiGoi::ThamSo("messages phải là tin (như sự kiện message) hoặc mảng tin".into())),
    };
    if ds.is_empty() || ds.len() > TIN_TOI_DA {
        return Err(LoiGoi::ThamSo("messages must contain between 1 and 50 messages.".into()));
    }
    Ok(ds)
}

/// Một tin → `{cmi, gmi, si, di, mt, st, at, cmd, ts}`: `di` là "0" khi tin gửi tới chính mình; `st`/`at`/`cmd` là 0
/// khi truthy hoặc bằng 0, còn lại -1; `ts` là 0 khi `parseInt(String(ts))` ra số, -1 khi NaN (đúng biểu thức zca-js).
fn muc_tin(nc: &NguCanh, tin: &Value) -> Result<Value, LoiGoi> {
    if !tin.is_object() {
        return Err(LoiGoi::ThamSo("mỗi tin phải là đối tượng như sự kiện message".into()));
    }
    let den = chuoi_bat_buoc(tin, "idTo")?;
    let co = |ten: &str| if la_truthy(&tin[ten]) || tin[ten].as_f64() == Some(0.0) { 0 } else { -1 };
    let ts = match tin.get("ts") {
        Some(Value::Number(_)) => 0,
        Some(Value::String(s)) => if parse_int_js(s).is_some() { 0 } else { -1 },
        None | Some(Value::Null | Value::Bool(_)) => -1,
        Some(_) => return Err(LoiGoi::ThamSo("ts của tin phải là số hoặc chuỗi".into())),
    };
    Ok(json!({
        "cmi": chuoi_bat_buoc(tin, "cliMsgId")?,
        "gmi": chuoi_bat_buoc(tin, "msgId")?,
        "si": chuoi_bat_buoc(tin, "uidFrom")?,
        "di": if den == nc.uid { "0".to_owned() } else { den },
        "mt": chuoi_bat_buoc(tin, "msgType")?,
        "st": co("st"),
        "at": co("at"),
        "cmd": co("cmd"),
        "ts": ts,
    }))
}

/// `sendDeliveredEvent(isSeen, messages, type = User)`: POST `${chat}/api/message/deliveredv2` hay
/// `${group}/api/group/deliveredv2`; Group thì mọi tin phải cùng `idTo` (`grid`).
pub fn send_delivered_event(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let da_xem = co_bat_buoc(p, "isSeen")?;
    let ds = ds_tin(p)?;
    let loai = loai_hoi_thoai(p, "type")?;
    if loai == LoaiHoiThoai::Nhom && !ds.iter().all(|m| m.get("idTo") == ds[0].get("idTo")) {
        return Err(LoiGoi::ThamSo("All messages must have the same idTo for Group thread".into()));
    }
    let du_lieu = ds.iter().map(|m| muc_tin(mt.nc, m)).collect::<Result<Vec<_>, _>>()?;
    let mut thong_tin = Map::new();
    thong_tin.insert("seen".into(), json!(i32::from(da_xem)));
    thong_tin.insert("data".into(), json!(du_lieu));
    let mut ts = Map::new();
    let (dv, duong_dan) = match loai {
        LoaiHoiThoai::CaNhan => ("chat", "/api/message/deliveredv2"),
        LoaiHoiThoai::Nhom => {
            thong_tin.insert("grid".into(), json!(chuoi_bat_buoc(&ds[0], "idTo")?));
            ("group", "/api/group/deliveredv2")
        }
    };
    ts.insert("msgInfos".into(), json!(json_kieu_js(&Value::Object(thong_tin))));
    if loai == LoaiHoiThoai::Nhom {
        ts.insert("imei".into(), json!(mt.nc.imei));
    }
    gui(mt, dv, duong_dan, &[], Value::Object(ts))
}

/// `sendSeenEvent(messages, type = User)`: POST `${chat}/api/message/seenv2` hay `${group}/api/group/seenv2` (thêm
/// `nretry=0`); mọi tin cùng một hội thoại (`uidFrom` với User, `idTo` với Group) — `senderId`/`grid`.
pub fn send_seen_event(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ds = ds_tin(p)?;
    let nhom = loai_hoi_thoai(p, "type")? == LoaiHoiThoai::Nhom;
    let khoa = if nhom { "idTo" } else { "uidFrom" };
    let hoi_thoai = chuoi_bat_buoc(&ds[0], khoa)?;
    let du_lieu = ds
        .iter()
        .map(|m| {
            if m.get(khoa).and_then(Value::as_str) != Some(hoi_thoai.as_str()) {
                return Err(LoiGoi::ThamSo("All messages must belong to the same thread.".into()));
            }
            muc_tin(mt.nc, m)
        })
        .collect::<Result<Vec<_>, _>>()?;
    let mut thong_tin = Map::new();
    thong_tin.insert("data".into(), json!(du_lieu));
    thong_tin.insert(if nhom { "grid" } else { "senderId" }.into(), json!(hoi_thoai));
    let mut ts = Map::new();
    ts.insert("msgInfos".into(), json!(json_kieu_js(&Value::Object(thong_tin))));
    if nhom {
        ts.insert("imei".into(), json!(mt.nc.imei));
    }
    let (dv, duong_dan) = if nhom { ("group", "/api/group/seenv2") } else { ("chat", "/api/message/seenv2") };
    gui(mt, dv, duong_dan, &nretry(), Value::Object(ts))
}

/// `sendTypingEvent(threadId, type = User, destType = DestType.User)`: POST `${chat}/api/message/typing` (`toid`,
/// `destType`) hay `${group}/api/group/typing` (`grid`).
pub fn send_typing_event(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let id = chuoi_bat_buoc(p, "threadId")?;
    let loai = loai_hoi_thoai(p, "type")?;
    let dich = match p.get("destType") {
        None | Some(Value::Null) => json!(3),
        Some(v) if matches!(v.as_f64(), Some(x) if x == 1.0 || x == 3.0 || x == 5.0) => v.clone(),
        Some(_) => return Err(LoiGoi::ThamSo("destType phải là 1 (Group), 3 (User) hoặc 5 (Page)".into())),
    };
    let mut ts = Map::new();
    let (dv, duong_dan) = match loai {
        LoaiHoiThoai::CaNhan => {
            ts.insert("toid".into(), json!(id));
            ts.insert("destType".into(), dich);
            ("chat", "/api/message/typing")
        }
        LoaiHoiThoai::Nhom => {
            ts.insert("grid".into(), json!(id));
            ("group", "/api/group/typing")
        }
    };
    ts.insert("imei".into(), json!(mt.nc.imei));
    gui(mt, dv, duong_dan, &[], Value::Object(ts))
}

/// `deleteMessage(dest, onlyMe = false)`: POST `${chat}/api/message/delete` (User, chỉ xoá phía mình) hay
/// `${group}/api/group/deletemsg`. Tin của chính mình mà xoá với mọi người → dùng `undo`; hội thoại riêng không xoá
/// với mọi người được (đúng hai lỗi của zca-js).
pub fn delete_message(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let dich = doi_tuong_bat_buoc(p, "dest")?;
    let du_lieu = doi_tuong_bat_buoc(&dich, "data")?;
    let (cli, msg, tu) =
        (chuoi_bat_buoc(&du_lieu, "cliMsgId")?, chuoi_bat_buoc(&du_lieu, "msgId")?, chuoi_bat_buoc(&du_lieu, "uidFrom")?);
    let id = chuoi_bat_buoc(&dich, "threadId")?;
    let nhom = loai_hoi_thoai(&dich, "type")? == LoaiHoiThoai::Nhom;
    let chi_minh = match p.get("onlyMe") {
        None | Some(Value::Null) => false,
        Some(Value::Bool(b)) => *b,
        Some(_) => return Err(LoiGoi::ThamSo("onlyMe phải là true/false".into())),
    };
    if tu == mt.nc.uid && !chi_minh {
        return Err(LoiGoi::ThamSo("To delete your message for everyone, use undo api instead".into()));
    }
    if !nhom && !chi_minh {
        return Err(LoiGoi::ThamSo("Can't delete message for everyone in a private chat".into()));
    }
    let mut ts = Map::new();
    ts.insert(if nhom { "grid" } else { "toid" }.into(), json!(id));
    ts.insert("cliMsgId".into(), json!(mt.he.epoch_ms()));
    ts.insert("msgs".into(), json!([{"cliMsgId": cli, "globalMsgId": msg, "ownerId": tu, "destId": id}]));
    ts.insert("onlyMe".into(), json!(i32::from(chi_minh)));
    if !nhom {
        ts.insert("imei".into(), json!(mt.nc.imei));
    }
    let (dv, duong_dan) = if nhom { ("group", "/api/group/deletemsg") } else { ("chat", "/api/message/delete") };
    gui(mt, dv, duong_dan, &[], Value::Object(ts))
}

/// Id tin dạng `string | number` của zca-js: chuỗi khác rỗng hoặc số, gửi nguyên.
fn chuoi_hay_so(o: &Value, ten: &str) -> Result<Value, LoiGoi> {
    match o.get(ten) {
        Some(v @ Value::Number(_)) => Ok(v.clone()),
        Some(v @ Value::String(s)) if !s.is_empty() => Ok(v.clone()),
        _ => Err(LoiGoi::ThamSo(format!("{ten} phải là chuỗi hoặc số"))),
    }
}

/// `undo(payload, threadId, type = User)`: POST `${chat}/api/message/undo` (`toid`) hay `${group}/api/group/undomsg`
/// (`grid`, `visibility: 0`, `imei`).
pub fn undo(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong_bat_buoc(p, "payload")?;
    let mut ts = Map::new();
    ts.insert("msgId".into(), chuoi_hay_so(&tt, "msgId")?);
    ts.insert("clientId".into(), json!(mt.he.epoch_ms()));
    ts.insert("cliMsgIdUndo".into(), chuoi_hay_so(&tt, "cliMsgId")?);
    let id = chuoi_bat_buoc(p, "threadId")?;
    let (dv, duong_dan) = match loai_hoi_thoai(p, "type")? {
        LoaiHoiThoai::Nhom => {
            ts.insert("grid".into(), json!(id));
            ts.insert("visibility".into(), json!(0));
            ts.insert("imei".into(), json!(mt.nc.imei));
            ("group", "/api/group/undomsg")
        }
        LoaiHoiThoai::CaNhan => {
            ts.insert("toid".into(), json!(id));
            ("chat", "/api/message/undo")
        }
    };
    gui(mt, dv, duong_dan, &[], Value::Object(ts))
}

/// `options.x ?? mặc định` cho trường chuỗi tuỳ chọn: thiếu hoặc null → None; có thì phải là chuỗi.
fn chuoi_tuy_chon(o: &Value, ten: &str) -> Result<Option<String>, LoiGoi> {
    match o.get(ten) {
        None | Some(Value::Null) => Ok(None),
        Some(Value::String(s)) => Ok(Some(s.clone())),
        Some(_) => Err(LoiGoi::ThamSo(format!("{ten} phải là chuỗi"))),
    }
}

/// `sendCard(options, threadId, type = User)` (Gửi tin): `getQR(userId)` trước, rồi POST
/// `${file}/api/message/forward` hay `/api/group/forward` với `msgInfo` là chuỗi JSON `{contactUid, qrCodeUrl?,
/// phone?}`; `clientId` là chuỗi `epoch_ms`.
pub fn send_card(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tc = doi_tuong_bat_buoc(p, "options")?;
    let uid = chuoi_bat_buoc(&tc, "userId")?;
    let ttl = so_hoac(&tc, "ttl", json!(0))?;
    let sdt = chuoi_tuy_chon(&tc, "phoneNumber")?.filter(|s| !s.is_empty());
    let id = chuoi_bat_buoc(p, "threadId")?;
    let loai = loai_hoi_thoai(p, "type")?;
    let qr = super::ho_so::get_qr(mt, &json!({"userId": uid}))?;
    let mut thong_tin = Map::new();
    thong_tin.insert("contactUid".into(), json!(uid));
    if let Some(ma) = qr.get(&uid) {
        thong_tin.insert("qrCodeUrl".into(), ma.clone());
    }
    if let Some(s) = sdt {
        thong_tin.insert("phone".into(), json!(s));
    }
    let mut ts = Map::new();
    ts.insert("ttl".into(), ttl);
    ts.insert("msgType".into(), json!(6));
    ts.insert("clientId".into(), json!(mt.he.epoch_ms().to_string()));
    ts.insert("msgInfo".into(), json!(json_kieu_js(&Value::Object(thong_tin))));
    let duong_dan = match loai {
        LoaiHoiThoai::Nhom => {
            ts.insert("visibility".into(), json!(0));
            ts.insert("grid".into(), json!(id));
            "/api/group/forward"
        }
        LoaiHoiThoai::CaNhan => {
            ts.insert("toId".into(), json!(id));
            ts.insert("imei".into(), json!(mt.nc.imei));
            "/api/message/forward"
        }
    };
    gui(mt, "file", duong_dan, &[], Value::Object(ts))
}

/// `sendLink(options, threadId, type = User)` (Gửi tin): `parseLink(link)` trước, rồi POST
/// `${chat}/api/message/link` hay `${group}/api/group/sendlink` (thêm `nretry=0`). `msg` có chữ (sau `trim`) thì giữ,
/// thêm `" " + link` nếu chưa chứa link; không thì là link. Trường xem trước thiếu thì bỏ khoá như zca-js.
pub fn send_link(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tc = doi_tuong_bat_buoc(p, "options")?;
    let link = chuoi_bat_buoc(&tc, "link")?;
    let loi_nhan = chuoi_tuy_chon(&tc, "msg")?;
    let ttl = so_hoac(&tc, "ttl", json!(0))?;
    let id = chuoi_bat_buoc(p, "threadId")?;
    let loai = loai_hoi_thoai(p, "type")?;
    let xem_truoc = parse_link(mt, &json!({"link": link}))?;
    let d = &xem_truoc["data"];
    let msg = match loi_nhan {
        Some(m) if !m.trim_matches(la_khoang_trang_js).is_empty() => {
            if m.contains(&link) {
                m
            } else {
                format!("{m} {link}")
            }
        }
        _ => link.clone(),
    };
    let mut ts = Map::new();
    ts.insert("msg".into(), json!(msg));
    for k in ["href", "src", "title", "desc", "thumb"] {
        if let Some(v) = d.get(k) {
            ts.insert(k.into(), v.clone());
        }
    }
    ts.insert("type".into(), json!(2));
    if let Some(media) = d.get("media") {
        ts.insert("media".into(), json!(json_kieu_js(media)));
    }
    ts.insert("ttl".into(), ttl);
    ts.insert("clientId".into(), json!(mt.he.epoch_ms()));
    let (dv, duong_dan) = match loai {
        LoaiHoiThoai::Nhom => {
            ts.insert("grid".into(), json!(id));
            ts.insert("imei".into(), json!(mt.nc.imei));
            ("group", "/api/group/sendlink")
        }
        LoaiHoiThoai::CaNhan => {
            ts.insert("toId".into(), json!(id));
            ts.insert("mentionInfo".into(), json!(""));
            ("chat", "/api/message/link")
        }
    };
    gui(mt, dv, duong_dan, &nretry(), Value::Object(ts))
}

/// `forwardMessage(payload, threadIds, type = User)` (Gửi tin): POST `${file}/api/message/mforward` hay
/// `/api/group/mforward` tới nhiều hội thoại; `reference` (tin gốc) thành `msgInfo.reference` và `decorLog`.
pub fn forward_message(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong_bat_buoc(p, "payload")?;
    let noi_dung = chuoi_bat_buoc(&tt, "message")?;
    let ttl = so_hoac(&tt, "ttl", json!(0))?;
    let tham_chieu = match tt.get("reference") {
        None | Some(Value::Null) => None,
        Some(r @ Value::Object(_)) => {
            let hop_le = chuoi_bat_buoc(r, "id").is_ok() && ["ts", "logSrcType", "fwLvl"].iter().all(|k| r[*k].is_number());
            if !hop_le {
                return Err(LoiGoi::ThamSo("reference phải là {id: chuỗi, ts: số, logSrcType: số, fwLvl: số}".into()));
            }
            Some(r)
        }
        Some(_) => return Err(LoiGoi::ThamSo("reference phải là đối tượng".into())),
    };
    let ds = mot_hay_nhieu_chuoi(p, "threadIds")?;
    let loai = loai_hoi_thoai(p, "type")?;
    let client_id = mt.he.epoch_ms().to_string();
    let mut thong_tin = Map::new();
    thong_tin.insert("message".into(), json!(noi_dung));
    if let Some(r) = tham_chieu {
        thong_tin.insert("reference".into(), json!(json_kieu_js(&json!({"type": 3, "data": json_kieu_js(r)}))));
    }
    let trang_tri = tham_chieu.map_or(Value::Null, |r| {
        let tin = json!({"st": 1, "ts": r["ts"], "id": r["id"]});
        json!({"fw": {"pmsg": tin, "rmsg": tin, "fwLvl": r["fwLvl"]}})
    });
    let (khoa_ds, khoa_id) = if loai == LoaiHoiThoai::Nhom { ("grids", "grid") } else { ("toIds", "toUid") };
    let dich: Vec<Value> = ds.iter().map(|id| json!({"clientId": client_id, khoa_id: id, "ttl": ttl})).collect();
    let mut ts = Map::new();
    ts.insert(khoa_ds.into(), json!(dich));
    if loai == LoaiHoiThoai::CaNhan {
        ts.insert("imei".into(), json!(mt.nc.imei));
    }
    ts.insert("ttl".into(), ttl);
    ts.insert("msgType".into(), json!("1"));
    ts.insert("totalIds".into(), json!(ds.len()));
    ts.insert("msgInfo".into(), json!(json_kieu_js(&Value::Object(thong_tin))));
    ts.insert("decorLog".into(), json!(json_kieu_js(&trang_tri)));
    let duong_dan = if loai == LoaiHoiThoai::Nhom { "/api/group/mforward" } else { "/api/message/mforward" };
    gui(mt, "file", duong_dan, &[], Value::Object(ts))
}

// P3 Task 12: uploadAttachment (nhóm Gửi tin).

#[derive(Clone, Copy, PartialEq)]
enum LoaiTep {
    Anh,
    Video,
    Khac,
}

/// `path.extname(ten).slice(1)` của Node: phần sau dấu chấm cuối của tên tệp; tên chỉ có dấu chấm đầu → "".
fn duoi_tep(ten: &str) -> &str {
    let goc = ten.rsplit('/').next().unwrap_or(ten);
    match goc.rfind('.') {
        Some(i) if i > 0 => &goc[i + 1..],
        _ => "",
    }
}

/// Kiểm một tệp trước khi tải, như uploadAttachment của zca-js (đuôi trong `restricted_ext_file`, quá
/// `max_size_share_file_v3` MB) cộng tệp rỗng và ảnh không đọc được kích thước. Trả loại tệp theo đuôi (chữ thường) và
/// kích thước ảnh.
fn kiem_tep(sf: &Value, tep: &Tep) -> Result<(LoaiTep, Option<(u32, u32)>), LoiGoi> {
    let duoi = duoi_tep(&tep.ten).to_lowercase();
    let cam = sf["restricted_ext_file"].as_array().is_some_and(|a| a.iter().any(|x| x.as_str() == Some(duoi.as_str())));
    if cam {
        return Err(LoiGoi::ThamSo(format!("File extension \"{duoi}\" is not allowed")));
    }
    if tep.du_lieu.is_empty() {
        return Err(LoiGoi::ThamSo(format!("Tệp {} rỗng", tep.ten)));
    }
    if sf["max_size_share_file_v3"].as_f64().is_some_and(|mb| tep.du_lieu.len() as f64 > mb * 1024.0 * 1024.0) {
        return Err(LoiGoi::ThamSo(format!("File {} size exceed maximum size of {}MB", tep.ten,
                                          chuoi_kieu_js(&sf["max_size_share_file_v3"]))));
    }
    let loai = match duoi.as_str() {
        "jpg" | "jpeg" | "png" | "webp" => LoaiTep::Anh,
        "mp4" => LoaiTep::Video,
        _ => LoaiTep::Khac,
    };
    let kich = match loai {
        LoaiTep::Anh => Some(kich_thuoc_anh(&tep.du_lieu)
            .ok_or_else(|| LoiGoi::ThamSo(format!("Không đọc được kích thước ảnh {}", tep.ten)))?),
        _ => None,
    };
    Ok((loai, kich))
}

/// `fileId`/`photoId` bằng "-1" theo `!=` của JS (chuỗi "-1" hoặc số -1).
fn la_tru_mot(v: &Value) -> bool {
    v.as_str() == Some("-1") || v.as_f64() == Some(-1.0)
}

/// `uploadAttachment(sources, threadId, type = User)` (Gửi tin): mỗi tệp `{ten, mime, base64}` chia khúc
/// `sharefile.chunk_size_file`, gửi lần lượt từng khúc (multipart `chunkContent`) tới `${file}/api/{message|group}/
/// {photo_original|asyncfile}/upload?type=2|11&params=…`; tab mất hay lỗi ở khúc nào thì dừng ngay. Ảnh (jpg, jpeg, png,
/// webp) trả ngay từ phản hồi; tệp khác chờ `file_done` của `fileId` (≤ 60 s từ khúc cuối, R4) rồi trả kèm `fileUrl`,
/// MD5. Kiểm trước khi gửi như zca-js: số tệp ≤ `max_file`, đuôi không thuộc `restricted_ext_file`, mỗi tệp ≤
/// `max_size_share_file_v3` MB; thêm: tệp rỗng, ảnh không đọc được kích thước → lỗi tham số.
pub fn upload_attachment(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ds: Vec<Tep> = match p.get("sources") {
        None | Some(Value::Null) => return Err(LoiGoi::ThamSo("Missing sources".into())),
        Some(Value::Array(a)) if a.is_empty() => return Err(LoiGoi::ThamSo("Missing sources".into())),
        Some(Value::Array(a)) => a.iter().map(|v| mot_tep(v, "sources")).collect::<Result<_, _>>()?,
        Some(v) => vec![mot_tep(v, "sources")?],
    };
    let sf = sharefile(mt.nc);
    if sf["max_file"].as_f64().is_some_and(|n| ds.len() as f64 > n) {
        return Err(LoiGoi::ThamSo(format!("Exceed maximum file of {}", chuoi_kieu_js(&sf["max_file"]))));
    }
    let id = chuoi_bat_buoc(p, "threadId")?;
    let nhom = loai_hoi_thoai(p, "type")? == LoaiHoiThoai::Nhom;
    Ok(Value::Array(tai_tep_len(mt, ds, &id, nhom)?))
}

/// Phần tải tệp của uploadAttachment (sendMessage dùng lại cho tệp không phải GIF, như zca-js gọi
/// `api.uploadAttachment`): kiểm từng tệp, gửi lần lượt từng khúc, kết quả theo tệp.
fn tai_tep_len(mt: &MoiTruong, ds: Vec<Tep>, id: &str, nhom: bool) -> Result<Vec<Value>, LoiGoi> {
    let sf = sharefile(mt.nc);
    if sf["max_file"].as_f64().is_some_and(|n| ds.len() as f64 > n) {
        return Err(LoiGoi::ThamSo(format!("Exceed maximum file of {}", chuoi_kieu_js(&sf["max_file"]))));
    }
    let khuc = sf["chunk_size_file"].as_f64().filter(|x| *x >= 1.0).map(|x| x as usize).ok_or_else(|| {
        LoiGoi::ThamSo("Phiên thiếu sharefile.chunk_size_file".into())
    })?;
    let mut client_id = mt.he.epoch_ms();
    let mut viec = Vec::new();
    for tep in ds {
        let (loai, kich) = kiem_tep(sf, &tep)?;
        let mut ts = Map::new();
        ts.insert(if nhom { "grid" } else { "toid" }.into(), json!(id));
        ts.insert("totalChunk".into(), json!(tep.du_lieu.len().div_ceil(khuc)));
        ts.insert("fileName".into(), json!(tep.ten));
        ts.insert("clientId".into(), json!(client_id));
        ts.insert("totalSize".into(), json!(tep.du_lieu.len()));
        ts.insert("imei".into(), json!(mt.nc.imei));
        ts.insert("isE2EE".into(), json!(0));
        ts.insert("jxl".into(), json!(0));
        ts.insert("chunkId".into(), json!(1));
        client_id += 1;
        viec.push((tep, loai, kich, ts));
    }
    let goc = format!("{}/api/{}/", dich_vu(mt.nc, "file")?, if nhom { "group" } else { "message" });
    let kieu = if nhom { "11" } else { "2" };
    let mut ket_qua = Vec::new();
    for (tep, loai, kich, mut ts) in viec {
        let url_tep = format!("{goc}{}", if loai == LoaiTep::Anh { "photo_original/upload" } else { "asyncfile/upload" });
        let mut cuoi = None;
        for (i, lat) in tep.du_lieu.chunks(khuc).enumerate() {
            ts.insert("chunkId".into(), json!(i + 1));
            let url = tao_url(&url_tep, &[("type", kieu.into()), ("params", ma_hoa_tham_so(mt.nc, &Value::Object(ts.clone()))?)],
                              true, mt.nc);
            let d = goi_multipart(mt, url, vec![phan_tep("chunkContent", &tep.ten, "application/octet-stream", lat.to_vec())])?;
            if la_truthy(&d) && !la_tru_mot(&d["fileId"]) && !la_tru_mot(&d["photoId"]) {
                cuoi = Some(d);
            }
        }
        let Some(d) = cuoi else {
            ket_qua.push(Value::Null);
            continue;
        };
        let co = |k: &str| d.get(k).cloned();
        let mut r = Map::new();
        match (loai, kich) {
            (LoaiTep::Anh, Some((rong, cao))) => {
                r.insert("fileType".into(), json!("image"));
                r.insert("width".into(), json!(rong));
                r.insert("height".into(), json!(cao));
                r.insert("totalSize".into(), json!(tep.du_lieu.len()));
                r.insert("hdSize".into(), json!(tep.du_lieu.len()));
                for k in ["finished", "normalUrl", "hdUrl", "thumbUrl", "chunkId", "photoId", "clientFileId"] {
                    if let Some(v) = co(k) {
                        r.insert(k.into(), v);
                    }
                }
            }
            _ => {
                let file_id = chuoi_kieu_js(&d["fileId"]);
                let nghe = mt.nghe.ok_or_else(|| LoiZalo::Zalo {
                    ma: -1,
                    thong_bao: format!("Không nghe sự kiện nên không chờ được file_done của tệp {}", tep.ten),
                })?;
                let ws = nghe.cho_file_done(&file_id, HET_GIO_FILE_DONE).map_err(|e| LoiZalo::Zalo {
                    ma: -1,
                    thong_bao: format!("Đã tải tệp {} (fileId {file_id}) nhưng chưa nhận file_done: {e}", tep.ten),
                })?;
                r.insert("fileType".into(), json!(if loai == LoaiTep::Video { "video" } else { "others" }));
                for nguon in [&d, &ws] {
                    if let Some(o) = nguon.as_object() {
                        r.extend(o.iter().map(|(k, v)| (k.clone(), v.clone())));
                    }
                }
                r.insert("totalSize".into(), json!(tep.du_lieu.len()));
                r.insert("fileName".into(), json!(tep.ten));
                r.insert("checksum".into(), json!(md5_hex(&tep.du_lieu)));
            }
        }
        ket_qua.push(Value::Object(r));
    }
    Ok(ket_qua)
}

// P3 Task 13: sendMessage, sendVideo, sendVoice (nhóm Gửi tin).

/// `getClientMessageType` của zca-js: loại tin của tin được trích dẫn.
fn loai_tin_khach(msg_type: &Value) -> i64 {
    match msg_type.as_str().unwrap_or("") {
        "chat.voice" => 31,
        "chat.photo" => 32,
        "chat.sticker" => 36,
        "chat.doodle" => 37,
        "chat.recommended" | "chat.link" => 38,
        "chat.video.msg" => 44,
        "share.file" => 46,
        "chat.gif" => 49,
        "chat.location.new" => 43,
        _ => 1,
    }
}

/// Chèn `o[k]` khi có (JS `undefined` thì `removeUndefinedKeys` bỏ khoá; `null` giữ).
fn chen_neu_co(ts: &mut Map<String, Value>, ten: &str, o: &Value, k: &str) {
    if let Some(v) = o.get(k) {
        ts.insert(ten.into(), v.clone());
    }
}

/// `handleMentions`: chỉ nhóm; bỏ mention có `pos < 0`, `uid` rỗng hay `len ≤ 0` (thiếu cũng bỏ, như JS); `pos`/`len` có
/// mà không phải số → lỗi (JS ép kiểu); `type` 1 khi `uid` là "-1" (cả nhóm); tổng `len` vượt độ dài tin (đơn vị UTF-16
/// như JS) → lỗi.
fn xu_ly_mention(nhom: bool, msg: &str, mentions: Option<&Value>) -> Result<Vec<Value>, LoiGoi> {
    let ds = match mentions {
        None | Some(Value::Null) => return Ok(Vec::new()),
        Some(Value::Array(a)) => a,
        Some(_) => return Err(LoiGoi::ThamSo("mentions phải là mảng {pos, uid, len}".into())),
    };
    if !nhom {
        return Ok(Vec::new());
    }
    let mut tong = 0.0;
    let mut ra = Vec::new();
    for m in ds {
        for k in ["pos", "len"] {
            if !matches!(m.get(k), None | Some(Value::Null) | Some(Value::Number(_))) {
                return Err(LoiGoi::ThamSo(format!("mentions: {k} phải là số")));
            }
        }
        let (pos, len) = (m["pos"].as_f64(), m["len"].as_f64());
        if pos.is_some_and(|x| x >= 0.0) && la_truthy(&m["uid"]) && len.is_some_and(|x| x > 0.0) {
            tong += len.unwrap_or(0.0);
            let tat_ca = m["uid"].as_str() == Some("-1") || m["uid"].as_f64() == Some(-1.0);
            ra.push(json!({"pos": m["pos"], "uid": m["uid"], "len": m["len"], "type": i32::from(tat_ca)}));
        }
    }
    if tong > msg.encode_utf16().count() as f64 {
        return Err(LoiGoi::ThamSo("Invalid mentions: total mention characters exceed message length".into()));
    }
    Ok(ra)
}

/// `handleStyles`: `textProperties` = JSON `{styles, ver: 0}`; mỗi kiểu giữ thứ tự khoá, bỏ `indentSize`, `ind_$` thành
/// `ind_<indentSize ?? 1>0`.
fn them_kieu_chu(ts: &mut Map<String, Value>, styles: Option<&Value>) -> Result<(), LoiGoi> {
    let ds = match styles {
        None | Some(Value::Null) => return Ok(()),
        Some(Value::Array(a)) if a.iter().all(Value::is_object) => a,
        Some(_) => return Err(LoiGoi::ThamSo("styles phải là mảng {start, len, st}".into())),
    };
    let kieu: Vec<Value> = ds
        .iter()
        .map(|e| {
            let mut k = Map::new();
            for (ten, v) in e.as_object().into_iter().flatten() {
                match ten.as_str() {
                    "indentSize" => {}
                    "st" if v.as_str() == Some("ind_$") => {
                        let lui = match e.get("indentSize") {
                            None | Some(Value::Null) => "1".to_owned(),
                            Some(x) => chuoi_kieu_js(x),
                        };
                        k.insert("st".into(), json!(format!("ind_{lui}0")));
                    }
                    _ => {
                        k.insert(ten.clone(), v.clone());
                    }
                }
            }
            Value::Object(k)
        })
        .collect();
    ts.insert("textProperties".into(), json!(json_kieu_js(&json!({"styles": kieu, "ver": 0}))));
    Ok(())
}

/// `handleUrgency`: `urgency` 1 (quan trọng) hoặc 2 (khẩn) → `metaData: {urgency}`; 0 hoặc thiếu → không thêm.
fn them_khan(ts: &mut Map<String, Value>, urgency: Option<&Value>) -> Result<(), LoiGoi> {
    match urgency {
        None | Some(Value::Null) => Ok(()),
        Some(v) if v.as_f64() == Some(0.0) => Ok(()),
        Some(v) if matches!(v.as_f64(), Some(x) if x == 1.0 || x == 2.0) => {
            ts.insert("metaData".into(), json!({"urgency": v}));
            Ok(())
        }
        Some(_) => Err(LoiGoi::ThamSo("urgency phải là 0 (thường), 1 (quan trọng) hoặc 2 (khẩn)".into())),
    }
}

/// `prepareQMSG`: tin việc cần làm lấy `params.item.content`, còn lại "".
fn noi_dung_trich_viec(q: &Value) -> Result<Option<Value>, LoiGoi> {
    let params = &q["content"]["params"];
    if q["msgType"] == "chat.todo" && params.is_string() {
        let v = parse_kieu_js(Some(params))?;
        return Ok(v["item"].get("content").cloned());
    }
    Ok(Some(json!("")))
}

/// `prepareQMSGAttach`: nội dung chữ → `propertyExt`; việc cần làm → thuộc tính cố định; còn lại nội dung kèm
/// `thumbUrl`, `oriUrl`, `normalUrl`.
fn dinh_kem_trich(q: &Value) -> Option<Value> {
    if q["content"].is_string() {
        return q.get("propertyExt").cloned();
    }
    if q["msgType"] == "chat.todo" {
        return Some(json!({"properties": {"color": 0, "size": 0, "type": 0, "subType": 0,
                                          "ext": "{\"shouldParseLinkOrContact\":0}"}}));
    }
    let mut o = q["content"].as_object().cloned().unwrap_or_default();
    for (k, nguon) in [("thumbUrl", "thumb"), ("oriUrl", "href"), ("normalUrl", "href")] {
        match q["content"].get(nguon) {
            Some(v) => {
                o.insert(k.into(), v.clone());
            }
            None => {
                o.shift_remove(k);
            }
        }
    }
    Some(Value::Object(o))
}

/// Tin chữ của sendMessage (`handleMessage`): POST form tới `${chat}/api/message/{sms|quote}` hay
/// `${group}/api/group/{sendmsg|mention|quote}` (thêm `nretry=0`).
fn tin_chu(mt: &MoiTruong, nd: &Value, id: &str, nhom: bool) -> Result<(String, ThanHttp), LoiGoi> {
    let msg = match nd.get("msg") {
        Some(Value::String(s)) if !s.is_empty() => s.clone(),
        _ => return Err(LoiGoi::ThamSo("Missing message content".into())),
    };
    let mentions = xu_ly_mention(nhom, &msg, nd.get("mentions"))?;
    let trich = match nd.get("quote") {
        None | Some(Value::Null) => None,
        Some(q @ Value::Object(_)) => Some(q),
        Some(_) => return Err(LoiGoi::ThamSo("quote phải là tin được trích (như sự kiện message)".into())),
    };
    if let Some(q) = trich {
        if !q["content"].is_string() && q["msgType"] == "webchat" {
            return Err(LoiGoi::ThamSo("This kind of `webchat` quote type is not available".into()));
        }
        if q["msgType"] == "group.poll" {
            return Err(LoiGoi::ThamSo("The `group.poll` quote type is not available".into()));
        }
    }
    let mention = (!mentions.is_empty() && nhom).then(|| json_kieu_js(&json!(mentions)));
    let ttl = so_hoac(nd, "ttl", json!(0))?;
    let mut ts = Map::new();
    let duong_dan = match trich {
        Some(q) => {
            ts.insert(if nhom { "grid" } else { "toid" }.into(), json!(id));
            ts.insert("message".into(), json!(msg));
            ts.insert("clientId".into(), json!(mt.he.epoch_ms()));
            if let Some(m) = &mention {
                ts.insert("mentionInfo".into(), json!(m));
            }
            chen_neu_co(&mut ts, "qmsgOwner", q, "uidFrom");
            chen_neu_co(&mut ts, "qmsgId", q, "msgId");
            chen_neu_co(&mut ts, "qmsgCliId", q, "cliMsgId");
            ts.insert("qmsgType".into(), json!(loai_tin_khach(&q["msgType"])));
            chen_neu_co(&mut ts, "qmsgTs", q, "ts");
            let qmsg = if q["content"].is_string() { Some(q["content"].clone()) } else { noi_dung_trich_viec(q)? };
            if let Some(v) = qmsg {
                ts.insert("qmsg".into(), v);
            }
            if nhom {
                ts.insert("visibility".into(), json!(0));
                if let Some(d) = dinh_kem_trich(q) {
                    ts.insert("qmsgAttach".into(), json!(json_kieu_js(&d)));
                }
            } else {
                ts.insert("imei".into(), json!(mt.nc.imei));
            }
            chen_neu_co(&mut ts, "qmsgTTL", q, "ttl");
            ts.insert("ttl".into(), ttl);
            "quote"
        }
        None => {
            ts.insert("message".into(), json!(msg));
            ts.insert("clientId".into(), json!(mt.he.epoch_ms()));
            if let Some(m) = &mention {
                ts.insert("mentionInfo".into(), json!(m));
            }
            if !nhom {
                ts.insert("imei".into(), json!(mt.nc.imei));
            }
            ts.insert("ttl".into(), ttl);
            if nhom {
                ts.insert("visibility".into(), json!(0));
            }
            ts.insert(if nhom { "grid" } else { "toid" }.into(), json!(id));
            match (nhom, mention.is_some()) {
                (true, true) => "mention",
                (true, false) => "sendmsg",
                (false, _) => "sms",
            }
        }
    };
    them_kieu_chu(&mut ts, nd.get("styles"))?;
    them_khan(&mut ts, nd.get("urgency"))?;
    let goc = if nhom { format!("{}/api/group", dich_vu(mt.nc, "group")?) } else { format!("{}/api/message", dich_vu(mt.nc, "chat")?) };
    let url = tao_url(&format!("{goc}/{duong_dan}"), &nretry(), true, mt.nc);
    let body = ThanHttp::Form(ma_hoa_form(&[("params", ma_hoa_tham_so(mt.nc, &Value::Object(ts))?)]));
    Ok((url, body))
}

/// Gửi một yêu cầu đã dựng (form hoặc multipart) và xử lý như `resolveResponse`.
fn gui_da_dung(mt: &MoiTruong, url: String, body: ThanHttp) -> Result<Value, LoiGoi> {
    Ok(goi_yeu_cau(mt.kenh, mt.tab, mt.nc, &YeuCauHttp { url, method: "POST", body: Some(body) }, true)?)
}

/// Kiểm một GIF của sendMessage (không qua uploadAttachment): quá `max_size_share_file_v3` MB như zca-js, cộng tệp rỗng
/// và không đọc được kích thước. Trả (rộng, cao).
fn kiem_gif(sf: &Value, g: &Tep) -> Result<(u32, u32), LoiGoi> {
    if g.du_lieu.is_empty() {
        return Err(LoiGoi::ThamSo(format!("Tệp {} rỗng", g.ten)));
    }
    if sf["max_size_share_file_v3"].as_f64().is_some_and(|mb| g.du_lieu.len() as f64 > mb * 1024.0 * 1024.0) {
        return Err(LoiGoi::ThamSo(format!("File {} size exceed maximum size of {}MB", g.ten,
                                          chuoi_kieu_js(&sf["max_size_share_file_v3"]))));
    }
    kich_thuoc_anh(&g.du_lieu).ok_or_else(|| LoiGoi::ThamSo(format!("Không đọc được kích thước ảnh {}", g.ten)))
}

/// Tin tệp của sendMessage (`handleAttachment`): tải các tệp không phải GIF (như uploadAttachment), dựng tin ảnh/tệp, mỗi
/// GIF upthumb rồi dựng tin GIF multipart; xong mới gửi lần lượt các tin theo thứ tự đó.
#[allow(clippy::too_many_arguments)]
fn tin_tep(mt: &MoiTruong, nd: &Value, tep: Vec<Tep>, msg: &str, mentions: Option<&Value>, id: &str, nhom: bool)
           -> Result<Vec<Value>, LoiGoi> {
    let co_mo_ta = tep.len() == 1 && ["jpg", "jpeg", "png", "webp"].contains(&duoi_tep(&tep[0].ten));
    let (gif, khac): (Vec<Tep>, Vec<Tep>) = tep.into_iter().partition(|t| duoi_tep(&t.ten) == "gif");
    let so_khac = khac.len();
    let tai = if khac.is_empty() { Vec::new() } else { tai_tep_len(mt, khac, id, nhom)? };
    let bo_cuc = mt.he.epoch_ms().to_string();
    let mentions = xu_ly_mention(nhom, msg, mentions)?;
    let mention_hop_le = !mentions.is_empty() && nhom && so_khac == 1;
    let trich = nd.get("quote").is_some_and(la_truthy);
    let nhieu = so_khac > 1;
    let ttl = so_hoac(nd, "ttl", json!(0))?;
    let mut client_id = mt.he.epoch_ms();
    let mut thu_tu = 0;
    let goc_tep = format!("{}/api/{}/", dich_vu(mt.nc, "file")?, if nhom { "group" } else { "message" });
    let mut cac_tin: Vec<(String, ThanHttp)> = Vec::new();
    for a in &tai {
        let mut ts = Map::new();
        let loai = a["fileType"].as_str().unwrap_or("");
        let dich = if nhom { "grid" } else { "toid" };
        match loai {
            "image" => {
                chen_neu_co(&mut ts, "photoId", a, "photoId");
                ts.insert("clientId".into(), json!(client_id.to_string()));
                client_id += 1;
                ts.insert("desc".into(), json!(msg));
                chen_neu_co(&mut ts, "width", a, "width");
                chen_neu_co(&mut ts, "height", a, "height");
                ts.insert(dich.into(), json!(id));
                chen_neu_co(&mut ts, "rawUrl", a, "normalUrl");
                chen_neu_co(&mut ts, "hdUrl", a, "hdUrl");
                chen_neu_co(&mut ts, "thumbUrl", a, "thumbUrl");
                chen_neu_co(&mut ts, if nhom { "oriUrl" } else { "normalUrl" }, a, "normalUrl");
                ts.insert("hdSize".into(), json!(chuoi_kieu_js(&a["totalSize"])));
                ts.insert("zsource".into(), json!(-1));
                ts.insert("ttl".into(), ttl.clone());
                ts.insert("jcp".into(), json!("{\"convertible\":\"jxl\"}"));
                if nhieu {
                    ts.insert("groupLayoutId".into(), json!(bo_cuc));
                    ts.insert("isGroupLayout".into(), json!(1));
                    ts.insert("idInGroup".into(), json!(thu_tu));
                    thu_tu += 1;
                    ts.insert("totalItemInGroup".into(), json!(tai.len()));
                    ts.insert("extMsgProp".into(), json!(format!("{{\"groupMediaMsg\":{{\"groupLayoutId\":\"{bo_cuc}\"}}}}")));
                }
                if mention_hop_le && co_mo_ta && !trich {
                    ts.insert("mentionInfo".into(), json!(json_kieu_js(&json!(mentions))));
                }
            }
            "video" | "others" => {
                chen_neu_co(&mut ts, "fileId", a, "fileId");
                chen_neu_co(&mut ts, "checksum", a, "checksum");
                ts.insert("checksumSha".into(), json!(""));
                ts.insert("extention".into(), json!(duoi_tep(a["fileName"].as_str().unwrap_or(""))));
                chen_neu_co(&mut ts, "totalSize", a, "totalSize");
                chen_neu_co(&mut ts, "fileName", a, "fileName");
                chen_neu_co(&mut ts, "clientId", a, "clientFileId");
                ts.insert("fType".into(), json!(1));
                ts.insert("fileCount".into(), json!(0));
                ts.insert("fdata".into(), json!("{}"));
                ts.insert(dich.into(), json!(id));
                chen_neu_co(&mut ts, "fileUrl", a, "fileUrl");
                ts.insert("zsource".into(), json!(-1));
                ts.insert("ttl".into(), ttl.clone());
            }
            _ => return Err(LoiZalo::Zalo { ma: -1, thong_bao: "Zalo không trả kết quả tải tệp".into() }.into()),
        }
        them_khan(&mut ts, nd.get("urgency"))?;
        let duong = if loai == "image" { "photo_original/send" } else { "asyncfile/msg" };
        let url = tao_url(&format!("{goc_tep}{duong}"), &nretry(), true, mt.nc);
        cac_tin.push((url, ThanHttp::Form(ma_hoa_form(&[("params", ma_hoa_tham_so(mt.nc, &Value::Object(ts))?)]))));
    }
    let sf = sharefile(mt.nc);
    for g in gif {
        let (rong, cao) = kiem_gif(sf, &g)?;
        // upthumb luôn qua đường dẫn tin riêng (`serviceURLs.attachment[ThreadType.User]` của zca-js)
        let ts_anh = json!({"clientId": mt.he.epoch_ms(), "imei": mt.nc.imei});
        let url_anh = tao_url(&format!("{}/api/message/upthumb", dich_vu(mt.nc, "file")?),
                              &[("params", ma_hoa_tham_so(mt.nc, &ts_anh)?)], true, mt.nc);
        let anh = goi_multipart(mt, url_anh, vec![phan_tep("fileContent", "blob", "image/png", g.du_lieu.clone())])?;
        let mut ts = Map::new();
        ts.insert("clientId".into(), json!(mt.he.epoch_ms().to_string()));
        ts.insert("fileName".into(), json!(g.ten));
        ts.insert("totalSize".into(), json!(g.du_lieu.len()));
        ts.insert("width".into(), json!(rong));
        ts.insert("height".into(), json!(cao));
        ts.insert("msg".into(), json!(msg));
        ts.insert("type".into(), json!(1));
        ts.insert("ttl".into(), ttl.clone());
        if nhom {
            ts.insert("visibility".into(), json!(0));
        }
        ts.insert(if nhom { "grid" } else { "toid" }.into(), json!(id));
        chen_neu_co(&mut ts, "thumb", &anh, "url");
        ts.insert("checksum".into(), json!(md5_hex(&g.du_lieu)));
        ts.insert("totalChunk".into(), json!(1));
        ts.insert("chunkId".into(), json!(1));
        them_khan(&mut ts, nd.get("urgency"))?;
        let url = tao_url(&format!("{goc_tep}gif"),
                          &[("nretry", "0".into()), ("params", ma_hoa_tham_so(mt.nc, &Value::Object(ts))?), ("type", "1".into())],
                          true, mt.nc);
        cac_tin.push((url, ThanHttp::Multipart(vec![phan_tep("chunkContent", &g.ten, "application/octet-stream", g.du_lieu)])));
    }
    cac_tin.into_iter().map(|(url, body)| gui_da_dung(mt, url, body)).collect()
}

/// `sendMessage(message, threadId, type = User)` (Gửi tin): `message` là chuỗi hoặc `{msg, styles?,
/// urgency?, quote?, mentions?, attachments?, ttl?}`. Có tệp: tin chữ gửi riêng trước (khi tệp không làm chú thích được
/// hoặc có trích dẫn), rồi tải tệp và gửi các tin tệp; không tệp: một tin chữ. Kết quả `{message, attachment: […]}`.
/// Mọi tham số kiểm trước khi gửi yêu cầu đầu tiên.
pub fn send_message(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let nd = match p.get("message") {
        Some(Value::String(s)) if !s.is_empty() => json!({"msg": s}),
        Some(v @ Value::Object(_)) => v.clone(),
        None | Some(Value::Null) | Some(Value::String(_)) => return Err(LoiGoi::ThamSo("Missing message content".into())),
        Some(_) => return Err(LoiGoi::ThamSo("message phải là chuỗi hoặc {msg, …}".into())),
    };
    let id = match p.get("threadId") {
        None | Some(Value::Null) | Some(Value::String(_)) => {
            chuoi_bat_buoc(p, "threadId").map_err(|_| LoiGoi::ThamSo("Missing threadId".into()))?
        }
        Some(_) => chuoi_bat_buoc(p, "threadId")?,
    };
    let nhom = loai_hoi_thoai(p, "type")? == LoaiHoiThoai::Nhom;
    let msg = chuoi_tuy_chon(&nd, "msg")?.unwrap_or_default();
    let tep: Vec<Tep> = match nd.get("attachments") {
        None | Some(Value::Null) => Vec::new(),
        Some(Value::Array(a)) => a.iter().map(|v| mot_tep(v, "attachments")).collect::<Result<_, _>>()?,
        Some(v) => vec![mot_tep(v, "attachments")?],
    };
    if msg.is_empty() && tep.is_empty() {
        return Err(LoiGoi::ThamSo("Missing message content".into()));
    }
    let sf = sharefile(mt.nc);
    if sf["max_file"].as_f64().is_some_and(|n| tep.len() as f64 > n) {
        return Err(LoiGoi::ThamSo(format!("Exceed maximum file of {}", chuoi_kieu_js(&sf["max_file"]))));
    }
    // kiểm trước các phần zca-js chỉ kiểm khi dựng tin (mentions, kiểu chữ, độ khẩn, trích dẫn, ttl, ảnh)
    xu_ly_mention(nhom, &msg, nd.get("mentions"))?;
    them_kieu_chu(&mut Map::new(), nd.get("styles"))?;
    them_khan(&mut Map::new(), nd.get("urgency"))?;
    so_hoac(&nd, "ttl", json!(0))?;
    if !msg.is_empty() {
        tin_chu(mt, &nd, &id, nhom)?;
    }
    // tệp: kiểm hết trước cả tin chữ (zca-js gửi chữ trước rồi mới kiểm tệp); GIF không qua uploadAttachment nên chỉ
    // kiểm dung lượng và kích thước ảnh
    for t in &tep {
        if duoi_tep(&t.ten) == "gif" {
            kiem_gif(sf, t)?;
        } else {
            kiem_tep(sf, t)?;
        }
    }
    let mut kq = json!({"message": null, "attachment": []});
    if !tep.is_empty() {
        let co_mo_ta = tep.len() == 1 && ["jpg", "jpeg", "png", "webp"].contains(&duoi_tep(&tep[0].ten));
        let trich = nd.get("quote").is_some_and(la_truthy);
        let (mut msg_tep, mut mentions_tep) = (msg.clone(), nd.get("mentions").cloned());
        let da_gui_chu = !msg.is_empty() && (!co_mo_ta || trich);
        if da_gui_chu {
            let (url, body) = tin_chu(mt, &nd, &id, nhom)?;
            kq["message"] = gui_da_dung(mt, url, body)?;
            msg_tep.clear();
            mentions_tep = None;
        }
        kq["attachment"] = match tin_tep(mt, &nd, tep, &msg_tep, mentions_tep.as_ref(), &id, nhom) {
            Ok(ds) => json!(ds),
            // R11: tin chữ đã đi mà phần tệp hỏng → báo rõ để người dùng không gửi lại cả tin
            Err(loi) if da_gui_chu => {
                let da_gui = format!("tin chữ đã gửi (msgId {}), phần tệp chưa gửi xong", chuoi_kieu_js(&kq["message"]["msgId"]));
                return Err(LoiGoi::DaGuiMotPhan { da_gui, loi: Box::new(loi) });
            }
            Err(loi) => return Err(loi),
        };
    } else {
        let (url, body) = tin_chu(mt, &nd, &id, nhom)?;
        kq["message"] = gui_da_dung(mt, url, body)?;
    }
    Ok(kq)
}

/// URL tải về (video, ghi âm): chuỗi `http://` hoặc `https://`.
fn url_http(o: &Value, ten: &str) -> Result<String, LoiGoi> {
    let s = chuoi_bat_buoc(o, ten)?;
    if !(s.starts_with("https://") || s.starts_with("http://")) {
        return Err(LoiGoi::ThamSo(format!("{ten} phải là URL http(s)")));
    }
    Ok(s)
}

/// `sendVideo(options, threadId, type = User)` (Gửi tin): `HEAD` tới `videoUrl` trong tab lấy dung lượng (lỗi
/// hay bị chặn → 0), rồi POST `${file}/api/{message|group}/forward` với `msgInfo` là chuỗi JSON của video.
pub fn send_video(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tc = doi_tuong_bat_buoc(p, "options")?;
    let video = url_http(&tc, "videoUrl")?;
    let anh = chuoi_bat_buoc(&tc, "thumbnailUrl")?;
    let tieu_de = chuoi_tuy_chon(&tc, "msg")?.unwrap_or_default();
    let (ttl, dai, rong, cao) = (so_hoac(&tc, "ttl", json!(0))?, so_hoac(&tc, "duration", json!(0))?,
                                 so_hoac(&tc, "width", json!(1280))?, so_hoac(&tc, "height", json!(720))?);
    let id = chuoi_bat_buoc(p, "threadId")?;
    let nhom = loai_hoi_thoai(p, "type")? == LoaiHoiThoai::Nhom;
    let client_id = mt.he.epoch_ms().to_string();
    let co = kich_thuoc_url(mt.kenh, mt.tab, &video, HET_GIO_GOI).unwrap_or(0);
    let thong_tin = json!({
        "videoUrl": video, "thumbUrl": anh, "duration": dai, "width": rong, "height": cao, "fileSize": co,
        "properties": {"color": -1, "size": -1, "type": 1003, "subType": 0,
                       "ext": {"sSrcType": -1, "sSrcStr": "", "msg_warning_type": 0}},
        "title": tieu_de,
    });
    let mut ts = Map::new();
    if nhom {
        ts.insert("grid".into(), json!(id));
        ts.insert("visibility".into(), json!(0));
    } else {
        ts.insert("toId".into(), json!(id));
    }
    ts.insert("clientId".into(), json!(client_id));
    ts.insert("ttl".into(), ttl);
    ts.insert("zsource".into(), json!(704));
    ts.insert("msgType".into(), json!(5));
    ts.insert("msgInfo".into(), json!(json_kieu_js(&thong_tin)));
    ts.insert("imei".into(), json!(mt.nc.imei));
    let duong_dan = if nhom { "/api/group/forward" } else { "/api/message/forward" };
    gui(mt, "file", duong_dan, &[], Value::Object(ts))
}

/// `sendVoice(options, threadId, type = User)` (Gửi tin): `HEAD` tới `voiceUrl` lấy dung lượng (lỗi → 0),
/// rồi POST `${file}/api/{message|group}/forward`.
pub fn send_voice(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tc = doi_tuong_bat_buoc(p, "options")?;
    let am = url_http(&tc, "voiceUrl")?;
    let ttl = so_hoac(&tc, "ttl", json!(0))?;
    let id = chuoi_bat_buoc(p, "threadId")?;
    let nhom = loai_hoi_thoai(p, "type")? == LoaiHoiThoai::Nhom;
    let client_id = mt.he.epoch_ms().to_string();
    let co = kich_thuoc_url(mt.kenh, mt.tab, &am, HET_GIO_GOI).unwrap_or(0);
    let mut ts = Map::new();
    if nhom {
        ts.insert("grid".into(), json!(id));
        ts.insert("visibility".into(), json!(0));
    } else {
        ts.insert("toId".into(), json!(id));
    }
    ts.insert("ttl".into(), ttl);
    ts.insert("zsource".into(), json!(-1));
    ts.insert("msgType".into(), json!(3));
    ts.insert("clientId".into(), json!(client_id));
    ts.insert("msgInfo".into(), json!(json_kieu_js(&json!({"voiceUrl": am, "m4aUrl": am, "fileSize": co}))));
    ts.insert("imei".into(), json!(mt.nc.imei));
    let duong_dan = if nhom { "/api/group/forward" } else { "/api/message/forward" };
    gui(mt, "file", duong_dan, &[], Value::Object(ts))
}
