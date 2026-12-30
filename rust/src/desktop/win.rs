//! Cửa sổ WebView2 trên Windows (tao + wry) — bản thật của `HeCuaSo` / `CuaSo`, thay phần
//! pywebview (winforms + edgechromium) mà `app/desktop.py` dùng.
//!
//! Đây là file DUY NHẤT dùng crate cửa sổ (`tao`, `wry`); `tests/quet_nguon.rs` canh luật này.
//!
//! Đơn vị như pywebview: hình học cửa sổ (ui.window, `hinh`, `tao_cua_so`) là pixel LOGIC =
//! pixel vật lý / (DPI của cửa sổ / 96), tính cả khung (Form.Location / Form.Size, cắt phần lẻ
//! như `int()`); màn hình (`man_hinh`) cũng logic. Bản Python đọc màn hình trước khi tiến trình
//! bật DPI (toạ độ ảo hoá 96 DPI) rồi dựng Form ở chế độ DPI hệ thống; bản Rust chạy chế độ DPI
//! theo từng màn hình (tao) nên tự đổi đơn vị — trên một màn hình hai bản ra cùng số, ui.window
//! dùng chung được.
//!
//! Mọi lệnh tới cửa sổ chạy trên luồng giao diện (luồng chạy `chay` — luồng chính): gọi từ luồng
//! khác thì gửi một việc vào vòng sự kiện rồi chờ (= form.Invoke). Đọc hình học / trạng thái dùng
//! Win32 trực tiếp (không gửi thông điệp, gọi được từ mọi luồng).
use std::cell::{Cell, RefCell};
use std::panic::{AssertUnwindSafe, catch_unwind};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex, MutexGuard, Weak, mpsc};
use std::thread::ThreadId;
use std::time::{Duration, Instant};

use tao::dpi::LogicalSize;
use tao::event::{Event, StartCause, WindowEvent};
use tao::event_loop::{ControlFlow, EventLoop, EventLoopBuilder, EventLoopProxy};
use tao::platform::run_return::EventLoopExtRunReturn;
use tao::platform::windows::{WindowBuilderExtWindows, WindowExtWindows};
use tao::window::{Window, WindowBuilder};
use windows_sys::Win32::Foundation::{HWND, LPARAM, LRESULT, RECT, WPARAM};
use windows_sys::Win32::Graphics::Gdi::{GetMonitorInfoW, MONITOR_DEFAULTTONEAREST, MONITORINFO, MonitorFromWindow};
use windows_sys::Win32::UI::HiDpi::GetDpiForWindow;
use windows_sys::Win32::UI::Shell::{DefSubclassProc, RemoveWindowSubclass, SetWindowSubclass};
use windows_sys::Win32::UI::WindowsAndMessaging::{GetWindowPlacement, GetWindowRect, HWND_NOTOPMOST, HWND_TOPMOST,
                                                   IsIconic, IsWindow, IsZoomed, SW_SHOWMAXIMIZED, SW_SHOWNORMAL,
                                                   SWP_NOACTIVATE, SWP_NOMOVE, SWP_NOSIZE, SWP_NOZORDER, SetWindowPos,
                                                   ShowWindow, WINDOWPLACEMENT, WM_ENDSESSION};
use wry::{WebContext, WebViewBuilder};

use super::{CuaSo, Goc, HeCuaSo, Hinh, HinhHoc, MIN_SIZE, Phien, TrangThai, Viec};
use crate::api::AppState;
use crate::paths;

/// Chờ luồng giao diện làm xong một việc tối đa bao lâu (cửa sổ treo thì bên gọi được trả lỗi).
const CHO_GIAO_DIEN: Duration = Duration::from_secs(10);
const DA_DONG: &str = "cửa sổ đã đóng";
/// Mã subclass bắt WM_ENDSESSION.
const ID_TAT_MAY: usize = 0x5050;

fn khoa<T>(m: &Mutex<T>) -> MutexGuard<'_, T> {
    m.lock().unwrap_or_else(|e| e.into_inner())
}

/// Việc gửi vào vòng sự kiện.
pub enum Lenh {
    /// Chạy trên luồng giao diện (`tren_luong_giao_dien`).
    Chay(Viec),
    /// `destroy()`: đóng như bấm X (đi qua `closing`).
    Dong,
}

