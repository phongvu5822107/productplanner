//! `export` — port tests/test_xuat_file.py (route `export` → tests/api.rs), lớp
//! TestCloneVaXuat.test_xuat_duoc_cot_moi_theo_thu_tu_nhom của test_cot_mo_rong.py, và so
//! khớp file xuất với bản Python (fixtures/xuat, sinh bằng parity/gen/tao_xuat_mau.py).
mod common;

use std::path::{Path, PathBuf};

use common::ca::{Dict, i};
use common::mau_excel::{Wb, chu, dong, make_workbook, so};
use common::{HeThongGia, LanGoi};
use common::xlsx::{self, GiaTri as X};
use productplanner::clone::{self, CloneOpts};
use productplanner::export::{self, XuatYeuCau};
use productplanner::he_thong::HeThongThat;
use productplanner::paths::Paths;
use productplanner::{db, py::PyLoi};
use regex::Regex;
use rusqlite::Connection;
use serde_json::{Value, json};

/// Dựng DB thật từ Excel giả lập; outputs/ ở thư mục tạm.
struct Nen {
    t: tempfile::TempDir,
    conn: Connection,
    paths: Paths,
}

fn hang_mau() -> Vec<common::mau_excel::Dong> {
    vec![
        dong(&[("Hãng", chu("Tengen")), ("Nhóm sản phẩm", chu("MCB")), ("Model", chu("TG-001")), ("Giá List", so(150000.0))]),
        dong(&[("Hãng", chu("Tengen")), ("Nhóm sản phẩm", chu("MCB")), ("Model", chu("TG-002")), ("Giá List", so(90000.0))]),
        // Không có Giá List và không có Nhóm: hai ô TRỐNG, không phải 0.
        dong(&[("Hãng", chu("Shizuma")), ("Model", chu("SZ-100"))]),
    ]
}

impl Nen {
    fn moi() -> Nen {
        let t = tempfile::tempdir().unwrap();
        let xlsx = t.path().join("master.xlsx");
        make_workbook(&xlsx, &hang_mau(), &Wb::default());
        let conn = db::open_db(&t.path().join("test.db")).unwrap();
        clone::run(&conn, &HeThongThat, &CloneOpts { source_path: Some(xlsx), trigger: "test".into(), ..Default::default() })
            .unwrap();
        let paths = Paths::tai(t.path(), Some(t.path().join("data")), Some(t.path().join("outputs")));
        Nen { t, conn, paths }
    }

    fn build(&self, req: XuatYeuCau) -> Result<Dict, PyLoi> {
        export::build(&self.conn, &self.paths, &HeThongThat, &req)
    }

    fn xuat(&self, req: XuatYeuCau) -> Dict {
        self.build(req).unwrap()
    }

    fn doc(&self, ten: &Value) -> xlsx::Sach {
        xlsx::doc(&self.paths.out.join(ten.as_str().unwrap())).unwrap()
    }

    fn ids_theo_model(&self, models: &[&str]) -> Vec<Value> {
        models.iter().map(|m| {
            json!(self.conn.query_row("SELECT sku_id FROM products WHERE model=?", [m], |r| r.get::<_, i64>(0)).unwrap())
        }).collect()
    }
}

fn truy_van(query: &str, filters: Value) -> XuatYeuCau {
    XuatYeuCau { query: json!(query), filters, ..Default::default() }
}

fn theo_ma(models: &[&str]) -> XuatYeuCau {
    XuatYeuCau { models: json!(models), ..Default::default() }
}

fn chu_o(t: &xlsx::Trang, r: u32, c: u32) -> X {
    t.o.get(&(r, c)).map(|o| o.gia_tri.clone()).unwrap_or(X::Trong)
}

fn s(x: &str) -> X {
    X::Chu(x.into())
}

fn tieu_de(sach: &xlsx::Sach) -> Vec<String> {
    let t = sach.dau();
    (1..).map_while(|c| match chu_o(t, 1, c) { X::Chu(v) => Some(v), _ => None }).collect()
}

fn dinh_dang(t: &xlsx::Trang, r: u32, c: u32) -> String {
    let k = t.o.get(&(r, c)).map(|o| o.kieu.clone()).unwrap_or_else(|| t.kieu_mac_dinh.clone());
    k.split(" | ").next().unwrap().trim_start_matches("fmt=").trim_matches('"').to_string()
}

