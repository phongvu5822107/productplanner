//! P4 — kiểm cập nhật zca-js (autozalo::cap_nhat): so `main` của GitHub với mốc trong danh mục bằng curl giả, map
//! file lệch sang module Rust, báo lỗi mạng/giới hạn rõ ràng, tối đa 3 lời gọi GitHub + 1 npm.
mod common;

use std::collections::BTreeMap;
use std::net::TcpListener;
use std::sync::{mpsc, Arc, Mutex};
use std::thread;
use std::time::{Duration, Instant};

use common::{HeThongGia, LanGoi};
use productplanner::autozalo::cap_nhat::{den_gio_kiem, file_lech, kiem, phieu_port, LanKiem, Moc, LOI_GIOI_HAN, LOI_KHONG_CO_CURL};
use productplanner::autozalo::danh_muc::danh_muc;
use productplanner::autozalo::kho;
use productplanner::autozalo::nen::{mot_vong, MayNen};
use productplanner::he_thong::KetQuaLenh;
use productplanner::paths::Paths;
use productplanner::server::{self, ServerHandle};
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
        ("src/sync/zproto.ts", "đổi", "Lõi — ưu tiên: autozalo/dong_bo_proto.rs, autozalo/dong_bo_tab.rs, autozalo/ham/dong_bo.rs", true),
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

// --- Task 3: lưu lần kiểm, route kiểm và lịch sử, báo khay ---

const HEAD_X: &str = "1111111111111111111111111111111111111111";
const HEAD_Y: &str = "2222222222222222222222222222222222222222";
const BAO_3_FILE: &str = "3 commit mới, 3 file nguồn lệch (1 file lõi). Mở AutoZalo → Cập nhật zca-js để lập phiếu port.";

/// App thật (server::build) trên thư mục tạm, HeThongGia có GitHub giả.
fn app_github(head: &str, cay: &BTreeMap<String, String>, compare: Value) -> (tempfile::TempDir, Arc<ServerHandle>, Arc<HeThongGia>) {
    let he = Arc::new(HeThongGia::moi());
    github_gia(&he, head, cay, compare);
    app_voi(he)
}

fn app_voi(he: Arc<HeThongGia>) -> (tempfile::TempDir, Arc<ServerHandle>, Arc<HeThongGia>) {
    let t = tempfile::tempdir().unwrap();
    let h = Arc::new(server::build(0, Paths::tai(t.path(), None, None), he.clone(), false).unwrap());
    h.app.autozalo.dat_cong(TcpListener::bind("127.0.0.1:0").unwrap().local_addr().unwrap().port());
    (t, h, he)
}

/// Manifest thật với 3 file lệch: 1 file lõi đổi, 1 hàm đổi, 1 hàm mới.
fn cay_3_file() -> BTreeMap<String, String> {
    let mut cay = manifest_that();
    cay.insert("src/utils.ts".into(), "b".repeat(40));
    cay.insert("src/apis/getGroupInfo.ts".into(), "b".repeat(40));
    cay.insert("src/apis/sendLove.ts".into(), "c".repeat(40));
    cay
}

fn compare_3_file() -> Value {
    let c = |sha: char, tieu_de: &str| json!({"sha": sha.to_string().repeat(40), "commit": {"message": tieu_de, "committer": {"date": "2026-12-09T01:02:03Z"}}});
    json!({
        "total_commits": 3,
        "commits": [c('a', "fix(utils): một"), c('b', "feat(group): hai"), c('c', "feat: sendLove")],
        "files": [
            {"filename": "src/utils.ts", "status": "modified", "patch": "@@ utils @@"},
            {"filename": "src/apis/getGroupInfo.ts", "status": "modified", "patch": "@@ getGroupInfo @@"},
            {"filename": "src/apis/sendLove.ts", "status": "added", "patch": "@@ sendLove @@"},
        ],
    })
}

