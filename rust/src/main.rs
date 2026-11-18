//! Một file chạy, nhiều lệnh: không lệnh con là app cửa sổ (Windows) hoặc server (Linux);
//! `server`, `clone`, `mcp-tra`, `lam-sach-mau`, `thu-claude-bom` là các lệnh con.
//!
//! Trên Windows exe là ứng dụng cửa sổ (không bật console khi double-click). Lệnh con và
//! `--debug` tự gắn console — xem `console`.
#![cfg_attr(windows, windows_subsystem = "windows")]
use std::path::PathBuf;
use std::process::ExitCode;
use std::sync::Arc;

use clap::{Parser, Subcommand};
use productplanner::paths::Paths;

#[derive(Parser)]
#[command(name = "ProductPlanner", version,
          about = "Product Planner — clone Master Data sang SQLite, tra cứu, theo dõi thay đổi")]
struct Cli {
    /// Có console + DevTools (F12)
    #[arg(long, global = true)]
    debug: bool,
    /// Khởi động ẩn trong khay hệ thống
    #[arg(long, global = true)]
    hidden: bool,
    /// Thư mục dữ liệu (mặc định: data/ cạnh exe)
    #[arg(long, global = true, value_name = "DIR")]
    data: Option<PathBuf>,
    /// Thư mục file xuất (mặc định: outputs/ cạnh exe)
    #[arg(long, global = true, value_name = "DIR")]
    out: Option<PathBuf>,
    /// Cổng server (mặc định 8760)
    #[arg(long, global = true, value_name = "N")]
    port: Option<u16>,
    #[command(subcommand)]
    lenh: Option<Lenh>,
}

#[derive(Subcommand)]
enum Lenh {
    /// Nhập dữ liệu FlowDeck cũ vào flow.db (giữ nguyên thư mục nguồn)
    NhapFlowdeck { thu_muc: Option<PathBuf> },
    /// Chạy server không cửa sổ (cho `npm run dev`)
    Server,
    /// Clone Excel → DB một lần, ghi data/clone.log (cho lịch Task Scheduler)
    Clone {
        /// Clone lại dù file Excel không đổi
        #[arg(long)]
        force: bool,
        /// (phát triển) File Excel nguồn thay cho đường dẫn đã lưu trong cài đặt
        #[arg(long, value_name = "FILE")]
        nguon: Option<PathBuf>,
    },
    /// Máy chủ MCP chỉ đọc cho Claude (khung BOM tự gọi)
    #[command(name = "mcp-tra")]
    McpTra {
        #[arg(trailing_var_arg = true, allow_hyphen_values = true)]
        args: Vec<String>,
    },
    /// Làm sạch hai mẫu phiếu đề nghị mua hàng, ghi vào assets/dat_hang/mau
    #[command(name = "lam-sach-mau")]
    LamSachMau {
        /// Mẫu TRÌNH CHIẾU (.xlsx)
        tc: PathBuf,
        /// Mẫu TRÌNH KÝ (.xlsx)
        tk: PathBuf,
        /// (phát triển) Thư mục ghi mẫu sạch thay cho assets/dat_hang/mau
        #[arg(long, value_name = "DIR", hide = true)]
        dich: Option<PathBuf>,
    },
    /// Thử bộ cờ `claude -p` của khung BOM trên máy thật
    #[command(name = "thu-claude-bom")]
    ThuClaudeBom {
        /// Chỉ thử sonnet / medium
        #[arg(long)]
        nhanh: bool,
        /// (nội bộ) Máy chủ MCP giả cho lần thử — Claude gọi, ghi dấu vào FILE khi được ping
        #[arg(long = "mcp-gia", value_name = "FILE", hide = true)]
        mcp_gia: Option<PathBuf>,
    },
    /// (phát triển) Khung BOM trên dữ liệu thật: đọc + khớp BOM mẫu theo đáp án
    #[command(name = "thu-bom-that", hide = true)]
    ThuBomThat {
        /// Thư mục BOM mẫu (testbaogia.xlsx, chint.csv, testbaogia_moc.json)
        #[arg(long, value_name = "DIR")]
        mau: PathBuf,
    },
}

/// `server` (cho `npm run dev`): chạy không cửa sổ, Ctrl+C để dừng.
fn chay_server(cli: &Cli) -> ExitCode {
    let p = mo_paths(cli);
    let port = cli.port.unwrap_or(productplanner::server::PORT);
    let h = match productplanner::server::build(port, p, std::sync::Arc::new(productplanner::he_thong::HeThongThat),
                                                cli.data.is_none()) {
        Ok(h) => std::sync::Arc::new(h),
        Err(e) => {
            eprintln!("{e}");
            return ExitCode::from(1);
        }
    };
    // Cổng thật đã bind (= `port`; khác chỉ khi `--port 0` — test chọn cổng trống không tranh chấp).
    println!("Product Planner API đang chạy tại http://127.0.0.1:{}/   (Ctrl+C để dừng)", h.addr.port());
    let h2 = h.clone();
    std::thread::spawn(move || {
        if let Ok(rt) = tokio::runtime::Builder::new_current_thread().enable_all().build() {
            let _ = rt.block_on(tokio::signal::ctrl_c());
        }
        productplanner::server::stop(&h2);
    });
    productplanner::server::run(&h);
    // Đóng DB trước khi thoát (luồng Ctrl+C có thể chưa kịp).
    productplanner::server::stop(&h);
    ExitCode::SUCCESS
}

