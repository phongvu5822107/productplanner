//! Chạy code trong tab Zalo: `fetch` thật của Chrome trong isolated world AutoZalo (Chrome tự đặt cookie,
//! Origin, Referer, User-Agent). Trước mỗi lần chạy: tab phải đang ở `https://chat.zalo.me` (Target.getTargetInfo),
//! rồi đánh thức tab; biểu thức tự kiểm `location.origin` ngay trước `fetch`, và `fetch` có `AbortSignal.timeout`.
use std::time::Duration;

use serde_json::{json, Value};

use super::cdp::KenhChrome;
use super::chrome::{danh_thuc_tab, trang_thai_tab, TabZalo, TrangThaiTab};

pub const LOI_ROI_TAB: &str = "Tab Zalo không còn ở chat.zalo.me";
pub const LOI_DONG_TAB: &str = "Tab Zalo đã đóng";
/// Tab báo URL chat.zalo.me (`Target.getTargetInfo`) nhưng đang hiện trang lỗi mạng của Chrome (`chrome-error://`).
pub const LOI_TRANG_LOI_MANG: &str =
    "Tab Zalo đang ở trang lỗi mạng của Chrome (không tải được chat.zalo.me): bấm Kết nối để tải lại tab";
/// Nút Kết nối đã tải lại tab đang ở trang lỗi mạng.
pub const LOI_DA_TAI_LAI_TRANG_LOI: &str = "Tab Zalo đang ở trang lỗi mạng của Chrome: đã tải lại tab, app tự nối khi tab tải xong";
/// Tab báo URL chat.zalo.me nhưng trang chưa tải xong (`about:blank`).
pub const LOI_TAB_DANG_TAI: &str = "Tab Zalo đang tải: app tự nối khi tab tải xong";
const TEN_THE_GIOI: &str = "autozalo";
const HET_GIO_LENH: Duration = Duration::from_secs(10);
/// CDP chờ lâu hơn `AbortSignal.timeout` một chút để lỗi hết giờ đến từ trong tab (rõ hơn).
const DU_CDP: Duration = Duration::from_secs(5);

/// Thân yêu cầu: form urlencoded đã dựng sẵn, hoặc multipart (dựng `FormData` trong tab, trình duyệt tự đặt
/// `content-type` có boundary).
#[derive(Debug, Clone, PartialEq)]
pub enum ThanHttp {
    Form(String),
    Multipart(Vec<PhanForm>),
}

#[derive(Debug, Clone, PartialEq)]
pub struct PhanForm {
    pub ten: String,
    pub gia_tri: GiaTriForm,
}

#[derive(Debug, Clone, PartialEq)]
pub enum GiaTriForm {
    Chuoi(String),
    Tep { ten_tep: String, mime: String, du_lieu: Vec<u8> },
}

pub struct YeuCauHttp {
    pub url: String,
    pub method: &'static str,
    pub body: Option<ThanHttp>,
}

#[derive(Debug, Clone, PartialEq)]
pub struct PhanHoiHttp {
    pub status: u16,
    pub text: String,
}

fn kiem_tab(k: &dyn KenhChrome, tab: &TabZalo) -> Result<(), String> {
    match trang_thai_tab(k, tab) {
        TrangThaiTab::DaDangNhap => Ok(()),
        TrangThaiTab::MatTab => Err(LOI_DONG_TAB.into()),
        TrangThaiTab::ChuaDangNhap | TrangThaiTab::KhongPhaiZalo => Err(LOI_ROI_TAB.into()),
    }
}

fn tao_the_gioi(k: &dyn KenhChrome, tab: &TabZalo) -> Result<i64, String> {
    let phien = Some(tab.phien.as_str());
    let _ = k.lenh(phien, "Page.enable", json!({}), HET_GIO_LENH); // như P0: bật Page trước khi tạo world
    let cay = k.lenh(phien, "Page.getFrameTree", json!({}), HET_GIO_LENH)?;
    let khung = cay["frameTree"]["frame"]["id"].as_str().ok_or("Page.getFrameTree: thiếu frame chính")?;
    let kq = k.lenh(phien, "Page.createIsolatedWorld", json!({"frameId": khung, "worldName": TEN_THE_GIOI}), HET_GIO_LENH)?;
    let id = kq["executionContextId"].as_i64().ok_or("Page.createIsolatedWorld: thiếu executionContextId")?;
    k.dat_the_gioi(&tab.phien, Some(id));
    Ok(id)
}

pub(crate) fn mo_ta_ngoai_le(ct: &Value) -> String {
    let mo_ta = ct["exception"]["description"].as_str().or_else(|| ct["text"].as_str()).unwrap_or("lỗi JS");
    format!("Lỗi trong tab Zalo: {}", mo_ta.lines().next().unwrap_or(""))
}

