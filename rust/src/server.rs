//! HTTP server chạy trên localhost — port `app/server.py` trên axum + tokio.
//!
//! Một Mutex bao kết nối DB (= `_LOCK`) cho mọi lời gọi API — trừ route LOCAL_ONLY, không
//! đụng DB. Chỉ bind 127.0.0.1 và chỉ trả lời request đến từ chính app (Host / Origin /
//! Content-Type): bind 127.0.0.1 không chặn được một trang web lạ trong trình duyệt trên
//! cùng máy (CSRF, DNS rebinding). Cổng CỐ ĐỊNH 8760 (localStorage gắn với origin có cổng).
use std::net::SocketAddr;
use std::path::Path;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Condvar, LazyLock, Mutex};

use axum::Router;
use axum::body::{Body, Bytes};
use axum::extract::{Request, State};
use axum::http::{HeaderMap, Method, StatusCode, header};
use axum::response::Response;
use regex::Regex;
use serde_json::{Map, Value, json};

use crate::api::{self, AppState, FocusHook};
use crate::db;
use crate::he_thong::HeThong;
use crate::paths::{self, Paths};
use crate::py;
use crate::ui_settings;

pub const PORT: u16 = 8760;
/// Chữ ký để desktop phân biệt Product Planner với chương trình lạ chiếm cổng 8760.
pub const APP_SIGNATURE: &str = "productplanner";
pub const KHONG_PHAI_APP: &str = "Chỉ nhận request từ chính Product Planner.";
const CHI_TAI_MAY: &str = "Chỉ dùng được trên máy chạy tool.";
/// Đuôi tên máy mà `tailscale serve` giữ trong Host/Origin khi chuyển tiếp từ điện thoại.
const DUOI_TAILSCALE: &str = ".ts.net";

