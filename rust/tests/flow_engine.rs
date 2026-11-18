mod common;
use std::{sync::Arc,time::{Duration,Instant}};
use productplanner::{api::AppState,flow::{engine::{self,YeuCau},model::Workflow,store},he_thong::KetQuaLenh,paths::Paths};
use serde_json::{Value,json};

fn app()->(tempfile::TempDir,Arc<AppState>,Arc<common::HeThongGia>){
    let tmp=tempfile::tempdir().unwrap();let he=Arc::new(common::HeThongGia::moi());
    let conn=productplanner::db::open_db(&tmp.path().join("main.db")).unwrap();
    assert_eq!(store::attach(&conn,&tmp.path().join("flow.db"))["ok"],true);
    let app=AppState::moi(Paths::tai(tmp.path(),None,None),he.clone(),conn);(tmp,app,he)
}
fn wait(app:&AppState,id:&str)->Value {
    let deadline=Instant::now()+Duration::from_secs(10);
    loop {if let Some(v)=app.run_locked(|c|store::run_get(c,id).unwrap()){return v;}
        assert!(Instant::now()<deadline,"run did not finish {id}");std::thread::sleep(Duration::from_millis(10));}
}
fn request(wf:Value)->YeuCau{YeuCau{wf:Workflow::tu_json(&wf).unwrap(),trigger:"manual".into(),tu_node:None,mot_node:false,prev_dau:String::new()}}

#[test] fn claude_dung_giet_tien_trinh(){
    let t=tempfile::tempdir().unwrap();let he=Arc::new(common::he_thong_env::HeThongEnv::moi());
    he.dat("PP_CLAUDE",&json!([env!("CARGO_BIN_EXE_claude_gia")]).to_string());
    he.dat("CLAUDE_GIA",r#"{"kieu":"ngu","giay":30}"#);let pid=t.path().join("pid.json");he.dat("CLAUDE_GIA_PID",&pid.to_string_lossy());
    let c=productplanner::db::open_db(&t.path().join("main.db")).unwrap();store::attach(&c,&t.path().join("flow.db"));let a=AppState::moi(Paths::tai(t.path(),None,None),he,c);
    let id=engine::bat_dau(&a,request(json!({"nodes":[{"id":"c","data":{"type":"claude","config":{"prompt":"Đợi"}}}],"edges":[]})));
    let end=Instant::now()+Duration::from_secs(10);while !pid.exists(){assert!(Instant::now()<end,"Claude giả chưa chạy");std::thread::sleep(Duration::from_millis(20));}
    let now=Instant::now();assert!(engine::dung(&a,&id));assert_eq!(wait(&a,&id)["status"],"stopped");assert!(now.elapsed()<Duration::from_secs(5));engine::dung_het(&a);
}

#[test] fn claude_go_api_key_va_output_vao_prev(){
    let (_t,app,he)=app();he.them_ket_qua(KetQuaLenh{ma:Some(0),stdout:b" Tra loi \n".to_vec(),..Default::default()});
    let id=engine::bat_dau(&app,request(json!({"nodes":[{"id":"c","data":{"type":"claude","config":{"claudePath":"claude","prompt":"Xin chao"}}},{"id":"a","data":{"type":"app","config":{"command":"echo","args":"{{prev}}"}}}],"edges":[{"source":"c","target":"a"}]})));
    assert_eq!(wait(&app,&id)["status"],"success");
    let calls:Vec<_>=he.da_goi().into_iter().filter_map(|c|if let common::LanGoi::Chay(l,o)=c{Some((l,o))}else{None}).collect();
    assert_eq!(calls[0].1.bo_env,["ANTHROPIC_API_KEY"]);assert!(calls[1].1.bo_env.is_empty());assert_eq!(calls[1].0,["echo","Tra","loi"]);
}

