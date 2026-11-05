//! `server` — port tests/test_server.py (TestServer, TestTailscaleChiTaiMay,
//! TestChiTraLoiChinhApp, TestVongDoi, TestBuildAttachTodo)
//! + `tim_kiem_trong_luc_clone`.
mod common;

use std::sync::Arc;
use std::thread;
use std::time::{Duration, Instant};

use common::http::{get, goi, post};
use common::mau_excel::{Wb, make_workbook, sku, so};
use productplanner::clone::{self, CloneOpts};
use productplanner::he_thong::HeThongThat;
use productplanner::paths::Paths;
use productplanner::server::{self, APP_SIGNATURE, ServerHandle};
use productplanner::{db, ui_settings};
use serde_json::{Value, json};

/// Server trên gốc tạm có web/ thật của repo (để phục vụ index.html + assets).
fn dung(clone_mau: bool) -> (tempfile::TempDir, Arc<ServerHandle>) {
    let t = tempfile::tempdir().unwrap();
    let goc = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../..");
    let mut paths = Paths::tai(t.path(), Some(t.path().join("data")), Some(t.path().join("outputs")));
    paths.web = goc.join("web");
    let h = Arc::new(server::build(0, paths, Arc::new(HeThongThat), false).unwrap());
    let h2 = h.clone();
    thread::spawn(move || server::run(&h2));
    if clone_mau {
        let x = t.path().join("master.xlsx");
        make_workbook(&x, &[sku("ABC-100", &[("Giá List", so(1000.0))]), sku("XYZ-200", &[])], &Wb::default());
        h.app.run_locked(|c| {
            clone::run(c, &HeThongThat, &CloneOpts { source_path: Some(x), trigger: "test".into(), ..Default::default() })
                .unwrap()
        });
    }
    (t, h)
}

// --- TestServer ---------------------------------------------------------------------------

#[test]
fn test_api_chay_duoc_tu_luong_khac() {
    let (_t, h) = dung(true);
    let r = post(h.addr, "meta", &json!({}), &[]);
    assert_eq!(r.ma, 200);
    assert!(r.json()["columns"].as_array().unwrap().len() > 40);
    assert_eq!(r.header("Content-Type"), Some("application/json; charset=utf-8"));
    assert_eq!(r.header("Cache-Control"), Some("no-store"));
    server::stop(&h);
}

#[test]
fn test_nhieu_request_song_song() {
    let (_t, h) = dung(true);
    let addr = h.addr;
    let luong: Vec<_> = (0..12).map(|_| thread::spawn(move || post(addr, "search", &json!({"query": "ABC"}), &[]).ma)).collect();
    for l in luong {
        assert_eq!(l.join().unwrap(), 200);
    }
    server::stop(&h);
}

