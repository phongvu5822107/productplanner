//! `clone` — port tests/test_clone.py (trừ TestTuaNguoc → tests/history.rs),
//! test_clone_savepoint.py, phần gọi clone của test_cot_*.py, test_dat_hang_du_lieu.py;
//! + đường dẫn có dấu/khoảng trắng + so khớp DB với bản Python trên master_mau.xlsx.
mod common;

use std::path::{Path, PathBuf};
use std::sync::Mutex;

use common::mau_excel::{BASIC_HEADERS, Dong, GiaTri, Wb, chu, cot, dong, make_workbook, perm_headers, sku, so};
use productplanner::clone::{self, CloneOpts};
use productplanner::columns as c;
use productplanner::db;
use productplanner::he_thong::HeThongThat;
use rusqlite::Connection;
use serde_json::{Map, Value};

type Dict = Map<String, Value>;

fn s(v: &Value) -> &str {
    v.as_str().unwrap_or_else(|| panic!("không phải chuỗi: {v}"))
}

fn i(v: &Value) -> i64 {
    v.as_i64().unwrap_or_else(|| panic!("không phải số nguyên: {v}"))
}

fn f(v: &Value) -> f64 {
    v.as_f64().unwrap_or_else(|| panic!("không phải số: {v}"))
}

struct Ca {
    _t: tempfile::TempDir,
    xlsx: PathBuf,
    conn: Connection,
}

impl Ca {
    fn moi() -> Ca {
        let t = tempfile::tempdir().unwrap();
        Ca { xlsx: t.path().join("master.xlsx"), conn: db::open_db(Path::new(":memory:")).unwrap(), _t: t }
    }

    fn wb(&self, rows: &[Dong], o: &Wb) {
        make_workbook(&self.xlsx, rows, o);
    }

    fn run_opts(&self, force: bool, hong_update: Option<&str>) -> Dict {
        let o = CloneOpts { source_path: Some(self.xlsx.clone()), trigger: "test".into(), force,
                            hong_update: hong_update.map(String::from) };
        clone::run(&self.conn, &HeThongThat, &o).unwrap()
    }

    fn run(&self) -> Dict {
        self.run_opts(false, None)
    }

    fn run_force(&self) -> Dict {
        self.run_opts(true, None)
    }

    fn query(&self, sql: &str, args: impl rusqlite::Params) -> Vec<Dict> {
        let mut st = self.conn.prepare(sql).unwrap();
        st.query_map(args, |r| db::dong_map(r)).unwrap().map(Result::unwrap).collect()
    }

    fn changes(&self, run_id: &Value) -> Vec<Dict> {
        self.query("SELECT * FROM changes WHERE run_id = ? ORDER BY id", [i(run_id)])
    }

    fn product(&self, model_norm: &str) -> Option<Dict> {
        self.query("SELECT * FROM products WHERE model_norm = ?", [model_norm]).into_iter().next()
    }

    fn sp(&self, model_norm: &str) -> Dict {
        self.product(model_norm).unwrap_or_else(|| panic!("không có {model_norm}"))
    }
}

fn mac_dinh() -> Wb {
    Wb::default()
}

fn kinds(rows: &[Dict]) -> Vec<&str> {
    rows.iter().map(|x| s(&x["kind"])).collect()
}

// --- TestLanDauVaKhongDoi --------------------------------------------------------

#[test]
fn test_clone_lan_dau_ghi_du_san_pham() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[("FOB", so(12.5))]), sku("XYZ-200", &[])], &mac_dinh());
    let r = ca.run();
    assert_eq!(s(&r["status"]), "OK");
    assert_eq!(i(&r["rows_read"]), 2);
    assert_eq!(i(&r["rows_new"]), 2);
    assert_eq!(f(&ca.sp("ABC-100")["fob_usd"]), 12.5);
}

#[test]
fn test_file_khong_doi_thi_bo_qua() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[])], &mac_dinh());
    ca.run();
    let r2 = ca.run();
    assert_eq!(s(&r2["status"]), "SKIPPED");
    assert_eq!(i(&r2["cells_changed"]), 0);
}

#[test]
fn test_bo_qua_van_ghi_mot_dong_log() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[])], &mac_dinh());
    ca.run();
    ca.run();
    let n: i64 = ca.conn.query_row("SELECT COUNT(*) FROM sync_runs", [], |r| r.get(0)).unwrap();
    assert_eq!(n, 2);
}

#[test]
fn test_ghi_file_giong_het_van_bo_qua_du_mtime_doi() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[])], &mac_dinh());
    ca.run();
    let data = std::fs::read(&ca.xlsx).unwrap();
    std::fs::write(&ca.xlsx, data).unwrap();
    assert_eq!(s(&ca.run()["status"]), "SKIPPED");
}

// --- TestPhatHienThayDoi --------------------------------------------------------

