//! `search` — port tests/test_search.py, test_sap_xep.py, phần gọi thẳng module của
//! test_tra_nhieu_ma.py (route → tests/api.rs) + golden do bản Python sinh trên DB clone
//! từ master_mau.xlsx (parity/gen/tao_golden_tra.py).
mod common;

use std::collections::HashSet;
use std::path::Path;

use common::mau_excel::{Dong, Wb, chu, make_workbook, sku_hang, so};
use productplanner::clone::{self, CloneOpts};
use productplanner::db;
use productplanner::he_thong::HeThongThat;
use productplanner::search;
use rusqlite::Connection;
use serde_json::{Map, Value, json};

type Dict = Map<String, Value>;

struct Ca {
    _t: tempfile::TempDir,
    xlsx: std::path::PathBuf,
    conn: Connection,
}

impl Ca {
    fn moi(rows: &[Dong]) -> Ca {
        let t = tempfile::tempdir().unwrap();
        let ca = Ca { xlsx: t.path().join("master.xlsx"), conn: db::open_db(Path::new(":memory:")).unwrap(), _t: t };
        ca.clone(rows);
        ca
    }

    fn clone(&self, rows: &[Dong]) {
        make_workbook(&self.xlsx, rows, &Wb::default());
        clone::run(&self.conn, &HeThongThat, &CloneOpts { source_path: Some(self.xlsx.clone()), trigger: "test".into(),
                                                          ..Default::default() }).unwrap();
    }

    fn tim(&self, query: &str, filters: Value, limit: i64, offset: i64, order: Value, direction: Value) -> Dict {
        search::search(&self.conn, query, filters.as_object().unwrap(), limit, &json!(offset), &order, &direction).unwrap()
    }

    fn tim_q(&self, query: &str) -> Dict {
        self.tim(query, json!({}), 100, 0, json!("model"), json!("asc"))
    }

    fn tim_loc(&self, filters: Value) -> Dict {
        self.tim("", filters, 100, 0, json!("model"), json!("asc"))
    }
}

fn models(r: &Dict) -> Vec<String> {
    let mut v: Vec<String> = r["items"].as_array().unwrap().iter().map(|i| i["model"].as_str().unwrap().to_string()).collect();
    v.sort();
    v
}

fn thu_tu(r: &Dict) -> Vec<String> {
    r["items"].as_array().unwrap().iter().map(|i| i["model"].as_str().unwrap().to_string()).collect()
}

// --- test_search.py :: SearchCase -----------------------------------------------

fn ca_search() -> Ca {
    Ca::moi(&[
        sku_hang("TGM1NE-160L", "Tengen", &[("Mô tả", chu("Aptomat khối 160A")), ("Giá List", so(1000.0))]),
        sku_hang("MV820G1-2S0.4B", "Megmeet", &[("Mô tả", chu("Biến tần 220V"))]),
        sku_hang("SZB022-UP1G220", "Shizuma", &[("Mô tả", chu("Đèn báo xanh"))]),
    ])
}

#[test]
fn test_khong_co_tu_khoa_thi_tra_het() {
    assert_eq!(ca_search().tim_q("")["total"], 3);
}

#[test]
fn test_tim_theo_tien_to_ma() {
    assert_eq!(models(&ca_search().tim_q("TGM")), ["TGM1NE-160L"]);
}

#[test]
fn test_tim_theo_mo_ta() {
    assert_eq!(models(&ca_search().tim_q("biến")), ["MV820G1-2S0.4B"]);
}

#[test]
fn test_loc_theo_hang() {
    assert_eq!(models(&ca_search().tim_loc(json!({"brand": "Shizuma"}))), ["SZB022-UP1G220"]);
}

#[test]
fn test_loc_thieu_gia_list() {
    assert_eq!(ca_search().tim_loc(json!({"missing": "list_price"}))["items"].as_array().unwrap().len(), 2);
}

#[test]
fn test_sku_da_roi_khong_bao_gio_hien() {
    let ca = ca_search();
    ca.clone(&[sku_hang("TGM1NE-160L", "Tengen", &[])]);
    assert_eq!(ca.tim_q("")["total"], 1);
    assert_eq!(ca.tim_loc(json!({"presence": "gone"}))["total"], 1);
    assert_eq!(ca.tim_loc(json!({"presence": "all"}))["total"], 1);
    assert_eq!(ca.tim_q("biến")["total"], 0);
}

