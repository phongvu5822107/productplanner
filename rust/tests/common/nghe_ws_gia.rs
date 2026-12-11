//! Bộ nghe giả cho hàm P5 (`BoNgheHam`): trả câu trả lời WebSocket đã đặt theo thứ tự, ghi mọi `YeuCauWs` đã gửi.
//! `Clone` dùng chung trạng thái. `su_kien_dong_bo`/`tien_trinh` chỉ lưu trữ: Task 12 nối vào `cho_dong_bo`,
//! `bao_tien_trinh` khi trait có hai hàm đó.
use std::collections::VecDeque;
use std::sync::{Arc, Mutex};
use std::time::Duration;

use productplanner::autozalo::cdp::KenhChrome;
use productplanner::autozalo::chrome::TabZalo;
use productplanner::autozalo::ham::BoNgheHam;
use productplanner::autozalo::kenh_ws::YeuCauWs;
use serde_json::Value;

#[derive(Default)]
struct Trong {
    tra_loi: Mutex<VecDeque<Result<Value, String>>>,
    da_gui: Mutex<Vec<YeuCauWs>>,
    su_kien_dong_bo: Mutex<Vec<Value>>,
    tien_trinh: Mutex<Vec<Value>>,
}

#[derive(Clone, Default)]
pub struct NgheWsGia {
    trong: Arc<Trong>,
}

impl NgheWsGia {
    pub fn moi() -> Self {
        Self::default()
    }

    /// Thêm một câu trả lời vào hàng chờ (dùng chung cho `gui_ws` và `gui_ws_thang`). Hết hàng chờ → lỗi.
    pub fn tra_ws(&self, r: Result<Value, String>) {
        self.trong.tra_loi.lock().unwrap().push_back(r);
    }

    /// Mọi yêu cầu đã gửi, theo thứ tự.
    pub fn da_gui(&self) -> Vec<YeuCauWs> {
        self.trong.da_gui.lock().unwrap().clone()
    }

    /// Đặt một sự kiện đồng bộ (Task 12 nối vào `cho_dong_bo`).
    pub fn su_kien_dong_bo(&self, v: Value) {
        self.trong.su_kien_dong_bo.lock().unwrap().push(v);
    }

    /// Các tiến trình đã báo (Task 12 nối vào `bao_tien_trinh`).
    pub fn tien_trinh(&self) -> Vec<Value> {
        self.trong.tien_trinh.lock().unwrap().clone()
    }

    fn gui(&self, yc: &YeuCauWs) -> Result<Value, String> {
        self.trong.da_gui.lock().unwrap().push(yc.clone());
        self.trong.tra_loi.lock().unwrap().pop_front().unwrap_or_else(|| Err("NgheWsGia: hết câu trả lời".to_owned()))
    }
}

impl BoNgheHam for NgheWsGia {
    fn dung_nghe(&self) {}

    fn gui_ws(&self, _: &dyn KenhChrome, _: &TabZalo, yc: &YeuCauWs, _: Duration) -> Result<Value, String> {
        self.gui(yc)
    }

    fn gui_ws_thang(&self, yc: &YeuCauWs, _: Duration) -> Result<Value, String> {
        self.gui(yc)
    }

    fn cho_luot(&self, _: &str, _: Duration) -> Result<(), String> {
        Ok(())
    }
}
