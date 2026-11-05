//! Gọi Claude Code CLI (`claude -p`) ẩn cho khung BOM — port `app/bom/claude.py`.
//!
//! Bộ cờ khoá chặt (spec mục *Lệnh gọi*): không đọc setting/hook/plugin của người dùng
//! (--restricted), chỉ có Read + bộ công cụ tra cứu của app, không bao giờ chờ duyệt quyền,
//! kết quả ép theo khuôn JSON. Dữ liệu đi qua stdin. Đăng nhập: gói Claude của người dùng —
//! không dùng --bare (cờ đó đòi API key).
use std::path::{Path, PathBuf};
use std::sync::atomic::AtomicBool;
use std::time::Duration;

use serde_json::{Map, Value, json};

use crate::he_thong::{ChayOpt, HeThong};
use crate::py::re_py::Re;
use crate::py::{self, PyLoi};
use crate::search::la_truthy;

pub const PHIEN_BAN_TOI_THIEU: (u32, u32, u32) = (2, 1, 259);
pub const MODELS: [&str; 3] = ["haiku", "sonnet", "opus"];
pub const EFFORTS: [&str; 5] = ["low", "medium", "high", "xhigh", "max"];
pub const MAX_TURNS: u32 = 30;
pub const TIEU_DE: &str = "Làm theo lời dặn hệ thống với dữ liệu ở stdin.";

/// `EFFORT_HOP_LE[model]`: các mức effort model nhận (hiện mọi model nhận mọi mức — cập nhật
/// theo `thu-claude-bom`). Model lạ → None.
pub fn effort_hop_le(model: &str) -> Option<&'static [&'static str]> {
    MODELS.contains(&model).then_some(&EFFORTS[..])
}

/// `ClaudeLoi`: `ma` = chua_cai · ban_cu · chua_dang_nhap · het_gio · huy · sai_khuon · loi.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ClaudeLoi {
    pub ma: &'static str,
    pub chu: String,
}

impl ClaudeLoi {
    fn moi(ma: &'static str, chu: impl Into<String>) -> ClaudeLoi {
        ClaudeLoi { ma, chu: chu.into() }
    }
}

impl std::fmt::Display for ClaudeLoi {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(&self.chu)
    }
}

/// Lỗi của `chay`: ClaudeLoi, hoặc một ngoại lệ Python khác (OSError khi tạo thư mục,
/// AttributeError khi JSON trả về không phải dict…) — chay.py xử lý hai loại khác nhau.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum LoiChay {
    Claude(ClaudeLoi),
    Py(PyLoi),
}

impl From<ClaudeLoi> for LoiChay {
    fn from(e: ClaudeLoi) -> LoiChay {
        LoiChay::Claude(e)
    }
}

impl From<PyLoi> for LoiChay {
    fn from(e: PyLoi) -> LoiChay {
        LoiChay::Py(e)
    }
}

/// `str(exc)` của OSError do subprocess ném: POSIX "[Errno N] … : 'lệnh'", Windows
/// "[WinError N] …" (CreateProcess không kèm tên file).
pub fn loi_tien_trinh(e: &std::io::Error, lenh0: &str) -> String {
    let s = crate::clone::loi_os(e, lenh0);
    let s = s.split_once(": ").map_or(s.as_str(), |(_, c)| c).to_string();
    if cfg!(windows) && s.starts_with("[WinError") {
        let duoi = format!(": {}", py::repr_str(lenh0));
        return s.strip_suffix(&duoi).unwrap_or(&s).to_string();
    }
    s
}

/// Lệnh claude: `PP_CLAUDE` (JSON, cho test), `shutil.which("claude")`, rồi
/// `%USERPROFILE%\.local\bin\claude.exe` (bản cài native).
pub fn tim_claude(he: &dyn HeThong) -> Option<Vec<String>> {
    if let Some(gia) = he.bien("PP_CLAUDE").filter(|s| !s.is_empty()) {
        let v: Value = serde_json::from_str(&gia).ok()?;
        return v.as_array().map(|a| a.iter().map(py::str_json).collect());
    }
    if let Some(p) = he.tim_lenh("claude") {
        return Some(vec![py::path_str(&p.to_string_lossy())]);
    }
    let nha = he.bien("USERPROFILE").or_else(|| he.bien("HOME")).unwrap_or_default();
    let goc = PathBuf::from(nha).join(".local").join("bin").join("claude.exe");
    goc.exists().then(|| vec![py::path_str(&goc.to_string_lossy())])
}

