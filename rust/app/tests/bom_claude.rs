//! Gọi `claude -p` ẩn — port tests/test_bom_claude.py: dùng claude GIẢ của bản Python
//! (tests/fixtures/bom/claude_gia.py) chạy thật qua `HeThongThat`, không gọi Claude thật.
//! Biến môi trường (PP_CLAUDE, CLAUDE_GIA…) của từng test đi qua `HeThongEnv` — test Rust
//! chạy song song nên không đặt env toàn cục.
mod common;

use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::{Duration, Instant};

use common::he_thong_gia::{HeThongGia, LanGoi};
use productplanner::bom::claude::{self, GoiClaude, LoiChay};
use productplanner::bom::khuon;
use productplanner::he_thong::{ChayOpt, HeThong, HeThongThat, KetQuaLenh, TienTrinh, list2cmdline};
use serde_json::{Value, json};

/// Hệ thống thật, nhưng `bien` đọc bảng riêng và tiến trình con nhận thêm biến môi trường.
struct HeThongEnv {
    bien: Mutex<HashMap<String, String>>,
    env_con: Mutex<Vec<(String, String)>>,
}

impl HeThongEnv {
    fn them(&self, opt: &ChayOpt) -> ChayOpt {
        let mut o = opt.clone();
        o.env.extend(self.env_con.lock().unwrap().iter().cloned());
        o
    }
}

impl HeThong for HeThongEnv {
    fn bay_gio(&self) -> chrono::NaiveDateTime {
        HeThongThat.bay_gio()
    }
    fn chay(&self, l: &[String], opt: &ChayOpt) -> std::io::Result<KetQuaLenh> {
        HeThongThat.chay(l, &self.them(opt))
    }
    fn mo(&self, l: &[String], opt: &ChayOpt) -> std::io::Result<Box<dyn TienTrinh>> {
        HeThongThat.mo(l, &self.them(opt))
    }
    fn mo_tho(&self, d: &str) -> std::io::Result<()> {
        HeThongThat.mo_tho(d)
    }
    fn mo_mac_dinh(&self, p: &Path) -> std::io::Result<()> {
        HeThongThat.mo_mac_dinh(p)
    }
    fn mo_console_moi(&self, l: &[String]) -> std::io::Result<()> {
        HeThongThat.mo_console_moi(l)
    }
    fn bien(&self, ten: &str) -> Option<String> {
        self.bien.lock().unwrap().get(ten).cloned()
    }
    fn tim_lenh(&self, ten: &str) -> Option<PathBuf> {
        HeThongThat.tim_lenh(ten)
    }
    fn la_windows(&self) -> bool {
        false
    }
}

fn gia() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../../tests/fixtures/bom/claude_gia.py")
}

struct Ca {
    tmp: tempfile::TempDir,
    he: HeThongEnv,
    loi_dan: PathBuf,
}

/// ClaudeCase.setUp.
fn ca() -> Ca {
    let tmp = tempfile::tempdir().unwrap();
    let he = HeThongEnv { bien: Mutex::new(HashMap::new()), env_con: Mutex::new(Vec::new()) };
    he.bien.lock().unwrap().insert("PP_CLAUDE".into(), json!(["python3", gia().to_string_lossy()]).to_string());
    he.env_con.lock().unwrap().push(("CLAUDE_GIA_ARGV".into(), tmp.path().join("argv.json").to_string_lossy().into_owned()));
    let loi_dan = tmp.path().join("loi_dan.md");
    std::fs::write(&loi_dan, "lời dặn").unwrap();
    Ca { tmp, he, loi_dan }
}

impl Ca {
    fn kich_ban(&self, cfg: Value) {
        self.he.env_con.lock().unwrap().push(("CLAUDE_GIA".into(), cfg.to_string()));
    }

    fn chay_voi(&self, het_gio: f64, huy: &AtomicBool, model: &str, effort: &str) -> Result<Value, LoiChay> {
        let mcp: Vec<String> = ["python", "-m", "app.bom.mcp_tra"].iter().map(|s| s.to_string()).collect();
        claude::chay(&self.he, &GoiClaude {
            prompt: "dữ liệu dài", thu_muc: &self.tmp.path().join("lam"), khuon: khuon::khuon_cham(), loi_dan: &self.loi_dan,
            mcp_cmd: &mcp, model, effort, het_gio, huy, mcp_env: None,
        })
    }

