//! P5 Task 9: bù tin lỡ tự động — sau mỗi khoá mã hoá mới, AutoZalo xin 510/511/610/611 từ mốc đã lưu, lật trang theo
//! `more`, báo kết quả. Câu trả lời chỉ tới khi `mot_vong` xử lý sự kiện CDP, nên test bơm `mot_vong` trong lúc luồng
//! `autozalo-bu` chờ.
mod common;

use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::{Duration, Instant};

use common::khung_ws::{doc_khung_gui, khoa_gia, khung_khoa, khung_ma_hoa, nhan};
use common::{ChromeGia, HeThongGia};
use productplanner::autozalo::bu_tin::{KetQuaBu, CACH_TOI_THIEU_MS, HANG_DOI, TRANG_TOI_DA};
use productplanner::autozalo::chrome::TabZalo;
use productplanner::autozalo::kho;
use productplanner::autozalo::nen::{mot_vong, MayNen};
use productplanner::autozalo::phien::NguCanh;
use productplanner::paths::Paths;
use productplanner::server::{self, ServerHandle};
use serde_json::{json, Value};

const URL_WS: &str = "wss://ws1-msg.chat.zalo.me/?zpw_ver=701";
const UID: &str = "8000000000000000001";

fn app() -> (tempfile::TempDir, ServerHandle) {
    let t = tempfile::tempdir().unwrap();
    let h = server::build(0, Paths::tai(t.path(), None, None), Arc::new(HeThongGia::moi()), false).unwrap();
    (t, h)
}

fn tab() -> TabZalo {
    TabZalo { target_id: "T-ZALO".into(), phien: "S-ZALO".into() }
}

fn nc() -> NguCanh {
    NguCanh {
        imei: "imei-gia".into(),
        ua: "UA".into(),
        language: "vi".into(),
        api_type: 30,
        api_version: 701,
        zpw_enk: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=".into(),
        uid: UID.into(),
        service_map: json!({}),
        ws: vec!["wss://ws1-msg.chat.zalo.me".into()],
        settings: json!({}),
        extra_ver: json!({}),
    }
}

fn dat(h: &ServerHandle, khoa: &str, v: Value) {
    assert_eq!(h.app.goi("autozalo_cai_dat_set", &json!({"khoa": khoa, "gia_tri": v})).1, 200, "{khoa}");
}

fn bat_bu(h: &ServerHandle) {
    dat(h, "bu.bat", json!(true));
    dat(h, "gioi_han.don_toi_da", json!(50));
}

fn dat_moc(h: &ServerHandle, hang_doi: &str, moc: &str) {
    h.app.run_locked(|c| kho::ghi_cai_dat(c, &format!("bu.moc.{hang_doi}"), &json!(moc)).unwrap());
}

/// Câu trả lời giả theo kịch bản `(cmd, thân khung gửi, số thứ tự khung của cmd đó từ 1) → data` (chưa có reqId).
type KichBan = Arc<dyn Fn(u16, &Value, usize) -> Value + Send + Sync>;

fn zalo_tra_loi(c: &ChromeGia, khoa: &str, kb: KichBan) {
    let khoa = khoa.to_owned();
    let dem: Arc<Mutex<HashMap<u16, usize>>> = Arc::default();
    c.khi_goi("Runtime.callFunctionOn", move |p| {
        if !p["functionDeclaration"].as_str().unwrap_or("").contains(".send(") {
            return vec![];
        }
        use base64::Engine;
        let b = base64::engine::general_purpose::STANDARD.decode(p["arguments"][0]["value"].as_str().unwrap()).unwrap();
        let ((_, cmd, sub), than) = doc_khung_gui(&b);
        let n = {
            let mut d = dem.lock().unwrap();
            let e = d.entry(cmd).or_insert(0);
            *e += 1;
            *e
        };
        let mut data = kb(cmd, &than, n);
        data["reqId"] = than["req_id"].clone();
        let goi = json!({"error_code": 0, "error_message": "", "data": data}).to_string();
        vec![nhan("R1", &khung_ma_hoa(&khoa, cmd, sub, &goi))]
    });
}

