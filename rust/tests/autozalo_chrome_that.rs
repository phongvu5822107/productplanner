//! Bộ thử với Chrome thật (plan P3 Task 2, spec R6): phát lại mọi fixture `yeu_cau/` qua Chrome headless thật và một
//! Zalo giả HTTPS (`fixtures/autozalo/zalo_gia/zalo_gia.py`, Python thư viện chuẩn). Bắt lỗi mà `ChromeGia` không
//! thấy: CDP thật, isolated world, `fetch` khác origin (CORS), chứng chỉ, multipart. Chạy riêng:
//!
//!     cargo test --test autozalo_chrome_that -- --ignored
//!
//! Biến môi trường: `AUTOZALO_CHROME` (Chrome), `AUTOZALO_PYTHON` (Python 3), `AUTOZALO_OPENSSL` (openssl, để sinh
//! chứng chỉ tự ký vào thư mục tạm). Thiếu một trong ba → in "bỏ qua: …" và coi là đạt. Chrome chạy với profile và
//! cổng debug riêng, không đụng Chrome Automating của người dùng.
mod common;

use std::io::{BufRead, BufReader, Read, Write};
use std::net::{TcpListener, TcpStream};
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::thread;
use std::time::{Duration, Instant};

use common::yeu_cau::{cac_ca, ngu_canh, ngu_canh_cua_ca};
use common::HeThongGia;
use productplanner::autozalo::cdp::{dia_chi_ws, KetNoiCdp};
use productplanner::autozalo::chrome::{tim_tab, TabZalo};
use productplanner::autozalo::ham::chung::LoiZalo;
use productplanner::autozalo::ham::{cac_ham_da_port, goi_ham, LoiGoi, MoiTruong};
use productplanner::autozalo::mahoa::so_lon_thanh_chuoi;
use productplanner::autozalo::vanchuyen::doc_trong_tab;
use serde_json::{json, Value};

/// Hàm đã port không gọi mạng theo fixture (zca-js trả đối tượng nội bộ).
const KHONG_FIXTURE: [&str; 2] = ["getContext", "getCookie"];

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
fn chay_zalo_gia(python: &Path, thu_muc_cert: &Path) -> (TienTrinh, u16, u16) {
    let kich_ban = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/autozalo/zalo_gia/zalo_gia.py");
    let mut con = Command::new(python)
        .arg("-u")
        .arg(&kich_ban)
        .arg(thu_muc_cert)
        .stdout(Stdio::piped())
        .stderr(Stdio::inherit())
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

#[test]
#[ignore = "cần Chrome, Python 3 và openssl; chạy: cargo test --test autozalo_chrome_that -- --ignored"]
fn chrome_that_phat_lai_moi_fixture() {
    let chrome = tim("AUTOZALO_CHROME",
                     &["google-chrome", "google-chrome-stable", "chromium", "chromium-browser",
                       r"C:\Program Files\Google\Chrome\Application\chrome.exe"],
                     &["--version"]);
    let python = tim("AUTOZALO_PYTHON", &["python3", "python"], &["--version"]);
    let openssl = tim("AUTOZALO_OPENSSL",
                      &["openssl", r"C:\Program Files\Git\usr\bin\openssl.exe", r"C:\Program Files\Git\mingw64\bin\openssl.exe"],
                      &["version"]);
    let (Some(chrome), Some(python), Some(openssl)) = (chrome, python, openssl) else {
        eprintln!("bỏ qua: thiếu Chrome, Python 3 hoặc openssl (đặt AUTOZALO_CHROME / AUTOZALO_PYTHON / AUTOZALO_OPENSSL)");
        return;
    };

    let cong_debug = cong_trong();
    let thu_muc = ThuMucTam(std::env::temp_dir().join(format!("chrome-that-{}-{cong_debug}", std::process::id())));
    let tam = thu_muc.0.clone();
    std::fs::create_dir_all(&tam).unwrap();
    sinh_chung_chi(&openssl, &tam);
    let (_zalo, cong_https, cong_dk) = chay_zalo_gia(&python, &tam);
    let _chrome = chay_chrome(&chrome, cong_debug, cong_https, &tam.join("profile"));

    let url = cho(Duration::from_secs(15), || dia_chi_ws(cong_debug, Duration::from_secs(2)).ok())
        .expect("Chrome headless không mở cổng debug");
    let k = KetNoiCdp::noi(&url).expect("nối CDP");
    let tab: TabZalo = cho(Duration::from_secs(15), || tim_tab(&k).ok().flatten()).expect("không thấy tab chat.zalo.me");
    // URL của target đổi ngay khi bắt đầu điều hướng; chờ trang Zalo giả tải xong thật (origin đúng) mới gọi hàm
    cho(Duration::from_secs(15), || {
        (doc_trong_tab(&k, &tab, "location.origin").ok()? == json!("https://chat.zalo.me")).then_some(())
    })
    .expect("trang https://chat.zalo.me/ của Zalo giả không tải xong");

    let he = HeThongGia::moi();
    let nc_chung = ngu_canh();
    let (mut so_ham, mut so_ca) = (0, 0);
    for ham in cac_ham_da_port().into_iter().filter(|h| !KHONG_FIXTURE.contains(h)) {
        so_ham += 1;
        for ca in cac_ca(ham) {
            so_ca += 1;
            let hang: Vec<Value> = ca["yeu_cau"].as_array().unwrap().iter().map(|yc| yc["phan_hoi"].clone()).collect();
            dieu_khien(cong_dk, "POST", "/hang", Some(&Value::Array(hang).to_string()));
            let nc = ngu_canh_cua_ca(&ca, &nc_chung);
            let kq = goi_ham(&MoiTruong { kenh: &k, tab: &tab, nc: &nc, he: &he }, ham, &ca["dau_vao"]);
            kiem_ket_qua(ham, &ca, kq);
            let da_nhan: Value = serde_json::from_str(&dieu_khien(cong_dk, "GET", "/da_nhan", None)).unwrap();
            kiem_da_nhan(ham, &ca, &da_nhan);
        }
    }
    eprintln!("chrome thật: {so_ham} hàm, {so_ca} ca");
    assert!(so_ca > 0);
    drop(k);
}
