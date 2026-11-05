//! Chấm: chọn dòng gửi Claude, kiểm kết quả Claude trả, chia lô, điểm (danh mục mockup) — port
//! tests/test_bom_cham.py, các ca chấm của tests/test_bom_review.py, và golden xuất từ Python
//! (rust/parity/gen/tao_golden_cham.py): lời nhắn gửi Claude trùng từng byte, kết quả áp câu trả
//! lời (kể cả câu trả lời sai kiểu / lỗi Python ném), kịch bản nhiều lô, kiem_bai_hoc, điểm.
mod common;

use std::collections::{BTreeSet, HashMap};
use std::path::Path;

use common::bom::{dong, mo_db_danh_muc};
use productplanner::bom::cham::{self, KetQuaCham};
use productplanner::bom::claude::{ClaudeLoi, LoiChay};
use productplanner::bom::doc::{self, DongVao};
use productplanner::bom::kho;
use productplanner::bom::khop::{self, BaiHoc, DanhMuc, KetQua};
use productplanner::py::{self, PyLoi};
use rusqlite::Connection;
use serde_json::{Map, Value, json};
use sha2::{Digest, Sha256};

type Dong<'a> = (&'a str, &'a str, Option<f64>);

const BOM: [Dong; 5] = [("MCB 3P 20A 6kA", "", Some(16.0)),                     // 1 chac
                        ("MCCB 3P 175A 30kA", "", Some(2.0)),                   // 2 kiem (chỉnh dòng)
                        ("Contactor 3P 25A", "", Some(4.0)),                    // 3 kiem (mặc định)
                        ("Công tơ 3P", "", Some(1.0)),                          // 4 khong
                        ("MCCB 3P 100A 25kA", "NXM-125S/3300 100A", Some(3.0))]; // 5 chac

struct Ca {
    _t: tempfile::TempDir,
    conn: Connection,
    dm: DanhMuc,
    ds: Vec<Map<String, Value>>,
}

fn ca() -> Ca {
    let t = tempfile::tempdir().unwrap();
    let conn = mo_db_danh_muc(t.path(), None);
    let dm = DanhMuc::tu_db(&conn).unwrap();
    let ds = kho::danh_sach(&conn, Some("da_duyet")).unwrap();
    Ca { _t: t, conn, dm, ds }
}

impl Ca {
    /// Bài đã duyệt + bài thêm (status da_duyet) — `bh_them` của test Python.
    fn bh(&self, them: &[Value]) -> BaiHoc {
        let mut ds = self.ds.clone();
        for b in them {
            let mut b = b.as_object().unwrap().clone();
            b.insert("status".into(), json!("da_duyet"));
            ds.push(b);
        }
        BaiHoc::tu_ds(&ds).unwrap()
    }

    fn khop(&self, items: &[Dong]) -> (Vec<DongVao>, Vec<KetQua>) {
        let mut d = dong(items);
        let kq = khop::khop_bom(&mut d, &self.dm, &self.bh(&[]));
        (d, kq)
    }

    fn id_(&self, model: &str) -> i64 {
        self.dm.ds.iter().find(|p| p.model == model).unwrap().sku_id
    }

    /// `ap_dung(kq, tra, set(gui), dm, loai_dong)`.
    fn ap(&self, kq: &[KetQua], tra: Value, gui: &[i64], loai_dong: Option<&HashMap<i64, Value>>) -> KetQuaCham {
        cham::ap_dung(kq, &tra, &gui.iter().copied().collect(), &self.dm, loai_dong).unwrap()
    }
}

/// `ChamCase`: danh mục mẫu + BOM 5 dòng đã khớp.
struct ChamCase {
    c: Ca,
    dong: Vec<DongVao>,
    kq: Vec<KetQua>,
}

fn cham_case() -> ChamCase {
    let c = ca();
    let (dong, kq) = c.khop(&BOM);
    ChamCase { c, dong, kq }
}

impl ChamCase {
    fn ap(&self, tra: Value) -> KetQuaCham {
        self.c.ap(&self.kq, tra, &[2, 3, 4], None)
    }
}

fn khong_goi(_: &str) -> Result<Value, LoiChay> {
    panic!("không được gọi Claude")
}

