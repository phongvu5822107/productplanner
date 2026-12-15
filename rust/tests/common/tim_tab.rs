//! Chỉ cho cổng chạy Chrome thật: gắn vào tab Zalo Web đang có (app chỉ dùng tab tự mở, `chrome::mo_tab_rieng`).
use productplanner::autozalo::cdp::KenhChrome;
use productplanner::autozalo::chrome::{la_chat_zalo, la_tab_zalo, TabZalo};
use serde_json::{json, Value};
use std::time::Duration;

/// Target `page` ở `chat.zalo.me` (ưu tiên) hoặc `id.zalo.me` về chat; gắn flatten. Không có → `Ok(None)`.
pub fn tim_tab(k: &dyn KenhChrome) -> Result<Option<TabZalo>, String> {
    let ds = k.lenh(None, "Target.getTargets", json!({}), Duration::from_secs(10))?;
    let trang: Vec<&Value> = ds["targetInfos"].as_array().map(|a| a.iter().filter(|t| t["type"] == "page").collect()).unwrap_or_default();
    let url = |t: &Value| t["url"].as_str().unwrap_or("").to_owned();
    let chon = trang.iter().find(|t| la_chat_zalo(&url(t))).or_else(|| trang.iter().find(|t| la_tab_zalo(&url(t))));
    let Some(t) = chon else { return Ok(None) };
    let id = t["targetId"].as_str().ok_or("thiếu targetId")?;
    let kq = k.lenh(None, "Target.attachToTarget", json!({"targetId": id, "flatten": true}), Duration::from_secs(10))?;
    let phien = kq["sessionId"].as_str().ok_or("thiếu sessionId")?;
    Ok(Some(TabZalo { target_id: id.to_owned(), phien: phien.to_owned() }))
}
