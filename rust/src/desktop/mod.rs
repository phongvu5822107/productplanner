//! Điểm vào của app: cửa sổ riêng, một app duy nhất; đóng cửa sổ thu về khay, chỉ
//! "Thoát hẳn" từ khay mới tắt server — port `app/desktop.py`, phần logic (test được trên
//! mọi máy).
//!
//! Vòng đời:
//!
//! ```text
//!     probe(8760) ──DangChay──▶ request_focus ──▶ thoát 0
//!         │ Khac/Treo/Cu ──▶ thông báo ──▶ thoát 2
//!         │ Trong
//!         ▼
//!     server::build() ──OSError──▶ probe lần nữa (hai lần mở cùng lúc)
//!         │
//!         ▼
//!     tạo cửa sổ ──▶ HeCuaSo::chay(kem = bat_khay) ──▶ chờ `shown` ──▶ khay lên: icon + menu
//!         │
//!         ├─ bấm X ──▶ closing ─┬─ có khay, chưa Thoát hẳn, không tắt máy ──▶ ẨN
//!         │                     │    (server + Tailscale chạy tiếp; icon/exe mở lại qua focus())
//!         │                     └─ không khay / khay chết / Thoát hẳn / Windows tắt máy ──▶ đóng thật
//!         └─ khay ▸ Thoát hẳn ──▶ dang_thoat ──▶ dong() ──▶ closing ──▶ đóng thật
//!         ▼
//!     chay() trả về ──▶ khay.dung() ──▶ ghi ui.window ──▶ huỷ lần bốc BOM ──▶ ngắt Tailscale ──▶ server::stop() ──▶ thoát 0
//! ```
//!
//! Nguyên tắc an toàn: không bao giờ có cửa sổ ẩn mà không có icon khay — đó là một tiến
//! trình ma, không mở lại được, không tắt được. Nên chỉ ẩn khi khay đã lên và còn sống;
//! không dựng được khay, icon chưa lên, hay khay chết giữa chừng thì bấm X là tắt hẳn.
//!
//! `closing` chạy ĐỒNG BỘ trên luồng giao diện nên chỉ CHỤP hình học cửa sổ vào bộ nhớ:
//! không lấy khoá DB, không chạm DB — một request đang giữ khoá sẽ làm đơ cửa sổ đúng lúc
//! đóng. Cùng lý do, khi ẩn thì `an()` và ghi ui.window đều đi qua `nen` (luồng phụ): ẩn ngay
//! giữa một lần đóng đang bị huỷ là rủi ro không cần thiết — sang luồng phụ thì nó chạy sau
//! khi handler đã trả về — còn ghi phải chờ khoá. Khi đóng thật, ghi DB xảy ra sau khi
//! `chay()` trả về. Phần setting đang chờ của giao diện cũng KHÔNG được hỏi ngược ở đây:
//! chạy JS chờ kết quả cần chính luồng giao diện — kẹt. Frontend đã gửi ngay khi thả chuột,
//! `server::stop()` chờ request dở xong; thế là đủ.
//!
//! Hai chỗ nối thay pywebview/pystray: `HeCuaSo` + `CuaSo` (cửa sổ) và `Khay` (icon khay).
//! Bản thật ở `desktop/win.rs`, `desktop/tray.rs`; test dùng bản giả. Trước khi vòng giao
//! diện chạy KHÔNG đọc hình học cửa sổ (pywebview 6.2.1 chờ `shown` 15 giây rồi hỏng vì giao
//! diện chưa dựng — cửa sổ không bao giờ mở): `GeometryTracker` nhận hình học vừa truyền lúc
//! tạo cửa sổ.
use std::io::{BufRead, BufReader, Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Condvar, Mutex, MutexGuard};
use std::time::Duration;

use serde_json::{Value, json};

use crate::api::AppState;
use crate::he_thong::HeThong;
use crate::paths::Paths;
use crate::{py, server, tailscale, ui_settings};

pub mod tray;
#[cfg(windows)]
pub mod win;

pub const TITLE: &str = "Product Planner";
pub const DEFAULT_SIZE: (i64, i64) = (1600, 900);
/// Chờ cửa sổ bắn `shown` trước khi dựng khay: `kem` của `HeCuaSo::chay` chạy song song với
/// việc dựng cửa sổ, không phải sau đó.
pub const CHO_HIEN: Duration = Duration::from_secs(15);
pub const MIN_OVERLAP: i64 = 100;
/// Cỡ nhỏ nhất của cửa sổ (`min_size` của `create_window`).
pub const MIN_SIZE: (i64, i64) = (900, 600);
/// Hạn chờ mặc định của `probe`: server bận ghi DB hay máy vừa thức dậy trả lời chậm hơn 1 s;
/// báo "treo" nhầm là chặn người dùng mở app.
pub const PROBE_HET_GIO: Duration = Duration::from_secs(3);
/// Hạn chờ mặc định của `request_focus`.
pub const FOCUS_HET_GIO: Duration = Duration::from_secs(2);
/// `ASFW_ANY` = (DWORD)-1: nhường quyền đưa cửa sổ lên trước cho bất kỳ tiến trình nào.
pub const ASFW_ANY: u32 = u32::MAX;

pub const MSG_CONG_BAN: &str = "Cổng 8760 đang bị một chương trình khác dùng.\n\n\
                                Tắt chương trình đó rồi mở lại Product Planner.";
pub const MSG_CU: &str = "Một Product Planner bản cũ đang chạy ngầm.\n\n\
                          Mở Task Manager, tắt ProductPlanner.exe (hoặc pythonw.exe của bản Python cũ) rồi mở lại.";
pub const MSG_TREO: &str = "Product Planner đang chạy có thể đã treo.\n\n\
                            Mở Task Manager, tắt ProductPlanner.exe rồi mở lại.";
/// `{err}` = câu lỗi khi mở cửa sổ.
pub const MSG_WEBVIEW2: &str = "Không mở được cửa sổ. Máy có thể thiếu WebView2 Runtime.\n\n\
                                Tải tại: https://developer.microsoft.com/microsoft-edge/webview2/\n\nChi tiết: {err}";

fn khoa<T>(m: &Mutex<T>) -> MutexGuard<'_, T> {
    m.lock().unwrap_or_else(|e| e.into_inner())
}

// ---------------------------------------------------------------------------
// Hai chỗ nối: cửa sổ và khay
// ---------------------------------------------------------------------------

/// Hình chữ nhật x, y, rộng, cao (màn hình, cửa sổ) — pixel logic trừ khi ghi khác.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Hinh {
    pub x: i64,
    pub y: i64,
    pub width: i64,
    pub height: i64,
}

impl Hinh {
    pub fn voi(self, maximized: bool) -> HinhHoc {
        HinhHoc { x: self.x, y: self.y, width: self.width, height: self.height, maximized }
    }
}

/// Hình học cửa sổ = giá trị setting `ui.window`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct HinhHoc {
    pub x: i64,
    pub y: i64,
    pub width: i64,
    pub height: i64,
    pub maximized: bool,
}

