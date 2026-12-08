//! Hàm đọc cho tài khoản kinh doanh (zca-js `getQuickMessageList.ts`).
use serde_json::{json, Value};

use super::chung::{dich_vu, goi_ma_hoa};
use super::{LoiGoi, MoiTruong};

/// `getQuickMessageList()`: GET `${quick_message}/api/quickmessage/list`, `{version: 0, lang: 0, imei}`.
pub fn get_quick_message_list(mt: &MoiTruong, _: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/quickmessage/list", dich_vu(mt.nc, "quick_message")?);
    let ts = json!({"version": 0, "lang": 0, "imei": mt.nc.imei});
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}
