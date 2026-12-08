//! bom.db: lần chạy, dòng, bài học chờ duyệt (khung BOM) — port tests/test_bom_kho.py, cùng
//! golden xuất từ Python (rust/parity/gen/tao_tai_nguyen_bom.py): bài học nạp sẵn, khuôn JSON,
//! và 258 mẫu regex của `kiem_regex` / `re.compile`.
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::thread;

use productplanner::bom::{kho, khuon};
use productplanner::he_thong::HeThongThat;
use productplanner::paths::Paths;
use productplanner::py::{self, re_py};
use productplanner::{db, server};
use rusqlite::Connection;
use serde_json::{Map, Value, json};

struct Ca {
    t: tempfile::TempDir,
    conn: Connection,
    bom_path: PathBuf,
}

/// KhoCase.setUp: DB chính + attach bom.db.
fn ca() -> Ca {
    let t = tempfile::tempdir().unwrap();
    let conn = db::open_db(&t.path().join("p.db")).unwrap();
    let bom_path = t.path().join("bom.db");
    assert_eq!(Value::Object(kho::attach(&conn, &bom_path)), json!({"ok": true}));
    Ca { t, conn, bom_path }
}

impl Ca {
    fn bai(&self, status: Option<&str>) -> Vec<Map<String, Value>> {
        kho::danh_sach(&self.conn, status).unwrap()
    }

    fn tim(&self, kind: &str, khoa: &str, status: &str) -> Vec<Map<String, Value>> {
        self.bai(Some(status)).into_iter().filter(|b| b["kind"] == kind && b["khoa"] == khoa).collect()
    }
}

fn bc(v: Value) -> Vec<Value> {
    v.as_array().unwrap().clone()
}

// --- TestNapSan ---------------------------------------------------------------------------------

#[test]
fn test_attach_tao_bang_va_nap_san() {
    let c = ca();
    assert!(kho::available(&c.conn));
    let b = c.tim("dong_nghia", "APTOMAT KHỐI", "da_duyet");
    assert_eq!(b.len(), 1);
    assert_eq!(b[0]["gia_tri"], "MCCB");
    assert_eq!(b[0]["nguon"], "co_san");
    assert_eq!(c.tim("mac_dinh", "Contactor.tiep", "da_duyet")[0]["gia_tri"], "1NO+1NC");
    assert_eq!(c.tim("mac_dinh", "SPD.cuc", "da_duyet")[0]["gia_tri"], "3P+N");
    assert_eq!(c.tim("giai_ma", r"^SHT-?M3\b", "da_duyet")[0]["gia_tri"], json!({"khung_hang": [250]}));
    let n = c.bai(None).len();
    kho::attach(&c.conn, &c.bom_path);
    assert_eq!(c.bai(None).len(), n, "attach lần hai không được nạp trùng");
}

// --- TestBaiHoc ---------------------------------------------------------------------------------

#[test]
fn test_de_xuat_trung_tang_so_lan() {
    let c = ca();
    let a = kho::de_xuat(&c.conn, "ghi_nho", "NXM-250S/3300 160A", &json!(101), &json!("lý do"),
                         &bc(json!([{"run_id": 1, "stt": 4}])), "claude").unwrap();
    assert_eq!(a["ket_qua"], "moi");
    let b = kho::de_xuat(&c.conn, "ghi_nho", "NXM-250S/3300 160A", &json!(101), &json!("lý do"),
                         &bc(json!([{"run_id": 2, "stt": 9}])), "claude").unwrap();
    assert_eq!(Value::Object(b), json!({"id": a["id"], "ket_qua": "tang_so_lan"}));
    let bh = &c.tim("ghi_nho", "NXM-250S/3300 160A", "cho_duyet")[0];
    assert_eq!(bh["so_lan"], 2);
    assert_eq!(bh["bang_chung"].as_array().unwrap().len(), 2);
}

#[test]
fn test_de_xuat_trung_bai_da_bo_thi_bi_loai() {
    let c = ca();
    let a = kho::de_xuat(&c.conn, "mac_dinh", "SPD.imax", &json!(80), &json!("x"), &[], "claude").unwrap();
    kho::quyet(&c.conn, &a["id"], false).unwrap();
    let n = c.bai(None).len();
    let b = kho::de_xuat(&c.conn, "mac_dinh", "SPD.imax", &json!(80), &json!("x"), &[], "claude").unwrap();
    assert_eq!(b["ket_qua"], "bi_bo");
    assert_eq!(c.bai(None).len(), n);
}

