//! Mọi thứ chạm ra ngoài tiến trình — lệnh ngoài (tailscale, claude, explorer,
//! cmd.exe, taskkill), đồng hồ, biến môi trường — đi qua trait `HeThong`, để test
//! giả lập được như test Python monkeypatch `subprocess.run` / `datetime.now`.
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::mpsc;
use std::time::{Duration, Instant};

/// Cờ tạo tiến trình của Windows (subprocess.CREATE_*).
pub const CREATE_NO_WINDOW: u32 = 0x0800_0000;
pub const CREATE_NEW_PROCESS_GROUP: u32 = 0x0000_0200;
pub const CREATE_NEW_CONSOLE: u32 = 0x0000_0010;

#[derive(Clone, Debug, Default)]
pub struct ChayOpt {
    pub het_gio: Option<Duration>,
    /// CREATE_NO_WINDOW — không bật cửa sổ console
    pub an_cua_so: bool,
    /// CREATE_NEW_PROCESS_GROUP
    pub nhom_rieng: bool,
    /// CREATE_NEW_CONSOLE — mở cửa sổ console mới (Đăng nhập Claude)
    pub console_moi: bool,
    /// None → stdin rỗng (DEVNULL); Some → ghi vào ống rồi đóng (`input=`).
    pub stdin: Option<Vec<u8>>,
    pub cwd: Option<PathBuf>,
    pub env: Vec<(String, String)>,
}

#[derive(Clone, Debug, Default, PartialEq)]
pub struct KetQuaLenh {
    /// None khi bị giết (hết giờ / huỷ)
    pub ma: Option<i32>,
    pub stdout: Vec<u8>,
    pub stderr: Vec<u8>,
    /// = subprocess.TimeoutExpired
    pub het_gio: bool,
}

pub trait TienTrinh: Send {
    fn pid(&self) -> u32;
    /// = Popen.communicate(timeout): đọc hai ống song song tới hết; hết giờ hoặc
    /// `huy` bật → giết cả cây.
    fn cho_xong(&mut self, het_gio: Duration, huy: &AtomicBool) -> std::io::Result<KetQuaLenh>;
}

pub trait HeThong: Send + Sync {
    /// `datetime.now()` — giờ máy cục bộ.
    fn bay_gio(&self) -> chrono::NaiveDateTime;
    /// `date.today()`.
    fn hom_nay(&self) -> chrono::NaiveDate {
        self.bay_gio().date()
    }
    /// `subprocess.run(lenh, capture_output=True, timeout=…)`.
    fn chay(&self, lenh: &[String], opt: &ChayOpt) -> std::io::Result<KetQuaLenh>;
    /// `subprocess.Popen(lenh, stdout=PIPE, stderr=PIPE, …)`.
    fn mo(&self, lenh: &[String], opt: &ChayOpt) -> std::io::Result<Box<dyn TienTrinh>>;
    /// `subprocess.Popen(chuỗi thô)` — Windows truyền nguyên chuỗi cho CreateProcess
    /// (explorer /select,"…" phải giữ đúng dấu ngoặc kép).
    fn mo_tho(&self, dong_lenh: &str) -> std::io::Result<()>;
    /// `os.startfile(p)` — mở file bằng ứng dụng mặc định (ShellExecuteW); chỉ có trên
    /// Windows.
    fn mo_mac_dinh(&self, p: &Path) -> std::io::Result<()>;
    /// `subprocess.Popen(lenh, creationflags=CREATE_NEW_CONSOLE)`: cửa sổ dòng lệnh MỚI, hiện
    /// ra, không nối ống (Đăng nhập Claude); không chờ.
    fn mo_console_moi(&self, lenh: &[String]) -> std::io::Result<()>;
    fn bien(&self, ten: &str) -> Option<String>;
    /// `shutil.which`.
    fn tim_lenh(&self, ten: &str) -> Option<PathBuf>;
    fn la_windows(&self) -> bool;
}

/// Hệ thống thật.
pub struct HeThongThat;