impl HinhHoc {
    pub fn hinh(&self) -> Hinh {
        Hinh { x: self.x, y: self.y, width: self.width, height: self.height }
    }

    /// JSON đúng thứ tự khoá bản Python ghi (x, y, width, height, maximized).
    pub fn to_json(&self) -> Value {
        json!({"x": self.x, "y": self.y, "width": self.width, "height": self.height, "maximized": self.maximized})
    }
}

/// FormWindowState của WinForms (Win32: `showCmd` của WINDOWPLACEMENT).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum TrangThai {
    Normal,
    Minimized,
    Maximized,
}

/// Trạng thái gốc của cửa sổ (`window.native` của pywebview = Form WinForms): `bounds` /
/// `restore` là pixel VẬT LÝ (Bounds / RestoreBounds — cỡ thường khi đang phóng to hay thu
/// nhỏ), `scale` = DPI/96.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Goc {
    pub trang_thai: TrangThai,
    pub bounds: Hinh,
    pub restore: Hinh,
    pub scale: f64,
}

/// Một cửa sổ (= `webview.Window`). Gọi được từ luồng nào cũng được: bản thật tự chuyển
/// từng lệnh sang luồng giao diện như pywebview. `tren_luong_giao_dien` chạy cả một chuỗi
/// lệnh trong MỘT lần sang luồng giao diện.
pub trait CuaSo: Send + Sync {
    /// x, y, rộng, cao hiện tại, pixel logic (= `window.x/y/width/height`). Lỗi: cửa sổ chưa
    /// dựng hay đã huỷ.
    fn hinh(&self) -> Result<Hinh, String>;
    /// Trạng thái gốc; None = không đọc được (chưa dựng, đã huỷ, không phải Windows).
    fn goc(&self) -> Option<Goc>;
    /// `show()`.
    fn hien(&self) -> Result<(), String>;
    /// `hide()`.
    fn an(&self) -> Result<(), String>;
    /// `restore()` — bỏ thu nhỏ (và bỏ phóng to: về Normal).
    fn khoi_phuc(&self) -> Result<(), String>;
    /// Đưa lên trước (= nháy `on_top` True → False: Windows từ chối đưa cửa sổ của tiến trình
    /// khác lên trước; nháy topmost là mẹo được chấp nhận rộng rãi để vượt qua hạn chế đó).
    fn len_truoc(&self) -> Result<(), String>;
    /// `destroy()`: đóng cửa sổ — đi qua `closing` như bấm X.
    fn dong(&self) -> Result<(), String>;
    /// `_tren_luong_giao_dien`: chạy `f` trên luồng giao diện và chờ nó xong; đang ở luồng
    /// giao diện (hoặc chưa có cửa sổ) thì chạy thẳng. Vòng giao diện đã dừng thì trả lỗi
    /// ngay, không chờ (như form.Invoke trên Form đã huỷ): /api/focus gọi vào đây khi đang giữ
    /// khoá focus hook, và `mo_cua_so` gỡ hook sau khi `chay()` trả về.
    ///
    /// pywebview 6.2.1 gán `on_top` (Form.TopMost) ngay trên luồng gọi, không Invoke (issue
    /// #1823): gọi từ luồng khác đúng lúc luồng giao diện đang kích hoạt lại một WebView2 vừa
    /// ẩn là hai luồng chờ nhau mãi — cửa sổ Not Responding khi mở lại từ khay.
    fn tren_luong_giao_dien(&self, f: Box<dyn FnOnce() -> Result<(), String> + Send>) -> Result<(), String>;
}

/// Tay cầm icon khay đang chạy (= `tray.Tray`). Drop không được chờ luồng khay: `on_lost`
/// chạy trên chính luồng đó rồi bỏ tay cầm.
pub trait Khay: Send + Sync {
    /// Gỡ icon (= `Tray.stop()`). Gọi mấy lần cũng được, nuốt mọi lỗi.
    fn dung(&self);
    /// Luồng khay còn chạy (= `tray.thread.is_alive()`).
    fn con_song(&self) -> bool;
}

/// Callback của khay (= `make_tray(on_open=…, on_quit=…, on_lost=…)`); không chạy trên luồng
/// khay.
#[derive(Clone)]
pub struct GoiLaiKhay {
    pub flow: Option<std::sync::Weak<AppState>>,
    /// Mở Product Planner (bấm icon).
    pub on_open: Arc<dyn Fn() -> Result<(), String> + Send + Sync>,
    /// Thoát hẳn.
    pub on_quit: Arc<dyn Fn() + Send + Sync>,
    /// Khay chết ngoài ý muốn.
    pub on_lost: Arc<dyn Fn() + Send + Sync>,
}

/// `make_tray`: dựng icon khay, chờ nó lên. Ok(None) = không có khay.
pub type TaoKhay = dyn Fn(GoiLaiKhay) -> Result<Option<Box<dyn Khay>>, String> + Send + Sync;

/// Hệ cửa sổ (= module `webview`).
pub trait HeCuaSo {
    /// Màn hình đang cắm, pixel logic (= `webview.screens`); rỗng = không hỏi được.
    fn man_hinh(&self) -> Vec<Hinh>;
    /// `webview.create_window`: cửa sổ chưa hiện, đúng `geo`, cỡ nhỏ nhất `MIN_SIZE`, cho chọn
    /// chữ trong trang.
    fn tao_cua_so(&self, tieu_de: &str, url: &str, geo: &HinhHoc) -> Result<Arc<dyn CuaSo>, String>;
    /// `webview.start(func=kem, debug=debug)`: chạy vòng giao diện tới khi cửa sổ đóng hẳn.
    /// `kem` chạy trên một luồng riêng, song song với việc dựng cửa sổ. Sự kiện cửa sổ gọi vào
    /// `phien` (`on_resized`, `on_moved`, `on_maximized`, `on_restored`, `on_shown`,
    /// `closing` — cái sau cùng trên luồng giao diện, đồng bộ). `debug`: bật DevTools.
    fn chay(&self, phien: &Arc<Phien>, kem: Viec, debug: bool) -> Result<(), String>;
}

// ---------------------------------------------------------------------------
// Dò app đang chạy
// ---------------------------------------------------------------------------

/// Có gì đang nghe ở cổng (`probe`).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ThamDo {
    /// free — không ai nghe (kết nối bị từ chối).
    Trong,
    /// running — Product Planner, trả đúng chữ ký.
    DangChay,
    /// foreign — có gì đó nhưng không phải Product Planner.
    Khac,
    /// old — Product Planner bản cũ, chưa có endpoint instance (thường là server ngầm từ
    /// trước bản cửa sổ riêng, không tự tắt).
    Cu,
    /// hung — có nghe nhưng không trả lời trong hạn.
    Treo,
}

