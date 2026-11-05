//! `py` cho đúng kết quả của Python (golden sinh bởi rust/parity/gen/tao_golden_py.py).
//! Số thực so theo bit (`to_bits`), in mục sai đầu tiên.
use productplanner::py;
use serde_json::Value;

fn golden() -> Value {
    let p = concat!(env!("CARGO_MANIFEST_DIR"), "/tests/fixtures/py_golden.json");
    serde_json::from_str(&std::fs::read_to_string(p).unwrap()).unwrap()
}

fn f(v: &Value) -> f64 {
    f64::from_bits(v.as_str().unwrap().parse::<u64>().unwrap())
}

fn s(v: &Value) -> &str {
    v.as_str().unwrap()
}

#[test]
fn golden_float_repr() {
    let g = golden();
    for x in g["float_repr"].as_array().unwrap() {
        let v = f(&x[0]);
        assert_eq!(py::float_repr(v), s(&x[1]), "repr của bit {}", s(&x[0]));
    }
}

#[test]
fn golden_g16() {
    let g = golden();
    for x in g["g16"].as_array().unwrap() {
        let v = f(&x[0]);
        assert_eq!(py::fmt_g16(v), s(&x[1]), "%.16g của {}", py::float_repr(v));
    }
}

#[test]
fn golden_round_n() {
    let g = golden();
    for x in g["round_n"].as_array().unwrap() {
        let (v, n, mong) = (f(&x[0]), x[1].as_i64().unwrap() as i32, f(&x[2]));
        let ra = py::round_n(v, n);
        assert_eq!(ra.to_bits(), mong.to_bits(), "round({}, {n}) = {} (Python {})",
                   py::float_repr(v), py::float_repr(ra), py::float_repr(mong));
    }
}

#[test]
fn golden_round_i() {
    let g = golden();
    for x in g["round_i"].as_array().unwrap() {
        let v = f(&x[0]);
        assert_eq!(py::round_i(v).to_string(), s(&x[1]), "round({})", py::float_repr(v));
    }
}

#[test]
fn golden_lower_upper_casefold() {
    let g = golden();
    for x in g["chu"].as_array().unwrap() {
        let c = s(&x["s"]);
        assert_eq!(py::lower(c), s(&x["lower"]), "lower({c:?})");
        assert_eq!(py::upper(c), s(&x["upper"]), "upper({c:?})");
        assert_eq!(py::casefold(c), s(&x["casefold"]), "casefold({c:?})");
    }
    // Từng ký tự đơn lẻ, trên mọi mã Unicode có ánh xạ.
    for (khoa, ham) in [("lower_1", py::lower as fn(&str) -> String), ("upper_1", py::upper),
                        ("casefold_1", py::casefold)] {
        let bang = g[khoa].as_object().unwrap();
        for (ma, mong) in bang {
            let ch = char::from_u32(ma.parse().unwrap()).unwrap().to_string();
            assert_eq!(ham(&ch), s(mong), "{khoa}(U+{:04X})", ma.parse::<u32>().unwrap());
        }
        // Ký tự không có trong bảng phải giữ nguyên (lấy mẫu mọi mã BMP).
        for c in (0u32..0x10000).filter(|c| !(0xD800..=0xDFFF).contains(c)) {
            if !bang.contains_key(&c.to_string()) {
                let ch = char::from_u32(c).unwrap().to_string();
                assert_eq!(ham(&ch), ch, "{khoa}(U+{c:04X}) phải giữ nguyên");
            }
        }
    }
}

#[test]
fn golden_nfc_nfd_bo_mn() {
    let g = golden();
    for x in g["chu"].as_array().unwrap() {
        let c = s(&x["s"]);
        assert_eq!(py::nfc(c), s(&x["nfc"]), "nfc({c:?})");
        assert_eq!(py::nfd(c), s(&x["nfd"]), "nfd({c:?})");
        assert_eq!(py::bo_mn(c), s(&x["bo_mn"]), "bo_mn({c:?})");
    }
    kiem_bang(&g, "mn", |c| py::bo_mn(&c.to_string()).is_empty());
}

/// Hàm `ham` đúng ĐÚNG trên các dải của golden[khoa], sai ở mọi mã khác.
fn kiem_bang(g: &Value, khoa: &str, ham: impl Fn(char) -> bool) {
    let mut dung = vec![false; 0x110000];
    for d in g[khoa].as_array().unwrap() {
        for c in d[0].as_u64().unwrap()..=d[1].as_u64().unwrap() {
            dung[c as usize] = true;
        }
    }
    for c in (0u32..0x110000).filter(|c| !(0xD800..=0xDFFF).contains(c)) {
        let ch = char::from_u32(c).unwrap();
        assert_eq!(ham(ch), dung[c as usize], "{khoa}(U+{c:04X})");
    }
}

#[test]
fn golden_isalnum() {
    let g = golden();
    kiem_bang(&g, "isalnum", py::isalnum);
    kiem_bang(&g, "isalpha", py::isalpha);
}

#[test]
fn golden_isspace() {
    kiem_bang(&golden(), "isspace", py::isspace);
}

#[test]
fn golden_isdigit() {
    kiem_bang(&golden(), "isdigit", py::isdigit);
}

#[test]
fn golden_split_strip() {
    let g = golden();
    for x in g["split_strip"].as_array().unwrap() {
        let c = s(&x["s"]);
        let mong: Vec<&str> = x["split"].as_array().unwrap().iter().map(s).collect();
        assert_eq!(py::split(c), mong, "split({c:?})");
        assert_eq!(py::strip(c), s(&x["strip"]), "strip({c:?})");
    }
}

#[test]
fn golden_ratio() {
    let g = golden();
    for x in g["ratio"].as_array().unwrap() {
        let (a, b, mong) = (s(&x[0]), s(&x[1]), f(&x[2]));
        let ra = py::ratio(a, b);
        assert_eq!(ra.to_bits(), mong.to_bits(), "ratio({a:?}, {b:?}) = {ra} (Python {mong})");
    }
}

#[test]
fn golden_isdecimal_va_gia_tri() {
    let g = golden();
    kiem_bang(&g, "isdecimal", |c| py::thap_phan(c).is_some());
    for x in g["decimal"].as_array().unwrap() {
        let c = char::from_u32(x[0].as_u64().unwrap() as u32).unwrap();
        assert_eq!(py::thap_phan(c), Some(x[1].as_u64().unwrap() as u32), "decimal(U+{:04X})", c as u32);
    }
}

#[test]
fn golden_float_str() {
    // float(chuỗi) của Python: None = ValueError. NaN so bằng is_nan (repr bỏ dấu).
    let g = golden();
    for x in g["float_str"].as_array().unwrap() {
        let c = s(&x[0]);
        match (py::float_str(c), x[1].as_str()) {
            (None, None) => {}
            (Some(v), Some(b)) => {
                let mong = f64::from_bits(b.parse().unwrap());
                assert!(v.to_bits() == mong.to_bits() || (v.is_nan() && mong.is_nan()), "float({c:?}) = {v:?}, mong {mong:?}");
            }
            (ra, mong) => panic!("float({c:?}) = {ra:?}, mong {mong:?}"),
        }
    }
}
