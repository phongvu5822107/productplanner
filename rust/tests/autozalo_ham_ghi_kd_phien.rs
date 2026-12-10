//! Plan P3 Task 10: 16 hàm ghi Kinh doanh không có ảnh và Phiên & nâng cao (lostFocus, keepAlive, custom "gọi thô" R1,
//! logout qua tab R2) khớp zca-js @7d514b9 (fixture `yeu_cau/`, nhóm `ghi_kd_phien`); mặc định vẫn khoá; tham số sai
//! không gửi đi; logout thành công thì dừng nghe, lỗi thì báo rõ bước nào.
mod common;

use std::sync::atomic::{AtomicUsize, Ordering};

use common::yeu_cau::{self, cac_ca, ngu_canh, tab};
use common::{ChromeGia, HeThongGia};
use productplanner::autozalo::ham::chung::LoiZalo;
use productplanner::autozalo::ham::{goi_ham, BoNgheHam, LoiGoi, MoiTruong};
use serde_json::{json, Value};

const DS: [&str; 20] = [
    "createAutoReply", "createBankAccount", "createCatalog", "createProductCatalog", "deleteAutoReply", "registerCatalog",
    "updateAutoReply", "updateBankAccount", "updateCatalog", "updateProductCatalog", "deleteBankAccount", "deleteCatalog",
    "deleteProductCatalog", "addQuickMessage", "removeQuickMessage", "updateQuickMessage", "lostFocus", "keepAlive",
    "custom", "logout",
];

#[test]
fn ghi_kd_phien_khop_zca_js() {
    yeu_cau::kiem_ham(&DS, 36);
}

#[test]
fn ghi_kd_phien_van_khoa() {
    yeu_cau::kiem_van_khoa(&DS);
}

#[test]
fn tham_so_sai_ghi_kd_phien_khong_goi_zalo() {
    let nc = ngu_canh();
    let tl = |scope: Value| json!({"content": "x", "isEnable": true, "startTime": 1, "endTime": 2, "scope": scope});
    let sp = |them: Value| {
        let mut o = json!({"catalogId": "1", "productName": "Mũ", "price": "1", "description": ""});
        o.as_object_mut().unwrap().extend(them.as_object().unwrap().clone());
        json!({"payload": o})
    };
    for (ham, dau_vao) in [
        ("createAutoReply", json!({})),
        ("createAutoReply", json!({"payload": tl(json!(2))})),
        ("createAutoReply", json!({"payload": tl(json!(4))})),
        ("createAutoReply", json!({"payload": {"content": "x", "isEnable": "co", "startTime": 1, "endTime": 2, "scope": 0}})),
        ("updateAutoReply", json!({"payload": tl(json!(0))})),
        ("deleteAutoReply", json!({"id": "7"})),
        ("createBankAccount", json!({"payload": {"binBank": "970436", "numAccBank": "1", "nameAccBank": "Nguyen Van A"}})),
        ("createBankAccount", json!({"payload": {"binBank": 970436, "numAccBank": "1"}})),
        ("updateBankAccount", json!({"payload": {"binBank": 970436, "numAccBank": "1", "nameAccBank": "Nguyen Van A"}})),
        ("deleteBankAccount", json!({"payload": {"accountId": 51}})),
        ("createCatalog", json!({"catalogName": 5})),
        ("updateCatalog", json!({"payload": {"catalogId": 1e19, "catalogName": "x"}})),
        ("deleteCatalog", json!({})),
        ("registerCatalog", json!({})),
        ("createProductCatalog", sp(json!({"price": 150000}))),
        ("createProductCatalog", sp(json!({"files": ["anh.jpg"]}))),
        ("createProductCatalog", sp(json!({"product_photos": "anh.jpg"}))),
        ("updateProductCatalog", sp(json!({"productId": "2"}))),
        ("deleteProductCatalog", json!({"payload": {"productIds": [], "catalogId": "1"}})),
        ("deleteProductCatalog", json!({"payload": {"productIds": "1"}})),
        ("addQuickMessage", json!({"addPayload": {"keyword": "a", "title": "b", "media": "anh.jpg"}})),
        ("addQuickMessage", json!({"addPayload": {"keyword": "a"}})),
        ("removeQuickMessage", json!({"itemIds": "12"})),
        ("removeQuickMessage", json!({"itemIds": []})),
        ("updateQuickMessage", json!({"updatePayload": {"keyword": "a", "title": "b"}})),
        ("updateQuickMessage", json!({"updatePayload": {"keyword": "a", "title": "b", "media": "anh.jpg"}, "itemId": 13})),
        ("custom", json!({"path": "/api/x"})),
        ("custom", json!({"service": "group"})),
        ("custom", json!({"service": "group", "path": "api/x"})),
        ("custom", json!({"service": "group", "path": ".evil.test/x"})),
        ("custom", json!({"service": "group", "path": "/api/x", "method": "PUT"})),
        ("custom", json!({"service": "group", "path": "/api/x", "params": "a=1"})),
        // id gõ không ngoặc kép: trình duyệt đã làm tròn (> 2^53), không gửi id sai đi
        ("custom", json!({"service": "group", "path": "/api/x", "params": {"grid": 1000000000000000019_u64}})),
        ("custom", json!({"service": "group", "path": "/api/x", "params": {"ds": [{"id": 1e19}]}})),
    ] {
        let (kq, chrome) = yeu_cau::chay(ham, &json!({"dau_vao": dau_vao, "yeu_cau": []}), &nc);
        assert!(matches!(kq, Err(LoiGoi::ThamSo(_))), "{ham} {dau_vao}: {kq:?}");
        assert!(chrome.da_goi().is_empty(), "{ham} {dau_vao}: không được gửi lệnh CDP");
    }
}

