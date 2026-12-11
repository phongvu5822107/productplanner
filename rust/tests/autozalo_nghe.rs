//! Nhận sự kiện từ khung WebSocket của tab (autozalo::nghe, autozalo::mo_hinh). Đối chiếu: mỗi tệp
//! `fixtures/autozalo/khung/*.json` là một khung đã đưa qua `Listener` thật của zca-js (sinh_khung.mjs) cùng các
//! sự kiện nó phát ra; Rust phải phát đúng các sự kiện đó. P5: khớp câu trả lời cho lệnh AutoZalo gửi lên.
mod common;

use std::collections::BTreeSet;

use base64::engine::general_purpose::STANDARD;
use base64::Engine;
use common::khung_ws::{khoa_gia, khung_khoa, khung_ma_hoa, nhan};
use productplanner::autozalo::cdp::SuKienCdp;
use productplanner::autozalo::mahoa::dung_khung;
use productplanner::autozalo::nghe::{
    quyet_dinh_tai_lai, BoDem, BoNghe, HanhDongTaiLai, SuKienZalo, TraLoiWs, TrangThaiNghe, LOI_SOCKET_DONG, TIEN_TO_BU,
};
use serde_json::{json, Value};

const WS: &str = "wss://ws1-msg.chat.zalo.me";
const UID: &str = "8000000000000000001";

fn cdp(method: &str, params: Value) -> SuKienCdp {
    SuKienCdp { phien: Some("S-ZALO".into()), method: method.into(), params }
}
fn tao_ws(id: &str, url: &str) -> SuKienCdp {
    cdp("Network.webSocketCreated", json!({"requestId": id, "url": url, "initiator": {"type": "script"}}))
}
fn bat_tay(id: &str, status: u16) -> SuKienCdp {
    cdp("Network.webSocketHandshakeResponseReceived",
        json!({"requestId": id, "timestamp": 1.5, "response": {"status": status, "statusText": "Switching Protocols"}}))
}
fn dong(id: &str) -> SuKienCdp {
    cdp("Network.webSocketClosed", json!({"requestId": id, "timestamp": 3.5}))
}

fn tin_501(msg_id: &str, content: &str) -> String {
    json!({"error_code": 0, "error_message": "", "data": {"msgs": [{"msgId": msg_id, "uidFrom": "8123456789012345678", "idTo": "0",
        "content": content, "msgType": "webchat", "ts": "1733300000123"}]}}).to_string()
}

/// Socket Zalo R1 đã bắt tay (và có khoá nếu `khoa`).
fn bo_nghe_san(khoa: Option<&str>) -> BoNghe {
    let mut bn = BoNghe::moi(UID, &[WS.to_string(), "wss://ws2-msg.chat.zalo.me".to_string()]);
    assert!(bn.xu_ly_cdp(&tao_ws("R1", &format!("{WS}/?zpw_ver=701&zpw_type=30&t=1733300000000")), 1).is_empty());
    bn.xu_ly_cdp(&bat_tay("R1", 101), 2);
    if let Some(k) = khoa {
        bn.xu_ly_cdp(&nhan("R1", &khung_khoa(k)), 3);
    }
    bn
}

fn doc_khung() -> Vec<Value> {
    let thu_muc = concat!(env!("CARGO_MANIFEST_DIR"), "/tests/fixtures/autozalo/khung");
    let mut tep: Vec<_> = std::fs::read_dir(thu_muc).unwrap().map(|e| e.unwrap().path()).collect();
    tep.sort();
    tep.iter().map(|p| serde_json::from_str(&std::fs::read_to_string(p).unwrap()).unwrap()).collect()
}