// --- TestChonDong ------------------------------------------------------------------------------------

#[test]
fn test_can_cham_chi_dong_chua_chac() {
    let t = cham_case();
    assert_eq!(cham::can_cham(&t.kq, false), [2, 3, 4]);
}

#[test]
fn test_can_cham_toan_bo_tru_dong_nhom() {
    let mut t = cham_case();
    t.kq.push(KetQua { trang_thai: "Nhóm".into(), muc: "chac".into(), ..KetQua::moi(6) });
    assert_eq!(cham::can_cham(&t.kq, true), [1, 2, 3, 4, 5]);
}

#[test]
fn test_loi_nhan() {
    let t = cham_case();
    let j: Value = serde_json::from_str(&cham::loi_nhan(&t.dong, &t.kq, &[2, 3], &t.c.dm, &t.c.bh(&[])).unwrap()).unwrap();
    let stt = |k: &str| j[k].as_array().unwrap().iter().map(|x| x["stt"].as_i64().unwrap()).collect::<Vec<_>>();
    assert_eq!(stt("bom"), [1, 2, 3, 4, 5]);
    assert_eq!(stt("can_cham"), [2, 3]);
    let c2 = &j["can_cham"][0];
    assert_eq!(c2["ma_script"], "MK1E-250M 3P 250A [100-250]");
    assert_eq!(c2["ung_vien"][0]["model"], c2["ma_script"]); // mã script luôn đứng đầu
    assert!(c2["ung_vien"].as_array().unwrap().len() <= 20);
    assert!(!c2["ghi_chu"].as_array().unwrap().is_empty());
}

// --- TestApDung --------------------------------------------------------------------------------------

#[test]
fn test_doi_ma_hop_le() {
    let t = cham_case();
    let moi = t.c.id_("MK1-250L 3P 200A");
    let kc = t.ap(json!({"dong": [{"stt": 2, "ket_luan": "doi", "sku_id": moi, "ly_do": "khách muốn cố định"},
                                  {"stt": 3, "ket_luan": "giu", "ly_do": "ok"},
                                  {"stt": 4, "ket_luan": "khong_co", "ly_do": "không bán công tơ"}]}));
    let k2 = &kc.kq[1];
    assert_eq!((k2.sku_id, k2.nguon.as_str(), k2.ly_do.as_str()), (Some(moi), "claude_sua", "khách muốn cố định"));
    // Điểm tính trên dòng script CÓ mã đã gửi (2, 3); dòng 4 (công tơ) không có mã.
    assert_eq!((kc.giu, kc.tong_cham), (1, 2));
}

#[test]
fn test_ma_khong_co_bi_bo() {
    let t = cham_case();
    let cu = t.kq[1].sku_id;
    let kc = t.ap(json!({"dong": [{"stt": 2, "ket_luan": "doi", "sku_id": 999999, "ly_do": "x"}]}));
    assert_eq!(kc.kq[1].sku_id, cu);
    assert!(kc.kq[1].ghi_chu.contains(&"Claude đề xuất mã không có (999999)".to_string()));
}

#[test]
fn test_ma_khong_phai_tengen_bi_bo() {
    let t = cham_case();
    let sz: i64 = t.c.conn.query_row("SELECT sku_id FROM products WHERE brand='Shizuma'", [], |r| r.get(0)).unwrap();
    let cu = t.kq[1].sku_id;
    let kc = t.ap(json!({"dong": [{"stt": 2, "ket_luan": "doi", "sku_id": sz, "ly_do": "x"}]}));
    assert_eq!(kc.kq[1].sku_id, cu);
    assert!(kc.kq[1].ghi_chu.contains(&format!("Claude đề xuất mã không có ({sz})")));
}

#[test]
fn test_dong_khong_tra_loi() {
    let t = cham_case();
    let kc = t.ap(json!({"dong": [{"stt": 2, "ket_luan": "giu", "ly_do": "ok"}]}));
    assert!(kc.kq[2].ghi_chu.contains(&"Claude không chấm".to_string()));
    // Dòng có mã không được trả lời vẫn nằm trong mẫu số (2 và 3) — bỏ qua không làm điểm đẹp lên.
    assert_eq!(kc.tong_cham, 2);
}

