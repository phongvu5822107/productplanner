//! Điều phối một lần bốc BOM + các route bom_* (danh mục MOCKUP, claude giả) — port
//! tests/test_bom_api.py và các ca không phải "học" của tests/test_bom_them.py.
//!
//! Lần chạy là trạng thái toàn tiến trình (như biến module Python) nên các test ở đây chạy lần
//! lượt (khoá `TUAN_TU`); Claude giả của bản Python (tests/fixtures/bom/claude_gia.py) chạy thật,
//! biến môi trường từng test đi qua `HeThongEnv`.
mod common;

use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, MutexGuard};
use std::time::{Duration, Instant};

use common::bom::mo_db_danh_muc;
use common::he_thong_env::HeThongEnv;
use common::http::post;
use common::xlsx::{self, GiaTri};
use productplanner::api::AppState;
use productplanner::bom::{chay as bom_chay, kho};
use productplanner::excel::ghi::{GiaTri as O, Kieu, SachMoi};
use productplanner::he_thong::HeThongThat;
use productplanner::paths::Paths;
use productplanner::{server, ui_settings};
use serde_json::{Value, json};

static TUAN_TU: Mutex<()> = Mutex::new(());

const CSV_CHAC: &str = "Tên,SL\nMCB 3P 20A 6kA,4\nMCB 3P 16A 6kA,2\nMCB 1P 40A 6kA,10\n";
const CSV_CO_KIEM: &str = "Tên,SL\nMCB 3P 20A 6kA,4\nCông tơ 3P,1\n";
const CSV: &str = "Tên,SL\nMCB 3P 20A 6kA,4\nCông tơ 3P,1\nMCB 1P 40A 6kA,10\n";

/// File chạy của claude giả (tests/gia/claude_gia.rs).
fn gia_exe() -> PathBuf {
    PathBuf::from(env!("CARGO_BIN_EXE_claude_gia"))
}

fn b64(b: &[u8]) -> String {
    const B: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut s = String::with_capacity(b.len().div_ceil(3) * 4);
    for c in b.chunks(3) {
        let n = (u32::from(c[0]) << 16) | (u32::from(*c.get(1).unwrap_or(&0)) << 8) | u32::from(*c.get(2).unwrap_or(&0));
        s.push(B[(n >> 18) as usize & 63] as char);
        s.push(B[(n >> 12) as usize & 63] as char);
        s.push(if c.len() > 1 { B[(n >> 6) as usize & 63] as char } else { '=' });
        s.push(if c.len() > 2 { B[n as usize & 63] as char } else { '=' });
    }
    s
}

/// `xlsx(rows)` của test Python: workbook một sheet, ghi lần lượt các dòng.
fn xlsx(t: &Path, rows: &[Vec<Value>]) -> Vec<u8> {
    let mut wb = SachMoi::new();
    let ws = wb.them_trang("Sheet");
    for (r, row) in rows.iter().enumerate() {
        for (c, v) in row.iter().enumerate() {
            let gt = match v {
                Value::Number(n) => O::So(n.as_f64().unwrap()),
                Value::String(s) if s.is_empty() => continue,
                Value::String(s) => O::Chu(s.clone()),
                _ => continue,
            };
            wb.dat(ws, r as u32 + 1, c as u32 + 1, gt, &Kieu::default());
        }
    }
    let f = t.join("vao.xlsx");
    wb.luu(&f, chrono::Utc::now().naive_utc()).unwrap();
    std::fs::read(&f).unwrap()
}

struct BomCase {
    tmp: tempfile::TempDir,
    he: Arc<HeThongEnv>,
    app: Arc<AppState>,
    _khoa: MutexGuard<'static, ()>,
}

/// `cho_xong`: huỷ lần đang chạy và chờ luồng dừng, trước khi xoá thư mục tạm.
impl Drop for BomCase {
    fn drop(&mut self) {
        bom_chay::huy();
        bom_chay::dung_khi_thoat();
    }
}

fn bom_case() -> BomCase {
    let khoa = TUAN_TU.lock().unwrap_or_else(|e| e.into_inner());
    let tmp = tempfile::tempdir().unwrap();
    let conn = mo_db_danh_muc(tmp.path(), None);
    let paths = Paths::tai(tmp.path(), Some(tmp.path().to_path_buf()), Some(tmp.path().join("outputs")));
    let he = Arc::new(HeThongEnv::moi());
    he.dat("PP_CLAUDE", &json!([gia_exe().to_string_lossy()]).to_string());
    he.dat("CLAUDE_GIA_ARGV", &tmp.path().join("argv.json").to_string_lossy());
    let app = AppState::moi(paths, he.clone(), conn);
    BomCase { tmp, he, app, _khoa: khoa }
}

