//! Bộ thử với Chrome thật (plan P3 Task 2, spec R6): phát lại mọi fixture `yeu_cau/` qua Chrome headless thật và một
//! Zalo giả HTTPS (`fixtures/autozalo/zalo_gia/zalo_gia.py`, Python thư viện chuẩn). Bắt lỗi mà `ChromeGia` không
//! thấy: CDP thật, isolated world, `fetch` khác origin (CORS), chứng chỉ, multipart. Chạy riêng:
//!
//!     cargo test --test autozalo_chrome_that -- --ignored
//!
//! Biến môi trường: `AUTOZALO_CHROME` (Chrome), `AUTOZALO_PYTHON` (Python 3), `AUTOZALO_OPENSSL` (openssl, để sinh
//! chứng chỉ tự ký vào thư mục tạm). Thiếu một trong ba → in "bỏ qua: …" và coi là đạt. Chrome chạy với profile và
//! cổng debug riêng, không đụng Chrome Automating của người dùng. Các test mở Chrome chạy lần lượt (`TUAN_TU`).
mod common;

use std::io::{BufRead, BufReader, Read, Write};
use std::net::{TcpListener, TcpStream};
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::Mutex;
use std::thread;
use std::time::{Duration, Instant};

use common::yeu_cau::{cac_ca, he_thong_cua_ca, ngu_canh, ngu_canh_cua_ca, NgheFixture};
use base64::engine::general_purpose::STANDARD;
use base64::Engine;
use common::HeThongGia;
use productplanner::autozalo::cdp::{dia_chi_ws, KenhChrome, KetNoiCdp};
use common::tim_tab::tim_tab;
use productplanner::autozalo::chrome::{trang_thai_tab, TabZalo, TrangThaiTab};
use productplanner::autozalo::ham::chung::LoiZalo;
use productplanner::autozalo::ham::{cac_ham_da_port, goi_ham, LoiGoi, MoiTruong};
use productplanner::autozalo::kenh_ws::{dung_khung_gui, gui, tha, tim_socket, YeuCauWs};
use productplanner::autozalo::mahoa::so_lon_thanh_chuoi;
use productplanner::autozalo::phien::dung_ngu_canh;
use productplanner::autozalo::vanchuyen::{doc_trong_tab, kiem_trang_khi_ket_noi, LOI_DA_TAI_LAI_TRANG_LOI, LOI_TRANG_LOI_MANG};
use serde_json::{json, Value};

/// Hàm đã port không có fixture `yeu_cau/`: getContext, getCookie (zca-js trả đối tượng nội bộ); ba hàm P5 đi qua
/// WebSocket của tab (kiểm bằng `chrome_that_gui_khung_websocket` và bộ đối chiếu `p5/`).
const KHONG_FIXTURE: [&str; 5] = ["getContext", "getCookie", "requestOldMessages", "requestOldReactions", "syncMessages"];
const MUOI_GIAY: Duration = Duration::from_secs(10);
/// Các test mở Chrome chạy lần lượt: hai Chrome song song có thể trùng cổng debug (`cong_trong` nhả cổng rồi mới dùng).
static TUAN_TU: Mutex<()> = Mutex::new(());
/// Client TLS bắt tay xong rồi cắt ngang kết nối (RST, SO_LINGER 0) như Chrome bị tắt trên Windows.
const KICH_BAN_CAT: &str = r#"import socket, ssl, struct, sys
c = ssl.create_default_context(); c.check_hostname = False; c.verify_mode = ssl.CERT_NONE
t = c.wrap_socket(socket.create_connection(("127.0.0.1", int(sys.argv[1]))), server_hostname="chat.zalo.me")
t.setsockopt(socket.SOL_SOCKET, socket.SO_LINGER, struct.pack("hh" if sys.platform == "win32" else "ii", 1, 0))
t.close()
"#;

/// Tiến trình con bị giết khi ra khỏi phạm vi, kể cả khi test hỏng giữa chừng.
struct TienTrinh(Child);