/// Một cửa sổ tao + WebView2 (= `webview.Window` + Form của nó).
pub struct CuaSoWry {
    window: Window,
    hwnd: isize,
    proxy: Mutex<EventLoopProxy<Lenh>>,
    /// Luồng giao diện.
    ui: ThreadId,
    /// Vòng giao diện đã dừng: mọi lệnh sau đó trả lỗi ngay.
    xong: AtomicBool,
    chinh: Weak<CuaSoWry>,
}

fn hinh_rect(r: &RECT) -> Hinh {
    Hinh { x: r.left as i64, y: r.top as i64, width: (r.right - r.left) as i64, height: (r.bottom - r.top) as i64 }
}

/// DPI/96 của cửa sổ (= `form._scale`); không hỏi được thì 1.
fn ti_le(h: HWND) -> f64 {
    // SAFETY: GetDpiForWindow nhận mọi HWND (cửa sổ không hợp lệ → 0).
    let dpi = unsafe { GetDpiForWindow(h) };
    if dpi == 0 { 1.0 } else { dpi as f64 / 96.0 }
}

/// rcNormalPosition của WINDOWPLACEMENT tính theo vùng làm việc (trừ thanh tác vụ nằm trên /
/// trái); RestoreBounds của WinForms theo toạ độ màn hình — độ lệch giữa hai gốc.
fn lech_vung_lam_viec(h: HWND) -> (i32, i32) {
    // SAFETY: MONITORINFO cục bộ, cbSize đặt đúng; HMONITOR null thì không gọi tiếp.
    unsafe {
        let m = MonitorFromWindow(h, MONITOR_DEFAULTTONEAREST);
        let mut mi: MONITORINFO = std::mem::zeroed();
        mi.cbSize = size_of::<MONITORINFO>() as u32;
        if m.is_null() || GetMonitorInfoW(m, &mut mi) == 0 {
            return (0, 0);
        }
        (mi.rcWork.left - mi.rcMonitor.left, mi.rcWork.top - mi.rcMonitor.top)
    }
}

impl CuaSoWry {
    fn hwnd(&self) -> HWND {
        self.hwnd as HWND
    }

    fn con(&self) -> bool {
        // SAFETY: IsWindow nhận mọi giá trị HWND.
        !self.xong.load(Ordering::SeqCst) && unsafe { IsWindow(self.hwnd()) } != 0
    }

    fn rect(&self) -> Option<RECT> {
        let mut r = RECT { left: 0, top: 0, right: 0, bottom: 0 };
        // SAFETY: con trỏ tới RECT cục bộ.
        (unsafe { GetWindowRect(self.hwnd(), &mut r) } != 0).then_some(r)
    }

    /// FormWindowState của cửa sổ.
    fn trang_thai(&self) -> TrangThai {
        // SAFETY: hai hàm Win32 không con trỏ.
        if unsafe { IsIconic(self.hwnd()) } != 0 {
            TrangThai::Minimized
        } else if unsafe { IsZoomed(self.hwnd()) } != 0 {
            TrangThai::Maximized
        } else {
            TrangThai::Normal
        }
    }

    fn gui(&self, l: Lenh) -> Result<(), String> {
        if self.xong.load(Ordering::SeqCst) {
            return Err(DA_DONG.into());
        }
        khoa(&self.proxy).send_event(l).map_err(|_| DA_DONG.to_string())
    }

    /// Chạy `f` với cửa sổ trên luồng giao diện, chờ xong.
    fn tren_ui(&self, f: impl FnOnce(&CuaSoWry) -> Result<(), String> + Send + 'static) -> Result<(), String> {
        if std::thread::current().id() == self.ui {
            return f(self);
        }
        let chinh = self.chinh.clone();
        self.tren_luong_giao_dien(Box::new(move || match chinh.upgrade() {
            Some(w) => f(&w),
            None => Err(DA_DONG.into()),
        }))
    }
}

