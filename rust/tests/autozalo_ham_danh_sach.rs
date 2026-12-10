//! Danh sách hàm đã port và fixture đối chiếu (plan P3): mọi hàm đã port (trừ `getContext`, `getCookie`: zca-js trả
//! đối tượng nội bộ) có fixture `yeu_cau/<hàm>.json` và mọi fixture là của hàm đã port; 18 hàm P1 chạy qua `kiem_ham`;
//! sau Task 6 đủ 70 hàm Đọc (3 hàm Zalo đã bỏ không có trong danh mục).
mod common;

use std::collections::BTreeSet;
use std::path::PathBuf;

use common::yeu_cau;
use productplanner::autozalo::danh_muc::{danh_muc, nhom_khoa, NhomKhoa};
use productplanner::autozalo::ham::cac_ham_da_port;
use serde_json::json;

/// 18 hàm P1 có fixture.
const P1: [&str; 18] = [
    "getOwnId", "fetchAccountInfo", "getUserInfo", "getAllFriends", "getAllGroups", "getGroupInfo",
    "getGroupMembersInfo", "lastOnline", "getSettings", "getStickers", "getStickersDetail", "getLabels",
    "getPinConversations", "getArchivedChatList", "getMute", "getUnreadMark", "getQuickMessageList", "getListBoard",
];
/// Hàm đã port không có fixture: zca-js trả đối tượng nội bộ (ngữ cảnh, cookie jar).
const KHONG_FIXTURE: [&str; 2] = ["getContext", "getCookie"];

#[test]
fn kiem_ham_p1_qua_helper() {
    // 27 ca của P1 + 1 ca getStickers thiếu keyword (zca-js ném "Missing keyword", không gửi request)
    yeu_cau::kiem_ham(&P1, 28);
}

#[test]
fn get_stickers_thieu_keyword_la_loi_tham_so() {
    let ca = yeu_cau::cac_ca("getStickers");
    let c = ca.iter().find(|c| c.get("loi_tham_so_mong_doi").is_some()).expect("có ca thiếu keyword");
    assert_eq!(c["loi_tham_so_mong_doi"], "Missing keyword");
    assert_eq!(c["yeu_cau"], json!([]));
}

#[test]
fn moi_ham_da_port_deu_co_fixture() {
    let thu_muc = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/autozalo/yeu_cau");
    let co_fixture: BTreeSet<String> = std::fs::read_dir(&thu_muc)
        .unwrap()
        .map(|e| e.unwrap().file_name().into_string().unwrap())
        .filter_map(|t| t.strip_suffix(".json").map(str::to_owned))
        .filter(|t| t != "ngu_canh")
        .collect();
    let da_port: BTreeSet<String> =
        cac_ham_da_port().into_iter().filter(|t| !KHONG_FIXTURE.contains(t)).map(str::to_owned).collect();
    assert_eq!(co_fixture, da_port, "fixture yeu_cau/ phải đúng bằng các hàm đã port (trừ getContext, getCookie)");
    for ham in &da_port {
        assert!(!yeu_cau::cac_ca(ham).is_empty(), "{ham}: fixture không có ca nào");
    }
}

/// Cổng P3: mọi hàm của danh mục (171) đã port, trừ 4 hàm chưa làm (đăng nhập, nghe, đồng bộ tin).
#[test]
fn du_167_ham() {
    let ham = danh_muc()["ham"].as_array().unwrap();
    assert_eq!(ham.len(), 171, "danh mục 171 hàm");
    let mong_doi: BTreeSet<&str> = ham
        .iter()
        .map(|h| h["ten"].as_str().unwrap())
        .filter(|t| !["login", "loginQR", "listen", "syncMessages"].contains(t))
        .collect();
    let da_port: BTreeSet<&str> = cac_ham_da_port().into_iter().collect();
    assert_eq!(da_port, mong_doi);
    assert_eq!(da_port.len(), 167);
}

#[test]
fn doc_du_70_ham() {
    let da_port = cac_ham_da_port();
    let doc: Vec<&str> = danh_muc()["ham"]
        .as_array()
        .unwrap()
        .iter()
        .filter(|h| nhom_khoa(h) == NhomKhoa::Doc)
        .map(|h| h["ten"].as_str().unwrap())
        .collect();
    assert_eq!(doc.len(), 70, "danh mục có 70 hàm Đọc");
    let thieu: Vec<&&str> = doc.iter().filter(|t| !da_port.contains(t)).collect();
    assert!(thieu.is_empty(), "hàm Đọc chưa port: {thieu:?}");
}
