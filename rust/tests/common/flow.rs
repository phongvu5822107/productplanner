use serde_json::Value;

pub fn doc_golden(ten: &str) -> Value {
    let file=std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join(format!("tests/fixtures/flow/{ten}.golden.json"));
    serde_json::from_str(&std::fs::read_to_string(file).unwrap().replace("<FIX>","/fix")).unwrap()
}
pub fn cases(ham: &str) -> Vec<(Value, Value)> {
    doc_golden("cases")[ham].as_array().unwrap().iter().map(|v| (v["args"].clone(),v.get("result").cloned().unwrap_or_else(||serde_json::json!({"error":v["error"]})))).collect()
}

/// Dựng dữ liệu đúng phiên bản từng tự tạo workflow và lịch clone.
pub fn tao_seed_cu(c: &rusqlite::Connection, gio: &str) -> (String, String) {
    use productplanner::flow::store;
    use serde_json::json;
    let lich = store::lich_save(c,&json!({"name":"Clone 8h–16h","mode":"cron","cron":"0 8-16/2 * * *","enabled":true})).unwrap();
    let wf = store::wf_save(c,&json!({"name":"Clone định kỳ","active":true,"nodes":[
        {"id":"schedule","type":"custom","position":{"x":0,"y":120},"data":{"type":"schedule","label":"Clone 8h–16h","config":{"scheduleId":lich}}},
        {"id":"clone","type":"custom","position":{"x":280,"y":120},"data":{"type":"pp_clone","label":"Clone Master Data","config":{"force":false,"stopOnError":false}}},
        {"id":"check","type":"custom","position":{"x":560,"y":120},"data":{"type":"condition","label":"Cần xem lại?","config":{"left":"{{prev}}","op":"regex","right":"^(can_xem_lai|loi)$"}}},
        {"id":"notify","type":"custom","position":{"x":840,"y":40},"data":{"type":"notify","label":"Báo clone","config":{"inApp":true,"toast":true,"title":"Clone cần xem lại","message":"{{prev}}","level":"warning"}}}
    ],"edges":[{"id":"s-c","source":"schedule","target":"clone"},{"id":"c-if","source":"clone","target":"check"},{"id":"if-n","source":"check","sourceHandle":"true","target":"notify"}]}), gio).unwrap();
    store::setting_set(c, "da_tao_clone_dinh_ky", "1").unwrap();
    (wf, lich)
}