impl CuaSo for CuaSoWry {
    fn hinh(&self) -> Result<Hinh, String> {
        if !self.con() {
            return Err(DA_DONG.into());
        }
        let r = self.rect().ok_or_else(|| std::io::Error::last_os_error().to_string())?;
        let s = ti_le(self.hwnd());
        // = get_position / get_size của pywebview: int(vật lý / scale).
        let l = |v: i32| (v as f64 / s) as i64;
        Ok(Hinh { x: l(r.left), y: l(r.top), width: l(r.right - r.left), height: l(r.bottom - r.top) })
    }

    fn goc(&self) -> Option<Goc> {
        if !self.con() {
            return None;
        }
        let bounds = hinh_rect(&self.rect()?);
        // SAFETY: WINDOWPLACEMENT cục bộ, length đặt đúng.
        let mut wp: WINDOWPLACEMENT = unsafe { std::mem::zeroed() };
        wp.length = size_of::<WINDOWPLACEMENT>() as u32;
        if unsafe { GetWindowPlacement(self.hwnd(), &mut wp) } == 0 {
            return None;
        }
        let (dx, dy) = lech_vung_lam_viec(self.hwnd());
        let n = &wp.rcNormalPosition;
        let restore = Hinh { x: (n.left + dx) as i64, y: (n.top + dy) as i64, width: (n.right - n.left) as i64,
                             height: (n.bottom - n.top) as i64 };
        Some(Goc { trang_thai: self.trang_thai(), bounds, restore, scale: ti_le(self.hwnd()) })
    }

    fn hien(&self) -> Result<(), String> {
        self.tren_ui(|w| {
            w.window.set_visible(true);
            Ok(())
        })
    }

    fn an(&self) -> Result<(), String> {
        self.tren_ui(|w| {
            w.window.set_visible(false);
            Ok(())
        })
    }

    fn khoi_phuc(&self) -> Result<(), String> {
        // = WindowState = Normal của WinForms: bỏ thu nhỏ VÀ bỏ phóng to (SW_RESTORE thì trở lại
        // phóng to). tao cập nhật cờ phóng to của nó qua WM_SIZE.
        self.tren_ui(|w| {
            // SAFETY: hàm Win32 không con trỏ.
            unsafe { ShowWindow(w.hwnd(), SW_SHOWNORMAL) };
            Ok(())
        })
    }

    fn len_truoc(&self) -> Result<(), String> {
        // = on_top = True; on_top = False của pywebview: Form.TopMost gọi SetWindowPos TOPMOST rồi
        // NOTOPMOST, CÓ kích hoạt cửa sổ. set_always_on_top của tao thêm SWP_NOACTIVATE (cửa sổ
        // lên trên mà không được chọn) nên gọi thẳng Win32.
        self.tren_ui(|w| {
            // SAFETY: hàm Win32 không con trỏ; HWND_TOPMOST / HWND_NOTOPMOST là hằng của Win32.
            unsafe {
                SetWindowPos(w.hwnd(), HWND_TOPMOST, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE);
                SetWindowPos(w.hwnd(), HWND_NOTOPMOST, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE);
            }
            Ok(())
        })
    }

    fn dong(&self) -> Result<(), String> {
        self.gui(Lenh::Dong)
    }

    fn tren_luong_giao_dien(&self, f: Box<dyn FnOnce() -> Result<(), String> + Send>) -> Result<(), String> {
        if std::thread::current().id() == self.ui {
            return f();
        }
        let (tx, rx) = mpsc::channel();
        self.gui(Lenh::Chay(Box::new(move || {
            let _ = tx.send(f());
        })))?;
        let han = Instant::now() + CHO_GIAO_DIEN;
        loop {
            match rx.recv_timeout(Duration::from_millis(100)) {
                Ok(kq) => return kq,
                Err(mpsc::RecvTimeoutError::Disconnected) => return Err(DA_DONG.into()),
                Err(mpsc::RecvTimeoutError::Timeout) => {
                    // Vòng sự kiện dừng trong lúc chờ: việc đã gửi sẽ không bao giờ chạy.
                    if self.xong.load(Ordering::SeqCst) {
                        return Err(DA_DONG.into());
                    }
                    if Instant::now() >= han {
                        return Err("cửa sổ không trả lời".into());
                    }
                }
            }
        }
    }
}

/// Dữ liệu của subclass bắt WM_ENDSESSION.
struct TatMay {
    phien: Weak<Phien>,
    bom_dung: fn(),
    tailscale_dong: fn(&AppState),
}

