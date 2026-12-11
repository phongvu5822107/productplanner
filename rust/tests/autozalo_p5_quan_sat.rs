//! P5 cổng A: quan sát thụ động các khung WebSocket mà chính Zalo Web gửi/nhận trong tab (không tự gửi gì).
//! Kết quả chỉ giữ CẤU TRÚC (khoá, độ dài, kiểu), không giữ nội dung tin, id hay khoá. Chạy trên máy có Chrome
//! Automating (9222) đã đăng nhập Zalo:
//!
//!     cargo test --test autozalo_p5_quan_sat p5_quan_sat_thu_dong -- --ignored --nocapture
//!
//! Ghi `outputs/autozalo-p5/quan_sat.json`. Các hàm `mo_zalo_that`, `cau_truc`, `ghi_ket_qua` được Task 5 dùng lại.
use std::collections::{BTreeMap, HashMap};
use std::path::PathBuf;
use std::time::{Duration, Instant};

use base64::Engine;
use productplanner::autozalo::cdp::{dia_chi_ws, KenhChrome, KetNoiCdp};
use productplanner::autozalo::chrome::{tim_tab, TabZalo};
use productplanner::autozalo::mahoa::{giai_su_kien, tieu_de_khung};
use productplanner::autozalo::phien::{dung_ngu_canh, NguCanh};
use productplanner::he_thong::HeThongThat;
use regex::Regex;
use serde_json::{json, Map, Value};

const CONG_CHROME: u16 = 9222;
const THOI_GIAN_QUAN_SAT: Duration = Duration::from_secs(90);
/// Khung nhận được giải thêm (tin mới, thu hồi, bày tỏ, sự kiện nhóm, tin cũ…).
const CMD_GIAI: [u64; 8] = [501, 551, 521, 612, 510, 511, 610, 611];

/// Nối Chrome Automating, tìm tab Zalo và dựng ngữ cảnh. `None` (kèm lý do in ra) nếu thiếu thứ gì.
fn mo_zalo_that() -> Option<(KetNoiCdp, TabZalo, NguCanh)> {
    let url = match dia_chi_ws(CONG_CHROME, Duration::from_secs(5)) {
        Ok(u) => u,
        Err(e) => {
            eprintln!("bỏ qua: không thấy Chrome ở cổng {CONG_CHROME}: {e}");
            return None;
        }
    };
    let k = KetNoiCdp::noi(&url).map_err(|e| eprintln!("bỏ qua: {e}")).ok()?;
    let tab = match tim_tab(&k) {
        Ok(Some(t)) => t,
        Ok(None) => {
            eprintln!("bỏ qua: không có tab chat.zalo.me");
            return None;
        }
        Err(e) => {
            eprintln!("bỏ qua: {e}");
            return None;
        }
    };
    let nc = dung_ngu_canh(&k, &tab, &HeThongThat).map_err(|e| eprintln!("bỏ qua: dựng ngữ cảnh lỗi: {e}")).ok()?;
    Some((k, tab, nc))
}

/// Giữ cấu trúc, bỏ nội dung (xem luật trong brief): chuỗi dạng `tiền_tố + chữ số` giữ tiền tố, chữ số → 9.
fn cau_truc(v: &Value) -> Value {
    let mau = Regex::new(r"^[A-Za-z_]*[0-9]+$").unwrap();
    match v {
        Value::Object(o) => Value::Object(o.iter().map(|(k, x)| (k.clone(), cau_truc(x))).collect::<Map<_, _>>()),
        Value::Array(a) => match a.first() {
            None => json!({"do_dai": 0}),
            Some(dau) => json!({"do_dai": a.len(), "phan_tu_dau": cau_truc(dau)}),
        },
        Value::String(s) if mau.is_match(s) => {
            Value::String(s.chars().map(|c| if c.is_ascii_digit() { '9' } else { c }).collect())
        }
        Value::String(s) => Value::String(format!("chuỗi({})", s.chars().count())),
        Value::Number(n) => Value::String(format!("số({})", n.to_string().chars().filter(char::is_ascii_digit).count())),
        khac => khac.clone(),
    }
}

/// Ghi `<repo>/outputs/autozalo-p5/<ten>.json`.
fn ghi_ket_qua(ten: &str, v: &Value) {
    let thu_muc = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../outputs/autozalo-p5");
    std::fs::create_dir_all(&thu_muc).expect("tạo thư mục outputs/autozalo-p5");
    let duong_dan = thu_muc.join(format!("{ten}.json"));
    std::fs::write(&duong_dan, serde_json::to_string_pretty(v).unwrap()).expect("ghi kết quả");
    println!("đã ghi {}", duong_dan.display());
}