/// Thẻ trong index.html được thay bằng setting hiện có lúc phục vụ.
static SETTINGS_MARKER: LazyLock<Regex> = LazyLock::new(|| Regex::new(r#"<meta name="pp-settings"[^>]*>"#).unwrap());

/// Kiểu ghi cứng (mimetypes đọc registry Windows và hay trả sai kiểu cho .js → màn hình trắng).
const EXTRA_TYPES: [(&str, &str); 11] = [
    (".js", "text/javascript"), (".mjs", "text/javascript"), (".css", "text/css"), (".json", "application/json"),
    (".map", "application/json"), (".svg", "image/svg+xml"), (".woff2", "font/woff2"), (".woff", "font/woff"),
    (".webp", "image/webp"), (".png", "image/png"), (".ico", "image/x-icon"),
];
/// Phần bảng mặc định của `mimetypes` (Python 3.13) cho các đuôi còn lại hay gặp.
const MIMETYPES: [(&str, &str); 26] = [
    (".html", "text/html"), (".htm", "text/html"), (".txt", "text/plain"), (".xml", "text/xml"), (".csv", "text/csv"),
    (".md", "text/markdown"), (".jpg", "image/jpeg"), (".jpeg", "image/jpeg"), (".gif", "image/gif"),
    (".bmp", "image/bmp"), (".avif", "image/avif"), (".tif", "image/tiff"), (".tiff", "image/tiff"),
    (".pdf", "application/pdf"), (".zip", "application/zip"), (".wasm", "application/wasm"), (".ttf", "font/ttf"),
    (".otf", "font/otf"), (".mp4", "video/mp4"), (".webm", "video/webm"), (".mp3", "audio/mpeg"),
    (".wav", "audio/x-wav"), (".webmanifest", "application/manifest+json"), (".js.map", "application/json"),
    (".xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"), (".gz", "application/gzip"),
];
const TEXTUAL: [&str; 3] = ["application/javascript", "application/json", "image/svg+xml"];

fn la_ten_tailscale(ten: &str) -> bool {
    !ten.is_empty() && ten.ends_with(DUOI_TAILSCALE)
}

/// `urlsplit(origin).hostname`: phần host của netloc, chữ thường; không có "//" → None.
fn hostname(url: &str) -> Option<String> {
    let sau = url.split_once("//")?.1;
    let netloc = sau.split(['/', '?', '#']).next().unwrap_or("");
    let host = netloc.rsplit_once('@').map(|x| x.1).unwrap_or(netloc);
    let ten = if let Some(r) = host.strip_prefix('[') {
        r.split_once(']')?.0
    } else {
        host.split(':').next().unwrap_or("")
    };
    (!ten.is_empty()).then(|| ten.to_lowercase())
}

/// Đặt nội dung thẻ marker bằng setting `values` (mọi `<` → `<`).
pub fn nhung_setting_voi(html: &str, values: &Map<String, Value>) -> String {
    let payload = py::json_dumps_sorted(&Value::Object(values.clone())).replace('<', "\\u003c");
    let tag = format!("<script>window.__ppSettings = {payload}</script>");
    SETTINGS_MARKER.replacen(html, 1, regex::NoExpand(&tag)).into_owned()
}

/// `_nhung_setting`: setting hiện có (đọc dưới khoá DB) vào index.html.
pub fn nhung_setting(app: &AppState, html: &str) -> String {
    let mut values = app.run_locked(|c| ui_settings::read_all(c)).unwrap_or_default();
    // Trang tải lúc cửa sổ còn ẩn (khởi động ẩn): báo để bỏ hiệu ứng chuyển app.
    if app.vfx_an.load(std::sync::atomic::Ordering::SeqCst) {
        values.insert("__vfxAn".into(), Value::Bool(true));
    }
    nhung_setting_voi(html, &values)
}

/// Phần chung giữa các luồng xử lý request.
struct ChungServer {
    app: Arc<AppState>,
    port: u16,
}

pub struct ServerHandle {
    pub addr: SocketAddr,
    pub app: Arc<AppState>,
    /// Câu đã in ra stderr lúc build (todo.db không mở được…) — để test đọc được.
    pub canh_bao: Vec<String>,
    listener: Mutex<Option<std::net::TcpListener>>,
    tat: tokio::sync::watch::Sender<bool>,
    dang_chay: AtomicBool,
    xong: (Mutex<bool>, Condvar),
}

/// `server.build`: mở DB rồi bind 127.0.0.1:port; cổng bận → Err (desktop dò lại xem
/// có phải một Product Planner khác). Bind xong mới nối todo.db (`<data>/todo.db`): bên
/// thua cuộc không đụng todo.db/TodoList.txt. `mac_dinh` = chạy không `--data`: nhập
/// TodoList.txt (`paths.todolist`) một lần; DB tuỳ chọn (test, thử) thì không đọc file đó.
/// Lỗi nối không chặn app — chỉ in ra (và giữ trong `canh_bao`).
pub fn build(port: u16, paths: Paths, he: Arc<dyn HeThong>, mac_dinh: bool) -> Result<ServerHandle, String> {
    let conn = db::open_db(&paths.db()).map_err(|e| e.to_string())?;
    // std không bật SO_REUSEADDR trên Windows (= allow_reuse_address = False: không cho
    // tiến trình thứ hai bind đè 8760); trên Unix có (bind lại ngay sau khi tắt).
    let l = std::net::TcpListener::bind(("127.0.0.1", port)).map_err(|e| format!("OSError: {e}"))?;
    l.set_nonblocking(true).map_err(|e| e.to_string())?;
    let addr = l.local_addr().map_err(|e| e.to_string())?;
    let mut canh_bao = Vec::new();
    let duong = paths.data.join("todo.db");
    let nguon = mac_dinh.then(|| paths.todolist.clone());
    let kq = crate::todo::attach(&conn, &duong, nguon.as_deref());
    if kq.get("ok") != Some(&serde_json::Value::Bool(true)) {
        canh_bao.push(format!("Không mở được todo.db ({}): {}", py::path_str(&duong.to_string_lossy()),
                              kq.get("error").and_then(|v| v.as_str()).unwrap_or_default()));
    } else if let Some(e) = kq.get("import_error").and_then(|v| v.as_str()) {
        canh_bao.push(format!("Không nhập được TodoList.txt vào todo.db: {e}"));
    }
    // bom.db (khung BOM): cùng cách — lỗi chỉ in ra, khung BOM tự báo.
    let duong_bom = paths.data.join("bom.db");
    let kq = crate::bom::kho::attach(&conn, &duong_bom);
    if let Some(e) = kq.get("error").and_then(|v| v.as_str()) {
        canh_bao.push(format!("Không mở được bom.db ({}): {e}", py::path_str(&duong_bom.to_string_lossy())));
    }
    // dat_hang.db (khung Đặt hàng): cùng cách — lỗi chỉ in ra, khung Đặt hàng tự báo.
    let duong_dh = paths.data.join("dat_hang.db");
    let kq = crate::dat_hang::kho::attach(&conn, &duong_dh);
    if let Some(e) = kq.get("error").and_then(|v| v.as_str()) {
        canh_bao.push(format!("Không mở được dat_hang.db ({}): {e}", py::path_str(&duong_dh.to_string_lossy())));
    }
    let duong_flow = paths.data.join("flow.db");
    let kq = crate::flow::store::attach(&conn, &duong_flow);
    if let Some(e) = kq.get("error").and_then(|v| v.as_str()) {
        canh_bao.push(format!("Không mở được flow.db ({}): {e}", py::path_str(&duong_flow.to_string_lossy())));
    }
    // autozalo.db (AutoZalo): cùng cách — lỗi chỉ in ra, AutoZalo tự báo.
    let duong_az = paths.data.join("autozalo.db");
    let kq = crate::autozalo::kho::attach(&conn, &duong_az);
    if let Some(e) = kq.get("error").and_then(|v| v.as_str()) {
        canh_bao.push(format!("Không mở được autozalo.db ({}): {e}", py::path_str(&duong_az.to_string_lossy())));
    } else {
        // Bản 3 (16/12): sao lưu rồi gộp tin trùng cũ, một lần; lỗi thì để lần mở sau thử lại.
        match crate::autozalo::kho::nang_cap_v3(&conn, &paths.data.join("_backup"), chrono::Local::now().naive_local()) {
            Ok(n) if n.da_gop > 0 => eprintln!(
                "AutoZalo: đã gộp {} tin trùng; bản sao: {}",
                n.da_gop,
                n.ban_sao.as_deref().map(|p| p.display().to_string()).unwrap_or_default()
            ),
            Ok(_) => {}
            Err(e) => canh_bao.push(format!("Chưa nâng autozalo.db lên bản 3 (sẽ thử lại lần mở sau): {e}")),
        }
    }
    for c in &canh_bao {
        eprintln!("{c}");
    }
    let app = AppState::moi(paths, he, conn);
    *app.todo_path.lock().unwrap_or_else(|e| e.into_inner()) = Some(duong);
    *app.dh_path.lock().unwrap_or_else(|e| e.into_inner()) = Some(duong_dh);
    *app.bom_path.lock().unwrap_or_else(|e| e.into_inner()) = Some(duong_bom);
    *app.flow_path.lock().unwrap_or_else(|e| e.into_inner()) = Some(duong_flow);
    *app.az_path.lock().unwrap_or_else(|e| e.into_inner()) = Some(duong_az);
    let (tat, _) = tokio::sync::watch::channel(false);
    Ok(ServerHandle {
        addr,
        app,
        canh_bao,
        listener: Mutex::new(Some(l)),
        tat,
        dang_chay: AtomicBool::new(false),
        xong: (Mutex::new(false), Condvar::new()),
    })
}

/// Chặn tới khi `stop` được gọi từ luồng khác.
pub fn run(h: &ServerHandle) {
    // Báo "đang chạy" TRƯỚC khi lấy listener: stop thấy listener đã bị lấy thì luôn chờ run xong.
    h.dang_chay.store(true, Ordering::SeqCst);
    let Some(l) = h.listener.lock().unwrap_or_else(|e| e.into_inner()).take() else {
        let (m, cv) = &h.xong;
        *m.lock().unwrap_or_else(|e| e.into_inner()) = true;
        cv.notify_all();
        return;
    };
    {
        let mut slot=h.app.flow.luong_lich.lock().unwrap_or_else(|e|e.into_inner());
        if !h.app.flow.dung_lich.load(Ordering::SeqCst) {
            let app=h.app.clone();let stop=app.flow.dung_lich.clone();
            *slot=Some(std::thread::spawn(move||crate::flow::scheduler::chay_nen(app,stop)));
        }
    }
    {
        // AutoZalo: nối Chrome Automating nếu đang chạy (không tự mở) để nhận và lưu sự kiện. Test tắt trước khi chạy.
        let az = &h.app.autozalo;
        let mut slot = az.luong.lock().unwrap_or_else(|e| e.into_inner());
        if az.bat() && !az.dung.load(Ordering::SeqCst) && slot.is_none() {
            let (app, dung) = (h.app.clone(), az.dung.clone());
            *slot = std::thread::Builder::new()
                .name("autozalo".into())
                .spawn(move || crate::autozalo::nen::chay_nen(app, dung))
                .map_err(|e| eprintln!("AutoZalo: không tạo được luồng nền: {e}"))
                .ok();
        }
    }
    let chung = Arc::new(ChungServer { app: h.app.clone(), port: h.addr.port() });
    let mut rx = h.tat.subscribe();
    let rt = tokio::runtime::Builder::new_multi_thread().enable_all().build().expect("tokio runtime");
    rt.block_on(async move {
        let Ok(listener) = tokio::net::TcpListener::from_std(l) else { return };
        let router = Router::new().fallback(xu_ly).with_state(chung);
        let _ = axum::serve(listener, router)
            .with_graceful_shutdown(async move {
                let _ = rx.wait_for(|v| *v).await;
            })
            .await;
    });
    drop(rt);
    let (m, cv) = &h.xong;
    *m.lock().unwrap_or_else(|e| e.into_inner()) = true;
    cv.notify_all();
}

/// Dừng nhận request mới, CHỜ request đang dở xong (lần ghi setting cuối lúc cửa sổ đóng
/// không bị cắt ngang), rồi đóng DB. Kết nối keep-alive rảnh không làm treo.
pub fn stop(h: &ServerHandle) {
    h.app.dang_dong.store(true,Ordering::SeqCst);
    h.app.flow.dung_lich.store(true,Ordering::SeqCst);
    if let Some(thread)=h.app.flow.luong_lich.lock().unwrap_or_else(|e|e.into_inner()).take(){let _=thread.join();}
    // AutoZalo: đóng tab Zalo riêng trước (không để tab nhận tin khi không ai nghe), báo dừng, đóng kết nối CDP (lệnh
    // đang chờ trả ngay) rồi chờ luồng ghi nốt lô — trước khi đóng DB.
    h.app.autozalo.dong_tab_rieng(h.app.he.epoch_ms());
    h.app.autozalo.dung.store(true, Ordering::SeqCst);
    h.app.autozalo.dong_ket_noi();
    if let Some(luong) = h.app.autozalo.luong.lock().unwrap_or_else(|e| e.into_inner()).take() {
        let _ = luong.join();
    }
    // send_replace: lưu giá trị cả khi `run` chưa kịp subscribe (send thì bỏ qua khi chưa có
    // receiver → run không bao giờ thấy lệnh tắt, stop chờ mãi).
    h.tat.send_replace(true);
    let chua_chay = h.listener.lock().unwrap_or_else(|e| e.into_inner()).take().is_some();
    if !chua_chay && h.dang_chay.load(Ordering::SeqCst) {
        let (m, cv) = &h.xong;
        let mut xong = m.lock().unwrap_or_else(|e| e.into_inner());
        while !*xong {
            xong = cv.wait(xong).unwrap_or_else(|e| e.into_inner());
        }
    }
    crate::flow::engine::dung_het(&h.app);
    h.app.dong_db();
}

/// desktop đăng ký hàm đưa cửa sổ lên trước; None = không có cửa sổ (/api/focus no-op).
pub fn set_focus_hook(app: &AppState, f: Option<FocusHook>) {
    *app.focus_hook.lock().unwrap_or_else(|e| e.into_inner()) = f;
}

fn tra_loi(ma: u16, than: Vec<u8>, ctype: &str, cache: &str) -> Response {
    Response::builder()
        .status(StatusCode::from_u16(ma).unwrap_or(StatusCode::INTERNAL_SERVER_ERROR))
        .header(header::CONTENT_TYPE, ctype)
        .header(header::CONTENT_LENGTH, than.len())
        .header(header::CACHE_CONTROL, cache)
        .body(Body::from(than))
        .unwrap()
}

fn json_tra(ma: u16, v: &Value) -> Response {
    tra_loi(ma, py::json_dumps(v).into_bytes(), "application/json; charset=utf-8", "no-store")
}

fn chu_tra(ma: u16, s: &str) -> Response {
    tra_loi(ma, s.as_bytes().to_vec(), "text/plain; charset=utf-8", "no-store")
}

fn h_get<'a>(h: &'a HeaderMap, ten: &str) -> Option<&'a str> {
    h.get(ten).and_then(|v| v.to_str().ok())
}

