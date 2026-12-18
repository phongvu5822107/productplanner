//! Định tuyến JSON — port `app/api.py`. Mọi endpoint nhận POST, trả dict.
//!
//! Payload đi nguyên giá trị JSON vào route như Python (`p.get(k)`, `p[k]`), nên kiểu lạ
//! cho đúng ngoại lệ Python: `{"error": ...}` → 400; KeyError → 400 "Thiếu tham số 'k'";
//! ngoại lệ khác → 500 "<Lớp>: <câu>".
use std::panic::AssertUnwindSafe;
use std::sync::atomic::AtomicBool;
use std::sync::{Arc, Mutex, MutexGuard};
use std::time::Duration;

use rusqlite::Connection;
use serde_json::{Map, Value, json};

use crate::clone::{self, CloneOpts};
use crate::columns as c;
use crate::db;
use crate::export::{self, XuatYeuCau};
use crate::he_thong::HeThong;
use crate::paths::Paths;
use crate::py::{self, PyLoi};
use crate::dat_hang::{kho as dh_kho, tinh as dh_tinh, xuat as dh_xuat};
use crate::bom::{chay as bom_chay, cham as bom_cham, claude as bom_claude, hoc as bom_hoc, kho as bom_kho,
                 khop as bom_khop, ung_vien as bom_ung_vien};
use crate::{history, overview, pl, search, stock, tailscale, todo, ui_settings};

/// Hook đưa cửa sổ lên trước (desktop); Err = câu lỗi trả cho bên gọi /api/focus.
pub type FocusHook = Box<dyn Fn() -> Result<(), String> + Send + Sync>;

/// Trạng thái chung của server: một kết nối DB sau một Mutex (= `_LOCK` + `_CONN`);
/// `None` sau khi `server::stop` đóng DB (= `_CONN = None`).
pub struct AppState {
    pub flow: crate::flow::TrangThaiFlow,
    tu_than: std::sync::Weak<AppState>,
    pub paths: Paths,
    pub he: Arc<dyn HeThong>,
    pub db: Mutex<Option<Connection>>,
    pub focus_hook: Mutex<Option<FocusHook>>,
    /// Cửa sổ đang đóng (lệnh bật Tailscale dở phải dừng) — Task 16.
    pub dang_dong: AtomicBool,
    /// Khởi động ẩn và cửa sổ chưa hiện lần nào: trang tải lúc này không chạy hiệu ứng chuyển app
    /// (`__vfxAn` trong `window.__ppSettings`, spec 2026-12-18 mục 7). Desktop xoá khi cửa sổ hiện.
    pub vfx_an: AtomicBool,
    /// todo.db của lần attach gần nhất (= `todo._last_path`, cho câu báo lỗi).
    pub todo_path: Mutex<Option<std::path::PathBuf>>,
    /// dat_hang.db của lần attach gần nhất (= `dat_hang.kho._last_path`).
    pub dh_path: Mutex<Option<std::path::PathBuf>>,
    /// bom.db của lần attach gần nhất (= `bom.kho._last_path`).
    pub bom_path: Mutex<Option<std::path::PathBuf>>,
    pub flow_path: Mutex<Option<std::path::PathBuf>>,
    /// AutoZalo: trạng thái nối Chrome / tab Zalo / nghe sự kiện, luồng nền.
    pub autozalo: crate::autozalo::nen::TrangThaiAutoZalo,
    /// autozalo.db của lần attach gần nhất.
    pub az_path: Mutex<Option<std::path::PathBuf>>,
    cham: Mutex<Option<(String, Duration)>>,
}

fn khoa<T>(m: &Mutex<T>) -> MutexGuard<'_, T> {
    m.lock().unwrap_or_else(|e| e.into_inner())
}

impl AppState {
    pub fn moi(paths: Paths, he: Arc<dyn HeThong>, conn: Connection) -> Arc<AppState> {
        Arc::new_cyclic(|tu_than| AppState { flow: Default::default(), tu_than:tu_than.clone(), paths, he, db: Mutex::new(Some(conn)), focus_hook: Mutex::new(None),
                            dang_dong: AtomicBool::new(false), vfx_an: AtomicBool::new(false), todo_path: Mutex::new(None), dh_path: Mutex::new(None),
                            bom_path: Mutex::new(None), flow_path: Mutex::new(None), autozalo: Default::default(),
                            az_path: Mutex::new(None), cham: Mutex::new(None) })
    }

    pub fn arc(&self) -> Arc<AppState> { self.tu_than.upgrade().expect("AppState còn sống") }

    /// `run_locked(fn)`: chạy dưới đúng khoá mà mọi request đang dùng. Gọi sau khi DB đã
    /// đóng là lỗi lập trình (Python: AttributeError trên `_CONN = None`) → panic.
    pub fn run_locked<T>(&self, f: impl FnOnce(&Connection) -> T) -> T {
        let g = khoa(&self.db);
        f(g.as_ref().expect("DB đã đóng: server đã dừng"))
    }

    /// Đóng DB (= `_CONN.close(); _CONN = None` trong `server.stop`): checkpoint WAL và xoá
    /// `-wal`/`-shm`, để file `.db` một mình đã đủ dữ liệu sau khi thoát. Gọi lại thì thôi.
    pub fn dong_db(&self) {
        if let Some(c) = khoa(&self.db).take()
            && let Err((_, e)) = c.close()
        {
            eprintln!("Đóng DB lỗi: {e}");
        }
    }

    /// Gọi một route như server làm: LOCAL_ONLY chạy ngoài khoá (không có DB), còn lại
    /// dưới khoá DB.
    pub fn goi(&self, name: &str, payload: &Value) -> (Value, u16) {
        if LOCAL_ONLY.contains(&name) {
            return handle(&mut Ctx { conn: None, app: self }, name, payload);
        }
        let guard = khoa(&self.db);
        let Some(c) = guard.as_ref() else {
            return (json!({"error": "DB đã đóng: server đã dừng"}), 500);
        };
        let result=handle(&mut Ctx { conn: Some(c), app: self }, name, payload);
        drop(guard);
        if name=="clone_now" {crate::flow::su_kien::sau_clone(&self.arc(),&result.0,result.1);}
        result
    }

    /// Chỉ cho test: route `ten` chờ `d` trước khi chạy (= vá ROUTES bằng hàm chậm).
    #[doc(hidden)]
    pub fn dat_cham(&self, ten: &str, d: Duration) {
        *khoa(&self.cham) = Some((ten.to_string(), d));
    }
}

pub struct Ctx<'a> {
    /// None cho route LOCAL_ONLY (Python truyền conn=None).
    pub conn: Option<&'a Connection>,
    pub app: &'a AppState,
}

impl Ctx<'_> {
    fn conn(&self) -> Result<&Connection, Fail> {
        self.conn.ok_or_else(|| Fail::Loi(PyLoi::new("AttributeError", "'NoneType' object has no attribute 'execute'")))
    }
}

/// Kết quả lỗi của một route.
#[derive(Debug, Clone, PartialEq)]
pub enum Fail {
    /// KeyError(k) → 400 "Thiếu tham số <repr(k)>".
    ThieuThamSo(String),
    /// Ngoại lệ khác → 500 "<Lớp>: <câu>".
    Loi(PyLoi),
}

impl From<PyLoi> for Fail {
    fn from(e: PyLoi) -> Self {
        Fail::Loi(e)
    }
}

/// Câu "<Lớp>: <câu>" của các module trả `Result<_, String>`.
impl From<String> for Fail {
    fn from(e: String) -> Self {
        Fail::Loi(PyLoi::tu_chuoi(&e))
    }
}

pub type Route = fn(&mut Ctx, &Value) -> Result<Value, Fail>;

