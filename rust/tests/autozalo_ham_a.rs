//! 10 hàm đọc nhóm A khớp zca-js @7d514b9: URL, method, body, tham số giải mã và kết quả bằng fixture `yeu_cau/`
//! (sinh bởi `cong-cu/autozalo/oracle/sinh_yeu_cau.mjs`, chạy hàm thật của zca-js); `getCookie` không trả giá trị
//! cookie; `getContext` che khoá; hàm chưa port trả `ChuaPort`; tham số sai không tạo lệnh CDP nào.
mod common;

use std::path::PathBuf;
use std::time::Duration;

use common::{ChromeGia, HeThongGia};
use productplanner::autozalo::chrome::TabZalo;
use productplanner::autozalo::danh_muc::danh_muc;
use productplanner::autozalo::ham::chung::LoiZalo;
use productplanner::autozalo::ham::{da_port, goi_ham, LoiGoi, MoiTruong};
use productplanner::autozalo::mahoa::{giai_aes, so_lon_thanh_chuoi};
use productplanner::autozalo::phien::NguCanh;
use productplanner::autozalo::vanchuyen::{bieu_thuc_fetch, YeuCauHttp};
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

fn doc(ten: &str) -> Value {
    let p = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join(format!("tests/fixtures/autozalo/yeu_cau/{ten}.json"));
    serde_json::from_str(&std::fs::read_to_string(&p).unwrap_or_else(|e| panic!("{}: {e}", p.display()))).unwrap()
}

fn chuoi(v: &Value) -> String {
    v.as_str().unwrap().to_owned()
}

fn ngu_canh() -> NguCanh {
    let v = doc("ngu_canh");
    NguCanh {
        imei: chuoi(&v["imei"]),
        ua: chuoi(&v["ua"]),
        language: chuoi(&v["language"]),
        api_type: v["api_type"].as_i64().unwrap(),
        api_version: v["api_version"].as_i64().unwrap(),
        zpw_enk: chuoi(&v["zpw_enk"]),
        uid: chuoi(&v["uid"]),
        service_map: v["service_map"].clone(),
        ws: v["ws"].as_array().unwrap().iter().map(chuoi).collect(),
        settings: v["settings"].clone(),
        extra_ver: v["extra_ver"].clone(),
    }
}

fn tab() -> TabZalo {
    TabZalo { target_id: "T-ZALO".into(), phien: "S-ZALO".into() }
}

/// Chạy `ham` với Chrome giả (fetch trả `phan_hoi` nếu có): (kết quả, Chrome giả để xem lệnh đã gọi).
fn chay(ham: &str, dau_vao: &Value, phan_hoi: &Value, nc: &NguCanh) -> (Result<Value, LoiGoi>, ChromeGia) {
    let c = ChromeGia::tab_zalo();
    if !phan_hoi.is_null() {
        c.tra_fetch(phan_hoi["status"].as_u64().unwrap() as u16, phan_hoi["text"].as_str().unwrap());
    }
    let he = HeThongGia::moi();
    let t = tab();
    let mt = MoiTruong { kenh: &c, tab: &t, nc, he: &he };
    (goi_ham(&mt, ham, dau_vao), c)
}

/// (url, method, body) đọc lại từ biểu thức `fetch` đã chạy trong tab.
fn yeu_cau_tu(bt: &str) -> (String, String, Option<String>) {
    let lay = |sau: &str| -> Value {
        let i = bt.find(sau).unwrap_or_else(|| panic!("thiếu {sau:?} trong {bt}")) + sau.len();
        serde_json::Deserializer::from_str(&bt[i..]).into_iter::<Value>().next().unwrap().unwrap()
    };
    let i = bt.find("const body = ").unwrap() + "const body = ".len();
    let body: Value = serde_json::from_str(&bt[i..i + bt[i..].find(";\n").unwrap()]).unwrap();
    (chuoi(&lay("fetch(")), chuoi(&lay("method: ")), body.as_str().map(str::to_owned))
}

fn giai_form(s: &str) -> String {
    let b = s.as_bytes();
    let mut ra = Vec::new();
    let mut i = 0;
    while i < b.len() {
        match b[i] {
            b'+' => ra.push(b' '),
            b'%' => {
                ra.push(u8::from_str_radix(&s[i + 1..i + 3], 16).unwrap());
                i += 2;
            }
            x => ra.push(x),
        }
        i += 1;
    }
    String::from_utf8(ra).unwrap()
}

/// Tham số `params` (đã mã hoá) trong truy vấn URL hoặc body form.
fn params_ma_hoa(url: &str, body: Option<&str>) -> Option<String> {
    let truy_van = match body {
        Some(b) => b,
        None => url.split_once('?')?.1,
    };
    truy_van.split('&').find_map(|c| c.strip_prefix("params=")).map(giai_form)
}

fn cac_ca() -> Vec<(String, Value)> {
    CO_FIXTURE
        .iter()
        .flat_map(|ham| {
            let f = doc(ham);
            assert_eq!(f["ham"], *ham);
            f["ca"].as_array().unwrap().iter().map(|c| ((*ham).to_owned(), c.clone())).collect::<Vec<_>>()
        })
        .collect()
}

