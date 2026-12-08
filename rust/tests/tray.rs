//! Port tests/test_tray.py: khay bằng thư viện khay giả — không cần khay thật.
//!
//! Thư viện giả có bốn kiểu, quyết định `Icon::run` làm gì:
//!   Chay  gọi setup rồi chờ stop() — khay sống bình thường
//!   Chet  gọi setup rồi trả về ngay — luồng khay chết ngoài ý muốn
//!   Loi   lỗi trước khi gọi setup — khay không dựng được
//!   Treo  không bao giờ gọi setup, chờ stop() — icon không lên
use std::path::Path;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::sync::{Arc, Condvar, Mutex};
use std::thread::{self, ThreadId};
use std::time::{Duration, Instant};

use productplanner::desktop::GoiLaiKhay;
use productplanner::desktop::tray::{self, Icon, MucMenu, ThuVien, Tray, TuyChon};

#[derive(Clone, Copy, PartialEq)]
enum Kieu {
    Chay,
    Chet,
    Loi,
    Treo,
}

/// Cờ chờ được (= threading.Event).
#[derive(Default)]
struct Co {
    m: Mutex<bool>,
    cv: Condvar,
}

impl Co {
    fn dat(&self) {
        *self.m.lock().unwrap() = true;
        self.cv.notify_all();
    }

    fn cho(&self, het: Duration) -> bool {
        let g = self.m.lock().unwrap();
        *self.cv.wait_timeout_while(g, het, |da| !*da).unwrap().0
    }

    fn da(&self) -> bool {
        *self.m.lock().unwrap()
    }
}

struct IconGia {
    tieu_de: String,
    menu: Vec<MucMenu>,
    visible: AtomicBool,
    stopped: Co,
    /// run() đã trả về.
    ended: Co,
    kieu: Kieu,
}

impl IconGia {
    fn than(&self, setup: &mut dyn FnMut()) -> Result<(), String> {
        if self.kieu == Kieu::Loi {
            return Err("không dựng được khay".into());
        }
        if self.kieu != Kieu::Treo {
            setup();
        }
        if self.kieu == Kieu::Chet {
            return Ok(());
        }
        self.stopped.cho(Duration::from_secs(5)); // Chay và Treo: chờ stop()
        Ok(())
    }
}

impl Icon for IconGia {
    fn run(&self, setup: &mut dyn FnMut()) -> Result<(), String> {
        let kq = self.than(setup);
        self.ended.dat();
        kq
    }

    fn hien(&self) -> Result<(), String> {
        self.visible.store(true, Ordering::SeqCst);
        Ok(())
    }

    fn stop(&self) {
        // Xấu nhất có thể xảy ra: luồng khay kết thúc TRƯỚC khi stop() trả về. Nếu Tray::stop()
        // chưa bật cờ thì on_lost bị gọi oan.
        self.stopped.dat();
        self.ended.cho(Duration::from_secs(1));
    }
}

/// Thư viện khay giả; `icons` giữ mọi icon đã dựng.
struct ThuVienGia {
    kieu: Kieu,
    icons: Mutex<Vec<Arc<IconGia>>>,
}

impl ThuVien for ThuVienGia {
    fn tao_icon(&self, ten: &str, _anh: &[u8], _co: u32, tieu_de: &str, menu: Vec<MucMenu>)
                -> Result<Arc<dyn Icon>, String> {
        assert_eq!(ten, "productplanner");
        let i = Arc::new(IconGia { tieu_de: tieu_de.into(), menu, visible: AtomicBool::new(false), stopped: Co::default(),
                                   ended: Co::default(), kieu: self.kieu });
        self.icons.lock().unwrap().push(i.clone());
        Ok(i)
    }
}

/// Ba callback đếm số lần được gọi.
#[derive(Default)]
struct Goi {
    mo: AtomicUsize,
    thoat: AtomicUsize,
    mat: AtomicUsize,
}

impl Goi {
    fn cb(self: &Arc<Self>) -> GoiLaiKhay {
        let (a, b, c) = (self.clone(), self.clone(), self.clone());
        GoiLaiKhay {
            flow: None,
            on_open: Arc::new(move || {
                a.mo.fetch_add(1, Ordering::SeqCst);
                Ok(())
            }),
            on_quit: Arc::new(move || {
                b.thoat.fetch_add(1, Ordering::SeqCst);
            }),
            on_lost: Arc::new(move || {
                c.mat.fetch_add(1, Ordering::SeqCst);
            }),
        }
    }

