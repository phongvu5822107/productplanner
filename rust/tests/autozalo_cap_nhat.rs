//! P4 — kiểm cập nhật zca-js (autozalo::cap_nhat): so `main` của GitHub với mốc trong danh mục bằng curl giả, map
//! file lệch sang module Rust, báo lỗi mạng/giới hạn rõ ràng, tối đa 3 lời gọi GitHub + 1 npm.
mod common;

use std::collections::BTreeMap;
use std::time::Duration;

use common::{HeThongGia, LanGoi};
use productplanner::autozalo::cap_nhat::{file_lech, kiem, Moc, LOI_GIOI_HAN, LOI_KHONG_CO_CURL};
use productplanner::autozalo::danh_muc::danh_muc;
use productplanner::he_thong::KetQuaLenh;
use serde_json::{json, Value};

const MOC_THAT: &str = "7d514b9c1b761521d5763a391858efe64b291430";
const MOC_GIA: &str = "602ff32d8b1f352631aa99f53a9fa206d896c3e1";
const C_1A7: &str = "1a718e17a9093ffae4c349f9c8062b2d76d2c77d";
const CURL: &str = "C:/Windows/System32/curl.exe";
const URL_MAIN: &str = "https://api.github.com/repos/RFS-ADRENO/zca-js/commits/main";
const URL_NPM: &str = "https://registry.npmjs.org/zca-js/latest";

