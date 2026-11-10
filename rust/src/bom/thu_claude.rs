//! Thử `claude -p` trên máy thật với bộ cờ của khung BOM — port `scripts/thu_claude_bom.py`
//! (lệnh `ProductPlanner thu-claude-bom [--nhanh]`).
//!
//! Không đụng data/, DB hay file Excel nào. In ra màn hình và ghi thêm vào
//! `outputs/thu_claude_bom-<thời điểm>.txt` để dán lại. Mỗi lần thử: một thư mục tạm, một máy
//! chủ MCP giả (chính exe này: `thu-claude-bom --mcp-gia <file dấu>`) có đúng một công cụ `ping`.
//! Đạt = cả bốn điều đúng: thoát 0, structured_output đúng khuôn, Claude đã gọi được ping (máy
//! chủ giả ghi dấu vào file), không lỗi đăng nhập.
use std::io::{BufRead, Write};
use std::path::{Path, PathBuf};
use std::time::{Duration, Instant};

use serde_json::{Map, Value, json};

use super::claude::{EFFORTS, MODELS};
use crate::he_thong::{ChayOpt, HeThong};
use crate::py;

/// Lời yêu cầu ngắn đi trên dòng lệnh, dữ liệu dài đi qua stdin — đúng cách app gọi.
const PROMPT: &str = "Làm theo yêu cầu trong dữ liệu stdin.";
const STDIN: &str = "Yêu cầu: gọi công cụ ping rồi trả về {\"pong\": true} nếu nó trả lời pong.";
const LOI_DAN: &str = "Bạn là bộ kiểm tra. Gọi đúng một lần công cụ mcp__pp__ping rồi trả về kết quả theo khuôn JSON được yêu cầu. \
                       Không làm gì khác.";
const GIO: u64 = 180;

fn khuon() -> Value {
    json!({"type": "object", "properties": {"pong": {"type": "boolean"}}, "required": ["pong"], "additionalProperties": false})
}

// --- máy chủ MCP giả ------------------------------------------------------------------------------

/// JSON-RPC 2.0 theo dòng trên stdio — đủ cho initialize / tools/list / tools/call; gọi `ping`
/// thì ghi dấu vào `dau`. Dòng không phải JSON → dừng (mã 1) như Python ném lỗi.
pub fn mcp_gia(dau: &Path, vao: &mut dyn BufRead, ra: &mut dyn Write) -> i32 {
    let gui = |ra: &mut dyn Write, obj: Value| {
        let _ = writeln!(ra, "{}", py::json_dumps_ascii(&obj));
        let _ = ra.flush();
    };
    for dong in vao.lines() {
        let Ok(dong) = dong else { return 1 };
        let dong = py::strip(&dong);
        if dong.is_empty() {
            continue;
        }
        let Ok(Value::Object(msg)) = serde_json::from_str::<Value>(dong) else { return 1 };
        let mid = msg.get("id").cloned().unwrap_or(Value::Null);
        match msg.get("method").and_then(Value::as_str) {
            Some("initialize") => {
                let pv = msg.get("params").and_then(|p| p.get("protocolVersion")).cloned().unwrap_or(json!("2025-06-18"));
                gui(ra, json!({"jsonrpc": "2.0", "id": mid, "result": {
                    "protocolVersion": pv, "capabilities": {"tools": {}}, "serverInfo": {"name": "pp", "version": "0"}}}));
            }
            Some("tools/list") => gui(ra, json!({"jsonrpc": "2.0", "id": mid, "result": {"tools": [{
                "name": "ping", "description": "Trả về pong.", "inputSchema": {"type": "object", "properties": {}}}]}})),
            Some("tools/call") => {
                let _ = std::fs::write(dau, "ping");
                gui(ra, json!({"jsonrpc": "2.0", "id": mid, "result": {"content": [{"type": "text", "text": "{\"pong\": true}"}]}}));
            }
            _ if !mid.is_null() => gui(ra, json!({"jsonrpc": "2.0", "id": mid, "result": {}})), // ping, resources/list…
            _ => {}
        }
    }
    0
}

// --- chạy thử -------------------------------------------------------------------------------------

/// `tim_claude` của script: `claude` trong PATH, không thì `%USERPROFILE%\.local\bin\claude.exe`.
fn tim_claude(he: &dyn HeThong) -> Option<String> {
    if let Some(p) = he.tim_lenh("claude") {
        return Some(p.to_string_lossy().into_owned());
    }
    let nha = he.bien("USERPROFILE").or_else(|| he.bien("HOME"))?;
    let goc = Path::new(&nha).join(".local").join("bin").join("claude.exe");
    goc.exists().then(|| goc.to_string_lossy().into_owned())
}