fn cac_thong_bao(he: &HeThongGia) -> Vec<(String, String)> {
    he.da_goi()
        .into_iter()
        .filter_map(|g| match g {
            LanGoi::ThongBao(t, n) => Some((t, n)),
            _ => None,
        })
        .collect()
}

fn goi(h: &ServerHandle, route: &str) -> (Value, u16) {
    h.app.goi(route, &json!({}))
}

fn so_dong(h: &ServerHandle) -> i64 {
    h.app.run_locked(|c| c.query_row("SELECT COUNT(*) FROM az.cap_nhat", [], |r| r.get(0))).unwrap()
}

fn cho_toi(mo_ta: &str, dk: impl Fn() -> bool) {
    let dau = Instant::now();
    while !dk() {
        assert!(dau.elapsed() < Duration::from_secs(5), "chờ quá 5 s: {mo_ta}");
        thread::sleep(Duration::from_millis(10));
    }
}

#[test]
fn route_kiem_luu_va_lich_su() {
    let (_t, h, _he) = app_github(HEAD_X, &cay_3_file(), compare_3_file());
    assert_eq!(goi(&h, "autozalo_trang_thai").0["cap_nhat"], Value::Null, "chưa kiểm lần nào");
    let ls = goi(&h, "autozalo_cap_nhat_lich_su").0;
    assert_eq!((ls["lan_kiem"].clone(), ls["moi_nhat"].clone(), ls["cac_lan"].clone()), (Value::Null, Value::Null, json!([])));
    let (kq, ma) = goi(&h, "autozalo_cap_nhat_kiem");
    assert_eq!(ma, 200, "{kq}");
    assert_eq!(kq["file"].as_array().unwrap().len(), 3);
    assert!(kq.get("patch").is_none(), "route không trả diff");
    let (ls, ma) = goi(&h, "autozalo_cap_nhat_lich_su");
    assert_eq!(ma, 200);
    assert_eq!(ls["moc"], json!({"commit": MOC_THAT, "phien_ban": "2.4.0+7d514b9"}));
    assert_eq!(ls["moi_nhat"]["head"], HEAD_X);
    assert_eq!(ls["moi_nhat"]["file"][0]["duong"], "src/utils.ts");
    assert!(ls["moi_nhat"].get("patch").is_none());
    assert_eq!(ls["cac_lan"], json!([{"luc": 1793845800000i64, "gio": "2026-11-05T09:30:00", "head": HEAD_X,
                                      "head_luc": "2026-12-09T03:04:05Z", "npm": "2.4.1", "so_file": 3}]));
    assert_eq!(ls["lan_kiem"], json!({"luc": 1793845800000i64, "gio": "2026-11-05T09:30:00", "tu_dong": false, "ok": true,
                                      "loi": null, "ngay_ok": "2026-11-05", "moc": MOC_THAT, "head": HEAD_X, "so_file": 3,
                                      "npm": "2.4.1"}));
    assert_eq!(goi(&h, "autozalo_trang_thai").0["cap_nhat"],
               json!({"luc": 1793845800000i64, "gio": "2026-11-05T09:30:00", "ok": true, "tu_dong": false, "loi": null,
                      "head": HEAD_X, "so_file": 3}));
}

