//! Khung gửi WebSocket (P5 Task 2): đối chiếu từng byte với `Listener` thật của zca-js
//! (`fixtures/autozalo/p5/khung_gui.json`, sinh bởi `cong-cu/autozalo/oracle/sinh_p5.mjs khung_gui`).
use base64::Engine;
use productplanner::autozalo::kenh_ws::{CMD_DUOC_GUI, KieuKhung, LOI_CMD_CAM, YeuCauWs, dung_khung_gui};
use serde_json::{Value, json};
use std::path::PathBuf;

fn doc_fixture() -> Vec<Value> {
    let tep = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/autozalo/p5/khung_gui.json");
    serde_json::from_str(&std::fs::read_to_string(tep).unwrap()).unwrap()
}

fn kieu(s: &str) -> KieuKhung {
    match s {
        "SendWs" => KieuKhung::SendWs,
        "SendRequest" => KieuKhung::SendRequest,
        khac => panic!("kiểu lạ: {khac}"),
    }
}

#[test]
fn khop_zca_js_moi_khung() {
    let cac_ca = doc_fixture();
    assert!(cac_ca.len() >= 9);
    for ca in cac_ca {
        let yc = YeuCauWs {
            cmd: ca["cmd"].as_u64().unwrap() as u16,
            sub: ca["sub"].as_u64().unwrap() as u8,
            kieu: kieu(ca["kieu"].as_str().unwrap()),
            data: ca["data"].clone(),
        };
        let mut mong = base64::engine::general_purpose::STANDARD.decode(ca["khung_b64"].as_str().unwrap()).unwrap();
        // cổng A/B (14/12/2026): Zalo Web và Zalo dùng `reqId` cho cả sendWs; zca-js đặt `req_id` (Zalo không trả lại id)
        if yc.kieu == KieuKhung::SendWs {
            let than = String::from_utf8(mong[4..].to_vec()).unwrap().replace(r#""req_id":"#, r#""reqId":"#);
            mong = [mong[..4].to_vec(), than.into_bytes()].concat();
        }
        let khung = dung_khung_gui(&yc, ca["id"].as_str().unwrap()).unwrap();
        assert_eq!(khung, mong, "ca {}", ca["ten"]);
    }
}

#[test]
fn cmd_ngoai_danh_sach_bi_chan() {
    assert_eq!(CMD_DUOC_GUI.len(), 7);
    for (cmd, sub, k) in [
        (501, 0, KieuKhung::SendWs),
        (510, 0, KieuKhung::SendWs),
        (510, 1, KieuKhung::SendRequest),
        (590, 1, KieuKhung::SendRequest),
        (3000, 0, KieuKhung::SendWs),
    ] {
        let yc = YeuCauWs { cmd, sub, kieu: k, data: json!({}) };
        assert_eq!(dung_khung_gui(&yc, "az_1"), Err(LOI_CMD_CAM.to_string()), "{cmd}/{sub}/{k:?}");
    }
}

#[test]
fn id_sendws_dat_cuoi_data() {
    let khung = dung_khung_gui(&YeuCauWs::tin_cu(510, Some("12")), "az_7").unwrap();
    assert_eq!(&khung[..4], &[1, 0xFE, 0x01, 1]);
    assert_eq!(
        std::str::from_utf8(&khung[4..]).unwrap(),
        r#"{"first":true,"lastId":"12","preIds":[],"reqId":"az_7"}"#
    );
}

#[test]
fn tin_cu_khong_moc_gui_null() {
    let yc = YeuCauWs::tin_cu(611, None);
    assert_eq!(yc.data, json!({"first": true, "lastId": null, "preIds": []}));
    assert_eq!((yc.cmd, yc.sub, yc.kieu), (611, 1, KieuKhung::SendWs));
    let dong_bo = YeuCauWs::dong_bo(592, json!({"a": 1}));
    assert_eq!((dong_bo.cmd, dong_bo.sub, dong_bo.kieu), (592, 0, KieuKhung::SendRequest));
}

// ---- Task 3: tìm socket và gửi qua CDP ----
mod common;
use common::chrome_gia::ChromeGia;
use productplanner::autozalo::chrome::TabZalo;
use productplanner::autozalo::kenh_ws::{LOI_KHONG_THAY_SOCKET, gui, tha, tim_socket};

fn tab() -> TabZalo {
    TabZalo { target_id: "T-ZALO".into(), phien: "S-ZALO".into() }
}

fn hosts() -> Vec<String> {
    vec!["ws1-msg.chat.zalo.me".to_string()]
}

fn lenh_runtime(c: &ChromeGia) -> Vec<(Option<String>, String, Value)> {
    c.da_goi().into_iter().filter(|(_, m, _)| m.starts_with("Runtime.")).collect()
}

#[test]
fn tim_socket_qua_query_objects() {
    let c = ChromeGia::tab_zalo();
    c.co_socket_zalo("wss://ws1-msg.chat.zalo.me/?zpw_ver=1");
    assert_eq!(tim_socket(&c, &tab(), &hosts()), Ok("WS1".to_string()));
    let l = lenh_runtime(&c);
    assert_eq!(l.len(), 4);
    assert!(l.iter().all(|(p, _, _)| p.as_deref() == Some("S-ZALO")));
    assert_eq!(l[0].1, "Runtime.evaluate");
    assert_eq!(l[0].2, json!({"expression": "WebSocket.prototype", "objectGroup": "autozalo-ws"}));
    assert!(l[0].2.get("contextId").is_none());
    assert_eq!(l[1].1, "Runtime.queryObjects");
    assert_eq!(l[1].2, json!({"prototypeObjectId": "PROTO", "objectGroup": "autozalo-ws"}));
    assert_eq!(l[2].1, "Runtime.callFunctionOn");
    assert_eq!(l[2].2, json!({"objectId": "ARR",
        "functionDeclaration": "function () { return this.map((s) => [s.url, s.readyState]); }",
        "returnByValue": true}));
    assert_eq!(l[3].1, "Runtime.callFunctionOn");
    assert_eq!(l[3].2, json!({"objectId": "ARR", "functionDeclaration": "function (i) { return this[i]; }",
        "arguments": [{"value": 0}], "objectGroup": "autozalo-ws"}));
}

#[test]
fn tim_socket_bo_socket_khac_host_va_dong() {
    let c = ChromeGia::tab_zalo();
    c.co_socket_zalo("x");
    c.tra_loi_khi("Runtime.callFunctionOn", |p| p["functionDeclaration"].as_str().unwrap_or("").contains("readyState]"),
        Ok(json!({"result": {"value": [["wss://khac.example/", 1], ["wss://ws1-msg.chat.zalo.me/", 3], ["wss://ws1-msg.chat.zalo.me/", 1]]}})));
    assert_eq!(tim_socket(&c, &tab(), &hosts()), Ok("WS1".to_string()));
    let l = lenh_runtime(&c);
    assert_eq!(l[3].2["arguments"], json!([{"value": 2}]));
}

#[test]
fn khong_co_socket_bao_loi() {
    let c = ChromeGia::tab_zalo();
    c.co_socket_zalo("x");
    c.tra_loi_khi("Runtime.callFunctionOn", |p| p["functionDeclaration"].as_str().unwrap_or("").contains("readyState]"),
        Ok(json!({"result": {"value": []}})));
    assert_eq!(tim_socket(&c, &tab(), &hosts()), Err(LOI_KHONG_THAY_SOCKET.to_string()));
    assert_eq!(lenh_runtime(&c).len(), 3);
}

#[test]
fn gui_dua_base64_vao_send() {
    let c = ChromeGia::tab_zalo();
    c.co_socket_zalo("wss://ws1-msg.chat.zalo.me/");
    assert_eq!(gui(&c, &tab(), "WS1", &[1, 254, 1, 1, 123]), Ok(()));
    assert_eq!(c.cac_khung_gui(), vec![vec![1u8, 254, 1, 1, 123]]);
    let l = lenh_runtime(&c);
    assert_eq!(l[0].2["objectId"], "WS1");
    assert_eq!(l[0].2["returnByValue"], true);
    assert_eq!(l[0].0.as_deref(), Some("S-ZALO"));
}

#[test]
fn gui_loi_trong_tab_bao_loi() {
    let c = ChromeGia::tab_zalo();
    c.tra_loi("Runtime.callFunctionOn", Ok(json!({"exceptionDetails": {"exception": {"description": "Error: socket đóng"}}})));
    let e = gui(&c, &tab(), "WS1", &[1]).unwrap_err();
    assert!(e.contains("socket đóng"), "{e}");
}

#[test]
fn tha_giai_phong_nhom() {
    let c = ChromeGia::tab_zalo();
    tha(&c, &tab());
    let l = lenh_runtime(&c);
    assert_eq!(l[0].1, "Runtime.releaseObjectGroup");
    assert_eq!(l[0].2, json!({"objectGroup": "autozalo-ws"}));
}