/// Lỗi của một lần POST — các nhánh `except` của urllib.
enum LoiPost {
    /// ConnectionRefusedError.
    TuChoi,
    /// Quá hạn (kết nối, gửi hay chờ trả lời).
    HetGio,
    /// HTTPError: mã ngoài 2xx (trừ chuyển hướng) kèm thân (rỗng nếu đọc hỏng).
    Http(Vec<u8>),
    /// 301/302/303 — urllib đi theo bằng GET; ở đây coi như chương trình lạ.
    ChuyenHuong,
    /// OSError khác, hoặc trả lời không phải HTTP.
    Khac,
}

fn loi_io(e: &std::io::Error) -> LoiPost {
    match e.kind() {
        std::io::ErrorKind::ConnectionRefused => LoiPost::TuChoi,
        std::io::ErrorKind::TimedOut | std::io::ErrorKind::WouldBlock => LoiPost::HetGio,
        _ => LoiPost::Khac,
    }
}

/// Một dòng của trả lời (tối đa 65536 byte như http.client — dài hơn là LineTooLong).
fn doc_dong(r: &mut impl BufRead) -> Result<Vec<u8>, LoiPost> {
    let mut dong = Vec::new();
    r.take(65537).read_until(b'\n', &mut dong).map_err(|e| loi_io(&e))?;
    if dong.len() > 65536 {
        return Err(LoiPost::Khac);
    }
    Ok(dong)
}

/// Dòng trạng thái + header (bỏ qua "100 Continue" như http.client).
fn doc_dau(r: &mut impl BufRead) -> Result<(u16, Vec<(String, String)>), LoiPost> {
    loop {
        let dong = doc_dong(r)?;
        if dong.is_empty() {
            return Err(LoiPost::Khac); // RemoteDisconnected
        }
        let chu = String::from_utf8_lossy(&dong);
        let mut phan = chu.split_whitespace();
        let (ban, ma) = (phan.next().unwrap_or(""), phan.next().unwrap_or(""));
        let ma = match ma.parse::<u16>() {
            Ok(m) if ban.starts_with("HTTP/") && (100..=999).contains(&m) => m,
            _ => return Err(LoiPost::Khac), // BadStatusLine
        };
        let mut header = Vec::new();
        loop {
            let h = doc_dong(r)?;
            let h = String::from_utf8_lossy(&h);
            let h = h.trim_end_matches(['\r', '\n']);
            if h.is_empty() {
                break;
            }
            if header.len() >= 100 {
                return Err(LoiPost::Khac); // "got more than 100 headers"
            }
            if let Some((k, v)) = h.split_once(':') {
                header.push((k.trim().to_ascii_lowercase(), v.trim().to_string()));
            }
        }
        if ma != 100 {
            return Ok((ma, header));
        }
    }
}

/// Thân trả lời: chunked, Content-Length, hoặc tới khi đóng kết nối.
fn doc_than(r: &mut impl BufRead, ma: u16, header: &[(String, String)]) -> Result<Vec<u8>, LoiPost> {
    if ma == 204 || ma == 304 || (100..200).contains(&ma) {
        return Ok(Vec::new());
    }
    let lay = |k: &str| header.iter().find(|(x, _)| x == k).map(|(_, v)| v.as_str());
    let mut than = Vec::new();
    if lay("transfer-encoding").is_some_and(|v| v.eq_ignore_ascii_case("chunked")) {
        loop {
            let dong = doc_dong(r)?;
            let dong = String::from_utf8_lossy(&dong);
            let co = dong.split(';').next().unwrap_or("").trim();
            let n = usize::from_str_radix(co, 16).map_err(|_| LoiPost::Khac)?;
            if n == 0 {
                while !doc_dong(r)?.iter().all(|b| *b == b'\r' || *b == b'\n') {}
                return Ok(than);
            }
            let dau = than.len();
            than.resize(dau + n, 0);
            r.read_exact(&mut than[dau..]).map_err(|e| loi_io(&e))?;
            doc_dong(r)?;
        }
    }
    match lay("content-length").map(|v| v.parse::<usize>()) {
        Some(Ok(n)) => {
            than.resize(n, 0);
            r.read_exact(&mut than).map_err(|e| loi_io(&e))?; // thiếu byte = IncompleteRead
        }
        Some(Err(_)) => return Err(LoiPost::Khac),
        None => {
            r.read_to_end(&mut than).map_err(|e| loi_io(&e))?;
        }
    }
    Ok(than)
}

/// `_post`: POST `{}` tới `/api/<name>` như `urllib.request.urlopen(…, timeout)` — hạn áp
/// cho kết nối và cho từng lần đọc/ghi. Ok = mã 2xx kèm thân.
fn post(port: u16, name: &str, het_gio: Duration) -> Result<(u16, Vec<u8>), LoiPost> {
    let het_gio = het_gio.max(Duration::from_millis(1));
    let addr = SocketAddr::from(([127, 0, 0, 1], port));
    let mut s = TcpStream::connect_timeout(&addr, het_gio).map_err(|e| loi_io(&e))?;
    s.set_read_timeout(Some(het_gio)).map_err(|e| loi_io(&e))?;
    s.set_write_timeout(Some(het_gio)).map_err(|e| loi_io(&e))?;
    let req = format!("POST /api/{name} HTTP/1.1\r\nAccept-Encoding: identity\r\nContent-Type: application/json\r\n\
                       Content-Length: 2\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n{{}}");
    s.write_all(req.as_bytes()).map_err(|e| loi_io(&e))?;
    let mut r = BufReader::new(s);
    let (ma, header) = doc_dau(&mut r)?;
    let than = doc_than(&mut r, ma, &header);
    match ma {
        200..=299 => than.map(|b| (ma, b)),
        301..=303 => Err(LoiPost::ChuyenHuong),
        _ => Err(LoiPost::Http(than.unwrap_or_default())),
    }
}

/// `_la_ban_cu`: 404 JSON của `api.handle` bản trước (chưa có endpoint instance):
/// `{"error": "Không có endpoint 'instance'"}`.
fn la_ban_cu(than: &[u8]) -> bool {
    match serde_json::from_slice::<Value>(than) {
        Ok(Value::Object(o)) => o.get("error").and_then(Value::as_str).is_some_and(|e| e.contains("instance")),
        _ => false,
    }
}

/// `probe`: có gì đang nghe ở cổng này? Hạn mặc định `PROBE_HET_GIO`.
pub fn probe(port: u16, het_gio: Duration) -> ThamDo {
    match post(port, "instance", het_gio) {
        Ok((_, than)) => match serde_json::from_slice::<Value>(&than) {
            Ok(Value::Object(o)) if o.get("app").and_then(Value::as_str) == Some(server::APP_SIGNATURE) => {
                ThamDo::DangChay
            }
            _ => ThamDo::Khac,
        },
        Err(LoiPost::Http(than)) => {
            if la_ban_cu(&than) {
                ThamDo::Cu
            } else {
                ThamDo::Khac
            }
        }
        Err(LoiPost::TuChoi) => ThamDo::Trong,
        Err(LoiPost::HetGio) => ThamDo::Treo,
        Err(LoiPost::ChuyenHuong | LoiPost::Khac) => ThamDo::Khac,
    }
}

