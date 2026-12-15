//! Chrome Automating (cổng CDP, mặc định 9222) và tab `chat.zalo.me`. Chỉ mở Chrome khi được phép (người
//! dùng vào AutoZalo hoặc bấm Kết nối). Tab Zalo chỉ do AutoZalo mở (`mo_tab_rieng`); tab Zalo khác bị đóng
//! (`dong_tab_zalo_khac`). Không gửi lệnh nào tới tab không phải Zalo (MISA, tab của `fetch_misa_stock`).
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

/// Chrome Automating sẵn sàng: địa chỉ WebSocket của trình duyệt, và có phải vừa được mở bởi lời gọi này không.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ChromeSan {
    pub url: String,
    pub vua_mo: bool,
}

/// Có Chrome ở `ch.cong` thì trả địa chỉ WebSocket (`vua_mo = false`). Chưa có: `duoc_mo` sai → `ChuaChay` (không
/// mở gì); đúng → mở shortcut một lần rồi thử lại mỗi 1 s tới `ch.cho_mo` (`vua_mo = true`).
pub fn dam_bao_chrome(he: &dyn HeThong, ch: &CauHinhChrome, duoc_mo: bool) -> Result<ChromeSan, LoiChrome> {
    if let Ok(url) = dia_chi_ws(ch.cong, Duration::from_secs(2)) {
        return Ok(ChromeSan { url, vua_mo: false });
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
            return Ok(ChromeSan { url, vua_mo: true });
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

/// Target thuộc Zalo Web: `chat.zalo.me`, hoặc trang đăng nhập `id.zalo.me` sẽ quay về `chat.zalo.me`.
pub fn la_tab_zalo(url: &str) -> bool {
    la_chat_zalo(url) || la_id_zalo_ve_chat(url)
}

/// Đóng mọi target `page` của Zalo Web (`la_tab_zalo`) trừ `giu`: tab sót sau crash, tab người dùng tự mở. Hai tab
/// Zalo Web cùng mở thì Zalo đá nhau, nên tab Zalo chỉ do AutoZalo mở. Lỗi đóng từng tab bỏ qua; trả id đã đóng.
pub fn dong_tab_zalo_khac(k: &dyn KenhChrome, giu: Option<&str>) -> Result<Vec<String>, String> {
    let ds = k.lenh(None, "Target.getTargets", json!({}), HET_GIO_LENH)?;
    let mut da_dong = Vec::new();
    for t in ds["targetInfos"].as_array().map(Vec::as_slice).unwrap_or_default() {
        let (Some(id), Some(url)) = (t["targetId"].as_str(), t["url"].as_str()) else { continue };
        if t["type"] != "page" || !la_tab_zalo(url) || Some(id) == giu {
            continue;
        }
        if k.lenh(None, "Target.closeTarget", json!({"targetId": id}), HET_GIO_LENH).is_ok() {
            da_dong.push(id.to_owned());
        }
    }
    Ok(da_dong)
}

/// Mở tab riêng của AutoZalo: tab nền `about:blank`, gắn (flatten), bật Page và Network rồi mới điều hướng tới
/// `https://chat.zalo.me/` — bộ nghe thấy từ khung WebSocket đầu tiên (khung khoá, câu trả lời hàng đợi Zalo Web tự xin).
pub fn mo_tab_rieng(k: &dyn KenhChrome) -> Result<TabZalo, String> {
    let kq = k.lenh(None, "Target.createTarget", json!({"url": "about:blank", "background": true}), HET_GIO_LENH)?;
    let id = kq["targetId"].as_str().ok_or("Target.createTarget: thiếu targetId")?;
    chay_zalo_tren(k, id)
}

/// URL của tab trống Chrome mở sẵn khi khởi động.
fn la_tab_trong(url: &str) -> bool {
    matches!(url, "about:blank" | "chrome://newtab/" | "chrome://new-tab-page/" | "chrome://new-tab-page-third-party/")
}

/// Kết nối vừa mở Chrome Automating: chạy Zalo ngay trên tab trống Chrome mở sẵn (đang hiện), vì Zalo Web tải trong
/// tab nền khi tab đang hiện không phải Zalo thì đòi "Kích hoạt". Không có tab trống (Chrome khôi phục phiên cũ) thì
/// mở tab mới ở phía trước. Không đụng tab khác.
pub fn mo_tab_tren_tab_trong(k: &dyn KenhChrome) -> Result<TabZalo, String> {
    let ds = k.lenh(None, "Target.getTargets", json!({}), HET_GIO_LENH)?;
    let trong = ds["targetInfos"].as_array().and_then(|a| {
        a.iter().find(|t| t["type"] == "page" && la_tab_trong(t["url"].as_str().unwrap_or("")))?["targetId"].as_str().map(str::to_owned)
    });
    let id = match trong {
        Some(id) => id,
        None => {
            let kq = k.lenh(None, "Target.createTarget", json!({"url": "about:blank"}), HET_GIO_LENH)?;
            kq["targetId"].as_str().ok_or("Target.createTarget: thiếu targetId")?.to_owned()
        }
    };
    chay_zalo_tren(k, &id)
}

/// Gắn (flatten) vào target `id`, bật Page và Network rồi mới điều hướng tới `https://chat.zalo.me/`.
fn chay_zalo_tren(k: &dyn KenhChrome, id: &str) -> Result<TabZalo, String> {
    let tab = gan(k, id)?;
    k.lenh(Some(&tab.phien), "Page.enable", json!({}), HET_GIO_LENH)?;
    k.lenh(Some(&tab.phien), "Network.enable", json!({}), HET_GIO_LENH)?;
    k.lenh(Some(&tab.phien), "Page.navigate", json!({"url": format!("{URL_CHAT}/")}), HET_GIO_LENH)?;
    Ok(tab)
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