/// Host là một trong các tên của chính app (chặn DNS rebinding): 127.0.0.1/localhost đúng
/// cổng, hoặc *.ts.net không cổng / :443.
fn host_hop_le(h: &HeaderMap, port: u16) -> bool {
    let host = h_get(h, "host").unwrap_or("").trim().to_lowercase();
    if host == format!("127.0.0.1:{port}") || host == format!("localhost:{port}") {
        return true;
    }
    let (ten, cong) = host.split_once(':').unwrap_or((host.as_str(), ""));
    la_ten_tailscale(ten) && (cong.is_empty() || cong == "443")
}

fn la_json(h: &HeaderMap) -> bool {
    h_get(h, "content-type").unwrap_or("").to_lowercase().starts_with("application/json")
}

/// POST /api/* đến từ chính app? Host hợp lệ + Content-Type JSON (chặn CSRF "simple") +
/// Origin (nếu có) là localhost/127.0.0.1 hoặc *.ts.net.
fn tu_app(h: &HeaderMap, port: u16) -> bool {
    if !host_hop_le(h, port) || !la_json(h) {
        return false;
    }
    let Some(origin) = h.get("origin") else { return true };
    let Some(ten) = origin.to_str().ok().and_then(hostname) else { return false };
    ten == "127.0.0.1" || ten == "localhost" || la_ten_tailscale(&ten)
}

