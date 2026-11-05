//! `he_thong` — lệnh ngoài thật (trên Linux) và hệ thống giả của test.
mod common;

use std::sync::atomic::AtomicBool;
use std::time::{Duration, Instant};

use common::{HeThongGia, LanGoi, lenh};
use productplanner::he_thong::{ChayOpt, HeThong, HeThongThat, KetQuaLenh};

#[test]
fn chay_lay_ma_va_hai_ong() {
    let kq = HeThongThat.chay(&lenh(&["sh", "-c", "printf 'chào'; printf 'lỗi' >&2; exit 3"]), &ChayOpt::default()).unwrap();
    assert_eq!(kq.ma, Some(3));
    assert_eq!(String::from_utf8(kq.stdout).unwrap(), "chào");
    assert_eq!(String::from_utf8(kq.stderr).unwrap(), "lỗi");
    assert!(!kq.het_gio);
}

#[test]
fn chay_ghi_stdin_lon() {
    // Lớn hơn bộ đệm ống (64 KiB): ghi stdin không được chặn việc đọc stdout.
    let vao: Vec<u8> = (0..300_000u32).map(|i| b'a' + (i % 26) as u8).collect();
    let opt = ChayOpt { stdin: Some(vao.clone()), ..Default::default() };
    let kq = HeThongThat.chay(&lenh(&["cat"]), &opt).unwrap();
    assert_eq!(kq.ma, Some(0));
    assert_eq!(kq.stdout, vao);
}

#[test]
fn het_gio_giet_ca_cay() {
    // Cháu (sleep nền) giữ ống stdout: phải bị giết cùng, không treo tới 30s.
    let opt = ChayOpt { het_gio: Some(Duration::from_millis(300)), ..Default::default() };
    let bd = Instant::now();
    let kq = HeThongThat.chay(&lenh(&["sh", "-c", "sleep 30 & echo $!; sleep 30"]), &opt).unwrap();
    assert!(bd.elapsed() < Duration::from_secs(5), "{:?}", bd.elapsed());
    assert!(kq.het_gio);
    assert_eq!(kq.ma, None);
    let chau: u32 = String::from_utf8(kq.stdout).unwrap().trim().parse().unwrap();
    std::thread::sleep(Duration::from_millis(200));
    let trang_thai = std::fs::read_to_string(format!("/proc/{chau}/stat")).unwrap_or_default();
    assert!(trang_thai.is_empty() || trang_thai.split(' ').nth(2) == Some("Z"), "cháu còn sống: {trang_thai}");
}

#[test]
fn huy_giua_chung() {
    let mut p = HeThongThat.mo(&lenh(&["sleep", "30"]), &ChayOpt::default()).unwrap();
    let huy = AtomicBool::new(true);
    let kq = p.cho_xong(Duration::from_secs(60), &huy).unwrap();
    assert_eq!(kq.ma, None);
    assert!(!kq.het_gio, "huỷ không phải hết giờ");
}

#[test]
fn khong_co_lenh_bao_loi() {
    assert!(HeThongThat.chay(&lenh(&["khong-co-lenh-nay-xyz"]), &ChayOpt::default()).is_err());
    assert!(HeThongThat.chay(&[], &ChayOpt::default()).is_err());
}

#[test]
fn tim_lenh_nhu_which() {
    let sh = HeThongThat.tim_lenh("sh").expect("sh");
    assert!(sh.is_absolute() && sh.ends_with("sh"));
    assert_eq!(HeThongThat.tim_lenh("khong-co-lenh-nay-xyz"), None);
    assert_eq!(HeThongThat.tim_lenh(sh.to_str().unwrap()), Some(sh.clone()));
    // File thường không có quyền chạy: không phải lệnh.
    let t = tempfile::tempdir().unwrap();
    std::fs::write(t.path().join("x"), "").unwrap();
    assert_eq!(HeThongThat.tim_lenh(t.path().join("x").to_str().unwrap()), None);
}

#[test]
fn he_thong_gia_ghi_lai_va_tra_ket_qua() {
    let ht = HeThongGia::moi();
    ht.them_ket_qua(KetQuaLenh { ma: Some(1), stdout: b"a".to_vec(), ..Default::default() });
    let kq = ht.chay(&lenh(&["tailscale", "status"]), &ChayOpt { an_cua_so: true, ..Default::default() }).unwrap();
    assert_eq!((kq.ma, kq.stdout), (Some(1), b"a".to_vec()));
    let kq2 = ht.chay(&lenh(&["claude", "-p"]), &ChayOpt::default()).unwrap();
    assert_eq!(kq2.ma, Some(0));
    ht.mo_tho("explorer /select,\"C:\\x.xlsx\"").unwrap();
    let goi = ht.da_goi();
    assert_eq!(goi.len(), 3);
    assert!(matches!(&goi[0], LanGoi::Chay(l, o) if l == &lenh(&["tailscale", "status"]) && o.an_cua_so));
    assert_eq!(goi[2], LanGoi::MoTho("explorer /select,\"C:\\x.xlsx\"".into()));
    assert_eq!(ht.bay_gio().to_string(), "2026-11-05 09:30:00");
    assert_eq!(ht.hom_nay().to_string(), "2026-11-05");
}