/// Windows chỉ cho đưa cửa sổ lên trước khi tiến trình đang ở foreground — chính bản vừa
/// double-click này — nhường quyền đó (`AllowSetForegroundWindow`). Nơi khác: không làm gì.
pub fn nhuong_foreground(ai: u32) {
    #[cfg(windows)]
    // SAFETY: hàm Win32 không con trỏ; thất bại chỉ trả FALSE (bỏ qua như bản Python).
    unsafe {
        windows_sys::Win32::UI::WindowsAndMessaging::AllowSetForegroundWindow(ai);
    }
    #[cfg(not(windows))]
    let _ = ai;
}

/// `request_focus`: nhờ bản đang chạy đưa cửa sổ lên trước. Hạn mặc định `FOCUS_HET_GIO`.
pub fn request_focus(port: u16, het_gio: Duration) -> bool {
    request_focus_voi(port, het_gio, &nhuong_foreground)
}

/// `request_focus` với hàm nhường foreground tiêm vào (test). Nhường trước rồi mới gọi
/// `/api/focus`; kết quả nhường bị bỏ qua.
pub fn request_focus_voi(port: u16, het_gio: Duration, nhuong: &dyn Fn(u32)) -> bool {
    // Không cho phép được (không có user32…) thì vẫn gọi focus.
    nuot(|| nhuong(ASFW_ANY));
    matches!(post(port, "focus", het_gio), Ok((200, _)))
}

/// `notify`: hộp thông báo. Windows: MessageBoxW (biểu tượng lỗi); nơi khác: stderr.
pub fn notify(title: &str, text: &str) {
    #[cfg(windows)]
    {
        use windows_sys::Win32::UI::WindowsAndMessaging::{MB_ICONERROR, MessageBoxW};
        let rong = |s: &str| s.encode_utf16().chain(std::iter::once(0)).collect::<Vec<u16>>();
        let (t, c) = (rong(text), rong(title));
        // SAFETY: hai chuỗi UTF-16 kết thúc bằng 0 sống tới hết lời gọi; không có cửa sổ cha.
        unsafe {
            MessageBoxW(std::ptr::null_mut(), t.as_ptr(), c.as_ptr(), MB_ICONERROR);
        }
    }
    #[cfg(not(windows))]
    ghi_thong_bao(&mut std::io::stderr(), title, text);
}

/// Cách `notify` báo ngoài Windows: `[tiêu đề] nội dung`.
pub fn ghi_thong_bao(ra: &mut dyn Write, title: &str, text: &str) {
    let _ = writeln!(ra, "[{title}] {text}");
}

// ---------------------------------------------------------------------------
// Hình học cửa sổ
// ---------------------------------------------------------------------------

/// `fits_screen`: cửa sổ có giao với một màn hình đang cắm ít nhất MIN_OVERLAP² không.
///
/// Vị trí lưu từ màn ngoài, hôm sau rút màn đi, là một cửa sổ mở ở toạ độ không ai nhìn
/// thấy — và không có cách nào kéo nó về.
pub fn fits_screen(win: &Hinh, screens: &[Hinh]) -> bool {
    let (wx, wy, ww, wh) = (win.x as i128, win.y as i128, win.width as i128, win.height as i128);
    screens.iter().any(|s| {
        let (sx, sy, sw, sh) = (s.x as i128, s.y as i128, s.width as i128, s.height as i128);
        let dx = (wx + ww).min(sx + sw) - wx.max(sx);
        let dy = (wy + wh).min(sy + sh) - wy.max(sy);
        dx >= MIN_OVERLAP as i128 && dy >= MIN_OVERLAP as i128
    })
}

/// `_man_chinh`: màn chính là màn chứa điểm (0, 0); `screens[0]` có thể là màn phụ.
fn man_chinh(screens: &[Hinh]) -> Option<&Hinh> {
    screens.iter()
        .find(|s| s.x <= 0 && 0 < s.x.saturating_add(s.width) && s.y <= 0 && 0 < s.y.saturating_add(s.height))
        .or(screens.first())
}

/// Giá trị JSON "đúng" theo Python (`bool(v)`).
fn that(v: &Value) -> bool {
    !py::hoac(v, &Value::Null).is_null()
}

/// `initial_geometry`: hình học lúc mở — bản đã lưu (`ui.window` đã qua validate) nếu còn
/// nằm trên một màn hình, không thì mặc định căn giữa màn hình chính, thu lại cho vừa màn nhỏ
/// (laptop 1366×768 — 1600×900 tràn và thanh tiêu đề nằm ngoài màn). Cờ maximized giữ nguyên
/// kể cả khi vị trí phải về mặc định. `screens` rỗng thì `mo_cua_so` không gọi hàm này (như
/// Python); ở đây khi đó trả cỡ mặc định ở (160, 90).
pub fn initial_geometry(saved: Option<&Value>, screens: &[Hinh]) -> HinhHoc {
    let saved = saved.filter(|s| that(s));
    let maximized = saved.and_then(|s| s.get("maximized")).is_some_and(that);
    let so = |s: &Value, k: &str| s.get(k).and_then(Value::as_i64);
    let luu = saved.and_then(|s| Some(Hinh { x: so(s, "x")?, y: so(s, "y")?, width: so(s, "width")?, height: so(s, "height")? }));
    if let Some(h) = luu
        && fits_screen(&h, screens)
    {
        return h.voi(maximized);
    }
    let Some(s) = man_chinh(screens) else {
        return HinhHoc { x: 160, y: 90, width: DEFAULT_SIZE.0, height: DEFAULT_SIZE.1, maximized };
    };
    let w = DEFAULT_SIZE.0.min(s.width - 40);
    let h = DEFAULT_SIZE.1.min(s.height - 60);
    HinhHoc { x: s.x + (s.width - w).div_euclid(2), y: s.y.max(s.y + (s.height - h).div_euclid(2)), width: w, height: h,
              maximized }
}

struct TheoDoi {
    maximized: bool,
    normal: Hinh,
    prev: Hinh,
}

/// Nhớ cỡ THƯỜNG của cửa sổ qua các sự kiện cửa sổ — đường lùi khi không đọc được trạng thái
/// gốc lúc đóng (`native_geometry`).
///
/// `resized` và `moved` có thể bắn TRƯỚC `maximized`, nên lúc nhận `maximized` phải lùi về
/// giá trị ngay trước đó. Sự kiện không đổi hình học (moved rồi resized cùng một bộ bounds khi
/// phóng to) không được đẩy `prev`, nhờ vậy lùi một bước ở `maximized` vẫn về đúng cỡ thường.
///
/// Handler có thể chạy trên nhiều luồng, nên mọi thay đổi trạng thái đi qua một khoá; đọc cửa
/// sổ nằm NGOÀI khoá và cờ `maximized` được xét lại sau khi đọc — một `maximized` chen vào lúc
/// đang đọc thì bỏ kết quả đọc.
///
/// `initial` là hình học vừa truyền cho `tao_cua_so`: trước khi vòng giao diện chạy không được
/// đọc cửa sổ (xem đầu module).
pub struct GeometryTracker {
    w: Arc<dyn CuaSo>,
    khoa: Mutex<TheoDoi>,
}