fn co_an(het_gio: Option<Duration>) -> ChayOpt {
    ChayOpt { het_gio, an_cua_so: true, nhom_rieng: true, ..Default::default() }
}

/// `subprocess.run(text=True)`: giải UTF-8 (thay ký tự hỏng) và đổi \r\n, \r thành \n.
fn chu_run(b: &[u8]) -> String {
    String::from_utf8_lossy(b).replace("\r\n", "\n").replace('\r', "\n")
}

enum Ngan {
    Xong(Option<i32>, String, String),
    HetGio,
}

/// `_chay_ngan`: lệnh ngắn, ẩn cửa sổ; không chạy được → ClaudeLoi("chua_cai").
fn chay_ngan(he: &dyn HeThong, cmd: &[String], het_gio: Duration) -> Result<Ngan, ClaudeLoi> {
    let r = he.chay(cmd, &co_an(Some(het_gio)))
        .map_err(|e| ClaudeLoi::moi("chua_cai", format!("Không chạy được Claude Code: {}", loi_tien_trinh(&e, &cmd[0]))))?;
    if r.het_gio {
        return Ok(Ngan::HetGio);
    }
    Ok(Ngan::Xong(r.ma, chu_run(&r.stdout), chu_run(&r.stderr)))
}

fn trang_thai(tt: &str, pb: Option<&str>, chi_tiet: impl Into<String>) -> Map<String, Value> {
    let mut m = Map::new();
    m.insert("trang_thai".into(), json!(tt));
    m.insert("phien_ban".into(), json!(pb));
    m.insert("chi_tiet".into(), json!(chi_tiet.into()));
    m
}

/// `bom_check`: Claude Code đã cài, đủ mới, đã đăng nhập chưa.
pub fn kiem_tra(he: &dyn HeThong, het_gio: Duration) -> Map<String, Value> {
    static RE_PB: std::sync::LazyLock<Re> = std::sync::LazyLock::new(|| Re::moi(r"(\d+)\.(\d+)\.(\d+)", 0).expect("regex"));
    let Some(cmd) = tim_claude(he) else {
        return trang_thai("chua_cai", None, "Không tìm thấy lệnh claude. Cài Claude Code rồi chạy `claude auth login`.");
    };
    let them = |x: &[&str]| -> Vec<String> { cmd.iter().cloned().chain(x.iter().map(|s| s.to_string())).collect() };
    let khong_tra_loi = || trang_thai("chua_cai", None, "Claude Code không trả lời");
    let (out, err) = match chay_ngan(he, &them(&["--version"]), het_gio) {
        Err(e) => return trang_thai("chua_cai", None, e.chu),
        Ok(Ngan::HetGio) => return khong_tra_loi(),
        Ok(Ngan::Xong(_, o, e)) => (o, e),
    };
    let nguon = if out.is_empty() { &err } else { &out };
    let Some(m) = RE_PB.search(nguon) else {
        return trang_thai("chua_cai", None, py::strip(nguon).chars().take(200).collect::<String>());
    };
    let pb = m.group(0).unwrap_or_default();
    let so = |i: usize| -> u32 {
        m.group(i).unwrap_or_default().chars().fold(0u32, |a, c| a.saturating_mul(10).saturating_add(py::thap_phan(c).unwrap_or(0)))
    };
    if (so(1), so(2), so(3)) < PHIEN_BAN_TOI_THIEU {
        let (a, b, c) = PHIEN_BAN_TOI_THIEU;
        return trang_thai("ban_cu", Some(&pb), format!("Cần Claude Code ≥ {a}.{b}.{c}, máy đang có {pb}. Chạy `claude update`."));
    }
    let (ma, out) = match chay_ngan(he, &them(&["auth", "status"]), het_gio) {
        Err(e) => return trang_thai("chua_cai", None, e.chu),
        Ok(Ngan::HetGio) => return khong_tra_loi(),
        Ok(Ngan::Xong(ma, o, _)) => (ma, o),
    };
    let dang_nhap = ma == Some(0)
        && match serde_json::from_str::<Value>(&out) {
            Ok(Value::Object(j)) => j.get("loggedIn").is_none_or(la_truthy),
            _ => true,
        };
    if !dang_nhap {
        return trang_thai("chua_dang_nhap", Some(&pb), "Claude Code chưa đăng nhập. Mở terminal, chạy `claude auth login`.");
    }
    trang_thai("san_sang", Some(&pb), format!("Claude Code {pb}"))
}