// --- TestBaDuongVao ---------------------------------------------------------------

#[test]
fn test_theo_truy_van_lay_toan_bo_khong_phai_mot_trang() {
    let n = Nen::moi();
    let r = n.xuat(XuatYeuCau { query: json!(""), filters: json!({}), order: json!("model"), direction: json!("asc"),
                                ..Default::default() });
    assert_eq!((i(&r["rows"]), i(&r["missing"])), (3, 0));
}

#[test]
fn test_theo_sku_ids_chi_lay_dong_da_tick() {
    let n = Nen::moi();
    let r = n.xuat(XuatYeuCau { sku_ids: Value::from(n.ids_theo_model(&["TG-001", "SZ-100"])), ..Default::default() });
    assert_eq!(i(&r["rows"]), 2);
}

#[test]
fn test_theo_sku_ids_giu_dung_thu_tu_da_gui() {
    let n = Nen::moi();
    let r = n.xuat(XuatYeuCau { sku_ids: Value::from(n.ids_theo_model(&["SZ-100", "TG-001"])), ..Default::default() });
    let t = n.doc(&r["file"]);
    assert_eq!([chu_o(t.dau(), 2, 3), chu_o(t.dau(), 3, 3)], [s("SZ-100"), s("TG-001")]);
}

#[test]
fn test_theo_models_giu_nguyen_thu_tu_da_dan() {
    let n = Nen::moi();
    let r = n.xuat(theo_ma(&["SZ-100", "TG-001"]));
    let t = n.doc(&r["file"]);
    assert_eq!([chu_o(t.dau(), 2, 3), chu_o(t.dau(), 3, 3)], [s("SZ-100"), s("TG-001")]);
}

// --- TestSkuDaRoi -----------------------------------------------------------------

fn nen_sku_da_roi() -> (Nen, Value) {
    let n = Nen::moi();
    let sz = n.ids_theo_model(&["SZ-100"]).remove(0);
    let xlsx = n.t.path().join("master.xlsx");
    make_workbook(&xlsx, &hang_mau()[..2], &Wb::default());
    clone::run(&n.conn, &HeThongThat, &CloneOpts { source_path: Some(xlsx), trigger: "test".into(), ..Default::default() })
        .unwrap();
    (n, sz)
}

#[test]
fn test_theo_models_sku_da_roi_ghi_n_a() {
    let (n, _) = nen_sku_da_roi();
    let r = n.xuat(theo_ma(&["SZ-100", "TG-001"]));
    assert_eq!((i(&r["rows"]), i(&r["missing"])), (2, 1));
    let t = n.doc(&r["file"]);
    let dong2: Vec<X> = (1..=4).map(|c| chu_o(t.dau(), 2, c)).collect();
    assert_eq!(dong2, [s("N/A"), s("N/A"), s("SZ-100"), s("N/A")]);
}

#[test]
fn test_theo_sku_ids_sku_da_roi_bi_loai() {
    let (n, sz) = nen_sku_da_roi();
    let mut ids = vec![sz];
    ids.extend(n.ids_theo_model(&["TG-001"]));
    let r = n.xuat(XuatYeuCau { sku_ids: Value::from(ids), ..Default::default() });
    assert_eq!(i(&r["rows"]), 1);
    assert_eq!(chu_o(n.doc(&r["file"]).dau(), 2, 3), s("TG-001"));
}

#[test]
fn test_theo_truy_van_khong_co_sku_da_roi() {
    let (n, _) = nen_sku_da_roi();
    let r = n.xuat(XuatYeuCau { query: json!(""), filters: json!({"presence": "all"}), order: json!("model"),
                                direction: json!("asc"), ..Default::default() });
    assert_eq!(i(&r["rows"]), 2);
}

// --- TestKieuO ---------------------------------------------------------------------

#[test]
fn test_gia_la_kieu_so_khong_phai_chuoi() {
    let n = Nen::moi();
    let t = n.doc(&n.xuat(theo_ma(&["TG-001"]))["file"]);
    assert!(matches!(chu_o(t.dau(), 2, 4), X::Int(_) | X::Float(_)));
    assert_eq!(dinh_dang(t.dau(), 2, 4), "#,##0");
}