#[test]
fn test_stt_la_bi_bo_qua() {
    let t = cham_case();
    let kc = t.ap(json!({"dong": [{"stt": 1, "ket_luan": "doi", "sku_id": t.c.id_("MB1-63 1P C20"), "ly_do": "x"}]}));
    assert_eq!(kc.kq[0].sku_id, t.kq[0].sku_id);
    assert!(!kc.loi.is_empty());
}

#[test]
fn test_doi_sang_loai_khac_thi_ghi_chu_va_kiem() {
    let t = cham_case();
    let mcb = t.c.id_("MB1-125H 3P C100");
    let kc = t.ap(json!({"dong": [{"stt": 2, "ket_luan": "doi", "sku_id": mcb, "ly_do": "x"}]}));
    assert_eq!(kc.kq[1].sku_id, Some(mcb));
    assert!(kc.kq[1].ghi_chu.contains(&"Claude đổi sang loại khác (MCB)".to_string()));
    assert_eq!(kc.kq[1].muc, "kiem");
}

#[test]
fn test_them_dong_sau_stt() {
    let t = cham_case();
    let den = t.c.id_("MD-22 AC220V Yellow");
    let kc = t.ap(json!({"dong": [], "them": [{"sau_stt": 3, "sku_id": den, "sl": 2, "ly_do": "thiếu đèn"},
                                               {"sau_stt": 3, "sku_id": den, "sl": 0, "ly_do": "sl 0"},
                                               {"sau_stt": 77, "sku_id": den, "sl": 1, "ly_do": "stt lạ"}]}));
    assert_eq!(kc.them.len(), 1);
    let (sau, k, sl) = &kc.them[0];
    assert_eq!((*sau, k.sku_id, k.nguon.as_str(), sl), (3, Some(den), "claude_them", &json!(2)));
    assert_eq!(kc.loi.len(), 2);
}

#[test]
fn test_bai_hoc_regex_hong_bi_loai() {
    let t = cham_case();
    let kc = t.ap(json!({"dong": [], "bai_hoc": [
        {"loai": "giai_ma", "khoa": "^NXM-(", "gia_tri": {"loai": "MCCB"}, "ly_do": "x", "bang_chung": [2]},
        {"loai": "mac_dinh", "khoa": "SPD.cuc", "gia_tri": "4P", "ly_do": "tủ 4 dây", "bang_chung": [4]},
        {"loai": "phep_mau", "khoa": "x", "gia_tri": 1, "ly_do": "x", "bang_chung": []}]}));
    let bai: Vec<(Value, Value, Value)> = kc.bai_hoc.iter().map(|b| (b["kind"].clone(), b["khoa"].clone(), b["gia_tri"].clone())).collect();
    assert_eq!(bai, [(json!("mac_dinh"), json!("SPD.cuc"), json!("4P"))]);
    assert_eq!(kc.loi.len(), 2);
}

// --- TestLo ------------------------------------------------------------------------------------------

#[test]
fn test_bom_dai_chia_lo() {
    let t = cham_case();
    let items = vec![("MCCB 3P 175A 30kA", "", Some(1.0)); 130];
    let mut ds = dong(&items);
    let kq = khop::khop_bom(&mut ds, &t.c.dm, &t.c.bh(&[]));
    let moi = t.c.id_("MK1-250L 3P 200A");
    let mut goi = Vec::new();
    let mut gia = |prompt: &str| -> Result<Value, LoiChay> {
        let j: Value = serde_json::from_str(prompt).unwrap();
        let can = j["can_cham"].as_array().unwrap();
        goi.push(can.len());
        if goi.len() == 2 {
            return Err(PyLoi::new("RuntimeError", "quá giờ").into());
        }
        Ok(json!({"dong": can.iter().map(|c| json!({"stt": c["stt"], "ket_luan": "doi", "sku_id": moi, "ly_do": "x"}))
                      .collect::<Vec<_>>()}))
    };
    let kc = cham::cham(&ds, &kq, &t.c.dm, &t.c.bh(&[]), false, &mut gia).unwrap();
    assert_eq!(goi, [60, 60, 10]);
    assert_eq!(kc.kq.iter().filter(|k| k.sku_id == Some(moi)).count(), 70);
    assert!(kc.kq[60..120].iter().all(|k| k.sku_id == kq[0].sku_id));
    assert_eq!(kc.loi.len(), 1);
    assert!(kc.loi[0].contains("quá giờ"));
}

