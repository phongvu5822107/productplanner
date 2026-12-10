//! Khuôn gọi API dùng chung, như `utils.ts` của zca-js: `makeURL` (thêm `zpw_ver`/`zpw_type`), mã hoá form như
//! `URLSearchParams`, `encodeAES` tham số bằng `zpw_enk`, và `handleZaloResponse` (hai lớp `error_code`).
use std::time::Duration;

use serde_json::Value;

use crate::autozalo::cdp::KenhChrome;
use crate::autozalo::chrome::TabZalo;
use crate::autozalo::mahoa::{giai_aes, json_kieu_js, ma_hoa_aes};
use crate::autozalo::phien::NguCanh;
use crate::autozalo::vanchuyen::{goi_http, PhanHoiHttp, ThanHttp, YeuCauHttp};

use super::LoiGoi;

/// Hạn giờ mặc định mỗi lời gọi Zalo.
pub const HET_GIO_GOI: Duration = Duration::from_secs(30);

/// `ThreadType` của zca-js: `User = 0`, `Group = 1`.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LoaiHoiThoai {
    CaNhan,
    Nhom,
}

/// Tham số `ThreadType` (số 0 hay 1, như giao diện gửi); thiếu khoá → `User` như giá trị mặc định của zca-js.
pub fn loai_hoi_thoai(p: &Value, ten: &str) -> Result<LoaiHoiThoai, LoiGoi> {
    match p.get(ten) {
        None => Ok(LoaiHoiThoai::CaNhan),
        Some(v) if v.as_i64() == Some(0) => Ok(LoaiHoiThoai::CaNhan),
        Some(v) if v.as_i64() == Some(1) => Ok(LoaiHoiThoai::Nhom),
        Some(v) => Err(LoiGoi::ThamSo(format!("{ten} phải là 0 (User) hoặc 1 (Group), được {v}"))),
    }
}

#[derive(Debug, Clone, PartialEq)]
pub enum LoiZalo {
    Http(u16),
    Zalo { ma: i64, thong_bao: String },
    GiaiMa,
    Tab(String),
}

fn ma_hoa_mot(s: &str, ra: &mut String) {
    for b in s.bytes() {
        match b {
            b' ' => ra.push('+'),
            b'*' | b'-' | b'.' | b'_' | b'0'..=b'9' | b'A'..=b'Z' | b'a'..=b'z' => ra.push(b as char),
            _ => ra.push_str(&format!("%{b:02X}")),
        }
    }
}

/// application/x-www-form-urlencoded như `URLSearchParams.toString()`: khoảng trắng → `+`, `+` → `%2B`.
pub fn ma_hoa_form(cap: &[(&str, String)]) -> String {
    let mut ra = String::new();
    for (i, (k, v)) in cap.iter().enumerate() {
        if i > 0 {
            ra.push('&');
        }
        ma_hoa_mot(k, &mut ra);
        ra.push('=');
        ma_hoa_mot(v, &mut ra);
    }
    ra
}

fn giai_form_mot(s: &str) -> String {
    let b = s.as_bytes();
    let mut ra = Vec::with_capacity(b.len());
    let mut i = 0;
    while i < b.len() {
        match b[i] {
            b'+' => ra.push(b' '),
            b'%' if b.len() > i + 2 && b[i + 1].is_ascii_hexdigit() && b[i + 2].is_ascii_hexdigit() => {
                let h = |x: u8| (x as char).to_digit(16).unwrap_or(0) as u8;
                ra.push(h(b[i + 1]) * 16 + h(b[i + 2]));
                i += 2;
            }
            x => ra.push(x),
        }
        i += 1;
    }
    String::from_utf8_lossy(&ra).into_owned()
}

/// Như `new URL(base)` + `searchParams.append` + (nếu cần) thêm `zpw_ver`, `zpw_type`: truy vấn cũ được phân
/// tích rồi mã hoá lại như URLSearchParams. `phien_ban` = (api_version, api_type).
pub(crate) fn tao_url_voi(base: &str, tham_so: &[(&str, String)], phien_ban: Option<(i64, i64)>) -> String {
    if tham_so.is_empty() && phien_ban.is_none() {
        return base.to_owned();
    }
    let (than, manh) = match base.split_once('#') {
        Some((t, m)) => (t, Some(m)),
        None => (base, None),
    };
    let (dau, truy_van) = than.split_once('?').unwrap_or((than, ""));
    let mut cap: Vec<(String, String)> = truy_van
        .split('&')
        .filter(|c| !c.is_empty())
        .map(|c| {
            let (k, v) = c.split_once('=').unwrap_or((c, ""));
            (giai_form_mot(k), giai_form_mot(v))
        })
        .collect();
    cap.extend(tham_so.iter().map(|(k, v)| ((*k).to_owned(), v.clone())));
    if let Some((ver, loai)) = phien_ban {
        if !cap.iter().any(|(k, _)| k == "zpw_ver") {
            cap.push(("zpw_ver".into(), ver.to_string()));
        }
        if !cap.iter().any(|(k, _)| k == "zpw_type") {
            cap.push(("zpw_type".into(), loai.to_string()));
        }
    }
    let cap: Vec<(&str, String)> = cap.iter().map(|(k, v)| (k.as_str(), v.clone())).collect();
    let mut ra = dau.to_owned();
    if !cap.is_empty() {
        ra.push('?');
        ra.push_str(&ma_hoa_form(&cap));
    }
    if let Some(m) = manh {
        ra.push('#');
        ra.push_str(m);
    }
    ra
}