/// `lam-sach-mau`: làm sạch hai mẫu, in đường dẫn từng file đã ghi (mặc định ghi vào
/// assets/dat_hang/mau; `--dich <thư mục khác>` để thử).
fn lam_sach_mau(tc: &std::path::Path, tk: &std::path::Path, dich: Option<&std::path::Path>) -> ExitCode {
    let p = Paths::tu_exe(None, None);
    let mau = dich.map_or_else(|| p.mau_dat_hang.clone(), |d| d.to_path_buf());
    for (nguon, loai) in [(tc, "trinh_chieu"), (tk, "trinh_ky")] {
        match productplanner::dat_hang::lam_sach::lam_sach(nguon, loai, &mau) {
            Ok(d) => println!("{}", productplanner::py::path_str(&d.to_string_lossy())),
            Err(e) => {
                eprintln!("{e}");
                return ExitCode::from(1);
            }
        }
    }
    ExitCode::SUCCESS
}

/// Đường dẫn của lần chạy: gốc là thư mục chứa exe, `--data` / `--out` đè lên mặc định.
fn mo_paths(cli: &Cli) -> Paths {
    Paths::tu_exe(cli.data.clone(), cli.out.clone())
}

fn nhap_flowdeck(cli: &Cli, thu_muc: Option<&std::path::Path>) -> ExitCode {
    use productplanner::{desktop, flow, he_thong::{HeThong, HeThongThat}};
    if cli.port != Some(0) && desktop::probe(cli.port.unwrap_or(productplanner::server::PORT), std::time::Duration::from_secs(2)) != desktop::ThamDo::Trong {
        eprintln!("Thoát hẳn app rồi chạy lại.");
        return ExitCode::from(1);
    }
    let result = (|| -> Result<flow::nhap::KetQuaNhap, String> {
        let source = thu_muc.map(std::path::Path::to_path_buf).or_else(|| HeThongThat.bien("APPDATA").map(|p| PathBuf::from(p).join("FlowDeck/data")))
            .ok_or("Không tìm thấy APPDATA; hãy chỉ định thư mục FlowDeck.")?;
        if !source.is_dir() { return Err(format!("Không thấy thư mục FlowDeck: {}", source.display())); }
        let paths = mo_paths(cli);
        std::fs::create_dir_all(&paths.data).map_err(|e| e.to_string())?;
        // Chỉ mở flow.db. Không mở hoặc nâng cấp DB Product Planner trong lệnh nhập.
        let conn = rusqlite::Connection::open_in_memory().map_err(|e| e.to_string())?;
        let attached = flow::store::attach(&conn, &paths.data.join("flow.db"));
        if let Some(error) = attached.get("error") { return Err(error.as_str().unwrap_or("Không mở được flow.db").into()); }
        flow::nhap::nhap(&conn, &source, &HeThongThat)
    })();
    match result {
        Ok(kq) => {
            println!("Đã nhập: {} workflow, {} lịch, {} lần chạy.", kq.workflow, kq.lich, kq.run);
            for name in kq.bo_qua { println!("Bỏ qua: {name}"); }
            for name in kq.can_sua { println!("Cần sửa: {name}"); }
            ExitCode::SUCCESS
        }
        Err(error) => { eprintln!("{error}"); ExitCode::from(2) }
    }
}

/// Không lệnh con trên Windows: cửa sổ desktop (`--debug`: console + DevTools F12).
fn chay_desktop(cli: &Cli) -> ExitCode {
    use productplanner::desktop;
    let p = mo_paths(cli);
    let opts = desktop::TuyChon { debug: cli.debug, port: cli.port.unwrap_or(productplanner::server::PORT), paths: p,
                                  he: Arc::new(productplanner::he_thong::HeThongThat), mac_dinh: cli.data.is_none() };
    let hidden = cli.hidden;
    let mo = move |app: &Arc<productplanner::api::AppState>, url: &str, geo: &desktop::HinhHoc, debug: bool| {
        app.flow.hidden.store(hidden, std::sync::atomic::Ordering::SeqCst);
        desktop::mo_cua_so_that(app,url,geo,debug)
    };
    let ma = desktop::main(opts, &mo, &desktop::THONG_BAO, &desktop::TAILSCALE_DONG, &desktop::BOM_DUNG);
    ExitCode::from(ma as u8)
}

