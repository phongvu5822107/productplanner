//! Học từ file Excel kết quả đã sửa tay (route bom_learn) — port các ca "học" của
//! tests/test_bom_them.py (TestHocTuExcel) và golden của Python (rust/parity/gen/tao_golden_hoc.py):
//! cùng một lần chạy, cùng chuỗi lời gọi (file sửa bằng openpyxl) → cùng trả lời, cùng bảng bài học.
//!
//! Lần chạy BOM là trạng thái toàn tiến trình nên các test ở đây chạy lần lượt (khoá `TUAN_TU`).
mod common;

use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, MutexGuard};
use std::time::{Duration, Instant};

use common::bom::mo_db_danh_muc;
use productplanner::api::AppState;
use productplanner::bom::{chay as bom_chay, kho};
use productplanner::excel::OCell;
use productplanner::excel::Workbook;
use productplanner::excel::ghi::{GiaTri, Kieu, SachMoi};
use productplanner::he_thong::HeThongThat;
use productplanner::paths::Paths;
use serde_json::{Map, Value, json};

static TUAN_TU: Mutex<()> = Mutex::new(());

const CSV: &str = "Tên,SL\nMCB 3P 20A 6kA,4\nCông tơ 3P,1\nMCB 1P 40A 6kA,10\n";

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

struct Ca {
    tmp: tempfile::TempDir,
    app: Arc<AppState>,
    _khoa: MutexGuard<'static, ()>,
}

impl Drop for Ca {
    fn drop(&mut self) {
        bom_chay::huy();
        bom_chay::dung_khi_thoat();
    }
}

fn ca() -> Ca {
    let khoa = TUAN_TU.lock().unwrap_or_else(|e| e.into_inner());
    let tmp = tempfile::tempdir().unwrap();
    let conn = mo_db_danh_muc(tmp.path(), None);
    let paths = Paths::tai(tmp.path(), Some(tmp.path().to_path_buf()), Some(tmp.path().join("outputs")));
    let app = AppState::moi(paths, Arc::new(HeThongThat), conn);
    Ca { tmp, app, _khoa: khoa }
}

impl Ca {
    fn goi(&self, name: &str, p: Value) -> (Value, u16) {
        self.app.goi(name, &p)
    }

    /// `chay_csv(dung_claude=False)`: (run_id, trạng thái cuối).
    fn chay_csv(&self) -> (Value, Value) {
        let (r, code) = self.goi("bom_start", json!({"ten_file": "bom.csv", "du_lieu_b64": b64(CSV.as_bytes()), "dung_claude": false,
                                                     "cham_toan_bo": false, "model": "sonnet", "effort": "medium"}));
        assert_eq!(code, 200, "{r}");
        let het = Instant::now() + Duration::from_secs(30);
        loop {
            let t = self.goi("bom_status", json!({})).0;
            if ["xong", "loi", "huy"].contains(&t["buoc"].as_str().unwrap_or("")) {
                assert_eq!(t["buoc"], "xong", "{t}");
                return (r["run_id"].clone(), t);
            }
            assert!(Instant::now() < het, "quá giờ: {t}");
            std::thread::sleep(Duration::from_millis(50));
        }
    }

    fn out(&self, ten: &str) -> PathBuf {
        self.tmp.path().join("outputs").join(ten)
    }

    fn id_(&self, model: &str) -> i64 {
        self.app.run_locked(|c| c.query_row("SELECT sku_id FROM products WHERE model=?", [model], |r| r.get(0)).unwrap())
    }
}

/// Ghi lại một workbook theo giá trị ô (như openpyxl load → sửa → save), `sua(sheet, r, c, ô)`
/// đổi ô (1-based) trước khi ghi.
fn ghi_lai(f: &Path, ra: &Path, sua: impl Fn(&str, u32, u32, &OCell) -> OCell) -> Vec<u8> {
    let mut wb = Workbook::mo(f).unwrap();
    let mut moi = SachMoi::new();
    for ten in wb.sheetnames() {
        let s = wb.doc(&ten, true).unwrap().unwrap();
        let t = moi.them_trang(&ten);
        for (r, hang) in s.hang.iter().enumerate() {
            for (c, o) in hang.iter().enumerate() {
                let (r, c) = (r as u32 + 1, c as u32 + 1);
                let gt = match sua(&ten, r, c, o) {
                    OCell::Int(i) => GiaTri::So(i as f64),
                    OCell::Float(x) => GiaTri::So(x),
                    OCell::Chu(x) => GiaTri::Chu(x),
                    OCell::Bool(b) => GiaTri::Bool(b),
                    _ => continue,
                };
                moi.dat(t, r, c, gt, &Kieu::default());
            }
        }
    }
    moi.luu(ra, chrono::Utc::now().naive_utc()).unwrap();
    std::fs::read(ra).unwrap()
}