/// `p.get(k)` (vắng → None); p không phải dict → AttributeError.
pub fn p_get(p: &Value, k: &str) -> Result<Value, Fail> {
    p_get_or(p, k, Value::Null)
}

/// `p.get(k, mac_dinh)`.
pub fn p_get_or(p: &Value, k: &str, mac_dinh: Value) -> Result<Value, Fail> {
    match p {
        Value::Object(o) => Ok(o.get(k).cloned().unwrap_or(mac_dinh)),
        khac => Err(PyLoi::new("AttributeError", format!("'{}' object has no attribute 'get'", py::ten_kieu(khac))).into()),
    }
}

/// `p[k]`: vắng → KeyError (400 "Thiếu tham số 'k'").
pub fn p_req(p: &Value, k: &str) -> Result<Value, Fail> {
    match p {
        Value::Object(o) => o.get(k).cloned().ok_or_else(|| Fail::ThieuThamSo(py::repr_str(k))),
        Value::Array(_) => Err(PyLoi::new("TypeError", "list indices must be integers or slices, not str").into()),
        Value::String(_) => Err(PyLoi::new("TypeError", "string indices must be integers, not 'str'").into()),
        khac => Err(PyLoi::new("TypeError", format!("'{}' object is not subscriptable", py::ten_kieu(khac))).into()),
    }
}

// --- Từ xa (Tailscale): LOCAL_ONLY — chạy ngoài khoá DB, chặn khi qua `tailscale serve` ---

fn do_tailscale_status(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    Ok(Value::Object(tailscale::status(ctx.app.he.as_ref())?))
}

fn do_tailscale_on(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    Ok(Value::Object(tailscale::on(ctx.app.he.as_ref(), &ctx.app.dang_dong)?))
}

fn do_tailscale_off(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    Ok(Value::Object(tailscale::off(ctx.app.he.as_ref())?))
}

// --- Mở file trong outputs/ (khung BOM, Đặt hàng): cùng ba lớp chặn tên file của nút Xuất ---

fn do_bom_open(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let kieu = p_get_or(p, "kieu", json!("file"))?;
    let kq = match kieu.as_str() {
        Some("file") => export::open_file(&ctx.app.paths, ctx.app.he.as_ref(), &p_get(p, "file")?),
        Some("thu_muc") => export::open_in_explorer(&ctx.app.paths, ctx.app.he.as_ref(), &p_get(p, "file")?),
        _ => return Ok(json!({"error": format!("Kiểu mở lạ: {}", py::repr_json(&kieu))})),
    };
    match kq {
        Ok(()) => Ok(json!({"ok": true})),
        Err(e) if matches!(e.kieu, "ValueError" | "RuntimeError") => Ok(json!({"error": e.cau})),
        Err(e) => Err(e.into()),
    }
}

// --- Khung Bốc BOM: chỉ dùng trên máy chạy tool (server chặn qua tai_may) ---------------------

/// `_can_bom`: chưa nối được bom.db → {"error": "Không mở được bom.db (…)"}.
fn can_bom<'a>(ctx: &'a Ctx) -> Result<Result<&'a Connection, Value>, Fail> {
    let conn = ctx.conn()?;
    if bom_kho::available(conn) {
        return Ok(Ok(conn));
    }
    let lan_cuoi = khoa(&ctx.app.bom_path).clone();
    let p = bom_kho::duong_dan(&ctx.app.paths.data, lan_cuoi.as_deref());
    Ok(Err(json!({"error": format!("Không mở được bom.db ({})", py::path_str(&p))})))
}

fn do_bom_check(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    Ok(obj(bom_claude::kiem_tra(ctx.app.he.as_ref(), Duration::from_secs(20))))
}

/// Mở cửa sổ `claude auth login` trên máy chạy tool — chỉ tại máy (LOCAL_ONLY).
fn do_bom_claude_login(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    Ok(obj(bom_claude::mo_dang_nhap(ctx.app.he.as_ref())))
}

fn loi_sql(e: rusqlite::Error) -> Fail {
    PyLoi::tu_chuoi(&db::loi_sqlite(e)).into()
}

fn do_bom_start(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_bom(ctx)? {
        Ok(c) => c,
        Err(v) => return Ok(v),
    };
    let duong: std::collections::HashMap<String, String> = conn.prepare("PRAGMA database_list").map_err(loi_sql)?
        .query_map([], |r| Ok((r.get::<_, String>(1)?, r.get::<_, String>(2)?))).map_err(loi_sql)?
        .collect::<Result<_, _>>().map_err(loi_sql)?;
    let du_lieu = match p_get(p, "du_lieu_b64")? {
        Value::Null => None,
        v => match py::b64decode_chat(&v) {
            Some(b) => Some(b),
            None => return Ok(json!({"error": "Dữ liệu file hỏng"})),
        },
    };
    let (ten_file, chu) = (p_get(p, "ten_file")?, p_get(p, "chu")?);
    let cham_toan_bo = search::la_truthy(&p_get(p, "cham_toan_bo")?);
    let (model, effort) = (p_get_or(p, "model", json!("sonnet"))?, p_get_or(p, "effort", json!("medium"))?);
    let dung_claude = search::la_truthy(&p_get_or(p, "dung_claude", json!(true))?);
    let ts = bom_chay::ThamSo { ten_file: &ten_file, du_lieu, chu: &chu, cham_toan_bo, model: &model, effort: &effort, dung_claude };
    let duong_dan = |k: &str| std::path::PathBuf::from(duong.get(k).cloned().unwrap_or_default());
    match bom_chay::bat_dau(ctx.app.he.clone(), &ctx.app.paths, &duong_dan("main"), &duong_dan("bom"), ts) {
        Ok(id) => Ok(json!({"run_id": id})),
        Err(bom_chay::LoiBatDau::DangChay) => Ok(json!({"error": "Đang bốc BOM khác — chờ xong hoặc bấm Huỷ."})),
        Err(bom_chay::LoiBatDau::Sai(m)) => Ok(json!({"error": m})),
        Err(bom_chay::LoiBatDau::Py(e)) => Err(e.into()),
    }
}

fn do_bom_status(_: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    Ok(obj(bom_chay::trang_thai()))
}

fn do_bom_cancel(_: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let id = p_get(p, "run_id")?;
    if !id.is_null() && id.as_i64().is_none() {
        return Err(PyLoi::new("ValueError", "run_id phải là số nguyên").into());
    }
    Ok(json!({"ok": bom_chay::huy_lan(id.as_i64())}))
}

/// `_ten_ma`: model của mã — chỉ khi `sku` là int (bool cũng là int).
fn ten_ma(conn: &Connection, sku: &Value) -> Result<Value, Fail> {
    let id = match sku {
        Value::Bool(b) => i64::from(*b),
        Value::Number(n) if !n.is_f64() => {
            n.as_i64().ok_or_else(|| PyLoi::new("OverflowError", "Python int too large to convert to SQLite INTEGER"))?
        }
        _ => return Ok(Value::Null),
    };
    let mut st = conn.prepare("SELECT model FROM products WHERE sku_id=?").map_err(loi_sql)?;
    let r = st.query_map([id], db::dong_map).map_err(loi_sql)?.next().transpose().map_err(loi_sql)?;
    Ok(r.map_or(Value::Null, |m| m.get("model").cloned().unwrap_or(Value::Null)))
}