#[test]
fn khop_zca_js_moi_cmd() {
    let ds = doc_khung();
    let cmd: BTreeSet<u64> = ds.iter().map(|t| t["cmd"].as_u64().unwrap()).collect();
    for can in [1, 501, 551, 521, 601, 612, 610, 611, 510, 511, 602, 502, 522, 3000] {
        assert!(cmd.contains(&can), "thiếu tệp cho cmd {can}");
    }
    let mut loai_da_gap = BTreeSet::new();
    for t in &ds {
        let ten = t["ten"].as_str().unwrap();
        let khoa = t["khoa"].as_str().unwrap();
        let mut bn = bo_nghe_san(if t["cmd"] == 1 { None } else { Some(khoa) });
        let ev = bn.xu_ly_cdp(&nhan("R1", t["khung_b64"].as_str().unwrap()), 100);
        let mong_doi = t["mong_doi"].as_array().unwrap();
        let loai: Vec<&str> = ev.iter().map(|e| e.loai).collect();
        let loai_md: Vec<&str> = mong_doi.iter().map(|e| e["loai"].as_str().unwrap()).collect();
        assert_eq!(loai, loai_md, "{ten}");
        for (e, m) in ev.iter().zip(mong_doi) {
            loai_da_gap.insert(e.loai);
            assert_eq!(e.luc, 100);
            assert!(e.tom_tat.chars().count() <= 120, "{ten}");
            if e.loai == "cipher_key" {
                assert!(!e.du_lieu.to_string().contains(khoa), "{ten}: du_lieu mang khoá");
            } else {
                assert_eq!(e.du_lieu, m["du_lieu"], "{ten} / {}", e.loai);
            }
        }
    }
    // cùng các test vòng đời bên dưới: đủ 17 sự kiện
    for l in ["message", "undo", "upload_attachment", "group_event", "friend_event", "sync_event", "reaction", "old_reactions",
              "old_messages", "typing", "seen_messages", "delivered_messages", "cipher_key"] {
        assert!(loai_da_gap.contains(l), "fixture chưa có sự kiện {l}");
    }
}

#[test]
fn khung_1_1_1_lay_khoa_roi_dang_nghe() {
    let mut bn = bo_nghe_san(None);
    assert_eq!(bn.trang_thai(), TrangThaiNghe::ChuaNoi);
    let ev = bn.xu_ly_cdp(&nhan("R1", &khung_khoa(&khoa_gia(5))), 10);
    assert_eq!(ev.iter().map(|e| e.loai).collect::<Vec<_>>(), vec!["cipher_key"]);
    assert_eq!(bn.trang_thai(), TrangThaiNghe::DangNghe);
    let ev = bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&khoa_gia(5), 501, 0, &tin_501("1000000000016", "chào"))), 11);
    assert_eq!(ev.len(), 1);
    assert_eq!(ev[0].loai, "message");
    assert_eq!(ev[0].tom_tat, "chào");
    assert_eq!(ev[0].thread_id.as_deref(), Some("8123456789012345678"));
    assert_eq!(ev[0].thread_type, Some("user"));
    assert_eq!(ev[0].tu_uid.as_deref(), Some("8123456789012345678"));
}

#[test]
fn cipher_key_khong_mang_khoa() {
    let khoa = khoa_gia(5);
    let mut bn = bo_nghe_san(None);
    let ev = bn.xu_ly_cdp(&nhan("R1", &khung_khoa(&khoa)), 10);
    assert_eq!(ev[0].loai, "cipher_key");
    let s = ev[0].thanh_json().to_string();
    assert!(!s.contains(&khoa), "{s}");
    assert_eq!(ev[0].du_lieu, json!({"requestId": "R1"}));
}

#[test]
fn khoa_theo_tung_socket() {
    let (k1, k2) = (khoa_gia(5), khoa_gia(11));
    let mut bn = bo_nghe_san(Some(&k1));
    bn.xu_ly_cdp(&tao_ws("R2", "wss://ws2-msg.chat.zalo.me/?t=2"), 20);
    bn.xu_ly_cdp(&bat_tay("R2", 101), 21);
    bn.xu_ly_cdp(&nhan("R2", &khung_khoa(&k2)), 22);
    // khung mã hoá bằng k2 chỉ giải được trên R2
    let khung2 = khung_ma_hoa(&k2, 501, 0, &tin_501("1000000000020", "qua R2"));
    assert_eq!(bn.xu_ly_cdp(&nhan("R2", &khung2), 23)[0].loai, "message");
    assert_eq!(bn.xu_ly_cdp(&nhan("R1", &khung2), 24)[0].loai, "error");
    // đóng R1: chỉ mất khoá của R1
    let ev = bn.xu_ly_cdp(&dong("R1"), 25);
    assert_eq!(ev.iter().map(|e| e.loai).collect::<Vec<_>>(), vec!["disconnected"]);
    assert_eq!(bn.xu_ly_cdp(&nhan("R2", &khung2), 26)[0].loai, "message");
    assert_eq!(bn.trang_thai(), TrangThaiNghe::DangNghe);
    bn.xu_ly_cdp(&dong("R2"), 27);
    assert_eq!(bn.trang_thai(), TrangThaiNghe::ChuaNoi);
}

