//! Khung P&L — port tests/test_pl.py (tính), tests/test_pl_api.py (route pl_*), tests/
//! test_pl_xuat.py (ghi Excel) + golden khớp bản Python (rust/parity/gen/tao_golden_pl.py).
//! Master giả: A giá vốn 40000, B giá vốn 1000, C chưa có giá vốn.
mod common;

use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::thread;

use chrono::NaiveDate;
use common::he_thong_gia::HeThongGia;
use common::http::post;
use common::mau_excel::{BASIC_HEADERS, COST_HEADERS, Wb, cot, make_workbook, so, sku};
use productplanner::api::AppState;
use productplanner::clone::{self, CloneOpts};
use productplanner::excel::{OCell, Workbook};
use productplanner::he_thong::HeThongThat;
use productplanner::paths::Paths;
use productplanner::{db, pl, server};
use rusqlite::Connection;
use serde_json::{Map, Value, json};

fn von() -> &'static str {
    COST_HEADERS[0].1
}

fn ngay() -> NaiveDate {
    NaiveDate::from_ymd_opt(2026, 10, 24).unwrap()
}

/// DB đã clone Master giả ba mã A / B / C.
fn dung_master(tmp: &Path) -> Connection {
    let x = tmp.join("master.xlsx");
    let mut h = cot(&BASIC_HEADERS);
    h.extend(cot(&COST_HEADERS));
    make_workbook(&x, &[sku("A", &[(von(), so(40000.0)), ("Giá List", so(55000.0))]), sku("B", &[(von(), so(1000.0))]), sku("C", &[])],
                  &Wb { headers: Some(h), ..Default::default() });
    let conn = db::open_db(&tmp.join("pp.db")).unwrap();
    let r = clone::run(&conn, &HeThongThat, &CloneOpts { source_path: Some(x), trigger: "test".into(), force: true,
                                                         ..Default::default() }).unwrap();
    assert_eq!(r["status"], "OK");
    conn
}

fn d(ma: &str, sl: &str, gia: &str) -> Map<String, Value> {
    json!({"ma": ma, "sl": sl, "gia": gia}).as_object().unwrap().clone()
}

fn gan(v: &Value, x: f64) -> bool {
    v.as_f64().is_some_and(|a| (a - x).abs() < 1e-6)
}

// --- TestTinh --------------------------------------------------------------------------------

struct Ca {
    t: tempfile::TempDir,
    conn: Connection,
}

fn ca() -> Ca {
    let t = tempfile::tempdir().unwrap();
    let conn = dung_master(t.path());
    Ca { t, conn }
}

impl Ca {
    fn tinh(&self, dong: &[Map<String, Value>]) -> Map<String, Value> {
        pl::tinh(&self.conn, dong).unwrap()
    }
}

#[test]
fn test_tinh_dong_va_tong() {
    let c = ca();
    let kq = c.tinh(&[d("A", "100", "59,500")]);
    let x = &kq["dong"][0];
    assert_eq!(x["trang_thai"], "tinh");
    assert!(gan(&x["thanh_tien"], 5_950_000.0) && gan(&x["gia_von"], 40000.0) && gan(&x["thanh_tien_von"], 4_000_000.0));
    assert_eq!(x["model"], "A");
    assert_eq!(kq["vat"], 0.08);
    let mong = [("ban", 5950000.0), ("von", 4000000.0), ("vat_ban", 476000.0), ("vat_von", 320000.0),
                ("ban_gom_vat", 6426000.0), ("von_gom_vat", 4320000.0), ("profit", 1950000.0), ("pct", 1950000.0 / 5950000.0)];
    assert_eq!(kq["tong"].as_object().unwrap().len(), mong.len());
    for (k, v) in mong {
        assert!(gan(&kq["tong"][k], v), "{k}: {}", kq["tong"][k]);
    }
    assert_eq!(kq["chua_tinh"], 0);
}