// --- test_bom_them.py: TestHocTuExcel ------------------------------------------------------------------

#[test]
fn test_dong_doi_ma_thanh_bai_ghi_nho_cho_duyet() {
    let t = ca();
    let (run_id, s) = t.chay_csv();
    let doi = [(1, "MB1-63 3P C32"), (2, "KHONG-CO-MA"), (3, "MB1-63 1P C40")];
    // Đổi cột Mã Tengen (7) theo STT ở cột 1.
    let f = t.out(s["ket_qua"]["out_file"].as_str().unwrap());
    let mut wb = Workbook::mo(&f).unwrap();
    let bom = wb.doc("BOM", true).unwrap().unwrap().hang;
    let stt_hang: Vec<Option<i64>> = bom.iter().map(|h| match h.first() {
        Some(OCell::Int(i)) => Some(*i),
        _ => None,
    }).collect();
    let du = ghi_lai(&f, &t.tmp.path().join("sua.xlsx"), |ten, r, c, o| {
        if ten == "BOM" && c == 7
            && let Some(Some(stt)) = stt_hang.get(r as usize - 1)
            && let Some((_, m)) = doi.iter().find(|(k, _)| k == stt)
        {
            return OCell::Chu(m.to_string());
        }
        o.clone()
    });
    let (r, code) = t.goi("bom_learn", json!({"ten_file": "da sua.xlsx", "du_lieu_b64": b64(&du)}));
    assert_eq!(code, 200, "{r}");
    assert_eq!(r["run_id"], run_id);
    assert_eq!(r["n_de_xuat"], 1); // dòng 3 không đổi (vẫn là mã cũ)
    assert!(r["loi"].as_array().unwrap().iter().any(|x| x.as_str().unwrap().contains("KHONG-CO-MA")), "{r}");
    let cho = t.app.run_locked(|c| kho::danh_sach(c, Some("cho_duyet")).unwrap());
    assert_eq!(cho.len(), 1);
    let b = &cho[0];
    assert_eq!((&b["kind"], &b["khoa"], &b["gia_tri"], &b["nguon"]),
               (&json!("ghi_nho"), &json!("MCB 3P 20A 6kA"), &json!(t.id_("MB1-63 3P C32")), &json!("tay")));
    assert_eq!(b["bang_chung"], json!([{"run_id": run_id, "stt": 1}]));
}

#[test]
fn test_file_cu_khong_co_dong_lan_chay_thi_nhan_theo_ten() {
    let t = ca();
    let (run_id, s) = t.chay_csv();
    let out_file = s["ket_qua"]["out_file"].as_str().unwrap().to_string();
    let f = t.out(&out_file);
    let mut wb = Workbook::mo(&f).unwrap();
    let tt = wb.doc("Tóm tắt", true).unwrap().unwrap().hang;
    let dong_lan_chay = tt.iter().position(|h| h.first() == Some(&OCell::Chu("Lần chạy".into()))).unwrap() as u32 + 1;
    let du = ghi_lai(&f, &t.tmp.path().join("sua.xlsx"), |ten, r, c, o| match (ten, r, c) {
        ("Tóm tắt", r, 2) if r == dong_lan_chay => OCell::Trong,
        ("BOM", 2, 7) => OCell::Chu("MB1-63 3P C32".into()),
        _ => o.clone(),
    });
    let (r, code) = t.goi("bom_learn", json!({"ten_file": out_file, "du_lieu_b64": b64(&du)}));
    assert_eq!((code, &r["run_id"], &r["n_de_xuat"]), (200, &run_id, &json!(1)), "{r}");
}