/// `_bai_day_du`: thêm tên mã (bài ghi_nho) và bài cũ (khi là "sửa bài cũ") để khung hiện cũ → mới.
fn bai_day_du(conn: &Connection, mut b: Map<String, Value>) -> Result<Value, Fail> {
    if b.get("kind").and_then(Value::as_str) == Some("ghi_nho") {
        let t = ten_ma(conn, b.get("gia_tri").unwrap_or(&Value::Null))?;
        b.insert("ten_ma".into(), t);
    }
    let tc = b.get("thay_cho").cloned().unwrap_or(Value::Null);
    if search::la_truthy(&tc) {
        let mut st = conn.prepare("SELECT kind, gia_tri FROM bom.lessons WHERE id=?").map_err(loi_sql)?;
        let tham = search::tham_so_sql(&tc, 1)?;
        let cu = st.query_map([tham], db::dong_map).map_err(loi_sql)?.next().transpose().map_err(loi_sql)?;
        if let Some(cu) = cu {
            let gt: Value = serde_json::from_str(&py::str_json(&cu["gia_tri"]))
                .map_err(|e| PyLoi::new("JSONDecodeError", e.to_string()))?;
            let ten = if cu["kind"] == "ghi_nho" { ten_ma(conn, &gt)? } else { Value::Null };
            b.insert("cu".into(), json!({"gia_tri": gt, "ten_ma": ten}));
        }
    }
    Ok(Value::Object(b))
}

/// `b if "error" in b else _bai_day_du(conn, b)`.
fn tra_bai(conn: &Connection, b: Value) -> Result<Value, Fail> {
    match b {
        Value::Object(m) if !m.contains_key("error") => bai_day_du(conn, m),
        khac => Ok(khac),
    }
}

fn do_bom_lessons(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_bom(ctx)? {
        Ok(c) => c,
        Err(v) => return Ok(v),
    };
    let items = bom_kho::danh_sach_theo(conn, &p_get(p, "status")?)?.into_iter().map(|b| bai_day_du(conn, b))
        .collect::<Result<Vec<_>, _>>()?;
    Ok(json!({"items": items}))
}

fn do_bom_lesson_decide(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_bom(ctx)? {
        Ok(c) => c,
        Err(v) => return Ok(v),
    };
    let id = p_req(p, "id")?;
    let b = bom_kho::quyet(conn, &id, search::la_truthy(&p_req(p, "duyet")?))?;
    tra_bai(conn, b)
}

fn do_bom_lesson_toggle(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_bom(ctx)? {
        Ok(c) => c,
        Err(v) => return Ok(v),
    };
    let id = p_req(p, "id")?;
    let b = bom_kho::bat_tat(conn, &id, search::la_truthy(&p_req(p, "bat")?))?;
    tra_bai(conn, b)
}

fn do_bom_history(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    let conn = match can_bom(ctx)? {
        Ok(c) => c,
        Err(v) => return Ok(v),
    };
    Ok(json!({"items": bom_kho::lich_su(conn, 10)?}))
}

fn do_bom_history_delete(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_bom(ctx)? {
        Ok(c) => c,
        Err(v) => return Ok(v),
    };
    let ids = if search::la_truthy(&p_get(p, "tat_ca")?) { None } else { Some(vec![py::int_json(&p_req(p, "id")?)?]) };
    bom_chay::bo_lan(ids.as_deref());
    let ids_v: Option<Vec<Value>> = ids.map(|v| v.into_iter().map(|i| json!(i)).collect());
    Ok(json!({"ok": true, "xoa": bom_kho::xoa_run(conn, ids_v.as_deref())?}))
}

fn do_bom_lesson_delete(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_bom(ctx)? {
        Ok(c) => c,
        Err(v) => return Ok(v),
    };
    Ok(bom_kho::xoa_bai_hoc(conn, py::int_json(&p_req(p, "id")?)?)?)
}

/// `str(v or "").strip()`.
fn chu_gon(v: &Value) -> String {
    py::strip(&if search::la_truthy(v) { py::str_json(v) } else { String::new() }).to_string()
}

fn do_bom_lesson_add(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_bom(ctx)? {
        Ok(c) => c,
        Err(v) => return Ok(v),
    };
    let (kind, khoa_bh, gt) = (p_get(p, "kind")?, chu_gon(&p_get(p, "khoa")?), p_get(p, "gia_tri")?);
    let Some(kind) = kind.as_str().filter(|k| bom_kho::KINDS.contains(k)) else {
        return Ok(json!({"error": format!("Loại bài học lạ: {}", py::repr_json(&kind))}));
    };
    let b = json!({"loai": kind, "khoa": khoa_bh, "gia_tri": gt});
    if let Some(sai) = bom_cham::kiem_bai_hoc(&b, &bom_khop::DanhMuc::tu_db(conn)?)? {
        return Ok(json!({"error": format!("Bài học không hợp lệ: {sai}")}));
    }
    match bom_kho::them_tay(conn, kind, &khoa_bh, &gt)? {
        Value::Object(m) => bai_day_du(conn, m),
        khac => Ok(khac),
    }
}

/// Học từ file Excel kết quả đã sửa tay (base64) → bài ghi_nho chờ duyệt.
fn do_bom_learn(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_bom(ctx)? {
        Ok(c) => c,
        Err(v) => return Ok(v),
    };
    // `_b64(p)`: thiếu khoá → KeyError (400 "Thiếu tham số"); p không phải dict / base64 hỏng /
    // rỗng → "Dữ liệu file hỏng" (TypeError của p["…"] nằm trong try như mọi lỗi giải mã).
    let du = match p {
        Value::Object(_) => py::b64decode_chat(&p_req(p, "du_lieu_b64")?),
        _ => None,
    };
    let Some(du) = du.filter(|d| !d.is_empty()) else { return Ok(json!({"error": "Dữ liệu file hỏng"})) };
    if du.len() > bom_chay::TOI_DA {
        return Ok(json!({"error": "File quá 20 MB"}));
    }
    let d = clone::mkdtemp("pp-bom-hoc-").map_err(|e| PyLoi::tu_chuoi(&clone::loi_os(&e, &std::env::temp_dir().to_string_lossy())))?;
    let f = d.join("da_sua.xlsx");
    let kq = std::fs::write(&f, &du).map_err(|e| PyLoi::tu_chuoi(&clone::loi_os(&e, &f.to_string_lossy())))
        .and_then(|()| bom_hoc::hoc_tu_file(conn, &f, &p_get(p, "ten_file").unwrap_or(Value::Null)));
    let _ = std::fs::remove_dir_all(&d);
    match kq {
        Ok(m) => Ok(obj(m)),
        Err(e) if e.kieu == "ValueError" => Ok(json!({"error": e.cau})),
        Err(e) => Err(e.into()),
    }
}

fn do_bom_codes(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_bom(ctx)? {
        Ok(c) => c,
        Err(v) => return Ok(v),
    };
    let q = chu_gon(&p_get(p, "q")?);
    if q.is_empty() {
        return Ok(json!({"items": []}));
    }
    let dm = bom_khop::DanhMuc::tu_db(conn)?;
    Ok(json!({"items": bom_ung_vien::tim_ma(&dm, &Value::Null, &json!(q), &Value::Null, false, 10)?}))
}

// --- Khung Đặt hàng: chỉ dùng trên máy chạy tool (server chặn qua tai_may) ------------------
//
// Client chỉ gửi chữ đã dán + lựa chọn của người dùng; mọi con số tồn / bán / đang về / giữ
// do server tính lại từ DB.

/// `_can_dh`: chưa nối được dat_hang.db → {"error": "Không mở được dat_hang.db (…)"}.
fn can_dh<'a>(ctx: &'a Ctx) -> Result<Result<&'a rusqlite::Connection, Value>, Fail> {
    let conn = ctx.conn()?;
    if dh_kho::available(conn) {
        return Ok(Ok(conn));
    }
    let lan_cuoi = khoa(&ctx.app.dh_path).clone();
    let p = dh_kho::duong_dan(&ctx.app.paths.data, lan_cuoi.as_deref());
    Ok(Err(json!({"error": format!("Không mở được dat_hang.db ({})", py::path_str(&p))})))
}

type Review = (Vec<dh_tinh::Dong>, Map<String, Value>, Vec<String>);