#[test]
fn test_trung_bai_da_duyet_cung_gia_tri() {
    let c = ca();
    let b = kho::de_xuat(&c.conn, "dong_nghia", "APTOMAT KHỐI", &json!("MCCB"), &json!("x"), &[], "claude").unwrap();
    assert_eq!(b["ket_qua"], "da_co");
}

#[test]
fn test_sua_bai_cu() {
    let c = ca();
    let cu = c.tim("mac_dinh", "SPD.cuc", "da_duyet")[0].clone();
    let moi = kho::de_xuat(&c.conn, "mac_dinh", "SPD.cuc", &json!("4P"), &json!("tủ 3 pha 4 dây"),
                           &bc(json!([{"run_id": 3, "stt": 8}])), "claude").unwrap();
    assert_eq!(moi["ket_qua"], "sua_bai_cu");
    let bh = c.bai(Some("cho_duyet")).into_iter().find(|b| b["id"] == moi["id"]).unwrap();
    assert_eq!(bh["thay_cho"], cu["id"]);
    kho::quyet(&c.conn, &moi["id"], true).unwrap();
    let trang: Vec<(Value, Value)> = c.bai(None).into_iter().map(|b| (b["id"].clone(), b["status"].clone())).collect();
    let tim = |id: &Value| trang.iter().find(|(i, _)| i == id).unwrap().1.clone();
    assert_eq!(tim(&cu["id"]), "tat");
    assert_eq!(tim(&moi["id"]), "da_duyet");
}

#[test]
fn test_bat_tat_chi_cho_bai_da_duyet() {
    let c = ca();
    let a = kho::de_xuat(&c.conn, "ghi_nho", "X1", &json!(5), &json!("x"), &[], "claude").unwrap();
    assert!(kho::bat_tat(&c.conn, &a["id"], false).unwrap().get("error").is_some());
    let cu = c.tim("mac_dinh", "SPD.cuc", "da_duyet")[0].clone();
    assert_eq!(kho::bat_tat(&c.conn, &cu["id"], false).unwrap()["status"], "tat");
    assert_eq!(kho::bat_tat(&c.conn, &cu["id"], true).unwrap()["status"], "da_duyet");
}

#[test]
fn test_quyet_bai_da_quyet_bao_loi() {
    let c = ca();
    let a = kho::de_xuat(&c.conn, "ghi_nho", "X2", &json!(5), &json!("x"), &[], "claude").unwrap();
    kho::quyet(&c.conn, &a["id"], true).unwrap();
    assert!(kho::quyet(&c.conn, &a["id"], false).unwrap().get("error").is_some());
}

// --- TestLanChay --------------------------------------------------------------------------------

#[test]
fn test_run_dang_chay_khi_mo_lai_thanh_failed() {
    let c = ca();
    let rid = kho::tao_run(&c.conn, "excel", Some("a.xlsx"), "abc", false, "sonnet", "medium").unwrap();
    let Ca { t, conn, bom_path } = c;
    drop(conn);
    let conn = db::open_db(&t.path().join("p.db")).unwrap();
    kho::attach(&conn, &bom_path);
    let r = kho::lich_su(&conn, 10).unwrap().into_iter().find(|x| x["id"] == rid).unwrap();
    assert_eq!(r["status"], "failed");
    assert_eq!(r["error"], "App tắt giữa chừng");
}

#[test]
fn test_lich_su_moi_nhat_truoc() {
    let c = ca();
    let a = kho::tao_run(&c.conn, "excel", Some("a.xlsx"), "1", false, "sonnet", "medium").unwrap();
    let b = kho::tao_run(&c.conn, "text", None, "2", true, "opus", "high").unwrap();
    let cot = json!({"status": "done", "diem": 87.0, "out_file": "BOM_dan-chu_261003.xlsx"});
    kho::cap_nhat_run(&c.conn, b, cot.as_object().unwrap()).unwrap();
    let ls = kho::lich_su(&c.conn, 10).unwrap();
    assert_eq!(ls[..2].iter().map(|r| r["id"].clone()).collect::<Vec<_>>(), [json!(b), json!(a)]);
    assert_eq!(ls[0]["diem"], 87.0);
    assert_eq!(ls[0]["cham_toan_bo"], 1);
}

