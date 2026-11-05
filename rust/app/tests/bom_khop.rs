//! Bộ khớp mã khung BOM trên danh mục MOCKUP — port tests/test_bom_khop.py, các ca khớp của
//! tests/test_bom_review.py, và golden xuất từ Python (rust/parity/gen/tao_golden_khop.py).
#![allow(non_snake_case)]
mod common;

use std::path::Path;

use common::bom::{dong, mo_db_danh_muc};
use productplanner::bom::doc::{self, DongVao};
use productplanner::bom::khop::{self, BaiHoc, DanhMuc, KetQua};
use productplanner::bom::{kho, ung_vien};
use rusqlite::Connection;
use serde_json::{Map, Value, json};

struct Ca {
    _t: tempfile::TempDir,
    conn: Connection,
    dm: DanhMuc,
}

fn ca() -> Ca {
    let t = tempfile::tempdir().unwrap();
    let conn = mo_db_danh_muc(t.path(), None);
    let dm = DanhMuc::tu_db(&conn).unwrap();
    Ca { _t: t, conn, dm }
}

type Dong<'a> = (&'a str, &'a str, Option<f64>);

impl Ca {
    fn ds(&self) -> Vec<Map<String, Value>> {
        kho::danh_sach(&self.conn, Some("da_duyet")).unwrap()
    }

    fn bh(&self) -> BaiHoc {
        BaiHoc::tu_ds(&self.ds()).unwrap()
    }

    /// `bh_them`: bài đã duyệt + bài thêm (status da_duyet).
    fn bh_them(&self, them: &[Value]) -> BaiHoc {
        let mut ds = self.ds();
        for b in them {
            let mut b = b.as_object().unwrap().clone();
            b.insert("status".into(), json!("da_duyet"));
            ds.push(b);
        }
        BaiHoc::tu_ds(&ds).unwrap()
    }

    fn chay(&self, items: &[Dong]) -> Vec<KetQua> {
        khop::khop_bom(&mut dong(items), &self.dm, &self.bh())
    }

    fn chay_voi(&self, items: &[Dong], bh: &BaiHoc) -> Vec<KetQua> {
        khop::khop_bom(&mut dong(items), &self.dm, bh)
    }

    fn model(&self, k: &KetQua) -> Option<String> {
        k.sku_id.map(|i| self.dm.theo_id(i).unwrap().model.clone())
    }

    fn id_(&self, model: &str) -> i64 {
        self.dm.ds.iter().find(|p| p.model == model).unwrap().sku_id
    }
}

fn s(x: &str) -> Dong<'_> {
    (x, "", None)
}

fn ghi(k: &KetQua) -> String {
    k.ghi_chu.join(" ")
}

// --- TestTach -------------------------------------------------------------------------------------

#[test]
fn test_tach_thong_so() {
    let c = ca();
    let bh = c.bh();
    let ts = khop::tach("RCBO 3P+N 63A 30mA 6kA", "NXBLE 3P+N C63 30mA 6kA", &bh).unwrap();
    for (k, v) in [("loai", json!("RCBO")), ("cuc", json!("3P+N")), ("a", json!(63.0)), ("ma", json!(30.0)), ("ka", json!(6.0)),
                   ("cong", json!("C"))] {
        assert_eq!(ts.get(k), Some(&v), "{k}");
    }
    assert_eq!(khop::tach("MCB 3P 63A 6kA đặc tính D", "", &bh).unwrap()["cong"], "D");
    assert_eq!(khop::tach("Aptomat khối 3P 100A 25kA", "", &bh).unwrap()["loai"], "MCCB");
    assert_eq!(khop::tach("CB tép 1 cực 16A", "", &bh).unwrap()["cuc"], "1P");
    assert_eq!(khop::tach("Shunt trip", "SHT-M3", &bh).unwrap()["khung_hang"], json!([250]));
    assert_eq!(khop::tach("MCCB 3P 40A", "NXM-125S/3300 40A", &bh).unwrap()["khung_hang"], json!([125]));
    assert_eq!(khop::tach("Cầu dao chống giật 2P 40A 30mA", "", &bh).unwrap()["loai"], "RCCB");
}