/// `_dh_review`: (dòng đã tách, kết quả review, lỗi nhập); tham số sai → ValueError.
fn dh_review(ctx: &Ctx, conn: &rusqlite::Connection, p: &Value) -> Result<Review, Fail> {
    let ngay = hom_nay(ctx);
    let t = p_get(p, "thang_plan")?;
    let t = if t.is_null() { json!(dh_tinh::thang_plan_mac_dinh(ngay)) } else { t };
    let Some(thang) = t.as_i64().filter(|x| (1..=12).contains(x) && !t.is_f64()) else {
        return Err(PyLoi::value(format!("Tháng plan phải là số 1–12, nhận {}", py::repr_json(&t))).into());
    };
    let chon = p_get(p, "chon")?;
    let chon = py::hoac(&chon, &json!({})).clone();
    let Value::Object(chon) = chon else {
        return Err(PyLoi::value("chon phải là dict {stt: sku_id}").into());
    };
    let text = p_get(p, "text")?;
    let (dong, loi) = dh_tinh::tach_dong(&py::str_json(py::hoac(&text, &json!(""))));
    let kq = dh_tinh::review(conn, &dong, ngay, thang, Some(&chon))?;
    Ok((dong, kq, loi))
}

/// ValueError / TypeError → {"error": câu} (400), như `except (ValueError, TypeError)`.
fn loi_gia_tri(e: &Fail) -> Option<Value> {
    match e {
        Fail::Loi(l) if matches!(l.kieu, "ValueError" | "TypeError") => Some(json!({"error": l.cau})),
        _ => None,
    }
}

fn do_dat_hang_review(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = ctx.conn()?;
    let (_dong, mut kq, loi) = match dh_review(ctx, conn, p) {
        Ok(x) => x,
        Err(e) => return loi_gia_tri(&e).ok_or(e),
    };
    let last = history::stats(conn)?.get("last_run").cloned().unwrap_or(Value::Null);
    let cap_nhat = if search::la_truthy(&last) { last["finished_at"].clone() } else { last };
    let lan_truoc = if dh_kho::available(conn) {
        let ids: Vec<Value> = kq["dong"].as_array().into_iter().flatten().map(|x| x["sku_id"].clone()).collect();
        Value::Object(dh_kho::dat_lan_truoc(conn, &ids)?)
    } else {
        json!({})
    };
    kq.insert("loi_nhap".into(), json!(loi));
    kq.insert("cap_nhat_luc".into(), cap_nhat);
    kq.insert("dat_lan_truoc".into(), lan_truoc);
    Ok(Value::Object(kq))
}

pub const DH_NGUOI_KEY: &str = "ui.dhNguoiDeNghi";
const DH_LY_DO_TOI_DA: usize = 200;

/// `_dh_ap_sua`: áp chỉnh sửa của người dùng lên một dòng review (có trong Master). Chỉ ba
/// khoá được nhận: tick, sl_dat, ly_do — mọi khoá khác bị bỏ qua.
fn dh_ap_sua(x: &Map<String, Value>, s: &Value, thang_plan: i64) -> Result<Map<String, Value>, PyLoi> {
    let stt = py::str_json(&x["stt"]);
    let Value::Object(s) = s else {
        return Err(PyLoi::value(format!("Chỉnh sửa dòng {stt} không hợp lệ")));
    };
    let mac_dinh = x["den"] == "thieu" && py::thuc(&x["sl_dat"]).is_some_and(|v| v > 0.0);
    let Value::Bool(tick) = s.get("tick").cloned().unwrap_or(Value::Bool(mac_dinh)) else {
        return Err(PyLoi::value(format!("Dòng {stt}: tick phải là true/false")));
    };
    let ma_nhap = py::str_json(&x["ma_nhap"]);
    let sl = s.get("sl_dat").cloned().unwrap_or_else(|| x["sl_dat"].clone());
    let (sl, sl_f) = match &sl {
        Value::Number(n) => {
            let f = n.as_f64().unwrap_or(0.0);
            // float nguyên → int (int(sl)); JSON không chở được NaN/inf.
            // Ngoài khoảng i64 thì Python giữ int lớn — kho::luu_lan báo OverflowError như sqlite3.
            if n.is_f64() && f.fract() == 0.0 && (i64::MIN as f64..-(i64::MIN as f64)).contains(&f) {
                (json!(f as i64), f)
            } else {
                (sl.clone(), f)
            }
        }
        _ => return Err(PyLoi::value(format!("Dòng {stt} ({ma_nhap}): SL đặt không hợp lệ: {}", py::repr_json(&sl)))),
    };
    let ly_do = match s.get("ly_do").cloned().unwrap_or_else(|| json!(format!("Theo sale plan tháng {thang_plan}"))) {
        Value::Null => Value::Null,
        Value::String(t) if py::strip(&t).chars().count() <= DH_LY_DO_TOI_DA => {
            let t = py::strip(&t);
            if t.is_empty() { Value::Null } else { json!(t) }
        }
        _ => return Err(PyLoi::value(format!("Dòng {stt}: lý do phải là chuỗi tối đa {DH_LY_DO_TOI_DA} ký tự"))),
    };
    if tick && sl_f <= 0.0 {
        return Err(PyLoi::value(format!("Dòng {stt} ({ma_nhap}) được tick nhưng SL đặt ≤ 0")));
    }
    let mut y = x.clone();
    y.insert("sl_dat".into(), sl);
    y.insert("ly_do".into(), ly_do);
    y.insert("trong_phieu".into(), Value::Bool(tick));
    Ok(y)
}

type XuatChuan = (Value, Map<String, Value>, Vec<Map<String, Value>>, Vec<Map<String, Value>>, Vec<Map<String, Value>>);

fn do_dat_hang_xuat(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_dh(ctx)? { Ok(c) => c, Err(loi) => return Ok(loi) };
    let chuan_bi = || -> Result<XuatChuan, Fail> {
        let nguoi = p_get(p, "nguoi_de_nghi")?;
        let nguoi = ui_settings::validate(DH_NGUOI_KEY, py::hoac(&nguoi, &json!(""))).map_err(PyLoi::value)?;
        let (dong, kq, _loi) = dh_review(ctx, conn, p)?;
        let sua = p_get(p, "sua")?;
        let Value::Object(sua) = py::hoac(&sua, &json!({})).clone() else {
            return Err(PyLoi::value("sua phải là dict {khoá dòng: chỉnh sửa}").into());
        };
        let thang_plan = kq["thang_plan"].as_i64().unwrap_or(0);
        let (mut ra, mut phieu, mut ma_moi) = (Vec::new(), Vec::new(), Vec::new());
        for x in kq["dong"].as_array().into_iter().flatten().filter_map(Value::as_object) {
            if x["den"] == "moi" {
                // Mã chưa có trong Master: không vào phiếu, chỉ vào check_ERP với SL đề xuất (Plan +
                // bảo hành, như cột SL đặt trên màn hình) và cách viết của dòng nhập đầu tiên.
                let stt0 = x["stt_nhap"][0].as_i64();
                let ma = dong.iter().find(|d| Some(d.stt) == stt0).map(|d| d.ma.clone()).unwrap_or_default();
                ma_moi.push(json!({"ma": ma, "sl": x["sl_dat"]}).as_object().cloned().unwrap_or_default());
                let mut y = x.clone();
                y.insert("trong_phieu".into(), Value::Bool(false));
                y.insert("ly_do".into(), Value::Null);
                ra.push(y);
                continue;
            }
            let s = sua.get(x["khoa"].as_str().unwrap_or("")).cloned().unwrap_or_else(|| json!({}));
            let y = dh_ap_sua(x, &s, thang_plan)?;
            if y["trong_phieu"] == true {
                phieu.push(y.clone());
            }
            ra.push(y);
        }
        Ok((nguoi, kq, ra, phieu, ma_moi))
    };
    let (nguoi, kq, ra, phieu, ma_moi) = match chuan_bi() {
        Ok(x) => x,
        Err(e) => return loi_gia_tri(&e).ok_or(e),
    };
    if phieu.is_empty() && ma_moi.is_empty() {
        return Ok(json!({"error": "Không có gì để xuất: chưa tick dòng nào và không có mã mới"}));
    }
    let ngay = hom_nay(ctx);
    let thang_plan = kq["thang_plan"].as_i64().unwrap_or(0);
    let thang_ban: Vec<u32> = kq["thang_ban"].as_array().into_iter().flatten().filter_map(Value::as_u64).map(|x| x as u32).collect();
    let files = dh_xuat::ghi(&ctx.app.paths.mau_dat_hang, &ctx.app.paths.out, &phieu, &ma_moi, ngay, thang_plan as u32,
                             &thang_ban, nguoi.as_str().unwrap_or("")).map_err(|e| PyLoi::tu_chuoi(&e))?;
    let dem = &kq["dem"];
    let meta = json!({"ngay_phieu": ngay.format("%Y-%m-%d").to_string(), "thang_plan": thang_plan, "nguoi_de_nghi": nguoi,
                      "so_dong": phieu.len(), "so_du": dem["du"], "so_thieu": dem["thieu"], "so_moi": dem["moi"],
                      "files": files});
    let lan_id = dh_kho::luu_lan(conn, meta.as_object().unwrap_or(&Map::new()), &ra)?;
    ui_settings::apply(conn, &json!({DH_NGUOI_KEY: nguoi}), false)?;
    Ok(json!({"files": files, "lan_id": lan_id}))
}

