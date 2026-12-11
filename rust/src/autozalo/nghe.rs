//! Nhận sự kiện Zalo từ WebSocket của chính tab (thay listener của zca-js, không tự mở socket): sự kiện CDP
//! `Network.webSocket*` → giải khung như `listen.ts` + `decodeEventData` → 17 sự kiện (Phụ lục A của spec).
//! Trạng thái giữ theo từng socket (`requestId`): host có trong `zpw_ws` không, khoá GCM. `selfListen` luôn bật.
//! P5: khớp câu trả lời cho lệnh AutoZalo gửi lên socket (như `resolvePendingRequest` của zca-js).
use std::collections::{HashMap, HashSet, VecDeque};

use base64::Engine;
use serde_json::{json, Value};

use super::cdp::SuKienCdp;
use super::kenh_ws::CMD_DUOC_GUI;
use super::mahoa::{chuoi_kieu_js, giai_su_kien, so_lon_thanh_chuoi, tieu_de_khung};
use super::mo_hinh;

/// Câu trả lời của Zalo cho một lệnh AutoZalo gửi lên WebSocket.
#[derive(Debug, Clone, PartialEq)]
pub struct TraLoiWs {
    pub id: String,
    pub cmd: u16,
    /// Gói đã giải (cả `error_code` và `data`), hoặc lỗi khi socket đóng trước khi có trả lời.
    pub ket_qua: Result<Value, String>,
}

pub const LOI_SOCKET_DONG: &str = "WebSocket Zalo đã đóng trước khi có trả lời";

/// Tiền tố `tom_tat` của sự kiện bù (từ câu trả lời 510/511/610/611).
pub const TIEN_TO_BU: &str = "Bù: ";

/// Số ký tự tối đa của `tom_tat`.
pub const TOM_TAT_TOI_DA: usize = 120;

#[derive(Debug, Clone, PartialEq)]
pub struct SuKienZalo {
    pub loai: &'static str,
    pub luc: i64,
    pub thread_id: Option<String>,
    pub thread_type: Option<&'static str>,
    pub tu_uid: Option<String>,
    pub tom_tat: String,
    pub du_lieu: Value,
}

