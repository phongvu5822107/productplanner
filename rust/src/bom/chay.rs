//! Điều phối một lần bốc BOM chạy nền: đọc → khớp → chấm → ghi — port `app/bom/chay.py`.
//!
//! Một lúc chỉ một lần chạy: trạng thái toàn tiến trình như biến module của Python. Luồng nền
//! dùng kết nối SQLite riêng (`kho::ket_noi_rieng`) — không đụng khoá DB của server, nên tra
//! cứu và khung khác không bị treo trong lúc Claude chấm vài phút.
use std::collections::HashMap;
use std::panic::AssertUnwindSafe;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, LazyLock, Mutex, MutexGuard};
use std::thread::JoinHandle;
use std::time::{Duration, Instant};

use rusqlite::Connection;
use serde_json::{Map, Value, json};
use sha2::{Digest, Sha256};

use super::cham::{self, chu_hoac_rong, lap_hoac_rong, lay};
use super::claude::{self, ClaudeLoi, GoiClaude, LoiChay};
use super::doc::{self, DongVao};
use super::khop::{self, KetQua};
use super::{kho, khuon, xuat};
use crate::he_thong::HeThong;
use crate::paths::Paths;
use crate::py::{self, PyLoi};
use crate::search::la_truthy;

pub const TOI_DA: usize = 20 * 1024 * 1024;
pub const HET_GIO_DOC: f64 = 300.0;
pub const HET_GIO_CHAM: f64 = 600.0;
const XONG: [&str; 3] = ["xong", "loi", "huy"];

#[derive(Default)]
struct Tt {
    run_id: Option<i64>,
    buoc: String,
    chi_tiet: String,
    ket_qua: Value,
    loi: Option<String>,
    bat_dau: Option<Instant>,
    ket_thuc: Option<Instant>,
}

fn ranh() -> Tt {
    Tt { buoc: "ranh".into(), ..Default::default() }
}

struct Chung {
    tt: Tt,
    luong: Option<JoinHandle<()>>,
}

static CHUNG: LazyLock<Mutex<Chung>> = LazyLock::new(|| Mutex::new(Chung { tt: ranh(), luong: None }));
static HUY: AtomicBool = AtomicBool::new(false);

fn khoa() -> MutexGuard<'static, Chung> {
    CHUNG.lock().unwrap_or_else(|e| e.into_inner())
}

/// `_luong is not None and _luong.is_alive()`.
fn con_song(c: &Chung) -> bool {
    c.luong.as_ref().is_some_and(|t| !t.is_finished())
}

/// `_dat(**kw)`.
fn dat(f: impl FnOnce(&mut Tt)) {
    f(&mut khoa().tt);
}

/// Trạng thái lần chạy hiện tại (route bom_status): run_id, buoc, chi_tiet, ket_qua, loi, giay.
pub fn trang_thai() -> Map<String, Value> {
    let c = khoa();
    let t = &c.tt;
    let giay = t.bat_dau.map_or(0.0, |bd| py::round_n(t.ket_thuc.unwrap_or_else(Instant::now).duration_since(bd).as_secs_f64(), 1));
    let mut m = Map::new();
    m.insert("run_id".into(), json!(t.run_id));
    m.insert("buoc".into(), json!(t.buoc));
    m.insert("chi_tiet".into(), json!(t.chi_tiet));
    m.insert("ket_qua".into(), t.ket_qua.clone());
    m.insert("loi".into(), json!(t.loi));
    m.insert("giay".into(), py::so_thuc(giay));
    m
}

/// Bấm Huỷ: chỉ khi đang có lần chạy chưa xong.
pub fn huy() -> bool {
    huy_lan(None)
}

/// Node tự động chỉ được hủy đúng lần nó đã khởi động. Kiểm id và bật cờ dưới
/// cùng khóa với bat_dau: một BOM mới không thể chen vào giữa hai thao tác.
pub fn huy_lan(run_id: Option<i64>) -> bool {
    let c = khoa();
    if run_id.is_some_and(|id| c.tt.run_id != Some(id)) {
        return false;
    }
    if !con_song(&c) || XONG.contains(&c.tt.buoc.as_str()) {
        return false;
    }
    HUY.store(true, Ordering::SeqCst);
    true
}

