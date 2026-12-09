//! Client CDP của AutoZalo: `GET /json/version` lấy địa chỉ WebSocket của trình duyệt, rồi một kết nối
//! `ws://127.0.0.1:<cổng>` (không TLS, không header Origin) do một luồng riêng giữ. Lệnh gửi qua kênh tới
//! luồng đó, trả lời khớp theo `id`, có hạn giờ. Sự kiện lọc ngay ở luồng đọc (`giu_su_kien`): sự kiện mạng
//! mang header/cookie bị bỏ, không bao giờ log khung CDP thô.
use std::collections::{HashMap, VecDeque};
use std::io::{ErrorKind, Read, Write};
use std::net::{SocketAddr, TcpStream, ToSocketAddrs};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::mpsc::{self, Receiver, RecvTimeoutError, Sender, TryRecvError};
use std::sync::{Arc, Condvar, Mutex};
use std::thread;
use std::time::{Duration, Instant};

use serde_json::{json, Value};
use tungstenite::protocol::WebSocketConfig;
use tungstenite::{Message, WebSocket};

/// Số sự kiện tối đa chờ trong hàng đợi; đầy thì bỏ cái cũ nhất và đếm (`su_kien_bi_bo`).
pub const HANG_DOI_TOI_DA: usize = 10_000;
/// Khung/thông điệp CDP lớn nhất nhận (kết quả `Page.getResourceContent`, `Runtime.evaluate` có thể vài chục MB).
const THONG_DIEP_TOI_DA: usize = 64 << 20;
/// Nhịp đọc của luồng CDP: lệnh mới chờ tối đa chừng này trước khi được ghi ra socket.
const NHIP_DOC: Duration = Duration::from_millis(15);
const MAT_KET_NOI: &str = "Mất kết nối Chrome";

#[derive(Debug, Clone, PartialEq)]
pub struct SuKienCdp {
    pub phien: Option<String>,
    pub method: String,
    pub params: Value,
}

/// Mọi thứ chạm Chrome đi qua đây (test dùng `ChromeGia`).
pub trait KenhChrome: Send + Sync {
    fn lenh(&self, phien: Option<&str>, method: &str, params: Value, het_gio: Duration) -> Result<Value, String>;
    fn nhan_su_kien(&self, cho: Duration) -> Option<SuKienCdp>;
    fn con_song(&self) -> bool;
    /// Id execution context của isolated world AutoZalo đã tạo trong phiên `phien`. Nhớ theo kết nối:
    /// nối lại là mất (id context chỉ có nghĩa trong kết nối đó). Mặc định không nhớ.
    fn the_gioi(&self, _phien: &str) -> Option<i64> {
        None
    }
    fn dat_the_gioi(&self, _phien: &str, _id: Option<i64>) {}
    /// Đóng kết nối: lệnh đang chờ trả "Mất kết nối Chrome" ngay (để luồng nền dừng nhanh). Mặc định không làm gì.
    fn dong(&self) {}
}

/// Bộ lọc ở luồng đọc: chỉ giữ sự kiện WebSocket, Target và vài sự kiện Page/Runtime cần dùng.
/// `Target.receivedMessageFromTarget` (đường hầm của phiên không flatten, chứa nguyên sự kiện bên trong) bị bỏ.
pub fn giu_su_kien(method: &str) -> bool {
    match method {
        "Network.webSocketCreated"
        | "Network.webSocketHandshakeResponseReceived"
        | "Network.webSocketFrameReceived"
        | "Network.webSocketFrameSent"
        | "Network.webSocketFrameError"
        | "Network.webSocketClosed"
        | "Page.frameNavigated"
        | "Page.lifecycleEvent"
        | "Runtime.executionContextCreated"
        | "Runtime.executionContextDestroyed" => true,
        "Target.receivedMessageFromTarget" => false,
        m => m.starts_with("Target."),
    }
}

fn tim(dong: &[u8], mau: &[u8]) -> Option<usize> {
    dong.windows(mau.len()).position(|w| w == mau)
}