#[test]
fn test_facets_chi_dem_sku_dang_co() {
    let ca = ca_search();
    ca.clone(&[sku_hang("TGM1NE-160L", "Tengen", &[])]);
    let f = search::facets(&ca.conn).unwrap();
    let brand: Vec<&str> = f["brand"].as_array().unwrap().iter().map(|b| b["value"].as_str().unwrap()).collect();
    assert_eq!(brand, ["Tengen"]);
}

#[test]
fn test_get_sku_da_roi_tra_none() {
    let ca = ca_search();
    ca.clone(&[sku_hang("TGM1NE-160L", "Tengen", &[])]);
    let gone: i64 = ca.conn.query_row("SELECT sku_id FROM products WHERE is_present=0", [], |r| r.get(0)).unwrap();
    assert!(search::get(&ca.conn, &json!(gone)).unwrap().is_none());
    assert!(search::get_by_model(&ca.conn, "MV820G1-2S0.4B").unwrap().is_none());
}

#[test]
fn test_facets_dem_dung() {
    let f = search::facets(&ca_search().conn).unwrap();
    assert_eq!(f["brand"].as_array().unwrap().len(), 3);
}

#[test]
fn test_ky_tu_dac_biet_khong_lam_vo_truy_van() {
    let ca = ca_search();
    for q in ["\"", "*", "AND OR", "^%$#", "MV820G1-2S0.4B"] {
        ca.tim_q(q);
    }
}

#[test]
fn test_lay_theo_ma_bo_qua_khoang_trang() {
    assert!(search::get_by_model(&ca_search().conn, " tgm1ne-160l ").unwrap().is_some());
}

// --- TestDauCauTrongTuKhoa --------------------------------------------------------

fn ca_dau_cau() -> Ca {
    Ca::moi(&[
        sku_hang("TGM1N-1250M/3300 1000A(small volumn)", "Tengen", &[]),
        sku_hang("BH(SDH)-0.66 100 1000/5 Class 0.5", "Tengen", &[]),
        sku_hang("MV820G1-2S0.4B", "Megmeet", &[]),
    ])
}

#[test]
fn test_dan_nguyen_ma_co_ngoac_khong_cach() {
    assert_eq!(models(&ca_dau_cau().tim_q("TGM1N-1250M/3300 1000A(small volumn)")),
               ["TGM1N-1250M/3300 1000A(small volumn)"]);
}

#[test]
fn test_co_hay_khong_co_dau_cach_truoc_ngoac_deu_ra_nhu_nhau() {
    let ca = ca_dau_cau();
    assert_eq!(models(&ca.tim_q("1000A(small volumn)")), models(&ca.tim_q("1000A (small volumn)")));
    assert_eq!(models(&ca.tim_q("1000A(small volumn)")).len(), 1);
}

#[test]
fn test_ma_nhieu_dau_cau_lien_tiep() {
    assert_eq!(models(&ca_dau_cau().tim_q("BH(SDH)-0.66")), ["BH(SDH)-0.66 100 1000/5 Class 0.5"]);
}

#[test]
fn test_fts_query_khong_han_hai_tu_vao_nhau() {
    assert!(!search::fts_query("1000A(small volumn)").contains("1000Asmall"));
}

#[test]
fn test_dau_cau_van_tach_du_nam_giua_hai_chu_so() {
    assert_eq!(models(&ca_dau_cau().tim_q("1000/5")), ["BH(SDH)-0.66 100 1000/5 Class 0.5"]);
}

#[test]
fn test_tu_khoa_toan_dau_cau_khong_lam_vo_truy_van() {
    let ca = ca_dau_cau();
    for q in ["((", "---", "/ . -"] {
        assert!(ca.tim_q(q)["total"].is_i64(), "{q}");
    }
}

// --- test_sap_xep.py :: SapXepCase ------------------------------------------------

fn ca_sap() -> Ca {
    Ca::moi(&[
        sku_hang("BBB-200", "Tengen", &[("FOB", so(50.0))]),
        sku_hang("AAA-100", "Tengen", &[("FOB", so(300.0))]),
        sku_hang("DDD-400", "Megmeet", &[]),
        sku_hang("CCC-300", "Megmeet", &[("FOB", so(120.0))]),
        sku_hang("EEE-500", "Shizuma", &[]),
    ])
}