/// `_luong.join(han)`.
fn cho(han: Duration) {
    let het = Instant::now() + han;
    while con_song(&khoa()) && Instant::now() < het {
        std::thread::sleep(Duration::from_millis(10));
    }
}

/// Thoát hẳn app: huỷ lần đang chạy (cả cây tiến trình Claude) và chờ ≤ 5 s.
pub fn dung_khi_thoat() {
    huy();
    cho(Duration::from_secs(5));
}

/// Lỗi của `bat_dau`: DangChay; ValueError (câu cho người dùng); ngoại lệ Python khác.
#[derive(Debug)]
pub enum LoiBatDau {
    DangChay,
    Sai(String),
    Py(PyLoi),
}

/// Tham số `bat_dau` (nguyên kiểu API gửi, trừ cờ đã `bool()`).
pub struct ThamSo<'a> {
    pub ten_file: &'a Value,
    pub du_lieu: Option<Vec<u8>>,
    pub chu: &'a Value,
    pub cham_toan_bo: bool,
    pub model: &'a Value,
    pub effort: &'a Value,
    pub dung_claude: bool,
}

/// Đầu vào của luồng nền (`vao` của Python).
struct Vao {
    kind: &'static str,
    ten_file: Option<String>,
    du_lieu: Vec<u8>,
    chu: String,
    cham_toan_bo: bool,
    model: String,
    effort: String,
    dung_claude: bool,
    db_path: PathBuf,
    bom_path: PathBuf,
}

/// Thứ luồng nền cần từ server: hệ thống (Claude, giờ), outputs/ và thư mục lời dặn Claude
/// (`app/bom/loi_dan/` — dùng lại nguyên file của bản Python, spec mục tài nguyên).
struct Nen {
    he: Arc<dyn HeThong>,
    out_dir: PathBuf,
    loi_dan: PathBuf,
}

fn sai(s: &str) -> LoiBatDau {
    LoiBatDau::Sai(s.to_string())
}

