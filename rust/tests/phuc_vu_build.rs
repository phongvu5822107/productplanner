//! Phục vụ file tĩnh của bản build Vite — port tests/test_phuc_vu_build.py (web/ giả trong
//! thư mục tạm, không phụ thuộc đã build hay chưa).
mod common;

use std::sync::Arc;

use common::http::{get, post};
use common::mau_excel::{Wb, make_workbook, sku};
use productplanner::clone::{self, CloneOpts};
use productplanner::he_thong::HeThongThat;
use productplanner::paths::Paths;
use productplanner::server::{self, ServerHandle};
use productplanner::ui_settings;
use serde_json::json;

struct Nen {
    t: tempfile::TempDir,
    h: Arc<ServerHandle>,
}

impl Drop for Nen {
    fn drop(&mut self) {
        server::stop(&self.h);
        let _ = self.t.path();
    }
}

fn web_gia() -> Nen {
    let t = tempfile::tempdir().unwrap();
    let web = t.path().join("web");
    std::fs::create_dir_all(web.join("assets")).unwrap();
    std::fs::create_dir_all(web.join("fonts")).unwrap();
    std::fs::create_dir_all(web.join("bg")).unwrap();
    std::fs::write(web.join("index.html"), "<!doctype html><title>PP</title>").unwrap();
    std::fs::write(web.join("assets/index-a1b2c3.js"), "export const x=1").unwrap();
    std::fs::write(web.join("assets/index-d4e5f6.css"), ":root{--x:1}").unwrap();
    std::fs::write(web.join("fonts/f.woff2"), b"\x00wOF2").unwrap();
    std::fs::write(web.join("bg/sakura.webp"), b"RIFF\x00\x00\x00\x00WEBP").unwrap();
    // Thư mục anh em có tiền tố trùng — bẫy của phép so startswith.
    std::fs::create_dir_all(t.path().join("web-legacy")).unwrap();
    std::fs::write(t.path().join("web-legacy/cu.html"), "cu").unwrap();
    let mut paths = Paths::tai(t.path(), Some(t.path().join("data")), None);
    paths.web = web;
    let h = Arc::new(server::build(0, paths, Arc::new(HeThongThat), false).unwrap());
    let _ = common::chay_server(&h);
    let x = t.path().join("master.xlsx");
    make_workbook(&x, &[sku("ABC-100", &[]), sku("XYZ-200", &[])], &Wb::default());
    h.app.run_locked(|c| {
        clone::run(c, &HeThongThat, &CloneOpts { source_path: Some(x), trigger: "test".into(), ..Default::default() }).unwrap()
    });
    Nen { t, h }
}

// --- MIME -------------------------------------------------------------------------------

#[test]
fn test_js_luon_co_kieu_javascript() {
    let n = web_gia();
    let ct = get(n.h.addr, "/assets/index-a1b2c3.js", &[]).header("Content-Type").unwrap().to_string();
    assert_eq!(ct, "text/javascript; charset=utf-8");
}

#[test]
fn test_css_va_font_dung_kieu() {
    let n = web_gia();
    assert_eq!(get(n.h.addr, "/assets/index-d4e5f6.css", &[]).header("Content-Type"), Some("text/css; charset=utf-8"));
    assert_eq!(get(n.h.addr, "/fonts/f.woff2", &[]).header("Content-Type"), Some("font/woff2"));
}

#[test]
fn test_nen_vuon_hoa_dung_kieu() {
    let n = web_gia();
    assert_eq!(get(n.h.addr, "/bg/sakura.webp", &[]).header("Content-Type"), Some("image/webp"));
}

// --- SPA fallback ------------------------------------------------------------------------

#[test]
fn test_duong_dan_sau_tra_ve_app() {
    let n = web_gia();
    for p in ["/tong-quan", "/tra-cuu/TGM1NE-160L", "/lich-su"] {
        let r = get(n.h.addr, p, &[]);
        assert_eq!(r.ma, 200, "{p}");
        assert!(r.chu().to_lowercase().contains("<!doctype html>"), "{p}");
    }
}

#[test]
fn test_file_thieu_van_404_chu_khong_tra_html() {
    let n = web_gia();
    for p in ["/assets/khong-co.js", "/fonts/thieu.woff2", "/a/b/c.css"] {
        let r = get(n.h.addr, p, &[]);
        assert_eq!((r.ma, r.chu()), (404, "khong tim thay".to_string()), "{p}");
    }
}

#[test]
fn test_get_vao_api_khong_tra_html() {
    let n = web_gia();
    assert_eq!(get(n.h.addr, "/api/meta", &[]).ma, 404);
}

// --- hàng rào thư mục ---------------------------------------------------------------------

#[test]
fn test_khong_voi_sang_duoc_web_legacy() {
    let n = web_gia();
    for p in ["/../web-legacy/cu.html", "/..%2fweb-legacy%2fcu.html"] {
        let r = get(n.h.addr, p, &[]);
        if r.ma == 404 {
            continue;
        }
        assert!(!r.chu().trim().rsplit('>').next().unwrap().contains("cu"), "{p}");
    }
}