impl Ca {
    fn order(&self, order: &str, direction: &str) -> Vec<String> {
        thu_tu(&self.tim("", json!({}), 100, 0, json!(order), json!(direction)))
    }
}

#[test]
fn test_mac_dinh_sap_theo_model() {
    assert_eq!(ca_sap().order("model", "asc"), ["AAA-100", "BBB-200", "CCC-300", "DDD-400", "EEE-500"]);
}

#[test]
fn test_model_giam_dan() {
    assert_eq!(ca_sap().order("model", "desc"), ["EEE-500", "DDD-400", "CCC-300", "BBB-200", "AAA-100"]);
}

#[test]
fn test_o_trong_xuong_cuoi_khi_tang_dan() {
    let got = ca_sap().order("fob_usd", "asc");
    assert_eq!(got[..3], ["BBB-200", "CCC-300", "AAA-100"]);
    let mut cuoi = got[3..].to_vec();
    cuoi.sort();
    assert_eq!(cuoi, ["DDD-400", "EEE-500"]);
}

#[test]
fn test_o_trong_van_xuong_cuoi_khi_giam_dan() {
    let got = ca_sap().order("fob_usd", "desc");
    assert_eq!(got[..3], ["AAA-100", "CCC-300", "BBB-200"]);
    let mut cuoi = got[3..].to_vec();
    cuoi.sort();
    assert_eq!(cuoi, ["DDD-400", "EEE-500"]);
}

#[test]
fn test_chuoi_rong_tinh_la_o_trong() {
    let ca = ca_sap();
    ca.conn.execute("UPDATE products SET note='' WHERE model='AAA-100'", []).unwrap();
    ca.conn.execute("UPDATE products SET note='xyz' WHERE model='EEE-500'", []).unwrap();
    assert_eq!(ca.order("note", "asc")[0], "EEE-500");
}

#[test]
fn test_cot_so_sap_theo_gia_tri_khong_theo_chuoi() {
    assert_eq!(ca_sap().order("fob_usd", "asc")[..3], ["BBB-200", "CCC-300", "AAA-100"]);
}

#[test]
fn test_cot_chu_khong_phan_biet_hoa_thuong() {
    let ca = ca_sap();
    ca.conn.execute("UPDATE products SET product_name='zebra' WHERE model='AAA-100'", []).unwrap();
    ca.conn.execute("UPDATE products SET product_name='Apple' WHERE model='BBB-200'", []).unwrap();
    let got = ca.order("product_name", "asc");
    assert_eq!(got[0], "BBB-200");
    assert_eq!(got.last().unwrap(), "AAA-100");
}

#[test]
fn test_phan_trang_khong_lap_khong_sot() {
    let ca = ca_sap();
    let mut seen = Vec::new();
    for off in (0..5).step_by(2) {
        seen.extend(thu_tu(&ca.tim("", json!({}), 2, off, json!("brand"), json!("asc"))));
    }
    assert_eq!(seen.len(), 5);
    assert_eq!(seen.iter().collect::<HashSet<_>>().len(), 5, "có dòng bị lặp giữa các trang");
}

#[test]
fn test_gia_tri_bang_nhau_van_co_thu_tu_xac_dinh() {
    let ca = ca_sap();
    assert_eq!(ca.order("brand", "asc"), ca.order("brand", "asc"));
}

#[test]
fn test_khoa_sap_xep_la_khong_cham_duoc_vao_sql() {
    let ca = ca_sap();
    for bad in [json!("'; DROP TABLE products; --"), json!("model; DELETE FROM products"),
                json!("p.\"model\" UNION SELECT 1"), json!("khong_ton_tai"), json!(""), Value::Null, json!("extra")] {
        let got = ca.tim("", json!({}), 100, 0, bad, json!("asc"));
        assert_eq!(got["total"], 5);
    }
    let n: i64 = ca.conn.query_row("SELECT COUNT(*) FROM products", [], |r| r.get(0)).unwrap();
    assert_eq!(n, 5);
}

#[test]
fn test_chieu_la_roi_ve_tang_dan() {
    let ca = ca_sap();
    for bad in [json!("DESC; DROP TABLE products"), json!("ascending"), json!(""), Value::Null, json!(1)] {
        let got = ca.tim("", json!({}), 100, 0, json!("model"), bad);
        assert_eq!(got["direction"], "asc");
        assert_eq!(thu_tu(&got)[0], "AAA-100");
    }
}

