//! Bảng tin nhóm: ghi chú, tin ghim, bình chọn, nhắc hẹn (zca-js `getListBoard.ts`; P3: `getListReminder.ts`,
//! `getPollDetail.ts`, `getReminder.ts`, `getReminderResponses.ts`). Ghi (P3 Task 9, khoá mặc định): bình chọn, ghi
//! chú, nhắc hẹn, xem `BANG`.
use serde_json::{json, Map, Value};

use super::chung::{dich_vu, goi_ma_hoa, loai_hoi_thoai, LoaiHoiThoai, LoiZalo};
use super::{
    chuoi_bat_buoc, chuoi_duoc_rong, chuoi_hoac, doi_tuong, doi_tuong_bat_buoc, khac_rong_hoac, parse_kieu_js, so_bat_buoc,
    so_hoac, LoiGoi, MoiTruong,
};
use crate::autozalo::mo_hinh::la_truthy;
use crate::autozalo::mahoa::json_kieu_js;

/// `BoardType.Poll` của zca-js.
const BINH_CHON: f64 = 3.0;

/// `boardType != BoardType.Poll` của JS so lỏng: 3 hay "3" đều là bình chọn.
fn la_binh_chon(v: &Value) -> bool {
    v.as_f64() == Some(BINH_CHON) || v.as_str().is_some_and(|s| s.trim().parse::<f64>() == Ok(BINH_CHON))
}

/// `getListBoard(options, groupId)`: GET `${group_board}/api/board/list`, `{group_id, board_type: 0, page:
/// options.page ?? 1, count: options.count ?? 20, last_id: 0, last_type: 0, imei}`; mục không phải bình chọn có
/// `data.params` là chuỗi JSON thì parse. Thiếu `options` coi như `{}` (zca-js lỗi TypeError).
pub fn get_list_board(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tuy_chon = match p.get("options") {
        None | Some(Value::Null) => json!({}),
        Some(v @ Value::Object(_)) => v.clone(),
        Some(_) => return Err(LoiGoi::ThamSo("options phải là đối tượng {page?, count?}".into())),
    };
    let hoac = |k: &str, mac_dinh: i64| match tuy_chon.get(k) {
        None | Some(Value::Null) => json!(mac_dinh), // `??` của JS: null cũng lấy mặc định
        Some(v) => v.clone(),
    };
    let ts = json!({
        "group_id": chuoi_bat_buoc(p, "groupId")?, "board_type": 0, "page": hoac("page", 1), "count": hoac("count", 20),
        "last_id": 0, "last_type": 0, "imei": mt.nc.imei,
    });
    let url = format!("{}/api/board/list", dich_vu(mt.nc, "group_board")?);
    let mut d = goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?;
    if let Some(cac_muc) = d.get_mut("items").and_then(Value::as_array_mut) {
        for muc in cac_muc.iter_mut().filter(|m| !la_binh_chon(&m["boardType"])) {
            if let Some(params) = muc.get_mut("data").and_then(|x| x.get_mut("params")) {
                if let Value::String(chuoi) = params {
                    *params = serde_json::from_str(chuoi).map_err(|_| LoiZalo::GiaiMa)?;
                }
            }
        }
    }
    Ok(d)
}

/// `getListReminder(options, threadId, type = User)`: GET `${group_board}/api/board/oneone/list` (User, `uid`) hay
/// `/api/board/listReminder` (Group, `group_id`, thêm `imei`); `objectData` là chuỗi JSON; `data` trả về là chuỗi JSON
/// được `JSON.parse` thêm một lần.
pub fn get_list_reminder(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tuy_chon = doi_tuong(p, "options")?;
    let id = chuoi_bat_buoc(p, "threadId")?;
    let loai = loai_hoi_thoai(p, "type")?;
    let (khoa_id, duong_dan) = match loai {
        LoaiHoiThoai::CaNhan => ("uid", "/api/board/oneone/list"),
        LoaiHoiThoai::Nhom => ("group_id", "/api/board/listReminder"),
    };
    let mut doi = Map::new();
    doi.insert(khoa_id.into(), json!(id));
    doi.insert("board_type".into(), json!(1));
    doi.insert("page".into(), khac_rong_hoac(&tuy_chon, "page", json!(1)));
    doi.insert("count".into(), khac_rong_hoac(&tuy_chon, "count", json!(20)));
    doi.insert("last_id".into(), json!(0));
    doi.insert("last_type".into(), json!(0));
    let mut ts = Map::new();
    ts.insert("objectData".into(), json!(json_kieu_js(&Value::Object(doi))));
    if loai == LoaiHoiThoai::Nhom {
        ts.insert("imei".into(), json!(mt.nc.imei));
    }
    let url = format!("{}{duong_dan}", dich_vu(mt.nc, "group_board")?);
    let d = goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&Value::Object(ts)), true)?;
    Ok(parse_kieu_js(Some(&d))?)
}

