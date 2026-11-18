use std::path::Path;
use std::sync::atomic::{AtomicU64, Ordering};
use rusqlite::{Connection, OptionalExtension, params};
use serde_json::{Map, Value, json};
use sha1::{Digest, Sha1};
use super::model::Workflow;

pub const GIU_RUN: usize = 200;
pub const LOG_TOI_DA: usize = 20_000;
static DEM: AtomicU64 = AtomicU64::new(0);
pub fn tao_id(gio: &str) -> String {
    Sha1::digest(format!("{gio}:{}", DEM.fetch_add(1, Ordering::Relaxed))).iter().take(8).map(|b| format!("{b:02x}")).collect()
}
fn loi(e: impl std::fmt::Display) -> String { e.to_string() }
pub fn available(c: &Connection) -> bool {
    c.query_row("SELECT value FROM flow.meta WHERE key='schema_version'", [], |r| r.get::<_,String>(0)).is_ok()
}
pub fn attach(c: &Connection, p: &Path) -> Map<String, Value> {
    let result = (|| -> Result<(), String> {
        if !available(c){c.execute("ATTACH DATABASE ? AS flow", [p.to_string_lossy().as_ref()]).map_err(loi)?;}
        if let Err(e) = c.execute_batch(include_str!("sql/flow_v1.sql")) {
            let _ = c.execute_batch("DETACH DATABASE flow");
            return Err(loi(e));
        }
        let gio=crate::he_thong::HeThong::bay_gio(&crate::he_thong::HeThongThat).format("%Y-%m-%dT%H:%M:%S").to_string();
        tao_mac_dinh(c,&gio)?;
        Ok(())
    })();
    match result { Ok(()) => json!({"ok":true}), Err(e) => json!({"error":e}) }.as_object().unwrap().clone()
}
/// Khởi tạo cùng một giao dịch: xóa workflow sau này không làm nó tự xuất hiện lại.
pub fn tao_mac_dinh(c:&Connection,gio:&str)->Result<bool,String>{
    c.execute_batch("SAVEPOINT flow_defaults").map_err(loi)?;
    let result=(||{
        if setting_get(c,"da_tao_clone_dinh_ky").is_some(){return Ok(false);}
        let lich=lich_save(c,&json!({"name":"Clone 8h–16h","mode":"cron","cron":"0 8-16/2 * * *","enabled":true}))?;
        wf_save(c,&json!({"name":"Clone định kỳ","active":true,"nodes":[
            {"id":"schedule","type":"custom","position":{"x":0,"y":120},"data":{"type":"schedule","label":"Clone 8h–16h","config":{"scheduleId":lich}}},
            {"id":"clone","type":"custom","position":{"x":280,"y":120},"data":{"type":"pp_clone","label":"Clone Master Data","config":{"force":false,"stopOnError":false}}},
            {"id":"check","type":"custom","position":{"x":560,"y":120},"data":{"type":"condition","label":"Cần xem lại?","config":{"left":"{{prev}}","op":"regex","right":"^(can_xem_lai|loi)$"}}},
            {"id":"notify","type":"custom","position":{"x":840,"y":40},"data":{"type":"notify","label":"Báo clone","config":{"inApp":true,"toast":true,"title":"Clone cần xem lại","message":"{{prev}}","level":"warning"}}}
        ],"edges":[{"id":"s-c","source":"schedule","target":"clone"},{"id":"c-if","source":"clone","target":"check"},{"id":"if-n","source":"check","sourceHandle":"true","target":"notify"}]}),gio)?;
        setting_set(c,"da_tao_clone_dinh_ky","1")?;Ok(true)
    })();
    if result.is_err(){let _=c.execute_batch("ROLLBACK TO flow_defaults");}
    c.execute_batch("RELEASE flow_defaults").map_err(loi)?;result
}
pub fn wf_list(c: &Connection) -> Result<Vec<Value>, String> {
    c.prepare("SELECT id,name,active,updated_at FROM flow.workflow ORDER BY updated_at DESC,id").map_err(loi)?
        .query_map([], |r| Ok(json!({"id":r.get::<_,String>(0)?,"name":r.get::<_,String>(1)?,
            "active":r.get::<_,bool>(2)?,"updated_at":r.get::<_,String>(3)?}))).map_err(loi)?
        .collect::<Result<_,_>>().map_err(loi)
}
pub fn wf_get(c: &Connection, id: &str) -> Result<Option<Value>, String> {
    let row: Option<(String,String,bool)> = c.query_row("SELECT graph_json,name,active FROM flow.workflow WHERE id=?",[id],
        |r| Ok((r.get(0)?,r.get(1)?,r.get(2)?))).optional().map_err(loi)?;
    row.map(|(s,name,active)| {
        let mut v: Value = serde_json::from_str(&s).map_err(loi)?;
        v["id"] = json!(id); v["name"] = json!(name); v["active"] = json!(active); Ok(v)
    }).transpose()
}
pub fn wf_save(c: &Connection, wf: &Value, gio: &str) -> Result<String, String> {
    let model = Workflow::tu_json(wf)?;
    let id = if model.id.is_empty() { tao_id(gio) } else { model.id };
    let mut v = wf.clone(); v["id"] = json!(id);
    // `active` (cờ "chạy nền") do `wf_set_active` làm chủ: payload không gửi boolean `active`
    // thì giữ nguyên giá trị đang có (workflow mới: tắt). Trình soạn tự lưu nên không làm mất cờ.
    c.execute("INSERT INTO flow.workflow(id,name,graph_json,active,updated_at) VALUES (?1,?2,?3,COALESCE(?4,0),?5) \
        ON CONFLICT(id) DO UPDATE SET name=excluded.name,graph_json=excluded.graph_json,active=COALESCE(?4,active),updated_at=excluded.updated_at",
        params![id, model.name, v.to_string(), wf["active"].as_bool(), gio]).map_err(loi)?;
    Ok(id)
}
pub fn wf_delete(c: &Connection, id: &str) -> Result<bool,String> { c.execute("DELETE FROM flow.workflow WHERE id=?",[id]).map(|n| n>0).map_err(loi) }
pub fn wf_duplicate(c: &Connection, id: &str, gio: &str) -> Result<Option<String>,String> {
    let Some(mut v) = wf_get(c,id)? else { return Ok(None); };
    v["id"] = json!(tao_id(gio)); v["name"] = json!(format!("{} (bản sao)",v["name"].as_str().unwrap_or("")));
    v["active"] = json!(false);
    wf_save(c,&v,gio).map(Some)
}
pub fn wf_rename(c: &Connection, id: &str, ten: &str) -> Result<bool,String> { c.execute("UPDATE flow.workflow SET name=? WHERE id=?",params![ten,id]).map(|n| n>0).map_err(loi) }
pub fn wf_set_active(c: &Connection, id: &str, b: bool) -> Result<bool,String> { c.execute("UPDATE flow.workflow SET active=? WHERE id=?",params![b,id]).map(|n| n>0).map_err(loi) }
pub struct DongLog { pub node_id: Option<String>, pub level: String, pub message: String, pub time: String }

