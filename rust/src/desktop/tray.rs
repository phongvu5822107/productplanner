//! Icon khay hệ thống: Mở Product Planner · Thoát hẳn — port `app/tray.py`.
//!
//! Đây là file DUY NHẤT dùng crate khay (`tray-icon`, menu của nó là `muda`); thiếu khay chỉ có
//! nghĩa là quay về hành vi cũ (đóng cửa sổ là tắt hẳn). `tests/quet_nguon.rs` canh luật này.
//!
//! `create()` chờ `setup` báo icon đã lên rồi mới trả `Tray`. Không được trả sớm: nơi gọi chỉ
//! ẩn cửa sổ khi đã có khay, mà cửa sổ ẩn không có icon là một tiến trình ma — không mở lại
//! được, không tắt được. Lỗi, quá hạn hay icon chết ngay lúc dựng đều trả `None` để nơi gọi giữ
//! hành vi cũ.
//!
//! Callback của menu KHÔNG chạy trên luồng khay: thư viện khay gọi hành động ngay trong vòng
//! bơm thông điệp của cửa sổ ẩn giữ icon. Callback gọi vào cửa sổ app (hiện/đóng là chuyển
//! sang luồng giao diện, đứng chờ) trong khi Show/Activate gửi ĐỒNG BỘ WM_ACTIVATEAPP tới mọi
//! cửa sổ top-level của tiến trình — kể cả cửa sổ của khay đang đứng chờ — là deadlock: cửa sổ
//! app "Not Responding" ngay khi bấm Mở. Nên hành động chỉ khởi một luồng rồi trả về ngay.
//!
//! `Tray::stop()` bật cờ dừng TRƯỚC khi dừng icon. Luồng khay kết thúc mà không qua `stop()`
//! nghĩa là khay chết ngoài ý muốn → `on_lost()`; nếu cờ bật sau, chính lệnh `stop()` lúc thoát
//! sẽ bị đọc thành khay chết và bật cửa sổ lên giữa lúc app đang tắt.
use std::panic::{AssertUnwindSafe, catch_unwind};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Condvar, Mutex, MutexGuard};
use std::thread::JoinHandle;
use std::time::Duration;

use super::{GoiLaiKhay, Khay};
use crate::py;

pub const TITLE: &str = "Product Planner";
/// Mục mặc định (bấm icon).
pub const MUC_MO: &str = "Mở Product Planner";
pub const MUC_THOAT: &str = "Thoát hẳn";
/// Hạn chờ icon lên (`timeout` của `create`).
pub const HET_GIO: Duration = Duration::from_secs(5);
/// Cạnh icon vẽ sẵn.
pub const CO_ANH: u32 = 64;

const HOA_ANH_DAO: [u8; 4] = [244, 163, 190, 255];
const NHUY: [u8; 4] = [255, 232, 240, 255];

fn khoa<T>(m: &Mutex<T>) -> MutexGuard<'_, T> {
    m.lock().unwrap_or_else(|e| e.into_inner())
}

// ---------------------------------------------------------------------------
// Ảnh icon — vẽ như ImageDraw.ellipse của Pillow (libImaging/Draw.c), không thêm file ảnh
// ---------------------------------------------------------------------------

/// `quarter_state` của Draw.c: một phần tư elip tâm (0, 0), bán trục a, b, trên lưới bước 2.
struct PhanTu {
    cx: i32,
    cy: i32,
    ex: i32,
    ey: i32,
    a2: i64,
    b2: i64,
    a2b2: i64,
    xong: bool,
}

impl PhanTu {
    fn moi(a: i32, b: i32) -> PhanTu {
        if a < 0 || b < 0 {
            return PhanTu { cx: 0, cy: 0, ex: 0, ey: 0, a2: 0, b2: 0, a2b2: 0, xong: true };
        }
        let (a2, b2) = (a as i64 * a as i64, b as i64 * b as i64);
        PhanTu { cx: a, cy: b % 2, ex: a % 2, ey: b, a2, b2, a2b2: a2 * b2, xong: false }
    }

    fn lech(&self, x: i64, y: i64) -> i64 {
        (self.a2 * y * y + self.b2 * x * x - self.a2b2).abs()
    }

