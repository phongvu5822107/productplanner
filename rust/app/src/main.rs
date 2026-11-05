//! Một file chạy, nhiều lệnh (spec §6.2) — thay ProductPlanner.pyw, chay.py,
//! `python -m app.server`, scripts/*.py và `python -m app.bom.mcp_tra`.
use std::path::PathBuf;
use std::process::ExitCode;

use clap::{Parser, Subcommand};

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
    },
    /// Thử bộ cờ `claude -p` của khung BOM — thay scripts/thu_claude_bom.py
    #[command(name = "thu-claude-bom")]
    ThuClaudeBom {
        /// Chỉ thử sonnet / medium
        #[arg(long)]
        nhanh: bool,
    },
}

/// Lệnh chưa port xong: báo rõ thay vì làm sai.
fn chua_lam(ten: &str) -> ExitCode {
    eprintln!("chưa làm: {ten}");
    ExitCode::from(3)
}

fn main() -> ExitCode {
    let cli = Cli::parse();
    let _ = (cli.debug, &cli.data, &cli.out, cli.port);
    match cli.lenh {
        None => chua_lam(if cfg!(windows) { "desktop" } else { "server" }),
        Some(Lenh::Server) => chua_lam("server"),
        Some(Lenh::Clone { .. }) => chua_lam("clone"),
        Some(Lenh::McpTra { .. }) => chua_lam("mcp-tra"),
        Some(Lenh::LamSachMau { .. }) => chua_lam("lam-sach-mau"),
        Some(Lenh::ThuClaudeBom { .. }) => chua_lam("thu-claude-bom"),
    }
}