/// Kiểm đầu vào, tạo lần chạy trong bom.runs, chạy nền. → run_id.
pub fn bat_dau(he: Arc<dyn HeThong>, paths: &Paths, db_path: &Path, bom_path: &Path, ts: ThamSo)
               -> Result<i64, LoiBatDau> {
    let chu = match ts.chu {
        v if !la_truthy(v) => "",
        Value::String(s) => s.as_str(),
        khac => return Err(LoiBatDau::Py(PyLoi::new("AttributeError",
                                                    format!("'{}' object has no attribute 'strip'", py::ten_kieu(khac))))),
    };
    let (co_file, co_chu) = (ts.du_lieu.is_some(), !py::strip(chu).is_empty());
    if !co_file && !co_chu {
        return Err(sai("Chưa có đầu vào: chọn file hoặc dán danh sách."));
    }
    if co_file && co_chu {
        return Err(sai("Chỉ chọn một: file hoặc chữ dán."));
    }
    let (kind, ten_file, du_lieu) = match ts.du_lieu {
        Some(du) => {
            if !la_truthy(ts.ten_file) {
                return Err(sai("Thiếu tên file"));
            }
            let Value::String(ten) = ts.ten_file else {
                return Err(LoiBatDau::Py(PyLoi::new("TypeError", format!(
                    "argument should be a str or an os.PathLike object where __fspath__ returns a str, not '{}'",
                    py::ten_kieu(ts.ten_file)))));
            };
            let kind = doc::loai_dau_vao(Some(ten)).map_err(|e| LoiBatDau::Sai(e.cau))?;
            if du.len() > TOI_DA {
                return Err(sai("File quá 20 MB"));
            }
            if du.is_empty() {
                return Err(sai("File rỗng"));
            }
            (kind, Some(ten.clone()), du)
        }
        None => ("text", None, Vec::new()),
    };
    if !ts.dung_claude && matches!(kind, "image" | "pdf") {
        return Err(sai("Đọc ảnh/PDF cần bật Claude."));
    }
    let Some(model) = ts.model.as_str().filter(|m| claude::MODELS.contains(m)) else {
        return Err(LoiBatDau::Sai(format!("Model lạ: {}", py::repr_json(ts.model))));
    };
    let Some(effort) = ts.effort.as_str().filter(|e| claude::effort_hop_le(model).is_some_and(|ds| ds.contains(e))) else {
        return Err(LoiBatDau::Sai(format!("Model {model} không nhận effort {}", py::repr_json(ts.effort))));
    };
    let tho: &[u8] = if co_file { &du_lieu } else { chu.as_bytes() };
    let sha: String = Sha256::digest(tho).iter().map(|b| format!("{b:02x}")).collect();
    let vao = Vao { kind, ten_file: ten_file.clone(), du_lieu, chu: chu.to_string(), cham_toan_bo: ts.cham_toan_bo && ts.dung_claude,
                    model: model.into(), effort: effort.into(), dung_claude: ts.dung_claude, db_path: db_path.into(),
                    bom_path: bom_path.into() };
    let mut c = khoa();
    if con_song(&c) {
        return Err(LoiBatDau::DangChay);
    }
    let conn = kho::ket_noi_rieng(db_path, bom_path).map_err(LoiBatDau::Py)?;
    let run_id = kho::tao_run(&conn, kind, Some(ten_file.as_deref().unwrap_or("Dán chữ")), &sha, ts.cham_toan_bo, model, effort)
        .map_err(LoiBatDau::Py)?;
    HUY.store(false, Ordering::SeqCst);
    c.tt = Tt { run_id: Some(run_id), buoc: "doc".into(), chi_tiet: "Đang đọc đầu vào".into(), bat_dau: Some(Instant::now()),
                ..Default::default() };
    let nen = Nen { he, out_dir: paths.out.clone(), loi_dan: paths.loi_dan_bom.clone() };
    let t = std::thread::Builder::new().name("bom".into()).spawn(move || chay_nen(conn, run_id, vao, nen))
        .map_err(|e| LoiBatDau::Py(PyLoi::new("RuntimeError", e.to_string())))?;
    c.luong = Some(t);
    Ok(run_id)
}

/// Trước khi xoá lần chạy `ids` (None = tất cả): đang chạy thì huỷ và chờ luồng dừng hẳn
/// (≤ 10 s); kết quả đang hiện của lần bị xoá cũng quên đi.
pub fn bo_lan(ids: Option<&[i64]>) {
    let dinh = ids.is_none_or(|ids| khoa().tt.run_id.is_some_and(|r| ids.contains(&r)));
    if dinh && con_song(&khoa()) {
        HUY.store(true, Ordering::SeqCst);
        cho(Duration::from_secs(10));
    }
    let mut c = khoa();
    if dinh && !con_song(&c) {
        c.tt = ranh();
    }
}

/// Cách một lần chạy dừng giữa chừng.
enum Dung {
    Huy,
    /// `_Loi`: câu đã viết sẵn cho người dùng.
    Loi(String),
    Claude(ClaudeLoi),
    Py(PyLoi),
}

impl From<PyLoi> for Dung {
    fn from(e: PyLoi) -> Dung {
        Dung::Py(e)
    }
}

impl From<LoiChay> for Dung {
    fn from(e: LoiChay) -> Dung {
        match e {
            LoiChay::Claude(c) => Dung::Claude(c),
            LoiChay::Py(p) => Dung::Py(p),
        }
    }
}

fn loi_os(e: &std::io::Error, p: &Path) -> PyLoi {
    PyLoi::tu_chuoi(&crate::clone::loi_os(e, &p.to_string_lossy()))
}

fn kiem_huy() -> Result<(), Dung> {
    if HUY.load(Ordering::SeqCst) { Err(Dung::Huy) } else { Ok(()) }
}