#[test]
fn test_ket_qua_bao_lai_khoa_dang_dung() {
    let got = ca_sap().tim("", json!({}), 100, 0, json!("fob_usd"), json!("desc"));
    assert_eq!(got["order"], "fob_usd");
    assert_eq!(got["direction"], "desc");
}

#[test]
fn test_sap_xep_giu_nguyen_khi_co_bo_loc() {
    let got = thu_tu(&ca_sap().tim("", json!({"brand": "Tengen"}), 100, 0, json!("fob_usd"), json!("desc")));
    assert_eq!(got, ["AAA-100", "BBB-200"]);
}

#[test]
fn test_sap_xep_hoat_dong_cung_tu_khoa_tim_kiem() {
    let got = thu_tu(&ca_sap().tim("thiết bị", json!({}), 100, 0, json!("fob_usd"), json!("asc")));
    assert_eq!(got[0], "BBB-200");
}

// --- test_tra_nhieu_ma.py :: TraNhieuMaCase (phần gọi module) ----------------------

fn ca_tra() -> Ca {
    Ca::moi(&[
        sku_hang("TGM1NE-160L", "Tengen", &[("Giá List", so(4186000.0))]),
        sku_hang("TGM1NE-250L", "Tengen", &[("Giá List", so(6402000.0))]),
        sku_hang("MV520G1-4T0.75B", "Megmeet", &[("Giá List", so(3163000.0))]),
        sku_hang("SZB022-UP1G220", "Shizuma", &[]),
    ])
}

impl Ca {
    fn look(&self, models: &[Value]) -> Dict {
        search::lookup_many(&self.conn, models).unwrap()
    }

    fn look_s(&self, models: &[&str]) -> Dict {
        self.look(&models.iter().map(|m| json!(m)).collect::<Vec<_>>())
    }
}

fn dai(r: &Dict, k: &str) -> usize {
    r[k].as_array().unwrap().len()
}

fn chuoi(v: &Value) -> Vec<&str> {
    v.as_array().unwrap().iter().map(|x| x.as_str().unwrap()).collect()
}

#[test]
fn test_tra_duoc_nhieu_ma_mot_luot() {
    let r = ca_tra().look_s(&["TGM1NE-160L", "MV520G1-4T0.75B"]);
    assert_eq!(dai(&r, "items"), 2);
    assert!(chuoi(&r["missing"]).is_empty());
    assert_eq!(r["asked"], 2);
}

#[test]
fn test_giu_nguyen_thu_tu_nguoi_dung_nhap() {
    let asked = ["MV520G1-4T0.75B", "TGM1NE-250L", "TGM1NE-160L"];
    let r = ca_tra().look_s(&asked);
    let got: Vec<&str> = r["items"].as_array().unwrap().iter().map(|i| i["product"]["model"].as_str().unwrap()).collect();
    assert_eq!(got, asked);
}

#[test]
fn test_giu_nguyen_van_nguoi_dung_go() {
    let r = ca_tra().look_s(&["  tgm1ne-160l  "]);
    assert_eq!(r["items"][0]["input"], "tgm1ne-160l");
    assert_eq!(r["items"][0]["product"]["model"], "TGM1NE-160L");
}

#[test]
fn test_ma_khong_co_duoc_bao_rieng() {
    let r = ca_tra().look_s(&["TGM1NE-160L", "KHONG-TON-TAI", "XYZ-999"]);
    assert_eq!(dai(&r, "items"), 1);
    assert_eq!(chuoi(&r["missing"]), ["KHONG-TON-TAI", "XYZ-999"]);
}

#[test]
fn test_ma_khong_co_giu_nguyen_van_da_go() {
    assert_eq!(chuoi(&ca_tra().look_s(&["  abc 123  "])["missing"]), ["abc 123"]);
}

#[test]
fn test_tat_ca_deu_khong_co() {
    let r = ca_tra().look_s(&["A", "B", "C"]);
    assert_eq!(dai(&r, "items"), 0);
    assert_eq!(dai(&r, "missing"), 3);
}

#[test]
fn test_khop_bat_ke_hoa_thuong_va_khoang_trang() {
    let ca = ca_tra();
    for v in ["tgm1ne-160l", "TGM1NE - 160L", "  TGM1NE-160L\t", "Tgm1Ne-160L"] {
        assert_eq!(dai(&ca.look_s(&[v]), "items"), 1, "{v:?}");
    }
}