/// `getPollDetail(pollId)`: POST `${group}/api/poll/detail`; `pollId` là số khác 0.
pub fn get_poll_detail(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"poll_id": so_bat_buoc(p, "pollId")?, "imei": mt.nc.imei});
    let url = format!("{}/api/poll/detail", dich_vu(mt.nc, "group")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&ts), true)?)
}

/// `getReminder(reminderId)`: GET `${group_board}/api/board/topic/getReminder`.
pub fn get_reminder(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"eventId": chuoi_bat_buoc(p, "reminderId")?, "imei": mt.nc.imei});
    let url = format!("{}/api/board/topic/getReminder", dich_vu(mt.nc, "group_board")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `getReminderResponses(reminderId)`: GET `${group_board}/api/board/topic/listResponseEvent`.
pub fn get_reminder_responses(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"eventId": chuoi_bat_buoc(p, "reminderId")?});
    let url = format!("{}/api/board/topic/listResponseEvent", dich_vu(mt.nc, "group_board")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

// P3 Task 9: ghi bình chọn, ghi chú, nhắc hẹn (khoá mặc định).

/// Màu của ghi chú và của nhắc hẹn khi sửa (`-16777216`), của nhắc hẹn mới (`-16245706`) trong zca-js.
const MAU_GHI_CHU: i64 = -16777216;
const MAU_NHAC_HEN: i64 = -16245706;

/// `${dich_vu}<duong_dan>`: GET (tham số trong URL) hoặc POST (tham số trong body).
fn ghi_bang(mt: &MoiTruong, dv: &str, method: &'static str, duong_dan: &str, ts: Value) -> Result<Value, LoiGoi> {
    let url = format!("{}{duong_dan}", dich_vu(mt.nc, dv)?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, method, Some(&ts), true)?)
}

/// `!!x` / `x ? 1 : 0` của JS.
fn co(o: &Value, ten: &str) -> bool {
    o.get(ten).is_some_and(la_truthy)
}

/// `JSON.stringify({title})`.
fn tieu_de_json(tieu_de: &str) -> String {
    json_kieu_js(&json!({"title": tieu_de}))
}

/// `result.data.params` là chuỗi JSON thì zca-js parse (createNote, editNote).
fn parse_params(mut d: Value) -> Result<Value, LoiGoi> {
    if let Some(params) = d.get_mut("params") {
        if params.is_string() {
            *params = parse_kieu_js(Some(params))?;
        }
    }
    Ok(d)
}

/// `addPollOptions(payload)`: GET `${group}/api/poll/option/add`, `new_options` là chuỗi JSON của `payload.options`.
pub fn add_poll_options(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tt = doi_tuong_bat_buoc(p, "payload")?;
    let lua_chon = match tt.get("options") {
        Some(v @ Value::Array(a)) if !a.is_empty() && a.iter().all(Value::is_object) => v.clone(),
        _ => return Err(LoiGoi::ThamSo("payload.options phải là mảng {voted, content} khác rỗng".into())),
    };
    let da_chon = match tt.get("votedOptionIds") {
        Some(v @ Value::Array(a)) if a.iter().all(Value::is_number) => v.clone(),
        _ => return Err(LoiGoi::ThamSo("payload.votedOptionIds phải là mảng số (được rỗng)".into())),
    };
    let ts = json!({"poll_id": so_bat_buoc(&tt, "pollId")?, "new_options": json_kieu_js(&lua_chon), "voted_option_ids": da_chon});
    ghi_bang(mt, "group", "GET", "/api/poll/option/add", ts)
}

