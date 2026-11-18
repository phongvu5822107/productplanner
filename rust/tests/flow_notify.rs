mod common;
use productplanner::{api::AppState,flow::{notify,store},paths::Paths};
use serde_json::json;

#[test]
fn toast_khong_cho_nguoi_dung_dong_hop_thoai() {
    // Chạy bản server không có khay: phải trả ngay, không bật MessageBox chặn worker.
    let start=std::time::Instant::now();
    productplanner::desktop::tray::thong_bao("Kiểm thử","Không có khay");
    assert!(start.elapsed()<std::time::Duration::from_secs(1));
}
use std::sync::Arc;
#[test]
fn hai_kenh_doc_lap_va_email_chi_canh_bao(){
    let t=tempfile::tempdir().unwrap();let c=rusqlite::Connection::open_in_memory().unwrap();store::attach(&c,std::path::Path::new(":memory:"));
    let he=Arc::new(common::HeThongGia::moi());let app=AppState::moi(Paths::tai(t.path(),None,None),he.clone(),c);
    let cfg=json!({"title":"Xin chào","message":"Xong","inApp":true,"toast":false,"email":true});let mut logs=Vec::new();
    notify::chay_node(&app,cfg.as_object().unwrap(),"r","n",&mut |level,msg|logs.push((level.to_owned(),msg.to_owned()))).unwrap();
    assert!(logs.iter().any(|(l,m)|l=="err"&&m=="Kênh email đã bị loại bỏ."));
    assert_eq!(app.flow.su_kien.tu(0).0[0].loai,"notify_inapp");
    assert!(!he.da_goi().iter().any(|v|matches!(v,common::LanGoi::ThongBao(..))));
    notify::chay_node(&app,json!({"toast":true,"title":"A","message":"B"}).as_object().unwrap(),"r","n",&mut |_,_|{}).unwrap();
    assert!(he.da_goi().iter().any(|v|matches!(v,common::LanGoi::ThongBao(a,b) if a=="A" && b=="B")));
}