#[test]
fn test_sua_cot_theo_doi_sinh_dung_mot_dong() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[("FOB", so(12.0))])], &mac_dinh());
    ca.run();
    ca.wb(&[sku("ABC-100", &[("FOB", so(15.0))])], &mac_dinh());
    let r = ca.run();
    let rows = ca.changes(&r["run_id"]);
    assert_eq!(rows.len(), 1);
    let row = &rows[0];
    assert_eq!(s(&row["kind"]), "VALUE");
    assert_eq!(s(&row["field"]), "fob_usd");
    assert_eq!(s(&row["label"]), "FOB");
    assert_eq!((s(&row["old_value"]), s(&row["new_value"])), ("12.0", "15.0"));
    assert_eq!(row["sku_id"], ca.sp("ABC-100")["sku_id"]);
    assert_eq!((i(&r["rows_changed"]), i(&r["cells_changed"])), (1, 1));
}

#[test]
fn test_sua_cot_khong_theo_doi_cap_nhat_nhung_khong_log() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[("Mô tả", chu("Aptomat 100A"))])], &mac_dinh());
    ca.run();
    ca.wb(&[sku("ABC-100", &[("Mô tả", chu("Aptomat 125A"))])], &mac_dinh());
    let r = ca.run();
    assert_eq!(s(&ca.sp("ABC-100")["description"]), "Aptomat 125A");
    assert!(ca.changes(&r["run_id"]).is_empty());
    assert_eq!((i(&r["rows_changed"]), i(&r["cells_changed"])), (1, 0));
}

#[test]
fn test_sua_cot_phan_quyen_khong_theo_doi_cap_nhat_nhung_khong_log() {
    let ca = Ca::moi();
    let o = Wb { extra_headers: perm_headers(41, 49), ..Default::default() };
    ca.wb(&[sku("ABC-100", &[("TBP", so(1000.0))])], &o);
    ca.run();
    ca.wb(&[sku("ABC-100", &[("TBP", so(2000.0))])], &o);
    let r = ca.run();
    // "TBP" trùng tên ở cả hai khối nên nhãn sau (khối Đại Lý, cột 49) thắng khi ghi.
    assert_eq!(f(&ca.sp("ABC-100")["profit_dealer_tbp"]), 2000.0);
    assert!(ca.changes(&r["run_id"]).is_empty());
    assert_eq!((i(&r["rows_changed"]), i(&r["cells_changed"])), (1, 0));
}

#[test]
fn test_sua_extra_khong_log() {
    let ca = Ca::moi();
    let o = Wb { extra_headers: cot(&[(50, "Ghi chú lạ")]), ..Default::default() };
    ca.wb(&[sku("ABC-100", &[("Ghi chú lạ", chu("a"))])], &o);
    ca.run();
    ca.wb(&[sku("ABC-100", &[("Ghi chú lạ", chu("b"))])], &o);
    let r = ca.run();
    assert!(s(&ca.sp("ABC-100")["extra"]).contains("\"b\""));
    assert!(ca.changes(&r["run_id"]).is_empty());
}

#[test]
fn test_so_sanh_sau_khi_ep_kieu_khong_sinh_thay_doi_gia() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[("FOB", so(26.5))])], &mac_dinh());
    ca.run();
    ca.wb(&[sku("ABC-100", &[("FOB", so(26.50))])], &mac_dinh());
    assert_eq!(i(&ca.run_force()["cells_changed"]), 0);
}

#[test]
fn test_khoang_trang_thua_trong_chuoi_khong_tinh_la_doi() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[("Mô tả", chu("Aptomat 100A"))])], &mac_dinh());
    ca.run();
    ca.wb(&[sku("ABC-100", &[("Mô tả", chu("  Aptomat 100A "))])], &mac_dinh());
    assert_eq!(i(&ca.run_force()["cells_changed"]), 0);
}

#[test]
fn test_trong_sang_co_gia_tri_va_nguoc_lai() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[])], &mac_dinh());
    ca.run();
    ca.wb(&[sku("ABC-100", &[("FOB", so(12.0))])], &mac_dinh());
    let r2 = ca.run();
    let row = &ca.changes(&r2["run_id"])[0];
    assert_eq!((s(&row["kind"]), &row["old_value"], s(&row["new_value"])), ("VALUE", &Value::Null, "12.0"));
    ca.wb(&[sku("ABC-100", &[])], &mac_dinh());
    let r3 = ca.run();
    let row = &ca.changes(&r3["run_id"])[0];
    assert_eq!((s(&row["old_value"]), &row["new_value"]), ("12.0", &Value::Null));
}

#[test]
fn test_sku_moi_mot_dong_model_added_khong_kem_o() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[])], &mac_dinh());
    ca.run();
    ca.wb(&[sku("ABC-100", &[]), sku("NEW-1", &[("FOB", so(5.0)), ("Giá List", so(9.0))])], &mac_dinh());
    let r = ca.run();
    let rows = ca.changes(&r["run_id"]);
    assert_eq!(rows.len(), 1);
    assert_eq!(s(&rows[0]["kind"]), "MODEL_ADDED");
    assert_eq!(rows[0]["sku_id"], ca.sp("NEW-1")["sku_id"]);
    assert!(rows[0]["field"].is_null());
    assert!(rows[0]["old_value"].is_null());
    assert_eq!((i(&r["rows_new"]), i(&r["cells_changed"])), (1, 1));
}

