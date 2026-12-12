//! Bù tin lỡ tự động (P5): sau mỗi khoá mã hoá mới, gửi 510/511/610/611 qua WebSocket của tab từ các mốc đã lưu, lật
//! trang khi `more = 1`, báo kết quả. Chỉ đếm và lật trang: tin và bày tỏ về thành sự kiện `bu: true` qua bộ nghe
//! (`nghe.rs`) rồi ghi như mọi sự kiện (chống trùng, mốc theo luật max).
use std::cmp::Ordering;
use std::sync::atomic::Ordering as Thu;
use std::time::{Duration, Instant};

use serde_json::{json, Value};

use super::kenh_ws::{YeuCauWs, HET_GIO_WS};
use super::kho;
use crate::api::AppState;

/// (hàng đợi, cmd): tin cá nhân, tin nhóm, bày tỏ cá nhân, bày tỏ nhóm.
pub const HANG_DOI: [(&str, u16); 4] = [("510_1", 510), ("511_1", 511), ("610_1", 610), ("611_1", 611)];
/// Số trang tối đa mỗi hàng đợi trong một lần bù.
pub const TRANG_TOI_DA: usize = 20;
/// Hai lần bù cách nhau ít nhất chừng này (tính từ lúc bắt đầu lần trước).
pub const CACH_TOI_THIEU_MS: i64 = 60_000;
/// Hạn chờ lượt giới hạn tần suất trước mỗi khung.
const HAN_CHO_LUOT: Duration = Duration::from_secs(30);

#[derive(Debug, Clone, PartialEq)]
pub struct KetQuaBu {
    pub luc: i64,
    pub tin: usize,
    pub bay_to: usize,
    pub trang: usize,
    pub thieu: Vec<String>,
    pub loi: Option<String>,
}

impl KetQuaBu {
    pub fn json(&self) -> Value {
        json!({"luc": self.luc, "tin": self.tin, "bay_to": self.bay_to, "trang": self.trang, "thieu": self.thieu, "loi": self.loi})
    }

    /// Vd. `tin 3, bày tỏ 1, trang 2, đủ`; thiếu: `…, thiếu 510_1`; lỗi: `…, lỗi: …`.
    pub fn tom_tat(&self) -> String {
        let cuoi = match (&self.loi, self.thieu.is_empty()) {
            (Some(e), _) => format!("lỗi: {e}"),
            (None, true) => "đủ".to_owned(),
            (None, false) => format!("thiếu {}", self.thieu.join(", ")),
        };
        format!("tin {}, bày tỏ {}, trang {}, {cuoi}", self.tin, self.bay_to, self.trang)
    }

    pub fn thong_bao(&self) -> Option<String> {
        (!self.thieu.is_empty()).then(|| {
            format!(
                "Zalo không còn giữ đủ tin sau mốc ({}); chat 1-1 dùng Đồng bộ từ điện thoại (syncMessages), nhóm dùng getCloudMessage",
                self.thieu.join(", ")
            )
        })
    }
}

/// Lần bù dừng vì công tắc Tự bù tin lỡ vừa tắt.
pub const LOI_DA_TAT: &str = "Đã dừng: Tự bù tin lỡ vừa tắt";

/// `data.more` bằng 1 (số, chuỗi `"1"` hoặc `true`).
fn con_trang(data: &Value) -> bool {
    match &data["more"] {
        Value::Number(n) => n.as_i64() == Some(1),
        Value::String(s) => s == "1",
        Value::Bool(b) => *b,
        _ => false,
    }
}

/// `data.lastActionId` dùng được: chuỗi chữ số khác rỗng, hoặc số nguyên không âm.
fn moc_tiep(data: &Value) -> Option<String> {
    let m = match &data["lastActionId"] {
        Value::String(s) => s.clone(),
        Value::Number(n) if n.is_u64() => n.to_string(),
        _ => return None,
    };
    (!m.is_empty() && m.bytes().all(|b| b.is_ascii_digit())).then_some(m)
}

fn dem_mang(data: &Value, khoa: &[&str]) -> usize {
    khoa.iter().filter_map(|k| data[*k].as_array()).map(Vec::len).sum()
}

fn evict(data: &Value, hang_doi: &str) -> bool {
    match &data["queueStatus"][hang_doi]["evict"] {
        Value::Number(n) => n.as_i64() == Some(1),
        Value::String(s) => s == "1",
        _ => false,
    }
}

/// Mốc đang có cho từng hàng đợi: lớn nhất của DB và lô chờ ghi.
fn moc_hien_co(app: &AppState) -> std::collections::BTreeMap<String, String> {
    let mut moc = app.run_locked(kho::doc_moc);
    for (h, m) in app.autozalo.moc_cho_ghi_hien_tai() {
        match moc.get(&h) {
            Some(cu) if kho::so_sanh_so(&m, cu) != Ordering::Greater => {}
            _ => {
                moc.insert(h, m);
            }
        }
    }
    moc
}

