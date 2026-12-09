//! Danh mục 171 hàm zca-js @7d514b9 (rust/src/autozalo/danh_muc.json; zca-js có 174, bỏ 3 hàm Zalo đã gỡ khỏi web, R10)
//! và hai hàm HeThong mới.
mod common;

use std::collections::HashMap;

use common::HeThongGia;
use productplanner::autozalo::danh_muc::{danh_muc, nhom_khoa, tim_ham, NhomKhoa};
use productplanner::he_thong::{HeThong, HeThongThat};

fn ham() -> &'static Vec<serde_json::Value> {
    danh_muc()["ham"].as_array().unwrap()
}

#[test]
fn du_171_ham_17_su_kien_dung_moc() {
    let d = danh_muc();
    assert_eq!(ham().len(), 171);
    assert_eq!(d["su_kien"].as_array().unwrap().len(), 17);
    assert_eq!(d["commit"], "7d514b9c1b761521d5763a391858efe64b291430");
    assert_eq!(d["phien_ban"], "2.4.0+7d514b9");
    assert_eq!(d["manifest"].as_object().unwrap().len(), 213);
    assert!(d["manifest"].get("src/index.ts").is_none());
}

#[test]
fn dem_theo_nhom_khoa() {
    // Phụ lục B + rà tay P1 (08/12/2026): removeReminder Ghi công khai → Phá huỷ.
    let mut dem: HashMap<NhomKhoa, usize> = HashMap::new();
    for h in ham() {
        *dem.entry(nhom_khoa(h)).or_default() += 1;
    }
    let mong = [(NhomKhoa::Doc, 70), (NhomKhoa::Gui, 9), (NhomKhoa::Rieng, 17), (NhomKhoa::CongKhai, 51),
                (NhomKhoa::PhaHuy, 18), (NhomKhoa::Phien, 2), (NhomKhoa::NangCao, 1), (NhomKhoa::Chrome, 3)];
    for (nhom, so) in mong {
        assert_eq!(dem.get(&nhom).copied().unwrap_or(0), so, "{nhom:?}");
    }
    let khoa: usize = mong.iter().filter(|(n, _)| !matches!(n, NhomKhoa::Doc | NhomKhoa::Chrome)).map(|(_, s)| s).sum();
    assert_eq!(khoa, 98);
}

#[test]
fn ba_ham_zalo_da_bo_khong_co_trong_danh_muc() {
    // Cổng đọc P3 (09/12/2026, R10): Zalo Web trả 404 cho 3 endpoint này (zca-js #356 với getGroupChatHistory).
    // Manifest vẫn giữ blob của file nguồn zca-js (mốc không đổi).
    for ten in ["getCloseFriends", "getFriendOnlines", "getGroupChatHistory"] {
        assert!(tim_ham(ten).is_none(), "{ten} đã bị xoá khỏi AutoZalo");
        assert!(danh_muc()["manifest"].get(format!("src/apis/{ten}.ts")).is_some());
        let ly_do = danh_muc()["zalo_da_bo"][ten].as_str().unwrap_or_default();
        assert!(ly_do.contains("404"), "{ten}: danh mục ghi lý do Zalo đã bỏ, có: {ly_do:?}");
    }
}

#[test]
fn nhom_gui_dung_9_ham() {
    let mut gui: Vec<&str> = ham().iter().filter(|h| nhom_khoa(h) == NhomKhoa::Gui).map(|h| h["ten"].as_str().unwrap()).collect();
    gui.sort();
    let mut mong = vec!["sendMessage", "sendSticker", "sendVoice", "sendVideo", "sendLink", "sendCard", "sendBankCard",
                        "forwardMessage", "uploadAttachment"];
    mong.sort();
    assert_eq!(gui, mong);
}

