//! Hàm về tin nhắn (zca-js, P3: các hàm đọc `getCloudMessage.ts`, `parseLink.ts`, `scanURL.ts`). Không có
//! `getGroupChatHistory`: Zalo đã gỡ `/api/group/history` khỏi web (404; zca-js #356), dùng `getCloudMessage` (R10).
//! Ghi (P3 Task 11, khoá mặc định): `addReaction`, `sendDeliveredEvent`, `sendSeenEvent`, `sendTypingEvent`,
//! `deleteMessage`, `undo`; nhóm Gửi tin (khoá cứng): `sendCard`, `sendLink`, `forwardMessage`.
use serde_json::{json, Map, Value};

use super::chung::{dich_vu, goi_ma_hoa, goi_va_giai, loai_hoi_thoai, ma_hoa_tham_so, tao_url, LoaiHoiThoai};
use super::{
    chuoi_bat_buoc, co_bat_buoc, doi_tuong, doi_tuong_bat_buoc, khac_rong_hoac, mot_hay_nhieu_chuoi, parse_kieu_js,
    so_hoac, LoiGoi, MoiTruong,
};
use super::chung::LoiZalo;
use super::tai_len::{goi_multipart, kich_thuoc_anh, mot_tep, phan_tep, sharefile, Tep, HET_GIO_FILE_DONE};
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

// P3 Task 11: ghi tin nhắn không có tệp (khoá mặc định; nhóm Gửi tin khoá cứng).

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

/// `sendCard(options, threadId, type = User)` (Gửi tin, khoá cứng): `getQR(userId)` trước, rồi POST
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

/// `sendLink(options, threadId, type = User)` (Gửi tin, khoá cứng): `parseLink(link)` trước, rồi POST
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

/// `forwardMessage(payload, threadIds, type = User)` (Gửi tin, khoá cứng): POST `${file}/api/message/mforward` hay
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

// P3 Task 12: uploadAttachment (nhóm Gửi tin khoá cứng).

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

/// `fileId`/`photoId` bằng "-1" theo `!=` của JS (chuỗi "-1" hoặc số -1).
fn la_tru_mot(v: &Value) -> bool {
    v.as_str() == Some("-1") || v.as_f64() == Some(-1.0)
}

/// `uploadAttachment(sources, threadId, type = User)` (Gửi tin, khoá cứng): mỗi tệp `{ten, mime, base64}` chia khúc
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
    let khuc = sf["chunk_size_file"].as_f64().filter(|x| *x >= 1.0).map(|x| x as usize).ok_or_else(|| {
        LoiGoi::ThamSo("Phiên thiếu sharefile.chunk_size_file".into())
    })?;
    let cam: Vec<&str> = sf["restricted_ext_file"].as_array().map_or_else(Vec::new, |a| a.iter().filter_map(Value::as_str).collect());
    let mut client_id = mt.he.epoch_ms();
    let mut viec = Vec::new();
    for tep in ds {
        let duoi = duoi_tep(&tep.ten).to_lowercase();
        if cam.contains(&duoi.as_str()) {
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
        let kich = if loai == LoaiTep::Anh {
            Some(kich_thuoc_anh(&tep.du_lieu).ok_or_else(|| LoiGoi::ThamSo(format!("Không đọc được kích thước ảnh {}", tep.ten)))?)
        } else {
            None
        };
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
    Ok(Value::Array(ket_qua))
}
