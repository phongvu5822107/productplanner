mod common;
use productplanner::flow::lenh::lenh_cho_node;
use serde_json::{Map, Value, json};
use std::path::PathBuf;

#[test]
fn build_command_for_node_golden() {
    let he = common::HeThongGia::moi();
    he.lenh.lock().unwrap().insert("claude".into(), PathBuf::from("claude"));
    for (input, want) in common::flow::cases("buildCommandForNode") {
        let data = &input[0]["data"];
        let kind = data["type"].as_str().unwrap();
        if ["codex","macro"].contains(&kind) { continue; }
        let result = lenh_cho_node(kind, data["config"].as_object().unwrap(), &he).unwrap();
        let got = match result {
            None => Value::Null,
            Some(l) => {
                assert!(l.opt.an_cua_so);
                assert!(l.opt.nhom_rieng);
                if kind!="claude" {assert!(!l.opt.qua_shell);assert!(l.opt.bo_env.is_empty());}
                let env: Map<String,Value> = l.opt.env.into_iter().map(|(k,v)| (k,json!(v))).collect();
                let mut got = json!({"command":l.lenh[0], "args":l.lenh[1..], "env":env, "label":l.nhan});
                if kind=="claude"{got["shell"]=json!(l.opt.qua_shell);got["unsetEnv"]=json!(l.opt.bo_env);}
                if let Some(cwd) = l.opt.cwd { got["cwd"] = json!(cwd.to_string_lossy().replace('\\', "/")); }
                got
            }
        };
        assert_eq!(got, want, "{input}");
    }
}

#[test]
fn python_env_ghi_de_mac_dinh_va_cwd_giu_nguyen() {
    let cfg = json!({"scriptPath":"/fix/a.py", "cwd":" /tùy chọn ", "env":"PYTHONUTF8=0\nA=a=b\nPYTHONIOENCODING=latin-1"});
    let l = lenh_cho_node("python", cfg.as_object().unwrap(), &common::HeThongGia::moi()).unwrap().unwrap();
    assert_eq!(l.opt.cwd, Some(PathBuf::from(" /tùy chọn ")));
    let env: Map<String,Value> = l.opt.env.into_iter().map(|(k,v)| (k,json!(v))).collect();
    assert_eq!(env, json!({"PYTHONUTF8":"0", "PYTHONIOENCODING":"latin-1", "A":"a=b"}).as_object().unwrap().clone());
}

#[test]
fn mac_dinh_ngoai_windows_va_shell() {
    let mut he = common::HeThongGia::moi(); he.windows = false;
    let cfg = json!({"scriptPath":"/fix/a.py"});
    assert_eq!(lenh_cho_node("python", cfg.as_object().unwrap(), &he).unwrap().unwrap().lenh, ["python3", "/fix/a.py"]);
    let cfg = json!({"useShell":true, "command":"echo 'Tiếng Việt'"});
    assert_eq!(lenh_cho_node("app", cfg.as_object().unwrap(), &he).unwrap().unwrap().lenh, ["/bin/sh", "-c", "echo 'Tiếng Việt'"]);
}

#[test]
fn ahk_tim_trong_path_va_bao_loi_nguyen_van() {
    let he = common::HeThongGia::moi();
    let cfg = json!({"scriptPath":"/fix/a.ahk"});
    let err = lenh_cho_node("ahk", cfg.as_object().unwrap(), &he).err().unwrap();
    assert_eq!(err, "Không tìm thấy AutoHotkey v2 trên máy. Hãy cài tại https://autohotkey.com (chọn bản v2), hoặc nhập đường dẫn đầy đủ tới AutoHotkey.exe trong cấu hình node.");
    he.lenh.lock().unwrap().insert("AutoHotkey64.exe".into(), PathBuf::from("/ahk/AutoHotkey64.exe"));
    assert_eq!(lenh_cho_node("ahk", cfg.as_object().unwrap(), &he).unwrap().unwrap().lenh, ["/ahk/AutoHotkey64.exe", "/fix/a.ahk"]);
}

#[test] fn claude_prompt_rong_loi(){assert_eq!(lenh_cho_node("claude",json!({"prompt":"  "}).as_object().unwrap(),&common::HeThongGia::moi()).err().as_deref(),Some("Chưa nhập prompt cho Claude Code."));}
#[test] fn claude_quyen_va_co_khong_go_api_key(){
    for (permission,want) in [("read-only","default"),("bypass","bypassPermissions"),("acceptEdits","acceptEdits")]{
        let cfg=json!({"prompt":"Giải thích mã","claudePath":"C:/Claude/claude.exe","permissionMode":permission,"model":"sonnet","allowedTools":"Read Glob","cwd":"C:/work","outputFormat":"json","forceSubscription":false});
        let l=lenh_cho_node("claude",cfg.as_object().unwrap(),&common::HeThongGia::moi()).unwrap().unwrap();
        assert!(l.opt.bo_env.is_empty());assert!(!l.opt.qua_shell);assert_eq!(&l.lenh[1..6],["-p","--output-format","json","--permission-mode",want]);
        assert_eq!(l.lenh.last().unwrap(),"Giải thích mã");assert!(l.lenh.contains(&"--model".into()));
        assert_eq!(l.lenh.contains(&"--disallowedTools".into()),permission=="read-only");
        assert!(l.lenh.windows(2).any(|p|p==["--add-dir","C:/work"]));
    }
}