impl GeometryTracker {
    /// `GeometryTracker(window, initial=None)`: không có `initial` thì đọc cửa sổ ngay.
    pub fn moi(w: Arc<dyn CuaSo>, initial: Option<Hinh>) -> Result<GeometryTracker, String> {
        let normal = match initial {
            Some(h) => h,
            None => w.hinh()?,
        };
        Ok(GeometryTracker { w, khoa: Mutex::new(TheoDoi { maximized: false, normal, prev: normal }) })
    }

    fn doc(&self) -> Result<Hinh, String> {
        self.w.hinh()
    }

    fn ghi_nhan(&self) -> Result<(), String> {
        if self.maximized() {
            return Ok(());
        }
        let moi = self.doc()?;
        let mut t = khoa(&self.khoa);
        if t.maximized || moi == t.normal {
            return Ok(());
        }
        t.prev = t.normal;
        t.normal = moi;
        Ok(())
    }

    pub fn on_resized(&self) -> Result<(), String> {
        self.ghi_nhan()
    }

    pub fn on_moved(&self) -> Result<(), String> {
        self.ghi_nhan()
    }

    pub fn on_maximized(&self) {
        let mut t = khoa(&self.khoa);
        if !t.maximized {
            t.normal = t.prev;
        }
        t.maximized = true;
    }

    pub fn on_restored(&self) {
        khoa(&self.khoa).maximized = false;
    }

    pub fn maximized(&self) -> bool {
        khoa(&self.khoa).maximized
    }

    /// Hình học để lưu: đang phóng to thì cỡ thường đã nhớ, không thì đọc thẳng cửa sổ.
    pub fn snapshot(&self) -> Result<HinhHoc, String> {
        let (maximized, normal) = {
            let t = khoa(&self.khoa);
            (t.maximized, t.normal)
        };
        let base = if maximized { normal } else { self.doc()? };
        Ok(base.voi(maximized))
    }
}

/// `window_state`: trạng thái gốc của cửa sổ, None nếu không đọc được.
pub fn window_state(window: &dyn CuaSo) -> Option<TrangThai> {
    window.goc().map(|g| g.trang_thai)
}

/// `native_geometry`: hình học lúc đóng đọc thẳng từ cửa sổ gốc — nguồn đáng tin hơn thứ tự
/// sự kiện (WinForms bắn `maximized` trước `resized`, mỗi handler một luồng). Đang phóng to
/// hay thu nhỏ thì cỡ thường nằm ở RestoreBounds.
///
/// Bounds là pixel VẬT LÝ; chia cho `scale` (DPI/96) — cắt phần lẻ về 0 như `int()` — để ra
/// pixel logic, đơn vị mà `tao_cua_so` nhận lúc mở lại. Không đọc được (hay scale 0 = Python
/// ZeroDivisionError) thì None để bên gọi lùi về `GeometryTracker`.
pub fn native_geometry(window: Option<&dyn CuaSo>) -> Option<HinhHoc> {
    let g = window?.goc()?;
    let r = if g.trang_thai == TrangThai::Normal { g.bounds } else { g.restore };
    let chia = |v: i64| {
        let x = v as f64 / g.scale;
        x.is_finite().then_some(x as i64)
    };
    Some(HinhHoc { x: chia(r.x)?, y: chia(r.y)?, width: chia(r.width)?, height: chia(r.height)?,
                   maximized: g.trang_thai == TrangThai::Maximized })
}

/// `on_closing`: chụp hình học (ưu tiên trạng thái gốc) rồi đưa cho `stash` — một chỗ chứa
/// trong bộ nhớ. KHÔNG ghi DB: handler chạy trên luồng giao diện, còn ghi DB phải chờ khoá;
/// bên gọi ghi sau khi `chay()` trả về. Lỗi chỉ in ra (`bao_loi`): lưu setting không bao giờ
/// được quyền giữ cửa sổ lại.
pub fn on_closing(tracker: &GeometryTracker, stash: &mut dyn FnMut(HinhHoc), window: Option<&dyn CuaSo>,
                  bao_loi: &dyn Fn(&str)) {
    let snap = match native_geometry(window) {
        Some(s) => Ok(s),
        None => tracker.snapshot(),
    };
    match snap {
        Ok(s) => stash(s),
        Err(e) => bao_loi(&format!("Không lưu được vị trí cửa sổ: {e}")),
    }
}

/// `_ghi_ui_window`: ghi hình học đã chụp lúc `closing`. Lỗi in ra, không ném: cửa sổ đã đóng
/// rồi, server vẫn phải được tắt. DB đã đóng (server đã dừng) cũng chỉ là một lỗi in ra.
fn ghi_ui_window(app: &AppState, snap: Option<HinhHoc>, bao_loi: &dyn Fn(&str)) {
    let Some(snap) = snap else { return };
    let kq = match khoa(&app.db).as_ref() {
        Some(c) => ui_settings::apply(c, &json!({ui_settings::WINDOW_KEY: snap.to_json()}), true)
            .map(|_| ())
            .map_err(|e| e.cau),
        None => Err("DB đã đóng".to_string()),
    };
    if let Err(e) = kq {
        bao_loi(&format!("Không lưu được vị trí cửa sổ: {e}"));
    }
}

/// `_doc_ui_window`: `ui.window` đã lưu, đã qua validate. Hỏng hay thiếu thì None — một dòng
/// width=0 trong DB không được thành một cửa sổ không nhìn thấy.
fn doc_ui_window(app: &AppState) -> Option<Value> {
    let tat_ca = {
        let g = khoa(&app.db);
        ui_settings::read_all(g.as_ref()?).ok()?
    };
    ui_settings::validate(ui_settings::WINDOW_KEY, tat_ca.get(ui_settings::WINDOW_KEY)?).ok()
}

/// Đang dùng nền tối (`ui.theme`)? WebView2 tô trắng cho tới khi trang vẽ khung hình đầu, nên nền tối thì cửa sổ thật đổi
/// màu đó sang đen. Thiếu hay không đọc được thì coi là nền sáng, như giao diện.
pub fn nen_toi(app: &AppState) -> bool {
    let g = khoa(&app.db);
    g.as_ref().and_then(|c| ui_settings::read_all(c).ok()).is_some_and(|t| t.get("ui.theme") == Some(&json!("dark")))
}

// ---------------------------------------------------------------------------
// Thu về khay
// ---------------------------------------------------------------------------

/// `_nen`: chạy `f` trên một luồng mới (không giữ tiến trình lại khi thoát). Dùng cho mọi việc
/// mà handler `closing` (luồng giao diện) không được tự làm: ẩn cửa sổ và ghi DB.
pub fn nen(f: Viec) {
    std::thread::spawn(f);
}