#[test]
fn test_sl_trong_la_1_gia_trong_lay_gia_list() {
    let c = ca();
    let kq = c.tinh(&[d("A", "", "50000"), d("A", "3", ""), d("B", "2", "")]);
    let (a, b, x) = (&kq["dong"][0], &kq["dong"][1], &kq["dong"][2]);
    assert!(gan(&a["sl"], 1.0) && gan(&a["thanh_tien"], 50000.0));
    assert_eq!(b["trang_thai"], "tinh");
    assert!(gan(&b["gia"], 55000.0) && gan(&b["thanh_tien"], 165000.0) && gan(&b["thanh_tien_von"], 120000.0));
    assert!(b["ghi_chu"].is_null());
    assert_eq!((x["trang_thai"].clone(), x["ghi_chu"].clone()), (json!("chua_gia"), json!("Chưa có giá báo")));
    assert!(gan(&kq["tong"]["ban"], 215000.0) && gan(&kq["tong"]["von"], 160000.0));
    assert_eq!(kq["chua_tinh"], 1);
}

#[test]
fn test_khong_master_va_chua_von_khong_vao_tong_nao() {
    let c = ca();
    let kq = c.tinh(&[d("A", "2", "50000"), d("XYZ", "1", "10000"), d("C", "1", "10000")]);
    let (x, cc) = (&kq["dong"][1], &kq["dong"][2]);
    assert_eq!((x["trang_thai"].clone(), x["ghi_chu"].clone()), (json!("khong_master"), json!("Không có trong Master")));
    assert!(x["model"].is_null());
    assert_eq!((cc["trang_thai"].clone(), cc["ghi_chu"].clone()), (json!("chua_von"), json!("Chưa có giá vốn")));
    for r in [x, cc] {
        assert!(r["thanh_tien"].is_null() && r["gia_von"].is_null() && r["thanh_tien_von"].is_null());
    }
    assert_eq!(kq["chua_tinh"], 2);
    assert!(gan(&kq["tong"]["ban"], 100000.0) && gan(&kq["tong"]["von"], 80000.0) && gan(&kq["tong"]["profit"], 20000.0));
}

#[test]
fn test_dong_tieu_de_excel() {
    let c = ca();
    let kq = c.tinh(&[d("Model", "SL", "Giá"), d("A", "1", "50000")]);
    let x = &kq["dong"][0];
    assert_eq!((x["trang_thai"].clone(), x["ghi_chu"].clone()), (json!("loi"), json!("SL không hợp lệ")));
    assert!(x["thanh_tien"].is_null());
    assert!(gan(&kq["tong"]["ban"], 50000.0));
}

#[test]
fn test_gia_dinh_dang_tien() {
    for s in ["59,500 ₫", "₫59,500", "59.500 đ", "59500 VND", "59.500 VNĐ", " 59500 vnd "] {
        assert_eq!(pl::doc_gia(&json!(s)), Some(59500.0), "{s}");
    }
    assert_eq!(pl::doc_gia(&json!("2.957.000")), Some(2957000.0));
    assert_eq!(pl::doc_gia(&json!("Giá")), None);
    assert_eq!(pl::doc_gia(&json!("")), None);
}

#[test]
fn test_khop_khong_phan_biet_hoa_khoang_trang() {
    let c = ca();
    let x = c.tinh(&[d("a ", "1", "50000")])["dong"][0].clone();
    assert_eq!(x["trang_thai"], "tinh");
    assert_eq!(x["ma"], "a ");
    assert_eq!(x["model"], "A");
    assert_eq!(x["hang"], "Tengen");
}

#[test]
fn test_ma_trung_giu_hai_dong() {
    let c = ca();
    let kq = c.tinh(&[d("A", "1", "50000"), d("A", "2", "60000")]);
    let dong = kq["dong"].as_array().unwrap();
    assert_eq!(dong.iter().map(|x| x["stt"].clone()).collect::<Vec<_>>(), [json!(1), json!(2)]);
    assert!(dong.iter().all(|x| x["trang_thai"] == "tinh"));
    assert!(gan(&kq["tong"]["ban"], 170000.0));
}