#[test]
fn bon_su_kien_vong_doi() {
    let mut bn = BoNghe::moi(UID, &[WS.to_string()]);
    bn.xu_ly_cdp(&tao_ws("R1", &format!("{WS}/?t=1")), 1);
    let ev = bn.xu_ly_cdp(&bat_tay("R1", 101), 2);
    assert_eq!(ev.len(), 1);
    assert_eq!((ev[0].loai, ev[0].luc, &ev[0].du_lieu), ("connected", 2, &json!({"requestId": "R1"})));
    let ev = bn.xu_ly_cdp(&cdp("Network.webSocketFrameError", json!({"requestId": "R1", "timestamp": 3.0, "errorMessage": "Invalid frame header"})), 3);
    assert_eq!((ev[0].loai, &ev[0].du_lieu), ("error", &json!({"requestId": "R1", "loi": "Invalid frame header"})));
    assert!(ev[0].tom_tat.contains("Invalid frame header"));
    let ev = bn.xu_ly_cdp(&dong("R1"), 4);
    assert_eq!((ev[0].loai, &ev[0].du_lieu), ("disconnected", &json!({"requestId": "R1"})));
    let ev = bn.tab_roi_di(5);
    assert_eq!(ev.iter().map(|e| (e.loai, e.luc)).collect::<Vec<_>>(), vec![("closed", 5)]);
    // bắt tay không phải 101 không phát connected
    bn.xu_ly_cdp(&tao_ws("R3", &format!("{WS}/?t=3")), 6);
    assert!(bn.xu_ly_cdp(&bat_tay("R3", 403), 7).is_empty());
}

#[test]
fn bo_khung_van_ban() {
    let mut bn = bo_nghe_san(Some(&khoa_gia(5)));
    let ev = bn.xu_ly_cdp(&cdp("Network.webSocketFrameReceived",
        json!({"requestId": "R1", "timestamp": 1.0, "response": {"opcode": 1, "mask": false, "payloadData": "{\"cmd\":501}"}})), 1);
    assert!(ev.is_empty());
    // khung chỉ có 4 byte đầu: bỏ qua như zca-js
    assert!(bn.xu_ly_cdp(&nhan("R1", &STANDARD.encode([1u8, 0xF5, 0x01, 0])), 2).is_empty());
}

#[test]
fn thieu_khoa_thi_thieu_khoa_khong_phat_message() {
    let k = khoa_gia(5);
    let mut bn = bo_nghe_san(None);
    let khung = khung_ma_hoa(&k, 501, 0, &tin_501("1000000000031", "chưa có khoá"));
    assert!(bn.xu_ly_cdp(&nhan("R1", &khung), 1).is_empty());
    assert_eq!(bn.trang_thai(), TrangThaiNghe::ThieuKhoa);
    bn.xu_ly_cdp(&nhan("R1", &khung_khoa(&k)), 2);
    assert_eq!(bn.trang_thai(), TrangThaiNghe::DangNghe);
    assert_eq!(bn.xu_ly_cdp(&nhan("R1", &khung), 3)[0].loai, "message");
}

#[test]
fn socket_co_san_truoc_khi_noi_thi_thieu_khoa() {
    // AutoZalo nối vào khi WebSocket đã mở: không thấy webSocketCreated, nhận diện qua khung Zalo
    let k = khoa_gia(5);
    let mut bn = BoNghe::moi(UID, &[WS.to_string()]);
    assert!(bn.xu_ly_cdp(&nhan("R9", &khung_ma_hoa(&k, 501, 0, &tin_501("1000000000041", "x"))), 1).is_empty());
    assert_eq!(bn.trang_thai(), TrangThaiNghe::ThieuKhoa);
    // socket lạ gửi khung không ra khung Zalo: không nhận
    let mut bn = BoNghe::moi(UID, &[WS.to_string()]);
    assert!(bn.xu_ly_cdp(&nhan("R8", &STANDARD.encode(b"\x00\x01\x02\x03hello")), 1).is_empty());
    assert_eq!(bn.trang_thai(), TrangThaiNghe::ChuaNoi);
}