/// `dang_tat_may`: Windows đang tắt máy/đăng xuất? Khi đó `closing` phải cho đóng — chặn lại
/// là làm Windows hiện "chương trình đang ngăn tắt máy". Nơi khác: false.
pub fn dang_tat_may() -> bool {
    #[cfg(windows)]
    {
        use windows_sys::Win32::UI::WindowsAndMessaging::{GetSystemMetrics, SM_SHUTTINGDOWN};
        // SAFETY: hàm Win32 không con trỏ.
        unsafe { GetSystemMetrics(SM_SHUTTINGDOWN) != 0 }
    }
    #[cfg(not(windows))]
    false
}

/// `nen_an`: bấm X thì ẩn (true) hay đóng thật (false)? Chỉ ẩn khi CÓ khay và đó không phải
/// đường thoát thật.
pub fn nen_an(co_khay: bool, dang_thoat: bool, tat_may: bool) -> bool {
    co_khay && !dang_thoat && !tat_may
}

/// `_open_window.dua_len_truoc` — chạy trên luồng giao diện (`tren_luong_giao_dien`). Chỉ
/// khôi phục khi đang thu nhỏ: khôi phục đưa về Normal, tức là bỏ phóng to. Không đọc được
/// trạng thái thì cũng không khôi phục.
pub fn dua_len_truoc(window: &dyn CuaSo) -> Result<(), String> {
    if window_state(window) == Some(TrangThai::Minimized) {
        window.khoi_phuc()?;
    }
    window.hien()?;
    window.len_truoc()
}

/// Một cờ chờ được (= `threading.Event`).
#[derive(Default)]
struct SuKien {
    co: Mutex<bool>,
    cv: Condvar,
}

impl SuKien {
    fn dat(&self) {
        *khoa(&self.co) = true;
        self.cv.notify_all();
    }

    fn cho(&self, het_gio: Duration) -> bool {
        let g = khoa(&self.co);
        let (g, _) = self.cv.wait_timeout_while(g, het_gio, |da| !*da).unwrap_or_else(|e| e.into_inner());
        *g
    }
}

/// Một việc chạy nền.
pub type Viec = Box<dyn FnOnce() + Send>;
/// `_nen`: chạy một việc ở đâu đó ngoài luồng gọi.
pub type NenFn = dyn Fn(Viec) + Send + Sync;

/// Phần tiêm vào `mo_cua_so` (= tham số `make_tray`, `tat_may` của `_open_window` và các
/// thứ test Python vá ở module: `_nen`, `CHO_HIEN`, stderr).
#[derive(Clone)]
pub struct NoiCuaSo {
    pub tao_khay: Arc<TaoKhay>,
    pub tat_may: Arc<dyn Fn() -> bool + Send + Sync>,
    pub nen: Arc<NenFn>,
    pub cho_hien: Duration,
    pub bao_loi: Arc<dyn Fn(&str) + Send + Sync>,
}

impl NoiCuaSo {
    /// Mặc định của app: `dang_tat_may`, `nen` (luồng mới), chờ `CHO_HIEN`, lỗi ra stderr.
    pub fn moi(tao_khay: Arc<TaoKhay>) -> NoiCuaSo {
        NoiCuaSo { tao_khay, tat_may: Arc::new(dang_tat_may), nen: Arc::new(nen), cho_hien: CHO_HIEN,
                   bao_loi: Arc::new(|s: &str| eprintln!("{s}")) }
    }
}

/// Một lần mở cửa sổ (các biến `nonlocal` của `_open_window`): hệ cửa sổ gọi vào đây khi có
/// sự kiện; khay và /api/focus gọi `focus` / `on_quit` / `on_lost`.
pub struct Phien {
    cua_so: Arc<dyn CuaSo>,
    app: Arc<AppState>,
    tracker: GeometryTracker,
    /// Các lần chụp hình học lúc `closing` (`chup`); lần cuối được ghi vào ui.window.
    chup: Mutex<Vec<HinhHoc>>,
    /// Cửa sổ đang ẩn về khay.
    an: AtomicBool,
    /// Đã chọn Thoát hẳn: mọi lần `closing` sau đó là đóng thật.
    dang_thoat: AtomicBool,
    /// Chỉ có sau khi giao diện chạy.
    khay: Mutex<Option<Box<dyn Khay>>>,
    /// on_lost đã bắn (kể cả trước khi `khay` kịp được gán).
    khay_chet: AtomicBool,
    da_hien: SuKien,
    noi: NoiCuaSo,
}

impl Phien {
    pub fn khoi_dong_an(&self) -> bool { self.app.flow.hidden.load(Ordering::SeqCst) }
    pub fn dang_an(&self) -> bool { self.an.load(Ordering::SeqCst) }
    /// Các hình học đã chụp lúc `closing` (cho test).
    pub fn anh_chup(&self) -> Vec<HinhHoc> {
        khoa(&self.chup).clone()
    }

    /// Sự kiện `resized` / `moved`: lỗi đọc cửa sổ chỉ in ra (pywebview ghi log lỗi handler).
    pub fn on_resized(&self) {
        if let Err(e) = self.tracker.on_resized() {
            (self.noi.bao_loi)(&e);
        }
    }

    pub fn on_moved(&self) {
        if let Err(e) = self.tracker.on_moved() {
            (self.noi.bao_loi)(&e);
        }
    }

    pub fn on_maximized(&self) {
        self.tracker.on_maximized();
    }

    pub fn on_restored(&self) {
        self.tracker.on_restored();
    }

    /// Sự kiện `shown`: cửa sổ đã hiện — `bat_khay` thôi chờ.
    pub fn on_shown(&self) {
        self.da_hien.dat();
    }

    /// Handler `closing` (luồng giao diện, đồng bộ). true = HUỶ đóng (cửa sổ được xếp ẩn về
    /// khay), false = cho đóng thật — như giá trị `events.closing.set()` của pywebview.
    pub fn closing(self: &Arc<Self>) -> bool {
        if !self.an.load(Ordering::SeqCst) {
            // Đang ẩn thì dùng bản đã chụp lúc ẩn, không đọc lại.
            on_closing(&self.tracker, &mut |s| khoa(&self.chup).push(s), Some(self.cua_so.as_ref()),
                       &*self.noi.bao_loi);
        }
        let co_khay = khoa(&self.khay).is_some() && !self.khay_chet.load(Ordering::SeqCst);
        if nen_an(co_khay, self.dang_thoat.load(Ordering::SeqCst), (self.noi.tat_may)()) {
            self.an.store(true, Ordering::SeqCst);
            let snap = khoa(&self.chup).last().copied();
            let (app, bao) = (self.app.clone(), self.noi.bao_loi.clone());
            (self.noi.nen)(Box::new(move || ghi_ui_window(&app, snap, &*bao)));
            let p = self.clone();
            (self.noi.nen)(Box::new(move || p.an_neu_con_an()));
            return true;
        }
        false
    }

