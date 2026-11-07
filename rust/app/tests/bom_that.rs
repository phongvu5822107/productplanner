//! Khung BOM trên DỮ LIỆU THẬT — port tests/test_bom_that.py (tự bỏ qua khi thiếu data/, như
//! Python: data/ chỉ có trên máy người dùng) — và lệnh `thu-claude-bom` (= scripts/thu_claude_bom.py)
//! chạy với `HeThongGia` thay cho claude thật.
mod common;

use std::io::Cursor;
use std::path::{Path, PathBuf};

use common::{HeThongGia, LanGoi};
use productplanner::bom::{that, thu_claude};
use productplanner::he_thong::KetQuaLenh;
use serde_json::{Value, json};

fn goc() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../..")
}

fn db() -> PathBuf {
    goc().join("data/productplanner.db")
}

fn mau() -> PathBuf {
    goc().join("data/bom_mau")
}

/// `can(...)`: thiếu dữ liệu thật → bỏ qua (in lý do), không báo lỗi.
fn kiem(ten: &str, kq: that::KetQua) {
    match kq {
        None => eprintln!("bỏ qua {ten}: thiếu dữ liệu thật (data/)"),
        Some(r) => r.unwrap_or_else(|e| panic!("{ten}: {e}")),
    }
}

// --- TestDocThat / TestKhopThat -----------------------------------------------------------------------

#[test]
fn test_doc_testbaogia_that() {
    kiem("testbaogia", that::doc_testbaogia(&mau()));
}

#[test]
fn test_doc_chint_that() {
    kiem("chint", that::doc_chint(&mau()));
}

#[test]
fn test_chint_khop_23_tren_23() {
    kiem("khớp chint", that::khop_chint(&db(), &mau()));
}

#[test]
fn test_testbaogia_bang_moc() {
    kiem("mốc testbaogia", that::testbaogia_moc(&db(), &mau()));
}

/// Thiếu dữ liệu → BỎ QUA cả bốn, mã 0 (lệnh `thu-bom-that` trên máy không có data/).
#[test]
fn thu_bom_that_thieu_du_lieu_thi_bo_qua() {
    let t = tempfile::tempdir().unwrap();
    let mut ra = Vec::new();
    assert_eq!(that::chay(&t.path().join("p.db"), &t.path().join("bom_mau"), &mut ra), 0);
    let s = String::from_utf8(ra).unwrap();
    assert_eq!(s.lines().filter(|l| l.starts_with("BỎ QUA")).count(), 4, "{s}");
}

// --- thu-claude-bom ------------------------------------------------------------------------------------

const KHUON: &str = r#"{"type": "object", "properties": {"pong": {"type": "boolean"}}, "required": ["pong"], "additionalProperties": false}"#;

/// Claude giả: --version / auth status như bản thật; `-p` trả {"pong": true}, `ping` = máy chủ MCP
/// giả đã được gọi (ghi dấu vào file trong mcp.json, như Claude gọi công cụ thật).
fn he_gia(ping: bool) -> HeThongGia {
    let he = HeThongGia::moi();
    he.lenh.lock().unwrap().insert("claude".into(), PathBuf::from("/gia/claude"));
    he.dat_tra_loi(move |l, _| {
        let out = match l.get(1).map(String::as_str) {
            Some("--version") => "2.1.300 (Claude Code)\n".to_string(),
            Some("auth") => r#"{"loggedIn": true, "authMethod": "claude.ai"}"#.to_string(),
            _ => {
                let i = l.iter().position(|x| x == "--mcp-config").unwrap();
                let cfg: Value = serde_json::from_str(&std::fs::read_to_string(&l[i + 1]).unwrap()).unwrap();
                if ping {
                    std::fs::write(cfg["mcpServers"]["pp"]["args"][2].as_str().unwrap(), "ping").unwrap();
                }
                r#"{"type": "result", "is_error": false, "total_cost_usd": 0.01, "structured_output": {"pong": true}}"#.to_string()
            }
        };
        Ok(KetQuaLenh { ma: Some(0), stdout: out.into_bytes(), ..Default::default() })
    });
    he
}