    /// `quarter_next`.
    fn tiep(&mut self) -> Option<(i32, i32)> {
        if self.xong {
            return None;
        }
        let ra = (self.cx, self.cy);
        if self.cx == self.ex && self.cy == self.ey {
            self.xong = true;
        } else {
            let (cx, cy) = (self.cx as i64, self.cy as i64);
            let (mut nx, mut ny) = (self.cx, self.cy + 2);
            let mut nd = self.lech(nx as i64, ny as i64);
            if nx > 1 {
                let d = self.lech(cx - 2, cy + 2);
                if nd > d {
                    (nx, ny, nd) = (self.cx - 2, self.cy + 2, d);
                }
                let d = self.lech(cx - 2, cy);
                if nd > d {
                    (nx, ny) = (self.cx - 2, self.cy);
                }
            }
            (self.cx, self.cy) = (nx, ny);
        }
        Some(ra)
    }
}

/// `ellipse_state` của Draw.c: các đoạn ngang của elip dày `w` (tô kín: w = a + b).
struct Elip {
    ngoai: PhanTu,
    trong: PhanTu,
    py: i32,
    pl: i32,
    pr: i32,
    cy: [i32; 4],
    cl: [i32; 4],
    cr: [i32; 4],
    dem: usize,
    xong: bool,
    trai_nhat: i32,
}

impl Elip {
    fn moi(a: i32, b: i32, w: i32) -> Elip {
        let mut s = Elip { ngoai: PhanTu::moi(a, b), trong: PhanTu::moi(-1, -1), py: 0, pl: 0, pr: 0, cy: [0; 4],
                           cl: [0; 4], cr: [0; 4], dem: 0, xong: true, trai_nhat: a % 2 };
        if w >= 1
            && let Some((pr, py)) = s.ngoai.tiep()
        {
            (s.pr, s.py, s.xong) = (pr, py, false);
            s.trong = PhanTu::moi(a - 2 * (w - 1), b - 2 * (w - 1));
            s.pl = s.trai_nhat;
        }
        s
    }

    fn day(&mut self, l: i32, y: i32, r: i32) {
        (self.cl[self.dem], self.cy[self.dem], self.cr[self.dem]) = (l, y, r);
        self.dem += 1;
    }

    /// `ellipse_next`: (x0, y, x1) trên lưới bước 2.
    fn tiep(&mut self) -> Option<(i32, i32, i32)> {
        if self.dem == 0 {
            if self.xong {
                return None;
            }
            let (y, mut l, r) = (self.py, self.pl, self.pr);
            let (mut cx, mut cy) = (0, 0);
            let mut het = true;
            while let Some((x, yy)) = self.ngoai.tiep() {
                (cx, cy) = (x, yy);
                if cy > y {
                    het = false;
                    break;
                }
            }
            if het {
                self.xong = true;
            } else {
                (self.pr, self.py) = (cx, cy);
            }
            let mut het = true;
            while let Some((x, yy)) = self.trong.tiep() {
                (cx, cy) = (x, yy);
                if cy > y {
                    het = false;
                    break;
                }
                l = cx;
            }
            self.pl = if het { self.trai_nhat } else { cx };
            let trai = if l == 0 { 2 } else { l };
            if (l > 0 || l < r) && y > 0 {
                self.day(trai, y, r);
            }
            if y > 0 {
                self.day(-r, y, -l);
            }
            if l > 0 || l < r {
                self.day(trai, -y, r);
            }
            self.day(-r, -y, -l);
        }
        self.dem -= 1;
        Some((self.cl[self.dem], self.cy[self.dem], self.cr[self.dem]))
    }
}