    /// Mở lại (icon khay, /api/focus): hiện + đưa lên trước, cả chuỗi trên luồng giao diện.
    pub fn focus(&self) -> Result<(), String> {
        self.an.store(false, Ordering::SeqCst);
        // Cửa sổ hiện: trang tải từ giờ chạy hiệu ứng chuyển app bình thường.
        self.app.vfx_an.store(false, Ordering::SeqCst);
        let w = self.cua_so.clone();
        self.cua_so.tren_luong_giao_dien(Box::new(move || dua_len_truoc(w.as_ref())))
    }

    /// Khay ▸ Thoát hẳn.
    pub fn on_quit(&self) {
        if self.dang_thoat.swap(true, Ordering::SeqCst) {
            return; // bấm lần hai lúc chuỗi tắt còn đang chạy
        }
        if let Err(e) = self.cua_so.dong() {
            self.dang_thoat.store(false, Ordering::SeqCst); // chưa đóng được: để bấm lại, đừng kẹt ở khay
            (self.noi.bao_loi)(&format!("Không thoát được: {e}"));
        }
    }

    /// Khay chết ngoài ý muốn: từ giờ bấm X là đóng thật; hiện cửa sổ lên.
    pub fn on_lost(&self) {
        self.khay_chet.store(true, Ordering::SeqCst);
        drop(khoa(&self.khay).take());
        if let Err(e) = self.focus() {
            (self.noi.bao_loi)(&format!("Không hiện được cửa sổ: {e}"));
        }
    }

    /// Windows tắt máy / đăng xuất thật (WM_ENDSESSION): đóng tab Zalo của AutoZalo trước. WinForms của bản Python biến việc này
    /// thành `closing` rồi chuỗi tắt của `main` chạy tiếp (ghi ui.window, huỷ BOM, ngắt
    /// Tailscale); vòng sự kiện tao không có sự kiện đó, nên hệ cửa sổ gọi thẳng hàm này trên
    /// luồng giao diện — sau khi nó trả về Windows có thể giết tiến trình bất cứ lúc nào. Đang
    /// ẩn về khay thì dùng bản đã chụp lúc ẩn.
    pub fn khi_tat_may(&self, bom_dung: &dyn Fn(), tailscale_dong: &dyn Fn(&AppState)) {
        // Tab Zalo của AutoZalo đóng trước tiên: Windows có thể giết tiến trình bất cứ lúc nào sau đó.
        nuot(|| self.app.autozalo.dong_tab_rieng(self.app.he.epoch_ms()));
        if !self.an.load(Ordering::SeqCst) {
            on_closing(&self.tracker, &mut |s| khoa(&self.chup).push(s), Some(self.cua_so.as_ref()),
                       &*self.noi.bao_loi);
        }
        let snap = khoa(&self.chup).last().copied();
        ghi_ui_window(&self.app, snap, &*self.noi.bao_loi);
        nuot(bom_dung);
        nuot(|| tailscale_dong(&self.app));
    }

    /// Bấm Mở (hoặc mở exe lần 2) có thể lọt vào giữa lúc bấm X và lúc luồng phụ này chạy: khi
    /// đó việc ẩn đã lỗi thời.
    fn an_neu_con_an(&self) {
        if self.an.load(Ordering::SeqCst)
            && let Err(e) = self.cua_so.an()
        {
            (self.noi.bao_loi)(&e);
        }
    }

    /// Callback cho khay: giữ `Weak` — khay sống trong `Phien`, không được giữ ngược nó lại.
    fn goi_lai(self: &Arc<Self>) -> GoiLaiKhay {
        let (a, b, c) = (Arc::downgrade(self), Arc::downgrade(self), Arc::downgrade(self));
        GoiLaiKhay {
            flow: Some(Arc::downgrade(&self.app)),
            on_open: Arc::new(move || a.upgrade().map_or(Ok(()), |p| p.focus())),
            on_quit: Arc::new(move || {
                if let Some(p) = b.upgrade() {
                    p.on_quit();
                }
            }),
            on_lost: Arc::new(move || {
                if let Some(p) = c.upgrade() {
                    p.on_lost();
                }
            }),
        }
    }

    /// `kem` của `HeCuaSo::chay` chạy TRƯỚC khi cửa sổ được dựng. Icon lên sớm thì bấm
    /// Mở/Thoát hẳn sẽ gọi vào cửa sổ chưa có. Cửa sổ không bao giờ hiện thì không có khay —
    /// bấm X là tắt.
    fn bat_khay(self: &Arc<Self>) {
        if !self.da_hien.cho(self.noi.cho_hien) {
            (self.noi.bao_loi)("Cửa sổ chưa hiện, không dựng icon khay");
            return;
        }
        match (self.noi.tao_khay)(self.goi_lai()) {
            Ok(k) => *khoa(&self.khay) = k,
            Err(e) => (self.noi.bao_loi)(&format!("Không có icon khay: {e}")),
        }
        if self.khoi_dong_an() && (khoa(&self.khay).is_none() || self.khay_chet.load(Ordering::SeqCst)) {
            if let Err(e) = self.focus() { (self.noi.bao_loi)(&e); }
        }
    }
}

/// `_open_window`: tạo cửa sổ và chặn tới khi nó đóng, rồi ghi ui.window. `geometry` dùng khi
/// không hỏi được màn hình. Khay được dựng sau khi cửa sổ bắn `shown`.
pub fn mo_cua_so(he: &dyn HeCuaSo, app: &Arc<AppState>, url: &str, geometry: &HinhHoc, debug: bool,
                 noi: &NoiCuaSo) -> Result<(), String> {
    let screens = he.man_hinh();
    let geo = if screens.is_empty() { *geometry } else { initial_geometry(doc_ui_window(app).as_ref(), &screens) };
    let window = he.tao_cua_so(TITLE, url, &geo)?;
    let tracker = GeometryTracker::moi(window.clone(), Some(geo.hinh()))?;
    if geo.maximized {
        tracker.on_maximized();
    }
    let phien = Arc::new(Phien {
        cua_so: window,
        app: app.clone(),
        tracker,
        chup: Mutex::new(Vec::new()),
        an: AtomicBool::new(app.flow.hidden.load(Ordering::SeqCst)),
        dang_thoat: AtomicBool::new(false),
        khay: Mutex::new(None),
        khay_chet: AtomicBool::new(false),
        da_hien: SuKien::default(),
        noi: noi.clone(),
    });
    let w = Arc::downgrade(&phien);
    server::set_focus_hook(app, Some(Box::new(move || w.upgrade().map_or(Ok(()), |p| p.focus()))));
    let p = phien.clone();
    let kq = he.chay(&phien, Box::new(move || p.bat_khay()), debug);
    server::set_focus_hook(app, None);
    let khay = khoa(&phien.khay).take();
    if let Some(k) = khay {
        k.dung();
    }
    kq?;
    ghi_ui_window(app, khoa(&phien.chup).last().copied(), &*noi.bao_loi);
    Ok(())
}

