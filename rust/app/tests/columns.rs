//! `columns` — port tests/test_cot_phan_quyen.py, test_cot_theo_doi.py, test_cot_mo_rong.py
//! (phần không gọi clone; phần gọi clone ở tests/clone.rs) + golden do app/columns.py
//! sinh (parity/gen/tao_golden_columns.py).
use std::collections::HashSet;

use productplanner::columns::{self as c, Kind, KhoiPhanQuyen};
use productplanner::excel::OCell;
use serde_json::Value;

const PERM_NAMES: [&str; 8] = ["TBP", "BUH", "GDKD", "TGD", "% TBP", "% BUH", "% GDKD", "% TGD"];

fn chu(s: &str) -> OCell {
    OCell::Chu(s.to_string())
}

/// Hàng tiêu đề có hai khối phân quyền ở vị trí cho trước (dung_hang_tieu_de).
fn dung_hang_tieu_de(panel_start: usize, dealer_start: usize, tong_cot: usize) -> Vec<OCell> {
    let mut row = vec![OCell::Trong; tong_cot];
    row[0] = chu("Hãng");
    row[4] = chu("Model");
    for (i, n) in PERM_NAMES.iter().enumerate() {
        row[panel_start - 1 + i] = chu(n);
        row[dealer_start - 1 + i] = chu(n);
    }
    row
}

/// Hàng 1 — tiêu đề khối (dung_hang_tieu_de_khoi).
fn dung_hang_tieu_de_khoi(panel_title_at: Option<usize>, dealer_title_at: Option<usize>) -> Vec<OCell> {
    let mut row = vec![OCell::Trong; 60];
    if let Some(p) = panel_title_at {
        row[p - 1] = chu("Lợi nhuận phân quyền theo kênh Tủ Bảng");
    }
    if let Some(d) = dealer_title_at {
        row[d - 1] = chu("Lợi nhuận phân quyền theo kênh Đại Lý");
    }
    row
}

fn khoi(panel: usize, dealer: usize) -> Option<KhoiPhanQuyen> {
    Some(KhoiPhanQuyen { panel, dealer })
}

// --- test_cot_phan_quyen.py :: TestDoKhoiPhanQuyen ------------------------------

#[test]
fn test_layout_hom_nay_59_cot() {
    let h = dung_hang_tieu_de(42, 50, 60);
    let t = dung_hang_tieu_de_khoi(Some(45), Some(52));
    assert_eq!(c::find_permission_blocks(&h, Some(&t)), khoi(42, 50));
}

#[test]
fn test_layout_cu_55_cot_van_dung() {
    let h = dung_hang_tieu_de(40, 48, 60);
    let t = dung_hang_tieu_de_khoi(Some(43), Some(50));
    assert_eq!(c::find_permission_blocks(&h, Some(&t)), khoi(40, 48));
}

#[test]
fn test_chen_ba_cot_bat_ky_van_dung() {
    let h = dung_hang_tieu_de(45, 53, 60);
    let t = dung_hang_tieu_de_khoi(Some(48), Some(55));
    assert_eq!(c::find_permission_blocks(&h, Some(&t)), khoi(45, 53));
}

#[test]
fn test_chi_mot_khoi_thi_tra_rong() {
    let mut row = vec![OCell::Trong; 60];
    for (i, n) in PERM_NAMES.iter().enumerate() {
        row[41 + i] = chu(n);
    }
    assert_eq!(c::find_permission_blocks(&row, None), None);
}

#[test]
fn test_ba_khoi_thi_tra_rong() {
    let mut h = dung_hang_tieu_de(42, 50, 70);
    for (i, n) in PERM_NAMES.iter().enumerate() {
        h[57 + i] = chu(n);
    }
    assert_eq!(c::find_permission_blocks(&h, None), None);
}

