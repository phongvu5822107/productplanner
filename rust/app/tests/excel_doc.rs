//! Bộ đọc xlsx cho đúng giá trị + kiểu như openpyxl (read_only, values_only) —
//! golden do rust/parity/gen/tao_excel_kho.py + dump_excel.py sinh (Review Focus 4).
use std::path::{Path, PathBuf};

use productplanner::excel::{doc_sheet, ten_sheet};
use serde_json::Value;

fn fixture(ten: &str) -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/excel").join(ten)
}

fn golden(ten: &str) -> Value {
    serde_json::from_str(&std::fs::read_to_string(fixture(&format!("{ten}.json"))).unwrap()).unwrap()
}

#[test]
fn doc_kho_giong_openpyxl() {
    for ten in ["kho", "kho_lo", "kho_tay", "kho_1904"] {
        let g = golden(ten);
        let file = fixture(&format!("{ten}.xlsx"));
        for (che_do, data_only) in [("data_only", true), ("formulas", false)] {
            for (sheet, mong) in g[che_do].as_object().unwrap() {
                let s = doc_sheet(&file, sheet, data_only).unwrap().expect("có sheet");
                let ra: Vec<Vec<Value>> = s.hang.iter().map(|h| h.iter().map(|o| o.to_json()).collect()).collect();
                let ra = Value::from(ra);
                if &ra != mong {
                    let (m, r) = (mong.as_array().unwrap(), ra.as_array().unwrap());
                    for (i, (a, b)) in m.iter().zip(r.iter()).enumerate() {
                        assert_eq!(b, a, "{ten}.xlsx [{che_do}] {sheet} hàng {}", i + 1);
                    }
                    assert_eq!(r.len(), m.len(), "{ten}.xlsx [{che_do}] {sheet}: số hàng");
                }
            }
        }
    }
}

#[test]
fn doc_sheet_khong_co_thi_none() {
    assert!(doc_sheet(&fixture("kho.xlsx"), "Khong co", true).unwrap().is_none());
    assert!(doc_sheet(&fixture("kho.xlsx"), "master_data", true).unwrap().is_none(), "tên sheet phân biệt hoa/thường");
}

#[test]
fn ten_sheet_dung_thu_tu() {
    for ten in ["kho", "kho_lo", "kho_tay", "kho_1904"] {
        let mong: Vec<String> = golden(ten)["sheetnames"].as_array().unwrap().iter()
            .map(|v| v.as_str().unwrap().to_string()).collect();
        assert_eq!(ten_sheet(&fixture(&format!("{ten}.xlsx"))).unwrap(), mong, "{ten}.xlsx");
    }
}

#[test]
fn file_khong_phai_xlsx_bao_loi() {
    let p = std::env::temp_dir().join("pp_khong_phai_xlsx.xlsx");
    std::fs::write(&p, b"day khong phai zip").unwrap();
    assert!(ten_sheet(&p).is_err());
    assert!(ten_sheet(Path::new("/khong/co/file.xlsx")).is_err());
    let _ = std::fs::remove_file(p);
}
