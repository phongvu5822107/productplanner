//! Client CDP của AutoZalo (autozalo::cdp): địa chỉ WebSocket từ `/json/version`, lệnh–trả lời khớp `id`,
//! sự kiện theo phiên, lọc sự kiện mang header/cookie ngay ở luồng đọc; và `ChromeGia` dùng cho các test sau.
mod common;

use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::{Duration, Instant};

use common::ChromeGia;
use productplanner::autozalo::cdp::{dia_chi_ws, giu_su_kien, KenhChrome, KetNoiCdp, SuKienCdp, HANG_DOI_TOI_DA};
use serde_json::{json, Value};
use tungstenite::handshake::server::{Request, Response};
use tungstenite::{accept_hdr, Message, WebSocket};

type HeaderBatTay = Arc<Mutex<Vec<(String, String)>>>;

/// Server WebSocket giả, một kết nối: bắt tay (ghi lại header) rồi chạy `kich_ban`. Trả (url, header).
fn server_ws<F>(kich_ban: F) -> (String, HeaderBatTay)
where
    F: FnOnce(&mut WebSocket<TcpStream>) + Send + 'static,
{
    let nghe = TcpListener::bind("127.0.0.1:0").unwrap();
    let url = format!("ws://{}/devtools/browser/gia-123", nghe.local_addr().unwrap());
    let header: HeaderBatTay = Arc::default();
    let h = header.clone();
    thread::spawn(move || {
        let (tcp, _) = nghe.accept().unwrap();
        let mut ws = accept_hdr(tcp, move |yc: &Request, tl: Response| {
            *h.lock().unwrap() =
                yc.headers().iter().map(|(k, v)| (k.as_str().to_owned(), v.to_str().unwrap_or("").to_owned())).collect();
            Ok(tl)
        })
        .unwrap();
        kich_ban(&mut ws);
    });
    (url, header)
}

fn doc_lenh(ws: &mut WebSocket<TcpStream>) -> Value {
    loop {
        if let Message::Text(t) = ws.read().unwrap() {
            return serde_json::from_str(t.as_str()).unwrap();
        }
    }
}

fn gui(ws: &mut WebSocket<TcpStream>, v: Value) {
    ws.send(Message::text(v.to_string())).unwrap();
}

/// Server HTTP một lần: ghi lại yêu cầu, trả `tra_loi`, rồi giữ kết nối mở `giu` (như keep-alive).
fn server_http(tra_loi: Option<String>, giu: Duration) -> (u16, Arc<Mutex<String>>) {
    let nghe = TcpListener::bind("127.0.0.1:0").unwrap();
    let cong = nghe.local_addr().unwrap().port();
    let yeu_cau: Arc<Mutex<String>> = Arc::default();
    let yc = yeu_cau.clone();
    thread::spawn(move || {
        let (mut tcp, _) = nghe.accept().unwrap();
        let mut buf = [0u8; 4096];
        let n = tcp.read(&mut buf).unwrap_or(0);
        *yc.lock().unwrap() = String::from_utf8_lossy(&buf[..n]).into_owned();
        if let Some(t) = tra_loi {
            tcp.write_all(t.as_bytes()).unwrap();
        }
        thread::sleep(giu);
    });
    (cong, yeu_cau)
}

#[test]
fn dia_chi_ws_doc_json_version() {
    let ws = "ws://127.0.0.1:9222/devtools/browser/abc-123";
    let than = json!({"Browser": "Chrome/158.0.0.0", "webSocketDebuggerUrl": ws}).to_string();
    let tra_loi = format!(
        "HTTP/1.1 200 OK\r\nContent-Type: application/json; charset=UTF-8\r\nContent-Length: {}\r\n\r\n{than}",
        than.len()
    );
    let (cong, yeu_cau) = server_http(Some(tra_loi), Duration::from_secs(3));
    let bat_dau = Instant::now();
    assert_eq!(dia_chi_ws(cong, Duration::from_secs(2)).unwrap(), ws);
    // server giữ kết nối mở: phải đọc theo Content-Length, không chờ đóng kết nối
    assert!(bat_dau.elapsed() < Duration::from_millis(1500), "{:?}", bat_dau.elapsed());
    let yc = yeu_cau.lock().unwrap().clone();
    assert!(yc.starts_with("GET /json/version HTTP/1."), "{yc}");
    assert!(yc.contains(&format!("Host: 127.0.0.1:{cong}")), "{yc}");
}

