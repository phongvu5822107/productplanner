//! Plan P3 Task 12: 4 hàm có tệp khớp zca-js @7d514b9 (fixture `yeu_cau/`, nhóm `tai_len`): ảnh đại diện, ảnh nhóm, ảnh
//! sản phẩm (multipart một khúc) và uploadAttachment (theo khúc, tệp không phải ảnh chờ `file_done` ≤ 60 s, R4). Tệp vào
//! dạng `{ten, mime, base64}`, kiểm trước khi chạm Chrome; tab mất giữa chừng thì dừng ngay.
mod common;

use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Arc;
use std::time::Duration;

use base64::Engine;
use common::yeu_cau::{self, cac_ca, ngu_canh, ngu_canh_cua_ca, tab, NgheFixture};
use common::HeThongGia;
use productplanner::autozalo::ham::chung::LoiZalo;
use productplanner::autozalo::ham::{goi_ham, BoNgheHam, LoiGoi, MoiTruong};
use serde_json::{json, Value};

const TAI_LEN: [&str; 4] = ["changeAccountAvatar", "changeGroupAvatar", "uploadProductPhoto", "uploadAttachment"];

fn b64(du: &[u8]) -> String {
    base64::engine::general_purpose::STANDARD.encode(du)
}

fn tep_mau(ten: &str) -> Vec<u8> {
    std::fs::read(format!("{}/tests/fixtures/autozalo/tep/{ten}", env!("CARGO_MANIFEST_DIR"))).unwrap()
}

/// Ca uploadAttachment tệp 2.500 byte chia 3 khúc (chờ file_done).
fn ca_ba_khuc() -> Value {
    cac_ca("uploadAttachment").into_iter().find(|c| c["yeu_cau"].as_array().is_some_and(|a| a.len() == 3)).unwrap()
}

#[test]
fn tai_len_khop_zca_js() {
    yeu_cau::kiem_ham(&TAI_LEN, 9);
}

#[test]
fn tai_len_van_khoa() {
    yeu_cau::kiem_van_khoa(&TAI_LEN);
}

#[test]
fn tep_hong_bao_loi_khong_goi_chrome() {
    let nc = ngu_canh();
    let anh = tep_mau("anh_2x3.png");
    let mut anh_11mb = anh.clone();
    anh_11mb.resize(11 * 1024 * 1024, 0);
    for (ham, dau_vao) in [
        ("changeAccountAvatar", json!({"avatarSource": {"ten": "a.png", "mime": "image/png", "base64": "không phải base64"}})),
        ("changeAccountAvatar", json!({"avatarSource": {"ten": "a.txt", "mime": "text/plain", "base64": b64(&tep_mau("van_ban.txt"))}})),
        ("changeAccountAvatar", json!({})),
        ("changeGroupAvatar", json!({"avatarSource": {"ten": "lon.png", "mime": "image/png", "base64": b64(&anh_11mb)}, "groupId": "1"})),
        ("changeGroupAvatar", json!({"avatarSource": {"ten": "a.png", "mime": "image/png", "base64": b64(&anh)}})),
        ("uploadProductPhoto", json!({"file": {"ten": "a.png", "mime": "image/png", "base64": b64(b"abc")}})),
        ("uploadProductPhoto", json!({"file": "anh.png"})),
        ("uploadAttachment", json!({"sources": {"ten": "rong.txt", "mime": "text/plain", "base64": ""}, "threadId": "1"})),
        ("uploadAttachment", json!({"sources": {"ten": "a.png", "mime": "image/png", "base64": b64(b"abc")}, "threadId": "1"})),
        ("uploadAttachment", json!({"sources": [], "threadId": "1"})),
    ] {
        let (kq, chrome) = yeu_cau::chay(ham, &json!({"dau_vao": dau_vao, "yeu_cau": []}), &nc);
        assert!(matches!(kq, Err(LoiGoi::ThamSo(_))), "{ham}: {kq:?}");
        assert!(chrome.da_goi().is_empty(), "{ham}: không được gửi lệnh CDP");
    }
}

#[test]
fn mat_tab_giua_chung_dung_ngay() {
    let ca = ca_ba_khuc();
    let c = yeu_cau::chrome_cho_ca(&ca);
    // lần kiểm tab thứ hai (trước khúc 2) báo tab đã đóng
    let dem = Arc::new(AtomicUsize::new(0));
    c.tra_loi_khi("Target.getTargetInfo", move |_| dem.fetch_add(1, Ordering::SeqCst) >= 1,
                  Err("No target with given id found".into()));
    let nc = ngu_canh_cua_ca(&ca, &ngu_canh());
    let he = yeu_cau::he_thong_cua_ca(&ca);
    let nghe = NgheFixture::cua_ca(&ca);
    let kq = goi_ham(&MoiTruong { kenh: &c, tab: &tab(), nc: &nc, he: &he, nghe: Some(&nghe) }, "uploadAttachment",
                     &ca["dau_vao"]);
    assert!(matches!(kq, Err(LoiGoi::Zalo(LoiZalo::Tab(_)))), "{kq:?}");
    assert_eq!(c.cac_fetch().len(), 1, "dừng ngay sau khúc 1");
}

struct HetGio;

impl BoNgheHam for HetGio {
    fn dung_nghe(&self) {}
    fn cho_file_done(&self, _: &str, _: Duration) -> Result<Value, String> {
        Err("hết giờ".into())
    }
}

#[test]
fn file_done_het_gio_bao_loi() {
    let ca = ca_ba_khuc();
    let (kq, chrome) = yeu_cau::chay_nghe("uploadAttachment", &ca, &ngu_canh(), Some(&HetGio));
    match &kq {
        Err(LoiGoi::Zalo(LoiZalo::Zalo { ma: -1, thong_bao })) => assert!(thong_bao.contains("file_done"), "{thong_bao}"),
        _ => panic!("phải báo lỗi, không trả kết quả rỗng: {kq:?}"),
    }
    assert_eq!(chrome.cac_fetch().len(), 3, "đã gửi đủ 3 khúc rồi mới chờ");
    let _ = HeThongGia::moi();
}
