//! Kênh gửi WebSocket của Zalo Web (P5): dựng khung gửi đúng từng byte như `sendWs`/`sendRequest` của zca-js
//! @7d514b9 (`listen.ts`), và chỉ cho gửi 7 lệnh trong danh sách trắng.
use super::mahoa::{dung_khung, json_kieu_js};
use serde_json::{Map, Value, json};
use std::time::Duration;

/// Cách zca-js đặt id vào khung: `SendWs` thêm `req_id` vào data; `SendRequest` bọc `{data, reqId}`.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum KieuKhung {
    SendWs,
    SendRequest,
}

/// Một lệnh gửi lên WebSocket của Zalo (chưa có id).
#[derive(Debug, Clone, PartialEq)]
pub struct YeuCauWs {
    pub cmd: u16,
    pub sub: u8,
    pub kieu: KieuKhung,
    pub data: Value,
}

impl YeuCauWs {
    /// Xin tin cũ (510/511 tin nhắn, 610/611 reaction): sub 1, `SendWs`.
    pub fn tin_cu(cmd: u16, last_id: Option<&str>) -> YeuCauWs {
        YeuCauWs {
            cmd,
            sub: 1,
            kieu: KieuKhung::SendWs,
            data: json!({"first": true, "lastId": last_id, "preIds": []}),
        }
    }

    /// Lệnh đồng bộ (590/591/592): sub 0, `SendRequest`.
    pub fn dong_bo(cmd: u16, data: Value) -> YeuCauWs {
        YeuCauWs { cmd, sub: 0, kieu: KieuKhung::SendRequest, data }
    }
}

/// Các `(cmd, sub, kiểu)` được phép gửi.
pub const CMD_DUOC_GUI: [(u16, u8, KieuKhung); 7] = [
    (510, 1, KieuKhung::SendWs),
    (511, 1, KieuKhung::SendWs),
    (610, 1, KieuKhung::SendWs),
    (611, 1, KieuKhung::SendWs),
    (590, 0, KieuKhung::SendRequest),
    (591, 0, KieuKhung::SendRequest),
    (592, 0, KieuKhung::SendRequest),
];
/// Tiền tố id do AutoZalo đặt (zca-js dùng `req_`, để không trùng với id của Zalo Web).
pub const TIEN_TO_ID: &str = "az_";
/// Khoá id trong data của `SendWs`.
pub const KHOA_ID_SENDWS: &str = "req_id";
/// Hạn chờ trả lời một lệnh gửi.
pub const HET_GIO_WS: Duration = Duration::from_secs(10);
pub const LOI_CMD_CAM: &str = "AutoZalo không gửi lệnh này lên WebSocket Zalo";

/// Khung gửi `[1][cmd u16 LE][sub]` + JSON (kiểu `JSON.stringify` của JS), đúng byte với zca-js.
pub fn dung_khung_gui(yc: &YeuCauWs, id: &str) -> Result<Vec<u8>, String> {
    if !CMD_DUOC_GUI.contains(&(yc.cmd, yc.sub, yc.kieu)) {
        return Err(LOI_CMD_CAM.to_string());
    }
    let than = match yc.kieu {
        KieuKhung::SendWs => {
            let mut data = yc.data.clone();
            match data.as_object_mut() {
                Some(m) => m.insert(KHOA_ID_SENDWS.to_string(), Value::String(id.to_string())),
                None => return Err("data của lệnh SendWs phải là đối tượng JSON".to_string()),
            };
            data
        }
        KieuKhung::SendRequest => {
            let mut m = Map::new();
            m.insert("data".to_string(), yc.data.clone());
            m.insert("reqId".to_string(), Value::String(id.to_string()));
            Value::Object(m)
        }
    };
    Ok(dung_khung(1, yc.cmd, yc.sub, &json_kieu_js(&than)))
}
