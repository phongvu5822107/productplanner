//! libzproto của Zalo Web trong tab (P5, `syncMessages`): `js/zproto.js`, bản port `sync/zproto.ts` của zca-js @7d514b9
//! cho trình duyệt, chạy trong isolated world AutoZalo của tab `chat.zalo.me`. Khoá riêng (định danh, tạm) và
//! `sessionRecord` không rời tab: Rust chỉ nhận khoá công khai (base64, để đặt vào khung 590) và bản rõ còn nén zstd của
//! từng lô. Giá trị tab trả được kiểm chặt: sai dạng là lỗi, không chuyển tiếp và không đưa vào thông báo lỗi.
use std::sync::LazyLock;
use std::time::Duration;

use base64::engine::general_purpose::STANDARD;
use base64::Engine;
use regex::Regex;
use serde_json::{json, Value};

use super::cdp::KenhChrome;
use super::chrome::TabZalo;
use super::phien::html_trang;
use super::vanchuyen::{chay_trong_tab, doc_trong_tab};

/// Định nghĩa `globalThis.__azZproto` (nap, moLan, khoaTam, giaiLo, dongLan) trong isolated world.
pub const JS_ZPROTO: &str = include_str!("js/zproto.js");
pub const LOI_LIBZPROTO: &str = "libzproto của Zalo Web không còn khớp bản port";
pub const LOI_TAI_LAI_GIUA_CHUNG: &str = "Tab Zalo tải lại giữa lúc đồng bộ, chạy lại";
const LOI_KET_QUA_LA: &str = "libzproto trong tab trả kết quả không đúng dạng";
const LOI_KHONG_DOC_HTML: &str = "Không đọc được HTML của tab Zalo";
/// HTML đang hiện trong tab; trang chưa phải chat.zalo.me (vd. trang lỗi mạng của Chrome) → `null`.
const BIEU_THUC_HTML_DOM: &str =
    r#"(location.origin === "https://chat.zalo.me" ? document.documentElement.outerHTML : null)"#;
const URL_ZALO_WEB: &str = "https://chat.zalo.me/";
/// Hạn mỗi lời gọi (tải script worker và wasm, hay tải một lô); `zproto.js` tự dừng tải ở 55 s.
const HET_GIO: Duration = Duration::from_secs(60);

static WORKER: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"sync-v2-worker\.[0-9a-f]+\.js").unwrap());

/// Tên `sync-v2-worker.<hash>.js` trong HTML của chat.zalo.me (chỗ khớp đầu tiên, như `findWasmUrl` của zca-js).
pub fn ten_worker(html: &str) -> Option<String> {
    WORKER.find(html).map(|m| m.as_str().to_owned())
}

/// `__azZproto.<ham>(<đối số JSON>)`; world chưa có `__azZproto` (mới tạo, vd. tab vừa tải lại) thì chạy `zproto.js`
/// trước.
fn bieu_thuc(ham: &str, doi_so: &[Value]) -> String {
    let doi_so: Vec<String> = doi_so.iter().map(Value::to_string).collect();
    format!(
        "(async () => {{ if (!globalThis.__azZproto) {{\n{JS_ZPROTO}\n}} return await __azZproto.{ham}({}); }})()",
        doi_so.join(", ")
    )
}

/// `{loi}` của tab → thông báo: `mat_lan` (world không còn lần đồng bộ) → tải lại giữa chừng; `khong_khop…` → bản
/// port không khớp kèm chi tiết; lỗi khác giữ nguyên chữ.
fn doi_loi(loi: &str) -> String {
    if loi == "mat_lan" {
        return LOI_TAI_LAI_GIUA_CHUNG.to_owned();
    }
    match loi.strip_prefix("khong_khop") {
        Some(chi_tiet) => match chi_tiet.trim_start_matches(':').trim() {
            "" => LOI_LIBZPROTO.to_owned(),
            chi_tiet => format!("{LOI_LIBZPROTO}: {chi_tiet}"),
        },
        None => loi.to_owned(),
    }
}

/// Chạy `__azZproto.<ham>` trong tab. Nhận đúng `{<khoa>: …}` (không có `khoa`: đúng `{}`) hoặc `{loi: <chuỗi>}`; mọi
/// dạng khác (thừa khoá, sai kiểu) là lỗi. Trang bị huỷ giữa lời gọi (tab tải lại) → `LOI_TAI_LAI_GIUA_CHUNG`.
fn goi(k: &dyn KenhChrome, tab: &TabZalo, ham: &str, doi_so: &[Value], khoa: Option<&str>) -> Result<Value, String> {
    let v = chay_trong_tab(k, tab, &bieu_thuc(ham, doi_so), HET_GIO).map_err(|e| {
        if e.contains("Execution context was destroyed") || e.contains("Inspected target navigated or closed") {
            LOI_TAI_LAI_GIUA_CHUNG.to_owned()
        } else {
            e
        }
    })?;
    let la = || format!("{LOI_KET_QUA_LA} ({ham})");
    let Value::Object(mut m) = v else { return Err(la()) };
    if let (1, Some(Value::String(loi))) = (m.len(), m.get("loi")) {
        return Err(doi_loi(loi));
    }
    match khoa {
        None if m.is_empty() => Ok(Value::Null),
        Some(khoa) if m.len() == 1 => m.remove(khoa).ok_or_else(la),
        _ => Err(la()),
    }
}

