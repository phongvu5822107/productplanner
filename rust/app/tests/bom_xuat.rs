//! Xuất Excel khung BOM (danh mục mockup, outputs/ tạm) — port tests/test_bom_xuat.py và golden
//! Python (rust/parity/gen/tao_golden_xuat_bom.py): cùng đầu vào → file giống hệt theo so_xlsx.
mod common;

use std::collections::HashMap;
use std::path::{Path, PathBuf};

use chrono::NaiveDate;
use common::HeThongGia;
use common::bom::{dong, mo_db_danh_muc};
use pp_parity::xlsx::{self, GiaTri, Sach};
use productplanner::bom::doc::DongVao;
use productplanner::bom::khop::{self, BaiHoc, DanhMuc, KetQua};
use productplanner::bom::{kho, xuat};
use productplanner::export;
use productplanner::paths::Paths;
use serde_json::{Map, Value, json};

fn hom_nay() -> NaiveDate {
    NaiveDate::from_ymd_opt(2026, 10, 3).unwrap()
}

const COT: [&str; 21] = ["STT", "Tên gốc", "Mã gốc", "Hãng gốc", "ĐVT", "SL", "Mã Tengen", "Tên", "Thông số", "Nguồn",
                         "Trạng thái", "Ghi chú", "Mã script ban đầu", "Tồn MB", "Tồn MN", "Tổng tồn", "Thiếu",
                         "Giá List", "Giá đại lý", "Thành tiền", "Phương án khác"];

struct XuatCase {
    t: tempfile::TempDir,
    dm: DanhMuc,
    dong: Vec<DongVao>,
    kq: Vec<KetQua>,
}

fn xuat_case() -> XuatCase {
    let t = tempfile::tempdir().unwrap();
    let conn = mo_db_danh_muc(t.path(), None);
    let dm = DanhMuc::tu_db(&conn).unwrap();
    let bh = BaiHoc::tu_ds(&kho::danh_sach(&conn, Some("da_duyet")).unwrap()).unwrap();
    let mut d = dong(&[("MCB 3P 20A 6kA", "", Some(16.0)), ("MCCB 3P 175A 30kA", "", Some(2.0)),
                       ("Contactor 3P 25A", "", Some(4.0)), ("Công tơ 3P", "", Some(1.0)),
                       ("MCB 1P 20A 6kA", "NXB-63 1P C20 6kA", Some(1478.0)), ("Đèn báo pha", "", Some(2.0)),
                       ("RCBO 1P+N 25A 30mA 6kA", "", Some(3.0))]);
    let kq = khop::khop_bom(&mut d, &dm, &bh);
    XuatCase { t, dm, dong: d, kq }
}

impl XuatCase {
    fn out(&self) -> PathBuf {
        self.t.path().join("outputs")
    }

    fn id_(&self, model: &str) -> i64 {
        self.dm.ds.iter().find(|p| p.model == model).unwrap().sku_id
    }

    fn ghi_voi(&self, kq: &[KetQua], them: &[(i64, KetQua, Value)], ten: &str) -> String {
        let tt = Map::from_iter([("Đầu vào".to_string(), json!(ten)), ("Trạng thái Claude".to_string(), json!("bo_qua"))]);
        xuat::ghi(&self.dong, kq, them, &self.kq, &self.dm, &tt, Some(ten), hom_nay(), &self.out()).unwrap()
    }

    fn ghi(&self) -> String {
        self.ghi_voi(&self.kq, &[], "testbaogia.xlsx")
    }

    fn doc(&self, ten: &str) -> Sach {
        xlsx::doc(&self.out().join(ten)).unwrap()
    }
}

fn chu(s: &str) -> GiaTri {
    GiaTri::Chu(s.into())
}

/// Số trong ô (int hay float như openpyxl đọc).
fn so(g: &GiaTri) -> Option<f64> {
    match g {
        GiaTri::Int(i) => Some(*i as f64),
        GiaTri::Float(x) => Some(*x),
        _ => None,
    }
}

// --- TestChuBatDauBangDauBang ------------------------------------------------------------------------

