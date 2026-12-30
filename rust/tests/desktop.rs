//! Port tests/test_desktop.py: dò app đang chạy, hình học cửa sổ, đóng cửa sổ, vòng đời.
//!
//! Cửa sổ, khay và hệ cửa sổ là bản giả (`CuaSoGia`, `KhayGia`, `HeGia`) — phần logic cần
//! kiểm được ở mọi máy, kể cả máy không có WebView2. Phần pywebview / WinForms thật được kiểm
//! tay trên Windows (Task 31).
mod common;

use std::io::{BufRead, BufReader, Read, Write};
use std::net::{TcpListener, TcpStream};
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::sync::{Arc, Condvar, Mutex, OnceLock, Weak, mpsc};
use std::thread::{self, ThreadId};
use std::time::{Duration, Instant};

use common::{HeThongGia, LanGoi};
use productplanner::api::AppState;
use productplanner::desktop::{self, CuaSo, GeometryTracker, Goc, GoiLaiKhay, HeCuaSo, Hinh, HinhHoc, Khay, MoCuaSoFn,
                              NenFn, NoiCuaSo, Phien, TaoKhay, ThamDo, TrangThai, Viec};
use productplanner::paths::Paths;
use productplanner::{db, server, ui_settings};
use serde_json::{Value, json};

const SO_SECS: u64 = 1;

fn cong_trong() -> u16 {
    TcpListener::bind(("127.0.0.1", 0)).unwrap().local_addr().unwrap().port()
}

// ---------------------------------------------------------------------------
// Server giả (_GiaLap)
// ---------------------------------------------------------------------------

#[derive(Clone, Copy, PartialEq)]
enum Kieu {
    ProductPlanner,
    Html,
    Cu,
    Json404,
    Text404,
    Treo,
}

type NhatKy = Arc<Mutex<Vec<String>>>;

/// `_GiaLap`: nghe ở `port` (0 = cổng trống bất kỳ); "/api/focus" ghi "post focus" vào nhật ký.
fn gia_lap(port: u16, kieu: Kieu, nk: &NhatKy) -> u16 {
    let l = TcpListener::bind(("127.0.0.1", port)).unwrap();
    let port = l.local_addr().unwrap().port();
    let nk = nk.clone();
    thread::spawn(move || {
        for s in l.incoming().flatten() {
            let nk = nk.clone();
            thread::spawn(move || phuc_vu(s, kieu, &nk));
        }
    });
    port
}

fn chay_gia(kieu: Kieu) -> (u16, NhatKy) {
    let nk = NhatKy::default();
    (gia_lap(0, kieu, &nk), nk)
}

