//! 10 hàm đọc nhóm A khớp zca-js @7d514b9: URL, method, body, tham số giải mã và kết quả bằng fixture `yeu_cau/`
//! (sinh bởi `cong-cu/autozalo/oracle/sinh_yeu_cau.mjs`, chạy hàm thật của zca-js); `getCookie` không trả giá trị
//! cookie; `getContext` che khoá; hàm chưa port trả `ChuaPort`; tham số sai không tạo lệnh CDP nào.
mod common;

use common::yeu_cau::{self, ngu_canh, tab};
use common::{ChromeGia, HeThongGia};
use productplanner::autozalo::danh_muc::danh_muc;
use productplanner::autozalo::ham::chung::LoiZalo;
use productplanner::autozalo::ham::{cac_ham_da_port, da_port, goi_ham, LoiGoi, MoiTruong};
use productplanner::autozalo::phien::NguCanh;
use serde_json::{json, Value};

const NHOM_A: [&str; 10] = [
    "getOwnId", "getContext", "getCookie", "fetchAccountInfo", "getUserInfo", "getAllFriends", "getAllGroups",
    "getGroupInfo", "getGroupMembersInfo", "lastOnline",
];
const NHOM_B: [&str; 10] = [
    "getSettings", "getStickers", "getStickersDetail", "getLabels", "getPinConversations", "getArchivedChatList",
    "getMute", "getUnreadMark", "getQuickMessageList", "getListBoard",
];
/// Hàm nhóm A có fixture yêu cầu/kết quả (getContext, getCookie kiểm riêng: zca-js trả đối tượng nội bộ).
const CO_FIXTURE: [&str; 8] = [
    "getOwnId", "fetchAccountInfo", "getUserInfo", "getAllFriends", "getAllGroups", "getGroupInfo",
    "getGroupMembersInfo", "lastOnline",
];

fn cac_ca() -> Vec<(String, Value)> {
    CO_FIXTURE.iter().flat_map(|ham| yeu_cau::cac_ca(ham).into_iter().map(|c| ((*ham).to_owned(), c))).collect()
}

#[test]
fn yeu_cau_khop_zca_js_nhom_a() {
    let nc = ngu_canh();
    let ca = cac_ca();
    assert_eq!(ca.len(), 13);
    for (ham, c) in ca {
        yeu_cau::kiem_yeu_cau(&ham, &c, &nc);
    }
}

#[test]
fn ket_qua_khop_zca_js_nhom_a() {
    let nc = ngu_canh();
    for (ham, c) in cac_ca() {
        yeu_cau::kiem_ket_qua(&ham, &c, &nc);
    }
}

#[test]
fn get_cookie_khong_co_value() {
    let nc = ngu_canh();
    let c = ChromeGia::tab_zalo();
    c.tra_loi("Network.getCookies", Ok(json!({"cookies": [
        {"name": "zpw_sek", "value": "BI_MAT_1", "domain": ".chat.zalo.me", "path": "/", "expires": 1893456000.5, "size": 40,
         "httpOnly": true, "secure": true, "session": false, "sameSite": "None", "priority": "Medium"},
        {"name": "zpsid", "value": "BI_MAT_2", "domain": ".zalo.me", "path": "/", "expires": -1, "size": 30,
         "httpOnly": true, "secure": true, "session": true}
    ]})));
    let he = HeThongGia::moi();
    let t = tab();
    let kq = goi_ham(&MoiTruong { kenh: &c, tab: &t, nc: &nc, he: &he, nghe: None }, "getCookie", &json!({})).unwrap();
    assert_eq!(kq, json!([
        {"name": "zpw_sek", "domain": ".chat.zalo.me", "expires": 1893456000.5},
        {"name": "zpsid", "domain": ".zalo.me", "expires": -1}
    ]));
    assert!(!kq.to_string().contains("BI_MAT"));
    assert_eq!(c.da_goi(), vec![(Some("S-ZALO".to_owned()), "Network.getCookies".to_owned(), json!({"urls": ["https://chat.zalo.me"]}))]);
    // Chrome lỗi → lỗi tab, không trả gì
    let c2 = ChromeGia::tab_zalo();
    c2.tra_loi("Network.getCookies", Err("CDP Network.getCookies: hỏng (-32000)".into()));
    let kq = goi_ham(&MoiTruong { kenh: &c2, tab: &t, nc: &nc, he: &he, nghe: None }, "getCookie", &json!({}));
    assert!(matches!(kq, Err(LoiGoi::Zalo(LoiZalo::Tab(_)))), "{kq:?}");
}