#[test]
fn test_cells_changed_dem_so_dong_log() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[("FOB", so(1.0))]), sku("XYZ-200", &[("FOB", so(1.0))])], &mac_dinh());
    ca.run();
    let o = Wb { extra_headers: cot(&[(21, "Chi phí nhập khẩu")]), ..Default::default() };
    ca.wb(&[sku("ABC-100", &[("FOB", so(2.0)), ("Chi phí nhập khẩu", so(0.04))]),
            sku("XYZ-200", &[("FOB", so(3.0))])], &o);
    let r = ca.run();
    assert_eq!(i(&r["cells_changed"]), 3);
    assert_eq!(ca.changes(&r["run_id"]).len(), 3);
}

// --- TestVongDoiSku -------------------------------------------------------------

#[test]
fn test_sku_bien_mat_khong_bi_xoa() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[]), sku("XYZ-200", &[])], &mac_dinh());
    ca.run();
    ca.wb(&[sku("ABC-100", &[])], &mac_dinh());
    let r = ca.run();
    let row = ca.product("XYZ-200").expect("SKU biến mất khỏi Excel không được xoá khỏi DB");
    assert_eq!(i(&row["is_present"]), 0);
    assert_eq!(i(&r["rows_gone"]), 1);
    let logs = ca.changes(&r["run_id"]);
    assert_eq!(kinds(&logs), ["MODEL_REMOVED"]);
    assert_eq!(logs[0]["sku_id"], row["sku_id"]);
}

#[test]
fn test_sku_quay_lai_la_model_added_cung_sku_id() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[]), sku("XYZ-200", &[])], &mac_dinh());
    ca.run();
    let truoc = ca.sp("XYZ-200")["sku_id"].clone();
    ca.wb(&[sku("ABC-100", &[])], &mac_dinh());
    ca.run();
    ca.wb(&[sku("ABC-100", &[]), sku("XYZ-200", &[])], &mac_dinh());
    let r = ca.run();
    assert_eq!(i(&ca.sp("XYZ-200")["is_present"]), 1);
    assert_eq!(ca.sp("XYZ-200")["sku_id"], truoc);
    assert_eq!((i(&r["rows_new"]), i(&r["rows_returned"])), (1, 0));
    assert_eq!(i(&r["rows_changed"]), 0, "SKU quay lại không được đếm thêm vào rows_changed");
    assert_eq!(kinds(&ca.changes(&r["run_id"])), ["MODEL_ADDED"]);
}

#[test]
fn test_sku_quay_lai_khong_ghi_value_du_gia_doi() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[]), sku("XYZ-200", &[("FOB", so(1.0))])], &mac_dinh());
    ca.run();
    ca.wb(&[sku("ABC-100", &[])], &mac_dinh());
    ca.run();
    ca.wb(&[sku("ABC-100", &[]), sku("XYZ-200", &[("FOB", so(9.0))])], &mac_dinh());
    let r = ca.run();
    assert_eq!(kinds(&ca.changes(&r["run_id"])), ["MODEL_ADDED"]);
    assert_eq!(f(&ca.sp("XYZ-200")["fob_usd"]), 9.0);
    assert_eq!(i(&r["cells_changed"]), 1);
}

#[test]
fn test_sku_id_khong_doi_qua_cac_lan_clone() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[])], &mac_dinh());
    ca.run();
    let first = ca.sp("ABC-100")["sku_id"].clone();
    ca.wb(&[sku("ABC-100", &[("FOB", so(99.0))])], &mac_dinh());
    ca.run();
    assert_eq!(ca.sp("ABC-100")["sku_id"], first);
}

#[test]
fn test_ma_chuan_hoa_bo_khoang_trang_va_dau() {
    let ca = Ca::moi();
    ca.wb(&[sku("TGB1NLE-63Y/3P C16 30mA", &[])], &mac_dinh());
    ca.run();
    assert!(ca.product("TGB1NLE-63Y/3PC1630MA").is_some());
}

// --- TestThamSoDong2 ------------------------------------------------------------

fn wb_tham_so(ca: &Ca, rows: &[Dong], params: &[(&str, GiaTri)]) {
    let o = Wb { extra_headers: cot(&[(23, "Giá NK (VND)"), (35, "Bán Lẻ")]),
                 params: params.iter().map(|(k, v)| (k.to_string(), v.clone())).collect(), ..Default::default() };
    ca.wb(rows, &o);
}

#[test]
fn test_lan_dau_khong_sinh_param() {
    let ca = Ca::moi();
    wb_tham_so(&ca, &[sku("ABC-100", &[])], &[("W", so(26500.0)), ("AI", so(0.3))]);
    let r = ca.run();
    assert_eq!(kinds(&ca.changes(&r["run_id"])), ["MODEL_ADDED"]);
}

