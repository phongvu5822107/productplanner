//! `paths` — còn `rust/.chua-chuyen` thì bản Rust không được mở data/ thật (A1, A3).
use std::path::Path;
use std::process::Command;

use productplanner::paths::{Paths, kiem_mo_data};

fn goc_tam(co_danh_dau: bool) -> tempfile::TempDir {
    let t = tempfile::tempdir().unwrap();
    std::fs::create_dir_all(t.path().join("web")).unwrap();
    if co_danh_dau {
        std::fs::create_dir_all(t.path().join("rust")).unwrap();
        std::fs::write(t.path().join("rust/.chua-chuyen"), "x").unwrap();
    }
    t
}

#[test]
fn tu_choi_data_that_khi_chua_chuyen() {
    let t = goc_tam(true);
    let p = Paths::tai(t.path(), None, None);
    assert!(p.la_data_that());
    assert!(kiem_mo_data(&p).is_err());
    assert!(!t.path().join("data").exists(), "không được tạo data/");

    let khac = t.path().join("ban_sao");
    let p2 = Paths::tai(t.path(), Some(khac.clone()), None);
    assert!(!p2.la_data_that());
    assert!(kiem_mo_data(&p2).is_ok());

    // --data trỏ đúng data/ thật (đường dẫn khác chữ) vẫn bị chặn.
    let p3 = Paths::tai(t.path(), Some(t.path().join("./data")), None);
    assert!(kiem_mo_data(&p3).is_err());

    let t2 = goc_tam(false);
    assert!(kiem_mo_data(&Paths::tai(t2.path(), None, None)).is_ok());
}

#[test]
fn duong_dan_mac_dinh() {
    let t = goc_tam(false);
    let p = Paths::tai(t.path(), None, None);
    assert_eq!(p.data, t.path().join("data"));
    assert_eq!(p.out, t.path().join("outputs"));
    assert_eq!(p.web, t.path().join("web"));
    assert_eq!(p.mau_dat_hang, t.path().join("app/dat_hang/mau"));
    assert_eq!(p.loi_dan_bom, t.path().join("app/bom/loi_dan"));
    assert_eq!(p.todolist, t.path().join("..").join("TodoList.txt"));
    assert_eq!(p.db(), t.path().join("data/productplanner.db"));
}

#[test]
fn tu_exe_tim_goc_repo() {
    let p = Paths::tu_exe(None, None);
    assert!(p.root.join("web").is_dir(), "{}", p.root.display());
    assert!(p.root.join("rust").is_dir());
}

#[test]
fn cli_tu_choi_data_that() {
    let goc = Path::new(env!("CARGO_MANIFEST_DIR")).join("../..");
    let ra = Command::new(env!("CARGO_BIN_EXE_ProductPlanner")).arg("server").current_dir(&goc).output().unwrap();
    assert_eq!(ra.status.code(), Some(2), "{ra:?}");
    assert!(String::from_utf8_lossy(&ra.stderr).contains("chưa được duyệt"), "{}", String::from_utf8_lossy(&ra.stderr));
}