fn tin(id: &str) -> Value {
    json!({"msgId": id, "uidFrom": "8123456789012345678", "idTo": "0", "content": "x", "msgType": "webchat", "ts": "1733300000123"})
}

fn bay_to(id: &str) -> Value {
    json!({"msgId": id, "uidFrom": "8123456789012345678", "idTo": "9000000000000000001", "cliMsgId": "7",
        "content": "{\"rMsg\":[{\"gMsgID\":1000000000080,\"cMsgID\":6,\"msgType\":1}],\"rIcon\":\"/-heart\",\"rType\":5,\"source\":6}",
        "ts": "1733300000123"})
}

/// Trả lời rỗng, hết trang.
fn trong_tra() -> KichBan {
    Arc::new(|cmd, _, _| match cmd {
        510 => json!({"msgs": [], "more": 0}),
        511 => json!({"groupMsgs": [], "more": 0}),
        610 => json!({"reacts": [], "more": 0}),
        _ => json!({"reactGroups": [], "more": 0}),
    })
}

/// Chrome giả đã nối, chưa có khoá: sau đó `day_khoa` đẩy khung khoá.
fn noi(h: &ServerHandle, khoa: &str, kb: KichBan) -> (ChromeGia, MayNen) {
    let c = ChromeGia::moi();
    c.tra_loi("Target.getTargetInfo", Ok(json!({"targetInfo": {"targetId": "T-ZALO", "type": "page", "url": "https://chat.zalo.me/"}})));
    c.tra_loi("Page.getFrameTree", Ok(json!({"frameTree": {"frame": {"id": "F1", "url": "https://chat.zalo.me/"}}})));
    c.tra_loi("Page.createIsolatedWorld", Ok(json!({"executionContextId": 5})));
    c.co_socket_zalo(URL_WS);
    zalo_tra_loi(&c, khoa, kb);
    h.app.autozalo.dat_cho_test(Arc::new(c.clone()), tab(), nc());
    (c, MayNen::moi())
}

fn day_khoa(c: &ChromeGia, khoa: &str) {
    c.day_su_kien(nhan("R1", &khung_khoa(khoa)));
}

fn so_khung(c: &ChromeGia) -> usize {
    c.cac_khung_gui().len()
}

fn dong_bu(h: &ServerHandle) -> Vec<(String, String)> {
    h.app.run_locked(|c| {
        let mut st = c.prepare("SELECT ket_qua, tham_so_rut_gon FROM az.goi WHERE ham = 'bu_tin_lo' ORDER BY id").unwrap();
        st.query_map([], |r| Ok((r.get(0)?, r.get(1)?))).unwrap().map(Result::unwrap).collect()
    })
}

/// Bơm `mot_vong` (đồng hồ `luc`) tới khi nhật ký có `n` dòng `bu_tin_lo` (tối đa 5 s).
fn cho_bu(h: &ServerHandle, m: &mut MayNen, luc: i64, n: usize) {
    let han = Instant::now() + Duration::from_secs(5);
    while Instant::now() < han {
        mot_vong(&h.app, m, luc);
        if dong_bu(h).len() >= n {
            return;
        }
        thread::sleep(Duration::from_millis(5));
    }
    panic!("chưa có {n} lần bù sau 5 s: {:?}", dong_bu(h));
}

/// Bơm `mot_vong` một lúc ngắn (không đợi gì cả).
fn bom(h: &ServerHandle, m: &mut MayNen, luc: i64, ms: u64) {
    let han = Instant::now() + Duration::from_millis(ms);
    while Instant::now() < han {
        mot_vong(&h.app, m, luc);
        thread::sleep(Duration::from_millis(5));
    }
}

