//! CLI: một file chạy, nhiều lệnh (spec §6.2).
use std::process::Command;

fn chay(args: &[&str]) -> std::process::Output {
    Command::new(env!("CARGO_BIN_EXE_ProductPlanner")).args(args).output().expect("chạy được exe")
}

#[test]
fn cli_co_du_lenh_con() {
    let ra = chay(&["--help"]);
    assert!(ra.status.success(), "--help thoát {:?}", ra.status);
    let chu = String::from_utf8_lossy(&ra.stdout);
    for lenh in ["server", "clone", "mcp-tra", "lam-sach-mau", "thu-claude-bom"] {
        assert!(chu.contains(lenh), "--help thiếu lệnh {lenh}:\n{chu}");
    }
}

/// `ProductPlanner server` dừng bằng Ctrl+C (SIGINT) thì đóng DB như `finally: stop(httpd)`
/// của `server.serve()`: không còn `-wal`, chép riêng file `.db` vẫn đủ dữ liệu.
#[cfg(unix)]
#[test]
fn server_ctrl_c_dong_db() {
    use std::io::{Read, Write};
    use std::time::{Duration, Instant};
    use std::io::BufRead;
    let t = tempfile::tempdir().unwrap();
    // `--port 0`: server tự bind một cổng trống rồi in cổng thật. Chọn cổng trước (bind 0 rồi
    // thả) thì tiến trình khác có thể chiếm cổng ở giữa và client nối nhầm vào server đang tắt
    // của nó ("Connection reset by peer" ở Task 26).
    let mut con = Command::new(env!("CARGO_BIN_EXE_ProductPlanner"))
        .arg("--data").arg(t.path().join("data")).arg("--out").arg(t.path().join("out"))
        .args(["--port", "0", "server"])
        .stdout(std::process::Stdio::piped()).spawn().unwrap();
    let mut dong = String::new();
    std::io::BufReader::new(con.stdout.take().unwrap()).read_line(&mut dong).unwrap();
    let cong: u16 = dong.split("http://127.0.0.1:").nth(1).and_then(|x| x.split('/').next())
        .and_then(|x| x.parse().ok()).unwrap_or_else(|| panic!("không đọc được cổng: {dong:?}"));
    assert_ne!(cong, 0);
    let mut s = std::net::TcpStream::connect(("127.0.0.1", cong)).unwrap();
    let than = br#"{"values": {"ui.theme": "dark"}}"#;
    write!(s, "POST /api/ui_settings_set HTTP/1.1\r\nHost: 127.0.0.1:{cong}\r\nContent-Type: application/json\r\n\
               Content-Length: {}\r\nConnection: close\r\n\r\n", than.len()).unwrap();
    s.write_all(than).unwrap();
    let mut tra = String::new();
    s.read_to_string(&mut tra).unwrap();
    assert!(tra.starts_with("HTTP/1.1 200"), "{tra}");
    let wal = t.path().join("data/productplanner.db-wal");
    assert!(wal.exists());
    assert!(Command::new("kill").arg("-INT").arg(con.id().to_string()).status().unwrap().success());
    let han = Instant::now() + Duration::from_secs(10);
    let st = loop {
        if let Some(st) = con.try_wait().unwrap() {
            break st;
        }
        assert!(Instant::now() < han, "server không dừng sau Ctrl+C");
        std::thread::sleep(Duration::from_millis(50));
    };
    assert!(st.success(), "{st:?}");
    assert!(!wal.exists(), "còn -wal sau Ctrl+C");
}

fn fx_lam_sach(ten: &str) -> std::path::PathBuf {
    std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/lam_sach").join(ten)
}

/// Còn rust/.chua-chuyen: không ghi đè app/dat_hang/mau của bản Python đang dùng (spec A3).
#[test]
fn lam_sach_mau_chua_chuyen_khong_ghi_mau_python() {
    let goc = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../..");
    if !goc.join("rust/.chua-chuyen").is_file() {
        return; // đã chuyển hẳn (Task 32): lệnh ghi thẳng vào thư mục mẫu
    }
    let mau = goc.join("app/dat_hang/mau/trinh_chieu.xlsx");
    let truoc = std::fs::read(&mau).unwrap();
    let ra = Command::new(env!("CARGO_BIN_EXE_ProductPlanner"))
        .arg("lam-sach-mau").arg(fx_lam_sach("vao/trinh_chieu.xlsx")).arg(fx_lam_sach("vao/trinh_ky.xlsx"))
        .output().unwrap();
    assert_eq!(ra.status.code(), Some(2), "{}", String::from_utf8_lossy(&ra.stderr));
    assert!(String::from_utf8_lossy(&ra.stderr).contains("--dich"));
    assert_eq!(std::fs::read(&mau).unwrap(), truoc);
}

#[test]
fn lam_sach_mau_ghi_vao_dich_va_in_duong_dan() {
    let t = tempfile::tempdir().unwrap();
    let ra = Command::new(env!("CARGO_BIN_EXE_ProductPlanner"))
        .arg("lam-sach-mau").arg(fx_lam_sach("vao/trinh_chieu.xlsx")).arg(fx_lam_sach("vao/trinh_ky.xlsx"))
        .arg("--dich").arg(t.path()).output().unwrap();
    assert!(ra.status.success(), "{}", String::from_utf8_lossy(&ra.stderr));
    let dong: Vec<String> = String::from_utf8_lossy(&ra.stdout).lines().map(String::from).collect();
    assert_eq!(dong, [t.path().join("trinh_chieu.xlsx").display().to_string(),
                      t.path().join("trinh_ky.xlsx").display().to_string()]);
    // Mẫu còn liên kết: câu lỗi ra stderr, thoát 1 (= SystemExit của bản Python).
    let ra = Command::new(env!("CARGO_BIN_EXE_ProductPlanner"))
        .arg("lam-sach-mau").arg(fx_lam_sach("vao/trinh_chieu.xlsx")).arg(fx_lam_sach("vao/trinh_ky_con_lien_ket.xlsx"))
        .arg("--dich").arg(t.path()).output().unwrap();
    assert_eq!(ra.status.code(), Some(1));
    assert!(String::from_utf8_lossy(&ra.stderr).starts_with("Còn tham chiếu file ngoài ở"));
}