#[test]
fn test_bo_qua_dong_trong() {
    let r = ca_tra().look(&[json!(""), json!("  "), json!("TGM1NE-160L"), json!("\t"), Value::Null]);
    assert_eq!(r["asked"], 1);
    assert_eq!(dai(&r, "items"), 1);
}

#[test]
fn test_ma_lap_chi_tra_mot_lan_va_duoc_bao() {
    let r = ca_tra().look_s(&["TGM1NE-160L", "tgm1ne-160l", "TGM1NE-250L"]);
    assert_eq!(dai(&r, "items"), 2);
    assert_eq!(chuoi(&r["duplicates"]), ["tgm1ne-160l"]);
    assert_eq!(r["asked"], 2, "asked phải đếm sau khi bỏ trùng");
}

#[test]
fn test_khong_co_ma_lap_thi_danh_sach_rong() {
    assert_eq!(dai(&ca_tra().look_s(&["TGM1NE-160L"]), "duplicates"), 0);
}

#[test]
fn test_danh_sach_qua_dai_bi_cat_va_duoc_bao() {
    let ds: Vec<Value> = (0..search::MAX_LOOKUP + 30).map(|i| json!(format!("MA-{i}"))).collect();
    let r = ca_tra().look(&ds);
    assert_eq!(r["asked"], search::MAX_LOOKUP as i64);
    assert_eq!(r["overflow"], 30);
}

#[test]
fn test_danh_sach_vua_gioi_han_khong_bao_tran() {
    assert_eq!(ca_tra().look_s(&["TGM1NE-160L"])["overflow"], 0);
}

#[test]
fn test_danh_sach_dai_khong_lam_vo_truy_van() {
    let mut ds: Vec<Value> = (0..450).map(|i| json!(format!("MA-{i}"))).collect();
    ds.push(json!("TGM1NE-160L"));
    let r = ca_tra().look(&ds);
    assert_eq!(dai(&r, "items"), 1);
    assert_eq!(dai(&r, "missing"), 450);
}

#[test]
fn test_danh_sach_rong() {
    // None ở Python = `models or []` — bên gọi (api) đổi thành danh sách rỗng.
    let r = ca_tra().look(&[]);
    assert_eq!(r["asked"], 0);
    assert_eq!(dai(&r, "items"), 0);
    assert_eq!(dai(&r, "missing"), 0);
}

#[test]
fn test_tra_ve_du_truong_cua_san_pham() {
    let r = ca_tra().look_s(&["TGM1NE-160L"]);
    let p = r["items"][0]["product"].as_object().unwrap();
    for k in ["sku_id", "model", "brand", "list_price", "extra"] {
        assert!(p.contains_key(k), "{k}");
    }
}

#[test]
fn test_sku_da_roi_khoi_excel_coi_nhu_khong_tim_thay() {
    let ca = ca_tra();
    ca.clone(&[sku_hang("TGM1NE-160L", "Tengen", &[])]);
    let r = ca.look_s(&["MV520G1-4T0.75B", "TGM1NE-160L"]);
    let input: Vec<&str> = r["items"].as_array().unwrap().iter().map(|i| i["input"].as_str().unwrap()).collect();
    assert_eq!(input, ["TGM1NE-160L"]);
    assert_eq!(chuoi(&r["missing"]), ["MV520G1-4T0.75B"]);
}

#[test]
fn test_ky_tu_dac_biet_khong_lam_vo_truy_van_tra_nhieu() {
    let ca = ca_tra();
    for bad in ["'; DROP TABLE products; --", "\"", "%", "_", "*", "\\"] {
        ca.look_s(&[bad]);
    }
    let n: i64 = ca.conn.query_row("SELECT COUNT(*) FROM products", [], |r| r.get(0)).unwrap();
    assert_eq!(n, 4);
}

#[test]
fn test_khong_ghi_gi_vao_database() {
    let ca = ca_tra();
    let truoc: i64 = ca.conn.query_row("SELECT COUNT(*) FROM products", [], |r| r.get(0)).unwrap();
    ca.look_s(&["TGM1NE-160L", "KHONG-CO"]);
    let sau: i64 = ca.conn.query_row("SELECT COUNT(*) FROM products", [], |r| r.get(0)).unwrap();
    assert_eq!(truoc, sau);
}

// --- Thêm cho bản Rust --------------------------------------------------------------

