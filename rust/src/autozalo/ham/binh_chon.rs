//! Bảng tin nhóm: ghi chú, tin ghim, bình chọn, nhắc hẹn (zca-js `getListBoard.ts`; P3: `getListReminder.ts`,
//! `getPollDetail.ts`, `getReminder.ts`, `getReminderResponses.ts`).
use serde_json::{json, Map, Value};

use super::chung::{dich_vu, goi_ma_hoa, loai_hoi_thoai, LoaiHoiThoai, LoiZalo};
use super::{chuoi_bat_buoc, doi_tuong, khac_rong_hoac, parse_kieu_js, so_bat_buoc, LoiGoi, MoiTruong};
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