impl SuKienZalo {
    pub fn thanh_json(&self) -> Value {
        json!({"loai": self.loai, "luc": self.luc, "thread_id": self.thread_id, "thread_type": self.thread_type,
               "tu_uid": self.tu_uid, "tom_tat": self.tom_tat, "du_lieu": self.du_lieu})
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum TrangThaiNghe {
    ChuaNoi,
    ThieuKhoa,
    DangNghe,
    BiDa,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum HanhDongTaiLai {
    TuTaiLai,
    ChoNguoiDung,
    KhongCan,
}

/// Thiếu khoá (nối sau khi socket đã mở): tự tải lại tab một lần khi tab đang ẩn; tab đang hiện hoặc đã tự tải
/// lại rồi thì chờ người dùng bấm (để khỏi mất nháp đang gõ).
pub fn quyet_dinh_tai_lai(thieu_khoa: bool, tab_dang_hien: bool, da_tu_tai_lai: bool) -> HanhDongTaiLai {
    if !thieu_khoa {
        HanhDongTaiLai::KhongCan
    } else if tab_dang_hien || da_tu_tai_lai {
        HanhDongTaiLai::ChoNguoiDung
    } else {
        HanhDongTaiLai::TuTaiLai
    }
}

fn cat(s: &str) -> String {
    s.chars().take(TOM_TAT_TOI_DA).collect()
}

fn chuoi_id(v: &Value) -> Option<String> {
    match v {
        Value::String(s) => Some(s.clone()),
        Value::Number(n) => Some(n.to_string()),
        _ => None,
    }
}

fn kieu_hoi_thoai(nhom: bool) -> Option<&'static str> {
    Some(if nhom { "group" } else { "user" })
}

/// Dựng `SuKienZalo` từ JSON model (đổi số > 2^53 − 1 thành chuỗi) kèm vài trường tóm tắt cho giao diện.
fn dung(loai: &'static str, luc: i64, mut du_lieu: Value) -> SuKienZalo {
    so_lon_thanh_chuoi(&mut du_lieu);
    let d = &du_lieu;
    let dau = if d.is_array() { &d[0] } else { d };
    let theo_type = || d.get("type").and_then(Value::as_u64).map(|t| t == 1);
    let (thread_id, thread_type, tu_uid, tom_tat) = match loai {
        "message" => {
            let nd = &d["data"]["content"];
            let tom_tat = match nd {
                Value::String(s) => cat(s),
                _ => format!("[{}]", d["data"]["msgType"].as_str().unwrap_or("đính kèm")),
            };
            (chuoi_id(&d["threadId"]), theo_type().and_then(kieu_hoi_thoai), chuoi_id(&d["data"]["uidFrom"]), tom_tat)
        }
        "undo" | "reaction" => {
            let nhom = d["isGroup"].as_bool().unwrap_or(false);
            let tom_tat = if loai == "undo" {
                format!("Thu hồi tin {}", chuoi_id(&d["data"]["content"]["globalMsgId"]).unwrap_or_default())
            } else {
                format!("Bày tỏ {}", d["data"]["content"]["rIcon"].as_str().unwrap_or(""))
            };
            (chuoi_id(&d["threadId"]), kieu_hoi_thoai(nhom), chuoi_id(&d["data"]["uidFrom"]), tom_tat)
        }
        "typing" => (chuoi_id(&d["threadId"]), theo_type().and_then(kieu_hoi_thoai), chuoi_id(&d["data"]["uid"]), "Đang soạn tin".into()),
        "seen_messages" | "delivered_messages" => {
            let n = d.as_array().map_or(0, Vec::len);
            let nhom = dau.get("type").and_then(Value::as_u64).map(|t| t == 1);
            let viec = if loai == "seen_messages" { "đã xem" } else { "đã nhận" };
            (chuoi_id(&dau["threadId"]), nhom.and_then(kieu_hoi_thoai), None, format!("{n} tin {viec}"))
        }
        "old_messages" => {
            let n = d["messages"].as_array().map_or(0, Vec::len);
            (None, d["type"].as_u64().map(|t| t == 1).and_then(kieu_hoi_thoai), None, format!("{n} tin cũ"))
        }
        "old_reactions" => {
            let n = d["reactions"].as_array().map_or(0, Vec::len);
            (None, d["isGroup"].as_bool().and_then(kieu_hoi_thoai), None, format!("{n} bày tỏ cũ"))
        }
        "group_event" => {
            let tu = ["sourceId", "actorId", "creatorId"].iter().find_map(|k| chuoi_id(&d["data"][*k]));
            (chuoi_id(&d["threadId"]), kieu_hoi_thoai(true), tu, cat(&format!("Nhóm: {}", d["act"].as_str().unwrap_or(""))))
        }
        "friend_event" => {
            let tu = ["fromUid", "actorId"].iter().find_map(|k| chuoi_id(&d["data"][*k]));
            let ten = d["type"].as_u64().map_or("", |t| TEN_BAN_BE.get(t as usize).copied().unwrap_or("unknown"));
            (chuoi_id(&d["threadId"]).filter(|s| !s.is_empty()), kieu_hoi_thoai(false), tu, format!("Bạn bè: {ten}"))
        }
        "upload_attachment" => (None, None, None, cat(&format!("Tải lên xong tệp {}", chuoi_id(&d["fileId"]).unwrap_or_default()))),
        "sync_event" => (None, None, None, cat(&format!("Đồng bộ: {}", d["act"].as_str().unwrap_or("")))),
        _ => (None, None, None, String::new()),
    };
    SuKienZalo { loai, luc, thread_id, thread_type, tu_uid, tom_tat, du_lieu }
}

const TEN_BAN_BE: [&str; 13] = [
    "add", "remove", "request", "undo_request", "reject_request", "seen_friend_request", "block", "unblock", "block_call",
    "unblock_call", "pin_unpin", "pin_create", "unknown",
];

/// Sự kiện vòng đời / lỗi (không có model zca-js tương ứng: CDP không cho mã đóng).
fn vong_doi(loai: &'static str, luc: i64, du_lieu: Value, tom_tat: &str) -> SuKienZalo {
    SuKienZalo { loai, luc, thread_id: None, thread_type: None, tu_uid: None, tom_tat: cat(tom_tat), du_lieu }
}

fn loi(luc: i64, id: &str, thong_bao: &str) -> SuKienZalo {
    vong_doi("error", luc, json!({"requestId": id, "loi": thong_bao}), thong_bao)
}

/// Host (chữ thường, bỏ cổng) của URL `ws(s)://host[:cổng]/…`; chuỗi không có `://` coi là host.
pub(crate) fn host(url: &str) -> String {
    let r = url.split_once("://").map_or(url, |(_, r)| r);
    let h = r.split(['/', '?', '#']).next().unwrap_or("");
    h.split(':').next().unwrap_or("").to_ascii_lowercase()
}

/// `JSON.parse(x)` khi x có thể không phải chuỗi (`String(x)` trước).
fn parse_js(v: Option<&Value>) -> Result<Value, String> {
    let s = match v {
        None => "undefined".to_owned(),
        Some(Value::String(s)) => s.clone(),
        Some(khac) => chuoi_kieu_js(khac),
    };
    serde_json::from_str(&s).map_err(|e| format!("JSON lỗi: {e}"))
}

/// `typeof x == "string" ? JSON.parse(x) : x`.
fn parse_neu_chuoi(v: &Value) -> Result<Value, String> {
    match v {
        Value::String(s) => serde_json::from_str(s).map_err(|e| format!("JSON lỗi: {e}")),
        khac => Ok(khac.clone()),
    }
}

/// Hàng đợi (mốc) của khung trực tiếp: 501/551 → `510_1`, 521 → `511_1` (bảng "Kết quả quan sát"; đổi ở đây nếu cổng
/// kiểm chứng cho kết quả khác). Câu trả lời 510/511/610/611 luôn là `"<cmd>_1"`.
fn hang_doi_truc_tiep(cmd: u16) -> Option<&'static str> {
    match cmd {
        501 | 551 => Some("510_1"),
        521 => Some("511_1"),
        _ => None,
    }
}

/// `data.lastActionId` khi là chuỗi toàn chữ số khác rỗng (số JSON nguyên không âm cũng nhận, đổi thành chuỗi chữ số).
fn moc_cua(d: &Value) -> Option<String> {
    let m = match &d["lastActionId"] {
        Value::String(s) => s.clone(),
        Value::Number(n) if n.is_u64() => n.to_string(),
        _ => return None,
    };
    (!m.is_empty() && m.bytes().all(|b| b.is_ascii_digit())).then_some(m)
}

/// Sự kiện bù: đánh dấu `du_lieu.bu` và thêm `TIEN_TO_BU` vào `tom_tat`.
fn danh_dau_bu(mut ev: SuKienZalo) -> SuKienZalo {
    ev.du_lieu["bu"] = json!(true);
    ev.tom_tat = cat(&format!("{TIEN_TO_BU}{}", ev.tom_tat));
    ev
}

/// Tin (nhánh 501/551/521): `undo` khi `content.deleteMsg`, ngược lại `message`.
fn su_kien_tin(uid: &str, msg: Value, nhom: bool, luc: i64) -> SuKienZalo {
    if msg["content"].as_object().is_some_and(|o| o.contains_key("deleteMsg")) {
        dung("undo", luc, mo_hinh::thu_hoi(uid, msg, nhom))
    } else {
        dung("message", luc, mo_hinh::tin_nhan(uid, msg, nhom))
    }
}

/// Bày tỏ (nhánh 612): `content` là chuỗi JSON.
fn su_kien_bay_to(uid: &str, mut r: Value, nhom: bool, luc: i64) -> Result<SuKienZalo, LoiKhung> {
    let nd = parse_js(r.get("content")).map_err(Some)?;
    if let Some(o) = r.as_object_mut() {
        o.insert("content".into(), nd);
    }
    Ok(dung("reaction", luc, mo_hinh::reaction(uid, r, nhom)))
}

/// Lỗi khi xử lý một khung: `None` = thiếu khoá (không phát gì, trạng thái ThieuKhoa), `Some` = phát `error`.
type LoiKhung = Option<String>;

fn mang(d: &Value, khoa: &str) -> Result<Vec<Value>, LoiKhung> {
    d[khoa].as_array().cloned().ok_or_else(|| Some(format!("{khoa} không phải mảng")))
}

#[derive(Default)]
struct Socket {
    la_zalo: bool,
    khoa: Option<String>,
    thieu_khoa: bool,
}

pub struct BoNghe {
    uid: String,
    hosts: HashSet<String>,
    socket: HashMap<String, Socket>,
    bi_da: bool,
    /// Lệnh AutoZalo đang chờ trả lời: (id, cmd), cũ nhất trước.
    cho: Vec<(String, u16)>,
    /// Câu trả lời đã khớp (và lỗi socket đóng) chưa được lấy.
    tra_loi: Vec<TraLoiWs>,
    /// Câu trả lời 510/511/610/611 của Zalo Web cũng tách thành sự kiện bù (thay vì `old_*`).
    bu: bool,
    /// Mốc (hàng đợi, lastActionId) tích luỹ từ khung trực tiếp và câu trả lời, chưa được lấy.
    moc: Vec<(String, String)>,
}

impl BoNghe {
    /// `uid` của tài khoản đang đăng nhập; `ws_hosts` = `zpw_ws` của phiên.
    pub fn moi(uid: &str, ws_hosts: &[String]) -> Self {
        Self {
            uid: uid.to_owned(),
            hosts: ws_hosts.iter().map(|u| host(u)).collect(),
            socket: HashMap::new(),
            bi_da: false,
            cho: Vec::new(),
            tra_loi: Vec::new(),
            bu: false,
            moc: Vec::new(),
        }
    }

