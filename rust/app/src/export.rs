//! Xuất kết quả tra cứu ra file .xlsx trong outputs/ — port `app/export.py`.
//! (Task 4 mới có phần đặt tên file dùng chung; phần còn lại ở Task 11.)
use std::path::Path;
use std::sync::LazyLock;

use regex::Regex;

pub const MAX_TRUNG: u32 = 999;

/// Mẫu tên file được phép mở. Không chứa "/", "\", ".." hay ":" — mọi phép vượt thư
/// mục chết ngay ở bước so khớp. `\n?\z` = `$` của Python (khớp cả trước dấu xuống
/// dòng cuối chuỗi).
pub static TEN_HOP_LE: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(r"^(ketqua-\d{6}|BOM_[A-Za-z0-9-]{1,40}_\d{6}|DNMH_TrinhChieu_\d{6}|DNMH_TrinhKy_\d{6}|check_ERP_\d{6}|PL_\d{6})(-\d{1,3})?\.xlsx\n?\z").unwrap()
});

/// `_ten_trong`: tên file chưa bị dùng, tạo bằng cờ 'x' nên nguyên tử — hai request
/// cùng lúc không thể cùng ghi một tên (server nhiều luồng).
pub fn ten_trong(out_dir: &Path, hom_nay: chrono::NaiveDate, goc: Option<&str>) -> Result<String, String> {
    std::fs::create_dir_all(out_dir).map_err(|e| format!("{}: {e}", out_dir.display()))?;
    let goc = goc.map(str::to_string).unwrap_or_else(|| format!("ketqua-{}", hom_nay.format("%y%m%d")));
    for i in 1..=MAX_TRUNG {
        let ten = if i == 1 { format!("{goc}.xlsx") } else { format!("{goc}-{i}.xlsx") };
        match std::fs::OpenOptions::new().write(true).create_new(true).open(out_dir.join(&ten)) {
            Ok(_) => return Ok(ten),
            Err(e) if e.kind() == std::io::ErrorKind::AlreadyExists => continue,
            Err(e) => return Err(format!("{}: {e}", out_dir.join(&ten).display())),
        }
    }
    Err(format!("Đã có {MAX_TRUNG} file {goc} trong outputs/"))
}