fn do_dat_hang_lich_su(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    let conn = match can_dh(ctx)? { Ok(c) => c, Err(loi) => return Ok(loi) };
    Ok(json!({"items": dh_kho::lich_su(conn, 10).map_err(db::loi_sqlite)?}))
}

/// Xoá hẳn một lần xuất (`id`) hoặc tất cả (`tat_ca`) khỏi dat_hang.db — cả các dòng, nên
/// "Đặt lần trước" cũng không còn số của lần đó. File Excel trong outputs/ giữ nguyên.
fn do_dat_hang_xoa_lan(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_dh(ctx)? { Ok(c) => c, Err(loi) => return Ok(loi) };
    let ids = if p_get(p, "tat_ca")? == json!(true) {
        None
    } else {
        let i = p_get(p, "id")?;
        match &i {
            Value::Number(n) if n.is_i64() => Some(vec![n.as_i64().unwrap_or(0)]),
            Value::Number(n) if n.is_u64() => {
                return Err(PyLoi::new("OverflowError", "Python int too large to convert to SQLite INTEGER").into());
            }
            _ => return Ok(json!({"error": format!("id lần xuất không hợp lệ: {}", py::repr_json(&i))})),
        }
    };
    let n = dh_kho::xoa_lan(conn, ids.as_deref()).map_err(db::loi_sqlite)?;
    Ok(json!({"ok": true, "xoa": n}))
}

fn do_dat_hang_mo(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    do_bom_open(ctx, p)
}

// --- Khung P&L: chỉ dùng trên máy chạy tool (server chặn qua tai_may) -----------------------
//
// Client chỉ gửi ba ô nhập của từng dòng (ma, sl, gia). Giá vốn, thành tiền, tổng do server
// tính lại từ DB ở cả Tính lẫn Xuất — file không mang số client gửi.

/// `_pl_dong`: [{ma, sl, gia}] từ payload, chỉ giữ ba khoá — hoặc ValueError khi sai kiểu.
fn pl_dong(p: &Value) -> Result<Vec<Map<String, Value>>, Fail> {
    let Value::Array(dong) = p_get(p, "dong")? else {
        return Err(PyLoi::value("dong phải là danh sách [{ma, sl, gia}]").into());
    };
    let mut ra = Vec::new();
    for (i, x) in dong.iter().enumerate() {
        let i = i + 1;
        let Value::Object(x) = x else {
            return Err(PyLoi::value(format!("Dòng {i} không hợp lệ")).into());
        };
        let mut y = Map::new();
        for k in ["ma", "sl", "gia"] {
            let v = x.get(k).cloned().unwrap_or(Value::Null);
            if !matches!(v, Value::Null | Value::String(_) | Value::Number(_)) {
                return Err(PyLoi::value(format!("Dòng {i}: {k} phải là chữ hoặc số")).into());
            }
            y.insert(k.into(), v);
        }
        ra.push(y);
    }
    Ok(ra)
}

fn do_pl_tinh(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = ctx.conn()?;
    let dong = match pl_dong(p) {
        Ok(d) => d,
        Err(Fail::Loi(e)) if e.kieu == "ValueError" => return Ok(json!({"error": e.cau})),
        Err(e) => return Err(e),
    };
    let last = history::stats(conn)?.get("last_run").cloned().unwrap_or(Value::Null);
    let cap_nhat = if search::la_truthy(&last) { last["finished_at"].clone() } else { last };
    let mut kq = pl::tinh(conn, &dong)?;
    kq.insert("cap_nhat_luc".into(), cap_nhat);
    Ok(Value::Object(kq))
}

fn do_pl_xuat(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = ctx.conn()?;
    let dong = match pl_dong(p) {
        Ok(d) => d,
        Err(Fail::Loi(e)) if e.kieu == "ValueError" => return Ok(json!({"error": e.cau})),
        Err(e) => return Err(e),
    };
    let kq = pl::tinh(conn, &dong)?;
    if kq["chua_tinh"].as_u64() == Some(kq["dong"].as_array().map_or(0, Vec::len) as u64) {
        return Ok(json!({"error": "Không có dòng nào tính được để xuất"}));
    }
    Ok(json!({"file": pl::ghi_excel(&kq, hom_nay(ctx), &ctx.app.paths)?}))
}

fn do_pl_mo(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    do_bom_open(ctx, p)
}

// --- Khung Việc: mọi route đòi todo.db đang nối (xem todo::attach) ---------------------

fn tl<T>(r: Result<T, todo::TodoLoi>) -> Result<T, Fail> {
    r.map_err(|e| e.py().into())
}

/// `_can_todo`: chưa nối được todo.db → {"error": "Không mở được todo.db (<đường dẫn>)"}
/// (trước cả khi đọc tham số).
fn can_todo<'a>(ctx: &'a Ctx) -> Result<Result<&'a rusqlite::Connection, Value>, Fail> {
    let conn = ctx.conn()?;
    if todo::available(conn) {
        return Ok(Ok(conn));
    }
    let lan_cuoi = khoa(&ctx.app.todo_path).clone();
    let p = todo::duong_dan(&ctx.app.paths.data, lan_cuoi.as_deref());
    Ok(Err(json!({"error": format!("Không mở được todo.db ({})", py::path_str(&p.to_string_lossy()))})))
}

const LOC_VIEC: [&str; 5] = ["status", "priority", "group", "q", "order"];

fn do_todo_list(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_todo(ctx)? {
        Ok(c) => c,
        Err(loi) => return Ok(loi),
    };
    // Client gửi null/"" cho bộ lọc đang tắt — bỏ đi để list_tasks dùng mặc định.
    let mut loc = Map::new();
    for k in LOC_VIEC {
        let v = p_get(p, k)?;
        if !(v.is_null() || v == "") {
            loc.insert(k.into(), v);
        }
    }
    let mut res = tl(todo::list_tasks(conn, hom_nay(ctx), &loc))?;
    if let Value::Object(m) = &mut res
        && !m.contains_key("error")
    {
        // Kết quả nhập TodoList.txt lần đầu: giao diện toast đúng một lần.
        m.insert("import_note".into(), tl(todo::pop_import_note(conn))?);
    }
    Ok(res)
}