    /// Bật/tắt tách câu trả lời của Zalo Web thành sự kiện bù (của AutoZalo thì luôn tách).
    pub fn dat_bu(&mut self, bat: bool) {
        self.bu = bat;
    }

    /// Lấy (và xoá) các mốc `(hàng đợi, lastActionId)` tích luỹ từ lần lấy trước.
    pub fn lay_moc(&mut self) -> Vec<(String, String)> {
        std::mem::take(&mut self.moc)
    }

    fn ghi_moc(&mut self, hang_doi: &str, d: &Value) {
        if let Some(m) = moc_cua(d) {
            self.moc.push((hang_doi.to_owned(), m));
        }
    }

    /// Lệnh `cmd` id `id` vừa gửi lên (trước khi gửi, để câu trả lời tới sớm vẫn khớp).
    pub fn dang_cho(&mut self, cmd: u16, id: &str) {
        self.cho.retain(|(i, _)| i != id);
        self.cho.push((id.to_owned(), cmd));
    }

    /// Thôi chờ `id` (hết giờ, gửi hỏng): câu trả lời tới sau không còn được khớp.
    pub fn bo_cho(&mut self, id: &str) {
        self.cho.retain(|(i, _)| i != id);
    }

    /// Lấy (và bỏ khỏi bộ nghe) các câu trả lời đã khớp từ lần lấy trước.
    pub fn lay_tra_loi(&mut self) -> Vec<TraLoiWs> {
        std::mem::take(&mut self.tra_loi)
    }