/// Nút "Đăng nhập Claude": mở một cửa sổ dòng lệnh mới chạy `claude auth login` — lệnh này
/// cần terminal thật (in link, mở trình duyệt, chờ người dùng), không chạy ẩn được. `cmd /k`
/// giữ cửa sổ lại sau khi xong. Lệnh cố định, không nhận gì từ request; không chờ tiến trình.
pub fn mo_dang_nhap(he: &dyn HeThong) -> Map<String, Value> {
    let mut m = Map::new();
    let Some(cmd) = tim_claude(he) else {
        m.insert("error".into(), json!("Không tìm thấy lệnh claude. Cài Claude Code trước rồi đăng nhập."));
        return m;
    };
    if !he.la_windows() {
        m.insert("error".into(), json!("Chỉ mở được cửa sổ đăng nhập trên Windows — mở terminal, chạy `claude auth login`."));
        return m;
    }
    let lenh: Vec<String> = ["cmd.exe", "/k"].iter().map(|s| s.to_string()).chain(cmd).chain(["auth".into(), "login".into()]).collect();
    match he.mo_console_moi(&lenh) {
        Ok(()) => {
            m.insert("ok".into(), json!(true));
        }
        Err(e) => {
            m.insert("error".into(), json!(format!("Không mở được cửa sổ đăng nhập: {}", loi_tien_trinh(&e, &lenh[0]))));
        }
    }
    m
}

/// `_dich`: chữ lỗi của Claude → ClaudeLoi dễ hiểu.
fn dich(chu: &str) -> ClaudeLoi {
    let t = py::strip(chu);
    let th = py::lower(t);
    let dau = |n: usize| -> String { t.chars().take(n).collect() };
    if ["login", "log in", "api key", "authenticat", "not logged"].iter().any(|x| th.contains(x)) {
        return ClaudeLoi::moi("chua_dang_nhap", "Claude Code chưa đăng nhập hoặc phiên đã hết: chạy `claude auth login`.");
    }
    if th.contains("effort") {
        return ClaudeLoi::moi("loi", format!("Model không nhận mức effort đã chọn — hãy hạ effort. ({})", dau(200)));
    }
    if ["rate limit", "usage limit", "limit reached", "quota"].iter().any(|x| th.contains(x)) {
        return ClaudeLoi::moi("loi", format!("Hết hạn mức Claude: {}", dau(200)));
    }
    let t300 = dau(300);
    ClaudeLoi::moi("loi", format!("Claude báo lỗi: {}", if t300.is_empty() { "không rõ".to_string() } else { t300 }))
}

/// Tham số một lần gọi `claude -p`.
pub struct GoiClaude<'a> {
    pub prompt: &'a str,
    pub thu_muc: &'a Path,
    pub khuon: &'a Value,
    pub loi_dan: &'a Path,
    /// Lệnh chạy máy chủ MCP `pp` (bản Rust: `[<exe>, "mcp-tra", "--db", …, "--bom-db", …]`).
    pub mcp_cmd: &'a [String],
    pub model: &'a str,
    pub effort: &'a str,
    /// Giây (cho câu "Claude chạy quá N giây").
    pub het_gio: f64,
    pub huy: &'a AtomicBool,
    pub mcp_env: Option<&'a Map<String, Value>>,
}