/// `subprocess.list2cmdline`: dòng lệnh Windows từ danh sách đối số (quy tắc MS C runtime).
pub fn list2cmdline(seq: &[String]) -> String {
    let mut ra = String::new();
    for arg in seq {
        let mut bs = 0usize;
        if !ra.is_empty() {
            ra.push(' ');
        }
        let can = arg.contains(' ') || arg.contains('\t') || arg.is_empty();
        if can {
            ra.push('"');
        }
        for c in arg.chars() {
            match c {
                '\\' => bs += 1,
                '"' => {
                    ra.push_str(&"\\".repeat(bs * 2));
                    bs = 0;
                    ra.push_str("\\\"");
                }
                c => {
                    ra.push_str(&"\\".repeat(bs));
                    bs = 0;
                    ra.push(c);
                }
            }
        }
        ra.push_str(&"\\".repeat(bs));
        if can {
            ra.push_str(&"\\".repeat(bs));
            ra.push('"');
        }
    }
    ra
}

fn dung_lenh(lenh: &[String], opt: &ChayOpt) -> std::io::Result<Command> {
    let (dau, con) = lenh.split_first().ok_or_else(|| std::io::Error::other("lệnh rỗng"))?;
    let mut c = Command::new(dau);
    c.args(con);
    if let Some(d) = &opt.cwd {
        c.current_dir(d);
    }
    for (k, v) in &opt.env {
        c.env(k, v);
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        let mut co = 0u32;
        if opt.an_cua_so {
            co |= CREATE_NO_WINDOW;
        }
        if opt.nhom_rieng {
            co |= CREATE_NEW_PROCESS_GROUP;
        }
        if opt.console_moi {
            co |= CREATE_NEW_CONSOLE;
        }
        c.creation_flags(co);
    }
    #[cfg(unix)]
    {
        // Unix (chỉ dùng cho test): luôn tách nhóm để `giet_ca_cay` giết được cả cây,
        // như taskkill /T trên Windows.
        use std::os::unix::process::CommandExt;
        c.process_group(0);
    }
    Ok(c)
}

/// Giết tiến trình và mọi con của nó: Windows `taskkill /T /F`, Unix giết cả nhóm.
fn giet_ca_cay(child: &mut Child) {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        let _ = Command::new("taskkill").args(["/T", "/F", "/PID", &child.id().to_string()])
            .stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null())
            .creation_flags(CREATE_NO_WINDOW).status();
    }
    #[cfg(unix)]
    {
        // Âm pid = cả nhóm (process_group(0) đặt nhóm = pid của tiến trình con).
        let _ = Command::new("kill").args(["-9", "--", &format!("-{}", child.id())])
            .stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null()).status();
    }
    let _ = child.kill();
}

struct TienTrinhThat {
    child: Child,
}

impl TienTrinh for TienTrinhThat {
    fn pid(&self) -> u32 {
        self.child.id()
    }