#[test]
fn route_kiem_bao_khay_mot_lan_moi_head() {
    let (_t, h, he) = app_github(HEAD_X, &cay_3_file(), compare_3_file());
    for _ in 0..2 {
        assert_eq!(goi(&h, "autozalo_cap_nhat_kiem").1, 200);
    }
    assert_eq!(cac_thong_bao(&he), [("AutoZalo: zca-js có cập nhật".to_string(), BAO_3_FILE.to_string())]);
    let da_bao: String =
        h.app.run_locked(|c| c.query_row("SELECT value FROM az.cai_dat WHERE key = 'cap_nhat.da_bao'", [], |r| r.get(0))).unwrap();
    assert_eq!(da_bao, format!("\"{HEAD_X}\""), "đã báo lưu trong DB: mở lại app không báo lại");
    github_gia(&he, HEAD_Y, &cay_3_file(), compare_3_file());
    assert_eq!(goi(&h, "autozalo_cap_nhat_kiem").1, 200);
    assert_eq!(cac_thong_bao(&he).len(), 2, "head mới thì báo lại");
    assert_eq!(so_dong(&h), 3);
    let (co_diff, lon_nhat): (Vec<i64>, i64) = h.app.run_locked(|c| {
        let mut st = c.prepare("SELECT id FROM az.cap_nhat WHERE json_type(thay_doi_json, '$.patch') IS NOT NULL").unwrap();
        let ids = st.query_map([], |r| r.get(0)).unwrap().map(Result::unwrap).collect();
        (ids, c.query_row("SELECT MAX(id) FROM az.cap_nhat", [], |r| r.get(0)).unwrap())
    });
    assert_eq!(co_diff, [lon_nhat], "chỉ dòng mới nhất giữ diff");
}

#[test]
fn head_khong_doi_file_nguon_khong_bao() {
    let (_t, h, he) = app_github(HEAD_X, &manifest_that(), compare_3_file());
    let (kq, ma) = goi(&h, "autozalo_cap_nhat_kiem");
    assert_eq!(ma, 200, "{kq}");
    assert_eq!((kq["file"].clone(), kq["khong_doi"].clone()), (json!([]), json!(false)));
    assert!(cac_thong_bao(&he).is_empty(), "commit không đổi file nguồn thì không báo");
    assert_eq!(so_dong(&h), 1);
}

#[test]
fn route_kiem_khong_doi() {
    let (_t, h, he) = app_github(MOC_THAT, &manifest_that(), compare_3_file());
    let (kq, ma) = goi(&h, "autozalo_cap_nhat_kiem");
    assert_eq!((ma, kq["khong_doi"].clone()), (200, json!(true)), "{kq}");
    assert_eq!(so_dong(&h), 0, "không đổi thì không ghi az.cap_nhat");
    let ls = goi(&h, "autozalo_cap_nhat_lich_su").0;
    assert_eq!((ls["lan_kiem"]["head"].clone(), ls["lan_kiem"]["ok"].clone(), ls["moi_nhat"].clone()),
               (json!(MOC_THAT), json!(true), Value::Null));
    assert_eq!(so_lan_curl(&he), 1);
    assert!(cac_thong_bao(&he).is_empty());
}

#[test]
fn route_kiem_loi_giu_ket_qua_cu() {
    let (_t, h, he) = app_github(HEAD_X, &cay_3_file(), compare_3_file());
    assert_eq!(goi(&h, "autozalo_cap_nhat_kiem").1, 200);
    he.dat_tra_loi(|_, _| ok("{}\n403".into()));
    let (kq, ma) = goi(&h, "autozalo_cap_nhat_kiem");
    assert_eq!((kq["error"].clone(), ma), (json!("GitHub đang giới hạn số lần gọi, thử lại sau"), 400));
    let ls = goi(&h, "autozalo_cap_nhat_lich_su").0;
    let lk = &ls["lan_kiem"];
    assert_eq!((lk["ok"].clone(), lk["loi"].clone(), lk["head"].clone(), lk["so_file"].clone(), lk["ngay_ok"].clone()),
               (json!(false), json!("GitHub đang giới hạn số lần gọi, thử lại sau"), json!(HEAD_X), json!(3), json!("2026-11-05")));
    assert_eq!(ls["moi_nhat"]["head"], HEAD_X, "vẫn hiện kết quả thành công trước đó");
    let tt = goi(&h, "autozalo_trang_thai").0;
    assert_eq!((tt["cap_nhat"]["so_file"].clone(), tt["cap_nhat"]["ok"].clone()), (json!(3), json!(false)));
    assert_eq!(so_dong(&h), 1);
}

