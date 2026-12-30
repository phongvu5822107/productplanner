//! `ui_settings` — port tests/test_ui_settings.py (lớp TestApi → tests/api.rs).
use std::path::Path;

use productplanner::{db, ui_settings as u};
use serde_json::{Map, Value, json};

fn loi(key: &str, v: Value) -> String {
    u::validate(key, &v).unwrap_err()
}

#[test]
fn ui_app_chi_nhan_ba_gia_tri() {
    for value in [json!("planner"),json!("flowdeck"),json!("autozalo")] {assert_eq!(u::validate("ui.app",&value).unwrap(),value);}
    for value in [json!("other"),json!(false),json!(5)] {assert!(u::validate("ui.app",&value).is_err());}
}

fn conn() -> rusqlite::Connection {
    db::open_db(Path::new(":memory:")).unwrap()
}

fn doc(c: &rusqlite::Connection) -> Value {
    Value::Object(u::read_all(c).unwrap())
}

fn ghi(c: &rusqlite::Connection, v: Value) -> Result<Map<String, Value>, productplanner::py::PyLoi> {
    u::apply(c, &v, false)
}

// --- TestKiemTraHopLe ---------------------------------------------------------------

#[test]
fn test_theme_chi_nhan_hai_gia_tri() {
    assert_eq!(u::validate("ui.theme", &json!("dark")).unwrap(), json!("dark"));
    assert_eq!(loi("ui.theme", json!("blue")), "ui.theme phải là một trong ('light', 'dark'), nhận 'blue'");
}

#[test]
fn test_ui_settings_bom() {
    assert_eq!(u::validate("ui.bomModel", &json!("opus")).unwrap(), json!("opus"));
    assert_eq!(u::validate("ui.bomEffort", &json!("xhigh")).unwrap(), json!("xhigh"));
    for (k, bad) in [("ui.bomModel", "gpt"), ("ui.bomEffort", "ultra")] {
        assert!(u::validate(k, &json!(bad)).is_err(), "{k}");
    }
}

#[test]
fn test_khong_con_khoa_bg_mode() {
    assert!(!u::FRONTEND_KEYS.contains(&"ui.bgMode"));
    assert_eq!(loi("ui.bgMode", json!("image")), "Khoá setting không hợp lệ: 'ui.bgMode'");
}

#[test]
fn test_design_chi_nhan_bay_thiet_ke() {
    for id in ["kinh", "hoanghon", "dongthau", "anhtrang", "tinhvan", "lamtinh", "coban"] {
        assert_eq!(u::validate("ui.design", &json!(id)).unwrap(), json!(id));
    }
    for bad in [json!("giay"), json!(""), json!("Kinh"), json!(1), json!(true)] {
        assert!(u::validate("ui.design", &bad).is_err(), "{bad}");
    }
}

/// Danh sách thiết kế của server phải khớp `DESIGN_IDS` của giao diện: thiếu một id thì
/// chọn thiết kế đó không lưu được (server trả 400 cho cả lô setting đang chờ).
#[test]
fn test_design_khop_danh_sach_giao_dien() {
    let ts = std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/../frontend/src/design/designs.ts")).unwrap();
    let dong = ts.lines().find(|l| l.contains("export const DESIGN_IDS")).expect("thiếu DESIGN_IDS");
    let ids: Vec<&str> = dong.split('\'').skip(1).step_by(2).collect();
    assert_eq!(ids.len(), 7, "{dong}");
    for id in ids {
        assert!(u::validate("ui.design", &json!(id)).is_ok(), "server chưa nhận thiết kế {id}");
    }
}

#[test]
fn test_toc_do_lan_la_so_nguyen_1_den_5() {
    for m in 1..=5 {
        assert_eq!(u::validate("ui.wheelSpeed", &json!(m)).unwrap(), json!(m));
    }
    for bad in [json!(0), json!(6), json!(2.5), json!("4"), json!(true)] {
        assert!(u::validate("ui.wheelSpeed", &bad).is_err(), "{bad}");
    }
}

#[test]
fn test_design_va_toc_do_lan_ghi_va_doc_lai() {
    let c = conn();
    ghi(&c, json!({"ui.design": "dongthau", "ui.wheelSpeed": 2})).unwrap();
    assert_eq!(doc(&c), json!({"ui.design": "dongthau", "ui.wheelSpeed": 2}));
}

#[test]
fn test_panel_op_trong_khoang_0_100() {
    assert_eq!(u::validate("ui.panelOp", &json!(55)).unwrap(), json!(55));
    for bad in [json!(-1), json!(101), json!("55"), json!(true), Value::Null] {
        assert!(u::validate("ui.panelOp", &bad).is_err(), "{bad}");
    }
    assert_eq!(loi("ui.panelOp", json!(true)), "ui.panelOp phải là số trong [0, 100], nhận True");
}

#[test]
fn test_bg_blur_trong_khoang_0_30() {
    assert_eq!(u::validate("ui.bgBlur", &json!(12.5)).unwrap(), json!(12.5));
    assert!(u::validate("ui.bgBlur", &json!(31)).is_err());
}

