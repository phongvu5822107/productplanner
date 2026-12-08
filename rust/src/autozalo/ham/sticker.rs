//! Hàm đọc sticker (zca-js `getStickers.ts`, `getStickersDetail.ts`). Cả hai dùng `${zpwServiceMap.sticker}` (không
//! `[0]`): String(mảng) của JS = các phần tử nối bằng dấu phẩy.
use serde_json::{json, Value};

use super::chung::{goi_ma_hoa, LoiZalo};
use super::{chuoi_bat_buoc, LoiGoi, MoiTruong};
use crate::autozalo::mahoa::chuoi_kieu_js;

/// Số sticker tối đa một lời gọi `getStickersDetail` (mỗi sticker một yêu cầu Zalo; giới hạn tần suất tính cả lời
/// gọi là một).
pub const STICKER_TOI_DA: usize = 50;

fn dich_vu_sticker(mt: &MoiTruong) -> Result<String, LoiZalo> {
    match &mt.nc.service_map["sticker"] {
        Value::Null => Err(LoiZalo::Zalo { ma: -1, thong_bao: "Phiên không có dịch vụ sticker (zpw_service_map_v3)".into() }),
        v => Ok(chuoi_kieu_js(v)),
    }
}

/// `getStickers(keyword)`: GET `${sticker}/api/message/sticker/suggest/stickers`, `{keyword, gif: 1, guggy: 0, imei}`;
/// trả mảng `sticker_id` của `sugg_sticker` (không có → mảng rỗng).
pub fn get_stickers(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({"keyword": chuoi_bat_buoc(p, "keyword")?, "gif": 1, "guggy": 0, "imei": mt.nc.imei});
    let url = format!("{}/api/message/sticker/suggest/stickers", dich_vu_sticker(mt)?);
    let d = goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?;
    let id = d["sugg_sticker"].as_array().map_or_else(Vec::new, |a| a.iter().map(|s| s["sticker_id"].clone()).collect());
    Ok(Value::Array(id))
}

fn sticker_id_hop_le(v: &Value) -> bool {
    v.as_f64().is_some_and(|n| n != 0.0) || v.as_str().is_some_and(|s| !s.is_empty())
}

/// `getStickersDetail(stickerIds)`: mỗi sticker một GET `${sticker}/api/message/sticker/sticker_detail`, `{sid}`, lần
/// lượt; như `Promise.allSettled` của zca-js, sticker lỗi (lỗi Zalo / HTTP / giải mã) bị bỏ, giữ thứ tự. Khác zca-js:
/// tab hỏng thì báo lỗi (zca-js gặp lỗi mạng cũng bỏ, trả mảng rỗng); tối đa `STICKER_TOI_DA` sticker một lần.
pub fn get_stickers_detail(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let thieu = || LoiGoi::ThamSo("Thiếu stickerIds (số hoặc mảng số)".into());
    let id: Vec<Value> = match p.get("stickerIds") {
        Some(Value::Array(a)) if !a.is_empty() && a.iter().all(sticker_id_hop_le) => a.clone(),
        Some(v) if sticker_id_hop_le(v) => vec![v.clone()],
        _ => return Err(thieu()),
    };
    if id.len() > STICKER_TOI_DA {
        return Err(LoiGoi::ThamSo(format!("Tối đa {STICKER_TOI_DA} sticker một lần (nhận {})", id.len())));
    }
    let url = format!("{}/api/message/sticker/sticker_detail", dich_vu_sticker(mt)?);
    let mut ra = Vec::new();
    for sid in id {
        match goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({"sid": sid})), true) {
            Ok(v) => ra.push(v),
            Err(LoiZalo::Tab(e)) => return Err(LoiGoi::Zalo(LoiZalo::Tab(e))),
            Err(_) => {}
        }
    }
    Ok(Value::Array(ra))
}