#[test]
fn muoi_ba_golden_giu_hanh_vi(){
    for name in ["tuyen_tinh","hai_nhanh_order","hai_nhanh_khong_order","dieu_kien_true","dieu_kien_false","dieu_kien_cu","delay","retry","loi_dung","loi_tiep","noi_suy","app_shell","tu_node_lich"]{
        let (_t,app,he)=app();let g=common::flow::doc_golden(name);
        for p in g["spawns"].as_array().unwrap(){he.them_ket_qua(KetQuaLenh{ma:p["code"].as_i64().map(|n|n as i32),stdout:p["stdout"].as_str().unwrap().as_bytes().to_vec(),stderr:p["stderr"].as_str().unwrap().as_bytes().to_vec(),het_gio:false});}
        let mut q=request(g["workflow"].clone());q.trigger=g["trigger"].as_str().unwrap().into();q.tu_node=g["startNodeId"].as_str().map(str::to_owned);
        let id=engine::bat_dau(&app,q);let run=wait(&app,&id);
        assert_eq!(run["status"],g["final"],"{name}");
        let logs:Vec<Value>=run["logs"].as_array().unwrap().iter().map(|l|{let mut v=json!({"level":l["level"],"message":l["message"]});if !l["nodeId"].is_null(){v["nodeId"]=l["nodeId"].clone();}v}).collect();
        assert_eq!(json!(logs),g["logs"],"logs {name}");
        let statuses:Vec<Value>=app.flow.su_kien.tu(0).0.into_iter().filter(|e|e.loai=="status").map(|e|{let mut v=e.du_lieu;v.as_object_mut().unwrap().remove("runId");v}).collect();
        assert_eq!(json!(statuses),g["statuses"],"statuses {name}");
        let calls:Vec<_>=he.da_goi().into_iter().filter_map(|c|match c {common::LanGoi::Chay(l,o)=>Some((l,o)),_=>None}).collect();
        assert_eq!(calls.len(),g["spawns"].as_array().unwrap().len(),"spawns {name}");
        for ((args,opt),expected) in calls.iter().zip(g["spawns"].as_array().unwrap()){
            assert_eq!(args[0],expected["command"]);assert_eq!(json!(args[1..]),expected["args"]);
            assert_eq!(opt.cwd.as_ref().map(|p|p.to_string_lossy().replace('\\',"/")),expected["cwd"].as_str().map(str::to_owned));
        }
        engine::dung_het(&app);
    }
}
#[test]
fn dung_va_hang_cho(){
    let (_t,app,_)=app();
    let w=json!({"id":"wf","name":"wait","nodes":[{"id":"d","data":{"type":"delay","config":{"ms":30000}}}],"edges":[]});
    let ids:Vec<_>=(0..3).map(|_|engine::bat_dau(&app,request(w.clone()))).collect();
    assert_eq!(engine::dang_chay(&app).len(),2);
    assert!(engine::dung(&app,&ids[0]));assert_eq!(wait(&app,&ids[0])["status"],"stopped");
    engine::dung_het(&app);
    for id in ids {assert_eq!(wait(&app,&id)["status"],"stopped");}
}
/// Như FlowDeck 1.0 (`localVisited` trong `walk`): đồ thị có vòng tự dừng vì mỗi cạnh chỉ
/// được đi một lần trong một lượt — script trong vòng không bị chạy lặp tới giới hạn bước.
#[test]
fn chu_trinh_di_moi_canh_mot_lan_roi_tu_dung(){
    let (_t,app,he)=app();
    let nodes:Vec<_>=["s","a","b"].iter().map(|id|json!({"id":id,"data":{"type":if *id=="s"{"start"}else{"app"},"label":id,"config":{"command":id}}})).collect();
    let edges:Vec<_>=[("s","a"),("a","b"),("b","a")].iter().map(|(a,b)|json!({"source":a,"target":b})).collect();
    let id=engine::bat_dau(&app,request(json!({"name":"loop","nodes":nodes,"edges":edges})));
    let run=wait(&app,&id);assert_eq!(run["status"],"success");assert_eq!(run["nodeCount"],4);
    let calls:Vec<_>=he.da_goi().into_iter().filter_map(|c|if let common::LanGoi::Chay(l,_)=c{Some(l[0].clone())}else{None}).collect();
    assert_eq!(calls,["a","b","a"]);
    // Node tự nối vào chính nó: chạy lại đúng một lần.
    let id=engine::bat_dau(&app,request(json!({"name":"self","nodes":[{"id":"s","data":{"type":"start"}}],"edges":[{"source":"s","target":"s"}]})));
    let run=wait(&app,&id);assert_eq!(run["status"],"success");assert_eq!(run["nodeCount"],2);
}

/// Lưới an toàn BUOC_TOI_DA còn nguyên: một lượt chạy quá 1.000 bước thì dừng với lỗi.
#[test]
fn qua_1000_buoc_thi_dung_voi_loi(){
    let (_t,app,_)=app();
    let nodes:Vec<_>=(0..=engine::BUOC_TOI_DA).map(|i|json!({"id":format!("n{i}"),"data":{"type":"start"}})).collect();
    let edges:Vec<_>=(0..engine::BUOC_TOI_DA).map(|i|json!({"source":format!("n{i}"),"target":format!("n{}",i+1)})).collect();
    let mut q=request(json!({"name":"dai","nodes":nodes,"edges":edges}));q.tu_node=Some("n0".into());
    let id=engine::bat_dau(&app,q);
    let run=wait(&app,&id);assert_eq!(run["status"],"error");assert_eq!(run["nodeCount"],engine::BUOC_TOI_DA);
    assert!(run["logs"].to_string().contains("Workflow lặp quá 1000 bước"));
}

