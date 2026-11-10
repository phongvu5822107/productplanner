//! Khung Đặt hàng — mẫu phiếu sạch và ghi TRÌNH CHIẾU / TRÌNH KÝ / check_ERP
//! + so khớp từng ô với phiếu mẫu do bản Python cũ ghi (tests/fixtures/phieu/py).
mod common;

use std::path::{Path, PathBuf};

use chrono::NaiveDate;
use common::so_xlsx::so_xlsx;
use common::xlsx::{self, GiaTri, Sach};
use productplanner::dat_hang::xuat;
use productplanner::export::TEN_HOP_LE;
use serde_json::{Map, Value, json};

fn goc() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("..")
}

fn mau_dir() -> PathBuf {
    goc().join("assets/dat_hang/mau")
}

fn ngay() -> NaiveDate {
    NaiveDate::from_ymd_opt(2026, 10, 20).unwrap()
}

fn tmp() -> tempfile::TempDir {
    tempfile::tempdir().unwrap()
}

fn dong(i: i64, them: Value) -> Map<String, Value> {
    let mut d = json!({"stt": i, "ma_nhap": format!("Nhập {i}"), "model": format!("MA-{i}"), "hang": "Tengen",
                       "plan": 20, "ton": 10, "dang_ve": 5, "giu": 3, "kha_dung": 12, "ban": [9, null, 7],
                       "sl_dat": 8, "ly_do": "Theo sale plan tháng 11"});
    for (k, v) in them.as_object().unwrap() {
        d[k] = v.clone();
    }
    d.as_object().unwrap().clone()
}

fn ghi(out: &Path, n: i64, ma_moi: &[Value]) -> Map<String, Value> {
    let phieu: Vec<Map<String, Value>> = (1..=n).map(|i| dong(i, json!({}))).collect();
    let mm: Vec<Map<String, Value>> = ma_moi.iter().map(|v| v.as_object().unwrap().clone()).collect();
    xuat::ghi(&mau_dir(), out, &phieu, &mm, ngay(), 11, &[9, 8, 7], "Phong").unwrap()
}

fn mo(out: &Path, ten: &Value) -> Sach {
    xlsx::doc(&out.join(ten.as_str().unwrap())).unwrap()
}

fn chu(s: &str) -> GiaTri {
    GiaTri::Chu(s.into())
}

/// `_merged_duoi`: ô gộp có dòng đầu ≥ `tu_dong`, sắp xếp.
fn gop_duoi(s: &Sach, tu_dong: u32) -> Vec<String> {
    let mut v: Vec<String> = s.dau().gop.iter().filter(|m| xlsx::toa_do(m.split(':').next().unwrap()).unwrap().0 >= tu_dong)
        .cloned().collect();
    v.sort();
    v
}

/// `_doi`: cộng `delta` vào số dòng của vùng.
fn doi(rng: &str, delta: i64) -> String {
    let re = regex::Regex::new(r"\d+").unwrap();
    re.replace_all(rng, |m: &regex::Captures| (m[0].parse::<i64>().unwrap() + delta).to_string()).into_owned()
}

fn mau_tc() -> Sach {
    xlsx::doc(&mau_dir().join("trinh_chieu.xlsx")).unwrap()
}

fn mau_tk() -> Sach {
    xlsx::doc(&mau_dir().join("trinh_ky.xlsx")).unwrap()
}

// --- TestMauSach -----------------------------------------------------------

#[test]
fn test_trinh_chieu_sach() {
    let wb = mau_tc();
    assert_eq!(wb.lien_ket_ngoai, 0);
    let ws = wb.dau();
    for r in 9..74 {
        assert_eq!(ws.gia_tri(&format!("B{r}")), GiaTri::Trong, "{r}");
        assert_eq!(ws.gia_tri(&format!("C{r}")), GiaTri::Trong, "{r}");
    }
    assert_eq!(ws.gia_tri("L9"), GiaTri::CongThuc("=ROUNDUP(SUM(H9:J9),0)".into()));
    assert!(matches!(ws.gia_tri("AD9"), GiaTri::CongThuc(f) if f.starts_with("=IF(OR(M9")));
    assert!(!ws.o.values().any(|o| matches!(&o.gia_tri, GiaTri::Chu(s) | GiaTri::CongThuc(s) if s.contains("[1]"))));
    assert_eq!(ws.gia_tri("E4"), chu("Ngày đề nghị : "));
}

#[test]
fn test_trinh_ky_sach() {
    let wb = mau_tk();
    let ws = wb.dau();
    for r in 7..11 {
        assert_eq!(ws.gia_tri(&format!("B{r}")), GiaTri::Trong, "{r}");
    }
    assert_eq!(ws.gia_tri("A3"), chu("Số phiếu : "));
    assert_eq!(ws.gia_tri("I3"), chu("Người đề nghị: "));
}