#[test]
fn test_doi_ty_gia_sinh_mot_dong_param() {
    let ca = Ca::moi();
    wb_tham_so(&ca, &[sku("ABC-100", &[])], &[("W", so(26500.0)), ("AI", so(0.3))]);
    ca.run();
    wb_tham_so(&ca, &[sku("ABC-100", &[])], &[("W", so(26800.0)), ("AI", so(0.3))]);
    let r = ca.run();
    let rows = ca.changes(&r["run_id"]);
    assert_eq!(rows.len(), 1);
    let row = &rows[0];
    assert_eq!(s(&row["kind"]), "PARAM");
    assert!(row["sku_id"].is_null());
    assert_eq!((s(&row["field"]), s(&row["label"])), ("23", "Giá NK (VND)"));
    assert_eq!((s(&row["old_value"]), s(&row["new_value"])), ("26500.0", "26800.0"));
    assert_eq!(i(&r["cells_changed"]), 1);
}

#[test]
fn test_tham_so_mat_va_moi() {
    let ca = Ca::moi();
    wb_tham_so(&ca, &[sku("ABC-100", &[])], &[("W", so(26500.0))]);
    ca.run();
    wb_tham_so(&ca, &[sku("ABC-100", &[])], &[("AI", so(0.3))]);
    let r = ca.run();
    let rows = ca.changes(&r["run_id"]);
    let theo = |field: &str| rows.iter().find(|x| s(&x["field"]) == field).unwrap().clone();
    assert_eq!((s(&theo("23")["old_value"]), &theo("23")["new_value"]), ("26500.0", &Value::Null));
    assert_eq!((&theo("35")["old_value"], s(&theo("35")["new_value"])), (&Value::Null, "0.3"));
    assert_eq!(s(&theo("35")["label"]), "Bán Lẻ");
}

#[test]
fn test_tham_so_khong_doi_khong_log() {
    let ca = Ca::moi();
    wb_tham_so(&ca, &[sku("ABC-100", &[])], &[("W", so(26500.0))]);
    ca.run();
    wb_tham_so(&ca, &[sku("ABC-100", &[("FOB", so(1.0))])], &[("W", so(26500.0))]);
    let r = ca.run();
    assert_eq!(kinds(&ca.changes(&r["run_id"])), ["VALUE"]);
}

#[test]
fn test_tham_so_bool_khong_sinh_param_gia() {
    let ca = Ca::moi();
    wb_tham_so(&ca, &[sku("ABC-100", &[])], &[("W", GiaTri::Bool(true))]);
    ca.run();
    wb_tham_so(&ca, &[sku("ABC-100", &[])], &[("W", GiaTri::Bool(true))]);
    let r = ca.run_force();
    assert!(kinds(&ca.changes(&r["run_id"])).is_empty());
}

static VET: Mutex<Vec<String>> = Mutex::new(Vec::new());

#[test]
fn test_save_params_khong_commit_rieng() {
    // _finish_run là điểm commit duy nhất: đúng một COMMIT cho cả lần chạy.
    let mut ca = Ca::moi();
    wb_tham_so(&ca, &[sku("ABC-100", &[])], &[("W", so(26500.0)), ("AI", so(0.3))]);
    ca.run();
    wb_tham_so(&ca, &[sku("ABC-100", &[])], &[("W", so(26800.0)), ("AI", so(0.3))]);
    VET.lock().unwrap().clear();
    use rusqlite::trace::{TraceEvent, TraceEventCodes};
    ca.conn.trace_v2(TraceEventCodes::SQLITE_TRACE_STMT, Some(|e: TraceEvent<'_>| {
        if let TraceEvent::Stmt(_, sql) = e {
            VET.lock().unwrap().push(sql.to_string());
        }
    })).unwrap();
    let r = ca.run();
    ca.conn.trace_v2(TraceEventCodes::SQLITE_TRACE_STMT, None::<fn(TraceEvent<'_>)>).unwrap();
    assert_eq!(s(&r["status"]), "OK");
    let vet = VET.lock().unwrap();
    assert_eq!(vet.iter().filter(|x| x.as_str() == "COMMIT").count(), 1, "{vet:?}");
    let _ = &mut ca;
}

// --- TestSchemaDrift ------------------------------------------------------------

#[test]
fn test_cot_la_vao_extra_khong_lam_vo_clone() {
    let ca = Ca::moi();
    let o = Wb { extra_headers: cot(&[(56, "Xuất xứ")]), ..Default::default() };
    ca.wb(&[dong(&[("Hãng", chu("Tengen")), ("Model", chu("ABC-100")), ("Xuất xứ", chu("Trung Quốc"))])], &o);
    let r = ca.run();
    assert_eq!(s(&r["status"]), "OK");
    let extra: Value = serde_json::from_str(s(&ca.sp("ABC-100")["extra"])).unwrap();
    assert_eq!(s(&extra["Xuất xứ"]), "Trung Quốc");
}

#[test]
fn test_cot_la_duoc_ghi_vao_schema_log() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[])], &Wb { extra_headers: cot(&[(56, "Xuất xứ")]), ..Default::default() });
    let r = ca.run();
    let rows = ca.query("SELECT * FROM schema_log WHERE run_id = ? AND status = 'EXTRA'", [i(&r["run_id"])]);
    assert!(rows.iter().any(|x| s(&x["header_text"]) == "Xuất xứ"));
}