/// WinForms biến WM_QUERYENDSESSION thành FormClosing nên bản Python chạy hết chuỗi tắt khi
/// Windows tắt máy / đăng xuất; tao không có sự kiện đó (và không bao giờ chặn tắt máy). Khi
/// phiên Windows kết thúc thật (WM_ENDSESSION, wParam ≠ 0) dọn ngay ở đây.
unsafe extern "system" fn tat_may_proc(hwnd: HWND, msg: u32, wp: WPARAM, lp: LPARAM, _id: usize, du_lieu: usize) -> LRESULT {
    if msg == WM_ENDSESSION && wp != 0 {
        // SAFETY: du_lieu là Box<TatMay> sống tới khi gỡ subclass (sau vòng sự kiện).
        let d = unsafe { &*(du_lieu as *const TatMay) };
        let _ = catch_unwind(AssertUnwindSafe(|| {
            if let Some(p) = d.phien.upgrade() {
                p.khi_tat_may(&d.bom_dung, &d.tailscale_dong);
            }
        }));
    }
    // SAFETY: chuyển tiếp nguyên thông điệp cho thủ tục kế tiếp.
    unsafe { DefSubclassProc(hwnd, msg, wp, lp) }
}

/// Hệ cửa sổ thật (= module `webview`): một vòng sự kiện tao trên luồng gọi — luồng chính.
pub struct HeWry {
    el: RefCell<EventLoop<Lenh>>,
    cua_so: RefCell<Option<Arc<CuaSoWry>>>,
    url: RefCell<String>,
    maximized: Cell<bool>,
    bom_dung: fn(),
    tailscale_dong: fn(&AppState),
}

impl HeWry {
    /// `bom_dung` / `tailscale_dong`: chuỗi dọn khi Windows tắt máy / đăng xuất (như `main`).
    pub fn moi(bom_dung: fn(), tailscale_dong: fn(&AppState)) -> HeWry {
        HeWry { el: RefCell::new(EventLoopBuilder::<Lenh>::with_user_event().build()), cua_so: RefCell::default(),
                url: RefCell::default(), maximized: Cell::new(false), bom_dung, tailscale_dong }
    }
}

impl HeCuaSo for HeWry {
    fn man_hinh(&self) -> Vec<Hinh> {
        self.el.borrow().available_monitors()
            .map(|m| {
                let (p, s, k) = (m.position(), m.size(), m.scale_factor());
                let k = if k > 0.0 { k } else { 1.0 };
                let l = |v: f64| (v / k).round() as i64;
                Hinh { x: l(p.x as f64), y: l(p.y as f64), width: l(s.width as f64), height: l(s.height as f64) }
            })
            .collect()
    }

    fn tao_cua_so(&self, tieu_de: &str, url: &str, geo: &HinhHoc) -> Result<Arc<dyn CuaSo>, String> {
        let el = self.el.borrow();
        let window = WindowBuilder::new()
            .with_title(tieu_de)
            .with_visible(false)
            .with_min_inner_size(LogicalSize::new(MIN_SIZE.0 as f64, MIN_SIZE.1 as f64))
            .with_window_icon(tao::window::Icon::from_rgba(crate::desktop::tray::ICON_256.to_vec(), 256, 256).ok())
            .with_taskbar_icon(tao::window::Icon::from_rgba(crate::desktop::tray::ICON_256.to_vec(), 256, 256).ok())
            .build(&*el)
            .map_err(|e| e.to_string())?;
        let hwnd = window.hwnd();
        let h = hwnd as HWND;
        // = Location / Size của Form: logic × DPI/96 của cửa sổ, cả khung, cắt phần lẻ như int().
        let s = ti_le(h);
        let vl = |v: i64| (v as f64 * s) as i32;
        // SAFETY: cửa sổ vừa tạo; SWP_NOZORDER nên HWND chèn sau bị bỏ qua.
        unsafe {
            SetWindowPos(h, std::ptr::null_mut(), vl(geo.x), vl(geo.y), vl(geo.width), vl(geo.height),
                         SWP_NOZORDER | SWP_NOACTIVATE)
        };
        self.maximized.set(geo.maximized);
        *self.url.borrow_mut() = url.to_string();
        let proxy = el.create_proxy();
        let w = Arc::new_cyclic(|chinh| CuaSoWry { window, hwnd, proxy: Mutex::new(proxy), ui: std::thread::current().id(),
                                                   xong: AtomicBool::new(false), chinh: chinh.clone() });
        *self.cua_so.borrow_mut() = Some(w.clone());
        Ok(w)
    }