    fn cho_xong(&mut self, het_gio: Duration, huy: &AtomicBool) -> std::io::Result<KetQuaLenh> {
        // Đọc hai ống tới EOF (cả khi tiến trình đã thoát mà cháu còn giữ ống, như
        // communicate); hạn chót tính cho cả việc đọc.
        let (tx, rx) = mpsc::channel::<(bool, Vec<u8>)>();
        let ong: [(bool, Option<Box<dyn Read + Send>>); 2] = [
            (true, self.child.stdout.take().map(|o| Box::new(o) as Box<dyn Read + Send>)),
            (false, self.child.stderr.take().map(|e| Box::new(e) as Box<dyn Read + Send>)),
        ];
        for (la_out, o) in ong {
            let tx = tx.clone();
            std::thread::spawn(move || {
                let mut v = Vec::new();
                if let Some(mut o) = o {
                    let _ = o.read_to_end(&mut v);
                }
                let _ = tx.send((la_out, v));
            });
        }
        drop(tx);
        let (mut out, mut err): (Vec<u8>, Vec<u8>) = (Vec::new(), Vec::new());
        let mut so_ong = 0;
        let mut nhan = |(la_out, v): (bool, Vec<u8>)| {
            if la_out { out = v } else { err = v }
        };
        let han = Instant::now() + het_gio;
        let mut ma = None;
        let mut da_thoat = false;
        loop {
            if !da_thoat {
                if let Some(st) = self.child.try_wait()? {
                    ma = st.code();
                    da_thoat = true;
                }
            }
            if da_thoat && so_ong == 2 {
                break;
            }
            let bi_huy = huy.load(Ordering::SeqCst);
            if bi_huy || Instant::now() >= han {
                giet_ca_cay(&mut self.child);
                let _ = self.child.wait();
                // Ống còn mở (cháu thoát chậm) thì chờ thêm chút rồi bỏ.
                let du = Instant::now() + Duration::from_secs(2);
                while so_ong < 2 {
                    match rx.recv_timeout(du.saturating_duration_since(Instant::now())) {
                        Ok(x) => {
                            nhan(x);
                            so_ong += 1;
                        }
                        Err(_) => break,
                    }
                }
                return Ok(KetQuaLenh { ma: None, stdout: out, stderr: err, het_gio: !bi_huy });
            }
            match rx.recv_timeout(Duration::from_millis(20)) {
                Ok(x) => {
                    nhan(x);
                    so_ong += 1;
                }
                Err(mpsc::RecvTimeoutError::Timeout) => {}
                Err(mpsc::RecvTimeoutError::Disconnected) => std::thread::sleep(Duration::from_millis(20)),
            }
        }
        Ok(KetQuaLenh { ma, stdout: out, stderr: err, het_gio: false })
    }
}

/// Không hết giờ (subprocess.run không timeout).
const MAI_MAI: Duration = Duration::from_secs(60 * 60 * 24 * 365);

impl HeThong for HeThongThat {
    fn bay_gio(&self) -> chrono::NaiveDateTime {
        chrono::Local::now().naive_local()
    }

    fn chay(&self, l: &[String], opt: &ChayOpt) -> std::io::Result<KetQuaLenh> {
        let mut p = self.mo(l, opt)?;
        p.cho_xong(opt.het_gio.unwrap_or(MAI_MAI), &AtomicBool::new(false))
    }

    fn mo(&self, l: &[String], opt: &ChayOpt) -> std::io::Result<Box<dyn TienTrinh>> {
        let mut c = dung_lenh(l, opt)?;
        c.stdin(if opt.stdin.is_some() { Stdio::piped() } else { Stdio::null() });
        c.stdout(Stdio::piped()).stderr(Stdio::piped());
        let mut child = c.spawn()?;
        if let (Some(d), Some(mut si)) = (opt.stdin.clone(), child.stdin.take()) {
            // Ghi trong luồng riêng: tiến trình con chưa đọc hết mà ống đầy thì
            // write chặn — không được chặn việc đọc stdout/stderr.
            std::thread::spawn(move || {
                let _ = si.write_all(&d);
            });
        }
        Ok(Box::new(TienTrinhThat { child }))
    }

    fn mo_tho(&self, dong_lenh: &str) -> std::io::Result<()> {
        #[cfg(windows)]
        {
            use std::os::windows::process::CommandExt;
            let (dau, con) = dong_lenh.split_once(' ').unwrap_or((dong_lenh, ""));
            Command::new(dau).raw_arg(con).spawn().map(|_| ())
        }
        #[cfg(not(windows))]
        {
            // POSIX Popen(chuỗi) không shell = cả chuỗi là tên chương trình.
            Command::new(dong_lenh).spawn().map(|_| ())
        }
    }