#[test]
fn test_khong_phai_file_ket_qua_bom() {
    let t = ca();
    let mut wb = SachMoi::new();
    let ws = wb.them_trang("Sheet");
    wb.dat(ws, 1, 1, GiaTri::Chu("Tên".into()), &Kieu::default());
    wb.dat(ws, 1, 2, GiaTri::Chu("SL".into()), &Kieu::default());
    let f = t.tmp.path().join("x.xlsx");
    wb.luu(&f, chrono::Utc::now().naive_utc()).unwrap();
    let (r, code) = t.goi("bom_learn", json!({"ten_file": "x.xlsx", "du_lieu_b64": b64(&std::fs::read(&f).unwrap())}));
    assert_eq!(code, 400);
    assert!(r["error"].as_str().unwrap().contains("file kết quả BOM"), "{r}");
}

// --- golden Python ----------------------------------------------------------------------------------

/// Bỏ khoá giờ (created_at / decided_at) trước khi so.
fn bo_gio(v: &Value) -> Value {
    match v {
        Value::Object(m) => Value::Object(m.iter().filter(|(k, _)| !matches!(k.as_str(), "created_at" | "decided_at"))
            .map(|(k, x)| (k.clone(), bo_gio(x))).collect::<Map<String, Value>>()),
        Value::Array(a) => Value::Array(a.iter().map(bo_gio).collect()),
        x => x.clone(),
    }
}

/// 30 lời gọi của bản Python trên cùng một lần chạy (đổi mã, học lại, chữ thường, bài đã bỏ / đã duyệt, STT
/// số thực thật trong XML / chữ, model có chữ thường, dòng thêm / ngắn, Tóm tắt thiếu / sai Lần chạy, tiêu đề đổi, thiếu sheet, file
/// hỏng, base64 hỏng / rỗng / số, thiếu khoá, tên file là số, học sau khi xoá lần chạy) → cùng
/// trả lời + mã HTTP; bảng bài học mới giống hệt (trừ giờ).
#[test]
fn hoc_giong_python() {
    let t = ca();
    let fx = Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/bom_hoc");
    let g: Value = serde_json::from_str(&std::fs::read_to_string(fx.join("golden.json")).unwrap()).unwrap();
    assert_eq!(g["csv"], CSV);
    let (_, s) = t.chay_csv();
    let out_file = s["ket_qua"]["out_file"].as_str().unwrap().to_string();
    let ds = g["goi"].as_array().unwrap();
    assert_eq!(ds.len(), 30);
    for x in ds {
        let ten = x["ten"].as_str().unwrap();
        let mut p: Value = serde_json::from_str(&x["payload"].to_string().replace("{out_file}", &out_file)).unwrap();
        if let Some(f) = x["file"].as_str() {
            p["du_lieu_b64"] = json!(b64(&std::fs::read(fx.join(f)).unwrap()));
        }
        let (ra, ma) = t.goi(x["route"].as_str().unwrap(), p);
        assert_eq!(ma, x["ma"].as_u64().unwrap() as u16, "{ten}: {ra}");
        assert_eq!(bo_gio(&ra), bo_gio(&x["ra"]), "{ten}");
    }
    let bai: Vec<Value> = t.app.run_locked(|c| {
        let mut st = c.prepare("SELECT * FROM bom.lessons WHERE id > 48 ORDER BY id").unwrap();
        st.query_map([], productplanner::db::dong_map).unwrap().map(|r| Value::Object(r.unwrap())).collect()
    });
    assert_eq!(bo_gio(&Value::Array(bai)), bo_gio(&g["bai_hoc"]));
}

/// Quá 20 MB → "File quá 20 MB" (trước khi đọc); payload không phải dict → "Dữ liệu file hỏng".
#[test]
fn bom_learn_qua_20mb_va_payload_la() {
    let t = ca();
    let lon = b64(&vec![b'x'; 20 * 1024 * 1024 + 1]);
    assert_eq!(t.goi("bom_learn", json!({"ten_file": "a.xlsx", "du_lieu_b64": lon})), (json!({"error": "File quá 20 MB"}), 400));
    assert_eq!(t.goi("bom_learn", json!([1])), (json!({"error": "Dữ liệu file hỏng"}), 400));
    assert_eq!(t.goi("bom_learn", json!("x")), (json!({"error": "Dữ liệu file hỏng"}), 400));
}
