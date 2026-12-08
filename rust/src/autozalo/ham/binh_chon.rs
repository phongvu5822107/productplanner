//! Bảng tin nhóm: ghi chú, tin ghim, bình chọn (zca-js `getListBoard.ts`).
use serde_json::{json, Value};

use super::chung::{dich_vu, goi_ma_hoa, LoiZalo};
use super::{chuoi_bat_buoc, LoiGoi, MoiTruong};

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
