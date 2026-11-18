use productplanner::flow::store::*;
use rusqlite::Connection;
use serde_json::json;

fn setup() -> Connection {
    let c = Connection::open_in_memory().unwrap();
    assert_eq!(attach(&c, std::path::Path::new(":memory:"))["ok"], true);
    // Các test CRUD có dữ liệu riêng; seed được kiểm riêng trong flow_mac_dinh.
    c.execute_batch("DELETE FROM flow.workflow; DELETE FROM flow.schedule").unwrap();
    c
}

#[test]
fn luu_doc_lai_giu_truong_la() {
    let c = setup();
    let wf = json!({"id":"a", "name":"Tiếng Việt", "nodes":[], "edges":[], "viewport":{"zoom":1.5}});
    assert_eq!(wf_save(&c, &wf, "2026-11-13T08:00:00").unwrap(), "a");
    assert_eq!(wf_get(&c, "a").unwrap().unwrap()["viewport"], wf["viewport"]);
    wf_rename(&c, "a", "Tên mới").unwrap();
    wf_set_active(&c, "a", true).unwrap();
    let read = wf_get(&c, "a").unwrap().unwrap();
    assert_eq!(read["name"], "Tên mới");
    assert_eq!(read["active"], true);
}

/// Cờ "chạy nền" do bảng Workflow đặt (`wf_set_active`). Trình soạn tự lưu không gửi `active`,
/// nên lưu lại không được làm mất cờ; chỉ payload có `active` rõ ràng mới đổi nó.
#[test]
fn luu_khong_gui_active_thi_giu_co_chay_nen() {
    let c = setup();
    let wf = json!({"id":"a","name":"A","nodes":[],"edges":[]});
    wf_save(&c, &wf, "t1").unwrap();
    assert_eq!(wf_get(&c, "a").unwrap().unwrap()["active"], false, "workflow mới mặc định tắt");
    wf_set_active(&c, "a", true).unwrap();
    wf_save(&c, &json!({"id":"a","name":"A sửa","nodes":[],"edges":[]}), "t2").unwrap();
    let read = wf_get(&c, "a").unwrap().unwrap();
    assert_eq!(read["name"], "A sửa");
    assert_eq!(read["active"], true, "tự lưu không được tắt cờ chạy nền");
    wf_save(&c, &json!({"id":"a","name":"A","active":false,"nodes":[],"edges":[]}), "t3").unwrap();
    assert_eq!(wf_get(&c, "a").unwrap().unwrap()["active"], false, "active gửi rõ ràng thì ghi theo");
    wf_save(&c, &json!({"id":"b","name":"B","active":true,"nodes":[],"edges":[]}), "t3").unwrap();
    assert_eq!(wf_get(&c, "b").unwrap().unwrap()["active"], true, "nhập dữ liệu cũ giữ active của file");
}

#[test]
fn nhan_ban_doi_id_va_ten() {
    let c = setup();
    wf_save(&c, &json!({"id":"a","name":"A","nodes":[],"edges":[]}), "now").unwrap();
    let id = wf_duplicate(&c, "a", "now").unwrap().unwrap();
    assert_ne!(id, "a");
    assert_eq!(wf_get(&c, &id).unwrap().unwrap()["name"], "A (bản sao)");
    assert_eq!(wf_list(&c).unwrap().len(), 2);
    assert!(wf_delete(&c, &id).unwrap());
    assert!(wf_get(&c, &id).unwrap().is_none());
}

#[test]
fn cat_con_200_run() {
    let c = setup();
    for n in 0..205 {
        let id = format!("run-{n:03}");
        run_ghi(&c, &json!({"runId":id,"workflowId":"wf","workflowName":"W","trigger":"manual",
            "status":"success","startedAt":format!("2026-11-13T08:{:02}:{:02}",n/60,n%60),"nodeCount":1}),
            &[DongLog{node_id:Some("n".into()),level:"out".into(),message:"xin chào".into(),time:"now".into()}]).unwrap();
    }
    assert_eq!(run_list(&c).unwrap().len(), 200);
    assert!(run_get(&c, "run-004").unwrap().is_none());
    assert_eq!(c.query_row("SELECT count(*) FROM flow.run_log",[],|r|r.get::<_,i64>(0)).unwrap(), 200);
    assert_eq!(run_get(&c,"run-204").unwrap().unwrap()["logs"][0]["message"], "xin chào");
    run_xoa_het(&c).unwrap();
    assert!(run_list(&c).unwrap().is_empty());
}

#[test]
fn attach_hai_lan_khong_loi() {
    let c = setup();
    assert_eq!(attach(&c, std::path::Path::new(":memory:"))["ok"], true);
    assert!(available(&c));
}

#[test]
fn server_attach_flow_vao_db_chung() {
    let temp = tempfile::tempdir().unwrap();
    let paths = productplanner::paths::Paths::tai(temp.path(), None, None);
    let h = productplanner::server::build(0,paths,std::sync::Arc::new(productplanner::he_thong::HeThongThat),false).unwrap();
    assert!(h.app.run_locked(available));
    productplanner::server::stop(&h);
}

#[test]
fn lich_va_setting_ghi_doc_lai() {
    let c = setup();
    let id = lich_save(&c, &json!({"id":"l","name":"Sáng","enabled":true,"mode":"cron","cron":"0 8 * * *","extra":42})).unwrap();
    assert_eq!(id,"l");
    assert_eq!(lich_list(&c).unwrap()[0]["extra"],42);
    setting_set(&c,"test","value").unwrap();
    assert_eq!(setting_get(&c,"test"),Some("value".into()));
    assert!(lich_delete(&c,&id).unwrap());
    assert!(lich_list(&c).unwrap().is_empty());
}
