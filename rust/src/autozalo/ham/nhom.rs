//! Hàm đọc về nhóm (zca-js src/apis/getAllGroups.ts …).
use serde_json::Value;

use super::chung::{dich_vu, goi_ma_hoa};
use super::{LoiGoi, MoiTruong};

/// `getAllGroups()`: GET `${group_poll}/api/group/getlg/v4` (chỉ zpw_ver/zpw_type), kết quả giải mã.
pub fn get_all_groups(mt: &MoiTruong, _tham_so: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/group/getlg/v4", dich_vu(mt.nc, "group_poll")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", None, true)?)
}