    /// Socket Zalo đóng hoặc tab rời đi: mọi lệnh đang chờ báo `LOI_SOCKET_DONG` ngay.
    fn huy_cho(&mut self) {
        let cho = std::mem::take(&mut self.cho);
        self.tra_loi.extend(cho.into_iter().map(|(id, cmd)| TraLoiWs { id, cmd, ket_qua: Err(LOI_SOCKET_DONG.to_owned()) }));
    }

    /// Khung `(cmd, sub)` có thể là câu trả lời cho lệnh AutoZalo (như `resolvePendingRequest`): id = chuỗi đầu tiên trong
    /// `[giải.data.reqId, giải.reqId, gói.reqId]`; id đang chờ cùng cmd → khớp; không có id → lệnh cũ nhất cùng cmd; có id
    /// mà không chờ → của Zalo Web, bỏ qua. Gói không giải được thì không khớp (lệnh chờ tới hết giờ như zca-js).
    /// Trả `true` khi khung khớp một lệnh đang chờ (câu trả lời của AutoZalo).
    fn khop_tra_loi(&mut self, id_socket: &str, cmd: u16, parsed: &Value) -> bool {
        if !self.cho.iter().any(|(_, c)| *c == cmd) {
            return false;
        }
        let giai = if parsed["data"].is_string() && parsed["encrypt"].is_number() {
            let khoa = self.socket.get(id_socket).and_then(|s| s.khoa.as_deref());
            match giai_su_kien(parsed, khoa) {
                Ok(v) => v,
                Err(_) => return false,
            }
        } else {
            parsed.clone()
        };
        // `reqId ? … : candidates[0]` của zca-js: chuỗi rỗng coi như không có id
        let id = [&giai["data"]["reqId"], &giai["reqId"], &parsed["reqId"]]
            .into_iter()
            .find_map(Value::as_str)
            .filter(|s| !s.is_empty());
        let vi_tri = match id {
            Some(id) => self.cho.iter().position(|(i, c)| i == id && *c == cmd),
            None => self.cho.iter().position(|(_, c)| *c == cmd),
        };
        if let Some(i) = vi_tri {
            let (id, cmd) = self.cho.remove(i);
            self.tra_loi.push(TraLoiWs { id, cmd, ket_qua: Ok(giai) });
            return true;
        }
        false
    }