/// Request đến từ chính cửa sổ app trên máy này (không qua `tailscale serve`)?
fn tai_may(h: &HeaderMap, port: u16) -> bool {
    let host = h_get(h, "host").unwrap_or("").to_lowercase();
    if host != format!("127.0.0.1:{port}") && host != format!("localhost:{port}") {
        return false;
    }
    if ["tailscale-user-login", "x-forwarded-for", "x-forwarded-host", "x-forwarded-proto"].iter()
        .any(|k| h_get(h, k).is_some_and(|v| !v.is_empty())) {
        return false;
    }
    if !la_json(h) {
        return false;
    }
    match h_get(h, "origin").filter(|o| !o.is_empty()) {
        Some(o) => hostname(o).is_some_and(|t| t == "127.0.0.1" || t == "localhost"),
        None => true,
    }
}

async fn xu_ly(State(st): State<Arc<ChungServer>>, req: Request) -> Response {
    let method = req.method().clone();
    let duong = req.uri().path_and_query().map(|p| p.as_str().to_string()).unwrap_or_else(|| "/".into());
    let headers = req.headers().clone();
    if method == Method::GET {
        let st2 = st.clone();
        return tokio::task::spawn_blocking(move || phuc_vu_get(&st2, &duong, &headers)).await
            .unwrap_or_else(|_| chu_tra(500, "loi"));
    }
    if method == Method::POST {
        let than = axum::body::to_bytes(req.into_body(), usize::MAX).await.unwrap_or_default();
        let st2 = st.clone();
        return tokio::task::spawn_blocking(move || phuc_vu_post(&st2, &duong, &headers, than)).await
            .unwrap_or_else(|_| json_tra(500, &json!({"error": "Exception: lỗi xử lý request"})));
    }
    khong_ho_tro(method.as_str())
}