fn phuc_vu(mut s: TcpStream, kieu: Kieu, nk: &NhatKy) {
    let mut r = BufReader::new(s.try_clone().unwrap());
    let mut dau = String::new();
    if r.read_line(&mut dau).unwrap_or(0) == 0 {
        return;
    }
    let duong = dau.split_whitespace().nth(1).unwrap_or("").to_string();
    let mut dai = 0usize;
    loop {
        let mut h = String::new();
        if r.read_line(&mut h).unwrap_or(0) == 0 {
            return;
        }
        let h = h.trim_end();
        if h.is_empty() {
            break;
        }
        if let Some((k, v)) = h.split_once(':')
            && k.eq_ignore_ascii_case("content-length")
        {
            dai = v.trim().parse().unwrap_or(0);
        }
    }
    let mut than = vec![0; dai];
    let _ = r.read_exact(&mut than);
    if kieu == Kieu::Treo {
        // Lâu hơn hạn chờ mặc định của probe (3 s): main() dò bằng hạn đó.
        thread::sleep(Duration::from_secs(5));
        return;
    }
    let (ma, loai, body): (u16, &str, Vec<u8>) = if duong == "/api/focus" {
        nk.lock().unwrap().push("post focus".into());
        (200, "application/json", br#"{"ok": true}"#.to_vec())
    } else {
        match kieu {
            Kieu::ProductPlanner => (200, "application/json", json!({"app": server::APP_SIGNATURE}).to_string().into_bytes()),
            Kieu::Html => (200, "text/html", b"<html>khac</html>".to_vec()),
            // Product Planner trước bản cửa sổ riêng: api.handle trả 404 JSON cho endpoint nó
            // chưa có.
            Kieu::Cu => (404, "application/json; charset=utf-8",
                         json!({"error": "Không có endpoint 'instance'"}).to_string().into_bytes()),
            Kieu::Json404 => (404, "application/json", br#"{"error": "not found"}"#.to_vec()),
            Kieu::Text404 | Kieu::Treo => (404, "text/plain", b"not found".to_vec()),
        }
    };
    let ly_do = if ma == 200 { "OK" } else { "Not Found" };
    let _ = write!(s, "HTTP/1.0 {ma} {ly_do}\r\nServer: BaseHTTP/0.6\r\nContent-Type: {loai}\r\nContent-Length: {}\r\n\r\n",
                   body.len());
    let _ = s.write_all(&body);
}

// ---------------------------------------------------------------------------
// TestDoAppDangChay
// ---------------------------------------------------------------------------

fn do_cong(port: u16) -> ThamDo {
    desktop::probe(port, desktop::PROBE_HET_GIO)
}

#[test]
fn test_product_planner_dang_chay() {
    assert_eq!(do_cong(chay_gia(Kieu::ProductPlanner).0), ThamDo::DangChay);
}

#[test]
fn test_cong_trong() {
    assert_eq!(do_cong(cong_trong()), ThamDo::Trong);
}

#[test]
fn test_chuong_trinh_la_tra_html() {
    assert_eq!(do_cong(chay_gia(Kieu::Html).0), ThamDo::Khac);
}

#[test]
fn test_chuong_trinh_la_tra_404() {
    assert_eq!(do_cong(chay_gia(Kieu::Text404).0), ThamDo::Khac);
}

#[test]
fn test_ban_cu_chua_co_endpoint_instance() {
    assert_eq!(do_cong(chay_gia(Kieu::Cu).0), ThamDo::Cu);
}

#[test]
fn test_404_json_khac_van_la_la() {
    assert_eq!(do_cong(chay_gia(Kieu::Json404).0), ThamDo::Khac);
}

/// Server bận ghi DB hay máy vừa thức dậy trả lời chậm hơn 1 s; báo "treo" nhầm là chặn
/// người dùng mở app.
#[test]
fn test_timeout_mac_dinh_du_rong_cho_may_cham() {
    assert_eq!(desktop::PROBE_HET_GIO, Duration::from_secs(3));
}

#[test]
fn test_khong_phan_hoi_la_treo() {
    assert_eq!(desktop::probe(chay_gia(Kieu::Treo).0, Duration::from_millis(300)), ThamDo::Treo);
}

#[test]
fn test_request_focus_goi_endpoint() {
    let (port, nk) = chay_gia(Kieu::ProductPlanner);
    assert!(desktop::request_focus(port, desktop::FOCUS_HET_GIO));
    assert_eq!(*nk.lock().unwrap(), vec!["post focus".to_string()]);
}

#[test]
fn test_request_focus_that_bai_tra_false() {
    assert!(!desktop::request_focus(cong_trong(), Duration::from_millis(300)));
}

/// Tiến trình đang ở foreground (bản vừa double-click) phải cho phép trước thì bản đang chạy
/// mới được đưa cửa sổ lên.
#[test]
fn test_request_focus_tren_windows_cho_phep_nhuong_foreground() {
    let (port, nk) = chay_gia(Kieu::ProductPlanner);
    let nk2 = nk.clone();
    assert!(desktop::request_focus_voi(port, desktop::FOCUS_HET_GIO,
                                       &move |ai| nk2.lock().unwrap().push(format!("allow {}", ai as i32))));
    assert_eq!(*nk.lock().unwrap(), vec!["allow -1".to_string(), "post focus".to_string()]);
}

#[test]
fn test_request_focus_allow_hong_van_goi_focus() {
    let (port, nk) = chay_gia(Kieu::ProductPlanner);
    assert!(desktop::request_focus_voi(port, desktop::FOCUS_HET_GIO, &|_| panic!("không có user32")));
    assert_eq!(*nk.lock().unwrap(), vec!["post focus".to_string()]);
}

// ---------------------------------------------------------------------------
// TestThongBao
// ---------------------------------------------------------------------------

#[test]
fn test_ngoai_windows_ghi_ra_stderr() {
    let mut buf = Vec::new();
    desktop::ghi_thong_bao(&mut buf, "Tiêu đề", "Nội dung");
    let s = String::from_utf8(buf).unwrap();
    assert!(s.contains("Tiêu đề"), "{s}");
    assert!(s.contains("Nội dung"), "{s}");
}

// ---------------------------------------------------------------------------
// TestViTriCuaSo
// ---------------------------------------------------------------------------

fn man(x: i64, y: i64, width: i64, height: i64) -> Hinh {
    Hinh { x, y, width, height }
}

fn win(x: i64, y: i64, width: i64, height: i64, maximized: bool) -> HinhHoc {
    HinhHoc { x, y, width, height, maximized }
}

const MAN_CHINH: [Hinh; 1] = [Hinh { x: 0, y: 0, width: 1920, height: 1080 }];

#[test]
fn test_nam_tron_trong_man_hinh() {
    assert!(desktop::fits_screen(&man(100, 100, 1600, 900), &MAN_CHINH));
}

#[test]
fn test_man_ngoai_da_rut() {
    assert!(!desktop::fits_screen(&man(2500, 100, 1600, 900), &MAN_CHINH));
}

#[test]
fn test_giao_it_hon_100px_coi_nhu_ngoai() {
    assert!(!desktop::fits_screen(&man(1850, 100, 1600, 900), &MAN_CHINH));
    assert!(desktop::fits_screen(&man(1800, 100, 1600, 900), &MAN_CHINH));
}

#[test]
fn test_hai_man_hinh() {
    let hai = [MAN_CHINH[0], man(1920, 0, 1920, 1080)];
    assert!(desktop::fits_screen(&man(2500, 100, 1600, 900), &hai));
}

#[test]
fn test_initial_geometry_dung_gia_tri_da_luu() {
    let luu = win(100, 100, 1600, 900, true);
    assert_eq!(desktop::initial_geometry(Some(&luu.to_json()), &MAN_CHINH), luu);
}

#[test]
fn test_initial_geometry_mac_dinh_can_giua() {
    for saved in [None, Some(win(5000, 5000, 1600, 900, false).to_json())] {
        let g = desktop::initial_geometry(saved.as_ref(), &MAN_CHINH);
        assert_eq!((g.width, g.height), desktop::DEFAULT_SIZE, "{saved:?}");
        assert_eq!((g.x, g.y), (160, 90), "{saved:?}");
        assert!(!g.maximized, "{saved:?}");
    }
}

/// Laptop 1366×768: 1600×900 tràn cả hai chiều, thanh tiêu đề nằm ngoài màn và không kéo cửa
/// sổ về được.
#[test]
fn test_initial_geometry_man_nho_thi_kep_vua_man() {
    assert_eq!(desktop::initial_geometry(None, &[man(0, 0, 1366, 768)]), win(20, 30, 1326, 708, false));
}

/// screens[0] có thể là màn phụ nằm bên trái (x âm); màn chính là màn chứa điểm (0, 0).
#[test]
fn test_initial_geometry_can_giua_man_chinh_khong_phai_man_dau() {
    let g = desktop::initial_geometry(None, &[man(-1920, 0, 1920, 1080), man(0, 0, 2560, 1440)]);
    assert_eq!(g, win(480, 270, 1600, 900, false));
}

#[test]
fn test_initial_geometry_khong_man_nao_chua_goc_thi_dung_man_dau() {
    assert_eq!(desktop::initial_geometry(None, &[man(100, 50, 1920, 1080)]), win(260, 140, 1600, 900, false));
}

#[test]
fn test_initial_geometry_ngoai_man_nhung_maximized_giu_co() {
    let g = desktop::initial_geometry(Some(&win(5000, 5000, 1600, 900, true).to_json()), &MAN_CHINH);
    assert!(g.maximized);
    assert_eq!((g.x, g.y), (160, 90));
}

// ---------------------------------------------------------------------------
// Cửa sổ giả
// ---------------------------------------------------------------------------

/// Một cờ chờ được (= threading.Event).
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
}

/// Cửa sổ giả: hình học đặt được, ghi lại mọi lệnh (`goi`).
#[derive(Default)]
struct CuaSoGia {
    hinh: Mutex<Hinh>,
    /// Như Window của pywebview 6.2.1: đọc hình học trước khi cửa sổ hiện là lỗi.
    chua_hien_la_loi: bool,
    da_hien: AtomicBool,
    goc: Mutex<Option<Goc>>,
    loi_doc: Option<String>,
    /// Đọc hình học thì báo cờ đầu rồi chờ cờ sau (test chen sự kiện vào giữa lúc đọc).
    cham: Option<(Arc<Co>, Arc<Co>)>,
    goi: Mutex<Vec<String>>,
    luong_an: Mutex<Option<ThreadId>>,
    /// Kết quả `closing` mà `dong()` gây ra (true = bị huỷ).
    huy_luc_dong: Mutex<Option<bool>>,
    phien: OnceLock<Weak<Phien>>,
    /// Số lần `dong()` còn hỏng.
    dong_hong: AtomicUsize,
    /// Như form.Invoke của WinForms: `tren_luong_giao_dien` ghi "invoke", và ghi lại `len_truoc`
    /// có chạy bên trong nó không.
    invoke: AtomicBool,
    trong_invoke: AtomicBool,
    len_truoc_trong_invoke: Mutex<Vec<bool>>,
}

impl CuaSoGia {
    fn ghi(&self, s: &str) {
        self.goi.lock().unwrap().push(s.into());
    }

    fn goi(&self) -> Vec<String> {
        self.goi.lock().unwrap().clone()
    }

    fn dem(&self, s: &str) -> usize {
        self.goi().iter().filter(|x| *x == s).count()
    }
}

impl CuaSo for CuaSoGia {
    fn hinh(&self) -> Result<Hinh, String> {
        if let Some((dang_doc, cho_doc)) = &self.cham {
            dang_doc.dat();
            cho_doc.cho(Duration::from_secs(5));
        }
        if let Some(e) = &self.loi_doc {
            return Err(e.clone());
        }
        if self.chua_hien_la_loi && !self.da_hien.load(Ordering::SeqCst) {
            return Err("chưa start".into());
        }
        Ok(*self.hinh.lock().unwrap())
    }

    fn goc(&self) -> Option<Goc> {
        *self.goc.lock().unwrap()
    }

    fn hien(&self) -> Result<(), String> {
        self.ghi("show");
        Ok(())
    }

    fn an(&self) -> Result<(), String> {
        *self.luong_an.lock().unwrap() = Some(thread::current().id());
        self.ghi("hide");
        Ok(())
    }

    fn khoi_phuc(&self) -> Result<(), String> {
        self.ghi("restore");
        Ok(())
    }

    fn len_truoc(&self) -> Result<(), String> {
        if self.invoke.load(Ordering::SeqCst) {
            self.len_truoc_trong_invoke.lock().unwrap().push(self.trong_invoke.load(Ordering::SeqCst));
        } else {
            self.ghi("len_truoc");
        }
        Ok(())
    }

    fn dong(&self) -> Result<(), String> {
        if self.dong_hong.load(Ordering::SeqCst) > 0 {
            self.dong_hong.fetch_sub(1, Ordering::SeqCst);
            return Err("destroy hỏng".into());
        }
        // Như pywebview: destroy() làm bắn `closing`; kết quả được giữ lại để test biết cửa sổ
        // có đóng thật không.
        self.ghi("destroy");
        let huy = self.phien.get().and_then(Weak::upgrade).map(|p| p.closing());
        *self.huy_luc_dong.lock().unwrap() = huy;
        Ok(())
    }

    fn tren_luong_giao_dien(&self, f: Box<dyn FnOnce() -> Result<(), String> + Send>) -> Result<(), String> {
        if !self.invoke.load(Ordering::SeqCst) {
            return f();
        }
        self.ghi("invoke");
        self.trong_invoke.store(true, Ordering::SeqCst);
        let kq = f();
        self.trong_invoke.store(false, Ordering::SeqCst);
        kq
    }
}

fn cua_so(x: i64, y: i64, width: i64, height: i64) -> Arc<CuaSoGia> {
    Arc::new(CuaSoGia { hinh: Mutex::new(man(x, y, width, height)), ..Default::default() })
}

fn dat(w: &CuaSoGia, x: i64, y: i64, width: i64, height: i64) {
    *w.hinh.lock().unwrap() = man(x, y, width, height);
}

// ---------------------------------------------------------------------------
// TestTheoDoiHinhHoc
// ---------------------------------------------------------------------------

#[test]
fn test_initial_khong_cham_cua_so() {
    let w = Arc::new(CuaSoGia { chua_hien_la_loi: true, ..Default::default() });
    let t = GeometryTracker::moi(w, Some(man(160, 90, 1600, 900))).unwrap();
    t.on_maximized();
    assert_eq!(t.snapshot().unwrap(), win(160, 90, 1600, 900, true));
}

/// Handler có thể chạy trên nhiều luồng. Luồng `resized` đọc bounds (đã là cỡ phóng to) trong
/// khi luồng `maximized` chạy xong trước — kết quả đọc đó không được thành cỡ thường.
#[test]
fn test_resized_dang_doc_do_thi_maximized_chen_vao_khong_ghi_nham() {
    let (dang_doc, cho_doc) = (Arc::new(Co::default()), Arc::new(Co::default()));
    // Windows đã phóng to.
    let w = Arc::new(CuaSoGia { hinh: Mutex::new(man(0, 0, 1920, 1040)),
                                cham: Some((dang_doc.clone(), cho_doc.clone())), ..Default::default() });
    let t = Arc::new(GeometryTracker::moi(w, Some(man(10, 20, 1000, 700))).unwrap());
    let t2 = t.clone();
    let luong = thread::spawn(move || t2.on_resized());
    assert!(dang_doc.cho(Duration::from_secs(5)));
    t.on_maximized();
    cho_doc.dat();
    luong.join().unwrap().unwrap();
    assert_eq!(t.snapshot().unwrap(), win(10, 20, 1000, 700, true));
}

#[test]
fn test_snapshot_khi_khong_phong_to_doc_thang_cua_so() {
    let w = cua_so(10, 20, 1000, 700);
    let t = GeometryTracker::moi(w.clone(), None).unwrap();
    dat(&w, 30, 20, 1100, 700);
    assert_eq!(t.snapshot().unwrap(), win(30, 20, 1100, 700, false));
}

#[test]
fn test_resized_truoc_maximized_khong_ghi_de_co_thuong() {
    let w = cua_so(10, 20, 1000, 700);
    let t = GeometryTracker::moi(w.clone(), None).unwrap();
    dat(&w, 0, 0, 1920, 1040); // Windows phóng to
    t.on_resized().unwrap();
    t.on_moved().unwrap();
    t.on_maximized();
    assert_eq!(t.snapshot().unwrap(), win(10, 20, 1000, 700, true));
}

#[test]
fn test_restored_tat_co() {
    let t = GeometryTracker::moi(cua_so(100, 100, 1600, 900), None).unwrap();
    t.on_maximized();
    t.on_restored();
    assert!(!t.maximized());
    assert!(!t.snapshot().unwrap().maximized);
}

#[test]
fn test_keo_binh_thuong_duoc_ghi_nhan() {
    let w = cua_so(10, 20, 1000, 700);
    let t = GeometryTracker::moi(w.clone(), None).unwrap();
    dat(&w, 10, 20, 1200, 700);
    t.on_resized().unwrap();
    dat(&w, 10, 20, 1300, 700);
    t.on_resized().unwrap();
    t.on_maximized();
    assert_eq!(t.snapshot().unwrap().width, 1200);
}

#[test]
fn test_doi_cua_so_roi_phong_to_giu_vi_tri_moi() {
    let w = cua_so(10, 20, 1000, 700);
    let t = GeometryTracker::moi(w.clone(), None).unwrap();
    dat(&w, 200, 250, 1000, 700);
    t.on_moved().unwrap();
    dat(&w, 0, 0, 1920, 1040);
    t.on_moved().unwrap();
    t.on_resized().unwrap();
    t.on_maximized();
    assert_eq!(t.snapshot().unwrap(), win(200, 250, 1000, 700, true));
}

// ---------------------------------------------------------------------------
// TestHinhHocGoc
// ---------------------------------------------------------------------------

/// Như Form WinForms của pywebview: Bounds/RestoreBounds là pixel VẬT LÝ, `scale` là DPI/96.
fn goc(tt: TrangThai, b: (i64, i64, i64, i64), r: (i64, i64, i64, i64), scale: f64) -> Goc {
    Goc { trang_thai: tt, bounds: man(b.0, b.1, b.2, b.3), restore: man(r.0, r.1, r.2, r.3), scale }
}

fn cua_so_goc(g: Option<Goc>) -> CuaSoGia {
    CuaSoGia { goc: Mutex::new(g), ..Default::default() }
}

#[test]
fn test_binh_thuong_doc_bounds_chia_scale() {
    let w = cua_so_goc(Some(goc(TrangThai::Normal, (300, 150, 2400, 1350), (0, 0, 1, 1), 1.5)));
    assert_eq!(desktop::native_geometry(Some(&w as &dyn CuaSo)), Some(win(200, 100, 1600, 900, false)));
}

#[test]
fn test_phong_to_doc_restore_bounds() {
    let w = cua_so_goc(Some(goc(TrangThai::Maximized, (-12, -12, 3864, 2184), (300, 150, 2400, 1350), 1.5)));
    assert_eq!(desktop::native_geometry(Some(&w as &dyn CuaSo)), Some(win(200, 100, 1600, 900, true)));
}

#[test]
fn test_thu_nho_doc_restore_bounds_va_khong_phong_to() {
    let w = cua_so_goc(Some(goc(TrangThai::Minimized, (-32000, -32000, 160, 28), (100, 50, 1200, 800), 1.0)));
    assert_eq!(desktop::native_geometry(Some(&w as &dyn CuaSo)), Some(win(100, 50, 1200, 800, false)));
}

#[test]
fn test_khong_co_native_tra_none() {
    assert_eq!(desktop::native_geometry(None), None);
    assert_eq!(desktop::native_geometry(Some(&cua_so_goc(None) as &dyn CuaSo)), None);
}

/// Form đã dispose (không đọc được) hay hệ số DPI hỏng (0 — Python ZeroDivisionError).
#[test]
fn test_native_hong_tra_none() {
    assert_eq!(desktop::native_geometry(Some(&cua_so_goc(None) as &dyn CuaSo)), None);
    let w = cua_so_goc(Some(goc(TrangThai::Normal, (300, 150, 2400, 1350), (0, 0, 1, 1), 0.0)));
    assert_eq!(desktop::native_geometry(Some(&w as &dyn CuaSo)), None);
}

// ---------------------------------------------------------------------------
// TestDongCuaSo
// ---------------------------------------------------------------------------

#[test]
fn test_luu_snapshot_vao_cho_chua_khong_ghi_db() {
    let mut cat = Vec::new();
    let t = GeometryTracker::moi(cua_so(1, 2, 800, 600), None).unwrap();
    desktop::on_closing(&t, &mut |s| cat.push(s), None, &|e| panic!("{e}"));
    assert_eq!(cat, vec![win(1, 2, 800, 600, false)]);
}

/// Thứ tự sự kiện không đáng tin (WinForms bắn maximized trước resized, mỗi handler một
/// luồng); trạng thái của cửa sổ gốc lúc đóng thì đáng tin.
#[test]
fn test_uu_tien_hinh_hoc_goc() {
    let mut cat = Vec::new();
    let t = GeometryTracker::moi(cua_so(1, 2, 800, 600), None).unwrap();
    let w = cua_so_goc(Some(goc(TrangThai::Maximized, (0, 0, 1920, 1040), (40, 50, 1000, 700), 1.0)));
    desktop::on_closing(&t, &mut |s| cat.push(s), Some(&w), &|e| panic!("{e}"));
    assert_eq!(cat, vec![win(40, 50, 1000, 700, true)]);
}

#[test]
fn test_native_hong_thi_lui_ve_bo_theo_doi() {
    let mut cat = Vec::new();
    let t = GeometryTracker::moi(cua_so(1, 2, 800, 600), None).unwrap();
    desktop::on_closing(&t, &mut |s| cat.push(s), Some(&cua_so_goc(None)), &|e| panic!("{e}"));
    assert_eq!(cat, vec![win(1, 2, 800, 600, false)]);
}

#[test]
fn test_loi_van_dong_va_khong_tra_false() {
    let w = Arc::new(CuaSoGia { loi_doc: Some("không đọc được cửa sổ".into()), ..Default::default() });
    let t = GeometryTracker::moi(w, Some(man(1, 2, 800, 600))).unwrap();
    let (mut cat, loi) = (Vec::new(), Mutex::new(Vec::new()));
    desktop::on_closing(&t, &mut |s| cat.push(s), None, &|e| loi.lock().unwrap().push(e.to_string()));
    assert!(cat.is_empty());
    assert_eq!(*loi.lock().unwrap(), vec!["Không lưu được vị trí cửa sổ: không đọc được cửa sổ".to_string()]);
}

// ---------------------------------------------------------------------------
// TestMoCuaSo — mo_cua_so với hệ cửa sổ giả
// ---------------------------------------------------------------------------

type CanhBan = Box<dyn FnOnce(&Arc<CuaSoGia>, &Arc<Phien>) + Send>;
type O<T> = Arc<Mutex<Option<T>>>;
type Hang = Arc<Mutex<Vec<Viec>>>;

/// Hệ cửa sổ giả (= module `webview` giả).
struct HeGia {
    hien: bool,
    cua_so: O<Arc<CuaSoGia>>,
    phien: O<Arc<Phien>>,
    tao_voi: O<HinhHoc>,
    trong_start: Mutex<Option<CanhBan>>,
}

impl HeCuaSo for HeGia {
    fn man_hinh(&self) -> Vec<Hinh> {
        vec![man(0, 0, 1920, 1080)]
    }

    fn tao_cua_so(&self, tieu_de: &str, _url: &str, geo: &HinhHoc) -> Result<Arc<dyn CuaSo>, String> {
        assert_eq!(tieu_de, "Product Planner");
        let w = Arc::new(CuaSoGia { hinh: Mutex::new(geo.hinh()), chua_hien_la_loi: true, ..Default::default() });
        *self.tao_voi.lock().unwrap() = Some(*geo);
        *self.cua_so.lock().unwrap() = Some(w.clone());
        Ok(w)
    }

    fn chay(&self, phien: &Arc<Phien>, kem: Viec, _debug: bool) -> Result<(), String> {
        let w = self.cua_so.lock().unwrap().clone().unwrap();
        let _ = w.phien.set(Arc::downgrade(phien));
        *self.phien.lock().unwrap() = Some(phien.clone());
        // Đúng thứ tự của pywebview thật: `func` chạy trên một luồng khởi động TRƯỚC khi dựng
        // cửa sổ — song song với việc dựng cửa sổ, không phải sau khi cửa sổ đã hiện.
        let (tx, rx) = mpsc::channel();
        thread::spawn(move || {
            kem();
            let _ = tx.send(());
        });
        let xong = rx.recv_timeout(Duration::from_millis(100)).is_ok(); // kem không chờ `shown` thì đã xong ở đây
        if self.hien {
            w.da_hien.store(true, Ordering::SeqCst);
            phien.on_shown();
        }
        if !xong {
            let _ = rx.recv_timeout(Duration::from_secs(2));
        }
        let f = self.trong_start.lock().unwrap().take().unwrap();
        f(&w, phien);
        Ok(())
    }
}

/// Khay giả: vừa là `make_tray` (`tao`) vừa là tay cầm trả về (`dung`).
#[derive(Default)]
struct KhayGia {
    cb: Mutex<Option<GoiLaiKhay>>,
    dung: AtomicBool,
    hien_luc_tao: Mutex<Option<bool>>,
}

struct TayKhay(Arc<KhayGia>);

impl Khay for TayKhay {
    fn dung(&self) {
        self.0.dung.store(true, Ordering::SeqCst);
    }

    fn con_song(&self) -> bool {
        !self.0.dung.load(Ordering::SeqCst)
    }
}

impl KhayGia {
    fn goi(&self) -> GoiLaiKhay {
        self.cb.lock().unwrap().clone().expect("khay chưa được tạo")
    }
}

enum Nen {
    /// Việc nền chạy ngay trên luồng gọi (tất định).
    DongBo,
    /// Luồng thật (`desktop::nen`).
    That,
    /// Xếp hàng — test tự chạy lúc muốn.
    Hang(Hang),
}

struct Mo {
    /// None = không có khay.
    khay: Option<Arc<KhayGia>>,
    tao_khay: Option<Arc<TaoKhay>>,
    tat_may: bool,
    nen: Nen,
    /// false: cửa sổ không bao giờ bắn `shown`.
    hien: bool,
    cho_hien: Duration,
}

impl Default for Mo {
    fn default() -> Self {
        Mo { khay: None, tao_khay: None, tat_may: false, nen: Nen::DongBo, hien: true, cho_hien: desktop::CHO_HIEN }
    }
}

struct KetQuaMo {
    w: Arc<CuaSoGia>,
    phien: Arc<Phien>,
    tao_voi: HinhHoc,
}

struct MoCuaSoTest {
    _tmp: tempfile::TempDir,
    app: Arc<AppState>,
    loi: Arc<Mutex<Vec<String>>>,
}

fn ui_window_cua(app: &AppState) -> Option<Value> {
    app.run_locked(ui_settings::read_all).unwrap().get("ui.window").cloned()
}

/// = server._FOCUS_HOOK().
fn goi_focus_hook(app: &AppState) -> Result<(), String> {
    let g = app.focus_hook.lock().unwrap();
    g.as_ref().expect("chưa đăng ký focus hook")()
}

fn cho(dieu_kien: impl Fn() -> bool, het: Duration) -> bool {
    let han = Instant::now() + het;
    while Instant::now() < han && !dieu_kien() {
        thread::sleep(Duration::from_millis(10));
    }
    dieu_kien()
}

impl MoCuaSoTest {
    fn moi() -> MoCuaSoTest {
        let tmp = tempfile::tempdir().unwrap();
        let paths = Paths::tai(tmp.path(), Some(tmp.path().join("data")), None);
        let conn = db::open_db(&paths.db()).unwrap();
        let app = AppState::moi(paths, Arc::new(HeThongGia::moi()), conn);
        MoCuaSoTest { _tmp: tmp, app, loi: Arc::default() }
    }

    fn ui_window(&self) -> Option<Value> {
        ui_window_cua(&self.app)
    }

    fn loi(&self) -> Vec<String> {
        self.loi.lock().unwrap().clone()
    }

    fn mo(&self, trong_start: impl FnOnce(&Arc<CuaSoGia>, &Arc<Phien>) + Send + 'static, m: Mo) -> KetQuaMo {
        let cua_so: O<Arc<CuaSoGia>> = Arc::default();
        let tao_khay: Arc<TaoKhay> = match (m.tao_khay, m.khay) {
            (Some(t), _) => t,
            (None, Some(k)) => {
                let o = cua_so.clone();
                Arc::new(move |cb: GoiLaiKhay| {
                    *k.cb.lock().unwrap() = Some(cb);
                    let hien = o.lock().unwrap().as_ref().is_some_and(|w| w.da_hien.load(Ordering::SeqCst));
                    *k.hien_luc_tao.lock().unwrap() = Some(hien);
                    Ok::<_, String>(Some(Box::new(TayKhay(k.clone())) as Box<dyn Khay>))
                }) as Arc<TaoKhay>
            }
            (None, None) => Arc::new(|_: GoiLaiKhay| Ok::<_, String>(None)) as Arc<TaoKhay>,
        };
        let nen: Arc<NenFn> = match m.nen {
            Nen::DongBo => Arc::new(|f: Viec| f()) as Arc<NenFn>,
            Nen::That => Arc::new(desktop::nen) as Arc<NenFn>,
            Nen::Hang(q) => Arc::new(move |f: Viec| q.lock().unwrap().push(f)) as Arc<NenFn>,
        };
        let tat_may = m.tat_may;
        let loi = self.loi.clone();
        let noi = NoiCuaSo { tao_khay, tat_may: Arc::new(move || tat_may), nen, cho_hien: m.cho_hien,
                             bao_loi: Arc::new(move |s: &str| loi.lock().unwrap().push(s.to_string())) };
        let he = HeGia { hien: m.hien, cua_so: cua_so.clone(), phien: Arc::default(), tao_voi: Arc::default(),
                         trong_start: Mutex::new(Some(Box::new(trong_start))) };
        let kq = desktop::mo_cua_so(&he, &self.app, "http://127.0.0.1:1/", &win(160, 90, 1600, 900, false), false, &noi);
        assert_eq!(kq, Ok(()));
        assert!(self.app.focus_hook.lock().unwrap().is_none(), "focus hook phải được gỡ khi cửa sổ đóng");
        let w = cua_so.lock().unwrap().clone().unwrap();
        let phien = he.phien.lock().unwrap().clone().unwrap();
        let tao_voi = he.tao_voi.lock().unwrap().unwrap();
        KetQuaMo { w, phien, tao_voi }
    }
}

/// Một ô ghi kết quả trong cảnh (= `self.ghi_nhan[...]` của test Python).
fn o<T>() -> O<T> {
    Arc::new(Mutex::new(None))
}

#[test]
fn hidden_khong_co_khay_thi_hien_va_co_khay_giu_an() {
    for has_tray in [false,true] {
        let t=MoCuaSoTest::moi();
        t.app.flow.hidden.store(true,Ordering::SeqCst);
        let k=if has_tray {Some(Arc::new(KhayGia::default()))}else{None};
        let result=t.mo(move |_,p| assert!(p.khoi_dong_an()),Mo{khay:k,..Mo::default()});
        assert_eq!(result.phien.dang_an(),has_tray);
    }
}

fn lay<T: Clone>(o: &O<T>) -> T {
    o.lock().unwrap().clone().expect("cảnh chưa ghi kết quả")
}

#[test]
fn test_khong_doc_hinh_hoc_truoc_khi_start_va_ghi_ui_window_luc_dong() {
    let t = MoCuaSoTest::moi();
    let huy = o();
    let h = huy.clone();
    t.mo(move |_, p| *h.lock().unwrap() = Some(p.closing()), Mo::default());
    assert!(!lay(&huy));
    assert_eq!(t.ui_window(), Some(win(160, 90, 1600, 900, false).to_json()));
    assert!(t.loi().is_empty(), "{:?}", t.loi());
}

/// `closing` chạy trên luồng giao diện. Một request đang giữ khoá DB không được làm đơ cửa sổ
/// lúc đóng — ghi DB để sau khi `chay()` trả về.
#[test]
fn test_closing_khong_cho_lock_cua_server() {
    let t = MoCuaSoTest::moi();
    let (xong, db_luc_closing) = (o::<bool>(), o::<Option<Value>>());
    let (x, d, app) = (xong.clone(), db_luc_closing.clone(), t.app.clone());
    t.mo(move |_, p| {
        {
            let _khoa = app.db.lock().unwrap();
            let (tx, rx) = mpsc::channel();
            let p = p.clone();
            thread::spawn(move || {
                p.closing();
                let _ = tx.send(());
            });
            *x.lock().unwrap() = Some(rx.recv_timeout(Duration::from_secs(2)).is_ok());
        }
        *d.lock().unwrap() = Some(ui_window_cua(&app));
    }, Mo::default());
    assert!(lay(&xong));
    assert_eq!(lay(&db_luc_closing), None);
    assert_eq!(t.ui_window(), Some(win(160, 90, 1600, 900, false).to_json()));
}

#[test]
fn test_ui_window_hong_trong_db_thi_ve_mac_dinh() {
    let t = MoCuaSoTest::moi();
    t.app.run_locked(|c| db::set_setting(c, "ui.window", Some(r#"{"x": 5, "y": 5, "width": 0, "height": 0}"#)))
        .unwrap();
    let kq = t.mo(|_, _| {}, Mo::default());
    assert_eq!(kq.tao_voi.hinh(), man(160, 90, 1600, 900));
}

/// Nền tối thì cửa sổ tô đen cho tới khi trang vẽ khung hình đầu; thiếu hay hỏng thì coi là nền sáng, như giao diện.
#[test]
fn nen_toi_doc_tu_ui_theme() {
    let t = MoCuaSoTest::moi();
    assert!(!desktop::nen_toi(&t.app), "chưa lưu gì");
    for (gia_tri, mong) in [(r#""dark""#, true), (r#""light""#, false), ("1", false), ("{", false)] {
        t.app.run_locked(|c| db::set_setting(c, "ui.theme", Some(gia_tri))).unwrap();
        assert_eq!(desktop::nen_toi(&t.app), mong, "{gia_tri}");
    }
}

#[test]
fn test_ghi_db_loi_khong_nem() {
    let t = MoCuaSoTest::moi();
    t.app.run_locked(|c| c.execute_batch("CREATE TRIGGER khoa_gia BEFORE INSERT ON settings \
                                           BEGIN SELECT RAISE(ABORT, 'database is locked'); END;"))
        .unwrap();
    t.mo(|_, p| {
        p.closing();
    }, Mo::default());
    assert!(t.loi().iter().any(|l| l.starts_with("Không lưu được vị trí cửa sổ:") && l.contains("database is locked")),
            "{:?}", t.loi());
}

fn focus_khi(trang_thai: Option<TrangThai>) -> Vec<String> {
    let t = MoCuaSoTest::moi();
    let app = t.app.clone();
    let kq = t.mo(move |w, _| {
        *w.goc.lock().unwrap() = trang_thai.map(|tt| goc(tt, (0, 0, 0, 0), (0, 0, 0, 0), 1.0));
        goi_focus_hook(&app).unwrap();
    }, Mo::default());
    kq.w.goi()
}

/// pywebview 6.2.1 (issue #1823): `on_top` gán Form.TopMost ngay trên luồng gọi, không Invoke.
/// Gọi từ luồng khác lúc luồng giao diện đang kích hoạt lại WebView2 vừa ẩn là deadlock — cửa
/// sổ Not Responding khi mở lại từ khay. Cả chuỗi khôi phục/hiện/lên trước phải chạy bên trong
/// MỘT lần sang luồng giao diện.
#[test]
fn test_focus_chay_tron_tren_luong_giao_dien() {
    let t = MoCuaSoTest::moi();
    let app = t.app.clone();
    let kq = t.mo(move |w, _| {
        w.invoke.store(true, Ordering::SeqCst);
        *w.goc.lock().unwrap() = Some(goc(TrangThai::Normal, (0, 0, 0, 0), (0, 0, 0, 0), 1.0));
        goi_focus_hook(&app).unwrap();
    }, Mo::default());
    assert_eq!(kq.w.goi(), ["invoke", "show"]);
    assert_eq!(*kq.w.len_truoc_trong_invoke.lock().unwrap(), [true]);
}

#[test]
fn test_focus_khi_phong_to_khong_restore() {
    assert_eq!(focus_khi(Some(TrangThai::Maximized)), ["show", "len_truoc"]);
}

#[test]
fn test_focus_khi_thu_nho_thi_restore() {
    assert_eq!(focus_khi(Some(TrangThai::Minimized)), ["restore", "show", "len_truoc"]);
}

#[test]
fn test_focus_khong_biet_trang_thai_khong_restore() {
    assert_eq!(focus_khi(None), ["show", "len_truoc"]);
}

// --- thu về khay -------------------------------------------------------

fn co_khay() -> (Arc<KhayGia>, Mo) {
    let k = Arc::new(KhayGia::default());
    (k.clone(), Mo { khay: Some(k), ..Default::default() })
}

#[test]
fn test_bam_x_co_khay_thi_huy_dong_an_va_ghi_ui_window() {
    let t = MoCuaSoTest::moi();
    let (_k, m) = co_khay();
    let (huy, db_luc_an) = (o::<bool>(), o::<Option<Value>>());
    let (h, d, app) = (huy.clone(), db_luc_an.clone(), t.app.clone());
    let kq = t.mo(move |_, p| {
        *h.lock().unwrap() = Some(p.closing());
        *d.lock().unwrap() = Some(ui_window_cua(&app));
    }, m);
    assert!(lay(&huy));
    assert!(kq.w.goi().contains(&"hide".to_string()));
    assert_eq!(lay(&db_luc_an), Some(win(160, 90, 1600, 900, false).to_json()));
}

/// `closing` chạy trên luồng giao diện. Request đang giữ khoá DB không được làm đơ nó: cả ẩn
/// cửa sổ lẫn ghi ui.window đều đi qua luồng phụ.
#[test]
fn test_bam_x_khi_lock_bi_giu_khong_do() {
    let t = MoCuaSoTest::moi();
    let (_k, mut m) = co_khay();
    m.nen = Nen::That;
    let ghi: O<(bool, Option<bool>, bool, bool, bool)> = o();
    let (g, app) = (ghi.clone(), t.app.clone());
    t.mo(move |w, p| {
        let (xong, huy, an, ngoai);
        {
            let _khoa = app.db.lock().unwrap();
            let (tx, rx) = mpsc::channel();
            let p = p.clone();
            thread::spawn(move || {
                let h = p.closing();
                let _ = tx.send((h, thread::current().id()));
            });
            let r = rx.recv_timeout(Duration::from_secs(2)).ok();
            xong = r.is_some();
            huy = r.map(|x| x.0);
            an = cho(|| w.goi().contains(&"hide".to_string()), Duration::from_secs(2));
            ngoai = *w.luong_an.lock().unwrap() != r.map(|x| x.1); // hide() không chạy trong handler
        }
        let ghi_sau = cho(|| ui_window_cua(&app).is_some(), Duration::from_secs(2));
        *g.lock().unwrap() = Some((xong, huy, an, ngoai, ghi_sau));
    }, m);
    assert_eq!(lay(&ghi), (true, Some(true), true, true, true));
}

#[test]
fn test_thoat_han_khi_dang_an_thi_dong_va_go_icon() {
    let t = MoCuaSoTest::moi();
    let (k, m) = co_khay();
    let k2 = k.clone();
    let kq = t.mo(move |_, p| {
        p.closing(); // bấm X → ẩn
        (k2.goi().on_quit)(); // Thoát hẳn từ khay
    }, m);
    assert!(kq.w.goi().contains(&"destroy".to_string()));
    assert_eq!(*kq.w.huy_luc_dong.lock().unwrap(), Some(false));
    assert_eq!(kq.phien.anh_chup().len(), 1); // cửa sổ ẩn: không đọc lại hình học
    assert!(k.dung.load(Ordering::SeqCst));
}

#[test]
fn test_thoat_han_hai_lan_chi_destroy_mot_lan() {
    let t = MoCuaSoTest::moi();
    let (k, m) = co_khay();
    let kq = t.mo(move |_, _| {
        (k.goi().on_quit)();
        (k.goi().on_quit)();
    }, m);
    assert_eq!(kq.w.dem("destroy"), 1);
}

/// destroy() lỗi thì cửa sổ chưa đóng: cờ Thoát hẳn không được kẹt, nếu không app ở khay không
/// còn cách nào tắt.
#[test]
fn test_thoat_han_loi_thi_cho_bam_lai() {
    let t = MoCuaSoTest::moi();
    let (k, m) = co_khay();
    let kq = t.mo(move |w, _| {
        w.dong_hong.store(1, Ordering::SeqCst);
        (k.goi().on_quit)();
        (k.goi().on_quit)();
    }, m);
    assert!(t.loi().iter().any(|l| l.contains("destroy hỏng")), "{:?}", t.loi());
    assert_eq!(kq.w.dem("destroy"), 1);
}

#[test]
fn test_tat_may_thi_dong_that() {
    let t = MoCuaSoTest::moi();
    let (_k, mut m) = co_khay();
    m.tat_may = true;
    let huy = o();
    let h = huy.clone();
    let kq = t.mo(move |_, p| *h.lock().unwrap() = Some(p.closing()), m);
    assert!(!lay(&huy));
    assert_eq!(kq.w.dem("hide"), 0);
}

/// Khay chưa lên (hoặc không có): bấm X phải đóng thật. Cửa sổ ẩn mà không có icon là tiến
/// trình ma.
#[test]
fn test_khong_co_khay_thi_dong_nhu_cu() {
    let t = MoCuaSoTest::moi();
    let huy = o();
    let h = huy.clone();
    let kq = t.mo(move |_, p| *h.lock().unwrap() = Some(p.closing()), Mo::default());
    assert!(!lay(&huy));
    assert_eq!(kq.w.dem("hide"), 0);
}

#[test]
fn test_khay_chet_thi_hien_cua_so_va_dong_la_tat() {
    let t = MoCuaSoTest::moi();
    let (k, m) = co_khay();
    let (goi, huy) = (o::<Vec<String>>(), o::<bool>());
    let (g, h) = (goi.clone(), huy.clone());
    let kq = t.mo(move |w, p| {
        (k.goi().on_lost)();
        *g.lock().unwrap() = Some(w.goi());
        *h.lock().unwrap() = Some(p.closing());
    }, m);
    assert!(lay(&goi).contains(&"show".to_string()));
    assert!(!lay(&huy));
    assert_eq!(kq.w.dem("hide"), 0);
}

/// on_lost có thể đến trước khi make_tray kịp trả tay cầm về: khay chết được gán vào SAU đó
/// không được làm cửa sổ ẩn.
#[test]
fn test_khay_chet_ngay_luc_dung_thi_khong_an() {
    let t = MoCuaSoTest::moi();
    let k = Arc::new(KhayGia::default());
    let tao_roi_chet: Arc<TaoKhay> = Arc::new(move |cb: GoiLaiKhay| {
        (cb.on_lost)();
        Ok::<_, String>(Some(Box::new(TayKhay(k.clone())) as Box<dyn Khay>))
    });
    let huy = o();
    let h = huy.clone();
    let kq = t.mo(move |_, p| *h.lock().unwrap() = Some(p.closing()),
                  Mo { tao_khay: Some(tao_roi_chet), ..Default::default() });
    assert!(!lay(&huy));
    assert_eq!(kq.w.dem("hide"), 0);
    assert!(kq.w.goi().contains(&"show".to_string()));
}

#[test]
fn test_mo_tu_khay_thi_hien_va_lan_sau_chup_lai_hinh_hoc() {
    let t = MoCuaSoTest::moi();
    let (k, m) = co_khay();
    let kq = t.mo(move |_, p| {
        p.closing();
        (k.goi().on_open)().unwrap();
        p.closing();
    }, m);
    let goi = kq.w.goi();
    let vi_tri = |s: &str| goi.iter().position(|x| x == s).unwrap();
    assert!(vi_tri("show") > vi_tri("hide"), "{goi:?}");
    assert_eq!(kq.w.dem("hide"), 2);
    assert_eq!(kq.phien.anh_chup().len(), 2); // hiện lại rồi thì hình học đọc lại
}

#[test]
fn test_khay_tao_sau_khi_giao_dien_chay() {
    let t = MoCuaSoTest::moi();
    let (k, m) = co_khay();
    t.mo(|_, _| {}, m);
    assert_eq!(*k.hien_luc_tao.lock().unwrap(), Some(true));
}

/// `shown` không đến (cửa sổ dựng hỏng): không có khay, bấm X là đóng.
#[test]
fn test_cua_so_khong_hien_thi_khong_tao_khay() {
    let t = MoCuaSoTest::moi();
    let (k, mut m) = co_khay();
    m.hien = false;
    m.cho_hien = Duration::from_millis(100);
    let huy = o();
    let h = huy.clone();
    let kq = t.mo(move |_, p| *h.lock().unwrap() = Some(p.closing()), m);
    assert!(t.loi().iter().any(|l| l.contains("Cửa sổ chưa hiện")), "{:?}", t.loi());
    assert!(k.cb.lock().unwrap().is_none());
    assert!(!lay(&huy));
    assert_eq!(kq.w.dem("hide"), 0);
}

/// Ẩn chạy ở luồng phụ. Bấm Mở lọt vào trước khi nó chạy thì việc ẩn đã lỗi thời: cửa sổ phải
/// còn hiện.
#[test]
fn test_mo_ngay_sau_bam_x_thi_khong_an_lai() {
    let t = MoCuaSoTest::moi();
    let (k, mut m) = co_khay();
    let hang: Hang = Arc::default();
    m.nen = Nen::Hang(hang.clone());
    let kq = t.mo(move |_, p| {
        p.closing(); // bấm X: ẩn được xếp hàng, chưa chạy
        (k.goi().on_open)().unwrap(); // bấm Mở ngay
        let viec: Vec<_> = std::mem::take(&mut *hang.lock().unwrap());
        for f in viec {
            f(); // giờ việc nền mới chạy
        }
    }, m);
    assert!(kq.w.goi().contains(&"show".to_string()));
    assert_eq!(kq.w.dem("hide"), 0);
}

#[test]
fn test_ket_thuc_start_thi_go_khay() {
    let t = MoCuaSoTest::moi();
    let (k, m) = co_khay();
    t.mo(|_, p| {
        p.closing();
    }, m);
    assert!(k.dung.load(Ordering::SeqCst));
}

#[test]
fn test_nen_an_bang_chan_tri() {
    assert!(desktop::nen_an(true, false, false));
    assert!(!desktop::nen_an(false, false, false)); // không khay
    assert!(!desktop::nen_an(true, true, false)); // Thoát hẳn
    assert!(!desktop::nen_an(true, false, true)); // tắt máy
}

#[test]
fn test_dang_tat_may_la_bool_va_false_luc_binh_thuong() {
    assert!(!desktop::dang_tat_may());
}

#[test]
fn test_nen_chay_tren_luong_daemon_khac() {
    let (tx, rx) = mpsc::channel();
    let x = 7;
    desktop::nen(Box::new(move || {
        let _ = tx.send((thread::current().id(), x));
    }));
    let (id, x) = rx.recv_timeout(Duration::from_secs(2)).unwrap();
    assert_ne!(id, thread::current().id());
    assert_eq!(x, 7);
}

// ---------------------------------------------------------------------------
// TestMain — main() với cửa sổ giả: chỉ kiểm luồng quyết định
// ---------------------------------------------------------------------------

#[derive(Clone, Debug, PartialEq)]
enum Goi {
    Mo(String, HinhHoc, bool),
    ThongBao(String),
    TsDong,
}

struct MainTest {
    port: u16,
    tmp: tempfile::TempDir,
    calls: Arc<Mutex<Vec<Goi>>>,
    text: Arc<Mutex<String>>,
}

#[derive(Default)]
struct Thay<'a> {
    debug: bool,
    mo_cua_so: Option<&'a MoCuaSoFn>,
    tailscale_dong: Option<&'a dyn Fn(&AppState)>,
    bom_dung: Option<&'a dyn Fn()>,
}

impl MainTest {
    fn moi() -> MainTest {
        MainTest { port: cong_trong(), tmp: tempfile::tempdir().unwrap(), calls: Arc::default(), text: Arc::default() }
    }

    fn calls(&self) -> Vec<Goi> {
        self.calls.lock().unwrap().clone()
    }

    fn text(&self) -> String {
        self.text.lock().unwrap().clone()
    }

    fn main(&self, thay: Thay) -> i32 {
        let opts = desktop::TuyChon { debug: thay.debug, port: self.port,
                                      paths: Paths::tai(self.tmp.path(), Some(self.tmp.path().join("data")), None),
                                      he: Arc::new(HeThongGia::moi()), mac_dinh: false, autozalo: false };
        let c = self.calls.clone();
        let mo = move |_: &Arc<AppState>, url: &str, geo: &HinhHoc, debug: bool| {
            c.lock().unwrap().push(Goi::Mo(url.to_string(), *geo, debug));
            Ok::<(), String>(())
        };
        let (c, t) = (self.calls.clone(), self.text.clone());
        let thong_bao = move |tieu_de: &str, chu: &str| {
            c.lock().unwrap().push(Goi::ThongBao(tieu_de.to_string()));
            *t.lock().unwrap() = chu.to_string();
        };
        let c = self.calls.clone();
        let ts = move |_: &AppState| c.lock().unwrap().push(Goi::TsDong);
        desktop::main(opts, thay.mo_cua_so.unwrap_or(&mo), &thong_bao, thay.tailscale_dong.unwrap_or(&ts),
                      thay.bom_dung.unwrap_or(&productplanner::bom::chay::dung_khi_thoat))
    }
}

/// Đóng cửa sổ là ngắt truy cập từ xa. Ngắt TRƯỚC khi tắt server: tắt server trước thì trong
/// khoảnh khắc đó link vẫn mở mà trỏ vào hư không. Lần hai sau stop(): lệnh bật đang chạy dở có
/// thể đã kịp chia sẻ.
#[test]
fn test_dong_cua_so_thi_ngat_tailscale_truoc_khi_tat_server() {
    let t = MainTest::moi();
    let thu_tu = Mutex::new(Vec::new());
    let port = t.port;
    let ts = |_: &AppState| thu_tu.lock().unwrap().push(desktop::probe(port, desktop::PROBE_HET_GIO));
    assert_eq!(t.main(Thay { tailscale_dong: Some(&ts), ..Default::default() }), 0);
    assert_eq!(*thu_tu.lock().unwrap(), [ThamDo::DangChay, ThamDo::Trong]);
}

#[test]
fn test_ngat_tailscale_hong_van_thoat_binh_thuong() {
    let t = MainTest::moi();
    let hong: &dyn Fn(&AppState) = &|_| panic!("tailscale boom");
    assert_eq!(t.main(Thay { tailscale_dong: Some(hong), ..Default::default() }), 0);
    assert_eq!(desktop::probe(t.port, desktop::PROBE_HET_GIO), ThamDo::Trong);
}

/// Thoát hẳn khi đang bốc BOM: huỷ cả cây tiến trình Claude, rồi mới tắt server.
#[test]
fn test_thoat_thi_dung_lan_boc_bom_truoc_khi_tat_server() {
    let t = MainTest::moi();
    let luc_bom = Mutex::new(None);
    let port = t.port;
    let hong: &dyn Fn() = &|| {
        *luc_bom.lock().unwrap() = Some(desktop::probe(port, Duration::from_secs(SO_SECS)));
        panic!("bom boom");
    };
    assert_eq!(t.main(Thay { bom_dung: Some(hong), ..Default::default() }), 0);
    assert_eq!(*luc_bom.lock().unwrap(), Some(ThamDo::DangChay));
    assert_eq!(t.calls()[1..], [Goi::TsDong, Goi::TsDong]);
    assert_eq!(desktop::probe(t.port, desktop::PROBE_HET_GIO), ThamDo::Trong);
}

#[test]
fn test_mac_dinh_dung_lan_boc_bom_cua_chay() {
    assert!(std::ptr::fn_addr_eq(desktop::BOM_DUNG, productplanner::bom::chay::dung_khi_thoat as fn()));
}

/// Mặc định = `tailscale::close` trên cờ `dang_dong` của app (= `api.tailscale_close`).
#[test]
fn test_mac_dinh_dung_ham_cua_api() {
    let tmp = tempfile::tempdir().unwrap();
    let paths = Paths::tai(tmp.path(), Some(tmp.path().join("data")), None);
    let he = Arc::new(HeThongGia::moi());
    let app = AppState::moi(paths.clone(), he.clone(), db::open_db(&paths.db()).unwrap());
    desktop::TAILSCALE_DONG(&app);
    assert!(app.dang_dong.load(Ordering::SeqCst));
    let da_goi = he.da_goi.lock().unwrap().clone();
    assert!(matches!(da_goi.first(), Some(LanGoi::Chay(l, _)) if l[1..] == ["status", "--json"]), "{da_goi:?}");
}

#[test]
fn test_cong_trong_thi_mo_cua_so_va_tat_server_khi_dong() {
    let t = MainTest::moi();
    assert_eq!(t.main(Thay::default()), 0);
    assert_eq!(t.calls()[0], Goi::Mo(format!("http://127.0.0.1:{}/", t.port), win(160, 90, 1600, 900, false), false));
    assert_eq!(desktop::probe(t.port, desktop::PROBE_HET_GIO), ThamDo::Trong);
}

#[test]
fn test_dang_chay_thi_focus_roi_thoat() {
    let t = MainTest::moi();
    let nk = NhatKy::default();
    gia_lap(t.port, Kieu::ProductPlanner, &nk);
    assert_eq!(t.main(Thay::default()), 0);
    assert_eq!(*nk.lock().unwrap(), ["post focus"]);
    assert!(t.calls().is_empty(), "{:?}", t.calls());
}

#[test]
fn test_chuong_trinh_la_thi_bao_va_thoat_2() {
    let t = MainTest::moi();
    gia_lap(t.port, Kieu::Html, &NhatKy::default());
    assert_eq!(t.main(Thay::default()), 2);
    assert_eq!(t.calls(), [Goi::ThongBao("Product Planner".into())]);
    assert_eq!(t.text(), desktop::MSG_CONG_BAN);
}

#[test]
fn test_ban_cu_thi_bao_tat_pythonw_va_thoat_2() {
    let t = MainTest::moi();
    gia_lap(t.port, Kieu::Cu, &NhatKy::default());
    assert_eq!(t.main(Thay::default()), 2);
    assert_eq!(t.calls(), [Goi::ThongBao("Product Planner".into())]);
    assert_eq!(t.text(), desktop::MSG_CU);
}

#[test]
fn test_treo_thi_bao_treo_va_thoat_2() {
    let t = MainTest::moi();
    gia_lap(t.port, Kieu::Treo, &NhatKy::default());
    assert_eq!(t.main(Thay::default()), 2);
    assert_eq!(t.calls(), [Goi::ThongBao("Product Planner".into())]);
    assert_eq!(t.text(), desktop::MSG_TREO);
}

#[test]
fn test_mo_cua_so_hong_thi_bao_tat_server_thoat_2() {
    let t = MainTest::moi();
    let hong: &MoCuaSoFn = &|_, _, _, _| Err("WebView2 not found".to_string());
    assert_eq!(t.main(Thay { mo_cua_so: Some(hong), ..Default::default() }), 2);
    assert_eq!(t.calls(), [Goi::ThongBao("Product Planner".into())]);
    assert_eq!(t.text(), desktop::MSG_WEBVIEW2.replace("{err}", "WebView2 not found"));
    assert!(t.text().ends_with("Chi tiết: WebView2 not found"), "{}", t.text());
    assert_eq!(desktop::probe(t.port, desktop::PROBE_HET_GIO), ThamDo::Trong);
}

#[test]
fn test_debug_di_toi_open_window() {
    let t = MainTest::moi();
    t.main(Thay { debug: true, ..Default::default() });
    assert!(matches!(t.calls()[0], Goi::Mo(_, _, true)), "{:?}", t.calls());
}

// ---------------------------------------------------------------------------
// Thêm của bản Rust
// ---------------------------------------------------------------------------

/// Dò và gọi focus vào server Rust thật: chữ ký đúng, request của desktop qua được lớp chặn
/// Host/Origin/Content-Type của server.
#[test]
fn probe_va_focus_server_rust_that() {
    let tmp = tempfile::tempdir().unwrap();
    let paths = Paths::tai(tmp.path(), Some(tmp.path().join("data")), None);
    let h = Arc::new(server::build(0, paths, Arc::new(HeThongGia::moi()), false).unwrap());
    let luong = common::chay_server(&h);
    let port = h.addr.port();
    assert_eq!(desktop::probe(port, desktop::PROBE_HET_GIO), ThamDo::DangChay);
    let lan = Arc::new(AtomicUsize::new(0));
    let l2 = lan.clone();
    server::set_focus_hook(&h.app, Some(Box::new(move || {
        l2.fetch_add(1, Ordering::SeqCst);
        Ok(())
    })));
    assert!(desktop::request_focus(port, desktop::FOCUS_HET_GIO));
    assert_eq!(lan.load(Ordering::SeqCst), 1);
    server::set_focus_hook(&h.app, None);
    server::stop(&h);
    luong.join().unwrap();
    assert_eq!(desktop::probe(port, desktop::PROBE_HET_GIO), ThamDo::Trong);
}

/// Lỗi mở DB (không phải cổng bận): bản Python ném lên (pythonw thoát im lặng); bản Rust báo
/// câu lỗi rồi thoát 1, không mở cửa sổ.
#[test]
fn build_loi_db_thi_bao_va_thoat_1() {
    let t = MainTest::moi();
    std::fs::write(t.tmp.path().join("data"), b"khong phai thu muc").unwrap();
    assert_eq!(t.main(Thay::default()), 1);
    assert_eq!(t.calls(), [Goi::ThongBao("Product Planner".into())]);
    assert!(!t.text().is_empty());
    assert_eq!(desktop::probe(t.port, desktop::PROBE_HET_GIO), ThamDo::Trong);
}

/// Trả lời kiểu chunked / không có Content-Length vẫn đọc được; trả lời không phải HTTP là
/// chương trình lạ.
#[test]
fn probe_doc_duoc_chunked_va_khong_http_la_khac() {
    let tra = |tra_loi: &'static [u8]| {
        let l = TcpListener::bind(("127.0.0.1", 0)).unwrap();
        let port = l.local_addr().unwrap().port();
        thread::spawn(move || {
            if let Ok((mut s, _)) = l.accept() {
                let mut buf = [0u8; 1024];
                let _ = s.read(&mut buf);
                let _ = s.write_all(tra_loi);
            }
        });
        desktop::probe(port, Duration::from_secs(2))
    };
    assert_eq!(tra(b"HTTP/1.1 200 OK\r\nTransfer-Encoding: chunked\r\n\r\n9\r\n{\"app\": \"\r\nf\r\nproductplanner\"\r\n1\r\n}\r\n0\r\n\r\n"),
               ThamDo::DangChay);
    assert_eq!(tra(b"HTTP/1.0 200 OK\r\n\r\n{\"app\": \"productplanner\"}"), ThamDo::DangChay);
    assert_eq!(tra(b"SSH-2.0-OpenSSH_9.6\r\n"), ThamDo::Khac);
    assert_eq!(tra(b""), ThamDo::Khac);
    assert_eq!(tra(b"HTTP/1.1 302 Found\r\nLocation: http://127.0.0.1:1/\r\nContent-Length: 0\r\n\r\n"), ThamDo::Khac);
}

/// Windows tắt máy / đăng xuất (WM_ENDSESSION): bản Python đi đường FormClosing rồi chuỗi tắt
/// của main — ghi ui.window, huỷ BOM rồi ngắt Tailscale. Bản Rust làm ngay trong `khi_tat_may`.
#[test]
fn khi_tat_may_ghi_ui_window_huy_bom_roi_ngat_tailscale() {
    let t = MoCuaSoTest::moi();
    let thu_tu: Arc<Mutex<Vec<String>>> = Arc::default();
    let tt = thu_tu.clone();
    t.mo(move |w, p| {
        dat(w, 10, 20, 1000, 700); // người dùng đã kéo cửa sổ
        let tt2 = tt.clone();
        p.khi_tat_may(&|| tt.lock().unwrap().push("bom".into()),
                      &|a: &AppState| tt2.lock().unwrap().push(format!("ts {:?}", ui_window_cua(a))));
    }, Mo::default());
    let mong = win(10, 20, 1000, 700, false).to_json();
    assert_eq!(*thu_tu.lock().unwrap(), ["bom".to_string(), format!("ts {:?}", Some(mong.clone()))]);
    assert_eq!(t.ui_window(), Some(mong));
}

/// Windows tắt máy: đóng tab Zalo của AutoZalo trước mọi bước khác (sau đó Windows có thể giết tiến trình).
#[test]
fn khi_tat_may_dong_tab_zalo_truoc() {
    let t = MoCuaSoTest::moi();
    let c = common::ChromeGia::moi();
    t.app.autozalo.dat_tab_cho_test(Arc::new(c.clone()), productplanner::autozalo::chrome::TabZalo {
        target_id: "T-ZALO".into(), phien: "S-ZALO".into() });
    let thu_tu: Arc<Mutex<Vec<String>>> = Arc::default();
    let (tt, c2) = (thu_tu.clone(), c.clone());
    t.mo(move |_w, p| {
        let tt2 = tt.clone();
        let c3 = c2.clone();
        p.khi_tat_may(&|| tt.lock().unwrap().push(format!("bom, đã đóng tab: {}",
                          c3.da_goi().iter().any(|(_, m, v)| m == "Target.closeTarget" && v["targetId"] == "T-ZALO"))),
                      &|_: &AppState| tt2.lock().unwrap().push("ts".into()));
    }, Mo::default());
    assert_eq!(*thu_tu.lock().unwrap(), ["bom, đã đóng tab: true".to_string(), "ts".to_string()]);
}

/// Đang ẩn về khay: dùng hình học chụp lúc ẩn, không đọc lại cửa sổ; lỗi ở BOM / Tailscale không
/// chặn bước sau.
#[test]
fn khi_tat_may_dang_an_dung_hinh_hoc_luc_an() {
    let t = MoCuaSoTest::moi();
    let (_k, m) = co_khay();
    let thu_tu: Arc<Mutex<Vec<String>>> = Arc::default();
    let tt = thu_tu.clone();
    let kq = t.mo(move |w, p| {
        assert!(p.closing()); // bấm X → ẩn (chụp 160, 90, 1600, 900)
        dat(w, 0, 0, 10, 10);
        p.khi_tat_may(&|| panic!("bom boom"), &|_: &AppState| tt.lock().unwrap().push("ts".into()));
    }, m);
    assert_eq!(*thu_tu.lock().unwrap(), ["ts"]);
    assert_eq!(kq.phien.anh_chup().len(), 1);
    assert_eq!(t.ui_window(), Some(win(160, 90, 1600, 900, false).to_json()));
}