    fn so(&self) -> (usize, usize, usize) {
        (self.mo.load(Ordering::SeqCst), self.thoat.load(Ordering::SeqCst), self.mat.load(Ordering::SeqCst))
    }
}

/// Một lần `create`; Drop gỡ khay (= addCleanup(t.stop)).
struct Tao {
    t: Option<Tray>,
    gia: Arc<ThuVienGia>,
    goi: Arc<Goi>,
    loi: Arc<Mutex<Vec<String>>>,
}

impl Drop for Tao {
    fn drop(&mut self) {
        if let Some(t) = &self.t {
            t.stop();
        }
    }
}

impl Tao {
    fn icon(&self) -> Arc<IconGia> {
        self.gia.icons.lock().unwrap()[0].clone()
    }

    fn tray(&self) -> &Tray {
        self.t.as_ref().expect("không có khay")
    }
}

fn tuy_chon(thu_vien: Arc<dyn ThuVien>, het_gio: Duration, loi: &Arc<Mutex<Vec<String>>>) -> TuyChon {
    let l = loi.clone();
    // image=object(): ảnh hợp lệ nhỏ nhất (1×1 RGBA).
    TuyChon { thu_vien: Some(thu_vien), anh: Some((vec![0; 4], 1)), het_gio,
              bao_loi: Arc::new(move |s: &str| l.lock().unwrap().push(s.to_string())) }
}

fn tao_voi(kieu: Kieu, het_gio: Duration, goi: Arc<Goi>, cb: GoiLaiKhay) -> Tao {
    let gia = Arc::new(ThuVienGia { kieu, icons: Mutex::default() });
    let loi = Arc::default();
    let t = tray::create(cb, &tuy_chon(gia.clone(), het_gio, &loi));
    Tao { t, gia, goi, loi }
}

fn tao(kieu: Kieu, het_gio: Duration) -> Tao {
    let goi = Arc::new(Goi::default());
    let cb = goi.cb();
    tao_voi(kieu, het_gio, goi, cb)
}

fn cho(dieu_kien: impl Fn() -> bool, het: Duration) -> bool {
    let han = Instant::now() + het;
    while !dieu_kien() && Instant::now() < han {
        thread::sleep(Duration::from_millis(10));
    }
    dieu_kien()
}

const HAI_GIAY: Duration = Duration::from_secs(2);
const MOT_GIAY: Duration = Duration::from_secs(1);

#[test]
fn test_menu_hai_muc_mo_la_mac_dinh() {
    let x = tao(Kieu::Chay, HAI_GIAY);
    let icon = x.icon();
    let chu: Vec<&str> = icon.menu.iter().map(|m| m.chu).collect();
    assert_eq!(chu, ["Mở Product Planner", "Thoát hẳn"]);
    assert!(icon.menu[0].mac_dinh);
    assert!(!icon.menu[1].mac_dinh);
    assert_eq!(icon.tieu_de, "Product Planner");
}

#[test]
fn menu_co_dong_trang_thai_flowdeck_va_tu_khoi_dong() {
    #[path = "common/mod.rs"] mod common;
    use productplanner::{server,paths::Paths,flow::{engine,model::Workflow}};
    use serde_json::json;
    let t=tempfile::tempdir().unwrap();
    let h=server::build(0,Paths::tai(t.path(),None,None),Arc::new(common::HeThongGia::moi()),false).unwrap();
    let goi=Arc::new(Goi::default());let mut cb=goi.cb();cb.flow=Some(Arc::downgrade(&h.app));
    let x=tao_voi(Kieu::Chay,HAI_GIAY,goi,cb);let icon=x.icon();
    assert_eq!(icon.menu.len(),5);
    assert!(!icon.menu[1].enabled);
    let state=icon.menu[1].dong.as_ref().unwrap();
    assert_eq!(state().0,"FlowDeck: rảnh");
    // dòng AutoZalo dưới dòng FlowDeck (server chưa chạy: chưa nối Chrome)
    assert!(!icon.menu[2].enabled);
    assert_eq!((icon.menu[2].dong.as_ref().unwrap())().0,"AutoZalo: mất Chrome");
    h.app.autozalo.tat();
    assert_eq!((icon.menu[2].dong.as_ref().unwrap())().0,"AutoZalo: tắt");
    let wf=Workflow::tu_json(&json!({"name":"Chờ", "nodes":[{"id":"d","data":{"type":"delay","config":{"ms":10000}}}],"edges":[]})).unwrap();
    let id=engine::bat_dau(&h.app,engine::YeuCau{wf,trigger:"test".into(),tu_node:None,mot_node:false,prev_dau:String::new()});
    assert_eq!(state().0,"FlowDeck: đang chạy Chờ");
    (icon.menu[3].hanh_dong)();
    assert!(cho(||h.app.he.tu_khoi_dong(),MOT_GIAY));
    assert_eq!((icon.menu[3].dong.as_ref().unwrap())().1,Some(true));
    engine::dung(&h.app,&id);server::stop(&h);
}

