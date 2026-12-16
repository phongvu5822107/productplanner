//! Chạy nền AutoZalo: một luồng nối Chrome Automating khi nó đang chạy (không tự mở Chrome, không tạo tab), gắn vào
//! tab Zalo có sẵn, dựng ngữ cảnh phiên, nghe sự kiện WebSocket của tab, ghi lô vào `az.su_kien`, dọn dẹp mỗi ngày.
//! Trạng thái nằm trong một Mutex nhưng không bao giờ giữ Mutex khi chờ Chrome (dòng khay đọc không bị chặn).
//! P5: gửi lệnh lên WebSocket của tab rồi chờ câu trả lời (`gui_va_cho`), chờ lượt giới hạn tần suất (`cho_luot`).
use std::collections::{HashMap, HashSet, VecDeque};
use std::panic::{catch_unwind, AssertUnwindSafe};
use std::sync::atomic::{AtomicBool, AtomicU16, Ordering};
use std::sync::mpsc::Sender;
use std::sync::{Arc, Condvar, Mutex, MutexGuard};
use std::thread::JoinHandle;
use std::time::{Duration, Instant};

use serde_json::{json, Value};

use super::cdp::{KenhChrome, KetNoiCdp, SuKienCdp};
use super::chrome::{
    dam_bao_chrome, danh_thuc_tab, dong_tab_zalo_khac, la_chat_zalo, la_tab_zalo, mo_tab_rieng, mo_tab_tren_tab_trong, trang_thai_tab, CauHinhChrome, LoiChrome, TabZalo,
    TrangThaiTab,
};
use super::gioi_han::GioiHan;
use super::ham::{BoNgheHam, LoiGoi, LOI_KHONG_CO_KENH_WS};
use super::kenh_ws::{self, dung_khung_gui, YeuCauWs, LOI_CMD_CAM, TIEN_TO_ID};
use super::kho;
use super::nghe::{quyet_dinh_tai_lai, BoDem, BoNghe, HanhDongTaiLai, SuKienZalo, TraLoiWs, TrangThaiNghe};
use super::phien::{dung_ngu_canh, NguCanh};
use super::vanchuyen::{doc_trong_tab, kiem_trang_khi_ket_noi};
use crate::api::AppState;
use crate::he_thong::HeThong;

pub const LOI_CHUA_CO_KHOA: &str = "Chưa có khoá giải mã sự kiện Zalo: bấm Bắt đầu nhận tin";

const NHIP_NOI_MS: i64 = 30_000;
const NHIP_THUC_MS: i64 = 60_000;
const NHIP_GHI_MS: i64 = 1_000;
const LO_GHI: usize = 200;
const NHIP_DON_MS: i64 = 86_400_000;
const NHIP_KIEM_KHOA_MS: i64 = 30_000;
const BO_DEM: usize = 2_000;
/// Sự kiện chờ ghi tối đa (DB hỏng lâu thì bỏ cái cũ nhất).
const CHO_GHI_TOI_DA: usize = 20_000;
const HET_GIO_LENH: Duration = Duration::from_secs(10);
/// Mỗi vòng chờ sự kiện tối đa chừng này (luồng nền kiểm cờ dừng ít nhất mỗi 200 ms).
const CHO_SU_KIEN: Duration = Duration::from_millis(150);

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum TrangThaiChung {
    Tat,
    MatChrome,
    ChuaDangNhap,
    ThieuKhoa,
    DangNghe,
    BiDa,
    /// Tab đã ở chat.zalo.me, chưa có socket Zalo nào (trang đang nối).
    DangKetNoi,
    /// Zalo Web hiện hộp "Kích hoạt" (đang mở ở tab khác hoặc không dùng quá lâu): socket đã đóng, chờ người bấm.
    CanKichHoat,
}

impl TrangThaiChung {
    /// Mã cho giao diện.
    pub fn ma(self) -> &'static str {
        match self {
            TrangThaiChung::Tat => "tat",
            TrangThaiChung::MatChrome => "mat_chrome",
            TrangThaiChung::ChuaDangNhap => "chua_dang_nhap",
            TrangThaiChung::ThieuKhoa => "thieu_khoa",
            TrangThaiChung::DangNghe => "dang_nghe",
            TrangThaiChung::BiDa => "bi_da",
            TrangThaiChung::DangKetNoi => "dang_ket_noi",
            TrangThaiChung::CanKichHoat => "can_kich_hoat",
        }
    }
}

struct Trong {
    kenh: Option<Arc<dyn KenhChrome>>,
    tab: Option<TabZalo>,
    nc: Option<NguCanh>,
    nghe: Option<BoNghe>,
    bo_dem: BoDem,
    cho_ghi: Vec<SuKienZalo>,
    /// Khoá chống trùng đã thấy trong lần chạy này: tin Zalo giao lại không vào poll lẫn hàng chờ ghi. DB vẫn chặn trùng
    /// qua các lần chạy (`az.da_thay`).
    da_thay_gan: KhoaGan,
    /// Đã tự tải lại tab để bắt khoá trong lần nối này.
    da_tu_tai_lai: bool,
    lan_kiem_khoa: Option<i64>,
    /// Tab vừa về chat.zalo.me khi chưa có ngữ cảnh: dựng ngay, không chờ nhịp 30 s.
    can_noi_ngay: bool,
    /// Khung `file_done` (sự kiện `upload_attachment`) 60 s gần nhất: (lúc, fileId, `{fileUrl, fileId}`), để
    /// uploadAttachment lấy được cả khung tới trước khi kịp chờ (R4).
    file_done: VecDeque<(i64, String, Value)>,
    /// Số đếm cho id lệnh AutoZalo gửi lên WebSocket (`az_1`, `az_2`…).
    dem_id: u64,
    /// objectId của WebSocket Zalo trong trang, tìm một lần rồi dùng lại; bỏ khi socket đổi.
    socket_ws: Option<String>,
    /// Số lần `socket_ws` bị bỏ: socket tìm được giữa lúc socket đổi thì không nhớ lại.
    lan_doi_socket: u64,
    /// Câu trả lời đã khớp, chờ `gui_va_cho` lấy (lúc nhận; bỏ sau 60 s nếu không ai lấy).
    tra_loi_ws: VecDeque<(Instant, TraLoiWs)>,
    /// Chính `TrangThaiAutoZalo::co_file`: báo người đang chờ mỗi khi có câu trả lời mới.
    bao: Arc<Condvar>,
    /// Sự kiện `sync_event` 10 phút gần nhất (lúc, `{act, data}`) chờ `syncMessages` lấy theo `syncId`.
    dong_bo: VecDeque<(i64, Value)>,
    /// Tiến trình `syncMessages` mới nhất (`TayNghe::bao_tien_trinh`) cho `autozalo_poll`.
    tien_trinh: Option<Value>,
    /// Vòng nền còn được tự mở tab riêng (một lần mỗi lần chạy app).
    tu_mo: bool,
    /// Khung WebSocket của tab riêng tới khi chưa có bộ nghe (trang đang tải, ngữ cảnh chưa dựng): bộ nghe mới xử lý
    /// trước khung sống, để bắt khung khoá đầu tiên và câu trả lời hàng đợi Zalo Web tự xin lúc mở.
    dem_khung: VecDeque<SuKienCdp>,
    /// Tab Zalo lạ xuất hiện khi đang giữ tab riêng: vòng nền đóng.
    can_dong: Vec<String>,
    /// Kênh hiện tại nối tới Chrome vừa được Kết nối mở: tab Zalo đầu tiên chạy trên tab trống mở sẵn.
    chrome_vua_mo: bool,
    /// Lần kiểm hộp "Kích hoạt" gần nhất có thấy hộp không (chỉ xét khi chưa có socket Zalo).
    can_kich_hoat: bool,
    lan_kiem_kich_hoat: Option<i64>,
}

