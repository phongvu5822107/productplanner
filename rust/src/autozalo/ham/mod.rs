//! Bộ điều phối hàm zca-js đã port: tên hàm → `FnHam`. Hàm có trong danh mục mà chưa port → `ChuaPort`
//! (không tạo lệnh CDP nào). Các hàm Đọc thêm dần ở Task 10–12.
pub mod chung;
pub mod nhom;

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
const BANG: &[(&str, FnHam)] = &[("getAllGroups", nhom::get_all_groups)];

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
