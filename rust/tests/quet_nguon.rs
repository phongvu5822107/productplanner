//! Bất biến quét mã nguồn của bản Rust (KT3, KT4, XU3).
//!
//! - Route ↔ `frontend/src/services/api.ts` (= TestApiClient.test_client_va_backend_khop_
//!   danh_sach_endpoint của tests/test_giao_dien.py, đọc `api::routes()`); route `flow_*` ↔
//!   `frontend-flowdeck/src/services/api.ts`; route `autozalo_*` ↔ `frontend-autozalo/src/services/api.ts`.
//! - TestBaoVeFileGoc của tests/test_api.py viết lại theo API đọc/ghi Excel của bản Rust:
//!   đọc là `excel::Workbook::mo` (chỉ mở file để đọc), ghi là `excel::ghi` (`SachMoi`,
//!   `ghi_zip`, `.luu(…)`) — file .xlsx của người dùng không bao giờ bị ghi.
//! - Crate khay / cửa sổ chỉ dùng ở module desktop của nó (thay "pystray/PIL chỉ import
//!   trong tray.py").
//!
//! Như bản Python: quét đúng các file nguồn, chữ của bài kiểm có thể phải sửa khi mã đổi
//! cách viết — đó là chủ ý (đổi cách ghi file thì phải nhìn lại bất biến).
use std::collections::BTreeSet;
use std::path::{Path, PathBuf};

use regex::Regex;

fn app_src() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("src")
}

fn doc(p: &Path) -> String {
    std::fs::read_to_string(p).unwrap_or_else(|e| panic!("{}: {e}", p.display()))
}

fn re(p: &str) -> Regex {
    Regex::new(p).unwrap_or_else(|e| panic!("regex {p}: {e}"))
}

/// Mọi file .rs trong app/src (đệ quy), dạng (đường dẫn tương đối "/", nội dung).
fn moi_rs() -> Vec<(String, String)> {
    fn di(goc: &Path, d: &Path, ra: &mut Vec<(String, String)>) {
        for e in std::fs::read_dir(d).unwrap().flatten() {
            let p = e.path();
            if p.is_dir() {
                di(goc, &p, ra);
            } else if p.extension().is_some_and(|x| x == "rs") {
                let r = p.strip_prefix(goc).unwrap().to_string_lossy().replace('\\', "/");
                ra.push((r, doc(&p)));
            }
        }
    }
    let mut ra = Vec::new();
    di(&app_src(), &app_src(), &mut ra);
    ra.sort();
    assert!(ra.len() > 10, "không thấy mã nguồn trong {}", app_src().display());
    ra
}

/// File dùng tới mẫu `r` (bỏ dòng chú thích `//`).
fn file_dung(r: &Regex) -> BTreeSet<String> {
    moi_rs().into_iter()
        .filter(|(_, s)| s.lines().any(|l| !l.trim_start().starts_with("//") && r.is_match(l)))
        .map(|(p, _)| p).collect()
}

// --- KT3 ------------------------------------------------------------------------------------

