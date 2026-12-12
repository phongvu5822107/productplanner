//! P5 `syncMessages` (autozalo::ham::dong_bo): một phiên đồng bộ 590/591/592 qua WebSocket của tab (`chay_phien`, port
//! `runSyncSession` của zca-js @7d514b9). Bộ nghe giả `NgheWsGia` thay WebSocket và `sync_event`; ChromeGia thay
//! libzproto trong tab (`khoaTam` trả khoá công khai của fixture, `giaiLo` trả nguyên khúc của tệp lô như zproto giả của
//! bộ đối chiếu). Fixture `p5/phien.json` sinh bằng `rust/cong-cu/autozalo/oracle/sinh_p5.mjs phien`.
mod common;

use std::time::{Duration, Instant};

use base64::engine::general_purpose::STANDARD;
use base64::Engine;
use common::nghe_ws_gia::{NgheWsGia, SYNC_BAT_KY};
use common::yeu_cau::{ngu_canh, tab};
use common::{ChromeGia, HeThongGia};
use productplanner::autozalo::cdp::{KenhChrome, SuKienCdp};
use productplanner::autozalo::dong_bo_tab::LOI_TAI_LAI_GIUA_CHUNG;
use productplanner::autozalo::ham::chung::LoiZalo;
use productplanner::autozalo::ham::dong_bo::{chay_phien, CauHinhPhien, KetQuaPhien};
use productplanner::autozalo::ham::{BoNgheHam, LoiGoi, MoiTruong};
use productplanner::autozalo::kenh_ws::KieuKhung;
use serde_json::{json, Value};

const IK: &str = "aWstZ2lh";
const EK: &str = "ZWstZ2lh";

fn fixture(ten: &str) -> Value {
    let p = format!("{}/tests/fixtures/autozalo/p5/{ten}.json", env!("CARGO_MANIFEST_DIR"));
    serde_json::from_str(&std::fs::read_to_string(p).unwrap()).unwrap()
}

fn bieu_thuc(p: &Value) -> &str {
    p["expression"].as_str().unwrap_or("")
}

/// Khúc của tệp lô `[u32 LE độ dài][khúc]…`.
fn tach_khuc(b: &[u8]) -> Vec<Vec<u8>> {
    let mut ra = Vec::new();
    let mut i = 0;
    while i + 4 <= b.len() {
        let n = u32::from_le_bytes(b[i..i + 4].try_into().unwrap()) as usize;
        ra.push(b[i + 4..i + 4 + n].to_vec());
        i += 4 + n;
    }
    ra
}

/// Tab Zalo: `khoaTam` trả `ek`; `giaiLo` của mỗi URL trả chính các khúc của tệp (zproto giả: giải = nguyên khúc).
fn chrome_phien(ek: &str, tep: &serde_json::Map<String, Value>) -> ChromeGia {
    let c = ChromeGia::tab_zalo();
    c.tra_loi_khi("Runtime.evaluate", |p| bieu_thuc(p).contains("return await __azZproto.khoaTam("),
                  Ok(json!({"result": {"type": "object", "value": {"ek": ek}}})));
    for (url, b64) in tep {
        let khuc: Vec<String> = tach_khuc(&STANDARD.decode(b64.as_str().unwrap()).unwrap()).iter().map(|k| STANDARD.encode(k)).collect();
        let u = serde_json::to_string(url).unwrap();
        c.tra_loi_khi("Runtime.evaluate", move |p| bieu_thuc(p).contains("return await __azZproto.giaiLo(") && bieu_thuc(p).contains(&u),
                      Ok(json!({"result": {"type": "object", "value": {"ban_ro": khuc}}})));
    }
    c
}

fn cau_hinh(v: &Value) -> CauHinhPhien {
    CauHinhPhien {
        loai: if v["type"] == "conversation" { "conversation" } else { "message" },
        uu_tien: v["priority"].as_u64().unwrap() as u8,
        queries: v["queries"].as_array().unwrap().clone(),
        ussidx: v["index"].as_u64().unwrap() as u32,
        ten_thiet_bi: v["deviceName"].as_str().unwrap().to_owned(),
        cho_xac_nhan: Duration::from_millis(v["confirmTimeout"].as_u64().unwrap()),
        cho_lo: Duration::from_millis(v["batchTimeout"].as_u64().unwrap()),
    }
}

fn cau_hinh_mac_dinh() -> CauHinhPhien {
    CauHinhPhien {
        loai: "conversation",
        uu_tien: 0,
        queries: vec![json!({"partition": "", "from": 1, "to": 9007199254740991_i64, "limit": 2147483647})],
        ussidx: 0,
        ten_thiet_bi: "Chrome - Windows".into(),
        cho_xac_nhan: Duration::from_secs(5),
        cho_lo: Duration::from_secs(5),
    }
}

fn tra_ok(n: &NgheWsGia) {
    n.tra_ws(Ok(json!({"error_code": 0, "error_message": "", "data": {}})));
}

fn su_kien(act: &str, data: Value) -> Value {
    let mut d = data;
    d["syncId"] = json!(SYNC_BAT_KY);
    json!({"act": act, "data": d})
}