/// Chạy `ham` với tham số `dau_vao`, Chrome giả không trả fetch nào.
fn chay(ham: &str, dau_vao: &Value, nc: &NguCanh) -> (Result<Value, LoiGoi>, ChromeGia) {
    yeu_cau::chay(ham, &json!({"dau_vao": dau_vao, "yeu_cau": []}), nc)
}

#[test]
fn get_context_che_khoa() {
    let nc = ngu_canh();
    let (kq, chrome) = chay("getContext", &json!({}), &nc);
    let v = kq.unwrap();
    assert_eq!((v["zpw_enk"].clone(), v["imei"].clone()), (json!("<che>"), json!("<che>")));
    assert_eq!(v, json!({
        "uid": nc.uid, "imei": "<che>", "ua": nc.ua, "language": "vi", "api_type": 30, "api_version": 701,
        "zpw_enk": "<che>", "service_map": nc.service_map, "ws": nc.ws, "settings": nc.settings, "extra_ver": nc.extra_ver,
    }));
    let chu = v.to_string();
    assert!(!chu.contains(&nc.zpw_enk) && !chu.contains(&nc.imei));
    assert!(chrome.da_goi().is_empty());
    let (kq, chrome) = chay("getOwnId", &json!({}), &nc);
    assert_eq!(kq, Ok(json!(nc.uid)));
    assert!(chrome.da_goi().is_empty());
}

#[test]
fn ham_chua_port_tra_chua_port() {
    let nc = ngu_canh();
    let c = ChromeGia::tab_zalo();
    let he = HeThongGia::moi();
    let t = tab();
    let mt = MoiTruong { kenh: &c, tab: &t, nc: &nc, he: &he, nghe: None };
    let mut chua_port = 0;
    let da = cac_ham_da_port(); // P1: 20 hàm; P3 port dần phần còn lại
    for h in danh_muc()["ham"].as_array().unwrap() {
        let ten = h["ten"].as_str().unwrap();
        if NHOM_A.contains(&ten) || NHOM_B.contains(&ten) {
            assert!(da_port(ten), "{ten} phải đã port");
            continue;
        }
        if da.contains(&ten) || h["khoa"] == "chrome" {
            continue;
        }
        assert!(!da_port(ten), "{ten}");
        assert_eq!(goi_ham(&mt, ten, &json!({})), Err(LoiGoi::ChuaPort), "{ten}");
        chua_port += 1;
    }
    assert_eq!(chua_port, 171 - da.len() - 3);
    assert!(c.da_goi().is_empty(), "{:?}", c.da_goi());
    assert!(matches!(goi_ham(&mt, "khongCoHam", &json!({})), Err(LoiGoi::ThamSo(_))));
}

#[test]
fn tham_so_sai_khong_goi_zalo() {
    let nc = ngu_canh();
    for (ham, p) in [
        ("getUserInfo", json!({})),
        ("getUserInfo", json!({"userId": ""})),
        ("getUserInfo", json!({"userId": 8123456789012345678u64})),
        ("getUserInfo", json!({"userId": ["1", 2]})),
        ("getGroupInfo", json!({})),
        ("getGroupInfo", json!({"groupId": null})),
        ("getGroupMembersInfo", json!({})),
        ("getGroupMembersInfo", json!({"memberId": {"a": 1}})),
        ("lastOnline", json!({})),
        ("lastOnline", json!({"uid": 5})),
    ] {
        let (kq, chrome) = chay(ham, &p, &nc);
        assert!(matches!(kq, Err(LoiGoi::ThamSo(_))), "{ham} {p}: {kq:?}");
        assert!(chrome.da_goi().is_empty(), "{ham} {p}: {:?}", chrome.da_goi());
    }
}