#[test]
fn test_cap_nhat_run_tu_choi_cot_la() {
    let c = ca();
    let a = kho::tao_run(&c.conn, "excel", Some("a.xlsx"), "1", false, "sonnet", "medium").unwrap();
    let e = kho::cap_nhat_run(&c.conn, a, json!({"khong_co": 1}).as_object().unwrap()).unwrap_err();
    assert_eq!((e.kieu, e.cau.as_str()), ("ValueError", "Cột lạ: ['khong_co']"));
}

#[test]
fn test_luu_dong() {
    let c = ca();
    let rid = kho::tao_run(&c.conn, "excel", Some("a.xlsx"), "1", false, "sonnet", "medium").unwrap();
    let d = json!({"stt": 1, "ten": "MCB 1P 20A", "sl": 3, "script_sku": 7, "final_sku": 7, "nguon": "script",
                   "muc": "chac"});
    kho::luu_dong(&c.conn, rid, &[d.as_object().unwrap().clone()]).unwrap();
    let r: (String, f64, String, String) = c.conn
        .query_row("SELECT ten, sl, nguon, stt FROM bom.lines WHERE run_id=?", [rid], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?)))
        .unwrap();
    assert_eq!(r, ("MCB 1P 20A".to_string(), 3.0, "script".to_string(), "1".to_string()));
}

#[test]
fn test_ket_noi_rieng() {
    let c = ca();
    let k = kho::ket_noi_rieng(&c.t.path().join("p.db"), &c.bom_path).unwrap();
    assert!(kho::available(&k));
}

// --- thêm: giao dịch, xoá, cột lạ của dòng -----------------------------------------------------------

#[test]
fn them_tay_tat_bai_cu_va_bat_lai_bai_trung() {
    let c = ca();
    let cu = c.tim("mac_dinh", "SPD.cuc", "da_duyet")[0].clone();
    let moi = kho::them_tay(&c.conn, "mac_dinh", "SPD.cuc", &json!("4P")).unwrap();
    assert_eq!((moi["status"].clone(), moi["nguon"].clone(), moi["ly_do"].clone(), moi["thay_cho"].clone()),
               (json!("da_duyet"), json!("tay"), json!("Nhập tay"), cu["id"].clone()));
    assert!(c.tim("mac_dinh", "SPD.cuc", "tat").iter().any(|b| b["id"] == cu["id"]));
    // nhập lại đúng giá trị cũ: bật lại bài cũ, tắt bài vừa nhập
    let lai = kho::them_tay(&c.conn, "mac_dinh", "SPD.cuc", &json!("3P+N")).unwrap();
    assert_eq!(lai["id"], cu["id"]);
    assert_eq!(lai["status"], "da_duyet");
    assert!(c.tim("mac_dinh", "SPD.cuc", "tat").iter().any(|b| b["id"] == moi["id"]));
    assert!(c.conn.is_autocommit());
    let e = kho::them_tay(&c.conn, "la", "x", &json!(1)).unwrap_err();
    assert_eq!((e.kieu, e.cau.as_str()), ("ValueError", "Loại bài học lạ: 'la'"));
}

