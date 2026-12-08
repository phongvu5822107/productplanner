//! JSON của các lớp model zca-js @7d514b9 mà listener phát ra (src/models/*.ts), dựng bằng hàm thuần
//! `Value → Value`: cùng khoá, cùng cách sửa dữ liệu (uid "0" → uid của mình, `quote.ownerId` thành chuỗi), cùng
//! `threadId`/`isSelf`. Khoá có giá trị `undefined` ở JS bị `JSON.stringify` bỏ, ở đây cũng không có.
use serde_json::{json, Map, Value};

use super::mahoa::{chuoi_kieu_js, json_kieu_js};

/// `x == "0"` của JS (chuỗi "0" hoặc số 0).
fn la_khong(v: Option<&Value>) -> bool {
    match v {
        Some(Value::String(s)) => s == "0",
        Some(Value::Number(n)) => n.as_f64() == Some(0.0),
        _ => false,
    }
}

/// `a == b` của JS khi `b` là chuỗi uid.
fn bang(v: Option<&Value>, uid: &str) -> bool {
    match v {
        Some(Value::String(s)) => s == uid,
        Some(Value::Number(n)) => n.to_string() == uid,
        _ => false,
    }
}

fn truong(v: &Value, k: &str) -> Option<Value> {
    v.as_object().and_then(|o| o.get(k)).cloned()
}

/// Dựng object, bỏ khoá có giá trị `None` (= undefined của JS).
fn doi_tuong(cap: Vec<(&str, Option<Value>)>) -> Value {
    let mut m = Map::new();
    for (k, v) in cap {
        if let Some(v) = v {
            m.insert(k.to_owned(), v);
        }
    }
    Value::Object(m)
}

/// `data.idTo == "0"` → uid, `data.uidFrom == "0"` → uid.
fn thay_uid(data: &mut Value, uid: &str, sua_id_to: bool) {
    let Some(o) = data.as_object_mut() else { return };
    if sua_id_to && la_khong(o.get("idTo")) {
        o.insert("idTo".into(), json!(uid));
    }
    if la_khong(o.get("uidFrom")) {
        o.insert("uidFrom".into(), json!(uid));
    }
}

/// `UserMessage` / `GroupMessage`.
pub fn tin_nhan(uid: &str, mut data: Value, nhom: bool) -> Value {
    let tu = truong(&data, "uidFrom");
    let la_toi = la_khong(tu.as_ref());
    let thread_id = if nhom || la_toi { truong(&data, "idTo") } else { tu };
    thay_uid(&mut data, uid, !nhom);
    if let Some(q) = data.get_mut("quote").filter(|q| la_truthy(q)) {
        if let Some(o) = q.as_object_mut() {
            // `String(ownerId)`: số dài là BigNumber ở zca-js (decodeEventData dùng json-bigint) nên giữ đủ chữ số
            let chu = match o.get("ownerId") {
                None => "undefined".to_owned(),
                Some(Value::Number(n)) if n.is_u64() || n.is_i64() => n.to_string(),
                Some(v) => chuoi_kieu_js(v),
            };
            o.insert("ownerId".into(), Value::String(chu));
        }
    }
    doi_tuong(vec![("type", Some(json!(i32::from(nhom)))), ("data", Some(data)), ("threadId", thread_id), ("isSelf", Some(json!(la_toi)))])
}

/// `Undo` (thu hồi) và `Reaction`: cùng cách tính `threadId`/`isSelf`.
fn hanh_dong(uid: &str, mut data: Value, nhom: bool) -> Value {
    let tu = truong(&data, "uidFrom");
    let la_toi = la_khong(tu.as_ref());
    let thread_id = if nhom || la_toi { truong(&data, "idTo") } else { tu };
    thay_uid(&mut data, uid, true);
    doi_tuong(vec![("data", Some(data)), ("threadId", thread_id), ("isSelf", Some(json!(la_toi))), ("isGroup", Some(json!(nhom)))])
}

pub fn thu_hoi(uid: &str, data: Value, nhom: bool) -> Value {
    hanh_dong(uid, data, nhom)
}

pub fn reaction(uid: &str, data: Value, nhom: bool) -> Value {
    hanh_dong(uid, data, nhom)
}

/// `UserTyping` / `GroupTyping`.
pub fn typing(data: Value, nhom: bool) -> Value {
    let thread_id = truong(&data, if nhom { "gid" } else { "uid" });
    doi_tuong(vec![("type", Some(json!(i32::from(nhom)))), ("data", Some(data)), ("threadId", thread_id), ("isSelf", Some(json!(false)))])
}

fn co_uid(v: Option<Value>, uid: &str) -> bool {
    v.and_then(|a| a.as_array().map(|a| a.iter().any(|x| x.as_str() == Some(uid)))).unwrap_or(false)
}

/// `UserSeenMessage` / `GroupSeenMessage`.
pub fn da_xem(uid: &str, data: Value, nhom: bool) -> Value {
    let (thread_id, la_toi) =
        if nhom { (truong(&data, "groupId"), co_uid(truong(&data, "seenUids"), uid)) } else { (truong(&data, "idTo"), false) };
    doi_tuong(vec![("type", Some(json!(i32::from(nhom)))), ("data", Some(data)), ("threadId", thread_id), ("isSelf", Some(json!(la_toi)))])
}