/// exe chạy ở hệ con cửa sổ: không có console riêng. Lệnh con gõ trong cmd / PowerShell vẫn in
/// được — gắn vào console của tiến trình cha và mở CONIN$ / CONOUT$ cho handle chuẩn còn trống.
/// Handle đã được chuyển hướng (ống của Claude cho `mcp-tra`, ống / tệp của người gọi) giữ
/// nguyên. Cửa sổ desktop không `--debug` thì không gắn: đóng console cha sẽ giết luôn app.
#[cfg(windows)]
mod console {
    use windows_sys::Win32::Foundation::{GENERIC_READ, GENERIC_WRITE, HANDLE, INVALID_HANDLE_VALUE};
    use windows_sys::Win32::Storage::FileSystem::{CreateFileW, FILE_SHARE_READ, FILE_SHARE_WRITE, OPEN_EXISTING};
    use windows_sys::Win32::System::Console::{ATTACH_PARENT_PROCESS, AllocConsole, AttachConsole, GetStdHandle,
                                              STD_ERROR_HANDLE, STD_HANDLE, STD_INPUT_HANDLE, STD_OUTPUT_HANDLE,
                                              SetStdHandle};

    fn trong(h: HANDLE) -> bool {
        h.is_null() || h == INVALID_HANDLE_VALUE
    }

    fn mo(ten: &str, id: STD_HANDLE) {
        let w: Vec<u16> = ten.encode_utf16().chain(Some(0)).collect();
        // SAFETY: chuỗi UTF-16 kết thúc bằng 0 sống tới hết lời gọi; handle chỉ đặt khi hợp lệ.
        unsafe {
            if !trong(GetStdHandle(id)) {
                return;
            }
            let h = CreateFileW(w.as_ptr(), GENERIC_READ | GENERIC_WRITE, FILE_SHARE_READ | FILE_SHARE_WRITE,
                                std::ptr::null(), OPEN_EXISTING, 0, std::ptr::null_mut());
            if !trong(h) {
                SetStdHandle(id, h);
            }
        }
    }

    fn noi_handle() {
        mo("CONIN$", STD_INPUT_HANDLE);
        mo("CONOUT$", STD_OUTPUT_HANDLE);
        mo("CONOUT$", STD_ERROR_HANDLE);
    }

    /// Gắn vào console của tiến trình cha; không có cha nào có console thì thôi.
    pub fn gan_cha() -> bool {
        // SAFETY: hàm Win32 không con trỏ.
        let ok = unsafe { AttachConsole(ATTACH_PARENT_PROCESS) } != 0;
        if ok {
            noi_handle();
        }
        ok
    }

    /// `--debug`: console của cha, không có thì mở cửa sổ console mới.
    pub fn bao_dam() {
        // SAFETY: hàm Win32 không con trỏ.
        if gan_cha() || unsafe { AllocConsole() } != 0 {
            noi_handle();
        }
    }
}

#[cfg(not(windows))]
mod console {
    pub fn gan_cha() -> bool {
        true
    }

    pub fn bao_dam() {}
}

fn main() -> ExitCode {
    let cli = match Cli::try_parse() {
        Ok(c) => c,
        Err(e) => {
            // --help / --version / lỗi đối số: in ra console của cha.
            console::gan_cha();
            e.exit();
        }
    };
    match cli.lenh {
        None if cfg!(windows) && cli.debug => console::bao_dam(),
        None | Some(Lenh::McpTra { .. }) => {}
        Some(_) => {
            console::gan_cha();
        }
    }
    match cli.lenh {
        None if cfg!(windows) => chay_desktop(&cli),
        Some(Lenh::NhapFlowdeck { ref thu_muc }) => nhap_flowdeck(&cli, thu_muc.as_deref()),
        None | Some(Lenh::Server) => chay_server(&cli),
        Some(Lenh::Clone { force, ref nguon }) => {
            let ma = productplanner::clone_daily::chay_theo_lich(&mo_paths(&cli), &productplanner::he_thong::HeThongThat,
                                                                 nguon.as_deref(), force);
            ExitCode::from(ma as u8)
        }
        Some(Lenh::McpTra { ref args }) => {
            let ma = productplanner::bom::mcp_tra::main(args, &mut std::io::stdin().lock(), &mut std::io::stdout().lock(),
                                                       &mut std::io::stderr().lock());
            ExitCode::from(ma as u8)
        }
        Some(Lenh::LamSachMau { ref tc, ref tk, ref dich }) => lam_sach_mau(tc, tk, dich.as_deref()),
        Some(Lenh::ThuClaudeBom { mcp_gia: Some(ref dau), .. }) => {
            let ma = productplanner::bom::thu_claude::mcp_gia(dau, &mut std::io::stdin().lock(), &mut std::io::stdout().lock());
            ExitCode::from(ma as u8)
        }
        Some(Lenh::ThuClaudeBom { nhanh, mcp_gia: None }) => {
            let p = mo_paths(&cli);
            let ma = productplanner::bom::thu_claude::chay_thu(&productplanner::he_thong::HeThongThat, nhanh, &p.out,
                                                              &mut std::io::stdout().lock());
            ExitCode::from(ma as u8)
        }
        Some(Lenh::ThuBomThat { ref mau }) => {
            ExitCode::from(productplanner::bom::that::chay(&mo_paths(&cli).db(), mau, &mut std::io::stdout().lock()) as u8)
        }
    }
}
