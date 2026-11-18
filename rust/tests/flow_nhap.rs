mod common;
use productplanner::flow::{nhap,store};
use serde_json::json;
use std::fs;
#[test]
fn nhap_khong_mat_du_lieu_khong_ghi_nguon_va_khong_nhan_doi(){
    let t=tempfile::tempdir().unwrap();fs::create_dir(t.path().join("workflows")).unwrap();fs::create_dir(t.path().join("history")).unwrap();
    let wf=json!({"id":"a","name":"Cũ","nodes":[{"id":"m","data":{"type":"macro"}}],"edges":[],"viewport":{"zoom":2}}).to_string();
    fs::write(t.path().join("workflows/a.json"),&wf).unwrap();fs::write(t.path().join("workflows/bad.json"),"{").unwrap();
    fs::write(t.path().join("schedules.json"),json!([{"id":"s","enabled":true,"cron":"0 8 * * *"}]).to_string()).unwrap();
    fs::write(t.path().join("history/r.json"),json!({"runId":"r","workflowId":"a","workflowName":"Cũ","trigger":"manual","status":"success","startedAt":"2026-11-13","nodeCount":1,"logs":[{"nodeId":"m","level":"out","message":"cũ","time":"now"}]}).to_string()).unwrap();
    fs::write(t.path().join("settings.json"),"{\"smtp\":\"must-not-import\"}").unwrap();
    let c=rusqlite::Connection::open_in_memory().unwrap();store::attach(&c,std::path::Path::new(":memory:"));let he=common::HeThongGia::moi();
    let result=nhap::nhap(&c,t.path(),&he).unwrap();assert_eq!((result.workflow,result.lich,result.run),(1,1,1));assert_eq!(result.can_sua,["Cũ"]);assert!(result.bo_qua.iter().any(|s|s.contains("bad.json")));
    assert_eq!(store::run_get(&c,"r").unwrap().unwrap()["logs"][0]["message"],"cũ");
    assert_eq!(store::wf_get(&c,"a").unwrap().unwrap()["viewport"]["zoom"],2);
    assert_eq!(fs::read_to_string(t.path().join("workflows/a.json")).unwrap(),wf);
    let again=nhap::nhap(&c,t.path(),&he).unwrap();assert_eq!((again.workflow,again.lich,again.run),(0,0,0));
    assert!(nhap::nhap(&c,&t.path().join("missing"),&he).is_err());
    assert_eq!(c.query_row("SELECT count(*) FROM flow.setting WHERE key != 'da_tao_clone_dinh_ky'",[],|r|r.get::<_,i64>(0)).unwrap(),0);
}

#[test]
fn nhap_ba_workflow_ba_run_giu_moi_file_nguon(){
    use sha2::{Digest,Sha256};
    let t=tempfile::tempdir().unwrap();
    fs::create_dir(t.path().join("workflows")).unwrap();fs::create_dir(t.path().join("history")).unwrap();
    let mut nguon=Vec::new();
    let mut ghi=|path:&str,value:serde_json::Value|{
        let path=t.path().join(path);let bytes=value.to_string();fs::write(&path,&bytes).unwrap();
        nguon.push((path,Sha256::digest(bytes.as_bytes())));
    };
    for (id,kind) in [("a","app"),("b","condition"),("c","macro")]{
        ghi(&format!("workflows/{id}.json"),json!({"id":id,"name":id,"active":true,"nodes":[{"id":"n","data":{"type":kind,"config":{"op":"contains","left":"x","right":"x"}}}],"edges":[],"viewport":{"x":12,"y":34,"zoom":1.5}}));
        ghi(&format!("history/{id}.json"),json!({"runId":id,"workflowId":id,"workflowName":id,"trigger":"manual","status":"success","startedAt":"2026-11-13T08:00:00","finishedAt":"2026-11-13T08:00:02","nodeCount":1,"logs":[{"nodeId":"n","level":"out","message":format!("output {id}"),"time":"08:00:01"}]}));
    }
    ghi("schedules.json",json!([{"id":"s","name":"Buổi sáng","mode":"cron","cron":"0 8 * * *","enabled":true}]));
    ghi("settings.json",json!({"smtp":{"password":"fixture-only"}}));drop(ghi);
    let c=rusqlite::Connection::open_in_memory().unwrap();assert_eq!(store::attach(&c,std::path::Path::new(":memory:"))["ok"],true);
    let he=common::HeThongGia::moi();let got=nhap::nhap(&c,t.path(),&he).unwrap();
    assert_eq!((got.workflow,got.lich,got.run),(3,1,3));assert_eq!(got.can_sua,["c"]);assert!(got.bo_qua.is_empty());
    for id in ["a","b","c"]{
        let wf=store::wf_get(&c,id).unwrap().unwrap();assert_eq!(wf["active"],true);assert_eq!(wf["viewport"]["zoom"],1.5);
        let run=store::run_get(&c,id).unwrap().unwrap();assert_eq!(run["logs"][0]["message"],format!("output {id}"));
    }
    let again=nhap::nhap(&c,t.path(),&he).unwrap();assert_eq!((again.workflow,again.lich,again.run),(0,0,0));
    assert_eq!(again.bo_qua.iter().filter(|s|s.starts_with("Workflow trùng id")).count(),3);
    for (path,hash) in nguon {assert_eq!(Sha256::digest(fs::read(&path).unwrap()),hash,"{}",path.display());}
    assert!(store::setting_get(&c,"smtp").is_none());
}