/// `_chay`: thân luồng nền.
fn chay_nen(conn: Connection, run_id: i64, vao: Vao, nen: Nen) {
    // Như Python: mkdtemp nằm ngoài try — hỏng thì luồng dừng, trạng thái giữ nguyên.
    let tam = match crate::clone::mkdtemp("pp-bom-") {
        Ok(t) => t,
        Err(e) => {
            eprintln!("Lần chạy BOM {run_id}: không tạo được thư mục tạm: {e}");
            return;
        }
    };
    let kq = std::panic::catch_unwind(AssertUnwindSafe(|| cac_buoc(&conn, run_id, &vao, &tam, &nen)))
        .unwrap_or_else(|p| {
            let cau = p.downcast_ref::<String>().cloned().or_else(|| p.downcast_ref::<&str>().map(|s| s.to_string()));
            Err(Dung::Py(PyLoi::new("Exception", cau.unwrap_or_default())))
        });
    let that_bai = |msg: String| move |t: &mut Tt| {
        t.buoc = "loi".into();
        t.loi = Some(msg);
    };
    match kq {
        Ok(()) => {}
        Err(Dung::Huy) => ket_thuc(&conn, run_id, "cancelled", "Đã huỷ", |t| (t.buoc, t.chi_tiet) = ("huy".into(), "Đã huỷ".into())),
        Err(Dung::Claude(e)) if e.ma == "huy" => {
            ket_thuc(&conn, run_id, "cancelled", "Đã huỷ", |t| (t.buoc, t.chi_tiet) = ("huy".into(), "Đã huỷ".into()));
        }
        Err(Dung::Claude(e)) => ket_thuc(&conn, run_id, "failed", &e.chu, that_bai(e.chu.clone())),
        Err(Dung::Loi(m)) => ket_thuc(&conn, run_id, "failed", &m, that_bai(m.clone())),
        Err(Dung::Py(e)) => {
            let m = format!("{}: {}", e.kieu, e.cau);
            ket_thuc(&conn, run_id, "failed", &m, that_bai(m.clone()));
        }
    }
    drop(conn);
    let _ = std::fs::remove_dir_all(&tam);
}

/// `_ket_thuc`: ghi trạng thái lần chạy (lỗi ghi chỉ in ra stderr) rồi cập nhật trạng thái hiện.
fn ket_thuc(conn: &Connection, run_id: i64, status: &str, error: &str, f: impl FnOnce(&mut Tt)) {
    let mut cot = Map::new();
    cot.insert("status".into(), json!(status));
    cot.insert("error".into(), json!(error));
    cot.insert("finished_at".into(), json!(kho::bay_gio()));
    if let Err(e) = kho::cap_nhat_run(conn, run_id, &cot) {
        eprintln!("Không ghi được trạng thái lần chạy BOM {run_id}: {}", e.cau);
    }
    dat(|t| {
        t.ket_thuc = Some(Instant::now());
        f(t);
    });
}

/// `_goi_claude`: một lần `claude -p` (MCP tra cứu = chính exe này, lệnh `mcp-tra`; lời dặn =
/// `LOI_DAN / loi_dan` như Python).
#[allow(clippy::too_many_arguments)]
fn goi_claude(vao: &Vao, nen: &Nen, thu_muc: &Path, prompt: &str, khuon: &Value, loi_dan: &str, het_gio: f64,
              chi_phi: &mut Vec<f64>) -> Result<Value, LoiChay> {
    let exe = std::env::current_exe().map_err(|e| PyLoi::new("OSError", e.to_string()))?;
    let mcp: Vec<String> = vec![exe.to_string_lossy().into_owned(), "mcp-tra".into(), "--db".into(),
                                vao.db_path.to_string_lossy().into_owned(), "--bom-db".into(),
                                vao.bom_path.to_string_lossy().into_owned()];
    let ld = nen.loi_dan.join(loi_dan);
    let g = GoiClaude { prompt, thu_muc, khuon, loi_dan: &ld, mcp_cmd: &mcp, model: &vao.model, effort: &vao.effort, het_gio,
                        huy: &HUY, mcp_env: None };
    let r = claude::chay(nen.he.as_ref(), &g)?;
    chi_phi.push(py::thuc(&r["cost_usd"]).unwrap_or(0.0));
    Ok(r["ket_qua"].clone())
}