/// Mọi route của `api::routes()` có hàm gọi trong api.ts của giao diện sở hữu nó, và không
/// api.ts nào gọi route lạ. Route `flow_*` thuộc FlowDeck (`frontend-flowdeck/`), phần còn lại
/// thuộc Product Planner (`frontend/`) — hai giao diện tách hẳn: Product Planner không gọi
/// route FlowDeck.
#[test]
fn moi_route_co_ham_goi_trong_api_ts() {
    let routes: BTreeSet<String> = productplanner::api::routes().iter().map(|(t, _)| t.to_string()).collect();
    let goi = |tep: &str| -> BTreeSet<String> {
        let api_ts = doc(&Path::new(env!("CARGO_MANIFEST_DIR")).join(tep));
        re(r#"(?:post|goiApi)<[^>]*>\(\s*['"](\w+)['"]"#).captures_iter(&api_ts).map(|c| c[1].to_string()).collect()
    };
    let planner = goi("../frontend/src/services/api.ts");
    let flowdeck = goi("../frontend-flowdeck/src/services/api.ts");
    // Route `autozalo_*` thuộc AutoZalo (`frontend-autozalo/`); client AutoZalo gọi thêm hai route giao diện dùng chung
    // (`ui_settings` đọc nền sáng/tối, `ui_settings_set` lưu app mở đầu) và không gì khác.
    let (cua_az, routes): (BTreeSet<String>, BTreeSet<String>) = routes.into_iter().partition(|r| r.starts_with("autozalo_"));
    let autozalo = goi("../frontend-autozalo/src/services/api.ts");
    let chua: Vec<&String> = cua_az.difference(&autozalo).collect();
    assert!(chua.is_empty(), "client AutoZalo chưa dùng endpoint: {chua:?}");
    let la: Vec<&String> =
        autozalo.iter().filter(|r| !cua_az.contains(*r) && !["ui_settings", "ui_settings_set"].contains(&r.as_str())).collect();
    assert!(la.is_empty(), "client AutoZalo chỉ gọi route autozalo_* và ui_settings(_set): {la:?}");
    let lan: Vec<&String> = planner.union(&flowdeck).filter(|r| cua_az.contains(*r)).collect();
    assert!(lan.is_empty(), "Product Planner / FlowDeck không được gọi route AutoZalo: {lan:?}");
    let (cua_flow, cua_planner): (BTreeSet<String>, BTreeSet<String>) =
        routes.iter().cloned().partition(|r| r.starts_with("flow_"));
    assert!(!cua_flow.is_empty() && !cua_planner.is_empty());

    let chua: Vec<&String> = cua_planner.difference(&planner).collect();
    assert!(chua.is_empty(), "client Product Planner chưa dùng endpoint: {chua:?}");
    let chua: Vec<&String> = cua_flow.difference(&flowdeck).collect();
    assert!(chua.is_empty(), "client FlowDeck chưa dùng endpoint: {chua:?}");
    let la: Vec<&String> = planner.union(&flowdeck).filter(|r| !routes.contains(*r)).collect();
    assert!(la.is_empty(), "client gọi endpoint không tồn tại: {la:?}");
    let lan: Vec<&String> = planner.intersection(&cua_flow).collect();
    assert!(lan.is_empty(), "Product Planner không được gọi route FlowDeck: {lan:?}");
}

// --- XU3: file .xlsx của người dùng không bao giờ bị ghi ------------------------------------

/// Module được phép GHI workbook — chỉ ra file mới trong outputs/ (bài dưới chốt điều kiện):
/// export, pl (Task 19), bom/xuat (Task 26), dat_hang/xuat; dat_hang/lam_sach (Task 18, =
/// script làm sạch mẫu, chỉ ghi vào thư mục mẫu); excel/ghi là chính bộ ghi.
const DUOC_GHI: [&str; 6] = ["export.rs", "pl.rs", "bom/xuat.rs", "dat_hang/xuat.rs", "dat_hang/lam_sach.rs", "excel/ghi.rs"];

/// Module ghi workbook vào outputs/ (không gồm bộ ghi và script làm sạch mẫu).
const GHI_RA_OUTPUTS: [&str; 4] = ["export.rs", "pl.rs", "bom/xuat.rs", "dat_hang/xuat.rs"];

fn mau_ghi() -> Regex {
    re(r"\bSachMoi\b|\bghi_zip\b|\bexcel::ghi\b|\bghi::|\bZipWriter\b|\.luu\(")
}

/// = test_khong_co_lenh_ghi_workbook.
#[test]
fn chi_module_duoc_phep_ghi_workbook() {
    let ghi = file_dung(&mau_ghi());
    let la: Vec<&String> = ghi.iter().filter(|p| !DUOC_GHI.contains(&p.as_str())).collect();
    assert!(la.is_empty(), "module ghi workbook ngoài danh sách: {la:?}");
    // Không xanh giả: bộ ghi và hai module đang ghi phải được bắt.
    for p in ["export.rs", "dat_hang/xuat.rs", "excel/ghi.rs"] {
        assert!(ghi.contains(p), "không bắt được {p}: {ghi:?}");
    }
}

/// Ở tầng module chính, chỉ clone mở file Excel của người dùng (main.rs chỉ chuyển lệnh
/// `lam-sach-mau` cho dat_hang).
#[test]
fn chi_clone_doc_excel() {
    let r = re(r"\bWorkbook::mo\b|\bexcel::Workbook\b|\bexcel::doc\b");
    let doc_excel: BTreeSet<String> = file_dung(&r).into_iter().filter(|p| !p.contains('/')).collect();
    assert_eq!(doc_excel, BTreeSet::from(["clone.rs".to_string()]));
}

/// = test_moi_lan_mo_deu_read_only: bộ đọc (excel/ trừ ghi.rs) chỉ mở file để đọc; clone
/// chỉ ghi vào bản chép trong thư mục tạm của nó (file Master bị Excel khoá).
#[test]
fn bo_doc_excel_khong_mo_file_de_ghi() {
    let ghi_file = re(r"File::create|OpenOptions|fs::write|\bZipWriter\b|\.luu\(|\bghi_zip\b|fs::rename|fs::remove_file");
    for (p, s) in moi_rs() {
        if p.starts_with("excel/") && p != "excel/ghi.rs" {
            assert!(!ghi_file.is_match(&s), "{p}: bộ đọc mở file để ghi");
        }
    }
    let clone = doc(&app_src().join("clone.rs"));
    assert!(!ghi_file.is_match(&clone), "clone.rs ghi file");
    let chep: Vec<&str> = clone.lines().filter(|l| l.contains("fs::copy(")).collect();
    assert_eq!(chep.len(), 1, "{chep:?}");
    assert!(chep[0].contains("std::fs::copy(path, &ban)"), "{}", chep[0]);
    assert!(clone.contains("let tam = thu_muc_tam()"));
    assert!(clone.contains("let ban = tam.join("));
}

/// = test_lam_sach_mau_chi_ghi_vao_mau_dir: lệnh làm sạch mẫu ghi đúng MỘT chỗ — thư mục mẫu
/// / tên cố định; không đọc settings, không biết file Master ở đâu.
#[test]
fn lam_sach_chi_ghi_vao_thu_muc_mau() {
    let s = doc(&app_src().join("dat_hang/lam_sach.rs"));
    let goi_ghi = re(r"\bghi_zip\(|\.luu\(|\bZipWriter\b");
    let ghi: Vec<&str> = s.lines().filter(|l| goi_ghi.is_match(l) && !l.trim_start().starts_with("//")).collect();
    assert_eq!(ghi.len(), 1, "{ghi:?}");
    assert!(ghi[0].contains("ghi::ghi_zip(&dich,"), "{}", ghi[0]);
    assert!(s.contains("let dich = mau_dir.join(bc.file);"));
    for cam in ["source_path", "get_setting", "File::create", "OpenOptions", "fs::write"] {
        assert!(!s.contains(cam), "{cam}");
    }
}

/// Module ghi ra outputs không biết file nguồn ở đâu.
/// = test_module_ghi_workbook_khong_biet_duong_dan_nguon.
#[test]
fn module_ghi_workbook_khong_biet_duong_dan_nguon() {
    let mut da_kiem = 0;
    for ten in GHI_RA_OUTPUTS {
        let p = app_src().join(ten);
        if !p.is_file() {
            continue; // module của task sau
        }
        let s = doc(&p);
        assert!(!s.contains("source_path"), "{ten}");
        assert!(!s.contains("get_setting"), "{ten}");
        da_kiem += 1;
    }
    assert!(da_kiem >= 2, "export.rs và dat_hang/xuat.rs phải có");
}

/// = test_module_ghi_workbook_chi_ghi_trong_outputs: mọi lệnh ghi dựng đường dẫn từ thư mục
/// outputs (`paths.out`; dat_hang/bom nhận `out_dir` = `paths.out` từ api).
#[test]
fn module_ghi_workbook_chi_ghi_trong_outputs() {
    let lenh_ghi = re(r"\.luu\(|\bghi_zip\(|File::create|OpenOptions|fs::write");
    let export = doc(&app_src().join("export.rs"));
    assert!(export.contains("let duong_dan = paths.out.join(&ten);"));
    assert!(export.contains("ten_trong(&paths.out,"));
    for l in export.lines().filter(|l| lenh_ghi.is_match(l)) {
        assert!(l.contains("duong_dan") || l.contains("open(out_dir.join(&ten))"),
                "export.rs: lệnh ghi không dựng từ outputs: {l}");
    }
    let pl = app_src().join("pl.rs");
    if pl.is_file() {
        let s = doc(&pl);
        let luu: Vec<&str> = s.lines().filter(|l| lenh_ghi.is_match(l)).collect();
        assert_eq!(luu.len(), 1, "pl.rs: {luu:?}");
        assert!(luu[0].contains("paths.out.join(&ten)"), "pl.rs: {}", luu[0]);
    }
    for ten in ["dat_hang/xuat.rs", "bom/xuat.rs"] {
        let p = app_src().join(ten);
        if !p.is_file() {
            continue;
        }
        for l in doc(&p).lines().filter(|l| lenh_ghi.is_match(l)) {
            assert!(l.contains("out_dir.join(&ten)"), "{ten}: lệnh ghi không vào outputs: {l}");
        }
    }
}

// --- KT4: crate khay / cửa sổ chỉ ở module desktop của nó -----------------------------------

/// = test_chi_tray_import_pystray_va_pil.
#[test]
fn crate_khay_chi_trong_tray_rs() {
    let dung = file_dung(&re(r"\b(tray_icon|muda)::|\buse (tray_icon|muda)\b"));
    let la: Vec<&String> = dung.iter().filter(|p| p.as_str() != "desktop/tray.rs").collect();
    assert!(la.is_empty(), "crate khay ngoài desktop/tray.rs: {la:?}");
}

#[test]
fn crate_cua_so_chi_trong_win_rs() {
    let dung = file_dung(&re(r"\b(tao|wry)::|\buse (tao|wry)\b"));
    let la: Vec<&String> = dung.iter().filter(|p| p.as_str() != "desktop/win.rs").collect();
    assert!(la.is_empty(), "crate cửa sổ ngoài desktop/win.rs: {la:?}");
}

/// Hồ sơ WebView2 đi qua `paths::ho_so_webview2`. Ghép thẳng từ thư mục tạm là lỗi trắng trang cũ quay lại, mà chỉ lộ ra
/// sau hơn một tuần dùng nên không ai thấy lúc sửa.
#[test]
fn ho_so_webview2_khong_ghep_thang_tu_thu_muc_tam() {
    let win = doc(&app_src().join("desktop/win.rs"));
    assert!(win.contains("paths::ho_so_webview2("), "win.rs không lấy hồ sơ WebView2 từ paths::ho_so_webview2");
    let ghep = file_dung(&re(r#"temp_dir\(\)\s*\.join\(\s*"ProductPlanner"#));
    assert!(ghep.is_empty(), "hồ sơ WebView2 ghép thẳng từ thư mục tạm: {ghep:?}");
}

/// WebView2 tô trắng cho tới khi trang vẽ khung hình đầu: nền tối mà không đặt màu thì mở app là một nháy trắng.
#[test]
fn cua_so_to_den_khi_dung_nen_toi() {
    let win = doc(&app_src().join("desktop/win.rs"));
    let (nen, mau) = (win.find("nen_toi(&phien.app)"), win.find(".with_background_color((0, 0, 0, 255))"));
    assert!(nen.is_some() && nen < mau, "win.rs chưa tô đen cửa sổ khi nền tối");
}

/// Windows không checkout được file mang tên thiết bị (`nul.csv`, `con.txt`, `aux`…),
/// có ký tự `<>:"|?*` hoặc kết thúc bằng dấu chấm/khoảng trắng — `git pull` trên máy
/// người dùng báo "invalid path" và dừng giữa chừng. Mọi file trong git phải tránh.
#[test]
fn ten_file_checkout_duoc_tren_windows() {
    let goc = Path::new(env!("CARGO_MANIFEST_DIR")).join("..");
    let ra = std::process::Command::new("git")
        .args(["ls-files", "-z"])
        .current_dir(&goc)
        .output()
        .expect("chạy git ls-files");
    let ten_thiet_bi = Regex::new(r"(?i)^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$").unwrap();
    let mut sai = Vec::new();
    for p in String::from_utf8_lossy(&ra.stdout).split('\0').filter(|p| !p.is_empty()) {
        for phan in p.split('/') {
            if ten_thiet_bi.is_match(phan)
                || phan.chars().any(|c| "<>:\"|?*\\".contains(c) || (c as u32) < 32)
                || phan.ends_with('.')
                || phan.ends_with(' ')
            {
                sai.push(p.to_string());
                break;
            }
        }
    }
    assert!(sai.is_empty(), "tên file Windows không checkout được: {sai:?}");
}