#[test]
fn test_model_la_kieu_chuoi() {
    let n = Nen::moi();
    assert!(matches!(chu_o(n.doc(&n.xuat(theo_ma(&["TG-001"]))["file"]).dau(), 2, 3), X::Chu(_)));
}

#[test]
fn test_o_trong_de_trong_khong_phai_so_khong() {
    let n = Nen::moi();
    let t = n.doc(&n.xuat(theo_ma(&["SZ-100"]))["file"]);
    assert_eq!(chu_o(t.dau(), 2, 4), X::Trong);
    assert_eq!(chu_o(t.dau(), 2, 2), X::Trong);
}

#[test]
fn test_ma_khong_co_ghi_n_a_o_ba_cot_va_giu_nguyen_van() {
    let n = Nen::moi();
    let t = n.doc(&n.xuat(theo_ma(&["KHONG-CO-MA-NAY"]))["file"]);
    let d: Vec<X> = (1..=4).map(|c| chu_o(t.dau(), 2, c)).collect();
    assert_eq!(d, [s("N/A"), s("N/A"), s("KHONG-CO-MA-NAY"), s("N/A")]);
}

#[test]
fn test_o_n_a_khong_mang_dinh_dang_so() {
    let n = Nen::moi();
    let t = n.doc(&n.xuat(theo_ma(&["KHONG-CO-MA-NAY"]))["file"]);
    assert_ne!(dinh_dang(t.dau(), 2, 4), "#,##0");
}

#[test]
fn test_ma_khong_co_giu_dung_vi_tri_da_dan() {
    let n = Nen::moi();
    let r = n.xuat(theo_ma(&["ZZZ-KHONG-CO", "TG-001"]));
    let t = n.doc(&r["file"]);
    assert_eq!(chu_o(t.dau(), 2, 3), s("ZZZ-KHONG-CO"));
    assert_eq!(chu_o(t.dau(), 3, 3), s("TG-001"));
    assert_eq!((i(&r["missing"]), i(&r["rows"])), (1, 2));
}

#[test]
fn test_chi_mot_sheet() {
    let n = Nen::moi();
    let t = n.doc(&n.xuat(theo_ma(&["TG-001", "KHONG-CO"]))["file"]);
    assert_eq!(t.trang.iter().map(|x| x.ten.as_str()).collect::<Vec<_>>(), ["Ket qua"]);
}

#[test]
fn test_tieu_de_dung_bon_cot_dung_thu_tu() {
    let n = Nen::moi();
    let t = n.doc(&n.xuat(theo_ma(&["TG-001"]))["file"]);
    assert_eq!(tieu_de(&t), ["Hãng", "Nhóm sản phẩm", "Model", "Giá List"]);
    assert!(t.dau().o[&(1, 1)].dam);
    assert_eq!(t.dau().pane.as_ref().unwrap()["topLeftCell"], "A2");
}

// --- TestDatTen ---------------------------------------------------------------------

#[test]
fn test_lan_dau_trong_ngay_khong_co_so_thu_tu() {
    let n = Nen::moi();
    let r = n.xuat(theo_ma(&["TG-001"]));
    assert!(Regex::new(r"^ketqua-\d{6}\.xlsx$").unwrap().is_match(r["file"].as_str().unwrap()));
}

#[test]
fn test_ba_lan_trong_ngay_ra_ba_file_khong_de_nhau() {
    let n = Nen::moi();
    let tens: Vec<String> = (0..3).map(|_| n.xuat(theo_ma(&["TG-001"]))["file"].as_str().unwrap().to_string()).collect();
    assert_eq!(tens.iter().collect::<std::collections::HashSet<_>>().len(), 3);
    for t in &tens {
        assert!(n.paths.out.join(t).is_file());
    }
    assert!(tens[1].ends_with("-2.xlsx"));
    assert!(tens[2].ends_with("-3.xlsx"));
}

#[test]
fn test_thu_muc_duoc_tao_khi_can() {
    let n = Nen::moi();
    assert!(!n.paths.out.exists());
    n.xuat(theo_ma(&["TG-001"]));
    assert!(n.paths.out.is_dir());
}

