//! Route `dat_hang_xuat` — port các ca Xuất của tests/test_dat_hang_api.py (TestXuat): phiếu
//! TRÌNH CHIẾU / TRÌNH KÝ / check_ERP từ mẫu thật của repo (chỉ đọc), số liệu lấy từ DB,
//! lịch sử + "đặt lần trước", setting người đề nghị.
mod common;

use std::path::Path;
use std::sync::Arc;

use chrono::NaiveDate;
use common::he_thong_gia::HeThongGia;
use common::mau_excel::{BASIC_HEADERS, Wb, cot, make_workbook, so, sku};
use productplanner::api::AppState;
use productplanner::clone::{self, CloneOpts};
use productplanner::dat_hang::kho;
use productplanner::excel::{OCell, Workbook};
use productplanner::he_thong::HeThongThat;
use productplanner::paths::Paths;
use productplanner::{db, ui_settings};
use serde_json::{Value, json};

/// A: khả dụng 10 + 5 − 3 = 12 < 20 → Thiếu, đặt 8. D: khả dụng 1 ≥ 1 → Đủ.
const TEXT: &str = "A\t20\nD 1\nx-moi 2\nX-MOI 3\nY 0";

struct Nen {
    t: tempfile::TempDir,
    app: Arc<AppState>,
}

fn nen() -> Nen {
    let t = tempfile::tempdir().unwrap();
    let conn = db::open_db(&t.path().join("pp.db")).unwrap();
    kho::attach(&conn, &t.path().join("dat_hang.db"));
    let mut hdr = cot(&BASIC_HEADERS);
    hdr.extend(cot(&[(56, "SO T7"), (57, "SO T8"), (58, "SO T9"), (60, "Tổng tồn kho"), (61, "Hàng đang về")]));
    let rows = vec![sku("A", &[("Tổng tồn kho", so(10.0)), ("Hàng đang về", so(5.0)), ("SO T9", so(4.0))]),
                    // D khả dụng 2 = Plan 1 + bảo hành 1: "D 1" là dòng Đủ (đúng biên ≥).
                    sku("D", &[("Tổng tồn kho", so(2.0))]), sku("TGR1-18 12-18", &[])];
    let x = t.path().join("m.xlsx");
    make_workbook(&x, &rows, &Wb { headers: Some(hdr), stock_rows: Some(vec![("A".into(), so(3.0))]), ..Default::default() });
    clone::run(&conn, &HeThongThat, &CloneOpts { source_path: Some(x), trigger: "test".into(), force: true, ..Default::default() })
        .unwrap();
    let he = HeThongGia::moi();
    he.dat_gio(NaiveDate::from_ymd_opt(2026, 10, 20).unwrap().and_hms_opt(9, 0, 0).unwrap());
    let mut paths = Paths::tai(t.path(), Some(t.path().to_path_buf()), Some(t.path().join("out")));
    // Mẫu phiếu thật của repo — chỉ đọc.
    paths.mau_dat_hang = Path::new(env!("CARGO_MANIFEST_DIR")).join("../assets/dat_hang/mau");
    Nen { app: AppState::moi(paths, Arc::new(he), conn), t }
}

impl Nen {
    fn goi(&self, ten: &str, p: Value) -> (Value, u16) {
        self.app.goi(ten, &p)
    }

    /// `xuat(text=TEXT, thang_plan=11, nguoi_de_nghi="Phong", **p)`.
    fn xuat(&self, them: Value) -> (Value, u16) {
        let mut p = json!({"text": TEXT, "thang_plan": 11, "nguoi_de_nghi": "Phong"});
        for (k, v) in them.as_object().unwrap() {
            p[k] = v.clone();
        }
        self.goi("dat_hang_xuat", p)
    }

    fn out(&self) -> std::path::PathBuf {
        self.t.path().join("out")
    }

    fn sku_id(&self, model: &str) -> i64 {
        self.app.run_locked(|c| c.query_row("SELECT sku_id FROM products WHERE model = ?", [model], |r| r.get(0)).unwrap())
    }

    fn lich_su(&self) -> Vec<Value> {
        self.goi("dat_hang_lich_su", json!({})).0["items"].as_array().unwrap().clone()
    }
}

/// Sheet đầu của file trong outputs: các hàng giá trị (công thức giữ nguyên chữ).
fn sheet(n: &Nen, ten: &str) -> Vec<Vec<OCell>> {
    let mut wb = Workbook::mo(&n.out().join(ten)).unwrap();
    let t = wb.sheetnames()[0].clone();
    wb.doc(&t, false).unwrap().unwrap().hang
}

