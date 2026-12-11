//! Chrome giả cho test AutoZalo (`KenhChrome`): trả lời lệnh CDP theo luật đã đặt, ghi mọi lệnh đã gọi,
//! phát sự kiện qua cùng bộ lọc `giu_su_kien` của luồng đọc thật, và giả độ trễ (`cham`).
//! `Clone` dùng chung trạng thái: đưa một bản cho hệ thống đang test, giữ bản kia để kiểm `da_goi()`.
use std::collections::VecDeque;
use std::sync::{Arc, Condvar, Mutex};
use std::time::{Duration, Instant};

use productplanner::autozalo::cdp::{giu_su_kien, KenhChrome, SuKienCdp};
use serde_json::{json, Value};

type SuKienKhiGoi = Box<dyn Fn(&Value) -> Vec<SuKienCdp> + Send + Sync>;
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
    khi_goi: Mutex<Vec<(String, SuKienKhiGoi)>>,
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

    /// Chrome có tab Zalo `T-ZALO` đang ở chat.zalo.me (kiểm tab, khung chính, isolated world đều qua).
    pub fn tab_zalo() -> Self {
        let c = Self::moi();
        c.tra_loi("Target.getTargetInfo", Ok(json!({"targetInfo": {"targetId": "T-ZALO", "type": "page", "url": "https://chat.zalo.me/"}})));
        c.tra_loi("Page.getFrameTree", Ok(json!({"frameTree": {"frame": {"id": "F1", "url": "https://chat.zalo.me/"}}})));
        c.tra_loi("Page.createIsolatedWorld", Ok(json!({"executionContextId": 5})));
        c
    }

    /// `fetch` trong tab trả `{status, text}`.
    pub fn tra_fetch(&self, status: u16, text: &str) {
        self.tra_loi_khi("Runtime.evaluate", |p| p["expression"].as_str().unwrap_or("").contains("fetch("),
                         Ok(json!({"result": {"type": "object", "value": {"status": status, "text": text}}})));
    }

    /// Tab có một WebSocket Zalo đang mở tại `url`: `WebSocket.prototype` → `PROTO`, `queryObjects` → `ARR`,
    /// danh sách `[[url, 1]]`, phần tử → `WS1`; lệnh `.send(` trả `true` và nhớ khung (xem `cac_khung_gui`).
    pub fn co_socket_zalo(&self, url: &str) {
        let ham = |p: &Value| p["functionDeclaration"].as_str().unwrap_or("").to_owned();
        self.tra_loi_khi("Runtime.evaluate", |p| p["expression"].as_str() == Some("WebSocket.prototype"),
                         Ok(json!({"result": {"type": "object", "objectId": "PROTO"}})));
        self.tra_loi("Runtime.queryObjects", Ok(json!({"objects": {"type": "object", "objectId": "ARR"}})));
        self.tra_loi_khi("Runtime.callFunctionOn", move |p| ham(p).contains("readyState]"),
                         Ok(json!({"result": {"value": [[url, 1]]}})));
        self.tra_loi_khi("Runtime.callFunctionOn", |p| p["functionDeclaration"].as_str().unwrap_or("").contains("this[i]"),
                         Ok(json!({"result": {"type": "object", "objectId": "WS1"}})));
        self.tra_loi_khi("Runtime.callFunctionOn", |p| p["functionDeclaration"].as_str().unwrap_or("").contains(".send("),
                         Ok(json!({"result": {"type": "boolean", "value": true}})));
    }

    /// Các khung đã gửi qua lệnh `.send(` (giải base64 đối số đầu), theo thứ tự.
    pub fn cac_khung_gui(&self) -> Vec<Vec<u8>> {
        use base64::Engine;
        self.da_goi()
            .into_iter()
            .filter(|(_, m, p)| m == "Runtime.callFunctionOn" && p["functionDeclaration"].as_str().unwrap_or("").contains(".send("))
            .map(|(_, _, p)| {
                let b = p["arguments"][0]["value"].as_str().unwrap_or("");
                base64::engine::general_purpose::STANDARD.decode(b).unwrap_or_default()
            })
            .collect()
    }

    /// Sau khi trả lời một lệnh `method`, đẩy các sự kiện `f(params)` (qua `giu_su_kien` như `day_su_kien`).
    pub fn khi_goi(&self, method: &str, f: impl Fn(&Value) -> Vec<SuKienCdp> + Send + Sync + 'static) {
        self.trong.khi_goi.lock().unwrap().push((method.to_owned(), Box::new(f)));
    }

    /// Các biểu thức `fetch` đã chạy trong tab, theo thứ tự.
    pub fn cac_fetch(&self) -> Vec<String> {
        self.da_goi()
            .into_iter()
            .filter(|(_, m, p)| m == "Runtime.evaluate" && p["expression"].as_str().unwrap_or("").contains("fetch("))
            .map(|(_, _, p)| p["expression"].as_str().unwrap_or("").to_owned())
            .collect()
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
        let ket_qua = {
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
        };
        let su_kien: Vec<SuKienCdp> = {
            let cb = self.trong.khi_goi.lock().unwrap();
            cb.iter().filter(|(m, _)| m == method).flat_map(|(_, f)| f(&params)).collect()
        };
        for s in su_kien {
            self.day_su_kien(s);
        }
        ket_qua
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