#[test]
fn test_huy_khong_bi_nuot() {
    let t = cham_case();
    let mut gia = |_: &str| -> Result<Value, LoiChay> { Err(ClaudeLoi { ma: "huy", chu: "đã huỷ".into() }.into()) };
    let r = cham::cham(&t.dong, &t.kq, &t.c.dm, &t.c.bh(&[]), true, &mut gia);
    assert!(matches!(r, Err(LoiChay::Claude(ClaudeLoi { ma: "huy", .. }))), "{r:?}");
}

#[test]
fn test_diem() {
    let kc = KetQuaCham { giu: 8, tong_cham: 10, ..Default::default() };
    assert_eq!(cham::diem(&kc), Some(80));
    assert_eq!(cham::diem(&KetQuaCham::default()), None);
}

// --- test_bom_review.py: các ca chấm -----------------------------------------------------------------

#[test]
fn test_dong_nhom_bi_doi_thi_vao_can_cham() {
    let c = ca();
    let mut ds = doc::doc_chu("ĐÈN BÁO PHA");
    let kq = khop::khop_bom(&mut ds, &c.dm, &c.bh(&[]));
    assert_eq!(cham::can_cham(&kq, true), [1]);
}

#[test]
fn test_gia_tri_sai_kieu_bi_loai_khi_claude_de_xuat() {
    let c = ca();
    let (_, kq) = c.khop(&[("MCB 3P 20A 6kA", "", Some(1.0))]);
    let b = |loai: &str, khoa: &str, gt: Value| json!({"loai": loai, "khoa": khoa, "gia_tri": gt, "ly_do": "", "bang_chung": []});
    let kc = c.ap(&kq, json!({"dong": [], "bai_hoc": [
        b("giai_ma", r"^X(\d+)", json!({"loai": "$x"})),
        b("giai_ma", r"^X(\d+)", json!({"a": "$2"})),
        b("giai_ma", r"^X(\d+)", json!({"la": 1})),
        b("mac_dinh", "MCCB.a", json!("abc")),
        b("mac_dinh", "MCCB.cuc", json!(3)),
        b("mac_dinh", "SPD.cuc", json!("3P+N")),
        b("giai_ma", r"^X(\d+)", json!({"a": "$1", "loai": "MCB"}))]}), &[], None);
    assert_eq!(kc.bai_hoc.iter().map(|b| b["khoa"].as_str().unwrap()).collect::<Vec<_>>(), ["SPD.cuc", r"^X(\d+)"]);
    assert_eq!(kc.loi.len(), 5);
}

/// `TestClaudeDoi.setUp`.
fn claude_doi() -> (Ca, Vec<DongVao>, Vec<KetQua>) {
    let c = ca();
    let (d, kq) = c.khop(&[("Công tơ 3P", "", Some(1.0)), ("Contactor 3P 25A", "", Some(4.0)),
                           ("MCCB 3P 175A 30kA", "", Some(2.0))]);
    (c, d, kq)
}

#[test]
fn test_doi_khi_khong_co_ma_ma_khac_loai() {
    let (c, _, kq) = claude_doi();
    let mcb = c.id_("MB1-63 3P C20");
    let ld = HashMap::from([(1, json!("Công tơ"))]);
    let kc = c.ap(&kq, json!({"dong": [{"stt": 1, "ket_luan": "doi", "sku_id": mcb, "ly_do": "x"}]}), &[1], Some(&ld));
    let k = &kc.kq[0];
    assert_eq!((k.sku_id, k.muc.as_str(), k.trang_thai.as_str()), (Some(mcb), "kiem", "Claude đổi"));
    assert!(k.ghi_chu.contains(&"Claude đổi sang loại khác (MCB)".to_string()));
}