/// `ellipseNew(…, fill=1)` + `hline32`: tô kín elip trong khung (x0, y0)–(x1, y1), không trộn
/// màu (ImageDraw của ảnh RGBA ghi thẳng điểm ảnh).
fn to_elip(anh: &mut [u8], n: i32, (x0, y0, x1, y1): (i32, i32, i32, i32), mau: [u8; 4]) {
    let (a, b) = (x1 - x0, y1 - y0);
    if a < 0 || b < 0 {
        return;
    }
    let mut st = Elip::moi(a, b, a + b);
    while let Some((xa, y, xb)) = st.tiep() {
        let (mut xa, y, mut xb) = (x0 + (xa + a) / 2, y0 + (y + b) / 2, x0 + (xb + a) / 2);
        if y < 0 || y >= n {
            continue;
        }
        if xa > xb {
            std::mem::swap(&mut xa, &mut xb);
        }
        if xa < 0 {
            xa = 0;
        } else if xa >= n {
            continue;
        }
        if xb < 0 {
            continue;
        } else if xb >= n {
            xb = n - 1;
        }
        for x in xa..=xb {
            let i = ((y * n + x) * 4) as usize;
            anh[i..i + 4].copy_from_slice(&mau);
        }
    }
}

/// Icon của app (hộp hồng, nền trong) — RGBA từng dòng, sinh từ `assets/icon.png`. Bản 64 cho
/// khay, bản 256 cho cửa sổ / taskbar; icon của file exe là `assets/icon.ico` (xem `build.rs`).
pub const ICON_64: &[u8] = include_bytes!("icon_64.rgba");
pub const ICON_256: &[u8] = include_bytes!("icon_256.rgba");

/// `make_image`: icon tròn màu hoa anh đào `size`×`size`, RGBA từng dòng — đúng từng điểm ảnh
/// bản Pillow vẽ (test so với golden).
pub fn make_image(size: u32) -> Vec<u8> {
    let n = size as i32;
    let mut anh = vec![0u8; size as usize * size as usize * 4];
    let le = (n / 16).max(1);
    to_elip(&mut anh, n, (le, le, n - 1 - le, n - 1 - le), HOA_ANH_DAO);
    // Toạ độ số thực → (int) như _draw_ellipse của Pillow (cắt phần lẻ).
    let (tam, r) = (size as f64 / 2.0, size as f64 / 6.0);
    let (dau, cuoi) = ((tam - r) as i32, (tam + r) as i32);
    to_elip(&mut anh, n, (dau, dau, cuoi, cuoi), NHUY);
    anh
}

// ---------------------------------------------------------------------------
// Chỗ nối thay pystray
// ---------------------------------------------------------------------------

/// Một hành động không tham số.
pub type HanhDong = Arc<dyn Fn() + Send + Sync>;

/// Một mục menu khay (= `pystray.MenuItem`).
#[derive(Clone)]
pub struct MucMenu {
    pub enabled: bool,
    pub dong: Option<Arc<dyn Fn() -> (String,Option<bool>) + Send + Sync>>,
    pub chu: &'static str,
    pub hanh_dong: HanhDong,
    /// Mục chạy khi bấm icon.
    pub mac_dinh: bool,
}

/// Icon khay (= `pystray.Icon`).
pub trait Icon: Send + Sync {
    /// `icon.run(setup)`: chạy vòng của icon trên luồng gọi tới khi `stop()`; gọi `setup` khi
    /// icon đã dựng xong.
    fn run(&self, setup: &mut dyn FnMut()) -> Result<(), String>;
    /// `icon.visible = True`.
    fn hien(&self) -> Result<(), String>;
    /// `icon.stop()`.
    fn stop(&self);
}

/// Thư viện khay (= module `pystray`).
pub trait ThuVien: Send + Sync {
    /// `pystray.Icon(ten, anh, tieu_de, menu)`; `anh` là RGBA vuông `co`×`co`.
    fn tao_icon(&self, ten: &str, anh: &[u8], co: u32, tieu_de: &str, menu: Vec<MucMenu>) -> Result<Arc<dyn Icon>, String>;
}

/// Thư viện khay thật của máy này (= `import pystray`).
fn thu_vien_that() -> Result<Arc<dyn ThuVien>, String> {
    #[cfg(windows)]
    {
        Ok(Arc::new(that::ThuVienThat))
    }
    #[cfg(not(windows))]
    Err("không có khay hệ thống trên nền này".to_string())
}