    fn chay(&self) -> Result<Value, LoiChay> {
        self.chay_voi(20.0, &AtomicBool::new(false), "sonnet", "medium")
    }
}

fn loi_claude(r: Result<Value, LoiChay>) -> claude::ClaudeLoi {
    match r {
        Err(LoiChay::Claude(e)) => e,
        khac => panic!("không phải ClaudeLoi: {khac:?}"),
    }
}

/// Tiến trình còn sống (zombie coi như chết) — `song` của test Python.
fn song(pid: u64) -> bool {
    match std::fs::read_to_string(format!("/proc/{pid}/stat")) {
        Ok(s) => s.rsplit(')').next().and_then(|x| x.split_whitespace().next()) != Some("Z"),
        Err(_) => false,
    }
}

// --- TestMoDangNhap -------------------------------------------------------------------------------

fn gia_windows() -> HeThongGia {
    let he = HeThongGia::moi();
    he.bien.lock().unwrap().insert("PP_CLAUDE".into(), json!([r"C:\Users\A B\.local\bin\claude.exe"]).to_string());
    he
}

#[test]
fn test_mo_cua_so_moi_chay_auth_login_va_giu_cua_so() {
    let he = gia_windows();
    assert_eq!(Value::Object(claude::mo_dang_nhap(&he)), json!({"ok": true}));
    let lenh: Vec<String> = ["cmd.exe", "/k", r"C:\Users\A B\.local\bin\claude.exe", "auth", "login"].iter().map(|s| s.to_string()).collect();
    // mo_console_moi = Popen(…, creationflags=CREATE_NEW_CONSOLE): cửa sổ mới, hiện ra, không shell
    assert_eq!(he.da_goi(), [LanGoi::MoConsole(lenh)]);
}

#[test]
fn test_khong_co_claude_hoac_khong_phai_windows_thi_bao_loi() {
    let he = HeThongGia::moi();
    assert!(claude::mo_dang_nhap(&he).contains_key("error"));
    let mut he = gia_windows();
    he.windows = false;
    assert!(claude::mo_dang_nhap(&he)["error"].as_str().unwrap().contains("claude auth login"));
    assert!(he.da_goi().is_empty());
}

#[test]
fn test_khong_mo_duoc_cua_so_thi_bao_loi() {
    let he = gia_windows();
    *he.loi_console.lock().unwrap() = Some("bị chặn".into());
    assert!(claude::mo_dang_nhap(&he)["error"].as_str().unwrap().contains("bị chặn"));
}

// --- TestKiemTra ------------------------------------------------------------------------------------

#[test]
fn test_kiem_tra_san_sang() {
    let c = ca();
    c.kich_ban(json!({}));
    let kt = claude::kiem_tra(&c.he, Duration::from_secs(20));
    assert_eq!((kt["trang_thai"].clone(), kt["phien_ban"].clone()), (json!("san_sang"), json!("2.1.300")));
}

#[test]
fn test_kiem_tra_chua_cai() {
    let c = ca();
    let khong = c.tmp.path().join("khong-co-claude");
    c.he.bien.lock().unwrap().insert("PP_CLAUDE".into(), json!([khong.to_string_lossy()]).to_string());
    let kt = claude::kiem_tra(&c.he, Duration::from_secs(20));
    assert_eq!(kt["trang_thai"], "chua_cai");
    // câu như str(ClaudeLoi) của Python: "Không chạy được Claude Code: [Errno 2] No such file or directory: '…'"
    assert_eq!(kt["chi_tiet"], format!("Không chạy được Claude Code: [Errno 2] No such file or directory: '{}'", khong.display()));
}

#[test]
fn test_kiem_tra_ban_cu() {
    let c = ca();
    c.kich_ban(json!({"phien_ban": "2.1.100"}));
    let kt = claude::kiem_tra(&c.he, Duration::from_secs(20));
    assert_eq!(kt["trang_thai"], "ban_cu");
    assert!(kt["chi_tiet"].as_str().unwrap().contains("2.1.259"));
}

#[test]
fn test_kiem_tra_chua_dang_nhap() {
    let c = ca();
    c.kich_ban(json!({"dang_nhap": false}));
    assert_eq!(claude::kiem_tra(&c.he, Duration::from_secs(20))["trang_thai"], "chua_dang_nhap");
}

// --- TestChay ---------------------------------------------------------------------------------------

