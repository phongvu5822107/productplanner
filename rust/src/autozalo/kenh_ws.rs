//! Kênh gửi WebSocket của Zalo Web (P5): dựng khung gửi đúng từng byte như `sendWs`/`sendRequest` của zca-js
//! @7d514b9 (`listen.ts`), và chỉ cho gửi 7 lệnh trong danh sách trắng.
use super::cdp::KenhChrome;
use super::chrome::TabZalo;
use super::mahoa::{dung_khung, json_kieu_js};
use super::nghe::host;
use super::vanchuyen::mo_ta_ngoai_le;
use base64::Engine;
use serde_json::{Map, Value, json};
use std::time::Duration;

/// Cách đặt id vào khung: `SendWs` thêm `reqId` vào data (Zalo Web làm vậy, cổng A/B 14/12/2026; zca-js dùng `req_id` và
/// Zalo không trả lại id đó); `SendRequest` bọc `{data, reqId}` như zca-js.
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
/// Khoá id trong data của `SendWs`: `reqId` như Zalo Web (Zalo trả lại trong `data.reqId`).
pub const KHOA_ID_SENDWS: &str = "reqId";
/// Hạn chờ trả lời một lệnh gửi.
pub const HET_GIO_WS: Duration = Duration::from_secs(10);
pub const LOI_CMD_CAM: &str = "AutoZalo không gửi lệnh này lên WebSocket Zalo";

/// Khung gửi `[1][cmd u16 LE][sub]` + JSON (kiểu `JSON.stringify` của JS), đúng byte với zca-js trừ khoá id của `SendWs`.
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

/// Nhóm đối tượng CDP giữ socket (giải phóng một lần bằng `tha`).
pub const NHOM_DOI_TUONG: &str = "autozalo-ws";
pub const LOI_KHONG_THAY_SOCKET: &str = "Không thấy WebSocket Zalo đang mở trong tab";

/// Tìm WebSocket đang mở (`readyState == 1`) tới một trong `hosts` của trang (main world) qua
/// `Runtime.queryObjects`; trả objectId của socket.
pub fn tim_socket(k: &dyn KenhChrome, tab: &TabZalo, hosts: &[String]) -> Result<String, String> {
    let p = Some(tab.phien.as_str());
    let lay = |kq: &Value, duong: &str, ten: &str| -> Result<String, String> {
        if let Some(ct) = kq.get("exceptionDetails") {
            return Err(mo_ta_ngoai_le(ct));
        }
        kq[duong]
            .get("objectId")
            .and_then(Value::as_str)
            .map(str::to_owned)
            .ok_or_else(|| format!("Chrome không trả objectId của {ten}"))
    };
    let proto = k.lenh(p, "Runtime.evaluate", json!({"expression": "WebSocket.prototype", "objectGroup": NHOM_DOI_TUONG}), HET_GIO_WS)?;
    let proto = lay(&proto, "result", "WebSocket.prototype")?;
    let mang = k.lenh(p, "Runtime.queryObjects", json!({"prototypeObjectId": proto, "objectGroup": NHOM_DOI_TUONG}), HET_GIO_WS)?;
    let mang = lay(&mang, "objects", "danh sách WebSocket")?;
    let ds = k.lenh(
        p,
        "Runtime.callFunctionOn",
        json!({"objectId": mang, "functionDeclaration": "function () { return this.map((s) => [s.url, s.readyState]); }", "returnByValue": true}),
        HET_GIO_WS,
    )?;
    if let Some(ct) = ds.get("exceptionDetails") {
        return Err(mo_ta_ngoai_le(ct));
    }
    let hosts: Vec<String> = hosts.iter().map(|h| host(h)).collect();
    let vi_tri = ds["result"]["value"]
        .as_array()
        .and_then(|a| {
            a.iter().position(|s| {
                s[1].as_i64() == Some(1) && s[0].as_str().is_some_and(|u| hosts.contains(&host(u)))
            })
        })
        .ok_or_else(|| LOI_KHONG_THAY_SOCKET.to_string())?;
    let sk = k.lenh(
        p,
        "Runtime.callFunctionOn",
        json!({"objectId": mang, "functionDeclaration": "function (i) { return this[i]; }", "arguments": [{"value": vi_tri}], "objectGroup": NHOM_DOI_TUONG}),
        HET_GIO_WS,
    )?;
    lay(&sk, "result", "WebSocket")
}

/// Gửi một khung nhị phân lên socket (objectId từ `tim_socket`).
pub fn gui(k: &dyn KenhChrome, tab: &TabZalo, socket: &str, khung: &[u8]) -> Result<(), String> {
    let b64 = base64::engine::general_purpose::STANDARD.encode(khung);
    let kq = k.lenh(
        Some(&tab.phien),
        "Runtime.callFunctionOn",
        json!({
            "objectId": socket,
            "functionDeclaration": "function (b) { if (this.readyState !== 1) throw new Error(\"socket đóng\"); this.send(Uint8Array.from(atob(b), (c) => c.charCodeAt(0)).buffer); return true; }",
            "arguments": [{"value": b64}],
            "returnByValue": true,
        }),
        HET_GIO_WS,
    )?;
    match kq.get("exceptionDetails") {
        Some(ct) => Err(mo_ta_ngoai_le(ct)),
        None => Ok(()),
    }
}

/// Giải phóng nhóm đối tượng đã giữ; bỏ qua lỗi.
pub fn tha(k: &dyn KenhChrome, tab: &TabZalo) {
    let _ = k.lenh(Some(&tab.phien), "Runtime.releaseObjectGroup", json!({"objectGroup": NHOM_DOI_TUONG}), HET_GIO_WS);
}
