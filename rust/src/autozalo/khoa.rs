//! Khoá mức B: hàm Đọc chạy được; mọi hàm ghi khoá theo nhóm, mở trong Cài đặt bằng cách gõ đúng tên nhóm (cả Gửi
//! tin/file từ R11, 10/12/2026); Phá huỷ còn phải gõ tên hàm cho từng lần gọi. Khoá chặn ở backend, trước khi chạm
//! Chrome.
use serde_json::Value;
use unicode_normalization::UnicodeNormalization;

use super::danh_muc::{nhom_khoa, NhomKhoa};
use super::kho::CaiDat;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LoiKhoa {
    DangKhoa(NhomKhoa),
    CanXacNhanTenHam,
    ChromeDamNhiem,
}

/// `ham` là mục trong danh mục (`danh_muc::tim_ham`); `xac_nhan` là tên hàm người dùng gõ (chỉ cần cho Phá huỷ).
pub fn kiem_khoa(ham: &Value, cd: &CaiDat, xac_nhan: Option<&str>) -> Result<(), LoiKhoa> {
    match nhom_khoa(ham) {
        NhomKhoa::Doc => Ok(()),
        NhomKhoa::Chrome => Err(LoiKhoa::ChromeDamNhiem),
        n if !cd.mo_khoa.contains(&n) => Err(LoiKhoa::DangKhoa(n)),
        NhomKhoa::PhaHuy if xac_nhan.map(str::trim) != ham["ten"].as_str() => Err(LoiKhoa::CanXacNhanTenHam),
        _ => Ok(()),
    }
}

/// Mở khoá một nhóm: `chuoi_xac_nhan` phải đúng tên nhóm (`NhomKhoa::nhan`, ví dụ "Ghi riêng tư"), so theo NFC để bộ
/// gõ kiểu tổ hợp cũng khớp.
pub fn mo_khoa_nhom(cd: &mut CaiDat, nhom: NhomKhoa, chuoi_xac_nhan: &str) -> Result<(), String> {
    match nhom {
        NhomKhoa::Chrome => return Err("Chrome đảm nhiệm: không gọi như hàm".into()),
        NhomKhoa::Doc => return Ok(()),
        _ => {}
    }
    if !chuoi_xac_nhan.trim().nfc().eq(nhom.nhan().nfc()) {
        return Err(format!("Gõ đúng \"{}\" để mở khoá nhóm này", nhom.nhan()));
    }
    cd.mo_khoa.insert(nhom);
    Ok(())
}

pub fn khoa_lai_nhom(cd: &mut CaiDat, nhom: NhomKhoa) {
    cd.mo_khoa.remove(&nhom);
}