/// `Runtime.evaluate` trong isolated world (nhớ theo kết nối). Context cũ mất (tab tải lại) → tạo lại và chạy
/// lại một lần; lỗi khác (vd. context bị huỷ giữa chừng) thì không chạy lại vì `fetch` có thể đã đi.
fn chay(k: &dyn KenhChrome, tab: &TabZalo, bieu_thuc: &str, het_gio: Duration) -> Result<Value, String> {
    for lan in 0..2 {
        let id = match k.the_gioi(&tab.phien) {
            Some(id) => id,
            None => tao_the_gioi(k, tab)?,
        };
        let params = json!({"expression": bieu_thuc, "contextId": id, "awaitPromise": true, "returnByValue": true});
        match k.lenh(Some(&tab.phien), "Runtime.evaluate", params, het_gio) {
            Ok(kq) => {
                if let Some(ct) = kq.get("exceptionDetails") {
                    return Err(mo_ta_ngoai_le(ct));
                }
                return Ok(kq["result"].get("value").cloned().unwrap_or(Value::Null));
            }
            Err(e) if lan == 0 && e.contains("Cannot find context") => k.dat_the_gioi(&tab.phien, None),
            Err(e) => return Err(e),
        }
    }
    Err("Không tạo được isolated world trong tab Zalo".into())
}

/// Biểu thức chạy trong tab cho một yêu cầu HTTP (công khai để test so khớp nguyên văn).
pub fn bieu_thuc_fetch(yc: &YeuCauHttp, het_gio: Duration) -> String {
    let chuoi = |s: &str| Value::String(s.to_owned()).to_string();
    let body = match &yc.body {
        None => "null".to_owned(),
        Some(ThanHttp::Form(s)) => chuoi(s),
        Some(ThanHttp::Multipart(phan)) => return bieu_thuc_multipart(yc, phan, het_gio),
    };
    format!(
        r#"(async () => {{
  if (location.origin !== "https://chat.zalo.me") return {{ loi_origin: location.origin }};
  const body = {body};
  const r = await fetch({url}, {{ method: {method}, body: body ?? undefined, credentials: "include",
    signal: AbortSignal.timeout({ms}),
    headers: body !== null ? {{ "content-type": "application/x-www-form-urlencoded" }} : {{}} }});
  return {{ status: r.status, text: await r.text() }};
}})()"#,
        url = chuoi(&yc.url),
        method = chuoi(yc.method),
        ms = het_gio.as_millis(),
    )
}

/// Biểu thức `fetch` với thân multipart: mỗi phần tệp là `Blob` (bytes qua base64, đúng `mime`) kèm tên tệp; không đặt
/// `content-type` để trình duyệt tự thêm boundary.
fn bieu_thuc_multipart(yc: &YeuCauHttp, phan: &[PhanForm], het_gio: Duration) -> String {
    use base64::Engine;
    let chuoi = |s: &str| Value::String(s.to_owned()).to_string();
    let them: String = phan
        .iter()
        .map(|p| match &p.gia_tri {
            GiaTriForm::Chuoi(v) => format!("\n  body.append({}, {});", chuoi(&p.ten), chuoi(v)),
            GiaTriForm::Tep { ten_tep, mime, du_lieu } => format!(
                "\n  body.append({}, new Blob([Uint8Array.from(atob({}), (c) => c.charCodeAt(0))], {{ type: {} }}), {});",
                chuoi(&p.ten),
                chuoi(&base64::engine::general_purpose::STANDARD.encode(du_lieu)),
                chuoi(mime),
                chuoi(ten_tep)
            ),
        })
        .collect();
    format!(
        r#"(async () => {{
  if (location.origin !== "https://chat.zalo.me") return {{ loi_origin: location.origin }};
  const body = new FormData();{them}
  const r = await fetch({url}, {{ method: {method}, body, credentials: "include",
    signal: AbortSignal.timeout({ms}) }});
  return {{ status: r.status, text: await r.text() }};
}})()"#,
        url = chuoi(&yc.url),
        method = chuoi(yc.method),
        ms = het_gio.as_millis(),
    )
}

/// Gửi một yêu cầu HTTP bằng `fetch` của tab Zalo; trả status và text thô (chưa giải mã).
pub fn goi_http(k: &dyn KenhChrome, tab: &TabZalo, yc: &YeuCauHttp, het_gio: Duration) -> Result<PhanHoiHttp, String> {
    kiem_tab(k, tab)?;
    let _ = danh_thuc_tab(k, tab); // đánh thức hỏng không làm hỏng lời gọi
    let v = chay(k, tab, &bieu_thuc_fetch(yc, het_gio), het_gio + DU_CDP)?;
    if v.get("loi_origin").is_some() {
        return Err(LOI_ROI_TAB.into());
    }
    let status = v["status"].as_u64().and_then(|s| u16::try_from(s).ok()).ok_or("fetch trong tab: thiếu status")?;
    let text = v["text"].as_str().ok_or("fetch trong tab: thiếu text")?.to_owned();
    Ok(PhanHoiHttp { status, text })
}

