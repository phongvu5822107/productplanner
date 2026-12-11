//! Hàm listener gọi tay (zca-js `listen.ts`, P5): `requestOldMessages`, `requestOldReactions` xin Zalo gửi lại tin /
//! cảm xúc sau mốc `lastMsgId` của mọi hội thoại cùng loại, qua WebSocket của tab (cmd 510/511, 610/611). Tin cũ về
//! tiếp qua các khung sự kiện; kết quả hàm là `data` của câu trả lời.
use serde_json::Value;

use super::chung::{loai_hoi_thoai, LoaiHoiThoai, LoiZalo};
use super::{LoiGoi, MoiTruong, LOI_KHONG_CO_KENH_WS};
use crate::autozalo::kenh_ws::{YeuCauWs, HET_GIO_WS};

/// `lastMsgId`: chuỗi, hoặc thiếu / `null` → `None`; kiểu khác → lỗi tham số.
fn moc_cuoi(p: &Value) -> Result<Option<String>, LoiGoi> {
    match p.get("lastMsgId") {
        None | Some(Value::Null) => Ok(None),
        Some(Value::String(s)) => Ok(Some(s.clone())),
        Some(v) => Err(LoiGoi::ThamSo(format!("lastMsgId phải là chuỗi hoặc null, được {v}"))),
    }
}

fn xin_cu(mt: &MoiTruong, p: &Value, cmd_ca_nhan: u16, cmd_nhom: u16) -> Result<Value, LoiGoi> {
    let cmd = match loai_hoi_thoai(p, "threadType")? {
        LoaiHoiThoai::CaNhan => cmd_ca_nhan,
        LoaiHoiThoai::Nhom => cmd_nhom,
    };
    let last = moc_cuoi(p)?;
    let nghe = mt.nghe.ok_or_else(|| LoiGoi::Zalo(LoiZalo::Tab(LOI_KHONG_CO_KENH_WS.to_owned())))?;
    let kq = nghe
        .gui_ws(mt.kenh, mt.tab, &YeuCauWs::tin_cu(cmd, last.as_deref()), HET_GIO_WS)
        .map_err(|e| LoiGoi::Zalo(LoiZalo::Tab(e)))?;
    let ma = kq["error_code"].as_i64().unwrap_or(0);
    if ma != 0 {
        let thong_bao = kq["error_message"].as_str().unwrap_or_default().to_owned();
        return Err(LoiGoi::Zalo(LoiZalo::Zalo { ma, thong_bao }));
    }
    Ok(kq["data"].clone())
}

/// `requestOldMessages(threadType, lastMsgId = null)`: cmd 510 (cá nhân) / 511 (nhóm).
pub fn request_old_messages(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    xin_cu(mt, p, 510, 511)
}

/// `requestOldReactions(threadType, lastMsgId = null)`: cmd 610 (cá nhân) / 611 (nhóm).
pub fn request_old_reactions(mt: &MoiTruong, p: &Value) -> Result<Value, LoiGoi> {
    xin_cu(mt, p, 610, 611)
}