#[test]
fn test_thieu_cot_bat_buoc_thi_dung_han() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[])], &mac_dinh());
    ca.run();
    let o = Wb { drop_headers: vec!["Model".into()], extra_headers: cot(&[(56, "Mã hàng")]), ..Default::default() };
    ca.wb(&[dong(&[("Hãng", chu("Tengen")), ("Mã hàng", chu("ABC-100"))])], &o);
    let r = ca.run();
    assert_eq!(s(&r["status"]), "NEEDS_REVIEW");
    assert!(s(&r["note"]).contains("model"));
    assert!(ca.changes(&r["run_id"]).is_empty(), "NEEDS_REVIEW không được ghi một ô nào");
    assert_eq!(i(&ca.sp("ABC-100")["is_present"]), 1, "dữ liệu cũ phải nguyên vẹn");
}

#[test]
fn test_thieu_cot_gia_khong_chan_clone_nhung_co_ghi_nhan() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[])], &Wb { drop_headers: vec!["Giá List".into()], ..Default::default() });
    let r = ca.run();
    assert_eq!(s(&r["status"]), "OK");
    assert!(s(&r["note"]).contains("list_price"));
}

// --- TestCanhBao ----------------------------------------------------------------

#[test]
fn test_hai_dong_cung_model_thi_dong_dau_thang() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[("Giá List", so(111.0))]), sku("ABC-100", &[("Giá List", so(999.0))])], &mac_dinh());
    let r = ca.run();
    assert_eq!(f(&ca.sp("ABC-100")["list_price"]), 111.0);
    let warn = ca.query("SELECT * FROM run_warnings WHERE run_id = ? AND kind = 'DUP_MODEL'", [i(&r["run_id"])]);
    assert_eq!(warn.len(), 1);
}

#[test]
fn test_dong_trong_model_bi_bo_qua() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[]), dong(&[("Hãng", chu("Tengen")), ("Mô tả", chu("rác"))])], &mac_dinh());
    let r = ca.run();
    assert_eq!(i(&r["rows_read"]), 1);
    let n: i64 = ca.conn.query_row("SELECT COUNT(*) FROM run_warnings WHERE kind = 'EMPTY_MODEL'", [], |r| r.get(0)).unwrap();
    assert_eq!(n, 1);
}

// --- TestBaoVeFileGoc -----------------------------------------------------------

#[test]
fn test_file_xlsx_khong_bi_ghi() {
    let ca = Ca::moi();
    ca.wb(&[sku("ABC-100", &[])], &mac_dinh());
    let truoc = std::fs::read(&ca.xlsx).unwrap();
    ca.run();
    assert_eq!(std::fs::read(&ca.xlsx).unwrap(), truoc);
}

// --- test_clone_savepoint.py :: TestSavepointKhiClone -----------------------------

fn hai_lan_lan_sau_hong(ca: &Ca) -> Dict {
    ca.wb(&[sku("ABC-100", &[("Giá List", so(100.0))])], &mac_dinh());
    ca.run();
    // NEW-1 đứng trước để nó ĐÃ được ghi vào DB khi lỗi xảy ra ở ABC-100.
    ca.wb(&[sku("NEW-1", &[("Giá List", so(5.0))]), sku("ABC-100", &[("Giá List", so(200.0))])], &mac_dinh());
    ca.run_opts(false, Some("ValueError: giả lập lỗi giữa chừng"))
}

#[test]
fn test_loi_giua_chung_tra_ve_failed_voi_ly_do_that() {
    let ca = Ca::moi();
    let r = hai_lan_lan_sau_hong(&ca);
    assert_eq!(s(&r["status"]), "FAILED");
    assert!(s(&r["error"]).contains("ValueError"));
    assert!(s(&r["error"]).contains("giả lập lỗi giữa chừng"));
}

#[test]
fn test_lan_chay_that_bai_van_con_trong_sync_runs() {
    let ca = Ca::moi();
    let r = hai_lan_lan_sau_hong(&ca);
    let row = ca.query("SELECT status, error FROM sync_runs WHERE run_id=?", [i(&r["run_id"])]);
    assert_eq!(row.len(), 1);
    assert_eq!(s(&row[0]["status"]), "FAILED");
}

#[test]
fn test_du_lieu_san_pham_khong_bi_ghi_do() {
    let ca = Ca::moi();
    let r = hai_lan_lan_sau_hong(&ca);
    assert_eq!(f(&ca.sp("ABC-100")["list_price"]), 100.0);
    assert!(ca.product("NEW-1").is_none());
    assert!(ca.changes(&r["run_id"]).is_empty());
}

