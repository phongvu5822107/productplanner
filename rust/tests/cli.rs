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
    for lenh in ["server", "mcp-tra", "lam-sach-mau", "thu-claude-bom"] {
        assert!(chu.contains(lenh), "--help thiếu lệnh {lenh}:\n{chu}");
    }
}

#[test]
fn lenh_clone_khong_con() {
    let tmp = tempfile::tempdir().unwrap();
    let out = chay(&["--data", tmp.path().to_str().unwrap(), "clone"]);
    assert!(!out.status.success());
    assert!(String::from_utf8_lossy(&out.stderr).contains("unrecognized subcommand"));
}

#[test]
fn nhap_flowdeck_cli_khong_dung_db_chinh() {
    let t = tempfile::tempdir().unwrap();
    let source = t.path().join("source");
    let data = t.path().join("data");
    std::fs::create_dir_all(source.join("workflows")).unwrap();
    std::fs::create_dir_all(&data).unwrap();
    let dbs=["productplanner.db","todo.db","bom.db","dat_hang.db"];
    for db in dbs {std::fs::write(data.join(db), format!("unchanged {db}")).unwrap();}
    std::fs::write(source.join("workflows/a.json"), r#"{"id":"a","name":"A","nodes":[],"edges":[]}"#).unwrap();
    let run = |source: &std::path::Path| Command::new(env!("CARGO_BIN_EXE_ProductPlanner"))
        .arg("--data").arg(&data).args(["--port", "0", "nhap-flowdeck"]).arg(source).output().unwrap();
    let out = run(&source);
    assert_eq!(out.status.code(), Some(0), "{}", String::from_utf8_lossy(&out.stderr));
    assert!(data.join("flow.db").is_file());
    for db in dbs {assert_eq!(std::fs::read(data.join(db)).unwrap(),format!("unchanged {db}").as_bytes());}
    assert_eq!(run(&t.path().join("missing")).status.code(), Some(2));
}

#[test]
fn nhap_flowdeck_tu_choi_khi_app_dang_chay(){
    use std::io::{Read,Write};
    let t=tempfile::tempdir().unwrap();
    let socket=std::net::TcpListener::bind(("127.0.0.1",0)).unwrap();
    let port=socket.local_addr().unwrap().port();
    let server=std::thread::spawn(move||{
        let (mut client,_)=socket.accept().unwrap();
        client.set_read_timeout(Some(std::time::Duration::from_secs(5))).unwrap();
        let mut buf=[0;1024];assert!(client.read(&mut buf).unwrap()>0);
        let body=serde_json::json!({"app":productplanner::server::APP_SIGNATURE}).to_string();
        write!(client,"HTTP/1.1 200 OK\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",body.len(),body).unwrap();
    });
    let out=Command::new(env!("CARGO_BIN_EXE_ProductPlanner")).arg("--data").arg(t.path().join("data"))
        .args(["--port",&port.to_string(),"nhap-flowdeck"]).arg(t.path()).output().unwrap();
    server.join().unwrap();
    assert_eq!(out.status.code(),Some(1));assert!(String::from_utf8_lossy(&out.stderr).contains("Thoát hẳn app"));
    assert!(!t.path().join("data").exists());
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