/// Hạn cho bước nối TCP tới Chrome trên cùng máy. Cổng có Chrome nghe thì hệ điều hành bắt tay xong gần như tức
/// thì; cổng chưa có ai nghe thì Windows thử lại tới ~2 s mới báo lỗi (Linux báo ngay), nên bước này không chờ
/// theo cả `het_gio`.
const HET_GIO_NOI_TCP: Duration = Duration::from_millis(500);

/// `GET http://127.0.0.1:<cong>/json/version` (HTTP/1.1) → `webSocketDebuggerUrl`. Đọc theo Content-Length (không
/// chờ server đóng kết nối); cả lần gọi không quá `het_gio`, riêng bước nối TCP không quá `HET_GIO_NOI_TCP`.
pub fn dia_chi_ws(cong: u16, het_gio: Duration) -> Result<String, String> {
    let chua_co = || format!("Chưa có Chrome Automating ở cổng {cong}");
    let het = || format!("Chrome ở cổng {cong} không trả lời /json/version (hết giờ)");
    let la = |ly_do: String| format!("Cổng {cong} không phải Chrome DevTools ({ly_do})");
    let han = Instant::now() + het_gio;
    let dich = SocketAddr::from(([127, 0, 0, 1], cong));
    let mut tcp = TcpStream::connect_timeout(&dich, het_gio.min(HET_GIO_NOI_TCP)).map_err(|_| chua_co())?;
    tcp.set_write_timeout(Some(het_gio)).ok();
    // Phải là HTTP/1.1: Chrome đóng kết nối, không trả byte nào, với yêu cầu HTTP/1.0 (đã thử Chrome 158).
    let yeu_cau = format!("GET /json/version HTTP/1.1\r\nHost: 127.0.0.1:{cong}\r\nConnection: close\r\n\r\n");
    tcp.write_all(yeu_cau.as_bytes()).map_err(|_| chua_co())?; // một lần ghi, không ghi từng mảnh
    let mut buf = Vec::new();
    let mut tam = [0u8; 8192];
    let dau = loop {
        if let Some(i) = tim(&buf, b"\r\n\r\n") {
            let dau = String::from_utf8_lossy(&buf[..i]).into_owned();
            let do_dai = dau.lines().find_map(|d| {
                let (k, v) = d.split_once(':')?;
                k.trim().eq_ignore_ascii_case("content-length").then(|| v.trim().parse::<usize>().ok()).flatten()
            });
            if do_dai.is_some_and(|n| buf.len() >= i + 4 + n) {
                break Some((dau, i + 4, do_dai));
            }
        }
        if buf.len() > 1 << 20 {
            return Err(la("trả lời quá dài".into()));
        }
        let con = han.checked_duration_since(Instant::now()).filter(|d| !d.is_zero()).ok_or_else(het)?;
        tcp.set_read_timeout(Some(con)).ok();
        match tcp.read(&mut tam) {
            Ok(0) => break None,
            Ok(n) => buf.extend_from_slice(&tam[..n]),
            Err(e) if e.kind() == ErrorKind::Interrupted => {}
            Err(e) if matches!(e.kind(), ErrorKind::WouldBlock | ErrorKind::TimedOut) => return Err(het()),
            Err(_) => return Err(chua_co()),
        }
    };
    // Server đóng kết nối (HTTP/1.0 không Content-Length): thân là phần còn lại
    let (dau, bat_dau, do_dai) = match dau {
        Some(x) => x,
        None => {
            let i = tim(&buf, b"\r\n\r\n").ok_or_else(|| la("trả lời không phải HTTP".into()))?;
            (String::from_utf8_lossy(&buf[..i]).into_owned(), i + 4, None)
        }
    };
    let trang_thai = dau.lines().next().unwrap_or("");
    let ma = trang_thai.split_whitespace().nth(1).unwrap_or("");
    if !trang_thai.starts_with("HTTP/") || ma != "200" {
        return Err(la(format!("HTTP {ma}")));
    }
    let than = &buf[bat_dau..do_dai.map_or(buf.len(), |n| bat_dau + n)];
    let v: Value = serde_json::from_slice(than).map_err(|_| la("thân không phải JSON".into()))?;
    v["webSocketDebuggerUrl"].as_str().map(str::to_owned).ok_or_else(|| la("thiếu webSocketDebuggerUrl".into()))
}