    pub fn trang_thai(&self) -> TrangThaiNghe {
        if self.bi_da {
            return TrangThaiNghe::BiDa;
        }
        let zalo: Vec<&Socket> = self.socket.values().filter(|s| s.la_zalo).collect();
        if zalo.iter().any(|s| s.khoa.is_some()) {
            TrangThaiNghe::DangNghe
        } else if zalo.iter().any(|s| s.thieu_khoa) {
            TrangThaiNghe::ThieuKhoa
        } else {
            TrangThaiNghe::ChuaNoi
        }
    }

    /// Tab đóng hoặc rời chat.zalo.me: mọi socket và khoá mất, lệnh đang chờ báo lỗi (`lay_tra_loi`); phát `closed`.
    pub fn tab_roi_di(&mut self, luc: i64) -> Vec<SuKienZalo> {
        self.socket.clear();
        self.bi_da = false;
        self.huy_cho();
        vec![vong_doi("closed", luc, json!({}), "Tab Zalo đã đóng hoặc rời chat.zalo.me")]
    }

    fn la_zalo(&self, id: &str) -> bool {
        self.socket.get(id).is_some_and(|s| s.la_zalo)
    }

    pub fn xu_ly_cdp(&mut self, ev: &SuKienCdp, luc: i64) -> Vec<SuKienZalo> {
        let p = &ev.params;
        let Some(id) = p["requestId"].as_str() else { return vec![] };
        match ev.method.as_str() {
            "Network.webSocketCreated" => {
                let la_zalo = p["url"].as_str().is_some_and(|u| self.hosts.contains(&host(u)));
                self.socket.insert(id.to_owned(), Socket { la_zalo, ..Default::default() });
                vec![]
            }
            "Network.webSocketHandshakeResponseReceived" if self.la_zalo(id) && p["response"]["status"] == 101 => {
                vec![vong_doi("connected", luc, json!({"requestId": id}), "Đã nối WebSocket Zalo")]
            }
            "Network.webSocketFrameError" if self.la_zalo(id) => {
                vec![loi(luc, id, p["errorMessage"].as_str().unwrap_or("lỗi khung WebSocket"))]
            }
            "Network.webSocketClosed" => match self.socket.remove(id) {
                Some(s) if s.la_zalo => {
                    self.huy_cho();
                    vec![vong_doi("disconnected", luc, json!({"requestId": id}), "WebSocket Zalo đã đóng")]
                }
                _ => vec![],
            },
            "Network.webSocketFrameReceived" => self.khung(id, &p["response"], luc),
            _ => vec![],
        }
    }