#[test]
fn moi_ham_co_nhan_vi_va_nguon_trong_manifest() {
    let manifest = danh_muc()["manifest"].as_object().unwrap();
    for h in ham() {
        let ten = h["ten"].as_str().unwrap();
        assert!(!h["nhan"].as_str().unwrap_or("").trim().is_empty(), "{ten} thiếu nhãn");
        let nguon = h["nguon"].as_str().unwrap();
        assert_eq!(nguon, format!("src/apis/{ten}.ts"));
        assert_eq!(manifest.get(nguon), Some(&h["blob"]), "{ten}: blob khác manifest");
        assert_eq!(h["blob"].as_str().unwrap().len(), 40);
        assert!(!h["nhom"].as_str().unwrap_or("").is_empty(), "{ten} thiếu nhóm");
        assert!(NhomKhoa::tu_chuoi(h["khoa"].as_str().unwrap()).is_some(), "{ten}: khoá lạ");
        assert!(!h["phuong_thuc"].as_array().unwrap().is_empty(), "{ten} thiếu phương thức");
    }
}

#[test]
fn ham_doc_khong_mang_ten_ghi() {
    let ghi = regex::Regex::new(
        "^(add|create|delete|remove|update|send|set|change|block|unblock|join|leave|undo|vote|lock|share|upgrade|invite|accept\
         |reject|review|reuse|reset|disperse|edit|register|upload|forward)").unwrap();
    for h in ham() {
        if nhom_khoa(h) == NhomKhoa::Doc {
            assert!(!ghi.is_match(h["ten"].as_str().unwrap()), "{} là hàm ghi mà xếp Đọc", h["ten"]);
        }
    }
}

#[test]
fn ham_sticker_co_endpoint() {
    for ten in ["getStickers", "getStickersDetail"] {
        let eps = tim_ham(ten).unwrap()["endpoint"].as_array().unwrap();
        assert!(eps.iter().any(|e| e.as_str().unwrap().starts_with("sticker:")), "{ten}: {eps:?}");
    }
    assert_eq!(tim_ham("getAllGroups").unwrap()["endpoint"][0], "group_poll:/api/group/getlg/v4");
    assert!(tim_ham("khongCoHamNay").is_none());
}

#[test]
fn nhom_khoa_doi_chuoi_va_nhan() {
    let ds = [("doc", NhomKhoa::Doc, "Đọc"), ("gui", NhomKhoa::Gui, "Gửi tin/file"), ("rieng", NhomKhoa::Rieng, "Ghi riêng tư"),
              ("cong_khai", NhomKhoa::CongKhai, "Ghi công khai"), ("pha_huy", NhomKhoa::PhaHuy, "Phá huỷ"),
              ("phien", NhomKhoa::Phien, "Phiên"), ("nang_cao", NhomKhoa::NangCao, "Nâng cao"),
              ("chrome", NhomKhoa::Chrome, "Chrome đảm nhiệm")];
    for (chuoi, nhom, nhan) in ds {
        assert_eq!(NhomKhoa::tu_chuoi(chuoi), Some(nhom));
        assert_eq!(nhom.nhan(), nhan);
        assert_eq!(nhom.ma(), chuoi);
    }
    assert_eq!(NhomKhoa::tu_chuoi("la"), None);
    assert_eq!(nhom_khoa(tim_ham("removeReminder").unwrap()), NhomKhoa::PhaHuy);
    assert_eq!(nhom_khoa(tim_ham("getAllGroups").unwrap()), NhomKhoa::Doc);
}

#[test]
fn he_thong_that_dong_ho_va_ngau_nhien() {
    let ht = HeThongThat;
    let truoc = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_millis() as i64;
    let t = ht.epoch_ms();
    assert!(t >= truoc && t - truoc < 5_000);
    let a = ht.ngau_nhien_hex(12);
    let b = ht.ngau_nhien_hex(12);
    assert_eq!(a.len(), 12);
    assert!(a.chars().all(|c| c.is_ascii_hexdigit() && !c.is_ascii_uppercase()));
    assert_ne!(a, b);
    assert_eq!(ht.ngau_nhien_hex(0), "");
    assert_eq!(ht.ngau_nhien_hex(40).len(), 40);
}

#[test]
fn he_thong_gia_dat_duoc_dong_ho_va_ngau_nhien() {
    let ht = HeThongGia::moi();
    ht.dat_epoch_ms(1_733_300_000_123);
    ht.dat_ngau_nhien("a1b2c3");
    assert_eq!(ht.epoch_ms(), 1_733_300_000_123);
    assert_eq!(ht.ngau_nhien_hex(6), "a1b2c3");
    assert_eq!(ht.ngau_nhien_hex(4), "a1b2");
    assert_eq!(ht.ngau_nhien_hex(9), "a1b2c3a1b");
}