#[test]
fn xoa_bai_hoc_go_thay_cho_va_xoa_run() {
    let c = ca();
    let cu = c.tim("mac_dinh", "SPD.cuc", "da_duyet")[0].clone();
    let moi = kho::de_xuat(&c.conn, "mac_dinh", "SPD.cuc", &json!("4P"), &Value::Null, &[], "tay").unwrap();
    assert_eq!(kho::xoa_bai_hoc(&c.conn, cu["id"].as_i64().unwrap()).unwrap(), json!({"ok": true}));
    let m = c.bai(Some("cho_duyet")).into_iter().find(|b| b["id"] == moi["id"]).unwrap();
    assert!(m["thay_cho"].is_null());
    assert_eq!(kho::xoa_bai_hoc(&c.conn, cu["id"].as_i64().unwrap()).unwrap(), json!({"error": "Không còn bài học này"}));

    let ids: Vec<i64> = (0..3).map(|i| kho::tao_run(&c.conn, "text", None, &i.to_string(), false, "s", "m").unwrap()).collect();
    for r in &ids {
        kho::luu_dong(&c.conn, *r, &[json!({"stt": "1"}).as_object().unwrap().clone()]).unwrap();
    }
    assert_eq!(kho::xoa_run(&c.conn, Some(&[json!(ids[0]), json!(ids[1].to_string())])).unwrap(), 2);
    assert_eq!(kho::xoa_run(&c.conn, Some(&[])).unwrap(), 0);
    let e = kho::xoa_run(&c.conn, Some(&[json!("x")])).unwrap_err();
    assert_eq!(e.kieu, "ValueError");
    assert_eq!(kho::xoa_run(&c.conn, None).unwrap(), 1);
    let n: i64 = c.conn.query_row("SELECT COUNT(*) FROM bom.lines", [], |r| r.get(0)).unwrap();
    assert_eq!(n, 0);
}

#[test]
fn luu_dong_cot_la_giu_giao_dich_dang_mo_nhu_python() {
    let c = ca();
    let rid = kho::tao_run(&c.conn, "text", None, "1", false, "s", "m").unwrap();
    let tot = json!({"stt": 1, "ten": "a"}).as_object().unwrap().clone();
    let la = json!({"stt": 2, "khong_co": 1}).as_object().unwrap().clone();
    let e = kho::luu_dong(&c.conn, rid, &[tot, la]).unwrap_err();
    assert_eq!(e.cau, "Cột lạ: ['khong_co']");
    // dòng đầu nằm trong giao dịch chưa commit; lần ghi sau commit luôn nó (sqlite3 của Python)
    assert!(!c.conn.is_autocommit());
    kho::cap_nhat_run(&c.conn, rid, json!({"status": "failed"}).as_object().unwrap()).unwrap();
    assert!(c.conn.is_autocommit());
    let n: i64 = c.conn.query_row("SELECT COUNT(*) FROM bom.lines", [], |r| r.get(0)).unwrap();
    assert_eq!(n, 1);
}

#[test]
fn bang_chung_ghi_json_ascii_nhu_python() {
    let c = ca();
    let a = kho::de_xuat(&c.conn, "ghi_nho", "Mã Đ", &json!(1), &json!("x"), &bc(json!(["ấ", "😀"])), "claude").unwrap();
    let s: String = c.conn.query_row("SELECT bang_chung FROM bom.lessons WHERE id=?", [a["id"].as_i64().unwrap()],
                                      |r| r.get(0)).unwrap();
    assert_eq!(s, "[\"\\u1ea5\", \"\\ud83d\\ude00\"]");
    let g: String = c.conn.query_row("SELECT gia_tri FROM bom.lessons WHERE khoa='MCCB'", [], |r| r.get(0)).unwrap();
    assert_eq!(g, "\"MCCB\"");
}

// --- golden Python ------------------------------------------------------------------------------------

fn fx() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/bom_kho")
}

fn doc(p: &Path) -> Value {
    serde_json::from_str(&std::fs::read_to_string(p).unwrap()).unwrap()
}

/// Bài học nạp sẵn sau attach (kind, khoa, gia_tri — chữ JSON —, status, nguon, so_lan, ly_do,
/// bang_chung, thay_cho) y như bản Python; khuôn JSON đưa cho Claude y từng ký tự.
#[test]
fn bai_hoc_san_giong_python() {
    let c = ca();
    let g = doc(&fx().join("nap_san_golden.json"));
    let mut st = c.conn.prepare("SELECT kind, khoa, gia_tri, status, nguon, so_lan, ly_do, bang_chung, thay_cho \
                                 FROM bom.lessons ORDER BY id").unwrap();
    let rs: Vec<Value> = st.query_map([], |r| {
        Ok(Value::Array((0..9).map(|i| db::gia_tri(r.get_ref(i).unwrap())).collect()))
    }).unwrap().map(Result::unwrap).collect();
    assert_eq!(Value::Array(rs), g["lessons"]);
    assert_eq!(py::json_dumps(khuon::khuon_doc()), g["khuon_doc"].as_str().unwrap());
    assert_eq!(py::json_dumps(khuon::khuon_cham()), g["khuon_cham"].as_str().unwrap());
}

