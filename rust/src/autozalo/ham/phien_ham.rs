//! Hàm phiên không gọi Zalo (zca-js `getOwnId.ts`, `getContext.ts`, `getCookie.ts`): uid; ngữ cảnh phiên đã che
//! `zpw_enk`, `imei`; cookie của chat.zalo.me chỉ tên, miền, hạn dùng — giá trị bỏ ngay khi đọc từ Chrome. P3 Task 10
//! (khoá mặc định): `lostFocus`, `keepAlive`, `custom` ("gọi thô", R1), `logout` (qua tab, R2).
use std::sync::LazyLock;
use std::time::Duration;

use regex::Regex;
use serde_json::{json, Value};

use super::chung::{dich_vu, goi_form_tho, goi_ma_hoa, LoiZalo};
use super::{chuoi_bat_buoc, LoiGoi, MoiTruong};

const CHE: &str = "<che>";
const HET_GIO_LENH: Duration = Duration::from_secs(10);

/// `getOwnId()`: uid của phiên.
pub fn get_own_id(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    Ok(json!(mt.nc.uid))
}

/// `getContext()`: ngữ cảnh phiên, `zpw_enk` và `imei` là `"<che>"`.
pub fn get_context(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let nc = mt.nc;
    Ok(json!({
        "uid": nc.uid, "imei": CHE, "ua": nc.ua, "language": nc.language, "api_type": nc.api_type,
        "api_version": nc.api_version, "zpw_enk": CHE, "service_map": nc.service_map, "ws": nc.ws,
        "settings": nc.settings, "extra_ver": nc.extra_ver,
    }))
}

/// `getCookie()`: cookie của https://chat.zalo.me qua `Network.getCookies`; mỗi cookie chỉ còn `name`, `domain`,
/// `expires`.
pub fn get_cookie(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let v = mt
        .kenh
        .lenh(Some(&mt.tab.phien), "Network.getCookies", json!({"urls": ["https://chat.zalo.me"]}), HET_GIO_LENH)
        .map_err(|e| LoiGoi::Zalo(LoiZalo::Tab(e)))?;
    let ds = v["cookies"].as_array().map_or_else(Vec::new, |a| {
        a.iter().map(|c| json!({"name": c["name"], "domain": c["domain"], "expires": c["expires"]})).collect()
    });
    Ok(Value::Array(ds))
}

// P3 Task 10: phiên & nâng cao (khoá mặc định).

/// `lostFocus()`: POST `${profile}/api/social/profile/changefgtobg`, tham số `{}`.
pub fn lost_focus(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/social/profile/changefgtobg", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&json!({})), true)?)
}

/// `keepAlive()`: GET `${chat}/keepalive`, `{imei}`; kết quả không mã hoá (`resolve(response, undefined, false)`).
pub fn keep_alive(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/keepalive", dich_vu(mt.nc, "chat")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({"imei": mt.nc.imei})), false)?)
}

/// `custom` (R1) — "gọi thô": `service, path, method = "GET", params?` → URL `service map[service][0] + path`;
/// `params` (nếu có) mã hoá như mọi hàm (GET vào URL, POST vào body); kết quả giải mã. `path` phải bắt đầu bằng `/` để
/// yêu cầu luôn tới máy của dịch vụ đó.
pub fn custom(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let dv = chuoi_bat_buoc(p, "service")?;
    let duong_dan = chuoi_bat_buoc(p, "path")?;
    if !duong_dan.starts_with('/') {
        return Err(LoiGoi::ThamSo("path phải bắt đầu bằng \"/\" (đường dẫn trên máy của service)".into()));
    }
    let method = match p.get("method") {
        None | Some(Value::Null) => "GET",
        Some(Value::String(s)) if s == "GET" => "GET",
        Some(Value::String(s)) if s == "POST" => "POST",
        Some(_) => return Err(LoiGoi::ThamSo("method phải là \"GET\" hoặc \"POST\"".into())),
    };
    let ts = match p.get("params") {
        None | Some(Value::Null) => None,
        Some(v @ Value::Object(_)) => Some(v),
        Some(_) => return Err(LoiGoi::ThamSo("params phải là đối tượng JSON".into())),
    };
    if let Some(n) = ts.and_then(so_vuot_2_mu_53) {
        return Err(LoiGoi::ThamSo(format!(
            "params có số {n} vượt 2^53: id phải để trong ngoặc kép (số lớn đã mất chữ số khi nhập)"
        )));
    }
    let url = format!("{}{duong_dan}", dich_vu(mt.nc, &dv)?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, method, ts, true)?)
}

