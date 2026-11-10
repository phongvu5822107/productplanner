//! Khuôn JSON (JSON Schema) Claude phải trả về — đưa vào `claude -p --json-schema` — port
//! `app/bom/khuon.py`. `khuon.json` xuất từ Python bằng rust/parity/gen/tao_tai_nguyen_bom.py.
use std::sync::LazyLock;

use serde_json::Value;

static KHUON: LazyLock<Value> = LazyLock::new(|| serde_json::from_str(include_str!("khuon.json")).expect("khuon.json hỏng"));

/// `KHUON_DOC`: Claude đọc file BOM → dòng + cảnh báo.
pub fn khuon_doc() -> &'static Value {
    &KHUON["doc"]
}

/// `KHUON_CHAM`: Claude chấm dòng chưa chắc → kết luận, dòng thêm, bài học, nhận xét.
pub fn khuon_cham() -> &'static Value {
    &KHUON["cham"]
}