fn do_todo_get(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_todo(ctx)? { Ok(c) => c, Err(loi) => return Ok(loi) };
    tl(todo::get_task(conn, &p_req(p, "id")?, hom_nay(ctx)))
}

/// `"title" in data` … `data.get("id")` của Python khi `task` không phải dict.
fn task_khong_phai_dict(data: &Value) -> Fail {
    const KHOA: [&str; 7] = ["title", "description", "status", "priority", "due_date", "remind_date", "sku_ids"];
    let co = |k: &str| match data {
        Value::String(s) => s.contains(k),
        Value::Array(a) => a.iter().any(|x| x == k),
        _ => false,
    };
    match data {
        Value::Null | Value::Bool(_) | Value::Number(_) => PyLoi::new("TypeError",
            format!("argument of type '{}' is not iterable", py::ten_kieu(data))).into(),
        Value::String(_) if KHOA.iter().any(|k| co(k)) => PyLoi::new("TypeError", "string indices must be integers, not 'str'").into(),
        Value::Array(_) if KHOA.iter().any(|k| co(k)) => PyLoi::new("TypeError", "list indices must be integers or slices, not str").into(),
        _ => PyLoi::new("AttributeError", format!("'{}' object has no attribute 'get'", py::ten_kieu(data))).into(),
    }
}

fn do_todo_save(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_todo(ctx)? { Ok(c) => c, Err(loi) => return Ok(loi) };
    let task = p_req(p, "task")?;
    let Value::Object(data) = &task else { return Err(task_khong_phai_dict(&task)) };
    tl(todo::save_task(conn, data, hom_nay(ctx)))
}

fn do_todo_delete(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_todo(ctx)? { Ok(c) => c, Err(loi) => return Ok(loi) };
    tl(todo::delete_task(conn, &p_req(p, "id")?))
}

fn do_todo_log_add(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_todo(ctx)? { Ok(c) => c, Err(loi) => return Ok(loi) };
    let task_id = p_req(p, "task_id")?;
    tl(todo::add_log(conn, &task_id, &p_get(p, "text")?, hom_nay(ctx)))
}

fn do_todo_log_edit(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_todo(ctx)? { Ok(c) => c, Err(loi) => return Ok(loi) };
    let id = p_req(p, "id")?;
    tl(todo::edit_log(conn, &id, &p_get(p, "text")?, hom_nay(ctx)))
}

fn do_todo_log_delete(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_todo(ctx)? { Ok(c) => c, Err(loi) => return Ok(loi) };
    tl(todo::delete_log(conn, &p_req(p, "id")?, hom_nay(ctx)))
}

fn do_todo_for_sku(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = match can_todo(ctx)? { Ok(c) => c, Err(loi) => return Ok(loi) };
    Ok(json!({"items": tl(todo::tasks_for_sku(conn, &p_req(p, "sku_id")?, hom_nay(ctx)))?}))
}

fn do_todo_summary(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    let conn = match can_todo(ctx)? { Ok(c) => c, Err(loi) => return Ok(loi) };
    Ok(Value::Object(tl(todo::summary(conn, hom_nay(ctx)))?))
}

fn obj(m: Map<String, Value>) -> Value {
    Value::Object(m)
}

fn mang(v: Vec<Map<String, Value>>) -> Value {
    Value::Array(v.into_iter().map(Value::Object).collect())
}

fn meta(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    let conn = ctx.conn()?;
    let columns: Vec<Value> = c::CORE.iter().map(|col| json!({"key": col.key, "label": col.label,
        "full_label": c::FULL_LABELS[col.key], "kind": col.kind.ten()})).collect();
    let groups: Vec<Value> = c::GROUPS.iter().map(|(t, ks)| json!({"title": t, "keys": ks})).collect();
    Ok(json!({
        "columns": columns,
        "groups": groups,
        "numeric_kinds": ["int", "num"],
        "source_path": db::get_setting(conn, "source_path").unwrap_or_default(),
        "fts": db::has_fts5(conn),
    }))
}

fn status(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    Ok(obj(history::stats(ctx.conn()?)?))
}

/// `(query or "").strip()` của Python: không phải chuỗi → AttributeError.
fn chuoi_strip(v: &Value) -> Result<String, Fail> {
    match py::hoac(v, &json!("")) {
        Value::String(s) => Ok(py::strip(s).to_string()),
        khac => Err(PyLoi::new("AttributeError", format!("'{}' object has no attribute 'strip'", py::ten_kieu(khac))).into()),
    }
}

/// `filters or {}` dùng `.get`: không phải dict → AttributeError.
fn dict_loc(v: &Value) -> Result<Map<String, Value>, Fail> {
    match py::hoac(v, &json!({})) {
        Value::Object(o) => Ok(o.clone()),
        khac => Err(PyLoi::new("AttributeError", format!("'{}' object has no attribute 'get'", py::ten_kieu(khac))).into()),
    }
}

fn do_search(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = ctx.conn()?;
    let query = p_get_or(p, "query", json!(""))?;
    let filters = p_get(p, "filters")?;
    let limit = p_get_or(p, "limit", json!(100))?;
    let offset = p_get_or(p, "offset", json!(0))?;
    let order = p_get_or(p, "order", json!("model"))?;
    let direction = p_get_or(p, "direction", json!("asc"))?;
    // Thứ tự lỗi như search.search: int(limit) → _filters(filters) → query.strip().
    let limit = py::int_json(&limit)?;
    let f = dict_loc(&filters)?;
    search::filters(&f)?;
    let q = chuoi_strip(&query)?;
    Ok(obj(search::search(conn, &q, &f, limit, &offset, &order, &direction)?))
}

fn do_lookup_many(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = ctx.conn()?;
    let models = py::lap(py::hoac(&p_get(p, "models")?, &json!([])))?;
    // `sl` (khung Review): SL của từng dòng, cùng thứ tự với `models`. Không gửi = tra như cũ.
    let sl = p_get(p, "sl")?;
    if sl.is_null() {
        return Ok(obj(search::lookup_many(conn, &models)?));
    }
    let sl = py::lap(&sl)?;
    if sl.len() != models.len() {
        return Ok(json!({"error": "sl phải có cùng số phần tử với models"}));
    }
    Ok(obj(search::lookup_many_sl(conn, &models, &sl)?))
}

fn do_facets(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    Ok(obj(search::facets(ctx.conn()?)?))
}

/// Một chỗ duy nhất đọc đồng hồ cho khung Việc (`_hom_nay`) — test dùng HeThongGia.
fn hom_nay(ctx: &Ctx) -> chrono::NaiveDate {
    ctx.app.he.hom_nay()
}

/// Số liệu khung Việc cho Tổng quan, hoặc None: todo.db hỏng không được làm hỏng cả Tổng
/// quan (chỉ lỗi SQLite bị nuốt, như `except sqlite3.Error`).
fn tom_tat_viec(ctx: &Ctx, conn: &rusqlite::Connection) -> Result<Value, Fail> {
    if !todo::available(conn) {
        return Ok(Value::Null);
    }
    match todo::summary(conn, hom_nay(ctx)) {
        Ok(m) => Ok(Value::Object(m)),
        Err(todo::TodoLoi::Sql(_)) => Ok(Value::Null),
        Err(e) => Err(e.py().into()),
    }
}

fn do_overview(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    let conn = ctx.conn()?;
    let mut kq = overview::build(conn)?;
    kq.insert("todo".into(), tom_tat_viec(ctx, conn)?);
    Ok(obj(kq))
}