#[test]
fn test_so_am_hoac_0() {
    let c = ca();
    let kq = c.tinh(&[d("A", "-5", "50000"), d("A", "1", "0"), d("A", "0", "50000"), d("A", "1", "-100")]);
    let dong = kq["dong"].as_array().unwrap();
    assert!(dong.iter().all(|x| x["trang_thai"] == "loi"));
    assert_eq!(dong.iter().map(|x| x["ghi_chu"].as_str().unwrap()).collect::<Vec<_>>(),
               ["SL không hợp lệ", "Giá báo không hợp lệ", "SL không hợp lệ", "Giá báo không hợp lệ"]);
    assert_eq!(kq["tong"]["ban"], 0);
    assert_eq!(kq["tong"]["pct"], 0);
}

#[test]
fn test_lo_khi_gia_thap_hon_von() {
    let c = ca();
    let kq = c.tinh(&[d("B", "1", "900"), d("A", "1", "50000")]);
    assert_eq!(kq["dong"][0]["lo"], true);
    assert_eq!(kq["dong"][1]["lo"], false);
}

#[test]
fn test_thieu_model() {
    let c = ca();
    let kq = c.tinh(&[d("", "", ""), d("", "2", "10"), d("  ", "", ""), d("A", "1", "50000")]);
    let dong = kq["dong"].as_array().unwrap();
    assert_eq!(dong.len(), 2);
    assert_eq!((dong[0]["stt"].clone(), dong[0]["trang_thai"].clone(), dong[0]["ghi_chu"].clone()),
               (json!(1), json!("loi"), json!("Thiếu Model")));
    assert_eq!(dong[1]["stt"], 2);
}

#[test]
fn test_so_dang_so_tu_api() {
    let c = ca();
    let kq = c.tinh(&[json!({"ma": "A", "sl": 2, "gia": 50000}).as_object().unwrap().clone()]);
    assert!(gan(&kq["dong"][0]["thanh_tien"], 100000.0));
}

#[test]
fn test_ma_roi_master_la_khong_master() {
    let c = ca();
    c.conn.execute("UPDATE products SET is_present = 0 WHERE model = 'B'", []).unwrap();
    assert_eq!(c.tinh(&[d("B", "1", "900")])["dong"][0]["trang_thai"], "khong_master");
}

// --- TestGhiExcel ----------------------------------------------------------------------------

fn paths_out(t: &Path) -> Paths {
    Paths::tai(t, Some(t.to_path_buf()), Some(t.join("outputs")))
}

/// Ô theo toạ độ ("E5") của sheet P&L; `gia_tri` = lượt data_only.
fn o(file: &Path, toa: &str, gia_tri: bool) -> OCell {
    let mut wb = Workbook::mo(file).unwrap();
    let h = wb.doc("P&L", gia_tri).unwrap().unwrap().hang;
    let (r, c) = productplanner::excel::translate::coordinate_to_tuple(toa).unwrap();
    h.get(r as usize - 1).and_then(|d| d.get(c as usize - 1)).cloned().unwrap_or(OCell::Trong)
}

fn sheet_xml(file: &Path) -> String {
    let mut z = zip::ZipArchive::new(std::fs::File::open(file).unwrap()).unwrap();
    let mut s = String::new();
    std::io::Read::read_to_string(&mut z.by_name("xl/worksheets/sheet1.xml").unwrap(), &mut s).unwrap();
    s
}

fn ghi(c: &Ca, dong: &[Map<String, Value>]) -> (Map<String, Value>, String) {
    let kq = c.tinh(dong);
    let ten = pl::ghi_excel(&kq, ngay(), &paths_out(c.t.path())).unwrap();
    (kq, ten)
}