/// Số đầu tiên (tìm sâu) có trị tuyệt đối vượt 2^53 − 1: số nguyên lớn hơn không biểu diễn đúng trong JS, gần như chắc
/// là id gõ thiếu ngoặc kép (trình duyệt đã làm tròn khi đọc JSON). zca-js gửi nguyên; ở đây chặn để không gửi id sai.
fn so_vuot_2_mu_53(v: &Value) -> Option<String> {
    const TOI_DA: f64 = 9_007_199_254_740_991.0;
    match v {
        Value::Number(n) if n.as_f64().is_some_and(|x| x.abs() > TOI_DA) => Some(n.to_string()),
        Value::Array(a) => a.iter().find_map(so_vuot_2_mu_53),
        Value::Object(o) => o.values().find_map(so_vuot_2_mu_53),
        _ => None,
    }
}

const URL_MA_DANG_XUAT: &str = "https://id.zalo.me/jr/logout-token";
const URL_DANG_XUAT: &str = "https://id.zalo.me/account/logout";
/// Regex của zca-js tìm danh sách trang `setsid` trong HTML trang đăng xuất.
static DS_SETSID: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"listSetSidUrls\s*:\s*(\[[^\]]*\])").unwrap());

fn loi_dang_xuat(thong_bao: String) -> LoiGoi {
    LoiGoi::Zalo(LoiZalo::Zalo { ma: -1, thong_bao })
}

fn mo_ta(e: &LoiZalo) -> String {
    match e {
        LoiZalo::Tab(s) => s.clone(),
        khac => format!("{khac:?}"),
    }
}

/// `logout()` (R2): ba bước như zca-js, chạy trong tab Zalo.
/// 1. POST form `continue=https://chat.zalo.me/` tới id.zalo.me/jr/logout-token → `data.token` (hỏng ở đây thì chắc
///    chắn chưa đăng xuất: lỗi ghi rõ).
/// 2. POST form `token` tới id.zalo.me/account/logout → HTML có `listSetSidUrls` (lỗi trong tab ở bước này để nguyên:
///    yêu cầu có thể đã tới Zalo, route thêm "chưa rõ").
/// 3. GET lần lượt từng trang `setsid` (xoá cookie ở từng miền; không đặt `Referer`, phản hồi bỏ qua như zca-js).
///
/// Đã qua bước 2 thì dừng nghe (`mt.nghe`) rồi trả `{status: true}`; trang `setsid` nào không gọi được thì vẫn dừng nghe
/// nhưng báo lỗi kèm các trang đó.
pub fn logout(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    // 1. mã đăng xuất
    let ph = goi_form_tho(mt.kenh, mt.tab, URL_MA_DANG_XUAT, "POST", &[("continue", "https://chat.zalo.me/".into())])
        .map_err(|e| loi_dang_xuat(format!("Không lấy được mã đăng xuất từ id.zalo.me: {}. Chưa đăng xuất", mo_ta(&e))))?;
    if !(200..300).contains(&ph.status) {
        return Err(loi_dang_xuat(format!("Failed to get logout token: HTTP {}", ph.status)));
    }
    let d: Value = serde_json::from_str(&ph.text)
        .map_err(|_| loi_dang_xuat("Phản hồi lấy mã đăng xuất không phải JSON. Chưa đăng xuất".into()))?;
    let ma_dx = d.pointer("/data/token").and_then(Value::as_str).filter(|t| !t.is_empty());
    let ma_dx = match ma_dx {
        Some(t) if d["error_code"].as_f64() == Some(0.0) => t.to_owned(),
        _ => {
            let ma = d["error_code"].as_i64().filter(|&m| m != 0).unwrap_or(-1);
            let thong_bao = d["error_message"].as_str().unwrap_or("Failed to get logout token").to_owned();
            return Err(LoiGoi::Zalo(LoiZalo::Zalo { ma, thong_bao }));
        }
    };
    // 2. đăng xuất
    let ph = goi_form_tho(mt.kenh, mt.tab, URL_DANG_XUAT, "POST", &[("token", ma_dx)])?;
    if !(200..300).contains(&ph.status) {
        return Err(loi_dang_xuat(format!("Failed to logout: HTTP {}", ph.status)));
    }
    let Some(khop) = DS_SETSID.captures(&ph.text) else {
        return Err(loi_dang_xuat("Failed to logout: setsid urls not found".into()));
    };
    let ds: Vec<String> = serde_json::from_str(&khop[1])
        .map_err(|_| loi_dang_xuat("Failed to logout: listSetSidUrls không phải mảng URL".into()))?;
    // 3. xoá cookie ở từng miền
    let hong: Vec<String> = ds
        .iter()
        .filter_map(|url| goi_form_tho(mt.kenh, mt.tab, url, "GET", &[]).err().map(|e| format!("{url} ({})", mo_ta(&e))))
        .collect();
    if let Some(nghe) = mt.nghe {
        nghe.dung_nghe();
    }
    if !hong.is_empty() {
        return Err(loi_dang_xuat(format!("Đã đăng xuất nhưng không gọi được để xoá cookie: {}", hong.join("; "))));
    }
    Ok(json!({"status": true}))
}