fn do_missing_price(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = ctx.conn()?;
    let limit = py::int_json(&p_get_or(p, "limit", json!(40))?)?;
    let offset = py::int_json(&p_get_or(p, "offset", json!(0))?)?;
    Ok(obj(overview::missing_price_items(conn, limit, offset)?))
}

fn do_duplicates(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    Ok(obj(overview::duplicates(ctx.conn()?)?))
}

fn do_stock(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = ctx.conn()?;
    let q = p_get(p, "q")?;
    let order = p_get_or(p, "order", json!("total"))?;
    let direction = p_get_or(p, "direction", json!("desc"))?;
    let limit = p_get_or(p, "limit", json!(40))?;
    let offset = p_get_or(p, "offset", json!(0))?;
    let filters = p_get(p, "filters")?;
    // Thứ tự lỗi như stock.list_stock: order → int(limit) → int(offset) → filters → q.
    if let Value::Array(_) | Value::Object(_) = order {
        return Err(PyLoi::new("TypeError", format!("unhashable type: '{}'", py::ten_kieu(&order))).into());
    }
    let limit = py::int_json(&limit)?;
    let offset = py::int_json(&offset)?;
    let f = dict_loc(&filters)?;
    search::filters(&f)?;
    let q = chuoi_strip(&q)?;
    Ok(obj(stock::list_stock(conn, &q, &order, &direction, limit, offset, &f)?))
}

fn product(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = ctx.conn()?;
    let sku_id = p_req(p, "sku_id")?;
    let Some(item) = search::get(conn, &sku_id)? else { return Ok(json!({"error": "Không tìm thấy SKU"})) };
    Ok(json!({
        "product": item,
        "history": mang(history::sku_history(conn, &sku_id, 200)?),
        "stock_history": mang(stock::sku_stock_history(conn, &sku_id, 200)?),
    }))
}

fn runs(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = ctx.conn()?;
    let limit = p_get(p, "limit")?;
    let offset = p_get_or(p, "offset", json!(0))?;
    Ok(json!({"items": mang(history::runs(conn, &limit, &offset)?)}))
}

fn run_detail(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = ctx.conn()?;
    let run_id = p_req(p, "run_id")?;
    Ok(history::run_detail(conn, &run_id)?.map(obj).unwrap_or_else(|| json!({"error": "Không tìm thấy lần chạy"})))
}

/// Luôn clone từ đường dẫn đã lưu — KHÔNG nhận đường dẫn trong payload (route mở cho
/// điện thoại; đường dẫn tuỳ ý biến nó thành công cụ dò file trên máy).
fn clone_now(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = ctx.conn()?;
    let force = search::la_truthy(&p_get(p, "force")?);
    let r = clone::run(conn, ctx.app.he.as_ref(), &CloneOpts { source_path: None, trigger: "manual".into(), force,
                                                                hong_update: None })
        .map_err(|e| Fail::Loi(PyLoi::tu_chuoi(&e.0)))?;
    Ok(json!({"run": r}))
}

fn set_source(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = ctx.conn()?;
    let v = p_get_or(p, "source_path", json!(""))?;
    let s = (!v.is_null()).then(|| py::str_json(&v));
    db::set_setting(conn, "source_path", s.as_deref()).map_err(|e| Fail::from(db::loi_sqlite(e)))?;
    Ok(json!({"source_path": db::get_setting(conn, "source_path")}))
}

fn source_pick(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    let loc = [("Excel".into(), vec!["xlsx".into(), "xlsm".into()])];
    let Some(path) = ctx.app.he.chon_tep(&loc) else {
        return Ok(json!({"path": null}));
    };
    Ok(match clone::kiem_nguon(&path) {
        Ok(()) => json!({"path": path, "ok": true}),
        Err(error) => json!({"path": path, "ok": false, "error": error}),
    })
}

/// ValueError (người dùng gửi sai: cột lạ, mã không phải số…) → {"error"} 400.
fn bat_value(r: Result<Value, PyLoi>) -> Result<Value, Fail> {
    match r {
        Err(e) if e.kieu == "ValueError" => Ok(json!({"error": e.cau})),
        r => Ok(r?),
    }
}

fn do_export(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = ctx.conn()?;
    let req = XuatYeuCau {
        sku_ids: p_get(p, "sku_ids")?, query: p_get(p, "query")?, filters: p_get(p, "filters")?,
        order: p_get(p, "order")?, direction: p_get(p, "direction")?, models: p_get(p, "models")?,
        cols: p_get(p, "cols")?, hong_ghi: None,
    };
    bat_value(export::build(conn, &ctx.app.paths, ctx.app.he.as_ref(), &req).map(obj))
}

fn do_open_export(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let file = p_get(p, "file")?;
    bat_value(export::open_in_explorer(&ctx.app.paths, ctx.app.he.as_ref(), &file).map(|_| json!({"ok": true})))
}

fn do_ui_settings(ctx: &mut Ctx, _: &Value) -> Result<Value, Fail> {
    Ok(json!({"values": ui_settings::read_all(ctx.conn()?)?}))
}

/// Một khoá sai là cả lần gọi bị từ chối, không ghi gì (ValueError → 400).
fn do_ui_settings_set(ctx: &mut Ctx, p: &Value) -> Result<Value, Fail> {
    let conn = ctx.conn()?;
    let values = p_get(p, "values")?;
    bat_value(ui_settings::apply(conn, &values, false).map(|v| json!({"values": v})))
}