/// Số khoá chống trùng giữ trong bộ nhớ (`KhoaGan`, bỏ khoá cũ nhất khi đầy).
const GIU_KHOA_GAN: usize = 20_000;

/// Khoá chống trùng (`kho::khoa_trung`) đã thấy, có thứ tự để bỏ khoá cũ nhất.
#[derive(Default)]
struct KhoaGan {
    tap: HashSet<String>,
    thu_tu: VecDeque<String>,
}

impl KhoaGan {
    fn co(&self, khoa: &str) -> bool {
        self.tap.contains(khoa)
    }

    fn them(&mut self, khoa: String) {
        if self.tap.insert(khoa.clone()) {
            self.thu_tu.push_back(khoa);
            while self.thu_tu.len() > GIU_KHOA_GAN {
                if let Some(cu) = self.thu_tu.pop_front() {
                    self.tap.remove(&cu);
                }
            }
        }
    }
}

/// Số khung WebSocket tối đa đệm khi chưa có bộ nghe (bỏ cũ nhất).
pub const DEM_KHUNG_TOI_DA: usize = 5000;
/// Hạn đóng tab riêng khi tắt AutoZalo (không được làm treo việc thoát).
pub const HET_GIO_DONG_TAB: Duration = Duration::from_secs(2);

/// Giữ khung `file_done` trong bao lâu.
const GIU_FILE_DONE_MS: i64 = 60_000;
/// Giữ sự kiện `sync_event` chưa ai lấy trong bao lâu.
const GIU_DONG_BO_MS: i64 = 600_000;
/// Giữ câu trả lời WebSocket chưa ai lấy trong bao lâu.
const GIU_TRA_LOI_WS: Duration = Duration::from_secs(60);

impl Trong {
    fn day(&mut self, ds: Vec<SuKienZalo>) {
        // socket đóng, tab rời đi, khoá mới (socket mới): objectId đã nhớ không còn đúng socket
        if ds.iter().any(|e| matches!(e.loai, "disconnected" | "closed" | "cipher_key")) {
            self.quen_socket();
        }
        for e in &ds {
            if e.loai != "upload_attachment" {
                continue;
            }
            let id = match &e.du_lieu["fileId"] {
                Value::String(s) => s.clone(),
                Value::Number(n) => n.to_string(),
                _ => continue,
            };
            self.file_done.retain(|(luc, ..)| *luc >= e.luc - GIU_FILE_DONE_MS);
            self.file_done.push_back((e.luc, id, e.du_lieu.clone()));
        }
        let mut co_dong_bo = false;
        for e in ds.iter().filter(|e| e.loai == "sync_event") {
            self.dong_bo.retain(|(luc, _)| *luc >= e.luc - GIU_DONG_BO_MS);
            self.dong_bo.push_back((e.luc, e.du_lieu.clone()));
            co_dong_bo = true;
        }
        if co_dong_bo {
            self.bao.notify_all();
        }
        for e in ds {
            let khoa = kho::khoa_trung(&e);
            if khoa.iter().any(|k| self.da_thay_gan.co(k)) {
                continue;
            }
            for k in khoa {
                self.da_thay_gan.them(k);
            }
            self.bo_dem.them(e.clone());
            self.cho_ghi.push(e);
        }
        if self.cho_ghi.len() > CHO_GHI_TOI_DA {
            let thua = self.cho_ghi.len() - CHO_GHI_TOI_DA;
            self.cho_ghi.drain(..thua);
        }
    }

    fn quen_socket(&mut self) {
        self.socket_ws = None;
        self.lan_doi_socket += 1;
    }

    /// Câu trả lời bộ nghe vừa khớp: giữ cho `gui_va_cho` (bỏ mục quá 60 s), báo người đang chờ.
    fn nhan_tra_loi(&mut self, ds: Vec<TraLoiWs>) {
        if ds.is_empty() {
            return;
        }
        let bay_gio = Instant::now();
        self.tra_loi_ws.retain(|(luc, _)| bay_gio.duration_since(*luc) < GIU_TRA_LOI_WS);
        self.tra_loi_ws.extend(ds.into_iter().map(|t| (bay_gio, t)));
        self.bao.notify_all();
    }

    /// Một sự kiện `Network.webSocket*` của tab riêng: có bộ nghe thì xử lý, chưa có thì đệm. `true` khi có `file_done`.
    fn nghe_khung(&mut self, ev: &SuKienCdp, luc: i64) -> bool {
        let Some(nghe) = self.nghe.as_mut() else {
            if self.dem_khung.len() >= DEM_KHUNG_TOI_DA {
                self.dem_khung.pop_front();
            }
            self.dem_khung.push_back(ev.clone());
            return false;
        };
        let ds = nghe.xu_ly_cdp(ev, luc);
        let tra_loi = nghe.lay_tra_loi();
        if nghe.trang_thai() == TrangThaiNghe::DangNghe {
            self.can_kich_hoat = false;
        }
        let co_file = ds.iter().any(|e| e.loai == "upload_attachment");
        self.day(ds);
        self.nhan_tra_loi(tra_loi);
        co_file
    }

    /// Tab rời chat.zalo.me (đăng xuất, đi trang khác): bỏ ngữ cảnh và bộ nghe, phát `closed`; lệnh WebSocket đang chờ
    /// báo lỗi ngay thay vì chờ hết giờ; giữ tab.
    fn roi_chat(&mut self, luc: i64) {
        self.dem_khung.clear();
        self.can_kich_hoat = false;
        self.lan_kiem_kich_hoat = None;
        if let Some(mut nghe) = self.nghe.take() {
            let ds = nghe.tab_roi_di(luc);
            self.nhan_tra_loi(nghe.lay_tra_loi());
            self.day(ds);
        }
        self.nc = None;
    }

    fn mat_tab(&mut self, luc: i64) {
        self.roi_chat(luc);
        self.tab = None;
    }

    fn mat_chrome(&mut self, luc: i64) {
        self.mat_tab(luc);
        self.chrome_vua_mo = false;
        if let Some(k) = self.kenh.take() {
            k.dong();
        }
    }
}

/// Tin gửi tới route `autozalo_goi` đang chờ: kết quả từ luồng chạy hàm, hoặc lệnh huỷ từ `autozalo_huy`.
pub(crate) enum TinGoi {
    Xong(Result<Value, LoiGoi>),
    Huy,
}

pub struct TrangThaiAutoZalo {
    bat: AtomicBool,
    cong: AtomicU16,
    trong: Arc<Mutex<Trong>>,
    /// Báo cho lời gọi đang chờ: khung `file_done` mới (`TayNghe::cho_file_done`), câu trả lời WebSocket mới
    /// (`gui_va_cho`).
    co_file: Arc<Condvar>,
    /// Giới hạn tần suất (dựng từ cài đặt lần đầu cần; đổi cài đặt giới hạn thì dựng lại), dùng chung với `TayNghe`.
    gioi_han: Arc<Mutex<Option<GioiHan>>>,
    /// Xếp hàng các lần gửi lên WebSocket: tìm lại socket (`tha` rồi `tim_socket`) không làm hỏng objectId của lần gửi
    /// khác. Không phải khoá `Trong`: giữ được khi gửi lệnh CDP.
    khoa_gui_ws: Arc<Mutex<()>>,
    /// Lời gọi đang chờ theo `id_goi` (để huỷ).
    dang_goi: Mutex<HashMap<String, Sender<TinGoi>>>,
    pub(crate) dung: Arc<AtomicBool>,
    pub(crate) luong: Mutex<Option<JoinHandle<()>>>,
    /// Đang kiểm cập nhật zca-js (P4): mỗi lúc chỉ một lần kiểm, tay hay tự động.
    pub(crate) kiem_cap_nhat: AtomicBool,
    /// Đang có một lần `syncMessages` (mỗi lúc một lần; giữ bằng `GiuDongBo`).
    dang_dong_bo: Arc<AtomicBool>,
}

