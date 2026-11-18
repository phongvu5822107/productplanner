use productplanner::flow::scheduler::{den_han, qua_han_once, muc_tieu};
use productplanner::flow::model::Workflow;
use serde_json::json;
use chrono::NaiveDateTime;
fn time(s:&str)->NaiveDateTime { NaiveDateTime::parse_from_str(s,"%Y-%m-%d %H:%M:%S").unwrap() }
#[test]
fn once_chi_trong_phut_dich() {
    let s=vec![json!({"id":"a","enabled":true,"mode":"once","onceDate":"2026-11-13","onceTime":"8:00"})];
    assert_eq!(den_han(&s,time("2026-11-13 08:00:59")),["a"]);
    assert!(den_han(&s,time("2026-11-13 08:01:00")).is_empty());
    assert_eq!(qua_han_once(&s,time("2026-11-13 08:01:00")),["a"]);
}
#[test]
fn once_da_ban_khong_ban_lai() {
    for field in ["firedAt","expired"] {
        let mut s=json!({"id":"a","enabled":true,"mode":"once","onceDate":"2026-11-13","onceTime":"08:00"});
        s[field]=json!(true);
        assert!(den_han(&[s],time("2026-11-13 08:00:00")).is_empty());
    }
}
#[test]
fn sequence_every_days() {
    let s=vec![json!({"id":"a","enabled":true,"mode":"sequence","sequenceCadence":"every-days","sequenceStartDate":"2026-11-11","sequenceEveryDays":2,"cron":"0 8 * * *"})];
    assert_eq!(den_han(&s,time("2026-11-13 08:00:00")),["a"]);
    assert!(den_han(&s,time("2026-11-12 08:00:00")).is_empty());
}
#[test]
fn nhieu_node_cung_lich() {
    let wf=Workflow::tu_json(&json!({"id":"wf","nodes":[
        {"id":"s1","data":{"type":"schedule","config":{"scheduleId":"l"}}},
        {"id":"s2","data":{"type":"schedule","config":{"scheduleId":"l"}}}],"edges":[]})).unwrap();
    assert_eq!(muc_tieu(&json!({"id":"l"}),&[wf]),vec![(0,Some("s1".into())),(0,Some("s2".into()))]);
}

#[test]
fn nhip_khong_ban_bu_khong_lap_va_once_tu_tat(){
    use productplanner::{api::AppState,flow::{store,scheduler::NhipLich},paths::Paths,he_thong::HeThongThat};
    let t=tempfile::tempdir().unwrap();let c=rusqlite::Connection::open_in_memory().unwrap();store::attach(&c,std::path::Path::new(":memory:"));
    c.execute_batch("DELETE FROM flow.workflow; DELETE FROM flow.schedule").unwrap();
    store::wf_save(&c,&json!({"id":"w","name":"W","nodes":[{"id":"s","data":{"type":"schedule","config":{"scheduleId":"l"}}}],"edges":[]}),"now").unwrap();
    store::lich_save(&c,&json!({"id":"l","name":"L","enabled":true,"cron":"0 8 * * *"})).unwrap();
    let app=AppState::moi(Paths::tai(t.path(),None,None),std::sync::Arc::new(HeThongThat),c);let mut n=NhipLich::default();
    assert_eq!(n.nhip(&app,time("2026-11-13 07:59:00")),0);
    assert_eq!(n.nhip(&app,time("2026-11-13 08:00:00")),1);
    assert_eq!(n.nhip(&app,time("2026-11-13 08:00:30")),0);
    assert_eq!(n.nhip(&app,time("2026-11-13 07:59:00")),0);
    assert_eq!(n.nhip(&app,time("2026-11-13 08:00:00")),0);
    assert_eq!(n.nhip(&app,time("2026-11-14 10:30:00")),0);
    app.run_locked(|c|store::lich_save(c,&json!({"id":"l","name":"Once","enabled":true,"mode":"once","onceDate":"2026-11-14","onceTime":"10:31"})).unwrap());
    assert_eq!(n.nhip(&app,time("2026-11-14 10:31:00")),1);
    assert_eq!(app.run_locked(|c|store::lich_list(c).unwrap())[0]["enabled"],false);
    productplanner::flow::engine::dung_het(&app);
}