#[test]
fn socket_co_san_nhan_qua_khung_ping() {
    // khung (1,2,1) {eventId} (trả lời ping) của socket mở trước khi nối: nhận socket, thiếu khoá vì đã lỡ khung khoá
    let mut bn = BoNghe::moi(UID, &[WS.to_string()]);
    let ping = STANDARD.encode(dung_khung(1, 2, 1, r#"{"eventId":1733300000000}"#));
    assert!(bn.xu_ly_cdp(&nhan("R7", &ping), 1).is_empty());
    assert_eq!(bn.trang_thai(), TrangThaiNghe::ThieuKhoa);
    // khung khoá trên socket đó (tab tải lại) → nghe được
    bn.xu_ly_cdp(&nhan("R7", &khung_khoa(&khoa_gia(5))), 2);
    assert_eq!(bn.trang_thai(), TrangThaiNghe::DangNghe);
}

#[test]
fn ma_3000_la_bi_da() {
    let mut bn = bo_nghe_san(Some(&khoa_gia(5)));
    assert_eq!(bn.trang_thai(), TrangThaiNghe::DangNghe);
    let khung = STANDARD.encode(dung_khung(1, 3000, 0, r#"{"error_code":0,"error_message":"","data":{}}"#));
    assert!(bn.xu_ly_cdp(&nhan("R1", &khung), 1).is_empty());
    assert_eq!(bn.trang_thai(), TrangThaiNghe::BiDa);
    // nhận khoá mới (Zalo Web mở lại trong tab) → nghe lại
    bn.xu_ly_cdp(&nhan("R1", &khung_khoa(&khoa_gia(7))), 2);
    assert_eq!(bn.trang_thai(), TrangThaiNghe::DangNghe);
}

#[test]
fn quyet_dinh_tai_lai_mot_lan() {
    assert_eq!(quyet_dinh_tai_lai(true, false, false), HanhDongTaiLai::TuTaiLai);
    assert_eq!(quyet_dinh_tai_lai(true, false, true), HanhDongTaiLai::ChoNguoiDung);
    assert_eq!(quyet_dinh_tai_lai(true, true, false), HanhDongTaiLai::ChoNguoiDung);
    assert_eq!(quyet_dinh_tai_lai(true, true, true), HanhDongTaiLai::ChoNguoiDung);
    for (hien, da) in [(false, false), (false, true), (true, false), (true, true)] {
        assert_eq!(quyet_dinh_tai_lai(false, hien, da), HanhDongTaiLai::KhongCan);
    }
}

#[test]
fn bo_qua_websocket_khac_host() {
    let k = khoa_gia(5);
    let mut bn = BoNghe::moi(UID, &[WS.to_string()]);
    bn.xu_ly_cdp(&tao_ws("R5", "wss://ws1-msg.chat.zalo.me.evil.example/?t=1"), 1);
    assert!(bn.xu_ly_cdp(&bat_tay("R5", 101), 2).is_empty());
    assert!(bn.xu_ly_cdp(&nhan("R5", &khung_khoa(&k)), 3).is_empty());
    assert!(bn.xu_ly_cdp(&nhan("R5", &khung_ma_hoa(&k, 501, 0, &tin_501("1", "x"))), 4).is_empty());
    assert!(bn.xu_ly_cdp(&dong("R5"), 5).is_empty());
    assert_eq!(bn.trang_thai(), TrangThaiNghe::ChuaNoi);
}

fn su_kien(i: usize) -> SuKienZalo {
    SuKienZalo { loai: "message", luc: i as i64, thread_id: None, thread_type: None, tu_uid: None, tom_tat: format!("tin {i}"),
                 du_lieu: json!({"i": i}) }
}

#[test]
fn bo_dem_giu_2000() {
    let mut bd = BoDem::moi(2000);
    for i in 1..=5000 {
        bd.them(su_kien(i));
    }
    let (ds, next) = bd.tu(0);
    assert_eq!(next, 5000);
    assert_eq!(ds.len(), 2000);
    assert_eq!(ds[0].0, 3001);
    assert_eq!(ds[0].1["du_lieu"], json!({"i": 3001}));
    assert_eq!(ds[1999].0, 5000);
    assert_eq!(ds[1999].1["loai"], "message");
    assert_eq!(ds[1999].1["tom_tat"], "tin 5000");
    let (ds, next) = bd.tu(4990);
    assert_eq!((ds.len(), next), (10, 5000));
    let (ds, next) = bd.tu(5000);
    assert!(ds.is_empty());
    assert_eq!(next, 5000);
    let (ds, next) = BoDem::moi(5).tu(0);
    assert!(ds.is_empty());
    assert_eq!(next, 0);
}

#[test]
fn tieng_viet_emoji_id_19_chu_so() {
    let t = doc_khung().into_iter().find(|t| t["ten"] == "1_501_0_tieng_viet").unwrap();
    let mut bn = bo_nghe_san(Some(t["khoa"].as_str().unwrap()));
    let ev = bn.xu_ly_cdp(&nhan("R1", t["khung_b64"].as_str().unwrap()), 1);
    let e = &ev[0];
    assert_eq!(e.tom_tat, "Xin chào 👋 tiếng Việt");
    assert_eq!(e.du_lieu["data"]["content"], "Xin chào 👋 tiếng Việt");
    assert_eq!(e.du_lieu["data"]["msgId"], "7161991069879535952");
    assert_eq!(e.du_lieu["data"]["quote"]["globalMsgId"], "7161991069879535900");
    assert_eq!(e.du_lieu["data"]["quote"]["ownerId"], "8123456789012345678");
    assert_eq!(e.du_lieu["data"]["so16"], 1234567890123456u64);
    assert_eq!(e.du_lieu["data"]["idTo"], UID);
    assert_eq!(e.thread_id.as_deref(), Some("8123456789012345678"));
    let j = e.thanh_json();
    assert_eq!(j["loai"], "message");
    assert_eq!(j["thread_type"], "user");
}

#[test]
fn tom_tat_toi_da_120_ky_tu() {
    let k = khoa_gia(5);
    let mut bn = bo_nghe_san(Some(&k));
    let dai = "Việt👋".repeat(60);
    let ev = bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 501, 0, &tin_501("1000000000051", &dai))), 1);
    assert_eq!(ev[0].tom_tat.chars().count(), 120);
    assert!(dai.starts_with(&ev[0].tom_tat));
    assert_eq!(ev[0].du_lieu["data"]["content"], dai.as_str());
}

// ---- P5 Task 4: khớp câu trả lời cho lệnh AutoZalo gửi lên WebSocket ----

/// Gói (đã giải) Zalo trả cho 510/511: `reqId` trong `data` khi có.
fn tra_loi_510(req_id: Option<&str>) -> Value {
    let mut data = json!({"msgs": [], "more": 0, "lastActionId": "7161991069879535951"});
    if let Some(id) = req_id {
        data["reqId"] = json!(id);
    }
    json!({"error_code": 0, "error_message": "", "data": data})
}

fn loai(ev: &[SuKienZalo]) -> Vec<&'static str> {
    ev.iter().map(|e| e.loai).collect()
}

