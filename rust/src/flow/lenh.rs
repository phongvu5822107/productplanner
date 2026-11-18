use crate::he_thong::{ChayOpt, HeThong};
use serde_json::{Map, Value};
pub struct Lenh { pub lenh: Vec<String>, pub opt: ChayOpt, pub nhan: &'static str }
pub fn lenh_cho_node(kind: &str, cfg: &Map<String,Value>, he: &dyn HeThong) -> Result<Option<Lenh>,String> {
    let s=|k:&str|cfg.get(k).and_then(Value::as_str).unwrap_or("");
    let mut opt=ChayOpt {an_cua_so:true,nhom_rieng:true,..Default::default()};
    opt.env=super::text::parse_env(s("env"));
    if let Some(cwd)=cfg.get("cwd").and_then(Value::as_str) {opt.cwd=Some(cwd.into());}
    let mut args=super::text::split_args(s("args"));
    let (command,nhan)=match kind {
        "python"|"ahk"=>{
            let script=s("scriptPath");
            if !script.is_empty() {args.insert(0,script.into());}
            if s("cwd").trim().is_empty() && !script.trim().is_empty() {
                let normalized=script.replace('\\',"/");
                opt.cwd=Some(normalized.rsplit_once('/').map(|(p,_)|if p.is_empty(){"/"}else{p}).unwrap_or(".").into());
            }
            if kind=="python" {
                for (k,v) in [("PYTHONUTF8","1"),("PYTHONIOENCODING","utf-8")] {if !opt.env.iter().any(|(key,_)|key==k) {opt.env.push((k.into(),v.into()));}}
                (if s("interpreter").is_empty(){if he.la_windows(){"python"}else{"python3"}.into()}else{s("interpreter").into()},"Python")
            }else{
                let exe=if !s("ahkPath").is_empty(){Some(s("ahkPath").to_owned())}else{
                    ["AutoHotkey64.exe","AutoHotkey.exe","AutoHotkey64","AutoHotkey"].iter().find_map(|name|he.tim_lenh(name).map(|p|p.to_string_lossy().into_owned()))
                }.ok_or("Không tìm thấy AutoHotkey v2 trên máy. Hãy cài tại https://autohotkey.com (chọn bản v2), hoặc nhập đường dẫn đầy đủ tới AutoHotkey.exe trong cấu hình node.")?;
                (exe,"AHK")
            }
        },
        "app"=>{
            if cfg.get("useShell").and_then(Value::as_bool)==Some(true) {args=vec![if he.la_windows(){"/c"}else{"-c"}.into(),s("command").into()];(if he.la_windows(){"cmd.exe"}else{"/bin/sh"}.into(),"App")}
            else {(s("command").into(),"App")}
        },
        "claude"=>{
            let prompt=s("prompt").trim();if prompt.is_empty(){return Err("Chưa nhập prompt cho Claude Code.".into());}
            let mut command=if s("claudePath").trim().is_empty(){crate::bom::claude::tim_claude(he).filter(|v|!v.is_empty()).ok_or("Không tìm thấy lệnh claude. Cài Claude Code rồi chạy `claude auth login`.")?}else{vec![s("claudePath").trim().into()]};
            let exe=command.remove(0);args=command;
            args.extend(["-p","--output-format",if s("outputFormat")=="json"{"json"}else{"text"},"--permission-mode"].map(str::to_owned));
            match s("permissionMode"){
                "read-only"=>args.extend(["default","--disallowedTools","Write Edit MultiEdit NotebookEdit"].map(str::to_owned)),
                "bypass"=>args.push("bypassPermissions".into()),_=>args.push("acceptEdits".into()),
            }
            for (key,flag) in [("model","--model"),("allowedTools","--allowedTools"),("cwd","--add-dir")] {let v=s(key).trim();if !v.is_empty(){args.extend([flag.to_owned(),v.to_owned()]);}}
            args.push(prompt.into());
            if cfg.get("forceSubscription")!=Some(&Value::Bool(false)){opt.bo_env=vec!["ANTHROPIC_API_KEY".into()];}
            opt.qua_shell=he.la_windows()&&!exe.to_lowercase().ends_with(".exe");
            (exe,"Claude")
        },
        _=>return Ok(None),
    };
    args.insert(0,command);
    Ok(Some(Lenh{lenh:args,opt,nhan}))
}