// --- TestThietBiDongCat -----------------------------------------------------------------------------

#[test]
fn test_mcb_dac_tinh_D_khong_co_thi_khong_chon_C() {
    let c = ca();
    let k = &c.chay(&[s("MCB 3P 32A 6kA đặc tính D")])[0];
    assert!(k.sku_id.is_none());
    assert_eq!(k.trang_thai, "Không có mã");
    assert_eq!(k.muc, "khong");
}

#[test]
fn test_mccb_dong_le_chon_chinh_dong() {
    let c = ca();
    let kq = c.chay(&[s("MCCB 3P 175A 30kA"), s("MCCB 3P 500A 65kA"), s("MCCB 3P 300A 42kA")]);
    assert_eq!(c.model(&kq[0]).as_deref(), Some("MK1E-250M 3P 250A [100-250]"));
    assert!(ghi(&kq[0]).contains("đặt 175A"));
    assert_eq!(kq[0].muc, "kiem");
    assert_eq!(c.model(&kq[1]).as_deref(), Some("MK1E-630M 3P 630A [250-630]")); // 500A cố định chỉ 50kA
    assert_eq!(c.model(&kq[2]).as_deref(), Some("MK1E-400M 3P 400A [160-400]")); // 300A cố định chỉ 35kA
}

#[test]
fn test_cuon_cat_theo_mccb_phia_tren() {
    let c = ca();
    let kq = c.chay(&[("MCCB 3P 40A 25kA", "NXM-125S/3300 40A", None), ("Shunt trip", "SHT-M3", None)]);
    let k = &kq[1];
    assert_eq!(c.model(k).as_deref(), Some("MS-63RA1"));
    assert!(ghi(k).contains("khung 250 theo catalogue Chint"));
    assert_eq!(k.muc, "kiem");
}

#[test]
fn test_cuon_cat_uu_tien_ben_trai_co_ton() {
    let c = ca();
    let kq = c.chay(&[("MCCB 3P 630A 50kA", "NXM-630S/3300 630A", None), ("Shunt trip", "SHT-M4", None)]);
    assert_eq!(c.model(&kq[1]).as_deref(), Some("MS-630LA1"));
}

#[test]
fn test_contactor_mac_dinh_1NO1NC() {
    let c = ca();
    let k = &c.chay(&[s("Contactor 3P 25A")])[0];
    assert_eq!(c.model(k).as_deref(), Some("MC1-2511 1NO+1NC AC220V"));
    assert!(ghi(k).contains("1NO+1NC"));
    assert!(ghi(k).contains("AC220V")); // cuộn hút không ghi → 220V
    assert!(!ghi(k).contains("ngang nhau"));
}

#[test]
fn test_muc_chac_chi_khi_khong_gia_dinh() {
    let c = ca();
    let kq = c.chay(&[s("MCB 3P 20A 6kA"), s("MCCB 3P 1000A 50kA")]);
    assert_eq!((c.model(&kq[0]).as_deref(), kq[0].muc.as_str()), (Some("MB1-63 3P C20"), "chac"));
    assert_eq!((c.model(&kq[1]).as_deref(), kq[1].muc.as_str(), kq[1].trang_thai.as_str()),
               (Some("MK1-1250M 3P 1000A"), "kiem", "Khớp – nâng cấp"));
}

#[test]
fn test_khong_ka_thi_uu_tien_ton() {
    let c = ca();
    let k = &c.chay(&[s("CB tép 1 cực 16A")])[0];
    assert_eq!(c.model(k).as_deref(), Some("MB1-63 1P C16"));
}

#[test]
fn test_khong_de_xuat_ma_khong_con_hoac_hang_khac() {
    let c = ca();
    let k = &c.chay(&[s("MCB 1P 20A 6kA")])[0];
    assert_eq!(c.model(k).as_deref(), Some("MB1-63 1P C20"));
    assert!(c.dm.ds.iter().all(|p| p.model != "SZ-63 1P C20" && p.model != "MB0-63 1P C20"));
}