    /// Một khung nhận: chỉ khung nhị phân (opcode 2) như zca-js.
    fn khung(&mut self, id: &str, response: &Value, luc: i64) -> Vec<SuKienZalo> {
        if response["opcode"].as_u64() != Some(2) {
            return vec![];
        }
        let Some(b) = response["payloadData"].as_str().and_then(|s| base64::engine::general_purpose::STANDARD.decode(s).ok())
        else {
            return vec![];
        };
        let Some((version, cmd, sub)) = tieu_de_khung(&b) else { return vec![] };
        let than = String::from_utf8_lossy(&b[4..]).into_owned(); // TextDecoder không chặt
        match self.socket.get(id) {
            Some(s) if !s.la_zalo => return vec![],
            Some(_) => {}
            None => {
                // Nối vào khi socket đã mở (không thấy webSocketCreated): nhận diện qua khung Zalo (version 1, thân
                // là JSON object, kể cả trả lời ping {eventId}). Socket như vậy đã lỡ khung khoá → thiếu khoá.
                let la_khung_zalo = version == 1 && serde_json::from_str::<Value>(&than).is_ok_and(|v| v.is_object());
                if !la_khung_zalo {
                    return vec![];
                }
                self.socket.insert(id.to_owned(), Socket { la_zalo: true, khoa: None, thieu_khoa: true });
            }
        }
        if than.is_empty() {
            return vec![];
        }
        let mut ra = Vec::new();
        let ket_qua = match serde_json::from_str::<Value>(&than) {
            Ok(parsed) => self.xu_ly_khung(id, (version, cmd, sub), &parsed, luc, &mut ra),
            Err(e) => Err(Some(format!("khung không phải JSON: {e}"))),
        };
        if let Err(Some(e)) = ket_qua {
            ra.push(loi(luc, id, &e));
        }
        ra
    }

    /// `(await decodeEventData(parsed, khoá)).data`; thiếu khoá cho gói mã hoá → đánh dấu ThieuKhoa.
    fn giai(&mut self, id: &str, parsed: &Value) -> Result<Value, LoiKhung> {
        let khoa = self.socket.get(id).and_then(|s| s.khoa.clone());
        match giai_su_kien(parsed, khoa.as_deref()) {
            Ok(mut v) => Ok(v.get_mut("data").map(Value::take).unwrap_or(Value::Null)),
            Err(_) if khoa.is_none() && matches!(parsed["encrypt"].as_u64(), Some(2 | 3)) => {
                if let Some(s) = self.socket.get_mut(id) {
                    s.thieu_khoa = true;
                }
                Err(None)
            }
            Err(e) => Err(Some(e)),
        }
    }