/// `createNote(options, groupId)`: POST `${group_board}/api/board/topic/createv2`, `pinAct` 1/0.
pub fn create_note(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tc = doi_tuong_bat_buoc(p, "options")?;
    let ts = json!({
        "grid": chuoi_bat_buoc(p, "groupId")?,
        "type": 0,
        "color": MAU_GHI_CHU,
        "emoji": "",
        "startTime": -1,
        "duration": -1,
        "params": tieu_de_json(&chuoi_duoc_rong(&tc, "title")?),
        "repeat": 0,
        "src": 1,
        "imei": mt.nc.imei,
        "pinAct": i32::from(co(&tc, "pinAct")),
    });
    parse_params(ghi_bang(mt, "group_board", "POST", "/api/board/topic/createv2", ts)?)
}

/// `createPoll(options, groupId)`: POST `${group}/api/poll/create`; `options.options` là mảng chuỗi khác rỗng.
pub fn create_poll(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tc = doi_tuong_bat_buoc(p, "options")?;
    let lua_chon = match tc.get("options") {
        Some(v @ Value::Array(a)) if !a.is_empty() && a.iter().all(Value::is_string) => v.clone(),
        _ => return Err(LoiGoi::ThamSo("options.options phải là mảng chuỗi khác rỗng".into())),
    };
    let ts = json!({
        "group_id": chuoi_bat_buoc(p, "groupId")?,
        "question": chuoi_duoc_rong(&tc, "question")?,
        "options": lua_chon,
        "expired_time": so_hoac(&tc, "expiredTime", json!(0))?,
        "pinAct": false,
        "allow_multi_choices": co(&tc, "allowMultiChoices"),
        "allow_add_new_option": co(&tc, "allowAddNewOption"),
        "is_hide_vote_preview": co(&tc, "hideVotePreview"),
        "is_anonymous": co(&tc, "isAnonymous"),
        "poll_type": 0,
        "src": 1,
        "imei": mt.nc.imei,
    });
    ghi_bang(mt, "group", "POST", "/api/poll/create", ts)
}

/// `createReminder(options, threadId, type = User)`: POST `${group_board}/api/board/oneone/create` (User, `objectData`
/// là chuỗi JSON, `creatorUid` là uid phiên) hay `/api/board/topic/createv2` (Group). `emoji ?? "⏰"`, `startTime ??
/// Date.now()`, `repeat ?? 0`.
pub fn create_reminder(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tc = doi_tuong_bat_buoc(p, "options")?;
    let id = chuoi_bat_buoc(p, "threadId")?;
    let loai = loai_hoi_thoai(p, "type")?;
    let tieu_de = chuoi_duoc_rong(&tc, "title")?;
    let emoji = chuoi_hoac(&tc, "emoji", "⏰")?;
    let bat_dau = so_hoac(&tc, "startTime", json!(mt.he.epoch_ms()))?;
    let lap = so_hoac(&tc, "repeat", json!(0))?;
    let (duong_dan, ts) = match loai {
        LoaiHoiThoai::CaNhan => {
            let doi = json!({
                "toUid": id, "type": 0, "color": MAU_NHAC_HEN, "emoji": emoji, "startTime": bat_dau, "duration": -1,
                "params": {"title": tieu_de}, "needPin": false, "repeat": lap, "creatorUid": mt.nc.uid, "src": 1,
            });
            ("/api/board/oneone/create", json!({"objectData": json_kieu_js(&doi), "imei": mt.nc.imei}))
        }
        LoaiHoiThoai::Nhom => ("/api/board/topic/createv2", json!({
            "grid": id, "type": 0, "color": MAU_NHAC_HEN, "emoji": emoji, "startTime": bat_dau, "duration": -1,
            "params": tieu_de_json(&tieu_de), "repeat": lap, "src": 1, "imei": mt.nc.imei, "pinAct": 0,
        })),
    };
    ghi_bang(mt, "group_board", "POST", duong_dan, ts)
}

/// `editNote(options, groupId)`: POST `${group_board}/api/board/topic/updatev2`, `pinAct` 1/2.
pub fn edit_note(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tc = doi_tuong_bat_buoc(p, "options")?;
    let ts = json!({
        "grid": chuoi_bat_buoc(p, "groupId")?,
        "type": 0,
        "color": MAU_GHI_CHU,
        "emoji": "",
        "startTime": -1,
        "duration": -1,
        "params": tieu_de_json(&chuoi_duoc_rong(&tc, "title")?),
        "topicId": chuoi_bat_buoc(&tc, "topicId")?,
        "repeat": 0,
        "imei": mt.nc.imei,
        "pinAct": if co(&tc, "pinAct") { 1 } else { 2 },
    });
    parse_params(ghi_bang(mt, "group_board", "POST", "/api/board/topic/updatev2", ts)?)
}

