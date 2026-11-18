//! Tiến trình thật, chỉ dùng bởi test he_thong, không phụ thuộc shell của máy.
use std::io::{Read, Write};
use std::time::Duration;

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    match args[0].as_str() {
        "lines" => print!("a\nb\n"),
        "bytes" => std::io::stdout().write_all(b"a\r\nb\xff\rc").unwrap(),
        "long" => {
            print!("{}\nnext\n", "x".repeat(200_000));
        }
        "tail" => {
            print!("{}{}", "a".repeat(2 * 1024 * 1024), "b".repeat(1024 * 1024));
        }
        "err-tail" => {eprint!("{}{}","a".repeat(2*1024*1024),"b".repeat(1024*1024));}
        "echo" => {
            let mut input = Vec::new();
            std::io::stdin().read_to_end(&mut input).unwrap();
            std::io::stdout().write_all(&input).unwrap();
        }
        "exit" => {
            print!("chào");
            eprint!("lỗi");
            std::process::exit(3);
        }
        "env" => println!("{}", std::env::var(&args[1]).unwrap_or("rong".into())),
        "tree" => {
            let child = std::process::Command::new(std::env::current_exe().unwrap())
                .arg("sleep").spawn().unwrap();
            println!("{}", child.id());
            std::io::stdout().flush().unwrap();
            std::thread::sleep(Duration::from_secs(30));
        }
        "sleep" => std::thread::sleep(Duration::from_secs(30)),
        "gated" => {
            println!("first");
            std::io::stdout().flush().unwrap();
            let start = std::time::Instant::now();
            while !std::path::Path::new(&args[1]).exists() {
                if start.elapsed() > Duration::from_secs(3) {
                    std::process::exit(4);
                }
                std::thread::sleep(Duration::from_millis(10));
            }
            eprintln!("second");
        }
        mode => panic!("chế độ không biết: {mode}"),
    }
}
