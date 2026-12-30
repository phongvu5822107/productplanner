//! Setting giao diện trong bảng `settings`, khoá `ui.*`, giá trị JSON — port
//! `app/ui_settings.py`. Một chỗ duy nhất biết khoá nào hợp lệ và giá trị nào chấp nhận
//! được (giá trị đi thẳng vào biến CSS và kích thước cửa sổ lúc khởi động).
use rusqlite::Connection;
use serde_json::{json, Map, Number, Value};

use crate::columns as c;
use crate::db;
use crate::py::{self, PyLoi};

pub const PREFIX: &str = "ui.";
pub const WINDOW_KEY: &str = "ui.window";
pub const EXPORT_COLS_KEY: &str = "ui.exportCols";

/// Khoá → các giá trị được nhận (khung BOM: model + effort gửi `claude -p`; `ui.design`:
/// bảy thiết kế giao diện — phải khớp `DESIGN_IDS` trong frontend/src/design/designs.ts).
const ENUM: [(&str, &[&str]); 5] = [("ui.app", &["planner", "flowdeck", "autozalo"]),
    ("ui.theme", &["light", "dark"]),
    ("ui.bomModel", &["haiku", "sonnet", "opus"]),
    ("ui.bomEffort", &["low", "medium", "high", "xhigh", "max"]),
    ("ui.design", &["kinh", "hoanghon", "dongthau", "anhtrang", "tinhvan", "lamtinh", "coban"]),
];
/// Công tắc bật/tắt (giá trị phải là bool thật).
const BOOL: [&str; 1] = ["ui.bomClaude"];
/// Chuỗi ngắn: khoá → số ký tự tối đa sau khi cắt hai đầu.
const CHUOI: [(&str, usize); 1] = [("ui.dhNguoiDeNghi", 60)];
const RANGE: [(&str, (i64, i64)); 2] = [("ui.panelOp", (0, 100)), ("ui.bgBlur", (0, 30))];
/// Số nguyên trong khoảng (mức tốc độ lăn chuột đổi tab).
const NGUYEN: [(&str, (i64, i64)); 1] = [("ui.wheelSpeed", (1, 5))];
pub const DRUM_FIELDS: [&str; 4] = ["W", "H", "P", "ANG"];
/// (trường, là bool?) theo đúng thứ tự Python kiểm.
const WINDOW_FIELDS: [(&str, bool); 5] = [("x", false), ("y", false), ("width", false), ("height", false), ("maximized", true)];
pub const MIN_WINDOW_SIDE: i64 = 200;
/// Bảng tên nhóm AutoZalo (16/12): groupID (chỉ chữ số) → `{ten, luc}`. Tên chỉ nằm ở đây, autozalo.db chỉ lưu groupID.
pub const AZ_TEN_NHOM_KEY: &str = "ui.azTenNhom";
const AZ_TEN_NHOM_TOI_DA: usize = 2000;
const AZ_TEN_TOI_DA: usize = 200;
const AZ_ID_TOI_DA: usize = 40;

/// Mọi khoá giao diện ghi được (thứ tự không quan trọng — Python là frozenset).
pub const FRONTEND_KEYS: [&str; 13] = ["ui.app", "ui.theme", "ui.bomModel", "ui.bomEffort", "ui.panelOp", "ui.bgBlur", "ui.bomClaude",
                                       "ui.dhNguoiDeNghi", "ui.drum", EXPORT_COLS_KEY, "ui.design", "ui.wheelSpeed", AZ_TEN_NHOM_KEY];

pub fn la_khoa(key: &str) -> bool {
    key == WINDOW_KEY || FRONTEND_KEYS.contains(&key)
}

/// `_so`: số thực hữu hạn, không phải bool.
fn so(v: &Value) -> Option<&Number> {
    match v {
        Value::Number(n) if n.as_f64().is_some_and(f64::is_finite) => Some(n),
        _ => None,
    }
}

/// `repr(tuple)` của Python cho một bộ chuỗi.
fn repr_tuple(xs: &[&str]) -> String {
    let phan: Vec<String> = xs.iter().map(|x| py::repr_str(x)).collect();
    if phan.len() == 1 { format!("({},)", phan[0]) } else { format!("({})", phan.join(", ")) }
}