#[test]
fn lookup_nbsp_nfd() {
    // Dán từ Word/email: NBSP giữa mã, chữ có dấu dạng NFD — normalize_model gỡ cả hai.
    let ca = Ca::moi(&[sku_hang("TGM1NE-160L Đặc biệt", "Tengen", &[])]);
    let nfd: String = productplanner::py::nfd("TGM1NE-160L Đặc biệt");
    let r = ca.look(&[json!("TGM1NE-160L\u{a0}Đặc\u{a0}biệt"), json!(nfd)]);
    assert_eq!(dai(&r, "items"), 1);
    assert_eq!(chuoi(&r["duplicates"]).len(), 1);
}

/// Bỏ hai cột giờ (hai bản clone ở hai thời điểm).
fn bo_gio(v: &Value) -> Value {
    let mut v = v.clone();
    if let Some(o) = v.as_object_mut() {
        o.remove("created_at");
        o.remove("updated_at");
    }
    v
}

#[test]
fn golden_tra_master_mau() {
    let g: Value = serde_json::from_str(&std::fs::read_to_string(
        concat!(env!("CARGO_MANIFEST_DIR"), "/tests/fixtures/tra_golden.json")).unwrap()).unwrap();
    let t = tempfile::tempdir().unwrap();
    let x = t.path().join("m.xlsx");
    std::fs::copy(concat!(env!("CARGO_MANIFEST_DIR"), "/tests/fixtures/master_mau.xlsx"), &x).unwrap();
    let conn = db::open_db(Path::new(":memory:")).unwrap();
    let r = clone::run(&conn, &HeThongThat, &CloneOpts { source_path: Some(x), trigger: "test".into(), force: true,
                                                          hong_update: None }).unwrap();
    assert_eq!(r["status"], "OK");

    for ca in g["search"].as_array().unwrap() {
        let v = &ca["vao"];
        let mut ra = search::search(&conn, v["query"].as_str().unwrap(), v["filters"].as_object().unwrap(),
                                    v["limit"].as_i64().unwrap(), &v["offset"], &v["order"], &v["direction"]).unwrap();
        let ids: Vec<Value> = ra["items"].as_array().unwrap().iter().map(|i| i["sku_id"].clone()).collect();
        ra.insert("items".into(), Value::from(ids));
        assert_eq!(Value::Object(ra), ca["ra"], "search {v}");
    }
    for ca in g["lookup"].as_array().unwrap() {
        let mut ra = search::lookup_many(&conn, ca["vao"].as_array().unwrap()).unwrap();
        for k in ["rows", "items"] {
            let gon: Vec<Value> = ra[k].as_array().unwrap().iter()
                .map(|x| json!({"input": x["input"], "product": if x["product"].is_null() { Value::Null } else { x["product"]["sku_id"].clone() }}))
                .collect();
            ra.insert(k.into(), Value::from(gon));
        }
        assert_eq!(Value::Object(ra), ca["ra"], "lookup {}", ca["vao"]);
    }
    assert_eq!(Value::Object(search::facets(&conn).unwrap()), g["facets"]);
    let mut ids: Vec<i64> = conn.prepare("SELECT sku_id FROM products ORDER BY sku_id").unwrap()
        .query_map([], |r| r.get(0)).unwrap().map(Result::unwrap).collect();
    ids.push(99999);
    for (id, mong) in ids.iter().zip(g["san_pham"].as_array().unwrap()) {
        let ra = search::get(&conn, &json!(id)).unwrap().map(Value::Object).unwrap_or(Value::Null);
        assert_eq!(bo_gio(&ra), bo_gio(mong), "get({id})");
        // Thứ tự khoá như dict Python: cột products (bỏ extra) rồi extra cuối.
        if let (Value::Object(a), Value::Object(b)) = (&ra, mong) {
            assert_eq!(a.keys().collect::<Vec<_>>(), b.keys().collect::<Vec<_>>());
        }
    }
    for x in g["get_by_model"].as_array().unwrap() {
        let ra = search::get_by_model(&conn, x[0].as_str().unwrap()).unwrap().map(Value::Object).unwrap_or(Value::Null);
        assert_eq!(bo_gio(&ra), bo_gio(&x[1]), "get_by_model({})", x[0]);
    }
    for x in g["fts_query"].as_array().unwrap() {
        assert_eq!(search::fts_query(x[0].as_str().unwrap()), x[1].as_str().unwrap(), "fts_query({})", x[0]);
    }
}