#[test]
fn test_dao_thu_tu_hai_khoi_van_phan_biet_dung() {
    let h = dung_hang_tieu_de(42, 50, 60);
    let t = dung_hang_tieu_de_khoi(Some(52), Some(45));
    assert_eq!(c::find_permission_blocks(&h, Some(&t)), khoi(50, 42));
}

#[test]
fn test_khong_co_tieu_de_khoi_thi_dung_thu_tu() {
    let h = dung_hang_tieu_de(42, 50, 60);
    assert_eq!(c::find_permission_blocks(&h, None), khoi(42, 50));
}

// --- TestMapHeadersDungKhoi -----------------------------------------------------

#[test]
fn test_map_du_16_cot_phan_quyen_layout_hom_nay() {
    let h = dung_hang_tieu_de(42, 50, 60);
    let t = dung_hang_tieu_de_khoi(Some(45), Some(52));
    let hm = c::map_headers(&h, Some(&t));
    assert_eq!(hm.resolved["profit_panel_tbp"], 42);
    assert_eq!(hm.resolved["pct_profit_panel_tgd"], 49);
    assert_eq!(hm.resolved["profit_dealer_tbp"], 50);
    assert_eq!(hm.resolved["pct_profit_dealer_tgd"], 57);
    for k in ["profit_panel_buh", "profit_dealer_gdkd", "pct_profit_panel_tbp", "pct_profit_dealer_buh"] {
        assert!(!hm.missing.contains(&k), "{k} phải được map");
    }
}

#[test]
fn test_khong_do_duoc_khoi_thi_16_cot_vao_missing() {
    let mut h = vec![OCell::Trong; 60];
    h[0] = chu("Hãng");
    h[4] = chu("Model");
    let hm = c::map_headers(&h, None);
    for k in ["profit_panel_tbp", "profit_dealer_tgd"] {
        assert!(hm.missing.contains(&k));
    }
}

// --- TestExtraKhongDeNhau --------------------------------------------------------

#[test]
fn test_hai_cot_trung_ten_khong_de_len_nhau() {
    let mut h = vec![OCell::Trong; 60];
    h[0] = chu("Hãng");
    h[4] = chu("Model");
    h[19] = chu("Ghi chú riêng");
    h[24] = chu("Ghi chú riêng");
    let hm = c::map_headers(&h, None);
    let nhan: Vec<&str> = hm.extra.iter().map(|(_, l)| l.as_str()).collect();
    assert_eq!(nhan.len(), nhan.iter().collect::<HashSet<_>>().len(), "nhãn extra bị trùng: {nhan:?}");
    assert!(nhan.contains(&"Ghi chú riêng"));
    assert!(nhan.contains(&"Ghi chú riêng (Y)"));
}

#[test]
fn test_ten_khong_trung_thi_giu_nguyen() {
    let mut h = vec![OCell::Trong; 60];
    h[0] = chu("Hãng");
    h[4] = chu("Model");
    h[19] = chu("Cột lạ");
    let hm = c::map_headers(&h, None);
    assert_eq!(hm.extra.iter().map(|(_, l)| l.as_str()).collect::<Vec<_>>(), ["Cột lạ"]);
}

// --- test_cot_theo_doi.py :: TestCotTheoDoi --------------------------------------

const NAM_COT_MOI: [(&str, &str); 5] = [
    ("pct_ship", "% Chi phí vận chuyển\n(từ kho đến khách hàng)"),
    ("pct_sales_staff", "% Chi phí lương nhân sự trực tiếp bán hàng"),
    ("pct_marketing", "% Chi phí Marketing"),
    ("pct_other", "% Chi phí khác (dịch vụ, commission...)"),
    ("list_factor", "Hệ số giá list"),
];

#[test]
fn test_tracked_keys_dung_bay_cot() {
    assert_eq!(c::TRACKED_KEYS, ["fob_usd", "pct_import", "pct_ship", "pct_sales_staff", "pct_marketing",
                                 "pct_other", "list_factor"]);
}

#[test]
fn test_tracked_la_tap_con_cua_core() {
    assert!(c::TRACKED_KEYS.iter().all(|k| c::CORE_KEYS.contains(k)));
}