    fn chay(&self, phien: &Arc<Phien>, kem: Viec, debug: bool) -> Result<(), String> {
        let w = self.cua_so.borrow().clone().ok_or_else(|| "chưa tạo cửa sổ".to_string())?;
        // Không để WebView2 tự chọn chỗ: nó sinh thư mục "ProductPlanner.exe.WebView2" cạnh exe. Tạo sẵn thư mục, lỗi thì
        // để WebView2 báo. Thiếu WebView2 Runtime → lỗi ở đây.
        let ho_so = paths::ho_so_webview2(std::env::var_os("LOCALAPPDATA").as_deref(), &std::env::temp_dir());
        let _ = std::fs::create_dir_all(&ho_so);
        let mut ctx = WebContext::new(Some(ho_so));
        let url = self.url.borrow().clone();
        let mut tao = WebViewBuilder::new_with_web_context(&mut ctx).with_url(url).with_devtools(debug);
        if super::nen_toi(&phien.app) {
            tao = tao.with_background_color((0, 0, 0, 255));
        }
        let webview = tao.build(&w.window).map_err(|e| e.to_string())?;
        let du_lieu = Box::into_raw(Box::new(TatMay { phien: Arc::downgrade(phien), bom_dung: self.bom_dung,
                                                      tailscale_dong: self.tailscale_dong }));
        // SAFETY: du_lieu sống tới khi gỡ subclass bên dưới.
        unsafe { SetWindowSubclass(w.hwnd(), Some(tat_may_proc), ID_TAT_MAY, du_lieu as usize) };
        if self.maximized.get() && !phien.khoi_dong_an() {
            // Hiện thẳng ở trạng thái phóng to (cỡ thường đã đặt lúc tạo) — không nháy cỡ thường.
            // SAFETY: hàm Win32 không con trỏ.
            unsafe { ShowWindow(w.hwnd(), SW_SHOWMAXIMIZED) };
        }
        w.window.set_visible(!phien.khoi_dong_an());
        std::thread::spawn(kem);
        let (p, w2) = (phien.clone(), w.clone());
        let mut cu = w.trang_thai();
        self.el.borrow_mut().run_return(move |event, _, cf| {
            *cf = ControlFlow::Wait;
            match event {
                Event::NewEvents(StartCause::Init) => p.on_shown(),
                Event::WindowEvent { event: WindowEvent::Resized(_), .. } => {
                    // = on_resize của pywebview (winforms): `maximized` mỗi lần đang phóng to,
                    // `restored` khi về Normal từ thu nhỏ / phóng to, rồi `resized`.
                    let tt = w2.trang_thai();
                    if tt == TrangThai::Maximized {
                        p.on_maximized();
                    }
                    if tt == TrangThai::Normal && cu != TrangThai::Normal {
                        p.on_restored();
                    }
                    cu = tt;
                    p.on_resized();
                }
                Event::WindowEvent { event: WindowEvent::Moved(_), .. } => p.on_moved(),
                Event::WindowEvent { event: WindowEvent::CloseRequested, .. } | Event::UserEvent(Lenh::Dong) => {
                    if !p.closing() {
                        // Đóng thật: ẩn ngay — chuỗi tắt phía sau (Tailscale, server) không để lại
                        // một cửa sổ đứng hình.
                        w2.window.set_visible(false);
                        *cf = ControlFlow::Exit;
                    }
                }
                Event::UserEvent(Lenh::Chay(f)) => f(),
                _ => {}
            }
        });
        w.xong.store(true, Ordering::SeqCst);
        // SAFETY: gỡ đúng subclass đã gắn rồi mới giải phóng dữ liệu của nó.
        unsafe {
            RemoveWindowSubclass(w.hwnd(), Some(tat_may_proc), ID_TAT_MAY);
            drop(Box::from_raw(du_lieu));
        }
        drop(webview);
        drop(ctx);
        Ok(())
    }
}