/// `re.compile` (lỗi y câu) và `kiem_regex` trên 258 mẫu: lookaround, tham chiếu nhóm, cờ,
/// escape, tập ký tự, số lặp, lặp lồng lặp…
#[test]
fn kiem_regex_giong_python() {
    let g = doc(&fx().join("regex_golden.json"));
    let mut sai = Vec::new();
    for x in g.as_array().unwrap() {
        let mau = x["mau"].as_str().unwrap();
        let re = match re_py::bien_dich(mau) {
            Ok(_) => "ok".to_string(),
            Err(e @ re_py::LoiRe::Re { .. }) => e.cau(mau),
            Err(re_py::LoiRe::Tran(m)) => format!("OverflowError: {m}"),
            Err(re_py::LoiRe::GiaTri(m)) => format!("ValueError: {m}"),
        };
        if re != x["re"].as_str().unwrap() {
            sai.push(format!("re.compile({mau:?}): rs={re:?} py={:?}", x["re"]));
        }
        let (kiem, ngoai_le) = match kho::kiem_regex(&json!(mau)) {
            Ok(b) => (json!(b), Value::Null),
            Err(e) => (Value::Null, json!(format!("{}: {}", e.kieu, e.cau))),
        };
        if kiem != x["kiem"] || ngoai_le != x["ngoai_le"] {
            sai.push(format!("kiem_regex({mau:?}): rs={kiem}/{ngoai_le} py={}/{}", x["kiem"], x["ngoai_le"]));
        }
    }
    assert!(g.as_array().unwrap().len() >= 250);
    assert!(sai.is_empty(), "{} khác:\n{}", sai.len(), sai.join("\n"));
}

/// Không phải chuỗi → False; `\N{tên}` bản Rust luôn coi là tên không có (Python tra bảng tên
/// Unicode) — chặt hơn, chỉ làm bài học loại đó bị bỏ.
#[test]
fn kiem_regex_ngoai_le_rieng() {
    for v in [json!(5), Value::Null, json!(["a"]), json!({"a": 1})] {
        assert!(!kho::kiem_regex(&v).unwrap(), "{v}");
    }
    let e = re_py::bien_dich(r"\N{DIGIT ONE}").unwrap_err();
    assert_eq!(e.cau(r"\N{DIGIT ONE}"), "undefined character name 'DIGIT ONE' at position 0");
    assert!(kho::kiem_regex(&json!(r"^NXM-?(\d+)")).unwrap());
}

// --- server -----------------------------------------------------------------------------------------

/// server::build nối bom.db cạnh DB (nạp sẵn bài học); lần chạy dở khi tắt → failed lúc mở lại.
#[test]
fn server_build_attach_bom_va_run_do_thanh_failed() {
    let t = tempfile::tempdir().unwrap();
    let mo = || Arc::new(server::build(0, Paths::tai(t.path(), Some(t.path().to_path_buf()), None), Arc::new(HeThongThat),
                                       false).unwrap());
    let h = mo();
    h.app.autozalo.tat(); // không nối CDP thật trong test
    let h2 = h.clone();
    let chay = thread::spawn(move || server::run(&h2));
    assert!(t.path().join("bom.db").is_file());
    assert!(h.app.run_locked(kho::available));
    assert_eq!(*h.app.bom_path.lock().unwrap(), Some(t.path().join("bom.db")));
    let rid = h.app.run_locked(|c| kho::tao_run(c, "text", None, "x", false, "sonnet", "medium").unwrap());
    let n = h.app.run_locked(|c| kho::danh_sach(c, None).unwrap().len());
    assert_eq!(n, 48);
    server::stop(&h);
    chay.join().unwrap();

    let h = mo();
    let r = h.app.run_locked(|c| kho::lich_su(c, 10).unwrap());
    assert_eq!((r[0]["id"].clone(), r[0]["status"].clone(), r[0]["error"].clone()),
               (json!(rid), json!("failed"), json!("App tắt giữa chừng")));
    assert!(!r[0]["finished_at"].is_null());
    assert_eq!(h.app.run_locked(|c| kho::danh_sach(c, None).unwrap().len()), 48);
    server::stop(&h);
}
