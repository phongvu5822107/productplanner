//! Bộ điều phối hàm zca-js đã port: tên hàm → `FnHam`. Hàm có trong danh mục mà chưa port → `ChuaPort`
//! (không tạo lệnh CDP nào). Hàm Đọc nhóm A (Task 11) đã port; nhóm B thêm ở Task 12.
pub mod ban_be;
pub mod chung;
pub mod ho_so;
pub mod nhom;
pub mod phien_ham;

use serde_json::Value;

use self::chung::LoiZalo;
use super::cdp::KenhChrome;
use super::chrome::TabZalo;
use super::danh_muc::tim_ham;
use super::phien::NguCanh;
use crate::he_thong::HeThong;

pub struct MoiTruong<'a> {
    pub kenh: &'a dyn KenhChrome,
    pub tab: &'a TabZalo,
    pub nc: &'a NguCanh,
    pub he: &'a dyn HeThong,
}

#[derive(Debug, Clone, PartialEq)]
pub enum LoiGoi {
    ThamSo(String),
    Zalo(LoiZalo),
    ChuaPort,
}

impl From<LoiZalo> for LoiGoi {
    fn from(e: LoiZalo) -> Self {
        LoiGoi::Zalo(e)
    }
}

pub type FnHam = fn(&MoiTruong, &Value) -> Result<Value, LoiGoi>;

/// Các hàm đã port.
const BANG: &[(&str, FnHam)] = &[
    ("getOwnId", phien_ham::get_own_id),
    ("getContext", phien_ham::get_context),
    ("getCookie", phien_ham::get_cookie),
    ("fetchAccountInfo", ho_so::fetch_account_info),
    ("getUserInfo", ho_so::get_user_info),
    ("getAllFriends", ban_be::get_all_friends),
    ("getAllGroups", nhom::get_all_groups),
    ("getGroupInfo", nhom::get_group_info),
    ("getGroupMembersInfo", nhom::get_group_members_info),
    ("lastOnline", ho_so::last_online),
];

/// `AvatarSize.Small` của zca-js.
pub(crate) const ANH_NHO: i64 = 120;

/// Tham số `ten` như tham số JS có giá trị mặc định: thiếu khoá (undefined) → `mac_dinh`; có (kể cả `null`) → giữ.
pub(crate) fn tham_so_hoac(p: &Value, ten: &str, mac_dinh: Value) -> Value {
    p.get(ten).cloned().unwrap_or(mac_dinh)
}

/// Id bắt buộc kiểu `string` của zca-js. Chặt hơn zca-js: thiếu, rỗng hay không phải chuỗi (số JSON > 2^53 đã mất
/// chữ số) → lỗi tham số, không gửi yêu cầu Zalo sẽ từ chối.
pub(crate) fn chuoi_bat_buoc(p: &Value, ten: &str) -> Result<String, LoiGoi> {
    match p.get(ten) {
        Some(Value::String(s)) if !s.is_empty() => Ok(s.clone()),
        None | Some(Value::Null) | Some(Value::String(_)) => Err(LoiGoi::ThamSo(format!("Thiếu {ten}"))),
        Some(_) => Err(LoiGoi::ThamSo(format!("{ten} phải là chuỗi"))),
    }
}

/// Id kiểu `string | string[]` của zca-js: một chuỗi thành mảng một phần tử; chặt như `chuoi_bat_buoc` (mảng rỗng,
/// phần tử rỗng hay không phải chuỗi → lỗi tham số).
pub(crate) fn mot_hay_nhieu_chuoi(p: &Value, ten: &str) -> Result<Vec<String>, LoiGoi> {
    let sai = || LoiGoi::ThamSo(format!("{ten} phải là chuỗi hoặc mảng chuỗi khác rỗng"));
    match p.get(ten) {
        Some(Value::Array(a)) if !a.is_empty() => a
            .iter()
            .map(|x| x.as_str().filter(|s| !s.is_empty()).map(str::to_owned).ok_or_else(sai))
            .collect(),
        Some(Value::Array(_)) => Err(sai()),
        _ => chuoi_bat_buoc(p, ten).map(|s| vec![s]),
    }
}

pub fn da_port(ten: &str) -> bool {
    BANG.iter().any(|(t, _)| *t == ten)
}

pub fn goi_ham(mt: &MoiTruong, ten: &str, tham_so: &Value) -> Result<Value, LoiGoi> {
    match BANG.iter().find(|(t, _)| *t == ten) {
        Some((_, f)) => f(mt, tham_so),
        None if tim_ham(ten).is_some() => Err(LoiGoi::ChuaPort),
        None => Err(LoiGoi::ThamSo(format!("Không có hàm {ten} trong zca-js 7d514b9"))),
    }
}