impl BomCase {
    fn gia(&self, cfg: Value) {
        self.he.dat("CLAUDE_GIA", &cfg.to_string());
    }

    fn goi(&self, name: &str, p: Value) -> (Value, u16) {
        self.app.goi(name, &p)
    }

    fn bat_dau(&self, p: Value) -> (Value, u16) {
        let mut m = json!({"cham_toan_bo": false, "model": "sonnet", "effort": "medium"});
        for (k, v) in p.as_object().unwrap() {
            m[k] = v.clone();
        }
        self.goi("bom_start", m)
    }

    fn cho_buoc(&self, buoc: &[&str], han: Duration) -> Value {
        let het = Instant::now() + han;
        let mut t = Value::Null;
        while Instant::now() < het {
            t = self.goi("bom_status", json!({})).0;
            if buoc.contains(&t["buoc"].as_str().unwrap_or("")) {
                return t;
            }
            std::thread::sleep(Duration::from_millis(50));
        }
        panic!("quá giờ chờ {buoc:?}: {t}");
    }

    fn cho(&self) -> Value {
        self.cho_buoc(&["xong", "loi", "huy"], Duration::from_secs(30))
    }

    fn id_(&self, model: &str) -> i64 {
        self.app.run_locked(|c| c.query_row("SELECT sku_id FROM products WHERE model=?", [model], |r| r.get(0)).unwrap())
    }

    fn out(&self) -> PathBuf {
        self.tmp.path().join("outputs")
    }

    fn file_ra(&self) -> Vec<String> {
        let mut v: Vec<String> = std::fs::read_dir(self.out()).map(|d| d.map(|e| e.unwrap().file_name().into_string().unwrap()).collect())
            .unwrap_or_default();
        v.sort();
        v
    }

    fn argv(&self) -> Value {
        serde_json::from_str(&std::fs::read_to_string(self.tmp.path().join("argv.json")).unwrap()).unwrap()
    }

    fn mot_so(&self, sql: &str, id: &Value) -> i64 {
        self.app.run_locked(|c| c.query_row(sql, [id.as_i64().unwrap()], |r| r.get(0)).unwrap())
    }
}

// --- TestChay ----------------------------------------------------------------------------------------

#[test]
fn test_chay_excel_khong_can_claude() {
    let t = bom_case();
    let (r, code) = t.bat_dau(json!({"ten_file": "bom.csv", "du_lieu_b64": b64(CSV_CHAC.as_bytes())}));
    assert_eq!(code, 200, "{r}");
    let s = t.cho();
    assert_eq!(s["buoc"], "xong", "{s}");
    let kq = &s["ket_qua"];
    assert_eq!(kq["claude_status"], "bo_qua");
    assert_eq!((&kq["n_dong"], &kq["n_chac"], &kq["n_gui"]), (&json!(3), &json!(3), &json!(0)));
    assert!(!t.tmp.path().join("argv.json").exists(), "không được gọi Claude");
    assert_eq!(t.file_ra(), [kq["out_file"].as_str().unwrap()]);
    assert!(kq["out_file"].as_str().unwrap().starts_with("BOM_bom_"));
    assert_eq!(t.goi("bom_history", json!({})).0["items"][0]["status"], "done");
    assert_eq!(t.mot_so("SELECT COUNT(*) FROM bom.lines WHERE run_id=?", &r["run_id"]), 3);
}

#[test]
fn test_dan_chu() {
    let t = bom_case();
    let (r, code) = t.bat_dau(json!({"chu": "MCB 3P 20A 6kA\t4\nMCB 1P 40A 6kA\t10"}));
    assert_eq!(code, 200, "{r}");
    let s = t.cho();
    assert_eq!(s["buoc"], "xong", "{s}");
    assert!(s["ket_qua"]["out_file"].as_str().unwrap().starts_with("BOM_dan-chu_"));
}

