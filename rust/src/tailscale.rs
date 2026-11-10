//! Công tắc "Từ xa" (Tailscale) — port phần `tailscale_*` của app/api.py: gọi lệnh
//! `tailscale` (ẩn cửa sổ console, có hạn giờ) và dịch kết quả ra tiếng Việt. Bật = nối
//! tailnet + `tailscale serve --bg 8760`; tắt = gỡ đúng handler của tool rồi `down`.
use std::sync::LazyLock;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;

use regex::Regex;
use serde_json::{Map, Value, json};

use crate::he_thong::{ChayOpt, HeThong};
use crate::py::{self, PyLoi};

/// Cổng được chia sẻ — phải bằng `server::PORT` (test canh).
pub const CONG: u16 = 8760;

/// Gỡ ĐÚNG handler tool đặt (`serve --bg` mặc định lên HTTPS 443) — không `serve reset`,
/// vì reset xoá cả mọi chia sẻ khác người dùng tự đặt.
pub const GO_CHIA_SE: [&str; 3] = ["serve", "--https=443", "off"];

pub const TS_CHUA_CAI: &str = "Chưa cài Tailscale, hoặc lệnh `tailscale` không có trong PATH.";
pub const TS_CHUA_MO: &str = "Tailscale chưa mở — hãy mở app Tailscale rồi bật lại.";
pub const TS_CHUA_DANG_NHAP: &str = "Tailscale chưa đăng nhập — mở app Tailscale để đăng nhập.";
pub const TS_DANG_NGAT: &str = "Tailscale đang ngắt kết nối.";
pub const TS_QUA_GIO: &str = "Tailscale không phản hồi kịp — mở app Tailscale kiểm tra.";
const DANG_DONG: &str = "Product Planner đang đóng.";

static CHUA_CHAY: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(r"(?i)failed to connect to local tailscale|doesn't appear to be running|is tailscale running").unwrap()
});
static LINK: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"https://login\.tailscale\.com/\S+").unwrap());
static PROXY: LazyLock<Regex> = LazyLock::new(|| Regex::new(&format!(r":{CONG}\b")).unwrap());

/// Lỗi của một lần gọi `tailscale`.
#[derive(Debug)]
pub enum Loi {
    /// `_TsLoi`: câu đã dịch sẵn cho người dùng.
    Ts(String),
    /// `subprocess.TimeoutExpired` — kèm stdout đã đọc được.
    HetGio(String),
    /// Ngoại lệ khác lọt ra (PermissionError…) → 500 như Python.
    Py(PyLoi),
}

type Kq<T> = Result<T, Loi>;

/// `_ts_run`: `tailscale <args>` ẩn cửa sổ, có hạn giờ. (mã thoát, stdout, stderr).
pub fn ts_run(he: &dyn HeThong, args: &[&str], het_gio: Duration) -> std::io::Result<(i32, String, String, bool)> {
    let mut lenh = vec!["tailscale".to_string()];
    lenh.extend(args.iter().map(|a| a.to_string()));
    let kq = he.chay(&lenh, &ChayOpt { het_gio: Some(het_gio), an_cua_so: true, ..Default::default() })?;
    Ok((kq.ma.unwrap_or(-1), String::from_utf8_lossy(&kq.stdout).into_owned(),
        String::from_utf8_lossy(&kq.stderr).into_owned(), kq.het_gio))
}

/// `_goi`: như `ts_run` nhưng dịch lỗi hạ tầng ra câu (không có lệnh → TS_CHUA_CAI; lỗi
/// kiểu "chưa chạy" → TS_CHUA_MO). Hết giờ để người gọi tự xử.
fn goi(he: &dyn HeThong, args: &[&str], giay: u64) -> Kq<(i32, String, String)> {
    let (code, out, err, het) = match ts_run(he, args, Duration::from_secs(giay)) {
        Ok(x) => x,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Err(Loi::Ts(TS_CHUA_CAI.into())),
        Err(e) => return Err(Loi::Py(PyLoi::tu_chuoi(&crate::clone::loi_os(&e, "tailscale")))),
    };
    if het {
        return Err(Loi::HetGio(out));
    }
    if code != 0 && CHUA_CHAY.is_match(&format!("{out}{err}")) {
        return Err(Loi::Ts(TS_CHUA_MO.into()));
    }
    Ok((code, out, err))
}

