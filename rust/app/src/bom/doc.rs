//! Đọc BOM — port `app/bom/doc.py` (Task 21). Hiện mới có `so_luong` (= `_so_luong`), dùng
//! chung với `dat_hang::tinh`.
use serde_json::Value;

use crate::py;

/// Chữ số `\d` của regex Python (Unicode Nd).
fn la_so(c: char) -> bool {
    py::thap_phan(c).is_some()
}

/// `re.fullmatch(r"\d{1,3}([.,]\d{3})+", s)` — nhóm nghìn: 1,478 / 1.478 / 1.234.567.
fn la_nhom_nghin(s: &str) -> bool {
    let nhom: Vec<&str> = s.split(['.', ',']).collect();
    nhom.len() >= 2
        && (1..=3).contains(&nhom[0].chars().count())
        && nhom[0].chars().all(la_so)
        && nhom[1..].iter().all(|g| g.chars().count() == 3 && g.chars().all(la_so))
}

/// `_so_luong`: số từ ô SL — 104, 104.0, "1,478", "10 cái". Không có số (hoặc ≤ 0) → None.
pub fn so_luong(v: &Value) -> Option<f64> {
    match v {
        Value::Null | Value::Bool(_) => None,
        Value::Number(n) => n.as_f64().filter(|x| *x > 0.0),
        khac => so_luong_chu(&py::str_json(khac)),
    }
}

/// `_so_luong` cho chuỗi: `re.search(r"\d[\d.,]*")` → bỏ dấu nhóm nghìn hoặc "," → "." →
/// `float()`.
pub fn so_luong_chu(s: &str) -> Option<f64> {
    let dau = s.char_indices().find(|(_, c)| la_so(*c))?.0;
    let het = s[dau..].char_indices().find(|(_, c)| !(la_so(*c) || *c == '.' || *c == ','))
        .map(|(i, _)| dau + i).unwrap_or(s.len());
    let m = &s[dau..het];
    let t = if la_nhom_nghin(m) { m.replace(['.', ','], "") } else { m.replace(',', ".") };
    py::float_str(&t).filter(|n| *n > 0.0)
}