#[test]
fn test_ghi_hong_thi_khong_de_lai_file_rong() {
    let n = Nen::moi();
    let e = n.build(XuatYeuCau { models: json!(["TG-001"]), hong_ghi: Some("đĩa đầy".into()), ..Default::default() })
        .unwrap_err();
    assert_eq!(e, PyLoi::new("OSError", "đĩa đầy"));
    let con: Vec<PathBuf> = std::fs::read_dir(&n.paths.out).unwrap().map(|e| e.unwrap().path())
        .filter(|p| p.extension().is_some_and(|x| x == "xlsx")).collect();
    assert!(con.is_empty(), "{con:?}");
}

// --- TestChanDuongDan ----------------------------------------------------------------

#[test]
fn test_tu_choi_vuot_thu_muc() {
    let n = Nen::moi();
    let he = HeThongGia::moi();
    for xau in ["../data/productplanner.db", "..\\data\\productplanner.db", "/etc/passwd",
                "C:\\Windows\\System32\\calc.exe", "ketqua-260904.xlsx/../../x", "outputs/ketqua-260904.xlsx"] {
        let e = export::open_in_explorer(&n.paths, &he, &json!(xau)).unwrap_err();
        assert_eq!(e.kieu, "ValueError", "{xau}");
    }
    assert!(he.da_goi().is_empty());
}

#[test]
fn test_tu_choi_ten_khong_khop_mau() {
    let n = Nen::moi();
    let he = HeThongGia::moi();
    for xau in [json!("bao-cao.xlsx"), json!("ketqua.xlsx"), json!("ketqua-26090.xlsx"), json!("ketqua-260904.exe"),
                json!("ketqua-260904-1234.xlsx"), json!(""), Value::Null, json!(42)] {
        let e = export::open_in_explorer(&n.paths, &he, &xau).unwrap_err();
        assert_eq!(e.kieu, "ValueError", "{xau}");
    }
    assert_eq!(export::open_in_explorer(&n.paths, &he, &Value::Null).unwrap_err().cau, "Tên file không hợp lệ: None");
}

#[test]
fn test_ten_dung_mau_nhung_file_khong_co() {
    let n = Nen::moi();
    std::fs::create_dir_all(&n.paths.out).unwrap();
    let e = export::open_in_explorer(&n.paths, &HeThongGia::moi(), &json!("ketqua-260904.xlsx")).unwrap_err();
    assert_eq!(e, PyLoi::new("FileNotFoundError", "Không còn file ketqua-260904.xlsx"));
}

#[test]
fn mo_explorer_va_file_tren_windows_qua_he_thong() {
    let n = Nen::moi();
    let ten = n.xuat(theo_ma(&["TG-001"]))["file"].clone();
    let he = HeThongGia::moi();
    export::open_in_explorer(&n.paths, &he, &ten).unwrap();
    export::open_file(&n.paths, &he, &ten).unwrap();
    let dd = productplanner::paths::bo_verbatim(n.paths.out.join(ten.as_str().unwrap()).canonicalize().unwrap());
    assert_eq!(he.da_goi(), [LanGoi::MoTho(format!("explorer /select,\"{}\"", dd.display())), LanGoi::MoMacDinh(dd.clone())]);
    // Không phải Windows: báo đường dẫn, không gọi gì.
    let linux = HeThongGia { windows: false, ..HeThongGia::moi() };
    assert_eq!(export::open_in_explorer(&n.paths, &linux, &ten).unwrap_err(),
               PyLoi::new("RuntimeError", format!("Chỉ mở được thư mục trên Windows. File đã tạo xong tại {}", dd.display())));
    assert_eq!(export::open_file(&n.paths, &linux, &ten).unwrap_err(),
               PyLoi::new("RuntimeError", format!("Chỉ mở được file trên Windows. File nằm tại {}", dd.display())));
    assert!(linux.da_goi().is_empty());
}

// --- TestLenhExplorer -----------------------------------------------------------------

const DD: &str = r"C:\Users\user\Desktop\Product Agentic\productplanner\outputs\ketqua-260905.xlsx";

#[test]
fn test_ngoac_kep_chi_bao_duong_dan_khong_bao_ca_select() {
    let lenh = export::lenh_explorer(Path::new(DD));
    assert!(lenh.contains(&format!("/select,\"{DD}\"")));
    assert!(!lenh.contains("\"/select,"));
}