/// Ô theo toạ độ "B9".
fn o(h: &[Vec<OCell>], dc: &str) -> OCell {
    let (r, c) = productplanner::excel::translate::coordinate_to_tuple(dc).unwrap();
    h.get(r as usize - 1).and_then(|d| d.get(c as usize - 1)).cloned().unwrap_or(OCell::Trong)
}

/// Số dòng dữ liệu: đếm dòng có STT là số nguyên từ dòng `hdr`.
fn so_dong(h: &[Vec<OCell>], hdr: usize) -> usize {
    (hdr..).take_while(|r| matches!(o(h, &format!("A{r}")), OCell::Int(_))).count()
}

fn so_o(x: f64) -> OCell {
    OCell::Int(x as i64)
}

fn chu(s: &str) -> OCell {
    OCell::Chu(s.into())
}

#[test]
fn test_mac_dinh_chi_dong_thieu_vao_phieu_ma_moi_vao_check_erp() {
    let n = nen();
    let (body, code) = n.xuat(json!({}));
    assert_eq!(code, 200, "{body}");
    let f = &body["files"];
    assert_eq!(*f, json!({"trinh_chieu": "DNMH_TrinhChieu_261020.xlsx", "trinh_ky": "DNMH_TrinhKy_261020.xlsx",
                          "check_erp": "check_ERP_261020.xlsx"}));
    for ten in f.as_object().unwrap().values() {
        assert!(n.out().join(ten.as_str().unwrap()).exists(), "{ten}");
    }
    let h = sheet(&n, "DNMH_TrinhChieu_261020.xlsx");
    assert_eq!(so_dong(&h, 9), 1);
    assert_eq!([o(&h, "B9"), o(&h, "G9"), o(&h, "H9"), o(&h, "I9"), o(&h, "K9")], [chu("A"), so_o(10.0), so_o(10.0), so_o(5.0), so_o(3.0)]);
    assert_eq!(o(&h, "AG9"), chu("Theo sale plan tháng 11"));
    assert_eq!(so_dong(&sheet(&n, "DNMH_TrinhKy_261020.xlsx"), 7), 1);
    let erp = sheet(&n, "check_ERP_261020.xlsx");
    assert_eq!(erp, vec![vec![chu("Mã"), chu("SL")], vec![chu("x-moi"), so_o(6.0)]]); // mã mới: Plan 5 + bảo hành 1
}

#[test]
fn test_so_lieu_lay_tu_db_khong_tu_client() {
    let n = nen();
    let kh = format!("sku:{}", n.sku_id("A"));
    let (body, code) = n.xuat(json!({"sua": {kh: {"sl_dat": 10, "ly_do": "  Dự phòng  ", "ton": 999, "plan": 1, "dang_ve": 0}}}));
    assert_eq!(code, 200, "{body}");
    let h = sheet(&n, body["files"]["trinh_chieu"].as_str().unwrap());
    assert_eq!([o(&h, "G9"), o(&h, "H9"), o(&h, "I9"), o(&h, "X9"), o(&h, "AG9")],
               [so_o(10.0), so_o(10.0), so_o(5.0), so_o(20.0), chu("Dự phòng")]);
    let a = n.sku_id("A"); // ngoài run_locked: khoá DB không lồng được
    let d: (f64, f64, f64, i64) = n.app.run_locked(|c| c.query_row(
        "SELECT ton, plan, sl_dat, trong_phieu FROM dh.dong WHERE sku_id = ?", [a],
        |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?))).unwrap());
    assert_eq!(d, (10.0, 20.0, 10.0, 1));
}

#[test]
fn test_luu_lich_su_va_dat_lan_truoc() {
    let n = nen();
    let (body, _) = n.xuat(json!({}));
    let ls = n.lich_su();
    assert_eq!(ls.len(), 1);
    let lan = &ls[0];
    assert_eq!(lan["id"], body["lan_id"]);
    assert_eq!((lan["ngay_phieu"].clone(), lan["thang_plan"].clone(), lan["nguoi_de_nghi"].clone()),
               (json!("2026-10-20"), json!(11), json!("Phong")));
    assert_eq!([&lan["so_dong"], &lan["so_du"], &lan["so_thieu"], &lan["so_moi"]], [&json!(1); 4]);
    assert_eq!(lan["files"], body["files"]);
    let dem: i64 = n.app.run_locked(|c| c.query_row("SELECT COUNT(*) FROM dh.dong WHERE lan_id = ?", [body["lan_id"].as_i64()],
                                                    |r| r.get(0)).unwrap());
    assert_eq!(dem, 3);
    let (rv, _) = n.goi("dat_hang_review", json!({"text": TEXT}));
    assert_eq!(rv["dat_lan_truoc"], json!({n.sku_id("A").to_string(): {"sl": 10.0, "ngay": "2026-10-20"}}));
}

