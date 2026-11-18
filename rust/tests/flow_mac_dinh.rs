mod common;
use std::sync::Arc;
use chrono::NaiveDateTime;
use serde_json::json;
use productplanner::{api::AppState,flow::{store,engine,scheduler::NhipLich},paths::Paths,db};
fn app()->(tempfile::TempDir,Arc<AppState>,Arc<common::HeThongGia>){let t=tempfile::tempdir().unwrap();let p=Paths::tai(t.path(),None,None);std::fs::create_dir_all(&p.data).unwrap();let c=db::open_db(&p.db()).unwrap();store::attach(&c,&p.data.join("flow.db"));let he=Arc::new(common::HeThongGia::moi());let app=AppState::moi(p,he.clone(),c);(t,app,he)}
fn time(s:&str)->NaiveDateTime{NaiveDateTime::parse_from_str(s,"%Y-%m-%d %H:%M:%S").unwrap()}
#[test] fn tao_mac_dinh_mot_lan(){
    let (_t,a,_)=app();a.run_locked(|c|{assert!(!store::tao_mac_dinh(c,"now").unwrap());let w=store::wf_list(c).unwrap();assert_eq!(w.len(),1);assert_eq!(w[0]["name"],"Clone định kỳ");assert_eq!(w[0]["active"],true);assert_eq!(store::lich_list(c).unwrap()[0]["cron"],"0 8-16/2 * * *");});
}
#[test] fn xoa_roi_khong_tao_lai(){let (_t,a,_)=app();a.run_locked(|c|{let w=store::wf_list(c).unwrap();store::wf_delete(c,w[0]["id"].as_str().unwrap()).unwrap();assert!(!store::tao_mac_dinh(c,"later").unwrap());assert!(store::wf_list(c).unwrap().is_empty());});}
#[test] fn lich_clone_ban_luc_8_10_12_14_16(){
    let (t,a,he)=app();let file=t.path().join("master.xlsx");common::mau_excel::make_workbook(&file,&[common::mau_excel::sku("AAA",&[])],&Default::default());a.goi("set_source",&json!({"source_path":file}));
    let mut n=NhipLich::default();assert_eq!(n.nhip(&a,time("2026-11-17 07:59:00")),0);
    for hour in 8..=17{let now=time(&format!("2026-11-17 {hour:02}:00:00"));he.dat_gio(now);assert_eq!(n.nhip(&a,now),usize::from(hour%2==0));}
    // Không hủy các run đang xếp hàng: chờ cả năm bản ghi hoàn tất.
    let end=std::time::Instant::now()+std::time::Duration::from_secs(10);
    loop{let runs=a.run_locked(|c|store::run_list(c).unwrap());if runs.len()==5{assert!(runs.iter().all(|r|r["status"]=="success"));break;}assert!(std::time::Instant::now()<end);std::thread::sleep(std::time::Duration::from_millis(10));}engine::dung_het(&a);
    assert!(!a.flow.su_kien.tu(0).0.iter().any(|e|e.loai=="notify_inapp"),"Clone thành công/không đổi không được báo cần xem lại");
}
#[test] fn clone_can_xem_lai_ra_thong_bao(){
    let (t,a,he)=app();let file=t.path().join("master_mau_sua.xlsx");common::mau_excel::make_workbook(&file,&[common::mau_excel::sku("AAA",&[])],&common::mau_excel::Wb{drop_headers:vec!["Model".into()],..Default::default()});
    a.goi("set_source",&json!({"source_path":file}));let id=a.run_locked(|c|store::wf_list(c).unwrap()[0]["id"].clone());let (r,code)=a.goi("flow_run_by_id",&json!({"id":id}));assert_eq!(code,200);
    let end=std::time::Instant::now()+std::time::Duration::from_secs(10);loop{if a.run_locked(|c|store::run_get(c,r["runId"].as_str().unwrap()).unwrap()).is_some(){break;}assert!(std::time::Instant::now()<end);std::thread::sleep(std::time::Duration::from_millis(10));}
    assert!(a.flow.su_kien.tu(0).0.iter().any(|e|e.loai=="notify_inapp"&&e.du_lieu["title"]=="Clone cần xem lại"));assert!(he.da_goi().iter().any(|c|matches!(c,common::LanGoi::ThongBao(..))));
}
