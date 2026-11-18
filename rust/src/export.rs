//! Xuất kết quả tra cứu ra file .xlsx trong outputs/ — port `app/export.py`.
//!
//! Không biết gì về HTTP: không nhận đường dẫn từ ngoài, không đọc Excel gốc. Đọc
//! SQLite, ghi một file vào outputs/, trả tên file. Phần dễ sai nhất — kiểu ô, phân biệt
//! trống với N/A, chống ghi đè — kiểm thử được mà không cần server.
use std::collections::{HashMap, HashSet};
use std::path::{Path, PathBuf};
use std::sync::LazyLock;

use regex::Regex;
use rusqlite::Connection;
use serde_json::{Map, Value, json};

use crate::columns as c;
use crate::db;
use crate::excel::ghi::{CanLe, Font, GiaTri, Kieu, SachMoi};
use crate::he_thong::HeThong;
use crate::paths::{self, Paths};
use crate::py::{self, PyLoi};
use crate::search;

pub const MAX_TRUNG: u32 = 999;

/// Mẫu tên file được phép mở. Không chứa "/", "\", ".." hay ":" — mọi phép vượt thư
/// mục chết ngay ở bước so khớp. `\n?\z` = `$` của Python (khớp cả trước dấu xuống
/// dòng cuối chuỗi).
pub static TEN_HOP_LE: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(r"^(ketqua-\d{6}|BOM_[A-Za-z0-9-]{1,40}_\d{6}|DNMH_TrinhChieu_\d{6}|DNMH_TrinhKy_\d{6}|check_ERP_\d{6}|PL_\d{6})(-\d{1,3})?\.xlsx\n?\z|^flowdeck_[A-Za-z0-9-]{1,40}_\d{6}(-\d{1,3})?\.json\z").unwrap()
});

/// `_ten_trong`: tên file chưa bị dùng, tạo bằng cờ 'x' nên nguyên tử — hai request
/// cùng lúc không thể cùng ghi một tên (server nhiều luồng).
pub fn ten_trong(out_dir: &Path, hom_nay: chrono::NaiveDate, goc: Option<&str>) -> Result<String, String> {
    std::fs::create_dir_all(out_dir).map_err(|e| format!("{}: {e}", out_dir.display()))?;
    let goc = goc.map(str::to_string).unwrap_or_else(|| format!("ketqua-{}", hom_nay.format("%y%m%d")));
    for i in 1..=MAX_TRUNG {
        let ten = if i == 1 { format!("{goc}.xlsx") } else { format!("{goc}-{i}.xlsx") };
        match std::fs::OpenOptions::new().write(true).create_new(true).open(out_dir.join(&ten)) {
            Ok(_) => return Ok(ten),
            Err(e) if e.kind() == std::io::ErrorKind::AlreadyExists => continue,
            Err(e) => return Err(format!("{}: {e}", out_dir.join(&ten).display())),
        }
    }
    Err(format!("Đã có {MAX_TRUNG} file {goc} trong outputs/"))
}

/// Bộ cột khi KHÔNG truyền `cols` — bảng báo giá bốn cột của bản đầu.
pub const COLUMNS: [(&str, &str); 4] = [("Hãng", "brand"), ("Nhóm sản phẩm", "category"), ("Model", "model"),
                                        ("Giá List", "list_price")];
pub const W_MODEL: f64 = 42.0;
pub const W_TEXT: f64 = 20.0;
pub const W_NUM: f64 = 14.0;
/// Ghi vào các cột còn lại của một mã KHÔNG có trong danh mục (khác hẳn ô trống).
pub const NOT_FOUND: &str = "N/A";

/// Khoá cột theo thứ tự khai báo trong GROUPS — thứ tự cột trong file.
pub static ORDERED_KEYS: LazyLock<Vec<&'static str>> = LazyLock::new(|| {
    let mut ra: Vec<&'static str> = Vec::new();
    for (_, keys) in c::GROUPS {
        for k in *keys {
            if !ra.contains(k) && c::core_by_key(k).is_some() {
                ra.push(k);
            }
        }
    }
    ra
});

