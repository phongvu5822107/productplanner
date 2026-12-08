//! Plan P3 Task 6: 10 hàm đọc Sticker & GIF và 6 hàm đọc Kinh doanh khớp zca-js @7d514b9 (fixture `yeu_cau/`, nhóm
//! `doc_sticker_kd`); `getBizAccount` một request (R8); tham số bắt buộc sai kiểu không gửi đi.
mod common;

use common::yeu_cau::{self, ngu_canh};
use productplanner::autozalo::ham::LoiGoi;
use serde_json::json;

const DS: [&str; 16] = [
    "getGiphyCategories", "getGiphyGifDictionaries", "getGiphyGifTrending", "getStickerCategories",
    "getStickerCategoryDetail", "getStickerCategoryInfo", "getStickerSuggestedKeywords", "getTenorStickerMapping",
    "searchGiphyGif", "searchSticker", "getAutoReplyList", "getBizAccount", "getCatalogList", "getListBank",
    "getListBankAccount", "getProductCatalogList",
];

#[test]
fn doc_sticker_kd_khop_zca_js() {
    yeu_cau::kiem_ham(&DS, 24);
}

#[test]
fn get_biz_account_mot_request() {
    for ca in yeu_cau::cac_ca("getBizAccount") {
        assert_eq!(ca["yeu_cau"].as_array().map(Vec::len), Some(1), "R8: getBizAccount chỉ một request");
    }
}

#[test]
fn tham_so_sai_doc_sticker_kd_khong_goi_zalo() {
    let nc = ngu_canh();
    for (ham, dau_vao) in [
        ("getBizAccount", json!({"friendId": 1e19})),
        ("getBizAccount", json!({})),
        ("getProductCatalogList", json!({"payload": {"catalogId": 1e19}})),
        ("getProductCatalogList", json!({})),
        ("getCatalogList", json!({"payload": 5})),
        ("getStickerCategoryDetail", json!({})),
        ("getStickerCategoryDetail", json!({"cateId": "10001"})),
        ("getStickerCategoryInfo", json!({"categoryId": "abc"})),
        ("searchGiphyGif", json!({"keyword": 5})),
        ("searchSticker", json!({})),
    ] {
        let (kq, chrome) = yeu_cau::chay(ham, &json!({"dau_vao": dau_vao, "yeu_cau": []}), &nc);
        assert!(matches!(kq, Err(LoiGoi::ThamSo(_))), "{ham} {dau_vao}: {kq:?}");
        assert!(chrome.da_goi().is_empty(), "{ham} {dau_vao}: không được gửi lệnh CDP");
    }
}
