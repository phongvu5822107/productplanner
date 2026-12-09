//! Gọi HTTP qua isolated world của tab (autozalo::vanchuyen), ngữ cảnh phiên (autozalo::phien), khuôn gọi API
//! (autozalo::ham::chung) và bộ điều phối (autozalo::ham). Ngữ cảnh đối chiếu bằng `Zalo.login` thật của zca-js
//! chạy với fetch giả (`vector_mahoa.json` → `ngu_canh`): Rust phải gửi đúng các URL zca-js đã gửi.
mod common;

use std::sync::atomic::{AtomicUsize, Ordering};
use std::time::Duration;

use base64::Engine;
use common::{ChromeGia, HeThongGia};
use productplanner::autozalo::chrome::TabZalo;
use productplanner::autozalo::ham::chung::{dich_vu, goi_ma_hoa, ma_hoa_form, tao_url, LoiZalo};
use productplanner::autozalo::ham::{da_port, goi_ham, LoiGoi, MoiTruong};
use productplanner::autozalo::mahoa::{giai_aes, giai_phan_hoi, ma_hoa_aes, so_lon_thanh_chuoi, MaHoaThamSo};
use productplanner::autozalo::phien::{doc_phien_ban_api, dung_ngu_canh, NguCanh};
use productplanner::autozalo::vanchuyen::{
    bat_vuot_cors, bieu_thuc_fetch, goi_http, YeuCauHttp, LOI_TAB_DANG_TAI, LOI_TRANG_LOI_MANG,
};
use serde_json::{json, Value};

const BA_MUOI_GIAY: Duration = Duration::from_secs(30);

fn vector() -> Value {
    serde_json::from_str(include_str!("fixtures/autozalo/vector_mahoa.json")).unwrap()
}

fn tab() -> TabZalo {
    TabZalo { target_id: "T-ZALO".into(), phien: "S-ZALO".into() }
}

fn bieu_thuc(p: &Value) -> &str {
    p["expression"].as_str().unwrap_or("")
}

/// Tab ở chat.zalo.me, frame chính F1, isolated world id 5.
fn chrome_zalo() -> ChromeGia {
    let c = ChromeGia::moi();
    c.tra_loi("Target.getTargetInfo", Ok(json!({"targetInfo": {"targetId": "T-ZALO", "type": "page", "url": "https://chat.zalo.me/"}})));
    c.tra_loi("Page.getFrameTree", Ok(json!({"frameTree": {"frame": {"id": "F1", "url": "https://chat.zalo.me/"}}})));
    c.tra_loi("Page.createIsolatedWorld", Ok(json!({"executionContextId": 5})));
    c
}

fn ket_qua_fetch(status: u16, text: &str) -> Value {
    json!({"result": {"type": "object", "value": {"status": status, "text": text}}})
}

/// Mọi `Runtime.evaluate` có `fetch(<url>` trả `status`/`text`.
fn tra_fetch(c: &ChromeGia, url: &str, status: u16, text: &str) {
    let can = format!("fetch({}", serde_json::to_string(url).unwrap());
    c.tra_loi_khi("Runtime.evaluate", move |p| bieu_thuc(p).contains(&can), Ok(ket_qua_fetch(status, text)));
}

fn cac_fetch(c: &ChromeGia) -> Vec<String> {
    c.da_goi()
        .into_iter()
        .filter(|(_, m, p)| m == "Runtime.evaluate" && bieu_thuc(p).contains("fetch("))
        .map(|(_, _, p)| bieu_thuc(&p).to_owned())
        .collect()
}

fn vi_tri(c: &ChromeGia, method: &str) -> Vec<usize> {
    c.da_goi().iter().enumerate().filter(|(_, (_, m, _))| m == method).map(|(i, _)| i).collect()
}

fn nc_gia() -> NguCanh {
    NguCanh {
        imei: "f1e2d3c4-b5a6-4789-9abc-def012345678-0123456789abcdef0123456789abcdef".into(),
        ua: "UA".into(),
        language: "vi".into(),
        api_type: 30,
        api_version: 701,
        zpw_enk: base64::engine::general_purpose::STANDARD.encode((0u8..32).map(|i| i * 5 + 1).collect::<Vec<_>>()),
        uid: "8123456789012345678".into(),
        service_map: json!({"alias": ["https://tt-alias-wpa.chat.zalo.me"], "group": ["https://tt-group-wpa.chat.zalo.me"]}),
        ws: vec!["wss://ws1-msg.chat.zalo.me".into()],
        settings: json!({}),
        extra_ver: json!({}),
    }
}

