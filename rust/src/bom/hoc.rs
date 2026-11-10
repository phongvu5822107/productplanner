//! Học từ file Excel kết quả đã sửa tay: dòng nào người dùng đổi cột "Mã Tengen" thì thành một
//! bài `ghi_nho` chờ duyệt (nguồn "tay") — port `app/bom/hoc.py`.
//!
//! Đọc như `openpyxl.load_workbook(path, read_only=True, data_only=True)`; giá trị ô đi qua
//! `str()` của Python (`OCell::py_str`).
use std::collections::HashMap;
use std::path::Path;

use rusqlite::Connection;
use serde_json::{Map, Value, json};

use super::khop::{DanhMuc, SP};
use super::{doc, kho, xuat};
use crate::excel::OCell;
use crate::excel::doc::Workbook;
use crate::py::{self, PyLoi};
use crate::search::la_truthy;

const COT_STT: usize = 0;
const COT_MA: usize = 6;

fn sq(e: rusqlite::Error) -> PyLoi {
    PyLoi::tu_chuoi(&crate::db::loi_sqlite(e))
}

fn sai(s: &str) -> PyLoi {
    PyLoi::value(s)
}

/// `str(c or "")` của một ô.
fn chu_o(c: &OCell) -> String {
    let that = match c {
        OCell::Trong => false,
        OCell::Bool(b) => *b,
        OCell::Int(i) => *i != 0,
        OCell::Float(f) => *f != 0.0,
        OCell::Chu(s) => !s.is_empty(),
        _ => true,
    };
    if that { c.py_str().unwrap_or_default() } else { String::new() }
}

/// `int(m.group(0))` của `re.search(r"\d+", s)`: dãy chữ số thập phân Unicode đầu tiên. Số vượt
/// i64 → OverflowError khi bind vào SQLite (như sqlite3 của Python); quá 4300 chữ số → ValueError.
fn so_dau(s: &str) -> Option<Result<i64, PyLoi>> {
    let c: Vec<char> = s.chars().collect();
    let dau = c.iter().position(|x| py::thap_phan(*x).is_some())?;
    let so: Vec<u32> = c[dau..].iter().map_while(|x| py::thap_phan(*x)).collect();
    if so.len() > 4300 {
        return Some(Err(PyLoi::value(format!("Exceeds the limit (4300 digits) for integer string conversion: value has {} \
                                              digits; use sys.set_int_max_str_digits() to increase the limit", so.len()))));
    }
    let mut n: i128 = 0;
    for d in so {
        n = n.saturating_mul(10).saturating_add(i128::from(d));
    }
    Some(i64::try_from(n).map_err(|_| PyLoi::new("OverflowError", "Python int too large to convert to SQLite INTEGER")))
}

/// `_lan_chay`: số lần chạy ghi ở Tóm tắt ("Lần chạy: #12"), không có thì tìm theo tên file kết quả.
fn lan_chay(tt: &[Vec<OCell>], conn: &Connection, ten_file: &Value) -> Result<Option<i64>, PyLoi> {
    for r in tt {
        let (a, b) = (r.first().unwrap_or(&OCell::Trong), r.get(1).unwrap_or(&OCell::Trong));
        if *a == OCell::Chu("Lần chạy".into()) && !chu_o(b).is_empty()
            && let Some(n) = so_dau(&b.py_str().unwrap_or_default())
        {
            return n.map(Some);
        }
    }
    let ten = match ten_file {
        v if !la_truthy(v) => String::new(),
        Value::String(s) => doc::ten_cuoi(s).to_string(),
        khac => return Err(PyLoi::new("TypeError", format!(
            "argument should be a str or an os.PathLike object where __fspath__ returns a str, not '{}'", py::ten_kieu(khac)))),
    };
    let mut st = conn.prepare("SELECT id FROM bom.runs WHERE out_file=? ORDER BY id DESC LIMIT 1").map_err(sq)?;
    let r = st.query_map([ten], |r| r.get::<_, i64>(0)).map_err(sq)?.next().transpose().map_err(sq)?;
    Ok(r)
}

/// `str(int(stt)) if isinstance(stt, float) and stt.is_integer() else str(stt).strip()`.
fn chu_stt(c: &OCell) -> String {
    match c {
        OCell::Float(f) if *f == 0.0 => "0".into(),
        OCell::Float(f) if f.is_finite() && f.fract() == 0.0 => format!("{f:.0}"),
        khac => py::strip(&khac.py_str().unwrap_or_else(|| "None".into())).to_string(),
    }
}

/// `int(stt) if stt.isdigit() else stt` (stt ở đây là STT của một dòng đã lưu: số hoặc "3a").
fn stt_bang_chung(stt: &str) -> Value {
    if py::str_isdigit(stt) && stt.chars().all(|c| py::thap_phan(c).is_some()) {
        let mut n: i128 = 0;
        for c in stt.chars() {
            n = n.saturating_mul(10).saturating_add(i128::from(py::thap_phan(c).unwrap_or(0)));
        }
        if let Ok(i) = i64::try_from(n) {
            return json!(i);
        }
    }
    json!(stt)
}