// ---------------------------------------------------------------------------
// Điểm vào
// ---------------------------------------------------------------------------

/// Tham số của `main` ngoài các hàm tiêm vào (= `debug`, `port`, `db_path` của Python).
pub struct TuyChon {
    /// DevTools (F12) trong cửa sổ.
    pub debug: bool,
    pub port: u16,
    pub paths: Paths,
    pub he: Arc<dyn HeThong>,
    /// Chạy không `--data`: nhập TodoList.txt một lần (xem `server::build`).
    pub mac_dinh: bool,
    /// Chạy nền AutoZalo (nối Chrome Automating ở cổng 9222 nếu đang chạy). Test tắt để không nối CDP thật.
    pub autozalo: bool,
}

/// `open_window(url, geometry, debug)` — mặc định là `mo_cua_so` với cửa sổ + khay thật.
pub type MoCuaSoFn = dyn Fn(&Arc<AppState>, &str, &HinhHoc, bool) -> Result<(), String>;

/// `api.tailscale_close`: cửa sổ đã đóng — đang chia sẻ thì gỡ + ngắt.
pub fn tailscale_dong(app: &AppState) {
    tailscale::close(app.he.as_ref(), &app.dang_dong);
}

/// Hàm mặc định cho `main` (= giá trị mặc định các tham số của `desktop.main` Python).
pub const THONG_BAO: fn(&str, &str) = notify;
pub const TAILSCALE_DONG: fn(&AppState) = tailscale_dong;
pub const BOM_DUNG: fn() = crate::bom::chay::dung_khi_thoat;

/// `_open_window` mặc định của app: cửa sổ WebView2 + icon khay thật (chỉ có trên Windows).
pub fn mo_cua_so_that(app: &Arc<AppState>, url: &str, geometry: &HinhHoc, debug: bool) -> Result<(), String> {
    #[cfg(windows)]
    {
        let he = win::HeWry::moi(BOM_DUNG, TAILSCALE_DONG);
        mo_cua_so(&he, app, url, geometry, debug, &NoiCuaSo::moi(Arc::new(tray::tao_khay)))
    }
    #[cfg(not(windows))]
    {
        let _ = (app, url, geometry, debug);
        Err("cửa sổ desktop chỉ có trên Windows".to_string())
    }
}

/// `open_window` mặc định của `main`.
pub const MO_CUA_SO: fn(&Arc<AppState>, &str, &HinhHoc, bool) -> Result<(), String> = mo_cua_so_that;

/// Trang mở đầu của cửa sổ: `/flowdeck/` khi lần trước đang ở FlowDeck (`ui.app`) VÀ bản
/// build `web-flowdeck/` có thật — thiếu nó thì `/flowdeck/` là trang 404 không có dropdown
/// để quay lại, và lần mở sau lại rơi vào đúng trang đó.
pub fn duong_mo_dau(app: &AppState) -> &'static str {
    let ui_app = app.run_locked(|c| ui_settings::read_all(c).ok().and_then(|m|m.get("ui.app").cloned()));
    // Chưa có bản build của app đã chọn: mở Product Planner, không mở ra trang 404 không lối về.
    match ui_app.as_ref().and_then(|v| v.as_str()) {
        Some("flowdeck") if app.paths.web_flowdeck.join("index.html").is_file() => "/flowdeck/",
        Some("autozalo") if app.paths.web_autozalo.join("index.html").is_file() => "/autozalo/",
        _ => "/",
    }
}

/// `try: f() except Exception: pass` — lỗi ở bước dọn không được chặn việc thoát.
fn nuot(f: impl FnOnce()) {
    let _ = std::panic::catch_unwind(std::panic::AssertUnwindSafe(f));
}

/// `main`. Mã thoát: 0 = xong hoặc đã chuyển sang cửa sổ đang mở; 2 = không mở được; 1 = lỗi
/// mở DB (bản Python ném lên, pythonw thoát im lặng — ở đây báo câu lỗi).
pub fn main(opts: TuyChon, mo_cua_so: &MoCuaSoFn, thong_bao: &dyn Fn(&str, &str), tailscale_dong: &dyn Fn(&AppState),
            bom_dung: &dyn Fn()) -> i32 {
    let port = opts.port;
    match probe(port, PROBE_HET_GIO) {
        ThamDo::DangChay => {
            request_focus(port, FOCUS_HET_GIO);
            return 0;
        }
        ThamDo::Treo => {
            thong_bao(TITLE, MSG_TREO);
            return 2;
        }
        ThamDo::Cu => {
            thong_bao(TITLE, MSG_CU);
            return 2;
        }
        ThamDo::Khac => {
            thong_bao(TITLE, MSG_CONG_BAN);
            return 2;
        }
        ThamDo::Trong => {}
    }

    let h = match server::build(port, opts.paths, opts.he, opts.mac_dinh) {
        Ok(h) => Arc::new(h),
        Err(e) if e.starts_with("OSError") => {
            // Hai cú double-click gần nhau: cả hai thấy cổng trống, một bên bind trước. Bên
            // thua dò lại đúng một lần.
            if probe(port, PROBE_HET_GIO) == ThamDo::DangChay {
                request_focus(port, FOCUS_HET_GIO);
                return 0;
            }
            thong_bao(TITLE, MSG_CONG_BAN);
            return 2;
        }
        Err(e) => {
            thong_bao(TITLE, &e);
            return 1;
        }
    };
    if !opts.autozalo {
        h.app.autozalo.tat();
    }
    let h2 = h.clone();
    if h.app.he.tu_khoi_dong() {
        if let Err(e) = h.app.he.dat_tu_khoi_dong(true) { eprintln!("Không cập nhật được tự khởi động: {e}"); }
    }
    std::thread::spawn(move || server::run(&h2));

    let url = format!("http://127.0.0.1:{port}{}",duong_mo_dau(&h.app));
    let geometry = HinhHoc { x: 160, y: 90, width: DEFAULT_SIZE.0, height: DEFAULT_SIZE.1, maximized: false };
    if let Err(e) = mo_cua_so(&h.app, &url, &geometry, opts.debug) {
        thong_bao(TITLE, &MSG_WEBVIEW2.replace("{err}", &e));
        server::stop(&h);
        return 2;
    }

    // Đang bốc BOM: huỷ (giết cả cây tiến trình Claude) — không để `claude -p` chạy mồ côi sau
    // khi app đã thoát. Lỗi ở đây không được chặn việc thoát.
    nuot(bom_dung);
    // Đóng cửa sổ là ngắt truy cập từ xa (công tắc Tailscale). Làm TRƯỚC khi tắt server, và
    // không bao giờ để nó làm hỏng việc thoát.
    nuot(|| tailscale_dong(&h.app));
    server::stop(&h);
    // Lần hai: một lệnh bật đang chạy dở lúc đóng có thể đã kịp chia sẻ — server::stop() chờ
    // nó xong, giờ gỡ nốt.
    nuot(|| tailscale_dong(&h.app));
    0
}