/// application/x-www-form-urlencoded → giá trị của `ten`.
fn tham_so_form(chuoi: &str, ten: &str) -> String {
    let cap = chuoi.split('&').find_map(|c| c.strip_prefix(&format!("{ten}="))).unwrap();
    let byte = cap.replace('+', " ").into_bytes();
    let mut ra = Vec::new();
    let mut i = 0;
    while i < byte.len() {
        if byte[i] == b'%' {
            ra.push(u8::from_str_radix(std::str::from_utf8(&byte[i + 1..i + 3]).unwrap(), 16).unwrap());
            i += 3;
        } else {
            ra.push(byte[i]);
            i += 1;
        }
    }
    String::from_utf8(ra).unwrap()
}

fn nap_ngu_canh(c: &ChromeGia, v: &Value) {
    let nc = &v["ngu_canh"];
    c.tra_loi_khi(
        "Runtime.evaluate",
        |p| bieu_thuc(p).contains("z_uuid"),
        Ok(json!({"result": {"type": "object", "value": {"z_uuid": nc["imei"], "sh_z_uuid": null, "ua": nc["ua"]}}})),
    );
    c.tra_loi(
        "Page.getResourceTree",
        Ok(json!({"frameTree": {"frame": {"id": "F1", "url": "https://chat.zalo.me/"}, "resources": [
            {"url": nc["url_main"], "type": "Script", "mimeType": "application/javascript"},
            {"url": "https://chat.zalo.me/favicon.ico", "type": "Image", "mimeType": "image/x-icon"},
            {"url": nc["url_bundle"], "type": "Script", "mimeType": "application/javascript"}]}})),
    );
    let html = nc["html"].clone();
    c.tra_loi_khi("Page.getResourceContent", |p| p["url"] == "https://chat.zalo.me/", Ok(json!({"content": html, "base64Encoded": false})));
    let url_bundle = nc["url_bundle"].clone();
    let bundle = base64::engine::general_purpose::STANDARD.encode(nc["bundle"].as_str().unwrap());
    c.tra_loi_khi("Page.getResourceContent", move |p| p["url"] == url_bundle, Ok(json!({"content": bundle, "base64Encoded": true})));
    let url_main = nc["url_main"].clone();
    c.tra_loi_khi("Page.getResourceContent", move |p| p["url"] == url_main, Ok(json!({"content": "console.log(1)", "base64Encoded": false})));
}

fn chuan(mut v: Value) -> Value {
    so_lon_thanh_chuoi(&mut v);
    v
}