/// `(err or out).strip()`.
fn loi_hoac_ra(err: &str, out: &str) -> String {
    py::strip(if err.is_empty() { out } else { err }).to_string()
}

/// Có Proxy nào trong JSON của `serve status` trỏ tới cổng của tool?
pub fn co_proxy_toi_cong(node: &Value) -> bool {
    match node {
        Value::Object(m) => m.iter().any(|(k, v)| (k == "Proxy" && v.as_str().is_some_and(|s| PROXY.is_match(s)))
            || co_proxy_toi_cong(v)),
        Value::Array(a) => a.iter().any(co_proxy_toi_cong),
        _ => false,
    }
}

/// `_trang_thai`: (BackendState, url hoặc None, đang chia sẻ cổng?).
fn trang_thai(he: &dyn HeThong, giay: u64) -> Kq<(String, Option<String>, bool)> {
    let (code, out, err) = match goi(he, &["status", "--json"], giay) {
        Err(Loi::HetGio(_)) => return Err(Loi::Ts(TS_QUA_GIO.into())),
        r => r?,
    };
    if code != 0 {
        let cau = loi_hoac_ra(&err, &out);
        return Err(Loi::Ts(if cau.is_empty() { TS_CHUA_MO.into() } else { cau }));
    }
    let d: Value = serde_json::from_str(&out).map_err(|_| Loi::Ts("Tailscale trả về trạng thái không đọc được.".into()))?;
    let Value::Object(d) = d else {
        return Err(Loi::Py(PyLoi::new("AttributeError", format!("'{}' object has no attribute 'get'", py::ten_kieu(&d)))));
    };
    let state = d.get("BackendState").and_then(Value::as_str).unwrap_or("").to_string();
    let dns = d.get("Self").and_then(|s| s.get("DNSName")).and_then(Value::as_str).unwrap_or("").trim_end_matches('.');
    let url = (!dns.is_empty()).then(|| format!("https://{dns}"));
    let mut chia_se = false;
    if state == "Running" {
        chia_se = match goi(he, &["serve", "status", "--json"], giay) {
            Ok((c2, o2, _)) => c2 == 0
                && serde_json::from_str::<Value>(if o2.is_empty() { "{}" } else { &o2 }).is_ok_and(|v| co_proxy_toi_cong(&v)),
            Err(Loi::HetGio(_)) => false,
            Err(e) => return Err(e),
        };
    }
    Ok((state, url, chia_se))
}

/// Câu cho người dùng theo BackendState (None = đang chạy).
fn ly_do(state: &str) -> Option<&'static str> {
    match state {
        "NeedsLogin" | "NeedsMachineAuth" => Some(TS_CHUA_DANG_NHAP),
        "Stopped" => Some(TS_DANG_NGAT),
        "Running" => None,
        _ => Some("Tailscale đang khởi động — đợi vài giây rồi thử lại."),
    }
}