/// `UserDeliveredMessage` / `GroupDeliveredMessage`.
pub fn da_nhan(uid: &str, data: Value, nhom: bool) -> Value {
    let (thread_id, la_toi) = if nhom {
        (truong(&data, "groupId"), co_uid(truong(&data, "deliveredUids"), uid))
    } else {
        (truong(&data, "deliveredUids").and_then(|a| a.get(0).cloned()), false)
    };
    doi_tuong(vec![("type", Some(json!(i32::from(nhom)))), ("data", Some(data)), ("threadId", thread_id), ("isSelf", Some(json!(la_toi)))])
}

/// Giá trị "truthy" của JS (null, false, 0, NaN, "" là falsy).
pub(crate) fn la_truthy(v: &Value) -> bool {
    match v {
        Value::Null => false,
        Value::Bool(b) => *b,
        Value::Number(n) => n.as_f64().is_some_and(|f| f != 0.0),
        Value::String(s) => !s.is_empty(),
        _ => true,
    }
}

/// `getGroupEventType(act)`.
pub fn loai_su_kien_nhom(act: &str) -> &'static str {
    const BIET: [&str; 23] = [
        "join_request", "join", "leave", "remove_member", "block_member", "update_setting", "update_avatar", "update",
        "new_link", "add_admin", "remove_admin", "new_pin_topic", "update_pin_topic", "update_topic", "update_board",
        "remove_board", "reorder_pin_topic", "unpin_topic", "remove_topic", "accept_remind", "reject_remind", "remind_topic",
        "unknown",
    ];
    BIET.iter().find(|x| **x == act && **x != "unknown").copied().unwrap_or("unknown")
}

/// `initializeGroupEvent(uid, data, getGroupEventType(act), act)`.
pub fn su_kien_nhom(uid: &str, data: Value, act: &str) -> Value {
    let loai = loai_su_kien_nhom(act);
    let thread_id = match data.as_object() {
        Some(o) if o.contains_key("group_id") => o.get("group_id").cloned(),
        _ => truong(&data, "groupId"),
    };
    let la_toi = match loai {
        "join_request" => false,
        "new_pin_topic" | "unpin_topic" | "update_pin_topic" | "reorder_pin_topic" => bang(data.get("actorId"), uid),
        "update_board" | "remove_board" => bang(data.get("sourceId"), uid),
        "accept_remind" | "reject_remind" => {
            data.get("updateMembers").and_then(Value::as_array).is_some_and(|a| a.iter().any(|m| bang(Some(m), uid)))
        }
        "remind_topic" => bang(data.get("creatorId"), uid),
        _ => {
            data.get("updateMembers").and_then(Value::as_array).is_some_and(|a| a.iter().any(|m| bang(m.get("id"), uid)))
                || bang(data.get("sourceId"), uid)
        }
    };
    doi_tuong(vec![
        ("type", Some(json!(loai))),
        ("act", Some(json!(act))),
        ("data", Some(data)),
        ("threadId", thread_id),
        ("isSelf", Some(json!(la_toi))),
    ])
}

/// `getFriendEventType(act)`: số của enum `FriendEventType` (ADD = 0 … UNKNOWN = 12).
pub fn loai_su_kien_ban_be(act: &str) -> u8 {
    match act {
        "add" => 0,
        "remove" => 1,
        "req_v2" => 2,
        "undo_req" => 3,
        "reject" => 4,
        "seen_fr_req" => 5,
        "block" => 6,
        "unblock" => 7,
        "block_call" => 8,
        "unblock_call" => 9,
        "pin_unpin" => 10,
        "pin_create" => 11,
        _ => 12,
    }
}

/// Như listener với `act_type: "fr"` rồi `initializeFriendEvent`: `goc` là `control.content.data` (chuỗi JSON hoặc
/// object). Lỗi JSON → Err (zca-js phát `error`).
pub fn su_kien_ban_be(uid: &str, goc: &Value, act: &str) -> Result<Value, String> {
    let mut d = match goc {
        Value::String(s) => serde_json::from_str::<Value>(s).map_err(|e| format!("friend_event: JSON lỗi: {e}"))?,
        v => v.clone(),
    };
    if let Some(p) = d.get_mut("topic").filter(|t| t.is_object()).and_then(|t| t.get_mut("params")) {
        let chuoi = match &*p {
            Value::String(s) => s.clone(),
            khac => chuoi_kieu_js(khac),
        };
        *p = serde_json::from_str(&chuoi).map_err(|e| format!("friend_event: topic.params lỗi: {e}"))?;
    }
    if d.is_number() {
        d = goc.clone(); // giữ chuỗi gốc: JSON.parse làm tròn uid dài
    }
    let loai = loai_su_kien_ban_be(act);
    let (data, thread_id, la_toi) = match loai {
        0 | 1 | 6..=9 => (d.clone(), Some(d), loai >= 6),
        2..=4 => (d.clone(), truong(&d, "toUid"), bang(d.get("fromUid"), uid)),
        5 => (d, Some(json!(uid)), true),
        10 | 11 => (d.clone(), truong(&d, "conversationId"), bang(d.get("actorId"), uid)),
        _ => (Value::String(json_kieu_js(&d)), Some(json!("")), false),
    };
    Ok(doi_tuong(vec![("type", Some(json!(loai))), ("data", Some(data)), ("threadId", thread_id), ("isSelf", Some(json!(la_toi)))]))
}