fn cac_id(tl: &[TraLoiWs]) -> Vec<&str> {
    tl.iter().map(|t| t.id.as_str()).collect()
}

#[test]
fn khop_tra_loi_theo_id() {
    let k = khoa_gia(5);
    let mut bn = bo_nghe_san(Some(&k));
    bn.dang_cho(510, "az_1");
    let goi = tra_loi_510(Some("az_1"));
    let ev = bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 510, 1, &goi.to_string())), 10);
    assert!(ev.is_empty(), "câu trả lời của AutoZalo là bù, không phát old_messages (mảng rỗng → không sự kiện)");
    let tl = bn.lay_tra_loi();
    assert_eq!(tl, vec![TraLoiWs { id: "az_1".into(), cmd: 510, ket_qua: Ok(goi.clone()) }]);
    assert_eq!(tl[0].ket_qua.as_ref().unwrap()["error_code"], 0);
    // đã lấy, đã khớp: câu trả lời lặp lại không khớp nữa
    assert!(bn.lay_tra_loi().is_empty());
    bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 510, 1, &goi.to_string())), 11);
    assert!(bn.lay_tra_loi().is_empty());
    // id ở gói đã giải (ngoài `data`), như thứ tự của resolvePendingRequest
    bn.dang_cho(590, "az_2");
    let goi = json!({"error_code": 0, "error_message": "", "reqId": "az_2", "data": {"err": 0}});
    bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 590, 0, &goi.to_string())), 12);
    assert_eq!(bn.lay_tra_loi(), vec![TraLoiWs { id: "az_2".into(), cmd: 590, ket_qua: Ok(goi) }]);
    // id chỉ ở gói ngoài (gói không mã hoá); `data.reqId` đứng trước `reqId` ngoài
    bn.dang_cho(592, "az_3");
    bn.dang_cho(592, "az_4");
    let ngoai = |than: &str| STANDARD.encode(dung_khung(1, 592, 0,
        &json!({"encrypt": 0, "data": than, "error_code": 0, "error_message": "", "reqId": "az_4"}).to_string()));
    bn.xu_ly_cdp(&nhan("R1", &ngoai(r#"{"error_code":0,"data":{}}"#)), 13);
    assert_eq!(cac_id(&bn.lay_tra_loi()), vec!["az_4"]);
    bn.dang_cho(592, "az_5");
    bn.xu_ly_cdp(&nhan("R1", &ngoai(r#"{"error_code":0,"data":{"reqId":"az_3"}}"#)), 14);
    assert_eq!(cac_id(&bn.lay_tra_loi()), vec!["az_3"]);
}

#[test]
fn tra_loi_khong_id_lay_yeu_cau_cu_nhat() {
    let k = khoa_gia(5);
    let mut bn = bo_nghe_san(Some(&k));
    bn.dang_cho(590, "az_1");
    bn.dang_cho(590, "az_2");
    bn.dang_cho(510, "az_3");
    let goi = json!({"error_code": 0, "error_message": "", "data": {"err": 0}}).to_string();
    bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 590, 0, &goi)), 10);
    assert_eq!(cac_id(&bn.lay_tra_loi()), vec!["az_1"]);
    bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 590, 0, &goi)), 11);
    assert_eq!(cac_id(&bn.lay_tra_loi()), vec!["az_2"]);
    // hết lệnh 590 đang chờ: lệnh 510 không bị lấy
    bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 590, 0, &goi)), 12);
    assert!(bn.lay_tra_loi().is_empty());
    bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 510, 1, &tra_loi_510(None).to_string())), 13);
    let tl = bn.lay_tra_loi();
    assert_eq!((cac_id(&tl), tl[0].cmd), (vec!["az_3"], 510));
}

