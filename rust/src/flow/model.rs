use serde_json::{Map, Value};
use std::collections::{HashMap, HashSet};

#[derive(Clone, Debug)]
pub struct Node { pub id: String, pub kind: String, pub label: String, pub config: Map<String, Value> }
#[derive(Clone, Debug)]
pub struct Edge { pub source: String, pub target: String, pub handle: Option<String>, pub order: f64 }
#[derive(Clone, Debug)]
pub struct Workflow { pub id: String, pub name: String, pub nodes: Vec<Node>, pub edges: Vec<Edge>, pub goc: Value }
pub const KIND_BO: [&str; 2] = ["codex", "macro"];

impl Workflow {
    pub fn tu_json(v: &Value) -> Result<Self, String> {
        let obj = v.as_object().ok_or("Workflow phải là đối tượng JSON.")?;
        let nodes = obj.get("nodes").and_then(Value::as_array).ok_or("nodes phải là danh sách.")?;
        let edges = obj.get("edges").and_then(Value::as_array).ok_or("edges phải là danh sách.")?;
        let mut ids = HashSet::new();
        let nodes = nodes.iter().map(|n| {
            let id = n.get("id").and_then(Value::as_str).filter(|s| !s.is_empty()).ok_or("nodes: thiếu id.")?;
            if !ids.insert(id.to_owned()) { return Err(format!("nodes: id trùng '{id}'.")); }
            let d = &n["data"];
            Ok(Node { id: id.into(), kind: d["type"].as_str().unwrap_or("").into(),
                label: d["label"].as_str().unwrap_or("").into(), config: d["config"].as_object().cloned().unwrap_or_default() })
        }).collect::<Result<Vec<_>, String>>()?;
        let edges = edges.iter().enumerate().map(|(i,e)| {
            let source = e["source"].as_str().ok_or("edges: thiếu source.")?;
            let target = e["target"].as_str().ok_or("edges: thiếu target.")?;
            let value = &e["data"]["order"];
            let order = value.as_f64().or_else(|| value.as_str().and_then(|s| s.parse().ok())).filter(|n| n.is_finite()).unwrap_or(i as f64);
            Ok(Edge { source: source.into(), target: target.into(), handle: e["sourceHandle"].as_str().map(str::to_owned), order })
        }).collect::<Result<Vec<_>, String>>()?;
        Ok(Self { id: v["id"].as_str().unwrap_or("").into(), name: v["name"].as_str().unwrap_or("").into(), nodes, edges, goc: v.clone() })
    }
}

pub struct DoThi<'a> { nodes: HashMap<&'a str, &'a Node>, edges: HashMap<&'a str, Vec<&'a Edge>> }
impl<'a> DoThi<'a> {
    pub fn moi(wf: &'a Workflow) -> Self {
        let mut edges: HashMap<&str, Vec<&Edge>> = HashMap::new();
        for e in &wf.edges { edges.entry(&e.source).or_default().push(e); }
        for outgoing in edges.values_mut() { outgoing.sort_by(|a,b| a.order.total_cmp(&b.order)); }
        Self { nodes: wf.nodes.iter().map(|n| (n.id.as_str(), n)).collect(), edges }
    }
    pub fn ra(&self, id: &str) -> &[&'a Edge] { self.edges.get(id).map(Vec::as_slice).unwrap_or(&[]) }
    pub fn node(&self, id: &str) -> Option<&'a Node> { self.nodes.get(id).copied() }
}
pub fn node_bat_dau<'a>(wf: &'a Workflow, tu: Option<&str>) -> Vec<&'a Node> {
    if let Some(id) = tu.filter(|s| !s.is_empty()) { return wf.nodes.iter().filter(|n| n.id == id).collect(); }
    let incoming: HashSet<&str> = wf.edges.iter().map(|e| e.target.as_str()).collect();
    wf.nodes.iter().filter(|n| n.kind == "start" || n.kind == "schedule" || !incoming.contains(n.id.as_str())).collect()
}