/// `shlex.split` (POSIX): tách theo khoảng trắng, nháy đơn giữ nguyên, nháy kép và `\`.
pub fn shlex_split(s: &str) -> Result<Vec<String>, PyLoi> {
    let (mut ra, mut tu, mut co_tu) = (Vec::new(), String::new(), false);
    let mut it = s.chars().peekable();
    while let Some(c) = it.next() {
        match c {
            ' ' | '\t' | '\n' | '\r' => {
                if co_tu {
                    ra.push(std::mem::take(&mut tu));
                    co_tu = false;
                }
            }
            '\'' => {
                co_tu = true;
                loop {
                    match it.next() {
                        Some('\'') => break,
                        Some(x) => tu.push(x),
                        None => return Err(PyLoi::value("No closing quotation")),
                    }
                }
            }
            '"' => {
                co_tu = true;
                loop {
                    match it.next() {
                        Some('"') => break,
                        Some('\\') => match it.next() {
                            Some(x @ ('\\' | '"' | '$' | '`' | '\n')) => tu.push(x),
                            Some(x) => {
                                tu.push('\\');
                                tu.push(x);
                            }
                            None => return Err(PyLoi::value("No closing quotation")),
                        },
                        Some(x) => tu.push(x),
                        None => return Err(PyLoi::value("No closing quotation")),
                    }
                }
            }
            '\\' => {
                co_tu = true;
                match it.next() {
                    Some(x) => tu.push(x),
                    None => return Err(PyLoi::value("No escaped character")),
                }
            }
            x => {
                co_tu = true;
                tu.push(x);
            }
        }
    }
    if co_tu {
        ra.push(tu);
    }
    Ok(ra)
}

/// `_up`: `tailscale up`; Tailscale đòi nhắc lại mọi cờ không mặc định thì chạy lại ĐÚNG
/// dòng nó gợi ý, một lần.
fn up(he: &dyn HeThong) -> Kq<()> {
    let chay = || -> Kq<(i32, String, String)> {
        let (mut code, mut out, mut err) = goi(he, &["up"], 20)?;
        if code != 0 && format!("{out}{err}").contains("non-default flags") {
            let tat_ca = format!("{out}{err}");
            let dong: Vec<&str> = py::splitlines(&tat_ca).into_iter().map(py::strip)
                .filter(|l| l.starts_with("tailscale up")).collect();
            if let Some(cuoi) = dong.last() {
                let tach = shlex_split(cuoi).map_err(Loi::Py)?;
                let args: Vec<&str> = tach.iter().skip(1).map(String::as_str).collect();
                (code, out, err) = goi(he, &args, 20)?;
            }
        }
        Ok((code, out, err))
    };
    let (code, out, err) = match chay() {
        Err(Loi::HetGio(_)) => return Err(Loi::Ts(TS_QUA_GIO.into())),
        r => r?,
    };
    if code != 0 {
        return Err(Loi::Ts(format!("Tailscale không kết nối được: {}", loi_hoac_ra(&err, &out))));
    }
    Ok(())
}

fn loi(cau: impl Into<String>) -> Map<String, Value> {
    let mut m = Map::new();
    m.insert("error".into(), Value::String(cau.into()));
    m
}

fn m(v: Value) -> Map<String, Value> {
    match v {
        Value::Object(o) => o,
        _ => Map::new(),
    }
}

/// `tailscale_status`: {"on", "url", "problem"}.
pub fn status(he: &dyn HeThong) -> Result<Map<String, Value>, PyLoi> {
    match trang_thai(he, 5) {
        Ok((state, url, chia_se)) => {
            let on = state == "Running" && chia_se;
            Ok(m(json!({"on": on, "url": if on { url } else { None }, "problem": if on { None } else { ly_do(&state) }})))
        }
        Err(Loi::Ts(c)) => Ok(m(json!({"on": false, "url": null, "problem": c}))),
        Err(Loi::HetGio(_)) => Ok(m(json!({"on": false, "url": null, "problem": TS_QUA_GIO}))),
        Err(Loi::Py(e)) => Err(e),
    }
}

