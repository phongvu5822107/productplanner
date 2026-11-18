use std::{io::Write,path::Path};
use serde_json::Value;
use unicode_normalization::{UnicodeNormalization,char::is_combining_mark};
pub fn xuat(out:&Path, wf:&Value, date:chrono::NaiveDate)->Result<String,String> {
    let name=wf["name"].as_str().unwrap_or("workflow").replace('đ',"d").replace('Đ',"D");
    let plain=name.nfd().filter(|c|!is_combining_mark(*c)).map(|c|if c.is_ascii_alphanumeric(){c}else{'-'}).collect::<String>();
    let slug=plain.split('-').filter(|s|!s.is_empty()).collect::<Vec<_>>().join("-").chars().take(40).collect::<String>();
    let slug=if slug.is_empty(){"workflow"}else{slug.as_str()};
    let base=format!("flowdeck_{slug}_{}",date.format("%y%m%d"));
    let mut value=wf.clone();if let Some(obj)=value.as_object_mut(){obj.remove("active");}
    let bytes=serde_json::to_vec_pretty(&value).map_err(|e|e.to_string())?;
    std::fs::create_dir_all(out).map_err(|e|e.to_string())?;
    for n in 1..=999 {
        let file=if n==1{format!("{base}.json")}else{format!("{base}-{n}.json")};
        match std::fs::OpenOptions::new().write(true).create_new(true).open(out.join(&file)) {
            Ok(mut f)=>{f.write_all(&bytes).map_err(|e|e.to_string())?;return Ok(file)},
            Err(e) if e.kind()==std::io::ErrorKind::AlreadyExists=>continue,
            Err(e)=>return Err(e.to_string()),
        }
    }
    Err("Đã có 999 file xuất trùng tên.".into())
}
