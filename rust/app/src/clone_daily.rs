//! Clone tự động theo lịch (Task Scheduler) — port `scripts/clone_daily.py`.
//!
//! Đọc đường dẫn Excel từ settings, chạy một lần clone, ghi kết quả vào data/clone.log
//! rồi thoát. Mã thoát: 0 = OK hoặc không đổi, 1 = cần xem lại, 2 = lỗi.
use std::io::Write;
use std::path::Path;

use crate::clone::{self, CloneOpts};
use crate::db;
use crate::he_thong::HeThong;
use crate::paths::Paths;
use crate::py;

pub const MAX_LOG_BYTES: u64 = 512 * 1024;

/// Xuống dòng như file văn bản Python trên máy đang chạy (Windows: "\n" → "\r\n").
fn dong_moi(s: &str) -> String {
    if cfg!(windows) { s.replace('\n', "\r\n") } else { s.to_string() }
}

/// Nối một dòng `"<giờ>  <thông điệp>"` vào data/clone.log; file quá 512 KB thì chỉ giữ
/// 500 dòng cuối trước khi nối.
pub fn log(paths: &Paths, he: &dyn HeThong, message: &str) {
    let _ = std::fs::create_dir_all(&paths.data);
    let path = paths.data.join("clone.log");
    if path.metadata().is_ok_and(|m| m.len() > MAX_LOG_BYTES) {
        // read_text(errors="replace") với xuống dòng phổ quát, rồi splitlines()[-500:].
        let byte = std::fs::read(&path).unwrap_or_default();
        let chu = String::from_utf8_lossy(&byte).replace("\r\n", "\n").replace('\r', "\n");
        let dong = py::splitlines(&chu);
        let giu = &dong[dong.len().saturating_sub(500)..];
        let _ = std::fs::write(&path, dong_moi(&(giu.join("\n") + "\n")));
    }
    let stamp = clone::now(he);
    if let Ok(mut f) = std::fs::OpenOptions::new().create(true).append(true).open(&path) {
        let _ = f.write_all(dong_moi(&format!("{stamp}  {message}\n")).as_bytes());
    }
}

/// `clone_daily.main()`. `nguon` (cờ `--nguon`, phát triển) thay `source_path` trong
/// settings; `force` = clone lại dù file không đổi. DB không mở được = ngoại lệ ngoài
/// try của Python → thoát 1.
pub fn chay_theo_lich(paths: &Paths, he: &dyn HeThong, nguon: Option<&Path>, force: bool) -> i32 {
    let conn = match db::open_db(&paths.db()) {
        Ok(c) => c,
        Err(e) => {
            eprintln!("{e}");
            return 1;
        }
    };
    let source = match nguon {
        Some(p) => Some(p.to_string_lossy().into_owned()),
        None => db::get_setting(&conn, "source_path").filter(|s| !s.is_empty()),
    };
    let Some(source) = source else {
        log(paths, he, "BỎ QUA — chưa cấu hình đường dẫn file Excel");
        return 2;
    };
    let opts = CloneOpts { source_path: Some(source.into()), trigger: "scheduled".into(), force, hong_update: None };
    let run = match clone::run(&conn, he, &opts) {
        Ok(r) => r,
        Err(e) => {
            log(paths, he, &format!("LỖI KHÔNG BẮT ĐƯỢC\n{e}"));
            return 2;
        }
    };
    let so = |k: &str| run.get(k).and_then(|v| v.as_i64()).unwrap_or(0);
    let chu = |k: &str| match run.get(k) {
        Some(serde_json::Value::String(s)) => s.clone(),
        _ => "None".into(),
    };
    match run.get("status").and_then(|v| v.as_str()).unwrap_or("") {
        "OK" => {
            let note = run.get("note").and_then(|v| v.as_str()).filter(|s| !s.is_empty());
            log(paths, he, &format!("OK — {} dòng · {} mới · {} sửa · {} mất · {} sự kiện{}", so("rows_read"),
                                    so("rows_new"), so("rows_changed"), so("rows_gone"), so("cells_changed"),
                                    note.map(|n| format!(" · {n}")).unwrap_or_default()));
            0
        }
        "SKIPPED" => {
            log(paths, he, "KHÔNG ĐỔI — file Excel giống lần trước");
            0
        }
        "NEEDS_REVIEW" => {
            log(paths, he, &format!("CẦN XEM LẠI — {}", chu("note")));
            1
        }
        _ => {
            log(paths, he, &format!("LỖI — {}", chu("error")));
            2
        }
    }
}
