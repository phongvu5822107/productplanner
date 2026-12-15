//! P5 cổng A: quan sát thụ động các khung WebSocket mà chính Zalo Web gửi/nhận trong tab (không tự gửi gì).
//! Kết quả chỉ giữ CẤU TRÚC (khoá, độ dài, kiểu), không giữ nội dung tin, id hay khoá. Chạy trên máy có Chrome
//! Automating (9222) đã đăng nhập Zalo:
//!
//!     cargo test --test autozalo_p5_quan_sat p5_quan_sat_thu_dong -- --ignored --nocapture
//!
//! Ghi `outputs/autozalo-p5/quan_sat.json`. Các hàm `mo_zalo_that`, `cau_truc`, `ghi_ket_qua` được Task 5 dùng lại.
//! Cổng nạp libzproto (`p5_nap_libzproto`, Task 11) ghi `outputs/autozalo-p5/nap.json`.
mod common;

use std::collections::{BTreeMap, HashMap};
use std::path::PathBuf;
use std::time::{Duration, Instant};

use base64::Engine;
use productplanner::autozalo::cdp::{dia_chi_ws, KenhChrome, KetNoiCdp};
use common::tim_tab::tim_tab;
use productplanner::autozalo::chrome::TabZalo;
use productplanner::autozalo::dong_bo_tab::{dong_lan, khoa_tam, mo_lan, nap, tim_worker, NguonHtml};
use productplanner::autozalo::kenh_ws::{dung_khung_gui, gui, tha, tim_socket, YeuCauWs, TIEN_TO_ID};
use productplanner::autozalo::nghe::{BoNghe, TrangThaiNghe};
use productplanner::autozalo::mahoa::{giai_su_kien, tieu_de_khung};
use productplanner::autozalo::phien::{dung_ngu_canh, NguCanh};
use productplanner::autozalo::vanchuyen::doc_trong_tab;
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

/// Khoá mang id hàng đợi hay id tin: giữ độ dài và 4 chữ số đầu để so dãy số (P5, mục 4.4 nghiệm thu).
const KHOA_ID: [&str; 8] = ["lastActionId", "lastId", "actionId", "msgId", "cliMsgId", "realMsgId", "globalMsgId", "ts"];

