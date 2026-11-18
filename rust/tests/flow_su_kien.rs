mod common;
use std::{sync::Arc,time::{Duration,Instant}};
use productplanner::{api::AppState,db,flow::{store,su_kien,engine},paths::Paths,todo};
use serde_json::{Value,json};
fn app()->(tempfile::TempDir,Arc<AppState>,Arc<common::HeThongGia>){
    let t=tempfile::tempdir().unwrap();let p=Paths::tai(t.path(),None,None);std::fs::create_dir_all(&p.data).unwrap();
    let c=db::open_db(&p.db()).unwrap();store::attach(&c,&p.data.join("flow.db"));todo::attach(&c,&p.data.join("todo.db"),None);
    let source=t.path().join("master.xlsx");common::mau_excel::make_workbook(&source,&[common::mau_excel::sku("AAA",&[])],&Default::default());db::set_setting(&c,"source_path",Some(&source.to_string_lossy())).unwrap();
    let he=Arc::new(common::HeThongGia::moi());let app=AppState::moi(p,he.clone(),c);(t,app,he)
}
fn nghe(a:&AppState,event:&str,active:bool,clone:bool){
    a.run_locked(|c|store::wf_save(c,&json!({"id":"listen","name":"Nghe","active":active,"nodes":[
        {"id":"s","data":{"type":"start","config":{"onEvent":event}}},
        {"id":"a","data":{"type":if clone{"pp_clone"}else{"app"},"config":if clone{json!({"force":true})}else{json!({"command":"echo","args":"'{{prev}}'"})}}}],"edges":[{"source":"s","target":"a"}]}),"now").unwrap());
}
fn doi(a:&AppState)->Vec<Value>{let end=Instant::now()+Duration::from_secs(8);loop{if engine::dang_chay(a).is_empty(){return a.run_locked(|c|store::run_list(c).unwrap());}assert!(Instant::now()<end);std::thread::sleep(Duration::from_millis(10));}}
#[test] fn clone_co_thay_doi_ban_workflow_nghe(){let (_t,a,_)=app();nghe(&a,"clone_thay_doi",true,false);assert_eq!(a.goi("clone_now",&json!({})).1,200);let runs=doi(&a);assert_eq!(runs.len(),1);assert_eq!(runs[0]["trigger"],"event:clone_thay_doi");}
#[test] fn clone_khong_doi_khong_ban(){let (_t,a,_)=app();a.goi("clone_now",&json!({}));nghe(&a,"clone_thay_doi",true,false);a.goi("clone_now",&json!({}));assert!(doi(&a).is_empty());}
#[test] fn clone_loi_ban_workflow_nghe(){let (_t,a,_)=app();nghe(&a,"clone_loi",true,false);a.goi("set_source",&json!({"source_path":"khong-ton-tai.xlsx"}));assert_eq!(a.goi("clone_now",&json!({})).0["run"]["status"],"FAILED");assert_eq!(doi(&a).len(),1);}
#[test] fn workflow_khong_active_khong_ban(){let (_t,a,_)=app();nghe(&a,"clone_thay_doi",false,false);assert_eq!(su_kien::phat(&a,"clone_thay_doi",&json!({})),0);assert!(doi(&a).is_empty());}
#[test] fn prev_la_json_su_kien(){
    let (_t,a,he)=app();nghe(&a,"clone_loi",true,false);let v=json!({"message":"Đã lỗi","rows":3});assert_eq!(su_kien::phat(&a,"clone_loi",&v),1);doi(&a);
    let calls=he.da_goi();assert!(calls.iter().any(|c|matches!(c,common::LanGoi::Chay(l,_) if l==&["echo".to_owned(),v.to_string()])));
}
#[test] fn clone_trong_run_su_kien_khong_ban_lai(){
    let (_t,a,_)=app();nghe(&a,"clone_thay_doi",true,true);
    // Clone đầu trong run sự kiện thực sự thêm model: nếu không chặn sẽ phát lại.
    assert_eq!(su_kien::phat(&a,"clone_thay_doi",&json!({})),1);let runs=doi(&a);assert_eq!(runs.len(),1);assert_eq!(runs[0]["status"],"success");
}
#[test] fn viec_den_han_mot_lan_moi_ngay_va_truoc_8h_khong_ban(){
    let (_t,a,he)=app();nghe(&a,"viec_den_han",true,false);a.goi("todo_save",&json!({"task":{"title":"Gọi","due_date":"2026-11-05"}}));
    let morning=he.gio.lock().unwrap().date().and_hms_opt(7,59,0).unwrap();
    assert_eq!(su_kien::kiem_viec(&a,morning),0);
    let eight=morning+chrono::Duration::minutes(1);assert_eq!(su_kien::kiem_viec(&a,eight),1);doi(&a);
    assert_eq!(su_kien::kiem_viec(&a,eight+chrono::Duration::hours(1)),0);
    assert_eq!(su_kien::kiem_viec(&a,eight+chrono::Duration::days(1)),1);assert_eq!(doi(&a).len(),2);
    assert_eq!(a.run_locked(|c|store::setting_get(c,"viec_den_han_ngay")).as_deref(),Some("2026-11-06"));
}
