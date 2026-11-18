//! `clone_daily` — lệnh `ProductPlanner clone` theo lịch (= scripts/clone_daily.py):
//! mã thoát 0 = OK / không đổi, 1 = cần xem lại, 2 = lỗi; ghi data/clone.log.
mod common;

use std::path::Path;

use common::mau_excel::{Wb, make_workbook, sku};
use productplanner::clone_daily::chay_theo_lich;
use productplanner::db;
use productplanner::he_thong::HeThongThat;
use productplanner::paths::Paths;

struct Goc {
    t: tempfile::TempDir,
    paths: Paths,
}

fn goc() -> Goc {
    let t = tempfile::tempdir().unwrap();
    let paths = Paths::tai(t.path(), Some(t.path().join("data")), None);
    Goc { t, paths }
}

impl Goc {
    fn dat_nguon(&self, p: &Path) {
        let conn = db::open_db(&self.paths.db()).unwrap();
        db::set_setting(&conn, "source_path", Some(p.to_str().unwrap())).unwrap();
    }

    fn log(&self) -> String {
        // Python mở file text với universal newlines; Windows ghi CRLF.
        std::fs::read_to_string(self.paths.data.join("clone.log")).unwrap_or_default().replace("\r\n", "\n")
    }

    fn chay(&self) -> i32 {
        chay_theo_lich(&self.paths, &HeThongThat, None, false)
    }
}

#[test]
fn ma_thoat_0_khi_ok_va_skipped() {
    let g = goc();
    let x = g.t.path().join("m.xlsx");
    make_workbook(&x, &[sku("ABC-100", &[]), sku("XYZ-200", &[])], &Wb::default());
    g.dat_nguon(&x);
    assert_eq!(g.chay(), 0);
    assert_eq!(g.chay(), 0);
    let log = g.log();
    let dong: Vec<&str> = log.lines().collect();
    assert_eq!(dong.len(), 2, "{log}");
    assert!(dong[0].contains("  OK — 2 dòng · 2 mới · 0 sửa · 0 mất · 2 sự kiện · Thiếu cột: weight_box_kg, "), "{}", dong[0]);
    assert!(dong[1].ends_with("  KHÔNG ĐỔI — file Excel giống lần trước"), "{}", dong[1]);
    // "YYYY-MM-DDTHH:MM:SS  …"
    assert_eq!(&dong[0][10..11], "T");
    assert_eq!(&dong[0][19..21], "  ");
}

#[test]
fn ma_thoat_1_khi_needs_review() {
    let g = goc();
    let x = g.t.path().join("m.xlsx");
    make_workbook(&x, &[sku("ABC-100", &[])], &Wb { drop_headers: vec!["Model".into()], ..Default::default() });
    g.dat_nguon(&x);
    assert_eq!(g.chay(), 1);
    assert!(g.log().contains("  CẦN XEM LẠI — Thiếu cột bắt buộc: model. Không ghi gì để tránh mất dữ liệu.\n"), "{}", g.log());
}

#[test]
fn ma_thoat_2_khi_thieu_file_hoac_chua_cau_hinh() {
    let g = goc();
    assert_eq!(g.chay(), 2);
    assert!(g.log().ends_with("  BỎ QUA — chưa cấu hình đường dẫn file Excel\n"), "{}", g.log());
    let khong = g.t.path().join("không có.xlsx");
    g.dat_nguon(&khong);
    assert_eq!(g.chay(), 2);
    assert!(g.log().ends_with(&format!("  LỖI — Không tìm thấy file: {}\n", khong.display())), "{}", g.log());
}

#[test]
fn clone_log_cat_khi_qua_512kb() {
    let g = goc();
    std::fs::create_dir_all(&g.paths.data).unwrap();
    let cu: String = (0..600).map(|k| format!("dong {k:04} {}\n", "x".repeat(1000))).collect();
    assert!(cu.len() > 512 * 1024);
    std::fs::write(g.paths.data.join("clone.log"), &cu).unwrap();
    assert_eq!(g.chay(), 2);
    let log = g.log();
    let dong: Vec<&str> = log.lines().collect();
    assert_eq!(dong.len(), 501);
    assert!(dong[0].starts_with("dong 0100 "), "{}", &dong[0][..20]);
    assert!(dong[500].ends_with("BỎ QUA — chưa cấu hình đường dẫn file Excel"));
    // Dưới ngưỡng thì giữ nguyên, chỉ nối thêm.
    assert_eq!(g.chay(), 2);
    assert_eq!(g.log().lines().count(), 502);
}

#[test]
fn nguon_va_force_tu_dong_lenh() {
    // `clone --nguon <file> --force`: bỏ qua source_path trong settings, clone lại dù file không đổi.
    let g = goc();
    let x = g.t.path().join("m.xlsx");
    make_workbook(&x, &[sku("ABC-100", &[])], &Wb::default());
    assert_eq!(chay_theo_lich(&g.paths, &HeThongThat, Some(&x), false), 0);
    assert_eq!(chay_theo_lich(&g.paths, &HeThongThat, Some(&x), true), 0);
    let log = g.log();
    assert_eq!(log.lines().filter(|l| l.contains("  OK — ")).count(), 2, "{log}");
}