/// Như `cau_truc`, nhưng giá trị toàn chữ số dưới các khoá `KHOA_ID` ghi thành `dãy(<độ dài>):<4 chữ số đầu>`; mảng giữ
/// độ dài và tối đa 3 phần tử đầu. Không giữ nội dung tin, tên hay uid.
fn day_so(v: &Value) -> Value {
    fn di(v: &Value, khoa: Option<&str>) -> Value {
        let chu_so = match v {
            Value::String(s) if !s.is_empty() && s.bytes().all(|b| b.is_ascii_digit()) => Some(s.clone()),
            Value::Number(n) if n.is_u64() => Some(n.to_string()),
            _ => None,
        };
        match (v, chu_so) {
            (_, Some(d)) if khoa.is_some_and(|k| KHOA_ID.contains(&k)) => {
                Value::String(format!("dãy({}):{}", d.len(), &d[..d.len().min(4)]))
            }
            (Value::Object(o), _) => Value::Object(o.iter().map(|(k, x)| (k.clone(), di(x, Some(k)))).collect::<Map<_, _>>()),
            (Value::Array(a), _) => json!({"do_dai": a.len(), "dau": a.iter().take(3).map(|x| di(x, None)).collect::<Vec<_>>()}),
            _ => cau_truc(v),
        }
    }
    di(v, None)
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
fn day_so_chi_giu_do_dai_va_dau_cua_id() {
    let vao = json!({"data": {"lastActionId": "14862358458211", "queueStatus": {"510_1": {"lastId": "8596160594056", "ids": []}},
        "msgs": [{"msgId": "7161991069879535951", "actionId": 8596160594000_u64, "content": "Gọi 0901234567", "uidFrom": "123456789"},
                 {"msgId": "1"}, {"msgId": "2"}, {"msgId": "3"}]}});
    let ra = day_so(&vao);
    assert_eq!(ra["data"]["lastActionId"], "dãy(14):1486");
    assert_eq!(ra["data"]["queueStatus"]["510_1"]["lastId"], "dãy(13):8596");
    assert_eq!(ra["data"]["msgs"]["do_dai"], 4);
    assert_eq!(ra["data"]["msgs"]["dau"].as_array().unwrap().len(), 3, "giữ tối đa 3 phần tử");
    let tin = &ra["data"]["msgs"]["dau"][0];
    assert_eq!((tin["msgId"].as_str(), tin["actionId"].as_str()), (Some("dãy(19):7161"), Some("dãy(13):8596")));
    assert_eq!((tin["content"].as_str(), tin["uidFrom"].as_str()), (Some("chuỗi(14)"), Some("999999999")), "nội dung, uid không giữ");
    assert!(!ra.to_string().contains("0901234567") && !ra.to_string().contains("123456789"));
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

/// `lastActionId` trong câu trả lời 510 (số lớn đã đổi thành chuỗi), nếu có.
fn lay_last_action_id(giai: &Value) -> Option<String> {
    let mut g = giai.clone();
    productplanner::autozalo::mahoa::so_lon_thanh_chuoi(&mut g);
    match &g["data"]["lastActionId"] {
        Value::String(s) if !s.is_empty() => Some(s.clone()),
        Value::Number(n) => Some(n.to_string()),
        _ => None,
    }
}

#[test]
#[ignore = "cần Chrome Automating 9222 đã đăng nhập Zalo; chạy: cargo test --test autozalo_p5_quan_sat p5_gui_thu_mot_khung -- --ignored --nocapture"]
fn p5_gui_thu_mot_khung() {
    let Some((k, tab, nc)) = mo_zalo_that() else { return };
    let phien = Some(tab.phien.as_str());
    let het = Duration::from_secs(10);
    k.lenh(phien, "Network.enable", json!({}), het).expect("Network.enable");
    k.lenh(phien, "Page.reload", json!({}), het).expect("Page.reload");

    let mut nghe = BoNghe::moi(&nc.uid, &nc.ws);
    // requestId → (host socket Zalo, khoá GCM)
    let mut khoa: HashMap<String, (String, Option<String>)> = HashMap::new();
    let mut last_id: Option<String> = None;
    let mut host_dung = String::new();
    let luc = || std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_millis() as i64);

    // Một bước bơm: đưa sự kiện cho BoNghe và tự giải 510/1 Zalo Web nhận để lấy lastActionId.
    let mut bom = |nghe: &mut BoNghe, last_id: &mut Option<String>, host_dung: &mut String, cho: Duration| {
        let Some(ev) = k.nhan_su_kien(cho) else { return };
        if ev.phien.as_deref() != phien {
            return;
        }
        nghe.xu_ly_cdp(&ev, luc());
        let p = &ev.params;
        let Some(id) = p["requestId"].as_str() else { return };
        match ev.method.as_str() {
            "Network.webSocketCreated" => {
                if let Some(u) = p["url"].as_str().filter(|u| nc.ws.iter().any(|w| host(w) == host(u))) {
                    host_dung.clone_from(&host(u));
                    khoa.insert(id.to_owned(), (host(u), None));
                }
            }
            "Network.webSocketClosed" => {
                khoa.remove(id);
            }
            "Network.webSocketFrameReceived" if khoa.contains_key(id) => {
                let r = &p["response"];
                if r["opcode"].as_u64() != Some(2) {
                    return;
                }
                let Some(b) =
                    r["payloadData"].as_str().and_then(|s| base64::engine::general_purpose::STANDARD.decode(s).ok())
                else {
                    return;
                };
                let Some((v, cmd, sub)) = tieu_de_khung(&b) else { return };
                let than: Value = serde_json::from_slice(&b[4..]).unwrap_or(Value::Null);
                if (v, cmd, sub) == (1, 1, 1) {
                    if let (Some(key), Some(s)) = (than["key"].as_str(), khoa.get_mut(id)) {
                        s.1 = Some(key.to_owned());
                    }
                } else if cmd == 510 && last_id.is_none() {
                    let key = khoa.get(id).and_then(|s| s.1.clone());
                    if let Ok(g) = giai_su_kien(&than, key.as_deref()) {
                        *last_id = lay_last_action_id(&g);
                    }
                }
            }
            _ => {}
        }
    };

    let han = Instant::now() + Duration::from_secs(60);
    while Instant::now() < han && !(nghe.trang_thai() == TrangThaiNghe::DangNghe && last_id.is_some()) {
        bom(&mut nghe, &mut last_id, &mut host_dung, Duration::from_secs(1));
    }
    if nghe.trang_thai() != TrangThaiNghe::DangNghe || last_id.is_none() {
        panic!(
            "sau 60 giây: trạng thái nghe {:?}, có lastActionId: {} (cần khoá GCM từ khung 1/1/1 và câu trả lời 510 của Zalo Web)",
            nghe.trang_thai(),
            last_id.is_some()
        );
    }
    let moc = last_id.clone().unwrap();

    let id = format!("{TIEN_TO_ID}gui_thu_1");
    let khung = dung_khung_gui(&YeuCauWs::tin_cu(510, Some(&moc)), &id).expect("dựng khung 510");
    nghe.dang_cho(510, &id);
    let socket = tim_socket(&k, &tab, &nc.ws).expect("tim_socket");
    let ket_qua_gui = gui(&k, &tab, &socket, &khung);

    let mut tra_loi = None;
    let han = Instant::now() + Duration::from_secs(10);
    if ket_qua_gui.is_ok() {
        while tra_loi.is_none() && Instant::now() < han {
            bom(&mut nghe, &mut last_id, &mut host_dung, Duration::from_secs(1));
            tra_loi = nghe.lay_tra_loi().into_iter().find(|t| t.id == id);
        }
    }
    tha(&k, &tab);
    ket_qua_gui.expect("gửi khung 510");
    let tl = tra_loi.expect("không có trả lời 510 trong 10 giây");
    let giai = tl.ket_qua.expect("trả lời 510 lỗi");
    let cau = cau_truc(&giai);
    println!("trả lời 510 (cấu trúc): {}", serde_json::to_string_pretty(&cau).unwrap());
    // Zalo phải trả lại đúng id AutoZalo đặt (không chỉ khớp theo lệnh đang chờ)
    let id_tra_ve = giai["data"]["reqId"].as_str().map(str::to_owned);
    ghi_ket_qua("gui_thu", &json!({"socket_host": host_dung, "socket_object": socket.len(), "id_gui": id,
                                   "id_tra_ve": id_tra_ve, "id_khop": id_tra_ve.as_deref() == Some(id.as_str()), "tra_loi": cau}));
    assert_eq!(giai["error_code"].as_i64(), Some(0), "error_code của trả lời 510 khác 0");
    assert_eq!(id_tra_ve.as_deref(), Some(id.as_str()), "Zalo không trả lại id {id} trong data.reqId");
    println!("Xem tab Zalo: không báo lỗi, không có tin trùng, vẫn nhắn được");
}

/// Cổng nạp libzproto (P5 Task 11, Ruling 6): CSP thật của chat.zalo.me có để WebAssembly chạy trong isolated world
/// AutoZalo không, và HTML (tìm tên script worker) lấy được từ đâu. Chỉ nạp libzproto rồi sinh khoá tại chỗ với id bỏ đi
/// (`mo_lan`, `khoa_tam`, rồi `dong_lan`): không gửi khung WebSocket nào, không yêu cầu nào tới điện thoại, không tải lại
/// tab. `nap.json` chỉ ghi độ dài khoá công khai, không ghi khoá.
#[test]
#[ignore = "cần Chrome Automating 9222 đã đăng nhập Zalo; chạy: cargo test --test autozalo_p5_quan_sat p5_nap_libzproto -- --ignored --nocapture"]
fn p5_nap_libzproto() {
    let Some((k, tab, _nc)) = mo_zalo_that() else { return };
    // cùng cách `nap` tìm script worker
    let html = match tim_worker(&k, &tab) {
        Ok((_, NguonHtml::Cache)) => "cache",
        Ok((_, NguonHtml::Dom)) => "dom",
        Err(_) => "khong_doc_duoc",
    };
    let user_agent = doc_trong_tab(&k, &tab, "navigator.userAgent").ok().filter(Value::is_string).unwrap_or(Value::Null);
    let do_dai = |b64: &str| base64::engine::general_purpose::STANDARD.decode(b64).ok().map(|b| b.len());

    let (ket_qua_nap, ik_do_dai, ek_do_dai, loi_khoa) = match nap(&k, &tab) {
        Err(e) => (e, None, None, None),
        Ok(()) => {
            const ID_LAN: &str = "az_cong_nap";
            let ik = mo_lan(&k, &tab, ID_LAN);
            let ek = ik.as_ref().ok().map(|_| khoa_tam(&k, &tab, ID_LAN, "az_cong_nap_sync"));
            dong_lan(&k, &tab, ID_LAN);
            let loi = match (&ik, &ek) {
                (Err(e), _) | (_, Some(Err(e))) => Some(e.clone()),
                _ => None,
            };
            let ek_do_dai = ek.and_then(Result::ok).and_then(|s| do_dai(&s));
            ("ok".to_owned(), ik.ok().and_then(|s| do_dai(&s)), ek_do_dai, loi)
        }
    };
    let kq = json!({
        "nap": ket_qua_nap,
        "html": html,
        "ik_do_dai": ik_do_dai,
        "ek_do_dai": ek_do_dai,
        "user_agent": user_agent,
        // lỗi của mo_lan/khoa_tam khi nạp được mà không sinh được khoá (không chứa khoá)
        "loi_khoa": loi_khoa,
    });
    println!("{}", serde_json::to_string_pretty(&kq).unwrap());
    ghi_ket_qua("nap", &kq);
    assert_eq!(kq["nap"], "ok", "nạp libzproto lỗi, xem nap.json");
    assert!(ik_do_dai.is_some_and(|n| n > 0) && ek_do_dai.is_some_and(|n| n > 0), "không sinh được khoá, xem nap.json");
}

/// Cổng mốc (nghiệm thu P5, mục 4.4): mốc `510_1` AutoZalo ghi từ khung 501/551 có cùng dãy số với id hàng đợi 510 không.
/// Tải lại tab (bắt khoá), rồi chỉ nghe 120 giây, không gửi gì. Ghi mọi khung 501/551/521/612 và các khung 510/511/610/611
/// gửi/nhận của Zalo Web dưới dạng `day_so` (độ dài + 4 chữ số đầu của id, không nội dung) vào `quan_sat_moc.json`.
#[test]
#[ignore = "cần Chrome Automating 9222 đã đăng nhập Zalo; chạy: cargo test --test autozalo_p5_quan_sat p5_quan_sat_moc -- --ignored --nocapture"]
fn p5_quan_sat_moc() {
    let Some((k, tab, nc)) = mo_zalo_that() else { return };
    let phien = Some(tab.phien.as_str());
    let het = Duration::from_secs(10);
    k.lenh(phien, "Network.enable", json!({}), het).expect("Network.enable");
    k.lenh(phien, "Page.reload", json!({}), het).expect("Page.reload");
    println!("Trong 120 giây: chờ khoảng 15 giây cho tab tải xong, rồi từ điện thoại nhắn 1 tin 1-1, 1 tin nhóm, thả 1 bày tỏ");

    // requestId → khoá GCM (chỉ socket Zalo)
    let mut socket: HashMap<String, Option<String>> = HashMap::new();
    let mut khung: Vec<Value> = Vec::new();
    let ket_thuc = Instant::now() + Duration::from_secs(120);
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
                    socket.insert(id.to_owned(), None);
                }
                continue;
            }
            "Network.webSocketFrameSent" => true,
            "Network.webSocketFrameReceived" => false,
            _ => continue,
        };
        if !socket.contains_key(id) || p["response"]["opcode"].as_u64() != Some(2) {
            continue;
        }
        let Some(b) = p["response"]["payloadData"].as_str().and_then(|s| base64::engine::general_purpose::STANDARD.decode(s).ok())
        else {
            continue;
        };
        let Some((v, cmd, sub)) = tieu_de_khung(&b) else { continue };
        let than: Value = serde_json::from_slice(&b[4..]).unwrap_or(Value::Null);
        if !gui && (v, cmd, sub) == (1, 1, 1) {
            if let Some(key) = than["key"].as_str() {
                socket.insert(id.to_owned(), Some(key.to_owned()));
            }
            continue;
        }
        if !CMD_GIAI.contains(&u64::from(cmd)) {
            continue;
        }
        let noi_dung = if gui {
            day_so(&than)
        } else {
            match giai_su_kien(&than, socket.get(id).cloned().flatten().as_deref()) {
                Ok(mut g) => {
                    productplanner::autozalo::mahoa::so_lon_thanh_chuoi(&mut g);
                    day_so(&g)
                }
                Err(e) => json!({"loi": e}),
            }
        };
        let huong = if gui { "gui" } else { "nhan" };
        println!("{huong:<5} {cmd:>4}/{sub} lastActionId={} lastId={}", noi_dung["data"]["lastActionId"], noi_dung["lastId"]);
        khung.push(json!({"huong": huong, "tieu_de": [v, cmd, sub], "giay": 120 - con.as_secs(), "noi_dung": noi_dung}));
    }
    let co_501 = khung.iter().any(|k| k["huong"] == "nhan" && [501, 551].contains(&k["tieu_de"][1].as_u64().unwrap_or(0)));
    ghi_ket_qua("quan_sat_moc", &json!({"so_khung": khung.len(), "co_tin_1_1": co_501, "khung": khung}));
    assert!(co_501, "không thấy khung 501/551 nào: nhắn tin 1-1 trong lúc cổng chạy rồi chạy lại");
}

