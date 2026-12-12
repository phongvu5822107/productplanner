//! `syncMessages` (P5): đồng bộ tin từ điện thoại qua WebSocket của tab, port `sync/session.ts` (`runSyncSession`) của
//! zca-js @7d514b9. Khung 590/591/592 đi qua `BoNgheHam::gui_ws` (WebSocket của tab, mỗi khung xin lượt của giới hạn
//! tần suất chung), sự kiện `sync_event` qua `BoNgheHam::cho_dong_bo`; khoá và giải mã lô chạy trong tab
//! (`dong_bo_tab`: khoá riêng và `sessionRecord` không rời tab), zstd giải trong Rust.
use std::collections::BTreeMap;
use std::time::{Duration, Instant};

use serde_json::{json, Map, Value};

use super::chung::LoiZalo;
use super::{BoNgheHam, LoiGoi, MoiTruong};
use crate::autozalo::dong_bo_proto::giai_zstd;
use crate::autozalo::dong_bo_tab;
use crate::autozalo::kenh_ws::{YeuCauWs, HET_GIO_WS};
use crate::autozalo::mo_hinh::la_truthy;

/// Lời gọi bị huỷ (route thôi chờ) giữa lúc đồng bộ.
pub const LOI_DA_HUY: &str = "Đã huỷ";
/// Mỗi lần chờ sự kiện tối đa bao lâu trước khi kiểm lại lời gọi còn sống (huỷ thì dừng trong khoảng này).
const NHIP_CHO: Duration = Duration::from_millis(500);
/// Hạn chờ trả lời 591, 592 (như zca-js: 3 s, kết quả không quan trọng).
const HET_GIO_PHU: Duration = Duration::from_secs(3);
/// `BATCH_SIZE` của zca-js.
const CO_LO: u32 = 2000;
/// `BatchType.MetadataEmbedded`: lô mang khoá để giải các lô tin cùng yêu cầu.
const LO_METADATA: i64 = 2;
/// `ALPHANUMERIC` của zca-js (`randomAlphanumeric`).
const CHU_SO: &[u8; 62] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

const HET_HAN_TRA_LOI: &str = "Điện thoại không trả lời yêu cầu đồng bộ: kiểm tra điện thoại đang online";
const HET_HAN_XAC_NHAN: &str = "Chưa xác nhận đồng bộ trên điện thoại kịp lúc";
const HET_HAN_ONLINE: &str = "Điện thoại không online lại kịp lúc";
const HET_HAN_LO: &str = "Điện thoại ngừng gửi dữ liệu đồng bộ";

/// Một yêu cầu tới điện thoại (`SyncSessionSettings` của zca-js).
#[derive(Debug, Clone, PartialEq)]
pub struct CauHinhPhien {
    /// `"conversation"` hoặc `"message"`.
    pub loai: &'static str,
    /// `SyncTaskPriority`: 0 hội thoại, 2 tin.
    pub uu_tien: u8,
    pub queries: Vec<Value>,
    /// Thứ tự yêu cầu trong lần đồng bộ (`ussidx`), từ 0.
    pub ussidx: u32,
    pub ten_thiet_bi: String,
    pub cho_xac_nhan: Duration,
    pub cho_lo: Duration,
}

/// Kết quả một phiên: các khúc đã giải zstd (chưa giải protobuf) và lỗi theo partition (`{partition, code}`).
#[derive(Debug, Clone, PartialEq)]
pub struct KetQuaPhien {
    pub khuc: Vec<Vec<u8>>,
    pub loi: Vec<Value>,
}

enum KetThuc {
    Xong,
    Loi(String),
    Huy,
}

fn loi_chu(s: impl Into<String>) -> LoiGoi {
    LoiGoi::Zalo(LoiZalo::Tab(s.into()))
}

/// `syncId`: 32 ký tự chữ-số từ `ngau_nhien_hex` (mỗi byte → một ký tự, như `randomAlphanumeric`).
fn tao_sync_id(mt: &MoiTruong) -> String {
    let hex = mt.he.ngau_nhien_hex(64);
    (0..32)
        .map(|i| {
            let b = hex.get(2 * i..2 * i + 2).and_then(|h| u8::from_str_radix(h, 16).ok()).unwrap_or(0);
            CHU_SO[usize::from(b) % CHU_SO.len()] as char
        })
        .collect()
}

/// `Number(v)` của JS cho các mã nguyên: thiếu → `None` (NaN); `null`, chuỗi rỗng → 0; bool → 0/1; chuỗi số → giá trị;
/// số không nguyên và kiểu khác → `None`.
fn so_js(v: Option<&Value>) -> Option<i64> {
    let tu_f64 = |f: f64| (f.is_finite() && f.fract() == 0.0).then_some(f as i64);
    match v? {
        Value::Null => Some(0),
        Value::Bool(b) => Some(i64::from(*b)),
        Value::Number(n) => n.as_i64().or_else(|| n.as_f64().and_then(tu_f64)),
        Value::String(s) => match s.trim() {
            "" => Some(0),
            t => t.parse::<i64>().ok().or_else(|| t.parse::<f64>().ok().and_then(tu_f64)),
        },
        _ => None,
    }
}