impl Drop for TienTrinh {
    fn drop(&mut self) {
        let _ = self.0.kill();
        let _ = self.0.wait();
    }
}

/// Thư mục tạm của một lần chạy (chứng chỉ, profile Chrome), xoá khi ra khỏi phạm vi. Khai báo trước các tiến trình
/// để được xoá sau cùng, khi Chrome đã thoát.
struct ThuMucTam(PathBuf);

impl Drop for ThuMucTam {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}

fn co_chay(lenh: &Path, doi_so: &[&str]) -> bool {
    Command::new(lenh).args(doi_so).stdout(Stdio::null()).stderr(Stdio::null()).status().is_ok_and(|s| s.success())
}

/// Biến môi trường `bien`, hoặc ứng viên đầu tiên chạy được với `doi_so_thu`.
fn tim(bien: &str, ung_vien: &[&str], doi_so_thu: &[&str]) -> Option<PathBuf> {
    if let Ok(p) = std::env::var(bien) {
        return Some(PathBuf::from(p));
    }
    ung_vien.iter().map(PathBuf::from).find(|p| co_chay(p, doi_so_thu))
}

fn tim_chrome() -> Option<PathBuf> {
    tim("AUTOZALO_CHROME",
        &["google-chrome", "google-chrome-stable", "chromium", "chromium-browser",
          r"C:\Program Files\Google\Chrome\Application\chrome.exe"],
        &["--version"])
}

fn tim_python() -> Option<PathBuf> {
    tim("AUTOZALO_PYTHON", &["python3", "python"], &["--version"])
}

fn tim_openssl() -> Option<PathBuf> {
    tim("AUTOZALO_OPENSSL",
        &["openssl", r"C:\Program Files\Git\usr\bin\openssl.exe", r"C:\Program Files\Git\mingw64\bin\openssl.exe"],
        &["version"])
}

fn cong_trong() -> u16 {
    TcpListener::bind("127.0.0.1:0").unwrap().local_addr().unwrap().port()
}

/// Gọi cổng điều khiển của Zalo giả (HTTP/1.1, đóng kết nối sau mỗi lần), trả thân phản hồi.
fn dieu_khien(cong: u16, method: &str, duong_dan: &str, than: Option<&str>) -> String {
    let mut tcp = TcpStream::connect(("127.0.0.1", cong)).unwrap();
    let than = than.unwrap_or("");
    write!(
        tcp,
        "{method} {duong_dan} HTTP/1.1\r\nHost: 127.0.0.1:{cong}\r\nConnection: close\r\nContent-Type: application/json\r\nContent-Length: {}\r\n\r\n{than}",
        than.len()
    )
    .unwrap();
    let mut ra = String::new();
    tcp.read_to_string(&mut ra).unwrap();
    let (dau, than) = ra.split_once("\r\n\r\n").expect("phản hồi điều khiển không phải HTTP");
    assert!(dau.starts_with("HTTP/1.1 200") || dau.starts_with("HTTP/1.0 200"), "điều khiển {duong_dan}: {dau}");
    than.to_owned()
}

/// Sinh chứng chỉ tự ký cho `chat.zalo.me`, `*.zalo.me`, `*.zalo.test` vào `thu_muc` (chỉ dùng cho test này).
fn sinh_chung_chi(openssl: &Path, thu_muc: &Path) {
    let st = Command::new(openssl)
        .args(["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=chat.zalo.me", "-addext",
               "subjectAltName=DNS:chat.zalo.me,DNS:*.chat.zalo.me,DNS:*.zalo.me,DNS:*.zalo.test", "-keyout"])
        .arg(thu_muc.join("key.pem"))
        .arg("-out")
        .arg(thu_muc.join("cert.pem"))
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .status()
        .expect("chạy openssl");
    assert!(st.success(), "openssl không sinh được chứng chỉ");
}

