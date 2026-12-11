//! Ngữ cảnh phiên Zalo dựng trong tab, như `loginCookie` của zca-js: imei = `localStorage.z_uuid`, UA của tab,
//! ngôn ngữ "vi", apiType/apiVersion đọc từ bundle tab đã tải (không tải lại qua mạng), rồi
//! `getServerInfo` (trước phiên) → `getLoginInfo` → `getServerInfo` (sau phiên, `sp_mtn`/`bkt` từ `dr_config`).
//! Ngữ cảnh chỉ ở trong bộ nhớ; Debug che imei và `zpw_enk`.
use std::fmt;
use std::time::Duration;

use base64::Engine;
use serde_json::{json, Map, Value};

use super::cdp::KenhChrome;
use super::chrome::TabZalo;
use super::ham::chung::tao_url_voi;
use super::mahoa::{chuoi_kieu_js, giai_phan_hoi, sign_key, MaHoaThamSo};
use super::vanchuyen::{doc_trong_tab, goi_http, loi_trang, YeuCauHttp};
use crate::he_thong::HeThong;

pub const API_TYPE_MAC_DINH: i64 = 30;
pub const API_VERSION_MAC_DINH: i64 = 695;
const URL_SERVER_INFO: &str = "https://wpa.chat.zalo.me/api/login/getServerInfo";
const URL_LOGIN_INFO: &str = "https://wpa.chat.zalo.me/api/login/getLoginInfo";
const HET_GIO_GOI: Duration = Duration::from_secs(30);
const HET_GIO_LENH: Duration = Duration::from_secs(10);
const HET_GIO_TAI_NGUYEN: Duration = Duration::from_secs(60);
/// Đọc imei (`z_uuid`) và UA trong tab. Trang đang hiện chưa phải chat.zalo.me (trang lỗi mạng, tab đang tải dở; URL
/// của target vẫn là chat.zalo.me) thì trả `{trang: location.href}`: localStorage của các trang đó ném SecurityError.
const BIEU_THUC_TAB: &str = r#"(location.origin !== "https://chat.zalo.me" ? { trang: location.href }
  : { z_uuid: localStorage.getItem("z_uuid"), sh_z_uuid: localStorage.getItem("sh_z_uuid"), ua: navigator.userAgent })"#;

#[derive(Clone)]
pub struct NguCanh {
    pub imei: String,
    pub ua: String,
    pub language: String,
    pub api_type: i64,
    pub api_version: i64,
    pub zpw_enk: String,
    pub uid: String,
    pub service_map: Value,
    pub ws: Vec<String>,
    pub settings: Value,
    pub extra_ver: Value,
}

impl fmt::Debug for NguCanh {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("NguCanh")
            .field("imei", &"<ẩn>")
            .field("ua", &self.ua)
            .field("language", &self.language)
            .field("api_type", &self.api_type)
            .field("api_version", &self.api_version)
            .field("zpw_enk", &"<ẩn>")
            .field("uid", &self.uid)
            .field("so_dich_vu", &self.service_map.as_object().map_or(0, Map::len))
            .field("ws", &self.ws)
            .finish_non_exhaustive()
    }
}

/// `z_uuid` (rồi `sh_z_uuid`) khác rỗng; có thể lưu dạng chuỗi JSON.
fn chon_imei(tt: &Value) -> Option<String> {
    let s = [&tt["z_uuid"], &tt["sh_z_uuid"]].into_iter().filter_map(Value::as_str).find(|s| !s.is_empty())?;
    if s.starts_with('"') {
        if let Ok(Value::String(x)) = serde_json::from_str(s) {
            return Some(x);
        }
    }
    Some(s.to_owned())
}

fn la_chu(c: char) -> bool {
    c.is_ascii_alphanumeric() || c == '_'
}

/// Vị trí `i` đứng sau ranh giới từ (`\b` của JS trước một chữ).
fn dau_tu(s: &str, i: usize) -> bool {
    s[..i].chars().next_back().is_none_or(|c| !la_chu(c))
}

/// Dãy chữ số ở đầu `s` (ít nhất một) và phần còn lại.
fn so_dau(s: &str) -> Option<(&str, &str)> {
    let n = s.find(|c: char| !c.is_ascii_digit()).unwrap_or(s.len());
    (n > 0).then(|| s.split_at(n))
}

