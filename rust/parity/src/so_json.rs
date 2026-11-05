//! So hai giá trị JSON đã parse: mỗi khác một dòng `<JSON Pointer>: py=… rs=…`.
//! Số nguyên và số thực là KHÁC nhau (Python `1` ≠ `1.0`, bẫy 7.7); khoá object so
//! theo tên. `mien`: đường dẫn bỏ qua, `*` khớp một đoạn bất kỳ (`/items/*/updated_at`).
use serde_json::Value;

fn khop_mien(duong: &[String], mien: &[String]) -> bool {
    mien.iter().any(|m| {
        let ds: Vec<&str> = m.split('/').skip(1).collect();
        ds.len() == duong.len() && ds.iter().zip(duong).all(|(a, b)| *a == "*" || a == b)
    })
}

fn ptr(duong: &[String]) -> String {
    if duong.is_empty() {
        return "/".into();
    }
    duong.iter().map(|d| format!("/{}", d.replace('~', "~0").replace('/', "~1"))).collect()
}

fn ngan(v: &Value) -> String {
    let s = v.to_string();
    if s.chars().count() > 120 { format!("{}…", s.chars().take(120).collect::<String>()) } else { s }
}

fn di(a: &Value, b: &Value, duong: &mut Vec<String>, mien: &[String], ra: &mut Vec<String>) {
    if khop_mien(duong, mien) {
        return;
    }
    match (a, b) {
        (Value::Object(x), Value::Object(y)) => {
            for (k, va) in x {
                duong.push(k.clone());
                match y.get(k) {
                    Some(vb) => di(va, vb, duong, mien, ra),
                    None if !khop_mien(duong, mien) => ra.push(format!("{}: py={} rs=<thiếu>", ptr(duong), ngan(va))),
                    None => {}
                }
                duong.pop();
            }
            for (k, vb) in y {
                if !x.contains_key(k) {
                    duong.push(k.clone());
                    if !khop_mien(duong, mien) {
                        ra.push(format!("{}: py=<thiếu> rs={}", ptr(duong), ngan(vb)));
                    }
                    duong.pop();
                }
            }
        }
        (Value::Array(x), Value::Array(y)) => {
            for (i, (va, vb)) in x.iter().zip(y.iter()).enumerate() {
                duong.push(i.to_string());
                di(va, vb, duong, mien, ra);
                duong.pop();
            }
            if x.len() != y.len() {
                ra.push(format!("{}: độ dài py={} rs={}", ptr(duong), x.len(), y.len()));
            }
        }
        (Value::Number(x), Value::Number(y)) => {
            let cung_kieu = x.is_f64() == y.is_f64();
            if !cung_kieu || x.as_f64() != y.as_f64() || x.as_i64() != y.as_i64() || x.as_u64() != y.as_u64() {
                ra.push(format!("{}: py={} rs={}", ptr(duong), x, y));
            }
        }
        _ => {
            if a != b {
                ra.push(format!("{}: py={} rs={}", ptr(duong), ngan(a), ngan(b)));
            }
        }
    }
}

/// Mọi chỗ khác giữa `a` (bản Python) và `b` (bản Rust).
pub fn so_json(a: &Value, b: &Value, mien: &[String]) -> Vec<String> {
    let mut ra = Vec::new();
    di(a, b, &mut Vec::new(), mien, &mut ra);
    ra
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn so_nguyen_khac_so_thuc() {
        assert_eq!(so_json(&json!({"a": 1}), &json!({"a": 1.0}), &[]).len(), 1);
        assert!(so_json(&json!({"a": 1, "b": [1, "x"]}), &json!({"b": [1, "x"], "a": 1}), &[]).is_empty());
    }

    #[test]
    fn mien_so_va_thieu_khoa() {
        let a = json!({"items": [{"id": 1, "updated_at": "x"}], "t": 2});
        let b = json!({"items": [{"id": 1, "updated_at": "y"}]});
        let k = so_json(&a, &b, &["/items/*/updated_at".to_string()]);
        assert_eq!(k, vec!["/t: py=2 rs=<thiếu>".to_string()]);
    }
}
