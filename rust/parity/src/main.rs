//! `parity` — so khớp bản Rust với bản Python tham chiếu (spec §8.2). Chỉ dùng lúc
//! phát triển; mỗi lệnh in `OK` / `KHÁC <diff>` và thoát 0 khi không khác.
use std::process::ExitCode;

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    eprintln!("parity: chưa có lệnh {:?}", args.first());
    ExitCode::from(3)
}