fn so_su_kien_bu(h: &ServerHandle) -> usize {
    h.app.autozalo.su_kien_tu(0).0.iter().filter(|(_, v)| v["du_lieu"]["bu"] == json!(true)).count()
}

fn da_goi_truy_van(c: &ChromeGia) -> usize {
    c.da_goi().iter().filter(|(_, m, _)| m == "Runtime.queryObjects").count()
}

#[test]
fn bu_khi_co_khoa_moi_va_cong_tac_bat() {
    let (_t, h) = app();
    bat_bu(&h);
    for q in ["510_1", "511_1", "610_1", "611_1"] {
        dat_moc(&h, q, "100");
    }
    let k = khoa_gia(5);
    let kb: KichBan = Arc::new(|cmd, _, _| match cmd {
        510 => json!({"msgs": [tin("1000000000301"), tin("1000000000302")], "lastActionId": "200", "more": 0}),
        511 => json!({"groupMsgs": [], "lastActionId": "201", "more": 0}),
        610 => json!({"reacts": [bay_to("1000000000303")], "lastActionId": "202", "more": 0}),
        _ => json!({"reactGroups": [], "lastActionId": "203", "more": 0}),
    });
    let (c, mut m) = noi(&h, &k, kb);
    day_khoa(&c, &k);
    cho_bu(&h, &mut m, 0, 1);
    assert_eq!(so_khung(&c), 4);
    assert_eq!(so_su_kien_bu(&h), 3);
    let nk = dong_bu(&h);
    assert_eq!(nk, vec![("ok".to_owned(), "tin 2, bày tỏ 1, trang 4, đủ".to_owned())]);
    let v = h.app.autozalo.bu_gan_nhat().expect("có lần bù gần nhất");
    assert_eq!((v["tin"].clone(), v["bay_to"].clone(), v["trang"].clone()), (json!(2), json!(1), json!(4)));
    assert_eq!(v["thieu"], json!([]));
    assert_eq!(v["loi"], Value::Null);
    assert!(h.app.autozalo.dong_khay().contains("bù 2 tin"), "{}", h.app.autozalo.dong_khay());
    let tt = h.app.goi("autozalo_trang_thai", &json!({})).0;
    assert_eq!(tt["bu"]["tin"], json!(2));
    // mốc đã đẩy lên theo câu trả lời
    for _ in 0..3 {
        bom(&h, &mut m, 3_000, 20);
    }
    let moc = h.app.run_locked(|c| kho::doc_moc(c));
    assert_eq!(moc.get("510_1").map(String::as_str), Some("200"), "{moc:?}");
    // ghi vào DB, không trùng
    let n: i64 = h.app.run_locked(|c| c.query_row("SELECT COUNT(*) FROM az.su_kien WHERE loai = 'message'", [], |r| r.get(0)).unwrap());
    assert_eq!(n, 2);
}

#[test]
fn cong_tac_tat_khong_gui_khung() {
    let (_t, h) = app();
    for q in ["510_1", "511_1", "610_1", "611_1"] {
        dat_moc(&h, q, "100");
    }
    let k = khoa_gia(5);
    let (c, mut m) = noi(&h, &k, trong_tra());
    day_khoa(&c, &k);
    bom(&h, &mut m, 0, 150);
    assert_eq!(da_goi_truy_van(&c), 0);
    assert!(c.cac_khung_gui().is_empty());
    assert!(h.app.autozalo.bu_gan_nhat().is_none());
    // bật công tắc sau đó cũng không bù ngược: khoá cũ không còn chờ
    bat_bu(&h);
    bom(&h, &mut m, 100_000, 150);
    assert!(c.cac_khung_gui().is_empty());
}

