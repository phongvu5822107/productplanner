//! `todo` — port tests/test_todo.py: todo.db ATTACH vào kết nối chính — việc, nhật ký, gắn
//! mã, phân loại nhắc, nhập TodoList.txt. Mọi hàm ngày nhận `today` nên test tất định.
use std::path::{Path, PathBuf};

use chrono::NaiveDate;
use productplanner::db;
use productplanner::todo;
use rusqlite::Connection;
use serde_json::{Map, Value, json};

fn hom_nay() -> NaiveDate {
    NaiveDate::from_ymd_opt(2026, 10, 8).unwrap()
}

fn m(v: Value) -> Map<String, Value> {
    match v {
        Value::Object(o) => o,
        khac => panic!("không phải object: {khac}"),
    }
}

struct Ca {
    t: tempfile::TempDir,
    conn: Connection,
    todo_path: PathBuf,
    ket_attach: Map<String, Value>,
}

impl Ca {
    fn moi() -> Ca {
        let t = tempfile::tempdir().unwrap();
        let conn = db::open_db(&t.path().join("t.db")).unwrap();
        let todo_path = t.path().join("todo.db");
        let ket_attach = todo::attach(&conn, &todo_path, None);
        Ca { t, conn, todo_path, ket_attach }
    }

    fn tmp(&self) -> &Path {
        self.t.path()
    }

    fn save(&self, data: Value) -> Value {
        todo::save_task(&self.conn, &m(data), hom_nay()).unwrap()
    }

    fn luu(&self, data: Value) -> Value {
        let r = self.save(data);
        assert!(r.get("error").is_none(), "{r}");
        r["task"].clone()
    }

    fn sua(&self, task: &Value, data: Value) -> Value {
        let mut d = m(json!({"id": task["id"], "updated_at": task["updated_at"]}));
        d.extend(m(data));
        let r = todo::save_task(&self.conn, &d, hom_nay()).unwrap();
        assert!(r.get("error").is_none(), "{r}");
        r["task"].clone()
    }

    fn them_ma(&self, models: &[&str]) -> Vec<i64> {
        models.iter().map(|md| {
            self.conn.execute("INSERT INTO products(model_norm, model, created_at, updated_at) \
                               VALUES (?, ?, '2026-01-01T00:00:00', '2026-01-01T00:00:00')",
                              [db::normalize_model(md), md.to_string()]).unwrap();
            self.conn.last_insert_rowid()
        }).collect()
    }

    fn dem(&self, bang: &str) -> i64 {
        self.conn.query_row(&format!("SELECT COUNT(*) FROM todo.{bang}"), [], |r| r.get(0)).unwrap()
    }

    /// Đặt touched_at về một thời điểm cố định — test không dựa vào đồng hồ máy.
    fn cham(&self, id: &Value, iso: &str) {
        self.conn.execute("UPDATE todo.tasks SET touched_at = ? WHERE id = ?", rusqlite::params![iso, id.as_i64()]).unwrap();
    }

    /// Tạo việc rồi đặt touched_at = hôm qua: không rơi vào nhóm "lâu không đụng".
    fn moi_viec(&self, data: Value) -> Value {
        let t = self.luu(data);
        self.cham(&t["id"], "2026-10-07T09:00:00");
        t["id"].clone()
    }

    fn get(&self, id: &Value) -> Value {
        todo::get_task(&self.conn, id, hom_nay()).unwrap()
    }

    fn list(&self, loc: Value) -> Value {
        todo::list_tasks(&self.conn, hom_nay(), &m(loc)).unwrap()
    }

    fn ten(&self, loc: Value) -> Vec<String> {
        self.list(loc)["items"].as_array().unwrap().iter().map(|t| t["title"].as_str().unwrap().to_string()).collect()
    }

    fn meta(&self, khoa: &str) -> bool {
        self.conn.query_row("SELECT 1 FROM todo.meta WHERE key = ?", [khoa], |_| Ok(())).is_ok()
    }
}

fn ids(t: &Value) -> Vec<i64> {
    t["skus"].as_array().unwrap().iter().map(|s| s["sku_id"].as_i64().unwrap()).collect()
}

// --- TestAttach ----------------------------------------------------------------------------

#[test]
fn test_attach_tao_bang_va_idempotent() {
    let c = Ca::moi();
    assert_eq!(c.ket_attach["ok"], true);
    assert_eq!(todo::attach(&c.conn, &c.todo_path, None)["ok"], true); // lần hai trên cùng kết nối
    assert!(todo::available(&c.conn));
    assert!(c.todo_path.exists());
    let bang: Vec<String> = c.conn.prepare("SELECT name FROM todo.sqlite_master WHERE type='table'").unwrap()
        .query_map([], |r| r.get(0)).unwrap().map(Result::unwrap).collect();
    for b in ["tasks", "task_logs", "task_skus", "meta"] {
        assert!(bang.contains(&b.to_string()), "{bang:?}");
    }
    let ver: String = c.conn.query_row("SELECT value FROM todo.meta WHERE key = 'schema_version'", [], |r| r.get(0)).unwrap();
    assert_eq!(ver, todo::TODO_SCHEMA_VERSION.to_string());
    assert_eq!(ver, "1");
}