#[test]
fn test_tick_dong_du_vao_phieu() {
    let n = nen();
    let kd = format!("sku:{}", n.sku_id("D"));
    let (body, code) = n.xuat(json!({"sua": {kd: {"tick": true, "sl_dat": 5}}}));
    assert_eq!(code, 200, "{body}");
    let h = sheet(&n, body["files"]["trinh_chieu"].as_str().unwrap());
    assert_eq!(so_dong(&h, 9), 2);
    assert_eq!([o(&h, "B10"), o(&h, "G10")], [chu("D"), so_o(5.0)]);
}

#[test]
fn test_bo_tick_dong_thieu() {
    let n = nen();
    let ka = format!("sku:{}", n.sku_id("A"));
    let (body, code) = n.xuat(json!({"sua": {ka: {"tick": false}}}));
    assert_eq!(code, 200, "{body}");
    assert!(body["files"]["trinh_chieu"].is_null() && body["files"]["trinh_ky"].is_null());
    assert_eq!(body["files"]["check_erp"], "check_ERP_261020.xlsx");
}

#[test]
fn test_chan_dong_tick_sl_khong_duong() {
    let n = nen();
    let (kd, ka) = (format!("sku:{}", n.sku_id("D")), format!("sku:{}", n.sku_id("A")));
    let ca = [json!({kd.clone(): {"tick": true}}), json!({ka.clone(): {"sl_dat": 0}}), json!({ka.clone(): {"sl_dat": -2}}),
              json!({ka.clone(): {"sl_dat": "abc"}}), json!({ka.clone(): {"sl_dat": true}}),
              json!({ka.clone(): {"tick": "co"}}), json!({ka.clone(): {"ly_do": 5}}),
              json!({ka.clone(): {"ly_do": "x".repeat(201)}}), json!("khong-phai-dict")];
    // (float("nan") của bản Python không gửi được qua JSON.)
    for sua in ca {
        let (body, code) = n.xuat(json!({"sua": sua}));
        assert_eq!(code, 400, "{sua}: {body}");
    }
    assert!(!n.out().exists() || std::fs::read_dir(n.out()).unwrap().next().is_none());
    assert!(n.lich_su().is_empty());
}

#[test]
fn test_khong_co_gi_de_xuat() {
    let n = nen();
    for text in ["D 1", "", "Y 0"] {
        let (body, code) = n.xuat(json!({"text": text}));
        assert_eq!(code, 400, "{text}: {body}");
    }
    assert!(n.lich_su().is_empty());
}

#[test]
fn test_nguoi_de_nghi_luu_setting() {
    let n = nen();
    let (body, code) = n.xuat(json!({"nguoi_de_nghi": "  Vũ Phong  "}));
    assert_eq!(code, 200, "{body}");
    let v = n.app.run_locked(|c| ui_settings::read_all(c).unwrap());
    assert_eq!(v["ui.dhNguoiDeNghi"], "Vũ Phong");
    let h = sheet(&n, body["files"]["trinh_chieu"].as_str().unwrap());
    assert_eq!(o(&h, "I4"), chu("Người đề nghị: Vũ Phong"));
    assert_eq!(n.xuat(json!({"nguoi_de_nghi": "x".repeat(61)})).1, 400);
}

#[test]
fn test_xoa_lich_su_tung_lan_va_tat_ca_file_van_giu() {
    let n = nen();
    let a = n.xuat(json!({})).0;
    let b = n.xuat(json!({})).0;
    let (body, code) = n.goi("dat_hang_xoa_lan", json!({"id": a["lan_id"]}));
    assert_eq!((code, body), (200, json!({"ok": true, "xoa": 1})));
    assert_eq!(n.lich_su().iter().map(|x| x["id"].clone()).collect::<Vec<_>>(), [b["lan_id"].clone()]);
    for ten in a["files"].as_object().unwrap().values() {
        assert!(n.out().join(ten.as_str().unwrap()).exists(), "xoá lịch sử không được xoá file Excel");
    }
    assert_eq!(n.goi("dat_hang_xoa_lan", json!({"tat_ca": true})).0, json!({"ok": true, "xoa": 1}));
    assert!(n.lich_su().is_empty());
    for p in [json!({}), json!({"id": "abc"}), json!({"id": true})] {
        assert_eq!(n.goi("dat_hang_xoa_lan", p.clone()).1, 400, "{p}");
    }
}

// --- lệnh lam-sach-mau (scripts/lam_sach_mau_dat_hang.py) ------------------------------------

fn fx() -> std::path::PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/lam_sach")
}

