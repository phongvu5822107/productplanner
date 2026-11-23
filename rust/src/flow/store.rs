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
const CO_GO_CLONE: &str = "da_go_clone_dinh_ky";

pub fn attach(c: &Connection, p: &Path) -> Map<String, Value> {
    let result = (|| -> Result<(), String> {
        if !available(c) {
            c.execute("ATTACH DATABASE ? AS flow", [p.to_string_lossy().as_ref()]).map_err(loi)?;
        }
        let schema = (|| -> rusqlite::Result<()> {
            let tx = c.unchecked_transaction()?;
            let moi: bool = tx.query_row("SELECT NOT EXISTS(SELECT 1 FROM flow.sqlite_schema)", [], |r| r.get(0))?;
            tx.execute_batch(include_str!("sql/flow_v1.sql"))?;
            if moi {
                // DB mới chưa từng có seed. Đặt cờ cùng lúc tạo bảng.
                tx.execute("INSERT INTO flow.setting VALUES (?, '1')", [CO_GO_CLONE])?;
            }
            tx.commit()
        })();
        if let Err(e) = schema {
            let _ = c.execute_batch("DETACH DATABASE flow");
            return Err(loi(e));
        }
        let gio = crate::he_thong::HeThong::bay_gio(&crate::he_thong::HeThongThat).format("%Y-%m-%dT%H:%M:%S").to_string();
        if let Err(e) = go_clone_dinh_ky(c, p, &gio) {
            eprintln!("Chưa gỡ clone định kỳ; sẽ thử lại lần mở sau: {e}");
        }
        Ok(())
    })();
    match result { Ok(()) => json!({"ok":true}), Err(e) => json!({"error":e}) }.as_object().unwrap().clone()
}

/// Chỉ sửa DB đã sao lưu. SQLite lấy cả các thay đổi đã commit trong WAL.
pub fn go_clone_dinh_ky(c: &Connection, flow_db: &Path, gio: &str) -> Result<bool, String> {
    let da_go = |c: &Connection| c.query_row("SELECT EXISTS(SELECT 1 FROM flow.setting WHERE key=?)",
        [CO_GO_CLONE], |r| r.get::<_, bool>(0)).map_err(loi);
    if da_go(c)? {
        return Ok(false);
    }

    let phien_ban = |c: &Connection| c.query_row("PRAGMA flow.data_version", [], |r| r.get::<_, i64>(0)).map_err(loi);
    let truoc = phien_ban(c)?;
    let luc = chrono::NaiveDateTime::parse_from_str(gio, "%Y-%m-%dT%H:%M:%S").map_err(loi)?;
    let thu_muc = flow_db.with_file_name("_backup");
    std::fs::create_dir_all(&thu_muc).map_err(loi)?;
    let ban_sao = thu_muc.join(format!("flow-{}.db", luc.format("%Y%m%d-%H%M%S")));
    c.execute("VACUUM flow INTO ?", [ban_sao.to_string_lossy().as_ref()]).map_err(loi)?;

    // VACUUM INTO chạy ngoài giao dịch. Nếu một kết nối vừa sửa DB, cần bản sao mới.
    let tx = rusqlite::Transaction::new_unchecked(c, rusqlite::TransactionBehavior::Immediate).map_err(loi)?;
    if da_go(&tx)? {
        return Ok(false);
    }
    if phien_ban(&tx)? != truoc {
        return Err("flow.db đã thay đổi trong lúc sao lưu".into());
    }
    let co_clone = tx.prepare(
        "SELECT id, name FROM flow.workflow w WHERE EXISTS (
            SELECT 1 FROM json_each(w.graph_json, '$.nodes') n
            WHERE json_extract(n.value, '$.data.type') = 'pp_clone'
        )"
    ).map_err(loi)?.query_map([], |r| Ok((r.get::<_, String>(0)?, r.get::<_, String>(1)?)))
        .map_err(loi)?.collect::<Result<Vec<_>, _>>().map_err(loi)?;
    let mut thong_bao = Vec::new();
    for (id, ten) in co_clone {
        if ten == "Clone định kỳ" {
            tx.execute("DELETE FROM flow.run_log WHERE run_id IN (SELECT id FROM flow.run WHERE workflow_id=?)", [&id]).map_err(loi)?;
            tx.execute("DELETE FROM flow.run WHERE workflow_id=?", [&id]).map_err(loi)?;
            wf_delete(&tx, &id)?;
        } else {
            wf_set_active(&tx, &id, false)?;
            thong_bao.push(format!("Đã tắt workflow có node pp_clone: {ten}"));
        }
    }
    for lich in lich_list(&tx)? {
        if lich["name"] != "Clone 8h–16h" {
            continue;
        }
        let id = lich["id"].as_str().ok_or("Lịch Clone 8h–16h thiếu id")?;
        let con_dung: bool = tx.query_row(
            "SELECT EXISTS(SELECT 1 FROM flow.workflow w WHERE w.id = ?2 OR EXISTS (
                SELECT 1 FROM json_each(w.graph_json, '$.nodes') n
                WHERE json_extract(n.value, '$.data.config.scheduleId') = ?1
            ))", params![id, lich["workflowId"].as_str()], |r| r.get(0)).map_err(loi)?;
        if con_dung {
            thong_bao.push(format!("Giữ lịch Clone 8h–16h ({id}) vì vẫn có workflow sử dụng"));
        } else {
            lich_delete(&tx, id)?;
        }
    }
    setting_set(&tx, CO_GO_CLONE, "1")?;
    tx.commit().map_err(loi)?;
    for dong in thong_bao {
        eprintln!("{dong}");
    }
    Ok(true)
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