#[test]
fn test_ten_file_va_trung_ten() {
    let c = ca();
    let (_, a) = ghi(&c, &[d("A", "1", "50000")]);
    let (_, b) = ghi(&c, &[d("A", "1", "50000")]);
    assert_eq!((a.as_str(), b.as_str()), ("PL_261024.xlsx", "PL_261024-2.xlsx"));
    for t in [&a, &b] {
        assert!(productplanner::export::TEN_HOP_LE.is_match(t));
        assert!(c.t.path().join("outputs").join(t).is_file());
    }
}

#[test]
fn test_xuat_gia_trong_ghi_gia_list() {
    let c = ca();
    let (_, ten) = ghi(&c, &[d("A", "3", "")]);
    let f = c.t.path().join("outputs").join(&ten);
    assert_eq!(o(&f, "D5", false), OCell::Int(55000));
    assert_eq!(o(&f, "E5", false), OCell::Chu("=C5*D5".into()));
}

#[test]
fn test_cong_thuc_dong_va_tong() {
    let c = ca();
    let (_, ten) = ghi(&c, &[d("A", "100", "59,500"), d("B", "", "900"), d("XYZ", "2", "10000")]);
    let f = c.t.path().join("outputs").join(&ten);
    let s = |x: &str| OCell::Chu(x.into());
    let n = |x: i64| OCell::Int(x);
    let g = |toa: &str| o(&f, toa, false);
    assert_eq!(g("A1"), s("P&L"));
    assert_eq!(g("A2"), s("Ngày: 24/10/2026"));
    let tieu_de: Vec<OCell> = ["A4", "B4", "C4", "D4", "E4", "F4", "G4", "H4"].iter().map(|x| g(x)).collect();
    assert_eq!(tieu_de, ["STT", "Model", "SL", "Giá đang báo", "Thành tiền", "Giá vốn (VND)", "Thành tiền vốn", "Ghi chú"]
        .map(s));
    assert_eq!([g("A5"), g("B5"), g("C5"), g("D5")], [n(1), s("A"), n(100), n(59500)]);
    assert_eq!(g("E5"), s("=C5*D5"));
    assert_eq!(g("F5"), n(40000));
    assert_eq!(g("G5"), s("=C5*F5"));
    assert_eq!(g("H5"), OCell::Trong);
    assert_eq!(g("C6"), n(1)); // SL trống → 1
    assert_eq!([g("A7"), g("B7"), g("C7"), g("D7")], [n(3), s("XYZ"), n(2), n(10000)]);
    for c in ["E7", "F7", "G7"] {
        assert_eq!(g(c), OCell::Trong, "{c}");
    }
    assert_eq!(g("H7"), s("Không có trong Master"));
    for (toa, v) in [("D9", s("Tổng (chưa VAT)")), ("E9", s("=SUM(E5:E7)")), ("G9", s("=SUM(G5:G7)")), ("C10", s("VAT")),
                     ("D10", OCell::Float(0.08)), ("E10", s("=E9*$D$10")), ("G10", s("=G9*$D$10")),
                     ("D11", s("Tổng gồm VAT")), ("E11", s("=E9+E10")), ("G11", s("=G9+G10")),
                     ("D12", s("Profit (chưa VAT)")), ("E12", s("=E9-G9")), ("D13", s("% profit")),
                     ("E13", s("=IFERROR(E12/E9,0)"))] {
        assert_eq!(g(toa), v, "{toa}");
    }
    // định dạng, đậm, cố định ô, định dạng có điều kiện: so cả file với bản Python ở pl_khop_python;
    // ở đây chốt các chỗ test Python kiểm.
    let x = sheet_xml(&f);
    assert!(x.contains("<pane ySplit=\"4\" topLeftCell=\"A5\""), "freeze A5");
    assert!(x.contains("<conditionalFormatting sqref=\"A5:H7\">"), "{x}");
    assert!(x.contains("AND(ISNUMBER($D5),ISNUMBER($F5),$D5&lt;$F5)"));
}

