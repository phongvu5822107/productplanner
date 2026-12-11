//! Khoá mức B (autozalo::khoa) và giới hạn tần suất (autozalo::gioi_han).
use std::collections::BTreeSet;

use productplanner::autozalo::danh_muc::{danh_muc, tim_ham, NhomKhoa};
use productplanner::autozalo::gioi_han::GioiHan;
use productplanner::autozalo::kho::CaiDat;
use productplanner::autozalo::khoa::{khoa_lai_nhom, kiem_khoa, mo_khoa_nhom, LoiKhoa};

fn ham(ten: &str) -> &'static serde_json::Value {
    tim_ham(ten).unwrap_or_else(|| panic!("không có hàm {ten}"))
}

#[test]
fn mac_dinh_98_ham_bi_khoa_3_chrome() {
    let cd = CaiDat::default();
    let (mut khoa, mut chrome, mut duoc) = (0, 0, 0);
    for h in danh_muc()["ham"].as_array().unwrap() {
        match kiem_khoa(h, &cd, None) {
            Err(LoiKhoa::DangKhoa(n)) => {
                assert_ne!(n, NhomKhoa::Doc);
                khoa += 1
            }
            Err(LoiKhoa::ChromeDamNhiem) => chrome += 1,
            Err(LoiKhoa::CanXacNhanTenHam) => panic!("{}", h["ten"]),
            Ok(()) => {
                assert_eq!(h["khoa"], "doc", "{}", h["ten"]);
                duoc += 1
            }
        }
    }
    assert_eq!((khoa, chrome, duoc), (100, 3, 70));
    assert_eq!(kiem_khoa(ham("listen"), &cd, None), Err(LoiKhoa::ChromeDamNhiem));
    assert_eq!(kiem_khoa(ham("getAllGroups"), &cd, None), Ok(()));
}

/// R11 (10/12/2026): Gửi tin/file là nhóm khoá thường: mặc định khoá, mở bằng đúng tên nhóm, khoá lại thì chặn ngay.
#[test]
fn gui_mo_duoc_nhu_nhom_khac() {
    let mut cd = CaiDat::default();
    let gui: Vec<_> = danh_muc()["ham"].as_array().unwrap().iter().filter(|h| h["khoa"] == "gui").collect();
    assert_eq!(gui.len(), 9);
    for h in &gui {
        assert_eq!(kiem_khoa(h, &cd, None), Err(LoiKhoa::DangKhoa(NhomKhoa::Gui)), "{}", h["ten"]);
    }
    assert!(mo_khoa_nhom(&mut cd, NhomKhoa::Gui, "gui tin").is_err());
    assert!(cd.mo_khoa.is_empty());
    assert_eq!(mo_khoa_nhom(&mut cd, NhomKhoa::Gui, " Gửi tin/file "), Ok(()));
    for h in &gui {
        assert_eq!(kiem_khoa(h, &cd, None), Ok(()), "{}", h["ten"]);
    }
    khoa_lai_nhom(&mut cd, NhomKhoa::Gui);
    assert_eq!(kiem_khoa(ham("sendMessage"), &cd, None), Err(LoiKhoa::DangKhoa(NhomKhoa::Gui)));
    assert!(mo_khoa_nhom(&mut cd, NhomKhoa::Chrome, "Chrome đảm nhiệm").is_err());
}

/// Review Focus 1 của plan R11: bộ gõ kiểu tổ hợp (NFD) vẫn mở được nhóm.
#[test]
fn mo_khoa_chap_nhan_ten_nhom_nfd() {
    use unicode_normalization::UnicodeNormalization;
    let mut cd = CaiDat::default();
    for n in [NhomKhoa::Rieng, NhomKhoa::Gui, NhomKhoa::PhaHuy] {
        let nfd: String = n.nhan().nfd().collect();
        assert_ne!(nfd, n.nhan(), "tên nhóm có dấu nên NFD phải khác");
        assert_eq!(mo_khoa_nhom(&mut cd, n, &nfd), Ok(()), "{}", n.nhan());
        assert!(cd.mo_khoa.contains(&n));
    }
}