/// Tham số của `create` ngoài ba callback (= `pystray=`, `image=`, `timeout=`) và chỗ in lỗi.
#[derive(Clone)]
pub struct TuyChon {
    /// None = thư viện thật của máy.
    pub thu_vien: Option<Arc<dyn ThuVien>>,
    /// (RGBA, cạnh); None = `make_image(CO_ANH)`.
    pub anh: Option<(Vec<u8>, u32)>,
    pub het_gio: Duration,
    pub bao_loi: Arc<dyn Fn(&str) + Send + Sync>,
}

impl TuyChon {
    /// Khay thật, ảnh vẽ sẵn, chờ `HET_GIO`, lỗi ra stderr.
    pub fn mac_dinh() -> TuyChon {
        TuyChon { thu_vien: None, anh: None, het_gio: HET_GIO, bao_loi: Arc::new(|s: &str| eprintln!("{s}")) }
    }
}

/// Câu của một panic (= `str(exc)`).
fn chu_panic(p: &(dyn std::any::Any + Send)) -> String {
    p.downcast_ref::<String>().cloned().or_else(|| p.downcast_ref::<&str>().map(|s| s.to_string())).unwrap_or_default()
}

/// Tay cầm icon đang chạy (= `tray.Tray`).
pub struct Tray {
    icon: Arc<dyn Icon>,
    dang_dung: Arc<AtomicBool>,
    luong: Mutex<Option<JoinHandle<()>>>,
}

impl Tray {
    /// Gỡ icon. Gọi mấy lần cũng được, nuốt mọi lỗi.
    pub fn stop(&self) {
        self.dang_dung.store(true, Ordering::SeqCst); // TRƯỚC icon.stop(): xem đầu module
        let _ = catch_unwind(AssertUnwindSafe(|| self.icon.stop()));
    }

    /// Luồng khay còn chạy (= `tray.thread.is_alive()`).
    pub fn con_song(&self) -> bool {
        khoa(&self.luong).as_ref().is_some_and(|h| !h.is_finished())
    }
}

impl Khay for Tray {
    fn dung(&self) {
        self.stop();
    }

    fn con_song(&self) -> bool {
        Tray::con_song(self)
    }
}

/// `_rieng`: hành động cho thư viện khay — chạy `f` trên một luồng riêng, trả về ngay.
fn rieng(f: Arc<dyn Fn() -> Result<(), String> + Send + Sync>, bao_loi: Arc<dyn Fn(&str) + Send + Sync>) -> HanhDong {
    Arc::new(move || {
        let (f, bao_loi) = (f.clone(), bao_loi.clone());
        let _ = std::thread::Builder::new().name("khay-menu".into()).spawn(move || {
            let loi = match catch_unwind(AssertUnwindSafe(|| f())) {
                Ok(Ok(())) => return,
                Ok(Err(e)) => e,
                Err(p) => chu_panic(&*p),
            };
            bao_loi(&format!("Lỗi ở menu khay: {loi}"));
        });
    })
}

/// `_bao_loi`.
fn bao_loi(tc: &TuyChon, loi: &str) {
    (tc.bao_loi)(&format!("Không có icon khay: {loi}"));
}

/// Cờ chờ được (= `threading.Event`).
#[derive(Default)]
struct Co {
    m: Mutex<bool>,
    cv: Condvar,
}

impl Co {
    fn dat(&self) {
        *khoa(&self.m) = true;
        self.cv.notify_all();
    }

    fn cho(&self, het: Duration) -> bool {
        let g = khoa(&self.m);
        *self.cv.wait_timeout_while(g, het, |da| !*da).unwrap_or_else(|e| e.into_inner()).0
    }
}

#[derive(Default)]
struct TrangThai {
    san_sang: bool,
    loi: Option<String>,
}

/// Phần chung giữa `create` và luồng khay.
struct Chung {
    icon: Arc<dyn Icon>,
    trang: Mutex<TrangThai>,
    /// setup xong HOẶC luồng khay đã kết thúc.
    bao: Co,
    /// `create()` đã trả xong — on_lost chỉ đến sau đó.
    da_tra: Co,
    dang_dung: Arc<AtomicBool>,
    het_gio: Duration,
    on_lost: Arc<dyn Fn() + Send + Sync>,
    bao_loi: Arc<dyn Fn(&str) + Send + Sync>,
}

