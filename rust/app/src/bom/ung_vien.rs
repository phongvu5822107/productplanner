//! Ứng viên gửi Claude cho dòng chưa chắc, và `tim_ma` dùng chung với bộ công cụ MCP — port
//! `app/bom/ung_vien.py`.
use serde_json::{Map, Value, json};

use super::khop::{DanhMuc, SP, float_v, so};
use crate::py::{self, PyLoi};
use crate::search::la_truthy;

pub const GIOI_HAN: usize = 20;
/// Loại trong BOM → điều kiện trên danh mục.
pub(crate) const LOAI_DM: [(&str, &str); 3] = [("Ampe kế", "Mechanical Meter"), ("Vôn kế", "Mechanical Meter"),
                                    ("Chuyển mạch vôn", "CAM Switch")];
const KHOA: [&str; 8] = ["cuc", "a", "ka", "ma", "cong", "v", "khung", "tiep"];

/// Mô tả một mã cho Claude / MCP.
pub fn mo_ta(p: &SP) -> Value {
    let mut m = Map::new();
    for (k, v) in [("sku_id", json!(p.sku_id)), ("model", json!(p.model)), ("ten", json!(p.ten)), ("loai", json!(p.loai)),
                   ("thong_so", Value::Object(p.s.clone())), ("ton_mb", p.ton_mb.clone()), ("ton_mn", p.ton_mn.clone()),
                   ("gia_list", p.gia.clone())] {
        m.insert(k.into(), v);
    }
    Value::Object(m)
}

/// `_cung_loai`.
fn cung_loai(p: &SP, loai: &Value) -> Result<bool, PyLoi> {
    if !la_truthy(loai) {
        return Ok(true);
    }
    let Value::String(l) = loai else {
        return Err(match loai {
            Value::Array(_) | Value::Object(_) => PyLoi::new("TypeError", format!("unhashable type: '{}'", py::ten_kieu(loai))),
            _ => PyLoi::new("AttributeError", format!("'{}' object has no attribute 'lower'", py::ten_kieu(loai))),
        });
    };
    if l == "Shunt trip" {
        return Ok(py::lower(p.s_chu("Loại").unwrap_or("")).contains("shunt"));
    }
    let dm = LOAI_DM.iter().find(|(k, _)| k == l).map_or(l.as_str(), |(_, v)| v);
    Ok(py::lower(&p.loai) == py::lower(dm))
}

fn thuoc_tinh(p: &SP, k: &str) -> Value {
    let so = |x: Option<f64>| py::so_tuy(x);
    match k {
        "cuc" => json!(p.cuc),
        "a" => so(p.a),
        "ka" => so(p.ka),
        "ma" => so(p.ma),
        "cong" => json!(p.cong),
        "v" => so(p.v),
        "khung" => so(p.khung),
        _ => json!(p.tiep),
    }
}

/// `str(x).replace(" ", "").upper()`.
fn gon(s: &str) -> String {
    py::upper(&s.replace(' ', ""))
}

/// `_hop`: mã `p` đáp ứng mọi thông số có giá trị trong `ts`.
fn hop(p: &SP, ts: &Map<String, Value>) -> Result<bool, PyLoi> {
    for k in KHOA {
        let Some(t) = ts.get(k).filter(|t| !t.is_null() && t.as_str() != Some("")) else { continue };
        let v = thuoc_tinh(p, k);
        match k {
            "ka" => {
                let vv = py::thuc(&v);
                if !vv.is_some_and(|x| x != 0.0) || vv.unwrap_or(0.0) < float_v(t)? {
                    return Ok(false);
                }
            }
            "a" | "ma" | "v" | "khung" => {
                if v.is_null() {
                    return Ok(false);
                }
                let muc = match t {
                    Value::String(s) => match so(Some(s)) {
                        Some(x) => x,
                        None => return Err(PyLoi::new("TypeError", "float() argument must be a string or a real number, not 'NoneType'")),
                    },
                    t => float_v(t)?,
                };
                if float_v(&v)? != muc {
                    return Ok(false);
                }
            }
            _ => {
                let a = if la_truthy(&v) { py::str_json(&v) } else { String::new() };
                if gon(&a) != gon(&py::str_json(t)) {
                    return Ok(false);
                }
            }
        }
    }
    Ok(true)
}