#[test]
fn custom_dich_vu_la_bao_nhu_dich_vu() {
    let (kq, chrome) = yeu_cau::chay("custom", &json!({"dau_vao": {"service": "khong_co", "path": "/api/x"}, "yeu_cau": []}),
                                     &ngu_canh());
    assert!(matches!(&kq, Err(LoiGoi::Zalo(LoiZalo::Zalo { ma: -1, .. }))), "{kq:?}");
    assert!(chrome.da_goi().is_empty());
}

struct NgheGia(AtomicUsize);

impl BoNgheHam for NgheGia {
    fn dung_nghe(&self) {
        self.0.fetch_add(1, Ordering::SeqCst);
    }
}

#[test]
fn logout_dung_nghe() {
    let nc = ngu_canh();
    let ds = cac_ca("logout");
    assert_eq!(ds.len(), 3);
    for (i, ca) in ds.iter().enumerate() {
        let nghe = NgheGia(AtomicUsize::new(0));
        let (kq, _) = yeu_cau::chay_nghe("logout", ca, &nc, Some(&nghe));
        // ca 0 thành công; ca 1 lỗi ở bước lấy mã; ca 2 không thấy listSetSidUrls
        let mong = usize::from(i == 0);
        assert_eq!((kq.is_ok(), nghe.0.load(Ordering::SeqCst)), (i == 0, mong), "ca {i}: {kq:?}");
    }
}

#[test]
fn logout_loi_ro_tung_buoc() {
    let nc = ngu_canh();
    let he = HeThongGia::moi();
    let t = tab();
    let fetch_loi = |c: &ChromeGia, url: &'static str| {
        c.tra_loi_khi("Runtime.evaluate", move |p| p["expression"].as_str().unwrap_or("").contains(url),
                      Ok(json!({"exceptionDetails": {"text": "Uncaught", "exception": {"description": "TypeError: Failed to fetch"}}})));
    };
    let fetch_ok = |c: &ChromeGia, url: &'static str, text: &str| {
        let text = text.to_owned();
        c.tra_loi_khi("Runtime.evaluate", move |p| p["expression"].as_str().unwrap_or("").contains(url),
                      Ok(json!({"result": {"type": "object", "value": {"status": 200, "text": text}}})));
    };
    let nghe = NgheGia(AtomicUsize::new(0));
    // bước 1 hỏng: chắc chắn chưa đăng xuất
    let c = ChromeGia::tab_zalo();
    fetch_loi(&c, "https://id.zalo.me/jr/logout-token");
    let kq = goi_ham(&MoiTruong { kenh: &c, tab: &t, nc: &nc, he: &he, nghe: Some(&nghe) }, "logout", &json!({}));
    match &kq {
        Err(LoiGoi::Zalo(LoiZalo::Zalo { ma: -1, thong_bao })) => {
            assert!(thong_bao.contains("Failed to fetch") && thong_bao.contains("Chưa đăng xuất"), "{thong_bao}");
        }
        _ => panic!("{kq:?}"),
    }
    // bước 2 hỏng: yêu cầu đăng xuất có thể đã tới Zalo → lỗi trong tab (route thêm "chưa rõ")
    let c = ChromeGia::tab_zalo();
    fetch_ok(&c, "https://id.zalo.me/jr/logout-token", r#"{"error_code":0,"data":{"token":"tk"}}"#);
    fetch_loi(&c, "https://id.zalo.me/account/logout");
    let kq = goi_ham(&MoiTruong { kenh: &c, tab: &t, nc: &nc, he: &he, nghe: Some(&nghe) }, "logout", &json!({}));
    assert!(matches!(&kq, Err(LoiGoi::Zalo(LoiZalo::Tab(s))) if s.contains("Failed to fetch")), "{kq:?}");
    // bước 3 hỏng: đã đăng xuất, chỉ chưa xoá được cookie ở một trang
    let c = ChromeGia::tab_zalo();
    fetch_ok(&c, "https://id.zalo.me/jr/logout-token", r#"{"error_code":0,"data":{"token":"tk"}}"#);
    fetch_ok(&c, "https://id.zalo.me/account/logout", r#"<script>x = {listSetSidUrls: ["https://oa.zalo.me/setsid?a=1"]}</script>"#);
    fetch_loi(&c, "https://oa.zalo.me/setsid");
    let kq = goi_ham(&MoiTruong { kenh: &c, tab: &t, nc: &nc, he: &he, nghe: Some(&nghe) }, "logout", &json!({}));
    match &kq {
        Err(LoiGoi::Zalo(LoiZalo::Zalo { ma: -1, thong_bao })) => {
            assert!(thong_bao.contains("Đã đăng xuất") && thong_bao.contains("https://oa.zalo.me/setsid?a=1"), "{thong_bao}");
        }
        _ => panic!("{kq:?}"),
    }
    assert_eq!(nghe.0.load(Ordering::SeqCst), 1, "đã đăng xuất ở bước 2 thì vẫn dừng nghe");
}