/// `makeURL(ctx, base, tham_so, them_phien_ban)` của zca-js.
pub fn tao_url(base: &str, tham_so: &[(&str, String)], them_phien_ban: bool, nc: &NguCanh) -> String {
    tao_url_voi(base, tham_so, them_phien_ban.then_some((nc.api_version, nc.api_type)))
}

/// `zpwServiceMap[khoa][0]`.
pub fn dich_vu(nc: &NguCanh, khoa: &str) -> Result<String, LoiZalo> {
    nc.service_map[khoa][0].as_str().map(str::to_owned).ok_or_else(|| LoiZalo::Zalo {
        ma: -1,
        thong_bao: format!("Phiên không có dịch vụ {khoa} (zpw_service_map_v3)"),
    })
}

/// `error_code != 0` của JS (so lỏng: số 0 hoặc chuỗi "0" là được). Lỗi → (mã, thông báo).
fn kiem_ma_loi(v: &Value) -> Result<(), LoiZalo> {
    let ma = &v["error_code"];
    let la_0 = ma.as_i64() == Some(0) || ma.as_f64() == Some(0.0) || ma.as_str().is_some_and(|s| s.trim() == "0");
    if la_0 {
        return Ok(());
    }
    let so = ma.as_i64().or_else(|| ma.as_str().and_then(|s| s.trim().parse().ok())).unwrap_or(-1);
    Err(LoiZalo::Zalo { ma: so, thong_bao: v["error_message"].as_str().unwrap_or("").to_owned() })
}

/// Một lời gọi API như các hàm của zca-js: URL dịch vụ + `zpw_ver`/`zpw_type`; tham số (nếu có) là
/// `encodeAES(zpw_enk, JSON.stringify(tham_so))`, GET thì thêm `params=` vào URL, cách khác thì gửi form
/// `params=…`; kết quả kiểm `error_code` lớp ngoài, giải mã (nếu `giai_ma_ket_qua`) rồi kiểm lớp trong.
/// Số nguyên trong kết quả giữ chính xác (đổi sang chuỗi ở chỗ trả giao diện/lưu).
pub fn goi_ma_hoa(
    k: &dyn KenhChrome,
    tab: &TabZalo,
    nc: &NguCanh,
    url: &str,
    method: &'static str,
    tham_so: Option<&Value>,
    giai_ma_ket_qua: bool,
) -> Result<Value, LoiZalo> {
    let co_ban = tao_url(url, &[], true, nc);
    let (url_goi, body) = match tham_so {
        None => (co_ban, None),
        Some(p) if method == "GET" => (tao_url(&co_ban, &[("params", ma_hoa_tham_so(nc, p)?)], true, nc), None),
        Some(p) => (co_ban, Some(ThanHttp::Form(ma_hoa_form(&[("params", ma_hoa_tham_so(nc, p)?)])))),
    };
    goi_va_giai(k, tab, nc, &YeuCauHttp { url: url_goi, method, body }, giai_ma_ket_qua)
}

/// Gọi không mã hoá (các bước của `logout` qua tab, R2): body form urlencoded `cap` (không có cặp nào thì không body);
/// trả nguyên phản hồi HTTP, không kiểm mã. Hạn chờ như mọi lời gọi.
pub fn goi_form_tho(
    k: &dyn KenhChrome,
    tab: &TabZalo,
    url: &str,
    method: &'static str,
    cap: &[(&str, String)],
) -> Result<PhanHoiHttp, LoiZalo> {
    let body = (!cap.is_empty()).then(|| ThanHttp::Form(ma_hoa_form(cap)));
    goi_http(k, tab, &YeuCauHttp { url: url.to_owned(), method, body }, HET_GIO_GOI).map_err(LoiZalo::Tab)
}

/// `utils.encodeAES(JSON.stringify(tham_so))`: AES-CBC bằng `zpw_enk`, base64.
pub fn ma_hoa_tham_so(nc: &NguCanh, tham_so: &Value) -> Result<String, LoiZalo> {
    ma_hoa_aes(&nc.zpw_enk, &json_kieu_js(tham_so)).ok_or(LoiZalo::GiaiMa)
}

/// Gửi một yêu cầu đã dựng sẵn (URL, method, body) rồi xử lý phản hồi như `utils.resolve` của zca-js: HTTP 2xx,
/// `error_code` lớp ngoài, giải mã `data` (nếu `giai_ma_ket_qua`) rồi `error_code` lớp trong; trả `data`.
pub fn goi_va_giai(
    k: &dyn KenhChrome,
    tab: &TabZalo,
    nc: &NguCanh,
    yc: &YeuCauHttp,
    giai_ma_ket_qua: bool,
) -> Result<Value, LoiZalo> {
    let ph = goi_http(k, tab, yc, HET_GIO_GOI).map_err(LoiZalo::Tab)?;
    if !(200..300).contains(&ph.status) {
        return Err(LoiZalo::Http(ph.status));
    }
    let ngoai: Value = serde_json::from_str(&ph.text).map_err(|_| LoiZalo::GiaiMa)?;
    kiem_ma_loi(&ngoai)?;
    if !giai_ma_ket_qua {
        return Ok(ngoai["data"].clone());
    }
    let ro = ngoai["data"].as_str().and_then(|d| giai_aes(&nc.zpw_enk, d)).ok_or(LoiZalo::GiaiMa)?;
    let trong: Value = serde_json::from_str(&ro).map_err(|_| LoiZalo::GiaiMa)?;
    kiem_ma_loi(&trong)?;
    Ok(trong["data"].clone())
}
