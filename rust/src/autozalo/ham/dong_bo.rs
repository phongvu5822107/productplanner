//! `syncMessages` (P5): đồng bộ tin từ điện thoại qua WebSocket của tab, port `sync/session.ts` (`runSyncSession`) và
//! `apis/syncMessages.ts` của zca-js @7d514b9. Khung 590/591/592 đi qua `BoNgheHam::gui_ws` (WebSocket của tab, mỗi khung xin lượt của giới hạn
//! tần suất chung), sự kiện `sync_event` qua `BoNgheHam::cho_dong_bo`; khoá và giải mã lô chạy trong tab
//! (`dong_bo_tab`: khoá riêng và `sessionRecord` không rời tab), zstd giải trong Rust.
use std::collections::BTreeMap;
use std::time::{Duration, Instant};

use serde_json::{json, Map, Value};

use super::chung::LoiZalo;
use super::ho_so::decrypt_global_id;
use super::{BoNgheHam, LoiGoi, MoiTruong, LOI_KHONG_CO_KENH_WS};
use crate::autozalo::dong_bo_proto::{giai_khuc_hoi_thoai, giai_khuc_tin, giai_zstd};
use crate::autozalo::dong_bo_tab;
use crate::autozalo::kenh_ws::{YeuCauWs, HET_GIO_WS};
use crate::autozalo::mo_hinh::la_truthy;
use crate::he_thong::HeThong;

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

// ---- syncMessages ----

/// Id lần đồng bộ trong tab. Mỗi lúc chỉ một lần đồng bộ; `moLan` cùng id xoá khoá của lần trước, nên khoá của lần bị
/// huỷ (không gọi được `dongLan` qua kênh đã dừng) cũng bị xoá ở lần sau.
pub const ID_LAN: &str = "autozalo-dong-bo";
/// `UNLIMITED` của zca-js.
const KHONG_GIOI_HAN: i64 = 2_147_483_647;
/// `Number.MAX_SAFE_INTEGER`.
const SO_LON_NHAT: i64 = 9_007_199_254_740_991;
/// `MAX_QUERIES_PER_REQUEST`: tối đa 30 hội thoại mỗi phiên tin.
const HOI_THOAI_MOI_PHIEN: usize = 30;
/// `GID_DECRYPT_CHUNK`: 50 id mỗi lần `decryptGlobalID`.
const ID_MOI_LAN: usize = 50;
/// `MENTION_ALL_UID`: nhắc cả nhóm, không phải id nhiễu.
const NHAC_CA_NHOM: &str = "-1";
/// Hạn chờ lượt giới hạn tần suất trước mỗi lần `decryptGlobalID`.
const HAN_CHO_LUOT_ID: Duration = Duration::from_secs(60);

/// `SyncMessagesOptions` (không có `onProgress`: tiến trình đi qua `bao_tien_trinh`), đọc từ tham số `options`.
struct TuyChon {
    tu: i64,
    ten_thiet_bi: String,
    lay_tin: bool,
    cho_xac_nhan: Duration,
    cho_lo: Duration,
}

/// Giá trị của tuỳ chọn `ten`; thiếu hoặc `null` → `None` (như `??` của zca-js).
fn tuy_chon<'a>(p: &'a Value, ten: &str) -> Option<&'a Value> {
    p.get(ten).filter(|v| !v.is_null())
}

fn so_nguyen(p: &Value, ten: &str) -> Result<Option<i64>, LoiGoi> {
    match tuy_chon(p, ten) {
        None => Ok(None),
        Some(v) => v
            .as_i64()
            .or_else(|| v.as_f64().filter(|f| f.is_finite() && f.fract() == 0.0).map(|f| f as i64))
            .map(Some)
            .ok_or_else(|| LoiGoi::ThamSo(format!("{ten} phải là số nguyên, được {v}"))),
    }
}

fn thoi_han(p: &Value, ten: &str, mac_dinh_ms: u64) -> Result<Duration, LoiGoi> {
    match so_nguyen(p, ten)? {
        None => Ok(Duration::from_millis(mac_dinh_ms)),
        Some(ms) => u64::try_from(ms)
            .map(Duration::from_millis)
            .map_err(|_| LoiGoi::ThamSo(format!("{ten} phải là số mili giây không âm, được {ms}"))),
    }
}

