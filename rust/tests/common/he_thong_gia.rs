//! `HeThongGia` — thay cho `mock.patch("subprocess.run")` / `datetime.now` của test
//! Python: ghi lại mọi lệnh đã gọi, trả kết quả dựng sẵn, giờ cố định.
use std::collections::{HashMap, VecDeque};
use std::path::PathBuf;
use std::sync::atomic::AtomicBool;
use std::sync::{Arc, Mutex};
use std::time::Duration;

use productplanner::he_thong::{ChayOpt, HeThong, KetQuaLenh, Luong, TienTrinh};

/// Một lần gọi ra ngoài đã ghi lại.
#[derive(Clone, Debug, PartialEq)]
pub enum LanGoi {
    ChonTep(Vec<(String, Vec<String>)>),
    ThongBao(String, String),
    Chay(Vec<String>, ChayOptGhi),
    Mo(Vec<String>, ChayOptGhi),
    MoTho(String),
    /// os.startfile
    MoMacDinh(PathBuf),
    /// Popen(…, creationflags=CREATE_NEW_CONSOLE)
    MoConsole(Vec<String>),
}

/// Phần của `ChayOpt` mà test hay kiểm.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct ChayOptGhi {
    pub het_gio: Option<Duration>,
    pub an_cua_so: bool,
    pub nhom_rieng: bool,
    pub console_moi: bool,
    pub stdin: Option<Vec<u8>>,
    pub cwd: Option<PathBuf>,
    pub env: Vec<(String, String)>,
    pub bo_env: Vec<String>,
    pub qua_shell: bool,
}

impl From<&ChayOpt> for ChayOptGhi {
    fn from(o: &ChayOpt) -> Self {
        ChayOptGhi { het_gio: o.het_gio, an_cua_so: o.an_cua_so, nhom_rieng: o.nhom_rieng,
                     console_moi: o.console_moi, stdin: o.stdin.clone(), cwd: o.cwd.clone(),
                     env: o.env.clone(), bo_env: o.bo_env.clone(), qua_shell: o.qua_shell }
    }
}

type TraLoi = dyn Fn(&[String], &ChayOpt) -> std::io::Result<KetQuaLenh> + Send + Sync;

pub struct HeThongGia {
    pub tep_chon: Mutex<Option<PathBuf>>,
    pub autostart: AtomicBool,
    pub gio: Mutex<chrono::NaiveDateTime>,
    pub da_goi: Arc<Mutex<Vec<LanGoi>>>,
    /// Kết quả trả lần lượt cho `chay`/`mo`; hết hàng đợi thì gọi `tra_loi`.
    pub hang: Mutex<VecDeque<KetQuaLenh>>,
    pub tra_loi: Mutex<Box<TraLoi>>,
    pub bien: Mutex<HashMap<String, String>>,
    pub lenh: Mutex<HashMap<String, PathBuf>>,
    pub windows: bool,
    /// Lỗi trả cho `mo_console_moi` (= Popen ném OSError).
    pub loi_console: Mutex<Option<String>>,
    /// Lỗi trả cho `mo_mac_dinh` (= os.startfile ném OSError; AutoZalo: không mở được shortcut Chrome).
    pub loi_mo: Mutex<Option<String>>,
    /// `epoch_ms` cố định (mặc định 2026-11-05 09:30:00 giờ Việt Nam).
    pub epoch: Mutex<i64>,
    /// Nguồn cho `ngau_nhien_hex`: lặp lại chuỗi này cho đủ độ dài.
    pub ngau_nhien: Mutex<String>,
}

impl HeThongGia {
    /// Giờ cố định 2026-11-05 09:30:00, mọi lệnh thành công không in gì.
    pub fn moi() -> HeThongGia {
        HeThongGia {
            tep_chon: Mutex::new(None),
            autostart: AtomicBool::new(false),
            gio: Mutex::new(chrono::NaiveDate::from_ymd_opt(2026, 11, 5).unwrap().and_hms_opt(9, 30, 0).unwrap()),
            da_goi: Arc::new(Mutex::new(Vec::new())),
            hang: Mutex::new(VecDeque::new()),
            tra_loi: Mutex::new(Box::new(|_, _| Ok(KetQuaLenh { ma: Some(0), ..Default::default() }))),
            bien: Mutex::new(HashMap::new()),
            lenh: Mutex::new(HashMap::new()),
            windows: true,
            loi_console: Mutex::new(None),
            loi_mo: Mutex::new(None),
            epoch: Mutex::new(1793845800000),
            ngau_nhien: Mutex::new("0123456789abcdef".into()),
        }
    }

    pub fn dat_epoch_ms(&self, ms: i64) {
        *self.epoch.lock().unwrap() = ms;
    }

    /// `ngau_nhien_hex(n)` trả `s` lặp lại cho đủ `n` ký tự.
    pub fn dat_ngau_nhien(&self, s: &str) {
        *self.ngau_nhien.lock().unwrap() = s.to_string();
    }

    pub fn dat_gio(&self, gio: chrono::NaiveDateTime) {
        *self.gio.lock().unwrap() = gio;
    }