/// `_cot_tu_khoa`: [(nhãn, khoá)] — Model LUÔN đầu tiên, còn lại theo ORDERED_KEYS (không
/// theo thứ tự bấm), khoá lặp ra một cột; danh sách rỗng → file một cột Model.
pub fn cot_tu_khoa(cols: &[Value]) -> Result<Vec<(String, &'static str)>, PyLoi> {
    let mut la = Vec::new();
    for k in cols {
        match k {
            Value::Array(_) | Value::Object(_) => {
                return Err(PyLoi::new("TypeError", format!("unhashable type: '{}'", py::ten_kieu(k))));
            }
            Value::String(s) if c::core_by_key(s).is_some() => {}
            khac => la.push(khac.clone()),
        }
    }
    if !la.is_empty() {
        return Err(PyLoi::value(format!("Cột không có thật: {}", py::repr_json(&Value::Array(la)))));
    }
    let chon: HashSet<&str> = cols.iter().filter_map(|v| v.as_str()).collect();
    let mut ra = vec![(c::FULL_LABELS["model"].clone(), "model")];
    ra.extend(ORDERED_KEYS.iter().filter(|k| chon.contains(*k) && **k != "model").map(|k| (c::FULL_LABELS[*k].clone(), *k)));
    Ok(ra)
}

fn la_so(key: &str) -> bool {
    c::core_by_key(key).is_some_and(|col| col.kind.la_so())
}

fn be_rong(key: &str) -> f64 {
    if key == "model" { W_MODEL } else if la_so(key) { W_NUM } else { W_TEXT }
}

fn sql(e: rusqlite::Error) -> PyLoi {
    PyLoi::tu_chuoi(&db::loi_sqlite(e))
}

/// `_tim_theo_truy_van`: chạy lại đúng truy vấn của panel (như Python: search có trần
/// MAX_LIMIT nên tối đa 500 dòng).
fn tim_theo_truy_van(conn: &Connection, query: &str, filters: &Map<String, Value>, order: &Value, direction: &Value)
                     -> Result<Vec<Map<String, Value>>, PyLoi> {
    let total = search::search(conn, query, filters, 1, &json!(0), order, direction).map_err(|e| PyLoi::tu_chuoi(&e))?
        ["total"].as_i64().unwrap_or(0);
    if total == 0 {
        return Ok(Vec::new());
    }
    let r = search::search(conn, query, filters, total, &json!(0), order, direction).map_err(|e| PyLoi::tu_chuoi(&e))?;
    Ok(r["items"].as_array().cloned().unwrap_or_default().into_iter()
        .filter_map(|v| if let Value::Object(o) = v { Some(o) } else { None }).collect())
}

/// `_tim_theo_ids`: giữ đúng thứ tự người dùng thấy trên màn hình (id lặp → dòng lặp).
fn tim_theo_ids(conn: &Connection, sku_ids: &Value) -> Result<Vec<Map<String, Value>>, PyLoi> {
    let ids: Vec<i64> = py::lap(py::hoac(sku_ids, &json!([])))?.iter().map(py::int_json).collect::<Result<_, _>>()?;
    let mut theo_id: HashMap<i64, Map<String, Value>> = HashMap::new();
    for chunk in ids.chunks(400) {
        let holes = vec!["?"; chunk.len()].join(",");
        let mut st = conn.prepare(&format!("SELECT * FROM products WHERE sku_id IN ({holes}) AND is_present = 1"))
            .map_err(sql)?;
        for r in st.query_map(rusqlite::params_from_iter(chunk.iter()), search::shape).map_err(sql)? {
            let item = r.map_err(sql)?;
            theo_id.insert(item["sku_id"].as_i64().unwrap_or_default(), item);
        }
    }
    Ok(ids.iter().filter_map(|i| theo_id.get(i).cloned()).collect())
}

/// `_tim_theo_models`: [(sản phẩm | None, nguyên văn mã)] ĐÚNG thứ tự đã dán — mã không
/// thấy giữ nguyên vị trí (dòng 47 của file là mã thứ 47 đã dán).
fn tim_theo_models(conn: &Connection, models: &Value) -> Result<Vec<(Option<Map<String, Value>>, String)>, PyLoi> {
    let kq = search::lookup_many(conn, &py::lap(py::hoac(models, &json!([])))?).map_err(|e| PyLoi::tu_chuoi(&e))?;
    Ok(kq["rows"].as_array().cloned().unwrap_or_default().into_iter().map(|r| {
        (r["product"].as_object().cloned(), r["input"].as_str().unwrap_or_default().to_string())
    }).collect())
}

/// Một ô của dòng: (sản phẩm | None, nguyên văn mã) → giá trị ô theo từng cột.
fn o_cua_dong(sp: Option<&Map<String, Value>>, nguyen_van: &str, cot: &[(String, &str)]) -> Vec<Value> {
    let Some(sp) = sp else {
        // Model giữ NGUYÊN VĂN người dùng gõ; mọi cột khác là N/A.
        return cot.iter().map(|(_, k)| json!(if *k == "model" { nguyen_van } else { NOT_FOUND })).collect();
    };
    cot.iter().map(|(_, k)| {
        let gt = sp.get(*k).cloned().unwrap_or(Value::Null);
        if *k == "model" {
            if search::la_truthy(&gt) { gt } else { json!("") }
        } else if la_so(k) {
            if gt.is_number() { gt } else { Value::Null }
        } else if gt.is_null() || gt == "" {
            Value::Null
        } else {
            gt
        }
    }).collect()
}