#[test]
fn test_nam_cot_moi_la_cot_loi_kieu_so() {
    for (k, _) in NAM_COT_MOI {
        let col = c::core_by_key(k).unwrap();
        assert_eq!(col.kind, Kind::Num, "{k}");
        assert!(!col.by_position, "{k}");
    }
}

#[test]
fn test_nam_cot_moi_map_theo_ten_ke_ca_xuong_dong() {
    let mut h = vec![chu("Hãng"), chu("Model")];
    h.extend(NAM_COT_MOI.iter().map(|(_, t)| chu(t)));
    let hm = c::map_headers(&h, None);
    for (i, (k, _)) in NAM_COT_MOI.iter().enumerate() {
        assert_eq!(hm.resolved.get(k).copied(), Some(i + 3), "{k}");
    }
    assert!(hm.extra.is_empty());
}

#[test]
fn test_nam_cot_moi_o_nhom_gia_nhap() {
    let nhom = c::GROUPS.iter().find(|(t, _)| *t == "Giá nhập").unwrap().1;
    for (k, _) in NAM_COT_MOI {
        assert!(nhom.contains(&k), "{k}");
    }
}

#[test]
fn test_coerce_nam_o_columns_va_clone_dung_lai() {
    // clone.rs dùng thẳng columns::coerce (không có bản thứ hai để lệch).
    assert_eq!(c::coerce(&chu("1,5"), Kind::Num), Ok(OCell::Float(15.0)));
    assert_eq!(c::coerce(&chu("#N/A"), Kind::Num), Ok(OCell::Trong));
    assert_eq!(c::coerce(&chu(""), Kind::Text), Ok(OCell::Trong));
    assert_eq!(c::coerce(&OCell::Bool(true), Kind::Int), Ok(OCell::Int(1)));
}

// --- test_cot_mo_rong.py :: TestAnhXa ------------------------------------------

const BASIC_HEADERS: [(usize, &str); 10] = [(1, "Hãng"), (2, "Nhóm sản phẩm"), (3, "Series"), (4, "Sản phẩm"),
    (5, "Model"), (6, "Mô tả"), (7, "Thông số"), (8, "Ghi chú"), (20, "FOB"), (33, "Giá List")];

/// Hàng tiêu đề = BASIC_HEADERS + các tiêu đề cho thêm, từ cột 80.
fn hang(texts: &[&str]) -> Vec<OCell> {
    let start = 80;
    let mut row = vec![OCell::Trong; start + texts.len()];
    for (i, t) in BASIC_HEADERS {
        row[i - 1] = chu(t);
    }
    for (j, t) in texts.iter().enumerate() {
        row[start - 1 + j] = chu(t);
    }
    row
}

fn moi() -> Vec<(String, String)> {
    let mut v: Vec<(String, String)> = [
        ("Chi phí vận chuyển\n(từ kho đến khách hàng)", "cost_ship_vnd"),
        ("Chi phí lương nhân sự trực tiếp bán hàng", "cost_sales_staff_vnd"),
        ("Chi phí Marketing", "cost_marketing_vnd"),
        ("Chi phí khác (dịch vụ, commission...)", "cost_other_vnd"),
    ].iter().map(|(a, b)| (a.to_string(), b.to_string())).collect();
    v.extend((1..=12).map(|i| (format!("SO T{i}"), format!("so_m{i:02}"))));
    v.extend([("SO 2026 (Updating)", "so_total"), ("Tần suất", "sale_freq"), ("Số tháng bán hàng", "sale_months"),
              ("Trạng thái", "sale_status")].iter().map(|(a, b)| (a.to_string(), b.to_string())));
    v
}

fn extra_nhan(hm: &c::HeaderMap) -> Vec<&str> {
    hm.extra.iter().map(|(_, t)| t.as_str()).collect()
}