impl Default for TrangThaiAutoZalo {
    fn default() -> Self {
        let co_file = Arc::new(Condvar::new());
        Self {
            bat: AtomicBool::new(true),
            cong: AtomicU16::new(9222),
            trong: Arc::new(Mutex::new(Trong {
                kenh: None,
                tab: None,
                nc: None,
                nghe: None,
                bo_dem: BoDem::moi(BO_DEM),
                cho_ghi: Vec::new(),
                da_thay_gan: KhoaGan::default(),
                da_tu_tai_lai: false,
                lan_kiem_khoa: None,
                can_noi_ngay: false,
                file_done: VecDeque::new(),
                dem_id: 0,
                socket_ws: None,
                lan_doi_socket: 0,
                tra_loi_ws: VecDeque::new(),
                bao: co_file.clone(),
                dong_bo: VecDeque::new(),
                tien_trinh: None,
                tu_mo: true,
                dem_khung: VecDeque::new(),
                can_dong: Vec::new(),
                chrome_vua_mo: false,
                can_kich_hoat: false,
                lan_kiem_kich_hoat: None,
            })),
            co_file,
            gioi_han: Arc::new(Mutex::new(None)),
            khoa_gui_ws: Arc::new(Mutex::new(())),
            dang_goi: Mutex::new(HashMap::new()),
            dung: Arc::new(AtomicBool::new(false)),
            luong: Mutex::new(None),
            kiem_cap_nhat: AtomicBool::new(false),
            dang_dong_bo: Arc::new(AtomicBool::new(false)),
        }
    }
}

/// Bộ nghe đưa cho hàm (`MoiTruong.nghe`): `logout` dừng nghe (R2), `uploadAttachment` chờ `file_done` (R4), hàm P5 gửi
/// lệnh lên WebSocket rồi chờ trả lời. Luồng chạy hàm sống riêng (`'static`) nên giữ `Arc` tới trạng thái trong; sự kiện
/// `closed` và giới hạn tần suất dùng giờ của `HeThong`.
pub struct TayNghe {
    trong: Arc<Mutex<Trong>>,
    co_file: Arc<Condvar>,
    gioi_han: Arc<Mutex<Option<GioiHan>>>,
    khoa_gui_ws: Arc<Mutex<()>>,
    he: Arc<dyn HeThong>,
}

/// Hạn chờ lượt giới hạn tần suất trước mỗi khung `TayNghe` gửi lên.
const HAN_CHO_LUOT_WS: Duration = Duration::from_secs(30);

impl BoNgheHam for TayNghe {
    /// Dừng bộ nghe như khi tab rời chat.zalo.me: bỏ ngữ cảnh và bộ nghe, phát `closed`; giữ tab.
    fn dung_nghe(&self) {
        let mut t = self.trong.lock().unwrap_or_else(|e| e.into_inner());
        t.roi_chat(self.he.epoch_ms());
    }

    /// Lấy (và bỏ khỏi bộ đệm) khung `file_done` của `file_id`; chưa có thì chờ khung mới tới, tối đa `het_gio`.
    fn cho_file_done(&self, file_id: &str, het_gio: Duration) -> Result<Value, String> {
        let han = Instant::now() + het_gio;
        let mut t = self.trong.lock().unwrap_or_else(|e| e.into_inner());
        loop {
            if let Some(i) = t.file_done.iter().position(|(_, id, _)| id == file_id) {
                return Ok(t.file_done.remove(i).map_or(Value::Null, |(.., v)| v));
            }
            let con = han.saturating_duration_since(Instant::now());
            if con.is_zero() {
                return Err(format!("hết {} s chưa có khung file_done của fileId {file_id}", het_gio.as_secs_f64()));
            }
            t = self.co_file.wait_timeout(t, con).unwrap_or_else(|e| e.into_inner()).0;
        }
    }

    /// Chờ lượt `ws:<cmd>` (tối đa 30 s) rồi gửi-chờ qua `kenh` của lời gọi (lời gọi đã dừng thì kênh từ chối gửi).
    fn gui_ws(&self, kenh: &dyn KenhChrome, tab: &TabZalo, yc: &YeuCauWs, het_gio: Duration) -> Result<Value, String> {
        self.cho_luot(&format!("ws:{}", yc.cmd), HAN_CHO_LUOT_WS)?;
        gui_roi_cho(&self.trong, &self.co_file, &self.khoa_gui_ws, kenh, tab, yc, het_gio)
    }

    /// Như `gui_ws` qua kết nối CDP và tab của app (không qua kênh của lời gọi): chỉ cho 591, lệnh khác bị chặn.
    fn gui_ws_thang(&self, yc: &YeuCauWs, het_gio: Duration) -> Result<Value, String> {
        if yc.cmd != 591 {
            return Err(LOI_CMD_CAM.to_owned());
        }
        let (kenh, tab) = {
            let t = self.trong.lock().unwrap_or_else(|e| e.into_inner());
            (t.kenh.clone().filter(|k| k.con_song()), t.tab.clone())
        };
        let (Some(kenh), Some(tab)) = (kenh, tab) else {
            return Err(LOI_KHONG_CO_KENH_WS.to_owned());
        };
        self.cho_luot(&format!("ws:{}", yc.cmd), HAN_CHO_LUOT_WS)?;
        gui_roi_cho(&self.trong, &self.co_file, &self.khoa_gui_ws, kenh.as_ref(), &tab, yc, het_gio)
    }

    fn cho_luot(&self, ham: &str, han: Duration) -> Result<(), String> {
        doi_luot(&self.gioi_han, ham, self.he.as_ref(), han)
    }

    /// Lấy (và bỏ khỏi bộ đệm) sự kiện đồng bộ đầu tiên của `sync_id`; chưa có thì chờ sự kiện mới, tối đa `het_gio`.
    fn cho_dong_bo(&self, sync_id: &str, het_gio: Duration) -> Result<Value, String> {
        let han = Instant::now() + het_gio;
        let mut t = self.trong.lock().unwrap_or_else(|e| e.into_inner());
        loop {
            if let Some(i) = t.dong_bo.iter().position(|(_, v)| cung_sync_id(&v["data"]["syncId"], sync_id)) {
                return Ok(t.dong_bo.remove(i).map_or(Value::Null, |(_, v)| v));
            }
            let con = han.saturating_duration_since(Instant::now());
            if con.is_zero() {
                return Err(format!("hết {} s chưa có sự kiện đồng bộ {sync_id}", het_gio.as_secs_f64()));
            }
            t = self.co_file.wait_timeout(t, con).unwrap_or_else(|e| e.into_inner()).0;
        }
    }

    fn bao_tien_trinh(&self, tien_trinh: Value) {
        self.trong.lock().unwrap_or_else(|e| e.into_inner()).tien_trinh = Some(tien_trinh);
    }
}