#[test]
fn tra_loi_cua_zalo_web_khong_lay() {
    let k = khoa_gia(5);
    let mut bn = bo_nghe_san(Some(&k));
    let cua_zalo_web = khung_ma_hoa(&k, 510, 1, &tra_loi_510(Some("req_9")).to_string());
    // không có lệnh nào chờ
    assert_eq!(loai(&bn.xu_ly_cdp(&nhan("R1", &cua_zalo_web), 10)), vec!["old_messages"]);
    assert!(bn.lay_tra_loi().is_empty());
    // AutoZalo đang chờ lệnh cùng cmd: id khác thì không lấy, lệnh vẫn chờ
    bn.dang_cho(510, "az_1");
    assert_eq!(loai(&bn.xu_ly_cdp(&nhan("R1", &cua_zalo_web), 11)), vec!["old_messages"]);
    assert!(bn.lay_tra_loi().is_empty());
    bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 510, 1, &tra_loi_510(Some("az_1")).to_string())), 12);
    assert_eq!(cac_id(&bn.lay_tra_loi()), vec!["az_1"]);
    // cmd ngoài danh sách gửi (501) không bao giờ là câu trả lời
    bn.dang_cho(510, "az_2");
    bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 501, 0, &tin_501("1000000000061", "x"))), 13);
    assert!(bn.lay_tra_loi().is_empty());
}

#[test]
fn dong_socket_tra_loi_loi_ngay() {
    let k = khoa_gia(5);
    let mut bn = bo_nghe_san(Some(&k));
    bn.dang_cho(510, "az_1");
    bn.dang_cho(590, "az_2");
    // socket không phải Zalo đóng: không ảnh hưởng
    bn.xu_ly_cdp(&tao_ws("R5", "wss://khac.example/"), 9);
    assert!(bn.xu_ly_cdp(&dong("R5"), 10).is_empty());
    assert!(bn.lay_tra_loi().is_empty());
    // socket Zalo đóng: mọi lệnh đang chờ báo lỗi ngay
    assert_eq!(loai(&bn.xu_ly_cdp(&dong("R1"), 11)), vec!["disconnected"]);
    let loi = || Err(LOI_SOCKET_DONG.to_string());
    assert_eq!(bn.lay_tra_loi(), vec![
        TraLoiWs { id: "az_1".into(), cmd: 510, ket_qua: loi() },
        TraLoiWs { id: "az_2".into(), cmd: 590, ket_qua: loi() },
    ]);
    // không còn gì chờ: câu trả lời tới sau không khớp
    bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 510, 1, &tra_loi_510(Some("az_1")).to_string())), 12);
    assert!(bn.lay_tra_loi().is_empty());
    // tab rời đi: như socket đóng
    let mut bn = bo_nghe_san(Some(&k));
    bn.dang_cho(611, "az_3");
    assert_eq!(loai(&bn.tab_roi_di(20)), vec!["closed"]);
    assert_eq!(bn.lay_tra_loi(), vec![TraLoiWs { id: "az_3".into(), cmd: 611, ket_qua: loi() }]);
}