fn ten_phan(p: &Path) -> Vec<String> {
    let mut z = zip::ZipArchive::new(std::fs::File::open(p).unwrap()).unwrap();
    (0..z.len()).map(|i| z.by_index(i).unwrap().name().unwrap().to_string()).collect()
}

/// Cùng mẫu phòng ban giả (chuỗi dùng chung, công thức chia sẻ, liên kết ngoài, calcChain —
/// rust/parity/gen/tao_lam_sach_mau.py): bản Rust làm sạch ra đúng như bản Python.
#[test]
fn lam_sach_khop_python() {
    let t = tempfile::tempdir().unwrap();
    for loai in ["trinh_chieu", "trinh_ky"] {
        let vao = fx().join(format!("vao/{loai}.xlsx"));
        let truoc = std::fs::read(&vao).unwrap();
        let dich = productplanner::dat_hang::lam_sach::lam_sach(&vao, loai, t.path()).unwrap();
        assert_eq!(dich, t.path().join(format!("{loai}.xlsx")));
        let khac = common::so_xlsx::so_xlsx(&fx().join(format!("py/{loai}.xlsx")), &dich);
        assert!(khac.is_empty(), "{loai}: {khac:#?}");
        assert_eq!(std::fs::read(&vao).unwrap(), truoc, "file gốc không được sửa");
        let phan = ten_phan(&dich);
        assert!(!phan.iter().any(|p| p.contains("externalLink") || p.contains("calcChain")), "{phan:?}");
        let mut z = zip::ZipArchive::new(std::fs::File::open(&dich).unwrap()).unwrap();
        let mut wb = String::new();
        std::io::Read::read_to_string(&mut z.by_name("xl/workbook.xml").unwrap(), &mut wb).unwrap();
        assert!(!wb.contains("externalReference"), "còn khai báo liên kết ngoài");
        let mut rels = String::new();
        std::io::Read::read_to_string(&mut z.by_name("xl/_rels/workbook.xml.rels").unwrap(), &mut rels).unwrap();
        assert!(!rels.contains("externalLink") && !rels.contains("calcChain"), "{rels}");
    }
}

/// Mẫu còn ô trỏ file ngoài ngoài vùng dữ liệu: từ chối đúng câu của bản Python, không ghi gì.
#[test]
fn lam_sach_con_lien_ket_bi_tu_choi() {
    let g: Value = serde_json::from_str(&std::fs::read_to_string(fx().join("loi.json")).unwrap()).unwrap();
    let t = tempfile::tempdir().unwrap();
    let r = productplanner::dat_hang::lam_sach::lam_sach(&fx().join(g["file"].as_str().unwrap()),
                                                         g["loai"].as_str().unwrap(), t.path());
    assert_eq!(r, Err(g["loi"].as_str().unwrap().to_string()));
    assert!(std::fs::read_dir(t.path()).unwrap().next().is_none());
}

/// Mẫu bản Rust làm sạch dùng được ngay cho nút Xuất: phiếu ra giống hệt phiếu từ mẫu bản
/// Python làm sạch.
#[test]
fn mau_rust_lam_sach_xuat_phieu_nhu_mau_python() {
    let t = tempfile::tempdir().unwrap();
    let (mau_rs, mau_py) = (t.path().join("mau_rs"), fx().join("py"));
    for loai in ["trinh_chieu", "trinh_ky"] {
        productplanner::dat_hang::lam_sach::lam_sach(&fx().join(format!("vao/{loai}.xlsx")), loai, &mau_rs).unwrap();
    }
    let dong = |i: i64| json!({"model": format!("TGB1N-63 {i}P"), "ma_nhap": format!("tgb1n-63 {i}p"), "hang": "Tengen",
                               "sl_dat": 8 + i, "ton": 10, "dang_ve": 5.5, "giu": 3, "plan": 20.0, "ly_do": "Theo plan",
                               "ban": [1, null, 2.5]}).as_object().unwrap().clone();
    let phieu: Vec<_> = (0..70).map(dong).collect();
    let ngay = NaiveDate::from_ymd_opt(2026, 11, 5).unwrap();
    let (out_rs, out_py) = (t.path().join("out_rs"), t.path().join("out_py"));
    let a = productplanner::dat_hang::xuat::ghi(&mau_rs, &out_rs, &phieu, &[], ngay, 12, &[10, 9, 8], "Phong").unwrap();
    let b = productplanner::dat_hang::xuat::ghi(&mau_py, &out_py, &phieu, &[], ngay, 12, &[10, 9, 8], "Phong").unwrap();
    assert_eq!(a, b);
    for ten in a.values().filter_map(Value::as_str) {
        let khac = common::so_xlsx::so_xlsx(&out_py.join(ten), &out_rs.join(ten));
        assert!(khac.is_empty(), "{ten}: {khac:#?}");
    }
}
