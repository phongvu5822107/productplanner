//! Bộ nghe giả cho hàm P5 (`BoNgheHam`): trả câu trả lời WebSocket đã đặt theo thứ tự, ghi mọi `YeuCauWs` đã gửi
//! (`gui_ws_thang` ghi thêm vào `da_gui_thang`), phát sự kiện đồng bộ đã đặt cho `cho_dong_bo`, ghi các tiến trình và các
//! lượt giới hạn tần suất đã xin.
//! `Clone` dùng chung trạng thái.
use std::collections::VecDeque;
use std::sync::{Arc, Mutex};
use std::time::Duration;

use productplanner::autozalo::cdp::KenhChrome;
use productplanner::autozalo::chrome::TabZalo;
use productplanner::autozalo::ham::BoNgheHam;
use productplanner::autozalo::kenh_ws::YeuCauWs;
use serde_json::Value;

/// `syncId` của sự kiện đặt sẵn khớp mọi phiên: `cho_dong_bo` thay bằng `syncId` đang chờ.
pub const SYNC_BAT_KY: &str = "<sync>";

#[derive(Default)]
struct Trong {
    tra_loi: Mutex<VecDeque<Result<Value, String>>>,
    da_gui: Mutex<Vec<YeuCauWs>>,
    da_gui_thang: Mutex<Vec<YeuCauWs>>,
    su_kien_dong_bo: Mutex<VecDeque<Value>>,
    da_lay: Mutex<usize>,
    tien_trinh: Mutex<Vec<Value>>,
    luot: Mutex<Vec<String>>,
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

    /// Các yêu cầu đã gửi qua `gui_ws_thang` (cũng có trong `da_gui`).
    pub fn da_gui_thang(&self) -> Vec<YeuCauWs> {
        self.trong.da_gui_thang.lock().unwrap().clone()
    }

    /// Đặt một sự kiện đồng bộ `{act, data}` vào hàng chờ của `cho_dong_bo`.
    pub fn su_kien_dong_bo(&self, v: Value) {
        self.trong.su_kien_dong_bo.lock().unwrap().push_back(v);
    }

    /// Số sự kiện đồng bộ `cho_dong_bo` đã trả.
    pub fn so_su_kien_da_lay(&self) -> usize {
        *self.trong.da_lay.lock().unwrap()
    }

    /// Các tiến trình đã báo qua `bao_tien_trinh`.
    pub fn tien_trinh(&self) -> Vec<Value> {
        self.trong.tien_trinh.lock().unwrap().clone()
    }

    /// Tên các lượt giới hạn tần suất đã xin qua `cho_luot`, theo thứ tự.
    pub fn cac_luot(&self) -> Vec<String> {
        self.trong.luot.lock().unwrap().clone()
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
        self.trong.da_gui_thang.lock().unwrap().push(yc.clone());
        self.gui(yc)
    }

    fn cho_luot(&self, ham: &str, _: Duration) -> Result<(), String> {
        self.trong.luot.lock().unwrap().push(ham.to_owned());
        Ok(())
    }

    /// Sự kiện đặt sẵn đầu tiên có `data.syncId` là `sync_id` hoặc `<sync>` (thay bằng `sync_id`); hàng chờ không có thì
    /// ngủ hết `het_gio` rồi báo lỗi, như bộ nghe thật không có sự kiện nào tới.
    fn cho_dong_bo(&self, sync_id: &str, het_gio: Duration) -> Result<Value, String> {
        let lay = {
            let mut q = self.trong.su_kien_dong_bo.lock().unwrap();
            let khop = |v: &Value| v["data"]["syncId"].as_str().is_some_and(|s| s == sync_id || s == SYNC_BAT_KY);
            q.iter().position(khop).and_then(|i| q.remove(i))
        };
        match lay {
            Some(mut v) => {
                if v["data"]["syncId"] == SYNC_BAT_KY {
                    v["data"]["syncId"] = Value::String(sync_id.to_owned());
                }
                *self.trong.da_lay.lock().unwrap() += 1;
                Ok(v)
            }
            None => {
                std::thread::sleep(het_gio);
                Err(format!("NgheWsGia: chưa có sự kiện đồng bộ của {sync_id}"))
            }
        }
    }

    fn bao_tien_trinh(&self, tien_trinh: Value) {
        self.trong.tien_trinh.lock().unwrap().push(tien_trinh);
    }
}