#[test]
fn test_doi_cung_loai_thi_trang_thai_claude_doi() {
    let (c, _, kq) = claude_doi();
    let moi = c.id_("MK1-250L 3P 200A");
    let ld = HashMap::from([(3, json!("MCCB"))]);
    let kc = c.ap(&kq, json!({"dong": [{"stt": 3, "ket_luan": "doi", "sku_id": moi, "ly_do": "x"}]}), &[3], Some(&ld));
    assert_eq!((kc.kq[2].muc.as_str(), kc.kq[2].trang_thai.as_str()), ("chac", "Claude đổi"));
}

#[test]
fn test_giu_dong_co_gia_dinh_khong_ghi_van_kiem() {
    let (c, _, kq) = claude_doi();
    assert!(kq[1].ghi_chu.iter().any(|g| g.contains("không ghi")));
    let kc = c.ap(&kq, json!({"dong": [{"stt": 2, "ket_luan": "giu", "ly_do": "ok"}]}), &[2], None);
    assert_eq!(kc.kq[1].muc, "kiem");
}

#[test]
fn test_cham_tinh_loai_dong_cho_ap_dung() {
    let (c, d, kq) = claude_doi();
    let mcb = c.id_("MB1-63 3P C20");
    let mut gia = |_: &str| -> Result<Value, LoiChay> {
        Ok(json!({"dong": [{"stt": 1, "ket_luan": "doi", "sku_id": mcb, "ly_do": "x"}], "them": [], "bai_hoc": []}))
    };
    let kc = cham::cham(&d, &kq, &c.dm, &c.bh(&[]), false, &mut gia).unwrap();
    assert_eq!(kc.kq[0].muc, "kiem");
}

/// `TestDiem.setUp`.
fn diem_case() -> (Ca, Vec<DongVao>, Vec<KetQua>) {
    let c = ca();
    let (d, kq) = c.khop(&[("MCB 3P 20A 6kA", "", Some(1.0)), ("Contactor 3P 25A", "", Some(4.0)),
                           ("Công tơ 3P", "", Some(1.0))]);
    (c, d, kq)
}

#[test]
fn test_giu_dong_khong_ma_khong_tinh_va_dong_khong_tra_loi_van_tinh() {
    let (c, _, kq) = diem_case();
    let kc = c.ap(&kq, json!({"dong": [{"stt": 1, "ket_luan": "giu", "ly_do": ""}, {"stt": 3, "ket_luan": "giu", "ly_do": ""}]}),
                  &[1, 2, 3], None);
    assert_eq!((kc.giu, kc.tong_cham), (1, 2));
    assert_eq!(cham::diem(&kc), Some(50));
}

#[test]
fn test_lo_loi_thi_khong_co_diem() {
    let (c, d, kq) = diem_case();
    let mut hong = |_: &str| -> Result<Value, LoiChay> { Err(PyLoi::new("RuntimeError", "hết hạn mức").into()) };
    let kc = cham::cham(&d, &kq, &c.dm, &c.bh(&[]), true, &mut hong).unwrap();
    assert_eq!(kc.lo_loi, 1);
    assert_eq!(cham::diem(&kc), None);
}

// --- golden Python ----------------------------------------------------------------------------------

fn golden() -> Value {
    let p = Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/bom_cham/golden.json");
    serde_json::from_str(&std::fs::read_to_string(p).unwrap()).unwrap()
}

/// (dòng đọc bằng doc_chu, kq của khop_bom, bài học) — `Ca.dung` của bộ sinh golden.
fn dung(c: &Ca, g: &Value, bom: &str, bai: &Value) -> (Vec<DongVao>, Vec<KetQua>, BaiHoc) {
    let bh = c.bh(bai.as_array().map_or(&[][..], Vec::as_slice));
    let mut d = doc::doc_chu(g["bom"][bom].as_str().unwrap());
    let kq = khop::khop_bom(&mut d, &c.dm, &bh);
    (d, kq, bh)
}

