use std::{collections::{HashMap,HashSet,VecDeque},sync::{Arc,Mutex,Condvar,atomic::{AtomicBool,Ordering}},time::Duration};
use serde_json::{Value,json};
use crate::{api::AppState,he_thong::Luong};
use super::{model::{Workflow,DoThi,node_bat_dau},text::{NguCanh,resolve_config},lenh::lenh_cho_node,condition,store::{self,DongLog}};
pub const CHAY_DONG_THOI:usize=2;
pub const BUOC_TOI_DA:usize=1000;
pub struct YeuCau {pub wf:Workflow,pub trigger:String,pub tu_node:Option<String>,pub mot_node:bool,pub prev_dau:String}
struct Cho {id:String,yc:YeuCau,huy:Arc<AtomicBool>}
#[derive(Default)]
struct DieuKhien {active:HashMap<String,(Value,Arc<AtomicBool>)>,queue:VecDeque<Cho>,closing:bool}
#[derive(Default)]
pub struct QuanLy {state:Mutex<DieuKhien>,done:Condvar}
fn gio(app:&AppState)->String {app.he.bay_gio().format("%Y-%m-%dT%H:%M:%S").to_string()}
pub fn bat_dau(app:&Arc<AppState>,yc:YeuCau)->String{
    let id=store::tao_id(&gio(app));let mut g=app.flow.quan_ly.state.lock().unwrap_or_else(|e|e.into_inner());
    let cancelled=g.closing;
    g.queue.push_back(Cho{id:id.clone(),yc,huy:Arc::new(AtomicBool::new(cancelled))});drop(g);tiep(app);id
}
fn tiep(app:&Arc<AppState>){
    let mut start=Vec::new();{
        let mut g=app.flow.quan_ly.state.lock().unwrap_or_else(|e|e.into_inner());
        while g.active.len()<CHAY_DONG_THOI {
            let Some(q)=g.queue.pop_front() else {break};
            g.active.insert(q.id.clone(),(json!({"runId":q.id,"workflowId":q.yc.wf.id,"workflowName":q.yc.wf.name}),q.huy.clone()));start.push(q);
        }
    }
    for q in start {let app=app.clone();std::thread::Builder::new().name(format!("flow-{}",q.id)).spawn(move||{
        let mut r=Run{app:&app,id:&q.id,yc:&q.yc,huy:&q.huy,logs:Vec::new(),bytes:0,truncated:false,count:0,status:"success",ctx:NguCanh{prev:q.yc.prev_dau.clone(),..Default::default()}};
        let started=gio(&app);
        let caught=std::panic::catch_unwind(std::panic::AssertUnwindSafe(||super::su_kien::trong_run(&q.yc.trigger,||r.execute())));
        if caught.is_err(){r.status="error";r.log(None,"error","Engine panic khi chạy workflow.");}
        if q.huy.load(Ordering::SeqCst){r.status="stopped";}
        let run=json!({"runId":q.id,"workflowId":q.yc.wf.id,"workflowName":q.yc.wf.name,"trigger":q.yc.trigger,"status":r.status,"startedAt":started,"finishedAt":gio(&app),"nodeCount":r.count});
        if let Err(e)=app.run_locked(|c|store::run_ghi(c,&run,&r.logs)){app.flow.su_kien.day("log",json!({"runId":q.id,"level":"error","message":e}));}
        app.flow.su_kien.day("done",json!({"runId":q.id,"status":r.status}));app.flow.su_kien.day("history_new",json!({"runId":q.id}));
        {let mut g=app.flow.quan_ly.state.lock().unwrap_or_else(|e|e.into_inner());g.active.remove(&q.id);app.flow.quan_ly.done.notify_all();}
        tiep(&app);
    }).expect("Không tạo được luồng FlowDeck");}
}
pub fn dang_chay(app:&AppState)->Vec<Value>{app.flow.quan_ly.state.lock().unwrap_or_else(|e|e.into_inner()).active.values().map(|(v,_)|v.clone()).collect()}
pub fn dung(app:&AppState,id:&str)->bool{
    let g=app.flow.quan_ly.state.lock().unwrap_or_else(|e|e.into_inner());
    if let Some((_,huy))=g.active.get(id){huy.store(true,Ordering::SeqCst);return true;}
    if let Some(q)=g.queue.iter().find(|q|q.id==id){q.huy.store(true,Ordering::SeqCst);return true;}false
}
pub fn dung_het(app:&AppState){
    let mut g=app.flow.quan_ly.state.lock().unwrap_or_else(|e|e.into_inner());g.closing=true;
    for (_,huy) in g.active.values(){huy.store(true,Ordering::SeqCst);}for q in &g.queue{q.huy.store(true,Ordering::SeqCst);}
    while !g.active.is_empty() || !g.queue.is_empty(){g=app.flow.quan_ly.done.wait(g).unwrap_or_else(|e|e.into_inner());}
}
fn pause(huy:&AtomicBool,ms:u64){let mut left=ms;while left>0 && !huy.load(Ordering::SeqCst){let n=left.min(100);std::thread::sleep(Duration::from_millis(n));left-=n;}}
struct Run<'a>{app:&'a AppState,id:&'a str,yc:&'a YeuCau,huy:&'a AtomicBool,logs:Vec<DongLog>,bytes:usize,truncated:bool,count:usize,status:&'static str,ctx:NguCanh}
impl Run<'_>{
 fn log(&mut self,node:Option<&str>,level:&str,message:&str){
    if self.truncated{return;}
    let capped=self.logs.len()>=store::LOG_TOI_DA-1 || self.bytes+message.len()>8*1024*1024;
    let message=if capped {self.truncated=true;"… đã cắt bớt log"}else{message};let time=gio(self.app);
    self.bytes+=message.len();self.logs.push(DongLog{node_id:node.map(str::to_owned),level:level.into(),message:message.into(),time:time.clone()});
    self.app.flow.su_kien.day("log",json!({"runId":self.id,"nodeId":node,"level":level,"message":message,"time":time}));
 }
 fn status(&self,id:&str,status:&str,extra:Option<(&str,String)>){let mut v=json!({"runId":self.id,"nodeId":id,"status":status});if let Some((k,s))=extra{v[k]=json!(s);}self.app.flow.su_kien.day("status",v);}
 fn execute(&mut self){
    let wf=&self.yc.wf;let name=if wf.name.is_empty(){"untitled"}else{&wf.name};
    self.log(None,"info",&format!("▶ Bắt đầu chạy workflow \"{name}\" ({})",self.yc.trigger));
    let graph=DoThi::moi(wf);let starts:Vec<String>=node_bat_dau(wf,self.yc.tu_node.as_deref()).iter().map(|n|n.id.clone()).collect();
    'run: for start in starts{
      // Như `localVisited` của bản JS (`walk`, main.cjs): trong một lượt đi từ một node bắt đầu,
      // mỗi cạnh nguồn→đích chỉ được đi một lần. Nhánh hội tụ không chạy lặp phần đuôi, và đồ
      // thị có vòng tự dừng thay vì chạy script tới BUOC_TOI_DA lần.
      let mut da_di:HashSet<(String,String)>=HashSet::new();
      let mut stack:Vec<(Option<String>,String)>=vec![(None,start)];
      while let Some((tu,id))=stack.pop(){
        if self.huy.load(Ordering::SeqCst){break 'run;}
        // Xét lúc lấy cạnh ra khỏi ngăn xếp — đúng thời điểm bản JS đệ quy xét cạnh đó.
        if let Some(tu)=tu{if !da_di.insert((tu,id.clone())){continue;}}
        if self.count>=BUOC_TOI_DA{self.status="error";self.log(Some(&id),"error","Workflow lặp quá 1000 bước — kiểm tra vòng lặp.");break 'run;}
        let Some(node)=graph.node(&id)else{continue};let cfg=resolve_config(&node.config,&self.ctx);self.count+=1;self.status(&id,"running",None);
        let mut handle:Option<String>=None;
        let result=(||->Result<String,String>{match node.kind.as_str(){
            "start"|"schedule"=>{self.log(Some(&id),"info",&format!("● {}",if node.label.is_empty(){&node.kind}else{&node.label}));Ok(String::new())},
            "delay"=>{let ms=cfg.get("ms").and_then(Value::as_u64).filter(|n|*n>0).unwrap_or(1000);self.log(Some(&id),"info",&format!("⏱ Chờ {ms} ms"));pause(self.huy,ms);Ok(String::new())},
            "condition"=>{let v=condition::eval_node(&cfg)?;handle=Some(if v.ket_qua{"true"}else{"false"}.into());if let Some(w)=v.warning{self.log(Some(&id),"error",&w);}self.log(Some(&id),"info",&v.tom_tat);Ok(String::new())},
            "notify"=>{super::notify::chay_node(self.app,&cfg,self.id,&id,&mut |level,message|self.log(Some(&id),level,message))?;Ok(String::new())},
            "app" if super::lenh::dich_nhap_dup(&cfg).is_some()=>{
                // Như nhấp đúp trong Explorer: Windows chọn app mặc định, node xong ngay khi
                // Windows nhận lệnh mở (không chờ, không output, nút Dừng không đóng app đó).
                let super::lenh::NhapDup{dich,la_url}=super::lenh::dich_nhap_dup(&cfg).ok_or("Chưa cấu hình lệnh/đường dẫn cho node này.")?;
                if !la_url&&!std::path::Path::new(&dich).exists(){return Err(format!("Không tìm thấy file hoặc thư mục: {dich}"));}
                self.log(Some(&id),"info",&format!("→ Mở (như nhấp đúp): {dich}"));
                if cfg.get("args").and_then(Value::as_str).is_some_and(|a|!a.trim().is_empty()){
                    self.log(Some(&id),"info","Mở như nhấp đúp nên bỏ qua tham số. Cần truyền tham số thì ghi đường dẫn app (.exe) vào ô Lệnh.");
                }
                self.app.he.mo_mac_dinh(std::path::Path::new(&dich)).map_err(|e|format!("Không mở được {dich}: {e}"))?;
                Ok(String::new())
            },
            "python"|"ahk"|"app"|"claude"=>{
                let cmd=lenh_cho_node(&node.kind,&cfg,self.app.he.as_ref())?.ok_or("Chưa cấu hình lệnh/đường dẫn cho node này.")?;
                if cmd.lenh.first().is_none_or(String::is_empty){return Err("Chưa cấu hình lệnh/đường dẫn cho node này.".into());}
                let attempts=cfg.get("retries").and_then(Value::as_u64).unwrap_or(0).min(1000)+1;let delay=cfg.get("retryDelay").and_then(Value::as_u64).unwrap_or(0);
                let mut last=None;
                for a in 1..=attempts{
                    if self.huy.load(Ordering::SeqCst){break;}
                    let tag=if attempts>1{format!(" (lần {a}/{attempts})")}else{String::new()};
                    self.log(Some(&id),"info",&format!("→ Chạy {}{tag}: {} {}",cmd.nhan,cmd.lenh[0],cmd.lenh[1..].join(" ")));
                    let result=self.app.he.chay_dong(&cmd.lenh,&cmd.opt,self.huy,&mut |stream,line|self.log(Some(&id),match stream{Luong::Out=>"out",Luong::Err=>"err"},&format!("[{}] {}",cmd.nhan,line.trim_end()))).map_err(|e|e.to_string())?;
                    let ok=result.ma==Some(0);let code=result.ma;last=Some(result);if ok||self.huy.load(Ordering::SeqCst){break;}
                    if a<attempts{self.log(Some(&id),"err",&format!("↻ Thất bại (mã {}), thử lại sau {delay} ms…",code.unwrap_or(-1)));pause(self.huy,delay);}
                }
                let Some(last)=last else{return Ok(String::new())};
                if self.huy.load(Ordering::SeqCst){self.status(&id,"idle",None);return Ok(String::new());}
                if last.ma!=Some(0){return Err(format!("Tiến trình thoát với mã {}{}",last.ma.unwrap_or(-1),if attempts>1{format!(" sau {attempts} lần thử")}else{String::new()}));}
                Ok(String::from_utf8_lossy(&last.stdout).trim().to_owned())
            },
            kind if super::pp::KIND_PP.contains(&kind)=>{
                let attempts=cfg.get("retries").and_then(Value::as_u64).unwrap_or(0).min(1000)+1;
                let delay=cfg.get("retryDelay").and_then(Value::as_u64).unwrap_or(1000);
                let mut last=Err("Đã dừng workflow.".into());
                for a in 1..=attempts{
                    if self.huy.load(Ordering::SeqCst){break;}
                    last=super::pp::chay(self.app,kind,&cfg,self.huy,&mut |level,line|self.log(Some(&id),level,line));
                    if last.is_ok() || a==attempts{break;}
                    self.log(Some(&id),"err",&format!("↻ {}, thử lại sau {delay} ms…",last.as_ref().unwrap_err()));pause(self.huy,delay);
                }last
            },
            _=>Err(format!("Node ‘{}’ ({}) không còn hỗ trợ.",node.label,node.kind)),
        }})();
        if self.huy.load(Ordering::SeqCst){break 'run;}
        match result{Ok(output)=>{
            if !output.is_empty()||["python","ahk","app","claude"].contains(&node.kind.as_str()){self.ctx.prev=output.clone();self.ctx.theo_nhan.insert(if node.label.is_empty(){&node.kind}else{&node.label}.to_lowercase(),output.clone());}
            self.status(&id,"success",Some(("output",if node.kind=="condition"{format!("→ {}",if handle.as_deref()==Some("true"){"TRUE"}else{"FALSE"})}else{output})));
        },Err(e)=>{self.status="error";self.status(&id,"error",Some(("message",e.clone())));self.log(Some(&id),"error",&format!("✖ {e}"));if cfg.get("stopOnError")!=Some(&Value::Bool(false)){continue;}}}
        if !self.yc.mot_node{for edge in graph.ra(&id).iter().rev(){if handle.is_some() && edge.handle.is_some() && edge.handle!=handle{continue;}stack.push((Some(id.clone()),edge.target.clone()));}}
      }
    }
    if self.huy.load(Ordering::SeqCst){self.status="stopped";self.log(None,"info",&format!("⏹ Đã dừng workflow \"{name}\""));}else{self.log(None,"info",&format!("■ Hoàn tất workflow \"{name}\""));}
 }
}