#[test]
fn test_attach_file_hong_khong_nem() {
    let c = Ca::moi();
    let rac = c.tmp().join("rac.db");
    std::fs::write(&rac, "khong phai sqlite ".repeat(60)).unwrap();
    let conn = db::open_db(&c.tmp().join("khac.db")).unwrap();
    let res = todo::attach(&conn, &rac, None);
    assert_eq!(res["ok"], false);
    assert!(res["error"].as_str().is_some_and(|e| !e.is_empty()));
    assert!(!todo::available(&conn));
    // kết nối chính vẫn dùng được
    assert_eq!(conn.query_row("SELECT COUNT(*) FROM products", [], |r| r.get::<_, i64>(0)).unwrap(), 0);
}

#[test]
fn test_chua_attach_thi_available_false() {
    let c = Ca::moi();
    let conn = db::open_db(&c.tmp().join("khac.db")).unwrap();
    assert!(!todo::available(&conn));
}

// --- TestViec ------------------------------------------------------------------------------

#[test]
fn test_tao_viec_mac_dinh() {
    let c = Ca::moi();
    let t = c.luu(json!({"title": "  Chụp ảnh  "}));
    assert_eq!(t["title"], "Chụp ảnh");
    assert_eq!(t["status"], "todo");
    assert_eq!(t["priority"], "normal");
    assert!(t["due_date"].is_null() && t["remind_date"].is_null() && t["done_at"].is_null());
    assert_eq!(t["created_at"], t["updated_at"]);
    assert_eq!(t["created_at"], t["touched_at"]);
    assert_eq!((t["log_count"].clone(), t["last_log"].clone(), t["skus"].clone()), (json!(0), Value::Null, json!([])));
}

#[test]
fn test_ten_rong_bi_tu_choi() {
    let c = Ca::moi();
    assert!(c.save(json!({"title": "  "})).get("error").is_some());
    assert_eq!(c.dem("tasks"), 0);
}

#[test]
fn test_ngay_rong_la_none_ngay_sai_bi_tu_choi() {
    let c = Ca::moi();
    let t = c.luu(json!({"title": "A", "due_date": "", "remind_date": ""}));
    assert!(t["due_date"].is_null() && t["remind_date"].is_null());
    for sai in [json!({"due_date": "08/10/2026"}), json!({"remind_date": "2026-13-40"}), json!({"status": "xong"}),
                json!({"priority": "gấp"})] {
        let mut d = m(json!({"title": "B"}));
        d.extend(m(sai.clone()));
        assert!(todo::save_task(&c.conn, &d, hom_nay()).unwrap().get("error").is_some(), "{sai}");
    }
    assert_eq!(c.dem("tasks"), 1);
}

/// WebView2 bắn change với "0002-10-08" khi đang gõ dở năm — server là lớp chặn cuối.
#[test]
fn test_nam_ngoai_2000_2099_bi_tu_choi() {
    let c = Ca::moi();
    for k in ["due_date", "remind_date"] {
        for sai in ["0002-10-08", "1999-12-31", "2100-01-01"] {
            let r = c.save(json!({"title": "B", k: sai}));
            assert!(r.get("error").is_some(), "{k} {sai}");
        }
    }
    let t = c.luu(json!({"title": "A", "due_date": "2000-01-01", "remind_date": "2099-12-31"}));
    assert_eq!((t["due_date"].clone(), t["remind_date"].clone()), (json!("2000-01-01"), json!("2099-12-31")));
    assert_eq!(c.dem("tasks"), 1);
}

#[test]
fn test_luu_lech_updated_at_bi_tu_choi() {
    let c = Ca::moi();
    let t0 = c.luu(json!({"title": "A"}));
    let t1 = c.sua(&t0, json!({"title": "B"}));
    // Cùng một giây vẫn phải là hai phiên bản khác nhau.
    assert_ne!(t1["updated_at"], t0["updated_at"]);
    let res = c.save(json!({"id": t0["id"], "title": "C", "updated_at": t0["updated_at"]}));
    assert_eq!(res["error"], "Việc vừa được sửa ở nơi khác");
    assert_eq!(res["task"]["title"], "B");
    assert_eq!(c.get(&t0["id"])["task"]["title"], "B");
}

#[test]
fn test_thieu_updated_at_khi_sua_bi_tu_choi() {
    let c = Ca::moi();
    let t = c.luu(json!({"title": "A"}));
    assert!(c.save(json!({"id": t["id"], "title": "B"})).get("error").is_some());
    assert_eq!(c.get(&t["id"])["task"]["title"], "A");
}