fn kc_json(kc: &KetQuaCham) -> String {
    py::json_dumps(&json!({
        "kq": kc.kq.iter().map(KetQua::to_json).collect::<Vec<_>>(),
        "them": kc.them.iter().map(|(s, k, sl)| json!([s, k.to_json(), sl])).collect::<Vec<_>>(),
        "bai_hoc": kc.bai_hoc, "nhan_xet": kc.nhan_xet, "loi": kc.loi, "giu": kc.giu, "tong_cham": kc.tong_cham,
        "lo_loi": kc.lo_loi}))
}

fn ten_loi(e: &LoiChay) -> String {
    match e {
        LoiChay::Py(p) => format!("{}: {}", p.kieu, p.cau),
        LoiChay::Claude(c) => format!("ClaudeLoi({}): {}", c.ma, c.chu),
    }
}

fn int_ds(v: &Value) -> Vec<i64> {
    v.as_array().unwrap().iter().map(|x| x.as_i64().unwrap()).collect()
}

/// Lời nhắn gửi Claude cho 6 lô dựng sẵn (BOM thường / có nhóm / có tiêu đề + hãng + SL lẻ +
/// thiếu SL / bài học thêm) trùng từng byte với Python; lô có bài học hỏng → cùng lỗi.
#[test]
fn loi_nhan_giong_python() {
    let (c, g) = (ca(), golden());
    let ds = g["loi_nhan"].as_array().unwrap();
    assert_eq!(ds.len(), 7);
    for (i, x) in ds.iter().enumerate() {
        let (d, kq, bh) = dung(&c, &g, x["bom"].as_str().unwrap(), &x["bai"]);
        let r = cham::loi_nhan(&d, &kq, &int_ds(&x["stt_lo"]), &c.dm, &bh);
        match (&r, x.get("ra")) {
            (Ok(s), Some(py)) => assert_eq!(s, py.as_str().unwrap(), "lô {i}"),
            (Err(e), None) => assert_eq!(format!("{}: {}", e.kieu, e.cau), x["loi"].as_str().unwrap(), "lô {i}"),
            _ => panic!("lô {i}: Rust {r:?}, Python {x}"),
        }
    }
}

/// `ap_dung` trên 47 câu trả lời của Claude: kết quả (JSON) hoặc lỗi Python ném giống hệt.
#[test]
fn ap_dung_giong_python() {
    let (c, g) = (ca(), golden());
    let ds = g["ap_dung"].as_array().unwrap();
    assert_eq!(ds.len(), 47);
    for (i, x) in ds.iter().enumerate() {
        let (_, kq, _) = dung(&c, &g, x["bom"].as_str().unwrap(), &Value::Null);
        let gui: BTreeSet<i64> = int_ds(&x["gui"]).into_iter().collect();
        let ld: Option<HashMap<i64, Value>> =
            x["loai_dong"].as_object().map(|m| m.iter().map(|(k, v)| (k.parse().unwrap(), v.clone())).collect());
        let r = cham::ap_dung(&kq, &x["tra_loi"], &gui, &c.dm, ld.as_ref());
        match (&r, x.get("ra")) {
            (Ok(kc), Some(py)) => assert_eq!(kc_json(kc), py.as_str().unwrap(), "ca {i}: {}", x["tra_loi"]),
            (Err(e), None) => assert_eq!(format!("{}: {}", e.kieu, e.cau), x["loi"].as_str().unwrap(), "ca {i}"),
            _ => panic!("ca {i}: Rust {r:?}, Python {x}"),
        }
    }
}

/// Claude giả theo kịch bản: trả lời / ném lỗi Python / ném ClaudeLoi; ghi độ dài + sha256 lời
/// nhắn từng lô.
fn gia<'a>(tra: &'a [Value], prompt: &'a mut Vec<Value>) -> impl FnMut(&str) -> Result<Value, LoiChay> + 'a {
    let mut i = 0;
    move |p: &str| {
        prompt.push(json!({"len": p.chars().count(), "sha256": Sha256::digest(p.as_bytes()).iter().map(|b| format!("{b:02x}")).collect::<String>()}));
        let r = &tra[i];
        i += 1;
        if let Some(ma) = r.get("claude") {
            let ma = match ma.as_str().unwrap() {
                "huy" => "huy",
                "het_gio" => "het_gio",
                "sai_khuon" => "sai_khuon",
                khac => panic!("mã lạ {khac}"),
            };
            return Err(ClaudeLoi { ma, chu: r["cau"].as_str().unwrap().into() }.into());
        }
        if let Some(k) = r.get("loi") {
            let k = match k.as_str().unwrap() {
                "RuntimeError" => "RuntimeError",
                "OSError" => "OSError",
                khac => panic!("lỗi lạ {khac}"),
            };
            return Err(PyLoi::new(k, r["cau"].as_str().unwrap()).into());
        }
        Ok(r["ok"].clone())
    }
}

