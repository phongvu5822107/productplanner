//! Hàm đọc bạn bè (zca-js `getAllFriends.ts`).
use serde_json::{json, Value};

use super::chung::{dich_vu, goi_ma_hoa};
use super::{tham_so_hoac, LoiGoi, MoiTruong, ANH_NHO};

/// `getAllFriends(count = 20000, page = 1, avatarSize = 120)`: GET `${profile}/api/social/friend/getfriends`.
pub fn get_all_friends(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let ts = json!({
        "incInvalid": 1,
        "page": tham_so_hoac(p, "page", json!(1)),
        "count": tham_so_hoac(p, "count", json!(20000)),
        "avatar_size": tham_so_hoac(p, "avatarSize", json!(ANH_NHO)),
        "actiontime": 0,
        "imei": mt.nc.imei,
    });
    let url = format!("{}/api/social/friend/getfriends", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&ts), true)?)
}
