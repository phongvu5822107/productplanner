//! Hàm phiên không gọi Zalo (zca-js `getOwnId.ts`, `getContext.ts`, `getCookie.ts`): uid; ngữ cảnh phiên đã che
//! `zpw_enk`, `imei`; cookie của chat.zalo.me chỉ tên, miền, hạn dùng — giá trị bỏ ngay khi đọc từ Chrome.
use std::time::Duration;

use serde_json::{json, Value};

use super::chung::LoiZalo;
use super::{LoiGoi, MoiTruong};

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