#[test]
fn chua_co_moc_thi_khong_bu() {
    let (_t, h) = app();
    bat_bu(&h);
    dat_moc(&h, "610_1", "50"); // chỉ 610 có mốc
    let k = khoa_gia(5);
    let (c, mut m) = noi(&h, &k, trong_tra());
    day_khoa(&c, &k);
    cho_bu(&h, &mut m, 0, 1);
    let khung: Vec<_> = c.cac_khung_gui().iter().map(|b| doc_khung_gui(b).0).collect();
    assert_eq!(khung, vec![(1, 610, 1)]);
    // hoàn toàn không có mốc
    let (_t2, h2) = app();
    bat_bu(&h2);
    let (c2, mut m2) = noi(&h2, &k, trong_tra());
    day_khoa(&c2, &k);
    assert!(c2.cac_khung_gui().is_empty());
    bom(&h2, &mut m2, 0, 150);
    assert!(c2.cac_khung_gui().is_empty());
    assert!(dong_bu(&h2).is_empty());
    assert!(h2.app.autozalo.bu_gan_nhat().is_none());
    assert!(!h2.app.autozalo.dong_khay().contains("bù"), "{}", h2.app.autozalo.dong_khay());
}

#[test]
fn bu_cach_nhau_60_giay() {
    let (_t, h) = app();
    bat_bu(&h);
    dat_moc(&h, "510_1", "100");
    let k = khoa_gia(5);
    let (c, mut m) = noi(&h, &k, trong_tra());
    day_khoa(&c, &k);
    cho_bu(&h, &mut m, 0, 1);
    assert_eq!(so_khung(&c), 1);
    // khoá mới sau 10 s: chưa bù
    day_khoa(&c, &k);
    bom(&h, &mut m, 10_000, 150);
    assert_eq!(so_khung(&c), 1);
    assert_eq!(dong_bu(&h).len(), 1);
    // còn chờ: đủ 60 s thì bù, không cần khoá mới
    cho_bu(&h, &mut m, CACH_TOI_THIEU_MS, 2);
    assert_eq!(so_khung(&c), 2);
    // không còn chờ nữa
    bom(&h, &mut m, 3 * CACH_TOI_THIEU_MS, 150);
    assert_eq!(so_khung(&c), 2);
}

#[test]
fn lat_trang_toi_da_20() {
    let (_t, h) = app();
    bat_bu(&h);
    dat_moc(&h, "510_1", "100");
    let k = khoa_gia(5);
    let kb: KichBan = Arc::new(|cmd, _, n| {
        assert_eq!(cmd, 510);
        json!({"msgs": [], "lastActionId": (1000 + n).to_string(), "more": 1})
    });
    let (c, mut m) = noi(&h, &k, kb);
    day_khoa(&c, &k);
    cho_bu(&h, &mut m, 0, 1);
    let khung: Vec<Value> = c.cac_khung_gui().iter().map(|b| doc_khung_gui(b).1).collect();
    assert_eq!(khung.len(), TRANG_TOI_DA);
    assert_eq!(khung[0]["first"], json!(true));
    assert_eq!(khung[0]["lastId"], json!("100"));
    assert_eq!(khung[1]["first"], json!(false));
    assert_eq!(khung[1]["lastId"], json!("1001"));
    assert_eq!(khung[1]["preIds"], json!([]));
    assert_eq!(khung[19]["lastId"], json!("1019"));
    assert_eq!(h.app.autozalo.bu_gan_nhat().unwrap()["trang"], json!(20));
    // lần sau bắt đầu từ mốc của trang 20
    for _ in 0..3 {
        bom(&h, &mut m, 1_000, 20);
    }
    day_khoa(&c, &k);
    cho_bu(&h, &mut m, 60_000, 2);
    let khung: Vec<Value> = c.cac_khung_gui().iter().map(|b| doc_khung_gui(b).1).collect();
    assert_eq!(khung.len(), 2 * TRANG_TOI_DA);
    assert_eq!(khung[20]["first"], json!(true));
    assert_eq!(khung[20]["lastId"], json!("1020"));
}