#[test]
fn test_drum_la_dict_bon_so_duong_co_the_thieu() {
    assert_eq!(u::validate("ui.drum", &json!({"W": 760, "ANG": 28})).unwrap(), json!({"W": 760, "ANG": 28}));
    // {"W": nan} của Python không biểu diễn được bằng JSON (serde) — bỏ ca đó.
    for bad in [json!({}), json!({"W": -1}), json!({"W": "760"}), json!({"X": 1}), json!([760])] {
        assert!(u::validate("ui.drum", &bad).is_err(), "{bad}");
    }
    assert_eq!(loi("ui.drum", json!({"W": "760"})), "ui.drum.W không hợp lệ: '760'");
    assert_eq!(loi("ui.drum", json!([760])), "ui.drum phải là dict không rỗng");
}

#[test]
fn test_window_dung_hinh_dang() {
    let ok = json!({"x": -5, "y": 0, "width": 1600, "height": 900, "maximized": false});
    assert_eq!(u::validate("ui.window", &ok).unwrap(), ok);
    let mut rong = ok.clone();
    rong["width"] = json!(100);
    let mut max1 = ok.clone();
    max1["maximized"] = json!(1);
    let mut thua = ok.clone();
    thua["extra"] = json!(1);
    for bad in [json!({"x": 0}), rong, max1, thua] {
        assert!(u::validate("ui.window", &bad).is_err(), "{bad}");
    }
    assert_eq!(loi("ui.window", json!({"x": 0})), "ui.window phải có đúng các trường ['height', 'maximized', 'width', 'x', 'y']");
}

#[test]
fn test_khoa_la_bi_tu_choi() {
    assert!(u::validate("ui.font", &json!("x")).is_err());
    assert!(u::validate("source_path", &json!("x")).is_err());
}

// --- TestDocGhi --------------------------------------------------------------------

#[test]
fn test_rong_thi_tra_dict_rong() {
    assert_eq!(doc(&conn()), json!({}));
}

#[test]
fn test_khu_hoi() {
    let c = conn();
    ghi(&c, json!({"ui.theme": "dark", "ui.drum": {"W": 800}})).unwrap();
    assert_eq!(doc(&c), json!({"ui.theme": "dark", "ui.drum": {"W": 800}}));
    // Lưu bằng json.dumps(ensure_ascii=False) như Python.
    assert_eq!(db::get_setting(&c, "ui.drum").as_deref(), Some("{\"W\": 800}"));
}

#[test]
fn test_ghi_mot_phan_khong_mat_khoa_khac() {
    let c = conn();
    ghi(&c, json!({"ui.theme": "dark", "ui.panelOp": 40})).unwrap();
    ghi(&c, json!({"ui.panelOp": 60})).unwrap();
    assert_eq!(doc(&c), json!({"ui.theme": "dark", "ui.panelOp": 60}));
}

#[test]
fn test_none_la_xoa_khoa() {
    let c = conn();
    ghi(&c, json!({"ui.panelOp": 40})).unwrap();
    ghi(&c, json!({"ui.panelOp": null})).unwrap();
    assert_eq!(doc(&c), json!({}));
}

#[test]
fn test_mot_khoa_sai_thi_khong_ghi_khoa_nao() {
    let c = conn();
    ghi(&c, json!({"ui.theme": "light"})).unwrap();
    let e = ghi(&c, json!({"ui.theme": "dark", "ui.panelOp": 500})).unwrap_err();
    assert_eq!(e.kieu, "ValueError");
    assert_eq!(doc(&c), json!({"ui.theme": "light"}));
}

#[test]
fn test_window_bi_tu_choi_khi_khong_cho_phep() {
    let c = conn();
    let win = json!({"x": 0, "y": 0, "width": 1600, "height": 900, "maximized": false});
    assert_eq!(ghi(&c, json!({"ui.window": win})).unwrap_err().cau, "ui.window chỉ do ứng dụng ghi");
    assert_eq!(Value::Object(u::apply(&c, &json!({"ui.window": win}), true).unwrap()), json!({"ui.window": win}));
}

#[test]
fn test_khong_dung_toi_setting_khac() {
    let c = conn();
    db::set_setting(&c, "source_path", Some("C:/x.xlsx")).unwrap();
    ghi(&c, json!({"ui.theme": "dark"})).unwrap();
    assert_eq!(db::get_setting(&c, "source_path").as_deref(), Some("C:/x.xlsx"));
    assert!(u::read_all(&c).unwrap().get("source_path").is_none());
}

#[test]
fn test_khoa_ui_la_trong_db_khong_duoc_doc() {
    let c = conn();
    db::set_setting(&c, "ui.font", Some("\"</script>\"")).unwrap();
    ghi(&c, json!({"ui.theme": "dark"})).unwrap();
    assert_eq!(doc(&c), json!({"ui.theme": "dark"}));
}

#[test]
fn test_gia_tri_hong_trong_db_bi_bo_qua() {
    let c = conn();
    db::set_setting(&c, "ui.theme", Some("{khong-phai-json")).unwrap();
    assert_eq!(doc(&c), json!({}));
}