    /// Các nhánh của `ws.onmessage` trong listen.ts, đúng điều kiện version/cmd/subCmd của zca-js.
    fn xu_ly_khung(&mut self, id: &str, (v, cmd, sub): (u8, u16, u8), parsed: &Value, luc: i64, ra: &mut Vec<SuKienZalo>) -> Result<(), LoiKhung> {
        let uid = self.uid.clone();
        if v == 1 && cmd == 1 && sub == 1 && parsed.as_object().is_some_and(|o| o.contains_key("key")) {
            if let Some(s) = self.socket.get_mut(id) {
                s.khoa = parsed["key"].as_str().map(str::to_owned);
                s.thieu_khoa = false;
            }
            self.bi_da = false;
            ra.push(vong_doi("cipher_key", luc, json!({"requestId": id}), "Đã nhận khoá giải mã sự kiện"));
        }
        let cua_autozalo = CMD_DUOC_GUI.iter().any(|&(c, s, _)| (c, s) == (cmd, sub)) && self.khop_tra_loi(id, cmd, parsed);
        match (v, cmd, sub) {
            (1, 501 | 551 | 521, 0) => {
                let nhom = cmd == 521;
                let d = self.giai(id, parsed)?;
                for msg in mang(&d, if nhom { "groupMsgs" } else { "msgs" })? {
                    ra.push(su_kien_tin(&uid, msg, nhom, luc));
                }
                if let Some(h) = hang_doi_truc_tiep(cmd) {
                    self.ghi_moc(h, &d);
                }
            }
            (1, 601, 0) => {
                let d = self.giai(id, parsed)?;
                for c in mang(&d, "controls")? {
                    let nd = c.get("content").filter(|x| x.is_object()).ok_or_else(|| Some("control thiếu content".to_owned()))?;
                    let act = nd["act"].as_str().unwrap_or("");
                    match nd["act_type"].as_str() {
                        Some("file_done") => {
                            let mut tep = serde_json::Map::new();
                            if let Some(u) = nd["data"].get("url") {
                                tep.insert("fileUrl".into(), u.clone());
                            }
                            if let Some(f) = nd.get("fileId") {
                                tep.insert("fileId".into(), f.clone());
                            }
                            ra.push(dung("upload_attachment", luc, Value::Object(tep)));
                        }
                        Some("group") if act != "join_reject" => {
                            let data = parse_neu_chuoi(&nd["data"]).map_err(Some)?;
                            ra.push(dung("group_event", luc, mo_hinh::su_kien_nhom(&uid, data, act)));
                        }
                        Some("fr") if act != "req" => {
                            ra.push(dung("friend_event", luc, mo_hinh::su_kien_ban_be(&uid, &nd["data"], act).map_err(Some)?));
                        }
                        Some("transfer_sync2") => {
                            let data = parse_neu_chuoi(&nd["data"]).map_err(Some)?;
                            let mut sk = serde_json::Map::new();
                            if let Some(a) = nd.get("act") {
                                sk.insert("act".into(), a.clone());
                            }
                            sk.insert("data".into(), if data.is_null() { json!({}) } else { data });
                            ra.push(dung("sync_event", luc, Value::Object(sk)));
                        }
                        _ => {}
                    }
                }
            }
            (_, 612, _) => {
                let d = self.giai(id, parsed)?;
                for (khoa, nhom) in [("reacts", false), ("reactGroups", true)] {
                    let ds = mang(&d, khoa)?;
                    if !ds.is_empty() {
                        self.ghi_moc(if nhom { "611_1" } else { "610_1" }, &d);
                    }
                    for r in ds {
                        ra.push(su_kien_bay_to(&uid, r, nhom, luc)?);
                    }
                }
            }
            (_, 610 | 611, _) => {
                let nhom = cmd == 611;
                let d = self.giai(id, parsed)?;
                let ds = mang(&d, if nhom { "reactGroups" } else { "reacts" })?;
                self.ghi_moc(&format!("{cmd}_1"), &d);
                if cua_autozalo || self.bu {
                    for r in ds {
                        let mut r = r;
                        // zca-js không parse `content` ở 610/611: chuỗi thì parse, đối tượng giữ nguyên
                        let nd = parse_neu_chuoi(r.get("content").unwrap_or(&Value::Null)).map_err(Some)?;
                        if let Some(o) = r.as_object_mut() {
                            o.insert("content".into(), nd);
                        }
                        ra.push(danh_dau_bu(dung("reaction", luc, mo_hinh::reaction(&uid, r, nhom))));
                    }
                } else {
                    let ds: Vec<Value> = ds.into_iter().map(|r| mo_hinh::reaction(&uid, r, nhom)).collect();
                    ra.push(dung("old_reactions", luc, json!({"reactions": ds, "isGroup": nhom})));
                }
            }
            (_, 510 | 511, 1) => {
                let nhom = cmd == 511;
                let d = self.giai(id, parsed)?;
                let ds = mang(&d, if nhom { "groupMsgs" } else { "msgs" })?;
                self.ghi_moc(&format!("{cmd}_1"), &d);
                if cua_autozalo || self.bu {
                    for m in ds {
                        ra.push(danh_dau_bu(su_kien_tin(&uid, m, nhom, luc)));
                    }
                } else {
                    let ds: Vec<Value> = ds.into_iter().map(|m| mo_hinh::tin_nhan(&uid, m, nhom)).collect();
                    ra.push(dung("old_messages", luc, json!({"messages": ds, "type": i32::from(nhom)})));
                }
            }
            (_, 602, 0) => {
                let d = self.giai(id, parsed)?;
                for a in mang(&d, "actions")? {
                    if a["act_type"] != "typing" {
                        continue;
                    }
                    let than = match a.get("data") {
                        None => "undefined".to_owned(),
                        Some(Value::String(s)) => s.clone(),
                        Some(khac) => chuoi_kieu_js(khac),
                    };
                    let data: Value = serde_json::from_str(&format!("{{{than}}}")).map_err(|e| Some(format!("typing: JSON lỗi: {e}")))?;
                    match a["act"].as_str() {
                        Some("typing") => ra.push(dung("typing", luc, mo_hinh::typing(data, false))),
                        Some("gtyping") => ra.push(dung("typing", luc, mo_hinh::typing(data, true))),
                        _ => {}
                    }
                }
            }
            (_, 502 | 522, 0) => {
                let nhom = cmd == 522;
                let d = self.giai(id, parsed)?;
                if let Some(ds) = d["delivereds"].as_array().filter(|a| !a.is_empty()) {
                    let ds: Vec<Value> = ds.iter().map(|x| mo_hinh::da_nhan(&uid, x.clone(), nhom)).collect();
                    ra.push(dung("delivered_messages", luc, Value::Array(ds)));
                }
                if let Some(ds) = d[if nhom { "groupSeens" } else { "seens" }].as_array().filter(|a| !a.is_empty()) {
                    let ds: Vec<Value> = ds.iter().map(|x| mo_hinh::da_xem(&uid, x.clone(), nhom)).collect();
                    ra.push(dung("seen_messages", luc, Value::Array(ds)));
                }
            }
            (1, 3000, 0) => self.bi_da = true, // Zalo Web mở ở nơi khác: trang tự đóng socket
            _ => {}
        }
        Ok(())
    }
}

/// Bộ đệm sự kiện cho giao diện poll: giữ `suc_chua` sự kiện mới nhất, số thứ tự tăng dần từ 1.
pub struct BoDem {
    suc_chua: usize,
    so: u64,
    ds: VecDeque<(u64, Value)>,
}

impl BoDem {
    pub fn moi(suc_chua: usize) -> Self {
        Self { suc_chua, so: 0, ds: VecDeque::new() }
    }

    pub fn them(&mut self, ev: SuKienZalo) {
        self.so += 1;
        self.ds.push_back((self.so, ev.thanh_json()));
        while self.ds.len() > self.suc_chua {
            self.ds.pop_front();
        }
    }

    /// Sự kiện có số thứ tự > `since` và số thứ tự mới nhất (để poll lần sau).
    pub fn tu(&self, since: u64) -> (Vec<(u64, Value)>, u64) {
        let i = self.ds.partition_point(|(s, _)| *s <= since);
        (self.ds.range(i..).cloned().collect(), self.so)
    }
}
