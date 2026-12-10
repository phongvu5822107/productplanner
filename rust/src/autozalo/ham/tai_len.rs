//! Tệp cho các hàm có tệp (P3 Task 12): tham số tệp `{ten, mime, base64}` (R3), kiểm ảnh trước khi chạm Chrome, gọi
//! multipart qua tab, giờ máy dạng `HH:MM dd/mm/YYYY` cho `clientId` của ảnh đại diện, hạn chờ `file_done` (R4).
use std::time::Duration;

use base64::Engine;
use serde_json::Value;

use super::chung::{dich_vu, goi_va_giai, ma_hoa_tham_so, tao_url, LoiZalo};
use super::{LoiGoi, MoiTruong};
use crate::autozalo::phien::NguCanh;
use crate::autozalo::vanchuyen::{GiaTriForm, PhanForm, ThanHttp, YeuCauHttp};
use crate::he_thong::HeThong;

/// Hạn chờ `file_done` của mỗi tệp, tính từ khúc cuối (R4; zca-js chờ không giới hạn).
pub const HET_GIO_FILE_DONE: Duration = Duration::from_secs(60);
/// `sharefile.max_size_photo` (MB) của mẫu P0, dùng khi phiên không có.
const ANH_TOI_DA_MB: f64 = 10.0;

#[derive(Debug, Clone, PartialEq)]
pub struct Tep {
    pub ten: String,
    pub mime: String,
    pub du_lieu: Vec<u8>,
}

/// Một tệp `{ten, mime, base64}`; thiếu trường, tên rỗng hoặc base64 hỏng → lỗi tham số.
pub fn mot_tep(v: &Value, ten: &str) -> Result<Tep, LoiGoi> {
    let sai = || LoiGoi::ThamSo(format!("{ten} phải là tệp {{ten, mime, base64}}"));
    let o = v.as_object().ok_or_else(sai)?;
    let lay = |k: &str| o.get(k).and_then(Value::as_str);
    let (Some(t), Some(m), Some(b)) = (lay("ten"), lay("mime"), lay("base64")) else { return Err(sai()) };
    if t.is_empty() {
        return Err(LoiGoi::ThamSo(format!("{ten}: tên tệp rỗng")));
    }
    let du_lieu = base64::engine::general_purpose::STANDARD
        .decode(b)
        .map_err(|_| LoiGoi::ThamSo(format!("{ten}: base64 của tệp {t} hỏng")))?;
    Ok(Tep { ten: t.to_owned(), mime: m.to_owned(), du_lieu })
}

/// Tham số tệp `p[ten]` (một tệp).
pub fn doc_tep(p: &Value, ten: &str) -> Result<Tep, LoiGoi> {
    mot_tep(p.get(ten).unwrap_or(&Value::Null), ten)
}

/// Rộng × cao của ảnh (đọc phần đầu tệp bằng `imagesize`); không phải ảnh đọc được → `None`.
pub fn kich_thuoc_anh(du_lieu: &[u8]) -> Option<(u32, u32)> {
    let k = imagesize::blob_size(du_lieu).ok()?;
    Some((u32::try_from(k.width).ok()?, u32::try_from(k.height).ok()?))
}

/// `settings.features.sharefile` của phiên.
pub fn sharefile(nc: &NguCanh) -> &Value {
    &nc.settings["features"]["sharefile"]
}

/// Ảnh đại diện, ảnh nhóm, ảnh sản phẩm: `mime` là `image/…`, không quá `max_size_photo` MB, đọc được kích thước.
pub fn kiem_anh(nc: &NguCanh, tep: &Tep) -> Result<(u32, u32), LoiGoi> {
    if !tep.mime.starts_with("image/") {
        return Err(LoiGoi::ThamSo(format!("{} không phải ảnh (mime {})", tep.ten, tep.mime)));
    }
    let toi_da = sharefile(nc)["max_size_photo"].as_f64().unwrap_or(ANH_TOI_DA_MB);
    if tep.du_lieu.len() as f64 > toi_da * 1024.0 * 1024.0 {
        return Err(LoiGoi::ThamSo(format!("Ảnh {} quá {toi_da} MB", tep.ten)));
    }
    kich_thuoc_anh(&tep.du_lieu).ok_or_else(|| LoiGoi::ThamSo(format!("Không đọc được kích thước ảnh {}", tep.ten)))
}

/// `|| 1080` của zca-js cho rộng/cao ảnh.
pub fn hoac_1080(x: u32) -> u32 {
    if x == 0 { 1080 } else { x }
}

/// Phần tệp của FormData.
pub fn phan_tep(ten: &str, ten_tep: &str, mime: &str, du_lieu: Vec<u8>) -> PhanForm {
    PhanForm { ten: ten.to_owned(), gia_tri: GiaTriForm::Tep { ten_tep: ten_tep.to_owned(), mime: mime.to_owned(), du_lieu } }
}

/// `${dich_vu}<duong_dan>` + `zpw_ver`/`zpw_type` + `params` mã hoá (như `utils.makeURL(serviceURL, {params})`).
pub fn url_co_params(mt: &MoiTruong, dv: &str, duong_dan: &str, ts: &Value) -> Result<String, LoiZalo> {
    let co_ban = tao_url(&format!("{}{duong_dan}", dich_vu(mt.nc, dv)?), &[], true, mt.nc);
    Ok(tao_url(&co_ban, &[("params", ma_hoa_tham_so(mt.nc, ts)?)], true, mt.nc))
}

/// POST multipart qua tab rồi xử lý phản hồi như `utils.resolve`.
pub fn goi_multipart(mt: &MoiTruong, url: String, phan: Vec<PhanForm>) -> Result<Value, LoiZalo> {
    goi_va_giai(mt.kenh, mt.tab, mt.nc, &YeuCauHttp { url, method: "POST", body: Some(ThanHttp::Multipart(phan)) }, true)
}

/// `formatTime("%H:%M %d/%m/%Y")` và `getFullTimeFromMillisecond(Date.now())` của zca-js: giờ máy.
pub fn gio_phut_ngay(he: &dyn HeThong) -> String {
    he.bay_gio().format("%H:%M %d/%m/%Y").to_string()
}
