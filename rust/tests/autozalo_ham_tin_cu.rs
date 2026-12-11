//! P5 Task 6: `requestOldMessages` (cmd 510/511) và `requestOldReactions` (610/611): gửi một khung xin tin cũ lên
//! WebSocket của tab, kết quả là `data` của câu trả lời.
mod common;

use common::nghe_ws_gia::NgheWsGia;
use common::yeu_cau::{ngu_canh, tab};
use common::{ChromeGia, HeThongGia};
use productplanner::autozalo::ham::chung::LoiZalo;
use productplanner::autozalo::ham::{goi_ham, LoiGoi, MoiTruong, LOI_KHONG_CO_KENH_WS};
use productplanner::autozalo::kenh_ws::YeuCauWs;
use serde_json::{json, Value};

const MOC: &str = "7161991069879535951";

fn goi(ten: &str, p: &Value, nghe: Option<&NgheWsGia>) -> Result<Value, LoiGoi> {
    let (c, t, nc, he) = (ChromeGia::moi(), tab(), ngu_canh(), HeThongGia::moi());
    let mt = MoiTruong { kenh: &c, tab: &t, nc: &nc, he: &he, nghe: nghe.map(|n| n as &dyn productplanner::autozalo::ham::BoNgheHam) };
    goi_ham(&mt, ten, p)
}

fn tra_ok(n: &NgheWsGia, data: Value) {
    n.tra_ws(Ok(json!({"error_code": 0, "error_message": "", "data": data})));
}

#[test]
fn tin_cu_ca_nhan_gui_510() {
    let n = NgheWsGia::moi();
    tra_ok(&n, json!({"msgs": [1]}));
    let kq = goi("requestOldMessages", &json!({"threadType": 0, "lastMsgId": MOC}), Some(&n)).unwrap();
    assert_eq!(n.da_gui(), vec![YeuCauWs::tin_cu(510, Some(MOC))]);
    assert_eq!(kq, json!({"msgs": [1]}));
}

#[test]
fn tin_cu_nhom_gui_511() {
    let n = NgheWsGia::moi();
    tra_ok(&n, json!({}));
    goi("requestOldMessages", &json!({"threadType": 1, "lastMsgId": MOC}), Some(&n)).unwrap();
    assert_eq!(n.da_gui(), vec![YeuCauWs::tin_cu(511, Some(MOC))]);
}

#[test]
fn bay_to_cu_gui_610_611() {
    let n = NgheWsGia::moi();
    tra_ok(&n, json!({"a": 1}));
    tra_ok(&n, json!({"b": 2}));
    let a = goi("requestOldReactions", &json!({"threadType": 0, "lastMsgId": MOC}), Some(&n)).unwrap();
    let b = goi("requestOldReactions", &json!({"threadType": 1, "lastMsgId": MOC}), Some(&n)).unwrap();
    assert_eq!(n.da_gui(), vec![YeuCauWs::tin_cu(610, Some(MOC)), YeuCauWs::tin_cu(611, Some(MOC))]);
    assert_eq!((a, b), (json!({"a": 1}), json!({"b": 2})));
}

#[test]
fn thieu_last_msg_id_gui_null() {
    let n = NgheWsGia::moi();
    tra_ok(&n, json!({}));
    tra_ok(&n, json!({}));
    goi("requestOldMessages", &json!({"threadType": 0}), Some(&n)).unwrap();
    goi("requestOldMessages", &json!({"threadType": 0, "lastMsgId": null}), Some(&n)).unwrap();
    assert_eq!(n.da_gui(), vec![YeuCauWs::tin_cu(510, None), YeuCauWs::tin_cu(510, None)]);
    assert_eq!(n.da_gui()[0].data["lastId"], Value::Null);
    let loi = goi("requestOldMessages", &json!({"threadType": 0, "lastMsgId": 5}), Some(&n));
    assert!(matches!(loi, Err(LoiGoi::ThamSo(_))), "{loi:?}");
    assert_eq!(n.da_gui().len(), 2);
}

#[test]
fn khong_co_kenh_ws_bao_loi() {
    let loi = goi("requestOldMessages", &json!({"threadType": 0}), None);
    assert_eq!(loi, Err(LoiGoi::Zalo(LoiZalo::Tab(LOI_KHONG_CO_KENH_WS.to_owned()))));
    // Lỗi gửi của bộ nghe → Tab(e).
    let n = NgheWsGia::moi();
    n.tra_ws(Err("đứt".to_owned()));
    let loi = goi("requestOldReactions", &json!({"threadType": 1}), Some(&n));
    assert_eq!(loi, Err(LoiGoi::Zalo(LoiZalo::Tab("đứt".to_owned()))));
}

#[test]
fn zalo_tra_ma_loi() {
    let n = NgheWsGia::moi();
    n.tra_ws(Ok(json!({"error_code": 114, "error_message": "x"})));
    let loi = goi("requestOldMessages", &json!({"threadType": 0}), Some(&n));
    assert_eq!(loi, Err(LoiGoi::Zalo(LoiZalo::Zalo { ma: 114, thong_bao: "x".to_owned() })));
}

#[test]
fn thread_type_sai() {
    let n = NgheWsGia::moi();
    let loi = goi("requestOldMessages", &json!({"threadType": 2}), Some(&n));
    assert!(matches!(loi, Err(LoiGoi::ThamSo(_))), "{loi:?}");
    assert!(n.da_gui().is_empty());
}