/// Giữ "đang đồng bộ" từ lúc route nhận `syncMessages` tới khi luồng chạy hàm xong hẳn (kể cả sau khi route đã thôi chờ
/// vì huỷ hay hết giờ: luồng còn gửi 591). Bỏ giữ (kể cả khi luồng panic) thì xoá tiến trình và cho đồng bộ lần sau.
pub(crate) struct GiuDongBo {
    co: Arc<AtomicBool>,
    trong: Arc<Mutex<Trong>>,
}

impl Drop for GiuDongBo {
    fn drop(&mut self) {
        self.trong.lock().unwrap_or_else(|e| e.into_inner()).tien_trinh = None;
        self.co.store(false, Ordering::SeqCst);
    }
}

/// `data.syncId` của sự kiện khớp `sync_id` (zca-js so `!=`: số cũng được so theo chữ).
fn cung_sync_id(v: &Value, sync_id: &str) -> bool {
    match v {
        Value::String(s) => s == sync_id,
        Value::Number(n) => n.to_string() == sync_id,
        _ => false,
    }
}

/// Gửi `yc` lên WebSocket Zalo của tab rồi chờ câu trả lời cùng id (`TrangThaiAutoZalo::gui_va_cho`, `TayNghe`). Không
/// giữ khoá `Trong` khi gửi lệnh CDP hay khi chờ: ghi lệnh chờ dưới khoá, nhả, gửi, rồi chờ trên `co_tra_loi`.
fn gui_roi_cho(
    trong: &Mutex<Trong>,
    co_tra_loi: &Condvar,
    khoa_gui: &Mutex<()>,
    kenh: &dyn KenhChrome,
    tab: &TabZalo,
    yc: &YeuCauWs,
    het_gio: Duration,
) -> Result<Value, String> {
    let khoa = || trong.lock().unwrap_or_else(|e| e.into_inner());
    // Ghi lệnh chờ trước khi gửi: câu trả lời tới sớm (trước khi kịp chờ) vẫn khớp. Chưa lệnh CDP nào.
    let (id, khung, hosts) = {
        let mut g = khoa();
        let t = &mut *g;
        if t.nghe.as_ref().map(BoNghe::trang_thai) != Some(TrangThaiNghe::DangNghe) {
            return Err(LOI_CHUA_CO_KHOA.to_owned());
        }
        t.dem_id += 1;
        let id = format!("{TIEN_TO_ID}{}", t.dem_id);
        let khung = dung_khung_gui(yc, &id)?;
        if let Some(n) = t.nghe.as_mut() {
            n.dang_cho(yc.cmd, &id);
        }
        (id, khung, t.nc.as_ref().map(|n| n.ws.clone()).unwrap_or_default())
    };
    {
        // Mỗi lúc một lần gửi: lần khác không `tha` mất objectId đang dùng.
        let _hang = khoa_gui.lock().unwrap_or_else(|e| e.into_inner());
        let (da_nho, lan) = {
            let t = khoa();
            (t.socket_ws.clone(), t.lan_doi_socket)
        };
        let socket = match da_nho {
            Some(s) => Ok(s),
            None => {
                kenh_ws::tha(kenh, tab);
                let tim = kenh_ws::tim_socket(kenh, tab, &hosts);
                if let Ok(s) = &tim {
                    let mut t = khoa();
                    if t.lan_doi_socket == lan {
                        t.socket_ws = Some(s.clone());
                    }
                }
                tim
            }
        };
        if let Err(e) = socket.and_then(|s| kenh_ws::gui(kenh, tab, &s, &khung)) {
            let mut t = khoa();
            if let Some(n) = t.nghe.as_mut() {
                n.bo_cho(&id);
            }
            t.quen_socket();
            return Err(e);
        }
    }
    let han = Instant::now() + het_gio;
    let mut t = khoa();
    loop {
        if let Some(i) = t.tra_loi_ws.iter().position(|(_, tl)| tl.id == id)
            && let Some((_, tl)) = t.tra_loi_ws.remove(i)
        {
            return tl.ket_qua;
        }
        let con = han.saturating_duration_since(Instant::now());
        if con.is_zero() {
            if let Some(n) = t.nghe.as_mut() {
                n.bo_cho(&id);
            }
            return Err(format!("Hết giờ: Zalo chưa trả lời lệnh {} sau {} s", yc.cmd, het_gio.as_secs_f64()));
        }
        t = co_tra_loi.wait_timeout(t, con).unwrap_or_else(|e| e.into_inner()).0;
    }
}

/// Chờ một lượt của giới hạn tần suất chung cho `ham`: hết lượt thì ngủ đúng số ms bộ giới hạn báo (không giữ khoá khi
/// ngủ) rồi xin lại; biết trước sẽ chờ quá `han` thì báo lỗi ngay. Chưa có bộ giới hạn thì dựng theo cài đặt mặc định.
fn doi_luot(gioi_han: &Mutex<Option<GioiHan>>, ham: &str, he: &dyn HeThong, han: Duration) -> Result<(), String> {
    let bat_dau = Instant::now();
    loop {
        let bay_gio = he.epoch_ms();
        let xin = gioi_han
            .lock()
            .unwrap_or_else(|e| e.into_inner())
            .get_or_insert_with(|| GioiHan::moi(&kho::CaiDat::default()))
            .xin(ham, bay_gio);
        let cho = match xin {
            Ok(()) => return Ok(()),
            Err(ms) => Duration::from_millis(ms),
        };
        if bat_dau.elapsed() + cho > han {
            return Err(format!("Giới hạn tần suất: chờ quá {} s", han.as_secs()));
        }
        std::thread::sleep(cho);
    }
}