    fn mo_mac_dinh(&self, p: &Path) -> std::io::Result<()> {
        #[cfg(windows)]
        {
            use std::os::windows::ffi::OsStrExt;
            use windows_sys::Win32::UI::Shell::ShellExecuteW;
            use windows_sys::Win32::UI::WindowsAndMessaging::SW_SHOWNORMAL;
            let ten: Vec<u16> = p.as_os_str().encode_wide().chain(std::iter::once(0)).collect();
            // = os.startfile(path): ShellExecuteW(NULL, NULL /*động từ mặc định*/, path, …).
            let kq = unsafe {
                ShellExecuteW(std::ptr::null_mut(), std::ptr::null(), ten.as_ptr(), std::ptr::null(), std::ptr::null(),
                              SW_SHOWNORMAL)
            };
            if kq as isize <= 32 {
                return Err(std::io::Error::last_os_error());
            }
            Ok(())
        }
        #[cfg(not(windows))]
        {
            let _ = p;
            Err(std::io::Error::new(std::io::ErrorKind::Unsupported, "os.startfile chỉ có trên Windows"))
        }
    }

    fn mo_console_moi(&self, lenh: &[String]) -> std::io::Result<()> {
        #[cfg(windows)]
        {
            // std::process luôn đặt STARTF_USESTDHANDLES; Popen không đổi stdio thì không đặt —
            // tiến trình mới dùng console MỚI của nó. Gọi CreateProcessW như _winapi.CreateProcess.
            use windows_sys::Win32::Foundation::CloseHandle;
            use windows_sys::Win32::System::Threading::{CreateProcessW, PROCESS_INFORMATION, STARTUPINFOW};
            let mut dong: Vec<u16> = list2cmdline(lenh).encode_utf16().chain(std::iter::once(0)).collect();
            let mut si: STARTUPINFOW = unsafe { std::mem::zeroed() };
            si.cb = std::mem::size_of::<STARTUPINFOW>() as u32;
            let mut pi: PROCESS_INFORMATION = unsafe { std::mem::zeroed() };
            let ok = unsafe {
                CreateProcessW(std::ptr::null(), dong.as_mut_ptr(), std::ptr::null(), std::ptr::null(), 0,
                               CREATE_NEW_CONSOLE, std::ptr::null(), std::ptr::null(), &si, &mut pi)
            };
            if ok == 0 {
                return Err(std::io::Error::last_os_error());
            }
            unsafe {
                CloseHandle(pi.hProcess);
                CloseHandle(pi.hThread);
            }
            Ok(())
        }
        #[cfg(not(windows))]
        {
            let (dau, con) = lenh.split_first().ok_or_else(|| std::io::Error::other("lệnh rỗng"))?;
            Command::new(dau).args(con).spawn().map(|_| ())
        }
    }

    fn bien(&self, ten: &str) -> Option<String> {
        std::env::var(ten).ok()
    }

    fn tim_lenh(&self, ten: &str) -> Option<PathBuf> {
        // = shutil.which: có dấu phân cách thư mục thì chỉ xét chính nó; Windows thử
        // tên nguyên (nếu đã mang đuôi PATHEXT) rồi tên + từng đuôi PATHEXT.
        let duoi: Vec<String> = if cfg!(windows) {
            let ds: Vec<String> = std::env::var("PATHEXT").unwrap_or_else(|_| ".COM;.EXE;.BAT;.CMD".into())
                .split(';').filter(|s| !s.is_empty()).map(|s| s.to_lowercase()).collect();
            let thap = ten.to_lowercase();
            let mut v = Vec::new();
            if ds.iter().any(|e| thap.ends_with(e.as_str())) {
                v.push(String::new());
            }
            v.extend(ds);
            v
        } else {
            vec![String::new()]
        };
        let thu = |goc: &Path| {
            duoi.iter().map(|e| PathBuf::from(format!("{}{e}", goc.display()))).find(|p| chay_duoc(p))
        };
        if ten.contains('/') || (cfg!(windows) && ten.contains('\\')) {
            return thu(Path::new(ten));
        }
        let path = std::env::var_os("PATH")?;
        std::env::split_paths(&path).find_map(|d| thu(&d.join(ten)))
    }

    fn la_windows(&self) -> bool {
        cfg!(windows)
    }
}

fn chay_duoc(p: &Path) -> bool {
    if !p.is_file() {
        return false;
    }
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        p.metadata().map(|m| m.permissions().mode() & 0o111 != 0).unwrap_or(false)
    }
    #[cfg(not(unix))]
    {
        true
    }
}