#[test]
fn test_chay_co_cham() {
    let t = bom_case();
    let moi = t.id_("MK1-250L 3P 200A");
    t.gia(json!({"ket_qua": {"dong": [{"stt": 2, "ket_luan": "doi", "sku_id": moi, "ly_do": "175A lẻ, lấy 200A"}],
                             "them": [], "nhan_xet": "ổn",
                             "bai_hoc": [{"loai": "ghi_nho", "khoa": "MCCB 3P 175A 30kA", "gia_tri": moi,
                                          "ly_do": "khách hay ghi 175A", "bang_chung": [2]}]}}));
    let du_lieu = xlsx(t.tmp.path(), &[
        vec![json!("STT"), json!("Tên thiết bị"), json!("Mã"), json!("SL")],
        vec![json!(1), json!("MCB 3P 20A 6kA"), json!(""), json!(16)], vec![json!(2), json!("MCCB 3P 175A 30kA"), json!(""), json!(2)],
        vec![json!(3), json!("Contactor 3P 25A"), json!(""), json!(4)], vec![json!(4), json!("Công tơ 3P"), json!(""), json!(1)],
        vec![json!(5), json!("MCB 3P 16A 6kA"), json!(""), json!(3)], vec![json!(6), json!("MCB 1P 40A 6kA"), json!(""), json!(8)]]);
    let (r, code) = t.bat_dau(json!({"ten_file": "Báo giá A.xlsx", "du_lieu_b64": b64(&du_lieu)}));
    assert_eq!(code, 200, "{r}");
    let s = t.cho();
    assert_eq!(s["buoc"], "xong", "{s}");
    let kq = &s["ket_qua"];
    assert_eq!(kq["claude_status"], "da_cham");
    assert_eq!(kq["n_sua"], 1);
    assert!(kq["diem"].is_null(), "chỉ có điểm khi chấm toàn bộ");
    let wb = xlsx::doc(&t.out().join(kq["out_file"].as_str().unwrap())).unwrap();
    let ws = wb.trang("BOM").unwrap();
    assert!((1..=21).any(|c| ws.o.get(&(3, c)).is_some_and(|o| o.gia_tri == GiaTri::Chu("Claude sửa".into()))));
    let argv: Vec<String> = t.argv()["argv"].as_array().unwrap().iter().map(|x| x.as_str().unwrap().to_string()).collect();
    let sau = |k: &str| argv[argv.iter().position(|x| x == k).unwrap() + 1].clone();
    assert_eq!(sau("--model"), "sonnet");
    assert!(!Path::new(&sau("--mcp-config")).exists(), "thư mục tạm của lần chạy phải được dọn");

    let cho = t.goi("bom_lessons", json!({"status": "cho_duyet"})).0;
    assert_eq!(cho["items"].as_array().unwrap().len(), 1);
    let b = &cho["items"][0];
    assert_eq!(b["ten_ma"], "MK1-250L 3P 200A");
    assert_eq!(b["bang_chung"], json!([{"run_id": r["run_id"], "stt": 2}]));
    assert_eq!(t.goi("bom_history", json!({})).0["items"][0]["n_sua"], 1);

    let (d, code) = t.goi("bom_lesson_decide", json!({"id": b["id"], "duyet": true}));
    assert_eq!((code, &d["status"]), (200, &json!("da_duyet")));
    let (d, code) = t.goi("bom_lesson_toggle", json!({"id": b["id"], "bat": false}));
    assert_eq!((code, &d["status"]), (200, &json!("tat")));
    assert_eq!(t.goi("bom_lesson_decide", json!({"id": b["id"], "duyet": true})).1, 400);
}

#[test]
fn test_cham_toan_bo_co_diem() {
    let t = bom_case();
    t.gia(json!({"ket_qua": {"dong": [{"stt": 1, "ket_luan": "giu", "ly_do": "đúng"}], "them": [], "bai_hoc": [], "nhan_xet": ""}}));
    t.bat_dau(json!({"ten_file": "a.csv", "du_lieu_b64": b64("Tên,SL\nMCB 3P 20A 6kA,4\n".as_bytes()), "cham_toan_bo": true}));
    let s = t.cho();
    assert_eq!(s["buoc"], "xong", "{s}");
    assert_eq!((&s["ket_qua"]["n_gui"], &s["ket_qua"]["diem"]), (&json!(1), &json!(100)));
}

#[test]
fn test_claude_loi_khi_cham_van_ghi_excel() {
    let t = bom_case();
    t.gia(json!({"kieu": "thoat_loi"}));
    t.bat_dau(json!({"ten_file": "a.csv", "du_lieu_b64": b64(CSV_CO_KIEM.as_bytes())}));
    let s = t.cho();
    assert_eq!(s["buoc"], "xong", "{s}");
    assert!(s["ket_qua"]["claude_status"].as_str().unwrap().starts_with("loi: "), "{s}");
    assert_eq!(t.file_ra().len(), 1);
}