impl TrangThaiAutoZalo {
    fn khoa(&self) -> MutexGuard<'_, Trong> {
        self.trong.lock().unwrap_or_else(|e| e.into_inner())
    }

    /// Bộ nghe cho `MoiTruong.nghe` của route `autozalo_goi` (test dùng trực tiếp).
    #[doc(hidden)]
    pub fn tay_nghe(&self, he: Arc<dyn HeThong>) -> TayNghe {
        TayNghe {
            trong: self.trong.clone(),
            co_file: self.co_file.clone(),
            gioi_han: self.gioi_han.clone(),
            khoa_gui_ws: self.khoa_gui_ws.clone(),
            he,
        }
    }

    /// Gửi `yc` lên WebSocket Zalo của tab rồi chờ câu trả lời cùng id, tối đa `het_gio` → gói đã giải
    /// (`{error_code, error_message, data}`). Chưa có khoá giải mã sự kiện → `LOI_CHUA_CO_KHOA`, không lệnh CDP nào. Câu
    /// trả lời chỉ tới khi vòng nền chạy (`chay_nen`; test: `mot_vong`), nên không gọi từ luồng nền.
    pub fn gui_va_cho(&self, kenh: &dyn KenhChrome, tab: &TabZalo, yc: &YeuCauWs, het_gio: Duration) -> Result<Value, String> {
        gui_roi_cho(&self.trong, &self.co_file, &self.khoa_gui_ws, kenh, tab, yc, het_gio)
    }

    /// Chờ một lượt của giới hạn tần suất chung cho `ham` (giờ của `he`), tối đa `han`.
    pub fn cho_luot(&self, ham: &str, he: &dyn HeThong, han: Duration) -> Result<(), String> {
        doi_luot(&self.gioi_han, ham, he, han)
    }

    /// Bắt đầu một lần `syncMessages`: đang có lần khác → `None`. Giữ `GiuDongBo` tới khi luồng chạy hàm xong hẳn.
    pub(crate) fn bat_dau_dong_bo(&self) -> Option<GiuDongBo> {
        self.dang_dong_bo.compare_exchange(false, true, Ordering::SeqCst, Ordering::SeqCst).ok()?;
        self.khoa().tien_trinh = None;
        Some(GiuDongBo { co: self.dang_dong_bo.clone(), trong: self.trong.clone() })
    }

    /// Có lần `syncMessages` chưa xong hẳn (kể cả lần đã huỷ mà luồng còn gửi 591).
    pub fn dang_dong_bo(&self) -> bool {
        self.dang_dong_bo.load(Ordering::SeqCst)
    }

    /// Tiến trình `syncMessages` mới nhất (`autozalo_poll`); không có lần đồng bộ nào đang chạy → `None`.
    pub fn tien_trinh_dong_bo(&self) -> Option<Value> {
        self.khoa().tien_trinh.clone()
    }

    /// Bỏ tiến trình đồng bộ (lời gọi `syncMessages` kết thúc).
    pub fn xoa_tien_trinh(&self) {
        self.khoa().tien_trinh = None;
    }

    pub fn bat(&self) -> bool {
        self.bat.load(Ordering::SeqCst)
    }

    /// Tắt AutoZalo: ngắt Chrome, không nối lại (test tắt trước khi chạy server để không nối CDP thật).
    pub fn tat(&self) {
        self.bat.store(false, Ordering::SeqCst);
        let mut t = self.khoa();
        t.nghe = None;
        t.nc = None;
        t.tab = None;
        if let Some(k) = t.kenh.take() {
            k.dong();
        }
    }

    /// Cổng CDP của Chrome Automating (mặc định 9222).
    pub fn dat_cong(&self, cong: u16) {
        self.cong.store(cong, Ordering::SeqCst);
    }

    pub fn cong(&self) -> u16 {
        self.cong.load(Ordering::SeqCst)
    }

    pub fn trang_thai(&self) -> TrangThaiChung {
        if !self.bat() {
            return TrangThaiChung::Tat;
        }
        let t = self.khoa();
        if !t.kenh.as_ref().is_some_and(|k| k.con_song()) {
            return TrangThaiChung::MatChrome;
        }
        if t.tab.is_none() || t.nc.is_none() {
            return TrangThaiChung::ChuaDangNhap;
        }
        match t.nghe.as_ref().map(BoNghe::trang_thai) {
            Some(TrangThaiNghe::BiDa) => TrangThaiChung::BiDa,
            Some(TrangThaiNghe::ThieuKhoa) => TrangThaiChung::ThieuKhoa,
            Some(TrangThaiNghe::DangNghe) => TrangThaiChung::DangNghe,
            _ if t.can_kich_hoat => TrangThaiChung::CanKichHoat,
            _ => TrangThaiChung::DangKetNoi,
        }
    }

    /// Dòng trạng thái trên khay (đọc nhanh, không chờ Chrome).
    pub fn dong_khay(&self) -> String {
        match self.trang_thai() {
            TrangThaiChung::DangNghe => {
                return "AutoZalo: đang nghe".into();
            }
            TrangThaiChung::ChuaDangNhap => "AutoZalo: chưa đăng nhập",
            TrangThaiChung::DangKetNoi => "AutoZalo: đang kết nối Zalo Web",
            TrangThaiChung::CanKichHoat => "AutoZalo: cần kích hoạt Zalo Web",
            TrangThaiChung::MatChrome => "AutoZalo: mất Chrome",
            TrangThaiChung::Tat => "AutoZalo: tắt",
            TrangThaiChung::ThieuKhoa => "AutoZalo: chờ tải lại tab Zalo",
            TrangThaiChung::BiDa => "AutoZalo: Zalo Web mở ở nơi khác",
        }
        .into()
    }

    /// Sự kiện trong bộ đệm có số thứ tự > `since`, và số thứ tự mới nhất.
    pub fn su_kien_tu(&self, since: u64) -> (Vec<(u64, Value)>, u64) {
        self.khoa().bo_dem.tu(since)
    }

    /// Đóng kết nối CDP hiện có: luồng nền đang chờ Chrome thoát ngay (khi dừng server).
    pub(crate) fn dong_ket_noi(&self) {
        if let Some(k) = self.khoa().kenh.clone() {
            k.dong();
        }
    }

    /// Xin một lượt gọi theo giới hạn tần suất của cài đặt `cd`.
    pub(crate) fn xin_luot(&self, cd: &kho::CaiDat, ham: &str, bay_gio_ms: i64) -> Result<(), u64> {
        let mut g = self.gioi_han.lock().unwrap_or_else(|e| e.into_inner());
        g.get_or_insert_with(|| GioiHan::moi(cd)).xin(ham, bay_gio_ms)
    }

    /// Cài đặt giới hạn vừa đổi: áp ngay, giữ lịch sử tra số điện thoại trong giờ.
    pub(crate) fn cap_nhat_gioi_han(&self, cd: &kho::CaiDat) {
        if let Some(g) = self.gioi_han.lock().unwrap_or_else(|e| e.into_inner()).as_mut() {
            g.cap_nhat(cd);
        }
    }

    /// Ghi lời gọi đang chờ `id` để huỷ được. `id` đang có lời gọi khác chờ → false (không ghi đè).
    pub(crate) fn dang_ky_goi(&self, id: &str, tx: Sender<TinGoi>) -> bool {
        match self.dang_goi.lock().unwrap_or_else(|e| e.into_inner()).entry(id.to_owned()) {
            std::collections::hash_map::Entry::Occupied(_) => false,
            std::collections::hash_map::Entry::Vacant(o) => {
                o.insert(tx);
                true
            }
        }
    }

    pub(crate) fn bo_dang_ky_goi(&self, id: &str) {
        self.dang_goi.lock().unwrap_or_else(|e| e.into_inner()).remove(id);
    }

    /// Huỷ lời gọi đang chờ `id`: route đang chờ trả "Đã huỷ" ngay. Không có lời gọi đó → false.
    pub(crate) fn huy_goi(&self, id: &str) -> bool {
        let tx = self.dang_goi.lock().unwrap_or_else(|e| e.into_inner()).remove(id);
        tx.is_some_and(|tx| tx.send(TinGoi::Huy).is_ok())
    }

    /// (kênh, tab, ngữ cảnh) đang có, nếu đủ.
    pub(crate) fn phien_hien_tai(&self) -> Option<(Arc<dyn KenhChrome>, TabZalo, NguCanh)> {
        let t = self.khoa();
        let k = t.kenh.clone().filter(|k| k.con_song())?;
        Some((k, t.tab.clone()?, t.nc.clone()?))
    }

    /// Kênh và tab đang có (chưa cần ngữ cảnh).
    pub(crate) fn tab_hien_tai(&self) -> Option<(Arc<dyn KenhChrome>, TabZalo)> {
        let t = self.khoa();
        Some((t.kenh.clone().filter(|k| k.con_song())?, t.tab.clone()?))
    }

    /// uid của phiên đang dựng (không bao giờ trả zpw_enk/imei).
    pub(crate) fn uid(&self) -> Option<String> {
        self.khoa().nc.as_ref().map(|n| n.uid.clone())
    }

    fn nghe_moi(&self, nc: &NguCanh) -> BoNghe {
        let mut n = BoNghe::moi(&nc.uid, &nc.ws);
        n.dat_tach_tin_cu(true);
        n
    }

    /// Dựng bộ nghe cho ngữ cảnh `nc` rồi cho nó xử lý các khung đã đệm trước khung sống.
    fn gan_nghe(&self, nc: &NguCanh, luc: i64) {
        let co_file = {
            let mut t = self.khoa();
            t.nghe = Some(self.nghe_moi(nc));
            t.nc = Some(nc.clone());
            let dem = std::mem::take(&mut t.dem_khung);
            let mut co_file = false;
            for ev in &dem {
                co_file |= t.nghe_khung(ev, luc);
            }
            co_file
        };
        if co_file {
            self.co_file.notify_all();
        }
    }

    #[doc(hidden)]
    pub fn dat_kenh_cho_test(&self, k: Arc<dyn KenhChrome>) {
        self.khoa().kenh = Some(k);
    }

    /// Kênh và tab riêng, chưa có ngữ cảnh (như lúc trang Zalo đang tải); đã dùng quyền tự mở.
    #[doc(hidden)]
    pub fn dat_tab_cho_test(&self, k: Arc<dyn KenhChrome>, tab: TabZalo) {
        let mut t = self.khoa();
        if t.tab.as_ref() != Some(&tab) {
            t.dem_khung.clear();
        }
        t.kenh = Some(k);
        t.tab = Some(tab);
        t.tu_mo = false;
        t.can_kich_hoat = false;
        t.lan_kiem_kich_hoat = None;
        t.da_tu_tai_lai = false;
        t.lan_kiem_khoa = None;
        t.can_noi_ngay = false;
        t.quen_socket();
    }

    #[doc(hidden)]
    pub fn dat_cho_test(&self, k: Arc<dyn KenhChrome>, tab: TabZalo, nc: NguCanh) {
        self.dat_tab_cho_test(k, tab);
        self.gan_nghe(&nc, 0);
    }

    #[doc(hidden)]
    pub fn dat_chrome_vua_mo_cho_test(&self) {
        self.khoa().chrome_vua_mo = true;
    }

    #[doc(hidden)]
    pub fn so_khung_dem(&self) -> usize {
        self.khoa().dem_khung.len()
    }

    /// Đóng tab riêng (tắt AutoZalo: app thoát, Windows tắt máy) trước khi ngắt CDP. Hạn `HET_GIO_DONG_TAB`, lỗi
    /// bỏ qua; xong thì coi như mất tab.
    pub fn dong_tab_rieng(&self, luc: i64) {
        let (k, tab) = {
            let t = self.khoa();
            (t.kenh.clone(), t.tab.clone())
        };
        if let (Some(k), Some(tab)) = (k, tab) {
            let _ = k.lenh(None, "Target.closeTarget", json!({"targetId": tab.target_id}), HET_GIO_DONG_TAB);
        }
        self.khoa().mat_tab(luc);
    }

    /// Một sự kiện CDP: vòng đời tab (Target.*) và khung WebSocket của tab Zalo.
    fn xu_ly_su_kien(&self, ev: &SuKienCdp, luc: i64) {
        let mut t = self.khoa();
        let Some(tab) = t.tab.clone() else { return };
        let p = &ev.params;
        match ev.method.as_str() {
            "Target.targetDestroyed" if p["targetId"] == tab.target_id.as_str() => t.mat_tab(luc),
            "Target.detachedFromTarget" if p["sessionId"] == tab.phien.as_str() => t.mat_tab(luc),
            "Target.targetCreated" | "Target.targetInfoChanged"
                if p["targetInfo"]["targetId"] != tab.target_id.as_str()
                    && p["targetInfo"]["type"] == "page"
                    && la_tab_zalo(p["targetInfo"]["url"].as_str().unwrap_or("")) =>
            {
                if let Some(id) = p["targetInfo"]["targetId"].as_str()
                    && !t.can_dong.iter().any(|x| x == id)
                {
                    t.can_dong.push(id.to_owned());
                }
            }
            "Target.targetInfoChanged" if p["targetInfo"]["targetId"] == tab.target_id.as_str() => {
                if la_chat_zalo(p["targetInfo"]["url"].as_str().unwrap_or("")) {
                    if t.nc.is_none() {
                        t.can_noi_ngay = true;
                    }
                } else {
                    t.roi_chat(luc);
                }
            }
            m if m.starts_with("Network.webSocket") && ev.phien.as_deref() == Some(tab.phien.as_str()) => {
                if t.nghe_khung(ev, luc) {
                    self.co_file.notify_all();
                }
            }
            _ => {}
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum HanhDongNen {
    ThuNoi,
    DanhThuc,
    GhiLo,
    DonDep,
}

/// Nhịp của vòng nền (hàm thuần theo đồng hồ truyền vào): thử nối mỗi 30 s khi chưa nối, đánh thức tab mỗi 60 s
/// khi đã nối, ghi lô khi đủ 200 sự kiện hoặc lô cũ đã 1 s, dọn dẹp mỗi ngày; xét lịch kiểm cập nhật zca-js mỗi phút.
#[derive(Debug, Default)]
pub struct MayNen {
    lan_noi: Option<i64>,
    lan_thuc: Option<i64>,
    moc_ghi: Option<i64>,
    lan_don: Option<i64>,
    lan_xet_cap_nhat: Option<i64>,
}

/// Nhịp xét lịch kiểm cập nhật zca-js (đọc `cap_nhat.lan_kiem` trong DB), không phải nhịp kiểm.
const XET_CAP_NHAT_MS: i64 = 60_000;

impl MayNen {
    pub fn moi() -> Self {
        Self::default()
    }

    /// `true` ở lần đầu và khi đã qua ít nhất 1 phút từ lần `true` trước (đồng hồ lùi thì cũng `true`).
    pub fn den_luc_xet_cap_nhat(&mut self, bay_gio_ms: i64) -> bool {
        if self.lan_xet_cap_nhat.is_some_and(|t| (0..XET_CAP_NHAT_MS).contains(&(bay_gio_ms - t))) {
            return false;
        }
        self.lan_xet_cap_nhat = Some(bay_gio_ms);
        true
    }

    pub fn buoc(&mut self, bay_gio_ms: i64, dang_noi: bool, so_cho_ghi: usize) -> Vec<HanhDongNen> {
        let qua = |moc: Option<i64>, nhip: i64| moc.is_none_or(|m| bay_gio_ms - m >= nhip);
        let mut ra = Vec::new();
        if dang_noi {
            if qua(self.lan_thuc, NHIP_THUC_MS) {
                ra.push(HanhDongNen::DanhThuc);
                self.lan_thuc = Some(bay_gio_ms);
            }
        } else {
            self.lan_thuc = None;
            if qua(self.lan_noi, NHIP_NOI_MS) {
                ra.push(HanhDongNen::ThuNoi);
                self.lan_noi = Some(bay_gio_ms);
            }
        }
        if so_cho_ghi == 0 {
            self.moc_ghi = None;
        } else {
            let moc = *self.moc_ghi.get_or_insert(bay_gio_ms);
            if so_cho_ghi >= LO_GHI || bay_gio_ms - moc >= NHIP_GHI_MS {
                ra.push(HanhDongNen::GhiLo);
                self.moc_ghi = None;
            }
        }
        if qua(self.lan_don, NHIP_DON_MS) {
            ra.push(HanhDongNen::DonDep);
            self.lan_don = Some(bay_gio_ms);
        }
        ra
    }
}

/// Nhận hết sự kiện CDP đang chờ (không chờ thêm).
fn bom_su_kien(app: &AppState, luc: i64) {
    let az = &app.autozalo;
    let Some(k) = az.khoa().kenh.clone() else { return };
    for _ in 0..10_000 {
        let Some(ev) = k.nhan_su_kien(Duration::ZERO) else { break };
        az.xu_ly_su_kien(&ev, luc);
    }
    if !k.con_song() {
        az.khoa().mat_chrome(luc);
    }
}

fn cau_hinh_chrome(app: &AppState) -> CauHinhChrome {
    let shortcut = app.run_locked(|c| kho::doc_cai_dat(c).shortcut);
    let mac_dinh = CauHinhChrome::mac_dinh(&app.paths.root);
    CauHinhChrome { cong: app.autozalo.cong(), shortcut: shortcut.unwrap_or(mac_dinh.shortcut), ..mac_dinh }
}

fn loi_chrome(e: LoiChrome) -> String {
    match e {
        LoiChrome::ChuaChay => "Chưa mở Chrome Automating".into(),
        LoiChrome::KhongMoDuoc(e) => format!("Không mở được Chrome Automating: {e}"),
        LoiChrome::HetGio => "Đã mở Chrome Automating nhưng chưa thấy cổng CDP (hết giờ chờ)".into(),
    }
}

/// Kênh CDP và tab riêng: dùng cái đang có; chưa có thì nối Chrome (mở shortcut khi `duoc_mo`) và, khi `tao_tab`,
/// đóng tab Zalo khác rồi mở tab riêng (`mo_tab_rieng`). Không bao giờ gắn vào tab người dùng tự mở. Vòng nền không
/// mở Chrome, chỉ tạo tab khi còn quyền tự mở. AutoZalo đang tắt thì không nối gì (mọi đường nối Chrome đi qua đây).
pub(crate) fn dam_bao_tab(app: &AppState, duoc_mo: bool, tao_tab: bool, luc: i64) -> Result<(Arc<dyn KenhChrome>, TabZalo), String> {
    let az = &app.autozalo;
    if !az.bat() {
        return Err("AutoZalo đang tắt".into());
    }
    let co_san = az.khoa().kenh.clone().filter(|k| k.con_song());
    let kenh = match co_san {
        Some(k) => k,
        None => {
            let moi = dam_bao_chrome(app.he.as_ref(), &cau_hinh_chrome(app), duoc_mo)
                .map_err(loi_chrome)
                .and_then(|san| KetNoiCdp::noi(&san.url).map(|k| (k, san.vua_mo)));
            let (moi, vua_mo) = match moi {
                Ok(m) => m,
                Err(e) => {
                    az.khoa().mat_chrome(luc);
                    return Err(e);
                }
            };
            let k: Arc<dyn KenhChrome> = Arc::new(moi);
            let _ = k.lenh(None, "Target.setDiscoverTargets", json!({"discover": true}), HET_GIO_LENH);
            let mut t = az.khoa();
            t.mat_chrome(luc);
            t.kenh = Some(k.clone());
            t.chrome_vua_mo = vua_mo;
            t.da_tu_tai_lai = false;
            t.lan_kiem_khoa = None;
            k
        }
    };
    let co_tab = az.khoa().tab.clone();
    if let Some(t) = co_tab {
        return Ok((kenh, t));
    }
    let tim = if tao_tab {
        let vua_mo = std::mem::take(&mut az.khoa().chrome_vua_mo);
        dong_tab_zalo_khac(kenh.as_ref(), None).and_then(|_| {
            if vua_mo { mo_tab_tren_tab_trong(kenh.as_ref()) } else { mo_tab_rieng(kenh.as_ref()) }
        })
    } else {
        Err("Chưa kết nối tab Zalo: bấm Kết nối".to_string())
    };
    let tab = match tim {
        Ok(t) => t,
        Err(e) => {
            if !kenh.con_song() {
                az.khoa().mat_chrome(luc);
            }
            return Err(e);
        }
    };
    let _ = kenh.lenh(Some(&tab.phien), "Page.enable", json!({}), HET_GIO_LENH);
    let mut t = az.khoa();
    t.tab = Some(tab.clone());
    t.tu_mo = false;
    t.dem_khung.clear();
    t.can_kich_hoat = false;
    t.lan_kiem_kich_hoat = None;
    t.da_tu_tai_lai = false;
    t.lan_kiem_khoa = None;
    Ok((kenh, tab))
}

/// Như `dam_bao_tab` rồi dựng ngữ cảnh phiên khi tab đã đăng nhập (bật Network để nghe sự kiện). Nút Kết nối
/// (`duoc_mo`) còn hỏi trang đang hiện trong tab, kể cả khi đã có phiên: trang lỗi mạng thì tải lại tab. Vòng nền không
/// tải lại: lúc mất mạng sẽ tải lại liên tục.
pub(crate) fn dam_bao_ngu_canh(
    app: &AppState,
    duoc_mo: bool,
    tao_tab: bool,
    luc: i64,
) -> Result<(Arc<dyn KenhChrome>, TabZalo, NguCanh), String> {
    let (kenh, tab) = dam_bao_tab(app, duoc_mo, tao_tab, luc)?;
    if duoc_mo {
        kiem_trang_khi_ket_noi(kenh.as_ref(), &tab)?;
    }
    let az = &app.autozalo;
    let co_nc = az.khoa().nc.clone();
    if let Some(nc) = co_nc {
        return Ok((kenh, tab, nc));
    }
    match trang_thai_tab(kenh.as_ref(), &tab) {
        TrangThaiTab::DaDangNhap => {
            let nc = dung_ngu_canh(kenh.as_ref(), &tab, app.he.as_ref())?;
            let _ = kenh.lenh(Some(&tab.phien), "Network.enable", json!({}), HET_GIO_LENH);
            az.gan_nghe(&nc, luc);
            Ok((kenh, tab, nc))
        }
        TrangThaiTab::MatTab => {
            az.khoa().mat_tab(luc);
            Err("Tab Zalo đã đóng".into())
        }
        TrangThaiTab::ChuaDangNhap | TrangThaiTab::KhongPhaiZalo => {
            Err("Chưa đăng nhập Zalo trong Chrome Automating: bấm Đăng nhập rồi quét QR".into())
        }
    }
}

/// Vòng nền: nối Chrome (không mở); chưa có tab riêng thì mở một lần mỗi lần chạy app (đóng tab Zalo khác trước);
/// dựng ngữ cảnh khi tab đã đăng nhập.
fn thu_noi(app: &AppState, luc: i64) {
    let tu_mo = app.autozalo.khoa().tu_mo;
    let _ = dam_bao_ngu_canh(app, false, tu_mo, luc);
}

/// Nhịp kiểm hộp "Kích hoạt" khi tab chưa có socket Zalo.
const NHIP_KIEM_KICH_HOAT_MS: i64 = 5_000;

/// Biểu thức (chỉ đọc DOM) dò hộp "Kích hoạt" của Zalo Web: `.zl-modal` đang hiện có nút
/// `.zl-modal__footer__button` chữ đúng "Kích hoạt" và lời nhắn "…Tab khác hoặc không sử dụng Zalo quá lâu".
const JS_HOP_KICH_HOAT: &str = r#"(() => {
  const hien = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  for (const m of document.querySelectorAll('.zl-modal')) {
    if (!hien(m)) continue;
    const nut = [...m.querySelectorAll('.zl-modal__footer__button')].some(b => b.textContent.trim() === 'Kích hoạt');
    const chu = m.textContent;
    if (nut && (chu.includes('Tab khác') || chu.includes('quá lâu'))) return true;
  }
  return false;
})()"#;

