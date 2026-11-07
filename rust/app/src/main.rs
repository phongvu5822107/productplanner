//! Một file chạy, nhiều lệnh (spec §6.2) — thay ProductPlanner.pyw, chay.py,
//! `python -m app.server`, scripts/*.py và `python -m app.bom.mcp_tra`.
//!
//! Trên Windows exe là ứng dụng cửa sổ (không bật console khi double-click, như pythonw). Lệnh
//! con và `--debug` tự gắn console — xem `console`.
#![cfg_attr(windows, windows_subsystem = "windows")]
use std::path::PathBuf;
use std::process::ExitCode;
use std::sync::Arc;

use clap::{Parser, Subcommand};
use productplanner::paths::{Paths, kiem_mo_data};

#[derive(Parser)]
#[command(name = "ProductPlanner", version,
          about = "Product Planner — clone Master Data sang SQLite, tra cứu, theo dõi thay đổi")]
struct Cli {
    /// Có console + DevTools (F12) — thay `chay.py`
    #[arg(long, global = true)]
    debug: bool,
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
    /// Chạy server không cửa sổ — thay `python -m app.server` (cho `npm run dev`)
    Server,
    /// Clone Excel → DB theo lịch — thay scripts/clone_daily.py
    Clone {
        /// Clone lại dù file Excel không đổi
        #[arg(long)]
        force: bool,
        /// (phát triển) File Excel nguồn thay cho đường dẫn đã lưu trong cài đặt
        #[arg(long, value_name = "FILE")]
        nguon: Option<PathBuf>,
    },
    /// Máy chủ MCP chỉ đọc cho Claude — thay `python -m app.bom.mcp_tra`
    #[command(name = "mcp-tra")]
    McpTra {
        #[arg(trailing_var_arg = true, allow_hyphen_values = true)]
        args: Vec<String>,
    },
    /// Làm sạch hai mẫu phiếu đề nghị mua hàng — thay scripts/lam_sach_mau_dat_hang.py
    #[command(name = "lam-sach-mau")]
    LamSachMau {
        /// Mẫu TRÌNH CHIẾU (.xlsx)
        tc: PathBuf,
        /// Mẫu TRÌNH KÝ (.xlsx)
        tk: PathBuf,
        /// (phát triển) Thư mục ghi mẫu sạch thay cho app/dat_hang/mau
        #[arg(long, value_name = "DIR", hide = true)]
        dich: Option<PathBuf>,
    },
    /// Thử bộ cờ `claude -p` của khung BOM — thay scripts/thu_claude_bom.py
    #[command(name = "thu-claude-bom")]
    ThuClaudeBom {
        /// Chỉ thử sonnet / medium
        #[arg(long)]
        nhanh: bool,
        /// (nội bộ) Máy chủ MCP giả cho lần thử — Claude gọi, ghi dấu vào FILE khi được ping
        #[arg(long = "mcp-gia", value_name = "FILE", hide = true)]
        mcp_gia: Option<PathBuf>,
    },
    /// (phát triển) Khung BOM trên dữ liệu thật — thay `python -m unittest tests.test_bom_that`
    #[command(name = "thu-bom-that", hide = true)]
    ThuBomThat {
        /// Thư mục BOM mẫu (testbaogia.xlsx, chint.csv, testbaogia_moc.json)
        #[arg(long, value_name = "DIR")]
        mau: PathBuf,
    },
    /// (phát triển) Dump mọi ô như rust/parity/gen/dump_excel.py, để so khớp S1a
    #[command(name = "doc-excel", hide = true)]
    DocExcel {
        file: PathBuf,
        out: PathBuf,
        /// Chỉ lượt data_only (cách clone đọc)
        #[arg(long = "chi-gia-tri")]
        chi_gia_tri: bool,
    },
}

/// `doc-excel`: {"sheetnames", "data_only": {sheet: hàng}, "formulas": {…}}.
fn doc_excel(file: &std::path::Path, out: &std::path::Path, chi_gia_tri: bool) -> Result<(), String> {
    use productplanner::excel::Workbook;
    use serde_json::{Map, Value};
    let mut wb = Workbook::mo(file).map_err(|e| e.to_string())?;
    let ten = wb.sheetnames();
    let mut ra = Map::new();
    ra.insert("sheetnames".into(), Value::from(ten.clone()));
    for (khoa, data_only) in [("data_only", true), ("formulas", false)] {
        if khoa == "formulas" && chi_gia_tri {
            continue;
        }
        let mut m = Map::new();
        for t in &ten {
            match wb.doc(t, data_only) {
                Ok(Some(s)) => {
                    let h: Vec<Value> = s.hang.iter().map(|r| Value::from(r.iter().map(|o| o.to_json()).collect::<Vec<_>>())).collect();
                    m.insert(t.clone(), Value::from(h));
                }
                Ok(None) => {}
                Err(e) => {
                    m.insert(t.clone(), serde_json::json!({"loi": e.to_string()}));
                }
            }
        }
        ra.insert(khoa.into(), Value::Object(m));
    }
    let chu = serde_json::to_string(&Value::Object(ra)).map_err(|e| e.to_string())?;
    std::fs::write(out, chu + "\n").map_err(|e| format!("{}: {e}", out.display()))
}