#[test]
fn test_phuc_vu_file_tinh() {
    let (_t, h) = dung(false);
    let r = get(h.addr, "/", &[]);
    if r.ma == 404 {
        eprintln!("bỏ qua: web/ chưa build");
        return;
    }
    assert_eq!(r.ma, 200);
    let html = r.chu();
    let refs: Vec<String> = regex::Regex::new(r#"(?:src|href)="([^"]+)""#).unwrap().captures_iter(&html)
        .map(|c| c[1].to_string()).filter(|r| !r.starts_with("http") && !r.starts_with("data:")).collect();
    assert!(!refs.is_empty(), "index.html không tham chiếu asset nào");
    for r in refs {
        let path = format!("/{}", r.trim_start_matches(['.', '/']));
        let res = get(h.addr, &path, &[]);
        assert_eq!(res.ma, 200, "{path}");
        assert!(!res.than.is_empty(), "{path}");
    }
    server::stop(&h);
}

#[test]
fn test_chan_duong_dan_ra_ngoai_thu_muc_web() {
    let (_t, h) = dung(false);
    for p in ["/../app/db.py", "/..%2fapp%2fdb.py", "/../../etc/passwd"] {
        assert_eq!(get(h.addr, p, &[]).ma, 404, "{p}");
    }
    server::stop(&h);
}

#[test]
fn test_json_hong_tra_400() {
    let (_t, h) = dung(false);
    let r = goi(h.addr, "POST", "/api/meta", &[("Content-Type", "application/json")], b"{khong-phai-json");
    assert_eq!((r.ma, r.chu()), (400, "{\"error\":\"JSON khong hop le\"}".to_string()));
    server::stop(&h);
}

// --- TestChiTraLoiChinhApp ----------------------------------------------------------------

const TS: [(&str, &str); 6] = [("Host", "may-nha.tail1234.ts.net"), ("Origin", "https://may-nha.tail1234.ts.net"),
    ("Tailscale-User-Login", "phong@example.com"), ("X-Forwarded-For", "100.64.0.2"),
    ("X-Forwarded-Host", "may-nha.tail1234.ts.net"), ("X-Forwarded-Proto", "https")];

fn goi_ct(h: &ServerHandle, ten: &str, header: &[(&str, &str)], payload: Value, ct: Option<&str>) -> (u16, Value) {
    let mut hh: Vec<(&str, &str)> = vec![("Content-Type", ct.unwrap_or(""))];
    hh.extend_from_slice(header);
    let r = goi(h.addr, "POST", &format!("/api/{ten}"), &hh, payload.to_string().as_bytes());
    let v = if r.than.is_empty() { json!({}) } else { r.json() };
    (r.ma, v)
}

fn goi_json(h: &ServerHandle, ten: &str, header: &[(&str, &str)], payload: Value) -> (u16, Value) {
    goi_ct(h, ten, header, payload, Some("application/json"))
}

#[test]
fn test_post_khong_phai_json_bi_chan() {
    let (_t, h) = dung(true);
    for ten in ["meta", "todo_delete", "set_source", "clone_now"] {
        for ct in [Some("text/plain"), Some("application/x-www-form-urlencoded"), None] {
            let (ma, body) = goi_ct(&h, ten, &[], json!({}), ct);
            assert_eq!(ma, 403, "{ten} {ct:?}");
            assert_eq!(body, json!({"error": "Chỉ nhận request từ chính Product Planner."}));
        }
    }
    server::stop(&h);
}

#[test]
fn test_origin_la_bi_chan() {
    let (_t, h) = dung(true);
    for o in ["https://trang-la.example", "null", "http://127.0.0.1.trang-la.example", "https://ts.net.trang-la.example"] {
        assert_eq!(goi_json(&h, "meta", &[("Origin", o)], json!({})).0, 403, "{o}");
    }
    server::stop(&h);
}

#[test]
fn test_host_la_bi_chan_ca_post_lan_get() {
    let (_t, h) = dung(true);
    let lech = format!("127.0.0.1:{}", h.addr.port() + 1);
    let la = format!("trang-la.example:{}", h.addr.port());
    for host in [la.as_str(), "trang-la.example", "ts.net.trang-la.example", lech.as_str()] {
        assert_eq!(goi_json(&h, "meta", &[("Host", host)], json!({})).0, 403, "{host}");
        let g = get(h.addr, "/", &[("Host", host)]);
        assert_eq!(g.ma, 403, "{host}");
        assert_eq!(g.chu(), "Chỉ nhận request từ chính Product Planner.");
    }
    server::stop(&h);
}

#[test]
fn test_vong_doi_cung_qua_lop_chan() {
    let (_t, h) = dung(false);
    assert_eq!(goi_json(&h, "instance", &[("Host", "trang-la.example")], json!({})).0, 403);
    assert_eq!(goi_json(&h, "instance", &[], json!({})), (200, json!({"app": APP_SIGNATURE})));
    server::stop(&h);
}

#[test]
fn test_cua_so_app_va_vite_dev_van_goi_duoc() {
    let (_t, h) = dung(true);
    let goc = format!("http://127.0.0.1:{}", h.addr.port());
    let lh = format!("localhost:{}", h.addr.port());
    for hh in [vec![], vec![("Origin", goc.as_str())], vec![("Origin", "http://localhost:5199")], vec![("Host", lh.as_str())]] {
        assert_eq!(goi_json(&h, "meta", &hh, json!({})).0, 200, "{hh:?}");
    }
    assert_eq!(get(h.addr, "/", &[]).ma != 403, true);
    assert_eq!(goi_ct(&h, "meta", &[], json!({}), Some("application/json; charset=utf-8")).0, 200);
    server::stop(&h);
}

#[test]
fn test_dien_thoai_qua_tailscale_van_tra_cuu_va_dung_viec() {
    let (t, h) = dung(true);
    let x = t.path().join("master.xlsx");
    h.app.run_locked(|c| db::set_setting(c, "source_path", Some(x.to_str().unwrap())).unwrap());
    for ten in ["meta", "search", "todo_list", "clone_now"] {
        assert_eq!(goi_json(&h, ten, &TS, json!({})).0, 200, "{ten}");
    }
    assert_ne!(get(h.addr, "/", &[("Host", "may-nha.tail1234.ts.net")]).ma, 403);
    server::stop(&h);
}

#[test]
fn test_tu_xa_khong_doi_nguon_khong_xuat_khong_mo_explorer() {
    let (_t, h) = dung(true);
    for ten in ["set_source", "export", "open_export"] {
        let (ma, body) = goi_json(&h, ten, &TS, json!({"source_path": "/etc/hostname", "file": "ketqua-260101.xlsx"}));
        assert_eq!(ma, 403, "{ten}");
        assert!(body["error"].as_str().unwrap().contains("máy chạy tool"));
    }
    server::stop(&h);
}

#[test]
fn test_tai_may_van_doi_duoc_nguon() {
    let (t, h) = dung(true);
    let x = t.path().join("master.xlsx").to_str().unwrap().to_string();
    assert_eq!(goi_json(&h, "set_source", &[], json!({"source_path": x})), (200, json!({"source_path": x})));
    server::stop(&h);
}

#[test]
fn test_clone_now_bo_qua_source_path_trong_payload() {
    let (t, h) = dung(true);
    let x = t.path().join("master.xlsx").to_str().unwrap().to_string();
    h.app.run_locked(|c| db::set_setting(c, "source_path", Some(&x)).unwrap());
    let khac = t.path().join("khong-co.xlsx").to_str().unwrap().to_string();
    for hh in [vec![], TS.to_vec()] {
        let (ma, body) = goi_json(&h, "clone_now", &hh, json!({"source_path": khac, "force": true}));
        assert_eq!(ma, 200);
        assert_eq!(body["run"]["source_path"], json!(x));
        assert_eq!(body["run"]["status"], "OK");
    }
    server::stop(&h);
}

// --- TestVongDoi --------------------------------------------------------------------------

#[test]
fn test_instance_tra_chu_ky() {
    let (_t, h) = dung(false);
    assert_eq!(post(h.addr, "instance", &json!({}), &[]).json(), json!({"app": APP_SIGNATURE}));
    server::stop(&h);
}

#[test]
fn test_focus_goi_hook() {
    let (_t, h) = dung(false);
    let dem = Arc::new(std::sync::atomic::AtomicUsize::new(0));
    let d2 = dem.clone();
    server::set_focus_hook(&h.app, Some(Box::new(move || {
        d2.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
        Ok(())
    })));
    assert_eq!(post(h.addr, "focus", &json!({}), &[]).json(), json!({"ok": true}));
    assert_eq!(dem.load(std::sync::atomic::Ordering::SeqCst), 1);
    server::stop(&h);
}

#[test]
fn test_focus_khong_hook_van_ok() {
    let (_t, h) = dung(false);
    assert_eq!(post(h.addr, "focus", &json!({}), &[]).json(), json!({"ok": true}));
    server::stop(&h);
}

#[test]
fn test_focus_hook_loi_tra_ok_false_kem_loi() {
    let (_t, h) = dung(false);
    server::set_focus_hook(&h.app, Some(Box::new(|| Err("cửa sổ đã đóng".into()))));
    assert_eq!(post(h.addr, "focus", &json!({}), &[]).json(), json!({"ok": false, "error": "cửa sổ đã đóng"}));
    server::stop(&h);
}

#[test]
fn test_khong_tai_su_dung_dia_chi_tren_windows() {
    // Windows: std không bật SO_REUSEADDR → bind đè bị từ chối (cơ chế một app). Nơi khác
    // bind lại được ngay sau khi tắt (TIME_WAIT).
    let (_t, h) = dung(false);
    let port = h.addr.port();
    post(h.addr, "instance", &json!({}), &[]);
    server::stop(&h);
    let t2 = tempfile::tempdir().unwrap();
    let lai = server::build(port, Paths::tai(t2.path(), Some(t2.path().join("data")), None), Arc::new(HeThongThat), false);
    assert!(lai.is_ok(), "{:?}", lai.err());
}

#[test]
fn test_build_lan_hai_cung_cong_nem_oserror() {
    let (t, h) = dung(false);
    let r = server::build(h.addr.port(), Paths::tai(t.path(), Some(t.path().join("d2")), None), Arc::new(HeThongThat), false);
    assert!(r.is_err());
    // Bên thua không được tạo DB của nó (Python mở DB trước rồi đóng; bản Rust bind trước).
    server::stop(&h);
}

#[test]
fn test_stop_cho_request_dang_do_xong() {
    let (t, h) = dung(false);
    h.app.dat_cham("ui_settings_set", Duration::from_millis(600));
    let addr = h.addr;
    let l = thread::spawn(move || post(addr, "ui_settings_set", &json!({"values": {"ui.theme": "dark"}}), &[]).ma);
    thread::sleep(Duration::from_millis(150));
    server::stop(&h);
    assert_eq!(l.join().unwrap(), 200);
    let conn = db::open_db(&t.path().join("data/productplanner.db")).unwrap();
    assert_eq!(db::get_setting(&conn, "ui.theme").as_deref(), Some("\"dark\""));
    assert_eq!(ui_settings::read_all(&conn).unwrap()["ui.theme"], "dark");
}

#[test]
fn test_lifecycle_khong_nam_trong_routes_cua_api() {
    let ten: Vec<&str> = productplanner::api::routes().iter().map(|(t, _)| *t).collect();
    assert!(!ten.contains(&"instance") && !ten.contains(&"focus"));
}

#[test]
fn test_stop_khong_treo_vi_keep_alive_ranh() {
    use std::io::{Read, Write};
    let (_t, h) = dung(false);
    let mut sock = std::net::TcpStream::connect(h.addr).unwrap();
    sock.write_all(b"POST /api/instance HTTP/1.1\r\nHost: 127.0.0.1\r\nContent-Type: application/json\r\n\
                     Content-Length: 2\r\n\r\n{}").unwrap();
    let mut buf = [0u8; 4096];
    let _ = sock.read(&mut buf).unwrap(); // đọc phản hồi, KHÔNG đóng socket
    let bd = Instant::now();
    let h2 = h.clone();
    let l = thread::spawn(move || server::stop(&h2));
    let han = Instant::now() + Duration::from_secs(5);
    while !l.is_finished() && Instant::now() < han {
        thread::sleep(Duration::from_millis(20));
    }
    assert!(l.is_finished(), "stop() vẫn treo sau 5s");
    assert!(bd.elapsed() < Duration::from_secs(3));
    drop(sock);
}

// --- TestTailscaleChiTaiMay: ba route Tailscale chặn khi qua `tailscale serve`, chạy NGOÀI
// khoá DB (một lệnh Tailscale vài giây không được làm treo tra cứu) -----------------------------

/// Server với CLI `tailscale` giả có trạng thái: đang nối, chỉ chia sẻ sau `serve --bg`
/// (bản Python vá thẳng ba hàm route).
fn dung_ts() -> (tempfile::TempDir, Arc<ServerHandle>) {
    use productplanner::he_thong::KetQuaLenh;
    let t = tempfile::tempdir().unwrap();
    let he = common::he_thong_gia::HeThongGia::moi();
    let chia_se = std::sync::atomic::AtomicBool::new(false);
    he.dat_tra_loi(move |lenh, _| {
        use std::sync::atomic::Ordering::SeqCst;
        let args: Vec<&str> = lenh[1..].iter().map(String::as_str).collect();
        let out = match args.as_slice() {
            ["status", "--json"] => json!({"BackendState": "Running", "Self": {"DNSName": "may-nha.tail1234.ts.net."}}).to_string(),
            ["serve", "status", "--json"] if chia_se.load(SeqCst) =>
                json!({"Web": {"x:443": {"Handlers": {"/": {"Proxy": "http://127.0.0.1:8760"}}}}}).to_string(),
            ["serve", "status", "--json"] => "{}".into(),
            ["serve", "--bg", "8760"] => {
                chia_se.store(true, SeqCst);
                String::new()
            }
            khac => panic!("lệnh không mong đợi: {khac:?}"),
        };
        Ok(KetQuaLenh { ma: Some(0), stdout: out.into_bytes(), ..Default::default() })
    });
    let paths = Paths::tai(t.path(), Some(t.path().join("data")), None);
    let h = Arc::new(server::build(0, paths, Arc::new(he), false).unwrap());
    let h2 = h.clone();
    thread::spawn(move || server::run(&h2));
    (t, h)
}

#[test]
fn test_tai_may_thi_chay() {
    let (_t, h) = dung_ts();
    let (ma, body) = goi_json(&h, "tailscale_status", &[], json!({}));
    assert_eq!((ma, body["on"].clone()), (200, json!(false)));
    server::stop(&h);
}

#[test]
fn test_qua_tailscale_serve_thi_403() {
    let (_t, h) = dung_ts();
    for hh in [("Tailscale-User-Login", "phong@example.com"), ("X-Forwarded-For", "100.64.0.2")] {
        assert_eq!(goi_json(&h, "tailscale_status", &[hh], json!({})).0, 403, "{hh:?}");
    }
    server::stop(&h);
}

#[test]
fn test_ca_ba_route_deu_chan() {
    let (_t, h) = dung_ts();
    for r in ["tailscale_status", "tailscale_on", "tailscale_off"] {
        assert_eq!(goi_json(&h, r, &[("X-Forwarded-For", "100.64.0.2")], json!({})).0, 403, "{r}");
    }
    server::stop(&h);
}

/// `tailscale serve` giữ Host ts.net và gắn X-Forwarded-Host — chặn cả khi bản Tailscale cũ
/// không gắn header danh tính hay XFF.
#[test]
fn test_host_la_hoac_forwarded_host_thi_403() {
    let (_t, h) = dung_ts();
    for hh in [("Host", "may-nha.tail1234.ts.net"), ("X-Forwarded-Host", "may-nha.tail1234.ts.net")] {
        assert_eq!(goi_json(&h, "tailscale_on", &[hh], json!({})).0, 403, "{hh:?}");
    }
    server::stop(&h);
}

/// CSRF: trang web bất kỳ gửi POST "simple" (text/plain, không preflight) để bật chia sẻ.
#[test]
fn test_trang_web_la_khong_bat_duoc_tu_xa() {
    let (_t, h) = dung_ts();
    assert_eq!(goi_json(&h, "tailscale_on", &[("Origin", "https://trang-la.example")], json!({})).0, 403);
    assert_eq!(goi_ct(&h, "tailscale_on", &[], json!({}), Some("text/plain")).0, 403);
    server::stop(&h);
}

#[test]
fn test_cua_so_app_van_bat_duoc() {
    let (_t, h) = dung_ts();
    let goc = format!("http://127.0.0.1:{}", h.addr.port());
    for o in [goc.as_str(), "http://localhost:5173"] {
        let (ma, body) = goi_json(&h, "tailscale_on", &[("Origin", o)], json!({}));
        assert_eq!(ma, 200, "{o}: {body}");
    }
    server::stop(&h);
}

#[test]
fn test_route_thuong_qua_serve_van_chay() {
    let (_t, h) = dung_ts();
    assert_eq!(goi_json(&h, "meta", &[("Tailscale-User-Login", "phong@example.com")], json!({})).0, 200);
    server::stop(&h);
}

#[test]
fn test_khong_cho_khoa_db() {
    let (_t, h) = dung_ts();
    // Giữ khoá DB trong lúc gọi: route Tailscale mà đòi khoá thì treo tới hết giờ đọc.
    let ma = h.app.run_locked(|_| goi_json(&h, "tailscale_status", &[], json!({})).0);
    assert_eq!(ma, 200);
    server::stop(&h);
}

// --- TestBuildAttachTodo: build() nối todo.db cạnh DB chính; test không đọc TodoList.txt thật

fn todo_dem(h: &ServerHandle, bang: &str) -> i64 {
    h.app.run_locked(|c| c.query_row(&format!("SELECT COUNT(*) FROM todo.{bang}"), [], |r| r.get(0)).unwrap())
}

fn chay(h: ServerHandle) -> Arc<ServerHandle> {
    let h = Arc::new(h);
    let h2 = h.clone();
    thread::spawn(move || server::run(&h2));
    h
}

/// --data (DB tuỳ chọn) → KHÔNG nhập TodoList.txt, kể cả khi file tồn tại.
#[test]
fn test_build_attach_todo_canh_db() {
    let t = tempfile::tempdir().unwrap();
    let mut paths = Paths::tai(t.path(), Some(t.path().join("data")), None);
    paths.todolist = t.path().join("TodoList.txt");
    std::fs::write(&paths.todolist, "-Việc không được nhập | Tiến độ: chưa có\n").unwrap();
    let h = chay(server::build(0, paths, Arc::new(HeThongThat), false).unwrap());
    assert!(h.app.run_locked(productplanner::todo::available));
    assert!(t.path().join("data/todo.db").exists());
    assert_eq!(todo_dem(&h, "tasks"), 0);
    server::stop(&h);
}

/// Cấu hình mặc định (không --data) → nhập TodoList.txt đúng một lần.
#[test]
fn test_build_mac_dinh_nhap_todolist_mot_lan() {
    let t = tempfile::tempdir().unwrap();
    let mut paths = Paths::tai(t.path(), Some(t.path().join("data")), None);
    paths.todolist = t.path().join("TodoList.txt");
    std::fs::write(&paths.todolist, "-Việc một | Tiến độ: chưa có\n-Việc hai | Tiến độ: đã gọi\n").unwrap();
    let h = chay(server::build(0, paths.clone(), Arc::new(HeThongThat), true).unwrap());
    assert_eq!(todo_dem(&h, "tasks"), 2);
    assert_eq!(todo_dem(&h, "task_logs"), 1);
    server::stop(&h);
    let h = chay(server::build(0, paths, Arc::new(HeThongThat), true).unwrap());
    assert_eq!(todo_dem(&h, "tasks"), 2, "nhập lần hai");
    server::stop(&h);
}

#[test]
fn test_build_attach_hong_van_chay() {
    let t = tempfile::tempdir().unwrap();
    std::fs::create_dir_all(t.path().join("data")).unwrap();
    std::fs::write(t.path().join("data/todo.db"), "khong phai sqlite ".repeat(60)).unwrap();
    let h = chay(server::build(0, Paths::tai(t.path(), Some(t.path().join("data")), None), Arc::new(HeThongThat), false).unwrap());
    assert!(!h.app.run_locked(productplanner::todo::available));
    assert!(h.canh_bao.iter().any(|c| c.contains("todo.db")), "{:?}", h.canh_bao);
    assert_eq!(h.app.run_locked(|c| c.query_row("SELECT COUNT(*) FROM products", [], |r| r.get::<_, i64>(0)).unwrap()), 0);
    // Route khung Việc báo lỗi đọc được, phần còn lại vẫn chạy.
    let (ma, body) = goi_json(&h, "todo_list", &[], json!({}));
    assert_eq!(ma, 400);
    assert!(body["error"].as_str().unwrap().contains("todo.db"));
    assert_eq!(goi_json(&h, "meta", &[], json!({})).0, 200);
    server::stop(&h);
}

/// Cổng bận → Err; bên thua cuộc không được đụng todo.db/TodoList.txt (hai instance chạy
/// đua có thể nhập đôi).
#[test]
fn test_cong_ban_khong_attach_va_khong_nhap() {
    let t = tempfile::tempdir().unwrap();
    let chiem = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    let mut paths = Paths::tai(t.path(), Some(t.path().join("data")), None);
    paths.todolist = t.path().join("TodoList.txt");
    std::fs::write(&paths.todolist, "-Việc | Tiến độ: chưa có\n").unwrap();
    assert!(server::build(chiem.local_addr().unwrap().port(), paths, Arc::new(HeThongThat), true).is_err());
    assert!(!t.path().join("data/todo.db").exists());
}

// --- Thêm cho bản Rust -----------------------------------------------------------------------

/// `stop()` đóng DB như `_CONN.close()` của Python: WAL được gộp vào file chính và xoá, nên
/// chép riêng `productplanner.db` sau khi thoát vẫn đủ dữ liệu; route gọi sau đó báo lỗi.
#[test]
fn stop_dong_db_khong_de_lai_wal() {
    let (t, h) = dung(false);
    let wal = t.path().join("data/productplanner.db-wal");
    assert_eq!(post(h.addr, "ui_settings_set", &json!({"values": {"ui.theme": "dark"}}), &[]).ma, 200);
    assert!(wal.exists());
    server::stop(&h);
    assert!(!wal.exists(), "còn -wal sau stop()");
    assert!(!t.path().join("data/productplanner.db-shm").exists());
    let (body, ma) = h.app.goi("meta", &json!({}));
    assert_eq!((ma, body["error"].as_str()), (500, Some("DB đã đóng: server đã dừng")));
    server::stop(&h); // gọi lại không sao
    let conn = rusqlite::Connection::open(t.path().join("data/productplanner.db")).unwrap();
    assert_eq!(db::get_setting(&conn, "ui.theme").as_deref(), Some("\"dark\""));
}

#[test]
fn tim_kiem_trong_luc_clone() {
    let t = tempfile::tempdir().unwrap();
    let x = t.path().join("m.xlsx");
    std::fs::copy(concat!(env!("CARGO_MANIFEST_DIR"), "/../parity/fixtures/master_mau.xlsx"), &x).unwrap();
    let h = Arc::new(server::build(0, Paths::tai(t.path(), Some(t.path().join("data")), None), Arc::new(HeThongThat), false)
        .unwrap());
    let h2 = h.clone();
    thread::spawn(move || server::run(&h2));
    h.app.run_locked(|c| db::set_setting(c, "source_path", Some(x.to_str().unwrap())).unwrap());
    let addr = h.addr;
    let bd = Instant::now();
    let clone = thread::spawn(move || post(addr, "clone_now", &json!({"force": true}), &[]));
    let tim: Vec<_> = (0..20).map(|_| thread::spawn(move || post(addr, "search", &json!({"query": "MCB"}), &[]))).collect();
    let rc = clone.join().unwrap();
    assert_eq!((rc.ma, rc.json()["run"]["status"].clone()), (200, json!("OK")));
    for l in tim {
        let r = l.join().unwrap();
        assert_eq!(r.ma, 200);
        assert!(!r.chu().contains("locked"));
    }
    assert!(bd.elapsed() < Duration::from_secs(5), "{:?}", bd.elapsed());
    server::stop(&h);
}

#[test]
fn phuong_thuc_khac_tra_501_va_post_ngoai_api_404() {
    let (_t, h) = dung(false);
    let r = goi(h.addr, "OPTIONS", "/api/meta", &[], b"");
    assert_eq!(r.ma, 501);
    assert!(r.chu().contains("Unsupported method ('OPTIONS')"));
    let r = goi(h.addr, "POST", "/khac", &[("Content-Type", "application/json")], b"{}");
    assert_eq!((r.ma, r.chu()), (404, "{\"error\":\"khong co\"}".to_string()));
    // Chuỗi truy vấn là một phần tên route (self.path của Python).
    assert_eq!(post(h.addr, "meta?x=1", &json!({}), &[]).json(), json!({"error": "Không có endpoint 'meta?x=1'"}));
    server::stop(&h);
}

/// `stop` ngay lúc `run` vừa khởi động không treo: trước đây lệnh tắt gửi bằng
/// `watch::Sender::send` bị bỏ khi `run` chưa kịp subscribe → `run` chạy mãi, `stop` chờ mãi.
#[test]
fn stop_ngay_luc_run_khoi_dong_khong_treo() {
    // Nhiều luồng cùng lúc để có tải (lần treo gặp khi cả bộ test chạy song song).
    let (tx, rx) = std::sync::mpsc::channel();
    for _ in 0..8 {
        let tx = tx.clone();
        thread::spawn(move || {
            for _ in 0..40 {
                let t = tempfile::tempdir().unwrap();
                let h = Arc::new(server::build(0, Paths::tai(t.path(), Some(t.path().to_path_buf()), None),
                                               Arc::new(HeThongThat), false).unwrap());
                let h2 = h.clone();
                let chay = thread::spawn(move || server::run(&h2));
                server::stop(&h);
                chay.join().unwrap();
            }
            let _ = tx.send(());
        });
    }
    for _ in 0..8 {
        rx.recv_timeout(Duration::from_secs(120)).expect("server::stop treo khi run vừa khởi động");
    }
}