#[test]
fn evict_bao_thieu() {
    let (_t, h) = app();
    bat_bu(&h);
    dat_moc(&h, "510_1", "100");
    let k = khoa_gia(5);
    let kb: KichBan = Arc::new(|_, _, _| json!({"msgs": [], "lastActionId": "150", "more": 0, "queueStatus": {"510_1": {"lastId": "100", "evict": 1}}}));
    let (c, mut m) = noi(&h, &k, kb);
    day_khoa(&c, &k);
    cho_bu(&h, &mut m, 0, 1);
    let v = h.app.autozalo.bu_gan_nhat().unwrap();
    assert_eq!(v["thieu"], json!(["510_1"]));
    assert_eq!(dong_bu(&h)[0].1, "tin 0, bày tỏ 0, trang 1, thiếu 510_1");
    assert!(h.app.autozalo.dong_khay().contains("bù thiếu"), "{}", h.app.autozalo.dong_khay());
    let kq = KetQuaBu { luc: 0, tin: 0, bay_to: 0, trang: 1, thieu: vec!["510_1".into()], loi: None };
    assert_eq!(
        kq.thong_bao().as_deref(),
        Some("Zalo không còn giữ đủ tin sau mốc (510_1); chat 1-1 dùng Đồng bộ từ điện thoại (syncMessages), nhóm dùng getCloudMessage")
    );
    assert_eq!(KetQuaBu { thieu: vec![], ..kq }.thong_bao(), None);
}

#[test]
fn hang_doi_dung_bang_quan_sat() {
    assert_eq!(HANG_DOI, [("510_1", 510), ("511_1", 511), ("610_1", 610), ("611_1", 611)]);
    assert_eq!((TRANG_TOI_DA, CACH_TOI_THIEU_MS), (20, 60_000));
}

// ---- review cuối P5: bù dừng đúng lúc ----

#[test]
fn moc_dung_yen_thi_dung_lat_trang() {
    // Zalo trả more = 1 mà lastActionId không tăng: không xin lại cùng một trang tới 20 lần.
    let (_t, h) = app();
    bat_bu(&h);
    dat_moc(&h, "510_1", "100");
    let k = khoa_gia(5);
    let kb: KichBan = Arc::new(|_, _, _| json!({"msgs": [], "lastActionId": "500", "more": 1}));
    let (c, mut m) = noi(&h, &k, kb);
    day_khoa(&c, &k);
    cho_bu(&h, &mut m, 0, 1);
    let khung: Vec<Value> = c.cac_khung_gui().iter().map(|b| doc_khung_gui(b).1).collect();
    assert_eq!(khung.iter().map(|k| k["lastId"].clone()).collect::<Vec<_>>(), [json!("100"), json!("500")]);
    assert_eq!(h.app.autozalo.bu_gan_nhat().unwrap()["trang"], json!(2));
}

#[test]
fn tat_cong_tac_giua_chung_dung_bu() {
    // Spec P5 "Coi là hỏng": có khung gửi lên khi công tắc Tự bù tin lỡ đã tắt. Tắt giữa một lần bù → dừng ngay.
    let (_t, h) = app();
    bat_bu(&h);
    dat_moc(&h, "510_1", "100");
    let k = khoa_gia(5);
    let app = h.app.clone();
    let kb: KichBan = Arc::new(move |_, _, n| {
        if n == 3 {
            assert_eq!(app.goi("autozalo_cai_dat_set", &json!({"khoa": "bu.bat", "gia_tri": false})).1, 200);
        }
        json!({"msgs": [], "lastActionId": (1000 + n).to_string(), "more": 1})
    });
    let (c, mut m) = noi(&h, &k, kb);
    day_khoa(&c, &k);
    cho_bu(&h, &mut m, 0, 1);
    assert_eq!(so_khung(&c), 3, "tắt công tắc sau khung thứ 3 thì không gửi thêm");
    let bu = h.app.autozalo.bu_gan_nhat().unwrap();
    assert_eq!((bu["trang"].clone(), bu["loi"].clone()), (json!(3), json!("Đã dừng: Tự bù tin lỡ vừa tắt")));
}
