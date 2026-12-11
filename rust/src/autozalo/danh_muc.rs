//! Danh mục 173 hàm (174 của zca-js trừ 3 hàm Zalo đã bỏ, R10, cộng 2 hàm listener P5) và 17 sự kiện của zca-js @7d514b9 (`danh_muc.json`, sinh bằng
//! `rust/cong-cu/autozalo/gen_danh_muc.py`): tên, nhãn tiếng Việt, nhóm giao diện, nhóm khoá, endpoint,
//! blob SHA của file nguồn (mốc kiểm tra cập nhật).
use std::sync::OnceLock;

use serde_json::Value;

/// Danh mục, nạp một lần từ `danh_muc.json` nhúng trong exe.
pub fn danh_muc() -> &'static Value {
    static DM: OnceLock<Value> = OnceLock::new();
    DM.get_or_init(|| serde_json::from_str(include_str!("danh_muc.json")).expect("danh_muc.json hỏng"))
}

/// Lỗi khi gọi tên hàm không có trong danh mục: hàm zca-js mà Zalo Web đã bỏ endpoint (R10, `zalo_da_bo`) thì
/// báo lý do; tên lạ thì báo không có trong zca-js.
pub fn loi_khong_co_ham(ten: &str) -> String {
    match danh_muc()["zalo_da_bo"][ten].as_str() {
        Some(ly_do) => format!("Zalo đã bỏ hàm {ten} trên bản web: {ly_do}"),
        None => format!("Không có hàm {ten} trong zca-js 7d514b9"),
    }
}

/// Mục của một hàm theo tên zca-js (`getAllGroups`…).
pub fn tim_ham(ten: &str) -> Option<&'static Value> {
    danh_muc()["ham"].as_array()?.iter().find(|h| h["ten"].as_str() == Some(ten))
}

/// Nhóm khoá (mức B, spec mục "Khoá & giới hạn").
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub enum NhomKhoa {
    Doc,
    Gui,
    Rieng,
    CongKhai,
    PhaHuy,
    Phien,
    NangCao,
    Chrome,
}

impl NhomKhoa {
    pub const TAT_CA: [NhomKhoa; 8] = [NhomKhoa::Doc, NhomKhoa::Gui, NhomKhoa::Rieng, NhomKhoa::CongKhai, NhomKhoa::PhaHuy,
                                       NhomKhoa::Phien, NhomKhoa::NangCao, NhomKhoa::Chrome];

    pub fn tu_chuoi(s: &str) -> Option<NhomKhoa> {
        NhomKhoa::TAT_CA.into_iter().find(|n| n.ma() == s)
    }

    /// Mã trong `danh_muc.json` và cài đặt.
    pub fn ma(self) -> &'static str {
        match self {
            NhomKhoa::Doc => "doc",
            NhomKhoa::Gui => "gui",
            NhomKhoa::Rieng => "rieng",
            NhomKhoa::CongKhai => "cong_khai",
            NhomKhoa::PhaHuy => "pha_huy",
            NhomKhoa::Phien => "phien",
            NhomKhoa::NangCao => "nang_cao",
            NhomKhoa::Chrome => "chrome",
        }
    }

    /// Nhãn hiện trên giao diện và trong lỗi "Đang khoá: <nhóm>".
    pub fn nhan(self) -> &'static str {
        match self {
            NhomKhoa::Doc => "Đọc",
            NhomKhoa::Gui => "Gửi tin/file",
            NhomKhoa::Rieng => "Ghi riêng tư",
            NhomKhoa::CongKhai => "Ghi công khai",
            NhomKhoa::PhaHuy => "Phá huỷ",
            NhomKhoa::Phien => "Phiên",
            NhomKhoa::NangCao => "Nâng cao",
            NhomKhoa::Chrome => "Chrome đảm nhiệm",
        }
    }
}

/// Nhóm khoá của một mục hàm. Mã lạ (danh mục hỏng) coi là Nâng cao: bị khoá, không chạy.
pub fn nhom_khoa(ham: &Value) -> NhomKhoa {
    ham["khoa"].as_str().and_then(NhomKhoa::tu_chuoi).unwrap_or(NhomKhoa::NangCao)
}