/// `cham` theo 14 kịch bản (1–2 lô, lô lỗi Python / ClaudeLoi, huỷ, bài học hỏng, lỗi khi áp):
/// lời nhắn từng lô (sha256 — lô 2 thấy mã lô 1 đã đổi), KetQuaCham, điểm, lỗi ném.
#[test]
fn cham_giong_python() {
    let (c, g) = (ca(), golden());
    let ds = g["cham"].as_array().unwrap();
    assert_eq!(ds.len(), 14);
    for (i, x) in ds.iter().enumerate() {
        let (d, kq, bh) = dung(&c, &g, x["bom"].as_str().unwrap(), &x["bai"]);
        let mut prompt = Vec::new();
        let r = cham::cham(&d, &kq, &c.dm, &bh, x["toan_bo"].as_bool().unwrap(),
                           &mut gia(x["tra"].as_array().unwrap(), &mut prompt));
        match (&r, x.get("ra")) {
            (Ok(kc), Some(py)) => {
                assert_eq!(kc_json(kc), py.as_str().unwrap(), "kịch bản {i}");
                assert_eq!(json!(cham::diem(kc)), x["diem"], "kịch bản {i}");
            }
            (Err(e), None) => assert_eq!(ten_loi(e), x["loi"].as_str().unwrap(), "kịch bản {i}"),
            _ => panic!("kịch bản {i}: Rust {r:?}, Python {x}"),
        }
        assert_eq!(Value::Array(prompt), x["prompt"], "kịch bản {i}");
    }
}

#[test]
fn kiem_bai_hoc_giong_python() {
    let (c, g) = (ca(), golden());
    for (i, x) in g["kiem"].as_array().unwrap().iter().enumerate() {
        match (cham::kiem_bai_hoc(&x["b"], &c.dm), x.get("ra")) {
            (Ok(r), Some(py)) => assert_eq!(&json!(r), py, "ca {i}"),
            (Err(e), None) => assert_eq!(format!("{}: {}", e.kieu, e.cau), x["loi"].as_str().unwrap(), "ca {i}"),
            (r, _) => panic!("ca {i}: Rust {r:?}, Python {x}"),
        }
    }
}

/// `round(giu / tong * 100)` của Python (hoà về chẵn trên số thực: 1/8 → 12, 3/8 → 38).
#[test]
fn diem_giong_python() {
    for x in golden()["diem"].as_array().unwrap() {
        let n = |i: usize| x[i].as_u64().unwrap() as usize;
        let kc = KetQuaCham { giu: n(0), tong_cham: n(1), lo_loi: n(2), ..Default::default() };
        assert_eq!(json!(cham::diem(&kc)), x[3], "{x}");
    }
}

/// Lỗi khi dựng lời nhắn (bài học hỏng) là lỗi của lô: không gọi Claude, dòng giữ nguyên.
#[test]
fn loi_dung_loi_nhan_la_lo_loi() {
    let c = ca();
    let bh = c.bh(&[json!({"kind": "mac_dinh", "khoa": "MCCB.a", "gia_tri": "abc"})]);
    let mut d = dong(&[("MCCB 3P 25kA", "", Some(1.0))]);
    let kq = khop::khop_bom(&mut d, &c.dm, &bh);
    let kc = cham::cham(&d, &kq, &c.dm, &bh, true, &mut khong_goi).unwrap();
    assert_eq!((kc.lo_loi, kc.kq.clone()), (1, kq));
    assert!(kc.loi[0].starts_with("Lô 1 (1 dòng) không chấm được: "), "{:?}", kc.loi);
}
