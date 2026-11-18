//! `HeThongEnv`: hệ thống thật, nhưng biến môi trường đọc từ bảng riêng của từng test và tiến
//! trình con nhận thêm biến riêng — test Rust chạy song song nên không đặt env toàn cục (thay cho
//! `os.environ[...] = …` của test Python).
use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::atomic::AtomicBool;
use std::sync::Mutex;

use productplanner::he_thong::{ChayOpt, HeThong, HeThongThat, KetQuaLenh, Luong, TienTrinh};

/// Hệ thống thật, nhưng `bien` đọc bảng riêng và tiến trình con nhận thêm biến môi trường.
pub struct HeThongEnv {
    pub bien: Mutex<HashMap<String, String>>,
    pub env_con: Mutex<Vec<(String, String)>>,
}

impl HeThongEnv {
    fn them(&self, opt: &ChayOpt) -> ChayOpt {
        let mut o = opt.clone();
        o.env.extend(self.env_con.lock().unwrap().iter().cloned());
        o
    }
}

impl HeThong for HeThongEnv {
    fn thong_bao(&self, tieu_de: &str, noi_dung: &str) { HeThongThat.thong_bao(tieu_de,noi_dung); }
    fn bay_gio(&self) -> chrono::NaiveDateTime {
        HeThongThat.bay_gio()
    }
    fn chay(&self, l: &[String], opt: &ChayOpt) -> std::io::Result<KetQuaLenh> {
        HeThongThat.chay(l, &self.them(opt))
    }
    fn chay_dong(&self, l: &[String], opt: &ChayOpt, huy: &AtomicBool,
                 khi_dong: &mut dyn FnMut(Luong, &str)) -> std::io::Result<KetQuaLenh> {
        HeThongThat.chay_dong(l, &self.them(opt), huy, khi_dong)
    }
    fn mo(&self, l: &[String], opt: &ChayOpt) -> std::io::Result<Box<dyn TienTrinh>> {
        HeThongThat.mo(l, &self.them(opt))
    }
    fn mo_tho(&self, d: &str) -> std::io::Result<()> {
        HeThongThat.mo_tho(d)
    }
    fn mo_mac_dinh(&self, p: &Path) -> std::io::Result<()> {
        HeThongThat.mo_mac_dinh(p)
    }
    fn mo_console_moi(&self, l: &[String]) -> std::io::Result<()> {
        HeThongThat.mo_console_moi(l)
    }
    fn bien(&self, ten: &str) -> Option<String> {
        self.bien.lock().unwrap().get(ten).cloned()
    }
    fn tim_lenh(&self, ten: &str) -> Option<PathBuf> {
        HeThongThat.tim_lenh(ten)
    }
    fn la_windows(&self) -> bool {
        false
    }
}

impl HeThongEnv {
    pub fn moi() -> HeThongEnv {
        HeThongEnv { bien: Mutex::new(HashMap::new()), env_con: Mutex::new(Vec::new()) }
    }

    /// `os.environ[ten] = gia_tri` (bảng đọc + tiến trình con; đặt lại thì thay).
    pub fn dat(&self, ten: &str, gia_tri: &str) {
        self.bien.lock().unwrap().insert(ten.into(), gia_tri.into());
        let mut e = self.env_con.lock().unwrap();
        e.retain(|(k, _)| k != ten);
        e.push((ten.into(), gia_tri.into()));
    }
}