/// Chạy Zalo giả, trả (tiến trình, cổng HTTPS, cổng điều khiển).
fn chay_zalo_gia(python: &Path, thu_muc_cert: &Path, loi: Stdio) -> (TienTrinh, u16, u16) {
    let kich_ban = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/autozalo/zalo_gia/zalo_gia.py");
    let mut con = Command::new(python)
        .arg("-u")
        .arg(&kich_ban)
        .arg(thu_muc_cert)
        .stdout(Stdio::piped())
        .stderr(loi)
        .spawn()
        .expect("chạy Python");
    let mut dong = String::new();
    BufReader::new(con.stdout.take().unwrap()).read_line(&mut dong).unwrap();
    let tt = TienTrinh(con);
    let v: Value = serde_json::from_str(dong.trim())
        .unwrap_or_else(|_| panic!("không chạy được Zalo giả {}: dòng đầu {dong:?}", kich_ban.display()));
    (tt, v["https"].as_u64().unwrap() as u16, v["dieu_khien"].as_u64().unwrap() as u16)
}

fn chay_chrome(chrome: &Path, cong_debug: u16, cong_https: u16, profile: &Path) -> TienTrinh {
    let mut lenh = Command::new(chrome);
    // --no-proxy-server: proxy của hệ thống/biến môi trường sẽ bỏ qua --host-resolver-rules
    lenh.args(["--headless=new", "--no-first-run", "--no-default-browser-check", "--ignore-certificate-errors",
               "--no-proxy-server"])
        .arg(format!("--remote-debugging-port={cong_debug}"))
        .arg(format!("--user-data-dir={}", profile.display()))
        .arg(format!("--host-resolver-rules=MAP *.zalo.me 127.0.0.1:{cong_https},MAP *.zalo.test 127.0.0.1:{cong_https}"));
    #[cfg(unix)]
    if std::env::var("USER").as_deref() == Ok("root") || std::env::var("HOME").as_deref() == Ok("/root") {
        lenh.arg("--no-sandbox");
    }
    lenh.arg("https://chat.zalo.me/").stdout(Stdio::null()).stderr(Stdio::null());
    TienTrinh(lenh.spawn().expect("chạy Chrome"))
}

fn cho<T>(trong: Duration, mut thu: impl FnMut() -> Option<T>) -> Option<T> {
    let han = Instant::now() + trong;
    loop {
        if let Some(x) = thu() {
            return Some(x);
        }
        if Instant::now() > han {
            return None;
        }
        thread::sleep(Duration::from_millis(250));
    }
}

/// Kết quả như `yeu_cau::kiem_ket_qua`, nhưng với kết quả đã có.
fn kiem_ket_qua(ham: &str, ca: &Value, kq: Result<Value, LoiGoi>) {
    if ca.get("loi_tham_so_mong_doi").is_some() {
        assert!(matches!(kq, Err(LoiGoi::ThamSo(_))), "{ham} {}: mong lỗi tham số, được {kq:?}", ca["dau_vao"]);
        return;
    }
    if let Some(loi) = ca.get("loi_mong_doi") {
        let mong_doi = LoiZalo::Zalo {
            ma: loi["ma"].as_i64().unwrap(),
            thong_bao: loi["thong_bao"].as_str().unwrap().to_owned(),
        };
        assert_eq!(kq, Err(LoiGoi::Zalo(mong_doi)), "{ham} {}", ca["dau_vao"]);
        return;
    }
    let mut v = kq.unwrap_or_else(|e| panic!("{ham} {}: {e:?}", ca["dau_vao"]));
    so_lon_thanh_chuoi(&mut v);
    assert_eq!(v, ca["ket_qua_mong_doi"], "{ham} {}", ca["dau_vao"]);
}