/// Yêu cầu xuất — mỗi trường là giá trị JSON thô của payload (vắng = null), như
/// `export.build(conn, sku_ids=p.get("sku_ids"), …)`.
#[derive(Clone, Debug, Default)]
pub struct XuatYeuCau {
    pub sku_ids: Value,
    pub query: Value,
    pub filters: Value,
    pub order: Value,
    pub direction: Value,
    pub models: Value,
    pub cols: Value,
    /// Chỉ cho test: ghi file hỏng với câu này (= mock.patch Workbook ném OSError).
    #[doc(hidden)]
    pub hong_ghi: Option<String>,
}

/// `query or ""` rồi `.strip()` (không phải chuỗi → AttributeError như Python).
fn chuoi_truy_van(v: &Value) -> Result<String, PyLoi> {
    match py::hoac(v, &json!("")) {
        Value::String(s) => Ok(s.clone()),
        khac => Err(PyLoi::new("AttributeError", format!("'{}' object has no attribute 'strip'", py::ten_kieu(khac)))),
    }
}

/// `filters or {}` rồi `.get` (không phải dict → AttributeError).
fn bo_loc(v: &Value) -> Result<Map<String, Value>, PyLoi> {
    match py::hoac(v, &json!({})) {
        Value::Object(o) => Ok(o.clone()),
        khac => Err(PyLoi::new("AttributeError", format!("'{}' object has no attribute 'get'", py::ten_kieu(khac)))),
    }
}

/// Xuất ra outputs/ — theo danh sách mã (`models`), theo tick (`sku_ids`) hoặc chạy lại
/// truy vấn của panel. Trả `{"file", "rows", "missing"}`.
pub fn build(conn: &Connection, paths: &Paths, he: &dyn HeThong, req: &XuatYeuCau) -> Result<Map<String, Value>, PyLoi> {
    let cot: Vec<(String, &str)> = if req.cols.is_null() {
        COLUMNS.iter().map(|(n, k)| (n.to_string(), *k)).collect()
    } else {
        cot_tu_khoa(&py::lap(&req.cols)?)?
    };

    let hang: Vec<(Option<Map<String, Value>>, String)> = if !req.models.is_null() {
        tim_theo_models(conn, &req.models)?
    } else if !req.sku_ids.is_null() {
        tim_theo_ids(conn, &req.sku_ids)?.into_iter().map(|p| {
            let m = py::str_json(&p["model"]);
            (Some(p), m)
        }).collect()
    } else {
        let order = py::hoac(&req.order, &json!("model")).clone();
        let direction = py::hoac(&req.direction, &json!("asc")).clone();
        tim_theo_truy_van(conn, &chuoi_truy_van(&req.query)?, &bo_loc(&req.filters)?, &order, &direction)?
            .into_iter().map(|p| {
                let m = py::str_json(&p["model"]);
                (Some(p), m)
            }).collect()
    };

    let ten = ten_trong(&paths.out, he.hom_nay(), None).map_err(|e| {
        if e.starts_with("Đã có ") { PyLoi::new("RuntimeError", e) } else { PyLoi::new("OSError", e) }
    })?;
    let duong_dan = paths.out.join(&ten);
    let ghi = || -> Result<(), PyLoi> {
        if let Some(e) = &req.hong_ghi {
            return Err(PyLoi::new("OSError", e.clone()));
        }
        let mut wb = SachMoi::new();
        let ws = wb.them_trang("Ket qua");
        let tieu_de = Kieu { font: Some(Font { dam: true, ..Default::default() }),
                             can_le: Some(CanLe { doc: Some("center".into()), ..Default::default() }), ..Default::default() };
        for (i, (nhan, key)) in cot.iter().enumerate() {
            let c = i as u32 + 1;
            wb.dat(ws, 1, c, GiaTri::tu_chu(nhan), &tieu_de);
            wb.rong_cot(ws, c, be_rong(key));
        }
        let thuong = Kieu::default();
        let so = Kieu { dinh_dang: Some("#,##0".into()), ..Default::default() };
        for (r, (sp, nguyen_van)) in hang.iter().enumerate() {
            for (j, gt) in o_cua_dong(sp.as_ref(), nguyen_van, &cot).into_iter().enumerate() {
                let (r, cc) = (r as u32 + 2, j as u32 + 1);
                match gt {
                    // Định dạng số CHỈ đặt khi ô thật sự là số.
                    Value::Number(n) => wb.dat(ws, r, cc, GiaTri::So(n.as_f64().unwrap_or_default()), &so),
                    Value::String(s) => match py::thuc_dau(&s) {
                        Some(f) => wb.dat(ws, r, cc, GiaTri::So(f), &so),
                        None => wb.dat(ws, r, cc, GiaTri::tu_chu(&s), &thuong),
                    },
                    Value::Bool(b) => wb.dat(ws, r, cc, GiaTri::Bool(b), &thuong),
                    _ => wb.dat(ws, r, cc, GiaTri::Trong, &thuong),
                }
            }
        }
        wb.dong_bang(ws, "A2");
        if !hang.is_empty() {
            let cuoi = crate::columns::col_index_to_letter(cot.len() as i64);
            wb.loc(ws, &format!("A1:{cuoi}{}", hang.len() + 1));
        }
        wb.luu(&duong_dan, chrono::Utc::now().naive_utc()).map_err(|e| PyLoi::new("OSError", e))
    };
    if let Err(e) = ghi() {
        // File rỗng giữ chỗ do ten_trong tạo: ghi hỏng thì xoá, không để outputs/ đầy file 0 byte.
        let _ = std::fs::remove_file(&duong_dan);
        return Err(e);
    }
    let mut ra = Map::new();
    ra.insert("file".into(), json!(ten));
    ra.insert("rows".into(), json!(hang.len()));
    ra.insert("missing".into(), json!(hang.iter().filter(|(sp, _)| sp.is_none()).count()));
    Ok(ra)
}