#[test]
fn test_sua_mot_phan_giu_truong_con_lai() {
    let c = Ca::moi();
    let t = c.luu(json!({"title": "A", "priority": "high", "remind_date": "2026-10-08", "description": "mô tả"}));
    let t2 = c.sua(&t, json!({"remind_date": null}));
    assert!(t2["remind_date"].is_null());
    assert_eq!((t2["title"].clone(), t2["priority"].clone(), t2["description"].clone()), (json!("A"), json!("high"), json!("mô tả")));
}

#[test]
fn test_done_at_theo_trang_thai() {
    let c = Ca::moi();
    let t = c.luu(json!({"title": "A"}));
    let t = c.sua(&t, json!({"status": "done"}));
    assert!(!t["done_at"].is_null());
    let t = c.sua(&t, json!({"status": "doing"}));
    assert!(t["done_at"].is_null());
}

#[test]
fn test_khong_tim_thay_viec() {
    let c = Ca::moi();
    let loi = json!("Không tìm thấy việc");
    assert_eq!(todo::delete_task(&c.conn, &json!(999)).unwrap()["error"], loi);
    assert_eq!(c.get(&json!(999))["error"], loi);
    assert_eq!(todo::add_log(&c.conn, &json!(999), &json!("x"), hom_nay()).unwrap()["error"], loi);
    assert_eq!(c.save(json!({"id": 999, "title": "A", "updated_at": "x"}))["error"], loi);
}

#[test]
fn test_xoa_viec_xoa_ca_nhat_ky_va_ma() {
    let c = Ca::moi();
    let ma = c.them_ma(&["AAA-1", "BBB-2"]);
    let t = c.luu(json!({"title": "A", "sku_ids": ma}));
    todo::add_log(&c.conn, &t["id"], &json!("một"), hom_nay()).unwrap();
    todo::add_log(&c.conn, &t["id"], &json!("hai"), hom_nay()).unwrap();
    assert_eq!((c.dem("task_logs"), c.dem("task_skus")), (2, 2));
    assert_eq!(todo::delete_task(&c.conn, &t["id"]).unwrap(), json!({"ok": true}));
    assert_eq!((c.dem("tasks"), c.dem("task_logs"), c.dem("task_skus")), (0, 0, 0));
}

// --- TestNhatKy ----------------------------------------------------------------------------

#[test]
fn test_nhat_ky_them_sua_xoa() {
    let c = Ca::moi();
    let t = c.luu(json!({"title": "A"}));
    let l1 = todo::add_log(&c.conn, &t["id"], &json!("  Dòng 1  "), hom_nay()).unwrap()["log"].clone();
    let l2 = todo::add_log(&c.conn, &t["id"], &json!("Dòng 2"), hom_nay()).unwrap()["log"].clone();
    assert_eq!(l1["text"], "Dòng 1");
    assert!(l1["edited_at"].is_null());
    let got = c.get(&t["id"]);
    let chu: Vec<&str> = got["logs"].as_array().unwrap().iter().map(|x| x["text"].as_str().unwrap()).collect();
    assert_eq!(chu, ["Dòng 2", "Dòng 1"]); // mới nhất trước
    assert_eq!(got["task"]["log_count"], 2);
    assert_eq!(got["task"]["last_log"]["text"], "Dòng 2");

    let sua = todo::edit_log(&c.conn, &l1["id"], &json!("Dòng 1 đã sửa"), hom_nay()).unwrap();
    assert_eq!(sua["log"]["text"], "Dòng 1 đã sửa");
    assert!(!sua["log"]["edited_at"].is_null());
    let logs = c.get(&t["id"])["logs"].clone();
    let l2_moi = logs.as_array().unwrap().iter().find(|x| x["id"] == l2["id"]).unwrap();
    assert!(l2_moi["edited_at"].is_null());

    let xoa = todo::delete_log(&c.conn, &l2["id"], hom_nay()).unwrap();
    assert_eq!(xoa["task"]["log_count"], 1);
    assert_eq!(xoa["task"]["last_log"]["text"], "Dòng 1 đã sửa");
}

#[test]
fn test_nhat_ky_rong_bi_tu_choi() {
    let c = Ca::moi();
    let t = c.luu(json!({"title": "A"}));
    assert!(todo::add_log(&c.conn, &t["id"], &json!("   "), hom_nay()).unwrap().get("error").is_some());
    let l1 = todo::add_log(&c.conn, &t["id"], &json!("x"), hom_nay()).unwrap()["log"].clone();
    assert!(todo::edit_log(&c.conn, &l1["id"], &json!(""), hom_nay()).unwrap().get("error").is_some());
    assert_eq!(c.dem("task_logs"), 1);
}