/// Trạng thái chung giữa các luồng gọi và luồng CDP.
struct Chung {
    cho: Mutex<HashMap<u64, Sender<Result<Value, String>>>>,
    su_kien: Mutex<VecDeque<SuKienCdp>>,
    co_su_kien: Condvar,
    bi_bo: AtomicU64,
    song: AtomicBool,
    yeu_cau_dong: AtomicBool,
    /// Id cho lệnh luồng đọc tự gửi (trả lời `Fetch.requestPaused`); tách khỏi id của `KetNoiCdp::lenh` (bắt đầu từ 1).
    id_noi_bo: AtomicU64,
}

/// Một kết nối CDP tới trình duyệt (endpoint `/devtools/browser/…`). Thả ra thì luồng CDP tự đóng.
pub struct KetNoiCdp {
    chung: Arc<Chung>,
    gui: Sender<String>,
    id: AtomicU64,
    the_gioi: Mutex<HashMap<String, i64>>,
}

impl KetNoiCdp {
    /// Nối `ws://…` (không nhận `wss://`): bắt tay không có header Origin, thông điệp tối đa 64 MiB.
    pub fn noi(ws_url: &str) -> Result<Self, String> {
        let con = ws_url.strip_prefix("ws://").ok_or("Chỉ nối CDP qua ws:// (không TLS)")?;
        let may = con.split('/').next().unwrap_or("");
        let dia_chi = may
            .to_socket_addrs()
            .ok()
            .and_then(|mut d| d.next())
            .ok_or_else(|| format!("Địa chỉ CDP không hợp lệ: {may}"))?;
        let tcp = TcpStream::connect_timeout(&dia_chi, Duration::from_secs(5))
            .map_err(|_| format!("Không nối được CDP ở {may}"))?;
        tcp.set_nodelay(true).ok();
        tcp.set_read_timeout(Some(Duration::from_secs(10))).ok(); // chỉ cho lúc bắt tay
        let cau_hinh = WebSocketConfig::default()
            .max_message_size(Some(THONG_DIEP_TOI_DA))
            .max_frame_size(Some(THONG_DIEP_TOI_DA));
        let (ws, _) = tungstenite::client::client_with_config(ws_url, tcp, Some(cau_hinh))
            .map_err(|e| format!("Bắt tay CDP ở {may} hỏng: {e}"))?;
        ws.get_ref().set_read_timeout(Some(NHIP_DOC)).map_err(|e| format!("CDP: {e}"))?;
        let chung = Arc::new(Chung {
            cho: Mutex::new(HashMap::new()),
            su_kien: Mutex::new(VecDeque::new()),
            co_su_kien: Condvar::new(),
            bi_bo: AtomicU64::new(0),
            song: AtomicBool::new(true),
            yeu_cau_dong: AtomicBool::new(false),
            id_noi_bo: AtomicU64::new(1 << 30), // Chrome đọc id là int32: id lớn hơn bị bỏ, không trả lời
        });
        let (gui, nhan) = mpsc::channel();
        let c = chung.clone();
        thread::Builder::new()
            .name("autozalo-cdp".into())
            .spawn(move || vong_cdp(ws, nhan, c))
            .map_err(|e| format!("CDP: không tạo được luồng: {e}"))?;
        Ok(Self { chung, gui, id: AtomicU64::new(1), the_gioi: Mutex::new(HashMap::new()) })
    }

    /// Số sự kiện đã bỏ vì hàng đợi đầy.
    pub fn su_kien_bi_bo(&self) -> u64 {
        self.chung.bi_bo.load(Ordering::Relaxed)
    }
}