#[test]
fn test_hai_muoi_tieu_de_that_deu_thanh_cot_loi() {
    let m = moi();
    let texts: Vec<&str> = m.iter().map(|(t, _)| t.as_str()).collect();
    let hm = c::map_headers(&hang(&texts), None);
    for (t, k) in &m {
        let i = hm.resolved.get(k.as_str()).copied().unwrap_or_else(|| panic!("{t}"));
        assert_eq!(c::norm_chu(&hm.headers[&i]), c::norm_chu(t));
    }
    assert!(hm.extra.is_empty());
}

#[test]
fn test_tong_ton_kho_va_ten_cu_tong() {
    for t in ["Tổng tồn kho", "Tổng", "tổng  TỒN kho"] {
        assert!(c::map_headers(&hang(&[t]), None).resolved.contains_key("stock_total"), "{t}");
    }
}

#[test]
fn test_nhan_chinh_thang_alias() {
    let hm = c::map_headers(&hang(&["Tổng", "Tổng tồn kho"]), None);
    assert_eq!(hm.headers[&hm.resolved["stock_total"]], "Tổng tồn kho");
    assert!(extra_nhan(&hm).contains(&"Tổng"));
}

#[test]
fn test_mau_so_nam() {
    for t in ["SO 2026 (Updating)", "SO 2027", "so 2030"] {
        assert!(c::map_headers(&hang(&[t]), None).resolved.contains_key("so_total"), "{t}");
    }
    let hm = c::map_headers(&hang(&["SO T1"]), None);
    assert!(!hm.resolved.contains_key("so_total"));
    assert!(hm.resolved.contains_key("so_m01"));
}

#[test]
fn test_hai_cot_cung_khop_mau_lay_nam_moi_nhat_cot_kia_vao_extra() {
    for thu_tu in [["SO 2025", "SO 2026 (Updating)"], ["SO 2026 (Updating)", "SO 2025"]] {
        let hm = c::map_headers(&hang(&thu_tu), None);
        assert_eq!(hm.headers[&hm.resolved["so_total"]], "SO 2026 (Updating)", "{thu_tu:?}");
        assert!(extra_nhan(&hm).contains(&"SO 2025"));
        assert!(hm.duplicates.is_empty());
    }
}

#[test]
fn test_moi_cot_loi_nam_dung_mot_nhom() {
    let mut keys: Vec<&str> = c::GROUPS.iter().flat_map(|(_, ks)| ks.iter().copied()).collect();
    keys.sort();
    let mut core: Vec<&str> = c::CORE_KEYS.clone();
    core.sort();
    assert_eq!(keys, core);
    assert_eq!(c::GROUPS.len(), 11);
    assert_eq!(c::CORE.len(), 77);
}

#[test]
fn test_khong_cot_moi_nao_bat_buoc_hay_bi_theo_doi() {
    for (_, k) in moi() {
        assert!(!c::REQUIRED_KEYS.contains(&k.as_str()));
        assert!(!c::TRACKED_KEYS.contains(&k.as_str()));
    }
}

// --- TestDongGoiDoiTen ----------------------------------------------------------

const DONG_GOI_MOI: [(&str, &str); 8] = [
    ("Quy cách hộp (pcs/box)", "pack_qty"), ("Trọng lượng thùng (kg)", "weight_carton_kg"),
    ("Chiều dài thùng (cm)", "carton_l_cm"), ("Chiều rộng thùng (cm)", "carton_w_cm"),
    ("Chiều cao thùng (cm)", "carton_h_cm"), ("Quy cách thùng (pcs/carton)", "carton_qty"),
    ("Catalogue", "catalogue"), ("Image", "image"),
];
const DONG_GOI_CU: [(&str, &str); 6] = [
    ("Quy cách đóng gói (pcs)", "pack_qty"), ("Trọng lượng kiện hàng (kg)", "weight_carton_kg"),
    ("Chiều dài kiện hàng (cm)", "carton_l_cm"), ("Chiều rộng kiện hàng (cm)", "carton_w_cm"),
    ("Chiều cao kiện hàng (cm)", "carton_h_cm"), ("Hình ảnh", "image"),
];