#[test]
fn test_chu_dau_bang_giu_la_chu() {
    let c = ca();
    let (_, ten) = ghi(&c, &[d("=X", "1", "10")]);
    let x = sheet_xml(&c.t.path().join("outputs").join(&ten));
    let i = x.find("<c r=\"B5\"").unwrap();
    let o_b5 = &x[i..i + x[i..].find("</c>").unwrap()];
    assert!(o_b5.contains("t=\"inlineStr\"") && o_b5.contains("=X") && !o_b5.contains("<f>"), "{o_b5}");
}

#[test]
fn test_loi_khi_luu_xoa_file_do() {
    let c = ca();
    let kq = c.tinh(&[d("A", "1", "50000")]);
    let r = pl::ghi_excel_voi(&kq, ngay(), &paths_out(c.t.path()), Some("đầy đĩa"));
    assert_eq!(r.unwrap_err().kieu, "OSError");
    assert_eq!(std::fs::read_dir(c.t.path().join("outputs")).unwrap().count(), 0);
}

#[test]
fn test_libreoffice_tinh_ra_dung_so() {
    if std::process::Command::new("soffice").arg("--version").output().is_err() {
        eprintln!("bỏ qua: không có LibreOffice");
        return;
    }
    let c = ca();
    let (kq, ten) = ghi(&c, &[d("A", "100", "59,500"), d("B", "3", "900"), d("C", "1", "1")]);
    let ra = c.t.path().join("tinh");
    let st = std::process::Command::new("soffice").args(["--headless", "--convert-to", "xlsx", "--outdir"]).arg(&ra)
        .arg(c.t.path().join("outputs").join(&ten)).output().unwrap();
    assert!(st.status.success(), "{}", String::from_utf8_lossy(&st.stderr));
    let t = 4 + kq["dong"].as_array().unwrap().len() + 2;
    let f = ra.join(&ten);
    let so_o = |toa: String| match o(&f, &toa, true) {
        OCell::Int(i) => i as f64,
        OCell::Float(x) => x,
        k => panic!("{toa}: {k:?}"),
    };
    assert!((so_o(format!("E{t}")) - kq["tong"]["ban"].as_f64().unwrap()).abs() < 1e-6);
    assert!((so_o(format!("G{t}")) - kq["tong"]["von"].as_f64().unwrap()).abs() < 1e-6);
    assert!((so_o(format!("E{}", t + 1)) - kq["tong"]["vat_ban"].as_f64().unwrap()).abs() < 1e-6);
    assert!((so_o(format!("E{}", t + 3)) - kq["tong"]["profit"].as_f64().unwrap()).abs() < 1e-6);
    assert!((so_o(format!("E{}", t + 4)) - kq["tong"]["pct"].as_f64().unwrap()).abs() < 1e-9);
}

// --- golden: khớp bản Python ------------------------------------------------------------------

#[test]
fn pl_khop_python() {
    let fx = Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/pl");
    let g: Value = serde_json::from_str(&std::fs::read_to_string(fx.join("pl_golden.json")).unwrap()).unwrap();
    let t = tempfile::tempdir().unwrap();
    let conn = db::open_db(&t.path().join("pp.db")).unwrap();
    clone::run(&conn, &HeThongThat, &CloneOpts { source_path: Some(fx.join("master.xlsx")), trigger: "test".into(),
                                                 force: true, ..Default::default() }).unwrap();
    let paths = paths_out(t.path());
    for ca in g["ca"].as_array().unwrap() {
        let dong: Vec<Map<String, Value>> = ca["dong"].as_array().unwrap().iter().map(|x| x.as_object().unwrap().clone()).collect();
        let kq = pl::tinh(&conn, &dong).unwrap();
        let khac = common::so_json::so_json(&ca["kq"], &Value::Object(kq.clone()), &[]);
        assert!(khac.is_empty(), "{}: {khac:#?}", ca["dong"]);
        if let Some(ten) = ca["file"].as_str() {
            assert_eq!(pl::ghi_excel(&kq, ngay(), &paths).unwrap(), ten);
            let khac = common::so_xlsx::so_xlsx(&fx.join("py").join(ten), &paths.out.join(ten));
            assert!(khac.is_empty(), "{ten}: {khac:#?}");
        }
    }
}

