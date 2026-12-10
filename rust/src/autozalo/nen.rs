//! Chạy nền AutoZalo: một luồng nối Chrome Automating khi nó đang chạy (không tự mở Chrome, không tạo tab), gắn vào
//! tab Zalo có sẵn, dựng ngữ cảnh phiên, nghe sự kiện WebSocket của tab, ghi lô vào `az.su_kien`, dọn dẹp mỗi ngày.
//! Trạng thái nằm trong một Mutex nhưng không bao giờ giữ Mutex khi chờ Chrome (dòng khay đọc không bị chặn).
use std::collections::{HashMap, VecDeque};
use std::panic::{catch_unwind, AssertUnwindSafe};
use std::sync::atomic::{AtomicBool, AtomicU16, Ordering};
use std::sync::mpsc::Sender;
use std::sync::{Arc, Condvar, Mutex, MutexGuard};
use std::thread::JoinHandle;
use std::time::{Duration, Instant};

use serde_json::{json, Value};

use super::cdp::{KenhChrome, KetNoiCdp, SuKienCdp};
use super::chrome::{
    dam_bao_chrome, danh_thuc_tab, la_chat_zalo, mo_tab_moi, tim_tab, trang_thai_tab, CauHinhChrome, LoiChrome, TabZalo,
    TrangThaiTab,
};
use super::gioi_han::GioiHan;
use super::ham::{BoNgheHam, LoiGoi};
use super::kho;
use super::nghe::{quyet_dinh_tai_lai, BoDem, BoNghe, HanhDongTaiLai, SuKienZalo, TrangThaiNghe};
use super::phien::{dung_ngu_canh, NguCanh};
use super::vanchuyen::{doc_trong_tab, kiem_trang_khi_ket_noi};
use crate::api::AppState;
use crate::he_thong::HeThong;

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
    /// Đã tự tải lại tab để bắt khoá trong lần nối này.
    da_tu_tai_lai: bool,
    lan_kiem_khoa: Option<i64>,
    /// Tab vừa về chat.zalo.me khi chưa có ngữ cảnh: dựng ngay, không chờ nhịp 30 s.
    can_noi_ngay: bool,
    /// Khung `file_done` (sự kiện `upload_attachment`) 60 s gần nhất: (lúc, fileId, `{fileUrl, fileId}`), để
    /// uploadAttachment lấy được cả khung tới trước khi kịp chờ (R4).
    file_done: VecDeque<(i64, String, Value)>,
}

/// Giữ khung `file_done` trong bao lâu.
const GIU_FILE_DONE_MS: i64 = 60_000;

impl Trong {
    fn day(&mut self, ds: Vec<SuKienZalo>) {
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
        for e in ds {
            self.bo_dem.them(e.clone());
            self.cho_ghi.push(e);
        }
        if self.cho_ghi.len() > CHO_GHI_TOI_DA {
            let thua = self.cho_ghi.len() - CHO_GHI_TOI_DA;
            self.cho_ghi.drain(..thua);
        }
    }

    /// Tab rời chat.zalo.me (đăng xuất, đi trang khác): bỏ ngữ cảnh và bộ nghe, phát `closed`; giữ tab.
    fn roi_chat(&mut self, luc: i64) {
        if let Some(mut nghe) = self.nghe.take() {
            let ds = nghe.tab_roi_di(luc);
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
    /// Báo có khung `file_done` mới cho lời gọi đang chờ (`TayNghe::cho_file_done`).
    co_file: Arc<Condvar>,
    /// Giới hạn tần suất (dựng từ cài đặt lần đầu cần; đổi cài đặt giới hạn thì dựng lại).
    gioi_han: Mutex<Option<GioiHan>>,
    /// Lời gọi đang chờ theo `id_goi` (để huỷ).
    dang_goi: Mutex<HashMap<String, Sender<TinGoi>>>,
    pub(crate) dung: Arc<AtomicBool>,
    pub(crate) luong: Mutex<Option<JoinHandle<()>>>,
    /// Đang kiểm cập nhật zca-js (P4): mỗi lúc chỉ một lần kiểm, tay hay tự động.
    pub(crate) kiem_cap_nhat: AtomicBool,
}

impl Default for TrangThaiAutoZalo {
    fn default() -> Self {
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
                da_tu_tai_lai: false,
                lan_kiem_khoa: None,
                can_noi_ngay: false,
                file_done: VecDeque::new(),
            })),
            co_file: Arc::new(Condvar::new()),
            gioi_han: Mutex::new(None),
            dang_goi: Mutex::new(HashMap::new()),
            dung: Arc::new(AtomicBool::new(false)),
            luong: Mutex::new(None),
            kiem_cap_nhat: AtomicBool::new(false),
        }
    }
}

