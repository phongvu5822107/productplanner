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
    let t = tempfile::tempdir().unwrap();
    let cong = std::net::TcpListener::bind("127.0.0.1:0").unwrap().local_addr().unwrap().port();
    let mut con = Command::new(env!("CARGO_BIN_EXE_ProductPlanner"))
        .arg("--data").arg(t.path().join("data")).arg("--out").arg(t.path().join("out"))
        .args(["--port", &cong.to_string(), "server"])
        .stdout(std::process::Stdio::null()).spawn().unwrap();
    let han = Instant::now() + Duration::from_secs(20);
    let mut s = loop {
        if let Ok(s) = std::net::TcpStream::connect(("127.0.0.1", cong)) {
            break s;
        }
        assert!(Instant::now() < han, "server không lên");
        std::thread::sleep(Duration::from_millis(50));
    };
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