/// Các lần `claude -p` (theo thứ tự) và tuỳ chọn chạy của chúng.
fn lan_p(he: &HeThongGia) -> Vec<(Vec<String>, common::ChayOptGhi)> {
    he.da_goi().into_iter().filter_map(|g| match g {
        LanGoi::Chay(l, o) if l.get(1).is_some_and(|x| x == "-p") => Some((l, o)),
        _ => None,
    }).collect()
}

fn gia_tri_sau(l: &[String], co: &str) -> String {
    l[l.iter().position(|x| x == co).unwrap() + 1].clone()
}

/// Đủ 3 model × 5 effort theo đúng thứ tự, bộ cờ đúng như script Python; ghi file kết quả.
#[test]
fn thu_claude_dung_lenh() {
    let he = he_gia(true);
    let out = tempfile::tempdir().unwrap();
    let mut ra = Vec::new();
    assert_eq!(thu_claude::chay_thu(&he, false, out.path(), &mut ra), 0);
    let s = String::from_utf8(ra).unwrap();
    let goi = he.da_goi();
    assert!(matches!(&goi[0], LanGoi::Chay(l, _) if l == &["/gia/claude", "--version"]), "{goi:?}");
    assert!(matches!(&goi[1], LanGoi::Chay(l, _) if l == &["/gia/claude", "auth", "status"]), "{goi:?}");
    let p = lan_p(&he);
    assert_eq!(p.len(), 15);
    let thu_tu: Vec<(String, String)> = p.iter().map(|(l, _)| (gia_tri_sau(l, "--model"), gia_tri_sau(l, "--effort"))).collect();
    let mong: Vec<(String, String)> = ["haiku", "sonnet", "opus"].iter()
        .flat_map(|m| ["low", "medium", "high", "xhigh", "max"].iter().map(move |e| (m.to_string(), e.to_string()))).collect();
    assert_eq!(thu_tu, mong);
    let (l, o) = &p[0];
    let tmp = o.cwd.clone().unwrap();
    let t = |x: &str| tmp.join(x).to_string_lossy().into_owned();
    let mong: Vec<String> = ["/gia/claude", "-p", "Làm theo yêu cầu trong dữ liệu stdin.", "--output-format", "json",
                             "--json-schema", KHUON, "--restricted", "--tools", "Read", "--strict-mcp-config", "--mcp-config",
                             &t("mcp.json"), "--allowedTools", "Read(./**),mcp__pp__*", "--permission-mode", "dontAsk",
                             "--permission-prompts", "none", "--system-prompt-file", &t("loi_dan.md"), "--model", "haiku",
                             "--effort", "low", "--max-turns", "6", "--no-session-persistence", "--disable-slash-commands"]
        .iter().map(|x| x.to_string()).collect();
    assert_eq!(l, &mong);
    assert_eq!(o.stdin.as_deref(), Some("Yêu cầu: gọi công cụ ping rồi trả về {\"pong\": true} nếu nó trả lời pong.".as_bytes()));
    assert_eq!(o.het_gio, Some(std::time::Duration::from_secs(180)));
    assert!(o.an_cua_so);
    assert!(!tmp.exists(), "thư mục tạm của lần thử phải được dọn");
    assert_eq!(s.lines().filter(|x| x.starts_with("ĐẠT ")).count(), 15, "{s}");
    assert!(s.contains("JSON (dán lại toàn bộ khối này):"));
    let f = out.path().join("thu_claude_bom-20261105-093000.txt");
    let ghi = std::fs::read_to_string(&f).unwrap();
    assert!(ghi.contains("ĐẠT  haiku   low     thoát=0"), "{ghi}");
    assert!(s.contains(&format!("Đã ghi: {}", f.display())));
}

/// `--nhanh`: chỉ sonnet / medium.
#[test]
fn thu_claude_nhanh_mot_lenh() {
    let he = he_gia(true);
    let out = tempfile::tempdir().unwrap();
    assert_eq!(thu_claude::chay_thu(&he, true, out.path(), &mut Vec::new()), 0);
    let p = lan_p(&he);
    assert_eq!(p.len(), 1);
    assert_eq!((gia_tri_sau(&p[0].0, "--model"), gia_tri_sau(&p[0].0, "--effort")), ("sonnet".into(), "medium".into()));
}

