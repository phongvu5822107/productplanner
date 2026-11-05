//! Đọc đầu vào khung BOM: Excel, CSV, chữ dán, JSON — port tests/test_bom_doc.py, cùng golden
//! xuất từ Python (rust/parity/gen/tao_golden_doc_bom.py). File tạm tự sinh — không dữ liệu thật.
use std::path::{Path, PathBuf};

use productplanner::bom::doc::{self, DongVao};
use productplanner::excel::ghi::{GiaTri, Kieu, SachMoi};
use serde_json::{Value, json};

fn c(s: &str) -> GiaTri {
    GiaTri::Chu(s.into())
}

fn n(x: f64) -> GiaTri {
    GiaTri::So(x)
}

const T: GiaTri = GiaTri::Trong;

/// `DocCase.xlsx`: một sheet, từng hàng như `ws.append`.
fn xlsx(dir: &Path, rows: &[Vec<GiaTri>]) -> PathBuf {
    let mut s = SachMoi::new();
    let ws = s.them_trang("Sheet");
    for (i, r) in rows.iter().enumerate() {
        for (j, v) in r.iter().enumerate() {
            if *v != GiaTri::Trong {
                s.dat(ws, i as u32 + 1, j as u32 + 1, v.clone(), &Kieu::default());
            }
        }
    }
    let p = dir.join("a.xlsx");
    s.luu(&p, chrono::NaiveDate::from_ymd_opt(2026, 1, 1).unwrap().and_hms_opt(0, 0, 0).unwrap()).unwrap();
    p
}

fn ten(ds: &[DongVao]) -> Vec<&str> {
    ds.iter().map(|d| d.ten.as_str()).collect()
}

// --- TestDocBang --------------------------------------------------------------------------------

#[test]
fn test_khong_tieu_de() {
    let t = tempfile::tempdir().unwrap();
    let p = xlsx(t.path(), &[vec![c("Biến dòng hạ thế 500/5A"), T, T, T, T, T, T], vec![c("MCCB 3P 250A 50kA")],
                             vec![c("Đèn báo pha")]]);
    let ds = doc::doc_bang(&p).unwrap();
    assert_eq!(ten(&ds), ["Biến dòng hạ thế 500/5A", "MCCB 3P 250A 50kA", "Đèn báo pha"]);
    assert!(ds.iter().all(|d| d.sl == 1.0 && !d.co_sl && d.sl_json() == json!(1)));
    assert_eq!(ds.iter().map(|d| d.stt).collect::<Vec<_>>(), [1, 2, 3]);
}

#[test]
fn test_csv_co_tieu_de() {
    let t = tempfile::tempdir().unwrap();
    let p = t.path().join("b.csv");
    // csv.writer + encoding="utf-8-sig": BOM, "\r\n", ô có dấu phẩy được đặt trong ngoặc kép
    std::fs::write(&p, "\u{feff}TÊN VÀ QUY CÁCH,MÃ HÀNG,XUẤT XỨ,ĐƠN VỊ,SL\r\n\
                        MCB 1P 20A 6kA,NXB-63 1P C20 6kA,Chint,Cái,\"1,478\"\r\n\
                        Shunt trip,SHT-M6,Chint,Cái,10 cái\r\n").unwrap();
    let ds = doc::doc_bang(&p).unwrap();
    let (a, b) = (&ds[0], &ds[1]);
    assert_eq!(ds.len(), 2);
    assert_eq!((a.ten.as_str(), a.ma.as_str(), a.hang.as_str(), a.dvt.as_str(), a.sl, a.co_sl),
               ("MCB 1P 20A 6kA", "NXB-63 1P C20 6kA", "Chint", "Cái", 1478.0, true));
    assert_eq!(b.sl, 10.0);
}

#[test]
fn test_excel_co_tieu_de_o_dong_3() {
    let t = tempfile::tempdir().unwrap();
    let p = xlsx(t.path(), &[vec![c("CÔNG TY ABC")], vec![c("BẢNG BÁO GIÁ")],
                             vec![c("STT"), c("Mô tả"), c("Model"), c("Hãng"), c("ĐVT"), c("Số lượng")],
                             vec![n(1.0), c("Contactor 3P 25A"), c("NXC-25"), c("Chint"), c("Cái"), n(96.0)]]);
    let ds = doc::doc_bang(&p).unwrap();
    assert_eq!(ds.len(), 1);
    let d = &ds[0];
    assert_eq!((d.ten.as_str(), d.ma.as_str(), d.hang.as_str(), d.dvt.as_str(), d.sl),
               ("Contactor 3P 25A", "NXC-25", "Chint", "Cái", 96.0));
}

