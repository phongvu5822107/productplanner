//! 10 hàm đọc nhóm B khớp zca-js @7d514b9 bằng fixture `yeu_cau/` (sinh bởi `oracle/sinh_yeu_cau.mjs b`): yêu cầu
//! (tham số giải mã, URL, method, body) và kết quả, kể cả các phép biến đổi của zca-js (getStickers lấy sticker_id,
//! getLabels / getUnreadMark / getListBoard parse chuỗi JSON lồng, getStickersDetail bỏ sticker lỗi).
mod common;

use common::yeu_cau::{self, ngu_canh, tab};
use common::{ChromeGia, HeThongGia};
use productplanner::autozalo::ham::chung::LoiZalo;
use productplanner::autozalo::ham::{da_port, goi_ham, LoiGoi, MoiTruong};
use serde_json::{json, Value};

const NHOM_B: [&str; 10] = [
    "getSettings", "getStickers", "getStickersDetail", "getLabels", "getPinConversations", "getArchivedChatList",
    "getMute", "getUnreadMark", "getQuickMessageList", "getListBoard",
];

fn cac_ca() -> Vec<(String, Value)> {
    NHOM_B.iter().flat_map(|ham| yeu_cau::cac_ca(ham).into_iter().map(|c| ((*ham).to_owned(), c))).collect()
}

#[test]
fn yeu_cau_khop_zca_js_nhom_b() {
    let nc = ngu_canh();
    let ca = cac_ca();
    assert_eq!(ca.len(), 15); // 14 ca P1 + ca getStickers thiếu keyword (plan P3 Task 1)
    for (ham, c) in ca {
        yeu_cau::kiem_yeu_cau(&ham, &c, &nc);
    }
    for ham in NHOM_B {
        assert!(da_port(ham), "{ham}");
    }
}

#[test]
fn ket_qua_khop_zca_js_nhom_b() {
    let nc = ngu_canh();
    for (ham, c) in cac_ca() {
        yeu_cau::kiem_ket_qua(&ham, &c, &nc);
    }
}

#[test]
fn tham_so_sai_nhom_b_khong_goi_zalo() {
    let nc = ngu_canh();
    let nhieu: Vec<u32> = (1..=51).collect();
    for (ham, p) in [
        ("getStickers", json!({})),
        ("getStickers", json!({"keyword": ""})),
        ("getStickers", json!({"keyword": 5})),
        ("getStickersDetail", json!({})),
        ("getStickersDetail", json!({"stickerIds": 0})),
        ("getStickersDetail", json!({"stickerIds": []})),
        ("getStickersDetail", json!({"stickerIds": nhieu})),
        ("getListBoard", json!({"options": {}})),
        ("getListBoard", json!({"options": [], "groupId": "1"})),
    ] {
        let (kq, chrome) = yeu_cau::chay(ham, &json!({"dau_vao": p, "yeu_cau": []}), &nc);
        assert!(matches!(kq, Err(LoiGoi::ThamSo(_))), "{ham} {p}: {kq:?}");
        assert!(chrome.da_goi().is_empty(), "{ham} {p}: {:?}", chrome.da_goi());
    }
}

#[test]
fn sticker_detail_mat_tab_bao_loi_khong_tra_rong() {
    // zca-js bỏ sticker lỗi (lỗi Zalo của từng sticker, xem fixture); tab Zalo đã rời chat.zalo.me thì báo lỗi tab,
    // không trả mảng rỗng như thể không có sticker nào.
    let nc = ngu_canh();
    let c = ChromeGia::moi();
    c.tra_loi("Target.getTargetInfo", Ok(json!({"targetInfo": {"targetId": "T-ZALO", "type": "page", "url": "https://id.zalo.me/account"}})));
    let he = HeThongGia::moi();
    let t = tab();
    let kq = goi_ham(&MoiTruong { kenh: &c, tab: &t, nc: &nc, he: &he, nghe: None }, "getStickersDetail", &json!({"stickerIds": [1, 2]}));
    assert!(matches!(kq, Err(LoiGoi::Zalo(LoiZalo::Tab(_)))), "{kq:?}");
}
