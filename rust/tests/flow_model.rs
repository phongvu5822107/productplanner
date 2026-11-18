use productplanner::flow::model::{DoThi, Workflow, node_bat_dau};
use serde_json::json;

fn workflow(order: bool) -> Workflow {
    Workflow::tu_json(&json!({"id":"wf", "name":"Tiếng Việt", "viewport":{"zoom":1.5},
        "nodes":[{"id":"s","data":{"type":"start"}}, {"id":"a"}, {"id":"b"},
                 {"id":"t","data":{"type":"schedule","label":"Lịch"}}],
        "edges":[{"source":"s","target":"a","data":if order {json!({"order":2})} else {json!({})}},
                 {"source":"s","target":"b","data":if order {json!({"order":1})} else {json!({})}},
                 {"source":"b","target":"t"}]})).unwrap()
}

#[test]
fn thu_tu_canh_theo_order() {
    let wf = workflow(true);
    let graph = DoThi::moi(&wf);
    assert_eq!(graph.ra("s").iter().map(|e| e.target.as_str()).collect::<Vec<_>>(), ["b", "a"]);
    assert!(graph.ra("missing").is_empty());
    assert_eq!(graph.node("t").unwrap().label, "Lịch");
    assert_eq!(wf.goc["viewport"]["zoom"], 1.5);
}

#[test]
fn thu_tu_canh_theo_mang() {
    let wf = workflow(false);
    assert_eq!(DoThi::moi(&wf).ra("s").iter().map(|e| e.target.as_str()).collect::<Vec<_>>(), ["a", "b"]);
}

#[test]
fn bat_dau_tu_node_lich() {
    let wf = workflow(false);
    assert_eq!(node_bat_dau(&wf, Some("t")).iter().map(|n| n.id.as_str()).collect::<Vec<_>>(), ["t"]);
    assert_eq!(node_bat_dau(&wf, None).iter().map(|n| n.id.as_str()).collect::<Vec<_>>(), ["s", "t"]);
    assert!(node_bat_dau(&wf, Some("missing")).is_empty());
}

#[test]
fn json_hong_tra_loi() {
    assert!(Workflow::tu_json(&json!({"nodes":5})).err().unwrap().contains("nodes"));
    assert!(Workflow::tu_json(&json!({"nodes":[],"edges":5})).is_err());
    assert!(Workflow::tu_json(&json!({"nodes":[5],"edges":[]})).is_err());
    assert_eq!(workflow(false).nodes[1].kind, "");
}