// --- TestGhi ----------------------------------------------------------------

#[test]
fn test_ten_file_va_hop_le() {
    let t = tmp();
    let f = ghi(t.path(), 3, &[json!({"ma": "X1", "sl": 5})]);
    assert_eq!(Value::Object(f.clone()), json!({"trinh_chieu": "DNMH_TrinhChieu_261020.xlsx",
        "trinh_ky": "DNMH_TrinhKy_261020.xlsx", "check_erp": "check_ERP_261020.xlsx"}));
    let f2 = ghi(t.path(), 3, &[json!({"ma": "X1", "sl": 5})]);
    assert_eq!(f2["trinh_chieu"], "DNMH_TrinhChieu_261020-2.xlsx");
    for ten in f.values().chain(f2.values()) {
        assert!(TEN_HOP_LE.is_match(ten.as_str().unwrap()), "{ten}");
    }
}

#[test]
fn test_trinh_chieu_3_dong_gia_tri_cong_thuc_tieu_de() {
    let t = tmp();
    let wb = mo(t.path(), &ghi(t.path(), 3, &[])["trinh_chieu"]);
    let ws = wb.dau();
    let hang9: Vec<GiaTri> = "ABCDEFGHIJK".chars().map(|c| ws.gia_tri(&format!("{c}9"))).collect();
    assert_eq!(hang9, vec![GiaTri::Int(1), chu("MA-1"), chu("Nhập 1"), chu("SKU"), chu("TENGEN"), chu("Cái"),
                           GiaTri::Int(8), GiaTri::Int(10), GiaTri::Int(5), GiaTri::Trong, GiaTri::Int(3)]);
    assert_eq!((ws.gia_tri("N9"), ws.gia_tri("O9"), ws.gia_tri("P9")), (GiaTri::Int(9), GiaTri::Trong, GiaTri::Int(7)));
    assert_eq!((ws.gia_tri("X9"), ws.gia_tri("AF9"), ws.gia_tri("AG9")),
               (GiaTri::Int(20), GiaTri::Int(8), chu("Theo sale plan tháng 11")));
    assert_eq!(ws.gia_tri("R9"), GiaTri::Trong);
    assert_eq!(ws.gia_tri("L11"), GiaTri::CongThuc("=ROUNDUP(SUM(H11:J11),0)".into()));
    assert_eq!(ws.gia_tri("Q11"), GiaTri::CongThuc("=ROUNDUP(IFERROR(AVERAGE(N11:P11),0),0)".into()));
    assert!(matches!(ws.gia_tri("AD11"), GiaTri::CongThuc(f) if f.starts_with("=IF(OR(M11=\"\",Q11=\"\")")));
    assert_eq!((ws.gia_tri("N8"), ws.gia_tri("O8"), ws.gia_tri("P8")), (chu("Bán T9"), chu("Bán T8"), chu("Bán T7")));
    assert_eq!(ws.gia_tri("X8"), chu("Dự kiến bán hàng tháng 11"));
    assert_eq!((ws.gia_tri("E4"), ws.gia_tri("I4")), (chu("Ngày đề nghị : 20/10/2026"), chu("Người đề nghị: Phong")));
    assert_eq!(ws.gia_tri("B12"), GiaTri::Trong);
    assert_eq!(ws.gia_tri("A13"), chu("B. Ý KIẾN VÀ PHÊ DUYỆT"));
    let mut mong: Vec<String> = gop_duoi(&mau_tc(), 74).iter().map(|r| doi(r, 3 - 65)).collect();
    mong.sort();
    assert_eq!(gop_duoi(&wb, 12), mong);
    assert!(ws.cf.iter().any(|c| c.sqref == "AD9:AD11"));
}

#[test]
fn test_trinh_chieu_65_va_120_dong() {
    let t = tmp();
    let wb = mo(t.path(), &ghi(t.path(), 65, &[])["trinh_chieu"]);
    assert_eq!(wb.dau().gia_tri("A75"), chu("B. Ý KIẾN VÀ PHÊ DUYỆT"));
    assert_eq!(wb.dau().gia_tri("B73"), chu("MA-65"));
    let wb = mo(t.path(), &ghi(t.path(), 120, &[])["trinh_chieu"]);
    let ws = wb.dau();
    assert_eq!((ws.gia_tri("A128"), ws.gia_tri("B128")), (GiaTri::Int(120), chu("MA-120")));
    assert_eq!(ws.gia_tri("L128"), GiaTri::CongThuc("=ROUNDUP(SUM(H128:J128),0)".into()));
    assert_eq!(ws.o("H128").unwrap().kieu, ws.o("H9").unwrap().kieu);
    assert_eq!(ws.cao(128), ws.cao(9));
    assert_eq!(ws.gia_tri("A130"), chu("B. Ý KIẾN VÀ PHÊ DUYỆT"));
    let mut mong: Vec<String> = gop_duoi(&mau_tc(), 74).iter().map(|r| doi(r, 55)).collect();
    mong.sort();
    assert_eq!(gop_duoi(&wb, 129), mong);
    assert!(ws.cf.iter().any(|c| c.sqref == "AD9:AD128"));
    assert!(wb.vung_in(0).unwrap().ends_with("$AI$143"));
}

