mod common;
use std::sync::Arc;
use productplanner::{paths::Paths, server};
use serde_json::json;
#[test]
fn autostart_set_roi_get_va_huy_hop_thoai() {
    let t=tempfile::tempdir().unwrap();
    let h=server::build(0,Paths::tai(t.path(),None,None),Arc::new(common::HeThongGia::moi()),false).unwrap();
    assert_eq!(h.app.goi("flow_autostart_get",&json!({})),(json!({"enabled":false}),200));
    assert_eq!(h.app.goi("flow_autostart_set",&json!({"enabled":true})),(json!({"enabled":true}),200));
    assert_eq!(h.app.goi("flow_autostart_get",&json!({})),(json!({"enabled":true}),200));
    assert_eq!(h.app.goi("flow_pick_file",&json!({"filters":[]})),(json!({"path":null}),200));
    assert_eq!(h.app.goi("flow_pick_folder",&json!({})),(json!({"path":null}),200));
    assert_eq!(h.app.goi("flow_autostart_set",&json!({"enabled":"yes"})).1,400);
    server::stop(&h);
}