#[test]
fn test_dong_nhom() {
    let c = ca();
    let mut ds = vec![DongVao { stt: 1, ten: "TỦ ĐIỆN MSB".into(), ma: String::new(), hang: String::new(), dvt: String::new(),
                                sl: 1.0, co_sl: false, nhom: true }];
    let k = &khop::khop_bom(&mut ds, &c.dm, &c.bh())[0];
    assert_eq!((k.sku_id, k.trang_thai.as_str(), k.muc.as_str()), (None, "Nhóm", "chac"));
}

// --- TestThietBiPhu ---------------------------------------------------------------------------------

#[test]
fn test_den_bao_pha_bo_3_mau() {
    let c = ca();
    let k = &c.chay(&[s("Đèn báo pha")])[0];
    let mut mau: Vec<String> = std::iter::once(k.sku_id.unwrap()).chain(k.phuong_an.iter().copied())
        .map(|i| c.dm.theo_id(i).unwrap().s["Màu"].as_str().unwrap().to_string()).collect();
    mau.sort();
    assert_eq!(mau, ["vàng", "xanh dương", "đỏ"]);
    assert!(ghi(k).contains("SL ×3"));
    assert_eq!(k.muc, "kiem");
}

#[test]
fn test_den_bao_co_mau() {
    let c = ca();
    assert_eq!(c.model(&c.chay(&[s("Đèn báo xanh lá 220VAC")])[0]).as_deref(), Some("MD-22 AC220V Green"));
}

#[test]
fn test_chuyen_mach_7_vi_tri() {
    let c = ca();
    assert!(c.model(&c.chay(&[s("Chuyển mạch Volt 7 vị trí")])[0]).unwrap().contains("YH3/3"));
}

#[test]
fn test_cong_to_khong_co() {
    let c = ca();
    let k = &c.chay(&[s("Công tơ 3P vô công + hữu công")])[0];
    assert!(k.sku_id.is_none());
    assert!(ghi(k).contains("danh mục không có công tơ"));
}

#[test]
fn test_bien_dong_theo_ty_so() {
    let c = ca();
    let k = &c.chay(&[s("Biến dòng hạ thế 500/5A - đo đếm tổn thất")])[0];
    assert!(c.model(k).unwrap().contains("500/5"));
    assert!(ghi(k).contains("cỡ lỗ"));
    assert_eq!(k.muc, "kiem");
}

#[test]
fn test_tu_bu_va_bo_dieu_khien() {
    let c = ca();
    let kq = c.chay(&[s("Tụ bù khô 3P 25kVAr 440V"), s("Bộ điều khiển tụ bù 6 cấp 380~415VAC")]);
    assert_eq!((c.model(&kq[0]).as_deref(), kq[0].muc.as_str()), (Some("MQ-0.44-25-3"), "chac"));
    assert_eq!(c.model(&kq[1]).as_deref(), Some("MKC-6 380V")); // ưu tiên 380V dù hết tồn
}

#[test]
fn test_chong_set_mac_dinh_3P_N() {
    let c = ca();
    let k = &c.chay(&[s("Chống sét van hạ thế")])[0];
    assert_eq!(c.model(k).as_deref(), Some("MU-C40 385V 3P+N"));
    assert!(ghi(k).contains("số cực không ghi → 3P+N"));
}

#[test]
fn test_dong_ho() {
    let c = ca();
    let kq = c.chay(&[s("Đồng hồ Ampe 0-250A"), s("Đồng hồ Volt 0-500VAC")]);
    assert_eq!((c.model(&kq[0]).as_deref(), c.model(&kq[1]).as_deref()), (Some("MA-A"), Some("MA-V")));
    assert!(ghi(&kq[0]).contains("thang đo"));
}

// --- TestBaiHoc -------------------------------------------------------------------------------------