type Canh = HashMap<i64, Vec<String>>;

/// `_doc`: → (dòng, {stt: [cảnh báo đọc]}).
fn doc_vao(vao: &Vao, nen: &Nen, tam: &Path, chi_phi: &mut Vec<f64>) -> Result<(Vec<DongVao>, Canh), Dung> {
    if vao.kind == "text" {
        return Ok((doc::doc_chu(&vao.chu), HashMap::new()));
    }
    let ten_file = vao.ten_file.as_deref().unwrap_or("");
    let ten = format!("vao{}", py::lower(&doc::hau_to(ten_file)));
    if matches!(vao.kind, "excel" | "csv") {
        let f = tam.join(&ten);
        std::fs::write(&f, &vao.du_lieu).map_err(|e| loi_os(&e, &f))?;
        return doc::doc_bang(&f).map(|d| (d, HashMap::new()))
            .map_err(|e| Dung::Loi(format!("Không đọc được file {ten_file}: {}", e.cau)));
    }
    let kt = claude::kiem_tra(nen.he.as_ref(), Duration::from_secs(20));
    if kt.get("trang_thai").and_then(Value::as_str) != Some("san_sang") {
        let ct = kt.get("chi_tiet").cloned().unwrap_or(Value::Null);
        return Err(Dung::Loi(format!("Đọc ảnh/PDF cần Claude Code — {}", py::str_json(&ct))));
    }
    kiem_huy()?;
    dat(|t| t.chi_tiet = format!("Claude đang đọc {}", if vao.kind == "pdf" { "PDF" } else { "ảnh" }));
    let f = tam.join("doc").join(&ten);
    std::fs::write(&f, &vao.du_lieu).map_err(|e| loi_os(&e, &f))?;
    let tra = goi_claude(vao, nen, &tam.join("doc"), &py::json_dumps_ascii(&json!({"file": ten})), khuon::khuon_doc(),
                         "doc.md", HET_GIO_DOC, chi_phi)?;
    let mut canh: Canh = HashMap::new();
    for c in lap_hoac_rong(lay(&tra, "canh_bao")?)? {
        let Value::Object(m) = &c else { continue };
        let stt = match m.get("stt") {
            Some(Value::Bool(b)) => Some(i64::from(*b)),
            Some(Value::Number(n)) if !n.is_f64() => n.as_i64(),
            _ => None,
        };
        if let Some(stt) = stt {
            canh.entry(stt).or_default().push(chu_hoac_rong(m.get("noi_dung").unwrap_or(&Value::Null)));
        }
    }
    let dong = doc::tu_json(lay(&tra, "dong")?)?;
    Ok((dong, canh))
}

fn dong_map(cap: &[(&str, Value)]) -> Map<String, Value> {
    cap.iter().map(|(k, v)| (k.to_string(), v.clone())).collect()
}