/// `create.chay`: thân luồng khay (`create.setup` là closure truyền cho `run`).
fn chay_khay(c: &Chung) {
    let kq = catch_unwind(AssertUnwindSafe(|| {
        c.icon.run(&mut || {
            match c.icon.hien() {
                Ok(()) => khoa(&c.trang).san_sang = true,
                Err(e) => khoa(&c.trang).loi = Some(e),
            }
            c.bao.dat();
        })
    }));
    let loi = match kq {
        Ok(Ok(())) => None,
        Ok(Err(e)) => Some(e),
        Err(p) => Some(chu_panic(&*p)),
    };
    let san_sang = {
        let mut t = khoa(&c.trang);
        if t.loi.is_none() {
            t.loi = loi;
        }
        t.san_sang
    };
    c.bao.dat();
    if san_sang && !c.dang_dung.load(Ordering::SeqCst) {
        c.da_tra.cho(c.het_gio + Duration::from_secs(1));
        if let Err(p) = catch_unwind(AssertUnwindSafe(|| (c.on_lost)())) {
            (c.bao_loi)(&format!("Lỗi khi khay dừng: {}", chu_panic(&*p)));
        }
    }
}

/// `create`: dựng icon khay trên luồng riêng. Trả `Tray`, hoặc `None` nếu không có khay.
pub fn create(cb: GoiLaiKhay, tc: &TuyChon) -> Option<Tray> {
    let thu_vien = match &tc.thu_vien {
        Some(t) => t.clone(),
        None => match thu_vien_that() {
            Ok(t) => t,
            Err(e) => {
                bao_loi(tc, &e);
                return None;
            }
        },
    };
    let (anh, co) = tc.anh.clone().unwrap_or_else(|| (ICON_64.to_vec(), 64));
    if co == 0 || anh.len() as u64 != co as u64 * co as u64 * 4 {
        bao_loi(tc, &format!("ảnh icon phải là RGBA {co}×{co}"));
        return None;
    }
    let on_quit = cb.on_quit.clone();
    let mut menu = vec![
        MucMenu { enabled:true, dong:None, chu: MUC_MO, hanh_dong: rieng(cb.on_open.clone(), tc.bao_loi.clone()), mac_dinh: true },
        MucMenu { chu: MUC_THOAT, hanh_dong: rieng(Arc::new(move || {
                      on_quit();
                      Ok(())
                  }), tc.bao_loi.clone()),
                  mac_dinh: false, enabled:true, dong:None },
    ];
    if let Some(weak) = cb.flow {
        let (a,a2,b,c) = (weak.clone(),weak.clone(),weak.clone(),weak);
        menu.insert(1,MucMenu {chu:"FlowDeck: rảnh",enabled:false,mac_dinh:false,hanh_dong:Arc::new(||{}),dong:Some(Arc::new(move || {
            let running = a.upgrade().map(|app| crate::flow::engine::dang_chay(&app)).unwrap_or_default();
            let names=running.iter().filter_map(|v|v["workflowName"].as_str()).collect::<Vec<_>>().join(", ");
            (if names.is_empty(){"FlowDeck: rảnh".into()}else{format!("FlowDeck: đang chạy {names}")},None)
        }))});
        let z = a2.clone();
        menu.insert(2,MucMenu {chu:"AutoZalo: tắt",enabled:false,mac_dinh:false,hanh_dong:Arc::new(||{}),dong:Some(Arc::new(move || {
            (z.upgrade().map(|app| app.autozalo.dong_khay()).unwrap_or_else(|| "AutoZalo: tắt".into()),None)
        }))});
        menu.insert(3,MucMenu {chu:"Tự khởi động cùng Windows",enabled:true,mac_dinh:false,
            hanh_dong:rieng(Arc::new(move || {if let Some(app)=b.upgrade(){app.he.dat_tu_khoi_dong(!app.he.tu_khoi_dong())?;}Ok(())}),tc.bao_loi.clone()),
            dong:Some(Arc::new(move ||("Tự khởi động cùng Windows".into(),Some(c.upgrade().is_some_and(|app|app.he.tu_khoi_dong())))))});
    }
    let icon = match catch_unwind(AssertUnwindSafe(|| thu_vien.tao_icon("productplanner", &anh, co, TITLE, menu))) {
        Ok(Ok(i)) => i,
        Ok(Err(e)) => {
            bao_loi(tc, &e);
            return None;
        }
        Err(p) => {
            bao_loi(tc, &chu_panic(&*p));
            return None;
        }
    };
    let chung = Arc::new(Chung { icon: icon.clone(), trang: Mutex::default(), bao: Co::default(), da_tra: Co::default(),
                                 dang_dung: Arc::new(AtomicBool::new(false)), het_gio: tc.het_gio,
                                 on_lost: cb.on_lost.clone(), bao_loi: tc.bao_loi.clone() });
    let c = chung.clone();
    let luong = match std::thread::Builder::new().name("khay".into()).spawn(move || chay_khay(&c)) {
        Ok(h) => h,
        Err(e) => {
            bao_loi(tc, &e.to_string());
            return None;
        }
    };
    let tray = Tray { icon, dang_dung: chung.dang_dung.clone(), luong: Mutex::new(Some(luong)) };
    chung.bao.cho(tc.het_gio);
    let (san_sang, loi) = {
        let t = khoa(&chung.trang);
        (t.san_sang, t.loi.clone())
    };
    if !san_sang {
        tray.stop();
        let loi = loi.unwrap_or_else(|| format!("icon chưa lên sau {} giây", py::fmt_g(tc.het_gio.as_secs_f64(), 6)));
        bao_loi(tc, &loi);
        return None;
    }
    chung.da_tra.dat();
    Some(tray)
}