#[test]
fn test_danh_sach_khong_co_claude_van_xong() {
    let t = bom_case();
    t.he.dat("PP_CLAUDE", &json!([t.tmp.path().join("khong-co-claude").to_string_lossy()]).to_string());
    t.bat_dau(json!({"ten_file": "a.csv", "du_lieu_b64": b64(CSV_CO_KIEM.as_bytes())}));
    let s = t.cho();
    assert_eq!((&s["buoc"], &s["ket_qua"]["claude_status"]), (&json!("xong"), &json!("khong_co_claude")));
}

#[test]
fn test_anh_khong_co_claude_bao_loi() {
    let t = bom_case();
    t.he.dat("PP_CLAUDE", &json!([t.tmp.path().join("khong-co-claude").to_string_lossy()]).to_string());
    t.bat_dau(json!({"ten_file": "bom.png", "du_lieu_b64": b64(b"\x89PNG gia")}));
    let s = t.cho();
    assert_eq!(s["buoc"], "loi", "{s}");
    assert!(s["loi"].as_str().unwrap().contains("Claude"));
    assert!(t.file_ra().is_empty());
    assert_eq!(t.goi("bom_history", json!({})).0["items"][0]["status"], "failed");
}

#[test]
fn test_anh_claude_doc() {
    let t = bom_case();
    t.gia(json!({"ket_qua": {"dong": [{"ten": "MCB 3P 20A 6kA", "ma": "", "hang": "", "dvt": "cái", "sl": 4}],
                             "canh_bao": [{"stt": 1, "noi_dung": "SL mờ"}]}}));
    t.bat_dau(json!({"ten_file": "bom.png", "du_lieu_b64": b64(b"\x89PNG gia")}));
    let s = t.cho();
    assert_eq!(s["buoc"], "xong", "{s}");
    let stdin: Value = serde_json::from_str(t.argv()["stdin"].as_str().unwrap()).unwrap();
    assert_eq!(stdin, json!({"file": "vao.png"}));
    let gc: String = t.app.run_locked(|c| c.query_row("SELECT ghi_chu FROM bom.lines WHERE run_id=?", [s["run_id"].as_i64().unwrap()],
                                                       |r| r.get(0)).unwrap());
    assert!(gc.contains("SL mờ"), "{gc}");
}

#[test]
fn huy_theo_run_id_khong_huy_nham_lan_moi() {
    let t = bom_case();
    t.gia(json!({"kieu": "ngu", "giay": 60}));
    let (run, code) = t.bat_dau(json!({"ten_file": "a.csv", "du_lieu_b64": b64(CSV_CO_KIEM.as_bytes())}));
    assert_eq!(code, 200, "{run}");
    t.cho_buoc(&["cham"], Duration::from_secs(30));
    let id = run["run_id"].as_i64().unwrap();
    assert_eq!(t.goi("bom_cancel", json!({"run_id": id + 1})).0, json!({"ok": false}));
    assert_eq!(t.goi("bom_status", json!({})).0["buoc"], "cham");
    assert_eq!(t.goi("bom_cancel", json!({"run_id": id})).0, json!({"ok": true}));
    assert_eq!(t.cho()["buoc"], "huy");
}

#[test]
fn test_huy_khong_ghi_file() {
    let t = bom_case();
    t.gia(json!({"kieu": "ngu", "giay": 60}));
    t.bat_dau(json!({"ten_file": "a.csv", "du_lieu_b64": b64(CSV_CO_KIEM.as_bytes())}));
    t.cho_buoc(&["cham"], Duration::from_secs(30));
    std::thread::sleep(Duration::from_millis(500));
    assert_eq!(t.goi("bom_cancel", json!({})).0, json!({"ok": true}));
    let s = t.cho();
    assert_eq!(s["buoc"], "huy", "{s}");
    assert!(t.file_ra().is_empty());
    assert_eq!(t.goi("bom_history", json!({})).0["items"][0]["status"], "cancelled");
    assert_eq!(t.goi("bom_cancel", json!({})).0, json!({"ok": false}));
}

#[test]
fn test_dang_chay_thi_tu_choi() {
    let t = bom_case();
    t.gia(json!({"kieu": "ngu", "giay": 60}));
    t.bat_dau(json!({"ten_file": "a.csv", "du_lieu_b64": b64(CSV_CO_KIEM.as_bytes())}));
    t.cho_buoc(&["cham"], Duration::from_secs(30));
    let (r, code) = t.bat_dau(json!({"chu": "MCB 3P 20A 6kA"}));
    assert_eq!(code, 400);
    assert!(r["error"].as_str().unwrap().contains("Đang bốc BOM khác"), "{r}");
}