// --- TestRoute (api) ---------------------------------------------------------------------------

fn nen() -> (tempfile::TempDir, Arc<AppState>) {
    let t = tempfile::tempdir().unwrap();
    let conn = dung_master(t.path());
    let he = HeThongGia::moi();
    he.dat_gio(ngay().and_hms_opt(9, 0, 0).unwrap());
    let app = AppState::moi(Paths::tai(t.path(), Some(t.path().to_path_buf()), Some(t.path().join("out"))), Arc::new(he), conn);
    (t, app)
}

fn out(t: &tempfile::TempDir) -> PathBuf {
    t.path().join("out")
}

#[test]
fn test_tinh_tra_tong() {
    let (_t, app) = nen();
    let (body, code) = app.goi("pl_tinh", &json!({"dong": [d("A", "100", "59,500"), d("XYZ", "1", "5")]}));
    assert_eq!(code, 200, "{body}");
    assert!(gan(&body["tong"]["ban"], 5_950_000.0) && gan(&body["tong"]["von"], 4_000_000.0));
    assert_eq!(body["chua_tinh"], 1);
    assert_eq!(body["vat"], 0.08);
    assert_eq!(body["dong"].as_array().unwrap().iter().map(|x| x["trang_thai"].clone()).collect::<Vec<_>>(),
               [json!("tinh"), json!("khong_master")]);
    assert!(!body["cap_nhat_luc"].is_null());
}

#[test]
fn test_tinh_dong_sai_kieu() {
    let (_t, app) = nen();
    for dong in [json!("A 1 2"), json!([1, 2]), json!([{"ma": ["A"]}]), json!([{"ma": "A", "sl": true}]), Value::Null,
                 json!([{"ma": "A", "sl": {"x": 1}}])] {
        let (body, code) = app.goi("pl_tinh", &json!({"dong": dong}));
        assert_eq!(code, 400, "{dong}: {body}");
        assert!(body.get("error").is_some());
    }
}

#[test]
fn test_xuat_tao_file_gia_von_tu_db() {
    let (t, app) = nen();
    // client gửi kèm số giả: server bỏ qua, chỉ đọc ma/sl/gia
    let mut a = d("A", "2", "50000");
    a.insert("gia_von".into(), json!(1));
    a.insert("thanh_tien".into(), json!(9));
    let (body, code) = app.goi("pl_xuat", &json!({"dong": [a, d("B", "1", "900")]}));
    assert_eq!(code, 200, "{body}");
    assert_eq!(body["file"], "PL_261024.xlsx");
    let f = out(&t).join("PL_261024.xlsx");
    assert_eq!(o(&f, "F5", false), OCell::Int(40000));
    assert_eq!(o(&f, "F6", false), OCell::Int(1000));
    assert_eq!(o(&f, "E5", false), OCell::Chu("=C5*D5".into()));
}

#[test]
fn test_xuat_khong_dong_tinh_duoc() {
    let (t, app) = nen();
    let (body, code) = app.goi("pl_xuat", &json!({"dong": [d("XYZ", "1", "5"), d("B", "3", "")]}));
    assert_eq!(code, 400);
    assert_eq!(body["error"], "Không có dòng nào tính được để xuất");
    assert!(!out(&t).exists() || std::fs::read_dir(out(&t)).unwrap().next().is_none());
}