/// Tab riêng đã có ngữ cảnh mà chưa có socket Zalo: 5 s một lần xem trang có hộp "Kích hoạt" không. Không bấm gì.
fn kiem_kich_hoat(app: &AppState, luc: i64) {
    let viec = {
        let mut t = app.autozalo.khoa();
        let chua_noi = t.nghe.as_ref().is_some_and(|n| n.trang_thai() == TrangThaiNghe::ChuaNoi);
        let den_luc = t.lan_kiem_kich_hoat.is_none_or(|l| !(0..NHIP_KIEM_KICH_HOAT_MS).contains(&(luc - l)));
        match (t.kenh.clone(), t.tab.clone()) {
            (Some(k), Some(tab)) if chua_noi && t.nc.is_some() && den_luc => {
                t.lan_kiem_kich_hoat = Some(luc);
                Some((k, tab))
            }
            _ => None,
        }
    };
    let Some((k, tab)) = viec else { return };
    if let Ok(v) = super::vanchuyen::chay_trong_tab(k.as_ref(), &tab, JS_HOP_KICH_HOAT, HET_GIO_LENH) {
        let mut t = app.autozalo.khoa();
        if t.tab.as_ref() == Some(&tab) {
            t.can_kich_hoat = v == json!(true);
        }
    }
}