#[test]
fn test_lenh_dung_bo_co() {
    let c = ca();
    c.kich_ban(json!({"ket_qua": {"dong": [], "nhan_xet": "ok"}}));
    c.chay().unwrap();
    let g: Value = serde_json::from_str(&std::fs::read_to_string(c.tmp.path().join("argv.json")).unwrap()).unwrap();
    let a: Vec<&str> = g["argv"].as_array().unwrap().iter().map(|x| x.as_str().unwrap()).collect();
    for co in ["-p", "--restricted", "--strict-mcp-config", "--no-session-persistence", "--disable-slash-commands",
               "--json-schema", "--system-prompt-file", "--mcp-config"] {
        assert!(a.contains(&co), "{co}");
    }
    let sau = |co: &str| a[a.iter().position(|x| *x == co).unwrap() + 1];
    for (co, gt) in [("--tools", "Read"), ("--permission-mode", "dontAsk"), ("--permission-prompts", "none"), ("--model", "sonnet"),
                     ("--effort", "medium"), ("--output-format", "json"), ("--allowedTools", "Read(./**),mcp__pp__*")] {
        assert_eq!(sau(co), gt, "{co}");
    }
    assert!(!a.contains(&"--bare"));
    assert!(!a.join(" ").contains("dữ liệu dài")); // dữ liệu đi stdin, không lên dòng lệnh
    assert_eq!(g["stdin"], "dữ liệu dài");
    let mcp: Value = serde_json::from_str(&std::fs::read_to_string(c.tmp.path().join("lam/mcp.json")).unwrap()).unwrap();
    assert_eq!(mcp["mcpServers"]["pp"]["args"], json!(["-m", "app.bom.mcp_tra"]));
    // khuôn đi nguyên chữ json.dumps(khuon, ensure_ascii=False)
    assert_eq!(sau("--json-schema"), productplanner::py::json_dumps(khuon::khuon_cham()));
}

#[test]
fn test_ket_qua_dung_khuon() {
    let c = ca();
    c.kich_ban(json!({"ket_qua": {"dong": [{"stt": 1, "ket_luan": "giu", "ly_do": "ok"}]}}));
    let kq = c.chay().unwrap();
    assert_eq!(kq["ket_qua"]["dong"][0]["stt"], 1);
    assert!((kq["cost_usd"].as_f64().unwrap() - 0.0123).abs() < 1e-9);
}

#[test]
fn test_sai_khuon_nem_sai_khuon() {
    let c = ca();
    c.kich_ban(json!({"kieu": "sai_khuon"}));
    assert_eq!(loi_claude(c.chay()).ma, "sai_khuon");
}

#[test]
fn test_chua_dang_nhap() {
    let c = ca();
    c.kich_ban(json!({"kieu": "chua_dang_nhap"}));
    assert_eq!(loi_claude(c.chay()).ma, "chua_dang_nhap");
}

#[test]
fn test_thoat_loi_kem_chu() {
    let c = ca();
    c.kich_ban(json!({"kieu": "thoat_loi"}));
    let e = loi_claude(c.chay());
    assert_eq!(e.ma, "loi");
    assert!(e.to_string().contains("lỗi lạ"));
}

#[test]
fn test_model_effort_la_bi_chan_truoc() {
    let c = ca();
    loi_claude(c.chay_voi(20.0, &AtomicBool::new(false), "gpt", "medium"));
    assert!(!c.tmp.path().join("argv.json").exists());
}

#[test]
fn test_het_gio_giet_ca_cay() {
    let c = ca();
    c.he.env_con.lock().unwrap().push(("CLAUDE_GIA_PID".into(), c.tmp.path().join("pid.json").to_string_lossy().into_owned()));
    c.kich_ban(json!({"kieu": "ngu", "giay": 30}));
    let t = Instant::now();
    let e = loi_claude(c.chay_voi(1.5, &AtomicBool::new(false), "sonnet", "medium"));
    assert_eq!(e.ma, "het_gio");
    assert_eq!(e.chu, "Claude chạy quá 1.5 giây");
    assert!(t.elapsed() < Duration::from_secs(6));
    let pid: Vec<u64> = serde_json::from_str(&std::fs::read_to_string(c.tmp.path().join("pid.json")).unwrap()).unwrap();
    std::thread::sleep(Duration::from_millis(300));
    assert!(!song(pid[0]), "tiến trình claude còn sống");
    assert!(!song(pid[1]), "tiến trình cháu còn sống");
}