/// `make_tray` mặc định của desktop: khay thật, lỗi ra stderr.
pub fn tao_khay(cb: GoiLaiKhay) -> Result<Option<Box<dyn Khay>>, String> {
    Ok(create(cb, &TuyChon::mac_dinh()).map(|t| Box::new(t) as Box<dyn Khay>))
}

// ---------------------------------------------------------------------------
// Khay thật trên Windows: tray-icon + vòng thông điệp Win32 trên luồng khay
// ---------------------------------------------------------------------------

/// Thông báo nền không chặn worker. Bản server không có khay chỉ ghi stderr.
pub fn thong_bao(title:&str,text:&str){
    #[cfg(windows)] if that::day_thong_bao(title,text){return;}
    super::ghi_thong_bao(&mut std::io::stderr(),title,text);
}

#[cfg(windows)]
mod that {
    use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
    use std::sync::{Arc, Mutex, Once};

    use tray_icon::menu::{Menu, MenuEvent, MenuId, MenuItem, CheckMenuItem};
    use tray_icon::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
    use windows_sys::Win32::System::Threading::GetCurrentThreadId;
    use windows_sys::Win32::UI::WindowsAndMessaging::{DispatchMessageW, GetMessageW, MSG, PM_NOREMOVE, PeekMessageW,
                                                       PostThreadMessageW, TranslateMessage, WM_QUIT, SetTimer, KillTimer};

    use super::{HanhDong, Icon, MucMenu, ThuVien, khoa};

    /// Hành động của icon đang chạy. Handler sự kiện của tray-icon / muda chỉ gắn được MỘT lần
    /// cho cả tiến trình (OnceLock, và sự kiện đến trước khi gắn sẽ khoá nó thành "không có") —
    /// nên gắn một lần, trước khi dựng icon, và tra hành động qua bảng này.
    struct Bang {
        muc: Vec<(MenuId, HanhDong)>,
        mac_dinh: Option<HanhDong>,
    }