#[test]
fn bo_cho_thi_khong_khop() {
    let k = khoa_gia(5);
    let mut bn = bo_nghe_san(Some(&k));
    bn.dang_cho(510, "az_1");
    bn.bo_cho("az_1");
    bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 510, 1, &tra_loi_510(Some("az_1")).to_string())), 10);
    bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 510, 1, &tra_loi_510(None).to_string())), 11);
    assert!(bn.lay_tra_loi().is_empty());
    // đã thôi chờ thì socket đóng cũng không báo gì
    bn.xu_ly_cdp(&dong("R1"), 12);
    assert!(bn.lay_tra_loi().is_empty());
    // bỏ một lệnh không đụng lệnh khác
    let mut bn = bo_nghe_san(Some(&k));
    bn.dang_cho(510, "az_2");
    bn.dang_cho(510, "az_3");
    bn.bo_cho("az_2");
    bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 510, 1, &tra_loi_510(None).to_string())), 13);
    assert_eq!(cac_id(&bn.lay_tra_loi()), vec!["az_3"]);
}

// ---- P5 Task 7: tin bù và mốc ----

fn tin_bu(msg_id: &str, content: Value) -> Value {
    json!({"msgId": msg_id, "uidFrom": "8123456789012345678", "idTo": "0", "content": content, "msgType": "webchat", "ts": "1733300000123"})
}

fn goi_510(msgs: Vec<Value>) -> String {
    json!({"error_code": 0, "error_message": "", "data": {"reqId": "az_1", "lastActionId": "7161991069879535951", "more": 0,
        "msgs": msgs, "groupMsgs": []}}).to_string()
}

#[test]
fn tra_loi_cua_autozalo_thanh_su_kien_bu() {
    let k = khoa_gia(5);
    let mut bn = bo_nghe_san(Some(&k));
    bn.dang_cho(510, "az_1");
    let msgs = vec![
        tin_bu("1000000000071", json!("xin chào")),
        tin_bu("1000000000072", json!({"deleteMsg": 1, "globalMsgId": "1000000000070", "clientMsgId": "5", "cliMsgId": "5"})),
    ];
    let ev = bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 510, 1, &goi_510(msgs))), 10);
    assert_eq!(loai(&ev), vec!["message", "undo"]);
    for e in &ev {
        assert_eq!(e.du_lieu["bu"], json!(true));
        assert!(e.tom_tat.starts_with(TIEN_TO_BU), "{}", e.tom_tat);
        assert!(e.tom_tat.chars().count() <= 120);
    }
    assert_eq!(ev[0].tom_tat, "Bù: xin chào");
    assert_eq!(bn.lay_tra_loi().len(), 1);
}

#[test]
fn bu_tat_thi_tra_loi_zalo_web_giu_old_messages() {
    let k = khoa_gia(5);
    let mut bn = bo_nghe_san(Some(&k));
    let goi = json!({"error_code": 0, "error_message": "", "data": {"reqId": "web_9", "lastActionId": "5", "msgs": [tin_bu("1", json!("a"))]}});
    let ev = bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 510, 1, &goi.to_string())), 10);
    assert_eq!(loai(&ev), vec!["old_messages"]);
    assert!(ev[0].du_lieu.get("bu").is_none());
}

#[test]
fn bu_bat_thi_tra_loi_zalo_web_cung_tach() {
    let k = khoa_gia(5);
    let mut bn = bo_nghe_san(Some(&k));
    bn.dat_bu(true);
    let goi = json!({"error_code": 0, "error_message": "", "data": {"reqId": "web_9", "lastActionId": "5", "msgs": [tin_bu("1", json!("a"))]}});
    let ev = bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 510, 1, &goi.to_string())), 10);
    assert_eq!(loai(&ev), vec!["message"]);
    assert_eq!(ev[0].du_lieu["bu"], json!(true));
    assert!(ev[0].tom_tat.starts_with("Bù: "));
}