/// Đóng các tab Zalo lạ đã ghi nhận khi đang giữ tab riêng (ngoài khoá `Trong`).
fn dong_tab_la(app: &AppState) {
    let (k, ds) = {
        let mut t = app.autozalo.khoa();
        let ds = std::mem::take(&mut t.can_dong);
        (t.kenh.clone(), ds)
    };
    let Some(k) = k else { return };
    for id in ds {
        let _ = k.lenh(None, "Target.closeTarget", json!({"targetId": id}), HET_GIO_LENH);
    }
}

/// Đánh thức tab (Chrome thu nhỏ lâu làm tab đóng băng) và kiểm tab vẫn ở chat.zalo.me.
fn danh_thuc(app: &AppState, luc: i64) {
    let az = &app.autozalo;
    let (k, tab) = {
        let t = az.khoa();
        (t.kenh.clone(), t.tab.clone())
    };
    let (Some(k), Some(tab)) = (k, tab) else { return };
    let _ = danh_thuc_tab(k.as_ref(), &tab);
    match trang_thai_tab(k.as_ref(), &tab) {
        TrangThaiTab::DaDangNhap => {}
        TrangThaiTab::MatTab if !k.con_song() => az.khoa().mat_chrome(luc),
        TrangThaiTab::MatTab => az.khoa().mat_tab(luc),
        TrangThaiTab::ChuaDangNhap | TrangThaiTab::KhongPhaiZalo => az.khoa().roi_chat(luc),
    }
}

