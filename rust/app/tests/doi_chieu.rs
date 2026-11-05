//! Bảng đối chiếu Python ↔ Rust (spec §8): mọi hàm ở phụ lục A và mọi test Python
//! phải có đúng một dòng trong `rust/doi_chieu.tsv` — trỏ tới hàm Rust có thật, hoặc
//! ghi `BỎ: <lý do>`.
use std::collections::{HashMap, HashSet};
use std::path::{Path, PathBuf};

use serde_json::Value;

fn rust_dir() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("..")
}

fn danh_muc() -> Value {
    let p = rust_dir().join("parity/danh_muc_python.json");
    serde_json::from_str(&std::fs::read_to_string(&p).expect("đọc danh mục")).expect("JSON danh mục")
}

/// `app/clone.py::to_text`, `tests/test_clone.py::TestX.test_y` (lớp rỗng → bỏ "Lớp.").
fn tham_chieu(dm: &Value) -> (Vec<String>, Vec<String>) {
    let ham = dm["ham"].as_array().unwrap().iter()
        .filter(|h| h["loai"] == "def")
        .map(|h| format!("{}::{}", h["module"].as_str().unwrap(), h["ten"].as_str().unwrap()))
        .collect();
    let test = dm["test"].as_array().unwrap().iter()
        .map(|t| {
            let lop = t["lop"].as_str().unwrap();
            let ten = t["ten"].as_str().unwrap();
            let q = if lop.is_empty() { ten.to_string() } else { format!("{lop}.{ten}") };
            format!("{}::{}", t["file"].as_str().unwrap(), q)
        })
        .collect();
    (ham, test)
}

/// Các dòng của doi_chieu.tsv (bỏ dòng tiêu đề): (python_ref, rust_ref | "BỎ: …").
fn dong_doi_chieu() -> Vec<(String, String)> {
    let p = rust_dir().join("doi_chieu.tsv");
    let chu = std::fs::read_to_string(&p).expect("đọc doi_chieu.tsv");
    let mut it = chu.lines();
    assert_eq!(it.next(), Some("python\trust"), "dòng đầu phải là tiêu đề python<TAB>rust");
    it.filter(|l| !l.trim().is_empty())
        .map(|l| {
            let (a, b) = l.split_once('\t').unwrap_or_else(|| panic!("dòng thiếu TAB: {l:?}"));
            (a.to_string(), b.to_string())
        })
        .collect()
}

#[test]
fn danh_muc_khop_ma_nguon() {
    let dm = danh_muc();
    let so_def = dm["ham"].as_array().unwrap().iter().filter(|h| h["loai"] == "def").count();
    assert_eq!(so_def, 427, "số hàm Python");
    assert_eq!(dm["test"].as_array().unwrap().len(), 835, "số test Python");
    assert_eq!(dm["route"].as_array().unwrap().len(), 53, "số route trong api.ROUTES");
    assert_eq!(dm["vong_doi"], serde_json::json!(["instance", "focus"]), "route vòng đời");

    // Danh mục phải là bản sinh từ mã nguồn hiện tại: sinh lại và so (bỏ qua khi
    // không còn bản Python để sinh — sau khi chuyển hẳn).
    let goc = rust_dir().join("..");
    if !goc.join("app/api.py").is_file() {
        eprintln!("bỏ qua sinh lại: không có app/ Python");
        return;
    }
    let ra = std::process::Command::new("python3")
        .arg(rust_dir().join("parity/gen/tao_danh_muc.py"))
        .current_dir(&goc)
        .output();
    match ra {
        Ok(o) if o.status.success() => {
            let moi: Value = serde_json::from_slice(&o.stdout).expect("JSON sinh lại");
            assert!(moi == dm, "danh_muc_python.json cũ so với mã nguồn — chạy lại tao_danh_muc.py");
        }
        _ => eprintln!("bỏ qua sinh lại: không chạy được python3"),
    }
}

#[test]
fn doi_chieu_tro_dung_cho() {
    let dm = danh_muc();
    let (ham, test) = tham_chieu(&dm);
    let co: HashSet<&String> = ham.iter().chain(test.iter()).collect();
    let mut dem: HashMap<String, usize> = HashMap::new();
    for (py, rs) in dong_doi_chieu() {
        assert!(co.contains(&py), "python_ref không có trong danh mục: {py}");
        *dem.entry(py.clone()).or_default() += 1;
        if rs.starts_with("BỎ:") {
            assert!(rs.len() > "BỎ:".len() + 1, "BỎ thiếu lý do: {py}");
            continue;
        }
        let (file, sym) = rs.split_once("::").unwrap_or_else(|| panic!("rust_ref thiếu '::': {rs}"));
        let p = rust_dir().join(file);
        let chu = std::fs::read_to_string(&p).unwrap_or_else(|_| panic!("{py}: không có file {}", p.display()));
        let cuoi = sym.rsplit("::").next().unwrap();
        assert!(chu.contains(&format!("fn {cuoi}")), "{py}: {file} không có `fn {cuoi}`");
    }
    let trung: Vec<_> = dem.into_iter().filter(|(_, n)| *n > 1).map(|(k, _)| k).collect();
    assert!(trung.is_empty(), "python_ref xuất hiện hơn một lần: {trung:?}");
}

#[test]
fn doi_chieu_du_khi_yeu_cau() {
    let dm = danh_muc();
    let (ham, test) = tham_chieu(&dm);
    let da: HashSet<String> = dong_doi_chieu().into_iter().map(|(py, _)| py).collect();
    let thieu: Vec<&String> = ham.iter().chain(test.iter()).filter(|r| !da.contains(*r)).collect();
    if std::env::var("PP_DOI_CHIEU_DU").as_deref() == Ok("1") {
        assert!(thieu.is_empty(), "còn thiếu {} dòng đối chiếu, ví dụ: {:?}", thieu.len(),
                &thieu[..thieu.len().min(10)]);
    } else {
        println!("doi_chieu: còn thiếu {} dòng (đặt PP_DOI_CHIEU_DU=1 để bắt buộc đủ)", thieu.len());
    }
}