#[test]
fn route_kiem_dang_chay_thi_tu_choi() {
    let (_t, h, he) = app_github(HEAD_X, &cay_3_file(), compare_3_file());
    let (tx, rx) = mpsc::channel::<()>();
    let rx = Mutex::new(Some(rx));
    let (cay, cmp) = (cay_3_file(), compare_3_file());
    he.dat_tra_loi(move |lenh, _| {
        let cho = rx.lock().unwrap().take();
        if let Some(r) = cho {
            let _ = r.recv();
        }
        ok(format!("{}\n200", than(lenh.last().unwrap(), HEAD_X, &cay, &cmp)))
    });
    let h2 = h.clone();
    let phu = thread::spawn(move || h2.app.goi("autozalo_cap_nhat_kiem", &json!({})));
    cho_toi("lời gọi curl đầu tiên", || so_lan_curl(&he) == 1);
    let (kq, ma) = goi(&h, "autozalo_cap_nhat_kiem");
    assert_eq!((kq["error"].clone(), ma), (json!("Đang kiểm tra cập nhật zca-js, thử lại sau ít giây"), 400));
    assert_eq!(so_lan_curl(&he), 1, "không gọi GitHub song song");
    tx.send(()).unwrap();
    let (kq, ma) = phu.join().unwrap();
    assert_eq!(ma, 200, "{kq}");
    assert_eq!(so_lan_curl(&he), 4);
}

#[test]
fn lich_su_an_ket_qua_cu() {
    let (_t, h, _he) = app_github(HEAD_X, &cay_3_file(), compare_3_file());
    let chen = |v: Value| {
        h.app
            .run_locked(|c| {
                c.execute("INSERT INTO az.cap_nhat(luc, head, thay_doi_json) VALUES (1, ?, ?)",
                          rusqlite::params![v["head"].as_str(), v.to_string()])
            })
            .unwrap();
    };
    chen(json!({"moc": "0".repeat(40), "head": HEAD_X, "file": []}));
    let ls = goi(&h, "autozalo_cap_nhat_lich_su").0;
    assert_eq!(ls["moi_nhat"], Value::Null, "kết quả so với mốc khác mốc hiện tại");
    assert_eq!(ls["cac_lan"].as_array().unwrap().len(), 1);
    chen(json!({"moc": MOC_THAT, "head": HEAD_Y, "file": []}));
    assert_eq!(goi(&h, "autozalo_cap_nhat_lich_su").0["moi_nhat"]["head"], HEAD_Y);
    let lk = LanKiem { ok: true, moc: Some(MOC_THAT.into()), head: Some(MOC_THAT.into()), ..Default::default() };
    h.app.run_locked(|c| kho::ghi_cai_dat(c, "cap_nhat.lan_kiem", &lk.json())).unwrap();
    assert_eq!(goi(&h, "autozalo_cap_nhat_lich_su").0["moi_nhat"], Value::Null, "main đã về mốc");
}

// --- Task 4: kiểm tự động trong vòng nền ---

fn gio(ngay: u32, h: u32, m: u32) -> chrono::NaiveDateTime {
    chrono::NaiveDate::from_ymd_opt(2026, 11, ngay).unwrap().and_hms_opt(h, m, 0).unwrap()
}

fn lk(ok: bool, luc: chrono::NaiveDateTime, ngay_ok: u32) -> LanKiem {
    LanKiem { ok, gio: luc, ngay_ok: chrono::NaiveDate::from_ymd_opt(2026, 11, ngay_ok), ..Default::default() }
}