#[test]
fn test_xuat_dong_sai_kieu() {
    let (_t, app) = nen();
    assert_eq!(app.goi("pl_xuat", &json!({"dong": "A"})).1, 400);
}

#[test]
fn test_mo_ten_la() {
    let (_t, app) = nen();
    for p in [json!({"file": "../m.xlsx"}), json!({"file": "PL_261024.xlsx", "kieu": "lạ"}),
              json!({"file": "khac.xlsx", "kieu": "thu_muc"})] {
        let (body, code) = app.goi("pl_mo", &p);
        assert_eq!(code, 400, "{p}: {body}");
    }
}

#[test]
fn test_ba_route_chi_tai_may() {
    let t = tempfile::tempdir().unwrap();
    let h = Arc::new(server::build(0, Paths::tai(t.path(), Some(t.path().to_path_buf()), None), Arc::new(HeThongThat), false).unwrap());
    let h2 = h.clone();
    thread::spawn(move || server::run(&h2));
    let ts = [("Host", "may-nha.tail1234.ts.net"), ("Origin", "https://may-nha.tail1234.ts.net"),
              ("X-Forwarded-Host", "may-nha.tail1234.ts.net"), ("X-Forwarded-Proto", "https")];
    let p = json!({"dong": [d("A", "1", "2")]});
    for r in ["pl_tinh", "pl_xuat", "pl_mo"] {
        assert!(productplanner::api::LOCAL_DB.contains(&r), "{r}");
        assert_eq!(post(h.addr, r, &p, &ts).ma, 403, "{r}");
    }
    assert_eq!(post(h.addr, "pl_tinh", &p, &[]).ma, 200);
    server::stop(&h);
}

// --- số tràn: inf / nan như Python -------------------------------------------------------------

/// SL 400 chữ số → float inf (như `float()` của Python); profit = inf - inf = nan. Python trả
/// JSON `Infinity` / `NaN` (json.dumps mặc định allow_nan) và file Excel ghi ô số rỗng.
#[test]
fn test_so_tran_nhu_python() {
    let c = ca();
    let lon = "9".repeat(400);
    let kq = c.tinh(&[d("A", &lon, "1")]);
    let x = &kq["dong"][0];
    assert_eq!(x["trang_thai"], "tinh");
    assert_eq!(productplanner::py::json_dumps(&json!([x["sl"], x["gia"], x["thanh_tien"], x["gia_von"], x["thanh_tien_von"]])),
               "[Infinity, 1.0, Infinity, 40000.0, Infinity]");
    assert_eq!(productplanner::py::json_dumps(&kq["tong"]),
               "{\"ban\": Infinity, \"von\": Infinity, \"vat_ban\": Infinity, \"vat_von\": Infinity, \
                \"ban_gom_vat\": Infinity, \"von_gom_vat\": Infinity, \"profit\": NaN, \"pct\": NaN}");
    // Tích tràn từ hai số hữu hạn.
    let mu = format!("1{}", "0".repeat(200));
    let kq = c.tinh(&[d("A", &mu, &mu)]);
    assert_eq!(productplanner::py::json_dumps(&kq["dong"][0]["thanh_tien"]), "Infinity");
    assert_eq!(productplanner::py::json_dumps(&kq["dong"][0]["sl"]), "1e+200");
    // Xuất: ô số inf ghi `<v></v>` (safe_string của openpyxl).
    let ten = pl::ghi_excel(&c.tinh(&[d("A", &lon, "1")]), ngay(), &paths_out(c.t.path())).unwrap();
    let x = sheet_xml(&c.t.path().join("outputs").join(&ten));
    let i = x.find("<c r=\"C5\"").unwrap();
    assert!(x[i..].starts_with("<c r=\"C5\" s=\"") && x[i..i + x[i..].find("</c>").unwrap()].ends_with("t=\"n\"><v></v>"),
            "{}", &x[i..i + 60]);
}