/// Yêu cầu Zalo giả đã nhận, so với yêu cầu zca-js đã ghi trong fixture (url, method, body hoặc multipart).
fn kiem_da_nhan(ham: &str, ca: &Value, da_nhan: &Value) {
    let mong_doi: Vec<Value> = ca["yeu_cau"]
        .as_array()
        .unwrap()
        .iter()
        .map(|yc| {
            let mut v = json!({"url": yc["url"], "method": yc["method"]});
            match yc.get("multipart") {
                Some(m) => v["multipart"] = m.clone(),
                None => v["body"] = yc["body"].clone(),
            }
            v
        })
        .collect();
    assert_eq!(da_nhan, &Value::Array(mong_doi), "{ham} {}: yêu cầu Zalo giả nhận", ca["dau_vao"]);
}

/// Chrome headless đã tải https://chat.zalo.me/ của Zalo giả. Trường drop theo thứ tự khai báo: ngắt CDP, tắt Chrome,
/// tắt Zalo giả, sau cùng xoá thư mục tạm (khi Chrome đã thoát).
struct ChromeThat {
    k: KetNoiCdp,
    tab: TabZalo,
    cong_dk: u16,
    _chrome: TienTrinh,
    _zalo: TienTrinh,
    _thu_muc: ThuMucTam,
}

/// Thiếu Chrome, Python 3 hoặc openssl → `None` (in "bỏ qua: …", test coi là đạt).
fn mo_chrome_that() -> Option<ChromeThat> {
    let (Some(chrome), Some(python), Some(openssl)) = (tim_chrome(), tim_python(), tim_openssl()) else {
        eprintln!("bỏ qua: thiếu Chrome, Python 3 hoặc openssl (đặt AUTOZALO_CHROME / AUTOZALO_PYTHON / AUTOZALO_OPENSSL)");
        return None;
    };
    let cong_debug = cong_trong();
    let thu_muc = ThuMucTam(std::env::temp_dir().join(format!("chrome-that-{}-{cong_debug}", std::process::id())));
    let tam = thu_muc.0.clone();
    std::fs::create_dir_all(&tam).unwrap();
    sinh_chung_chi(&openssl, &tam);
    let (zalo, cong_https, cong_dk) = chay_zalo_gia(&python, &tam, Stdio::inherit());
    let chrome = chay_chrome(&chrome, cong_debug, cong_https, &tam.join("profile"));

    let url = cho(Duration::from_secs(15), || dia_chi_ws(cong_debug, Duration::from_secs(2)).ok())
        .expect("Chrome headless không mở cổng debug");
    let k = KetNoiCdp::noi(&url).expect("nối CDP");
    let tab: TabZalo = cho(Duration::from_secs(15), || tim_tab(&k).ok().flatten()).expect("không thấy tab chat.zalo.me");
    // URL của target đổi ngay khi bắt đầu điều hướng; chờ trang Zalo giả tải xong thật (origin đúng) mới gọi hàm
    cho_trang_zalo(&k, &tab).expect("trang https://chat.zalo.me/ của Zalo giả không tải xong");
    Some(ChromeThat { k, tab, cong_dk, _chrome: chrome, _zalo: zalo, _thu_muc: thu_muc })
}

fn cho_trang_zalo(k: &KetNoiCdp, tab: &TabZalo) -> Option<()> {
    cho(Duration::from_secs(15), || (doc_trong_tab(k, tab, "location.origin").ok()? == json!("https://chat.zalo.me")).then_some(()))
}