#[test]
fn nhanh_hoi_tu_chi_di_moi_canh_mot_lan() {
    let (_t,app,he)=app();
    let nodes:Vec<_>=["s","a","b","c","d"].iter().map(|id|json!({"id":id,"data":{"type":if *id=="s"{"start"}else{"app"},"label":id,"config":{"command":id}}})).collect();
    let edges:Vec<_>=[("s","a"),("s","b"),("a","c"),("b","c"),("c","d")].iter().map(|(a,b)|json!({"source":a,"target":b})).collect();
    let id=engine::bat_dau(&app,request(json!({"name":"DAG","nodes":nodes,"edges":edges})));assert_eq!(wait(&app,&id)["status"],"success");
    let calls:Vec<_>=he.da_goi().into_iter().filter_map(|c|if let common::LanGoi::Chay(l,_)=c{Some(l[0].clone())}else{None}).collect();
    assert_eq!(calls,["a","c","d","b","c"]);
}

/// Node App (không qua shell) với file tài liệu / thư mục / URL: mở như nhấp đúp trong Explorer
/// (`mo_mac_dinh` = ShellExecute), không chạy như chương trình — trước đây `.xlsx` báo
/// "%1 is not a valid Win32 application (os error 193)".
#[test]
fn app_mo_tai_lieu_thu_muc_url_nhu_nhap_dup(){
    let (t,app,he)=app();
    let thu_muc=t.path().join("Thư mục có dấu cách");std::fs::create_dir(&thu_muc).unwrap();
    let excel=t.path().join("Product Master Database.xlsx");std::fs::write(&excel,"x").unwrap();
    let node=|id:&str,command:String,args:&str|json!({"id":id,"data":{"type":"app","label":id,"config":{"command":command,"args":args,"cwd":""}}});
    let nodes=vec![
        node("xlsx",excel.to_string_lossy().into(),"--bo-qua"),
        node("ngoac",format!("\"{}\"",excel.to_string_lossy()),""),
        node("thu_muc",thu_muc.to_string_lossy().into(),""),
        node("url","https://example.com/a b".into(),""),
        node("chua_co",t.path().join("chưa tạo.pdf").to_string_lossy().into(),""),
    ];
    let edges:Vec<_>=nodes.windows(2).map(|w|json!({"source":w[0]["id"],"target":w[1]["id"]})).collect();
    let mut q=request(json!({"name":"mo","nodes":nodes,"edges":edges}));q.tu_node=Some("xlsx".into());
    let run=wait(&app,&engine::bat_dau(&app,q));
    let logs=run["logs"].to_string();
    let goi=he.da_goi();
    let mo:Vec<_>=goi.iter().filter_map(|c|if let common::LanGoi::MoMacDinh(p)=c{Some(p.to_string_lossy().into_owned())}else{None}).collect();
    assert_eq!(mo,[excel.to_string_lossy().into_owned(),excel.to_string_lossy().into_owned(),thu_muc.to_string_lossy().into_owned(),"https://example.com/a b".into()],"{logs}");
    assert!(!goi.iter().any(|c|matches!(c,common::LanGoi::Chay(..)|common::LanGoi::Mo(..))),"không được chạy như chương trình: {goi:?}");
    assert!(logs.contains("Mở (như nhấp đúp)"),"{logs}");
    assert!(logs.contains("bỏ qua tham số"),"{logs}");
    // File có đuôi tài liệu nhưng không tồn tại: báo lỗi rõ ràng, không gọi Windows.
    assert_eq!(run["status"],"error");assert!(logs.contains("Không tìm thấy"),"{logs}");
}

/// Exe / lệnh trên PATH vẫn chạy như chương trình (chờ xong, lấy output cho {{prev}}).
#[test]
fn app_exe_va_lenh_path_van_chay_nhu_chuong_trinh(){
    let (t,app,he)=app();
    let exe=t.path().join("tool.exe");std::fs::write(&exe,"x").unwrap();
    let nodes=vec![
        json!({"id":"a","data":{"type":"app","label":"a","config":{"command":exe.to_string_lossy(),"args":"x"}}}),
        json!({"id":"b","data":{"type":"app","label":"b","config":{"command":"notepad","args":""}}}),
        json!({"id":"c","data":{"type":"app","label":"c","config":{"command":"chay.bat","args":""}}}),
    ];
    let mut q=request(json!({"name":"exe","nodes":nodes,"edges":[{"source":"a","target":"b"},{"source":"b","target":"c"}]}));q.tu_node=Some("a".into());
    wait(&app,&engine::bat_dau(&app,q));
    let goi=he.da_goi();
    assert!(!goi.iter().any(|c|matches!(c,common::LanGoi::MoMacDinh(_))),"{goi:?}");
    let chay=goi.iter().filter(|c|matches!(c,common::LanGoi::Chay(..)|common::LanGoi::Mo(..))).count();
    assert_eq!(chay,3,"{goi:?}");
}
