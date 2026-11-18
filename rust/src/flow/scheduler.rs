use chrono::{NaiveDate,NaiveDateTime,Timelike};
use serde_json::Value;
use super::{cron::Cron,model::Workflow};

pub fn once_target(s:&Value)->Option<NaiveDateTime> {
    let date=NaiveDate::parse_from_str(s["onceDate"].as_str()?,"%Y-%m-%d").ok()?;
    let (h,m)=s["onceTime"].as_str()?.split_once(':')?;
    date.and_hms_opt(h.parse().ok()?,m.parse().ok()?,0)
}
pub fn should_run_today(s:&Value,now:NaiveDateTime)->bool {
    if s["mode"]!="sequence" || s["sequenceCadence"]!="every-days" { return true; }
    let Some(date)=s["sequenceStartDate"].as_str().and_then(|s|NaiveDate::parse_from_str(s,"%Y-%m-%d").ok()) else { return true; };
    let every=s["sequenceEveryDays"].as_i64().or_else(||s["sequenceEveryDays"].as_str().and_then(|s|s.parse().ok())).unwrap_or(1).max(1);
    let days=now.date().signed_duration_since(date).num_days(); days>=0 && days%every==0
}
fn pending(s:&Value)->bool { s["enabled"].as_bool()==Some(true) && !s["expired"].as_bool().unwrap_or(false) && (s["firedAt"].is_null() || s["firedAt"]=="" || s["firedAt"]==false) }
pub fn den_han(lich:&[Value],nay:NaiveDateTime)->Vec<String> {
    lich.iter().filter(|s| {
        if s["enabled"].as_bool()!=Some(true) {return false;}
        if s["mode"]=="once" {return pending(s) && once_target(s).is_some_and(|t| t==nay.with_second(0).unwrap().with_nanosecond(0).unwrap());}
        if !should_run_today(s,nay) {return false;}
        let crons= s["crons"].as_array().filter(|a|!a.is_empty()).cloned().unwrap_or_else(||vec![s["cron"].clone()]);
        crons.iter().any(|v|v.as_str().and_then(|s|Cron::phan_tich(s).ok()).is_some_and(|c|c.khop(nay)))
    }).filter_map(|s|s["id"].as_str().map(str::to_owned)).collect()
}
pub fn qua_han_once(lich:&[Value],nay:NaiveDateTime)->Vec<String> {
    lich.iter().filter(|s|s["mode"]=="once" && pending(s) && once_target(s).is_some_and(|t|nay.signed_duration_since(t).num_seconds()>=60)).filter_map(|s|s["id"].as_str().map(str::to_owned)).collect()
}
pub fn muc_tieu(lich:&Value,wfs:&[Workflow])->Vec<(usize,Option<String>)> {
    let mut out=Vec::new();
    for (i,wf) in wfs.iter().enumerate() {for n in &wf.nodes {if n.kind=="schedule" && n.config.get("scheduleId")==lich.get("id") {out.push((i,Some(n.id.clone())));}}}
    if out.is_empty() {if let Some(id)=lich["workflowId"].as_str() {if let Some(i)=wfs.iter().position(|w|w.id==id) {out.push((i,None));}}}
    out
}

#[derive(Default)]
pub struct NhipLich {last:Option<NaiveDateTime>}
impl NhipLich {
 pub fn nhip(&mut self,app:&std::sync::Arc<crate::api::AppState>,nay:NaiveDateTime)->usize {
    use super::{store,engine::{self,YeuCau}};
    let minute=nay.with_second(0).unwrap().with_nanosecond(0).unwrap();
    if self.last.is_some_and(|t|minute<=t){return 0;}
    let first=self.last.is_none();self.last=Some(minute);
    let event_count=super::su_kien::kiem_viec(app,nay);
    let loaded=app.run_locked(|c|->Result<_,String>{
        if !store::available(c){return Ok((Vec::new(),Vec::new()));}
        let mut schedules=store::lich_list(c)?;
        let expired=qua_han_once(&schedules,nay);
        let due=if first{Vec::new()}else{den_han(&schedules,nay)};
        for s in &mut schedules {
            let id=s["id"].as_str().unwrap_or("").to_owned();
            if expired.contains(&id){s["enabled"]=serde_json::json!(false);s["expired"]=serde_json::json!(true);store::lich_save(c,s)?;app.flow.su_kien.day("log",serde_json::json!({"level":"info","message":format!("Lịch một lần \"{}\" đã quá hạn — bỏ qua.",s["name"].as_str().unwrap_or(""))}));}
            else if due.contains(&id) && s["mode"]=="once"{s["enabled"]=serde_json::json!(false);s["firedAt"]=serde_json::json!(nay.format("%Y-%m-%dT%H:%M:%S").to_string());store::lich_save(c,s)?;}
        }
        let mut workflows=Vec::new();for row in store::wf_list(c)? {if let Some(wf)=store::wf_get(c,row["id"].as_str().unwrap_or(""))? {workflows.push(Workflow::tu_json(&wf)?);}}
        Ok((schedules.into_iter().filter(|s|due.iter().any(|id|s["id"]==id.as_str())).collect::<Vec<_>>(),workflows))
    });
    match loaded {Ok((schedules,workflows))=>{
        let mut count=event_count;for s in schedules {for (i,node) in muc_tieu(&s,&workflows){engine::bat_dau(app,YeuCau{wf:workflows[i].clone(),trigger:format!("schedule:{}",s["name"].as_str().unwrap_or("")),tu_node:node,mot_node:false,prev_dau:String::new()});count+=1;}}count
    },Err(e)=>{app.flow.su_kien.day("log",serde_json::json!({"level":"error","message":e}));0}}
 }
}
pub fn chay_nen(app:std::sync::Arc<crate::api::AppState>,dung:std::sync::Arc<std::sync::atomic::AtomicBool>){
    let mut nhip=NhipLich::default();
    while !dung.load(std::sync::atomic::Ordering::SeqCst){nhip.nhip(&app,app.he.bay_gio());for _ in 0..50{if dung.load(std::sync::atomic::Ordering::SeqCst){return;}std::thread::sleep(std::time::Duration::from_millis(100));}}
}