/// Một lệnh: (mã thoát — None khi quá giờ, stdout, stderr, giây).
fn chay(he: &dyn HeThong, cmd: &[String], stdin: Option<&str>, het_gio: u64, cwd: Option<&Path>)
        -> std::io::Result<(Option<i32>, String, String, f64)> {
    let bd = Instant::now();
    let opt = ChayOpt { het_gio: Some(Duration::from_secs(het_gio)), an_cua_so: true, stdin: stdin.map(|s| s.as_bytes().to_vec()),
                        cwd: cwd.map(Path::to_path_buf), ..Default::default() };
    let r = he.chay(cmd, &opt)?;
    let giay = bd.elapsed().as_secs_f64();
    if r.het_gio {
        return Ok((None, String::new(), format!("quá {het_gio}s"), giay));
    }
    Ok((r.ma, String::from_utf8_lossy(&r.stdout).into_owned(), String::from_utf8_lossy(&r.stderr).into_owned(), giay))
}

fn dau_chu(s: &str, n: usize) -> String {
    s.chars().take(n).collect()
}

fn so_ma(ma: Option<i32>) -> Value {
    ma.map_or(Value::Null, |m| json!(m))
}

/// `mot_lan`: một lần `claude -p` trong thư mục tạm riêng.
fn mot_lan(he: &dyn HeThong, exe: &str, claude: &str, model: &str, effort: &str, restricted: bool)
           -> std::io::Result<Map<String, Value>> {
    let tmp = crate::clone::mkdtemp("thu_bom_")?;
    let kq = (|| -> std::io::Result<Map<String, Value>> {
        let dau = tmp.join("da_goi_ping.txt");
        let mcp = json!({"mcpServers": {"pp": {"command": exe,
                                               "args": ["thu-claude-bom", "--mcp-gia", dau.to_string_lossy()]}}});
        std::fs::write(tmp.join("mcp.json"), py::json_dumps_ascii(&mcp))?;
        std::fs::write(tmp.join("loi_dan.md"), LOI_DAN)?;
        let p = |x: &Path| x.to_string_lossy().into_owned();
        let mut cmd: Vec<String> = vec![claude.into(), "-p".into(), PROMPT.into(), "--output-format".into(), "json".into(),
                                        "--json-schema".into(), py::json_dumps_ascii(&khuon())];
        if restricted {
            cmd.push("--restricted".into());
        }
        for x in ["--tools", "Read", "--strict-mcp-config", "--mcp-config", &p(&tmp.join("mcp.json")), "--allowedTools",
                  "Read(./**),mcp__pp__*", "--permission-mode", "dontAsk", "--permission-prompts", "none",
                  "--system-prompt-file", &p(&tmp.join("loi_dan.md")), "--model", model, "--effort", effort, "--max-turns",
                  "6", "--no-session-persistence", "--disable-slash-commands"] {
            cmd.push(x.to_string());
        }
        let (ma, out, err, giay) = chay(he, &cmd, Some(STDIN), GIO, Some(&tmp))?;
        let mut kq = Map::new();
        kq.insert("model".into(), json!(model));
        kq.insert("effort".into(), json!(effort));
        kq.insert("restricted".into(), json!(restricted));
        kq.insert("thoat".into(), so_ma(ma));
        kq.insert("giay".into(), py::so_thuc(py::round_n(giay, 1)));
        kq.insert("goi_ping".into(), json!(dau.exists()));
        match serde_json::from_str::<Value>(&out) {
            Ok(j) => {
                let g = |k: &str| j.get(k).cloned().unwrap_or(Value::Null);
                kq.insert("structured_output".into(), g("structured_output"));
                kq.insert("is_error".into(), g("is_error"));
                kq.insert("cost_usd".into(), g("total_cost_usd"));
                if crate::search::la_truthy(&g("is_error")) || ma.is_some_and(|m| m != 0) {
                    let loi = py::hoac(&g("result"), &py::hoac(&g("error"), &json!("")).clone()).clone();
                    kq.insert("loi".into(), json!(dau_chu(&py::str_json(&loi), 300)));
                }
            }
            Err(_) => {
                let s = if !out.is_empty() { &out } else { &err };
                kq.insert("loi".into(), json!(dau_chu(py::strip(s), 300)));
            }
        }
        if !py::strip(&err).is_empty() && !kq.contains_key("loi") {
            kq.insert("stderr".into(), json!(dau_chu(py::strip(&err), 200)));
        }
        let dat = ma == Some(0) && kq.get("structured_output") == Some(&json!({"pong": true}))
            && dau.exists() && !kq.get("is_error").is_some_and(crate::search::la_truthy);
        kq.insert("dat".into(), json!(dat));
        Ok(kq)
    })();
    let _ = std::fs::remove_dir_all(&tmp);
    kq
}

