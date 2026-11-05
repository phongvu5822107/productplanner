//! excel::translate cho đúng chữ như openpyxl Translator / Tokenizer (golden do
//! rust/parity/gen/tao_golden_translate.py sinh).
use productplanner::excel::translate::{Kieu, Phu, tokenize, translate_formula};
use serde_json::Value;

fn ten_kieu(k: Kieu) -> &'static str {
    match k {
        Kieu::Literal => "LITERAL",
        Kieu::Operand => "OPERAND",
        Kieu::Func => "FUNC",
        Kieu::Array => "ARRAY",
        Kieu::Paren => "PAREN",
        Kieu::Sep => "SEP",
        Kieu::OpPre => "OPERATOR-PREFIX",
        Kieu::OpIn => "OPERATOR-INFIX",
        Kieu::OpPost => "OPERATOR-POSTFIX",
        Kieu::WSpace => "WHITE-SPACE",
    }
}

fn ten_phu(p: Phu) -> &'static str {
    match p {
        Phu::Khong => "",
        Phu::Text => "TEXT",
        Phu::Number => "NUMBER",
        Phu::Logical => "LOGICAL",
        Phu::Error => "ERROR",
        Phu::Range => "RANGE",
        Phu::Open => "OPEN",
        Phu::Close => "CLOSE",
        Phu::Arg => "ARG",
        Phu::Row => "ROW",
    }
}

#[test]
fn golden_translate() {
    let p = concat!(env!("CARGO_MANIFEST_DIR"), "/tests/fixtures/translate_golden.json");
    let g: Vec<Value> = serde_json::from_str(&std::fs::read_to_string(p).unwrap()).unwrap();
    let mut sai = Vec::new();
    for x in &g {
        let f = x["f"].as_str().unwrap();
        if let Some(o) = x.get("origin") {
            let (o, d) = (o.as_str().unwrap(), x["dest"].as_str().unwrap());
            let ra = translate_formula(f, o, d);
            match (x.get("ra"), &ra) {
                (Some(m), Ok(r)) if m.as_str() == Some(r.as_str()) => {}
                (None, Err(_)) => {}
                _ => sai.push(format!("{f:?} {o}->{d}: Python {:?} / Rust {ra:?}", x.get("ra").or(x.get("loi")))),
            }
        } else if let Some(t) = x.get("tokens") {
            let mong: Vec<(String, String, String)> = t.as_array().unwrap().iter()
                .map(|v| (v[0].as_str().unwrap().into(), v[1].as_str().unwrap().into(), v[2].as_str().unwrap().into()))
                .collect();
            match tokenize(f) {
                Ok(ts) => {
                    let ra: Vec<(String, String, String)> = ts.iter()
                        .map(|t| (t.value.clone(), ten_kieu(t.kieu).into(), ten_phu(t.phu).into())).collect();
                    if ra != mong {
                        sai.push(format!("tokens {f:?}: Python {mong:?} / Rust {ra:?}"));
                    }
                }
                Err(e) => sai.push(format!("tokens {f:?}: Python {mong:?} / Rust lỗi {e}")),
            }
        } else if tokenize(f).is_ok() {
            sai.push(format!("tokens {f:?}: Python lỗi {:?} / Rust không lỗi", x["tokens_loi"]));
        }
    }
    assert!(sai.is_empty(), "{} khác:\n{}", sai.len(), sai.join("\n"));
}