/// Học từ file kết quả đã sửa. ValueError (câu cho người dùng) khi file không đọc được / không
/// phải file kết quả BOM / không nhận ra lần chạy. → {"run_id", "n_de_xuat", "loi"}.
pub fn hoc_tu_file(conn: &Connection, path: &Path, ten_file: &Value) -> Result<Map<String, Value>, PyLoi> {
    let mut wb = Workbook::mo(path)
        .map_err(|e| PyLoi::value(format!("Không đọc được file Excel: {}", PyLoi::tu_chuoi(&e.loi_python()).cau)))?;
    let ten = wb.sheetnames();
    if !ten.iter().any(|t| t == "BOM") || !ten.iter().any(|t| t == "Tóm tắt") {
        return Err(sai("Không phải file kết quả BOM của tool (cần sheet BOM và Tóm tắt)."));
    }
    let loi_doc = |e: crate::excel::ExcelLoi| PyLoi::tu_chuoi(&e.loi_python());
    let rows = wb.doc("BOM", true).map_err(loi_doc)?.map(|s| s.hang).unwrap_or_default();
    let tieu_de: Vec<String> = rows.first().map(|r| r.iter().take(xuat::COT.len()).map(chu_o).collect()).unwrap_or_default();
    if rows.is_empty() || tieu_de != xuat::COT.iter().map(|(c, _)| c.to_string()).collect::<Vec<_>>() {
        return Err(sai("Không phải file kết quả BOM của tool (tiêu đề cột sheet BOM đã đổi)."));
    }
    let tt = wb.doc("Tóm tắt", true).map_err(loi_doc)?.map(|s| s.hang).unwrap_or_default();
    let run_id = lan_chay(&tt, conn, ten_file)?;
    let co = match run_id {
        Some(id) => conn.prepare("SELECT 1 FROM bom.runs WHERE id=?").map_err(sq)?.exists([id]).map_err(sq)?,
        None => false,
    };
    let (Some(run_id), true) = (run_id, co) else {
        return Err(sai("Không nhận ra lần chạy của file này (đã xoá khỏi lịch sử, hoặc file không do tool tạo)."));
    };
    let mut st = conn.prepare("SELECT * FROM bom.lines WHERE run_id=?").map_err(sq)?;
    let dong: HashMap<String, Map<String, Value>> = st.query_map([run_id], crate::db::dong_map).map_err(sq)?
        .collect::<Result<Vec<_>, _>>().map_err(sq)?.into_iter()
        .map(|d| (py::str_json(&d["stt"]), d)).collect();
    let dm = DanhMuc::tu_db(conn)?;
    let theo_model: HashMap<String, &SP> = dm.ds.iter().map(|p| (py::upper(py::strip(&p.model)), p)).collect();
    let (mut n, mut loi) = (0, Vec::new());
    for r in rows.iter().skip(1) {
        if r.len() <= COT_MA || r[COT_STT].la_trong() {
            continue;
        }
        let stt = chu_stt(&r[COT_STT]);
        let ma = py::strip(&chu_o(&r[COT_MA])).to_string();
        let Some(d) = dong.get(&stt) else { continue };
        if ma.is_empty() || !d.get("them_sau_stt").is_none_or(Value::is_null) {
            continue;
        }
        let Some(p) = theo_model.get(&py::upper(&ma)) else {
            loi.push(format!("Dòng {stt}: không thấy mã {ma} trong danh mục Tengen"));
            continue;
        };
        let final_sku = d.get("final_sku").cloned().unwrap_or(Value::Null);
        if final_sku.as_i64() == Some(p.sku_id) {
            continue;
        }
        let cu = if la_truthy(&final_sku) { final_sku.as_i64().and_then(|i| dm.theo_id(i)) } else { None };
        let khoa = py::hoac(d.get("ma_goc").unwrap_or(&Value::Null), d.get("ten").unwrap_or(&Value::Null)).clone();
        let khoa = py::str_json(&khoa);
        let ly_do = format!("Sửa tay trong Excel: {} → {}", cu.map_or("không có mã", |c| c.model.as_str()), p.model);
        let kq = kho::de_xuat(conn, "ghi_nho", &khoa, &json!(p.sku_id), &json!(ly_do),
                              &[json!({"run_id": run_id, "stt": stt_bang_chung(&stt)})], "tay")?;
        match kq.get("ket_qua").and_then(Value::as_str) {
            Some("bi_bo") => loi.push(format!("Dòng {stt}: bài nhớ {khoa} → {} đã bị Bỏ trước đây (xoá bài đó nếu muốn học lại)",
                                              p.model)),
            Some("da_co") => {}
            _ => n += 1,
        }
    }
    let mut m = Map::new();
    m.insert("run_id".into(), json!(run_id));
    m.insert("n_de_xuat".into(), json!(n));
    m.insert("loi".into(), json!(loi));
    Ok(m)
}