/// `send_error(501, "Unsupported method (%r)")` của BaseHTTPRequestHandler.
fn khong_ho_tro(m: &str) -> Response {
    let than = format!("<!DOCTYPE HTML>\n<html lang=\"en\">\n    <head>\n        <meta charset=\"utf-8\">\n        \
        <title>Error response</title>\n    </head>\n    <body>\n        <h1>Error response</h1>\n        \
        <p>Error code: 501</p>\n        <p>Message: Unsupported method ({}).</p>\n        \
        <p>Error code explanation: 501 - Server does not support this operation.</p>\n    </body>\n</html>\n",
        py::repr_str(m).replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;"));
    Response::builder()
        .status(StatusCode::NOT_IMPLEMENTED)
        .header(header::CONNECTION, "close")
        .header(header::CONTENT_TYPE, "text/html;charset=utf-8")
        .header(header::CONTENT_LENGTH, than.len())
        .body(Body::from(than))
        .unwrap()
}

fn kieu_noi_dung(target: &Path) -> String {
    let ten = target.file_name().map(|n| n.to_string_lossy().to_lowercase()).unwrap_or_default();
    let duoi = ten.rfind('.').map(|i| ten[i..].to_string()).unwrap_or_default();
    let ctype = EXTRA_TYPES.iter().chain(MIMETYPES.iter()).find(|(d, _)| *d == duoi).map(|(_, k)| *k)
        .unwrap_or("application/octet-stream");
    if ctype.starts_with("text/") || TEXTUAL.contains(&ctype) { format!("{ctype}; charset=utf-8") } else { ctype.into() }
}

fn phuc_vu_get(st: &ChungServer, duong: &str, h: &HeaderMap) -> Response {
    if !host_hop_le(h, st.port) {
        return chu_tra(403, KHONG_PHAI_APP);
    }
    let mut path = duong.split('?').next().unwrap_or("/").to_string();
    // FlowDeck (/flowdeck/) và AutoZalo (/autozalo/): giao diện riêng, chỉ tại máy.
    let app_rieng = [("/flowdeck", &st.app.paths.web_flowdeck), ("/autozalo", &st.app.paths.web_autozalo)]
        .into_iter().find(|(tien_to, _)| path == *tien_to || path.starts_with(&format!("{tien_to}/")));
    if app_rieng.is_some() && !tai_may_get(h, st.port) { return chu_tra(403, CHI_TAI_MAY); }
    if let Some((tien_to, _)) = app_rieng.filter(|(t, _)| path == *t) {
        return Response::builder().status(301).header(header::LOCATION, format!("{tien_to}/"))
            .header(header::CACHE_CONTROL, "no-store").body(Body::empty()).unwrap();
    }
    if let Some((tien_to, _)) = app_rieng { path = path[tien_to.len()..].to_owned(); }
    if path == "/" {
        path = "/index.html".into();
    }
    let web = app_rieng.map_or(&st.app.paths.web, |(_, w)| w);
    let root = paths::resolve(web);
    let mut target = paths::resolve(&web.join(path.trim_start_matches('/')));
    // Chặn thoát ra ngoài web/ — so theo thành phần đường dẫn (không theo tiền tố chuỗi:
    // "web-legacy" bắt đầu bằng đúng chữ "web").
    if !target.starts_with(&root) {
        return chu_tra(404, "khong tim thay");
    }
    // SPA fallback chỉ cho request điều hướng; file .js gọi sai phải 404 thật.
    if !target.is_file() {
        let ten = path.rsplit(['/', '\\']).next().unwrap_or("");
        if ten.contains('.') || path.starts_with("/api") {
            return chu_tra(404, "khong tim thay");
        }
        target = root.join("index.html");
        if !target.is_file() {
            return chu_tra(404, "khong tim thay");
        }
    }
    let ctype = kieu_noi_dung(&target);
    let rel = target.strip_prefix(&root).map(|r| r.to_string_lossy().replace('\\', "/")).unwrap_or_default();
    // Vite băm tên file trong assets/ → cache vĩnh viễn an toàn; index.html thì không.
    let cache = if rel.starts_with("assets/") || rel.starts_with("fonts/") { "public, max-age=31536000, immutable" }
                else { "no-store" };
    let Ok(mut than) = std::fs::read(&target) else { return chu_tra(404, "khong tim thay") };
    if rel == "index.html" {
        than = nhung_setting(&st.app, &String::from_utf8_lossy(&than)).into_bytes();
    }
    tra_loi(200, than, &ctype, cache)
}

fn tai_may_get(h: &HeaderMap, port: u16) -> bool {
    let local = [format!("127.0.0.1:{port}"), format!("localhost:{port}")];
    h_get(h, "host").is_some_and(|host| local.iter().any(|s| s == host))
        && ["tailscale-user-login", "x-forwarded-for", "x-forwarded-host", "x-forwarded-proto"]
            .iter().all(|name| !h.contains_key(*name))
}

fn phuc_vu_post(st: &ChungServer, duong: &str, h: &HeaderMap, than: Bytes) -> Response {
    let Some(sau) = duong.strip_prefix("/api/") else {
        return tra_loi(404, b"{\"error\":\"khong co\"}".to_vec(), "application/json; charset=utf-8", "no-store");
    };
    let name = sau.trim_matches('/');
    // Đọc hết body TRƯỚC khi từ chối (keep-alive còn sót body thì request kế bị đọc lệch).
    let raw: &[u8] = if than.is_empty() { b"{}" } else { &than };
    if !tu_app(h, st.port) {
        return json_tra(403, &json!({"error": KHONG_PHAI_APP}));
    }
    let Ok(payload) = serde_json::from_slice::<Value>(raw) else {
        return tra_loi(400, b"{\"error\":\"JSON khong hop le\"}".to_vec(), "application/json; charset=utf-8", "no-store");
    };
    let app = &st.app;
    let (kq, ma) = match name {
        "instance" => (json!({"app": APP_SIGNATURE}), 200),
        "focus" => {
            let hook = app.focus_hook.lock().unwrap_or_else(|e| e.into_inner());
            match hook.as_ref().map(|f| f()) {
                Some(Err(e)) => (json!({"ok": false, "error": e}), 200),
                _ => (json!({"ok": true}), 200),
            }
        }
        _ if api::LOCAL_ONLY.contains(&name) || api::LOCAL_DB.contains(&name) => {
            if tai_may(h, st.port) { app.goi(name, &payload) } else { (json!({"error": CHI_TAI_MAY}), 403) }
        }
        _ => app.goi(name, &payload),
    };
    json_tra(ma, &kq)
}