/// Như Chrome thật (đã thử Chrome 158): dòng yêu cầu không phải HTTP/1.1 thì đóng kết nối, không trả byte nào.
#[test]
fn dia_chi_ws_hoi_bang_http_1_1_nhu_chrome_that() {
    let nghe = TcpListener::bind("127.0.0.1:0").unwrap();
    let cong = nghe.local_addr().unwrap().port();
    let ws = format!("ws://127.0.0.1:{cong}/devtools/browser/that-158");
    let ws2 = ws.clone();
    thread::spawn(move || {
        let (mut tcp, _) = nghe.accept().unwrap();
        let mut buf = Vec::new();
        let mut tam = [0u8; 1024];
        while !buf.windows(4).any(|w| w == b"\r\n\r\n") {
            match tcp.read(&mut tam) {
                Ok(0) | Err(_) => return,
                Ok(n) => buf.extend_from_slice(&tam[..n]),
            }
        }
        if String::from_utf8_lossy(&buf).lines().next() != Some("GET /json/version HTTP/1.1") {
            return; // đóng kết nối, không trả lời
        }
        let than = json!({"Browser": "Chrome/158.0.8127.108", "webSocketDebuggerUrl": ws2}).to_string();
        let tl = format!(
            "HTTP/1.1 200 OK\r\nContent-Length:{}\r\nContent-Type:application/json; charset=UTF-8\r\n\r\n{than}",
            than.len()
        );
        tcp.write_all(tl.as_bytes()).unwrap();
        thread::sleep(Duration::from_secs(3)); // giữ kết nối mở như Chrome
    });
    assert_eq!(dia_chi_ws(cong, Duration::from_secs(2)), Ok(ws));
}

#[test]
fn dia_chi_ws_khi_chua_co_chrome() {
    let cong = TcpListener::bind("127.0.0.1:0").unwrap().local_addr().unwrap().port(); // đóng ngay: cổng trống
    let e = dia_chi_ws(cong, Duration::from_secs(2)).unwrap_err();
    assert!(e.contains("Chưa có Chrome Automating ở cổng"), "{e}");
    assert!(e.contains(&cong.to_string()), "{e}");
}

#[test]
fn dia_chi_ws_cong_khong_phai_chrome_hoac_im_lang() {
    let (cong, _) = server_http(Some("HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\n\r\n".into()), Duration::ZERO);
    let e = dia_chi_ws(cong, Duration::from_secs(2)).unwrap_err();
    assert!(e.contains("không phải Chrome DevTools") && e.contains("404"), "{e}");

    let than = r#"{"Browser":"x"}"#;
    let tl = format!("HTTP/1.1 200 OK\r\nContent-Length: {}\r\n\r\n{than}", than.len());
    let (cong, _) = server_http(Some(tl), Duration::ZERO);
    let e = dia_chi_ws(cong, Duration::from_secs(2)).unwrap_err();
    assert!(e.contains("không phải Chrome DevTools") && e.contains("webSocketDebuggerUrl"), "{e}");

    let (cong, _) = server_http(None, Duration::from_secs(3)); // nhận kết nối nhưng không trả lời
    let bat_dau = Instant::now();
    let e = dia_chi_ws(cong, Duration::from_millis(300)).unwrap_err();
    assert!(e.contains("hết giờ"), "{e}");
    assert!(bat_dau.elapsed() < Duration::from_millis(1500), "{:?}", bat_dau.elapsed());
}