#[test]
fn test_trinh_ky_30_dong() {
    let t = tmp();
    let wb = mo(t.path(), &ghi(t.path(), 30, &[])["trinh_ky"]);
    let ws = wb.dau();
    let h: Vec<GiaTri> = "ABCDEFG".chars().map(|c| ws.gia_tri(&format!("{c}36"))).collect();
    assert_eq!(h, vec![GiaTri::Int(30), chu("MA-30"), chu("Nhập 30"), chu("SKU"), chu("TENGEN"), chu("Cái"), GiaTri::Int(8)]);
    assert_eq!((ws.gia_tri("J36"), ws.gia_tri("M36"), ws.gia_tri("N36")),
               (chu("Stock"), GiaTri::Int(8), chu("Theo sale plan tháng 11")));
    assert_eq!(ws.gia_tri("P36"), GiaTri::Trong);
    assert_eq!(ws.gia_tri("A38"), chu("B. Ý KIẾN VÀ PHÊ DUYỆT"));
    let mut mong: Vec<String> = gop_duoi(&mau_tk(), 11).iter().map(|r| doi(r, 26)).collect();
    mong.sort();
    assert_eq!(gop_duoi(&wb, 37), mong);
    assert_eq!((ws.gia_tri("E3"), ws.gia_tri("I3")), (chu("Ngày đề nghị : 20/10/2026"), chu("Người đề nghị: Phong")));
}

#[test]
fn test_chu_mo_dau_dau_bang_giu_la_chu() {
    // Lý do / mã người dùng gõ mở đầu "=" mà ghi thành công thức thì Excel báo
    // "sửa chữa file" — hỏng đúng yêu cầu "mở là tính".
    let t = tmp();
    let phieu = vec![dong(1, json!({"ma_nhap": "=X1", "ly_do": "=> dự phòng"}))];
    let mm = vec![json!({"ma": "=MOI", "sl": 2}).as_object().unwrap().clone()];
    let f = xuat::ghi(&mau_dir(), t.path(), &phieu, &mm, ngay(), 11, &[9, 8, 7], "Phong").unwrap();
    let (tc, tk, erp) = (mo(t.path(), &f["trinh_chieu"]), mo(t.path(), &f["trinh_ky"]), mo(t.path(), &f["check_erp"]));
    for (ws, o, v) in [(&tc, "C9", "=X1"), (&tc, "AG9", "=> dự phòng"), (&tk, "C7", "=X1"),
                       (&tk, "N7", "=> dự phòng"), (&erp, "A2", "=MOI")] {
        assert_eq!(ws.dau().gia_tri(o), chu(v), "{o}");
    }
    assert!(matches!(tc.dau().gia_tri("L9"), GiaTri::CongThuc(_)));
}

#[test]
fn test_check_erp_va_danh_sach_rong() {
    let t = tmp();
    let mm: Vec<Map<String, Value>> = [json!({"ma": "TGD1-32 24-32A", "sl": 30}), json!({"ma": "MV820G1-4T15(SP2)", "sl": 20})]
        .iter().map(|v| v.as_object().unwrap().clone()).collect();
    let f = xuat::ghi(&mau_dir(), t.path(), &[], &mm, ngay(), 11, &[9, 8, 7], "").unwrap();
    assert_eq!((f["trinh_chieu"].clone(), f["trinh_ky"].clone()), (Value::Null, Value::Null));
    let ws = mo(t.path(), &f["check_erp"]);
    let o = |r: &str| ws.dau().gia_tri(r);
    assert_eq!(vec![o("A1"), o("B1"), o("A2"), o("B2"), o("A3"), o("B3")],
               vec![chu("Mã"), chu("SL"), chu("TGD1-32 24-32A"), GiaTri::Int(30), chu("MV820G1-4T15(SP2)"), GiaTri::Int(20)]);
    assert_eq!(ws.dau().o.keys().map(|k| k.0).max(), Some(3));
    assert_eq!(ghi(t.path(), 2, &[])["check_erp"], Value::Null);
}