#[test]
fn test_xoa_khoa_la_bi_tu_choi_va_khong_dung_setting_khac() {
    let c = conn();
    db::set_setting(&c, "source_path", Some("C:/x.xlsx")).unwrap();
    assert!(ghi(&c, json!({"source_path": null})).is_err());
    assert_eq!(db::get_setting(&c, "source_path").as_deref(), Some("C:/x.xlsx"));
}

#[test]
fn test_xoa_window_tu_api_bi_tu_choi() {
    let c = conn();
    let win = json!({"x": 0, "y": 0, "width": 1600, "height": 900, "maximized": false});
    u::apply(&c, &json!({"ui.window": win}), true).unwrap();
    assert!(ghi(&c, json!({"ui.window": null})).is_err());
    assert_eq!(Value::Object(u::apply(&c, &json!({"ui.window": null}), true).unwrap()), json!({}));
}

// --- TestExportCols ------------------------------------------------------------------

#[test]
fn test_nhan_danh_sach_khoa_cot_co_that() {
    assert_eq!(u::validate("ui.exportCols", &json!(["model", "stock_total"])).unwrap(), json!(["model", "stock_total"]));
}

#[test]
fn test_danh_sach_rong_la_hop_le() {
    assert_eq!(u::validate("ui.exportCols", &json!([])).unwrap(), json!([]));
}

#[test]
fn test_khoa_cot_khong_co_that_bi_tu_choi() {
    assert_eq!(loi("ui.exportCols", json!(["khong_co_cot_nay"])), "Cột không có thật: 'khong_co_cot_nay'");
}

#[test]
fn test_phai_la_danh_sach_chuoi() {
    for xau in [json!("model"), json!([1, 2]), json!({"a": 1}), Value::Null] {
        assert!(u::validate("ui.exportCols", &xau).is_err(), "{xau}");
    }
}

#[test]
fn test_trung_khoa_bi_gop() {
    assert_eq!(u::validate("ui.exportCols", &json!(["model", "model"])).unwrap(), json!(["model"]));
}

#[test]
fn test_ghi_va_doc_lai() {
    let c = conn();
    ghi(&c, json!({"ui.exportCols": ["list_price"]})).unwrap();
    assert_eq!(u::read_all(&c).unwrap()["ui.exportCols"], json!(["list_price"]));
}

#[test]
fn test_khoa_cu_export_groups_khong_con_duoc_nhan() {
    assert!(u::validate("ui.exportGroups", &json!(["Tồn kho"])).is_err());
}

#[test]
fn values_khong_phai_dict_bi_tu_choi() {
    let c = conn();
    for v in [json!([1]), json!("x"), Value::Null] {
        assert_eq!(ghi(&c, v).unwrap_err().cau, "values phải là dict");
    }
}

#[test]
fn chuoi_nguoi_de_nghi_cat_hai_dau_toi_da_60() {
    assert_eq!(u::validate("ui.dhNguoiDeNghi", &json!("  Nguyễn Văn A  ")).unwrap(), json!("Nguyễn Văn A"));
    assert_eq!(loi("ui.dhNguoiDeNghi", json!("x".repeat(61))), "ui.dhNguoiDeNghi phải là chuỗi tối đa 60 ký tự");
    assert!(u::validate("ui.bomClaude", &json!(1)).is_err());
    assert_eq!(u::validate("ui.bomClaude", &json!(true)).unwrap(), json!(true));
}

// ---- 16/12: bảng tên nhóm AutoZalo (groupID → tên), khoá ui.azTenNhom ----

#[test]
fn ten_nhom_hop_le_va_cat_khoang_trang() {
    let v = json!({"1001": {"ten": "  Nhóm A ", "luc": 1}});
    assert_eq!(u::validate("ui.azTenNhom", &v).unwrap(), json!({"1001": {"ten": "Nhóm A", "luc": 1}}));
    assert!(u::FRONTEND_KEYS.contains(&"ui.azTenNhom"));
    assert_eq!(u::validate("ui.azTenNhom", &json!({})).unwrap(), json!({}));
}

#[test]
fn ten_nhom_sai_hinh_bi_tu_choi() {
    for v in [json!([]), json!({"abc": {"ten": "x", "luc": 1}}), json!({"1": {"ten": " ", "luc": 1}}),
              json!({"1": {"ten": "x".repeat(201), "luc": 1}}), json!({"1": {"ten": "x", "luc": -1}}),
              json!({"1": {"ten": "x", "luc": 1.5}}), json!({"1": {"ten": "x", "luc": 1, "them": 0}}), json!({"1": {"ten": "x"}}),
              json!({"1": "x"}), json!({"1".repeat(41): {"ten": "x", "luc": 1}})] {
        assert!(u::validate("ui.azTenNhom", &v).is_err(), "{v}");
    }
    let nhieu: Map<String, Value> = (0..2001).map(|i| (i.to_string(), json!({"ten": "x", "luc": 1}))).collect();
    assert!(u::validate("ui.azTenNhom", &Value::Object(nhieu)).is_err());
    assert!(loi("ui.azTenNhom", json!({"abc": {"ten": "x", "luc": 1}})).contains("ui.azTenNhom"));
}