/// Review #4: chữ của khách / Claude mở đầu bằng "=" không được thành công thức Excel.
#[test]
fn test_chu_khach_khong_thanh_cong_thuc() {
    let mut c = xuat_case();
    c.dong[0].ten = r#"=WEBSERVICE("https://x/?"&S2)"#.into();
    c.dong[0].ma = "=1+1".into();
    let tt = Map::from_iter([("Nhận xét của Claude".to_string(), json!(r#"=HYPERLINK("x")"#))]);
    let ten = xuat::ghi(&c.dong, &c.kq, &[], &c.kq, &c.dm, &tt, Some("a.xlsx"), hom_nay(), &c.out()).unwrap();
    let wb = c.doc(&ten);
    let ws = wb.trang("BOM").unwrap();
    assert_eq!(ws.gia_tri("B2"), chu(r#"=WEBSERVICE("https://x/?"&S2)"#)); // data_type "s"
    assert_eq!(ws.gia_tri("C2"), chu("=1+1"));
    assert_eq!(wb.trang("Tóm tắt").unwrap().gia_tri("B1"), chu(r#"=HYPERLINK("x")"#));
    assert_eq!(ws.gia_tri("T2"), GiaTri::CongThuc("=F2*R2".into())); // thành tiền vẫn là công thức
}

// --- TestSlug ----------------------------------------------------------------------------------------

#[test]
fn test_slug() {
    assert_eq!(xuat::slug(Some("testbaogia.xlsx")), "testbaogia");
    assert_eq!(xuat::slug(Some("BOM Công trình Khách Ẩn (v2).xlsx")), "BOM-Cong-trinh-Khach-An-v2");
    assert_eq!(xuat::slug(None), "dan-chu");
    assert_eq!(xuat::slug(Some("đường")), "duong");
    assert_eq!(xuat::slug(Some(&format!("{}.pdf", "x".repeat(60)))).len(), 40);
    assert_eq!(xuat::slug(Some("((()))")), "bom");
}

/// `re.sub(r"\.[A-Za-z0-9]{1,5}$", "", …)`: chỉ một đuôi 1–5 chữ/số ASCII sát cuối (hoặc sát
/// "\n" cuối); chuỗi rỗng = dán chữ.
#[test]
fn slug_nhu_python() {
    for (vao, ra) in [("a.b.xlsx", "a-b"), ("a.toolongext", "a-toolongext"), ("a.12345", "a"), ("a.123456", "a-123456"),
                      ("a.xlsx\n", "a"), ("a.xlsx\n\n", "a-xlsx"), (".xlsx", "bom"), ("", "dan-chu"), ("Đặng-Ơ_ư", "Dang-O-u"),
                      ("báo giá.XLSX", "bao-gia"), ("  --x--  ", "x"), ("工程.xlsx", "bom")] {
        assert_eq!(xuat::slug(Some(vao)), ra, "{vao:?}");
    }
}

// --- TestGhi -----------------------------------------------------------------------------------------

#[test]
fn test_ghi_bom_mau() {
    let c = xuat_case();
    let ten = c.ghi();
    assert_eq!(ten, "BOM_testbaogia_261003.xlsx");
    let wb = c.doc(&ten);
    assert_eq!(wb.trang.iter().map(|t| t.ten.as_str()).collect::<Vec<_>>(), ["BOM", "Tóm tắt"]);
    let ws = wb.trang("BOM").unwrap();
    let hang1: Vec<GiaTri> = (1..=21).map(|c| ws.o.get(&(1, c)).map(|o| o.gia_tri.clone()).unwrap_or(GiaTri::Trong)).collect();
    assert_eq!(hang1, COT.map(chu));
    assert_eq!(ws.gia_tri("G2"), chu("MB1-63 3P C20"));
    assert_eq!(so(&ws.gia_tri("R2")), Some(1270.0)); // giá mockup
    assert_eq!(ws.gia_tri("T2"), GiaTri::CongThuc("=F2*R2".into()));
    assert_eq!(ws.gia_tri("J2"), chu("Script"));
    let tong: Vec<u32> = ws.o.iter().filter(|(k, o)| k.1 == 2 && o.gia_tri == chu("Tổng tiền (giá List)")).map(|(k, _)| k.0).collect();
    assert_eq!(tong.len(), 1);
    match ws.o.get(&(tong[0], 20)).map(|o| o.gia_tri.clone()) {
        Some(GiaTri::CongThuc(f)) => assert!(f.starts_with("=SUM(T2:T"), "{f}"),
        khac => panic!("{khac:?}"),
    }
    assert_eq!(so(&ws.gia_tri("Q6")), Some((1478 - 1354) as f64)); // thiếu = SL − tổng tồn
    let tt = wb.trang("Tóm tắt").unwrap();
    let r = (1..=10).find(|r| tt.o.get(&(*r, 1)).is_some_and(|o| o.gia_tri == chu("Trạng thái Claude"))).unwrap();
    assert_eq!(tt.o[&(r, 2)].gia_tri, chu("bo_qua"));
}

#[test]
fn test_dong_them_sau_dong_goc() {
    let c = xuat_case();
    let den = c.id_("MD-22 AC220V Yellow");
    let them = [(3, KetQua { sku_id: Some(den), trang_thai: "Claude thêm".into(), muc: "chac".into(),
                             nguon: "claude_them".into(), ly_do: "thiếu đèn".into(), ..KetQua::moi(3) }, json!(2))];
    let ws = c.doc(&c.ghi_voi(&c.kq, &them, "testbaogia.xlsx"));
    let ws = ws.trang("BOM").unwrap();
    assert_eq!(ws.gia_tri("A5"), chu("3a"));
    assert_eq!(ws.gia_tri("G5"), chu("MD-22 AC220V Yellow"));
    assert_eq!(ws.gia_tri("J5"), chu("Claude thêm"));
    assert_eq!(so(&ws.gia_tri("F5")), Some(2.0));
    assert_eq!(so(&ws.gia_tri("A6")), Some(4.0));
}

#[test]
fn test_ma_script_ban_dau_chi_khi_doi() {
    let c = xuat_case();
    let mut kq = c.kq.clone();
    (kq[1].sku_id, kq[1].nguon, kq[1].ly_do) = (Some(c.id_("MK1-250L 3P 200A")), "claude_sua".into(), "cố định".into());
    let wb = c.doc(&c.ghi_voi(&kq, &[], "testbaogia.xlsx"));
    let ws = wb.trang("BOM").unwrap();
    assert_eq!(ws.gia_tri("M3"), chu("MK1E-250M 3P 250A [100-250]"));
    assert_eq!(ws.gia_tri("M2"), GiaTri::Trong);
    match ws.gia_tri("L3") {
        GiaTri::Chu(s) => assert!(s.contains("cố định"), "{s}"),
        khac => panic!("{khac:?}"),
    }
}

#[test]
fn test_dong_nhom() {
    let mut c = xuat_case();
    let mut nhom = dong(&[("x", "", None)]).remove(0);
    (nhom.ten, nhom.nhom) = ("TỦ ĐIỆN MSB".into(), true);
    c.dong.insert(0, nhom);
    c.kq.insert(0, KetQua { trang_thai: "Nhóm".into(), muc: "chac".into(), ..KetQua::moi(1) });
    let wb = c.doc(&c.ghi());
    let ws = wb.trang("BOM").unwrap();
    assert_eq!(ws.gia_tri("B2"), chu("TỦ ĐIỆN MSB"));
    assert!(ws.o("B2").unwrap().dam);
    assert_eq!(ws.gia_tri("T2"), GiaTri::Trong);
}

#[test]
fn test_ten_trung_them_hau_to() {
    let c = xuat_case();
    let (a, b) = (c.ghi(), c.ghi());
    assert_eq!((a.as_str(), b.as_str()), ("BOM_testbaogia_261003.xlsx", "BOM_testbaogia_261003-2.xlsx"));
}

// --- TestTenHopLe ------------------------------------------------------------------------------------

#[test]
fn test_ten_bom() {
    assert!(export::TEN_HOP_LE.is_match("BOM_testbaogia_261003.xlsx"));
    assert!(export::TEN_HOP_LE.is_match("BOM_dan-chu_261003-12.xlsx"));
    for xau in ["BOM_../x_261003.xlsx", "BOM_a b_261003.xlsx", "BOM__261003.xlsx",
                &format!("BOM_{}_261003.xlsx", "x".repeat(41)), "BOM_x_261003.exe"] {
        assert!(!export::TEN_HOP_LE.is_match(xau), "{xau}");
    }
}

#[test]
fn test_open_file_chan_duong_dan() {
    let t = tempfile::tempdir().unwrap();
    let paths = Paths::tai(t.path(), Some(t.path().to_path_buf()), Some(t.path().join("outputs")));
    let he = HeThongGia::moi();
    for xau in [json!("../data/productplanner.db"), json!("BOM_x_261003.xlsx/../../a"), Value::Null] {
        assert_eq!(export::open_file(&paths, &he, &xau).unwrap_err().kieu, "ValueError", "{xau}");
    }
    assert!(he.da_goi().is_empty());
}

// --- golden Python ----------------------------------------------------------------------------------

fn dong_tu(v: &Value) -> DongVao {
    let s = |k: &str| v[k].as_str().unwrap().to_string();
    DongVao { stt: v["stt"].as_i64().unwrap(), ten: s("ten"), ma: s("ma"), hang: s("hang"), dvt: s("dvt"),
              sl: v["sl"].as_f64().unwrap(), co_sl: v["co_sl"].as_bool().unwrap(), nhom: v["nhom"].as_bool().unwrap() }
}

fn kq_tu(v: &Value) -> KetQua {
    let s = |k: &str| v[k].as_str().unwrap().to_string();
    KetQua { stt: v["stt"].as_i64().unwrap(), sku_id: v["sku_id"].as_i64(), trang_thai: s("trang_thai"), muc: s("muc"),
             ghi_chu: v["ghi_chu"].as_array().unwrap().iter().map(|x| x.as_str().unwrap().to_string()).collect(),
             phuong_an: v["phuong_an"].as_array().unwrap().iter().map(|x| x.as_i64().unwrap()).collect(),
             nguon: s("nguon"), ly_do: s("ly_do") }
}

/// 7 ca của bản Python (BOM thường; trùng tên → -2; Claude sửa/thêm/không có mã + phương án +
/// mức lạ + dòng thêm sau stt không có; nhóm + chữ "=" + "#N/A" + SL lẻ / thiếu; BOM rỗng với tên
/// 60 ký tự; ký tự cấm ở tên dòng / ở tóm tắt → IllegalCharacterError, không để lại file): cùng
/// đầu vào → cùng tên file, so_xlsx không khác chỗ nào.
#[test]
fn bom_xuat_khop_python() {
    let fx = Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/bom_xuat");
    let ds: Value = serde_json::from_str(&std::fs::read_to_string(fx.join("ca.json")).unwrap()).unwrap();
    let t = tempfile::tempdir().unwrap();
    let conn = mo_db_danh_muc(t.path(), None);
    let dm = DanhMuc::tu_db(&conn).unwrap();
    let out = t.path().join("outputs");
    let ds = ds.as_array().unwrap();
    assert_eq!(ds.len(), 7);
    let mut da_ghi: HashMap<String, ()> = HashMap::new();
    for c in ds {
        let ten = c["ten"].as_str().unwrap();
        let d: Vec<DongVao> = c["dong"].as_array().unwrap().iter().map(dong_tu).collect();
        let kq: Vec<KetQua> = c["kq"].as_array().unwrap().iter().map(kq_tu).collect();
        let ks: Vec<KetQua> = c["kq_script"].as_array().unwrap().iter().map(kq_tu).collect();
        let them: Vec<(i64, KetQua, Value)> = c["them"].as_array().unwrap().iter()
            .map(|x| (x[0].as_i64().unwrap(), kq_tu(&x[1]), x[2].clone())).collect();
        let r = xuat::ghi(&d, &kq, &them, &ks, &dm, c["tom_tat"].as_object().unwrap(), c["ten_dau_vao"].as_str(),
                          hom_nay(), &out);
        let truoc: Vec<String> = da_ghi.keys().cloned().collect();
        match (r, c.get("ra")) {
            (Ok(f), Some(py)) => {
                assert_eq!(f, py.as_str().unwrap(), "{ten}");
                let khac = pp_parity::so_xlsx::so_xlsx(&fx.join("py").join(&f), &out.join(&f));
                assert!(khac.is_empty(), "{ten}: {khac:#?}");
                da_ghi.insert(f, ());
            }
            (Err(e), None) => {
                assert_eq!(format!("{}: {}", e.kieu, e.cau), c["loi"].as_str().unwrap(), "{ten}");
                let mut con: Vec<String> = std::fs::read_dir(&out).unwrap().map(|e| e.unwrap().file_name().into_string().unwrap()).collect();
                let mut truoc = truoc;
                con.sort();
                truoc.sort();
                assert_eq!(con, truoc, "{ten}: file dở phải bị xoá");
            }
            (r, _) => panic!("{ten}: Rust {r:?}, Python {c}"),
        }
    }
}