// --- So khớp với phiếu bản Python (rust/parity/gen/tao_phieu_mau.py) ----------

fn fx() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/phieu")
}

/// Ghi ca `ca` bằng bản Rust vào `out`, trả danh sách (file Python, file Rust).
fn ghi_ca(ca: &str, out: &Path) -> Vec<(PathBuf, PathBuf)> {
    let vao: Value = serde_json::from_str(&std::fs::read_to_string(fx().join(format!("vao_{ca}.json"))).unwrap()).unwrap();
    let ds = |k: &str| -> Vec<Map<String, Value>> { vao[k].as_array().unwrap().iter().map(|v| v.as_object().unwrap().clone()).collect() };
    let thang_ban: Vec<u32> = vao["thang_ban"].as_array().unwrap().iter().map(|v| v.as_u64().unwrap() as u32).collect();
    let f = xuat::ghi(&mau_dir(), out, &ds("phieu"), &ds("ma_moi"),
                      NaiveDate::parse_from_str(vao["ngay"].as_str().unwrap(), "%Y-%m-%d").unwrap(),
                      vao["thang_plan"].as_u64().unwrap() as u32, &thang_ban, vao["nguoi_de_nghi"].as_str().unwrap()).unwrap();
    f.values().filter_map(Value::as_str).map(|ten| (fx().join("py").join(ca).join(ten), out.join(ten))).collect()
}

fn khop_python(ca: &str) {
    let t = tmp();
    let cap = ghi_ca(ca, t.path());
    assert!(!cap.is_empty());
    for (py, rs) in cap {
        let khac = so_xlsx(&py, &rs);
        assert!(khac.is_empty(), "{}: {} khác\n{}", py.display(), khac.len(), khac.iter().take(30).cloned().collect::<Vec<_>>().join("\n"));
    }
}

/// Một dòng: vùng định dạng có điều kiện một ô ghi "AD9" (MultiCellRange), không "AD9:AD9".
#[test]
fn trinh_chieu_1_khop_python() {
    khop_python("tc1");
}

#[test]
fn trinh_chieu_3_khop_python() {
    khop_python("tc3");
}

#[test]
fn trinh_chieu_65_khop_python() {
    khop_python("tc65");
}

#[test]
fn trinh_chieu_120_khop_python() {
    khop_python("tc120");
}

#[test]
fn trinh_ky_30_khop_python() {
    khop_python("tk30");
}

#[test]
fn check_erp_khop_python() {
    khop_python("erp");
}

/// LibreOffice tính lại cả hai file (Python ghi / Rust ghi) → cùng số ở mọi ô.
#[test]
fn tinh_lai_libreoffice_cung_so() {
    if std::process::Command::new("soffice").arg("--version").output().is_err() {
        eprintln!("bỏ qua: không có soffice");
        return;
    }
    let t = tmp();
    let cap = ghi_ca("tc120", t.path());
    for (py, rs) in cap {
        let ra = |p: &Path, thu_muc: &str| -> PathBuf {
            let d = t.path().join(thu_muc);
            std::fs::create_dir_all(&d).unwrap();
            let ok = std::process::Command::new("soffice").args(["--headless", "--convert-to", "xlsx", "--outdir"])
                .arg(&d).arg(p).output().unwrap();
            assert!(ok.status.success(), "{}", String::from_utf8_lossy(&ok.stderr));
            d.join(p.file_name().unwrap())
        };
        let (a, b) = (ra(&py, "lo_py"), ra(&rs, "lo_rs"));
        let ten = productplanner::excel::ten_sheet(&a).unwrap();
        for s in ten {
            let x = productplanner::excel::doc_sheet(&a, &s, true).unwrap().unwrap();
            let y = productplanner::excel::doc_sheet(&b, &s, true).unwrap().unwrap();
            assert_eq!(x.hang.len(), y.hang.len(), "{s}: số hàng");
            for (i, (u, v)) in x.hang.iter().zip(y.hang.iter()).enumerate() {
                assert_eq!(u, v, "{}: {s} hàng {}", py.display(), i + 1);
            }
        }
    }
}

/// Bộ so không được "luôn rỗng": hai phiếu Python khác số dòng phải ra khác.
#[test]
fn so_xlsx_bat_duoc_khac() {
    let a = fx().join("py/tc3/DNMH_TrinhChieu_261105.xlsx");
    let b = fx().join("py/tc65/DNMH_TrinhChieu_261105.xlsx");
    assert!(!so_xlsx(&a, &b).is_empty());
    assert!(so_xlsx(&a, &a).is_empty());
}