#[test]
fn test_bam_mo_va_thoat_goi_dung_callback() {
    let x = tao(Kieu::Chay, HAI_GIAY);
    let icon = x.icon();
    (icon.menu[0].hanh_dong)();
    cho(|| x.goi.so().0 == 1, MOT_GIAY);
    assert_eq!((x.goi.so().0, x.goi.so().1), (1, 0));
    (icon.menu[1].hanh_dong)();
    cho(|| x.goi.so().1 == 1, MOT_GIAY);
    assert_eq!((x.goi.so().0, x.goi.so().1), (1, 1));
}

/// Luồng khay là luồng bơm thông điệp của cửa sổ ẩn (top-level) giữ icon. Callback chạy trên
/// đó mà gọi vào cửa sổ app (hiện / đóng chờ luồng giao diện) thì deadlock: Show/Activate gửi
/// đồng bộ WM_ACTIVATEAPP tới MỌI cửa sổ top-level của tiến trình, kể cả cửa sổ của khay đang
/// đứng chờ. Hành động phải trả về ngay.
#[test]
fn test_callback_khong_chay_tren_luong_cua_pystray() {
    let cho_co = Arc::new(Co::default());
    let luong: Arc<Mutex<Vec<ThreadId>>> = Arc::default();
    let (c1, c2, l) = (cho_co.clone(), cho_co.clone(), luong.clone());
    let cb = GoiLaiKhay {
        flow: None,
        on_open: Arc::new(move || {
            l.lock().unwrap().push(thread::current().id());
            c1.cho(HAI_GIAY);
            Ok(())
        }),
        on_quit: Arc::new(move || {
            c2.cho(HAI_GIAY);
        }),
        on_lost: Arc::new(|| {}),
    };
    let x = tao_voi(Kieu::Chay, HAI_GIAY, Arc::default(), cb);
    assert!(x.t.is_some());
    let icon = x.icon();
    for item in &icon.menu {
        let bat = Instant::now();
        (item.hanh_dong)(); // như thư viện khay: gọi trên luồng bơm thông điệp
        assert!(bat.elapsed() < Duration::from_millis(500), "{}", item.chu);
    }
    cho_co.dat();
    cho(|| !luong.lock().unwrap().is_empty(), MOT_GIAY);
    let luong = luong.lock().unwrap().clone();
    assert_eq!(luong.len(), 1);
    assert_ne!(luong[0], thread::current().id());
}

#[test]
fn test_icon_hien_sau_setup() {
    let x = tao(Kieu::Chay, HAI_GIAY);
    assert!(x.icon().visible.load(Ordering::SeqCst));
}

#[test]
fn test_stop_go_icon_va_idempotent() {
    let x = tao(Kieu::Chay, HAI_GIAY);
    x.tray().stop();
    x.tray().stop();
    assert!(x.icon().stopped.da());
}

#[test]
fn test_stop_khong_goi_on_lost() {
    let x = tao(Kieu::Chay, HAI_GIAY);
    x.tray().stop();
    cho(|| !x.tray().con_song(), MOT_GIAY);
    assert!(!x.tray().con_song());
    assert_eq!(x.goi.so().2, 0);
}

#[test]
fn test_luong_chet_ngoai_y_muon_goi_on_lost() {
    let x = tao(Kieu::Chet, HAI_GIAY);
    assert!(x.t.is_some());
    cho(|| !x.tray().con_song(), MOT_GIAY);
    assert_eq!(x.goi.so().2, 1);
}