#[test]
fn test_touched_at_doi_khi_ghi_nhat_ky_updated_at_khong() {
    let c = Ca::moi();
    let t0 = c.luu(json!({"title": "A"}));
    let t1 = todo::add_log(&c.conn, &t0["id"], &json!("một"), hom_nay()).unwrap()["task"].clone();
    assert!(t1["touched_at"].as_str() > t0["touched_at"].as_str());
    assert_eq!(t1["updated_at"], t0["updated_at"]);
    let l = c.get(&t0["id"])["logs"][0].clone();
    let t2 = todo::edit_log(&c.conn, &l["id"], &json!("sửa"), hom_nay()).unwrap()["task"].clone();
    assert!(t2["touched_at"].as_str() > t1["touched_at"].as_str());
    let t3 = todo::delete_log(&c.conn, &l["id"], hom_nay()).unwrap()["task"].clone();
    assert!(t3["touched_at"].as_str() > t2["touched_at"].as_str());
    assert_eq!(t3["updated_at"], t0["updated_at"]);
}

// --- TestMa ----------------------------------------------------------------------------------

#[test]
fn test_gan_ma_thay_toan_bo_danh_sach() {
    let c = Ca::moi();
    let ma = c.them_ma(&["AAA-1", "BBB-2"]);
    let (a, b) = (ma[0], ma[1]);
    let t = c.luu(json!({"title": "A", "sku_ids": [a, b]}));
    assert_eq!(ids(&t), [a, b]);
    let t = c.sua(&t, json!({"sku_ids": [b]}));
    assert_eq!(ids(&t), [b]);
    assert_eq!(t["skus"][0]["model"], "BBB-2"); // lấy từ main.products
    assert_eq!(c.dem("task_skus"), 1);
    let t = c.sua(&t, json!({"title": "đổi tên"})); // không gửi sku_ids → giữ nguyên
    assert_eq!(ids(&t), [b]);
}

#[test]
fn test_gan_ma_bo_trung_va_sai_kieu() {
    let c = Ca::moi();
    let a = c.them_ma(&["AAA-1"])[0];
    let t = c.luu(json!({"title": "A", "sku_ids": [a, a]}));
    assert_eq!(ids(&t), [a]);
    assert!(c.save(json!({"title": "B", "sku_ids": ["x"]})).get("error").is_some());
}

#[test]
fn test_ma_khong_con_trong_db() {
    let c = Ca::moi();
    let t = c.luu(json!({"title": "A", "sku_ids": [999999]}));
    assert_eq!(t["skus"], json!([{"sku_id": 999999, "model": null, "present": false, "missing": true}]));
}

#[test]
fn test_ma_da_roi_excel() {
    let c = Ca::moi();
    let a = c.them_ma(&["AAA-1"])[0];
    let t = c.luu(json!({"title": "A", "sku_ids": [a]}));
    assert_eq!(t["skus"], json!([{"sku_id": a, "model": "AAA-1", "present": true, "missing": false}]));
    c.conn.execute("UPDATE products SET is_present = 0 WHERE sku_id = ?", [a]).unwrap();
    let s = c.get(&t["id"])["task"]["skus"][0].clone();
    assert_eq!((s["present"].clone(), s["missing"].clone()), (json!(false), json!(false)));
}

// --- TestPhanLoai ----------------------------------------------------------------------------

fn viec(kw: Value) -> Map<String, Value> {
    let mut t = m(json!({"status": "todo", "due_date": null, "remind_date": null, "touched_at": "2026-10-07T09:00:00"}));
    t.extend(m(kw));
    t
}

/// (nhóm, số ngày, lý do) như tuple Python.
type PhanLoai = (&'static str, Option<i64>, Option<&'static str>);

#[test]
fn test_phan_loai_bien() {
    let ca: Vec<(Value, PhanLoai)> = vec![
        (json!({"due_date": "2026-10-07"}), ("overdue", Some(1), None)),
        (json!({"due_date": "2026-10-08"}), ("due", Some(0), Some("due"))),
        (json!({"remind_date": "2026-10-08"}), ("due", Some(0), Some("remind"))),
        (json!({"remind_date": "2026-10-01"}), ("due", Some(7), Some("remind"))), // số ngày kể từ ngày nhắc
        (json!({"due_date": "2026-10-11"}), ("soon", Some(3), None)),
        (json!({"due_date": "2026-10-12"}), ("other", None, None)),
        (json!({"touched_at": "2026-09-24T09:00:00"}), ("stale", Some(14), None)),
        (json!({"touched_at": "2026-09-25T09:00:00"}), ("other", None, None)),
        (json!({"due_date": "2026-10-07", "remind_date": "2026-10-08"}), ("overdue", Some(1), None)),
        (json!({"due_date": "2026-10-08", "remind_date": "2026-10-01"}), ("due", Some(0), Some("due"))),
        (json!({"due_date": "2026-10-11", "remind_date": "2026-10-01"}), ("due", Some(7), Some("remind"))), // nhắc thắng "sắp hạn"
        (json!({"remind_date": "2026-10-20", "touched_at": "2026-09-01T09:00:00"}), ("other", None, None)),
        (json!({"status": "done", "due_date": "2026-10-01"}), ("done", None, None)),
    ];
    for (kw, mong) in ca {
        assert_eq!(todo::classify(&viec(kw.clone()), hom_nay()).unwrap(), mong, "{kw}");
    }
}