fn trang_thai(n: i64) -> Value {
    su_kien("transfer_status", json!({"status": n}))
}

/// `chay_phien` với tab `c`, bộ nghe `n`; kênh của lời gọi là `k` (mặc định chính `c`).
fn chay(c: &ChromeGia, k: Option<&dyn KenhChrome>, n: &NgheWsGia, ch: &CauHinhPhien) -> Result<KetQuaPhien, LoiGoi> {
    let (t, nc, he) = (tab(), ngu_canh(), HeThongGia::moi());
    let mt = MoiTruong { kenh: k.unwrap_or(c), tab: &t, nc: &nc, he: &he, nghe: Some(n) };
    chay_phien(&mt, n, "lan-1", IK, ch)
}

/// Các lệnh đã gửi dạng `{cmd, data}` (đều sub 0, kiểu SendRequest), `syncId` của phiên ghi là `<sync>`.
fn lenh_gui(n: &NgheWsGia) -> Vec<Value> {
    let ds = n.da_gui();
    let sync = ds.first().map(|y| y.data["syncId"].clone()).unwrap_or(Value::Null);
    ds.iter()
        .map(|y| {
            assert_eq!((y.sub, y.kieu), (0, KieuKhung::SendRequest), "{y:?}");
            let mut d = y.data.clone();
            if d["syncId"] == sync {
                d["syncId"] = json!(SYNC_BAT_KY);
            }
            json!({"cmd": y.cmd, "data": d})
        })
        .collect()
}

fn ly_do_591(n: &NgheWsGia) -> Vec<i64> {
    n.da_gui().iter().filter(|y| y.cmd == 591).map(|y| y.data["reason"].as_i64().unwrap()).collect()
}

fn thong_bao(e: &LoiGoi) -> String {
    match e {
        LoiGoi::Zalo(LoiZalo::Tab(s)) => s.clone(),
        khac => panic!("lỗi không phải chữ: {khac:?}"),
    }
}

/// Lỗi tiếng Việt của AutoZalo cho thông báo zca-js.
fn viet(zca: &str) -> &'static str {
    match zca {
        "The sync request was rejected on the phone" => "Điện thoại đã từ chối yêu cầu đồng bộ",
        khac => panic!("chưa có bản tiếng Việt: {khac}"),
    }
}