/// `v == 0` của JS (mã lỗi của lô).
fn bang_khong(v: Option<&Value>) -> bool {
    match v {
        Some(Value::Number(n)) => n.as_f64() == Some(0.0),
        Some(Value::String(s)) => s.trim().is_empty() || s.trim().parse::<f64>().is_ok_and(|f| f == 0.0),
        Some(Value::Bool(b)) => !b,
        _ => false,
    }
}

/// Trạng thái 6–10 của điện thoại là lỗi (`DEVICE_ERRORS` của zca-js).
fn loi_dien_thoai(tt: i64) -> Option<&'static str> {
    Some(match tt {
        6 => "Điện thoại đã từ chối yêu cầu đồng bộ",
        7 => "Đồng bộ đã bị huỷ trên điện thoại",
        8 => "Điện thoại đang đồng bộ với thiết bị khác",
        9 => "Điện thoại không đủ bộ nhớ để đồng bộ",
        10 => "Điện thoại đã đăng xuất Zalo",
        _ => return None,
    })
}

/// Chữ hiện trên giao diện cho trạng thái điện thoại (`SyncDeviceStatus`).
fn chu_trang_thai(tt: Option<i64>) -> String {
    match tt {
        Some(1) => "Điện thoại đang online".into(),
        Some(2) => "Điện thoại đang chạy nền, đang đánh thức".into(),
        Some(3) => "Hãy xác nhận trên điện thoại".into(),
        Some(4) => "Đã xác nhận trên điện thoại, đang nhận dữ liệu".into(),
        Some(5) => "Điện thoại đồng bộ không cần xác nhận".into(),
        Some(n) => loi_dien_thoai(n).map_or_else(|| format!("Trạng thái điện thoại {n}"), str::to_owned),
        None => "Trạng thái điện thoại không rõ".into(),
    }
}

/// Gửi 590 rồi kiểm câu trả lời: `error_code` hoặc `data.err` khác 0 → Zalo từ chối.
fn gui_yeu_cau(mt: &MoiTruong, nghe: &dyn BoNgheHam, sync_id: &str, ek: &str, ik: &str, ch: &CauHinhPhien) -> Result<(), String> {
    let data = json!({
        "syncId": sync_id,
        "syncType": 0,
        "ek": ek,
        "ik": ik,
        "toDevice": 0,
        "tempKey": "",
        "deviceName": ch.ten_thiet_bi,
        "req": {"type": ch.loai, "priority": ch.uu_tien, "queries": ch.queries, "batchSize": CO_LO},
        "ver": 1,
        "ussidx": ch.ussidx,
    });
    let kq = nghe.gui_ws(mt.kenh, mt.tab, &YeuCauWs::dong_bo(590, data), HET_GIO_WS)?;
    let ma = match so_js(kq.get("error_code")).unwrap_or(0) {
        0 => match kq["data"].get("err") {
            None | Some(Value::Null) => Some(0),
            Some(v) => so_js(Some(v)),
        },
        ma => Some(ma),
    };
    if ma == Some(0) {
        return Ok(());
    }
    let thong_bao = match kq["error_message"].as_str().filter(|s| !s.is_empty()) {
        Some(s) => s.to_owned(),
        None => ma.map_or_else(|| kq["data"]["err"].to_string(), |m| m.to_string()),
    };
    Err(format!("Zalo từ chối yêu cầu đồng bộ: {thong_bao}"))
}