/// Bộ nghe đưa cho hàm (`MoiTruong.nghe`): `logout` dừng nghe (R2), `uploadAttachment` chờ `file_done` (R4). Luồng chạy
/// hàm sống riêng (`'static`) nên giữ `Arc` tới trạng thái trong; sự kiện `closed` mang giờ của `HeThong`.
pub struct TayNghe {
    trong: Arc<Mutex<Trong>>,
    co_file: Arc<Condvar>,
    he: Arc<dyn HeThong>,
}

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
}

impl TrangThaiAutoZalo {
    fn khoa(&self) -> MutexGuard<'_, Trong> {
        self.trong.lock().unwrap_or_else(|e| e.into_inner())
    }

    /// Bộ nghe cho `MoiTruong.nghe` của route `autozalo_goi` (test dùng trực tiếp).
    #[doc(hidden)]
    pub fn tay_nghe(&self, he: Arc<dyn HeThong>) -> TayNghe {
        TayNghe { trong: self.trong.clone(), co_file: self.co_file.clone(), he }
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
            _ => TrangThaiChung::DangNghe,
        }
    }

    /// Dòng trạng thái trên khay (đọc nhanh, không chờ Chrome).
    pub fn dong_khay(&self) -> String {
        match self.trang_thai() {
            TrangThaiChung::DangNghe => "AutoZalo: đang nghe",
            TrangThaiChung::ChuaDangNhap => "AutoZalo: chưa đăng nhập",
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

    #[doc(hidden)]
    pub fn dat_cho_test(&self, k: Arc<dyn KenhChrome>, tab: TabZalo, nc: NguCanh) {
        let mut t = self.khoa();
        t.nghe = Some(BoNghe::moi(&nc.uid, &nc.ws));
        t.kenh = Some(k);
        t.tab = Some(tab);
        t.nc = Some(nc);
        t.da_tu_tai_lai = false;
        t.lan_kiem_khoa = None;
        t.can_noi_ngay = false;
    }

    /// Một sự kiện CDP: vòng đời tab (Target.*) và khung WebSocket của tab Zalo.
    fn xu_ly_su_kien(&self, ev: &SuKienCdp, luc: i64) {
        let mut t = self.khoa();
        let Some(tab) = t.tab.clone() else { return };
        let p = &ev.params;
        match ev.method.as_str() {
            "Target.targetDestroyed" if p["targetId"] == tab.target_id.as_str() => t.mat_tab(luc),
            "Target.detachedFromTarget" if p["sessionId"] == tab.phien.as_str() => t.mat_tab(luc),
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
                if let Some(nghe) = t.nghe.as_mut() {
                    let ds = nghe.xu_ly_cdp(ev, luc);
                    let co_file = ds.iter().any(|e| e.loai == "upload_attachment");
                    t.day(ds);
                    if co_file {
                        self.co_file.notify_all();
                    }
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

/// Kênh CDP và tab Zalo: dùng cái đang có; chưa có thì nối Chrome (mở shortcut khi `duoc_mo`) và gắn tab Zalo có
/// sẵn (mở tab nền khi `tao_tab`). Vòng nền gọi với hai cờ tắt: không mở Chrome, không tạo tab. AutoZalo đang tắt
/// thì không nối gì (mọi đường nối Chrome đi qua đây).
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
                .and_then(|url| KetNoiCdp::noi(&url));
            let moi = match moi {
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
            t.da_tu_tai_lai = false;
            t.lan_kiem_khoa = None;
            k
        }
    };
    let co_tab = az.khoa().tab.clone();
    if let Some(t) = co_tab {
        return Ok((kenh, t));
    }
    let tim = match tim_tab(kenh.as_ref()) {
        Ok(Some(t)) => Ok(t),
        Ok(None) if tao_tab => mo_tab_moi(kenh.as_ref()),
        Ok(None) => Err("Chưa có tab chat.zalo.me trong Chrome Automating: bấm Kết nối".to_string()),
        Err(e) => Err(e),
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
            {
                let mut t = az.khoa();
                t.nghe = Some(BoNghe::moi(&nc.uid, &nc.ws));
                t.nc = Some(nc.clone());
            }
            let _ = kenh.lenh(Some(&tab.phien), "Network.enable", json!({}), HET_GIO_LENH);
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

/// Vòng nền: nối Chrome (không mở), gắn tab Zalo có sẵn (không tạo), dựng ngữ cảnh khi tab đã đăng nhập.
fn thu_noi(app: &AppState, luc: i64) {
    let _ = dam_bao_ngu_canh(app, false, false, luc);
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
    if let Err(e) = app.run_locked(|c| kho::ghi_su_kien(c, &ds)) {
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