#[test]
fn phien_khop_zca_js() {
    let ca = fixture("phien");
    assert_eq!(ca.as_array().unwrap().len(), 4);
    for kb in ca.as_array().unwrap() {
        let ten = kb["ten"].as_str().unwrap();
        let gui = kb["gui"].as_array().unwrap();
        let ek = gui[0]["data"]["ek"].as_str().unwrap();
        let ik = gui[0]["data"]["ik"].as_str().unwrap();
        assert_eq!(ik, kb["ik"]);
        let c = chrome_phien(ek, kb["lo_tep_b64"].as_object().unwrap());
        let n = NgheWsGia::moi();
        for _ in gui {
            tra_ok(&n);
        }
        for e in kb["su_kien"].as_array().unwrap() {
            n.su_kien_dong_bo(e.clone());
        }
        let (t, nc, he) = (tab(), ngu_canh(), HeThongGia::moi());
        let mt = MoiTruong { kenh: &c, tab: &t, nc: &nc, he: &he, nghe: Some(&n) };
        let kq = chay_phien(&mt, &n, "lan-1", ik, &cau_hinh(&kb["cau_hinh"]));
        assert_eq!(Value::Array(lenh_gui(&n)), kb["gui"], "{ten}: lệnh gửi");
        let sync = n.da_gui()[0].data["syncId"].as_str().unwrap().to_owned();
        assert!(sync.len() == 32 && sync.chars().all(|ch| ch.is_ascii_alphanumeric()), "{ten}: syncId {sync}");
        let trang_thai: Vec<Value> = n.tien_trinh().iter().filter(|t| t["loai"] == "dien_thoai").map(|t| t["trang_thai"].clone()).collect();
        assert_eq!(Value::Array(trang_thai), kb["trang_thai"], "{ten}: trạng thái điện thoại");
        match kb["that_bai"].as_object() {
            Some(tb) => assert_eq!(kq.map(|_| ()).map_err(|e| thong_bao(&e)), Err(viet(tb["thong_bao"].as_str().unwrap()).to_owned()), "{ten}"),
            None => {
                let kq = kq.unwrap_or_else(|e| panic!("{ten}: {e:?}"));
                let khuc: Vec<Value> = kq.khuc.iter().map(|k| json!(STANDARD.encode(k))).collect();
                assert_eq!(Value::Array(khuc), kb["khuc_b64"], "{ten}: khúc");
                assert_eq!(Value::Array(kq.loi), kb["loi"], "{ten}: lỗi theo partition");
            }
        }
        // khoá tạm đúng một lần cho phiên, đúng lần đồng bộ và syncId
        let khoa_tam: Vec<String> = c.da_goi().iter().map(|(_, _, p)| bieu_thuc(p).to_owned())
            .filter(|b| b.contains("return await __azZproto.khoaTam(")).collect();
        assert_eq!(khoa_tam.len(), 1, "{ten}");
        assert!(khoa_tam[0].contains(&format!(r#"__azZproto.khoaTam("lan-1", "{sync}")"#)), "{ten}");
    }
}

#[test]
fn phien_luon_gui_591() {
    // Zalo từ chối 590 (error_code) → lỗi, vẫn gửi 591 lý do 2
    let c = chrome_phien(EK, &serde_json::Map::new());
    let n = NgheWsGia::moi();
    n.tra_ws(Ok(json!({"error_code": 3, "error_message": "không cho", "data": {}})));
    tra_ok(&n);
    let e = chay(&c, None, &n, &cau_hinh_mac_dinh()).map(|_| ()).unwrap_err();
    assert_eq!(thong_bao(&e), "Zalo từ chối yêu cầu đồng bộ: không cho");
    assert_eq!(n.da_gui().iter().map(|y| y.cmd).collect::<Vec<_>>(), vec![590, 591]);
    assert_eq!(ly_do_591(&n), vec![2]);
    // mã trong data.err, không có thông báo → ghi mã
    let n = NgheWsGia::moi();
    n.tra_ws(Ok(json!({"error_code": 0, "error_message": "", "data": {"err": 7}})));
    tra_ok(&n);
    let e = chay(&c, None, &n, &cau_hinh_mac_dinh()).map(|_| ()).unwrap_err();
    assert_eq!(thong_bao(&e), "Zalo từ chối yêu cầu đồng bộ: 7");
    assert_eq!(ly_do_591(&n), vec![2]);
    // gửi 590 hỏng (socket đóng) → lỗi đó, vẫn thử 591
    let n = NgheWsGia::moi();
    n.tra_ws(Err("socket đóng".into()));
    tra_ok(&n);
    let e = chay(&c, None, &n, &cau_hinh_mac_dinh()).map(|_| ()).unwrap_err();
    assert_eq!(thong_bao(&e), "socket đóng");
    assert_eq!(ly_do_591(&n), vec![2]);
    // 591 hỏng không đổi kết quả: phiên xong vẫn trả dữ liệu
    let c = chrome_phien(EK, &serde_json::Map::new());
    let n = NgheWsGia::moi();
    tra_ok(&n);
    n.tra_ws(Err("hết giờ".into()));
    n.su_kien_dong_bo(trang_thai(4));
    n.su_kien_dong_bo(su_kien("transfer_error", json!({"idx": 0, "isLast": true, "errorCode": 2, "scopes": [{"partition": "group/5"}]})));
    let kq = chay(&c, None, &n, &cau_hinh_mac_dinh()).unwrap();
    assert_eq!((kq.khuc.len(), kq.loi), (0, vec![json!({"partition": "group/5", "code": 2})]));
    assert_eq!(ly_do_591(&n), vec![1]);
    // tab không sinh được khoá tạm: chưa gửi gì lên Zalo nên không có 591
    let c = ChromeGia::tab_zalo();
    c.tra_loi("Runtime.evaluate", Ok(json!({"result": {"type": "object", "value": {"loi": "mat_lan"}}})));
    let n = NgheWsGia::moi();
    let e = chay(&c, None, &n, &cau_hinh_mac_dinh()).map(|_| ()).unwrap_err();
    assert_eq!(thong_bao(&e), LOI_TAI_LAI_GIUA_CHUNG);
    assert!(n.da_gui().is_empty());
}

#[test]
fn tu_choi_bao_loi_tieng_viet() {
    for (ma, chu) in [
        (6, "Điện thoại đã từ chối yêu cầu đồng bộ"),
        (7, "Đồng bộ đã bị huỷ trên điện thoại"),
        (8, "Điện thoại đang đồng bộ với thiết bị khác"),
        (9, "Điện thoại không đủ bộ nhớ để đồng bộ"),
        (10, "Điện thoại đã đăng xuất Zalo"),
    ] {
        let c = chrome_phien(EK, &serde_json::Map::new());
        let n = NgheWsGia::moi();
        tra_ok(&n);
        tra_ok(&n);
        n.su_kien_dong_bo(trang_thai(3));
        n.su_kien_dong_bo(trang_thai(ma));
        let e = chay(&c, None, &n, &cau_hinh_mac_dinh()).map(|_| ()).unwrap_err();
        assert_eq!(thong_bao(&e), chu, "trạng thái {ma}");
        assert_eq!(ly_do_591(&n), vec![2], "trạng thái {ma}");
        assert_eq!(n.tien_trinh().last().unwrap()["trang_thai"], json!(ma));
    }
}

#[test]
fn het_gio_xac_nhan() {
    let ngan = CauHinhPhien { cho_xac_nhan: Duration::from_millis(300), cho_lo: Duration::from_millis(300), ..cau_hinh_mac_dinh() };
    for (su_kien_dat, chu) in [
        (vec![trang_thai(3)], "Chưa xác nhận đồng bộ trên điện thoại kịp lúc"),
        (vec![], "Điện thoại không trả lời yêu cầu đồng bộ: kiểm tra điện thoại đang online"),
        (vec![trang_thai(2)], "Điện thoại không online lại kịp lúc"),
        (vec![trang_thai(4), su_kien("upload_batch", json!({"idx": 0, "isLast": false, "err": 0, "msgUrl": "https://x/0", "batchType": 2}))],
         "Điện thoại ngừng gửi dữ liệu đồng bộ"),
    ] {
        let c = chrome_phien(EK, &serde_json::Map::new());
        let n = NgheWsGia::moi();
        for _ in 0..3 {
            tra_ok(&n);
        }
        for e in su_kien_dat {
            n.su_kien_dong_bo(e);
        }
        let bat_dau = Instant::now();
        let e = chay(&c, None, &n, &ngan).map(|_| ()).unwrap_err();
        let da = bat_dau.elapsed();
        assert_eq!(thong_bao(&e), chu);
        assert!(da >= Duration::from_millis(300) && da < Duration::from_secs(3), "{chu}: {da:?}");
        assert_eq!(ly_do_591(&n), vec![2], "{chu}");
    }
}

/// Kênh của lời gọi bị huỷ ngay sau khi phiên nhận sự kiện đồng bộ đầu tiên (`con_song` sai, như route đã thôi chờ).
struct KenhHuy {
    c: ChromeGia,
    n: NgheWsGia,
}

impl KenhChrome for KenhHuy {
    fn lenh(&self, phien: Option<&str>, method: &str, params: Value, het_gio: Duration) -> Result<Value, String> {
        self.c.lenh(phien, method, params, het_gio)
    }
    fn nhan_su_kien(&self, cho: Duration) -> Option<SuKienCdp> {
        self.c.nhan_su_kien(cho)
    }
    fn con_song(&self) -> bool {
        self.n.so_su_kien_da_lay() == 0
    }
}

#[test]
fn huy_giua_chung_gui_591() {
    let c = chrome_phien(EK, &serde_json::Map::new());
    let n = NgheWsGia::moi();
    tra_ok(&n);
    tra_ok(&n);
    n.su_kien_dong_bo(trang_thai(3));
    n.su_kien_dong_bo(trang_thai(4));
    let k = KenhHuy { c: c.clone(), n: n.clone() };
    let e = chay(&c, Some(&k), &n, &cau_hinh_mac_dinh()).map(|_| ()).unwrap_err();
    assert_eq!(thong_bao(&e), "Đã huỷ");
    assert_eq!(n.so_su_kien_da_lay(), 1, "dừng ngay sau sự kiện đầu");
    let sync = n.da_gui()[0].data["syncId"].clone();
    // 591 lý do 0 qua kết nối của app (kênh của lời gọi đã thôi)
    assert_eq!(n.da_gui_thang().iter().map(|y| (y.cmd, y.data.clone())).collect::<Vec<_>>(),
               vec![(591, json!({"syncId": sync, "toDevice": 0, "reason": 0}))]);
    assert_eq!(n.da_gui().iter().map(|y| y.cmd).collect::<Vec<_>>(), vec![590, 591]);
}

#[test]
fn tai_lai_tab_giua_dong_bo() {
    let c = ChromeGia::tab_zalo();
    c.tra_loi_khi("Runtime.evaluate", |p| bieu_thuc(p).contains("return await __azZproto.khoaTam("),
                  Ok(json!({"result": {"type": "object", "value": {"ek": EK}}})));
    c.tra_loi_khi("Runtime.evaluate", |p| bieu_thuc(p).contains("return await __azZproto.giaiLo("),
                  Ok(json!({"result": {"type": "object", "value": {"loi": "mat_lan"}}})));
    let n = NgheWsGia::moi();
    tra_ok(&n);
    tra_ok(&n);
    n.su_kien_dong_bo(trang_thai(4));
    n.su_kien_dong_bo(su_kien("upload_batch", json!({"idx": 0, "isLast": true, "err": 0, "msgUrl": "https://x/0", "batchType": 2})));
    let e = chay(&c, None, &n, &cau_hinh_mac_dinh()).map(|_| ()).unwrap_err();
    assert_eq!(thong_bao(&e), LOI_TAI_LAI_GIUA_CHUNG);
    // như zca-js: phiên trên điện thoại đã xong (591 lý do 1) trước khi tab tải và giải lô
    assert_eq!(n.da_gui().iter().map(|y| y.cmd).collect::<Vec<_>>(), vec![590, 591]);
    assert_eq!(ly_do_591(&n), vec![1]);
}

#[test]
fn tien_trinh_trang_thai_dien_thoai() {
    let c = chrome_phien(EK, &serde_json::Map::new());
    let n = NgheWsGia::moi();
    for _ in 0..3 {
        tra_ok(&n);
    }
    for t in [3, 2, 1, 4, 5] {
        n.su_kien_dong_bo(trang_thai(t));
    }
    n.su_kien_dong_bo(su_kien("transfer_status", json!({"status": "khong-so"})));
    n.su_kien_dong_bo(su_kien("transfer_error", json!({"idx": 0, "isLast": true, "err": 4})));
    chay(&c, None, &n, &cau_hinh_mac_dinh()).unwrap();
    assert_eq!(n.tien_trinh(), vec![
        json!({"loai": "dien_thoai", "trang_thai": 3, "chu": "Hãy xác nhận trên điện thoại"}),
        json!({"loai": "dien_thoai", "trang_thai": 2, "chu": "Điện thoại đang chạy nền, đang đánh thức"}),
        json!({"loai": "dien_thoai", "trang_thai": 1, "chu": "Điện thoại đang online"}),
        json!({"loai": "dien_thoai", "trang_thai": 4, "chu": "Đã xác nhận trên điện thoại, đang nhận dữ liệu"}),
        json!({"loai": "dien_thoai", "trang_thai": 5, "chu": "Điện thoại đồng bộ không cần xác nhận"}),
        json!({"loai": "dien_thoai", "trang_thai": null, "chu": "Trạng thái điện thoại không rõ"}),
    ]);
    // 592 đánh thức đúng một lần, ngay sau trạng thái 2
    assert_eq!(n.da_gui().iter().map(|y| y.cmd).collect::<Vec<_>>(), vec![590, 592, 591]);
    let sync = n.da_gui()[0].data["syncId"].clone();
    assert_eq!(n.da_gui()[1].data, json!({"syncId": sync, "toDevice": 0}));
}

#[test]
fn bo_nghe_mac_dinh_khong_co_dong_bo() {
    struct KhongNghe;
    impl BoNgheHam for KhongNghe {
        fn dung_nghe(&self) {}
    }
    assert!(KhongNghe.cho_dong_bo("s", Duration::ZERO).is_err());
    KhongNghe.bao_tien_trinh(json!({"loai": "x"}));
}

// ---- Task 13: syncMessages trọn vẹn (hội thoại, tin, đổi id) ----

use common::yeu_cau::{params_ma_hoa, yeu_cau_tu};
use productplanner::autozalo::ham::{goi_ham, LOI_KHONG_CO_KENH_WS};
use productplanner::autozalo::mahoa::{giai_aes, ma_hoa_aes};

const HTML_ZALO: &str = r#"<html><head><link rel="prefetch" href="https://zalo-chat-static.zadn.vn/v1/sync-v2-worker.0123abcd.js"></head></html>"#;

/// Tab Zalo đủ cho `syncMessages`: HTML có tên worker, `__azZproto` (nạp, mở lần → `ik`, khoá tạm → `EK`, giải lô theo
/// URL như `chrome_phien`, đóng lần) và `decryptGlobalID` trả bảng `tra_id`.
fn chrome_dong_bo(ik: &str, tep: &serde_json::Map<String, Value>, tra_id: &Value) -> ChromeGia {
    let c = chrome_phien(EK, tep);
    c.tra_loi("Page.getResourceTree", Ok(json!({"frameTree": {"frame": {"id": "F1", "url": "https://chat.zalo.me/"}, "resources": []}})));
    c.tra_loi_khi("Page.getResourceContent", |p| p["frameId"] == "F1", Ok(json!({"content": HTML_ZALO, "base64Encoded": false})));
    for (ham, gia_tri) in [("nap", json!({})), ("moLan", json!({"ik": ik})), ("dongLan", json!({}))] {
        let dau = format!("return await __azZproto.{ham}(");
        c.tra_loi_khi("Runtime.evaluate", move |p| bieu_thuc(p).contains(&dau), Ok(json!({"result": {"type": "object", "value": gia_tri}})));
    }
    let nc = ngu_canh();
    let trong = json!({"error_code": 0, "error_message": "", "data": {"data": tra_id}}).to_string();
    let text = json!({"error_code": 0, "error_message": "", "data": ma_hoa_aes(&nc.zpw_enk, &trong).unwrap()}).to_string();
    c.tra_loi_khi("Runtime.evaluate", |p| bieu_thuc(p).contains("fetch(") && bieu_thuc(p).contains("/api/gid/decrypt"),
                  Ok(json!({"result": {"type": "object", "value": {"status": 200, "text": text}}})));
    c
}

/// `syncMessages(options)`: tham số theo tên như mọi hàm (`{"options": {...}}`).
fn goi_dong_bo(c: &ChromeGia, n: Option<&NgheWsGia>, he: &HeThongGia, tuy_chon: &Value) -> Result<Value, LoiGoi> {
    goi_tho(c, n, he, &json!({"options": tuy_chon}))
}

fn goi_tho(c: &ChromeGia, n: Option<&NgheWsGia>, he: &HeThongGia, p: &Value) -> Result<Value, LoiGoi> {
    let (t, nc) = (tab(), ngu_canh());
    let mt = MoiTruong { kenh: c, tab: &t, nc: &nc, he, nghe: n.map(|n| n as &dyn BoNgheHam) };
    goi_ham(&mt, "syncMessages", p)
}

/// Các lần `decryptGlobalID`: danh sách id của từng lần (giải `params` của yêu cầu).
fn cac_lan_giai_id(c: &ChromeGia) -> Vec<Vec<String>> {
    let nc = ngu_canh();
    c.cac_fetch()
        .iter()
        .filter(|bt| bt.contains("/api/gid/decrypt"))
        .map(|bt| {
            let (url, _, body) = yeu_cau_tu(bt);
            let ts: Value = serde_json::from_str(&giai_aes(&nc.zpw_enk, &params_ma_hoa(&url, body.as_deref()).unwrap()).unwrap()).unwrap();
            serde_json::from_str(ts["globalUids"].as_str().unwrap()).unwrap()
        })
        .collect()
}

/// Lệnh gửi `{cmd, data}`, `syncId` và `ek` thay bằng `<sync>`, `<ek>`.
fn lenh_gui_chuan(ds: &[Value]) -> Vec<Value> {
    ds.iter()
        .map(|g| {
            let mut g = g.clone();
            if g["data"].get("syncId").is_some() {
                g["data"]["syncId"] = json!(SYNC_BAT_KY);
            }
            if g["data"].get("ek").is_some() {
                g["data"]["ek"] = json!("<ek>");
            }
            g
        })
        .collect()
}

fn lenh_gui_cua(n: &NgheWsGia) -> Vec<Value> {
    lenh_gui_chuan(&n.da_gui().iter().map(|y| json!({"cmd": y.cmd, "data": y.data})).collect::<Vec<_>>())
}

/// Các hàm `__azZproto` đã gọi trong tab, theo thứ tự.
fn cac_ham_zproto(c: &ChromeGia) -> Vec<String> {
    c.da_goi()
        .iter()
        .filter_map(|(_, m, p)| {
            let b = bieu_thuc(p);
            let i = b.rfind("return await __azZproto.")? + "return await __azZproto.".len();
            (m == "Runtime.evaluate").then(|| b[i..].split('(').next().unwrap().to_owned())
        })
        .collect()
}

/// Tiến trình bỏ chữ hiện cho người dùng (chỉ so số).
fn tien_trinh_so(n: &NgheWsGia) -> Vec<Value> {
    n.tien_trinh()
        .into_iter()
        .map(|mut t| {
            t.as_object_mut().unwrap().remove("chu");
            t
        })
        .collect()
}

#[test]
fn khop_zca_js_dong_bo_tron() {
    let fx = fixture("tron");
    let c = chrome_dong_bo(fx["ik"].as_str().unwrap(), fx["lo_tep_b64"].as_object().unwrap(), &fx["tra_id"]);
    let n = NgheWsGia::moi();
    for _ in fx["gui"].as_array().unwrap() {
        tra_ok(&n);
    }
    for phien in fx["phien"].as_array().unwrap() {
        for e in phien.as_array().unwrap() {
            n.su_kien_dong_bo(e.clone());
        }
    }
    let kq = goi_dong_bo(&c, Some(&n), &HeThongGia::moi(), &fx["tuy_chon"]).unwrap();
    assert_eq!(kq["conversations"], fx["ket_qua"]["conversations"]);
    assert_eq!(kq["errors"], fx["ket_qua"]["errors"]);
    assert_eq!(kq["tu_ms"], fx["tuy_chon"]["from"]);
    assert_eq!(lenh_gui_cua(&n), lenh_gui_chuan(fx["gui"].as_array().unwrap()));
    let giai_id: Vec<Vec<String>> = serde_json::from_value(fx["giai_id"].clone()).unwrap();
    assert_eq!(cac_lan_giai_id(&c), giai_id);
    assert_eq!(n.cac_luot(), vec!["decryptGlobalID"], "mỗi lần decryptGlobalID xin một lượt");
    let mong: Vec<Value> = fx["tien_trinh"]
        .as_array()
        .unwrap()
        .iter()
        .map(|t| match t["type"].as_str().unwrap() {
            "device_status" => json!({"loai": "dien_thoai", "trang_thai": t["status"]}),
            "conversations" => json!({"loai": "hoi_thoai", "tong": t["total"]}),
            _ => json!({"loai": "tin", "hoi_thoai": t["conversations"], "tong_hoi_thoai": t["totalConversations"], "tin": t["messages"]}),
        })
        .collect();
    assert_eq!(tien_trinh_so(&n), mong);
    assert_eq!(cac_ham_zproto(&c), ["nap", "moLan", "khoaTam", "giaiLo", "khoaTam", "giaiLo", "giaiLo", "dongLan"]);
}

#[test]
fn messages_false_chi_hoi_thoai() {
    let fx = fixture("tron");
    let c = chrome_dong_bo(fx["ik"].as_str().unwrap(), fx["lo_tep_b64"].as_object().unwrap(), &fx["tra_id"]);
    let n = NgheWsGia::moi();
    tra_ok(&n);
    tra_ok(&n);
    for e in fx["phien"][0].as_array().unwrap() {
        n.su_kien_dong_bo(e.clone());
    }
    let mut p = fx["tuy_chon"].clone();
    p["messages"] = json!(false);
    let kq = goi_dong_bo(&c, Some(&n), &HeThongGia::moi(), &p).unwrap();
    let mut mong = fx["ket_qua"]["conversations"].clone();
    for ht in mong.as_array_mut().unwrap() {
        ht["messages"] = json!([]);
    }
    assert_eq!(kq["conversations"], mong);
    assert_eq!(kq["errors"], json!([]));
    assert_eq!(n.da_gui().iter().map(|y| y.cmd).collect::<Vec<_>>(), vec![590, 591], "chỉ một phiên");
    assert_eq!(cac_lan_giai_id(&c), vec![vec!["nz-1", "nz-g", "nz-q"]]);
    assert!(!n.tien_trinh().iter().any(|t| t["loai"] == "tin"));
}

// protobuf tối thiểu cho khúc hội thoại (`sync/proto.ts`)
fn varint(mut n: u64) -> Vec<u8> {
    let mut ra = Vec::new();
    loop {
        let b = (n & 0x7f) as u8;
        n >>= 7;
        if n == 0 {
            ra.push(b);
            return ra;
        }
        ra.push(b | 0x80);
    }
}
fn pb_so(truong: u64, n: u64) -> Vec<u8> {
    [varint(truong << 3), varint(n)].concat()
}
fn pb_byte(truong: u64, b: &[u8]) -> Vec<u8> {
    [varint((truong << 3) | 2), varint(b.len() as u64), b.to_vec()].concat()
}

/// Tệp lô một khúc: khúc hội thoại (nền tảng 1) gồm `so` hội thoại 1-1 `nz-<i>`, `lastTs` = 1765000000000 + i.
fn tep_hoi_thoai(so: u64) -> String {
    let mut khuc = pb_so(1, 1);
    for i in 0..so {
        let ht = [pb_byte(1, format!("nz-{i}").as_bytes()), pb_so(2, 1), pb_so(4, 1_765_000_000_000 + i), pb_so(5, 7), pb_so(6, 8)].concat();
        khuc.extend(pb_byte(2, &ht));
    }
    let nen = ruzstd::encoding::compress_to_vec(&khuc[..], ruzstd::encoding::CompressionLevel::Fastest);
    STANDARD.encode([(nen.len() as u32).to_le_bytes().to_vec(), nen].concat())
}

/// Sự kiện và câu trả lời cho phiên hội thoại (một lô metadata ở `ht.bin`) và `so_phien_tin` phiên tin (mỗi phiên một
/// lô lỗi không có partition).
fn dat_dong_bo_hoi_thoai(n: &NgheWsGia, so_phien_tin: usize) {
    let url = "https://f21-org.zdn.test/sync/ht.bin";
    n.su_kien_dong_bo(trang_thai(4));
    n.su_kien_dong_bo(su_kien("upload_batch", json!({"idx": 0, "isLast": true, "err": 0, "msgUrl": url, "batchType": 2})));
    for _ in 0..so_phien_tin {
        n.su_kien_dong_bo(trang_thai(4));
        n.su_kien_dong_bo(su_kien("transfer_error", json!({"idx": 0, "isLast": true, "errorCode": 1})));
    }
    for _ in 0..2 * (1 + so_phien_tin) {
        tra_ok(n);
    }
}

#[test]
fn tren_30_hoi_thoai_chia_phien() {
    let n = NgheWsGia::moi();
    dat_dong_bo_hoi_thoai(&n, 2);
    let mut tep = serde_json::Map::new();
    tep.insert("https://f21-org.zdn.test/sync/ht.bin".into(), json!(tep_hoi_thoai(31)));
    let c = chrome_dong_bo(IK, &tep, &json!({}));
    let kq = goi_dong_bo(&c, Some(&n), &HeThongGia::moi(), &json!({"from": 1764000000000_i64})).unwrap();
    let yeu_cau: Vec<Value> = n.da_gui().iter().filter(|y| y.cmd == 590).map(|y| y.data.clone()).collect();
    assert_eq!(yeu_cau.iter().map(|d| d["ussidx"].clone()).collect::<Vec<_>>(), [json!(0), json!(1), json!(2)]);
    assert_eq!(yeu_cau.iter().map(|d| (d["req"]["type"].clone(), d["req"]["priority"].clone())).collect::<Vec<_>>(),
               [(json!("conversation"), json!(0)), (json!("message"), json!(2)), (json!("message"), json!(2))]);
    let q1 = yeu_cau[1]["req"]["queries"].as_array().unwrap();
    assert_eq!((q1.len(), yeu_cau[2]["req"]["queries"].as_array().unwrap().len()), (30, 1));
    assert_eq!(q1[0], json!({"partition": "oneone/nz-0", "from": 1764000000000_i64, "to": 1765000000000_i64, "limit": 2147483647}));
    assert_eq!(yeu_cau[2]["req"]["queries"][0]["partition"], "oneone/nz-30");
    assert_eq!(yeu_cau[0]["req"]["queries"], json!([{"partition": "", "from": 1764000000000_i64, "to": 9007199254740991_i64, "limit": 2147483647}]));
    let tin: Vec<Value> = tien_trinh_so(&n).into_iter().filter(|t| t["loai"] != "dien_thoai").collect();
    assert_eq!(tin, vec![
        json!({"loai": "hoi_thoai", "tong": 31}),
        json!({"loai": "tin", "hoi_thoai": 30, "tong_hoi_thoai": 31, "tin": 0}),
        json!({"loai": "tin", "hoi_thoai": 31, "tong_hoi_thoai": 31, "tin": 0}),
    ]);
    let ht = kq["conversations"].as_array().unwrap();
    assert_eq!((ht.len(), ht[0]["partition"].clone(), ht[0]["threadId"].clone()), (31, json!("oneone/nz-30"), Value::Null));
}

#[test]
fn doi_id_50_moi_lan() {
    let n = NgheWsGia::moi();
    dat_dong_bo_hoi_thoai(&n, 0);
    let mut tep = serde_json::Map::new();
    tep.insert("https://f21-org.zdn.test/sync/ht.bin".into(), json!(tep_hoi_thoai(120)));
    let tra: serde_json::Map<String, Value> = (0..120).map(|i| (format!("nz-{i}"), json!(format!("{}", 1_000_000_000_000_000_000_u64 + i)))).collect();
    let c = chrome_dong_bo(IK, &tep, &Value::Object(tra));
    let kq = goi_dong_bo(&c, Some(&n), &HeThongGia::moi(), &json!({"from": 1, "messages": false})).unwrap();
    let lan = cac_lan_giai_id(&c);
    assert_eq!(lan.iter().map(Vec::len).collect::<Vec<_>>(), [50, 50, 20]);
    assert_eq!((lan[0][0].as_str(), lan[2][19].as_str()), ("nz-0", "nz-119"));
    assert_eq!(n.cac_luot(), vec!["decryptGlobalID"; 3]);
    assert_eq!(kq["conversations"][0]["threadId"], "1000000000000000119");
}

#[test]
fn mac_dinh_tu_14_ngay_truoc() {
    // HeThongGia: 2026-11-05 09:30 giờ máy (UTC+7) → 0 giờ 22/10/2026 giờ máy = 2026-10-21T17:00Z
    let n = NgheWsGia::moi();
    tra_ok(&n);
    tra_ok(&n);
    n.su_kien_dong_bo(trang_thai(4));
    n.su_kien_dong_bo(su_kien("transfer_error", json!({"idx": 0, "isLast": true, "errorCode": 1})));
    let c = chrome_dong_bo(IK, &serde_json::Map::new(), &json!({}));
    let kq = goi_tho(&c, Some(&n), &HeThongGia::moi(), &json!({})).unwrap();
    assert_eq!(kq, json!({"conversations": [], "errors": [], "tu_ms": 1792602000000_i64}), "thiếu options → mặc định");
    let d = &n.da_gui()[0].data;
    assert_eq!((d["req"]["queries"][0]["from"].clone(), d["deviceName"].clone()), (json!(1792602000000_i64), json!("Chrome - Windows")));
    assert!(cac_lan_giai_id(&c).is_empty(), "không có id thì không gọi decryptGlobalID");
}

#[test]
fn tham_so_sai() {
    for tc in [json!({"from": "hôm qua"}), json!({"from": 1.5}), json!({"deviceName": 5}), json!({"messages": "có"}),
               json!({"confirmTimeout": "60"}), json!({"batchTimeout": -1}), json!([1]), json!("x")] {
        let c = chrome_dong_bo(IK, &serde_json::Map::new(), &json!({}));
        let n = NgheWsGia::moi();
        assert!(matches!(goi_dong_bo(&c, Some(&n), &HeThongGia::moi(), &tc), Err(LoiGoi::ThamSo(_))), "{tc}");
        assert!(c.da_goi().is_empty() && n.da_gui().is_empty(), "{tc}: tham số sai không gửi gì");
    }
    // tham số không phải đối tượng tên → tham số
    let c = chrome_dong_bo(IK, &serde_json::Map::new(), &json!({}));
    assert!(matches!(goi_tho(&c, Some(&NgheWsGia::moi()), &HeThongGia::moi(), &json!([1])), Err(LoiGoi::ThamSo(_))));
    assert!(c.da_goi().is_empty());
    // không có bộ nghe (kênh gửi WebSocket) → lỗi, không lệnh CDP nào
    let c = chrome_dong_bo(IK, &serde_json::Map::new(), &json!({}));
    assert_eq!(goi_dong_bo(&c, None, &HeThongGia::moi(), &json!({})), Err(LoiGoi::Zalo(LoiZalo::Tab(LOI_KHONG_CO_KENH_WS.into()))));
    assert!(c.da_goi().is_empty());
}

#[test]
fn dong_lan_ca_khi_loi() {
    let n = NgheWsGia::moi();
    tra_ok(&n);
    tra_ok(&n);
    n.su_kien_dong_bo(trang_thai(7));
    let c = chrome_dong_bo(IK, &serde_json::Map::new(), &json!({}));
    let e = goi_dong_bo(&c, Some(&n), &HeThongGia::moi(), &json!({})).unwrap_err();
    assert_eq!(thong_bao(&e), "Đồng bộ đã bị huỷ trên điện thoại");
    assert_eq!(cac_ham_zproto(&c), ["nap", "moLan", "khoaTam", "dongLan"]);
}