/// Theo `sync_event` của phiên tới khi đủ lô, lỗi, hết hạn hay lời gọi bị huỷ; các hạn đặt lại sau mỗi tín hiệu như
/// `arm()` của zca-js.
fn theo_su_kien(mt: &MoiTruong, nghe: &dyn BoNgheHam, sync_id: &str, ch: &CauHinhPhien, lo: &mut BTreeMap<i64, Value>) -> KetThuc {
    let mut han = Instant::now() + ch.cho_xac_nhan;
    let mut het_han = HET_HAN_TRA_LOI;
    let mut tong: Option<i64> = None;
    let mut da_danh_thuc = false;
    loop {
        if !mt.kenh.con_song() {
            return KetThuc::Huy;
        }
        let con = han.saturating_duration_since(Instant::now());
        if con.is_zero() {
            return KetThuc::Loi(het_han.into());
        }
        let Ok(su_kien) = nghe.cho_dong_bo(sync_id, con.min(NHIP_CHO)) else { continue };
        let data = &su_kien["data"];
        match su_kien["act"].as_str() {
            Some("transfer_status") => {
                let tt = so_js(data.get("status"));
                nghe.bao_tien_trinh(json!({"loai": "dien_thoai", "trang_thai": tt, "chu": chu_trang_thai(tt)}));
                if let Some(loi) = tt.and_then(loi_dien_thoai) {
                    return KetThuc::Loi(loi.into());
                }
                match tt {
                    Some(3) => (han, het_han) = (Instant::now() + ch.cho_xac_nhan, HET_HAN_XAC_NHAN),
                    Some(2) => {
                        (han, het_han) = (Instant::now() + ch.cho_xac_nhan, HET_HAN_ONLINE);
                        if !da_danh_thuc {
                            da_danh_thuc = true;
                            let yc = YeuCauWs::dong_bo(592, json!({"syncId": sync_id, "toDevice": 0}));
                            let _ = nghe.gui_ws(mt.kenh, mt.tab, &yc, HET_GIO_PHU);
                        }
                    }
                    _ => (han, het_han) = (Instant::now() + ch.cho_lo, HET_HAN_LO),
                }
            }
            Some(act @ ("upload_batch" | "transfer_error")) => {
                let Some(idx) = data.get("idx").filter(|v| v.is_number()).and_then(Value::as_i64) else { continue };
                let mut moi = data.clone();
                if act == "transfer_error" {
                    let ma = [data.get("errorCode"), data.get("err")].into_iter().flatten().find(|v| !v.is_null());
                    moi["err"] = match ma {
                        Some(v) => so_js(Some(v)).map_or(Value::Null, |n| json!(n)),
                        None => json!(-1),
                    };
                }
                if la_truthy(&data["isLast"]) {
                    tong = Some(idx + 1);
                }
                lo.insert(idx, moi);
                if tong == i64::try_from(lo.len()).ok() {
                    return KetThuc::Xong;
                }
                (han, het_han) = (Instant::now() + ch.cho_lo, HET_HAN_LO);
            }
            _ => {}
        }
    }
}

/// Một phiên đồng bộ (`runSyncSession`): khoá tạm trong tab, gửi 590, theo `sync_event` tới khi đủ lô, luôn gửi 591
/// (`reason` 1 xong, 2 lỗi, 0 huỷ; đã huỷ thì qua kết nối của app), rồi tab tải và giải các lô (metadata trước, tin sau),
/// Rust giải zstd. Lô hỏng (`err` khác 0 hoặc không có `msgUrl`) thành lỗi theo partition, không dừng phiên.
pub fn chay_phien(mt: &MoiTruong, nghe: &dyn BoNgheHam, id_lan: &str, ik: &str, ch: &CauHinhPhien) -> Result<KetQuaPhien, LoiGoi> {
    let sync_id = tao_sync_id(mt);
    let ek = dong_bo_tab::khoa_tam(mt.kenh, mt.tab, id_lan, &sync_id).map_err(loi_chu)?;
    let mut lo = BTreeMap::new();
    let ket_thuc = match gui_yeu_cau(mt, nghe, &sync_id, &ek, ik, ch) {
        Err(e) => KetThuc::Loi(e),
        Ok(()) => theo_su_kien(mt, nghe, &sync_id, ch, &mut lo),
    };
    let ly_do = match ket_thuc {
        KetThuc::Xong => 1,
        KetThuc::Loi(_) => 2,
        KetThuc::Huy => 0,
    };
    let yc = YeuCauWs::dong_bo(591, json!({"syncId": sync_id, "toDevice": 0, "reason": ly_do}));
    let _ = match ket_thuc {
        KetThuc::Huy => nghe.gui_ws_thang(&yc, HET_GIO_PHU),
        _ => nghe.gui_ws(mt.kenh, mt.tab, &yc, HET_GIO_PHU),
    };
    match ket_thuc {
        KetThuc::Xong => {}
        KetThuc::Loi(e) => return Err(loi_chu(e)),
        KetThuc::Huy => return Err(loi_chu(LOI_DA_HUY)),
    }

    let mut loi = Vec::new();
    let mut dung = Vec::new();
    for b in lo.values() {
        match b["msgUrl"].as_str().filter(|u| !u.is_empty()) {
            Some(url) if bang_khong(b.get("err")) => dung.push((url, so_js(b.get("batchType")) == Some(LO_METADATA))),
            _ => {
                for pham_vi in b["scopes"].as_array().into_iter().flatten() {
                    let mut m = Map::new();
                    if let Some(p) = pham_vi.get("partition") {
                        m.insert("partition".into(), p.clone());
                    }
                    if let Some(ma) = b.get("err") {
                        m.insert("code".into(), ma.clone());
                    }
                    loi.push(Value::Object(m));
                }
            }
        }
    }
    let mut ban_ro = Vec::new();
    for metadata in [true, false] {
        for (url, _) in dung.iter().filter(|(_, la_meta)| *la_meta == metadata) {
            ban_ro.extend(dong_bo_tab::giai_lo(mt.kenh, mt.tab, id_lan, &sync_id, url, metadata).map_err(loi_chu)?);
        }
    }
    let khuc = ban_ro.iter().map(|b| giai_zstd(b)).collect::<Result<Vec<_>, _>>().map_err(loi_chu)?;
    Ok(KetQuaPhien { khuc, loi })
}
