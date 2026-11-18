//! Các node nghiệp vụ dùng cùng route và cùng khóa DB với giao diện.
use std::{io::Read,path::Path,sync::atomic::{AtomicBool,Ordering},time::Duration};
use serde_json::{Map,Value,json};
use crate::api::AppState;
pub const KIND_PP:[&str;6]=["pp_clone","pp_xuat","pp_bom","pp_dat_hang","pp_viec","pp_tra"];

fn goi(app:&AppState,ten:&str,p:&Value)->Result<Value,String>{
    let (r,code)=app.goi(ten,p);
    if code!=200 || r.get("error").is_some_and(|v|!v.is_null() && v!=false && v!="") {
        return Err(r["error"].as_str().unwrap_or("Không thực hiện được yêu cầu.").into());
    } Ok(r)
}
fn chu<'a>(cfg:&'a Map<String,Value>,key:&str)->&'a str{cfg.get(key).and_then(Value::as_str).unwrap_or("")}
fn danh_sach(v:Option<&Value>)->Vec<Value>{match v{Some(Value::Array(a))=>a.clone(),Some(Value::String(s))=>s.lines().map(str::trim).filter(|s|!s.is_empty()).map(|s|json!(s)).collect(),_=>Vec::new()}}
fn path(app:&AppState,v:&Value)->Result<String,String>{
    let s=v.as_str().filter(|s|!s.is_empty()).ok_or("API không trả đường dẫn file.")?;
    Ok(crate::paths::bo_verbatim(app.paths.out.join(s)).to_string_lossy().into_owned())
}
pub fn trang_thai_clone(r:&Value)->&'static str{match r["status"].as_str(){Some("OK")=>"xong",Some("SKIPPED")=>"khong_doi",Some("NEEDS_REVIEW")=>"can_xem_lai",_=>"loi"}}
fn base64(bytes:&[u8])->String{
    const ALPH:&[u8;64]=b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out=String::with_capacity(bytes.len().div_ceil(3)*4);
    for b in bytes.chunks(3){let n=((b[0] as u32)<<16)|((b.get(1).copied().unwrap_or(0) as u32)<<8)|b.get(2).copied().unwrap_or(0) as u32;
        out.push(ALPH[(n>>18) as usize] as char);out.push(ALPH[((n>>12)&63) as usize] as char);
        out.push(if b.len()>1{ALPH[((n>>6)&63) as usize] as char}else{'='});out.push(if b.len()>2{ALPH[(n&63) as usize] as char}else{'='});}
    out
}
// Giữ run_id để một lần bốc tay vừa khởi động không bị node đang dừng hủy nhầm.
fn cho_bom(id:&Value,huy:&AtomicBool,goi:&mut dyn FnMut(&str,&Value)->Result<Value,String>,log:&mut dyn FnMut(&str,&str))->Result<Value,String>{
    let mut buoc=String::new();
    loop {
        let tt=goi("bom_status",&json!({}))?;
        if &tt["run_id"]!=id{return Err("Lần bốc BOM đã được thay bởi một lần chạy khác.".into());}
        if huy.load(Ordering::SeqCst){goi("bom_cancel",&json!({"run_id":id}))?;return Err("Đã hủy bốc BOM.".into());}
        match tt["buoc"].as_str(){Some("xong")=>return Ok(tt["ket_qua"].clone()),Some("loi"|"huy")=>return Err(tt["loi"].as_str().unwrap_or("Bốc BOM đã hủy.").into()),_=>{}}
        let moi=tt["chi_tiet"].as_str().unwrap_or("");if moi!=buoc{log("info",moi);buoc=moi.into();}
        for _ in 0..10{if huy.load(Ordering::SeqCst){break;}std::thread::sleep(Duration::from_millis(100));}
    }
}
pub fn chay(app:&AppState,kind:&str,cfg:&Map<String,Value>,huy:&AtomicBool,log:&mut dyn FnMut(&str,&str))->Result<String,String>{
    if huy.load(Ordering::SeqCst){return Err("Đã dừng workflow.".into());}
    match kind {
        "pp_clone"=>{let r=goi(app,"clone_now",&json!({"force":cfg.get("force").and_then(Value::as_bool).unwrap_or(false)}))?;
            Ok(format!("{}\n{}",trang_thai_clone(&r["run"]),r["run"]))},
        "pp_tra"=>Ok(goi(app,"lookup_many",&json!({"models":danh_sach(cfg.get("models"))}))?.to_string()),
        "pp_xuat"=>{
            let mut filters=cfg.get("filters").and_then(Value::as_object).cloned().unwrap_or_default();
            for k in ["brand","category","series","status","missing","has","stock"]{let v=chu(cfg,k);if !v.is_empty(){filters.insert(k.into(),json!(v));}}
            let cols=match cfg.get("cols"){Some(Value::String(s))=>if s.trim().is_empty(){Value::Null}else{json!(s.split([',','\n']).map(str::trim).filter(|s|!s.is_empty()).collect::<Vec<_>>())},v=>v.cloned().unwrap_or(Value::Null)};
            let r=goi(app,"export",&json!({"query":chu(cfg,"query"),"filters":filters,"cols":cols}))?;path(app,&r["file"])
        },
        "pp_viec"=>{
            let mut task=Map::new();for k in ["title","priority","due_date"]{if let Some(v)=cfg.get(k).filter(|v|**v!=""){task.insert(k.into(),v.clone());}}
            if !chu(cfg,"models").trim().is_empty(){
                let codes=goi(app,"lookup_many",&json!({"models":danh_sach(cfg.get("models"))}))?;
                if codes["missing"].as_array().is_some_and(|a|!a.is_empty()){return Err(format!("Không tìm thấy mã: {}",codes["missing"]));}
                task.insert("sku_ids".into(),json!(codes["items"].as_array().into_iter().flatten().filter_map(|i|i["product"]["sku_id"].as_i64()).collect::<Vec<_>>()));
            }
            if let Some(ids)=cfg.get("sku_ids"){task.insert("sku_ids".into(),ids.clone());}
            let r=goi(app,"todo_save",&json!({"task":task}))?;r["task"]["id"].as_i64().map(|i|i.to_string()).ok_or("API không trả id việc.".into())
        },
        "pp_dat_hang"=>{
            let p=json!({"text":chu(cfg,"text"),"nguoi_de_nghi":chu(cfg,"nguoi_de_nghi"),"thang_plan":cfg.get("thang_plan"),"chon":cfg.get("chon"),"sua":cfg.get("sua")});
            let review=goi(app,"dat_hang_review",&p)?;
            if review["loi_nhap"].as_array().is_some_and(|a|!a.is_empty()){return Err(format!("Danh sách đặt hàng không hợp lệ: {}",review["loi_nhap"]));}
            let r=goi(app,"dat_hang_xuat",&p)?;
            r["files"].as_object().ok_or("API không trả file đặt hàng.")?.values().filter(|v|!v.is_null()).map(|v|path(app,v)).collect::<Result<Vec<_>,_>>().map(|a|a.join("\n"))
        },
        "pp_bom"=>{
            let file=Path::new(chu(cfg,"file"));let mut bytes=Vec::new();
            std::fs::File::open(file).map_err(|e|format!("Không đọc được file BOM: {e}"))?.take(crate::bom::chay::TOI_DA as u64+1).read_to_end(&mut bytes).map_err(|e|e.to_string())?;
            if bytes.len()>crate::bom::chay::TOI_DA{return Err("File BOM vượt quá 20 MiB.".into());}
            let r=goi(app,"bom_start",&json!({"ten_file":file.file_name().map(|s|s.to_string_lossy()),"du_lieu_b64":base64(&bytes),"dung_claude":cfg.get("dung_claude").and_then(Value::as_bool).unwrap_or(true),"model":cfg.get("model").unwrap_or(&json!("sonnet")),"effort":cfg.get("effort").unwrap_or(&json!("medium"))}))?;
            let r=cho_bom(&r["run_id"],huy,&mut |n,p|goi(app,n,p),log)?;
            Ok(format!("{}\n{}",path(app,&r["out_file"])?,r["n_dong"].as_u64().unwrap_or(0).saturating_sub(r["n_chac"].as_u64().unwrap_or(0))))
        },
        _=>Err(format!("Không có node nghiệp vụ {kind}.")),
    }
}
#[cfg(test)] mod tests {
    use super::*;
    #[test] fn pp_bom_huy_goi_bom_cancel(){let mut calls=Vec::new();let r=cho_bom(&json!(7),&AtomicBool::new(true),&mut |n,p|{calls.push(n.to_owned());if n=="bom_cancel"{assert_eq!(p["run_id"],7);}Ok(json!({"run_id":7,"buoc":"doc"}))},&mut |_,_|{});assert!(r.is_err());assert_eq!(calls,["bom_status","bom_cancel"]);}
    #[test] fn pp_bom_khong_huy_lan_chay_cua_nguoi_dung(){let mut calls=Vec::new();assert!(cho_bom(&json!(7),&AtomicBool::new(true),&mut |n,_|{calls.push(n.to_owned());Ok(json!({"run_id":8}))},&mut |_,_|{}).is_err());assert_eq!(calls,["bom_status"]);}
    #[test] fn ma_hoa_file_giu_nguyen_bytes(){for n in 0..260{let b:Vec<_>=(0..n).map(|i|i as u8).collect();assert_eq!(crate::py::b64decode_chat(&json!(base64(&b))).unwrap(),b);}}
}
