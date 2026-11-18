use serde_json::Value;

pub fn doc_golden(ten: &str) -> Value {
    let file=std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join(format!("tests/fixtures/flow/{ten}.golden.json"));
    serde_json::from_str(&std::fs::read_to_string(file).unwrap().replace("<FIX>","/fix")).unwrap()
}
pub fn cases(ham: &str) -> Vec<(Value, Value)> {
    doc_golden("cases")[ham].as_array().unwrap().iter().map(|v| (v["args"].clone(),v.get("result").cloned().unwrap_or_else(||serde_json::json!({"error":v["error"]})))).collect()
}