// SAVEPOINT cũng dùng được bên trong transaction nhập dữ liệu một lần.
pub fn run_ghi(c: &Connection, run: &Value, logs: &[DongLog]) -> Result<(),String> {
    c.execute_batch("SAVEPOINT flow_run_write").map_err(loi)?;
    let result = (|| -> Result<(),String> {
        let s = |key: &str| run[key].as_str().unwrap_or("");
        let id = s("runId");
        if id.is_empty() { return Err("Run thiếu runId.".into()); }
        c.execute("INSERT OR REPLACE INTO flow.run VALUES (?,?,?,?,?,?,?,?)", params![id,s("workflowId"),s("workflowName"),s("trigger"),s("status"),s("startedAt"),run["finishedAt"].as_str(),run["nodeCount"].as_i64().unwrap_or(0)]).map_err(loi)?;
        c.execute("DELETE FROM flow.run_log WHERE run_id=?",[id]).map_err(loi)?;
        let mut stmt = c.prepare("INSERT INTO flow.run_log VALUES (?,?,?,?,?,?)").map_err(loi)?;
        for (seq,l) in logs.iter().take(LOG_TOI_DA).enumerate() {
            stmt.execute(params![id,seq as i64,l.node_id,l.level,l.message,l.time]).map_err(loi)?;
        }
        c.execute("DELETE FROM flow.run WHERE id NOT IN (SELECT id FROM flow.run ORDER BY started_at DESC,rowid DESC LIMIT ?)",[GIU_RUN as i64]).map_err(loi)?;
        c.execute("DELETE FROM flow.run_log WHERE run_id NOT IN (SELECT id FROM flow.run)",[]).map_err(loi)?;
        Ok(())
    })();
    if let Err(e) = result { let _ = c.execute_batch("ROLLBACK TO flow_run_write; RELEASE flow_run_write"); return Err(e); }
    c.execute_batch("RELEASE flow_run_write").map_err(loi)
}
fn run_row(r: &rusqlite::Row<'_>) -> rusqlite::Result<Value> {
    Ok(json!({"runId":r.get::<_,String>(0)?,"workflowId":r.get::<_,String>(1)?,"workflowName":r.get::<_,String>(2)?,
        "trigger":r.get::<_,String>(3)?,"status":r.get::<_,String>(4)?,"startedAt":r.get::<_,String>(5)?,
        "finishedAt":r.get::<_,Option<String>>(6)?,"nodeCount":r.get::<_,i64>(7)?}))
}
pub fn run_list(c: &Connection) -> Result<Vec<Value>,String> {
    c.prepare("SELECT * FROM flow.run ORDER BY started_at DESC,rowid DESC").map_err(loi)?.query_map([],run_row).map_err(loi)?.collect::<Result<_,_>>().map_err(loi)
}
pub fn run_get(c: &Connection, id: &str) -> Result<Option<Value>,String> {
    let Some(mut v) = c.query_row("SELECT * FROM flow.run WHERE id=?",[id],run_row).optional().map_err(loi)? else { return Ok(None); };
    let logs = c.prepare("SELECT node_id,level,message,time FROM flow.run_log WHERE run_id=? ORDER BY seq").map_err(loi)?
        .query_map([id],|r| Ok(json!({"nodeId":r.get::<_,Option<String>>(0)?,"level":r.get::<_,String>(1)?,"message":r.get::<_,String>(2)?,"time":r.get::<_,String>(3)?}))).map_err(loi)?.collect::<Result<Vec<_>,_>>().map_err(loi)?;
    v["logs"] = json!(logs); Ok(Some(v))
}
pub fn run_xoa_het(c: &Connection) -> Result<(),String> { c.execute_batch("SAVEPOINT flow_clear; DELETE FROM flow.run_log; DELETE FROM flow.run; RELEASE flow_clear").map_err(loi) }