// --- TestTongHopVaDanhSach ---------------------------------------------------------------------

#[test]
fn test_remind_sau_han_chot_co_co() {
    let c = Ca::moi();
    assert_eq!(c.luu(json!({"title": "A", "due_date": "2026-10-10", "remind_date": "2026-10-12"}))["remind_after_due"], true);
    assert_eq!(c.luu(json!({"title": "B", "due_date": "2026-10-10", "remind_date": "2026-10-10"}))["remind_after_due"], false);
    assert_eq!(c.luu(json!({"title": "C", "remind_date": "2026-10-12"}))["remind_after_due"], false);
    assert_eq!(c.luu(json!({"title": "D"}))["remind_after_due"], false);
}

#[test]
fn test_task_dict_co_nhom_nhan() {
    let c = Ca::moi();
    let t = c.luu(json!({"title": "A", "due_date": "2026-10-06"}));
    assert_eq!((t["group"].clone(), t["days"].clone(), t["reason"].clone()), (json!("overdue"), json!(2), Value::Null));
}

fn mot_viec_moi_nhom(c: &Ca) {
    c.moi_viec(json!({"title": "quá hạn", "due_date": "2026-10-01"}));
    c.moi_viec(json!({"title": "đến hạn", "due_date": "2026-10-08"}));
    c.moi_viec(json!({"title": "sắp hạn", "due_date": "2026-10-10"}));
    let stale = c.luu(json!({"title": "lâu"}));
    c.cham(&stale["id"], "2026-09-01T09:00:00");
    c.moi_viec(json!({"title": "còn lại"}));
    c.moi_viec(json!({"title": "xong", "status": "done", "due_date": "2026-10-01"}));
}

#[test]
fn test_summary_dem_dung() {
    let c = Ca::moi();
    mot_viec_moi_nhom(&c);
    assert_eq!(Value::Object(todo::summary(&c.conn, hom_nay()).unwrap()),
               json!({"overdue": 1, "due": 1, "soon": 1, "stale": 1, "need": 2, "open": 5}));
}

#[test]
fn test_sap_mac_dinh() {
    let c = Ca::moi();
    c.moi_viec(json!({"title": "A", "due_date": "2026-10-01", "priority": "low"}));  // quá hạn, thấp
    c.moi_viec(json!({"title": "B", "due_date": "2026-10-05", "priority": "high"})); // quá hạn, cao
    c.moi_viec(json!({"title": "C", "due_date": "2026-10-08"}));                     // đến hạn
    c.moi_viec(json!({"title": "D", "due_date": "2026-10-10", "priority": "high"})); // sắp, cao, hạn xa
    c.moi_viec(json!({"title": "E", "due_date": "2026-10-09", "priority": "high"})); // sắp, cao, hạn gần
    c.moi_viec(json!({"title": "J", "due_date": "2026-10-09"}));                     // sắp, thường
    let stale = c.luu(json!({"title": "I"}));
    c.cham(&stale["id"], "2026-09-01T09:00:00");                                     // lâu không đụng
    c.moi_viec(json!({"title": "F", "priority": "high"}));                           // còn lại, cao
    c.moi_viec(json!({"title": "H", "due_date": "2026-10-30"}));                     // còn lại, có hạn xa
    c.moi_viec(json!({"title": "G"}));                                               // còn lại, không hạn
    assert_eq!(c.ten(json!({})), ["B", "A", "C", "E", "D", "J", "I", "F", "H", "G"]);
}

#[test]
fn test_sap_theo_hach_chot_moi_tao_moi_dung() {
    let c = Ca::moi();
    let a = c.moi_viec(json!({"title": "A", "due_date": "2026-10-20"}));
    let b = c.moi_viec(json!({"title": "B"})); // không hạn → cuối
    let cc = c.moi_viec(json!({"title": "C", "due_date": "2026-10-15"}));
    c.cham(&a, "2026-10-07T12:00:00");
    c.cham(&cc, "2026-10-07T10:00:00");
    for (id, t) in [(&cc, "2026-10-01T09:00:00"), (&a, "2026-10-03T09:00:00"), (&b, "2026-10-02T09:00:00")] {
        c.conn.execute("UPDATE todo.tasks SET created_at = ? WHERE id = ?", rusqlite::params![t, id.as_i64()]).unwrap();
    }
    assert_eq!(c.ten(json!({"order": "due"})), ["C", "A", "B"]);
    assert_eq!(c.ten(json!({"order": "created"})), ["A", "B", "C"]);
    assert_eq!(c.ten(json!({"order": "touched"})), ["A", "C", "B"]); // 12:00 · 10:00 · 09:00
}