#[test]
fn test_ghi_nho_dong_thang_moi_luat() {
    let c = ca();
    let x = c.id_("MK1E-250M 3P 250A [100-250]");
    let a = kho::de_xuat(&c.conn, "ghi_nho", "NXM-250S/3300 160A", &json!(x), &json!("khách quen dùng chỉnh dòng"), &[],
                         "claude").unwrap();
    kho::quyet(&c.conn, &a["id"], true).unwrap();
    let k = &c.chay(&[("MCCB 3P 160A 35kA", "NXM-250S/3300 160A", None)])[0];
    assert_eq!((k.sku_id, k.nguon.as_str(), k.muc.as_str()), (Some(x), "bai_hoc", "chac"));
}

#[test]
fn test_tat_bai_dong_nghia_thi_khong_nhan_loai() {
    let c = ca();
    let b = c.ds().into_iter().find(|x| x["khoa"] == "APTOMAT KHỐI").unwrap();
    kho::bat_tat(&c.conn, &b["id"], false).unwrap();
    let k = &c.chay(&[s("Aptomat khối 3P 100A 25kA")])[0];
    assert_eq!(k.trang_thai, "Không nhận ra loại");
    assert_eq!(k.muc, "khong");
}

// --- test_bom_review.py: các ca khớp ----------------------------------------------------------------

#[test]
fn test_so_cuc_viet_bang_pha_va_poles() {
    let c = ca();
    let bh = c.bh();
    for (ten, cuc) in [("MCCB 3 pha 100A 25kA", "3P"), ("MCCB 4 poles 100A", "4P"), ("MCB 1 pole 20A", "1P"),
                       ("MCB 3 Pha 20A 6kA", "3P")] {
        assert_eq!(khop::tach(ten, "", &bh).unwrap().get("cuc"), Some(&json!(cuc)), "{ten}");
    }
}

#[test]
fn test_thieu_so_cuc_thi_kiem() {
    let c = ca();
    let k = &c.chay(&[("MCCB 100A 25kA", "", Some(2.0))])[0];
    assert_eq!(k.muc, "kiem");
    assert!(k.ghi_chu.iter().any(|g| g.contains("số cực không ghi")), "{:?}", k.ghi_chu);
}

#[test]
fn test_thieu_dong_dinh_muc_thi_kiem() {
    let c = ca();
    let k = &c.chay(&[("MCB 3P 6kA", "", Some(2.0))])[0];
    assert_eq!(k.muc, "kiem");
    assert!(k.ghi_chu.iter().any(|g| g.contains("dòng định mức không ghi")), "{:?}", k.ghi_chu);
}

#[test]
fn test_contactor_khong_ghi_cuc_van_chac() {
    let c = ca();
    let k = &c.chay(&[("Contactor 25A 220V 1NO+1NC", "", Some(2.0))])[0];
    assert_eq!(k.muc, "chac", "{:?}", k.ghi_chu);
}

#[test]
fn test_tiep_diem_ghi_ma_khong_co_thi_kiem() {
    let c = ca();
    let k = &c.chay(&[("Contactor 3P 25A 220V 2NO+2NC", "", Some(2.0))])[0];
    assert_eq!(k.muc, "kiem");
    assert!(k.ghi_chu.iter().any(|g| g.contains("2NO+2NC")), "{:?}", k.ghi_chu);
}

#[test]
fn test_thiet_bi_viet_hoa_khong_phai_nhom() {
    let c = ca();
    let mut ds = doc::doc_chu("TỦ ĐIỆN MSB\nĐÈN BÁO PHA\nCHỐNG SÉT VAN HẠ THẾ\nTỦ ĐIỆN ĐIỀU KHIỂN TỤ BÙ");
    assert_eq!(ds.iter().map(|d| d.nhom).collect::<Vec<_>>(), [true, true, true, true]); // đọc thô chưa biết loại
    let kq = khop::khop_bom(&mut ds, &c.dm, &c.bh());
    assert_eq!(ds.iter().map(|d| d.nhom).collect::<Vec<_>>(), [true, false, false, true]);
    assert_eq!(kq[0].trang_thai, "Nhóm");
    assert_ne!(kq[1].trang_thai, "Nhóm");
    assert_ne!(kq[2].trang_thai, "Nhóm");
    assert_eq!(kq[3].trang_thai, "Nhóm");
}

