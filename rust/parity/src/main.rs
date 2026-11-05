//! `parity` — so khớp bản Rust với bản Python tham chiếu (spec §8.2). Chỉ dùng lúc
//! phát triển. Lệnh mặc định chạy corpus HTTP (`chay`, dòng cuối `Tổng: N ca, M khác`);
//! `so-json`/`so-xlsx`/`so-db` so hai file, dòng cuối `Tổng: N khác`. Thoát 0 khi không khác.
use std::process::ExitCode;

use pp_parity::{chay, so_db, so_json, so_xlsx};

fn doc_json(p: &str) -> Result<serde_json::Value, String> {
    let chu = std::fs::read_to_string(p).map_err(|e| format!("{p}: {e}"))?;
    serde_json::from_str(&chu).map_err(|e| format!("{p}: {e}"))
}

fn in_ket_qua(khac: &[String]) -> ExitCode {
    for k in khac {
        println!("KHÁC {k}");
    }
    println!("Tổng: {} khác", khac.len());
    if khac.is_empty() { ExitCode::SUCCESS } else { ExitCode::from(1) }
}

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    match args.iter().map(String::as_str).collect::<Vec<_>>().as_slice() {
        ["so-json", a, b, mien @ ..] => match (doc_json(a), doc_json(b)) {
            (Ok(x), Ok(y)) => {
                let mien: Vec<String> = mien.iter().map(|m| m.to_string()).collect();
                in_ket_qua(&so_json::so_json(&x, &y, &mien))
            }
            (Err(e), _) | (_, Err(e)) => {
                eprintln!("{e}");
                ExitCode::from(2)
            }
        },
        ["so-xlsx", a, b] => in_ket_qua(&so_xlsx::so_xlsx(std::path::Path::new(a), std::path::Path::new(b))),
        ["so-db", a, b] => in_ket_qua(&so_db::so_db(std::path::Path::new(a), std::path::Path::new(b))),
        ["-h" | "--help" | "so-json" | "so-xlsx" | "so-db", ..] => {
            eprintln!("cách dùng: {}\n       parity so-json <py.json> <rs.json> [đường dẫn miễn so…] \
                       | so-xlsx <py.xlsx> <rs.xlsx> | so-db <py.db> <rs.db>", chay::CACH_DUNG);
            ExitCode::from(2)
        }
        _ => {
            let kq = chay::TuyChon::doc(&args).and_then(|t| chay::chay(&t));
            match kq {
                Ok(k) => {
                    println!("{}", k.dong_tong());
                    if k.so_khac == 0 { ExitCode::SUCCESS } else { ExitCode::from(1) }
                }
                Err(e) => {
                    eprintln!("{e}");
                    eprintln!("cách dùng: {}", chay::CACH_DUNG);
                    ExitCode::from(2)
                }
            }
        }
    }
}