#[test]
fn test_la_mot_chuoi_khong_phai_list() {
    let lenh: String = export::lenh_explorer(Path::new(DD));
    assert!(!lenh.is_empty());
}

#[test]
fn test_duong_dan_khong_khoang_trang_van_duoc_boc_ngoac() {
    let dd = r"C:\pp\outputs\ketqua-260905.xlsx";
    assert!(export::lenh_explorer(Path::new(dd)).contains(&format!("/select,\"{dd}\"")));
}

#[test]
fn test_lenh_bat_dau_bang_explorer() {
    assert!(export::lenh_explorer(Path::new(DD)).starts_with("explorer "));
}

#[test]
fn lenh_explorer_khoang_trang() {
    assert_eq!(export::lenh_explorer(Path::new(r"C:\đường dẫn có khoảng trắng\file.xlsx")),
               r#"explorer /select,"C:\đường dẫn có khoảng trắng\file.xlsx""#);
}

// --- TestThuMucXuat / TestGitignore -------------------------------------------------------

#[test]
fn test_out_dir_nam_trong_thu_muc_du_an() {
    let p = Paths::tu_exe(None, None);
    assert_eq!(p.out, p.root.join("outputs"));
    assert!(p.out.is_absolute());
}

#[test]
fn test_outputs_khong_vao_git() {
    let gi = std::fs::read_to_string(Path::new(env!("CARGO_MANIFEST_DIR")).join("../.gitignore")).unwrap();
    assert!(gi.contains("outputs/"));
}

// --- TestChonCotThongTin -------------------------------------------------------------------

fn chon_cot(query: &str, cols: Value) -> XuatYeuCau {
    XuatYeuCau { query: json!(query), filters: json!({}), cols, ..Default::default() }
}

#[test]
fn test_mot_cot_ra_model_cong_cot_do() {
    let n = Nen::moi();
    assert_eq!(tieu_de(&n.doc(&n.xuat(chon_cot("", json!(["stock_total"])))["file"])), ["Model", "Tổng tồn kho"]);
}

#[test]
fn test_thu_tu_theo_khai_bao_trong_groups_khong_theo_thu_tu_bam() {
    let n = Nen::moi();
    assert_eq!(tieu_de(&n.doc(&n.xuat(chon_cot("", json!(["stock_total", "brand", "model"])))["file"])),
               ["Model", "Hãng", "Tổng tồn kho"]);
}

#[test]
fn test_cot_lap_trong_danh_sach_chi_xuat_mot_lan() {
    let n = Nen::moi();
    assert_eq!(tieu_de(&n.doc(&n.xuat(chon_cot("", json!(["model", "model", "brand"])))["file"])), ["Model", "Hãng"]);
}

#[test]
fn test_o_so_van_la_kieu_so_va_mang_dinh_dang() {
    let n = Nen::moi();
    let t = n.doc(&n.xuat(XuatYeuCau { models: json!(["TG-001"]), cols: json!(["list_price"]), ..Default::default() })["file"]);
    let c = tieu_de(&t).iter().position(|x| x == "Giá List").unwrap() as u32 + 1;
    assert!(matches!(chu_o(t.dau(), 2, c), X::Int(_) | X::Float(_)));
    assert_eq!(dinh_dang(t.dau(), 2, c), "#,##0");
}

#[test]
fn test_o_chu_khong_mang_dinh_dang_so() {
    let n = Nen::moi();
    let t = n.doc(&n.xuat(XuatYeuCau { query: json!(""), filters: json!({}), cols: json!(["model"]), order: json!("model"),
                                       direction: json!("asc"), ..Default::default() })["file"]);
    assert_eq!(dinh_dang(t.dau(), 2, 1), "General");
}

#[test]
fn test_ma_khong_tim_thay_ghi_n_a_o_moi_cot_tru_model() {
    let n = Nen::moi();
    let t = n.doc(&n.xuat(XuatYeuCau { models: json!(["TG-001", "KHONG-CO"]), cols: json!(["brand", "model", "stock_total"]),
                                       ..Default::default() })["file"]);
    let td = tieu_de(&t);
    let cot_model = td.iter().position(|x| x == "Model").unwrap() as u32 + 1;
    assert_eq!(chu_o(t.dau(), 3, cot_model), s("KHONG-CO"));
    for c in (1..=td.len() as u32).filter(|c| *c != cot_model) {
        assert_eq!(chu_o(t.dau(), 3, c), s(export::NOT_FOUND));
    }
}

#[test]
fn test_khong_chon_cot_nao_van_ra_file_mot_cot_model() {
    let n = Nen::moi();
    assert_eq!(tieu_de(&n.doc(&n.xuat(chon_cot("", json!([])))["file"])), ["Model"]);
}

#[test]
fn test_khoa_cot_la_bi_tu_choi() {
    let n = Nen::moi();
    assert_eq!(n.build(chon_cot("", json!(["khong_co_cot"]))).unwrap_err(),
               PyLoi::value("Cột không có thật: ['khong_co_cot']"));
}

#[test]
fn test_khong_truyen_cols_thi_giu_bon_cot_cu() {
    let n = Nen::moi();
    assert_eq!(tieu_de(&n.doc(&n.xuat(truy_van("", json!({})))["file"])), ["Hãng", "Nhóm sản phẩm", "Model", "Giá List"]);
}

// --- TestModelLuonCoVaDungThuTu -----------------------------------------------------------

fn cot(n: &Nen, r: &Dict, nhan: &str) -> Vec<X> {
    let t = n.doc(&r["file"]);
    let c = tieu_de(&t).iter().position(|x| x == nhan).unwrap() as u32 + 1;
    let max_r = t.dau().o.keys().map(|(r, _)| *r).max().unwrap_or(1);
    (2..=max_r).map(|r| chu_o(t.dau(), r, c)).collect()
}

#[test]
fn test_model_dung_dau_du_khong_tick() {
    let n = Nen::moi();
    assert_eq!(tieu_de(&n.doc(&n.xuat(chon_cot("", json!(["list_price"])))["file"])), ["Model", "Giá List"]);
}

#[test]
fn test_model_dung_dau_ke_ca_khi_tick_ca_nhom_dinh_danh() {
    let n = Nen::moi();
    let td = tieu_de(&n.doc(&n.xuat(chon_cot("", json!(["brand", "category", "series", "product_name", "model"])))["file"]));
    assert_eq!(td[0], "Model");
}

#[test]
fn test_khong_sinh_hai_cot_model() {
    let n = Nen::moi();
    let td = tieu_de(&n.doc(&n.xuat(chon_cot("", json!(["model", "brand"])))["file"]));
    assert_eq!(td.iter().filter(|x| *x == "Model").count(), 1);
}

#[test]
fn test_khong_tick_cot_nao_van_ra_file_mot_cot_model_2() {
    let n = Nen::moi();
    assert_eq!(tieu_de(&n.doc(&n.xuat(chon_cot("", json!([])))["file"])), ["Model"]);
}

#[test]
fn test_ma_khong_tim_thay_giu_dung_vi_tri_da_dan() {
    let n = Nen::moi();
    let r = n.xuat(XuatYeuCau { cols: json!(["brand"]), models: json!(["TG-002", "KHONG-CO", "TG-001"]), ..Default::default() });
    assert_eq!(cot(&n, &r, "Model"), [s("TG-002"), s("KHONG-CO"), s("TG-001")]);
}

#[test]
fn test_ma_sai_o_dau_danh_sach_van_dung_cho() {
    let n = Nen::moi();
    let r = n.xuat(XuatYeuCau { cols: json!(["brand"]), models: json!(["KHONG-CO", "TG-001"]), ..Default::default() });
    assert_eq!(cot(&n, &r, "Model"), [s("KHONG-CO"), s("TG-001")]);
    assert_eq!(cot(&n, &r, "Hãng"), [s(export::NOT_FOUND), s("Tengen")]);
}

#[test]
fn test_dem_missing_van_dung_sau_khi_doi_thu_tu() {
    let n = Nen::moi();
    let r = n.xuat(XuatYeuCau { cols: json!(["brand"]), models: json!(["KHONG-CO", "TG-001", "CUNG-KHONG-CO"]),
                                ..Default::default() });
    assert_eq!((i(&r["rows"]), i(&r["missing"])), (3, 2));
}

// --- test_cot_mo_rong.py :: TestCloneVaXuat.test_xuat_duoc_cot_moi_theo_thu_tu_nhom ----------

#[test]
fn test_xuat_duoc_cot_moi_theo_thu_tu_nhom() {
    let cot = export::cot_tu_khoa(&[json!("sale_status"), json!("so_total")]).unwrap();
    assert_eq!(cot.iter().map(|(n, _)| n.as_str()).collect::<Vec<_>>(), ["Model", "SO cả năm", "Trạng thái"]);
}

// --- Lỗi kiểu Python khi tham số sai kiểu ----------------------------------------------

#[test]
fn tham_so_sai_kieu_bao_loi_nhu_python() {
    let n = Nen::moi();
    assert_eq!(n.build(XuatYeuCau { sku_ids: json!(["abc"]), ..Default::default() }).unwrap_err(),
               PyLoi::value("invalid literal for int() with base 10: 'abc'"));
    assert_eq!(n.build(XuatYeuCau { cols: json!(5), ..Default::default() }).unwrap_err(),
               PyLoi::new("TypeError", "'int' object is not iterable"));
    assert_eq!(n.build(XuatYeuCau { query: json!(5), ..Default::default() }).unwrap_err(),
               PyLoi::new("AttributeError", "'int' object has no attribute 'strip'"));
    assert_eq!(n.build(XuatYeuCau { filters: json!([1]), ..Default::default() }).unwrap_err(),
               PyLoi::new("AttributeError", "'list' object has no attribute 'get'"));
    // sku_ids là chuỗi: Python lặp từng ký tự → int("1"), int("2").
    let ids = n.ids_theo_model(&["TG-001", "TG-002"]);
    let chuoi: String = ids.iter().map(|v| v.to_string()).collect();
    assert_eq!(i(&n.xuat(XuatYeuCau { sku_ids: json!(chuoi), ..Default::default() })["rows"]), 2);
}

// --- So khớp với file Python -------------------------------------------------------------

/// Python (tao_xuat_mau.py) và Rust xuất cùng đầu vào trên DB clone từ master_mau → so_xlsx rỗng.
fn khop_python(ca: &str) {
    let g: Value = serde_json::from_str(&std::fs::read_to_string(
        concat!(env!("CARGO_MANIFEST_DIR"), "/tests/fixtures/xuat/vao.json")).unwrap()).unwrap();
    let t = tempfile::tempdir().unwrap();
    let x = t.path().join("m.xlsx");
    std::fs::copy(concat!(env!("CARGO_MANIFEST_DIR"), "/tests/fixtures/master_mau.xlsx"), &x).unwrap();
    let conn = db::open_db(Path::new(":memory:")).unwrap();
    clone::run(&conn, &HeThongThat, &CloneOpts { source_path: Some(x), trigger: "test".into(), force: true, hong_update: None })
        .unwrap();
    let paths = Paths::tai(t.path(), Some(t.path().join("data")), Some(t.path().join("out")));
    let a = &g["vao"][ca];
    let lay = |k: &str| a.get(k).cloned().unwrap_or(Value::Null);
    let req = XuatYeuCau { sku_ids: lay("sku_ids"), query: lay("query"), filters: lay("filters"), order: lay("order"),
                           direction: lay("direction"), models: lay("models"), cols: lay("cols"), hong_ghi: None };
    let r = export::build(&conn, &paths, &HeThongThat, &req).unwrap();
    assert_eq!((r["rows"].clone(), r["missing"].clone()), (g["ra"][ca]["rows"].clone(), g["ra"][ca]["missing"].clone()), "{ca}");
    let py = Path::new(env!("CARGO_MANIFEST_DIR")).join(format!("tests/fixtures/xuat/py/{ca}.xlsx"));
    let khac = common::so_xlsx::so_xlsx(&py, &paths.out.join(r["file"].as_str().unwrap()));
    assert!(khac.is_empty(), "{ca}: {khac:#?}");
}

#[test]
fn xuat_khop_python_theo_tick() {
    khop_python("theo_tick");
    khop_python("theo_tick_chon_cot");
}

#[test]
fn xuat_khop_python_theo_tu_khoa_loc() {
    khop_python("theo_tu_khoa_loc");
    khop_python("theo_tu_khoa_loc_chon_cot");
    khop_python("rong");
}

#[test]
fn xuat_khop_python_theo_danh_sach_ma() {
    khop_python("theo_danh_sach_ma");
    khop_python("theo_danh_sach_ma_bon_cot");
}