/// `parseScript` của zca-js (src/apiVersion.ts): `\bapiVersion:(\d+)` và
/// `\bapiType:(?:"embed"===__ZaBUNDLENAME__\?(\d+):(\d+)|(\d+))`. Trả (apiType, apiVersion).
pub fn phan_tich_bundle(script: &str, ten_bundle: &str) -> Option<(i64, i64)> {
    let version = script
        .match_indices("apiVersion:")
        .filter(|(i, _)| dau_tu(script, *i))
        .find_map(|(i, m)| so_dau(&script[i + m.len()..]).map(|(d, _)| d))?;
    let loai = script.match_indices("apiType:").filter(|(i, _)| dau_tu(script, *i)).find_map(|(i, m)| {
        let r = &script[i + m.len()..];
        let nhung = r
            .strip_prefix("\"embed\"===__ZaBUNDLENAME__?")
            .and_then(so_dau)
            .and_then(|(a, r)| Some((a, so_dau(r.strip_prefix(':')?)?.0)));
        match nhung {
            Some((a, b)) => Some(if ten_bundle.eq_ignore_ascii_case("embed") { a } else { b }),
            None => so_dau(r).map(|(d, _)| d),
        }
    })?;
    let (t, v) = (loai.parse::<i64>().ok()?, version.parse::<i64>().ok()?);
    (t > 0 && v > 0).then_some((t, v))
}

/// `__ZaBUNDLENAME__ = '<tên>'` trong HTML trang; không có thì "WEB".
fn ten_bundle(html: &str) -> String {
    for (i, m) in html.match_indices("__ZaBUNDLENAME__") {
        let Some(r) = html[i + m.len()..].trim_start().strip_prefix('=') else { continue };
        let Some(r) = r.trim_start().strip_prefix(['\'', '"']) else { continue };
        let n = r.find(|c: char| !la_chu(c)).unwrap_or(r.len());
        if n > 0 && r[n..].starts_with(['\'', '"']) {
            return r[..n].to_owned();
        }
    }
    "WEB".into()
}

/// Script ở host `zalo-chat-static.*` (zca-js chỉ đọc các script này).
fn la_static(url: &str) -> bool {
    url.strip_prefix("https://")
        .or_else(|| url.strip_prefix("http://"))
        .and_then(|r| r.split(['/', '?', '#']).next())
        .is_some_and(|host| host.starts_with("zalo-chat-static."))
}

/// `/default-embed-render.<hex>.js` ở cuối URL: bundle cấu hình, đọc trước.
fn la_cau_hinh(url: &str) -> bool {
    url.rsplit('/')
        .next()
        .and_then(|t| t.strip_prefix("default-embed-render."))
        .and_then(|t| t.strip_suffix(".js"))
        .is_some_and(|h| !h.is_empty() && h.bytes().all(|b| matches!(b, b'0'..=b'9' | b'a'..=b'f')))
}

fn noi_dung(k: &dyn KenhChrome, tab: &TabZalo, frame_id: &str, url: &str) -> Option<String> {
    let r = k
        .lenh(Some(&tab.phien), "Page.getResourceContent", json!({"frameId": frame_id, "url": url}), HET_GIO_TAI_NGUYEN)
        .ok()?;
    let c = r["content"].as_str()?;
    if r["base64Encoded"].as_bool() == Some(true) {
        let b = base64::engine::general_purpose::STANDARD.decode(c).ok()?;
        Some(String::from_utf8_lossy(&b).into_owned())
    } else {
        Some(c.to_owned())
    }
}

/// Cây tài nguyên tab đã tải (`Page.getResourceTree`; bật Page trước vì `getResourceContent` cần).
fn cay_tai_nguyen(k: &dyn KenhChrome, tab: &TabZalo) -> Option<Value> {
    let phien = Some(tab.phien.as_str());
    let _ = k.lenh(phien, "Page.enable", json!({}), HET_GIO_LENH);
    k.lenh(phien, "Page.getResourceTree", json!({}), HET_GIO_LENH).ok()
}

/// HTML của frame chính trong cây tài nguyên.
fn html_khung_chinh(k: &dyn KenhChrome, tab: &TabZalo, cay: &Value) -> Option<String> {
    let khung = &cay["frameTree"]["frame"];
    noi_dung(k, tab, khung["id"].as_str()?, khung["url"].as_str()?)
}

/// HTML frame chính của tab như tab đã tải (không tải lại qua mạng).
pub(crate) fn html_trang(k: &dyn KenhChrome, tab: &TabZalo) -> Option<String> {
    html_khung_chinh(k, tab, &cay_tai_nguyen(k, tab)?)
}

