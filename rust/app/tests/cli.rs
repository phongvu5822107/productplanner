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
