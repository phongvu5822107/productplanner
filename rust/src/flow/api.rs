use serde_json::{Value,json};
use crate::api::{Ctx,Fail};
use super::{engine::{self,YeuCau},model::Workflow,store};
fn dispatch(ctx:&mut Ctx,p:&Value,name:&str)->Result<Value,String>{
    let s=|k:&str|p[k].as_str().ok_or_else(||format!("Thiếu tham số '{k}'"));
    match name {
        "flow_autostart_get" => return Ok(json!({"enabled":ctx.app.he.tu_khoi_dong()})),
        "flow_autostart_set" => {
            ctx.app.he.dat_tu_khoi_dong(p["enabled"].as_bool().ok_or("enabled phải là boolean.")?)?;
            return Ok(json!({"enabled":ctx.app.he.tu_khoi_dong()}));
        }
        "flow_pick_file" => {
            let filters = p["filters"].as_array().map(|rows| rows.iter().filter_map(|row| Some((row["name"].as_str()?.to_owned(),
                row["extensions"].as_array()?.iter().filter_map(|v|v.as_str().map(str::to_owned)).collect()))).collect::<Vec<_>>()).unwrap_or_default();
            return Ok(json!({"path":ctx.app.he.chon_tep(&filters)}));
        }
        "flow_pick_folder" => return Ok(json!({"path":ctx.app.he.chon_thu_muc()})),
        "flow_system_info" => return Ok(json!({"platform":if ctx.app.he.la_windows(){"win32"}else{"linux"},"version":env!("CARGO_PKG_VERSION"),"ahk":ctx.app.he.tim_lenh("AutoHotkey.exe")})),
        _ => {}
    }
    if name=="flow_stop" {return Ok(json!({"ok":engine::dung(ctx.app,s("runId")?)}));}
    if name=="flow_poll" {
        let (events,next)=ctx.app.flow.su_kien.tu(p["since"].as_u64().unwrap_or(0));
        return Ok(json!({"events":events.into_iter().map(|e|json!({"seq":e.seq,"loai":e.loai,"du_lieu":e.du_lieu})).collect::<Vec<_>>(),"next":next,"running":engine::dang_chay(ctx.app)}));
    }
    let c=ctx.conn.ok_or("DB chưa mở.")?;
    if !store::available(c){return Err("Không mở được flow.db.".into());}
    let now=ctx.app.he.bay_gio().format("%Y-%m-%dT%H:%M:%S").to_string();
    Ok(match name {
        "flow_wf_export"=>{
            let wf=store::wf_get(c,s("id")?)?.ok_or("Không thấy workflow.")?;
            json!({"file":super::xuat::xuat(&ctx.app.paths.out,&wf,ctx.app.he.hom_nay())?})
        },
        "flow_wf_import"=>{
            let file=std::fs::File::open(s("path")?).map_err(|e|e.to_string())?;
            if file.metadata().map_err(|e|e.to_string())?.len()>16*1024*1024{return Err("File workflow vượt quá 16 MiB.".into());}
            let mut wf:Value=serde_json::from_reader(file).map_err(|e|format!("JSON workflow không hợp lệ: {e}"))?;
            Workflow::tu_json(&wf)?;
            wf["id"]=json!(store::tao_id(&now));wf["active"]=json!(false);
            json!({"id":store::wf_save(c,&wf,&now)?})
        },
        "flow_schedule_list"=>json!({"items":store::lich_list(c)?}),
        "flow_schedule_delete"=>json!({"ok":store::lich_delete(c,s("id")?)?}),
        "flow_schedule_save"=>{
            let schedule=&p["schedule"];
            if schedule["mode"]!="once" {
                let values=schedule["crons"].as_array().filter(|v|!v.is_empty()).cloned().unwrap_or_else(||vec![schedule["cron"].clone()]);
                for value in values {let expr=value.as_str().unwrap_or("");if let Err(e)=super::cron::Cron::phan_tich(expr){ctx.app.flow.su_kien.day("log",json!({"level":"error","message":format!("Lịch không hợp lệ: {expr}")}));return Err(e);}}
            }else if super::scheduler::once_target(schedule).is_none(){return Err("Lịch một lần thiếu ngày/giờ hợp lệ.".into());}
            json!({"id":store::lich_save(c,schedule)?})
        },
        "flow_wf_list"=>json!({"items":store::wf_list(c)?}),
        "flow_wf_get"=>store::wf_get(c,s("id")?)?.unwrap_or(Value::Null),
        "flow_wf_save"=>json!({"id":store::wf_save(c,&p["workflow"],&now)?}),
        "flow_wf_delete"=>json!({"ok":store::wf_delete(c,s("id")?)?}),
        "flow_wf_duplicate"=>json!({"id":store::wf_duplicate(c,s("id")?,&now)?}),
        "flow_wf_rename"=>json!({"ok":store::wf_rename(c,s("id")?,s("name")?)?}),
        "flow_wf_set_active"=>json!({"ok":store::wf_set_active(c,s("id")?,p["active"].as_bool().ok_or("active phải là boolean.")?)?}),
        "flow_history_list"=>json!({"items":store::run_list(c)?}),
        "flow_history_get"=>store::run_get(c,s("runId")?)?.unwrap_or(Value::Null),
        "flow_history_clear"=>{store::run_xoa_het(c)?;json!({"ok":true})},
        "flow_run"|"flow_run_by_id"|"flow_run_node"=>{
            if ctx.app.dang_dong.load(std::sync::atomic::Ordering::SeqCst){return Err("App đang đóng.".into());}
            let node=name=="flow_run_node";
            let wf=if node{json!({"name":"Chạy node","nodes":[p["node"]],"edges":[]})}else if name=="flow_run_by_id"{store::wf_get(c,s("id")?)?.ok_or("Không thấy workflow.")?}else{p["workflow"].clone()};
            json!({"runId":engine::bat_dau(&ctx.app.arc(),YeuCau{wf:Workflow::tu_json(&wf)?,trigger:if node{"node"}else{"manual"}.into(),tu_node:None,mot_node:node,prev_dau:String::new()})})
        },
        _=>return Err("Không có route FlowDeck.".into()),
    })
}
macro_rules! routes {($($name:ident),*$(,)?)=>{$(pub fn $name(ctx:&mut Ctx,p:&Value)->Result<Value,Fail>{Ok(dispatch(ctx,p,stringify!($name)).unwrap_or_else(|e|json!({"error":e})))})*};}
routes!(flow_wf_list,flow_wf_get,flow_wf_save,flow_wf_delete,flow_wf_duplicate,flow_wf_rename,flow_wf_set_active,
    flow_run,flow_run_by_id,flow_run_node,flow_stop,flow_poll,flow_history_list,flow_history_get,flow_history_clear,
    flow_schedule_list,flow_schedule_save,flow_schedule_delete,
    flow_autostart_get,flow_autostart_set,flow_pick_file,flow_pick_folder,flow_system_info,flow_wf_export,flow_wf_import);