#[test]
fn lenh_khop_id_va_su_kien_theo_phien() {
    let (url, _) = server_ws(|ws| {
        let a = doc_lenh(ws);
        let b = doc_lenh(ws);
        for l in [&b, &a] {
            // trả ngược thứ tự đến: client phải khớp theo id
            let phien = l.get("sessionId").cloned().unwrap_or(Value::Null);
            gui(ws, json!({"id": l["id"], "result": {"method": l["method"], "phien": phien, "x": l["params"]["x"]}}));
        }
        gui(ws, json!({"id": 999_999, "result": {}})); // id không ai chờ: bỏ qua
        gui(ws, json!({"method": "Network.webSocketFrameReceived", "sessionId": "S1",
                       "params": {"requestId": "r1", "response": {"opcode": 2, "payloadData": "AQID"}}}));
        let l = doc_lenh(ws);
        gui(ws, json!({"id": l["id"], "error": {"code": -32000, "message": "Cannot find context with specified id"}}));
        let _ = ws.read();
    });
    let kn = Arc::new(KetNoiCdp::noi(&url).unwrap());
    let k2 = kn.clone();
    let t = thread::spawn(move || k2.lenh(Some("S1"), "Runtime.evaluate", json!({"x": 2}), Duration::from_secs(5)));
    let a = kn.lenh(None, "Target.getTargets", json!({"x": 1}), Duration::from_secs(5)).unwrap();
    let b = t.join().unwrap().unwrap();
    assert_eq!(a, json!({"method": "Target.getTargets", "phien": null, "x": 1}));
    assert_eq!(b, json!({"method": "Runtime.evaluate", "phien": "S1", "x": 2}));

    let sk = kn.nhan_su_kien(Duration::from_secs(2)).unwrap();
    assert_eq!(
        sk,
        SuKienCdp {
            phien: Some("S1".into()),
            method: "Network.webSocketFrameReceived".into(),
            params: json!({"requestId": "r1", "response": {"opcode": 2, "payloadData": "AQID"}}),
        }
    );
    assert!(kn.nhan_su_kien(Duration::from_millis(100)).is_none());

    let e = kn.lenh(Some("S1"), "Runtime.evaluate", json!({}), Duration::from_secs(5)).unwrap_err();
    assert!(e.contains("Runtime.evaluate") && e.contains("Cannot find context") && e.contains("-32000"), "{e}");
    assert!(kn.con_song());
}

#[test]
fn khong_gui_header_origin() {
    let (url, header) = server_ws(|ws| {
        let _ = ws.read();
    });
    let _kn = KetNoiCdp::noi(&url).unwrap();
    let h = header.lock().unwrap().clone();
    assert!(h.iter().any(|(k, _)| k.eq_ignore_ascii_case("host")), "{h:?}");
    assert!(h.iter().all(|(k, _)| !k.eq_ignore_ascii_case("origin")), "{h:?}");
}

#[test]
fn chi_noi_ws_khong_tls() {
    let e = KetNoiCdp::noi("wss://127.0.0.1:9222/devtools/browser/x").err().unwrap();
    assert!(e.contains("ws://"), "{e}");
}

#[test]
fn lenh_het_gio() {
    let (url, _) = server_ws(|ws| {
        let muon = doc_lenh(ws); // không trả lệnh này cho tới khi nó hết giờ
        let sau = doc_lenh(ws);
        gui(ws, json!({"id": muon["id"], "result": {"muon": true}})); // trả lời muộn: client bỏ
        gui(ws, json!({"id": sau["id"], "result": {"dung": true}}));
        let _ = ws.read();
    });
    let kn = KetNoiCdp::noi(&url).unwrap();
    let bat_dau = Instant::now();
    let e = kn.lenh(None, "Runtime.evaluate", json!({}), Duration::from_millis(300)).unwrap_err();
    assert!(e.contains("hết giờ") && e.contains("Runtime.evaluate"), "{e}");
    let da = bat_dau.elapsed();
    assert!(da >= Duration::from_millis(300) && da < Duration::from_secs(2), "{da:?}");
    assert!(kn.con_song(), "một lệnh hết giờ không làm chết kết nối");
    assert_eq!(kn.lenh(None, "Browser.getVersion", json!({}), Duration::from_secs(5)).unwrap(), json!({"dung": true}));
}

