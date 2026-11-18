mod common;
use productplanner::flow::text::{NguCanh, interpolate, parse_env, resolve_config, split_args};
use serde_json::{Map, Value, json};
use std::collections::HashMap;

fn strings(v: &Value) -> HashMap<String, String> {
    v.as_object().unwrap().iter().map(|(k,v)| (k.clone(), v.as_str().unwrap().into())).collect()
}

#[test]
fn interpolate_golden() {
    for (input, want) in common::flow::cases("interpolate") {
        let c = &input[1];
        let c = NguCanh { prev: c["prev"].as_str().unwrap().into(), theo_nhan: strings(&c["byLabel"]), bien: strings(&c["vars"]) };
        assert_eq!(json!(interpolate(input[0].as_str().unwrap(), &c)), want, "{input}");
    }
}

#[test]
fn split_args_golden() {
    for (input, want) in common::flow::cases("splitArgs") {
        assert_eq!(json!(split_args(input[0].as_str().unwrap())), want, "{input}");
    }
}

#[test]
fn parse_env_golden() {
    for (input, want) in common::flow::cases("parseEnv") {
        let got: Map<String,Value> = parse_env(input[0].as_str().unwrap()).into_iter().map(|(k,v)| (k,json!(v))).collect();
        assert_eq!(Value::Object(got), want, "{input}");
    }
}

#[test]
fn resolve_config_chi_thay_chuoi_cap_dau_va_giu_cau_truc() {
    let c = NguCanh { prev: "Đã xong".into(), theo_nhan: HashMap::new(), bien: HashMap::new() };
    let cfg = json!({"args":"{{prev}}", "retries":2, "stopOnError":false, "nested":{"x":"{{prev}}"}, "array":["{{prev}}"], "null":null});
    assert_eq!(Value::Object(resolve_config(cfg.as_object().unwrap(), &c)), json!({"args":"Đã xong", "retries":2, "stopOnError":false, "nested":{"x":"{{prev}}"}, "array":["{{prev}}"], "null":null}));
}

#[test]
fn noi_suy_uu_tien_prev_va_nhan_bien_khong_phan_biet_hoa_thuong() {
    let c = NguCanh { prev:"trước".into(), theo_nhan: HashMap::from([("tên".into(),"nhãn".into())]), bien: HashMap::from([("tên".into(),"biến".into())]) };
    assert_eq!(interpolate("{{TÊN}}|{{var:TÊN}}|{{node:TÊN}}|{{var:prev}}|{{lạ:TÊN}}|{{}}", &c), "nhãn|biến|nhãn|trước|nhãn|{{}}");
    assert_eq!(interpolate("{{\u{feff}prev\u{feff}}}", &c), "trước");
}