/// Dòng lệnh mở Explorer và highlight sẵn file — CHUỖI thô (explorer tự phân tích dòng
/// lệnh): ngoặc kép bọc ĐƯỜNG DẪN, `/select,` nằm ngoài; bọc vô điều kiện.
pub fn lenh_explorer(duong_dan: &Path) -> String {
    format!("explorer /select,\"{}\"", duong_dan.display())
}

/// Ba lớp chặn chung cho mọi lệnh mở file trong outputs/: tên khớp TEN_HOP_LE; sau
/// resolve vẫn nằm trong outputs/; file còn đó.
pub fn duong_dan_hop_le(paths: &Paths, ten: &Value) -> Result<PathBuf, PyLoi> {
    let Some(t) = ten.as_str().filter(|t| TEN_HOP_LE.is_match(t)) else {
        return Err(PyLoi::value(format!("Tên file không hợp lệ: {}", py::repr_json(ten))));
    };
    let duong_dan = paths::resolve(&paths.out.join(t));
    let goc = paths::resolve(&paths.out);
    if !duong_dan.ancestors().skip(1).any(|a| a == goc) {
        return Err(PyLoi::value(format!("Đường dẫn nằm ngoài outputs/: {}", py::repr_json(ten))));
    }
    if !duong_dan.is_file() {
        return Err(PyLoi::new("FileNotFoundError", format!("Không còn file {t}")));
    }
    Ok(duong_dan)
}

/// Mở file trong outputs/ bằng ứng dụng mặc định (Excel). Cùng ba lớp chặn.
pub fn open_file(paths: &Paths, he: &dyn HeThong, ten: &Value) -> Result<(), PyLoi> {
    let duong_dan = duong_dan_hop_le(paths, ten)?;
    if !he.la_windows() {
        return Err(PyLoi::new("RuntimeError", format!("Chỉ mở được file trên Windows. File nằm tại {}", duong_dan.display())));
    }
    he.mo_mac_dinh(&duong_dan).map_err(|e| PyLoi::tu_chuoi(&crate::clone::loi_os(&e, &duong_dan.to_string_lossy())))
}

/// Mở Explorer và highlight sẵn file (client gửi TÊN, server tự ghép đường dẫn).
pub fn open_in_explorer(paths: &Paths, he: &dyn HeThong, ten: &Value) -> Result<(), PyLoi> {
    let duong_dan = duong_dan_hop_le(paths, ten)?;
    if !he.la_windows() {
        return Err(PyLoi::new("RuntimeError",
                              format!("Chỉ mở được thư mục trên Windows. File đã tạo xong tại {}", duong_dan.display())));
    }
    he.mo_tho(&lenh_explorer(&duong_dan)).map_err(|e| PyLoi::tu_chuoi(&crate::clone::loi_os(&e, "explorer")))
}