/// Trong lúc Claude chấm (giả: trả sau 2 s), bom_status và tra cứu vẫn trả ngay — luồng nền
/// dùng kết nối riêng, không giữ khoá DB của server; không có lỗi "database is locked".
#[test]
fn bom_status_trong_luc_chay_nen() {
    let t = bom_case();
    t.gia(json!({"tre": 2, "ket_qua": {"dong": [], "them": [], "bai_hoc": [], "nhan_xet": ""}}));
    t.bat_dau(json!({"ten_file": "a.csv", "du_lieu_b64": b64(CSV.as_bytes())}));
    t.cho_buoc(&["cham"], Duration::from_secs(30));
    let bd = Instant::now();
    for i in 0..20 {
        let (s, code) = t.goi("bom_status", json!({}));
        assert_eq!(code, 200, "{s}");
        let (r, code) = t.goi("search", json!({"q": format!("MCB {}", i % 3 + 1)}));
        assert_eq!(code, 200, "{r}");
        assert!(!r.to_string().contains("locked") && !s.to_string().contains("locked"));
    }
    assert!(bd.elapsed() < Duration::from_secs(5), "{:?}", bd.elapsed());
    assert_eq!(t.goi("bom_status", json!({})).0["buoc"], "cham", "Claude giả còn đang chấm");
    let s = t.cho();
    assert_eq!((&s["buoc"], &s["ket_qua"]["claude_status"]), (&json!("xong"), &json!("da_cham")), "{s}");
}

// --- TestKiemDauVao ----------------------------------------------------------------------------------

fn loi(t: &BomCase, p: Value) -> String {
    let (r, code) = t.bat_dau(p);
    assert_eq!(code, 400, "{r}");
    r["error"].as_str().unwrap().to_string()
}

#[test]
fn test_khong_co_dau_vao() {
    let t = bom_case();
    assert!(loi(&t, json!({})).contains("đầu vào"));
}

#[test]
fn test_ca_file_ca_chu() {
    let t = bom_case();
    assert!(loi(&t, json!({"ten_file": "a.csv", "du_lieu_b64": b64(b"x"), "chu": "y"})).contains("một"));
}

#[test]
fn test_duoi_la() {
    let t = bom_case();
    assert!(loi(&t, json!({"ten_file": "a.docx", "du_lieu_b64": b64(b"x")})).contains(".docx"));
}

#[test]
fn test_qua_20mb() {
    let t = bom_case();
    assert!(loi(&t, json!({"ten_file": "a.csv", "du_lieu_b64": b64(&vec![b'x'; 20 * 1024 * 1024 + 1])})).contains("20 MB"));
}

#[test]
fn test_model_effort_la() {
    let t = bom_case();
    assert!(loi(&t, json!({"chu": "MCB", "model": "gpt"})).contains("gpt"));
    assert!(loi(&t, json!({"chu": "MCB", "effort": "tham"})).contains("effort"));
}

#[test]
fn test_base64_hong() {
    let t = bom_case();
    assert!(loi(&t, json!({"ten_file": "a.csv", "du_lieu_b64": "@@@"})).contains("hỏng"));
}

#[test]
fn test_chu_toan_khoang_trang_la_khong_co_dau_vao() {
    let t = bom_case();
    assert!(loi(&t, json!({"chu": "   \n\t\n"})).contains("đầu vào"));
    assert_eq!(t.goi("bom_history", json!({})).0["items"], json!([]));
}

#[test]
fn test_khong_doc_duoc_dong_thiet_bi_nao() {
    let t = bom_case();
    t.bat_dau(json!({"ten_file": "a.csv", "du_lieu_b64": b64("Tên,SL\n".as_bytes())}));
    let s = t.cho();
    assert_eq!(s["buoc"], "loi", "{s}");
    assert!(s["loi"].as_str().unwrap().contains("Không đọc được BOM"));
}

#[test]
fn test_bom_open_kieu_la() {
    let t = bom_case();
    assert_eq!(t.goi("bom_open", json!({"file": "BOM_a_261003.xlsx", "kieu": "xoa"})).1, 400);
}

#[test]
fn test_chua_noi_bom_db() {
    let t = bom_case();
    t.app.run_locked(|c| c.execute_batch("DETACH DATABASE bom").unwrap());
    let (r, code) = t.goi("bom_lessons", json!({}));
    assert_eq!(code, 400);
    assert!(r["error"].as_str().unwrap().contains("bom.db"), "{r}");
}

