mod common;
use std::{sync::{Arc,atomic::AtomicBool},time::Duration};
use productplanner::{api::AppState,db,flow::{pp,store},paths::Paths,todo};
use serde_json::{Value,json};

fn app()->(tempfile::TempDir,Arc<AppState>){
    let t=tempfile::tempdir().unwrap();let mut paths=Paths::tai(t.path(),None,None);
    paths.mau_dat_hang=std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../assets/dat_hang/mau");
    std::fs::create_dir_all(&paths.data).unwrap();
    let c=db::open_db(&paths.db()).unwrap();
    assert_eq!(todo::attach(&c,&paths.data.join("todo.db"),None)["ok"],true);
    assert_eq!(store::attach(&c,&paths.data.join("flow.db"))["ok"],true);
    assert_eq!(productplanner::bom::kho::attach(&c,&paths.data.join("bom.db"))["ok"],true);
    assert_eq!(productplanner::dat_hang::kho::attach(&c,&paths.data.join("dat_hang.db"))["ok"],true);
    let source=t.path().join("master.xlsx");
    common::mau_excel::make_workbook(&source,&[common::mau_excel::sku("AAA",&[]),common::mau_excel::sku("BBB",&[])],&Default::default());
    db::set_setting(&c,"source_path",Some(&source.to_string_lossy())).unwrap();
    let app=AppState::moi(paths,Arc::new(common::HeThongGia::moi()),c);(t,app)
}
fn run(app:&AppState,kind:&str,cfg:Value)->Result<String,String>{pp::chay(app,kind,cfg.as_object().unwrap(),&AtomicBool::new(false),&mut |_,_|{})}
#[test] fn pp_clone_xong_dong_dau_la_xong(){let (_t,a)=app();assert!(run(&a,"pp_clone",json!({})).unwrap().starts_with("xong\n"));}
#[test] fn pp_clone_lan_hai_khong_doi(){let (_t,a)=app();run(&a,"pp_clone",json!({})).unwrap();assert!(run(&a,"pp_clone",json!({})).unwrap().starts_with("khong_doi\n"));}
#[test] fn pp_clone_cho_khoa_db_khong_loi(){
    let (_t,a)=app();a.dat_cham("search",Duration::from_millis(500));let b=a.clone();
    let thread=std::thread::spawn(move||b.goi("search",&json!({})));
    assert!(run(&a,"pp_clone",json!({})).unwrap().starts_with("xong\n"));assert_eq!(thread.join().unwrap().1,200);
}
#[test] fn pp_viec_tao_viec_doc_lai_duoc(){
    let (_t,a)=app();let id=run(&a,"pp_viec",json!({"title":"Gọi khách","priority":"high","due_date":"2026-11-17"})).unwrap();
    let (r,c)=a.goi("todo_get",&json!({"id":id.parse::<i64>().unwrap()}));assert_eq!(c,200);assert_eq!(r["task"]["title"],"Gọi khách");assert_eq!(r["task"]["priority"],"high");
}
#[test] fn pp_tra_giu_thu_tu_ma(){
    let (_t,a)=app();run(&a,"pp_clone",json!({})).unwrap();
    let got:Value=serde_json::from_str(&run(&a,"pp_tra",json!({"models":"BBB\nAAA\nKHONG"})).unwrap()).unwrap();
    assert_eq!(got,a.goi("lookup_many",&json!({"models":["BBB","AAA","KHONG"]})).0);
}
#[test] fn pp_xuat_tra_duong_dan_ton_tai(){
    let (_t,a)=app();run(&a,"pp_clone",json!({})).unwrap();let path=run(&a,"pp_xuat",json!({"query":"AAA"})).unwrap();assert!(std::path::Path::new(&path).is_file(),"{path}");assert!(path.ends_with(".xlsx"));
}
#[test] fn route_loi_thanh_node_loi(){let (_t,a)=app();assert!(run(&a,"pp_viec",json!({})).unwrap_err().contains("Tên việc không được để trống"));}

#[test]
fn pp_bom_doc_file_va_tra_file_cung_so_dong_chua_chac(){
    let (t,a)=app();run(&a,"pp_clone",json!({})).unwrap();
    let file=t.path().join("bom.csv");std::fs::write(&file,"Tên,SL\nMã chưa có trong danh mục,2\n").unwrap();
    let out=run(&a,"pp_bom",json!({"file":file,"dung_claude":false}));
    productplanner::bom::chay::dung_khi_thoat();
    let out=out.unwrap();let lines=out.lines().collect::<Vec<_>>();
    assert_eq!(lines.len(),2,"{out}");assert!(std::path::Path::new(lines[0]).is_file(),"{out}");assert_eq!(lines[1],"1");
}

#[test]
fn pp_dat_hang_tra_phieu_ton_tai_va_luu_lich_su(){
    let (_t,a)=app();run(&a,"pp_clone",json!({})).unwrap();
    let out=run(&a,"pp_dat_hang",json!({"text":"AAA 20","nguoi_de_nghi":"Kiểm thử"})).unwrap();
    assert_eq!(out.lines().count(),2,"{out}");
    for path in out.lines(){assert!(std::path::Path::new(path).is_file(),"{path}");}
    let (history,code)=a.goi("dat_hang_lich_su",&json!({}));assert_eq!(code,200);assert_eq!(history["items"].as_array().unwrap().len(),1);
}