/// Mốc giả cũ hơn `main`: commit `602ff32` (trước `1a718e1`, `7d514b9`), ba file mang blob thật ở `602ff32`.
fn moc_gia() -> Moc {
    let mut m = Moc::tu_danh_muc(danh_muc());
    m.commit = MOC_GIA.into();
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

fn manifest_that() -> BTreeMap<String, String> {
    Moc::tu_danh_muc(danh_muc()).manifest
}

/// Thân trả lời của GitHub/npm giả cho một URL (chưa kèm mã HTTP).
fn than(url: &str, head: &str, cay: &BTreeMap<String, String>, compare: &Value) -> String {
    if url == URL_MAIN {
        json!({"sha": head, "commit": {"message": "feat(login): tiêu đề\n\nthân", "committer": {"date": "2026-12-09T03:04:05Z"}}})
            .to_string()
    } else if url.contains("/git/trees/") {
        let mut tree: Vec<Value> = cay.iter().map(|(p, b)| json!({"path": p, "type": "blob", "sha": b})).collect();
        tree.push(json!({"path": "src", "type": "tree", "sha": "t0"}));
        json!({"tree": tree, "truncated": false}).to_string()
    } else if url.contains("/compare/") {
        compare.to_string()
    } else if url == URL_NPM {
        json!({"version": "2.4.1"}).to_string()
    } else {
        panic!("URL lạ: {url}")
    }
}

fn ok(stdout: String) -> std::io::Result<KetQuaLenh> {
    Ok(KetQuaLenh { ma: Some(0), stdout: stdout.into_bytes(), ..Default::default() })
}

/// GitHub giả: curl có trong máy, mỗi URL trả JSON kèm mã 200.
fn github_gia(he: &HeThongGia, head: &str, cay: &BTreeMap<String, String>, compare: Value) {
    he.lenh.lock().unwrap().insert("curl".into(), CURL.into());
    let (head, cay) = (head.to_string(), cay.clone());
    he.dat_tra_loi(move |lenh, _| ok(format!("{}\n200", than(lenh.last().unwrap(), &head, &cay, &compare))));
}

fn cac_curl(he: &HeThongGia) -> Vec<(Vec<String>, common::ChayOptGhi)> {
    he.da_goi()
        .into_iter()
        .filter_map(|g| match g {
            LanGoi::Chay(l, o) if l.first().is_some_and(|c| c.ends_with("curl.exe")) => Some((l, o)),
            _ => None,
        })
        .collect()
}

fn so_lan_curl(he: &HeThongGia) -> usize {
    cac_curl(he).len()
}

fn bo(f: &productplanner::autozalo::cap_nhat::FileLech) -> (String, String, String, bool) {
    (f.duong.clone(), f.trang_thai.to_string(), f.anh_huong.clone(), f.uu_tien)
}

fn mong(ds: &[(&str, &str, &str, bool)]) -> Vec<(String, String, String, bool)> {
    ds.iter().map(|(a, b, c, d)| (a.to_string(), b.to_string(), c.to_string(), *d)).collect()
}

/// Compare thật của 602ff32...7d514b9 (rút gọn): 2 commit, 3 file nguồn đổi và README.
fn compare_602ff32() -> Value {
    json!({
        "total_commits": 2,
        "commits": [
            {"sha": C_1A7, "commit": {"message": "feat(loginQR): adapt to current Zalo QR login behavior\n\nchi tiết",
                                      "committer": {"date": "2026-11-24T04:01:36Z"}}},
            {"sha": MOC_THAT, "commit": {"message": "feat(login): adjust to latest Zalo Web behavior",
                                         "committer": {"date": "2026-11-27T13:59:35Z"}}},
        ],
        "files": [
            {"filename": "src/apis/login.ts", "status": "modified", "patch": "@@ src/apis/login.ts @@"},
            {"filename": "src/apis/loginQR.ts", "status": "modified", "patch": "@@ src/apis/loginQR.ts @@"},
            {"filename": "src/zalo.ts", "status": "modified", "patch": "@@ src/zalo.ts @@"},
            {"filename": "README.md", "status": "modified", "patch": "@@ README.md @@"},
        ],
    })
}

const BA_FILE_602FF32: [(&str, &str, &str, bool); 3] = [
    ("src/zalo.ts", "đổi", "Lõi — ưu tiên: autozalo/phien.rs", true),
    ("src/apis/login.ts", "đổi", "Hàm login (Chrome đảm nhiệm) → autozalo/phien.rs", false),
    ("src/apis/loginQR.ts", "đổi", "Hàm loginQR (Chrome đảm nhiệm) → autozalo/phien.rs", false),
];

#[test]
fn file_lech_phan_loai_va_anh_huong() {
    let mut cay = manifest_that();
    for p in ["src/apis/getGroupInfo.ts", "src/utils.ts", "src/sync/zproto.ts", "src/apis/loginQR.ts",
              "src/apis/getCloseFriends.ts", "src/index.ts"] {
        cay.insert(p.into(), "b".repeat(40));
    }
    for p in ["src/apis/sendLove.ts", "src/foo.ts", "src/models/Foo.ts", "README.md"] {
        cay.insert(p.into(), "c".repeat(40));
    }
    cay.remove("src/apis/getAllGroups.ts");
    let ds: Vec<_> = file_lech(danh_muc(), &Moc::tu_danh_muc(danh_muc()), &cay).iter().map(bo).collect();
    assert_eq!(ds, mong(&[
        ("src/foo.ts", "mới", "Lõi — ưu tiên: chưa có module Rust", true),
        ("src/models/Foo.ts", "mới", "Lõi — ưu tiên: autozalo/mo_hinh.rs", true),
        ("src/sync/zproto.ts", "đổi", "Lõi — ưu tiên: P5", true),
        ("src/utils.ts", "đổi", "Lõi — ưu tiên: autozalo/mahoa.rs, autozalo/vanchuyen.rs, autozalo/ham/chung.rs", true),
        ("src/apis/getAllGroups.ts", "xoá", "Hàm getAllGroups → autozalo/ham/nhom.rs", false),
        ("src/apis/getCloseFriends.ts", "đổi", "Hàm getCloseFriends (Zalo đã bỏ, không port)", false),
        ("src/apis/getGroupInfo.ts", "đổi", "Hàm getGroupInfo → autozalo/ham/nhom.rs", false),
        ("src/apis/loginQR.ts", "đổi", "Hàm loginQR (Chrome đảm nhiệm) → autozalo/phien.rs", false),
        ("src/apis/sendLove.ts", "mới", "Hàm mới sendLove, chưa có trong danh mục", false),
    ]));
}

#[test]
fn kiem_moc_cu_bao_dung_file_va_ham() {
    // Cổng P4: mốc giả 602ff32 cũ hơn main (7d514b9) → đúng 3 file và hàm lệch, 2 commit, 4 lời gọi.
    let he = HeThongGia::moi();
    github_gia(&he, MOC_THAT, &manifest_that(), compare_602ff32());
    let kq = kiem(&he, danh_muc(), &moc_gia()).unwrap();
    assert_eq!(kq.file.iter().map(bo).collect::<Vec<_>>(), mong(&BA_FILE_602FF32));
    assert_eq!(kq.commit.iter().map(|c| c.sha.as_str()).collect::<Vec<_>>(), [C_1A7, MOC_THAT]);
    assert_eq!(kq.commit[0].tieu_de, "feat(loginQR): adapt to current Zalo QR login behavior");
    assert_eq!(kq.commit[0].luc, "2026-11-24T04:01:36Z");
    assert_eq!((kq.head.as_str(), kq.head_tieu_de.as_str(), kq.head_luc.as_str()),
               (MOC_THAT, "feat(login): tiêu đề", "2026-12-09T03:04:05Z"));
    assert_eq!(kq.tong_commit, 2);
    assert_eq!(kq.npm.as_deref(), Some("2.4.1"));
    assert!(!kq.khong_doi());
    assert_eq!(kq.patch.keys().map(String::as_str).collect::<Vec<_>>(), ["src/apis/login.ts", "src/apis/loginQR.ts", "src/zalo.ts"]);
    assert_eq!(kq.patch["src/zalo.ts"], "@@ src/zalo.ts @@");
    assert_eq!(kq.so_sanh(),
               "https://github.com/RFS-ADRENO/zca-js/compare/602ff32d8b1f352631aa99f53a9fa206d896c3e1...7d514b9c1b761521d5763a391858efe64b291430");
    let goi = cac_curl(&he);
    let url: Vec<&str> = goi.iter().map(|(l, _)| l.last().unwrap().as_str()).collect();
    assert_eq!(url, [
        URL_MAIN.to_string(),
        format!("https://api.github.com/repos/RFS-ADRENO/zca-js/git/trees/{MOC_THAT}?recursive=1"),
        format!("https://api.github.com/repos/RFS-ADRENO/zca-js/compare/{MOC_GIA}...{MOC_THAT}"),
        URL_NPM.to_string(),
    ]);
    assert_eq!(goi[0].0, [CURL, "-sS", "-L", "--max-time", "20", "-H", "Accept: application/vnd.github+json", "-H",
                          "User-Agent: ProductPlanner-AutoZalo", "-w", "\\n%{http_code}", URL_MAIN]);
    assert!(goi[0].1.an_cua_so, "phải ẩn cửa sổ console");
    assert_eq!(goi[0].1.het_gio, Some(Duration::from_secs(30)));
    assert_eq!(goi[3].0[6], "Accept: application/json", "npm không nhận Accept của GitHub");
    // JSON cho giao diện: không có diff trừ khi xin
    let v = kq.json(false);
    assert!(v.get("patch").is_none());
    assert_eq!(v["file"][0], json!({"duong": "src/zalo.ts", "trang_thai": "đổi", "anh_huong": "Lõi — ưu tiên: autozalo/phien.rs", "uu_tien": true}));
    assert_eq!(v["commit"][1], json!({"sha": MOC_THAT, "luc": "2026-11-27T13:59:35Z", "tieu_de": "feat(login): adjust to latest Zalo Web behavior"}));
    assert_eq!((v["moc"].clone(), v["moc_phien_ban"].clone(), v["khong_doi"].clone(), v["tong_commit"].clone(), v["cay_cat_bot"].clone()),
               (json!(MOC_GIA), json!("2.4.0+602ff32"), json!(false), json!(2), json!(false)));
    assert_eq!(v["so_sanh"], json!(kq.so_sanh()));
    assert_eq!(kq.json(true)["patch"]["src/apis/login.ts"], "@@ src/apis/login.ts @@");
}

#[test]
fn kiem_trung_moc_chi_mot_loi_goi() {
    let he = HeThongGia::moi();
    github_gia(&he, MOC_THAT, &manifest_that(), compare_602ff32());
    let kq = kiem(&he, danh_muc(), &Moc::tu_danh_muc(danh_muc())).unwrap();
    assert!(kq.khong_doi());
    assert!(kq.file.is_empty() && kq.commit.is_empty() && kq.patch.is_empty());
    assert_eq!((kq.npm.clone(), kq.tong_commit), (None, 0));
    assert_eq!(so_lan_curl(&he), 1);
    assert_eq!(kq.json(false)["khong_doi"], json!(true));
}

#[test]
fn kiem_loi_mang_va_gioi_han() {
    let co_curl = || {
        let he = HeThongGia::moi();
        he.lenh.lock().unwrap().insert("curl".into(), CURL.into());
        he
    };
    // (a) máy không có curl: không chạy gì
    let he = HeThongGia::moi();
    assert_eq!(kiem(&he, danh_muc(), &moc_gia()).unwrap_err(), LOI_KHONG_CO_CURL);
    assert_eq!(so_lan_curl(&he), 0);
    let tra = |stdout: &str| KetQuaLenh { ma: Some(0), stdout: stdout.as_bytes().to_vec(), ..Default::default() };
    let ca: Vec<(KetQuaLenh, &str)> = vec![
        (tra("{\"message\":\"API rate limit exceeded\"}\n403"), LOI_GIOI_HAN),
        (tra("{}\n429"), LOI_GIOI_HAN),
        (KetQuaLenh { ma: Some(6), stderr: b"curl: (6) Could not resolve host: api.github.com\n".to_vec(), ..Default::default() },
         "Không gọi được api.github.com (curl mã 6): curl: (6) Could not resolve host: api.github.com"),
        (KetQuaLenh { ma: None, het_gio: true, ..Default::default() }, "Hết giờ khi gọi api.github.com"),
        (tra("{}\n404"), "api.github.com trả mã HTTP 404"),
        (tra("<html>\n200"), "api.github.com trả dữ liệu không đọc được"),
    ];
    for (kq, loi) in ca {
        let he = co_curl();
        he.them_ket_qua(kq);
        assert_eq!(kiem(&he, danh_muc(), &moc_gia()).unwrap_err(), loi);
        assert_eq!(so_lan_curl(&he), 1, "{loi}: dừng ngay ở lời gọi hỏng");
    }
}

#[test]
fn kiem_npm_loi_van_xong() {
    let he = HeThongGia::moi();
    he.lenh.lock().unwrap().insert("curl".into(), CURL.into());
    let (cay, cmp) = (manifest_that(), compare_602ff32());
    he.dat_tra_loi(move |lenh, _| {
        let url = lenh.last().unwrap();
        if url == URL_NPM {
            return ok("{}\n500".into());
        }
        ok(format!("{}\n200", than(url, MOC_THAT, &cay, &cmp)))
    });
    let kq = kiem(&he, danh_muc(), &moc_gia()).unwrap();
    assert_eq!(kq.npm, None);
    assert_eq!(kq.file.len(), 3);
    assert_eq!(so_lan_curl(&he), 4);
}

#[test]
fn kiem_cat_bot_va_thieu_diff() {
    let he = HeThongGia::moi();
    he.lenh.lock().unwrap().insert("curl".into(), CURL.into());
    let mut cmp = compare_602ff32();
    cmp["total_commits"] = json!(300);
    cmp["files"].as_array_mut().unwrap().retain(|f| f["filename"] != "src/zalo.ts");
    cmp["files"].as_array_mut().unwrap().push(json!({"filename": "src/zalo.ts", "status": "modified"}));
    let cay = manifest_that();
    he.dat_tra_loi(move |lenh, _| {
        let url = lenh.last().unwrap();
        let mut t = than(url, MOC_THAT, &cay, &cmp);
        if url.contains("/git/trees/") {
            let mut v: Value = serde_json::from_str(&t).unwrap();
            v["truncated"] = json!(true);
            t = v.to_string();
        }
        ok(format!("{t}\n200"))
    });
    let kq = kiem(&he, danh_muc(), &moc_gia()).unwrap();
    assert!(kq.cay_cat_bot);
    assert_eq!((kq.tong_commit, kq.commit.len()), (300, 2));
    assert_eq!(kq.patch.keys().map(String::as_str).collect::<Vec<_>>(), ["src/apis/login.ts", "src/apis/loginQR.ts"]);
    assert!(kq.json(false).get("patch").is_none());
    assert_eq!(kq.json(true)["patch"], json!({"src/apis/login.ts": "@@ src/apis/login.ts @@", "src/apis/loginQR.ts": "@@ src/apis/loginQR.ts @@"}));
    assert_eq!(kq.json(false)["cay_cat_bot"], json!(true));
}