/// Một lần bù từ các mốc đang có (DB và lô chờ ghi, lấy lớn nhất). Không giữ khoá nào khi chờ Chrome.
pub fn chay_bu(app: &AppState, bay_gio_ms: i64) -> KetQuaBu {
    let mut kq = KetQuaBu { luc: bay_gio_ms, tin: 0, bay_to: 0, trang: 0, thieu: Vec::new(), loi: None };
    let az = &app.autozalo;
    let Some((kenh, tab, _)) = az.phien_hien_tai() else {
        kq.loi = Some("Chưa nối tab Zalo".to_owned());
        return kq;
    };
    let cd = app.run_locked(kho::doc_cai_dat);
    az.dam_bao_gioi_han(&cd);
    let moc = moc_hien_co(app);
    for (hang_doi, cmd) in HANG_DOI {
        let Some(mut hien) = moc.get(hang_doi).cloned() else { continue };
        for trang in 0..TRANG_TOI_DA {
            // công tắc tắt giữa lần bù (hay tắt Lưu sự kiện): không gửi thêm khung nào
            if !az.bu_dang_bat() {
                kq.loi = Some(LOI_DA_TAT.to_owned());
                return kq;
            }
            let mut yc = YeuCauWs::tin_cu(cmd, Some(&hien));
            if trang > 0 {
                yc.data["first"] = json!(false);
            }
            if let Err(e) = az.cho_luot(&format!("ws:{cmd}"), app.he.as_ref(), HAN_CHO_LUOT) {
                kq.loi = Some(e);
                return kq;
            }
            let tl = match az.gui_va_cho(kenh.as_ref(), &tab, &yc, HET_GIO_WS) {
                Ok(v) => v,
                Err(e) => {
                    kq.loi = Some(e);
                    return kq;
                }
            };
            let ma = tl["error_code"].as_i64().unwrap_or(0);
            if ma != 0 {
                let tb = tl["error_message"].as_str().unwrap_or_default();
                kq.loi = Some(format!("Zalo trả lỗi {ma}: {tb}"));
                return kq;
            }
            let data = &tl["data"];
            kq.trang += 1;
            kq.tin += dem_mang(data, &["msgs", "groupMsgs"]);
            kq.bay_to += dem_mang(data, &["reacts", "reactGroups"]);
            if evict(data, hang_doi) && !kq.thieu.iter().any(|t| t == hang_doi) {
                kq.thieu.push(hang_doi.to_owned());
            }
            if !con_trang(data) {
                break;
            }
            // mốc phải tăng: Zalo trả more = 1 mà mốc đứng yên (hay lùi) thì dừng, không xin lại cùng trang
            match moc_tiep(data) {
                Some(m) if kho::so_sanh_so(&m, &hien) == Ordering::Greater => hien = m,
                _ => break,
            }
        }
    }
    kq
}

/// Gọi mỗi vòng nền: khoá mới (`can_bu`) → bù trên luồng `autozalo-bu`, nếu công tắc bật, không có lần bù đang chạy
/// và đã cách lần trước (tính từ lúc bắt đầu) ≥ `CACH_TOI_THIEU_MS`; chưa đủ thì giữ `can_bu` chờ.
pub(crate) fn xet_bu(app: &AppState, bay_gio_ms: i64) {
    let az = &app.autozalo;
    if !az.can_bu_hien_tai() {
        return;
    }
    let cd = app.run_locked(kho::doc_cai_dat);
    if !cd.bu_bat || !cd.luu_su_kien {
        az.dat_can_bu(false);
        return;
    }
    // chưa hàng đợi nào có mốc (lần đầu): không phải lần bù, chỉ chờ ghi mốc
    let moc = moc_hien_co(app);
    if !HANG_DOI.iter().any(|(h, _)| moc.contains_key(*h)) {
        az.dat_can_bu(false);
        return;
    }
    if !az.bat_dau_bu(bay_gio_ms) {
        return;
    }
    let app = app.arc();
    let spawn = std::thread::Builder::new().name("autozalo-bu".into()).spawn({
        let app = app.clone();
        move || {
            struct Xong<'a>(&'a AppState);
            impl Drop for Xong<'_> {
                fn drop(&mut self) {
                    self.0.autozalo.dang_bu.store(false, Thu::SeqCst);
                }
            }
            let _xong = Xong(&app);
            let t = Instant::now();
            let kq = chay_bu(&app, bay_gio_ms);
            let ms = i64::try_from(t.elapsed().as_millis()).unwrap_or(i64::MAX);
            app.autozalo.dat_bu_gan_nhat(kq.json());
            let ket = if kq.loi.is_none() { "ok" } else { "loi" };
            let ghi = app.run_locked(|c| kho::ghi_goi(c, bay_gio_ms, "bu_tin_lo", ket, None, ms, &kq.tom_tat()));
            if let Err(e) = ghi {
                eprintln!("AutoZalo: không ghi được nhật ký bù tin: {e}");
            }
        }
    });
    if let Err(e) = spawn {
        eprintln!("AutoZalo: không tạo được luồng bù tin: {e}");
        az.dang_bu.store(false, Thu::SeqCst);
    }
}