#[test]
fn test_lan_clone_sau_do_chay_binh_thuong() {
    let ca = Ca::moi();
    hai_lan_lan_sau_hong(&ca);
    let r3 = ca.run();
    assert_eq!(s(&r3["status"]), "OK");
    assert_eq!(f(&ca.sp("ABC-100")["list_price"]), 200.0);
    assert!(ca.product("NEW-1").is_some());
}

// --- test_cot_phan_quyen.py (phần gọi clone) -----------------------------------------

#[test]
fn test_gia_tri_16_cot_vao_dung_cot_rieng() {
    let ca = Ca::moi();
    let mut header = cot(&BASIC_HEADERS);
    header.extend(perm_headers(42, 50));
    let o = Wb { headers: Some(header), block_titles: Some(vec![(45, "Lợi nhuận phân quyền theo kênh Tủ Bảng".into()),
                                                                 (52, "Lợi nhuận phân quyền theo kênh Đại Lý".into())]),
                 ..Default::default() };
    // Hai khối cùng tên cột nên phải ghi theo chỉ số, không theo nhãn.
    let mut o = o;
    for k in 0..8u32 {
        o.o_them.push((c::ROW_DATA_START as u32, 42 + k, so(100.0 + k as f64)));
        o.o_them.push((c::ROW_DATA_START as u32, 50 + k, so(200.0 + k as f64)));
    }
    ca.wb(&[sku("ABC-100", &[])], &o);
    ca.run();
    let p = ca.sp("ABC-100");
    assert_eq!(f(&p["profit_panel_tbp"]), 100.0);
    assert_eq!(f(&p["pct_profit_panel_tgd"]), 107.0);
    assert_eq!(f(&p["profit_dealer_tbp"]), 200.0);
    assert_eq!(f(&p["pct_profit_dealer_tgd"]), 207.0);
}

/// Đường dẫn Excel từ DB thật, chỉ đọc (mode=ro, rồi immutable=1) — không có thì bỏ qua.
fn duong_dan_excel_that() -> Option<PathBuf> {
    let db_path = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../data/productplanner.db");
    if !db_path.is_file() {
        eprintln!("bỏ qua: chưa có data/productplanner.db");
        return None;
    }
    let mut path = None;
    for uri in [format!("file:{}?mode=ro", db_path.display()), format!("file:{}?mode=ro&immutable=1", db_path.display())] {
        let Ok(conn) = Connection::open_with_flags(&uri, rusqlite::OpenFlags::SQLITE_OPEN_READ_ONLY | rusqlite::OpenFlags::SQLITE_OPEN_URI) else { continue };
        if let Ok(v) = conn.query_row("SELECT value FROM settings WHERE key = 'source_path'", [], |r| r.get::<_, Option<String>>(0)) {
            path = v;
            break;
        }
    }
    let path = path.map(PathBuf::from).filter(|p| p.is_file());
    if path.is_none() {
        eprintln!("bỏ qua: chưa cấu hình đường dẫn Excel, hoặc file không có");
    }
    path
}

#[test]
fn test_khong_cot_nao_roi_mat() {
    let Some(path) = duong_dan_excel_that() else { return };
    let (hm, _, _) = clone::read_sheet(&path).unwrap();
    let nhan: Vec<&str> = hm.extra.iter().map(|(_, l)| l.as_str()).collect();
    let duy_nhat: std::collections::HashSet<&&str> = nhan.iter().collect();
    assert_eq!(nhan.len(), duy_nhat.len(), "có nhãn extra trùng nhau, dữ liệu sẽ bị đè");
    assert_eq!(hm.headers.len(), hm.resolved.len() + nhan.len() + hm.duplicates.len(), "cột rơi mất");
}

#[test]
fn test_16_cot_phan_quyen_deu_duoc_map() {
    let Some(path) = duong_dan_excel_that() else { return };
    let (hm, _, _) = clone::read_sheet(&path).unwrap();
    let thieu: Vec<&str> = c::CORE.iter().filter(|col| col.by_position && hm.missing.contains(&col.key)).map(|col| col.key).collect();
    assert!(thieu.is_empty(), "cột phân quyền không map được: {thieu:?}");
}

// --- test_cot_mo_rong.py :: TestCloneVaXuat (phần clone) ----------------------------