/// `editReminder(options, threadId, type = User)`: POST `${group_board}/api/board/oneone/update` (User, chỉ
/// `objectData`, không `imei`) hay `/api/board/topic/updatev2` (Group, `pinAct: 2`). `emoji ?? ""`.
pub fn edit_reminder(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tc = doi_tuong_bat_buoc(p, "options")?;
    let id = chuoi_bat_buoc(p, "threadId")?;
    let loai = loai_hoi_thoai(p, "type")?;
    let tieu_de = chuoi_duoc_rong(&tc, "title")?;
    let chu_de = chuoi_bat_buoc(&tc, "topicId")?;
    let emoji = chuoi_hoac(&tc, "emoji", "")?;
    let bat_dau = so_hoac(&tc, "startTime", json!(mt.he.epoch_ms()))?;
    let lap = so_hoac(&tc, "repeat", json!(0))?;
    let (duong_dan, ts) = match loai {
        LoaiHoiThoai::CaNhan => {
            let doi = json!({
                "toUid": id, "type": 0, "color": MAU_GHI_CHU, "emoji": emoji, "startTime": bat_dau, "duration": -1,
                "params": {"title": tieu_de}, "needPin": false, "reminderId": chu_de, "repeat": lap,
            });
            ("/api/board/oneone/update", json!({"objectData": json_kieu_js(&doi)}))
        }
        LoaiHoiThoai::Nhom => ("/api/board/topic/updatev2", json!({
            "grid": id, "type": 0, "color": MAU_GHI_CHU, "emoji": emoji, "startTime": bat_dau, "duration": -1,
            "params": tieu_de_json(&tieu_de), "topicId": chu_de, "repeat": lap, "imei": mt.nc.imei, "pinAct": 2,
        })),
    };
    ghi_bang(mt, "group_board", "POST", duong_dan, ts)
}

/// `lockPoll(pollId)`: POST `${group}/api/poll/end`.
pub fn lock_poll(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    ghi_bang(mt, "group", "POST", "/api/poll/end", json!({"poll_id": so_bat_buoc(p, "pollId")?, "imei": mt.nc.imei}))
}

/// `sharePoll(pollId)`: POST `${group}/api/poll/share`.
pub fn share_poll(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    ghi_bang(mt, "group", "POST", "/api/poll/share", json!({"poll_id": so_bat_buoc(p, "pollId")?, "imei": mt.nc.imei}))
}

/// `votePoll(pollId, optionId)`: GET `${group}/api/poll/vote`; `optionId` một số thành mảng một phần tử, mảng rỗng là
/// bỏ bình chọn.
pub fn vote_poll(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let lua_chon = match p.get("optionId") {
        Some(v @ Value::Number(_)) => json!([v]),
        Some(v @ Value::Array(a)) if a.iter().all(Value::is_number) => v.clone(),
        _ => return Err(LoiGoi::ThamSo("optionId phải là số hoặc mảng số (mảng rỗng = bỏ bình chọn)".into())),
    };
    let ts = json!({"poll_id": so_bat_buoc(p, "pollId")?, "option_ids": lua_chon, "imei": mt.nc.imei});
    ghi_bang(mt, "group", "GET", "/api/poll/vote", ts)
}

/// `removeReminder(reminderId, threadId, type = User)`: POST `${group_board}/api/board/oneone/remove` (User, `{uid,
/// reminderId}`) hay `/api/board/topic/remove` (Group, `{grid, topicId, imei}`).
pub fn remove_reminder(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let nhac = chuoi_bat_buoc(p, "reminderId")?;
    let id = chuoi_bat_buoc(p, "threadId")?;
    let (duong_dan, ts) = match loai_hoi_thoai(p, "type")? {
        LoaiHoiThoai::CaNhan => ("/api/board/oneone/remove", json!({"uid": id, "reminderId": nhac})),
        LoaiHoiThoai::Nhom => ("/api/board/topic/remove", json!({"grid": id, "topicId": nhac, "imei": mt.nc.imei})),
    };
    ghi_bang(mt, "group_board", "POST", duong_dan, ts)
}