#[test]
fn test_huy_giua_chung() {
    let c = ca();
    c.kich_ban(json!({"kieu": "ngu", "giay": 30}));
    let huy = std::sync::Arc::new(AtomicBool::new(false));
    let h2 = huy.clone();
    std::thread::spawn(move || {
        std::thread::sleep(Duration::from_millis(500));
        h2.store(true, Ordering::SeqCst);
    });
    assert_eq!(loi_claude(c.chay_voi(20.0, &huy, "sonnet", "medium")).ma, "huy");
}

// --- TestKhuon -------------------------------------------------------------------------------------

#[test]
fn test_khuon_la_json_schema() {
    for k in [khuon::khuon_cham(), khuon::khuon_doc()] {
        assert_eq!(k["type"], "object");
    }
    let keys = |k: &Value| -> Vec<String> { let mut v: Vec<String> = k["properties"].as_object().unwrap().keys().cloned().collect(); v.sort(); v };
    assert_eq!(keys(khuon::khuon_cham()), ["bai_hoc", "dong", "nhan_xet", "them"]);
    assert_eq!(keys(khuon::khuon_doc()), ["canh_bao", "dong"]);
}

// --- thêm ------------------------------------------------------------------------------------------

/// Thư mục làm việc có khoảng trắng / dấu (thư mục người dùng "Product Agentic"): mcp.json là
/// JSON đúng (json.dumps — ensure_ascii), lệnh MCP giữ nguyên từng phần tử, --mcp-config trỏ
/// đúng file.
#[test]
fn mcp_json_duong_dan_co_khoang_trang() {
    let c = ca();
    c.kich_ban(json!({"ket_qua": {"dong": []}}));
    let thu_muc = c.tmp.path().join("Product Agentic").join("BOM thử");
    let mcp: Vec<String> = [r"C:\Program Files\PP\ProductPlanner.exe", "mcp-tra", "--db", r"D:\Dữ liệu\p.db", "--bom-db",
                            r"D:\Dữ liệu\bom.db"].iter().map(|s| s.to_string()).collect();
    claude::chay(&c.he, &GoiClaude {
        prompt: "x", thu_muc: &thu_muc, khuon: khuon::khuon_cham(), loi_dan: &c.loi_dan, mcp_cmd: &mcp, model: "haiku",
        effort: "low", het_gio: 20.0, huy: &AtomicBool::new(false), mcp_env: None,
    }).unwrap();
    let chu = std::fs::read_to_string(thu_muc.join("mcp.json")).unwrap();
    assert!(chu.is_ascii(), "{chu}");
    let v: Value = serde_json::from_str(&chu).unwrap();
    assert_eq!(v["mcpServers"]["pp"]["command"], mcp[0]);
    assert_eq!(v["mcpServers"]["pp"]["args"], json!(mcp[1..]));
    let g: Value = serde_json::from_str(&std::fs::read_to_string(c.tmp.path().join("argv.json")).unwrap()).unwrap();
    let a: Vec<&str> = g["argv"].as_array().unwrap().iter().map(|x| x.as_str().unwrap()).collect();
    let i = a.iter().position(|x| *x == "--mcp-config").unwrap();
    assert_eq!(a[i + 1], thu_muc.join("mcp.json").to_string_lossy());
}

/// `subprocess.list2cmdline` (dòng lệnh Windows của Popen) — giá trị chờ từ Python.
#[test]
fn list2cmdline_giong_python() {
    let v = |xs: &[&str]| -> Vec<String> { xs.iter().map(|s| s.to_string()).collect() };
    assert_eq!(list2cmdline(&v(&["cmd.exe", "/k", r"C:\Users\A B\.local\bin\claude.exe", "auth", "login"])),
               r#"cmd.exe /k "C:\Users\A B\.local\bin\claude.exe" auth login"#);
    assert_eq!(list2cmdline(&v(&["a b", "c\"d", "", "e\\\\\"f", "g\\\\", "h i\\\\"])),
               "\"a b\" c\\\"d \"\" e\\\\\\\\\\\"f g\\\\ \"h i\\\\\\\\\"");
    assert_eq!(list2cmdline(&v(&["\t", "x\ty", r"\\server\share", "say \"hi\"", "ấ b"])),
               "\"\t\" \"x\ty\" \\\\server\\share \"say \\\"hi\\\"\" \"ấ b\"");
}