// --- lookup_many_sl: Review gửi kèm SL của từng dòng nhập ------------------------------------

fn tra_sl(c: &Ca, models: Value, sl: Value) -> Dict {
    search::lookup_many_sl(&c.conn, models.as_array().unwrap(), sl.as_array().unwrap()).unwrap()
}

#[test]
fn lookup_sl_khong_gop_giu_thu_tu_va_mac_dinh_1() {
    let c = ca_tra();
    let r = tra_sl(&c, json!(["TGM1NE-250L", "TGM1NE-160L", "tgm1ne-160l ", "KHONG", "TGM1NE-250L"]),
                   json!(["7", "10", "5", "", null]));
    let rows = r["rows"].as_array().unwrap();
    let vao: Vec<_> = rows.iter().map(|x| (x["input"].as_str().unwrap().to_string(), x["sl"].as_f64().unwrap())).collect();
    assert_eq!(vao, vec![("TGM1NE-250L".into(), 7.0), ("TGM1NE-160L".into(), 10.0), ("tgm1ne-160l".into(), 5.0),
                         ("KHONG".into(), 1.0), ("TGM1NE-250L".into(), 1.0)]);
    assert!(rows[0]["product"].is_object() && rows[2]["product"].is_object() && rows[3]["product"].is_null());
    assert_eq!(rows[1]["product"]["sku_id"], rows[2]["product"]["sku_id"]);
    assert!(rows.iter().all(|x| x["gop"] == json!(1) && x["sl_loi"] == false));
    assert_eq!((r["asked"].clone(), r["items"].as_array().unwrap().len(), r["missing"].clone()),
               (json!(5), 4, json!(["KHONG"])));
    assert_eq!(r["duplicates"], json!([]));
}

#[test]
fn lookup_sl_chu_sai_to_loi_tung_dong() {
    let c = ca_tra();
    let r = tra_sl(&c, json!(["TGM1NE-160L", "TGM1NE-160L"]), json!(["abc", "3"]));
    let (x, y) = (&r["rows"][0], &r["rows"][1]);
    assert_eq!((x["sl"].as_f64(), x["sl_loi"].clone()), (Some(0.0), json!(true)));
    assert_eq!((y["sl"].as_f64(), y["sl_loi"].clone()), (Some(3.0), json!(false)));
    let r = tra_sl(&c, json!(["TGM1NE-250L"]), json!(["0"]));
    let x = &r["rows"][0];
    assert_eq!((x["sl"].as_f64(), x["sl_loi"].clone()), (Some(0.0), json!(true)));
}

#[test]
fn lookup_sl_qua_500_dong_thi_cat() {
    let c = ca_tra();
    let m: Vec<Value> = (0..503).map(|_| json!("TGM1NE-160L")).collect();
    let s: Vec<Value> = (0..503).map(|_| json!("1")).collect();
    let r = search::lookup_many_sl(&c.conn, &m, &s).unwrap();
    assert_eq!((r["rows"].as_array().unwrap().len(), r["overflow"].clone()), (500, json!(3)));
}

#[test]
fn lookup_sl_dinh_dang_so() {
    let c = ca_tra();
    for (sl, mong) in [(json!("1,478"), 1478.0), (json!("12.5"), 12.5), (json!(4), 4.0)] {
        let r = tra_sl(&c, json!(["TGM1NE-160L"]), json!([sl.clone()]));
        assert_eq!(r["rows"][0]["sl"].as_f64(), Some(mong), "{sl}");
        assert_eq!(r["rows"][0]["sl_loi"], false, "{sl}");
    }
}

#[test]
fn lookup_sl_khong_trung_thi_giong_lookup_many() {
    let c = ca_tra();
    let models = json!(["TGM1NE-160L", "KHONG", "", null, "TGM1NE-250L"]);
    let mut co_sl = tra_sl(&c, models.clone(), json!(["1", "2", "3", "4", "5"]));
    for row in co_sl["rows"].as_array_mut().unwrap() {
        let o = row.as_object_mut().unwrap();
        for k in ["sl", "gop", "sl_loi"] {
            assert!(o.shift_remove(k).is_some(), "thiếu {k}");
        }
    }
    let goc = search::lookup_many(&c.conn, models.as_array().unwrap()).unwrap();
    assert_eq!(Value::Object(co_sl), Value::Object(goc));
}