#[test]
fn dung_ngu_canh_dung_thu_tu_va_chu_ky() {
    let v = vector();
    let vnc = &v["ngu_canh"];
    let c = chrome_zalo();
    nap_ngu_canh(&c, &v);
    let yeu_cau = vnc["yeu_cau"].as_array().unwrap();
    for y in yeu_cau {
        tra_fetch(&c, y["url"].as_str().unwrap(), 200, y["phan_hoi"]["text"].as_str().unwrap());
    }
    let he = HeThongGia::moi();
    he.dat_epoch_ms(vnc["epoch"].as_i64().unwrap());
    he.dat_ngau_nhien(vnc["zcid_ext"].as_str().unwrap());

    let nc = dung_ngu_canh(&c, &tab(), &he).unwrap();
    let m = &vnc["mong_doi"];
    assert_eq!(nc.imei, vnc["imei"].as_str().unwrap());
    assert_eq!(nc.ua, vnc["ua"].as_str().unwrap());
    assert_eq!(nc.language, "vi");
    assert_eq!((nc.api_type, nc.api_version), (m["api_type"].as_i64().unwrap(), m["api_version"].as_i64().unwrap()));
    assert_eq!((nc.api_type, nc.api_version), (30, 701));
    assert_eq!(nc.zpw_enk, m["zpw_enk"].as_str().unwrap());
    assert_eq!(nc.uid, m["uid"].as_str().unwrap());
    assert_eq!(chuan(nc.service_map.clone()), m["service_map"]);
    assert_eq!(json!(nc.ws), m["ws"]);
    assert_eq!(chuan(nc.settings.clone()), m["settings"]); // đọc từ khoá `setttings`
    assert!(nc.settings["features"]["dr_config"].is_object());
    assert_eq!(chuan(nc.extra_ver.clone()), m["extra_ver"]);

    // đúng thứ tự, đúng từng URL zca-js đã gửi (signkey, params mã hoá, thứ tự tham số)
    let fetch = cac_fetch(&c);
    assert_eq!(fetch.len(), 3, "{fetch:#?}");
    for (f, y) in fetch.iter().zip(yeu_cau) {
        let url = y["url"].as_str().unwrap();
        assert_eq!(f, &bieu_thuc_fetch(&YeuCauHttp { url: url.into(), method: "GET", body: None }, BA_MUOI_GIAY));
    }
    let url = |i: usize| yeu_cau[i]["url"].as_str().unwrap();
    assert!(url(0).contains("/getServerInfo?") && url(0).contains("&sp_mtn=-1&bkt=-1&signkey=") && !url(0).contains("floatMenuPos"));
    assert!(url(1).contains("/getLoginInfo?") && url(1).contains("&nretry=0&zpw_ver=701&zpw_type=30"));
    assert!(url(2).contains("&sp_mtn=1&bkt=42&floatMenuPos=null&signkey="));
    // dữ liệu đăng nhập: giải bằng khoá suy từ zcid_ext cố định
    let pe = MaHoaThamSo::moi(30, vnc["imei"].as_str().unwrap(), vnc["epoch"].as_i64().unwrap(), vnc["zcid_ext"].as_str().unwrap()).unwrap();
    let du_lieu = giai_phan_hoi(&pe.khoa, &tham_so_form(url(1).split_once('?').unwrap().1, "params")).unwrap();
    assert_eq!(du_lieu, json!({"computer_name": "Web", "imei": vnc["imei"], "language": "vi", "ts": vnc["epoch"]}));
    assert_eq!(du_lieu.to_string(), format!(r#"{{"computer_name":"Web","imei":{},"language":"vi","ts":{}}}"#, vnc["imei"], vnc["epoch"]));
}

#[test]
fn server_info_truoc_phien_hong_thi_dung_mac_dinh() {
    let v = vector();
    let vnc = &v["ngu_canh"];
    let c = chrome_zalo();
    nap_ngu_canh(&c, &v);
    let yeu_cau = vnc["yeu_cau"].as_array().unwrap();
    let sau = yeu_cau[2]["phan_hoi"]["text"].as_str().unwrap().to_owned();
    c.tra_loi_khi("Runtime.evaluate", |p| bieu_thuc(p).contains("getServerInfo?"), Ok(ket_qua_fetch(500, "loi")));
    c.tra_loi_khi("Runtime.evaluate", |p| bieu_thuc(p).contains("floatMenuPos=null"), Ok(ket_qua_fetch(200, &sau)));
    tra_fetch(&c, yeu_cau[1]["url"].as_str().unwrap(), 200, yeu_cau[1]["phan_hoi"]["text"].as_str().unwrap());
    let he = HeThongGia::moi();
    he.dat_epoch_ms(vnc["epoch"].as_i64().unwrap());
    he.dat_ngau_nhien(vnc["zcid_ext"].as_str().unwrap());
    let nc = dung_ngu_canh(&c, &tab(), &he).unwrap();
    assert_eq!(nc.zpw_enk, vnc["mong_doi"]["zpw_enk"].as_str().unwrap());
    let fetch = cac_fetch(&c);
    assert_eq!(fetch.len(), 3);
    assert!(fetch[2].contains("&sp_mtn=-1&bkt=-1&floatMenuPos=null&signkey="), "{}", fetch[2]);
}

#[test]
fn dang_nhap_hong_bao_loi_ro() {
    let v = vector();
    let vnc = &v["ngu_canh"];
    let c = chrome_zalo();
    nap_ngu_canh(&c, &v);
    let yeu_cau = vnc["yeu_cau"].as_array().unwrap();
    tra_fetch(&c, yeu_cau[0]["url"].as_str().unwrap(), 200, yeu_cau[0]["phan_hoi"]["text"].as_str().unwrap());
    c.tra_loi_khi("Runtime.evaluate", |p| bieu_thuc(p).contains("getLoginInfo?"),
                  Ok(ket_qua_fetch(200, r#"{"error_code":-1,"error_message":"Phiên hết hạn","data":null}"#)));
    let he = HeThongGia::moi();
    let e = dung_ngu_canh(&c, &tab(), &he).unwrap_err();
    assert!(e.contains("Đăng nhập thất bại") && e.contains("Phiên hết hạn"), "{e}");
}

#[test]
fn api_version_doc_tu_bundle() {
    let v = vector();
    for ca in v["bundle"].as_array().unwrap() {
        let c = chrome_zalo();
        let ub = ca["url_bundle"].clone();
        c.tra_loi(
            "Page.getResourceTree",
            Ok(json!({"frameTree": {"frame": {"id": "F1", "url": "https://chat.zalo.me/"}, "resources": [
                {"url": "https://zalo-chat-static.zadn.vn/v1/main.0123abcd.js", "type": "Script"},
                {"url": "https://cdn.khac.example/default-embed-render.0a.js", "type": "Script"},
                {"url": ub, "type": "Script"}]}})),
        );
        let html = ca["html"].clone();
        c.tra_loi_khi("Page.getResourceContent", |p| p["url"] == "https://chat.zalo.me/", Ok(json!({"content": html, "base64Encoded": false})));
        let script = ca["script"].clone();
        c.tra_loi_khi("Page.getResourceContent", move |p| p["url"] == ub, Ok(json!({"content": script, "base64Encoded": false})));
        c.tra_loi("Page.getResourceContent", Ok(json!({"content": "console.log(\"main\")", "base64Encoded": false})));
        let mong_doi = match ca["mong_doi"].as_array() {
            Some(a) => (a[0].as_i64().unwrap(), a[1].as_i64().unwrap()),
            None => (30, 695),
        };
        assert_eq!(doc_phien_ban_api(&c, &tab()), mong_doi, "{}", ca["script"]);
        // không đọc bundle ngoài zalo-chat-static.*
        assert!(c.da_goi().iter().all(|(_, _, p)| p["url"] != "https://cdn.khac.example/default-embed-render.0a.js"));
    }
    // không có bundle nào → mặc định 30/695
    let c = chrome_zalo();
    c.tra_loi("Page.getResourceTree", Ok(json!({"frameTree": {"frame": {"id": "F1", "url": "https://chat.zalo.me/"}, "resources": []}})));
    assert_eq!(doc_phien_ban_api(&c, &tab()), (30, 695));
    let c = chrome_zalo();
    c.tra_loi("Page.getResourceTree", Err("Agent is not enabled.".into()));
    assert_eq!(doc_phien_ban_api(&c, &tab()), (30, 695));
}

fn yc_get(url: &str) -> YeuCauHttp {
    YeuCauHttp { url: url.into(), method: "GET", body: None }
}

#[test]
fn goi_http_chan_khi_tab_ve_id_zalo() {
    let c = ChromeGia::moi();
    c.tra_loi("Target.getTargetInfo", Ok(json!({"targetInfo": {"targetId": "T-ZALO", "type": "page",
        "url": "https://id.zalo.me/account?continue=https%3A%2F%2Fchat.zalo.me%2F"}})));
    let e = goi_http(&c, &tab(), &yc_get("https://tt-group-wpa.chat.zalo.me/api/x"), BA_MUOI_GIAY).unwrap_err();
    assert_eq!(e, "Tab Zalo không còn ở chat.zalo.me");
    assert!(c.da_goi().iter().all(|(_, m, p)| m != "Runtime.evaluate" || !bieu_thuc(p).contains("fetch")));

    // trang đổi origin giữa lần kiểm URL và lúc chạy: biểu thức tự kiểm, không fetch
    let c = chrome_zalo();
    c.tra_loi("Runtime.evaluate", Ok(json!({"result": {"type": "object", "value": {"loi_origin": "https://id.zalo.me"}}})));
    assert_eq!(goi_http(&c, &tab(), &yc_get("https://x/api"), BA_MUOI_GIAY).unwrap_err(), "Tab Zalo không còn ở chat.zalo.me");

    let c = ChromeGia::moi();
    c.tra_loi("Target.getTargetInfo", Err("No target with given id found (-32602)".into()));
    assert_eq!(goi_http(&c, &tab(), &yc_get("https://x/api"), BA_MUOI_GIAY).unwrap_err(), "Tab Zalo đã đóng");
}

#[test]
fn bieu_thuc_fetch_kiem_origin_va_timeout() {
    let c = chrome_zalo();
    c.tra_loi("Runtime.evaluate", Ok(ket_qua_fetch(200, "{\"error_code\":0}")));
    let yc = YeuCauHttp { url: "https://tt-group-wpa.chat.zalo.me/api/group/getmg-v2?zpw_ver=701&zpw_type=30".into(),
                          method: "POST", body: Some("params=AB%2B%2F%3D".into()) };
    let ph = goi_http(&c, &tab(), &yc, BA_MUOI_GIAY).unwrap();
    assert_eq!((ph.status, ph.text.as_str()), (200, "{\"error_code\":0}"));
    let (phien, _, p) = c.da_goi().into_iter().rfind(|(_, m, _)| m == "Runtime.evaluate").unwrap();
    assert_eq!(phien.as_deref(), Some("S-ZALO"));
    assert_eq!((p["contextId"].clone(), p["awaitPromise"].clone(), p["returnByValue"].clone()), (json!(5), json!(true), json!(true)));
    let bt = bieu_thuc(&p);
    assert_eq!(bt, bieu_thuc_fetch(&yc, BA_MUOI_GIAY));
    for can in [
        r#"location.origin !== "https://chat.zalo.me""#,
        "AbortSignal.timeout(30000)",
        r#"credentials: "include""#,
        r#""content-type": "application/x-www-form-urlencoded""#,
        r#"fetch("https://tt-group-wpa.chat.zalo.me/api/group/getmg-v2?zpw_ver=701&zpw_type=30""#,
        r#"method: "POST""#,
        r#""params=AB%2B%2F%3D""#,
    ] {
        assert!(bt.contains(can), "thiếu {can}\n{bt}");
    }
    assert!(bt.find("location.origin").unwrap() < bt.find("fetch(").unwrap());
    // GET không có body, không đặt content-type
    let bt_get = bieu_thuc_fetch(&yc_get("https://x/api"), Duration::from_secs(12));
    assert!(bt_get.contains("AbortSignal.timeout(12000)") && bt_get.contains("const body = null;"), "{bt_get}");
}

#[test]
fn fetch_nem_loi_bao_ro() {
    let c = chrome_zalo();
    c.tra_loi("Runtime.evaluate", Ok(json!({"result": {"type": "object", "subtype": "error"},
        "exceptionDetails": {"text": "Uncaught (in promise)", "exception": {"description": "TimeoutError: signal timed out\n    at <anonymous>:3:9"}}})));
    let e = goi_http(&c, &tab(), &yc_get("https://x/api"), BA_MUOI_GIAY).unwrap_err();
    assert!(e.contains("TimeoutError: signal timed out") && !e.contains("<anonymous>"), "{e}");
}

#[test]
fn goi_http_danh_thuc_tab_truoc() {
    let c = chrome_zalo();
    c.tra_loi("Runtime.evaluate", Ok(ket_qua_fetch(200, "")));
    goi_http(&c, &tab(), &yc_get("https://x/api"), BA_MUOI_GIAY).unwrap();
    let thuc = vi_tri(&c, "Page.setWebLifecycleState");
    let chay = vi_tri(&c, "Runtime.evaluate");
    let url = vi_tri(&c, "Target.getTargetInfo");
    assert_eq!((thuc.len(), chay.len()), (1, 1));
    assert!(url[0] < thuc[0] && thuc[0] < chay[0], "kiểm URL → đánh thức → chạy: {:?}", c.da_goi());
}

#[test]
fn tao_lai_isolated_world_khi_mat_context() {
    let c = ChromeGia::moi();
    c.tra_loi("Target.getTargetInfo", Ok(json!({"targetInfo": {"targetId": "T-ZALO", "type": "page", "url": "https://chat.zalo.me/"}})));
    c.tra_loi("Page.getFrameTree", Ok(json!({"frameTree": {"frame": {"id": "F1", "url": "https://chat.zalo.me/"}}})));
    let lan = AtomicUsize::new(0);
    c.tra_loi_khi("Page.createIsolatedWorld", move |_| lan.fetch_add(1, Ordering::SeqCst) == 0, Ok(json!({"executionContextId": 1})));
    c.tra_loi("Page.createIsolatedWorld", Ok(json!({"executionContextId": 2})));
    c.tra_loi_khi("Runtime.evaluate", |p| p["contextId"] == 1, Err("CDP Runtime.evaluate: Cannot find context with specified id (-32000)".into()));
    c.tra_loi_khi("Runtime.evaluate", |p| p["contextId"] == 2, Ok(ket_qua_fetch(200, "ok")));

    assert_eq!(goi_http(&c, &tab(), &yc_get("https://x/api"), BA_MUOI_GIAY).unwrap().text, "ok");
    let ctx: Vec<Value> = c.da_goi().into_iter().filter(|(_, m, _)| m == "Runtime.evaluate").map(|(_, _, p)| p["contextId"].clone()).collect();
    assert_eq!(ctx, vec![json!(1), json!(2)]);
    assert_eq!(vi_tri(&c, "Page.createIsolatedWorld").len(), 2);
    let (_, _, p) = c.da_goi().into_iter().find(|(_, m, _)| m == "Page.createIsolatedWorld").unwrap();
    assert_eq!(p, json!({"frameId": "F1", "worldName": "autozalo"}));
    // lần sau dùng lại context đã nhớ
    assert_eq!(goi_http(&c, &tab(), &yc_get("https://x/api"), BA_MUOI_GIAY).unwrap().text, "ok");
    assert_eq!(vi_tri(&c, "Page.createIsolatedWorld").len(), 2);

    // lỗi khác (vd. context bị huỷ giữa chừng) không chạy lại: fetch có thể đã đi
    let c2 = chrome_zalo();
    c2.tra_loi("Runtime.evaluate", Err("CDP Runtime.evaluate: Execution context was destroyed. (-32000)".into()));
    assert!(goi_http(&c2, &tab(), &yc_get("https://x/api"), BA_MUOI_GIAY).unwrap_err().contains("destroyed"));
    assert_eq!(vi_tri(&c2, "Runtime.evaluate").len(), 1);
}

#[test]
fn ma_hoa_form_nhu_url_search_params() {
    assert_eq!(ma_hoa_form(&[("k", "a b+c".into())]), "k=a+b%2Bc");
    for ca in vector()["form"].as_array().unwrap() {
        assert_eq!(ma_hoa_form(&[("k", ca["vao"].as_str().unwrap().into())]), format!("k={}", ca["mong_doi"].as_str().unwrap()));
    }
    assert_eq!(ma_hoa_form(&[("params", "x".into()), ("a b", "c&d".into())]), "params=x&a+b=c%26d");
}

#[test]
fn tao_url_them_zpw_ver_type() {
    let nc = nc_gia();
    assert_eq!(tao_url("https://x/api?a=1", &[], true, &nc), "https://x/api?a=1&zpw_ver=701&zpw_type=30");
    assert_eq!(tao_url("https://x/api?zpw_ver=701&zpw_type=30", &[], true, &nc), "https://x/api?zpw_ver=701&zpw_type=30");
    for ca in vector()["url"].as_array().unwrap() {
        let cap: Vec<(String, String)> = ca["tham_so"].as_array().unwrap().iter()
            .map(|c| (c[0].as_str().unwrap().to_owned(), c[1].as_str().unwrap().to_owned())).collect();
        let cap: Vec<(&str, String)> = cap.iter().map(|(k, v)| (k.as_str(), v.clone())).collect();
        let base = ca["base"].as_str().unwrap();
        assert_eq!(tao_url(base, &cap, ca["them_phien_ban"].as_bool().unwrap(), &nc), ca["mong_doi"].as_str().unwrap(), "{base}");
    }
}

#[test]
fn dich_vu_doc_service_map() {
    let nc = nc_gia();
    assert_eq!(dich_vu(&nc, "group").unwrap(), "https://tt-group-wpa.chat.zalo.me");
    assert!(matches!(dich_vu(&nc, "khong_co"), Err(LoiZalo::Zalo { ma: -1, .. })));
}

#[test]
fn goi_ma_hoa_get_post_va_khong_tham_so() {
    let nc = nc_gia();
    let c = chrome_zalo();
    let trong = r#"{"error_code":0,"error_message":"","data":{"ok":1,"id":7161991069879535952}}"#;
    let ngoai = json!({"error_code": 0, "error_message": "", "data": ma_hoa_aes(&nc.zpw_enk, trong).unwrap()}).to_string();
    c.tra_loi("Runtime.evaluate", Ok(ket_qua_fetch(200, &ngoai)));

    let tham_so = json!({"page": 1, "count": 100, "imei": nc.imei});
    let kq = goi_ma_hoa(&c, &tab(), &nc, "https://tt-alias-wpa.chat.zalo.me/api/alias/list", "GET", Some(&tham_so), true).unwrap();
    assert_eq!(kq, json!({"ok": 1, "id": 7161991069879535952u64}));
    let ma = ma_hoa_aes(&nc.zpw_enk, &tham_so.to_string()).unwrap();
    let url = format!("https://tt-alias-wpa.chat.zalo.me/api/alias/list?zpw_ver=701&zpw_type=30&{}", ma_hoa_form(&[("params", ma.clone())]));
    assert_eq!(cac_fetch(&c).last().unwrap(), &bieu_thuc_fetch(&YeuCauHttp { url: url.clone(), method: "GET", body: None }, BA_MUOI_GIAY));
    assert_eq!(giai_aes(&nc.zpw_enk, &tham_so_form(url.split_once('?').unwrap().1, "params")).unwrap(), tham_so.to_string());

    let tham_so = json!({"gridVerMap": "{\"123\":0}"});
    goi_ma_hoa(&c, &tab(), &nc, "https://tt-group-wpa.chat.zalo.me/api/group/getmg-v2", "POST", Some(&tham_so), true).unwrap();
    let body = ma_hoa_form(&[("params", ma_hoa_aes(&nc.zpw_enk, &tham_so.to_string()).unwrap())]);
    let yc = YeuCauHttp { url: "https://tt-group-wpa.chat.zalo.me/api/group/getmg-v2?zpw_ver=701&zpw_type=30".into(), method: "POST", body: Some(body) };
    assert_eq!(cac_fetch(&c).last().unwrap(), &bieu_thuc_fetch(&yc, BA_MUOI_GIAY));

    goi_ma_hoa(&c, &tab(), &nc, "https://tt-group-wpa.chat.zalo.me/api/group/x", "GET", None, true).unwrap();
    let yc = yc_get("https://tt-group-wpa.chat.zalo.me/api/group/x?zpw_ver=701&zpw_type=30");
    assert_eq!(cac_fetch(&c).last().unwrap(), &bieu_thuc_fetch(&yc, BA_MUOI_GIAY));

    // không giải mã kết quả: trả `data` lớp ngoài
    let c = chrome_zalo();
    c.tra_loi("Runtime.evaluate", Ok(ket_qua_fetch(200, r#"{"error_code":0,"data":{"x":[1,2]}}"#)));
    assert_eq!(goi_ma_hoa(&c, &tab(), &nc, "https://x/api", "GET", None, false).unwrap(), json!({"x": [1, 2]}));
}

#[test]
fn tham_so_ma_hoa_nhu_json_stringify() {
    // JSON.stringify: 1.0 → "1"; số nguyên giữ đủ chữ số (quy ước AutoZalo, zca-js làm tròn)
    let nc = nc_gia();
    let c = chrome_zalo();
    c.tra_loi("Runtime.evaluate", Ok(ket_qua_fetch(200, r#"{"error_code":0,"data":null}"#)));
    let tham_so = json!({"a": 1.0, "b": [1.5, "x\n\"", null, true], "c": 7161991069879535952u64, "d": {"e": -0.25}});
    goi_ma_hoa(&c, &tab(), &nc, "https://x/api", "POST", Some(&tham_so), false).unwrap();
    let bt = cac_fetch(&c).pop().unwrap();
    let body: String = serde_json::Deserializer::from_str(bt.split_once("const body = ").unwrap().1)
        .into_iter::<Value>().next().unwrap().unwrap().as_str().unwrap().to_owned();
    assert_eq!(giai_aes(&nc.zpw_enk, &tham_so_form(&body, "params")).unwrap(),
               r#"{"a":1,"b":[1.5,"x\n\"",null,true],"c":7161991069879535952,"d":{"e":-0.25}}"#);
}

#[test]
fn goi_ma_hoa_hai_lop_error_code() {
    let nc = nc_gia();
    let goi = |status: u16, text: String| {
        let c = chrome_zalo();
        c.tra_loi("Runtime.evaluate", Ok(ket_qua_fetch(status, &text)));
        goi_ma_hoa(&c, &tab(), &nc, "https://x/api", "GET", Some(&json!({"a": 1})), true)
    };
    assert_eq!(goi(200, r#"{"error_code":114,"error_message":"Tham số không hợp lệ"}"#.into()),
               Err(LoiZalo::Zalo { ma: 114, thong_bao: "Tham số không hợp lệ".into() }));
    let trong = ma_hoa_aes(&nc.zpw_enk, r#"{"error_code":115,"error_message":"Lớp trong","data":null}"#).unwrap();
    assert_eq!(goi(200, json!({"error_code": 0, "error_message": "", "data": trong}).to_string()),
               Err(LoiZalo::Zalo { ma: 115, thong_bao: "Lớp trong".into() }));
    assert_eq!(goi(500, "loi".into()), Err(LoiZalo::Http(500)));
    assert_eq!(goi(200, r#"{"error_code":0,"data":"khong-giai-duoc"}"#.into()), Err(LoiZalo::GiaiMa));
    assert_eq!(goi(200, "<html>".into()), Err(LoiZalo::GiaiMa));
    let c = ChromeGia::moi();
    c.tra_loi("Target.getTargetInfo", Err("No target with given id found (-32602)".into()));
    assert!(matches!(goi_ma_hoa(&c, &tab(), &nc, "https://x/api", "GET", None, true), Err(LoiZalo::Tab(_))));
}

#[test]
fn goi_ham_ten_trong_danh_muc_la_chua_port() {
    let c = ChromeGia::moi();
    let he = HeThongGia::moi();
    let nc = nc_gia();
    let t = tab();
    let mt = MoiTruong { kenh: &c, tab: &t, nc: &nc, he: &he };
    // syncMessages để P5 port (P3 port mọi hàm khác nên không dùng hàm Đọc làm ví dụ được nữa)
    assert_eq!(goi_ham(&mt, "syncMessages", &json!({})), Err(LoiGoi::ChuaPort));
    assert!(!da_port("syncMessages"));
    assert!(matches!(goi_ham(&mt, "khongCoHamNay", &json!({})), Err(LoiGoi::ThamSo(_))));
    assert!(c.da_goi().is_empty(), "hàm chưa port không tạo lệnh CDP nào");
}

#[test]
fn debug_ngu_canh_che_bi_mat() {
    let nc = nc_gia();
    let s = format!("{nc:?}");
    assert!(!s.contains(&nc.imei) && !s.contains(&nc.zpw_enk), "{s}");
    assert!(s.contains("8123456789012345678"), "{s}");
}

#[test]
fn dung_ngu_canh_trang_chua_phai_zalo_bao_ro() {
    // Tab ở trang lỗi mạng của Chrome hay đang tải dở: Target.getTargetInfo vẫn báo URL chat.zalo.me, còn localStorage
    // của các trang đó ném SecurityError. Biểu thức đọc phiên phải kiểm origin trước khi đụng localStorage.
    for (trang, loi) in [("chrome-error://chromewebdata/", LOI_TRANG_LOI_MANG), ("about:blank", LOI_TAB_DANG_TAI)] {
        let c = chrome_zalo();
        c.tra_loi_khi("Runtime.evaluate", |p| bieu_thuc(p).contains("z_uuid"),
                      Ok(json!({"result": {"type": "object", "value": {"trang": trang}}})));
        let e = dung_ngu_canh(&c, &tab(), &HeThongGia::moi()).unwrap_err();
        assert_eq!(e, loi, "{trang}");
        assert!(c.cac_fetch().is_empty(), "{trang}: chưa phải trang Zalo thì không gọi Zalo");
        let doc = c.da_goi().into_iter().find(|(_, m, _)| m == "Runtime.evaluate").unwrap().2;
        let bt = bieu_thuc(&doc);
        let kiem = bt.find(r#"location.origin !== "https://chat.zalo.me""#).expect("biểu thức đọc phiên phải kiểm origin");
        assert!(kiem < bt.find("localStorage").unwrap(), "kiểm origin trước khi đọc localStorage: {bt}");
    }
}

#[test]
fn bat_vuot_cors_dung_3_duong_theo_dich_vu_cua_phien() {
    // R10: chỉ chặn phản hồi của các endpoint Zalo không mở CORS, host lấy từ zpw_service_map của phiên.
    let c = chrome_zalo();
    bat_vuot_cors(&c, &tab(), &common::yeu_cau::ngu_canh()).unwrap();
    let goi: Vec<_> = c.da_goi().into_iter().filter(|(_, m, _)| m == "Fetch.enable").collect();
    assert_eq!(goi.len(), 1);
    assert_eq!(goi[0].0.as_deref(), Some("S-ZALO"));
    assert_eq!(goi[0].2, json!({"patterns": [
        {"urlPattern": "https://profile.zalo.test/api/social/friend/getclosedfriends*", "requestStage": "Response"},
        {"urlPattern": "https://profile.zalo.test/api/social/friend/onlines*", "requestStage": "Response"},
        {"urlPattern": "https://group.zalo.test/api/group/history*", "requestStage": "Response"}]}));
}