#[test]
fn mo_nhom_phai_go_dung_ten() {
    let mut cd = CaiDat::default();
    let e = mo_khoa_nhom(&mut cd, NhomKhoa::Rieng, "ghi rieng tu").unwrap_err();
    assert!(e.contains("Ghi riêng tư"), "{e}");
    assert!(cd.mo_khoa.is_empty());
    let h = danh_muc()["ham"].as_array().unwrap().iter().find(|h| h["khoa"] == "rieng").unwrap();
    assert_eq!(kiem_khoa(h, &cd, None), Err(LoiKhoa::DangKhoa(NhomKhoa::Rieng)));
    mo_khoa_nhom(&mut cd, NhomKhoa::Rieng, "Ghi riêng tư").unwrap();
    assert_eq!(cd.mo_khoa, BTreeSet::from([NhomKhoa::Rieng]));
    assert_eq!(kiem_khoa(h, &cd, None), Ok(()));
    // nhóm khác vẫn khoá; khoá lại thì khoá
    let cong_khai = danh_muc()["ham"].as_array().unwrap().iter().find(|h| h["khoa"] == "cong_khai").unwrap();
    assert_eq!(kiem_khoa(cong_khai, &cd, None), Err(LoiKhoa::DangKhoa(NhomKhoa::CongKhai)));
    khoa_lai_nhom(&mut cd, NhomKhoa::Rieng);
    assert_eq!(kiem_khoa(h, &cd, None), Err(LoiKhoa::DangKhoa(NhomKhoa::Rieng)));
    // mọi nhóm mở được đều theo đúng nhãn
    for n in [NhomKhoa::CongKhai, NhomKhoa::PhaHuy, NhomKhoa::Phien, NhomKhoa::NangCao] {
        mo_khoa_nhom(&mut cd, n, n.nhan()).unwrap();
        assert!(cd.mo_khoa.contains(&n));
    }
}

#[test]
fn pha_huy_moi_lan_phai_go_ten_ham() {
    let mut cd = CaiDat::default();
    let h = ham("disperseGroup");
    assert_eq!(h["khoa"], "pha_huy");
    assert_eq!(kiem_khoa(h, &cd, Some("disperseGroup")), Err(LoiKhoa::DangKhoa(NhomKhoa::PhaHuy)));
    mo_khoa_nhom(&mut cd, NhomKhoa::PhaHuy, "Phá huỷ").unwrap();
    assert_eq!(kiem_khoa(h, &cd, None), Err(LoiKhoa::CanXacNhanTenHam));
    assert_eq!(kiem_khoa(h, &cd, Some("disperse")), Err(LoiKhoa::CanXacNhanTenHam));
    assert_eq!(kiem_khoa(h, &cd, Some("deleteChat")), Err(LoiKhoa::CanXacNhanTenHam));
    assert_eq!(kiem_khoa(h, &cd, Some("disperseGroup")), Ok(()));
    // nhóm khác đã mở không cần gõ tên hàm
    mo_khoa_nhom(&mut cd, NhomKhoa::CongKhai, "Ghi công khai").unwrap();
    let ck = danh_muc()["ham"].as_array().unwrap().iter().find(|h| h["khoa"] == "cong_khai").unwrap();
    assert_eq!(kiem_khoa(ck, &cd, None), Ok(()));
}

#[test]
fn gioi_han_1_moi_giay_don_3() {
    let mut gh = GioiHan::moi(&CaiDat::default());
    for _ in 0..3 {
        assert_eq!(gh.xin("getAllGroups", 0), Ok(()));
    }
    let cho = gh.xin("getAllGroups", 0).unwrap_err();
    assert!((990..=1000).contains(&cho), "{cho}");
    assert_eq!(gh.xin("getAllGroups", 500).unwrap_err(), 500);
    assert_eq!(gh.xin("getAllGroups", 1000), Ok(()));
    assert!(gh.xin("getAllGroups", 1000).is_err());
    // nghỉ lâu thì dồn lại tối đa 3
    for _ in 0..3 {
        assert_eq!(gh.xin("getAllGroups", 60_000), Ok(()));
    }
    assert!(gh.xin("getAllGroups", 60_000).is_err());
    // cài đặt khác
    let mut gh = GioiHan::moi(&CaiDat { moi_giay: 2.0, don_toi_da: 1, ..CaiDat::default() });
    assert_eq!(gh.xin("x", 0), Ok(()));
    assert_eq!(gh.xin("x", 0).unwrap_err(), 500);
    assert_eq!(gh.xin("x", 500), Ok(()));
}

#[test]
fn tra_sdt_10_moi_gio() {
    let mut gh = GioiHan::moi(&CaiDat::default());
    for i in 0..10 {
        assert_eq!(gh.xin("findUser", i * 2_000), Ok(()), "lần {}", i + 1);
    }
    let cho = gh.xin("findUserByUsername", 20_000).unwrap_err();
    assert_eq!(cho, 3_600_000 - 20_000);
    assert!(gh.xin("getMultiUsersByPhones", 30_000).is_err());
    // hàm không tra số điện thoại không bị giới hạn giờ
    assert_eq!(gh.xin("getAllGroups", 40_000), Ok(()));
    // hết một giờ kể từ lần đầu thì tra tiếp được
    assert_eq!(gh.xin("findUser", 3_600_000), Ok(()));
    let mut gh = GioiHan::moi(&CaiDat { tra_sdt_moi_gio: 2, ..CaiDat::default() });
    assert_eq!(gh.xin("findUser", 0), Ok(()));
    assert_eq!(gh.xin("findUser", 5_000), Ok(()));
    assert!(gh.xin("findUser", 10_000).is_err());
}
