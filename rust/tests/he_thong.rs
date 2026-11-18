//! `he_thong` — lệnh ngoài thật trên Windows/Unix và hệ thống giả của test.
mod common;

use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::OnceLock;
use std::time::{Duration, Instant};

use common::{HeThongGia, LanGoi, lenh};
use productplanner::he_thong::{ChayOpt, HeThong, HeThongThat, KetQuaLenh, Luong, DONG_TOI_DA};

fn con(mode: &str) -> Vec<String> {
    static FIXTURE: OnceLock<tempfile::TempDir> = OnceLock::new();
    let dir = FIXTURE.get_or_init(|| {
        let dir = tempfile::tempdir().unwrap();
        let output = std::process::Command::new("rustc")
            .arg(std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/gia/he_thong_con.rs")).arg("--edition=2024")
            .arg("-o").arg(dir.path().join(format!("he_thong_con{}", std::env::consts::EXE_SUFFIX)))
            .output().expect("rustc cho tiến trình test");
        assert!(output.status.success(), "{}", String::from_utf8_lossy(&output.stderr));
        dir
    });
    vec![dir.path().join(format!("he_thong_con{}", std::env::consts::EXE_SUFFIX)).to_str().unwrap().into(), mode.into()]
}

fn con_song(pid: u32) -> bool {
    #[cfg(windows)]
    unsafe {
        use windows_sys::Win32::System::Threading::{OpenProcess, GetExitCodeProcess, PROCESS_QUERY_LIMITED_INFORMATION};
        let handle = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
        if handle.is_null() { return false; }
        let mut code = 0;
        let ok = GetExitCodeProcess(handle, &mut code);
        windows_sys::Win32::Foundation::CloseHandle(handle);
        ok != 0 && code == 259
    }
    #[cfg(not(windows))]
    {
        let status = std::fs::read_to_string(format!("/proc/{pid}/stat")).unwrap_or_default();
        !status.is_empty() && status.split(' ').nth(2) != Some("Z")
    }
}

#[test]
fn chay_lay_ma_va_hai_ong() {
    let kq = HeThongThat.chay(&con("exit"), &ChayOpt::default()).unwrap();
    assert_eq!(kq.ma, Some(3));
    assert_eq!(String::from_utf8(kq.stdout).unwrap(), "chào");
    assert_eq!(String::from_utf8(kq.stderr).unwrap(), "lỗi");
    assert!(!kq.het_gio);
}

/// Node App/Python/AHK để trống ô "Thư mục làm việc" gửi `cwd: ""`. Như `cwd || undefined`
/// của FlowDeck 1.0 (runCommandImpl): chuỗi rỗng = không đặt thư mục làm việc. Trước đây
/// Windows trả "os error 123" cho mọi exe; cả `chay` lẫn `mo` (stream của engine) đều phải chạy.
#[test]
fn cwd_rong_thi_dung_thu_muc_hien_tai() {
    let opt = ChayOpt { cwd: Some("".into()), ..Default::default() };
    let kq = HeThongThat.chay(&con("lines"), &opt).unwrap();
    assert_eq!(kq.ma, Some(0), "{}", String::from_utf8_lossy(&kq.stderr));
    let mut p = HeThongThat.mo(&con("lines"), &opt).unwrap();
    let kq = p.cho_xong(Duration::from_secs(30), &AtomicBool::new(false)).unwrap();
    assert_eq!(kq.ma, Some(0));
}

#[test]
fn chay_ghi_stdin_lon() {
    // Lớn hơn bộ đệm ống (64 KiB): ghi stdin không được chặn việc đọc stdout.
    let vao: Vec<u8> = (0..300_000u32).map(|i| b'a' + (i % 26) as u8).collect();
    let opt = ChayOpt { stdin: Some(vao.clone()), ..Default::default() };
    let kq = HeThongThat.chay(&con("echo"), &opt).unwrap();
    assert_eq!(kq.ma, Some(0));
    assert_eq!(kq.stdout, vao);
}

#[test]
fn het_gio_giet_ca_cay() {
    // Cháu (sleep nền) giữ ống stdout: phải bị giết cùng, không treo tới 30s.
    let opt = ChayOpt { het_gio: Some(Duration::from_millis(300)), ..Default::default() };
    let bd = Instant::now();
    let kq = HeThongThat.chay(&con("tree"), &opt).unwrap();
    assert!(bd.elapsed() < Duration::from_secs(5), "{:?}", bd.elapsed());
    assert!(kq.het_gio);
    assert_eq!(kq.ma, None);
    let chau: u32 = String::from_utf8(kq.stdout).unwrap().trim().parse().unwrap();
    std::thread::sleep(Duration::from_millis(200));
    assert!(!con_song(chau), "cháu còn sống: {chau}");
}

#[test]
fn huy_giua_chung() {
    let mut p = HeThongThat.mo(&con("sleep"), &ChayOpt::default()).unwrap();
    let huy = AtomicBool::new(true);
    let kq = p.cho_xong(Duration::from_secs(60), &huy).unwrap();
    assert_eq!(kq.ma, None);
    assert!(!kq.het_gio, "huỷ không phải hết giờ");
}

#[test]
fn khong_co_lenh_bao_loi() {
    assert!(HeThongThat.chay(&lenh(&["khong-co-lenh-nay-xyz"]), &ChayOpt::default()).is_err());
    assert!(HeThongThat.chay(&[], &ChayOpt::default()).is_err());
}

#[test]
fn tim_lenh_nhu_which() {
    let executable = if cfg!(windows) { "cmd.exe" } else { "sh" };
    let sh = HeThongThat.tim_lenh(executable).expect("shell hệ thống");
    assert!(sh.is_absolute() && sh.ends_with(executable));
    assert_eq!(HeThongThat.tim_lenh("khong-co-lenh-nay-xyz"), None);
    assert_eq!(HeThongThat.tim_lenh(sh.to_str().unwrap()), Some(sh.clone()));
    // File thường không có quyền chạy trên Unix; Windows cần đuôi PATHEXT.
    let t = tempfile::tempdir().unwrap();
    std::fs::write(t.path().join("x"), "").unwrap();
    assert_eq!(HeThongThat.tim_lenh(t.path().join("x").to_str().unwrap()), None);
}

#[test]
fn stream_tung_dong() {
    let mut lines = Vec::new();
    let result = HeThongThat.chay_dong(&con("lines"), &ChayOpt::default(), &AtomicBool::new(false),
        &mut |stream, line| lines.push((stream, line.to_owned()))).unwrap();
    assert_eq!(result.ma, Some(0));
    assert_eq!(result.stdout, b"a\nb\n");
    assert_eq!(lines, vec![(Luong::Out, "a".into()), (Luong::Out, "b".into())]);
}

#[test]
fn stream_phat_ngay_va_doc_stderr() {
    let dir = tempfile::tempdir().unwrap();
    let gate = dir.path().join("gate");
    let mut command = con("gated");
    command.push(gate.to_str().unwrap().into());
    let mut lines = Vec::new();
    let result = HeThongThat.chay_dong(&command, &ChayOpt::default(), &AtomicBool::new(false), &mut |stream, line| {
        lines.push((stream, line.to_owned()));
        if line == "first" { std::fs::write(&gate, "").unwrap(); }
    }).unwrap();
    assert_eq!(result.ma, Some(0), "callback phải chạy trước khi tiến trình thoát");
    assert_eq!(result.stderr, b"second\n");
    assert_eq!(lines, vec![(Luong::Out, "first".into()), (Luong::Err, "second".into())]);
}

#[test]
fn stream_utf8_lossy_bo_cr_va_dong_cuoi() {
    let mut lines = Vec::new();
    HeThongThat.chay_dong(&con("bytes"), &ChayOpt::default(), &AtomicBool::new(false),
        &mut |_, line| lines.push(line.to_owned())).unwrap();
    assert_eq!(lines, ["a", "b�c"]);
}

#[test]
fn cat_dong_dai() {
    let mut lines = Vec::new();
    HeThongThat.chay_dong(&con("long"), &ChayOpt::default(), &AtomicBool::new(false),
        &mut |_, line| lines.push(line.to_owned())).unwrap();
    assert_eq!(lines.len(), 2);
    assert_eq!(lines[0].len(), DONG_TOI_DA);
    assert!(lines[0].ends_with('…'));
    assert!(lines[0].trim_end_matches('…').bytes().all(|b| b == b'x'));
    assert_eq!(lines[1], "next");
}

#[test]
fn stdout_chi_giu_mot_mb_cuoi() {
    let result = HeThongThat.chay_dong(&con("tail"), &ChayOpt::default(), &AtomicBool::new(false), &mut |_, _| {}).unwrap();
    assert_eq!(result.stdout.len(), 1024 * 1024);
    assert!(result.stdout.iter().all(|&b| b == b'b'));
}

#[test]
fn huy_giet_cay() {
    let command = con("tree");
    let huy = AtomicBool::new(false);
    let mut pid = None;
    std::thread::scope(|scope| {
        scope.spawn(|| {
            std::thread::sleep(Duration::from_millis(200));
            huy.store(true, Ordering::SeqCst);
        });
        let start = Instant::now();
        let result = HeThongThat.chay_dong(&command, &ChayOpt::default(), &huy,
            &mut |_, line| pid = Some(line.parse::<u32>().unwrap())).unwrap();
        assert!(start.elapsed() < Duration::from_secs(3), "{:?}", start.elapsed());
        assert_eq!(result.ma, None);
        assert!(!result.het_gio);
    });
    // Unix: `kill -9` cả nhóm trả về trước khi tiến trình cháu kịp chết hẳn — chờ tối đa 2 giây
    // (như `het_gio_giet_ca_cay` chờ 200 ms) thay vì kiểm ngay rồi lúc xanh lúc đỏ.
    let chau = pid.expect("PID cháu");
    let han = Instant::now() + Duration::from_secs(2);
    while con_song(chau) && Instant::now() < han { std::thread::sleep(Duration::from_millis(20)); }
    assert!(!con_song(chau), "cháu còn sống: {chau}");
}

#[test]
fn bo_env_go_bien() {
    let mut command = con("env");
    command.push("PATH".into());
    let opt = ChayOpt { bo_env: vec!["PATH".into()], ..Default::default() };
    let result = HeThongThat.chay(&command, &opt).unwrap();
    assert_eq!(String::from_utf8(result.stdout).unwrap().trim(), "rong");
}

#[test]
fn stderr_stream_giu_toi_da_mot_mib_cuoi() {
    let r=HeThongThat.chay_dong(&con("err-tail"),&ChayOpt::default(),&AtomicBool::new(false),&mut|_,_|{}).unwrap();
    assert_eq!(r.stderr.len(),1024*1024);assert!(r.stderr.iter().all(|b|*b==b'b'));
}

#[test]
fn he_thong_gia_stream_dung_hang_va_thu_tu() {
    let he = HeThongGia::moi();
    he.them_ket_qua(KetQuaLenh { ma: Some(2), stdout: b"a\r\nb\n".to_vec(), stderr: b"loi\ncuoi".to_vec(), ..Default::default() });
    let mut lines = Vec::new();
    let opt = ChayOpt { bo_env: vec!["CLAUDECODE".into()], qua_shell: true, ..Default::default() };
    let result = he.chay_dong(&lenh(&["claude"]), &opt, &AtomicBool::new(false),
        &mut |stream, line| lines.push((stream, line.to_owned()))).unwrap();
    assert_eq!(result.ma, Some(2));
    assert_eq!(lines, vec![(Luong::Out, "a".into()), (Luong::Out, "b".into()), (Luong::Err, "loi".into()), (Luong::Err, "cuoi".into())]);
    assert_eq!(he.chay(&lenh(&["next"]), &ChayOpt::default()).unwrap().ma, Some(0));
    assert!(matches!(&he.da_goi()[0], LanGoi::Chay(_, o) if o.bo_env == ["CLAUDECODE"] && o.qua_shell));
}

#[cfg(windows)]
#[test]
fn qua_shell_chay_lenh_noi_bo() {
    let result = HeThongThat.chay(&lenh(&["echo", "abc"]), &ChayOpt { qua_shell: true, ..Default::default() }).unwrap();
    assert_eq!(result.ma, Some(0), "{:?}", result);
    assert_eq!(String::from_utf8(result.stdout).unwrap().trim(), "\"abc\"");
}

#[cfg(windows)]
#[test]
fn qua_shell_chay_cmd_co_khoang_trang() {
    let dir = tempfile::tempdir().unwrap();
    let script = dir.path().join("shim co khoang trang.cmd");
    std::fs::write(&script, "@echo off\r\necho [%1]\r\necho [%2]\r\n").unwrap();
    let command = vec![script.to_str().unwrap().into(), "mot hai".into(), "a&b".into()];
    let result = HeThongThat.chay(&command, &ChayOpt { qua_shell: true, ..Default::default() }).unwrap();
    assert_eq!(result.ma, Some(0), "{:?}", result);
    assert_eq!(String::from_utf8(result.stdout).unwrap().replace('\r', ""), "[\"mot hai\"]\n[\"a&b\"]\n");
}

#[test]
fn he_thong_gia_ghi_lai_va_tra_ket_qua() {
    let ht = HeThongGia::moi();
    ht.them_ket_qua(KetQuaLenh { ma: Some(1), stdout: b"a".to_vec(), ..Default::default() });
    let kq = ht.chay(&lenh(&["tailscale", "status"]), &ChayOpt { an_cua_so: true, ..Default::default() }).unwrap();
    assert_eq!((kq.ma, kq.stdout), (Some(1), b"a".to_vec()));
    let kq2 = ht.chay(&lenh(&["claude", "-p"]), &ChayOpt::default()).unwrap();
    assert_eq!(kq2.ma, Some(0));
    ht.mo_tho("explorer /select,\"C:\\x.xlsx\"").unwrap();
    let goi = ht.da_goi();
    assert_eq!(goi.len(), 3);
    assert!(matches!(&goi[0], LanGoi::Chay(l, o) if l == &lenh(&["tailscale", "status"]) && o.an_cua_so));
    assert_eq!(goi[2], LanGoi::MoTho("explorer /select,\"C:\\x.xlsx\"".into()));
    assert_eq!(ht.bay_gio().to_string(), "2026-11-05 09:30:00");
    assert_eq!(ht.hom_nay().to_string(), "2026-11-05");
}