#[test]
fn bay_to_cu_thanh_reaction_bu() {
    let k = khoa_gia(5);
    let mut bn = bo_nghe_san(Some(&k));
    bn.dang_cho(611, "az_2");
    let r = json!({"msgId": "1000000000081", "uidFrom": "8123456789012345678", "idTo": "9000000000000000001", "cliMsgId": "7",
        "content": "{\"rMsg\":[{\"gMsgID\":1000000000080,\"cMsgID\":6,\"msgType\":1}],\"rIcon\":\"/-heart\",\"rType\":5,\"source\":6}",
        "ts": "1733300000123"});
    let goi = json!({"error_code": 0, "error_message": "", "data": {"reqId": "az_2", "lastActionId": "99", "reactGroups": [r], "reacts": []}});
    let ev = bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 611, 1, &goi.to_string())), 10);
    assert_eq!(loai(&ev), vec!["reaction"]);
    assert_eq!(ev[0].du_lieu["bu"], json!(true));
    assert_eq!(ev[0].tom_tat, "Bù: Bày tỏ /-heart");
    assert_eq!(bn.lay_moc(), vec![("611_1".to_string(), "99".to_string())]);
}

#[test]
fn moc_tu_khung_truc_tiep_va_tra_loi() {
    let k = khoa_gia(5);
    let mut bn = bo_nghe_san(Some(&k));
    let m = |h: &str, v: &str| (h.to_string(), v.to_string());
    let mut goi = serde_json::from_str::<Value>(&tin_501("1000000000091", "x")).unwrap();
    goi["data"]["lastActionId"] = json!("111");
    bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 501, 0, &goi.to_string())), 10);
    let mut g511 = json!({"error_code": 0, "error_message": "", "data": {"lastActionId": "222", "groupMsgs": [tin_bu("2", json!("g"))]}});
    bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 521, 0, &g511.to_string())), 11);
    assert_eq!(bn.lay_moc(), vec![m("510_1", "111"), m("511_1", "222")]);
    assert!(bn.lay_moc().is_empty(), "lay_moc xoá danh sách");
    // câu trả lời (của Zalo Web cũng tính)
    g511["data"]["lastActionId"] = json!("333");
    bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 511, 1, &g511.to_string())), 12);
    assert_eq!(bn.lay_moc(), vec![m("511_1", "333")]);
}

#[test]
fn moc_bo_qua_gia_tri_khong_phai_so() {
    let k = khoa_gia(5);
    let mut bn = bo_nghe_san(Some(&k));
    for v in [json!("abc"), json!(""), json!("12a"), json!(null), json!(-5), json!(1.5)] {
        let mut goi = serde_json::from_str::<Value>(&tin_501("1000000000092", "x")).unwrap();
        goi["data"]["lastActionId"] = v;
        bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 501, 0, &goi.to_string())), 10);
    }
    bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 501, 0, &tin_501("1000000000093", "x"))), 11); // không có trường
    assert!(bn.lay_moc().is_empty());
}

#[test]
fn bay_to_cu_content_la_doi_tuong() {
    let k = khoa_gia(5);
    let mut bn = bo_nghe_san(Some(&k));
    bn.dang_cho(611, "az_2");
    let nd = json!({"rMsg": [{"gMsgID": 1000000000080u64, "cMsgID": 6, "msgType": 1}], "rIcon": "/-heart", "rType": 5, "source": 6});
    let r = json!({"msgId": "1000000000081", "uidFrom": "8123456789012345678", "idTo": "9000000000000000001", "cliMsgId": "7",
        "content": nd, "ts": "1733300000123"});
    let goi = json!({"error_code": 0, "error_message": "", "data": {"reqId": "az_2", "lastActionId": "99", "reactGroups": [r], "reacts": []}});
    let ev = bn.xu_ly_cdp(&nhan("R1", &khung_ma_hoa(&k, 611, 1, &goi.to_string())), 10);
    assert_eq!(loai(&ev), vec!["reaction"]);
    assert_eq!(ev[0].du_lieu["bu"], json!(true));
    assert_eq!(ev[0].du_lieu["data"]["content"], nd);
}