#[test]
fn bo_su_kien_mang_cookie() {
    let (url, _) = server_ws(|ws| {
        gui(ws, json!({"method": "Network.requestWillBeSentExtraInfo", "sessionId": "S1", "params": {"requestId": "1",
            "associatedCookies": [{"cookie": {"name": "zpw_sek", "value": "BI-MAT"}, "blockedReasons": []}],
            "headers": {"cookie": "zpw_sek=BI-MAT"}}}));
        gui(ws, json!({"method": "Network.responseReceivedExtraInfo", "params": {"requestId": "1",
            "headers": {"set-cookie": "zpw_sek=BI-MAT"}}}));
        gui(ws, json!({"method": "Network.webSocketWillSendHandshakeRequest", "params": {"requestId": "2",
            "request": {"headers": {"Cookie": "zpw_sek=BI-MAT"}}}}));
        gui(ws, json!({"method": "Network.requestWillBeSent", "params": {"requestId": "3",
            "request": {"url": "https://chat.zalo.me/", "headers": {"Cookie": "BI-MAT"}}}}));
        gui(ws, json!({"method": "Target.receivedMessageFromTarget", "params": {"sessionId": "S9",
            "message": "{\"method\":\"Network.requestWillBeSentExtraInfo\",\"params\":{\"headers\":{\"cookie\":\"BI-MAT\"}}}"}}));
        gui(ws, json!({"method": "Target.targetInfoChanged", "params": {"targetInfo": {"targetId": "T1"}}}));
        let _ = ws.read();
    });
    let kn = KetNoiCdp::noi(&url).unwrap();
    let sk = kn.nhan_su_kien(Duration::from_secs(2)).unwrap();
    assert_eq!(sk.method, "Target.targetInfoChanged");
    assert!(kn.nhan_su_kien(Duration::from_millis(200)).is_none());

    for m in [
        "Network.requestWillBeSentExtraInfo",
        "Network.responseReceivedExtraInfo",
        "Network.webSocketWillSendHandshakeRequest",
        "Network.requestWillBeSent",
        "Network.responseReceived",
        "Network.loadingFinished",
        "Target.receivedMessageFromTarget",
        "Runtime.consoleAPICalled",
        "Page.screencastFrame",
    ] {
        assert!(!giu_su_kien(m), "{m}");
    }
    for m in [
        "Network.webSocketCreated",
        "Network.webSocketHandshakeResponseReceived",
        "Network.webSocketFrameReceived",
        "Network.webSocketFrameSent",
        "Network.webSocketFrameError",
        "Network.webSocketClosed",
        "Target.attachedToTarget",
        "Target.detachedFromTarget",
        "Target.targetCreated",
        "Target.targetDestroyed",
        "Target.targetInfoChanged",
        "Page.frameNavigated",
        "Page.lifecycleEvent",
        "Runtime.executionContextCreated",
        "Runtime.executionContextDestroyed",
    ] {
        assert!(giu_su_kien(m), "{m}");
    }
}

#[test]
fn bat_tay_ws_chi_giu_trang_thai() {
    // response của bắt tay WebSocket mang header của request (Cookie) và Set-Cookie: luồng đọc chỉ giữ trạng thái
    let (url, _) = server_ws(|ws| {
        gui(ws, json!({"method": "Network.webSocketHandshakeResponseReceived", "sessionId": "S1",
            "params": {"requestId": "9", "timestamp": 1.5, "response": {"status": 101, "statusText": "Switching Protocols",
                "headers": {"Set-Cookie": "BI-MAT"}, "headersText": "Set-Cookie: BI-MAT",
                "requestHeaders": {"Cookie": "zpw_sek=BI-MAT"}, "requestHeadersText": "Cookie: zpw_sek=BI-MAT"}}}));
        let _ = ws.read();
    });
    let kn = KetNoiCdp::noi(&url).unwrap();
    let sk = kn.nhan_su_kien(Duration::from_secs(2)).unwrap();
    assert_eq!(sk.params, json!({"requestId": "9", "timestamp": 1.5, "response": {"status": 101, "statusText": "Switching Protocols"}}));
    assert!(!sk.params.to_string().contains("BI-MAT"));
}