#[test]
fn test_loc_trang_thai_nhom_va_q_khong_dau() {
    let c = Ca::moi();
    c.moi_viec(json!({"title": "Cập nhật đàm phán giá MCCB", "due_date": "2026-10-01"}));
    c.moi_viec(json!({"title": "Chụp ảnh", "description": "Đàm phán lại với hãng", "status": "doing"}));
    c.moi_viec(json!({"title": "Làm quick manual", "due_date": "2026-10-08", "priority": "high"}));
    c.moi_viec(json!({"title": "Việc đã xong", "status": "done"}));
    let ten = |loc: Value| {
        let mut v = c.ten(loc);
        v.sort();
        v
    };
    assert_eq!(ten(json!({})).len(), 3); // mặc định: chưa xong
    assert_eq!(ten(json!({"status": "done"})), ["Việc đã xong"]);
    assert_eq!(ten(json!({"status": "doing"})), ["Chụp ảnh"]);
    assert_eq!(ten(json!({"status": "todo"})), ["Cập nhật đàm phán giá MCCB", "Làm quick manual"]);
    assert_eq!(ten(json!({"status": "all"})).len(), 4);
    assert_eq!(ten(json!({"q": "dam phan"})), ["Chụp ảnh", "Cập nhật đàm phán giá MCCB"]); // tên + mô tả
    assert_eq!(ten(json!({"q": "ĐÀM PHÁN mccb"})), ["Cập nhật đàm phán giá MCCB"]);      // hoa/thường, nhiều từ
    assert_eq!(ten(json!({"q": "khong co"})), Vec::<String>::new());
    assert_eq!(ten(json!({"group": "need"})), ["Cập nhật đàm phán giá MCCB", "Làm quick manual"]);
    assert_eq!(ten(json!({"group": "overdue"})), ["Cập nhật đàm phán giá MCCB"]);
    assert_eq!(ten(json!({"priority": "high"})), ["Làm quick manual"]);
}

#[test]
fn test_danh_sach_tra_total_va_summary() {
    let c = Ca::moi();
    c.moi_viec(json!({"title": "Alpha", "due_date": "2026-10-01"}));
    c.moi_viec(json!({"title": "Beta", "due_date": "2026-10-02"}));
    c.moi_viec(json!({"title": "Gamma"}));
    let res = c.list(json!({"q": "alpha"}));
    assert_eq!((res["total"].clone(), res["items"].as_array().unwrap().len()), (json!(1), 1));
    // Tổng không chạy theo bộ lọc: "K cần xử lý" không nhảy khi gõ ô lọc.
    assert_eq!(res["summary"], Value::Object(todo::summary(&c.conn, hom_nay()).unwrap()));
    assert_eq!((res["summary"]["need"].clone(), res["summary"]["open"].clone()), (json!(2), json!(3)));
}

#[test]
fn test_loc_sai_bi_tu_choi() {
    let c = Ca::moi();
    for loc in [json!({"status": "xong"}), json!({"priority": "gấp"}), json!({"group": "abc"}), json!({"order": "ngẫu nhiên"})] {
        assert!(c.list(loc.clone()).get("error").is_some(), "{loc}");
    }
}

#[test]
fn test_viec_cua_ma() {
    let c = Ca::moi();
    let ma = c.them_ma(&["AAA-1", "BBB-2"]);
    let x = c.moi_viec(json!({"title": "việc chưa xong", "sku_ids": [ma[0]]}));
    c.moi_viec(json!({"title": "việc đã xong", "sku_ids": [ma[0]], "status": "done"}));
    c.moi_viec(json!({"title": "mã khác", "sku_ids": [ma[1]]}));
    let got = todo::tasks_for_sku(&c.conn, &json!(ma[0]), hom_nay()).unwrap();
    assert_eq!(got.iter().map(|t| t["id"].clone()).collect::<Vec<_>>(), [x]);
    assert!(todo::tasks_for_sku(&c.conn, &json!(424242), hom_nay()).unwrap().is_empty());
}

// --- TestNhapTodoList ----------------------------------------------------------------------------

/// Đúng 9 dòng của Product Agentic/TodoList.txt người dùng đang giữ.
const TODOLIST_THAT: &str = "-Chụp ảnh thiết bị làm mẫu cho dự án ECOHOME | Tiến độ: chưa có\n\
-Cập nhật tiến độ cho ATS mẫu mới | Tiến độ: Đang chờ hãng gửi về cùng đơn hàng cuối tháng 11\n\
-Cập nhật tiến độ đàm phán giá MCCB 4P 1250A | Tiến độ: chờ sau ngày 08/10/2026\n\
-Lấy dữ liệu quy cách đóng gói sản phẩm cho các mã đã tồn kho | Tiến độ: chưa có\n\
-Tìm kiếm phương án thiết chống côn trùng cho biến tần | Tiến độ: chưa có\n\
-Tìm kiếm phương án đưa hàng trực tiếp từ hãng về kho MB | Tiến độ: chưa có\n\
-Giúp Aftersale Service làm quick manual | Tiến độ: chưa có\n\
-Tìm kiếm phương án sửa chữa, bảo trì và bảo hành từ xa | Tiến độ: chưa có\n\
-Tìm hiểu phương án điều khiển biến tần bằng HMI qua cổng RS485 \
(tham khảo từ INVT: HMI Wintek + Biến tần INVT) | Tiến độ: chưa có";