#[test]
fn test_dong_nhom_khong_di_khop() {
    let t = tempfile::tempdir().unwrap();
    let p = xlsx(t.path(), &[vec![c("TÊN"), c("MÃ"), c("SL")], vec![c("MCCB 3P 100A 25kA"), c(""), n(2.0)],
                             vec![c("TỦ ĐIỆN MSB"), T, T], vec![c("MCB 1P 20A 6kA"), c(""), n(5.0)]]);
    let ds = doc::doc_bang(&p).unwrap();
    assert_eq!(ds.iter().map(|d| d.nhom).collect::<Vec<_>>(), [false, true, false]);
    assert_eq!(ds[1].ten, "TỦ ĐIỆN MSB");
}

#[test]
fn test_thiet_bi_khong_so_khong_phai_nhom() {
    // "Đèn báo pha", "Chống sét van hạ thế" không có chữ số nhưng là thiết bị thật.
    let t = tempfile::tempdir().unwrap();
    let p = xlsx(t.path(), &[vec![c("Đèn báo pha")], vec![c("Chống sét van hạ thế")], vec![c("PHẦN TỦ BÙ")],
                             vec![c("Tủ điện MSB")], vec![c("II. TỦ PHÂN PHỐI")]]);
    assert_eq!(doc::doc_bang(&p).unwrap().iter().map(|d| d.nhom).collect::<Vec<_>>(), [false, false, true, true, true]);
}

#[test]
fn test_bo_dong_trong() {
    let t = tempfile::tempdir().unwrap();
    let p = xlsx(t.path(), &[vec![c("TÊN"), c("SL")], vec![c("MCB 1P 20A"), n(3.0)], vec![T, T], vec![c(""), c("")],
                             vec![c("RCBO 1P+N 25A 30mA"), n(1.0)]]);
    assert_eq!(doc::doc_bang(&p).unwrap().len(), 2);
}

// --- TestDocChu ---------------------------------------------------------------------------------

#[test]
fn test_doc_chu_co_tab_va_khong_tab() {
    let ds = doc::doc_chu("MCCB 3P 100A 25kA\t104\nMCB 1P 20A 6kA\n\n");
    assert_eq!(ds.len(), 2);
    assert_eq!((ds[0].ten.as_str(), ds[0].sl, ds[0].co_sl), ("MCCB 3P 100A 25kA", 104.0, true));
    assert_eq!((ds[1].ten.as_str(), ds[1].sl, ds[1].co_sl), ("MCB 1P 20A 6kA", 1.0, false));
}

#[test]
fn test_doc_chu_tab_nhieu_cot() {
    let ds = doc::doc_chu("MCCB 3P 160A 35kA\tNXM-250S/3300 160A\tChint\tCái\t159");
    assert_eq!(ds.len(), 1);
    assert_eq!((ds[0].ten.as_str(), ds[0].ma.as_str(), ds[0].sl), ("MCCB 3P 160A 35kA", "NXM-250S/3300 160A", 159.0));
}

#[test]
fn test_doc_chu_bo_cot_stt_va_nhan_dvt() {
    let ds = doc::doc_chu("1\tMCCB 3P 100A 25kA\tcái\t2");
    assert_eq!(ds.len(), 1);
    let a = &ds[0];
    assert_eq!((a.ten.as_str(), a.ma.as_str(), a.dvt.as_str(), a.sl), ("MCCB 3P 100A 25kA", "", "cái", 2.0));
}

#[test]
fn test_doc_chu_ten_dvt_sl() {
    let ds = doc::doc_chu("MCB 1P 20A 6kA\tCái\t16");
    assert_eq!(ds.len(), 1);
    let a = &ds[0];
    assert_eq!((a.ten.as_str(), a.ma.as_str(), a.dvt.as_str(), a.sl), ("MCB 1P 20A 6kA", "", "Cái", 16.0));
}

#[test]
fn test_doc_chu_co_hang_tieu_de() {
    let ds = doc::doc_chu("STT\tTên thiết bị\tMã hàng\tĐVT\tSố lượng\n\
                           1\tMCCB 3P 160A 35kA\tNXM-250S/3300 160A\tcái\t2\n\
                           2\tMCB 1P 20A 6kA\t\tcái\t16");
    let v: Vec<(&str, &str, &str, f64)> = ds.iter().map(|d| (d.ten.as_str(), d.ma.as_str(), d.dvt.as_str(), d.sl)).collect();
    assert_eq!(v, [("MCCB 3P 160A 35kA", "NXM-250S/3300 160A", "cái", 2.0), ("MCB 1P 20A 6kA", "", "cái", 16.0)]);
}

