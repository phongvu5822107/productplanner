//! Danh mục 173 hàm (171 hàm zca-js @7d514b9 trừ 3 hàm Zalo đã gỡ khỏi web, R10, cộng 2 hàm listener P5)
//! trong rust/src/autozalo/danh_muc.json, và hai hàm HeThong mới.
mod common;

use std::collections::HashMap;

use common::HeThongGia;
use productplanner::autozalo::danh_muc::{danh_muc, nhom_khoa, tim_ham, NhomKhoa};
use productplanner::he_thong::{HeThong, HeThongThat};

fn ham() -> &'static Vec<serde_json::Value> {
    danh_muc()["ham"].as_array().unwrap()
}

#[test]
fn du_173_ham_17_su_kien_dung_moc() {
    let d = danh_muc();
    assert_eq!(ham().len(), 173);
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
                (NhomKhoa::PhaHuy, 18), (NhomKhoa::Phien, 4), (NhomKhoa::NangCao, 1), (NhomKhoa::Chrome, 3)];
    for (nhom, so) in mong {
        assert_eq!(dem.get(&nhom).copied().unwrap_or(0), so, "{nhom:?}");
    }
    let khoa: usize = mong.iter().filter(|(n, _)| !matches!(n, NhomKhoa::Doc | NhomKhoa::Chrome)).map(|(_, s)| s).sum();
    assert_eq!(khoa, 100);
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
        // hai hàm listener của P5 nằm chung file listen.ts
        if !matches!(ten, "requestOldMessages" | "requestOldReactions") {
            assert_eq!(nguon, format!("src/apis/{ten}.ts"));
        }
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

// --- P4: danh mục ghi module Rust cho từng file zca-js, mốc khớp gen_danh_muc.py ---

fn goc_src() -> std::path::PathBuf {
    std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("src")
}

fn chuoi(v: &serde_json::Value) -> Vec<String> {
    v.as_array().unwrap_or_else(|| panic!("không phải mảng: {v}")).iter().map(|x| x.as_str().unwrap().to_string()).collect()
}

#[test]
fn moc_khop_gen_danh_muc() {
    // Port xong mà quên sửa một trong hai nơi (MOC/PHIEN_BAN của gen_danh_muc.py, commit/phien_ban của danh_muc.json)
    // thì test này hỏng.
    let py = std::fs::read_to_string(std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("cong-cu/autozalo/gen_danh_muc.py"))
        .unwrap();
    let moc = regex::Regex::new(r#"MOC = "([0-9a-f]{40})""#).unwrap().captures(&py).expect("thiếu MOC")[1].to_string();
    let pb = regex::Regex::new(r#"PHIEN_BAN = "([^"]+)""#).unwrap().captures(&py).expect("thiếu PHIEN_BAN")[1].to_string();
    let d = danh_muc();
    assert_eq!(d["commit"].as_str(), Some(moc.as_str()));
    assert_eq!(d["phien_ban"].as_str(), Some(pb.as_str()));
    assert!(pb.ends_with(&format!("+{}", &moc[..7])), "{pb}");
}

#[test]
fn moi_ham_co_module_rust() {
    for h in ham() {
        let ten = h["ten"].as_str().unwrap();
        let rust = chuoi(&h["rust"]);
        assert!(!rust.is_empty(), "{ten}: rust rỗng");
        for m in rust.iter().filter(|m| m.ends_with(".rs")) {
            assert!(goc_src().join(m).is_file(), "{ten}: {m} không có");
        }
        if productplanner::autozalo::ham::da_port(ten) {
            assert!(rust.len() == 1 && rust[0].starts_with("autozalo/ham/"), "{ten}: {rust:?}");
        }
    }
    let rust_cua = |ten: &str| chuoi(&tim_ham(ten).unwrap()["rust"]);
    assert_eq!(rust_cua("getGroupInfo"), ["autozalo/ham/nhom.rs"]);
    assert_eq!(rust_cua("sendMessage"), ["autozalo/ham/tin_nhan.rs"]);
    assert_eq!(rust_cua("loginQR"), ["autozalo/phien.rs"]);
    assert_eq!(rust_cua("listen"), ["autozalo/nghe.rs", "autozalo/kenh_ws.rs", "autozalo/bu_tin.rs"]);
    assert_eq!(rust_cua("requestOldMessages"), ["autozalo/ham/tin_cu.rs"]);
    assert_eq!(rust_cua("syncMessages"), ["autozalo/ham/dong_bo.rs"]);
}

#[test]
fn moi_file_loi_co_nguon_rust() {
    let d = danh_muc();
    let manifest: Vec<&String> = d["manifest"].as_object().unwrap().keys().collect();
    let bang = d["nguon_rust"].as_object().expect("thiếu nguon_rust");
    let khop = |khoa: &str, duong: &str| khoa == duong || (khoa.ends_with('/') && duong.starts_with(khoa));
    for duong in manifest.iter().filter(|p| !p.starts_with("src/apis/")) {
        assert!(bang.keys().any(|k| khop(k, duong)), "{duong}: chưa có trong nguon_rust");
    }
    for (khoa, ds) in bang {
        assert!(manifest.iter().any(|p| khop(khoa, p)), "{khoa}: không khớp file nào của manifest");
        let ds = chuoi(ds);
        assert!(!ds.is_empty(), "{khoa}: rỗng");
        assert!(ds.iter().all(|m| m.ends_with(".rs")), "{khoa}: {ds:?} — sau P5 mọi file lõi đều có module Rust");
        for m in ds.iter().filter(|m| m.ends_with(".rs")) {
            assert!(goc_src().join(m).is_file(), "{khoa}: {m} không có");
        }
    }
}

#[test]
fn hai_ham_listener() {
    for (ten, cmd, nhan) in [("requestOldMessages", "510/511", "Bù tin lỡ (tin)"), ("requestOldReactions", "610/611", "Bù tin lỡ (bày tỏ)")] {
        let h = tim_ham(ten).unwrap_or_else(|| panic!("{ten} chưa có trong danh mục"));
        assert_eq!(h["nhan"], nhan);
        assert_eq!(h["nhom"], "Tin nhắn");
        assert_eq!(h["khoa"], "phien");
        assert_eq!(h["tham_so"], "threadType: ThreadType, lastMsgId: string | null = null");
        assert!(h["mo_ta"].as_str().unwrap().contains(cmd), "{}", h["mo_ta"]);
        assert_eq!(h["endpoint"], serde_json::json!([]));
        assert_eq!(h["phuong_thuc"], serde_json::json!(["WS"]));
        assert_eq!(h["ma_hoa_tham_so"], false);
        assert_eq!(h["nguon"], "src/apis/listen.ts");
        assert_eq!(h["blob"], danh_muc()["manifest"]["src/apis/listen.ts"]);
        assert_eq!(h["rust"], serde_json::json!(["autozalo/ham/tin_cu.rs"]));
    }
}