/// base64 chặt như `b64decode(validate=True)` — mọi lỗi đều là "Dữ liệu file hỏng"; chuỗi rỗng
/// là file rỗng.
#[test]
fn base64_chat_nhu_python() {
    let t = bom_case();
    for x in [json!("QQ"), json!("=QQ="), json!("QQ=x"), json!("QQ==x"), json!("Q"), json!("QU JD"), json!("QUJD\n"),
              json!("ab=c"), json!("ab="), json!("Ấ"), json!(5), json!([1]), json!(true)] {
        assert_eq!(loi(&t, json!({"ten_file": "a.csv", "du_lieu_b64": x})), "Dữ liệu file hỏng", "{x}");
    }
    assert_eq!(loi(&t, json!({"ten_file": "a.csv", "du_lieu_b64": ""})), "File rỗng");
    assert_eq!(loi(&t, json!({"ten_file": "a.docx", "du_lieu_b64": "QR=="})), "Không đọc được loại file .docx");
}

// --- TestQuaServer -----------------------------------------------------------------------------------

fn server_tam() -> (MutexGuard<'static, ()>, tempfile::TempDir, Arc<server::ServerHandle>) {
    let khoa = TUAN_TU.lock().unwrap_or_else(|e| e.into_inner());
    let tmp = tempfile::tempdir().unwrap();
    let paths = Paths::tai(tmp.path(), Some(tmp.path().to_path_buf()), Some(tmp.path().join("outputs")));
    let h = Arc::new(server::build(0, paths, Arc::new(HeThongThat), false).unwrap());
    let h2 = h.clone();
    std::thread::spawn(move || server::run(&h2));
    (khoa, tmp, h)
}

#[test]
fn test_tai_may_thi_chay_va_bom_db_nam_canh() {
    let (_k, tmp, h) = server_tam();
    let r = post(h.addr, "bom_lessons", &json!({}), &[]).json();
    assert!(!r["items"].as_array().unwrap().is_empty(), "bài học nạp sẵn");
    assert!(tmp.path().join("bom.db").exists());
    server::stop(&h);
}

#[test]
fn test_tu_tailscale_bi_chan() {
    let (_k, _tmp, h) = server_tam();
    for name in ["bom_status", "bom_lessons", "bom_check", "bom_start", "bom_claude_login"] {
        for hd in [("Tailscale-User-Login", "phong@example.com"), ("X-Forwarded-For", "100.64.0.2")] {
            assert_eq!(post(h.addr, name, &json!({}), &[hd]).ma, 403, "{name} {hd:?}");
        }
    }
    server::stop(&h);
}

// --- test_bom_them.py: TestKhongDungClaude ------------------------------------------------------------

#[test]
fn test_setting_bat_tat_claude_la_bool() {
    assert_eq!(ui_settings::validate("ui.bomClaude", &json!(false)), Ok(json!(false)));
    assert!(ui_settings::validate("ui.bomClaude", &json!("co")).is_err());
}

impl BomCase {
    fn chay_csv(&self, p: Value) -> (Value, Value) {
        let mut m = json!({"ten_file": "bom.csv", "du_lieu_b64": b64(CSV.as_bytes())});
        for (k, v) in p.as_object().unwrap() {
            m[k] = v.clone();
        }
        let (r, code) = self.bat_dau(m);
        assert_eq!(code, 200, "{r}");
        let s = self.cho();
        assert_eq!(s["buoc"], "xong", "{s}");
        (r["run_id"].clone(), s)
    }
}

#[test]
fn test_tat_claude_khong_goi_claude_ke_ca_dong_chua_chac() {
    let t = bom_case();
    let (_, s) = t.chay_csv(json!({"dung_claude": false}));
    assert_eq!(s["ket_qua"]["claude_status"], "khong_dung");
    assert_eq!(s["ket_qua"]["n_gui"], 0);
    assert!(!t.tmp.path().join("argv.json").exists());
}

#[test]
fn test_tat_claude_thi_tu_choi_anh_pdf() {
    let t = bom_case();
    let (r, code) = t.bat_dau(json!({"ten_file": "bom.png", "du_lieu_b64": b64(b"\x89PNG"), "dung_claude": false}));
    assert_eq!(code, 400);
    assert!(r["error"].as_str().unwrap().contains("bật Claude"));
}