#[test]
fn mat_ket_noi_thi_con_song_false() {
    let (url, _) = server_ws(|ws| {
        let _ = doc_lenh(ws); // nhận lệnh rồi đóng TCP, không trả lời, không gửi khung Close
    });
    let kn = KetNoiCdp::noi(&url).unwrap();
    assert!(kn.con_song());
    let bat_dau = Instant::now();
    let e = kn.lenh(None, "Runtime.evaluate", json!({}), Duration::from_secs(5)).unwrap_err();
    assert!(e.contains("Mất kết nối Chrome"), "{e}");
    assert!(bat_dau.elapsed() < Duration::from_secs(2), "lệnh đang chờ phải trả ngay khi mất kết nối");
    assert!(!kn.con_song());
    let bat_dau = Instant::now();
    assert!(kn.lenh(None, "Target.getTargets", json!({}), Duration::from_secs(5)).unwrap_err().contains("Mất kết nối Chrome"));
    assert!(kn.nhan_su_kien(Duration::from_secs(5)).is_none());
    assert!(bat_dau.elapsed() < Duration::from_millis(500), "{:?}", bat_dau.elapsed());
}

#[test]
fn dong_thi_lenh_dang_cho_tra_ngay() {
    let (url, _) = server_ws(|ws| while ws.read().is_ok() {}); // im lặng
    let kn = Arc::new(KetNoiCdp::noi(&url).unwrap());
    let k2 = kn.clone();
    let t = thread::spawn(move || k2.lenh(None, "Runtime.evaluate", json!({}), Duration::from_secs(5)));
    thread::sleep(Duration::from_millis(100));
    let bat_dau = Instant::now();
    kn.dong();
    let e = t.join().unwrap().unwrap_err();
    assert!(e.contains("Mất kết nối Chrome"), "{e}");
    assert!(bat_dau.elapsed() < Duration::from_secs(1), "{:?}", bat_dau.elapsed());
    assert!(!kn.con_song());
}

#[test]
fn hang_doi_su_kien_gioi_han_bo_cu_nhat_va_dem() {
    let (url, _) = server_ws(|ws| {
        for i in 0..HANG_DOI_TOI_DA + 5 {
            let sk = json!({"method": "Target.targetInfoChanged", "params": {"i": i}});
            ws.write(Message::text(sk.to_string())).unwrap();
        }
        ws.flush().unwrap();
        let l = doc_lenh(ws); // trả lời sau mọi sự kiện: client xử lý theo thứ tự trên luồng
        gui(ws, json!({"id": l["id"], "result": {}}));
        let _ = ws.read();
    });
    let kn = KetNoiCdp::noi(&url).unwrap();
    kn.lenh(None, "Browser.getVersion", json!({}), Duration::from_secs(20)).unwrap();
    assert_eq!(HANG_DOI_TOI_DA, 10_000);
    assert_eq!(kn.su_kien_bi_bo(), 5);
    assert_eq!(kn.nhan_su_kien(Duration::from_secs(1)).unwrap().params["i"], 5);
}

#[test]
fn nhan_khung_20_mib() {
    let to = "A".repeat(20 << 20);
    let (url, _) = server_ws(move |ws| {
        gui(ws, json!({"method": "Network.webSocketFrameReceived", "params": {"response": {"payloadData": to}}}));
        let _ = ws.read();
    });
    let kn = KetNoiCdp::noi(&url).unwrap();
    let sk = kn.nhan_su_kien(Duration::from_secs(20)).expect("khung 20 MiB phải qua (giới hạn 64 MiB)");
    assert_eq!(sk.params["response"]["payloadData"].as_str().unwrap().len(), 20 << 20);
    assert!(kn.con_song());
}