#[test]
fn test_clone_dung_kieu_va_extra_rong() {
    let ca = Ca::moi();
    let mut moi: Vec<String> = vec!["Chi phí vận chuyển\n(từ kho đến khách hàng)".into(),
        "Chi phí lương nhân sự trực tiếp bán hàng".into(), "Chi phí Marketing".into(),
        "Chi phí khác (dịch vụ, commission...)".into()];
    moi.extend((1..=12).map(|k| format!("SO T{k}")));
    moi.extend(["SO 2026 (Updating)", "Tần suất", "Số tháng bán hàng", "Trạng thái"].map(String::from));
    let hdr: Vec<(u32, String)> = moi.iter().enumerate().map(|(k, t)| (80 + k as u32, t.clone())).collect();
    ca.wb(&[sku("A-1", &[("Trạng thái", chu("TỒN CHẾT")), ("SO T4", so(17.0)), ("SO 2026 (Updating)", so(20.0)),
                         ("Chi phí Marketing", so(34174.4)), ("Tần suất", so(3.0))])],
          &Wb { extra_headers: hdr, ..Default::default() });
    ca.run();
    let r = ca.query("SELECT * FROM products", []).remove(0);
    assert_eq!(s(&r["sale_status"]), "TỒN CHẾT");
    assert_eq!(f(&r["so_m04"]), 17.0);
    assert_eq!(f(&r["so_total"]), 20.0);
    assert_eq!(f(&r["cost_marketing_vnd"]), 34174.4);
    assert_eq!(f(&r["sale_freq"]), 3.0);
    assert!(r["extra"].is_null());
}

// --- test_dat_hang_du_lieu.py :: TestDuLieuDatHang --------------------------------------

struct CaFile {
    t: tempfile::TempDir,
    conn: Connection,
}

fn hdr_dat_hang() -> Vec<(u32, String)> {
    let mut h = cot(&BASIC_HEADERS);
    h.extend(cot(&[(60, "Tổng tồn kho"), (61, "Hàng đang về")]));
    h
}

impl CaFile {
    fn moi() -> CaFile {
        let t = tempfile::tempdir().unwrap();
        let conn = db::open_db(&t.path().join("pp.db")).unwrap();
        CaFile { t, conn }
    }

    fn clone(&self, rows: &[Dong], stock_rows: Option<Vec<(&str, f64)>>) -> Dict {
        let xlsx = self.t.path().join("master.xlsx");
        make_workbook(&xlsx, rows, &Wb { headers: Some(hdr_dat_hang()),
                                         stock_rows: stock_rows.map(|v| v.into_iter().map(|(m, g)| (m.to_string(), so(g))).collect()),
                                         ..Default::default() });
        clone::run(&self.conn, &HeThongThat, &CloneOpts { source_path: Some(xlsx), trigger: "test".into(), force: true,
                                                          hong_update: None }).unwrap()
    }

    fn p(&self, model: &str) -> Dict {
        let mut st = self.conn.prepare("SELECT * FROM products WHERE model=?").unwrap();
        st.query_map([model], |r| db::dong_map(r)).unwrap().next().unwrap().unwrap()
    }
}

#[test]
fn test_hang_dang_ve_vao_cot_loi() {
    let ca = CaFile::moi();
    let r = ca.clone(&[sku("A", &[("Hàng đang về", so(350.0)), ("Tổng tồn kho", so(5.0))]), sku("B", &[])], Some(vec![]));
    assert_eq!(s(&r["status"]), "OK");
    assert_eq!(f(&ca.p("A")["incoming_qty"]), 350.0);
    assert!(ca.p("B")["incoming_qty"].is_null());
    let extra: Value = serde_json::from_str(ca.p("A")["extra"].as_str().unwrap_or("{}")).unwrap();
    assert!(extra.get("Hàng đang về").is_none());
    assert!(c::GROUPS.iter().find(|(t, _)| *t == "Tồn kho").unwrap().1.contains(&"incoming_qty"));
}

#[test]
fn test_gom_so_luong_da_giu_theo_model_chuan() {
    let ca = CaFile::moi();
    ca.clone(&[sku("A", &[]), sku("B", &[]), sku("C", &[])],
             Some(vec![("A", 3.0), ("A", 4.0), ("B", 0.0), ("KHÔNG CÓ", 9.0)]));
    assert_eq!(f(&ca.p("A")["reserved_qty"]), 7.0);
    assert_eq!(f(&ca.p("B")["reserved_qty"]), 0.0);
    assert_eq!(f(&ca.p("C")["reserved_qty"]), 0.0);
}

#[test]
fn test_thieu_sheet_stockuptodate_van_clone_ok() {
    let ca = CaFile::moi();
    let r = ca.clone(&[sku("A", &[])], None);
    assert_eq!(s(&r["status"]), "OK");
    assert!(ca.p("A")["reserved_qty"].is_null());
    let mut st = ca.conn.prepare("SELECT kind FROM run_warnings WHERE run_id=?").unwrap();
    let kinds: Vec<String> = st.query_map([i(&r["run_id"])], |r| r.get(0)).unwrap().map(Result::unwrap).collect();
    assert!(kinds.contains(&"NO_STOCK_SHEET".to_string()));
}

#[test]
fn test_doi_giu_khong_sinh_dong_sua() {
    let ca = CaFile::moi();
    ca.clone(&[sku("A", &[])], Some(vec![("A", 1.0)]));
    let r = ca.clone(&[sku("A", &[])], Some(vec![("A", 5.0)]));
    assert_eq!(i(&r["rows_changed"]), 0);
    assert_eq!(f(&ca.p("A")["reserved_qty"]), 5.0);
}

// --- Thêm cho bản Rust ------------------------------------------------------------