    static BANG: Mutex<Option<Bang>> = Mutex::new(None);
    static GAN: Once = Once::new();
    const GUID_KHAY:u128=0x8b8cce4c_358e_4d2b_892f_91d854b63b72;
    static CO_KHAY:AtomicBool=AtomicBool::new(false);
    static THONG_BAO:Mutex<std::collections::VecDeque<(String,String)>>=Mutex::new(std::collections::VecDeque::new());
    pub(super) fn day_thong_bao(title:&str,text:&str)->bool{
        if !CO_KHAY.load(Ordering::Acquire){return false;}
        let mut q=khoa(&THONG_BAO);if q.len()>=32{q.pop_front();}
        q.push_back((title.chars().take(63).collect(),text.chars().take(255).collect()));true
    }
    fn ghi_utf16<const N:usize>(out:&mut [u16;N],s:&str){
        let mut i=0;for ch in s.chars(){if ch=='\0'{continue;}let mut b=[0;2];let u=ch.encode_utf16(&mut b);if i+u.len()>=N{break;}out[i..i+u.len()].copy_from_slice(u);i+=u.len();}
    }
    struct KhayDangChay;
    impl Drop for KhayDangChay {fn drop(&mut self){CO_KHAY.store(false,Ordering::Release);khoa(&THONG_BAO).clear();}}
    fn hien_thong_bao(hwnd:windows_sys::Win32::Foundation::HWND,title:&str,text:&str){
        use windows_sys::Win32::UI::Shell::{NOTIFYICONDATAW,Shell_NotifyIconW,NIM_MODIFY,NIF_GUID,NIF_INFO,NIIF_INFO};
        // GUID nhận diện đúng icon đang có; không tạo icon thứ hai hay cửa sổ hộp thoại.
        let mut n:NOTIFYICONDATAW=unsafe{std::mem::zeroed()};n.cbSize=std::mem::size_of::<NOTIFYICONDATAW>() as u32;
        n.hWnd=hwnd;n.guidItem=windows_sys::core::GUID::from_u128(GUID_KHAY);n.uFlags=NIF_GUID|NIF_INFO;n.dwInfoFlags=NIIF_INFO;
        ghi_utf16(&mut n.szInfoTitle,title);ghi_utf16(&mut n.szInfo,text);
        if unsafe{Shell_NotifyIconW(NIM_MODIFY,&n)}==0{super::super::ghi_thong_bao(&mut std::io::stderr(),title,text);}
    }

    fn gan_xu_ly() {
        GAN.call_once(|| {
            MenuEvent::set_event_handler(Some(|e: MenuEvent| {
                let f = khoa(&BANG).as_ref().and_then(|b| b.muc.iter().find(|(id, _)| *id == e.id).map(|(_, f)| f.clone()));
                if let Some(f) = f {
                    f();
                }
            }));
            // Bấm icon (thả chuột trái) = mục mặc định, như pystray trên Windows.
            TrayIconEvent::set_event_handler(Some(|e: TrayIconEvent| {
                if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = e {
                    let f = khoa(&BANG).as_ref().and_then(|b| b.mac_dinh.clone());
                    if let Some(f) = f {
                        f();
                    }
                }
            }));
        });
    }

    pub struct ThuVienThat;

    impl ThuVien for ThuVienThat {
        fn tao_icon(&self, _ten: &str, anh: &[u8], co: u32, tieu_de: &str, menu: Vec<MucMenu>)
                    -> Result<Arc<dyn Icon>, String> {
            // Ảnh hỏng báo ngay ở đây (= Pillow / pystray.Icon ném lỗi trong create).
            tray_icon::Icon::from_rgba(anh.to_vec(), co, co).map_err(|e| e.to_string())?;
            Ok(Arc::new(IconThat { anh: anh.to_vec(), co, tieu_de: tieu_de.to_string(), menu,
                                   luong: AtomicU32::new(0), dung: AtomicBool::new(false) }))
        }
    }

    struct IconThat {
        anh: Vec<u8>,
        co: u32,
        tieu_de: String,
        menu: Vec<MucMenu>,
        /// Mã luồng khay (để `stop` gửi WM_QUIT); 0 = `run` chưa chạy.
        luong: AtomicU32,
        dung: AtomicBool,
    }