#[test]
fn chrome_gia_tra_loi_ghi_lenh_loc_su_kien_va_cham() {
    let c = ChromeGia::moi();
    let kenh: Arc<dyn KenhChrome> = Arc::new(c.clone()); // bản đưa cho hệ thống, cùng trạng thái với `c`
    c.tra_loi("Runtime.evaluate", Ok(json!({"result": {"value": 1}})));
    c.tra_loi_khi("Runtime.evaluate", |p| p["expression"] == "2", Ok(json!({"result": {"value": 2}})));
    c.tra_loi("Runtime.evaluate", Ok(json!({"result": {"value": 3}}))); // luật không điều kiện đặt sau thắng luật trước
    c.tra_loi("Target.createTarget", Err("bị cấm".into()));
    let s = Duration::from_secs(1);
    assert_eq!(kenh.lenh(Some("S1"), "Runtime.evaluate", json!({"expression": "2"}), s).unwrap()["result"]["value"], 2);
    assert_eq!(kenh.lenh(None, "Runtime.evaluate", json!({"expression": "x"}), s).unwrap()["result"]["value"], 3);
    assert_eq!(kenh.lenh(None, "Target.createTarget", json!({}), s).unwrap_err(), "bị cấm");
    assert_eq!(kenh.lenh(None, "Network.enable", json!({}), s).unwrap(), json!({}));
    let goi = c.da_goi();
    assert_eq!(goi.len(), 4);
    assert_eq!(goi[0], (Some("S1".to_string()), "Runtime.evaluate".to_string(), json!({"expression": "2"})));
    assert_eq!(goi[3].1, "Network.enable");

    c.day_su_kien(SuKienCdp { phien: None, method: "Network.requestWillBeSentExtraInfo".into(), params: json!({}) });
    c.day_su_kien(SuKienCdp { phien: Some("S1".into()), method: "Page.lifecycleEvent".into(), params: json!({"name": "load"}) });
    assert_eq!(kenh.nhan_su_kien(Duration::from_millis(100)).unwrap().method, "Page.lifecycleEvent");
    assert!(kenh.nhan_su_kien(Duration::from_millis(50)).is_none());

    c.cham(Duration::from_millis(200));
    let t = Instant::now();
    assert!(kenh.lenh(None, "Network.enable", json!({}), s).is_ok());
    assert!(t.elapsed() >= Duration::from_millis(200));
    let t = Instant::now();
    assert!(kenh.lenh(None, "Network.enable", json!({}), Duration::from_millis(50)).unwrap_err().contains("hết giờ"));
    assert!(t.elapsed() < Duration::from_millis(150), "{:?}", t.elapsed());
    assert!(kenh.con_song());
}

#[test]
fn tam_dung_fetch_tra_loi_ngay_them_header_cors() {
    // R10: luồng đọc trả lời Fetch.requestPaused ngay (request đang treo chờ), không đưa vào hàng đợi sự kiện.
    let (tx, rx) = std::sync::mpsc::channel();
    let (url, _) = server_ws(move |ws| {
        gui(ws, json!({"method": "Fetch.requestPaused", "sessionId": "S-ZALO", "params": {
            "requestId": "R1", "responseStatusCode": 200, "responseHeaders": [
                {"name": "Content-Type", "value": "text/javascript"},
                {"name": "access-control-allow-origin", "value": "https://khac.vn"}]}}));
        gui(ws, json!({"method": "Fetch.requestPaused", "sessionId": "S-ZALO", "params": {
            "requestId": "R2", "responseErrorReason": "Failed"}}));
        tx.send(doc_lenh(ws)).unwrap();
        tx.send(doc_lenh(ws)).unwrap();
        let _ = ws.read();
    });
    let kn = KetNoiCdp::noi(&url).unwrap();
    let a = rx.recv_timeout(Duration::from_secs(5)).expect("phải trả lời Fetch.requestPaused");
    assert_eq!(a["method"], "Fetch.continueResponse");
    assert_eq!(a["sessionId"], "S-ZALO");
    let id = a["id"].as_i64().unwrap();
    assert!((1..=i64::from(i32::MAX)).contains(&id), "Chrome đọc id là int32, id {id} sẽ bị bỏ không trả lời");
    assert_eq!(a["params"], json!({"requestId": "R1", "responseCode": 200, "responseHeaders": [
        {"name": "Content-Type", "value": "text/javascript"},
        {"name": "Access-Control-Allow-Origin", "value": "https://chat.zalo.me"},
        {"name": "Access-Control-Allow-Credentials", "value": "true"}]}));
    let b = rx.recv_timeout(Duration::from_secs(5)).expect("request lỗi mạng cũng phải được thả");
    assert_eq!((b["method"].clone(), b["params"].clone()), (json!("Fetch.continueRequest"), json!({"requestId": "R2"})));
    assert!(kn.nhan_su_kien(Duration::from_millis(100)).is_none(), "không vào hàng đợi sự kiện");
}