/// Thiếu khoá giải mã: tab ẩn thì tự tải lại một lần cho mỗi lần nối; tab đang hiện thì chờ người dùng.
fn kiem_thieu_khoa(app: &AppState, luc: i64) {
    let az = &app.autozalo;
    let (k, tab) = {
        let mut t = az.khoa();
        let thieu = t.nghe.as_ref().is_some_and(|n| n.trang_thai() == TrangThaiNghe::ThieuKhoa);
        if !thieu || t.da_tu_tai_lai || t.lan_kiem_khoa.is_some_and(|l| luc - l < NHIP_KIEM_KHOA_MS) {
            return;
        }
        t.lan_kiem_khoa = Some(luc);
        (t.kenh.clone(), t.tab.clone())
    };
    let (Some(k), Some(tab)) = (k, tab) else { return };
    // không đọc được thì coi như đang hiện: không tự tải lại
    let hien = doc_trong_tab(k.as_ref(), &tab, "document.visibilityState").map_or(true, |v| v != "hidden");
    if quyet_dinh_tai_lai(true, hien, false) == HanhDongTaiLai::TuTaiLai
        && k.lenh(Some(&tab.phien), "Page.reload", json!({}), HET_GIO_LENH).is_ok()
    {
        az.khoa().da_tu_tai_lai = true;
    }
}

fn ghi_lo(app: &AppState) {
    let ds = std::mem::take(&mut app.autozalo.khoa().cho_ghi);
    if ds.is_empty() || !app.run_locked(|c| kho::doc_cai_dat(c).luu_su_kien) {
        return;
    }
    let bay_gio = app.he.epoch_ms();
    if let Err(e) = app.run_locked(|c| kho::ghi_lo(c, &ds, bay_gio)) {
        eprintln!("AutoZalo: không ghi được sự kiện vào autozalo.db: {e}");
    }
}

/// Một vòng nền với đồng hồ `bay_gio_ms` (test gọi trực tiếp để điều khiển thời gian).
#[doc(hidden)]
pub fn mot_vong(app: &AppState, may: &mut MayNen, bay_gio_ms: i64) {
    let az = &app.autozalo;
    if !az.bat() {
        return;
    }
    bom_su_kien(app, bay_gio_ms);
    dong_tab_la(app);
    kiem_kich_hoat(app, bay_gio_ms);
    let (dang_noi, so_cho_ghi, noi_ngay) = {
        let mut t = az.khoa();
        let noi = t.kenh.as_ref().is_some_and(|k| k.con_song()) && t.tab.is_some() && t.nc.is_some();
        (noi, t.cho_ghi.len(), std::mem::take(&mut t.can_noi_ngay))
    };
    let viec = may.buoc(bay_gio_ms, dang_noi, so_cho_ghi);
    if noi_ngay || viec.contains(&HanhDongNen::ThuNoi) {
        thu_noi(app, bay_gio_ms);
    }
    if viec.contains(&HanhDongNen::DanhThuc) {
        danh_thuc(app, bay_gio_ms);
    }
    if viec.contains(&HanhDongNen::GhiLo) {
        ghi_lo(app);
    }
    if viec.contains(&HanhDongNen::DonDep) {
        if let Err(e) = app.run_locked(|c| kho::don_dep(c, bay_gio_ms)) {
            eprintln!("AutoZalo: dọn autozalo.db lỗi: {e}");
        }
    }
    kiem_thieu_khoa(app, bay_gio_ms);
    if may.den_luc_xet_cap_nhat(bay_gio_ms) {
        super::cap_nhat::xet_tu_dong(app);
    }
}

/// Luồng nền (server sinh khi `app.autozalo.bat()`): mỗi vòng bọc `catch_unwind`, kiểm `dung` ít nhất mỗi 200 ms.
pub fn chay_nen(app: Arc<AppState>, dung: Arc<AtomicBool>) {
    let mut may = MayNen::moi();
    while !dung.load(Ordering::SeqCst) {
        let bay_gio = app.he.epoch_ms();
        if catch_unwind(AssertUnwindSafe(|| mot_vong(&app, &mut may, bay_gio))).is_err() {
            eprintln!("AutoZalo: vòng nền lỗi, chạy tiếp");
        }
        if dung.load(Ordering::SeqCst) {
            break;
        }
        let k = app.autozalo.khoa().kenh.clone().filter(|k| k.con_song());
        match k {
            Some(k) => {
                if let Some(ev) = k.nhan_su_kien(CHO_SU_KIEN) {
                    app.autozalo.xu_ly_su_kien(&ev, app.he.epoch_ms());
                }
            }
            None => std::thread::sleep(CHO_SU_KIEN),
        }
    }
    let _ = catch_unwind(AssertUnwindSafe(|| ghi_lo(&app)));
}
