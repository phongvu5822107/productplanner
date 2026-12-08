//! Chrome Automating (cổng CDP, mặc định 9222) và tab `chat.zalo.me`. Chỉ mở Chrome khi được phép (người
//! dùng vào AutoZalo hoặc bấm Kết nối), chỉ gắn vào tab Zalo có sẵn; tab mới chỉ mở khi người dùng bấm
//! Kết nối (`mo_tab_moi`). Không gửi lệnh nào tới tab khác (MISA, tab của `fetch_misa_stock`).
use std::path::{Path, PathBuf};
use std::thread;
use std::time::{Duration, Instant};

use serde_json::json;

use super::cdp::{dia_chi_ws, KenhChrome};
use super::mahoa::giai_phan_tram;
use crate::he_thong::HeThong;

/// Hạn giờ cho lệnh CDP quản lý tab (khác hạn 30 s của lời gọi Zalo).
const HET_GIO_LENH: Duration = Duration::from_secs(10);
const NHIP_THU_LAI: Duration = Duration::from_secs(1);
const URL_CHAT: &str = "https://chat.zalo.me";
const URL_ID: &str = "https://id.zalo.me/";

#[derive(Debug, Clone, PartialEq)]
pub struct CauHinhChrome {
    pub shortcut: PathBuf,
    pub cong: u16,
    pub cho_mo: Duration,
}

impl CauHinhChrome {
    /// `<gốc>/../Auto/automation_erp/Automating - Chrome.lnk`, cổng 9222, chờ mở 45 s (như `fetch_misa_stock`).
    pub fn mac_dinh(goc: &Path) -> Self {
        Self {
            shortcut: goc.join("..").join("Auto").join("automation_erp").join("Automating - Chrome.lnk"),
            cong: 9222,
            cho_mo: Duration::from_secs(45),
        }
    }
}

#[derive(Debug, Clone, PartialEq)]
pub enum LoiChrome {
    ChuaChay,
    KhongMoDuoc(String),
    HetGio,
}

