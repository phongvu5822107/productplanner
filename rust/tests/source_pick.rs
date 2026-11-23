//! Chọn và kiểm file nguồn trước khi người dùng quyết định clone.
mod common;

use std::path::{Path, PathBuf};
use std::sync::{Arc, mpsc};
use std::thread;
use std::time::Duration;

use common::{HeThongGia, LanGoi};
use productplanner::api::AppState;
use productplanner::clone::kiem_nguon;
use productplanner::paths::Paths;
use productplanner::{db, server};
use serde_json::json;

fn fixture(ten: &str) -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/source_pick").join(ten)
}

fn app(t: &Path, file: Option<PathBuf>) -> (Arc<AppState>, Arc<HeThongGia>) {
    let he = Arc::new(HeThongGia::moi());
    *he.tep_chon.lock().unwrap() = file;
    let conn = db::open_db(Path::new(":memory:")).unwrap();
    db::set_setting(&conn, "source_path", Some("cu.xlsx")).unwrap();
    (AppState::moi(Paths::tai(t, None, None), he.clone(), conn), he)
}

fn nguon(app: &AppState) -> Option<String> {
    app.run_locked(|c| db::get_setting(c, "source_path"))
}

#[test]
fn kiem_nguon_file_dung() {
    assert_eq!(kiem_nguon(&fixture("dung.xlsx")), Ok(()));
}

#[test]
fn kiem_nguon_thieu_sheet() {
    assert_eq!(kiem_nguon(&fixture("sai_sheet.xlsx")).unwrap_err(), "File không có sheet 'Master_Data'");
}

#[test]
fn kiem_nguon_thieu_cot() {
    assert_eq!(kiem_nguon(&fixture("thieu_cot.xlsx")).unwrap_err(), "Sheet Master_Data thiếu cột Hãng");
    let t = tempfile::tempdir().unwrap();
    let p = t.path().join("thieu_ca_hai.xlsx");
    let opts = common::mau_excel::Wb { drop_headers: vec!["Model".into(), "Hãng".into()], ..Default::default() };
    common::mau_excel::make_workbook(&p, &[], &opts);
    assert_eq!(kiem_nguon(&p).unwrap_err(), "Sheet Master_Data thiếu cột Model, Hãng");
}

#[test]
fn kiem_nguon_khong_phai_excel() {
    assert!(kiem_nguon(&fixture("khong_phai.xlsx")).unwrap_err().starts_with("Không mở được file: "));
}

#[cfg(windows)]
#[test]
fn kiem_nguon_file_dang_khoa_van_doc_duoc() {
    use std::os::windows::fs::OpenOptionsExt;
    use windows_sys::Win32::Storage::FileSystem::FILE_SHARE_READ;

    let t = tempfile::tempdir().unwrap();
    let p = t.path().join("dang_mo.xlsx");
    std::fs::copy(fixture("dung.xlsx"), &p).unwrap();
    let _excel = std::fs::OpenOptions::new().read(true).write(true).share_mode(FILE_SHARE_READ).open(&p).unwrap();
    assert_eq!(kiem_nguon(&p), Ok(()));
}

#[test]
fn source_pick_huy() {
    let t = tempfile::tempdir().unwrap();
    let (app, he) = app(t.path(), None);
    assert_eq!(app.goi("source_pick", &json!({})), (json!({"path": null}), 200));
    assert_eq!(nguon(&app).as_deref(), Some("cu.xlsx"));
    assert_eq!(he.da_goi(), vec![LanGoi::ChonTep(vec![("Excel".into(), vec!["xlsx".into(), "xlsm".into()])])]);
}

#[test]
fn source_pick_ok() {
    let t = tempfile::tempdir().unwrap();
    let p = fixture("dung.xlsx");
    let (app, _) = app(t.path(), Some(p.clone()));
    assert_eq!(app.goi("source_pick", &json!({})), (json!({"path": p, "ok": true}), 200));
    assert_eq!(nguon(&app).as_deref(), Some("cu.xlsx"));
}

#[test]
fn source_pick_loi_giu_nguon() {
    let t = tempfile::tempdir().unwrap();
    let p = fixture("sai_sheet.xlsx");
    let (app, _) = app(t.path(), Some(p.clone()));
    assert_eq!(app.goi("source_pick", &json!({})),
               (json!({"path": p, "ok": false, "error": "File không có sheet 'Master_Data'"}), 200));
    assert_eq!(nguon(&app).as_deref(), Some("cu.xlsx"));
}

#[test]
fn source_pick_ten_co_dau_va_khoang_trang() {
    let t = tempfile::tempdir().unwrap();
    let d = t.path().join("Dữ liệu");
    std::fs::create_dir(&d).unwrap();
    let p = d.join("Product Master (copy).xlsx");
    std::fs::copy(fixture("dung.xlsx"), &p).unwrap();
    let (app, _) = app(t.path(), Some(p.clone()));
    assert_eq!(app.goi("source_pick", &json!({})), (json!({"path": p, "ok": true}), 200));
}

#[test]
fn source_pick_tu_xa_bi_chan() {
    let t = tempfile::tempdir().unwrap();
    let he = Arc::new(HeThongGia::moi());
    let paths = Paths::tai(t.path(), Some(t.path().join("data")), Some(t.path().join("outputs")));
    let h = Arc::new(server::build(0, paths, he.clone(), false).unwrap());
    let run = h.clone();
    let thread = thread::spawn(move || server::run(&run));
    let res = common::http::post(h.addr, "source_pick", &json!({}), &[("Tailscale-User-Login", "user@example.test")]);
    server::stop(&h);
    thread.join().unwrap();
    assert_eq!(res.ma, 403);
    assert!(!he.da_goi().iter().any(|g| matches!(g, LanGoi::ChonTep(_))));
}

#[test]
fn source_pick_khong_cho_khoa_db() {
    let t = tempfile::tempdir().unwrap();
    let (app, _) = app(t.path(), None);
    let request = app.clone();
    let (tx, rx) = mpsc::channel();
    let result = app.run_locked(|_| {
        thread::spawn(move || { let _ = tx.send(request.goi("source_pick", &json!({}))); });
        rx.recv_timeout(Duration::from_secs(1))
    });
    assert_eq!(result.expect("source_pick đang chờ khoá DB"), (json!({"path": null}), 200));
}

#[test]
fn clone_sau_doi_nguon_doc_file_moi() {
    let t = tempfile::tempdir().unwrap();
    let p = t.path().join("Bản đổi tên.xlsm");
    std::fs::copy(fixture("dung.xlsx"), &p).unwrap();
    let (app, _) = app(t.path(), Some(p.clone()));
    let (picked, code) = app.goi("source_pick", &json!({}));
    assert_eq!((picked["ok"].as_bool(), code), (Some(true), 200));
    assert_eq!(app.goi("set_source", &json!({"source_path": picked["path"]})).1, 200);
    assert_eq!(app.goi("clone_now", &json!({})).0["run"]["status"], "OK");
    let row = app.run_locked(|c| {
        c.query_row("SELECT source_path, status FROM sync_runs", [], |r| Ok((r.get::<_, String>(0)?, r.get::<_, String>(1)?))).unwrap()
    });
    assert_eq!(row, (p.to_str().unwrap().into(), "OK".into()));
}