#[test]
#[ignore = "cần Chrome, Python 3 và openssl; chạy: cargo test --test autozalo_chrome_that -- --ignored"]
fn chrome_that_phat_lai_moi_fixture() {
    let _tuan_tu = TUAN_TU.lock().unwrap_or_else(|e| e.into_inner());
    let Some(ct) = mo_chrome_that() else { return };
    let (k, tab, cong_dk) = (&ct.k, &ct.tab, ct.cong_dk);

    let nc_chung = ngu_canh();
    let (mut so_ham, mut so_ca) = (0, 0);
    for ham in cac_ham_da_port().into_iter().filter(|h| !KHONG_FIXTURE.contains(h)) {
        so_ham += 1;
        for ca in cac_ca(ham) {
            so_ca += 1;
            let hang: Vec<Value> = ca["yeu_cau"].as_array().unwrap().iter().map(|yc| yc["phan_hoi"].clone()).collect();
            dieu_khien(cong_dk, "POST", "/hang", Some(&Value::Array(hang).to_string()));
            let nc = ngu_canh_cua_ca(&ca, &nc_chung);
            let he = he_thong_cua_ca(&ca);
            let nghe = NgheFixture::cua_ca(&ca);
            let kq = goi_ham(&MoiTruong { kenh: k, tab, nc: &nc, he: &he, nghe: Some(&nghe) }, ham, &ca["dau_vao"]);
            kiem_ket_qua(ham, &ca, kq);
            let da_nhan: Value = serde_json::from_str(&dieu_khien(cong_dk, "GET", "/da_nhan", None)).unwrap();
            kiem_da_nhan(ham, &ca, &da_nhan);
        }
    }
    eprintln!("chrome thật: {so_ham} hàm, {so_ca} ca");
    assert!(so_ca > 0);
}

#[test]
#[ignore = "cần Chrome, Python 3 và openssl; chạy: cargo test --test autozalo_chrome_that -- --ignored"]
fn chrome_that_trang_loi_mang() {
    // Máy ngủ dậy: tab Zalo tải lại lúc chưa có mạng → trang lỗi mạng của Chrome, target vẫn báo URL chat.zalo.me.
    let _tuan_tu = TUAN_TU.lock().unwrap_or_else(|e| e.into_inner());
    let Some(ct) = mo_chrome_that() else { return };
    let (k, tab) = (&ct.k, &ct.tab);
    assert_eq!(kiem_trang_khi_ket_noi(k, tab), Ok(()), "trang Zalo: Kết nối đi tiếp như cũ");
    let mat_mang = |mat: bool| {
        let dk = json!({"offline": mat, "latency": 0, "downloadThroughput": -1, "uploadThroughput": -1});
        k.lenh(Some(&tab.phien), "Network.emulateNetworkConditions", dk, MUOI_GIAY).unwrap();
    };
    k.lenh(Some(&tab.phien), "Network.enable", json!({}), MUOI_GIAY).unwrap();
    mat_mang(true);
    k.lenh(Some(&tab.phien), "Page.reload", json!({}), MUOI_GIAY).unwrap();
    cho(Duration::from_secs(15), || doc_trong_tab(k, tab, "location.href").ok()?.as_str()?.starts_with("chrome-error:").then_some(()))
        .expect("mất mạng mà tải lại không ra trang lỗi mạng của Chrome");
    assert!(matches!(trang_thai_tab(k, tab), TrangThaiTab::DaDangNhap), "target vẫn báo URL chat.zalo.me");
    assert_eq!(dung_ngu_canh(k, tab, &HeThongGia::moi()).unwrap_err(), LOI_TRANG_LOI_MANG);
    // có mạng lại: Kết nối tải lại tab, tab về trang Zalo
    mat_mang(false);
    assert_eq!(kiem_trang_khi_ket_noi(k, tab), Err(LOI_DA_TAI_LAI_TRANG_LOI.to_string()));
    cho_trang_zalo(k, tab).expect("Kết nối tải lại tab mà không về trang Zalo");
}

#[test]
#[ignore = "cần Python 3 và openssl; chạy: cargo test --test autozalo_chrome_that -- --ignored"]
fn zalo_gia_khong_in_loi_khi_bi_cat_ket_noi() {
    // Cuối bộ thử Chrome bị tắt; trên Windows các kết nối bị cắt ngang (RST) và Zalo giả in "Exception occurred …".
    let (Some(python), Some(openssl)) = (tim_python(), tim_openssl()) else {
        eprintln!("bỏ qua: thiếu Python 3 hoặc openssl (đặt AUTOZALO_PYTHON / AUTOZALO_OPENSSL)");
        return;
    };
    let thu_muc = ThuMucTam(std::env::temp_dir().join(format!("zalo-gia-cat-{}-{}", std::process::id(), cong_trong())));
    std::fs::create_dir_all(&thu_muc.0).unwrap();
    sinh_chung_chi(&openssl, &thu_muc.0);
    let (mut zalo, cong_https, _) = chay_zalo_gia(&python, &thu_muc.0, Stdio::piped());
    let mut loi = zalo.0.stderr.take().unwrap();
    let cat = Command::new(&python).arg("-c").arg(KICH_BAN_CAT).arg(cong_https.to_string()).status().expect("chạy client TLS");
    assert!(cat.success(), "client TLS không cắt được kết nối");
    thread::sleep(Duration::from_millis(500));
    drop(zalo);
    let mut ra = String::new();
    loi.read_to_string(&mut ra).unwrap();
    assert!(!ra.contains("Exception occurred"), "Zalo giả in lỗi khi kết nối bị cắt ngang:\n{ra}");
}