/// `_cac_buoc`: đọc → khớp → chấm → ghi Excel → lưu dòng + kết quả.
fn cac_buoc(conn: &Connection, run_id: i64, vao: &Vao, tam: &Path, nen: &Nen) -> Result<(), Dung> {
    let (mut chi_phi, bat_dau) = (Vec::new(), Instant::now());
    let d = tam.join("doc");
    std::fs::create_dir(&d).map_err(|e| loi_os(&e, &d))?;
    let (mut dong, canh) = doc_vao(vao, nen, tam, &mut chi_phi)?;
    if !dong.iter().any(|d| !d.nhom) {
        return Err(Dung::Loi("Không đọc được BOM trong file — không thấy dòng thiết bị nào.".into()));
    }

    kiem_huy()?;
    dat(|t| (t.buoc, t.chi_tiet) = ("khop".into(), format!("Khớp {} dòng", dong.len())));
    let dm = khop::DanhMuc::tu_db(conn)?;
    let bh = khop::BaiHoc::tu_ds(&kho::danh_sach(conn, Some("da_duyet"))?)?;
    let mut kq_script = khop::khop_bom(&mut dong, &dm, &bh);
    for (d, k) in dong.iter().zip(kq_script.iter_mut()) {
        if d.nhom {
            continue;
        }
        if !d.co_sl {
            k.ghi_chu.push("BOM không ghi SL → 1".into());
        }
        k.ghi_chu.extend(canh.get(&d.stt).into_iter().flatten().map(|c| format!("Đọc: {c}")));
    }

    let (mut kq, mut them, mut nhan_xet, mut loi_cham, mut diem) = (kq_script.clone(), Vec::new(), String::new(), Vec::new(), None);
    let gui = if vao.dung_claude { cham::can_cham(&kq_script, vao.cham_toan_bo) } else { Vec::new() };
    let cs = if !vao.dung_claude {
        "khong_dung".to_string()
    } else if gui.is_empty() {
        "bo_qua".to_string()
    } else {
        kiem_huy()?;
        let kt = claude::kiem_tra(nen.he.as_ref(), Duration::from_secs(20));
        if kt.get("trang_thai").and_then(Value::as_str) != Some("san_sang") {
            "khong_co_claude".to_string()
        } else {
            dat(|t| (t.buoc, t.chi_tiet) = ("cham".into(), format!("Claude chấm {} dòng", gui.len())));
            let thu_muc = tam.join("cham");
            std::fs::create_dir(&thu_muc).map_err(|e| loi_os(&e, &thu_muc))?;
            let kc = cham::cham(&dong, &kq_script, &dm, &bh, vao.cham_toan_bo, &mut |p| {
                goi_claude(vao, nen, &thu_muc, p, khuon::khuon_cham(), "cham.md", HET_GIO_CHAM, &mut chi_phi)
            })?;
            let hong: Vec<&String> = kc.loi.iter().filter(|x| x.starts_with("Lô ")).collect();
            let cs = if hong.len() == gui.len().div_ceil(cham::LO) { format!("loi: {}", hong[0]) } else { "da_cham".into() };
            if vao.cham_toan_bo && cs == "da_cham" {
                diem = cham::diem(&kc);
            }
            for b in &kc.bai_hoc {
                let bc: Vec<Value> = b["bang_chung"].as_array().into_iter().flatten().map(|s| json!({"run_id": run_id, "stt": s})).collect();
                kho::de_xuat(conn, b["kind"].as_str().unwrap_or_default(), b["khoa"].as_str().unwrap_or_default(), &b["gia_tri"],
                             &b["ly_do"], &bc, "claude")?;
            }
            (kq, them, nhan_xet, loi_cham) = (kc.kq, kc.them, kc.nhan_xet, kc.loi);
            cs
        }
    };

    kiem_huy()?;
    dat(|t| (t.buoc, t.chi_tiet) = ("ghi".into(), "Ghi Excel".into()));
    let thiet_bi: Vec<&KetQua> = dong.iter().zip(&kq_script).filter(|(d, _)| !d.nhom).map(|(_, k)| k).collect();
    let so: [(&str, usize); 5] = [("n_dong", thiet_bi.len()), ("n_chac", thiet_bi.iter().filter(|k| k.muc == "chac").count()),
                                  ("n_gui", gui.len()), ("n_sua", kq.iter().filter(|k| k.nguon == "claude_sua").count()),
                                  ("n_them", them.len())];
    let cost = (!chi_phi.is_empty()).then(|| py::round_n(py::sum_thuc(chi_phi.iter().copied()), 4));
    let mut tt = Map::new();
    let mut dat_tt = |k: &str, v: Value| {
        tt.insert(k.to_string(), v);
    };
    dat_tt("Lần chạy", json!(format!("#{run_id}")));
    dat_tt("Đầu vào", json!(vao.ten_file.as_deref().filter(|t| !t.is_empty()).unwrap_or("Dán chữ")));
    dat_tt("Thời điểm", json!(nen.he.bay_gio().format("%d/%m/%Y %H:%M").to_string()));
    dat_tt("Thời gian chạy", json!(format!("{:.0} giây", bat_dau.elapsed().as_secs_f64())));
    dat_tt("Model + effort", json!(if vao.dung_claude { format!("{} / {}", vao.model, vao.effort) } else { "Không dùng Claude".into() }));
    dat_tt("Trạng thái Claude", json!(cs));
    dat_tt("Chấm toàn bộ", json!(if vao.cham_toan_bo { "Có" } else { "Không" }));
    for (k, n) in [("Số dòng", so[0].1), ("Script tự chắc", so[1].1), ("Gửi Claude", so[2].1), ("Claude sửa", so[3].1),
                   ("Claude thêm", so[4].1)] {
        dat_tt(k, json!(n));
    }
    dat_tt("Điểm", diem.map_or(json!("—"), |d| json!(d)));
    dat_tt("Nhận xét của Claude", json!(if nhan_xet.is_empty() { "—" } else { nhan_xet.as_str() }));
    dat_tt("Chi phí ước tính", json!(cost.filter(|c| *c != 0.0).map_or("—".to_string(), |c| format!("{} USD", py::float_repr(c)))));
    if !loi_cham.is_empty() {
        dat_tt("Lỗi khi chấm", json!(loi_cham.join("\n")));
    }
    let out = xuat::ghi(&dong, &kq, &them, &kq_script, &dm, &tt, vao.ten_file.as_deref(), nen.he.hom_nay(), &nen.out_dir)?;

    let script: HashMap<i64, &KetQua> = kq_script.iter().map(|k| (k.stt, k)).collect();
    let mut hang = Vec::new();
    for (d, k) in dong.iter().zip(&kq) {
        let s = script.get(&d.stt).ok_or_else(|| PyLoi::new("KeyError", d.stt.to_string()))?;
        hang.push(dong_map(&[("stt", json!(d.stt)), ("ten", json!(d.ten)), ("ma_goc", json!(d.ma)), ("hang_goc", json!(d.hang)),
                             ("dvt", json!(d.dvt)), ("sl", d.sl_json()), ("script_sku", json!(s.sku_id)),
                             ("script_status", json!(s.trang_thai)), ("muc", json!(k.muc)), ("ghi_chu", json!(k.ghi_chu.join("; "))),
                             ("final_sku", json!(k.sku_id)), ("nguon", json!(k.nguon)), ("ly_do", json!(k.ly_do))]));
    }
    let mut dem: HashMap<i64, u32> = HashMap::new();
    for (sau, k, sl) in &them {
        let n = dem.entry(*sau).or_insert(0);
        *n += 1;
        let stt = format!("{sau}{}", char::from_u32(96 + *n).unwrap_or('?'));
        hang.push(dong_map(&[("stt", json!(stt)), ("sl", sl.clone()), ("muc", json!(k.muc)), ("final_sku", json!(k.sku_id)),
                             ("nguon", json!(k.nguon)), ("ly_do", json!(k.ly_do)), ("ghi_chu", json!(k.ghi_chu.join("; "))),
                             ("them_sau_stt", json!(sau))]));
    }
    kho::luu_dong(conn, run_id, &hang)?;
    let mut cot = dong_map(&[("status", json!("done")), ("finished_at", json!(kho::bay_gio())), ("claude_status", json!(cs)),
                             ("diem", json!(diem)), ("nhan_xet", json!(nhan_xet)), ("out_file", json!(out)),
                             ("cost_usd", cost.map_or(Value::Null, py::so_thuc))]);
    for (k, n) in so {
        cot.insert(k.into(), json!(n));
    }
    kho::cap_nhat_run(conn, run_id, &cot)?;
    let mut ket_qua = dong_map(&[("out_file", json!(out))]);
    for (k, n) in so {
        ket_qua.insert(k.into(), json!(n));
    }
    ket_qua.insert("diem".into(), json!(diem));
    ket_qua.insert("nhan_xet".into(), json!(nhan_xet));
    ket_qua.insert("claude_status".into(), json!(cs));
    dat(|t| {
        (t.buoc, t.chi_tiet, t.ket_thuc, t.ket_qua) = ("xong".into(), "Xong".into(), Some(Instant::now()), Value::Object(ket_qua));
    });
    Ok(())
}
