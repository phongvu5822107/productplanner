//! Bộ khớp regex kiểu sre (py::re_py::Re) so với `re` thật của Python —
//! golden rust/parity/gen/tao_golden_re.py: mẫu cố định của bom::khop, mẫu bài học giai_ma
//! (re.I) và các ca hiểm của sre (chữ hoa/thường đơn + _EXTRA_CASES, neo, lặp rỗng, nhóm
//! trong vòng lặp, lookbehind, tham chiếu ngược, điều kiện, nguyên tử, chiếm hữu, cờ ASCII).
use std::path::Path;

use productplanner::py::re_py::Re;
use serde_json::{Value, json};

#[test]
fn khop_giong_python() {
    let g: Value = serde_json::from_str(&std::fs::read_to_string(
        Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/re_golden.json")).unwrap()).unwrap();
    let mut sai = Vec::new();
    for x in g.as_array().unwrap() {
        let (mau, chu, kieu) = (x["mau"].as_str().unwrap(), x["chu"].as_str().unwrap(), x["kieu"].as_str().unwrap());
        let re = Re::moi(mau, x["co"].as_u64().unwrap() as u32).unwrap();
        let m = match kieu {
            "search" => re.search(chu),
            "match" => re.khop_dau(chu),
            _ => re.khop_het(chu),
        };
        let rs = m.map_or(Value::Null, |m| {
            Value::Array((0..=re.so_nhom()).map(|i| m.span(i).map_or(Value::Null, |(a, b)| json!([a, b]))).collect())
        });
        if rs != x["kq"] {
            sai.push(format!("{kieu}({mau:?}, co={}, {chu:?}): rs={rs} py={}", x["co"], x["kq"]));
        }
    }
    assert!(g.as_array().unwrap().len() > 900);
    assert!(sai.is_empty(), "{} khác:\n{}", sai.len(), sai.join("\n"));
}