#[test]
fn test_ten_moi_deu_thanh_cot_loi() {
    let texts: Vec<&str> = DONG_GOI_MOI.iter().map(|(t, _)| *t).collect();
    let hm = c::map_headers(&hang(&texts), None);
    for (t, k) in DONG_GOI_MOI {
        assert_eq!(hm.headers[&hm.resolved[k]], t);
    }
    assert!(hm.extra.is_empty());
}

#[test]
fn test_ten_cu_van_nhan() {
    let texts: Vec<&str> = DONG_GOI_CU.iter().map(|(t, _)| *t).collect();
    let hm = c::map_headers(&hang(&texts), None);
    for (t, k) in DONG_GOI_CU {
        assert_eq!(hm.resolved.get(k).and_then(|i| hm.headers.get(i)).map(String::as_str), Some(t), "{t}");
    }
    assert!(hm.extra.is_empty());
}

#[test]
fn test_quy_cach_thung_la_so_nguyen_nhom_dong_goi() {
    assert_eq!(c::core_by_key("carton_qty").unwrap().kind, Kind::Int);
    let dong_goi = c::GROUPS.iter().find(|(t, _)| *t == "Đóng gói").unwrap().1;
    assert_eq!(*dong_goi.last().unwrap(), "carton_qty");
    assert_eq!(c::CORE.len(), 77);
}

// --- Golden do app/columns.py sinh ----------------------------------------------

fn golden() -> Value {
    let p = concat!(env!("CARGO_MANIFEST_DIR"), "/tests/fixtures/columns_golden.json");
    serde_json::from_str(&std::fs::read_to_string(p).unwrap()).unwrap()
}

fn s(v: &Value) -> &str {
    v.as_str().unwrap()
}

fn chuoi(v: &Value) -> Vec<&str> {
    v.as_array().unwrap().iter().map(s).collect()
}

fn o(v: &Value) -> OCell {
    match s(&v["t"]) {
        "none" => OCell::Trong,
        "bool" => OCell::Bool(v["v"].as_bool().unwrap()),
        "int" => OCell::Int(v["v"].as_i64().unwrap()),
        "float" => OCell::Float(f64::from_bits(s(&v["bits"]).parse().unwrap())),
        "str" => OCell::Chu(s(&v["v"]).to_string()),
        "datetime" => OCell::NgayGio(s(&v["v"]).parse().unwrap()),
        "date" => OCell::Ngay(s(&v["v"]).parse().unwrap()),
        t => panic!("kiểu ô lạ {t}"),
    }
}

fn hang_o(v: &Value) -> Vec<OCell> {
    v.as_array().unwrap().iter().map(o).collect()
}

#[test]
fn core_77_cot_dung_thu_tu() {
    let g = golden();
    let core = g["core"].as_array().unwrap();
    assert_eq!(c::CORE.len(), core.len());
    for (col, x) in c::CORE.iter().zip(core) {
        assert_eq!(col.key, s(&x[0]));
        assert_eq!(col.label, s(&x[1]), "{}", col.key);
        assert_eq!(col.kind.ten(), s(&x[2]), "{}", col.key);
        assert_eq!(col.block.map(|b| b.ten()), x[3].as_str(), "{}", col.key);
        assert_eq!(col.slot.map(|n| n as u64), x[4].as_u64(), "{}", col.key);
        assert_eq!(col.by_position, !x[3].is_null(), "{}", col.key);
        assert_eq!(col.aliases.iter().map(String::as_str).collect::<Vec<_>>(), chuoi(&x[5]), "{}", col.key);
        assert_eq!(col.pattern, x[6].as_str(), "{}", col.key);
    }
    assert_eq!(*c::CORE_KEYS, core.iter().map(|x| s(&x[0])).collect::<Vec<_>>());
    // Cột lõi của db (đọc từ schema_v6.sql) = CORE trừ model.
    let khong_model: Vec<&str> = c::CORE_KEYS.iter().copied().filter(|k| *k != "model").collect();
    assert_eq!(productplanner::db::cot_loi().iter().map(String::as_str).collect::<Vec<_>>(), khong_model);
}

