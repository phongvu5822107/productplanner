//! `paths` — gốc là thư mục chứa exe; data/, outputs/, web/ và tài nguyên assets/ nằm dưới gốc.
use std::ffi::OsStr;
use std::path::Path;

use productplanner::paths::{Paths, ho_so_webview2};

fn goc_tam() -> tempfile::TempDir {
    let t = tempfile::tempdir().unwrap();
    std::fs::create_dir_all(t.path().join("web")).unwrap();
    t
}

#[test]
fn duong_dan_mac_dinh() {
    let t = goc_tam();
    let p = Paths::tai(t.path(), None, None);
    assert_eq!(p.data, t.path().join("data"));
    assert_eq!(p.out, t.path().join("outputs"));
    assert_eq!(p.web, t.path().join("web"));
    assert_eq!(p.mau_dat_hang, t.path().join("assets/dat_hang/mau"));
    assert_eq!(p.loi_dan_bom, t.path().join("assets/bom/loi_dan"));
    assert_eq!(p.todolist, t.path().join("..").join("TodoList.txt"));
    assert_eq!(p.db(), t.path().join("data/productplanner.db"));
}

/// `--data` / `--out` đè lên mặc định, phần còn lại vẫn theo gốc.
#[test]
fn data_va_out_tuy_chon() {
    let t = goc_tam();
    let p = Paths::tai(t.path(), Some(t.path().join("ban_sao")), Some(t.path().join("xuat")));
    assert_eq!(p.data, t.path().join("ban_sao"));
    assert_eq!(p.out, t.path().join("xuat"));
    assert_eq!(p.db(), t.path().join("ban_sao/productplanner.db"));
    assert_eq!(p.web, t.path().join("web"));
}

#[test]
fn tu_exe_tim_goc_repo() {
    let p = Paths::tu_exe(None, None);
    assert!(p.root.join("web").is_dir(), "{}", p.root.display());
    assert!(p.root.join("rust").is_dir());
}

/// Tài nguyên app cần lúc chạy có thật dưới gốc repo (nơi build.bat đặt exe): hai mẫu phiếu
/// Đặt hàng, hai lời dặn BOM. Thiếu là Xuất phiếu / Bốc BOM hỏng lúc người dùng bấm.
#[test]
fn tai_nguyen_co_that_duoi_goc() {
    let p = Paths::tai(&std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join(".."), None, None);
    for ten in ["trinh_chieu.xlsx", "trinh_ky.xlsx"] {
        assert!(p.mau_dat_hang.join(ten).is_file(), "thiếu mẫu phiếu {}", p.mau_dat_hang.join(ten).display());
    }
    for ten in ["cham.md", "doc.md"] {
        assert!(p.loi_dan_bom.join(ten).is_file(), "thiếu lời dặn {}", p.loi_dan_bom.join(ten).display());
    }
}

/// Hồ sơ WebView2 (cache HTTP, localStorage) nằm ngoài thư mục tạm: Windows dọn %TEMP% xoá file cache đang dùng, đổi
/// module là trắng trang (spec docs/superpowers/specs/2026-12-30-trang-man-va-thiet-ke-design.md, A1).
#[test]
fn ho_so_webview2_ngoai_thu_muc_tam() {
    let (local, tam) = if cfg!(windows) {
        (r"C:\Users\a\AppData\Local", r"C:\Users\a\AppData\Local\Temp")
    } else {
        ("/home/a/local", "/tmp")
    };
    let tam = Path::new(tam);
    assert_eq!(ho_so_webview2(Some(OsStr::new(local)), tam), Path::new(local).join("ProductPlanner").join("WebView2"));
    // LOCALAPPDATA thiếu, rỗng hay tương đối: về chỗ cũ, app vẫn mở được cửa sổ.
    for hong in [None, Some(""), Some("AppData/Local")] {
        assert_eq!(ho_so_webview2(hong.map(OsStr::new), tam), tam.join("ProductPlanner.WebView2"), "{hong:?}");
    }
}
