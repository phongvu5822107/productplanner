use serde_json::{Map,Value,json};
use crate::api::AppState;
pub fn chay_node(app:&AppState,cfg:&Map<String,Value>,run_id:&str,node_id:&str,log:&mut dyn FnMut(&str,&str))->Result<(),String>{
    let title=cfg.get("title").and_then(Value::as_str).filter(|s|!s.is_empty()).unwrap_or("FlowDeck");
    let message=cfg.get("message").and_then(Value::as_str).unwrap_or("");
    if cfg.get("inApp").and_then(Value::as_bool)==Some(true){
        app.flow.su_kien.day("notify_inapp",json!({"runId":run_id,"nodeId":node_id,"title":title,"message":message,"level":cfg.get("level").and_then(Value::as_str).unwrap_or("info")}));
        log("info",&format!("🔔 Thông báo trong app: {title}"));
    }
    if cfg.get("toast").and_then(Value::as_bool)==Some(true){app.he.thong_bao(title,message);log("info",&format!("🪟 Toast Windows: {title}"));}
    if cfg.get("email").and_then(Value::as_bool)==Some(true){log("err","Kênh email đã bị loại bỏ.");}
    Ok(())
}