/// Khoá công khai: chuỗi base64 khác rỗng.
fn khoa_cong_khai(v: Value, ham: &str) -> Result<String, String> {
    match v {
        Value::String(s) if !s.is_empty() && STANDARD.decode(&s).is_ok() => Ok(s),
        _ => Err(format!("{LOI_KET_QUA_LA} ({ham})")),
    }
}

/// Nơi `tim_worker` thấy tên script worker.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum NguonHtml {
    /// HTML frame chính Chrome còn giữ trong cache (`Page.getResourceContent`).
    Cache,
    /// HTML đang hiện trong tab (`document.documentElement.outerHTML` qua isolated world).
    Dom,
}

/// Tên `sync-v2-worker.<hash>.js` của tab, không tải gì qua mạng: tìm trong HTML frame chính Chrome còn giữ trong cache;
/// không đọc được (Chrome không giữ HTML trả `Cache-Control: no-store`) hay không có tên thì tìm trong HTML đang hiện
/// trong tab. Cả hai không được: không đọc được HTML nào → "Không đọc được HTML của tab Zalo"; có HTML mà không có tên
/// → `LOI_LIBZPROTO`.
pub fn tim_worker(k: &dyn KenhChrome, tab: &TabZalo) -> Result<(String, NguonHtml), String> {
    let cache = html_trang(k, tab);
    if let Some(ten) = cache.as_deref().and_then(ten_worker) {
        return Ok((ten, NguonHtml::Cache));
    }
    let dom = match doc_trong_tab(k, tab, BIEU_THUC_HTML_DOM) {
        Ok(Value::String(html)) => Some(html),
        _ => None,
    };
    if let Some(ten) = dom.as_deref().and_then(ten_worker) {
        return Ok((ten, NguonHtml::Dom));
    }
    if cache.is_none() && dom.is_none() {
        return Err(LOI_KHONG_DOC_HTML.to_owned());
    }
    Err(format!("{LOI_LIBZPROTO}: không thấy sync-v2-worker.<hash>.js trong HTML của chat.zalo.me"))
}

/// Nạp libzproto trong tab (một lần cho mỗi isolated world): tên script worker theo `tim_worker`, phần còn lại như
/// `loadZProto` của zca-js nhưng chạy trong tab.
pub fn nap(k: &dyn KenhChrome, tab: &TabZalo) -> Result<(), String> {
    let (ten, _) = tim_worker(k, tab)?;
    goi(k, tab, "nap", &[json!(format!("{URL_ZALO_WEB}{ten}"))], None).map(|_| ())
}

/// Mở lần đồng bộ `id_lan`: cặp khoá định danh sinh trong tab; trả khoá công khai (base64, `ik` của khung 590).
pub fn mo_lan(k: &dyn KenhChrome, tab: &TabZalo, id_lan: &str) -> Result<String, String> {
    let v = goi(k, tab, "moLan", &[json!(id_lan)], Some("ik"))?;
    khoa_cong_khai(v, "moLan")
}

/// Cặp khoá tạm cho yêu cầu `sync_id` của lần; trả khoá công khai (base64, `ek` của khung 590).
pub fn khoa_tam(k: &dyn KenhChrome, tab: &TabZalo, id_lan: &str, sync_id: &str) -> Result<String, String> {
    let v = goi(k, tab, "khoaTam", &[json!(id_lan), json!(sync_id)], Some("ek"))?;
    khoa_cong_khai(v, "khoaTam")
}

/// Tab tải lô `msg_url` (không cookie) và giải từng khúc: lô metadata (`metadata`) đặt `sessionRecord` của yêu cầu, lô
/// tin dùng `sessionRecord` đó. Trả các bản rõ còn nén zstd.
pub fn giai_lo(
    k: &dyn KenhChrome,
    tab: &TabZalo,
    id_lan: &str,
    sync_id: &str,
    msg_url: &str,
    metadata: bool,
) -> Result<Vec<Vec<u8>>, String> {
    let v = goi(k, tab, "giaiLo", &[json!(id_lan), json!(sync_id), json!(msg_url), json!(metadata)], Some("ban_ro"))?;
    let la = || format!("{LOI_KET_QUA_LA} (giaiLo)");
    let Value::Array(ban_ro) = v else { return Err(la()) };
    ban_ro.iter().map(|b| b.as_str().and_then(|s| STANDARD.decode(s).ok()).ok_or_else(la)).collect()
}

/// Xoá mọi khoá và `sessionRecord` của lần trong tab (xong, lỗi hay huỷ). Lỗi bị bỏ qua: tab tải lại hay đóng thì các
/// khoá đã mất theo world cũ.
pub fn dong_lan(k: &dyn KenhChrome, tab: &TabZalo, id_lan: &str) {
    let _ = goi(k, tab, "dongLan", &[json!(id_lan)], None);
}