/// `server` (= `python -m app.server`, cho `npm run dev`): chạy không cửa sổ, Ctrl+C để dừng.
fn chay_server(cli: &Cli) -> ExitCode {
    let p = match mo_paths(cli) {
        Ok(p) => p,
        Err(ma) => return ma,
    };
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
    // = `finally: stop(httpd)`: đóng DB trước khi thoát (luồng Ctrl+C có thể chưa kịp).
    productplanner::server::stop(&h);
    ExitCode::SUCCESS
}

/// `lam-sach-mau` (= scripts/lam_sach_mau_dat_hang.py): làm sạch hai mẫu, in đường dẫn từng
/// file đã ghi. Còn rust/.chua-chuyen thì không ghi đè mẫu bản Python đang dùng (spec A3) —
/// phải chỉ `--dich <thư mục khác>`.
fn lam_sach_mau(tc: &std::path::Path, tk: &std::path::Path, dich: Option<&std::path::Path>) -> ExitCode {
    let p = Paths::tu_exe(None, None);
    let mau = match dich {
        Some(d) => d.to_path_buf(),
        None if p.root.join("rust").join(".chua-chuyen").is_file() => {
            eprintln!("Bản Rust chưa được duyệt để ghi mẫu phiếu của bản Python ({}): còn rust/.chua-chuyen. \
                       Chạy với --dich <thư mục khác>.", p.mau_dat_hang.display());
            return ExitCode::from(2);
        }
        None => p.mau_dat_hang.clone(),
    };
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

/// Mọi lệnh mở DB / data/ đi qua đây: còn rust/.chua-chuyen thì không được chạm
/// data/ thật (spec A1, A3) — thoát 2 trước khi tạo bất cứ file nào.
fn mo_paths(cli: &Cli) -> Result<Paths, ExitCode> {
    let p = Paths::tu_exe(cli.data.clone(), cli.out.clone());
    kiem_mo_data(&p).map_err(|e| {
        eprintln!("{e}");
        ExitCode::from(2)
    })?;
    Ok(p)
}

/// Không lệnh con trên Windows: cửa sổ desktop (= ProductPlanner.pyw; `--debug` = chay.py:
/// console + DevTools F12).
fn chay_desktop(cli: &Cli) -> ExitCode {
    use productplanner::desktop;
    let p = Paths::tu_exe(cli.data.clone(), cli.out.clone());
    if let Err(e) = kiem_mo_data(&p) {
        // Thường không có console để in: báo bằng hộp thoại.
        eprintln!("{e}");
        desktop::notify(desktop::TITLE, &e);
        return ExitCode::from(2);
    }
    let opts = desktop::TuyChon { debug: cli.debug, port: cli.port.unwrap_or(productplanner::server::PORT), paths: p,
                                  he: Arc::new(productplanner::he_thong::HeThongThat), mac_dinh: cli.data.is_none() };
    let ma = desktop::main(opts, &desktop::MO_CUA_SO, &desktop::THONG_BAO, &desktop::TAILSCALE_DONG, &desktop::BOM_DUNG);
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

    /// `--debug`: console của cha, không có thì mở cửa sổ console mới (như chạy chay.py).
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
    if ((cli.lenh.is_none() && !cfg!(windows)) || matches!(cli.lenh, Some(Lenh::Server)))
        && let Err(ma) = mo_paths(&cli)
    {
        return ma;
    }
    match cli.lenh {
        None if cfg!(windows) => chay_desktop(&cli),
        None | Some(Lenh::Server) => chay_server(&cli),
        Some(Lenh::Clone { force, ref nguon }) => match mo_paths(&cli) {
            Ok(p) => {
                let ma = productplanner::clone_daily::chay_theo_lich(&p, &productplanner::he_thong::HeThongThat,
                                                                     nguon.as_deref(), force);
                ExitCode::from(ma as u8)
            }
            Err(ma) => ma,
        },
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
            let p = Paths::tu_exe(cli.data.clone(), cli.out.clone());
            let ma = productplanner::bom::thu_claude::chay_thu(&productplanner::he_thong::HeThongThat, nhanh, &p.out,
                                                              &mut std::io::stdout().lock());
            ExitCode::from(ma as u8)
        }
        Some(Lenh::ThuBomThat { ref mau }) => match mo_paths(&cli) {
            Ok(p) => ExitCode::from(productplanner::bom::that::chay(&p.data.join("productplanner.db"), mau,
                                                                   &mut std::io::stdout().lock()) as u8),
            Err(ma) => ma,
        },
        Some(Lenh::DocExcel { file, out, chi_gia_tri }) => match doc_excel(&file, &out, chi_gia_tri) {
            Ok(()) => ExitCode::SUCCESS,
            Err(e) => {
                eprintln!("{e}");
                ExitCode::from(2)
            }
        },
    }
}