impl KenhChrome for KetNoiCdp {
    fn lenh(&self, phien: Option<&str>, method: &str, params: Value, het_gio: Duration) -> Result<Value, String> {
        if !self.con_song() {
            return Err(MAT_KET_NOI.into());
        }
        let id = self.id.fetch_add(1, Ordering::Relaxed);
        let mut lenh = json!({"id": id, "method": method, "params": params});
        if let Some(p) = phien {
            lenh["sessionId"] = Value::String(p.to_owned());
        }
        let (tx, rx) = mpsc::channel();
        self.chung.cho.lock().unwrap().insert(id, tx);
        // Luồng CDP có thể vừa chết giữa lần kiểm trên và lúc thêm vào bảng chờ
        if !self.con_song() || self.gui.send(lenh.to_string()).is_err() {
            self.chung.cho.lock().unwrap().remove(&id);
            return Err(MAT_KET_NOI.into());
        }
        match rx.recv_timeout(het_gio) {
            Ok(kq) => kq.map_err(|e| format!("CDP {method}: {e}")),
            Err(RecvTimeoutError::Timeout) => {
                self.chung.cho.lock().unwrap().remove(&id);
                Err(format!("CDP {method}: hết giờ sau {} ms", het_gio.as_millis()))
            }
            Err(RecvTimeoutError::Disconnected) => Err(MAT_KET_NOI.into()),
        }
    }

    fn nhan_su_kien(&self, cho: Duration) -> Option<SuKienCdp> {
        let han = Instant::now() + cho;
        let mut q = self.chung.su_kien.lock().unwrap();
        loop {
            if let Some(s) = q.pop_front() {
                return Some(s);
            }
            if !self.con_song() {
                return None;
            }
            let con = han.checked_duration_since(Instant::now()).filter(|d| !d.is_zero())?;
            q = self.chung.co_su_kien.wait_timeout(q, con).unwrap().0;
        }
    }

    fn con_song(&self) -> bool {
        self.chung.song.load(Ordering::SeqCst)
    }

    fn the_gioi(&self, phien: &str) -> Option<i64> {
        self.the_gioi.lock().unwrap().get(phien).copied()
    }

    fn dat_the_gioi(&self, phien: &str, id: Option<i64>) {
        let mut m = self.the_gioi.lock().unwrap();
        match id {
            Some(id) => m.insert(phien.to_owned(), id),
            None => m.remove(phien),
        };
    }

    fn dong(&self) {
        self.chung.yeu_cau_dong.store(true, Ordering::SeqCst);
    }
}

/// Lỗi đọc chỉ có nghĩa "chưa có dữ liệu" (read timeout: Linux báo WouldBlock, Windows báo TimedOut).
fn chua_co_du_lieu(e: &tungstenite::Error) -> bool {
    matches!(e, tungstenite::Error::Io(io)
        if matches!(io.kind(), ErrorKind::WouldBlock | ErrorKind::TimedOut | ErrorKind::Interrupted))
}

/// Luồng CDP: ghi lệnh đang chờ, đọc một thông điệp (chờ tối đa `NHIP_DOC`), lặp tới khi mất kết nối
/// hoặc `KetNoiCdp` bị thả (kênh gửi đóng).
fn vong_cdp(mut ws: WebSocket<TcpStream>, nhan: Receiver<String>, c: Arc<Chung>) {
    'vong: loop {
        if c.yeu_cau_dong.load(Ordering::SeqCst) {
            let _ = ws.close(None);
            let _ = ws.flush();
            break;
        }
        loop {
            match nhan.try_recv() {
                Ok(lenh) => {
                    if ws.write(Message::text(lenh)).is_err() {
                        break 'vong;
                    }
                }
                Err(TryRecvError::Empty) => break,
                Err(TryRecvError::Disconnected) => {
                    let _ = ws.close(None);
                    let _ = ws.flush();
                    break 'vong;
                }
            }
        }
        match ws.flush() {
            Ok(()) => {}
            Err(tungstenite::Error::Io(e)) if e.kind() == ErrorKind::Interrupted => {}
            Err(_) => break,
        }
        match ws.read() {
            Ok(Message::Text(t)) => {
                if let Some(tra_loi) = xu_ly_thong_diep(&c, t.as_str()) {
                    if ws.write(Message::text(tra_loi)).is_err() {
                        break;
                    }
                }
            }
            Ok(Message::Close(_)) => break,
            Ok(_) => {} // Ping/Pong/Binary: tungstenite tự trả Pong
            Err(e) if chua_co_du_lieu(&e) => {}
            Err(_) => break,
        }
    }
    c.song.store(false, Ordering::SeqCst);
    c.cho.lock().unwrap().clear(); // lệnh đang chờ nhận Disconnected → "Mất kết nối Chrome" ngay
    let _q = c.su_kien.lock().unwrap(); // giữ khoá khi báo để người đang chờ sự kiện không lỡ tín hiệu
    c.co_su_kien.notify_all();
}