/// `_xep`: còn tồn trước, rồi giá (thiếu giá xếp cuối).
fn xep(ds: Vec<&SP>) -> Vec<&SP> {
    let mut cap: Vec<(bool, f64, &SP)> = ds.into_iter()
        .map(|p| (py::thuc(&p.ton).is_none_or(|t| t <= 0.0), if p.gia.is_null() { 9e12 } else { py::thuc(&p.gia).unwrap_or(9e12) }, p))
        .collect();
    cap.sort_by(|a, b| (a.0, a.1).partial_cmp(&(b.0, b.1)).unwrap_or(std::cmp::Ordering::Equal));
    cap.into_iter().map(|(_, _, p)| p).collect()
}

/// Tìm mã theo loại / từ khoá / thông số (công cụ MCP `tim_ma`): tối đa `min(n, 20)` mã.
pub fn tim_ma(dm: &DanhMuc, loai: &Value, tu_khoa: &Value, thong_so: &Value, chi_con_ton: bool, n: usize)
              -> Result<Vec<Value>, PyLoi> {
    let tu: Vec<String> = py::split(&py::upper(&if la_truthy(tu_khoa) { py::str_json(tu_khoa) } else { String::new() }))
        .into_iter().filter(|w| !w.is_empty()).map(str::to_string).collect();
    let rong = Map::new();
    let ts = match thong_so {
        v if !la_truthy(v) => &rong,
        Value::Object(m) => m,
        khac => return Err(PyLoi::new("AttributeError", format!("'{}' object has no attribute 'get'", py::ten_kieu(khac)))),
    };
    let mut kq = Vec::new();
    for p in &dm.ds {
        if !cung_loai(p, loai)? || !hop(p, ts)? {
            continue;
        }
        if chi_con_ton && py::thuc(&p.ton).is_none_or(|t| t <= 0.0) {
            continue;
        }
        if !tu.is_empty() {
            let s: Vec<String> = p.s.iter().map(|(k, v)| format!("{k} {}", py::str_json(v))).collect();
            let chu = py::upper(&format!("{} {} {}", p.model, p.ten, s.join(" ")));
            if !tu.iter().all(|w| chu.contains(w.as_str())) {
                continue;
            }
        }
        kq.push(p);
    }
    Ok(xep(kq).into_iter().take(n.min(GIOI_HAN)).map(mo_ta).collect())
}

/// Ứng viên cho một dòng (thông số `ts` của `khop::tach`). Nới dần: đủ thông số → bỏ kA → bỏ In
/// → chỉ cùng loại (+ cực). Không trùng.
pub fn ung_vien(ts: &Map<String, Value>, dm: &DanhMuc, n: usize) -> Result<Vec<i64>, PyLoi> {
    let loai = ts.get("loai").cloned().unwrap_or(Value::Null);
    if !la_truthy(&loai) {
        return Ok(Vec::new());
    }
    let day: Map<String, Value> = ["cuc", "a", "ka", "ma", "cong"].iter()
        .filter_map(|k| ts.get(*k).filter(|v| !v.is_null() && v.as_str() != Some("")).map(|v| (k.to_string(), v.clone())))
        .collect();
    let chi = |giu: &dyn Fn(&str) -> bool| -> Map<String, Value> {
        day.iter().filter(|(k, _)| giu(k)).map(|(k, v)| (k.clone(), v.clone())).collect()
    };
    let buoc = [day.clone(), chi(&|k| k != "ka"), chi(&|k| k != "ka" && k != "a"), chi(&|k| k == "cuc"), Map::new()];
    let mut ra: Vec<i64> = Vec::new();
    for dk in &buoc {
        let mut cung = Vec::new();
        for p in &dm.ds {
            if cung_loai(p, &loai)? && p.dien != "DC" && hop(p, dk)? {
                cung.push(p);
            }
        }
        for p in xep(cung) {
            if !ra.contains(&p.sku_id) {
                ra.push(p.sku_id);
            }
            if ra.len() >= n {
                return Ok(ra);
            }
        }
    }
    Ok(ra)
}