    pub fn them_ket_qua(&self, kq: KetQuaLenh) {
        self.hang.lock().unwrap().push_back(kq);
    }

    pub fn dat_tra_loi(&self, f: impl Fn(&[String], &ChayOpt) -> std::io::Result<KetQuaLenh> + Send + Sync + 'static) {
        *self.tra_loi.lock().unwrap() = Box::new(f);
    }

    pub fn da_goi(&self) -> Vec<LanGoi> {
        self.da_goi.lock().unwrap().clone()
    }

    fn ket_qua(&self, lenh: &[String], opt: &ChayOpt) -> std::io::Result<KetQuaLenh> {
        if let Some(kq) = self.hang.lock().unwrap().pop_front() {
            return Ok(kq);
        }
        (self.tra_loi.lock().unwrap())(lenh, opt)
    }
}

struct TienTrinhGia {
    kq: Option<std::io::Result<KetQuaLenh>>,
}

impl TienTrinh for TienTrinhGia {
    fn pid(&self) -> u32 {
        4242
    }

    fn cho_xong(&mut self, _het_gio: Duration, _huy: &AtomicBool) -> std::io::Result<KetQuaLenh> {
        self.kq.take().unwrap_or_else(|| Ok(KetQuaLenh::default()))
    }
}

impl HeThong for HeThongGia {
    fn chon_tep(&self, loc: &[(String, Vec<String>)]) -> Option<PathBuf> {
        self.da_goi.lock().unwrap().push(LanGoi::ChonTep(loc.to_vec()));
        self.tep_chon.lock().unwrap().clone()
    }
    fn tu_khoi_dong(&self) -> bool { self.autostart.load(std::sync::atomic::Ordering::SeqCst) }
    fn dat_tu_khoi_dong(&self, bat: bool) -> Result<(),String> { self.autostart.store(bat,std::sync::atomic::Ordering::SeqCst); Ok(()) }
    fn thong_bao(&self, tieu_de: &str, noi_dung: &str) { self.da_goi.lock().unwrap().push(LanGoi::ThongBao(tieu_de.into(),noi_dung.into())); }
    fn bay_gio(&self) -> chrono::NaiveDateTime {
        *self.gio.lock().unwrap()
    }

    fn chay(&self, lenh: &[String], opt: &ChayOpt) -> std::io::Result<KetQuaLenh> {
        self.da_goi.lock().unwrap().push(LanGoi::Chay(lenh.to_vec(), opt.into()));
        self.ket_qua(lenh, opt)
    }

    fn chay_dong(&self, lenh: &[String], opt: &ChayOpt, _huy: &AtomicBool,
                 khi_dong: &mut dyn FnMut(Luong, &str)) -> std::io::Result<KetQuaLenh> {
        let kq = self.chay(lenh, opt)?;
        for (luong, data) in [(Luong::Out, &kq.stdout), (Luong::Err, &kq.stderr)] {
            for dong in String::from_utf8_lossy(data).lines() {
                khi_dong(luong, &dong.replace('\r', ""));
            }
        }
        Ok(kq)
    }

    fn mo(&self, lenh: &[String], opt: &ChayOpt) -> std::io::Result<Box<dyn TienTrinh>> {
        self.da_goi.lock().unwrap().push(LanGoi::Mo(lenh.to_vec(), opt.into()));
        Ok(Box::new(TienTrinhGia { kq: Some(self.ket_qua(lenh, opt)) }))
    }

    fn mo_tho(&self, dong_lenh: &str) -> std::io::Result<()> {
        self.da_goi.lock().unwrap().push(LanGoi::MoTho(dong_lenh.to_string()));
        Ok(())
    }

    fn mo_mac_dinh(&self, p: &std::path::Path) -> std::io::Result<()> {
        self.da_goi.lock().unwrap().push(LanGoi::MoMacDinh(p.to_path_buf()));
        match self.loi_mo.lock().unwrap().clone() {
            Some(e) => Err(std::io::Error::other(e)),
            None => Ok(()),
        }
    }

    fn mo_console_moi(&self, lenh: &[String]) -> std::io::Result<()> {
        self.da_goi.lock().unwrap().push(LanGoi::MoConsole(lenh.to_vec()));
        match self.loi_console.lock().unwrap().clone() {
            Some(e) => Err(std::io::Error::other(e)),
            None => Ok(()),
        }
    }

    fn bien(&self, ten: &str) -> Option<String> {
        self.bien.lock().unwrap().get(ten).cloned()
    }

    fn tim_lenh(&self, ten: &str) -> Option<PathBuf> {
        self.lenh.lock().unwrap().get(ten).cloned()
    }

    fn la_windows(&self) -> bool {
        self.windows
    }

    fn epoch_ms(&self) -> i64 {
        *self.epoch.lock().unwrap()
    }

    fn ngau_nhien_hex(&self, do_dai: usize) -> String {
        let nguon = self.ngau_nhien.lock().unwrap().clone();
        nguon.chars().cycle().take(if nguon.is_empty() { 0 } else { do_dai }).collect()
    }
}
