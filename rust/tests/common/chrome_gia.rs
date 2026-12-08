//! Chrome giả cho test AutoZalo (`KenhChrome`): trả lời lệnh CDP theo luật đã đặt, ghi mọi lệnh đã gọi,
//! phát sự kiện qua cùng bộ lọc `giu_su_kien` của luồng đọc thật, và giả độ trễ (`cham`).
//! `Clone` dùng chung trạng thái: đưa một bản cho hệ thống đang test, giữ bản kia để kiểm `da_goi()`.
use std::collections::VecDeque;
use std::sync::{Arc, Condvar, Mutex};
use std::time::{Duration, Instant};

use productplanner::autozalo::cdp::{giu_su_kien, KenhChrome, SuKienCdp};
use serde_json::{json, Value};

type DieuKien = Box<dyn Fn(&Value) -> bool + Send + Sync>;

struct Luat {
    method: String,
    dieu_kien: Option<DieuKien>,
    ket_qua: Result<Value, String>,
}

#[derive(Default)]
struct Trong {
    luat: Mutex<Vec<Luat>>,
    da_goi: Mutex<Vec<(Option<String>, String, Value)>>,
    su_kien: Mutex<VecDeque<SuKienCdp>>,
    co_su_kien: Condvar,
    cham: Mutex<Duration>,
    the_gioi: Mutex<std::collections::HashMap<String, i64>>,
}

#[derive(Clone, Default)]
pub struct ChromeGia {
    trong: Arc<Trong>,
}

impl ChromeGia {
    pub fn moi() -> Self {
        Self::default()
    }

    /// Mọi lệnh `method` trả `ket_qua`. Lệnh không có luật nào trả `Ok({})` (như phần lớn lệnh `*.enable`).
    pub fn tra_loi(&self, method: &str, ket_qua: Result<Value, String>) {
        self.them(method, None, ket_qua);
    }

    /// Lệnh `method` có `params` thoả `dieu_kien` trả `ket_qua`. Luật có điều kiện xét trước luật không
    /// điều kiện; trong cùng loại, luật đặt sau thắng.
    pub fn tra_loi_khi(
        &self,
        method: &str,
        dieu_kien: impl Fn(&Value) -> bool + Send + Sync + 'static,
        ket_qua: Result<Value, String>,
    ) {
        self.them(method, Some(Box::new(dieu_kien)), ket_qua);
    }

    fn them(&self, method: &str, dieu_kien: Option<DieuKien>, ket_qua: Result<Value, String>) {
        self.trong.luat.lock().unwrap().push(Luat { method: method.to_owned(), dieu_kien, ket_qua });
    }

    /// Phát một sự kiện; sự kiện luồng đọc thật bỏ (`giu_su_kien` sai) thì ở đây cũng bị bỏ.
    pub fn day_su_kien(&self, su_kien: SuKienCdp) {
        if !giu_su_kien(&su_kien.method) {
            return;
        }
        self.trong.su_kien.lock().unwrap().push_back(su_kien);
        self.trong.co_su_kien.notify_all();
    }

    /// Các lệnh đã gọi theo thứ tự: (phiên, method, params).
    pub fn da_goi(&self) -> Vec<(Option<String>, String, Value)> {
        self.trong.da_goi.lock().unwrap().clone()
    }

    /// Mỗi lệnh chờ `d` rồi mới trả lời; `d` vượt hạn giờ của lệnh thì chờ hết hạn giờ và báo hết giờ.
    pub fn cham(&self, d: Duration) {
        *self.trong.cham.lock().unwrap() = d;
    }
}

impl KenhChrome for ChromeGia {
    fn lenh(&self, phien: Option<&str>, method: &str, params: Value, het_gio: Duration) -> Result<Value, String> {
        self.trong.da_goi.lock().unwrap().push((phien.map(str::to_owned), method.to_owned(), params.clone()));
        let cham = *self.trong.cham.lock().unwrap();
        if cham > het_gio {
            std::thread::sleep(het_gio);
            return Err(format!("CDP {method}: hết giờ sau {} ms", het_gio.as_millis()));
        }
        std::thread::sleep(cham);
        let luat = self.trong.luat.lock().unwrap();
        let khop = luat
            .iter()
            .rev()
            .find(|l| l.method == method && l.dieu_kien.as_ref().is_some_and(|d| d(&params)))
            .or_else(|| luat.iter().rev().find(|l| l.method == method && l.dieu_kien.is_none()));
        match khop {
            Some(l) => l.ket_qua.clone(),
            None => Ok(json!({})),
        }
    }

    fn nhan_su_kien(&self, cho: Duration) -> Option<SuKienCdp> {
        let han = Instant::now() + cho;
        let mut q = self.trong.su_kien.lock().unwrap();
        loop {
            if let Some(s) = q.pop_front() {
                return Some(s);
            }
            let con = han.checked_duration_since(Instant::now()).filter(|d| !d.is_zero())?;
            q = self.trong.co_su_kien.wait_timeout(q, con).unwrap().0;
        }
    }

    fn con_song(&self) -> bool {
        true
    }

    /// Nhớ id isolated world như kết nối thật (theo từng ChromeGia, dùng chung giữa các bản Clone).
    fn the_gioi(&self, phien: &str) -> Option<i64> {
        self.trong.the_gioi.lock().unwrap().get(phien).copied()
    }

    fn dat_the_gioi(&self, phien: &str, id: Option<i64>) {
        let mut m = self.trong.the_gioi.lock().unwrap();
        match id {
            Some(id) => m.insert(phien.to_owned(), id),
            None => m.remove(phien),
        };
    }
}