    impl Icon for IconThat {
        fn run(&self, setup: &mut dyn FnMut()) -> Result<(), String> {
            // SAFETY: các hàm Win32 dưới đây chỉ nhận con trỏ tới MSG cục bộ còn sống.
            let mut msg: MSG = unsafe { std::mem::zeroed() };
            self.luong.store(unsafe { GetCurrentThreadId() }, Ordering::SeqCst);
            // Tạo hàng đợi thông điệp TRƯỚC khi xét cờ dừng: `stop` bật cờ rồi mới đọc mã luồng,
            // nên hoặc thấy cờ ở đây, hoặc WM_QUIT của nó vào được hàng đợi.
            unsafe { PeekMessageW(&mut msg, std::ptr::null_mut(), 0, 0, PM_NOREMOVE) };
            if self.dung.load(Ordering::SeqCst) {
                return Ok(());
            }
            gan_xu_ly();
            let menu = Menu::new();
            let mut muc = Vec::new();
            let mut mac_dinh = None;
            let mut text_items = Vec::new();
            let mut check_items = Vec::new();
            for m in &self.menu {
                let (label,checked)=m.dong.as_ref().map(|f|f()).unwrap_or((m.chu.into(),None));
                if let Some(checked)=checked {
                    let item=CheckMenuItem::new(label,m.enabled,checked,None);
                    menu.append(&item).map_err(|e|e.to_string())?;
                    muc.push((item.id().clone(),m.hanh_dong.clone()));
                    if let Some(f)=&m.dong {check_items.push((item,f.clone()));}
                } else {
                    let item = MenuItem::new(label, m.enabled, None);
                    menu.append(&item).map_err(|e| e.to_string())?;
                    muc.push((item.id().clone(), m.hanh_dong.clone()));
                    if let Some(f)=&m.dong {text_items.push((item,f.clone()));}
                }
                if m.mac_dinh {
                    mac_dinh = Some(m.hanh_dong.clone());
                }
            }
            *khoa(&BANG) = Some(Bang { muc, mac_dinh });
            let anh = tray_icon::Icon::from_rgba(self.anh.clone(), self.co, self.co).map_err(|e| e.to_string())?;
            let khay = TrayIconBuilder::new()
                .with_guid(GUID_KHAY)
                .with_tooltip(&self.tieu_de)
                .with_icon(anh)
                .with_menu(Box::new(menu))
                .with_menu_on_left_click(false)
                .build()
                .map_err(|e| e.to_string())?;
            // tray-icon hiện icon ngay khi dựng (Explorer khởi động lại thì nó tự đăng ký lại).
            CO_KHAY.store(true,Ordering::Release);let _guard=KhayDangChay;
            setup();
            let timer=unsafe {SetTimer(std::ptr::null_mut(),0,1000,None)};
            let mut thong_bao_cu=std::time::Instant::now()-std::time::Duration::from_secs(6);
            loop {
                let r = unsafe { GetMessageW(&mut msg, std::ptr::null_mut(), 0, 0) };
                if r == 0 || r == -1 {
                    break;
                }
                unsafe {
                    TranslateMessage(&msg);
                    DispatchMessageW(&msg);
                }
                for (item,f) in &text_items { item.set_text(f().0); }
                for (item,f) in &check_items { let (label,checked)=f();item.set_text(label);item.set_checked(checked.unwrap_or(false)); }
                if thong_bao_cu.elapsed()>=std::time::Duration::from_secs(6){
                    if let Some((title,text))=khoa(&THONG_BAO).pop_front(){hien_thong_bao(khay.window_handle(),&title,&text);thong_bao_cu=std::time::Instant::now();}
                }
            }
            if timer!=0 {unsafe {KillTimer(std::ptr::null_mut(),timer);}}
            *khoa(&BANG) = None;
            drop(khay); // gỡ icon + huỷ cửa sổ ẩn — trên đúng luồng đã tạo
            Ok(())
        }

        fn hien(&self) -> Result<(), String> {
            Ok(())
        }

        fn stop(&self) {
            self.dung.store(true, Ordering::SeqCst);
            let id = self.luong.load(Ordering::SeqCst);
            if id != 0 {
                // SAFETY: hàm Win32 không con trỏ; luồng đã thoát thì chỉ trả FALSE.
                unsafe { PostThreadMessageW(id, WM_QUIT, 0, 0) };
            }
        }
    }
    #[cfg(test)] mod test_thong_bao {
        #[test] fn cat_utf16_khong_cat_doi_emoji(){let mut b=[0;4];super::ghi_utf16(&mut b,"A😀Z");assert_eq!(String::from_utf16(&b[..3]).unwrap(),"A😀");assert_eq!(b[3],0);}
    }
}