#[test]
fn test_chan_duong_dan_ra_ngoai_web() {
    let n = web_gia();
    for p in ["/../../etc/passwd", "/../test.db"] {
        assert_eq!(get(n.h.addr, p, &[]).ma, 404, "{p}");
    }
}

// --- cache -----------------------------------------------------------------------------------

#[test]
fn test_asset_da_bam_ten_duoc_cache_index_thi_khong() {
    let n = web_gia();
    assert_eq!(get(n.h.addr, "/assets/index-a1b2c3.js", &[]).header("Cache-Control"), Some("public, max-age=31536000, immutable"));
    assert_eq!(get(n.h.addr, "/", &[]).header("Cache-Control"), Some("no-store"));
    assert_eq!(get(n.h.addr, "/bg/sakura.webp", &[]).header("Cache-Control"), Some("no-store"));
}

// --- API vẫn sống ----------------------------------------------------------------------------

#[test]
fn test_api_van_hoat_dong_khi_da_doi_web_dir() {
    let n = web_gia();
    assert_eq!(post(n.h.addr, "overview", &json!({}), &[]).json()["totals"]["total"], 2);
}

// --- TestNhungSetting ------------------------------------------------------------------------

fn web_setting() -> Nen {
    let t = tempfile::tempdir().unwrap();
    let web = t.path().join("web");
    std::fs::create_dir_all(web.join("assets")).unwrap();
    std::fs::write(web.join("index.html"), "<!doctype html><head><meta name=\"pp-settings\" content=\"\">\
        <script type=\"module\" src=\"./assets/a.js\"></script></head><body></body>").unwrap();
    std::fs::write(web.join("assets/a.js"), "const m='<meta name=\"pp-settings\">'").unwrap();
    std::fs::write(web.join("trong.html"), "<p>khong marker</p>").unwrap();
    let mut paths = Paths::tai(t.path(), Some(t.path().join("data")), None);
    paths.web = web;
    let h = Arc::new(server::build(0, paths, Arc::new(HeThongThat), false).unwrap());
    let _ = common::chay_server(&h);
    Nen { t, h }
}

#[test]
fn test_index_nhung_setting_hien_co() {
    let n = web_setting();
    n.h.app.run_locked(|c| ui_settings::apply(c, &json!({"ui.theme": "dark", "ui.bgBlur": 4}), false).unwrap());
    let html = get(n.h.addr, "/", &[]).chu();
    assert!(!html.contains("name=\"pp-settings\""));
    assert!(html.contains("<script>window.__ppSettings = {\"ui.bgBlur\": 4, \"ui.theme\": \"dark\"}</script>"), "{html}");
}

/// Hiệu ứng chuyển app (spec 2026-12-18 mục 7): trang tải lúc cửa sổ còn ẩn (khởi động ẩn) thì không chạy hiệu ứng —
/// server báo bằng `__vfxAn` trong `window.__ppSettings`, hiện cửa sổ lần đầu thì thôi báo.
#[test]
fn test_index_bao_cua_so_an_cho_hieu_ung() {
    let n = web_setting();
    n.h.app.vfx_an.store(true, std::sync::atomic::Ordering::SeqCst);
    for duong in ["/", "/flowdeck/", "/autozalo/"] {
        let html = get(n.h.addr, duong, &[]).chu();
        if html.contains("__ppSettings") {
            assert!(html.contains("\"__vfxAn\": true"), "{duong}: {html}");
        }
    }
    n.h.app.vfx_an.store(false, std::sync::atomic::Ordering::SeqCst);
    assert!(!get(n.h.addr, "/", &[]).chu().contains("__vfxAn"));
}

#[test]
fn test_moi_dau_nho_hon_deu_bi_thoat() {
    let mut v = serde_json::Map::new();
    v.insert("ui.theme".into(), json!("</script><img src=x>"));
    assert_eq!(server::nhung_setting_voi("<meta name=\"pp-settings\">", &v),
               "<script>window.__ppSettings = {\"ui.theme\": \"\\u003c/script>\\u003cimg src=x>\"}</script>");
}

#[test]
fn test_index_rong_van_co_object() {
    let n = web_setting();
    n.h.app.run_locked(|c| c.execute("DELETE FROM settings WHERE key LIKE 'ui.%'", []).unwrap());
    assert!(get(n.h.addr, "/index.html", &[]).chu().contains("window.__ppSettings = {}"));
}

#[test]
fn test_file_khac_khong_bi_dung() {
    let n = web_setting();
    assert!(get(n.h.addr, "/assets/a.js", &[]).chu().contains("<meta name=\"pp-settings\">"));
    assert_eq!(get(n.h.addr, "/trong.html", &[]).chu(), "<p>khong marker</p>");
}