/// Giá trị đã chuẩn hoá, hoặc Err(lý do đọc được) = ValueError của Python.
pub fn validate(key: &str, value: &Value) -> Result<Value, String> {
    if !la_khoa(key) {
        return Err(format!("Khoá setting không hợp lệ: {}", py::repr_str(key)));
    }
    if let Some((_, ds)) = ENUM.iter().find(|(k, _)| *k == key) {
        if !matches!(value, Value::String(s) if ds.contains(&s.as_str())) {
            return Err(format!("{key} phải là một trong {}, nhận {}", repr_tuple(ds), py::repr_json(value)));
        }
        return Ok(value.clone());
    }
    if BOOL.contains(&key) {
        if !value.is_boolean() {
            return Err(format!("{key} phải là true/false, nhận {}", py::repr_json(value)));
        }
        return Ok(value.clone());
    }
    if let Some((_, toi_da)) = CHUOI.iter().find(|(k, _)| *k == key) {
        let Value::String(s) = value else {
            return Err(format!("{key} phải là chuỗi tối đa {toi_da} ký tự"));
        };
        let s = py::strip(s);
        if s.chars().count() > *toi_da {
            return Err(format!("{key} phải là chuỗi tối đa {toi_da} ký tự"));
        }
        return Ok(Value::String(s.to_string()));
    }
    if let Some((_, (lo, hi))) = RANGE.iter().find(|(k, _)| *k == key) {
        let n = so(value).filter(|n| {
            let f = n.as_f64().unwrap();
            *lo as f64 <= f && f <= *hi as f64
        });
        return match n {
            Some(n) => Ok(Value::Number(n.clone())),
            None => Err(format!("{key} phải là số trong [{lo}, {hi}], nhận {}", py::repr_json(value))),
        };
    }
    if let Some((_, (lo, hi))) = NGUYEN.iter().find(|(k, _)| *k == key) {
        return match value.as_i64().filter(|n| lo <= n && n <= hi) {
            Some(_) => Ok(value.clone()),
            _ => Err(format!("{key} phải là số nguyên trong [{lo}, {hi}], nhận {}", py::repr_json(value))),
        };
    }
    if key == "ui.drum" {
        let Some(o) = value.as_object().filter(|o| !o.is_empty()) else {
            return Err("ui.drum phải là dict không rỗng".into());
        };
        let mut ra = Map::new();
        for (k, v) in o {
            match so(v) {
                Some(n) if DRUM_FIELDS.contains(&k.as_str()) && n.as_f64().unwrap() > 0.0 => {
                    ra.insert(k.clone(), Value::Number(n.clone()));
                }
                _ => return Err(format!("ui.drum.{k} không hợp lệ: {}", py::repr_json(v))),
            }
        }
        return Ok(Value::Object(ra));
    }
    if key == EXPORT_COLS_KEY {
        // Khoá cột đi thẳng vào chỗ dựng cột của file xuất; danh sách RỖNG là hợp lệ.
        let Value::Array(a) = value else {
            return Err(format!("{key} phải là danh sách khoá cột, nhận {}", py::repr_json(value)));
        };
        let mut ra: Vec<Value> = Vec::new();
        for k in a {
            match k.as_str() {
                Some(s) if c::core_by_key(s).is_some() => {
                    if !ra.contains(k) {
                        ra.push(k.clone());
                    }
                }
                _ => return Err(format!("Cột không có thật: {}", py::repr_json(k))),
            }
        }
        return Ok(Value::Array(ra));
    }
    if key == AZ_TEN_NHOM_KEY {
        let Some(o) = value.as_object() else {
            return Err(format!("{key} phải là dict groupID → {{ten, luc}}, nhận {}", py::repr_json(value)));
        };
        if o.len() > AZ_TEN_NHOM_TOI_DA {
            return Err(format!("{key} tối đa {AZ_TEN_NHOM_TOI_DA} nhóm"));
        }
        let mut ra = Map::new();
        for (id, v) in o {
            if id.is_empty() || id.len() > AZ_ID_TOI_DA || !id.bytes().all(|b| b.is_ascii_digit()) {
                return Err(format!("{key}: groupID phải là 1–{AZ_ID_TOI_DA} chữ số, nhận {}", py::repr_str(id)));
            }
            let sai = || format!("{key}.{id} phải có đúng hai trường ten (chuỗi 1–{AZ_TEN_TOI_DA} ký tự) và luc (số nguyên ≥ 0)");
            let Some(m) = v.as_object().filter(|m| m.len() == 2) else { return Err(sai()) };
            let ten = m.get("ten").and_then(Value::as_str).map(py::strip)
                .filter(|t| !t.is_empty() && t.chars().count() <= AZ_TEN_TOI_DA).ok_or_else(sai)?;
            let luc = m.get("luc").and_then(Value::as_u64).ok_or_else(sai)?;
            ra.insert(id.clone(), json!({"ten": ten, "luc": luc}));
        }
        return Ok(Value::Object(ra));
    }
    // ui.window
    let sai_hinh = || format!("ui.window phải có đúng các trường {}",
                              "['height', 'maximized', 'width', 'x', 'y']");
    let Some(o) = value.as_object() else { return Err(sai_hinh()) };
    let mut co: Vec<&str> = o.keys().map(String::as_str).collect();
    co.sort();
    let mut can: Vec<&str> = WINDOW_FIELDS.iter().map(|(k, _)| *k).collect();
    can.sort();
    if co != can {
        return Err(sai_hinh());
    }
    for (k, la_bool) in WINDOW_FIELDS {
        let v = &o[k];
        if la_bool {
            if !v.is_boolean() {
                return Err(format!("ui.window.{k} phải là bool"));
            }
        } else if !(v.is_i64() || v.is_u64()) {
            return Err(format!("ui.window.{k} phải là số nguyên"));
        }
    }
    let nho = |k: &str| o[k].as_i64().is_some_and(|x| x < MIN_WINDOW_SIDE);
    if nho("width") || nho("height") {
        return Err(format!("ui.window phải rộng và cao ít nhất {MIN_WINDOW_SIDE}px"));
    }
    Ok(value.clone())
}