/// `{json.dumps(x, ensure_ascii=False)}` của một giá trị có thể thiếu.
fn json_hoac_none(v: Option<&Value>) -> String {
    py::json_dumps(v.unwrap_or(&Value::Null))
}

fn dong_kq(kq: &Map<String, Value>, nhan: &str) -> String {
    let co_loi = kq.get("loi").filter(|l| crate::search::la_truthy(l));
    format!("{} {nhan}thoát={} {:>5}s ping={} out={}{}", if kq["dat"] == true { "ĐẠT " } else { "HỎNG" },
            py::str_json(&kq["thoat"]), py::str_json(&kq["giay"]), if kq["goi_ping"] == true { "có" } else { "không" },
            json_hoac_none(kq.get("structured_output")), co_loi.map_or(String::new(), |l| format!("  LỖI: {}", py::str_json(l))))
}

/// `main()` của script: in từng dòng ra `ra`, ghi bản sao vào `out_dir`. → mã thoát.
pub fn chay_thu(he: &dyn HeThong, nhanh: bool, out_dir: &Path, ra: &mut dyn Write) -> i32 {
    let exe = std::env::current_exe().map(|p| p.to_string_lossy().into_owned()).unwrap_or_else(|_| "ProductPlanner".into());
    let mut dong: Vec<String> = Vec::new();
    let mut in_ra = |ra: &mut dyn Write, s: String| {
        let _ = writeln!(ra, "{s}");
        let _ = ra.flush();
        dong.push(s);
    };
    in_ra(ra, format!("ProductPlanner: {}  ({exe})", env!("CARGO_PKG_VERSION")));
    let Some(claude) = tim_claude(he) else {
        in_ra(ra, "KHÔNG TÌM THẤY lệnh `claude` (PATH lẫn %USERPROFILE%\\.local\\bin). Dừng.".into());
        return 1;
    };
    in_ra(ra, format!("claude: {claude}"));
    let mut buoc = || -> std::io::Result<Vec<Map<String, Value>>> {
        let (ma, out, err, _) = chay(he, &[claude.clone(), "--version".into()], None, 30, None)?;
        in_ra(ra, format!("--version: thoát {} · {}", py::str_json(&so_ma(ma)), py::strip(if out.is_empty() { &err } else { &out })));
        let (ma, out, err, _) = chay(he, &[claude.clone(), "auth".into(), "status".into()], None, 30, None)?;
        in_ra(ra, format!("auth status: thoát {} · {}", py::str_json(&so_ma(ma)),
                          dau_chu(py::strip(if out.is_empty() { &err } else { &out }), 300)));
        in_ra(ra, String::new());
        let lan: Vec<(&str, &str)> = if nhanh {
            vec![("sonnet", "medium")]
        } else {
            MODELS.iter().flat_map(|m| EFFORTS.iter().map(move |e| (*m, *e))).collect()
        };
        let mut ket = Vec::new();
        for (m, e) in lan {
            let kq = mot_lan(he, &exe, &claude, m, e, true)?;
            in_ra(ra, dong_kq(&kq, &format!("{m:<7} {e:<7} ")));
            ket.push(kq);
        }
        if ket[0]["dat"] != true {
            in_ra(ra, String::new());
            in_ra(ra, "Lần đầu hỏng — thử lại sonnet/medium KHÔNG có --restricted để khoanh lỗi:".into());
            let kq = mot_lan(he, &exe, &claude, "sonnet", "medium", false)?;
            let co_loi = kq.get("loi").filter(|l| crate::search::la_truthy(l));
            in_ra(ra, format!("{} sonnet  medium  (không restricted) thoát={} ping={}{}",
                              if kq["dat"] == true { "ĐẠT " } else { "HỎNG" }, py::str_json(&kq["thoat"]),
                              if kq["goi_ping"] == true { "có" } else { "không" },
                              co_loi.map_or(String::new(), |l| format!("  LỖI: {}", py::str_json(l)))));
            ket.push(kq);
        }
        Ok(ket)
    };
    let ket = match buoc() {
        Ok(k) => k,
        Err(e) => {
            let _ = writeln!(ra, "Lỗi: {e}");
            return 1;
        }
    };
    in_ra(ra, String::new());
    in_ra(ra, "JSON (dán lại toàn bộ khối này):".into());
    in_ra(ra, py::json_dumps(&Value::Array(ket.into_iter().map(Value::Object).collect())));
    if std::fs::create_dir_all(out_dir).is_err() {
        return 0;
    }
    let f: PathBuf = out_dir.join(format!("thu_claude_bom-{}.txt", he.bay_gio().format("%Y%m%d-%H%M%S")));
    if std::fs::write(&f, dong.join("\n")).is_ok() {
        let _ = writeln!(ra, "\nĐã ghi: {}", f.display());
    }
    0
}