/// Thêm: NBSP (isspace của Python) gom như khoảng trắng; CRLF; dòng chỉ có khoảng trắng bị bỏ.
#[test]
fn doc_chu_nbsp_crlf() {
    let ds = doc::doc_chu("MCB\u{a0}1P 20A\t\u{a0}3\u{a0}\r\nRCBO 1P+N\r\n\u{a0}\r\n  \t  \r\nTỦ ĐIỆN MSB\r\n");
    let v: Vec<(&str, Value, bool)> = ds.iter().map(|d| (d.ten.as_str(), d.sl_json(), d.nhom)).collect();
    assert_eq!(v, [("MCB 1P 20A", json!(3.0), false), ("RCBO 1P+N", json!(1), false), ("TỦ ĐIỆN MSB", json!(1), true)]);
}

// --- TestTuJson ---------------------------------------------------------------------------------

#[test]
fn test_tu_json() {
    let ds = doc::tu_json(&json!([{"ten": "MCB 1P 20A", "ma": "", "hang": "", "dvt": "Cái", "sl": 3},
                                  {"ten": "Shunt trip", "ma": "SHT-M3", "sl": null}])).unwrap();
    assert_eq!(ds.len(), 2);
    assert_eq!((ds[0].stt, ds[0].sl, ds[0].co_sl), (1, 3.0, true));
    assert_eq!((ds[1].stt, ds[1].sl, ds[1].co_sl, ds[1].hang.as_str()), (2, 1.0, false, ""));
}

// --- TestLoai -----------------------------------------------------------------------------------

#[test]
fn test_loai_dau_vao() {
    for (t, l) in [("a.XLSX", "excel"), ("a.xlsm", "excel"), ("a.csv", "csv"), ("a.jpg", "image"), ("a.webp", "image"),
                   ("a.pdf", "pdf")] {
        assert_eq!(doc::loai_dau_vao(Some(t)).unwrap(), l, "{t}");
    }
    let e = doc::loai_dau_vao(Some("a.doc")).unwrap_err();
    assert_eq!(e.kieu, "ValueError");
    assert!(e.cau.contains(".doc"));
}

// --- golden Python ------------------------------------------------------------------------------------

fn fx() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/bom_doc")
}

fn golden() -> Value {
    serde_json::from_str(&std::fs::read_to_string(fx().join("golden.json")).unwrap()).unwrap()
}

fn kq(r: Result<Vec<DongVao>, productplanner::py::PyLoi>) -> Value {
    match r {
        Ok(ds) => Value::Array(ds.iter().map(DongVao::to_json).collect()),
        Err(e) => json!(format!("{}: {}", e.kieu, e.cau)),
    }
}

/// doc_bang trên 28 file dựng từ Python: tiêu đề ở dòng 3 / 12 / 16 (quá 15 — không tìm),
/// dòng nhóm, kiểu ô (ngày, bool, số thực), cột trùng tiêu đề, CSV có / không BOM, dấu ";",
/// CR / LF / CRLF, ngoặc kép nhiều dòng / hỏng, NUL, mã ANSI (UnicodeDecodeError — kể cả byte
/// hỏng sau mốc khúc 8192 và ký tự cắt ngang khúc), file không phải xlsx.
#[test]
fn doc_bang_khop_python() {
    let g = golden();
    let mut sai = Vec::new();
    for x in g["bang"].as_array().unwrap() {
        let f = x["file"].as_str().unwrap();
        let rs = kq(doc::doc_bang(&fx().join(f)));
        if rs != x["kq"] {
            sai.push(format!("{f}:\n  rs={rs}\n  py={}", x["kq"]));
        }
    }
    assert!(g["bang"].as_array().unwrap().len() >= 25);
    assert!(sai.is_empty(), "{} khác:\n{}", sai.len(), sai.join("\n"));
}

#[test]
fn doc_chu_tu_json_loai_khop_python() {
    let g = golden();
    let mut sai = Vec::new();
    for x in g["chu"].as_array().unwrap() {
        let rs = kq(Ok(doc::doc_chu(x["vao"].as_str().unwrap())));
        if rs != x["kq"] {
            sai.push(format!("doc_chu({:?}):\n  rs={rs}\n  py={}", x["vao"], x["kq"]));
        }
    }
    for x in g["json"].as_array().unwrap() {
        let rs = kq(doc::tu_json(&x["vao"]));
        if rs != x["kq"] {
            sai.push(format!("tu_json({}):\n  rs={rs}\n  py={}", x["vao"], x["kq"]));
        }
    }
    for x in g["loai"].as_array().unwrap() {
        let rs = match doc::loai_dau_vao(x["vao"].as_str()) {
            Ok(l) => json!(l),
            Err(e) => json!(format!("{}: {}", e.kieu, e.cau)),
        };
        if rs != x["kq"] {
            sai.push(format!("loai_dau_vao({}): rs={rs} py={}", x["vao"], x["kq"]));
        }
    }
    assert!(sai.is_empty(), "{} khác:\n{}", sai.len(), sai.join("\n"));
}