/// Lần đầu hỏng (Claude không gọi được ping) → thử lại sonnet/medium KHÔNG có --restricted.
#[test]
fn thu_claude_lan_dau_hong_thi_thu_khong_restricted() {
    let he = he_gia(false);
    let out = tempfile::tempdir().unwrap();
    let mut ra = Vec::new();
    assert_eq!(thu_claude::chay_thu(&he, true, out.path(), &mut ra), 0);
    let p = lan_p(&he);
    assert_eq!(p.len(), 2);
    assert!(p[0].0.contains(&"--restricted".to_string()));
    assert!(!p[1].0.contains(&"--restricted".to_string()));
    let s = String::from_utf8(ra).unwrap();
    assert!(s.contains("HỎNG sonnet  medium  thoát=0"), "{s}");
    assert!(s.contains("HỎNG sonnet  medium  (không restricted) thoát=0 ping=không"), "{s}");
    let j: Value = serde_json::from_str(s.lines().skip_while(|l| !l.starts_with("JSON")).nth(1).unwrap()).unwrap();
    assert_eq!(j[0]["goi_ping"], false);
    assert_eq!(j[0]["structured_output"], json!({"pong": true}));
    assert_eq!(j[1]["restricted"], false);
}

/// Không có lệnh claude → dừng, mã 1, không chạy gì.
#[test]
fn thu_claude_khong_co_claude() {
    let he = HeThongGia::moi();
    let out = tempfile::tempdir().unwrap();
    let mut ra = Vec::new();
    assert_eq!(thu_claude::chay_thu(&he, false, out.path(), &mut ra), 1);
    assert!(String::from_utf8(ra).unwrap().contains("KHÔNG TÌM THẤY lệnh `claude`"));
    assert!(he.da_goi().is_empty());
}

/// Máy chủ MCP giả: initialize / tools/list / tools/call (ghi dấu) / method lạ có id; thông báo
/// không trả lời. JSON ra như `json.dumps` mặc định của Python (ensure_ascii).
#[test]
fn mcp_gia_tra_loi_va_ghi_dau() {
    let t = tempfile::tempdir().unwrap();
    let dau = t.path().join("dau.txt");
    let vao = [r#"{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2025-03-26"}}"#,
               r#"{"jsonrpc": "2.0", "method": "notifications/initialized"}"#, "",
               r#"{"jsonrpc": "2.0", "id": 2, "method": "tools/list"}"#,
               r#"{"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "ping"}}"#,
               r#"{"jsonrpc": "2.0", "id": 4, "method": "ping"}"#].join("\n");
    let mut ra = Vec::new();
    assert_eq!(thu_claude::mcp_gia(&dau, &mut Cursor::new(vao.into_bytes()), &mut ra), 0);
    let dong: Vec<String> = String::from_utf8(ra).unwrap().lines().map(String::from).collect();
    assert_eq!(dong.len(), 4, "{dong:?}");
    assert_eq!(dong[0], r#"{"jsonrpc": "2.0", "id": 1, "result": {"protocolVersion": "2025-03-26", "capabilities": {"tools": {}}, "serverInfo": {"name": "pp", "version": "0"}}}"#);
    // Dòng 2: json.dumps mặc định thoát ký tự ngoài ASCII (Tr + gạch chéo + u1ea3 …).
    let gach = char::from(92u8);
    assert!(dong[1].is_ascii() && dong[1].contains(&format!("Tr{gach}u1ea3 v{gach}u1ec1 pong.")), "{}", dong[1]);
    assert_eq!(serde_json::from_str::<Value>(&dong[1]).unwrap(),
               json!({"jsonrpc": "2.0", "id": 2, "result": {"tools": [{"name": "ping", "description": "Trả về pong.",
                                                                       "inputSchema": {"type": "object", "properties": {}}}]}}));
    assert_eq!(serde_json::from_str::<Value>(&dong[2]).unwrap(),
               json!({"jsonrpc": "2.0", "id": 3, "result": {"content": [{"type": "text", "text": "{\"pong\": true}"}]}}));
    assert!(dong[2].contains(&format!("{gach}\"pong{gach}\": true")), "{}", dong[2]);
    assert_eq!(dong[3], r#"{"jsonrpc": "2.0", "id": 4, "result": {}}"#);
    assert_eq!(std::fs::read_to_string(&dau).unwrap(), "ping");
}