/// Trả lời `Fetch.requestPaused` (bước Response) của các endpoint Zalo không mở CORS (R10): giữ mã và header, thay
/// `Access-Control-Allow-Origin`/`-Credentials` để `fetch` từ `https://chat.zalo.me` đọc được. Request lỗi mạng thì
/// thả đi như cũ. Trả (method, params).
pub fn tra_loi_tam_dung_fetch(params: &Value) -> (&'static str, Value) {
    let id = params["requestId"].clone();
    let Some(ma) = params.get("responseStatusCode").filter(|_| params.get("responseErrorReason").is_none()) else {
        return ("Fetch.continueRequest", json!({"requestId": id}));
    };
    let mut header: Vec<Value> = params["responseHeaders"]
        .as_array()
        .map(|ds| {
            ds.iter()
                .filter(|h| {
                    let ten = h["name"].as_str().unwrap_or("").to_ascii_lowercase();
                    ten != "access-control-allow-origin" && ten != "access-control-allow-credentials"
                })
                .cloned()
                .collect()
        })
        .unwrap_or_default();
    header.push(json!({"name": "Access-Control-Allow-Origin", "value": "https://chat.zalo.me"}));
    header.push(json!({"name": "Access-Control-Allow-Credentials", "value": "true"}));
    ("Fetch.continueResponse", json!({"requestId": id, "responseCode": ma, "responseHeaders": header}))
}

/// Xử lý một thông điệp từ Chrome; trả lệnh luồng đọc phải gửi ngay (nếu có).
fn xu_ly_thong_diep(c: &Chung, van_ban: &str) -> Option<String> {
    let Ok(mut v) = serde_json::from_str::<Value>(van_ban) else { return None };
    if let Some(id) = v.get("id").and_then(Value::as_u64) {
        let tx = c.cho.lock().unwrap().remove(&id)?; // trả lời muộn, lạ, hoặc của lệnh nội bộ: bỏ
        let kq = match v.get("error") {
            Some(loi) => Err(format!("{} ({})", loi["message"].as_str().unwrap_or("lỗi"), loi["code"])),
            None => Ok(v.get_mut("result").map(Value::take).unwrap_or_else(|| json!({}))),
        };
        let _ = tx.send(kq);
        return None;
    }
    let method = v.get("method").and_then(Value::as_str)?;
    if method == "Fetch.requestPaused" {
        // request đang treo chờ: trả lời ngay ở luồng đọc, không qua hàng đợi sự kiện
        let (m, p) = tra_loi_tam_dung_fetch(&v["params"]);
        let mut lenh = json!({"id": c.id_noi_bo.fetch_add(1, Ordering::Relaxed), "method": m, "params": p});
        if let Some(phien) = v.get("sessionId") {
            lenh["sessionId"] = phien.clone();
        }
        return Some(lenh.to_string());
    }
    if !giu_su_kien(method) {
        return None;
    }
    let method = method.to_owned();
    let phien = v.get("sessionId").and_then(Value::as_str).map(str::to_owned);
    let mut params = v.get_mut("params").map(Value::take).unwrap_or_else(|| json!({}));
    if method == "Network.webSocketHandshakeResponseReceived" {
        // response bắt tay mang header của request (Cookie) và Set-Cookie: chỉ giữ trạng thái
        if let Some(r) = params.get_mut("response").and_then(Value::as_object_mut) {
            r.retain(|k, _| k == "status" || k == "statusText");
        }
    }
    let mut q = c.su_kien.lock().unwrap();
    if q.len() >= HANG_DOI_TOI_DA {
        q.pop_front();
        c.bi_bo.fetch_add(1, Ordering::Relaxed);
    }
    q.push_back(SuKienCdp { phien, method, params });
    drop(q);
    c.co_su_kien.notify_all();
    None
}