/// Mốc `510_1` AutoZalo đang lưu trong `data/autozalo.db` (app phải đã thoát hẳn).
fn moc_510_da_luu() -> Option<String> {
    let duong_dan = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../data/autozalo.db");
    let c = rusqlite::Connection::open_with_flags(&duong_dan, rusqlite::OpenFlags::SQLITE_OPEN_READ_ONLY).ok()?;
    let v: String = c.query_row("SELECT value FROM cai_dat WHERE key = 'bu.moc.510_1'", [], |r| r.get(0)).ok()?;
    serde_json::from_str::<String>(&v).ok().or(Some(v))
}

/// Tóm tắt câu trả lời 510: số tin, `more`, `lastActionId`, `queueStatus` (dạng `day_so`), và có chứa tin vừa nhận trực
/// tiếp (so `msgId`, không ghi id).
fn tom_tat_510(giai: &Value, vua_nhan: &[String]) -> Value {
    let mut g = giai.clone();
    productplanner::autozalo::mahoa::so_lon_thanh_chuoi(&mut g);
    let d = &g["data"];
    let msgs = d["msgs"].as_array().cloned().unwrap_or_default();
    let co = msgs.iter().any(|m| m["msgId"].as_str().is_some_and(|id| vua_nhan.iter().any(|x| x == id)));
    json!({"error_code": g["error_code"], "so_tin": msgs.len(), "co_tin_vua_nhan": co, "more": d["more"],
           "lastActionId": day_so(&json!({"lastActionId": d["lastActionId"]}))["lastActionId"],
           "queueStatus": day_so(&d["queueStatus"]), "tin": day_so(&json!({"msgs": msgs}))["msgs"]})
}