#[test]
fn hang_so_giong_python() {
    let g = golden();
    let groups: Vec<(&str, Vec<&str>)> = g["groups"].as_array().unwrap().iter()
        .map(|x| (s(&x[0]), chuoi(&x[1]))).collect();
    assert_eq!(c::GROUPS.iter().map(|(t, ks)| (*t, ks.to_vec())).collect::<Vec<_>>(), groups);
    let full: Vec<(&str, &str)> = g["full_labels"].as_array().unwrap().iter().map(|x| (s(&x[0]), s(&x[1]))).collect();
    assert_eq!(c::FULL_LABELS.iter().map(|(k, v)| (*k, v.as_str())).collect::<Vec<_>>(), full);
    let presets: Vec<(&str, Vec<&str>)> = g["presets"].as_array().unwrap().iter()
        .map(|x| (s(&x["title"]), chuoi(&x["keys"]))).collect();
    assert_eq!(c::PRESETS.iter().map(|(t, ks)| (*t, ks.clone())).collect::<Vec<_>>(), presets);
    assert_eq!(c::REQUIRED_KEYS.to_vec(), chuoi(&g["required"]));
    assert_eq!(c::TRACKED_KEYS.to_vec(), chuoi(&g["tracked"]));
    assert_eq!(c::STOCK_KEYS.to_vec(), chuoi(&g["stock"]));
    assert_eq!(c::NUMERIC_KINDS.iter().map(|k| k.ten()).collect::<Vec<_>>(), chuoi(&g["numeric_kinds"]));
    assert_eq!(c::SEARCH_KEYS.to_vec(), chuoi(&g["search"]));
    assert_eq!(c::DEFAULT_TABLE_KEYS.to_vec(), chuoi(&g["default_table"]));
    assert_eq!(c::PINNED_TABLE_KEYS.to_vec(), chuoi(&g["pinned_table"]));
    assert_eq!(c::PERM_SLOTS.to_vec(), chuoi(&g["perm_slots"]));
}

#[test]
fn golden_map_headers() {
    let g = golden();
    for (n, ca) in g["map_headers"].as_array().unwrap().iter().enumerate() {
        let h = hang_o(&ca["header"]);
        let t = if ca["title"].is_null() { None } else { Some(hang_o(&ca["title"])) };
        let hm = c::map_headers(&h, t.as_deref());
        let k = &ca["ket_qua"];
        let cap = |v: &Value| -> Vec<(usize, String)> {
            v.as_array().unwrap().iter().map(|x| (x[0].as_u64().unwrap() as usize, s(&x[1]).to_string())).collect()
        };
        let resolved: Vec<(&str, usize)> = k["resolved"].as_array().unwrap().iter()
            .map(|x| (s(&x[0]), x[1].as_u64().unwrap() as usize)).collect();
        assert_eq!(hm.resolved.iter().map(|(a, b)| (*a, *b)).collect::<Vec<_>>(), resolved, "ca {n}: resolved");
        assert_eq!(hm.extra, cap(&k["extra"]), "ca {n}: extra");
        assert_eq!(hm.missing, chuoi(&k["missing"]), "ca {n}: missing");
        assert_eq!(hm.duplicates, cap(&k["duplicates"]), "ca {n}: duplicates");
        assert_eq!(hm.headers.iter().map(|(a, b)| (*a, b.clone())).collect::<Vec<_>>(), cap(&k["headers"]), "ca {n}: headers");
        assert_eq!(hm.blocking(), chuoi(&k["blocking"]), "ca {n}: blocking");
        assert_eq!(hm.summary(), s(&k["summary"]), "ca {n}: summary");
        let b = &k["blocks"];
        let mong = b.get("panel").map(|p| KhoiPhanQuyen { panel: p.as_u64().unwrap() as usize,
                                                          dealer: b["dealer"].as_u64().unwrap() as usize });
        assert_eq!(c::find_permission_blocks(&h, t.as_deref()), mong, "ca {n}: blocks");
    }
}