#[test]
fn den_gio_kiem_theo_lich() {
    assert!(!den_gio_kiem(gio(5, 7, 59), None), "trước 08:00 không kiểm");
    assert!(den_gio_kiem(gio(5, 8, 0), None), "08:00, chưa kiểm lần nào");
    assert!(!den_gio_kiem(gio(5, 9, 30), Some(&lk(true, gio(5, 8, 0), 5))), "hôm nay đã kiểm được");
    assert!(den_gio_kiem(gio(5, 9, 30), Some(&lk(true, gio(4, 8, 0), 4))), "hôm qua mới kiểm");
    let loi_9h = lk(false, gio(5, 9, 0), 4);
    assert!(!den_gio_kiem(gio(5, 9, 30), Some(&loi_9h)), "lỗi 30 phút trước: chờ đủ 1 giờ");
    assert!(den_gio_kiem(gio(5, 10, 1), Some(&loi_9h)), "lỗi hơn 1 giờ trước: thử lại");
    assert!(!den_gio_kiem(gio(5, 9, 30), Some(&lk(false, gio(5, 9, 0), 5))), "lỗi nhưng hôm nay đã kiểm được trước đó");
    assert!(den_gio_kiem(gio(5, 9, 30), Some(&lk(false, gio(5, 10, 0), 4))), "đồng hồ bị lùi: không kẹt");
}

fn lan_kiem_xong(h: &ServerHandle) -> bool {
    goi(h, "autozalo_cap_nhat_lich_su").0["lan_kiem"]["ok"] == json!(true)
}

#[test]
fn nen_tu_kiem_moi_ngay_mot_lan() {
    let (_t, h, he) = app_github(HEAD_X, &cay_3_file(), compare_3_file());
    let mut m = MayNen::moi();
    mot_vong(&h.app, &mut m, 0);
    cho_toi("lần kiểm tự động đầu tiên", || lan_kiem_xong(&h));
    assert_eq!(goi(&h, "autozalo_cap_nhat_lich_su").0["lan_kiem"]["tu_dong"], json!(true));
    assert_eq!(so_lan_curl(&he), 4);
    assert_eq!(cac_thong_bao(&he).len(), 1);
    mot_vong(&h.app, &mut m, 60_000);
    thread::sleep(Duration::from_millis(300));
    assert_eq!(so_lan_curl(&he), 4, "cùng ngày đã kiểm được thì không kiểm lại");
    he.dat_gio(gio(6, 8, 5));
    mot_vong(&h.app, &mut m, 120_000);
    cho_toi("lần kiểm của ngày hôm sau", || so_lan_curl(&he) == 8);
    cho_toi("lần kiểm hôm sau ghi xong", || goi(&h, "autozalo_cap_nhat_lich_su").0["lan_kiem"]["ngay_ok"] == json!("2026-11-06"));
    assert_eq!(cac_thong_bao(&he).len(), 1, "cùng head thì không báo lại");
}

#[test]
fn nen_kiem_khong_chan_vong() {
    // Mạng treo: mọi lời gọi curl chờ tới khi "mở cổng". Vòng nền vẫn phải trả về trong lúc lần kiểm còn chờ.
    let he = Arc::new(HeThongGia::moi());
    he.lenh.lock().unwrap().insert("curl".into(), CURL.into());
    let (mo_cong, cong) = mpsc::channel::<()>();
    let cong = Mutex::new(cong);
    let (cay, cmp) = (cay_3_file(), compare_3_file());
    he.dat_tra_loi(move |lenh, _| {
        let _ = cong.lock().unwrap().recv(); // hết chờ khi `mo_cong` bị bỏ
        ok(format!("{}\n200", than(lenh.last().unwrap(), HEAD_X, &cay, &cmp)))
    });
    let (_t, h, he) = app_voi(he);
    // Cổng CDP nhận kết nối mà không trả lời (như Windows chờ lâu khi nối cổng đóng): bước thử nối Chrome của vòng nền
    // tự mất vài giây, không liên quan tới lần kiểm cập nhật.
    let im = TcpListener::bind("127.0.0.1:0").unwrap();
    h.app.autozalo.dat_cong(im.local_addr().unwrap().port());
    let (xong, cho_xong) = mpsc::channel();
    let app = h.app.clone();
    thread::spawn(move || {
        mot_vong(&app, &mut MayNen::moi(), 0);
        let _ = xong.send(());
    });
    assert!(cho_xong.recv_timeout(Duration::from_secs(8)).is_ok(), "vòng nền bị chặn bởi lần kiểm đang chờ mạng");
    cho_toi("lần kiểm đã bắt đầu", || so_lan_curl(&he) == 1);
    assert_eq!(goi(&h, "autozalo_cap_nhat_lich_su").0["lan_kiem"], Value::Null, "lần kiểm vẫn đang chờ mạng");
    drop(mo_cong);
    cho_toi("lần kiểm xong sau khi có mạng", || lan_kiem_xong(&h));
    drop(im);
}