/// Cổng bù thử 510 (nghiệm thu P5, mục 4.4): Zalo có trả lại tin 1-1 tab đã nhận trực tiếp khi AutoZalo hỏi hàng đợi 510
/// từ mốc đang lưu không. App thoát hẳn, tab Zalo mở. Tải lại tab (bắt khoá), chờ người dùng nhắn 1 tin 1-1 từ điện thoại
/// (tab nhận trực tiếp), rồi gửi đúng yêu cầu 510 của phần bù từ mốc đã lưu (`first: true`), lần hai `first: false`.
/// Ghi `bu_thu_510.json` (độ dài + 4 chữ số đầu của id, không nội dung).
#[test]
#[ignore = "app thoát hẳn, Chrome Automating 9222 đã đăng nhập Zalo; chạy: cargo test --test autozalo_p5_quan_sat p5_bu_thu_510 -- --ignored --nocapture"]
fn p5_bu_thu_510() {
    let moc = moc_510_da_luu().expect("không đọc được bu.moc.510_1 trong data/autozalo.db (app phải đã thoát hẳn, đã có mốc)");
    let Some((k, tab, nc)) = mo_zalo_that() else { return };
    let phien = Some(tab.phien.as_str());
    let het = Duration::from_secs(10);
    k.lenh(phien, "Network.enable", json!({}), het).expect("Network.enable");
    k.lenh(phien, "Page.reload", json!({}), het).expect("Page.reload");

    let mut nghe = BoNghe::moi(&nc.uid, &nc.ws);
    let mut khoa: HashMap<String, Option<String>> = HashMap::new();
    let mut vua_nhan: Vec<String> = Vec::new();
    let mut moc_501: Vec<Value> = Vec::new();
    let luc = || std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_millis() as i64);
    // Một bước bơm: đưa sự kiện cho BoNghe; khung 501/551 nhận trực tiếp ghi msgId (để so) và lastActionId (day_so).
    let mut bom = |nghe: &mut BoNghe, vua_nhan: &mut Vec<String>, moc_501: &mut Vec<Value>, cho: Duration| {
        let Some(ev) = k.nhan_su_kien(cho) else { return };
        if ev.phien.as_deref() != phien {
            return;
        }
        nghe.xu_ly_cdp(&ev, luc());
        let p = &ev.params;
        let Some(id) = p["requestId"].as_str() else { return };
        match ev.method.as_str() {
            "Network.webSocketCreated" if p["url"].as_str().is_some_and(|u| nc.ws.iter().any(|w| host(w) == host(u))) => {
                khoa.insert(id.to_owned(), None);
            }
            "Network.webSocketFrameReceived" if khoa.contains_key(id) && p["response"]["opcode"].as_u64() == Some(2) => {
                let Some(b) = p["response"]["payloadData"].as_str().and_then(|s| base64::engine::general_purpose::STANDARD.decode(s).ok())
                else {
                    return;
                };
                let Some((v, cmd, sub)) = tieu_de_khung(&b) else { return };
                let than: Value = serde_json::from_slice(&b[4..]).unwrap_or(Value::Null);
                if (v, cmd, sub) == (1, 1, 1) {
                    if let Some(key) = than["key"].as_str() {
                        khoa.insert(id.to_owned(), Some(key.to_owned()));
                    }
                } else if cmd == 501 || cmd == 551 {
                    if let Ok(mut g) = giai_su_kien(&than, khoa.get(id).cloned().flatten().as_deref()) {
                        productplanner::autozalo::mahoa::so_lon_thanh_chuoi(&mut g);
                        for m in g["data"]["msgs"].as_array().into_iter().flatten() {
                            if let Some(i) = m["msgId"].as_str() {
                                vua_nhan.push(i.to_owned());
                            }
                        }
                        moc_501.push(json!({"cmd": cmd, "lastActionId": day_so(&json!({"lastActionId": g["data"]["lastActionId"]}))["lastActionId"]}));
                    }
                }
            }
            _ => {}
        }
    };

    let han = Instant::now() + Duration::from_secs(60);
    while Instant::now() < han && nghe.trang_thai() != TrangThaiNghe::DangNghe {
        bom(&mut nghe, &mut vua_nhan, &mut moc_501, Duration::from_secs(1));
    }
    assert_eq!(nghe.trang_thai(), TrangThaiNghe::DangNghe, "60 giây chưa bắt được khoá của tab Zalo");
    println!("Mốc 510_1 đã lưu: {}", day_so(&json!({"lastId": moc}))["lastId"]);
    println!("Trong 90 giây: nhắn 1 tin 1-1 từ điện thoại (tab sẽ nhận trực tiếp)");
    let han = Instant::now() + Duration::from_secs(90);
    while Instant::now() < han && vua_nhan.is_empty() {
        bom(&mut nghe, &mut vua_nhan, &mut moc_501, Duration::from_secs(1));
    }
    assert!(!vua_nhan.is_empty(), "90 giây không thấy tin 1-1 (khung 501/551) nào tới tab: chạy lại và nhắn sớm hơn");
    println!("đã thấy tin 1-1 tới tab; chờ 5 giây rồi hỏi hàng đợi 510 từ mốc đã lưu");
    let cho_them = Instant::now() + Duration::from_secs(5);
    while Instant::now() < cho_them {
        bom(&mut nghe, &mut vua_nhan, &mut moc_501, Duration::from_millis(500));
    }

    let socket = tim_socket(&k, &tab, &nc.ws).expect("tim_socket");
    let mut lan: Vec<Value> = Vec::new();
    for (i, first) in [(1, true), (2, false)] {
        let id = format!("{TIEN_TO_ID}bu_thu_{i}");
        let mut yc = YeuCauWs::tin_cu(510, Some(&moc));
        yc.data["first"] = json!(first);
        let khung = dung_khung_gui(&yc, &id).expect("dựng khung 510");
        nghe.dang_cho(510, &id);
        gui(&k, &tab, &socket, &khung).expect("gửi khung 510");
        let mut tl = None;
        let han = Instant::now() + Duration::from_secs(10);
        while tl.is_none() && Instant::now() < han {
            bom(&mut nghe, &mut vua_nhan, &mut moc_501, Duration::from_secs(1));
            tl = nghe.lay_tra_loi().into_iter().find(|t| t.id == id);
        }
        let muc = match tl.map(|t| t.ket_qua) {
            Some(Ok(g)) => tom_tat_510(&g, &vua_nhan),
            Some(Err(e)) => json!({"loi": e}),
            None => json!({"loi": "không có trả lời trong 10 giây"}),
        };
        println!("510 first={first}: số tin {}, có tin vừa nhận {}, more {}, lastActionId {}",
                 muc["so_tin"], muc["co_tin_vua_nhan"], muc["more"], muc["lastActionId"]);
        lan.push(json!({"first": first, "tra_loi": muc}));
    }
    tha(&k, &tab);
    ghi_ket_qua("bu_thu_510", &json!({"moc_da_luu": day_so(&json!({"lastId": moc}))["lastId"], "so_tin_vua_nhan": vua_nhan.len(),
                                      "khung_truc_tiep": moc_501, "lan": lan}));
    println!("Xem tab Zalo: không báo lỗi, không có tin trùng");
}

#[test]
fn tom_tat_510_khong_giu_noi_dung() {
    let g = json!({"error_code": 0, "data": {"more": 0, "lastActionId": "14862358460000",
        "queueStatus": {"510_1": {"lastId": "14862358460000", "ids": [], "evict": 1}},
        "msgs": [{"msgId": "7200000000000000001", "content": "Gọi 0901234567"}, {"msgId": "7200000000000000002"}]}});
    let t = tom_tat_510(&g, &["7200000000000000002".to_owned()]);
    assert_eq!((t["so_tin"].clone(), t["co_tin_vua_nhan"].clone(), t["lastActionId"].clone()),
               (json!(2), json!(true), json!("dãy(14):1486")));
    assert_eq!(t["queueStatus"]["510_1"]["lastId"], "dãy(14):1486");
    assert!(!t.to_string().contains("0901234567") && !t.to_string().contains("7200000000000000002"));
    assert_eq!(tom_tat_510(&g, &[])["co_tin_vua_nhan"], false);
}