#[test]
fn test_tom_tat_ghi_so_lan_chay() {
    let t = bom_case();
    let (run_id, s) = t.chay_csv(json!({"dung_claude": false}));
    let wb = xlsx::doc(&t.out().join(s["ket_qua"]["out_file"].as_str().unwrap())).unwrap();
    let tt = wb.trang("Tóm tắt").unwrap();
    let r = (1..=30).find(|r| tt.o.get(&(*r, 1)).is_some_and(|o| o.gia_tri == GiaTri::Chu("Lần chạy".into()))).unwrap();
    assert_eq!(tt.o[&(r, 2)].gia_tri, GiaTri::Chu(format!("#{run_id}")));
}

// --- test_bom_them.py: TestBaiHocTay ------------------------------------------------------------------

impl BomCase {
    fn them(&self, kind: &str, khoa: &str, gia_tri: Value) -> (Value, u16) {
        self.goi("bom_lesson_add", json!({"kind": kind, "khoa": khoa, "gia_tri": gia_tri}))
    }

    fn bai(&self, id: &Value) -> Option<Value> {
        let ds = self.app.run_locked(|c| kho::danh_sach(c, None).unwrap());
        ds.into_iter().find(|b| b["id"] == *id).map(Value::Object)
    }

    fn da_duyet(&self, khoa: &str) -> Value {
        let ds = self.app.run_locked(|c| kho::danh_sach(c, Some("da_duyet")).unwrap());
        Value::Object(ds.into_iter().find(|b| b["khoa"] == khoa).unwrap())
    }
}

#[test]
fn test_them_ghi_nho_duyet_luon() {
    let t = bom_case();
    let sku = t.id_("MK1-250L 3P 200A");
    let (b, code) = t.them("ghi_nho", "NXM-250S/3300 200A", json!(sku));
    assert_eq!(code, 200, "{b}");
    assert_eq!((&b["status"], &b["nguon"], &b["ten_ma"]), (&json!("da_duyet"), &json!("tay"), &json!("MK1-250L 3P 200A")));
}

#[test]
fn test_trung_khoa_bai_dang_dung_thi_bai_cu_tat() {
    let t = bom_case();
    let cu = t.da_duyet("Contactor.v");
    let (b, code) = t.them("mac_dinh", "Contactor.v", json!(380));
    assert_eq!(code, 200, "{b}");
    assert_eq!(b["thay_cho"], cu["id"]);
    assert_eq!(t.bai(&cu["id"]).unwrap()["status"], "tat");
}

#[test]
fn test_trung_ca_gia_tri_bai_da_bo_thi_bat_lai() {
    let t = bom_case();
    let r = t.app.run_locked(|c| {
        let r = kho::de_xuat(c, "dong_nghia", "CB HỘP", &json!("MCCB"), &json!(""), &[], "claude").unwrap();
        kho::quyet(c, &r["id"], false).unwrap();
        r
    });
    let (b, code) = t.them("dong_nghia", "CB HỘP", json!("MCCB"));
    assert_eq!((code, &b["id"], &b["status"]), (200, &r["id"], &json!("da_duyet")));
}

#[test]
fn test_gia_tri_sai_bi_tu_choi() {
    let t = bom_case();
    for (kind, khoa, gt) in [("ghi_nho", "X", json!(999999)), ("mac_dinh", "MCCB.a", json!("abc")),
                             ("giai_ma", r"^(\w+)+$", json!({"a": "$1"})), ("dong_nghia", " ", json!("MCCB")), ("la", "x", json!(1))] {
        let (r, code) = t.them(kind, khoa, gt);
        assert_eq!(code, 400, "{kind}: {r}");
    }
}

#[test]
fn test_tim_ma_cho_o_ghi_nho() {
    let t = bom_case();
    let (r, code) = t.goi("bom_codes", json!({"q": "MK1-250L"}));
    assert_eq!(code, 200);
    let mut m: Vec<&str> = r["items"].as_array().unwrap().iter().map(|x| x["model"].as_str().unwrap()).collect();
    m.sort();
    m.dedup();
    assert_eq!(m, ["MK1-250L 3P 200A", "MK1-250L 3P 250A"]);
}

// --- test_bom_them.py: TestXoa -------------------------------------------------------------------------

