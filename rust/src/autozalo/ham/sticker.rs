//! Hàm đọc sticker và GIF. `getStickers.ts`, `getStickersDetail.ts` dùng `${zpwServiceMap.sticker}` (không `[0]`):
//! String(mảng) của JS = các phần tử nối bằng dấu phẩy. P3: `getGiphyCategories.ts`, `getGiphyGifDictionaries.ts`,
//! `getGiphyGifTrending.ts`, `getStickerCategories.ts`, `getStickerCategoryDetail.ts`, `getStickerCategoryInfo.ts`,
//! `getStickerSuggestedKeywords.ts`, `getTenorStickerMapping.ts`, `searchGiphyGif.ts`, `searchSticker.ts` dùng
//! `zpwServiceMap.sticker[0]`; tất cả GET, trả nguyên `data`. Gửi (P3 Task 11, nhóm Gửi tin khoá cứng): `sendSticker`.
use serde_json::{json, Map, Value};

use super::chung::{dich_vu, goi_ma_hoa, loai_hoi_thoai, tao_url, LoaiHoiThoai, LoiZalo};
use super::{chuoi_bat_buoc, doi_tuong_bat_buoc, so_bat_buoc, so_duoc_0, tham_so_hoac, LoiGoi, MoiTruong};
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

/// GET `${sticker[0]}<duong_dan>` với tham số đã dựng, trả nguyên `data`.
fn doc_sticker(mt: &MoiTruong, duong_dan: &str, ts: Value) -> Result<Value, LoiGoi> {
    let url = format!("{}{duong_dan}", dich_vu(mt.nc, "sticker")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}

/// `{offset = 0, limit = 10}` của các hàm Giphy; `imei` khi `co_imei`.
fn trang_giphy(mt: &MoiTruong, p: &Value, co_imei: bool) -> Value {
    let mut ts = json!({"offset": tham_so_hoac(p, "offset", json!(0)), "limit": tham_so_hoac(p, "limit", json!(10))});
    if co_imei {
        ts["imei"] = json!(mt.nc.imei);
    }
    ts
}

/// `getGiphyCategories(offset = 0, limit = 10)`: `/api/message/giphy/cates`.
pub fn get_giphy_categories(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    doc_sticker(mt, "/api/message/giphy/cates", trang_giphy(mt, p, false))
}

/// `getGiphyGifDictionaries(offset = 0, limit = 10)`: `/api/message/giphy/dicts`, có `imei`.
pub fn get_giphy_gif_dictionaries(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    doc_sticker(mt, "/api/message/giphy/dicts", trang_giphy(mt, p, true))
}

/// `getGiphyGifTrending(offset = 0, limit = 10)`: `/api/message/giphy/trending`, có `imei`.
pub fn get_giphy_gif_trending(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    doc_sticker(mt, "/api/message/giphy/trending", trang_giphy(mt, p, true))
}

/// `getStickerCategories()`: `/api/message/sticker/category/list/v2`, tham số `{}`.
pub fn get_sticker_categories(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    doc_sticker(mt, "/api/message/sticker/category/list/v2", json!({}))
}

/// `getStickerCategoryDetail(cateId)`: `/api/message/sticker/category/sticker_detail`, `{cid}`. Chặt hơn zca-js:
/// thiếu, `0` hay không phải số → lỗi tham số.
pub fn get_sticker_category_detail(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    doc_sticker(mt, "/api/message/sticker/category/sticker_detail", json!({"cid": so_bat_buoc(p, "cateId")?}))
}

/// `getStickerCategoryInfo(categoryId)`: `/api/message/sticker/category/detail`, `{cid}`; kiểm như trên.
pub fn get_sticker_category_info(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    doc_sticker(mt, "/api/message/sticker/category/detail", json!({"cid": so_bat_buoc(p, "categoryId")?}))
}

/// `getStickerSuggestedKeywords()`: `/api/message/sticker/suggest/keywords`, `{imei}`.
pub fn get_sticker_suggested_keywords(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    doc_sticker(mt, "/api/message/sticker/suggest/keywords", json!({"imei": mt.nc.imei}))
}

/// `getTenorStickerMapping()`: `/api/message/sticker/tenor/mapping`, `{imei}`.
pub fn get_tenor_sticker_mapping(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    doc_sticker(mt, "/api/message/sticker/tenor/mapping", json!({"imei": mt.nc.imei}))
}

/// `searchGiphyGif(keyword, offset = 0, limit = 10)`: `/api/message/giphy/search`.
pub fn search_giphy_gif(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({
        "keyword": chuoi_bat_buoc(p, "keyword")?,
        "offset": tham_so_hoac(p, "offset", json!(0)),
        "limit": tham_so_hoac(p, "limit", json!(10)),
    });
    doc_sticker(mt, "/api/message/giphy/search", ts)
}

/// `searchSticker(keyword, limit = 50)`: `/api/message/sticker/search`, `srcType: 0`.
pub fn search_sticker(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({
        "keyword": chuoi_bat_buoc(p, "keyword")?,
        "limit": tham_so_hoac(p, "limit", json!(50)),
        "srcType": 0,
        "imei": mt.nc.imei,
    });
    doc_sticker(mt, "/api/message/sticker/search", ts)
}

/// `sendSticker(sticker, threadId, type = User)` (Gửi tin, khoá cứng): POST `${chat}/api/message/sticker` (`toid`) hay
/// `${group}/api/group/sticker` (`grid`), thêm `nretry=0`. `sticker.id`, `sticker.type` khác 0; `sticker.cateId` được 0.
pub fn send_sticker(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let st = doi_tuong_bat_buoc(p, "sticker")?;
    let id = chuoi_bat_buoc(p, "threadId")?;
    let mut ts = Map::new();
    ts.insert("stickerId".into(), so_bat_buoc(&st, "id")?);
    ts.insert("cateId".into(), so_duoc_0(&st, "cateId")?);
    ts.insert("type".into(), so_bat_buoc(&st, "type")?);
    ts.insert("clientId".into(), json!(mt.he.epoch_ms()));
    ts.insert("imei".into(), json!(mt.nc.imei));
    ts.insert("zsource".into(), json!(101));
    let (dv, duong_dan) = match loai_hoi_thoai(p, "type")? {
        LoaiHoiThoai::CaNhan => {
            ts.insert("toid".into(), json!(id));
            ("chat", "/api/message/sticker")
        }
        LoaiHoiThoai::Nhom => {
            ts.insert("grid".into(), json!(id));
            ("group", "/api/group/sticker")
        }
    };
    let url = tao_url(&format!("{}{duong_dan}", dich_vu(mt.nc, dv)?), &[("nretry", "0".into())], true, mt.nc);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&Value::Object(ts)), true)?)
}