fn host(url: &str) -> String {
    let r = url.split_once("://").map_or(url, |(_, r)| r);
    r.split(['/', '?', '#']).next().unwrap_or("").split(':').next().unwrap_or("").to_ascii_lowercase()
}

#[test]
fn cau_truc_khong_giu_noi_dung() {
    let vao = json!({"content": "Xin chào 0901234567", "req_id": "req_12", "lastActionId": "7161991069879535951",
                     "n": 3, "ds": [{"a": true}], "rong": []});
    let ra = json!({"content": "chuỗi(19)", "req_id": "req_99", "lastActionId": "9999999999999999999", "n": "số(1)",
                    "ds": {"do_dai": 1, "phan_tu_dau": {"a": true}}, "rong": {"do_dai": 0}});
    assert_eq!(cau_truc(&vao), ra);
}

#[test]
#[ignore = "cần Chrome Automating 9222 đã đăng nhập Zalo; chạy: cargo test --test autozalo_p5_quan_sat p5_quan_sat_thu_dong -- --ignored --nocapture"]
fn p5_quan_sat_thu_dong() {
    let Some((k, tab, nc)) = mo_zalo_that() else { return };
    let phien = Some(tab.phien.as_str());
    let het = Duration::from_secs(10);
    k.lenh(phien, "Network.enable", json!({}), het).expect("Network.enable");
    k.lenh(phien, "Page.reload", json!({}), het).expect("Page.reload");
    println!("Trong 90 giây: nhắn 1 tin 1-1, 1 tin nhóm và thả 1 bày tỏ từ điện thoại");

    // requestId → (thứ tự socket Zalo, khoá GCM)
    let mut socket: HashMap<String, (usize, Option<String>)> = HashMap::new();
    let mut so_zalo = 0usize;
    let mut khung: Vec<Value> = Vec::new();
    let mut dem: BTreeMap<(String, u64, u64), usize> = BTreeMap::new();
    let ket_thuc = Instant::now() + THOI_GIAN_QUAN_SAT;
    while let Some(con) = ket_thuc.checked_duration_since(Instant::now()) {
        let Some(ev) = k.nhan_su_kien(con.min(Duration::from_secs(1))) else { continue };
        if ev.phien.as_deref() != phien {
            continue;
        }
        let p = &ev.params;
        let Some(id) = p["requestId"].as_str() else { continue };
        let gui = match ev.method.as_str() {
            "Network.webSocketCreated" => {
                if p["url"].as_str().is_some_and(|u| nc.ws.iter().any(|w| host(w) == host(u))) {
                    so_zalo += 1;
                    socket.insert(id.to_owned(), (so_zalo, None));
                }
                continue;
            }
            "Network.webSocketClosed" => {
                socket.remove(id);
                continue;
            }
            "Network.webSocketFrameSent" => true,
            "Network.webSocketFrameReceived" => false,
            _ => continue,
        };
        let Some((thu_tu, _)) = socket.get(id).cloned() else { continue };
        let r = &p["response"];
        if r["opcode"].as_u64() != Some(2) {
            continue;
        }
        let Some(b) = r["payloadData"].as_str().and_then(|s| base64::engine::general_purpose::STANDARD.decode(s).ok())
        else {
            continue;
        };
        let Some((v, cmd, sub)) = tieu_de_khung(&b) else { continue };
        let than: Value = serde_json::from_slice(&b[4..]).unwrap_or(Value::Null);
        let huong = if gui { "gui" } else { "nhan" };
        if !gui && (v, cmd, sub) == (1, 1, 1) {
            if let Some(key) = than["key"].as_str() {
                if let Some(s) = socket.get_mut(id) {
                    s.1 = Some(key.to_owned());
                }
            }
        }
        let mut muc = json!({"huong": huong, "socket": thu_tu, "tieu_de": [v, cmd, sub], "than": cau_truc(&than)});
        if !gui && CMD_GIAI.contains(&u64::from(cmd)) {
            let khoa = socket.get(id).and_then(|s| s.1.clone());
            muc["giai"] = match giai_su_kien(&than, khoa.as_deref()) {
                Ok(g) => cau_truc(&g),
                Err(e) => json!({"loi": e}),
            };
        }
        *dem.entry((huong.to_owned(), u64::from(cmd), u64::from(sub))).or_default() += 1;
        khung.push(muc);
    }

    println!("{:<6} {:>5} {:>4} {:>8}", "huong", "cmd", "sub", "so_khung");
    let so_khung: Vec<Value> = dem
        .iter()
        .map(|((h, c, s), n)| {
            println!("{h:<6} {c:>5} {s:>4} {n:>8}");
            json!({"huong": h, "cmd": c, "sub": s, "so_khung": n})
        })
        .collect();
    ghi_ket_qua("quan_sat", &json!({"so_socket_zalo": so_zalo, "so_khung": so_khung, "khung": khung}));
}
