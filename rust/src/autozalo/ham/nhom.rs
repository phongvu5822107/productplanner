//! Hàm đọc về nhóm (zca-js `getAllGroups.ts`, `getGroupInfo.ts`, `getGroupMembersInfo.ts`).
use serde_json::{json, Map, Value};

use super::chung::{dich_vu, goi_ma_hoa};
use super::{mot_hay_nhieu_chuoi, LoiGoi, MoiTruong};
use crate::autozalo::mahoa::json_kieu_js;

/// `getAllGroups()`: GET `${group_poll}/api/group/getlg/v4` (chỉ zpw_ver/zpw_type), kết quả giải mã.
pub fn get_all_groups(mt: &MoiTruong, _tham_so: &Value) -> Result<Value, LoiGoi> {
    let url = format!("{}/api/group/getlg/v4", dich_vu(mt.nc, "group_poll")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", None, true)?)
}

/// `getGroupInfo(groupId)`: POST `${group}/api/group/getmg-v2`; `gridVerMap` là chuỗi JSON `{id: 0, …}` (khoá theo
/// thứ tự thuộc tính JS, id trùng gộp một).
pub fn get_group_info(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let mut ban_do = Map::new();
    for id in mot_hay_nhieu_chuoi(p, "groupId")? {
        ban_do.insert(id, json!(0));
    }
    let ts = json!({"gridVerMap": json_kieu_js(&Value::Object(ban_do))});
    let url = format!("{}/api/group/getmg-v2", dich_vu(mt.nc, "group")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "POST", Some(&ts), true)?)
}

/// `getGroupMembersInfo(memberId)`: GET `${profile}/api/social/group/members`; id không tận cùng `_0` thì thêm `_0`.
pub fn get_group_members_info(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let id: Vec<String> = mot_hay_nhieu_chuoi(p, "memberId")?
        .into_iter()
        .map(|i| if i.ends_with("_0") { i } else { format!("{i}_0") })
        .collect();
    let url = format!("{}/api/social/group/members", dich_vu(mt.nc, "profile")?);
    Ok(goi_ma_hoa(mt.kenh, mt.tab, mt.nc, &url, "GET", Some(&json!({"friend_pversion_map": id})), true)?)
}