/// Chạy `claude -p` với bộ cờ khoá chặt; stdin = prompt. → {"ket_qua": structured_output,
/// "cost_usd": total_cost_usd}. Huỷ / hết giờ → giết cả cây tiến trình.
pub fn chay(he: &dyn HeThong, g: &GoiClaude) -> Result<Value, LoiChay> {
    if !effort_hop_le(g.model).is_some_and(|e| e.contains(&g.effort)) {
        return Err(ClaudeLoi::moi("loi", format!("Model {} không nhận effort {}", py::repr_str(g.model), py::repr_str(g.effort))).into());
    }
    let Some(cmd) = tim_claude(he) else { return Err(ClaudeLoi::moi("chua_cai", "Không tìm thấy lệnh claude").into()) };
    std::fs::create_dir_all(g.thu_muc).map_err(|e| PyLoi::tu_chuoi(&crate::clone::loi_os(&e, &g.thu_muc.to_string_lossy())))?;
    let mut pp = Map::new();
    pp.insert("command".into(), json!(g.mcp_cmd.first().cloned().unwrap_or_default()));
    pp.insert("args".into(), json!(g.mcp_cmd.iter().skip(1).collect::<Vec<_>>()));
    if let Some(env) = g.mcp_env.filter(|e| !e.is_empty()) {
        pp.insert("env".into(), Value::Object(env.clone()));
    }
    let mcp = g.thu_muc.join("mcp.json");
    let noi_dung = py::json_dumps_ascii(&json!({"mcpServers": {"pp": pp}}));
    std::fs::write(&mcp, noi_dung).map_err(|e| PyLoi::tu_chuoi(&crate::clone::loi_os(&e, &mcp.to_string_lossy())))?;
    let p = |x: &Path| py::path_str(&x.to_string_lossy());
    let co: Vec<String> = [
        "-p", TIEU_DE, "--output-format", "json", "--json-schema", &py::json_dumps(g.khuon),
        "--restricted", "--tools", "Read",
        "--strict-mcp-config", "--mcp-config", &p(&mcp),
        "--allowedTools", "Read(./**),mcp__pp__*",
        "--permission-mode", "dontAsk", "--permission-prompts", "none",
        "--system-prompt-file", &p(g.loi_dan),
        "--model", g.model, "--effort", g.effort, "--max-turns", &MAX_TURNS.to_string(),
        "--no-session-persistence", "--disable-slash-commands",
    ].iter().map(|s| s.to_string()).collect();
    let lenh: Vec<String> = cmd.into_iter().chain(co).collect();
    let opt = ChayOpt { stdin: Some(g.prompt.as_bytes().to_vec()), cwd: Some(g.thu_muc.to_path_buf()), ..co_an(None) };
    let mut tt = he.mo(&lenh, &opt)
        .map_err(|e| ClaudeLoi::moi("chua_cai", format!("Không chạy được Claude Code: {}", loi_tien_trinh(&e, &lenh[0]))))?;
    let kq = tt.cho_xong(Duration::from_secs_f64(g.het_gio.max(0.0)), g.huy)
        .map_err(|e| PyLoi::tu_chuoi(&crate::clone::loi_os(&e, &lenh[0])))?;
    if kq.ma.is_none() && kq.het_gio {
        return Err(ClaudeLoi::moi("het_gio", format!("Claude chạy quá {} giây", py::fmt_g(g.het_gio, 6))).into());
    }
    if kq.ma.is_none() && g.huy.load(std::sync::atomic::Ordering::SeqCst) {
        return Err(ClaudeLoi::moi("huy", "Đã huỷ").into());
    }
    // chết vì tín hiệu (không do mình giết) = returncode âm của Python
    let ma = kq.ma.unwrap_or(-1);
    let (out, err) = (String::from_utf8_lossy(&kq.stdout).into_owned(), String::from_utf8_lossy(&kq.stderr).into_owned());
    let j: Value = match serde_json::from_str(&out) {
        Ok(j) => j,
        Err(_) => {
            if ma != 0 {
                return Err(dich(if err.is_empty() { &out } else { &err }).into());
            }
            return Err(ClaudeLoi::moi("sai_khuon", "Claude trả về không phải JSON").into());
        }
    };
    let Value::Object(j) = j else {
        return Err(PyLoi::new("AttributeError", format!("'{}' object has no attribute 'get'", py::ten_kieu(&j))).into());
    };
    if ma != 0 || j.get("is_error").is_some_and(la_truthy) {
        let r = j.get("result").filter(|v| la_truthy(v)).map(py::str_json)
            .unwrap_or_else(|| if err.is_empty() { out.clone() } else { err.clone() });
        return Err(dich(&r).into());
    }
    match j.get("structured_output") {
        Some(so @ Value::Object(_)) => {
            Ok(json!({"ket_qua": so, "cost_usd": j.get("total_cost_usd").cloned().unwrap_or(Value::Null)}))
        }
        _ => Err(ClaudeLoi::moi("sai_khuon", "Claude không trả đúng khuôn").into()),
    }
}