/// Các route `flow_*` của FlowDeck (`flow/api.rs`), sau đó đến các route Product Planner.
static ROUTES: &[(&str, Route)] = &[
    ("flow_schedule_list",crate::flow::api::flow_schedule_list),
    ("flow_schedule_save",crate::flow::api::flow_schedule_save),
    ("flow_schedule_delete",crate::flow::api::flow_schedule_delete),
    ("flow_wf_list", crate::flow::api::flow_wf_list),
    ("flow_wf_get", crate::flow::api::flow_wf_get),
    ("flow_wf_save", crate::flow::api::flow_wf_save),
    ("flow_wf_delete", crate::flow::api::flow_wf_delete),
    ("flow_wf_duplicate", crate::flow::api::flow_wf_duplicate),
    ("flow_wf_rename", crate::flow::api::flow_wf_rename),
    ("flow_wf_set_active", crate::flow::api::flow_wf_set_active),
    ("flow_run", crate::flow::api::flow_run),
    ("flow_run_by_id", crate::flow::api::flow_run_by_id),
    ("flow_run_node", crate::flow::api::flow_run_node),
    ("flow_stop", crate::flow::api::flow_stop),
    ("flow_poll", crate::flow::api::flow_poll),
    ("flow_wf_export", crate::flow::api::flow_wf_export),
    ("flow_wf_import", crate::flow::api::flow_wf_import),
    ("flow_autostart_get", crate::flow::api::flow_autostart_get),
    ("flow_autostart_set", crate::flow::api::flow_autostart_set),
    ("flow_pick_file", crate::flow::api::flow_pick_file),
    ("flow_pick_folder", crate::flow::api::flow_pick_folder),
    ("flow_system_info", crate::flow::api::flow_system_info),
    ("flow_history_list", crate::flow::api::flow_history_list),
    ("flow_history_get", crate::flow::api::flow_history_get),
    ("flow_history_clear", crate::flow::api::flow_history_clear),
    ("meta", meta),
    ("status", status),
    ("search", do_search),
    ("lookup_many", do_lookup_many),
    ("facets", do_facets),
    ("overview", do_overview),
    ("missing_price", do_missing_price),
    ("duplicates", do_duplicates),
    ("stock", do_stock),
    ("product", product),
    ("runs", runs),
    ("run_detail", run_detail),
    ("clone_now", clone_now),
    ("source_pick", source_pick),
    ("set_source", set_source),
    ("export", do_export),
    ("open_export", do_open_export),
    ("ui_settings", do_ui_settings),
    ("ui_settings_set", do_ui_settings_set),
    ("tailscale_status", do_tailscale_status),
    ("tailscale_on", do_tailscale_on),
    ("tailscale_off", do_tailscale_off),
    ("todo_list", do_todo_list),
    ("todo_get", do_todo_get),
    ("todo_save", do_todo_save),
    ("todo_delete", do_todo_delete),
    ("todo_log_add", do_todo_log_add),
    ("todo_log_edit", do_todo_log_edit),
    ("todo_log_delete", do_todo_log_delete),
    ("todo_for_sku", do_todo_for_sku),
    ("todo_summary", do_todo_summary),
    ("bom_check", do_bom_check),
    ("bom_claude_login", do_bom_claude_login),
    ("bom_start", do_bom_start),
    ("bom_status", do_bom_status),
    ("bom_cancel", do_bom_cancel),
    ("bom_lessons", do_bom_lessons),
    ("bom_lesson_decide", do_bom_lesson_decide),
    ("bom_lesson_toggle", do_bom_lesson_toggle),
    ("bom_history", do_bom_history),
    ("bom_open", do_bom_open),
    ("bom_history_delete", do_bom_history_delete),
    ("bom_lesson_delete", do_bom_lesson_delete),
    ("bom_lesson_add", do_bom_lesson_add),
    ("bom_learn", do_bom_learn),
    ("bom_codes", do_bom_codes),
    ("dat_hang_review", do_dat_hang_review),
    ("dat_hang_xuat", do_dat_hang_xuat),
    ("dat_hang_lich_su", do_dat_hang_lich_su),
    ("dat_hang_mo", do_dat_hang_mo),
    ("dat_hang_xoa_lan", do_dat_hang_xoa_lan),
    ("pl_tinh", do_pl_tinh),
    ("pl_xuat", do_pl_xuat),
    ("pl_mo", do_pl_mo),
    ("autozalo_trang_thai", crate::autozalo::api::trang_thai),
    ("autozalo_ket_noi", crate::autozalo::api::ket_noi),
    ("autozalo_dang_nhap", crate::autozalo::api::dang_nhap),
    ("autozalo_bat_dau_nghe", crate::autozalo::api::bat_dau_nghe),
    ("autozalo_ngat", crate::autozalo::api::ngat),
    ("autozalo_danh_muc", crate::autozalo::api::danh_muc_route),
    ("autozalo_goi", crate::autozalo::api::goi),
    ("autozalo_huy", crate::autozalo::api::huy),
    ("autozalo_poll", crate::autozalo::api::poll),
    ("autozalo_su_kien_list", crate::autozalo::api::su_kien_list),
    ("autozalo_thong_ke", crate::autozalo::api::thong_ke_route),
    ("autozalo_su_kien_xoa", crate::autozalo::api::su_kien_xoa),
    ("autozalo_nhat_ky", crate::autozalo::api::nhat_ky),
    ("autozalo_cai_dat_get", crate::autozalo::api::cai_dat_get),
    ("autozalo_cai_dat_set", crate::autozalo::api::cai_dat_set),
    ("autozalo_cap_nhat_kiem", crate::autozalo::api::cap_nhat_kiem),
    ("autozalo_cap_nhat_lich_su", crate::autozalo::api::cap_nhat_lich_su),
    ("autozalo_phieu_port", crate::autozalo::api::phieu_port_route),
    ("autozalo_dong_bo_list", crate::autozalo::api::dong_bo_list),
    ("autozalo_dong_bo_tin", crate::autozalo::api::dong_bo_tin),
    ("autozalo_dong_bo_xoa", crate::autozalo::api::dong_bo_xoa),
];

pub fn routes() -> &'static [(&'static str, Route)] {
    &ROUTES
}

/// Route chỉ-máy-tính KHÔNG đụng DB: server chặn khi request đi qua `tailscale serve`
/// (403) và chạy ngoài khoá.
pub const LOCAL_ONLY: &[&str] = &["tailscale_status", "tailscale_on", "tailscale_off", "bom_check", "bom_claude_login",
                                  "open_export", "source_pick", "flow_stop", "flow_poll", "flow_autostart_get", "flow_autostart_set", "flow_pick_file", "flow_pick_folder", "flow_system_info",
                                  // AutoZalo: chờ Chrome hay mạng thì không giữ khoá DB (đọc/ghi DB bằng run_locked ngắn)
                                  "autozalo_trang_thai", "autozalo_ket_noi", "autozalo_dang_nhap", "autozalo_bat_dau_nghe", "autozalo_ngat",
                                  "autozalo_danh_muc", "autozalo_goi", "autozalo_huy", "autozalo_poll", "autozalo_cap_nhat_kiem"];

/// Route chỉ-máy-tính CÓ đụng DB: chặn như LOCAL_ONLY rồi chạy dưới khoá.
pub const LOCAL_DB: &[&str] = &["set_source", "export",
    "flow_wf_export", "flow_wf_import",
    "flow_schedule_list", "flow_schedule_save", "flow_schedule_delete",
    "flow_wf_list", "flow_wf_get", "flow_wf_save", "flow_wf_delete", "flow_wf_duplicate", "flow_wf_rename", "flow_wf_set_active",
    "flow_run", "flow_run_by_id", "flow_run_node", "flow_history_list", "flow_history_get", "flow_history_clear",
    "bom_start", "bom_status", "bom_cancel", "bom_lessons", "bom_lesson_decide", "bom_lesson_toggle", "bom_history",
    "bom_open", "bom_history_delete", "bom_lesson_delete", "bom_lesson_add", "bom_learn", "bom_codes",
    "dat_hang_review", "dat_hang_xuat", "dat_hang_lich_su", "dat_hang_mo", "dat_hang_xoa_lan",
    "pl_tinh", "pl_xuat", "pl_mo",
    "autozalo_su_kien_list", "autozalo_thong_ke", "autozalo_su_kien_xoa", "autozalo_nhat_ky", "autozalo_cai_dat_get", "autozalo_cai_dat_set",
    "autozalo_cap_nhat_lich_su", "autozalo_phieu_port",
    "autozalo_dong_bo_list", "autozalo_dong_bo_tin", "autozalo_dong_bo_xoa"];

/// `api.handle`: (kết quả, mã HTTP).
pub fn handle(ctx: &mut Ctx, name: &str, payload: &Value) -> (Value, u16) {
    let Some((_, f)) = ROUTES.iter().find(|(t, _)| *t == name) else {
        return (json!({"error": format!("Không có endpoint '{name}'")}), 404);
    };
    if let Some((ten, d)) = khoa(&ctx.app.cham).clone() {
        if ten == name {
            std::thread::sleep(d);
        }
    }
    let p = py::hoac(payload, &json!({})).clone();
    let kq = std::panic::catch_unwind(AssertUnwindSafe(|| f(ctx, &p)));
    match kq {
        // File không đúng cấu trúc vẫn là một kết quả chọn file hợp lệ.
        Ok(Ok(v)) if name == "source_pick" => (v, 200),
        Ok(Ok(v)) => {
            // {"error": ...} khác rỗng là lỗi do người dùng gửi sai → 400.
            let loi = v.as_object().and_then(|o| o.get("error")).is_some_and(search::la_truthy);
            (v, if loi { 400 } else { 200 })
        }
        Ok(Err(Fail::ThieuThamSo(k))) => (json!({"error": format!("Thiếu tham số {k}")}), 400),
        Ok(Err(Fail::Loi(e))) => (json!({"error": e.to_string()}), 500),
        Err(p) => {
            let cau = p.downcast_ref::<String>().cloned()
                .or_else(|| p.downcast_ref::<&str>().map(|s| s.to_string())).unwrap_or_default();
            (json!({"error": format!("Exception: {cau}")}), 500)
        }
    }
}