/// `defaultFrom()`: 0 giờ (giờ máy) của 14 ngày trước. Độ lệch giờ máy so với UTC lấy từ `bay_gio` và `epoch_ms` (làm
/// tròn phút).
fn tu_mac_dinh(he: &dyn HeThong) -> i64 {
    let bay_gio = he.bay_gio();
    let lech = bay_gio.and_utc().timestamp_millis() - he.epoch_ms();
    let lech = (lech as f64 / 60_000.0).round() as i64 * 60_000;
    let moc = (bay_gio.date() - chrono::Days::new(14)).and_time(chrono::NaiveTime::MIN);
    moc.and_utc().timestamp_millis() - lech
}

/// `options` của `syncMessages(options = {})` trong tham số theo tên `p`: thiếu hoặc `null` → `{}`.
fn lay_options(p: &Value) -> Result<&Value, LoiGoi> {
    static RONG: Value = Value::Null;
    if !(p.is_object() || p.is_null()) {
        return Err(LoiGoi::ThamSo(format!("tham số của syncMessages phải là đối tượng, được {p}")));
    }
    match p.get("options") {
        None | Some(Value::Null) => Ok(&RONG),
        Some(o) if o.is_object() => Ok(o),
        Some(o) => Err(LoiGoi::ThamSo(format!("options phải là đối tượng, được {o}"))),
    }
}

/// Mốc `from` của lần đồng bộ với tham số `p` (route ghi vào `dong_bo.tu_ms` cả khi lần đồng bộ lỗi): `options.from` hợp
/// lệ, không thì mặc định 14 ngày trước.
pub fn tu_ms(he: &dyn HeThong, p: &Value) -> i64 {
    lay_options(p).ok().and_then(|o| so_nguyen(o, "from").ok().flatten()).unwrap_or_else(|| tu_mac_dinh(he))
}

impl TuyChon {
    fn doc(mt: &MoiTruong, p: &Value) -> Result<TuyChon, LoiGoi> {
        let p = lay_options(p)?;
        let ten_thiet_bi = match tuy_chon(p, "deviceName") {
            None => "Chrome - Windows".to_owned(),
            Some(Value::String(s)) => s.clone(),
            Some(v) => return Err(LoiGoi::ThamSo(format!("deviceName phải là chuỗi, được {v}"))),
        };
        let lay_tin = match tuy_chon(p, "messages") {
            None => true,
            Some(Value::Bool(b)) => *b,
            Some(v) => return Err(LoiGoi::ThamSo(format!("messages phải là true hoặc false, được {v}"))),
        };
        let tu = so_nguyen(p, "from")?;
        let cho_xac_nhan = thoi_han(p, "confirmTimeout", 120_000)?;
        let cho_lo = thoi_han(p, "batchTimeout", 30_000)?;
        Ok(TuyChon { tu: tu.unwrap_or_else(|| tu_mac_dinh(mt.he)), ten_thiet_bi, lay_tin, cho_xac_nhan, cho_lo })
    }
}

/// `partitionOf`: `group/<convId>` hoặc `oneone/<convId>`.
fn phan_vung_cua(ht: &Value) -> String {
    let loai = if so_js(ht.get("convType")) == Some(2) { "group" } else { "oneone" };
    format!("{loai}/{}", ht["convId"].as_str().unwrap_or_default())
}

/// Khoá gộp tin: `globalId`, hoặc `c<clientId>` khi `globalId` là `"0"`.
fn khoa_tin(tin: &Value) -> String {
    match tin["globalId"].as_str() {
        Some(g) if g != "0" => g.to_owned(),
        _ => format!("c{}", tin["clientId"].as_str().unwrap_or_default()),
    }
}

fn chuoi_truthy(v: &Value) -> Option<&str> {
    v.as_str().filter(|s| !s.is_empty())
}