impl Ca {
    /// Ghi một TodoList.txt giả và trả đường dẫn.
    fn ghi(&self, noi_dung: &[u8]) -> PathBuf {
        let f = self.tmp().join("TodoList.txt");
        std::fs::write(&f, noi_dung).unwrap();
        f
    }

    fn nhap(&self, f: &Path) -> Map<String, Value> {
        todo::attach(&self.conn, &self.todo_path, Some(f))
    }

    fn tat_ca(&self) -> Vec<Value> {
        self.list(json!({"status": "all"}))["items"].as_array().unwrap().clone()
    }
}

fn so3(r: &Map<String, Value>) -> (Value, Value, Value) {
    (r["ok"].clone(), r["imported"].clone(), r["skipped"].clone())
}

#[test]
fn test_nhap_file_that() {
    let c = Ca::moi();
    let f = c.ghi(TODOLIST_THAT.as_bytes());
    let truoc = std::fs::read(&f).unwrap();
    let res = c.nhap(&f);
    assert_eq!(so3(&res), (json!(true), json!(9), json!(0)));
    let viec = c.tat_ca();
    assert_eq!(viec.len(), 9);
    // Thứ tự trong file được giữ (created_at bằng nhau → xếp theo id).
    assert_eq!(viec[0]["title"], "Chụp ảnh thiết bị làm mẫu cho dự án ECOHOME");
    assert!(viec[8]["title"].as_str().unwrap().ends_with("(tham khảo từ INVT: HMI Wintek + Biến tần INVT)"));
    for t in &viec {
        assert_eq!((t["status"].clone(), t["priority"].clone(), t["due_date"].clone(), t["remind_date"].clone()),
                   (json!("todo"), json!("normal"), Value::Null, Value::Null));
    }
    let mut ghi_chu: Vec<String> = viec.iter().filter(|t| t["log_count"] != 0)
        .flat_map(|t| c.get(&t["id"])["logs"].as_array().unwrap().iter().map(|l| l["text"].as_str().unwrap().to_string())
            .collect::<Vec<_>>())
        .collect();
    assert_eq!(viec.iter().filter(|t| t["log_count"] != 0).count(), 2);
    ghi_chu.sort();
    let mut mong = vec!["Đang chờ hãng gửi về cùng đơn hàng cuối tháng 11".to_string(), "chờ sau ngày 08/10/2026".into()];
    mong.sort();
    assert_eq!(ghi_chu, mong);
    // Nhập một chiều: file gốc không bị đụng tới.
    assert_eq!(std::fs::read(&f).unwrap(), truoc);
}

/// App không có console: kết quả nhập phải tới được giao diện, một lần.
#[test]
fn test_bao_ket_qua_nhap_dung_mot_lan() {
    let c = Ca::moi();
    c.nhap(&c.ghi(format!("{TODOLIST_THAT}\nghi chú lạc\n").as_bytes()));
    assert_eq!(todo::pop_import_note(&c.conn).unwrap(), json!({"imported": 9, "skipped": 1}));
    assert!(todo::pop_import_note(&c.conn).unwrap().is_null());
}

#[test]
fn test_khong_co_file_thi_khong_co_bao() {
    let c = Ca::moi();
    c.nhap(&c.tmp().join("khong-co.txt"));
    assert!(todo::pop_import_note(&c.conn).unwrap().is_null());
}

/// Notepad lưu BOM UTF-8 + CRLF: dòng đầu không được hỏng, tên không dính \r.
#[test]
fn test_nhap_file_bom_crlf() {
    let c = Ca::moi();
    let mut b = b"\xef\xbb\xbf".to_vec();
    b.extend(TODOLIST_THAT.replace('\n', "\r\n").as_bytes());
    let f = c.ghi(&b);
    assert!(std::fs::read(&f).unwrap().starts_with(b"\xef\xbb\xbf"));
    let res = c.nhap(&f);
    assert_eq!((res["imported"].clone(), res["skipped"].clone()), (json!(9), json!(0)));
    for t in c.tat_ca() {
        let s = t["title"].as_str().unwrap();
        assert!(!s.contains('\r') && !s.contains('\u{feff}'), "{s:?}");
    }
    let logs: Vec<String> = c.conn.prepare("SELECT text FROM todo.task_logs").unwrap().query_map([], |r| r.get(0)).unwrap()
        .map(Result::unwrap).collect();
    assert!(logs.iter().all(|l| !l.contains('\r')));
}