#[test]
#[ignore = "cần Chrome, Python 3 và openssl; chạy: cargo test --test autozalo_chrome_that -- --ignored"]
fn chrome_that_gui_khung_websocket() {
    // P5: trang Zalo giả mở WebSocket như Zalo Web; AutoZalo tìm socket bằng Runtime.queryObjects trong Chrome thật,
    // gửi khung 510 (sendWs) và 590 (sendRequest) qua chính socket đó; Zalo giả nhận đúng từng byte và trả lời mang id.
    let _tuan_tu = TUAN_TU.lock().unwrap_or_else(|e| e.into_inner());
    let Some(ct) = mo_chrome_that() else { return };
    let (k, tab, cong_dk) = (&ct.k, &ct.tab, ct.cong_dk);
    k.lenh(Some(&tab.phien), "Network.enable", json!({}), MUOI_GIAY).unwrap();
    let hosts = ["wss://ws1-msg.chat.zalo.me".to_owned()];
    let socket = cho(Duration::from_secs(15), || tim_socket(k, tab, &hosts).ok()).expect("queryObjects không thấy WebSocket của trang");
    let khung = [
        dung_khung_gui(&YeuCauWs::tin_cu(510, None), "az_1").unwrap(),
        dung_khung_gui(&YeuCauWs::dong_bo(590, json!({"syncId": "AbCdEfGh0123456789AbCdEfGh012345", "syncType": 0, "toDevice": 0,
                                                       "deviceName": "Chrome - Máy tính ✓"})), "az_2").unwrap(),
    ];
    for b in &khung {
        gui(k, tab, &socket, b).unwrap();
    }
    let mut nhan: Vec<String> = Vec::new();
    cho(MUOI_GIAY, || {
        nhan.extend(serde_json::from_str::<Vec<String>>(&dieu_khien(cong_dk, "GET", "/ws_da_nhan", None)).unwrap());
        (nhan.len() >= khung.len()).then_some(())
    })
    .expect("Zalo giả không nhận đủ khung");
    assert_eq!(nhan, khung.iter().map(|b| STANDARD.encode(b)).collect::<Vec<_>>(), "Zalo giả nhận đúng từng byte");
    let mut tra_loi: Vec<(u16, Value)> = Vec::new();
    cho(MUOI_GIAY, || {
        while let Some(ev) = k.nhan_su_kien(Duration::from_millis(100)) {
            if ev.method != "Network.webSocketFrameReceived" || ev.phien.as_deref() != Some(tab.phien.as_str()) {
                continue;
            }
            let b = STANDARD.decode(ev.params["response"]["payloadData"].as_str().unwrap_or("")).unwrap_or_default();
            if b.len() > 4 && b[0] == 1 {
                let goi: Value = serde_json::from_slice(&b[4..]).unwrap();
                tra_loi.push((u16::from_le_bytes([b[1], b[2]]), goi["data"]["reqId"].clone()));
            }
        }
        (tra_loi.len() >= khung.len()).then_some(())
    })
    .expect("CDP không thấy câu trả lời của Zalo giả");
    assert_eq!(tra_loi, vec![(510, json!("az_1")), (590, json!("az_2"))]);
    tha(k, tab);
}
