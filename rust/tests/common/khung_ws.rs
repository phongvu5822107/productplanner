//! Khung WebSocket Zalo cho test AutoZalo: khoá giả, khung khoá (1,1,1), khung mã hoá như Zalo gửi, sự kiện CDP khung
//! nhận trên tab `S-ZALO`, và đọc khung AutoZalo gửi lên (P5).
use std::io::Write;

use aes_gcm::aead::array::Array;
use aes_gcm::aead::consts::U16;
use aes_gcm::aead::{Aead, KeyInit, Payload};
use aes_gcm::AesGcm;
use base64::engine::general_purpose::STANDARD;
use base64::Engine;
use productplanner::autozalo::cdp::SuKienCdp;
use productplanner::autozalo::mahoa::{dung_khung, tieu_de_khung};
use serde_json::{json, Value};

/// Khoá GCM giả 32 byte (base64); `n` khác nhau cho khoá khác nhau.
pub fn khoa_gia(n: u8) -> String {
    STANDARD.encode((0u8..32).map(|i| i.wrapping_mul(n).wrapping_add(3)).collect::<Vec<_>>())
}

/// Khung (1,1,1) mang khoá giải mã sự kiện (base64).
pub fn khung_khoa(khoa: &str) -> String {
    STANDARD.encode(dung_khung(1, 1, 1, &json!({"key": khoa, "encrypt": 2, "data": "", "error_code": 0, "error_message": ""}).to_string()))
}

/// Khung encrypt 2: zlib → AES-GCM (IV 16, AAD 16) bằng `khoa`, như Zalo gửi (base64).
pub fn khung_ma_hoa(khoa: &str, cmd: u16, sub: u8, ban_ro: &str) -> String {
    let mut z = flate2::write::ZlibEncoder::new(Vec::new(), flate2::Compression::default());
    z.write_all(ban_ro.as_bytes()).unwrap();
    let nen = z.finish().unwrap();
    let k = STANDARD.decode(khoa).unwrap();
    let iv = [7u8; 16];
    let aad = [9u8; 16];
    let ma = AesGcm::<aes::Aes256, U16>::new_from_slice(&k)
        .unwrap()
        .encrypt(Array::<u8, U16>::slice_as_array(&iv).unwrap(), Payload { msg: &nen, aad: &aad })
        .unwrap();
    let goi = STANDARD.encode([&iv[..], &aad[..], &ma[..]].concat());
    STANDARD.encode(dung_khung(1, cmd, sub, &json!({"encrypt": 2, "data": goi, "error_code": 0, "error_message": ""}).to_string()))
}

/// Sự kiện CDP: socket `id` của tab `S-ZALO` nhận khung nhị phân `b64`.
pub fn nhan(id: &str, b64: &str) -> SuKienCdp {
    SuKienCdp {
        phien: Some("S-ZALO".into()),
        method: "Network.webSocketFrameReceived".into(),
        params: json!({"requestId": id, "timestamp": 2.5, "response": {"opcode": 2, "mask": false, "payloadData": b64}}),
    }
}

/// Khung AutoZalo gửi lên: `(version, cmd, sub)` và thân JSON.
pub fn doc_khung_gui(b: &[u8]) -> ((u8, u16, u8), Value) {
    let tieu_de = tieu_de_khung(b).expect("khung ngắn hơn 4 byte");
    (tieu_de, serde_json::from_slice(&b[4..]).expect("thân khung không phải JSON"))
}