#[test]
fn test_xoa_mot_lan_chay_va_dong_cua_no_file_excel_giu_nguyen() {
    let t = bom_case();
    let (a, ta) = t.chay_csv(json!({"dung_claude": false}));
    let (b, _) = t.chay_csv(json!({"dung_claude": false}));
    let (r, code) = t.goi("bom_history_delete", json!({"id": a}));
    assert_eq!((code, r), (200, json!({"ok": true, "xoa": 1})));
    let ids: Vec<Value> = t.goi("bom_history", json!({})).0["items"].as_array().unwrap().iter().map(|x| x["id"].clone()).collect();
    assert_eq!(ids, [b]);
    assert_eq!(t.mot_so("SELECT COUNT(*) FROM bom.lines WHERE run_id=?", &a), 0);
    assert!(t.out().join(ta["ket_qua"]["out_file"].as_str().unwrap()).exists());
}

#[test]
fn test_xoa_tat_ca() {
    let t = bom_case();
    t.chay_csv(json!({"dung_claude": false}));
    t.chay_csv(json!({"dung_claude": false}));
    assert_eq!(t.goi("bom_history_delete", json!({"tat_ca": true})).0, json!({"ok": true, "xoa": 2}));
    assert_eq!(t.goi("bom_history", json!({})).0["items"], json!([]));
    assert_eq!(t.goi("bom_status", json!({})).0["buoc"], "ranh"); // kết quả cũ không còn hiện
}

#[test]
fn test_xoa_lan_dang_chay_thi_huy_roi_xoa() {
    let t = bom_case();
    t.gia(json!({"kieu": "ngu", "giay": 60}));
    let (r, _) = t.bat_dau(json!({"ten_file": "a.csv", "du_lieu_b64": b64(CSV.as_bytes())}));
    t.cho_buoc(&["cham"], Duration::from_secs(30));
    let (x, code) = t.goi("bom_history_delete", json!({"id": r["run_id"]}));
    assert_eq!((code, &x["xoa"]), (200, &json!(1)));
    assert_eq!(t.goi("bom_history", json!({})).0["items"], json!([]));
    assert_eq!(t.goi("bom_status", json!({})).0["buoc"], "ranh");
    assert!(t.file_ra().is_empty());
}

#[test]
fn test_xoa_bai_hoc_moi_loai_ke_ca_nap_san() {
    let t = bom_case();
    let cu = t.da_duyet("Contactor.v");
    let (moi, _) = t.goi("bom_lesson_add", json!({"kind": "mac_dinh", "khoa": "Contactor.v", "gia_tri": 380}));
    let (r, code) = t.goi("bom_lesson_delete", json!({"id": cu["id"]}));
    assert_eq!((code, r), (200, json!({"ok": true})));
    assert!(t.bai(&cu["id"]).is_none());
    assert!(t.bai(&moi["id"]).unwrap()["thay_cho"].is_null()); // không trỏ vào bài đã xoá
    assert_eq!(t.goi("bom_lesson_delete", json!({"id": cu["id"]})).1, 400);
}

/// Lời dặn Claude = file `app/bom/loi_dan/<bước>.md` dưới gốc (Paths.loi_dan_bom) như
/// `LOI_DAN / loi_dan` của Python — chấm dùng cham.md, đọc ảnh dùng doc.md.
#[test]
fn loi_dan_lay_tu_thu_muc_tai_nguyen() {
    let t = bom_case();
    t.gia(json!({"ket_qua": {"dong": [], "them": [], "bai_hoc": [], "nhan_xet": ""}}));
    t.bat_dau(json!({"ten_file": "a.csv", "du_lieu_b64": b64(CSV_CO_KIEM.as_bytes())}));
    assert_eq!(t.cho()["buoc"], "xong");
    let argv: Vec<String> = t.argv()["argv"].as_array().unwrap().iter().map(|x| x.as_str().unwrap().to_string()).collect();
    let i = argv.iter().position(|x| x == "--system-prompt-file").unwrap();
    assert_eq!(Path::new(&argv[i + 1]), t.tmp.path().join("assets/bom/loi_dan/cham.md"));
    t.gia(json!({"ket_qua": {"dong": [{"ten": "MCB 3P 20A 6kA", "sl": 1}], "canh_bao": []}}));
    t.bat_dau(json!({"ten_file": "bom.png", "du_lieu_b64": b64(b"\x89PNG gia"), "dung_claude": true}));
    assert_eq!(t.cho()["buoc"], "xong");
    let argv: Vec<String> = t.argv()["argv"].as_array().unwrap().iter().map(|x| x.as_str().unwrap().to_string()).collect();
    let i = argv.iter().position(|x| x == "--system-prompt-file").unwrap();
    assert_eq!(Path::new(&argv[i + 1]), t.tmp.path().join("assets/bom/loi_dan/doc.md")); // dòng đọc được đã chắc → không chấm
}