/// apiType/apiVersion từ bundle tab đã tải (`Page.getResourceTree` + `Page.getResourceContent`, như
/// `fetchApiVersion` của zca-js nhưng không tải lại qua mạng). Không đọc được → 30/695.
pub fn doc_phien_ban_api(k: &dyn KenhChrome, tab: &TabZalo) -> (i64, i64) {
    let mac_dinh = (API_TYPE_MAC_DINH, API_VERSION_MAC_DINH);
    let Some(cay) = cay_tai_nguyen(k, tab) else { return mac_dinh };
    let Some(fid) = cay["frameTree"]["frame"]["id"].as_str() else { return mac_dinh };
    let html = html_khung_chinh(k, tab, &cay).unwrap_or_default();
    let ten = ten_bundle(&html);
    let mut scripts: Vec<&str> = cay["frameTree"]["resources"]
        .as_array()
        .map(|a| a.iter().filter(|r| r["type"] == "Script").filter_map(|r| r["url"].as_str()).filter(|u| la_static(u)).collect())
        .unwrap_or_default();
    scripts.sort_by_key(|u| !la_cau_hinh(u)); // sắp xếp ổn định: bundle cấu hình lên đầu
    scripts
        .into_iter()
        .find_map(|u| noi_dung(k, tab, fid, u).and_then(|nd| phan_tich_bundle(&nd, &ten)))
        .unwrap_or(mac_dinh)
}

/// Phần chung của các lời gọi đăng nhập.
struct ThamSoPhien<'a> {
    imei: &'a str,
    api_type: i64,
    api_version: i64,
}

fn goi_json(k: &dyn KenhChrome, tab: &TabZalo, url: String, ten: &str) -> Result<Value, String> {
    let ph = goi_http(k, tab, &YeuCauHttp { url, method: "GET", body: None }, HET_GIO_GOI)?;
    if !(200..300).contains(&ph.status) {
        return Err(format!("{ten}: HTTP {}", ph.status));
    }
    serde_json::from_str(&ph.text).map_err(|_| format!("{ten}: phản hồi không phải JSON"))
}

/// Ghép tham số (thứ tự chèn) thành cặp chuỗi kiểu `toString()` của JS, thêm `signkey` ký theo `loai_ky`.
fn cap_co_chu_ky<'a>(p: &'a Map<String, Value>, loai_ky: &str) -> Vec<(&'a str, String)> {
    let mut cap: Vec<(&str, String)> = p.iter().map(|(k, v)| (k.as_str(), chuoi_kieu_js(v))).collect();
    cap.push(("signkey", sign_key(loai_ky, p)));
    cap
}

/// `getServerInfo` của zca-js: ký mọi tham số, URL không có `zpw_ver`/`zpw_type`; trả `data`.
fn server_info(k: &dyn KenhChrome, tab: &TabZalo, ts: &ThamSoPhien, sp_mtn: i64, bkt: i64, sau_phien: bool) -> Result<Value, String> {
    let mut p = Map::new();
    p.insert("imei".into(), json!(ts.imei));
    p.insert("type".into(), json!(ts.api_type));
    p.insert("client_version".into(), json!(ts.api_version));
    p.insert("computer_name".into(), json!("Web"));
    p.insert("sp_mtn".into(), json!(sp_mtn));
    p.insert("bkt".into(), json!(bkt));
    if sau_phien {
        p.insert("floatMenuPos".into(), json!("null")); // Zalo Web gửi chuỗi "null" sau khi đăng nhập
    }
    let url = tao_url_voi(URL_SERVER_INFO, &cap_co_chu_ky(&p, "getserverinfo"), None);
    let v = goi_json(k, tab, url, "getServerInfo")?;
    if v["data"].is_null() {
        return Err(format!("getServerInfo: {}", v["error_message"].as_str().unwrap_or("không có data")));
    }
    Ok(v["data"].clone())
}

fn la_truthy(v: &Value) -> bool {
    match v {
        Value::Null => false,
        Value::Bool(b) => *b,
        Value::Number(n) => n.as_f64().is_some_and(|f| f != 0.0),
        Value::String(s) => !s.is_empty(),
        _ => true,
    }
}

/// `serverInfo.setttings || serverInfo.settings` (Zalo đang trả khoá viết sai `setttings`).
fn cai_dat(d: &Value) -> &Value {
    if la_truthy(&d["setttings"]) { &d["setttings"] } else { &d["settings"] }
}

/// `Number(x ?? -1)` cho `sp_mtn`/`bkt`.
fn so_js(v: &Value) -> i64 {
    match v {
        Value::Number(n) => n.as_i64().or_else(|| n.as_f64().map(|f| f as i64)).unwrap_or(-1),
        Value::String(s) => s.trim().parse().unwrap_or(-1),
        Value::Bool(b) => i64::from(*b),
        _ => -1,
    }
}