#[test]
fn test_regex_long_luong_tu_bi_tu_choi() {
    for rx in [r"^(\w+)+$", r"(a*)*b", r"^(\d+|\w+)*X", r"(.+)+"] {
        assert!(!kho::kiem_regex(&json!(rx)).unwrap(), "{rx}");
    }
    assert!(kho::kiem_regex(&json!(r"^NXM-?(\d+)")).unwrap());
    assert!(kho::kiem_regex(&json!(r"^SHT-?M3\b")).unwrap());
}

#[test]
fn test_bai_hoc_hong_da_duyet_khong_lam_hong_ca_bom() {
    let c = ca();
    let bh = c.bh_them(&[json!({"kind": "mac_dinh", "khoa": "MCCB.a", "gia_tri": "abc"}),
                         json!({"kind": "giai_ma", "khoa": r"^ZZ(\d+)", "gia_tri": {"loai": "$x"}})]);
    let kq = c.chay_voi(&[("MCCB 3P 25kA", "", Some(1.0)), ("MCB 3P 20A 6kA", "", Some(1.0)), ("MCB 1P 20A", "ZZ12", Some(1.0))], &bh);
    assert_eq!(kq[0].muc, "khong");
    assert!(kq[0].ghi_chu.iter().any(|g| g.contains("lỗi khi khớp")), "{:?}", kq[0].ghi_chu);
    assert_eq!(kq[1].muc, "chac");
    assert!(kq[2].sku_id.is_some());
}

#[test]
fn test_ghi_nho_theo_ma_khac_dong_dinh_muc() {
    let c = ca();
    let bh = c.bh_them(&[json!({"kind": "ghi_nho", "khoa": "NXM-250S/3300", "gia_tri": c.id_("MK1-250L 3P 200A")})]);
    let kq = c.chay_voi(&[("MCCB 3P 250A 35kA", "NXM-250S/3300", Some(1.0)), ("MCCB 3P 200A 35kA", "NXM-250S/3300", Some(1.0))], &bh);
    assert_eq!(kq[0].muc, "kiem");
    assert!(kq[0].ghi_chu.iter().any(|g| g.contains("bài học ghi nhớ")), "{:?}", kq[0].ghi_chu);
    assert_eq!((kq[1].muc.as_str(), kq[1].nguon.as_str()), ("chac", "bai_hoc"));
}

#[test]
fn test_ghi_nho_theo_ten_van_tin() {
    let c = ca();
    let bh = c.bh_them(&[json!({"kind": "ghi_nho", "khoa": "MCCB 3P 175A 30kA", "gia_tri": c.id_("MK1-250L 3P 200A")})]);
    let k = &c.chay_voi(&[("MCCB 3P 175A 30kA", "", Some(1.0))], &bh)[0];
    assert_eq!((k.muc.as_str(), k.sku_id), ("chac", Some(c.id_("MK1-250L 3P 200A"))));
}

// --- golden Python ----------------------------------------------------------------------------------

