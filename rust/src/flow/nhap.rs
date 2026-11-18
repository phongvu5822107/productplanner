use std::{fs,path::{Path,PathBuf}};
use rusqlite::Connection;
use serde_json::Value;
use crate::he_thong::HeThong;
use super::{model::Workflow,condition::migrate_expression,store::{self,DongLog}};
#[derive(Default,Debug)]
pub struct KetQuaNhap {pub workflow:usize,pub lich:usize,pub run:usize,pub bo_qua:Vec<String>,pub can_sua:Vec<String>}
fn files(dir:&Path)->Result<Vec<PathBuf>,String>{
    if !dir.exists(){return Ok(Vec::new());}
    let mut out=fs::read_dir(dir).map_err(|e|e.to_string())?.filter_map(|e|e.ok().map(|e|e.path())).filter(|p|p.extension().is_some_and(|s|s.eq_ignore_ascii_case("json"))).collect::<Vec<_>>();out.sort();Ok(out)
}
fn doc(path:&Path)->Result<Value,String>{serde_json::from_slice(&fs::read(path).map_err(|e|e.to_string())?).map_err(|e|e.to_string())}
pub fn nhap(conn:&Connection,thu_muc:&Path,he:&dyn HeThong)->Result<KetQuaNhap,String>{
    if !thu_muc.is_dir(){return Err(format!("Không thấy thư mục FlowDeck: {}",thu_muc.display()));}
    let tx=conn.unchecked_transaction().map_err(|e|e.to_string())?;let mut result=KetQuaNhap::default();
    let now=he.bay_gio().format("%Y-%m-%dT%H:%M:%S").to_string();
    for path in files(&thu_muc.join("workflows"))? {
        let mut wf=match doc(&path){Ok(v) if Workflow::tu_json(&v).is_ok()=>v,_=>{result.bo_qua.push(path.display().to_string());continue;}};
        let id=wf["id"].as_str().unwrap_or("");
        if !id.is_empty() && store::wf_get(&tx,id)?.is_some(){result.bo_qua.push(format!("Workflow trùng id: {id}"));continue;}
        let mut unsupported=false;
        for n in wf["nodes"].as_array_mut().unwrap(){
            let kind=n["data"]["type"].as_str().unwrap_or("").to_owned();
            if kind=="codex"||kind=="macro"{unsupported=true;}
            if kind=="condition" && n["data"]["config"]["op"].as_str().is_none_or(str::is_empty){
                let expr=n["data"]["config"]["expression"].as_str().unwrap_or("");
                if let Some(m)=migrate_expression(expr){
                    if let Some(cfg)=n["data"]["config"].as_object_mut(){cfg.remove("expression");cfg.extend(m);}
                }else{unsupported=true;}
            }
        }
        if unsupported {result.can_sua.push(wf["name"].as_str().unwrap_or("Workflow không tên").into());}
        store::wf_save(&tx,&wf,&now)?;result.workflow+=1;
    }
    let schedules=thu_muc.join("schedules.json");
    if schedules.exists(){
        match doc(&schedules){Ok(Value::Array(rows))=>{
            let mut existing:std::collections::HashSet<String>=store::lich_list(&tx)?.iter().filter_map(|s|s["id"].as_str().map(str::to_owned)).collect();
            for row in rows{if !row.is_object(){result.bo_qua.push("Lịch JSON hỏng".into());continue;}let id=row["id"].as_str().unwrap_or("");if !id.is_empty()&&!existing.insert(id.into()){result.bo_qua.push(format!("Lịch trùng id: {id}"));continue;}store::lich_save(&tx,&row)?;result.lich+=1;}
        },_=>result.bo_qua.push(schedules.display().to_string())}
    }
    for path in files(&thu_muc.join("history"))?{
        let run=match doc(&path){Ok(v) if v.is_object() && v["runId"].as_str().is_some_and(|s|!s.is_empty())=>v,_=>{result.bo_qua.push(path.display().to_string());continue;}};
        let id=run["runId"].as_str().unwrap();if store::run_get(&tx,id)?.is_some(){result.bo_qua.push(format!("Run trùng id: {id}"));continue;}
        let logs=run["logs"].as_array().map(|a|a.iter().map(|l|DongLog{node_id:l["nodeId"].as_str().map(str::to_owned),level:l["level"].as_str().unwrap_or("info").into(),message:l["message"].as_str().unwrap_or("").into(),time:l["time"].as_str().unwrap_or("").into()}).collect::<Vec<_>>()).unwrap_or_default();
        store::run_ghi(&tx,&run,&logs)?;result.run+=1;
    }
    tx.commit().map_err(|e|e.to_string())?;Ok(result)
}