/// Biểu thức `HEAD` không cookie (như `utils.request(url, {method: "HEAD"}, raw = true)` của zca-js): trả status và
/// `content-length` (header được phép đọc khác origin).
pub fn bieu_thuc_head(url: &str, het_gio: Duration) -> String {
    format!(
        r#"(async () => {{
  if (location.origin !== "https://chat.zalo.me") return {{ loi_origin: location.origin }};
  const r = await fetch({url}, {{ method: "HEAD", signal: AbortSignal.timeout({ms}) }});
  return {{ status: r.status, content_length: r.headers.get("content-length") }};
}})()"#,
        url = Value::String(url.to_owned()),
        ms = het_gio.as_millis(),
    )
}

/// Dung lượng tệp ở `url` theo `content-length` của `HEAD` chạy trong tab (sendVideo, sendVoice). Lỗi, bị CORS chặn,
/// không 2xx hay không có header → `None` (zca-js để `fileSize` 0).
pub fn kich_thuoc_url(k: &dyn KenhChrome, tab: &TabZalo, url: &str, het_gio: Duration) -> Option<u64> {
    kiem_tab(k, tab).ok()?;
    let v = chay(k, tab, &bieu_thuc_head(url, het_gio), het_gio + DU_CDP).ok()?;
    if !(200..300).contains(&v["status"].as_u64()?) {
        return None;
    }
    v["content_length"].as_str()?.trim().parse().ok()
}

/// Chạy `bieu_thuc` trong isolated world của tab Zalo, chờ tối đa `het_gio`; cùng điều kiện như `goi_http` (kiểm URL
/// tab, đánh thức tab, rồi chạy).
pub(crate) fn chay_trong_tab(k: &dyn KenhChrome, tab: &TabZalo, bieu_thuc: &str, het_gio: Duration) -> Result<Value, String> {
    kiem_tab(k, tab)?;
    let _ = danh_thuc_tab(k, tab); // đánh thức hỏng không làm hỏng lời gọi
    chay(k, tab, bieu_thuc, het_gio)
}

/// Đọc một giá trị trong tab (vd. `localStorage`, `navigator.userAgent`); cùng điều kiện như `goi_http`.
pub fn doc_trong_tab(k: &dyn KenhChrome, tab: &TabZalo, bieu_thuc: &str) -> Result<Value, String> {
    chay_trong_tab(k, tab, bieu_thuc, HET_GIO_LENH)
}

/// Trang đang hiện trong tab theo `location.href`. Khác URL của target: trang lỗi mạng và trang đang tải dở vẫn báo URL
/// `https://chat.zalo.me/` ở `Target.getTargetInfo`.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LoaiTrang {
    Zalo,
    /// Trang lỗi mạng của Chrome (`chrome-error://chromewebdata/`), vd. tab tải lại lúc máy vừa ngủ dậy, chưa có mạng.
    LoiMang,
    /// Tab chưa tải xong (`about:blank`).
    DangTai,
    Khac,
}

pub fn loai_trang(href: &str) -> LoaiTrang {
    if href == "https://chat.zalo.me" || href.starts_with("https://chat.zalo.me/") {
        LoaiTrang::Zalo
    } else if href.starts_with("chrome-error:") {
        LoaiTrang::LoiMang
    } else if href.is_empty() || href == "about:blank" {
        LoaiTrang::DangTai
    } else {
        LoaiTrang::Khac
    }
}

/// Lỗi cho tab có URL chat.zalo.me mà trang đang hiện (`href`) chưa phải chat.zalo.me.
pub fn loi_trang(href: &str) -> String {
    match loai_trang(href) {
        LoaiTrang::LoiMang => LOI_TRANG_LOI_MANG,
        LoaiTrang::DangTai => LOI_TAB_DANG_TAI,
        LoaiTrang::Zalo | LoaiTrang::Khac => LOI_ROI_TAB,
    }
    .into()
}

/// Nút Kết nối hỏi trang đang hiện trong tab: trang lỗi mạng → tải lại tab rồi báo; đang tải dở → báo chờ (vòng nền
/// tự dựng phiên khi tab tải xong). Không hỏi được (tab đóng, chưa đăng nhập…) thì để các bước sau xử lý như cũ.
pub fn kiem_trang_khi_ket_noi(k: &dyn KenhChrome, tab: &TabZalo) -> Result<(), String> {
    let Ok(Value::String(href)) = doc_trong_tab(k, tab, "location.href") else {
        return Ok(());
    };
    match loai_trang(&href) {
        LoaiTrang::LoiMang => {
            k.lenh(Some(&tab.phien), "Page.reload", json!({}), HET_GIO_LENH)?;
            Err(LOI_DA_TAI_LAI_TRANG_LOI.into())
        }
        LoaiTrang::DangTai => Err(LOI_TAB_DANG_TAI.into()),
        LoaiTrang::Zalo | LoaiTrang::Khac => Ok(()),
    }
}