/// Đổi id nhiễu sang id thật bằng `decryptGlobalID`, 50 id mỗi lần, mỗi lần xin một lượt giới hạn tần suất. Id Zalo
/// không đổi được (thiếu hoặc rỗng) không có trong kết quả.
fn doi_id(mt: &MoiTruong, nghe: &dyn BoNgheHam, nhieu: &[String]) -> Result<Map<String, Value>, LoiGoi> {
    let mut ra = Map::new();
    for lo in nhieu.chunks(ID_MOI_LAN) {
        nghe.cho_luot("decryptGlobalID", HAN_CHO_LUOT_ID).map_err(loi_chu)?;
        let kq = decrypt_global_id(mt, &json!({"globalID": lo}))?;
        for (nhieu, that) in kq["data"].as_object().into_iter().flatten() {
            if la_truthy(that) {
                ra.insert(nhieu.clone(), that.clone());
            }
        }
    }
    Ok(ra)
}

/// `resolveMeta`: id trong `mentions` và `quote.ownerId` đổi sang id thật, không đổi được thì giữ id nhiễu.
fn doi_meta(meta: &Value, ids: &Map<String, Value>) -> Value {
    let doi = |v: &Value| v.as_str().and_then(|s| ids.get(s)).cloned().unwrap_or_else(|| v.clone());
    let mut m = meta.clone();
    if let Some(ds) = m.get_mut("mentions").and_then(Value::as_array_mut) {
        for nhac in ds {
            nhac["uid"] = doi(&nhac["uid"]);
        }
    }
    if let Some(q) = m.get_mut("quote").filter(|q| q.is_object()) {
        q["ownerId"] = doi(&q["ownerId"]);
    }
    m
}

fn so_thuc(v: &Value) -> f64 {
    v.as_f64().unwrap_or(0.0)
}