/// Tiếng Việt dạng tổ hợp (NFD) vẫn khớp "Tiến độ", tên lưu dạng dựng sẵn (NFC).
#[test]
fn test_nhap_file_unicode_phan_ra() {
    let c = Ca::moi();
    let f = c.ghi(productplanner::py::nfd(TODOLIST_THAT).as_bytes());
    let res = c.nhap(&f);
    assert_eq!((res["imported"].clone(), res["skipped"].clone()), (json!(9), json!(0)));
    assert_eq!(c.tat_ca()[0]["title"], "Chụp ảnh thiết bị làm mẫu cho dự án ECOHOME");
}

#[test]
fn test_dong_sai_mau_bi_bo() {
    let c = Ca::moi();
    let f = c.ghi(format!("ghi chú lạc\n\n{TODOLIST_THAT}\n   \n").as_bytes());
    let res = c.nhap(&f);
    assert_eq!((res["imported"].clone(), res["skipped"].clone()), (json!(9), json!(1)));
}

#[test]
fn test_khong_nhap_lan_hai() {
    let c = Ca::moi();
    let f = c.ghi(TODOLIST_THAT.as_bytes());
    assert_eq!(c.nhap(&f)["imported"], 9);
    c.conn.execute("DELETE FROM todo.tasks", []).unwrap();
    let res = c.nhap(&f);
    assert_eq!(so3(&res), (json!(true), json!(0), json!(0)));
    assert_eq!(c.dem("tasks"), 0);
}

#[test]
fn test_khong_nhap_khi_da_co_viec() {
    let c = Ca::moi();
    c.luu(json!({"title": "Việc có sẵn"}));
    let res = c.nhap(&c.ghi(TODOLIST_THAT.as_bytes()));
    assert_eq!((res["ok"].clone(), res["imported"].clone()), (json!(true), json!(0)));
    assert_eq!(c.dem("tasks"), 1);
}

#[test]
fn test_khong_co_file_khong_loi() {
    let c = Ca::moi();
    let res = c.nhap(&c.tmp().join("khong-co.txt"));
    assert_eq!(so3(&res), (json!(true), json!(0), json!(0)));
    // Đã thử một lần: file xuất hiện sau đó cũng không bị nhập.
    assert!(c.meta("imported_todolist"));
    assert_eq!(c.nhap(&c.ghi(TODOLIST_THAT.as_bytes()))["imported"], 0);
    assert_eq!(c.dem("tasks"), 0);
}

#[test]
fn test_attach_khong_import_from_thi_khong_dung_file() {
    let c = Ca::moi();
    c.ghi(TODOLIST_THAT.as_bytes());
    let res = todo::attach(&c.conn, &c.todo_path, None);
    assert_eq!(so3(&res), (json!(true), json!(0), json!(0)));
    assert_eq!(c.dem("tasks"), 0);
    assert!(!c.meta("imported_todolist"));
}

/// Thư mục thay cho file → lỗi đọc khác "không có file": không nhập, không ném, KHÔNG ghi
/// dấu — sửa lại file xong lần mở sau còn nhập được.
#[test]
fn test_file_khong_doc_duoc_khong_danh_dau_da_nhap() {
    let c = Ca::moi();
    std::fs::create_dir(c.tmp().join("TodoList.txt")).unwrap();
    let res = c.nhap(&c.tmp().join("TodoList.txt"));
    assert_eq!((res["ok"].clone(), res["imported"].clone()), (json!(true), json!(0)));
    assert!(res["import_error"].as_str().is_some_and(|e| !e.is_empty()), "{res:?}");
    assert!(!c.meta("imported_todolist"));
}

/// Việc thứ hai hỏng giữa chừng → không còn nửa vời, không có dấu "đã nhập"; lần sau (hết
/// lỗi) nhập đủ. Bản Python vá `todo._chen`; ở đây dòng thứ hai có tên chỉ là khoảng trắng
/// (CHECK của bảng tasks từ chối) — cùng đường lỗi SQLite giữa giao dịch.
#[test]
fn test_nhap_la_mot_giao_dich() {
    let c = Ca::moi();
    let mut dong: Vec<&str> = TODOLIST_THAT.lines().collect();
    dong.insert(1, "- | Tiến độ: chưa có");
    let f = c.ghi(dong.join("\n").as_bytes());
    let res = c.nhap(&f);
    assert_eq!(res["ok"], true);
    assert_eq!(res["imported"], 0);
    assert!(res["import_error"].as_str().is_some_and(|e| e.starts_with("IntegrityError: CHECK constraint failed")), "{res:?}");
    assert_eq!(c.dem("tasks"), 0);
    assert!(!c.meta("imported_todolist"));
    c.ghi(TODOLIST_THAT.as_bytes());
    assert_eq!(c.nhap(&f)["imported"], 9);
}