/// Có Chrome ở `ch.cong` thì trả địa chỉ WebSocket. Chưa có: `duoc_mo` sai → `ChuaChay` (không mở gì);
/// đúng → mở shortcut một lần rồi thử lại mỗi 1 s tới `ch.cho_mo`.
pub fn dam_bao_chrome(he: &dyn HeThong, ch: &CauHinhChrome, duoc_mo: bool) -> Result<String, LoiChrome> {
    if let Ok(url) = dia_chi_ws(ch.cong, Duration::from_secs(2)) {
        return Ok(url);
    }
    if !duoc_mo {
        return Err(LoiChrome::ChuaChay);
    }
    he.mo_mac_dinh(&ch.shortcut).map_err(|e| LoiChrome::KhongMoDuoc(e.to_string()))?;
    let han = Instant::now() + ch.cho_mo;
    loop {
        let con = han.saturating_duration_since(Instant::now());
        if con.is_zero() {
            return Err(LoiChrome::HetGio);
        }
        thread::sleep(con.min(NHIP_THU_LAI));
        let con = han.saturating_duration_since(Instant::now());
        if let Ok(url) = dia_chi_ws(ch.cong, con.clamp(Duration::from_millis(200), Duration::from_secs(2))) {
            return Ok(url);
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct TabZalo {
    pub target_id: String,
    pub phien: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum TrangThaiTab {
    DaDangNhap,
    ChuaDangNhap,
    KhongPhaiZalo,
    MatTab,
}

/// URL thuộc đúng host `chat.zalo.me` qua HTTPS (không nhận `https://chat.zalo.me.evil…`).
pub fn la_chat_zalo(url: &str) -> bool {
    url.strip_prefix(URL_CHAT).is_some_and(|r| r.is_empty() || r.starts_with(['/', '?', '#']))
}

fn tham_so_url(url: &str, ten: &str) -> Option<String> {
    let truy_van = url.split_once('?')?.1.split('#').next()?;
    truy_van.split('&').find_map(|cap| {
        let (k, v) = cap.split_once('=')?;
        if k == ten { giai_phan_tram(v) } else { None }
    })
}

/// Trang đăng nhập `id.zalo.me` sẽ quay về `chat.zalo.me` (`continue=`).
fn la_id_zalo_ve_chat(url: &str) -> bool {
    url.starts_with(URL_ID) && tham_so_url(url, "continue").is_some_and(|c| la_chat_zalo(&c))
}

fn gan(k: &dyn KenhChrome, target_id: &str) -> Result<TabZalo, String> {
    let kq = k.lenh(None, "Target.attachToTarget", json!({"targetId": target_id, "flatten": true}), HET_GIO_LENH)?;
    let phien = kq["sessionId"].as_str().ok_or("Target.attachToTarget: thiếu sessionId")?;
    Ok(TabZalo { target_id: target_id.to_owned(), phien: phien.to_owned() })
}

/// Gắn (flatten) vào tab Zalo có sẵn: target `page` ở `chat.zalo.me`, không có thì trang `id.zalo.me` đang chờ
/// đăng nhập về `chat.zalo.me`. Không có tab nào → `Ok(None)`; không bao giờ tạo tab.
pub fn tim_tab(k: &dyn KenhChrome) -> Result<Option<TabZalo>, String> {
    let ds = k.lenh(None, "Target.getTargets", json!({}), HET_GIO_LENH)?;
    let trang: Vec<_> = ds["targetInfos"]
        .as_array()
        .map(|a| a.iter().filter(|t| t["type"] == "page").collect())
        .unwrap_or_default();
    let url = |t: &serde_json::Value| t["url"].as_str().unwrap_or("").to_owned();
    let chon = trang
        .iter()
        .find(|t| la_chat_zalo(&url(t)))
        .or_else(|| trang.iter().find(|t| la_id_zalo_ve_chat(&url(t))));
    let Some(t) = chon else { return Ok(None) };
    let id = t["targetId"].as_str().ok_or("Target.getTargets: thiếu targetId")?;
    gan(k, id).map(Some)
}

/// Mở tab nền `https://chat.zalo.me/` rồi gắn vào. Chỉ dùng khi người dùng bấm Kết nối.
pub fn mo_tab_moi(k: &dyn KenhChrome) -> Result<TabZalo, String> {
    let kq = k.lenh(None, "Target.createTarget", json!({"url": "https://chat.zalo.me/", "background": true}), HET_GIO_LENH)?;
    let id = kq["targetId"].as_str().ok_or("Target.createTarget: thiếu targetId")?;
    gan(k, id)
}

/// Trạng thái theo URL hiện tại của tab; tab đã đóng (hoặc không hỏi được) → `MatTab`.
pub fn trang_thai_tab(k: &dyn KenhChrome, tab: &TabZalo) -> TrangThaiTab {
    match k.lenh(None, "Target.getTargetInfo", json!({"targetId": tab.target_id}), HET_GIO_LENH) {
        Err(_) => TrangThaiTab::MatTab,
        Ok(v) => {
            let url = v["targetInfo"]["url"].as_str().unwrap_or("");
            if la_chat_zalo(url) {
                TrangThaiTab::DaDangNhap
            } else if url.starts_with(URL_ID) {
                TrangThaiTab::ChuaDangNhap
            } else {
                TrangThaiTab::KhongPhaiZalo
            }
        }
    }
}

/// Đưa tab lên trước (để người dùng quét QR đăng nhập).
pub fn dua_tab_len(k: &dyn KenhChrome, tab: &TabZalo) -> Result<(), String> {
    k.lenh(None, "Target.activateTarget", json!({"targetId": tab.target_id}), HET_GIO_LENH).map(|_| ())
}

/// `Page.setWebLifecycleState {"state": "active"}`: đánh thức tab bị đóng băng khi Chrome thu nhỏ lâu.
pub fn danh_thuc_tab(k: &dyn KenhChrome, tab: &TabZalo) -> Result<(), String> {
    k.lenh(Some(&tab.phien), "Page.setWebLifecycleState", json!({"state": "active"}), HET_GIO_LENH).map(|_| ())
}