/// Phần chính của `syncMessages` sau khi lần đồng bộ đã mở trong tab.
fn dong_bo(mt: &MoiTruong, nghe: &dyn BoNgheHam, ik: &str, tc: &TuyChon) -> Result<Value, LoiGoi> {
    let mut chi_so = 0u32;
    let mut chay = |loai: &'static str, uu_tien: u8, queries: Vec<Value>| {
        let ch = CauHinhPhien {
            loai,
            uu_tien,
            queries,
            ussidx: chi_so,
            ten_thiet_bi: tc.ten_thiet_bi.clone(),
            cho_xac_nhan: tc.cho_xac_nhan,
            cho_lo: tc.cho_lo,
        };
        chi_so += 1;
        chay_phien(mt, nghe, ID_LAN, ik, &ch)
    };
    let mut loi: Vec<Value> = Vec::new();

    // hội thoại: partition → hội thoại (giữ thứ tự gặp đầu, gặp lại thì thay như Map.set)
    let kq = chay("conversation", 0, vec![json!({"partition": "", "from": tc.tu, "to": SO_LON_NHAT, "limit": KHONG_GIOI_HAN})])?;
    loi.extend(kq.loi);
    let mut hoi_thoai = Map::new();
    for khuc in &kq.khuc {
        let v = giai_khuc_hoi_thoai(khuc).map_err(loi_chu)?;
        for ht in v["conversations"].as_array().into_iter().flatten() {
            hoi_thoai.insert(phan_vung_cua(ht), ht.clone());
        }
    }
    nghe.bao_tien_trinh(json!({"loai": "hoi_thoai", "tong": hoi_thoai.len()}));

    // tin: partition → (khoá tin → tin)
    let mut tin: Map<String, Value> = Map::new();
    if tc.lay_tin {
        let queries: Vec<Value> = hoi_thoai
            .iter()
            .map(|(p, ht)| json!({"partition": p, "from": tc.tu, "to": ht["lastTs"], "limit": KHONG_GIOI_HAN}))
            .collect();
        let mut so_tin = 0usize;
        for (i, phan) in queries.chunks(HOI_THOAI_MOI_PHIEN).enumerate() {
            let kq = chay("message", 2, phan.to_vec())?;
            loi.extend(kq.loi);
            for khuc in &kq.khuc {
                let v = giai_khuc_tin(khuc).map_err(loi_chu)?;
                for pv in v["partitions"].as_array().into_iter().flatten() {
                    let cua = tin.entry(pv["id"].as_str().unwrap_or_default().to_owned()).or_insert_with(|| json!({}));
                    let cua = cua.as_object_mut().expect("tin theo partition là đối tượng");
                    for t in pv["messages"].as_array().into_iter().flatten() {
                        if cua.insert(khoa_tin(t), t.clone()).is_none() {
                            so_tin += 1;
                        }
                    }
                }
            }
            nghe.bao_tien_trinh(json!({
                "loai": "tin",
                "hoi_thoai": ((i + 1) * HOI_THOAI_MOI_PHIEN).min(queries.len()),
                "tong_hoi_thoai": queries.len(),
                "tin": so_tin,
            }));
        }
    }

    // id thật: hội thoại, người gửi, chủ tin được trích, người được nhắc (theo thứ tự gặp đầu, không trùng)
    let mut nhieu: Vec<String> = Vec::new();
    let mut them = |id: &str| {
        if !id.is_empty() && !nhieu.iter().any(|x| x == id) {
            nhieu.push(id.to_owned());
        }
    };
    for ht in hoi_thoai.values() {
        them(ht["convId"].as_str().unwrap_or_default());
    }
    for ds in tin.values() {
        for t in ds.as_object().into_iter().flat_map(|m| m.values()) {
            if let Some(s) = chuoi_truthy(&t["senderId"]) {
                them(s);
            }
            if let Some(s) = chuoi_truthy(&t["meta"]["quote"]["ownerId"]) {
                them(s);
            }
            for nhac in t["meta"]["mentions"].as_array().into_iter().flatten() {
                match nhac["uid"].as_str() {
                    Some(NHAC_CA_NHOM) | None => {}
                    Some(uid) => them(uid),
                }
            }
        }
    }
    let ids = doi_id(mt, nghe, &nhieu)?;
    let lay_id = |v: &Value| v.as_str().and_then(|s| ids.get(s)).cloned().unwrap_or(Value::Null);

    let mut conversations: Vec<Value> = hoi_thoai
        .iter()
        .map(|(phan_vung, ht)| {
            let mut ds: Vec<&Value> = tin.get(phan_vung).and_then(Value::as_object).map(|m| m.values().collect()).unwrap_or_default();
            ds.sort_by(|a, b| so_thuc(&a["timestamp"]).total_cmp(&so_thuc(&b["timestamp"])));
            let messages: Vec<Value> = ds
                .into_iter()
                .map(|t| {
                    let mut m = json!({
                        "msgId": t["globalId"],
                        "cliMsgId": t["clientId"],
                        "uidFrom": lay_id(&t["senderId"]),
                        "ts": t["timestamp"],
                        "msgType": t["msgType"],
                        "status": t["msgStatus"],
                        "content": t["content"],
                    });
                    if let Some(meta) = t.get("meta").filter(|m| m.is_object()) {
                        m["meta"] = doi_meta(meta, &ids);
                    }
                    m
                })
                .collect();
            json!({
                "threadId": lay_id(&ht["convId"]),
                "type": if so_js(ht.get("convType")) == Some(2) { 1 } else { 0 },
                "lastTs": ht["lastTs"],
                "lastMsgId": ht["lastGlobalId"],
                "lastCliMsgId": ht["lastClientId"],
                "respondedByMe": ht["respondedByMe"],
                "partition": phan_vung,
                "messages": messages,
            })
        })
        .collect();
    conversations.sort_by(|a, b| so_thuc(&b["lastTs"]).total_cmp(&so_thuc(&a["lastTs"])));
    Ok(json!({"conversations": conversations, "errors": loi, "tu_ms": tc.tu}))
}

/// `syncMessages(options)`: nạp libzproto trong tab, mở lần đồng bộ (khoá định danh trong tab), phiên hội thoại rồi các
/// phiên tin (30 hội thoại mỗi phiên), gộp tin theo hội thoại, đổi id nhiễu sang id thật; luôn đóng lần trong tab. Kết
/// quả `{conversations, errors, tu_ms}` (hai khoá đầu đúng dạng `SyncMessagesResponse`).
pub fn sync_messages(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    let tc = TuyChon::doc(mt, p)?;
    let nghe = mt.nghe.ok_or_else(|| loi_chu(LOI_KHONG_CO_KENH_WS))?;
    dong_bo_tab::nap(mt.kenh, mt.tab).map_err(loi_chu)?;
    let ik = dong_bo_tab::mo_lan(mt.kenh, mt.tab, ID_LAN).map_err(loi_chu)?;
    let kq = dong_bo(mt, nghe, &ik, &tc);
    dong_bo_tab::dong_lan(mt.kenh, mt.tab, ID_LAN);
    kq
}