/// Mọi khoá ui.* hợp lệ đang có. JSON hỏng / khoá lạ (bản cũ, sửa tay) bị bỏ qua — thứ
/// này đi thẳng vào index.html.
pub fn read_all(conn: &Connection) -> Result<Map<String, Value>, String> {
    let mut st = conn.prepare("SELECT key, value FROM settings WHERE key LIKE ?").map_err(db::loi_sqlite)?;
    let rows = st.query_map([format!("{PREFIX}%")], |r| Ok((r.get::<_, String>(0)?, r.get::<_, Option<String>>(1)?)))
        .map_err(db::loi_sqlite)?;
    let mut ra = Map::new();
    for r in rows {
        let (key, value) = r.map_err(db::loi_sqlite)?;
        if !la_khoa(&key) {
            continue;
        }
        if let Some(v) = value.and_then(|v| serde_json::from_str::<Value>(&v).ok()) {
            ra.insert(key, v);
        }
    }
    Ok(ra)
}

/// Ghi các khoá được gửi; null là xoá. Kiểm TẤT CẢ trước khi ghi bất kỳ khoá nào (một
/// khoá sai thì không để lại dấu vết). `allow_window`: chỉ ứng dụng được ghi ui.window.
pub fn apply(conn: &Connection, values: &Value, allow_window: bool) -> Result<Map<String, Value>, PyLoi> {
    let Value::Object(values) = values else { return Err(PyLoi::value("values phải là dict")) };
    let mut checked: Vec<(&String, Option<Value>)> = Vec::new();
    for (key, value) in values {
        if !la_khoa(key) {
            return Err(PyLoi::value(format!("Khoá setting không hợp lệ: {}", py::repr_str(key))));
        }
        if key == WINDOW_KEY && !allow_window {
            return Err(PyLoi::value("ui.window chỉ do ứng dụng ghi"));
        }
        let v = if value.is_null() { None } else { Some(validate(key, value).map_err(PyLoi::value)?) };
        checked.push((key, v));
    }
    let sql = |e: rusqlite::Error| PyLoi::tu_chuoi(&db::loi_sqlite(e));
    if !checked.is_empty() {
        if conn.is_autocommit() {
            conn.execute_batch("BEGIN").map_err(sql)?;
        }
        for (key, value) in &checked {
            match value {
                None => {
                    conn.execute("DELETE FROM settings WHERE key = ?", [key]).map_err(sql)?;
                }
                Some(v) => db::set_setting(conn, key, Some(&py::json_dumps(v))).map_err(sql)?,
            }
        }
    }
    if !conn.is_autocommit() {
        conn.execute_batch("COMMIT").map_err(sql)?;
    }
    read_all(conn).map_err(|e| PyLoi::tu_chuoi(&e))
}
