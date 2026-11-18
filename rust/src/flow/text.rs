use serde_json::{Map, Value};
use std::collections::HashMap;
#[derive(Default)]
pub struct NguCanh { pub prev: String, pub theo_nhan: HashMap<String, String>, pub bien: HashMap<String, String> }
fn trim(s:&str)->&str {s.trim_matches(|c:char|c.is_whitespace() || c=='\u{feff}')}
pub fn interpolate(s: &str, c: &NguCanh) -> String {
    static RE:std::sync::LazyLock<regex::Regex>=std::sync::LazyLock::new(||regex::Regex::new(r"\{\{\s*([^}]+?)\s*\}\}").unwrap());
    RE.replace_all(s,|m:&regex::Captures| {
        let raw=trim(&m[1]);
        let (kind,key)=match raw.split_once(':') {Some((a,b)) if !a.is_empty()=>(trim(a).to_lowercase(),trim(b)),_=>("auto".into(),raw)};
        let lower=key.to_lowercase();
        if kind=="prev" || lower=="prev" {return c.prev.clone();}
        let variable=||c.bien.get(key).or_else(||c.bien.get(&lower));
        match kind.as_str(){"var"=>variable(),"node"=>c.theo_nhan.get(&lower),_=>c.theo_nhan.get(&lower).or_else(variable)}.cloned().unwrap_or_default()
    }).into_owned()
}
pub fn resolve_config(cfg: &Map<String, Value>, c: &NguCanh) -> Map<String, Value> {
    cfg.iter().map(|(k,v)|(k.clone(),v.as_str().map(|s|Value::String(interpolate(s,c))).unwrap_or_else(||v.clone()))).collect()
}
pub fn split_args(s: &str) -> Vec<String> {
    static RE:std::sync::LazyLock<regex::Regex>=std::sync::LazyLock::new(||regex::Regex::new(r#""([^"]*)"|'([^']*)'|(\S+)"#).unwrap());
    RE.captures_iter(s).map(|m|m.get(1).or(m.get(2)).or(m.get(3)).unwrap().as_str().to_owned()).collect()
}
pub fn parse_env(s: &str) -> Vec<(String, String)> {
    let mut out=Vec::<(String,String)>::new();
    for line in s.split('\n') {if let Some((k,v))=line.split_once('=') {if !k.is_empty(){let k=trim(k);if let Some(pair)=out.iter_mut().find(|(key,_)|key==k) {pair.1=trim(v).into();}else{out.push((k.into(),trim(v).into()));}}}}
    out
}