#[test]
fn nen_khong_co_curl_khong_kiem() {
    let (_t, h, he) = app_voi(Arc::new(HeThongGia::moi()));
    mot_vong(&h.app, &mut MayNen::moi(), 0);
    thread::sleep(Duration::from_millis(300));
    assert_eq!(so_lan_curl(&he), 0);
    assert_eq!(goi(&h, "autozalo_cap_nhat_lich_su").0["lan_kiem"], Value::Null);
}

// --- Task 5: phiếu port ---

#[test]
fn phieu_port_du_muc() {
    let kq = json!({
        "moc": MOC_GIA, "moc_phien_ban": "2.4.0+602ff32", "head": MOC_THAT, "head_luc": "2026-11-27T13:59:35Z",
        "head_tieu_de": "feat(login): adjust to latest Zalo Web behavior", "npm": null, "khong_doi": false,
        "commit": [
            {"sha": C_1A7, "luc": "2026-11-24T04:01:36Z", "tieu_de": "feat(loginQR): adapt to current Zalo QR login behavior"},
            {"sha": MOC_THAT, "luc": "2026-11-27T13:59:35Z", "tieu_de": "feat(login): adjust to latest Zalo Web behavior"},
        ],
        "tong_commit": 3,
        "file": [
            {"duong": "src/zalo.ts", "trang_thai": "đổi", "anh_huong": "Lõi — ưu tiên: autozalo/phien.rs", "uu_tien": true},
            {"duong": "src/apis/login.ts", "trang_thai": "đổi", "anh_huong": "Hàm login (Chrome đảm nhiệm) → autozalo/phien.rs", "uu_tien": false},
        ],
        "cay_cat_bot": true,
        "so_sanh": "https://github.com/RFS-ADRENO/zca-js/compare/602ff32d8b1f352631aa99f53a9fa206d896c3e1...7d514b9c1b761521d5763a391858efe64b291430",
        "patch": {"src/zalo.ts": "@@ -1 +1 @@\n-a\n+b"},
    });
    let md = phieu_port(&kq, chrono::NaiveDate::from_ymd_opt(2026, 12, 10).unwrap());
    let doan = [
        "# Phiếu port zca-js — 10/12/2026\n",
        "- Mốc đã port: `602ff32` (2.4.0+602ff32)\n",
        "- Mới nhất trên main: `7d514b9` · 27/11/2026 · feat(login): adjust to latest Zalo Web behavior\n",
        "- Bản npm: —\n",
        "- So sánh: https://github.com/RFS-ADRENO/zca-js/compare/602ff32d8b1f352631aa99f53a9fa206d896c3e1...7d514b9c1b761521d5763a391858efe64b291430\n",
        "## Commit mới (3)\n",
        "- `1a718e1` 24/11/2026 — feat(loginQR): adapt to current Zalo QR login behavior\n",
        "(GitHub chỉ trả 2/3 commit — xem link so sánh)\n",
        "## File lệch (2)\n",
        "| `src/zalo.ts` | đổi | Lõi — ưu tiên: autozalo/phien.rs |\n",
        "(GitHub cắt bớt cây file: danh sách có thể thiếu)\n",
        "## Diff\n",
        "### `src/zalo.ts` (đổi)\n\n````diff\n@@ -1 +1 @@\n-a\n+b\n````\n",
        "### `src/apis/login.ts` (đổi)\n\nGitHub không trả diff cho file này — xem link so sánh.\n",
        "## Sau khi port\n",
        "2. Sửa `MOC` và `PHIEN_BAN` trong `rust/cong-cu/autozalo/gen_danh_muc.py`",
    ];
    let mut truoc = 0;
    for d in doan {
        let vi_tri = md.find(d).unwrap_or_else(|| panic!("thiếu {d:?} trong:\n{md}"));
        assert!(vi_tri >= truoc, "sai thứ tự ở {d:?}:\n{md}");
        truoc = vi_tri;
    }
}

