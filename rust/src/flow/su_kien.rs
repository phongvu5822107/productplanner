use std::{cell::Cell,sync::Arc};
use chrono::{NaiveDateTime,Timelike};
use serde_json::{Value,json};
use crate::api::{AppState,Ctx};
use super::{store,model::Workflow,engine::{self,YeuCau}};
pub const SU_KIEN:[&str;4]=["clone_thay_doi","clone_can_xem","clone_loi","viec_den_han"];
thread_local!{static TRONG_SU_KIEN:Cell<bool>=const{Cell::new(false)};}
struct PhucHoi(bool);
impl Drop for PhucHoi{fn drop(&mut self){TRONG_SU_KIEN.set(self.0);}}
// Nguồn tin cậy từ worker, không nhận cờ chống lặp qua JSON từ client.
pub(crate) fn trong_run<T>(trigger:&str,f:impl FnOnce()->T)->T{
    let _guard=PhucHoi(TRONG_SU_KIEN.replace(trigger.starts_with("event:")));f()
}
pub fn phat(app:&Arc<AppState>,ten:&str,du_lieu:&Value)->usize{
    if !SU_KIEN.contains(&ten)||app.dang_dong.load(std::sync::atomic::Ordering::SeqCst){return 0;}
    let found=app.run_locked(|c|->Result<Vec<_>,String>{
        if !store::available(c){return Ok(Vec::new());}let mut out=Vec::new();
        for row in store::wf_list(c)?{
            if row["active"]!=true{continue;}
            let Some(v)=store::wf_get(c,row["id"].as_str().unwrap_or(""))? else{continue;};let wf=Workflow::tu_json(&v)?;
            for n in &wf.nodes{if n.kind=="start"&&n.config.get("onEvent").and_then(Value::as_str)==Some(ten){out.push((wf.clone(),n.id.clone()));}}
        }Ok(out)
    });
    match found{Ok(found)=>{let n=found.len();for (wf,id) in found{engine::bat_dau(app,YeuCau{wf,trigger:format!("event:{ten}"),tu_node:Some(id),mot_node:false,prev_dau:du_lieu.to_string()});}n},Err(e)=>{app.flow.su_kien.day("log",json!({"level":"error","message":e}));0}}
}
pub(crate) fn sau_clone(app:&Arc<AppState>,result:&Value,code:u16){
    if TRONG_SU_KIEN.get(){return;}
    let r=&result["run"];
    let ten=if code!=200{Some("clone_loi")}else{match r["status"].as_str(){
        Some("OK") if ["rows_new","rows_gone","cells_changed"].iter().any(|k|r[k].as_i64().unwrap_or(0)>0)=>Some("clone_thay_doi"),
        Some("NEEDS_REVIEW")=>Some("clone_can_xem"),Some("FAILED"|"ERROR")=>Some("clone_loi"),_=>None,
    }};
    if let Some(ten)=ten{phat(app,ten,if code==200{r}else{result});}
}
pub fn kiem_viec(app:&Arc<AppState>,nay:NaiveDateTime)->usize{
    if nay.hour()<8{return 0;}let date=nay.date().to_string();
    let checked=app.run_locked(|c|->Result<Option<Value>,String>{
        if !store::available(c)||store::setting_get(c,"viec_den_han_ngay").as_deref().is_some_and(|d|d>=date.as_str()){return Ok(None);}
        let (r,code)=crate::api::handle(&mut Ctx{conn:Some(c),app},"todo_summary",&json!({}));
        if code!=200{return Ok(None);}
        store::setting_set(c,"viec_den_han_ngay",&date)?;
        Ok((r["overdue"].as_u64().unwrap_or(0)+r["due"].as_u64().unwrap_or(0)>0).then_some(r))
    });
    match checked{Ok(Some(r))=>phat(app,"viec_den_han",&r),Ok(None)=>0,Err(e)=>{app.flow.su_kien.day("log",json!({"level":"error","message":e}));0}}
}
