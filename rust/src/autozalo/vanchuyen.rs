//! Chạy code trong tab Zalo: `fetch` thật của Chrome trong isolated world AutoZalo (Chrome tự đặt cookie,
//! Origin, Referer, User-Agent). Trước mỗi lần chạy: tab phải đang ở `https://chat.zalo.me` (Target.getTargetInfo),
//! rồi đánh thức tab; biểu thức tự kiểm `location.origin` ngay trước `fetch`, và `fetch` có `AbortSignal.timeout`.
use std::time::Duration;

use serde_json::{json, Value};

use super::cdp::KenhChrome;
use super::chrome::{danh_thuc_tab, trang_thai_tab, TabZalo, TrangThaiTab};

pub const LOI_ROI_TAB: &str = "Tab Zalo không còn ở chat.zalo.me";
pub const LOI_DONG_TAB: &str = "Tab Zalo đã đóng";
const TEN_THE_GIOI: &str = "autozalo";
const HET_GIO_LENH: Duration = Duration::from_secs(10);
/// CDP chờ lâu hơn `AbortSignal.timeout` một chút để lỗi hết giờ đến từ trong tab (rõ hơn).
const DU_CDP: Duration = Duration::from_secs(5);

pub struct YeuCauHttp {
    pub url: String,
    pub method: &'static str,
    pub body: Option<String>,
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

fn mo_ta_ngoai_le(ct: &Value) -> String {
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
    let body = yc.body.as_deref().map_or("null".to_owned(), chuoi);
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

/// Đọc một giá trị trong tab (vd. `localStorage`, `navigator.userAgent`); cùng điều kiện như `goi_http`.
pub fn doc_trong_tab(k: &dyn KenhChrome, tab: &TabZalo, bieu_thuc: &str) -> Result<Value, String> {
    kiem_tab(k, tab)?;
    let _ = danh_thuc_tab(k, tab);
    chay(k, tab, bieu_thuc, HET_GIO_LENH)
}