#[test]
fn test_run_nem_loi_thi_none_ngay() {
    let bat = Instant::now();
    let x = tao(Kieu::Loi, Duration::from_secs(5));
    assert!(x.t.is_none());
    assert!(bat.elapsed() < MOT_GIAY);
    let loi = x.loi.lock().unwrap().clone();
    assert!(loi.iter().any(|l| l.contains("Không có icon khay")), "{loi:?}");
    assert_eq!(x.goi.so().2, 0);
}

#[test]
fn test_icon_khong_len_trong_han_thi_none() {
    let x = tao(Kieu::Treo, Duration::from_millis(200));
    assert!(x.t.is_none());
    assert!(x.icon().stopped.da());
    thread::sleep(Duration::from_millis(100)); // luồng khay kết thúc sau stop(): không được đọc thành khay chết
    assert_eq!(x.goi.so().2, 0);
    let loi = x.loi.lock().unwrap().clone();
    assert_eq!(loi, ["Không có icon khay: icon chưa lên sau 0.2 giây"]);
}

/// Thư viện khay không dùng được (= thiếu pystray): không có khay.
#[test]
fn test_thieu_pystray_thi_none() {
    struct ThuVienHong;
    impl ThuVien for ThuVienHong {
        fn tao_icon(&self, _: &str, _: &[u8], _: u32, _: &str, _: Vec<MucMenu>) -> Result<Arc<dyn Icon>, String> {
            Err("No module named 'pystray'".into())
        }
    }
    let goi = Arc::new(Goi::default());
    let loi = Arc::default();
    assert!(tray::create(goi.cb(), &tuy_chon(Arc::new(ThuVienHong), HAI_GIAY, &loi)).is_none());
    assert_eq!(*loi.lock().unwrap(), ["Không có icon khay: No module named 'pystray'"]);
    // Ngoài Windows không có khay thật.
    #[cfg(not(windows))]
    {
        let mut tc = tuy_chon(Arc::new(ThuVienHong), HAI_GIAY, &loi);
        tc.thu_vien = None;
        assert!(tray::create(goi.cb(), &tc).is_none());
    }
}

#[test]
fn test_anh_loi_thi_none() {
    let goi = Arc::new(Goi::default());
    let loi = Arc::default();
    let gia = Arc::new(ThuVienGia { kieu: Kieu::Chay, icons: Mutex::default() });
    let mut tc = tuy_chon(gia.clone(), HAI_GIAY, &loi);
    tc.anh = Some((vec![1, 2, 3], 1)); // hỏng ảnh
    assert!(tray::create(goi.cb(), &tc).is_none());
    assert!(gia.icons.lock().unwrap().is_empty());
    assert!(loi.lock().unwrap()[0].starts_with("Không có icon khay:"));
}

#[test]
fn test_make_image_64_rgba() {
    assert_eq!(tray::make_image(64).len(), 64 * 64 * 4);
}

/// RGBA 64×64 giống từng byte ảnh Pillow của `app.tray.make_image()`
/// (golden: rust/parity/gen/tao_golden_icon.py).
#[test]
fn icon_giong_pillow() {
    let golden = std::fs::read(Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/icon64.rgba")).unwrap();
    let anh = tray::make_image(64);
    let khac: Vec<usize> = (0..golden.len() / 4).filter(|i| golden[i * 4..i * 4 + 4] != anh[i * 4..i * 4 + 4]).collect();
    assert!(khac.is_empty(), "{} điểm ảnh khác, ví dụ {:?}", khac.len(), &khac[..khac.len().min(10)]);
}

/// Khay không lên (lỗi / quá hạn): luồng khay không bao giờ báo "khay chết" về sau — kể cả
/// sau hạn chờ `create()` trả về (= `if trang["san_sang"] and …` của Python).
#[test]
fn khay_khong_len_thi_ve_sau_khong_bao_khay_chet() {
    let x = tao(Kieu::Loi, Duration::from_millis(100));
    let y = tao(Kieu::Treo, Duration::from_millis(100));
    assert!(x.t.is_none() && y.t.is_none());
    thread::sleep(Duration::from_millis(1600)); // > hạn + 1 s mà luồng khay chờ trước on_lost
    assert_eq!((x.goi.so().2, y.goi.so().2), (0, 0));
}
