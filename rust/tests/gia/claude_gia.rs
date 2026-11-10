//! `claude` GIẢ cho test khung BOM — bắt chước đúng những gì `bom::claude` cần ở Claude Code
//! CLI: `--version`, `auth status`, đọc prompt từ stdin, trả một JSON `result`. Test chạy nó
//! THẬT qua `HeThongThat` (ống stdin/stdout, hết giờ, giết cả cây tiến trình) mà không gọi
//! Claude thật: `PP_CLAUDE = ["<đường dẫn file này>"]`.
//!
//! Điều khiển bằng biến môi trường:
//! - `CLAUDE_GIA` (JSON): `{"kieu": "dung"|"sai_khuon"|"ngu"|"chua_dang_nhap"|"thoat_loi"|"loi_effort",
//!   "ket_qua": {...}, "giay": n, "tre": n, "phien_ban": "2.1.300", "dang_nhap": true}`.
//!   `ngu`: đẻ một tiến trình cháu rồi ngủ `giay` giây (test giết cả cây); `tre`: ngủ chừng
//!   đó giây rồi mới trả lời (test lần chạy nền).
//! - `CLAUDE_GIA_ARGV`: ghi `{"argv", "stdin"}` nhận được vào file đó (để test kiểm lệnh).
//! - `CLAUDE_GIA_PID`: (`ngu`) ghi `[pid của nó, pid tiến trình cháu]` vào file đó.
use std::io::Read;
use std::process::{Command, exit};
use std::time::Duration;

use serde_json::{Value, json};

const CHAU_NGU: &str = "--chau-ngu";

fn ngu(giay: f64) {
    if giay > 0.0 {
        std::thread::sleep(Duration::from_secs_f64(giay));
    }
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    // Tiến trình cháu của kịch bản `ngu`: chỉ ngủ, không đụng stdin.
    if args.first().map(String::as_str) == Some(CHAU_NGU) {
        ngu(60.0);
        return;
    }
    let cfg: Value = std::env::var("CLAUDE_GIA").ok().filter(|s| !s.is_empty())
        .map(|s| serde_json::from_str(&s).expect("CLAUDE_GIA phải là JSON"))
        .unwrap_or_else(|| json!({}));
    if args.first().map(String::as_str) == Some("--version") {
        println!("{} (Claude Code)", cfg["phien_ban"].as_str().unwrap_or("2.1.300"));
        return;
    }
    if args.len() >= 2 && args[0] == "auth" && args[1] == "status" {
        let ok = cfg["dang_nhap"].as_bool().unwrap_or(true);
        println!("{}", json!({"loggedIn": ok, "authMethod": if ok { "claude.ai" } else { "none" }}));
        exit(if ok { 0 } else { 1 });
    }

    let mut stdin = Vec::new();
    std::io::stdin().read_to_end(&mut stdin).expect("đọc stdin");
    let stdin = String::from_utf8_lossy(&stdin).into_owned();
    if let Some(f) = std::env::var_os("CLAUDE_GIA_ARGV").filter(|f| !f.is_empty()) {
        std::fs::write(f, json!({"argv": args, "stdin": stdin}).to_string()).expect("ghi CLAUDE_GIA_ARGV");
    }
    let kieu = cfg["kieu"].as_str().unwrap_or("dung");
    if kieu == "ngu" {
        let chau = Command::new(std::env::current_exe().expect("đường dẫn của chính nó")).arg(CHAU_NGU).spawn()
            .expect("đẻ tiến trình cháu");
        if let Some(f) = std::env::var_os("CLAUDE_GIA_PID").filter(|f| !f.is_empty()) {
            std::fs::write(f, json!([std::process::id(), chau.id()]).to_string()).expect("ghi CLAUDE_GIA_PID");
        }
        ngu(cfg["giay"].as_f64().unwrap_or(60.0));
    }
    ngu(cfg["tre"].as_f64().unwrap_or(0.0));
    match kieu {
        "chua_dang_nhap" => {
            println!("{}", json!({"type": "result", "is_error": true, "result": "Invalid API key · Please run /login"}));
            exit(1);
        }
        "thoat_loi" => {
            eprintln!("lỗi lạ gì đó");
            exit(3);
        }
        "loi_effort" => {
            println!("{}", json!({"type": "result", "is_error": true, "result": "effort 'max' is not supported for this model"}));
            exit(1);
        }
        _ => {}
    }
    let mut out = json!({"type": "result", "is_error": false, "total_cost_usd": 0.0123, "result": "xong"});
    if kieu != "sai_khuon" {
        out["structured_output"] = cfg.get("ket_qua").cloned().unwrap_or_else(|| json!({"dong": []}));
    }
    println!("{out}");
}