#[test]
fn yeu_cau_khop_zca_js_nhom_a() {
    let nc = ngu_canh();
    let ca = cac_ca();
    assert_eq!(ca.len(), 13);
    for (ham, c) in ca {
        let (_, chrome) = chay(&ham, &c["dau_vao"], &c["phan_hoi"], &nc);
        let fetch = chrome.cac_fetch();
        if c["url"].is_null() {
            assert!(chrome.da_goi().is_empty(), "{ham}: không gọi Zalo nên không lệnh CDP nào: {:?}", chrome.da_goi());
            continue;
        }
        assert_eq!(fetch.len(), 1, "{ham} {}: đúng một yêu cầu", c["dau_vao"]);
        let (url, method, body) = yeu_cau_tu(&fetch[0]);
        let tham_so = params_ma_hoa(&url, body.as_deref()).map(|p| giai_aes(&nc.zpw_enk, &p).expect("giải mã params"));
        assert_eq!(tham_so.as_deref(), c["tham_so_giai_ma"].as_str(), "{ham} {}: tham số giải mã", c["dau_vao"]);
        assert_eq!((url.as_str(), method.as_str(), body.as_deref()), (
            c["url"].as_str().unwrap(), c["method"].as_str().unwrap(), c["body"].as_str()), "{ham} {}", c["dau_vao"]);
        let method: &'static str = if method == "GET" { "GET" } else { "POST" };
        let mong_doi = bieu_thuc_fetch(&YeuCauHttp { url, method, body }, Duration::from_secs(30));
        assert_eq!(fetch[0], mong_doi, "{ham}");
    }
}

#[test]
fn ket_qua_khop_zca_js_nhom_a() {
    let nc = ngu_canh();
    for (ham, c) in cac_ca() {
        let (kq, _) = chay(&ham, &c["dau_vao"], &c["phan_hoi"], &nc);
        if let Some(loi) = c.get("loi_mong_doi") {
            let mong_doi = LoiZalo::Zalo { ma: loi["ma"].as_i64().unwrap(), thong_bao: chuoi(&loi["thong_bao"]) };
            assert_eq!(kq, Err(LoiGoi::Zalo(mong_doi)), "{ham} {}", c["dau_vao"]);
            continue;
        }
        let mut v = kq.unwrap_or_else(|e| panic!("{ham} {}: {e:?}", c["dau_vao"]));
        so_lon_thanh_chuoi(&mut v);
        assert_eq!(v, c["ket_qua_mong_doi"], "{ham} {}", c["dau_vao"]);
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
    let kq = goi_ham(&MoiTruong { kenh: &c, tab: &t, nc: &nc, he: &he }, "getCookie", &json!({})).unwrap();
    assert_eq!(kq, json!([
        {"name": "zpw_sek", "domain": ".chat.zalo.me", "expires": 1893456000.5},
        {"name": "zpsid", "domain": ".zalo.me", "expires": -1}
    ]));
    assert!(!kq.to_string().contains("BI_MAT"));
    assert_eq!(c.da_goi(), vec![(Some("S-ZALO".to_owned()), "Network.getCookies".to_owned(), json!({"urls": ["https://chat.zalo.me"]}))]);
    // Chrome lỗi → lỗi tab, không trả gì
    let c2 = ChromeGia::tab_zalo();
    c2.tra_loi("Network.getCookies", Err("CDP Network.getCookies: hỏng (-32000)".into()));
    let kq = goi_ham(&MoiTruong { kenh: &c2, tab: &t, nc: &nc, he: &he }, "getCookie", &json!({}));
    assert!(matches!(kq, Err(LoiGoi::Zalo(LoiZalo::Tab(_)))), "{kq:?}");
}

#[test]
fn get_context_che_khoa() {
    let nc = ngu_canh();
    let (kq, chrome) = chay("getContext", &json!({}), &Value::Null, &nc);
    let v = kq.unwrap();
    assert_eq!((v["zpw_enk"].clone(), v["imei"].clone()), (json!("<che>"), json!("<che>")));
    assert_eq!(v, json!({
        "uid": nc.uid, "imei": "<che>", "ua": nc.ua, "language": "vi", "api_type": 30, "api_version": 701,
        "zpw_enk": "<che>", "service_map": nc.service_map, "ws": nc.ws, "settings": nc.settings, "extra_ver": nc.extra_ver,
    }));
    let chu = v.to_string();
    assert!(!chu.contains(&nc.zpw_enk) && !chu.contains(&nc.imei));
    assert!(chrome.da_goi().is_empty());
    let (kq, chrome) = chay("getOwnId", &json!({}), &Value::Null, &nc);
    assert_eq!(kq, Ok(json!(nc.uid)));
    assert!(chrome.da_goi().is_empty());
}

#[test]
fn ham_chua_port_tra_chua_port() {
    let nc = ngu_canh();
    let c = ChromeGia::tab_zalo();
    let he = HeThongGia::moi();
    let t = tab();
    let mt = MoiTruong { kenh: &c, tab: &t, nc: &nc, he: &he };
    let mut chua_port = 0;
    for h in danh_muc()["ham"].as_array().unwrap() {
        let ten = h["ten"].as_str().unwrap();
        if NHOM_A.contains(&ten) {
            assert!(da_port(ten), "{ten} phải đã port");
            continue;
        }
        if NHOM_B.contains(&ten) || h["khoa"] == "chrome" {
            continue;
        }
        assert!(!da_port(ten), "{ten}");
        assert_eq!(goi_ham(&mt, ten, &json!({})), Err(LoiGoi::ChuaPort), "{ten}");
        chua_port += 1;
    }
    assert_eq!(chua_port, 174 - 20 - 3);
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
        let (kq, chrome) = chay(ham, &p, &Value::Null, &nc);
        assert!(matches!(kq, Err(LoiGoi::ThamSo(_))), "{ham} {p}: {kq:?}");
        assert!(chrome.da_goi().is_empty(), "{ham} {p}: {:?}", chrome.da_goi());
    }
}