#[test]
fn clone_duong_dan_co_khoang_trang_va_dau() {
    let t = tempfile::tempdir().unwrap();
    let thu_muc = t.path().join("Product Agentic");
    std::fs::create_dir_all(&thu_muc).unwrap();
    let xlsx = thu_muc.join("Product Master Database.xlsx");
    make_workbook(&xlsx, &[sku("ABC-100", &[]), sku("Bộ ngắt 2P", &[])], &Wb::default());
    let conn = db::open_db(&t.path().join("pp.db")).unwrap();
    let r = clone::run(&conn, &HeThongThat, &CloneOpts { source_path: Some(xlsx.clone()), trigger: "test".into(),
                                                          force: false, hong_update: None }).unwrap();
    assert_eq!(s(&r["status"]), "OK");
    assert_eq!(i(&r["rows_read"]), 2);
    assert_eq!(db::get_setting(&conn, "source_path").as_deref(), Some(xlsx.to_str().unwrap()));
}

#[test]
fn clone_bao_loi_nhu_python() {
    // Ba lỗi người dùng hay gặp: chưa cấu hình, file không có, file không phải xlsx.
    let t = tempfile::tempdir().unwrap();
    let conn = db::open_db(Path::new(":memory:")).unwrap();
    let chay = |p: Option<PathBuf>| clone::run(&conn, &HeThongThat, &CloneOpts { source_path: p, trigger: "test".into(),
                                                                                 force: false, hong_update: None }).unwrap();
    let r = chay(None);
    assert_eq!((s(&r["status"]), s(&r["error"]), s(&r["source_path"])), ("FAILED", "Chưa cấu hình đường dẫn file Excel", ""));
    let khong = t.path().join("không có.xlsx");
    let r = chay(Some(khong.clone()));
    assert_eq!(s(&r["error"]), format!("Không tìm thấy file: {}", khong.display()));
    let hong = t.path().join("hỏng.xlsx");
    std::fs::write(&hong, b"khong phai zip").unwrap();
    let r = chay(Some(hong));
    assert_eq!((s(&r["status"]), s(&r["error"])), ("FAILED", "BadZipFile: File is not a zip file"));
    let r = chay(Some(t.path().join("x.xls")));
    assert_eq!(s(&r["status"]), "FAILED");
}

/// Python (`parity/gen/clone_py.py`) và Rust clone cùng một file vào hai DB mới — hai lần
/// (lần hai trên bản sửa: đổi giá, bỏ một dòng, thêm dòng, đổi tham số) → so_db rỗng.
#[test]
fn clone_khop_python_tren_master_mau() {
    let goc = Path::new(env!("CARGO_MANIFEST_DIR")).join("../..");
    let mau = goc.join("rust/parity/fixtures/master_mau.xlsx");
    let co_py = std::process::Command::new("python3").args(["-c", "import openpyxl"]).current_dir(&goc).status()
        .is_ok_and(|s| s.success());
    if !co_py || !goc.join("app/clone.py").is_file() {
        eprintln!("bỏ qua: không có python3 + openpyxl / app Python");
        return;
    }
    let t = tempfile::tempdir().unwrap();
    let m = t.path().join("m.xlsx");
    std::fs::copy(&mau, &m).unwrap();
    let a = t.path().join("A/productplanner.db");
    let b = t.path().join("B/productplanner.db");
    let py = |extra: &[&str]| {
        let ra = std::process::Command::new("python3").arg(goc.join("rust/parity/gen/clone_py.py"))
            .args([m.to_str().unwrap(), a.to_str().unwrap()]).args(extra).current_dir(&goc).output().unwrap();
        assert!(ra.status.success(), "{}", String::from_utf8_lossy(&ra.stderr));
    };
    let rs = |force: bool| {
        let conn = db::open_db(&b).unwrap();
        let r = clone::run(&conn, &HeThongThat, &CloneOpts { source_path: Some(m.clone()), trigger: "scheduled".into(),
                                                              force, hong_update: None }).unwrap();
        assert_eq!(s(&r["status"]), "OK", "{r:?}");
    };
    py(&["--force"]);
    rs(true);
    let khac = pp_parity::so_db::so_db(&a, &b);
    assert!(khac.is_empty(), "lần 1: {khac:#?}");
    // Lần hai: sửa file bằng openpyxl.
    let sua = std::process::Command::new("python3").arg(goc.join("rust/parity/gen/clone_py.py"))
        .args(["--sua", m.to_str().unwrap()]).current_dir(&goc).output().unwrap();
    assert!(sua.status.success(), "{}", String::from_utf8_lossy(&sua.stderr));
    py(&[]);
    rs(false);
    let khac = pp_parity::so_db::so_db(&a, &b);
    assert!(khac.is_empty(), "lần 2: {khac:#?}");
    let conn = Connection::open(&b).unwrap();
    let n: i64 = conn.query_row("SELECT COUNT(*) FROM changes WHERE run_id = 2", [], |r| r.get(0)).unwrap();
    assert!(n > 3, "lần 2 phải có thay đổi để so: {n}");
}