fn dr_config(d: &Value) -> (i64, i64) {
    let dr = &cai_dat(d)["features"]["dr_config"];
    if !la_truthy(dr) {
        return (-1, -1);
    }
    (so_js(&dr["supportMaintenance"]), so_js(&dr["bucketId"]))
}

struct ThongTinDangNhap {
    zpw_enk: String,
    uid: String,
    service_map: Value,
    ws: Vec<String>,
}

/// `getLoginInfo`: dữ liệu `{computer_name, imei, language, ts}` mã hoá bằng khoá suy từ zcid/zcid_ext.
fn dang_nhap(k: &dyn KenhChrome, tab: &TabZalo, he: &dyn HeThong, ts: &ThamSoPhien, language: &str) -> Result<ThongTinDangNhap, String> {
    let bay_gio = he.epoch_ms();
    let pe = MaHoaThamSo::moi(ts.api_type, ts.imei, bay_gio, &he.ngau_nhien_hex(12))?;
    let mut du_lieu = Map::new();
    du_lieu.insert("computer_name".into(), json!("Web"));
    du_lieu.insert("imei".into(), json!(ts.imei));
    du_lieu.insert("language".into(), json!(language));
    du_lieu.insert("ts".into(), json!(bay_gio));
    let ma = pe.ma_hoa(&Value::Object(du_lieu).to_string()).ok_or("getLoginInfo: mã hoá tham số lỗi")?;
    let mut p = pe.tham_so();
    p.insert("params".into(), json!(ma));
    p.insert("type".into(), json!(ts.api_type));
    p.insert("client_version".into(), json!(ts.api_version));
    let mut cap = cap_co_chu_ky(&p, "getlogininfo");
    cap.push(("nretry", "0".into()));
    let v = goi_json(k, tab, tao_url_voi(URL_LOGIN_INFO, &cap, Some((ts.api_version, ts.api_type))), "getLoginInfo")?;
    let that_bai = || {
        format!("Đăng nhập thất bại: {}", v["error_message"].as_str().filter(|s| !s.is_empty()).unwrap_or("không giải được getLoginInfo"))
    };
    let thong_tin = match v["data"].as_str().and_then(|d| giai_phan_hoi(&pe.khoa, d)) {
        Some(Value::Object(mut o)) => o.remove("data").unwrap_or(Value::Null),
        _ => return Err(that_bai()),
    };
    let zpw_enk = thong_tin["zpw_enk"].as_str().filter(|s| !s.is_empty()).ok_or_else(that_bai)?.to_owned();
    let uid = match &thong_tin["uid"] {
        Value::String(s) => s.clone(),
        Value::Number(n) => n.to_string(),
        _ => return Err(that_bai()),
    };
    let ws = thong_tin["zpw_ws"].as_array().map(|a| a.iter().filter_map(|x| x.as_str().map(str::to_owned)).collect()).unwrap_or_default();
    Ok(ThongTinDangNhap { zpw_enk, uid, service_map: thong_tin["zpw_service_map_v3"].clone(), ws })
}

/// Dựng ngữ cảnh phiên qua tab (thứ tự như zca-js). Lỗi `getServerInfo` trước phiên được bỏ qua (dùng -1/-1).
pub fn dung_ngu_canh(k: &dyn KenhChrome, tab: &TabZalo, he: &dyn HeThong) -> Result<NguCanh, String> {
    let tt = doc_trong_tab(k, tab, BIEU_THUC_TAB)?;
    if let Some(trang) = tt.get("trang").and_then(Value::as_str) {
        return Err(loi_trang(trang));
    }
    let imei = chon_imei(&tt).ok_or("Không đọc được localStorage.z_uuid của tab Zalo")?;
    let ua = tt["ua"].as_str().filter(|s| !s.is_empty()).ok_or("Không đọc được navigator.userAgent của tab Zalo")?.to_owned();
    let language = "vi".to_owned();
    let (api_type, api_version) = doc_phien_ban_api(k, tab);
    let ts = ThamSoPhien { imei: &imei, api_type, api_version };
    let (sp_mtn, bkt) = server_info(k, tab, &ts, -1, -1, false).map(|d| dr_config(&d)).unwrap_or((-1, -1));
    let dn = dang_nhap(k, tab, he, &ts, &language)?;
    let sau = server_info(k, tab, &ts, sp_mtn, bkt, true).map_err(|e| format!("Đăng nhập thất bại: {e}"))?;
    Ok(NguCanh {
        imei,
        ua,
        language,
        api_type,
        api_version,
        zpw_enk: dn.zpw_enk,
        uid: dn.uid,
        service_map: dn.service_map,
        ws: dn.ws,
        settings: cai_dat(&sau).clone(),
        extra_ver: sau["extra_ver"].clone(),
    })
}
