mod common;
use std::{sync::Arc,time::{Duration,Instant}};
use serde_json::json;
use productplanner::{api,server,paths::Paths};
#[test]
fn luu_roi_chay_roi_poll(){
    let t=tempfile::tempdir().unwrap();let h=server::build(0,Paths::tai(t.path(),None,None),Arc::new(common::HeThongGia::moi()),false).unwrap();
    let wf=json!({"id":"a","name":"A","nodes":[{"id":"s","data":{"type":"start"}}],"edges":[]});
    assert_eq!(h.app.goi("flow_wf_save",&json!({"workflow":wf})).1,200);
    let (run,code)=h.app.goi("flow_run_by_id",&json!({"id":"a"}));assert_eq!(code,200);
    let deadline=Instant::now()+Duration::from_secs(5);let mut since=0;
    loop {let (p,code)=h.app.goi("flow_poll",&json!({"since":since}));assert_eq!(code,200);since=p["next"].as_u64().unwrap();
        if p["events"].as_array().unwrap().iter().any(|e|e["loai"]=="done" && e["du_lieu"]["runId"]==run["runId"]){break;}
        assert!(Instant::now()<deadline);std::thread::sleep(Duration::from_millis(10));}
    assert!(h.app.goi("flow_poll",&json!({"since":since})).0["events"].as_array().unwrap().is_empty());
    assert_eq!(h.app.goi("flow_history_list",&json!({})).0["items"].as_array().unwrap().len(),1);
    assert_eq!(h.app.goi("flow_run",&json!({"workflow":{"nodes":5}})).1,400);
    server::stop(&h);
}
#[test]
fn moi_route_flow_chi_tai_may(){
    let t=tempfile::tempdir().unwrap();let h=Arc::new(server::build(0,Paths::tai(t.path(),None,None),Arc::new(common::HeThongGia::moi()),false).unwrap());
    let h2=h.clone();let thread=std::thread::spawn(move||server::run(&h2));
    let names:Vec<_>=api::routes().iter().map(|(name,_)|*name).filter(|n|n.starts_with("flow_")).collect();assert!(names.len()>=15);
    for name in names{assert!(api::LOCAL_ONLY.contains(&name)||api::LOCAL_DB.contains(&name));assert_eq!(common::http::post(h.addr,name,&json!({}),&[("Tailscale-User-Login","test@example.com")]).ma,403,"{name}");}
    server::stop(&h);thread.join().unwrap();
}

#[test]
fn xuat_roi_nhap_lai_giong_nhau_khong_ghi_de() {
    let t=tempfile::tempdir().unwrap();let h=server::build(0,Paths::tai(t.path(),None,None),Arc::new(common::HeThongGia::moi()),false).unwrap();
    let wf=json!({"id":"a","name":"Lịch đồng bộ","active":true,"nodes":[],"edges":[],"viewport":{"x":3,"y":4,"zoom":2},"custom":"keep"});
    h.app.goi("flow_wf_save",&json!({"workflow":wf}));
    let (out,code)=h.app.goi("flow_wf_export",&json!({"id":"a"}));assert_eq!(code,200,"{out}");
    assert_eq!(out["file"],"flowdeck_Lich-dong-bo_261105.json");
    let file=out["file"].as_str().unwrap();let path=h.app.paths.out.join(file);
    let saved:serde_json::Value=serde_json::from_slice(&std::fs::read(&path).unwrap()).unwrap();
    assert!(saved.get("active").is_none());assert_eq!(saved["viewport"],wf["viewport"]);
    assert_eq!(h.app.goi("flow_wf_export",&json!({"id":"a"})).0["file"],"flowdeck_Lich-dong-bo_261105-2.json");
    assert_eq!(h.app.goi("open_export",&json!({"file":file})).1,200);
    let (new,code)=h.app.goi("flow_wf_import",&json!({"path":path}));assert_eq!(code,200);assert_ne!(new["id"],"a");
    let copy=h.app.goi("flow_wf_get",&new).0;assert_eq!(copy["nodes"],wf["nodes"]);assert_eq!(copy["custom"],"keep");assert_eq!(copy["active"],false);
    std::fs::write(&path,"{bad").unwrap();assert_eq!(h.app.goi("flow_wf_import",&json!({"path":path})).1,400);
    server::stop(&h);
}