fn golden() -> Value {
    serde_json::from_str(&std::fs::read_to_string(
        Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/bom_khop/golden.json")).unwrap()).unwrap()
}

fn loi<T>(r: Result<T, productplanner::py::PyLoi>, f: impl Fn(T) -> Value) -> Value {
    match r {
        Ok(x) => f(x),
        Err(e) => json!(e.to_string()),
    }
}

/// khop_bom + tach + ung_vien của bản Python trên 4 lượt (424 dòng): bài nạp sẵn, thêm bài
/// (ghi_nho / dong_nghia / mac_dinh / giai_ma), bài hỏng (dòng "Lỗi khi khớp" đúng câu), tắt
/// bài đồng nghĩa.
#[test]
fn khop_khop_python() {
    let c = ca();
    let g = golden();
    let mut sai = Vec::new();
    for lc in g["chay"].as_array().unwrap() {
        let ten = lc["ten"].as_str().unwrap();
        let mut ds = c.ds();
        let tat: Vec<&str> = lc["tat"].as_array().unwrap().iter().map(|x| x.as_str().unwrap()).collect();
        for b in &mut ds {
            if b["kind"] == "dong_nghia" && b["khoa"].as_str().is_some_and(|k| tat.contains(&k)) {
                b.insert("status".into(), json!("tat"));
            }
        }
        for b in lc["bai_them"].as_array().unwrap() {
            let mut b = b.as_object().unwrap().clone();
            b.insert("status".into(), json!("da_duyet"));
            ds.push(b);
        }
        let bh = BaiHoc::tu_ds(&ds).unwrap();
        let dong: Vec<(String, String, Value, bool)> = lc["dong"].as_array().unwrap().iter().map(|d| {
            (d[0].as_str().unwrap().to_string(), d[1].as_str().unwrap().to_string(), d[2].clone(), d[3].as_bool().unwrap())
        }).collect();
        let mut dv: Vec<DongVao> = dong.iter().enumerate().map(|(i, (t, m, sl, n))| DongVao {
            stt: i as i64 + 1, ten: t.clone(), ma: m.clone(), hang: String::new(), dvt: String::new(),
            sl: sl.as_f64().unwrap_or(1.0), co_sl: !sl.is_null(), nhom: *n,
        }).collect();
        for (i, (t, m, _, _)) in dong.iter().enumerate() {
            let ts = loi(khop::tach(t, m, &bh), |mut r| {
                if let Some(Value::Array(md)) = r.get_mut("_md") {
                    md.sort_by(|a, b| a.as_str().cmp(&b.as_str()));
                }
                Value::Object(r)
            });
            if ts != lc["tach"][i] {
                sai.push(format!("[{ten}] tach({t:?}, {m:?}):\n  rs={ts}\n  py={}", lc["tach"][i]));
            }
            let uv = loi(khop::tach(t, m, &bh).and_then(|r| ung_vien::ung_vien(&r, &c.dm, ung_vien::GIOI_HAN)), |v| json!(v));
            if uv != lc["ung_vien"][i] {
                sai.push(format!("[{ten}] ung_vien({t:?}):\n  rs={uv}\n  py={}", lc["ung_vien"][i]));
            }
        }
        let kq = khop::khop_bom(&mut dv, &c.dm, &bh);
        for (i, k) in kq.iter().enumerate() {
            if k.to_json() != lc["kq"][i] {
                sai.push(format!("[{ten}] khop dòng {} {:?}:\n  rs={}\n  py={}", i + 1, dong[i].0, k.to_json(), lc["kq"][i]));
            }
        }
        let nhom: Vec<bool> = dv.iter().map(|d| d.nhom).collect();
        if json!(nhom) != lc["nhom"] {
            sai.push(format!("[{ten}] nhom sau khớp: rs={nhom:?} py={}", lc["nhom"]));
        }
    }
    assert!(sai.is_empty(), "{} khác:\n{}", sai.len(), sai.iter().take(25).cloned().collect::<Vec<_>>().join("\n"));
}

/// tim_ma (công cụ MCP) của bản Python: loại, từ khoá, thông số, chỉ còn tồn, n, và lỗi
/// thông số sai kiểu.
#[test]
fn tim_ma_khop_python() {
    let c = ca();
    let mut sai = Vec::new();
    for x in golden()["tim_ma"].as_array().unwrap() {
        let a = &x["args"];
        let n = a.get("n").and_then(Value::as_u64).unwrap_or(ung_vien::GIOI_HAN as u64) as usize;
        let rs = loi(ung_vien::tim_ma(&c.dm, a.get("loai").unwrap_or(&Value::Null), a.get("tu_khoa").unwrap_or(&Value::Null),
                                      a.get("thong_so").unwrap_or(&Value::Null),
                                      a.get("chi_con_ton").is_some_and(|v| v == true), n), Value::Array);
        if rs != x["kq"] {
            sai.push(format!("tim_ma({a}):\n  rs={rs}\n  py={}", x["kq"]));
        }
    }
    assert!(sai.is_empty(), "{} khác:\n{}", sai.len(), sai.join("\n"));
}