/// `tailscale_on`: nối (nếu cần) rồi chia sẻ cổng; `dang_dong` bật giữa chừng thì dừng
/// trước khi chia sẻ.
pub fn on(he: &dyn HeThong, dang_dong: &AtomicBool) -> Result<Map<String, Value>, PyLoi> {
    let chay = || -> Kq<Map<String, Value>> {
        if dang_dong.load(Ordering::SeqCst) {
            return Ok(loi(DANG_DONG));
        }
        let (state, _, _) = trang_thai(he, 5)?;
        if state == "NeedsLogin" || state == "NeedsMachineAuth" {
            // `tailscale up` lúc này TREO chờ đăng nhập — không được gọi.
            return Ok(loi(TS_CHUA_DANG_NHAP));
        }
        if state != "Running" {
            up(he)?;
        }
        if dang_dong.load(Ordering::SeqCst) {
            return Ok(loi(DANG_DONG));
        }
        let cong = CONG.to_string();
        let (code, out, err) = match goi(he, &["serve", "--bg", &cong], 20) {
            Err(Loi::HetGio(ra)) => {
                // Mạng chưa bật HTTPS: Tailscale in link bật rồi đứng chờ.
                return match LINK.find(&ra) {
                    Some(l) => Ok(loi(format!("Mạng Tailscale chưa bật HTTPS cho Serve — mở link này để bật rồi bật \
                                               lại công tắc: {}", l.as_str()))),
                    None => Err(Loi::Ts(TS_QUA_GIO.into())),
                };
            }
            r => r?,
        };
        if code != 0 {
            let tat_ca = format!("{out}{err}");
            let chi_tiet = LINK.find(&tat_ca).map(|l| l.as_str().to_string()).unwrap_or_else(|| loi_hoac_ra(&err, &out));
            return Err(Loi::Ts(format!("Không chia sẻ được cổng {CONG}: {chi_tiet}")));
        }
        let (state, url, chia_se) = trang_thai(he, 5)?;
        if state == "Running" && chia_se {
            return Ok(m(json!({"on": true, "url": url})));
        }
        Ok(loi(ly_do(&state).map(String::from).unwrap_or_else(|| format!("Tailscale chưa chia sẻ được cổng {CONG}."))))
    };
    match chay() {
        Ok(v) => Ok(v),
        Err(Loi::Ts(c)) => Ok(loi(c)),
        Err(Loi::HetGio(_)) => Ok(loi(TS_QUA_GIO)),
        Err(Loi::Py(e)) => Err(e),
    }
}

/// `tailscale_off`: đang chia sẻ thì gỡ đúng handler của tool, rồi ngắt.
pub fn off(he: &dyn HeThong) -> Result<Map<String, Value>, PyLoi> {
    let chay = || -> Kq<Map<String, Value>> {
        let (_, _, chia_se) = trang_thai(he, 5)?;
        if chia_se {
            let (code, out, err) = goi(he, &GO_CHIA_SE, 10)?;
            if code != 0 {
                // Gỡ hỏng mà vẫn ngắt thì lần sau bật Tailscale ở khay, tool tự bị chia sẻ lại.
                return Ok(loi(format!("Không gỡ được chia sẻ: {}", loi_hoac_ra(&err, &out))));
            }
        }
        let (code, out, err) = goi(he, &["down"], 10)?;
        if code != 0 {
            return Ok(loi(format!("Không ngắt được Tailscale: {}", loi_hoac_ra(&err, &out))));
        }
        Ok(m(json!({"on": false})))
    };
    match chay() {
        Ok(v) => Ok(v),
        Err(Loi::Ts(c)) => Ok(loi(c)),
        Err(Loi::HetGio(_)) => Ok(loi(TS_QUA_GIO)),
        Err(Loi::Py(e)) => Err(e),
    }
}

/// `tailscale_close`: cửa sổ đã đóng — đang chia sẻ thì gỡ + ngắt. Đang thoát nên mọi lỗi
/// nuốt im; bật `dang_dong` để lệnh bật đang chạy dở dừng trước khi chia sẻ (desktop gọi cả
/// trước lẫn sau khi dừng server).
pub fn close(he: &dyn HeThong, dang_dong: &AtomicBool) {
    dang_dong.store(true, Ordering::SeqCst);
    if let Ok((state, _, true)) = trang_thai(he, 5)
        && state == "Running"
    {
        // Gỡ ném lỗi thì dừng luôn (như `except Exception: pass` bọc cả hai lệnh).
        if goi(he, &GO_CHIA_SE, 5).is_ok() {
            let _ = goi(he, &["down"], 5);
        }
    }
}
