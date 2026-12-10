//! Nghiệm thu P4 với GitHub và npm thật (bỏ qua mặc định, cần mạng):
//! `cargo test --test autozalo_cap_nhat_that -- --ignored --nocapture`.
//! Mốc giả `602ff32` (cũ hơn `main`): phải thấy 2 commit `1a718e1`, `7d514b9` và 3 file đổi, đúng module Rust.
use productplanner::autozalo::cap_nhat::{kiem, Moc};
use productplanner::autozalo::danh_muc::danh_muc;
use productplanner::he_thong::HeThongThat;

const MOC_THAT: &str = "7d514b9c1b761521d5763a391858efe64b291430";

fn moc_gia() -> Moc {
    let mut m = Moc::tu_danh_muc(danh_muc());
    m.commit = "602ff32d8b1f352631aa99f53a9fa206d896c3e1".into();
    m.phien_ban = "2.4.0+602ff32".into();
    for (duong, blob) in [
        ("src/zalo.ts", "6bcc1f2aae7b932fde9caae8ef2e8c1e16f4ef1e"),
        ("src/apis/login.ts", "78cb3420f24ae3da5bcca412198af73fbc53f9e9"),
        ("src/apis/loginQR.ts", "ae90f04f9d14483ac2986af133dd7ab373d5965a"),
    ] {
        m.manifest.insert(duong.into(), blob.into());
    }
    m
}

#[test]
#[ignore = "gọi GitHub và npm thật"]
fn moc_602ff32_tren_github_that() {
    let kq = kiem(&HeThongThat, danh_muc(), &moc_gia()).expect("kiểm GitHub thật");
    println!("head {} ({}) · npm {:?} · {} commit:", kq.head, kq.head_luc, kq.npm, kq.tong_commit);
    for c in &kq.commit {
        println!("  {} {} {}", &c.sha[..7], c.luc, c.tieu_de);
    }
    for f in &kq.file {
        println!("  {} | {} | {}", f.duong, f.trang_thai, f.anh_huong);
    }
    let sha: Vec<&str> = kq.commit.iter().map(|c| &c.sha[..7]).collect();
    assert!(sha.contains(&"1a718e1") && sha.contains(&"7d514b9"), "{sha:?}");
    let file: Vec<(&str, &str, &str, bool)> =
        kq.file.iter().map(|f| (f.duong.as_str(), f.trang_thai, f.anh_huong.as_str(), f.uu_tien)).collect();
    for mong in [
        ("src/zalo.ts", "đổi", "Lõi — ưu tiên: autozalo/phien.rs", true),
        ("src/apis/login.ts", "đổi", "Hàm login (Chrome đảm nhiệm) → autozalo/phien.rs", false),
        ("src/apis/loginQR.ts", "đổi", "Hàm loginQR (Chrome đảm nhiệm) → autozalo/phien.rs", false),
    ] {
        assert!(file.contains(&mong), "thiếu {mong:?} trong {file:?}");
    }
    if kq.head == MOC_THAT {
        assert_eq!((kq.commit.len(), kq.file.len()), (2, 3), "main vẫn ở 7d514b9");
    }
    assert!(kq.npm.is_some(), "không đọc được bản npm");
}