pub fn lich_list(c: &Connection) -> Result<Vec<Value>,String> {
    let raw = c.prepare("SELECT json FROM flow.schedule ORDER BY rowid").map_err(loi)?.query_map([],|r|r.get::<_,String>(0)).map_err(loi)?.collect::<Result<Vec<_>,_>>().map_err(loi)?;
    raw.iter().map(|s| serde_json::from_str(s).map_err(loi)).collect()
}
pub fn lich_save(c: &Connection, lich: &Value) -> Result<String,String> {
    if !lich.is_object() { return Err("Lịch phải là đối tượng JSON.".into()); }
    let mut v = lich.clone();
    let id = v["id"].as_str().filter(|s|!s.is_empty()).map(str::to_owned).unwrap_or_else(||tao_id(&v.to_string()));
    v["id"] = json!(id);
    c.execute("INSERT INTO flow.schedule VALUES (?,?) ON CONFLICT(id) DO UPDATE SET json=excluded.json",params![id,v.to_string()]).map_err(loi)?;
    Ok(id)
}
pub fn lich_delete(c: &Connection,id:&str)->Result<bool,String> { c.execute("DELETE FROM flow.schedule WHERE id=?",[id]).map(|n|n>0).map_err(loi) }
pub fn setting_get(c: &Connection,key:&str)->Option<String> { c.query_row("SELECT value FROM flow.setting WHERE key=?",[key],|r|r.get(0)).optional().ok().flatten() }
pub fn setting_set(c: &Connection,key:&str,value:&str)->Result<(),String> { c.execute("INSERT INTO flow.setting VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",params![key,value]).map(|_|()).map_err(loi) }