#[test]
fn route_phieu_ghi_tep_trong_outputs() {
    let (t, h, _he) = app_github(HEAD_X, &cay_3_file(), compare_3_file());
    assert_eq!(goi(&h, "autozalo_cap_nhat_kiem").1, 200);
    let (kq, ma) = goi(&h, "autozalo_phieu_port");
    assert_eq!(ma, 200, "{kq}");
    let tep = t.path().join("outputs").join("autozalo_port_261105.md");
    assert_eq!(kq, json!({"ok": true, "tep": tep.to_string_lossy()}));
    let nd = std::fs::read_to_string(&tep).unwrap();
    assert!(nd.starts_with("# Phiếu port zca-js — 05/11/2026\n"), "{nd}");
    for d in ["## File lệch (3)\n", "@@ utils @@", "@@ getGroupInfo @@", "@@ sendLove @@"] {
        assert!(nd.contains(d), "thiếu {d:?}");
    }
    std::fs::write(&tep, "cũ").unwrap();
    assert_eq!(goi(&h, "autozalo_phieu_port"), (kq, 200), "cùng ngày thì ghi đè cùng tệp");
    assert!(std::fs::read_to_string(&tep).unwrap().starts_with("# Phiếu port zca-js"));
}

#[test]
fn phieu_khong_co_thay_doi() {
    let khong = (json!({"error": "Không có thay đổi để lập phiếu"}), 400);
    let (t, h, he) = app_github(MOC_THAT, &manifest_that(), compare_3_file());
    assert_eq!(goi(&h, "autozalo_phieu_port"), khong, "chưa kiểm lần nào");
    assert_eq!(goi(&h, "autozalo_cap_nhat_kiem").1, 200);
    assert_eq!(goi(&h, "autozalo_phieu_port"), khong, "main vẫn ở mốc");
    // Kết quả so với mốc cũ (app đã lên mốc mới) không dùng để lập phiếu
    let cu = json!({"moc": "0".repeat(40), "head": HEAD_X, "file": [{"duong": "src/utils.ts", "trang_thai": "đổi",
                    "anh_huong": "Lõi — ưu tiên: autozalo/mahoa.rs", "uu_tien": true}]});
    h.app
        .run_locked(|c| c.execute("INSERT INTO az.cap_nhat(luc, head, thay_doi_json) VALUES (1, ?, ?)", rusqlite::params![HEAD_X, cu.to_string()]))
        .unwrap();
    github_gia(&he, MOC_THAT, &manifest_that(), compare_3_file());
    assert_eq!(goi(&h, "autozalo_phieu_port"), khong, "dòng của mốc khác");
    // head khác mốc nhưng không file nguồn nào lệch
    let (t2, h2, _) = app_github(HEAD_X, &manifest_that(), compare_3_file());
    assert_eq!(goi(&h2, "autozalo_cap_nhat_kiem").1, 200);
    assert_eq!(goi(&h2, "autozalo_phieu_port"), khong, "không có file nguồn lệch");
    for g in [t.path(), t2.path()] {
        assert!(!g.join("outputs/autozalo_port_261105.md").exists());
    }
}
