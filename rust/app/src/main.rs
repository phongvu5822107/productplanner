//! Một file chạy, nhiều lệnh (spec §6.2) — thay ProductPlanner.pyw, chay.py,
//! `python -m app.server`, scripts/*.py và `python -m app.bom.mcp_tra`.
use std::path::PathBuf;
use std::process::ExitCode;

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
    println!("Product Planner API đang chạy tại http://127.0.0.1:{port}/   (Ctrl+C để dừng)");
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

/// Lệnh chưa port xong: báo rõ thay vì làm sai.
fn chua_lam(ten: &str) -> ExitCode {
    eprintln!("chưa làm: {ten}");
    ExitCode::from(3)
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

fn main() -> ExitCode {
    let cli = Cli::parse();
    let _ = (cli.debug, cli.port);
    if matches!(cli.lenh, None | Some(Lenh::Server)) {
        if let Err(ma) = mo_paths(&cli) {
            return ma;
        }
    }
    match cli.lenh {
        None if cfg!(windows) => chua_lam("desktop"),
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