#[test]
fn golden_coerce() {
    let g = golden();
    for x in g["coerce"].as_array().unwrap() {
        let v = o(&x[0]);
        let kind = match s(&x[1]) { "text" => Kind::Text, "num" => Kind::Num, _ => Kind::Int };
        let ra = c::coerce(&v, kind);
        let m = &x[2];
        if let Some(loi) = m.get("loi") {
            assert_eq!(ra, Err(s(loi).to_string()), "coerce({v:?}, {kind:?})");
            continue;
        }
        let ra = ra.unwrap_or_else(|e| panic!("coerce({v:?}, {kind:?}) lỗi {e}"));
        match (s(&m["t"]), &ra) {
            ("none", OCell::Trong) => {}
            ("str", OCell::Chu(c)) => assert_eq!(c, s(&m["s"]), "coerce({v:?}, {kind:?})"),
            ("int", OCell::Int(i)) => assert_eq!(i.to_string(), s(&m["s"]), "coerce({v:?}, {kind:?})"),
            // int Python vượt i64: giữ dạng Float nguyên giá trị (to_text cho cùng chuỗi).
            ("int", OCell::Float(f)) => assert_eq!(format!("{f:.0}"), s(&m["s"]), "coerce({v:?}, {kind:?})"),
            ("float", OCell::Float(f)) => {
                let mong = f64::from_bits(s(&m["bits"]).parse().unwrap());
                assert!(f.to_bits() == mong.to_bits() || (f.is_nan() && mong.is_nan()), "coerce({v:?}, {kind:?}) = {f}");
            }
            (t, r) => panic!("coerce({v:?}, {kind:?}) = {r:?}, mong {t} {}", m["s"]),
        }
    }
}

#[test]
fn golden_norm_rank_year_cot() {
    let g = golden();
    for x in g["norm_header"].as_array().unwrap() {
        assert_eq!(c::norm_header(&o(&x[0])), s(&x[1]), "norm_header({:?})", x[0]);
    }
    for x in g["header_rank"].as_array().unwrap() {
        let col = c::core_by_key(s(&x[0])).unwrap();
        assert_eq!(c::header_rank(col, s(&x[1])).map(u64::from), x[2].as_u64(), "header_rank({}, {:?})", col.key, x[1]);
    }
    for x in g["header_year"].as_array().unwrap() {
        assert_eq!(c::header_year(s(&x[0])), x[1].as_i64().unwrap(), "header_year({:?})", x[0]);
    }
    for x in g["col_letter"].as_array().unwrap() {
        assert_eq!(c::col_letter_to_index(s(&x[0])), x[1].as_i64().unwrap(), "{:?}", x[0]);
    }
    for x in g["col_index"].as_array().unwrap() {
        assert_eq!(c::col_index_to_letter(x[0].as_i64().unwrap()), s(&x[1]), "{:?}", x[0]);
    }
}

#[test]
fn best_match_lay_hang_thap_nhat() {
    let cot: Vec<&c::Column> = ["stock_total", "so_total", "pack_qty"].iter().map(|k| c::core_by_key(k).unwrap()).collect();
    assert_eq!(c::best_match(&cot, "Tổng").map(|c| c.key), Some("stock_total"));
    assert_eq!(c::best_match(&cot, "SO 2026 (Updating)").map(|c| c.key), Some("so_total"));
    assert_eq!(c::best_match(&cot, "Quy cách đóng gói (pcs)").map(|c| c.key), Some("pack_qty"));
    assert_eq!(c::best_match(&cot, "Cột lạ").map(|c| c.key), None);
}
