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
        let mong = base64::engine::general_purpose::STANDARD.decode(ca["khung_b64"].as_str().unwrap()).unwrap();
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
        r#"{"first":true,"lastId":"12","preIds":[],"req_id":"az_7"}"#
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
