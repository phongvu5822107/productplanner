//! Quét mã nguồn giao diện tìm lỗi cấu trúc — port tests/test_giao_dien.py (KT1, KT2).
//!
//! Đọc cùng các file `frontend/`, `web/` như bản Python. Test chỉ có nghĩa với mã Python
//! (TestCuaSoRieng: webbrowser, requirements.txt, hai điểm vào .pyw/chay.py) thay bằng bất
//! biến tương đương của bản Rust (KT4). Route ↔ `api.ts` và crate khay: `quet_nguon.rs`.
use std::collections::BTreeSet;
use std::path::{Path, PathBuf};
use std::process::Command;

use regex::Regex;

fn goc() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("..")
}

fn fe() -> PathBuf {
    goc().join("frontend")
}

fn src() -> PathBuf {
    fe().join("src")
}

fn doc(p: &Path) -> String {
    std::fs::read_to_string(p).unwrap_or_else(|e| panic!("{}: {e}", p.display()))
}

fn ten(p: &Path) -> String {
    p.file_name().unwrap_or_default().to_string_lossy().into_owned()
}

fn re(p: &str) -> Regex {
    Regex::new(p).unwrap_or_else(|e| panic!("regex {p}: {e}"))
}

/// File trong cây `d` có tên khớp `khop` (thay `Path.rglob`), sắp theo đường dẫn.
fn rglob_khi(d: &Path, khop: &dyn Fn(&str) -> bool) -> Vec<PathBuf> {
    fn di(d: &Path, khop: &dyn Fn(&str) -> bool, ra: &mut Vec<PathBuf>) {
        let Ok(rd) = std::fs::read_dir(d) else { return };
        for e in rd.flatten() {
            let p = e.path();
            if p.is_dir() {
                di(&p, khop, ra);
            } else if khop(&e.file_name().to_string_lossy()) {
                ra.push(p);
            }
        }
    }
    let mut ra = Vec::new();
    di(d, khop, &mut ra);
    ra.sort();
    ra
}

/// `Path.rglob("*<duoi>")`.
fn rglob(d: &Path, duoi: &str) -> Vec<PathBuf> {
    rglob_khi(d, &|n: &str| n.ends_with(duoi))
}

/// CODE: .tsx rồi .ts trong src/, bỏ thư mục test/.
fn code() -> Vec<PathBuf> {
    let mut v = rglob(&src(), ".tsx");
    v.extend(rglob(&src(), ".ts"));
    v.retain(|p| !p.to_string_lossy().replace('\\', "/").contains("/test/"));
    assert!(v.len() > 20, "không thấy mã nguồn giao diện trong {}", src().display());
    v
}

fn css() -> Vec<PathBuf> {
    let v = rglob(&src(), ".css");
    assert!(v.len() > 5, "không thấy CSS trong {}", src().display());
    v
}

/// File thiết kế giao diện: `frontend/public/designs/<id>.css` (spec 2026-11-21).
fn css_thiet_ke() -> Vec<PathBuf> {
    let v = rglob(&fe().join("public/designs"), ".css");
    assert!(v.len() >= 4, "không thấy file thiết kế trong public/designs");
    v
}

/// Bỏ `/* … */` và dòng `// …`.
fn strip_comments(t: &str) -> String {
    let t = re(r"(?s)/\*.*?\*/").replace_all(t, "");
    re(r"(?m)^\s*//.*$").replace_all(&t, "").into_owned()
}

fn bo_khoi_chu_thich(t: &str) -> String {
    re(r"(?s)/\*.*?\*/").replace_all(t, "").into_owned()
}

/// `s[s.index(dau) : s.index(cuoi, s.index(dau))]`.
fn khoi<'a>(s: &'a str, dau: &str, cuoi: &str) -> &'a str {
    let i = s.find(dau).unwrap_or_else(|| panic!("không thấy {dau:?}"));
    let j = s[i..].find(cuoi).unwrap_or_else(|| panic!("không thấy {cuoi:?} sau {dau:?}")) + i;
    &s[i..j]
}

/// Lát cắt kiểu Python `s[i:j]`: rỗng khi j ≤ i.
fn cat(s: &str, i: usize, j: usize) -> &str {
    if j <= i { "" } else { &s[i..j] }
}

fn git_ls(args: &[&str]) -> String {
    let ra = Command::new("git").arg("ls-files").args(args).current_dir(goc()).output().expect("chạy git");
    assert!(ra.status.success(), "git ls-files lỗi: {}", String::from_utf8_lossy(&ra.stderr));
    String::from_utf8_lossy(&ra.stdout).into_owned()
}

// --- TestChayHoanToanOffline: không một byte nào đi ra internet -----------------------

/// Không gian tên XML trong SVG nhúng dạng data: URI — không bao giờ được tải.
const XML_NS: [&str; 2] = ["http://www.w3.org/2000/svg", "http://www.w3.org/1999/xlink"];

#[test]
fn test_ma_nguon_khong_goi_ra_ngoai() {
    let r = re(r#"["'(](https?://[^"')\s]+)"#);
    for p in code().into_iter().chain(css()).chain(css_thiet_ke()) {
        let t = strip_comments(&doc(&p));
        let urls: Vec<&str> = r.captures_iter(&t).map(|c| c.get(1).unwrap().as_str())
            .filter(|u| !XML_NS.iter().any(|ns| u.starts_with(ns))).collect();
        assert!(urls.is_empty(), "{} trỏ ra ngoài: {urls:?}", ten(&p));
    }
}

#[test]
fn test_html_goc_khong_nhung_tai_nguyen_tu_mang() {
    let html = doc(&fe().join("index.html"));
    assert!(!html.contains("http://"));
    assert!(!html.contains("https://"));
}

#[test]
fn test_phong_chu_nhung_cuc_bo_va_ton_tai() {
    let css = strip_comments(&doc(&src().join("styles/fonts.css")));
    assert!(!css.contains("@import"), "không được @import phông từ mạng");
    let srcs: Vec<String> = re(r"url\('([^']+)'\)").captures_iter(&css).map(|c| c[1].to_string()).collect();
    assert!(srcs.len() >= 10, "thiếu khai báo @font-face");
    for s in &srcs {
        assert!(s.starts_with("/fonts/"), "phông không cục bộ: {s}");
        assert!(fe().join("public").join(s.trim_start_matches('/')).is_file(), "thiếu file phông: {s}");
    }
}

#[test]
fn test_ban_build_khong_goi_mang() {
    let web = goc().join("web");
    if !web.join("index.html").is_file() {
        eprintln!("bỏ qua: chưa build");
        return;
    }
    let (r1, r2) = (re(r#"fetch\(\s*["']https?://"#), re(r#"new\s+WebSocket\(\s*["']wss?://"#));
    for e in std::fs::read_dir(web.join("assets")).unwrap().flatten() {
        let p = e.path();
        if !ten(&p).ends_with(".js") {
            continue;
        }
        let t = String::from_utf8_lossy(&std::fs::read(&p).unwrap()).into_owned();
        assert!(!r1.is_match(&t), "{}", ten(&p));
        assert!(!r2.is_match(&t), "{}", ten(&p));
    }
}

// --- TestApiClient ------------------------------------------------------------------------

/// Rải fetch khắp component nghĩa là mỗi chỗ xử lý lỗi một kiểu, và sớm muộn có chỗ nuốt
/// lỗi im lặng.
#[test]
fn test_fetch_chi_goi_o_mot_cho() {
    let r = re(r"\bfetch\(");
    let bad: Vec<String> = code().iter()
        .filter(|p| ten(p) != "api.ts" && r.is_match(&strip_comments(&doc(p)))).map(|p| ten(p)).collect();
    assert!(bad.is_empty(), "gọi fetch ngoài api.ts: {bad:?}");
}

#[test]
fn test_client_bat_ca_ba_loai_loi() {
    let s = doc(&src().join("services/api.ts"));
    assert!(s.contains("catch"));
    assert!(s.contains("JSON.parse"));
    assert!(s.contains("res.ok"), "phải kiểm tra mã HTTP, không chỉ trường error");
}

#[test]
fn test_luoi_chi_dung_token() {
    let css = strip_comments(&doc(&src().join("components/backdrop.css")));
    let luoi = khoi(&css, ".bg__grid {", "}");
    let bien: BTreeSet<_> = re(r"var\((--[\w-]+)\)").captures_iter(luoi)
        .map(|c| c[1].to_owned()).collect();
    assert_eq!(bien, BTreeSet::from(["--grid-1".into(), "--grid-2".into()]));
    assert!(!re(r"filter\s*:|animation[\w-]*\s*:").is_match(luoi));
    let tokens = strip_comments(&doc(&src().join("styles/tokens.css")));
    for bang in [":root {", "[data-theme='dark'] {"] {
        let mau = khoi(&tokens, bang, "}");
        for ten in ["--grid-1:", "--grid-2:"] {
            assert!(mau.contains(ten), "thiếu {ten} trong {bang}");
        }
    }
}

// --- TestBaoVeFileExcel: products là gương của Excel, chỉ đọc -----------------------------

#[test]
fn test_client_khong_co_endpoint_ghi() {
    let client = doc(&src().join("services/api.ts"));
    for verb in ["write", "save_excel", "export_excel", "update_product", "delete_"] {
        assert!(!client.contains(verb), "client có vẻ gọi endpoint ghi: {verb}");
    }
}

#[test]
fn test_khong_component_nao_sua_du_lieu_san_pham() {
    let r = fancy_regex::Regex::new(r#"<input(?![^>]*type=["']checkbox)"#).unwrap();
    for name in ["features/search/ProductCard.tsx", "features/search/ResultsPanel.tsx", "features/issues/IssueSheet.tsx"] {
        let s = doc(&src().join(name));
        assert!(!r.is_match(&s).unwrap(), "{name} có ô nhập liệu trên dữ liệu sản phẩm");
        assert!(!s.contains("contentEditable"), "{name}");
    }
}

#[test]
fn test_giao_dien_khong_cham_toi_file_xlsx() {
    for p in code() {
        assert!(!doc(&p).to_lowercase().contains("openpyxl"), "{}", ten(&p));
    }
}

// --- TestTrongXoay: trống xoay là CSS 3D thuần --------------------------------------------

/// R = P là điều kiện để mặt trước vẽ ở tỉ lệ 1:1.
#[test]
fn test_phep_bien_hinh_dung_cong_thuc() {
    let css = doc(&src().join("cockpit/drum.css"));
    // Neo vào ĐẦU DÒNG: `.drum__rig.is-sizing .face {` đứng trên cũng chứa ".face {".
    let start = css.find("\n.face {").expect("thiếu .face") + 1;
    let face = &css[start..start + css[start..].find('}').unwrap()];
    assert!(face.contains("translateZ(var(--P))"));
    assert!(face.contains("rotateY("));
    assert!(face.contains("translateZ(calc(-1 * var(--P)))"));
}

#[test]
fn test_moi_bien_hinh_hoc_deu_duoc_khai_bao() {
    let tokens = doc(&src().join("styles/tokens.css"));
    for v in ["--W:", "--H:", "--P:", "--ANG:", "--spin:"] {
        assert!(tokens.contains(v), "thiếu biến hình học {v}");
    }
}

/// Một biến --W duy nhất cho cả năm panel.
#[test]
fn test_ca_nam_panel_cung_mot_be_rong() {
    let tokens = doc(&src().join("styles/tokens.css"));
    assert!(!tokens.contains("--Wc"));
    assert!(!tokens.contains("--Ws"));
    assert!(!doc(&src().join("cockpit/drum.css")).contains(".face--c"));
}

#[test]
fn test_nut_xoa_ket_qua_ton_tai_o_ca_hai_khung() {
    // Kết quả tìm kiếm: nút Xoá kiểu panel__clear trên đầu panel. Kết quả Review: nút
    // "Xoá review" như kết quả P&L và Đặt hàng (khung chung components/ketqua.css).
    let s = doc(&src().join("features/search/ResultsPanel.tsx"));
    assert!(s.contains("onClear") && s.contains("panel__clear"), "ResultsPanel.tsx");
    let s = doc(&src().join("features/review/TraKetQua.tsx"));
    assert!(s.contains("onClear") && s.contains("Xoá review"), "TraKetQua.tsx");
}

/// opacity tạo composited layer riêng; trong ngữ cảnh 3D chữ bị nhoè.
#[test]
fn test_khong_dung_opacity_lam_mo_panel() {
    let css = doc(&src().join("cockpit/drum.css"));
    let block = cat(&css, css.find(".panel::after").unwrap(), css.find(".panel__hd").unwrap());
    assert!(block.contains("--veil-2"));
    // Như bản Python: re.search không MULTILINE — `^` là đầu khối.
    assert!(!re(r"^\s*opacity\s*:").is_match(block), "dùng opacity làm mờ panel");
}

#[test]
fn test_khong_backdrop_filter_trong_ngu_canh_3d() {
    assert!(!doc(&src().join("cockpit/drum.css")).contains("backdrop-filter"));
}

/// Thanh Trong suốt chỉ được làm loãng NỀN panel.
#[test]
fn test_trong_suot_di_qua_nen_panel_chu_khong_qua_opacity() {
    let tokens = doc(&src().join("styles/tokens.css"));
    assert!(tokens.contains("--panel-op:"), "thiếu mặc định --panel-op");
    let bang: String = [":root {", "[data-theme='dark'] {"].iter().map(|k| khoi(&tokens, k, "}")).collect();
    for var in ["--panel-a:", "--panel-b:"] {
        for line in bang.lines() {
            if line.trim().starts_with(var) {
                assert!(line.contains("var(--panel-op)"), "{var} không đi qua --panel-op");
            }
        }
    }
}

#[test]
fn test_popover_chinh_hinh_hoc_khong_bi_loang_theo() {
    let css = doc(&src().join("cockpit/sizedial.css"));
    assert!(khoi(&css, ".dial__pop {", "}").contains("--panel-op: 1"));
}

/// Card/popover/tấm Lọc/lớp nổi đục ở mọi mức Trong suốt, cùng màu panel từng bản nền.
#[test]
fn test_mat_duc_that_su_duc_va_cung_mau_panel() {
    let t = bo_khoi_chu_thich(&doc(&src().join("styles/tokens.css")));
    let rgb = |block: &str, name: &str| -> Vec<String> {
        let c = re(&format!(r"{name}:\s*rgb\(\s*(\d+\s+\d+\s+\d+)")).captures(block)
            .unwrap_or_else(|| panic!("{name}"));
        c[1].split_whitespace().map(String::from).collect()
    };
    for (g0, d0) in [(":root {", ":is(.card, .dial__pop, .fsheet, .isheet) {"),
                     ("[data-theme='dark'] {", "[data-theme='dark'] :is(.card, .dial__pop, .fsheet, .isheet) {")] {
        let (g, d) = (khoi(&t, g0, "}"), khoi(&t, d0, "}"));
        assert!(!d.contains("--panel-op"), "{d0}");
        for name in ["--panel-a", "--panel-b"] {
            assert_eq!(rgb(d, name), rgb(g, name), "{d0} {name}");
        }
    }
}

/// Trần dung lượng file nền (bản gốc GIF 23MB thả nhầm vào public/bg/ là repo phình).
#[test]
fn test_asset_nen_nam_trong_git_va_khong_phinh() {
    let bg = fe().join("public/bg");
    let tracked: Vec<String> = git_ls(&["frontend/public/bg"]).split_whitespace().map(String::from).collect();
    // Trần rộng để còn chỗ đổi file, đủ chặt để chặn bản gốc (thêm file nền thì thêm dòng).
    const TRAN: &[(&str, u64)] = &[("sakura.webp", 300_000), ("steampunk.webp", 300_000), ("thienha.webp", 300_000)];
    for &(t, gioi_han) in TRAN {
        let f = bg.join(t);
        assert!(f.is_file(), "thiếu {t}");
        let co = f.metadata().unwrap().len();
        assert!(co <= gioi_han, "{t} nặng {:.0}KB, trần {:.0}KB — nén lại trước khi commit",
                co as f64 / 1000.0, gioi_han as f64 / 1000.0);
        assert!(tracked.contains(&format!("frontend/public/bg/{t}")), "{t} chưa được git theo dõi");
    }
}

/// Ảnh gốc PNG của nền Steampunk (2.3 MB) không vào git; chỉ bản WebP đã nén.
#[test]
fn test_anh_goc_png_khong_vao_git() {
    let tracked = git_ls(&["frontend/public/bg"]);
    assert!(!tracked.split_whitespace().any(|t| t.to_lowercase().ends_with(".png")), "git đang theo dõi ảnh PNG trong public/bg");
}

/// Mỗi file thiết kế chỉ chứa luật kẹp dưới `:root[data-design="<tên file>"]` (trừ @font-face):
/// lúc đổi thiết kế, file cũ còn trong trang cũng không có tác dụng.
#[test]
fn test_file_thiet_ke_kep_duoi_data_design() {
    for p in css_thiet_ke() {
        let id = ten(&p).trim_end_matches(".css").to_string();
        let dau = format!(":root[data-design=\"{id}\"]");
        let t = bo_khoi_chu_thich(&doc(&p));
        let mut sau = 0usize;
        let mut tu = 0usize;
        for (i, ch) in t.char_indices() {
            match ch {
                '{' => {
                    if sau == 0 {
                        let sel = t[tu..i].trim();
                        if !sel.starts_with("@font-face") && !sel.starts_with("@keyframes") {
                            for phan in sel.split(", :root").map(|x| x.trim()) {
                                let phan = if phan.starts_with(":root") { phan.to_string() } else { format!(":root{phan}") };
                                assert!(phan.starts_with(&dau), "{}: luật `{sel}` không kẹp dưới {dau}", ten(&p));
                            }
                        }
                    }
                    sau += 1;
                }
                '}' => {
                    sau -= 1;
                    if sau == 0 {
                        tu = i + 1;
                    }
                }
                _ => {}
            }
        }
    }
}

/// Phông của file thiết kế nhúng cục bộ, file có thật, kèm giấy phép OFL.
#[test]
fn test_phong_thiet_ke_cuc_bo_va_ton_tai() {
    let mut co_phong = false;
    for p in css_thiet_ke() {
        let t = strip_comments(&doc(&p));
        assert!(!t.contains("@import"), "{}: không được @import", ten(&p));
        for c in re(r"url\('([^']+)'\)").captures_iter(&t) {
            let u = &c[1];
            assert!(u.starts_with("/fonts/"), "{}: {u} không nằm trong /fonts/", ten(&p));
            assert!(fe().join("public").join(u.trim_start_matches('/')).is_file(), "{}: thiếu {u}", ten(&p));
            co_phong = true;
        }
    }
    assert!(co_phong, "file thiết kế Steampunk phải khai báo phông tiêu đề");
    assert!(fe().join("public/fonts/OFL-playfair-display.txt").is_file(), "thiếu giấy phép OFL của Playfair Display");
}

/// Nền là một ảnh tĩnh: không file mp4, không thẻ <video>, không công tắc Động/Tĩnh.
#[test]
fn test_nen_chi_con_anh_tinh() {
    let mp4: Vec<_> = std::fs::read_dir(fe().join("public/bg")).unwrap().flatten()
        .filter(|e| e.file_name().to_string_lossy().ends_with(".mp4")).collect();
    assert!(mp4.is_empty(), "còn file video trong public/bg");
    let tracked = git_ls(&["frontend/public/bg", "web/bg"]);
    assert!(!tracked.split_whitespace().any(|t| t.ends_with(".mp4")), "git còn theo dõi video nền");
    for p in code() {
        let s = doc(&p);
        assert!(!s.contains("<video"), "{}", ten(&p));
        assert!(!s.contains("bgMode"), "{}", ten(&p));
    }
}

/// backdrop-filter trên .panel không chạy trong ngữ cảnh preserve-3d — làm mờ lớp nền.
#[test]
fn test_lam_mo_dat_tren_nen_chu_khong_tren_panel() {
    let bg = doc(&src().join("components/backdrop.css"));
    assert!(re(r"\.bg__media[^}]*filter:\s*blur\(").is_match(&bg), "lớp nền chưa được làm mờ");
    assert!(!bg.contains("backdrop-filter"));
}

/// `<video>`/`<img>` là replaced element: phải khai báo width/height bám 100% khung nhìn.
#[test]
fn test_lop_nen_phu_kin_khung_nhin() {
    let bg = doc(&src().join("components/backdrop.css"));
    let block = khoi(&bg, ".bg__media {", "}");
    for chieu in ["width", "height"] {
        assert!(re(&format!(r"{chieu}:\s*calc\(100%")).is_match(block), "{chieu} của lớp nền không bám vào khung nhìn");
    }
}

/// Phần bù mép blur suy ra từ --bg-blur, không phải scale() ghi cứng.
#[test]
fn test_bu_mep_blur_tinh_tu_chinh_ban_kinh_blur() {
    let bg = doc(&src().join("components/backdrop.css"));
    assert!(re(r"--bg-bleed:\s*calc\([^)]*var\(--bg-blur\)").is_match(&bg), "phần bù mép không suy ra từ --bg-blur");
    let block = khoi(&bg, ".bg__media {", "}");
    assert!(block.contains("var(--bg-bleed)"), "lớp nền không dùng phần bù mép");
    assert!(!block.contains("scale("), "còn dùng scale ghi cứng để bù mép");
}

#[test]
fn test_lam_mo_nen_chinh_duoc_va_co_mac_dinh() {
    assert!(re(r"--bg-blur:\s*0px").is_match(&doc(&src().join("styles/tokens.css"))));
    let dial = doc(&src().join("cockpit/SizeDial.tsx"));
    assert!(dial.contains("--bg-blur"), "SizeDial không ghi được --bg-blur");
    assert!(dial.contains("label=\"Làm mờ\""), "thiếu thanh Làm mờ");
}

#[test]
fn test_bien_lift_la_nghich_dao_cua_panel_op() {
    let tokens = doc(&src().join("styles/tokens.css"));
    assert!(re(r"--lift:\s*calc\(1\s*-\s*var\(--panel-op\)\)").is_match(&tokens));
}

/// Ô bento co giãn theo cột: không max-width cố định, không nth-child.
#[test]
fn test_luoi_bento_khong_khoa_so_o() {
    let css = bo_khoi_chu_thich(&doc(&src().join("features/overview/overview.css")));
    assert!(!css.contains(".oarc"), "vòng cung cũ vẫn còn trong overview.css");
    assert!(!css.contains("nth-child"), "ô bento không được đánh số thứ tự");
    for c in re(r"\.btile[^{]*\{([^}]*)\}").captures_iter(&css) {
        assert!(!c[1].contains("max-width"), "ô bento có max-width cố định — lại khoá số ô");
    }
}

/// Dòng Kết quả / Tồn kho thành card theo --lift khi panel trong suốt.
#[test]
fn test_dong_ket_qua_va_ton_kho_thanh_card_khi_panel_trong_suot() {
    let tok = bo_khoi_chu_thich(&doc(&src().join("styles/tokens.css")));
    for t in ["--float-bg", "--float-line", "--float-shadow"] {
        assert!(re(&format!(r"{t}\s*:[^;]*var\(--lift\)")).is_match(&tok), "{t} không đi theo --lift");
    }
    let lst = bo_khoi_chu_thich(&doc(&src().join("components/list.css")));
    let stk = bo_khoi_chu_thich(&doc(&src().join("features/stock/stock.css")));
    for (css, sel) in [(&lst, r"\.lrow"), (&lst, r"\.lst__more"), (&lst, r"\.lst__hd"), (&lst, r"\.lst__tick"),
                       (&stk, r"\.stk td"), (&stk, r"\.stk th")] {
        let k = re(&format!(r"{sel}\s*\{{([^}}]*)\}}")).captures(css).unwrap_or_else(|| panic!("{sel}"));
        assert!(k[1].contains("var(--float-bg)"), "{sel} chưa có nền nổi");
    }
    assert!(re(r"\.lrow\s*\{[^}]*var\(--float-shadow\)").is_match(&lst), "dòng Kết quả chưa có bóng nổi");
    assert!(re(r"\.stk__row\s*\{[^}]*var\(--float-shadow\)").is_match(&stk), "dòng Tồn kho chưa có bóng nổi");
    assert!(re(r"\.stk\s*\{[^}]*border-collapse:\s*separate").is_match(&stk),
            "bảng collapse thì dòng không tách thành card được");
}

/// Một điểm ngắt duy nhất 700px, JS và CSS cùng một con số.
#[test]
fn test_dien_thoai_mot_diem_ngat_700_va_viewport_fit() {
    let html = doc(&fe().join("index.html"));
    assert!(html.contains("viewport-fit=cover"), "thiếu viewport-fit=cover — env(safe-area-*) luôn 0");
    assert!(doc(&src().join("services/useNarrow.ts")).contains("'(max-width: 700px)'"));
    let css: String = css().iter().map(|p| doc(p)).collect();
    let diem: BTreeSet<String> = re(r"@media\s*\(max-width:\s*(\d+)px\)").captures_iter(&css).map(|c| c[1].to_string()).collect();
    assert!(diem.contains("700"));
    // Ô nhập chữ 16px trong khối hẹp — dưới 16px iPhone tự phóng to khi gõ.
    let shell = doc(&src().join("app/shell.css"));
    let k = shell.split("@media (max-width: 700px)").nth(1).expect("thiếu khối 700px");
    assert!(re(r"\.search input[^{]*\{[^}]*font-size:\s*16px").is_match(k));
}

/// `var(--x)` trỏ vào biến không tồn tại thì trình duyệt lặng lẽ bỏ cả khai báo.
#[test]
fn test_moi_bien_css_dung_toi_deu_duoc_khai_bao() {
    let inline: BTreeSet<&str> = ["--bc", "--slot", "--ac", "--spin", "--sc"].into();
    let css: Vec<(PathBuf, String)> = css().into_iter().map(|p| { let s = doc(&p); (p, s) }).collect();
    let mut khai = BTreeSet::new();
    for (_, s) in &css {
        khai.extend(re(r"(--[\w-]+)\s*:").captures_iter(s).map(|c| c[1].to_string()));
    }
    for p in rglob(&src(), ".tsx") {
        khai.extend(re(r"'(--[\w-]+)'").captures_iter(&doc(&p)).map(|c| c[1].to_string()));
    }
    let r = re(r"var\((--[\w-]+)");
    let thieu: BTreeSet<String> = css.iter()
        .flat_map(|(p, s)| r.captures_iter(s).map(|c| c[1].to_string())
            .filter(|v| !khai.contains(v) && !inline.contains(v.as_str()))
            .map(|v| format!("{v} ({})", ten(p))).collect::<Vec<_>>())
        .collect();
    assert!(thieu.is_empty(), "{thieu:?}");
}

/// Quầng sáng icon Trạng thái cùng màu trạng thái, chỉ đặt trên <svg>.
#[test]
fn test_icon_trang_thai_phat_sang_theo_mau_cua_no() {
    let css = bo_khoi_chu_thich(&doc(&src().join("features/overview/overview.css")));
    let k = re(r"\.stc__ic\s+svg\s*\{([^}]*)\}").captures(&css).expect("icon dòng chưa có quầng sáng");
    assert!(re(r"filter:\s*drop-shadow\([^;]*var\(--sc\)").is_match(&k[1]));
    assert!(re(r"\.stc__row\[data-hot\]\s+\.stc__ic\s+svg\s*\{[^}]*drop-shadow").is_match(&css),
            "rê chuột chưa làm quầng sáng mạnh lên");
    assert!(!re(r"\.stc__row\s*\{[^}]*filter:").is_match(&css), "filter đặt lên cả dòng — chữ sẽ nhoè");
    assert!(!re(r"--glow\s*:").is_match(&css), "đè token toàn cục --glow của tokens.css");
}

/// Hàng tiêu đề panel là lưới bento, ba luật giữ nó kín.
#[test]
fn test_luoi_hang_tieu_de_khong_de_lai_lo_hong() {
    let drum = doc(&src().join("cockpit/drum.css"));
    let fbar = doc(&src().join("components/filterbar.css"));
    assert!(re(r"\.filters\s*\{[^}]*grid-template-columns:\s*repeat\(6,").is_match(&fbar),
            "hàng lọc không còn là lưới sáu cột riêng");
    assert!(re(r"\.panel__hd\s*\{[^}]*flex-direction:\s*column").is_match(&drum),
            "khung tiêu đề không còn xếp hai hàng — ô lọc lại chung lưới với tiêu đề");
    let fsel = re(r"\.fsel\s*\{([^}]*)\}").captures(&fbar).expect(".fsel");
    assert!(!fsel[1].contains("max-width"), "ô lọc có max-width cố định — lưới lại lệch");
    assert!(!re(r"\.filters\s*>\s*:last-child\s*\{[^}]*grid-column").is_match(&fbar),
            "ô cuối lại kéo dài — các ô không còn bằng nhau");
}

/// Chế độ bung độc lập với W/H/P/ANG.
#[test]
fn test_bung_full_bleed_khong_dung_lai_bien_hinh_hoc() {
    let css = doc(&src().join("cockpit/drum.css"));
    let start = css.find(".drum__rig.is-blown").expect(".drum__rig.is-blown");
    let block = cat(&css, start, start + css[start..].find("/* ---").expect("/* ---"));
    for v in ["var(--W)", "var(--H)", "var(--P)", "var(--ANG)"] {
        assert!(!block.contains(v), "chế độ bung còn phụ thuộc {v}");
    }
}

// --- TestTruyCapDuoc ------------------------------------------------------------------------

#[test]
fn test_thanh_dieu_huong_bao_khung_dang_mo() {
    let s = doc(&src().join("cockpit/Drum.tsx"));
    assert!(s.contains("aria-current"));
    assert!(s.contains("aria-label"));
}

#[test]
fn test_card_la_dialog_va_bao_trang_thai_mo_rong() {
    let s = doc(&src().join("features/search/ProductCard.tsx"));
    assert!(s.contains("role=\"dialog\""));
    assert!(s.contains("aria-modal"));
    assert!(s.contains("aria-expanded"));
}

#[test]
fn test_moi_o_loc_deu_co_nhan() {
    let s = doc(&src().join("app/AppShell.tsx"));
    let selects = s.matches("<select").count();
    let labels = re(r#"aria-label="[^"]+"[^>]*>?\s*$|aria-label=""#).find_iter(&s).count();
    assert!(labels >= selects, "có ô chọn thiếu aria-label");
}

#[test]
fn test_toast_dung_dung_muc_do() {
    let s = doc(&src().join("components/Toasts.tsx"));
    assert!(s.contains("aria-live"));
    assert!(s.contains("'alert'"));
    assert!(s.contains("'status'"));
}

#[test]
fn test_focus_visible_duoc_dinh_nghia() {
    let s = doc(&src().join("styles/global.css"));
    assert!(s.contains(":focus-visible"));
    assert!(s.contains("outline"));
}

#[test]
fn test_moi_nut_chi_co_icon_deu_co_nhan() {
    let r = re(r"<button\b([^>]*)>\s*\{?\s*<[A-Z]\w+\s[^>]*/>\s*\}?\s*</button>");
    let mut bad = Vec::new();
    for p in code() {
        let s = doc(&p);
        for c in r.captures_iter(&s) {
            if !c[1].contains("aria-label") {
                bad.push(format!("{}: {}", ten(&p), c[0].chars().take(60).collect::<String>()));
            }
        }
    }
    assert!(bad.is_empty(), "nút chỉ có icon mà thiếu nhãn: {bad:?}");
}

// --- TestCauHinhBuild ------------------------------------------------------------------------

#[test]
fn test_build_ra_dung_thu_muc_server_phuc_vu() {
    assert!(doc(&fe().join("vite.config.ts")).contains("outDir: '../web'"));
}

/// Asset tương đối thì bản build chạy được dưới bất kỳ gốc URL nào.
#[test]
fn test_duong_dan_asset_la_tuong_doi() {
    assert!(doc(&fe().join("vite.config.ts")).contains("base: './'"));
}

#[test]
fn test_index_khong_tro_hut_file() {
    let web = goc().join("web");
    if !web.join("index.html").is_file() {
        eprintln!("bỏ qua: chưa build");
        return;
    }
    let html = doc(&web.join("index.html"));
    for c in re(r#"(?:src|href)="([^"]+)""#).captures_iter(&html) {
        let r = &c[1];
        if r.starts_with("http") || r.starts_with("data:") {
            continue;
        }
        assert!(web.join(r.trim_start_matches(['.', '/'])).is_file(), "index.html trỏ tới file không tồn tại: {r}");
    }
}

/// Đường lùi là lịch sử git: web/ được track, data/ và file sinh tự động thì không.
#[test]
fn test_duong_lui_nam_trong_git() {
    if !goc().join(".git").is_dir() {
        eprintln!("bỏ qua: chưa có repo git");
        return;
    }
    let ls = git_ls(&[]);
    let tracked: Vec<&str> = ls.lines().collect();
    assert!(tracked.contains(&"web/index.html"), "web/index.html chưa được git track — mất bản chạy sẵn");
    let data: Vec<&&str> = tracked.iter().filter(|p| p.starts_with("data/")).collect();
    assert!(data.is_empty(), "có file trong data/ bị git track: {data:?}");
    let sinh: Vec<&&str> = tracked.iter().filter(|p| p.ends_with(".pyc") || p.contains("node_modules")).collect();
    assert!(sinh.is_empty(), "có file sinh tự động bị git track: {sinh:?}");
}

// --- TestCuaSoRieng: cổng cố định, không còn đường mở trình duyệt -------------------------

/// = test_server_khong_con_webbrowser_va_free_port: server không mở trình duyệt, không dò
/// cổng trống.
#[test]
fn server_khong_mo_trinh_duyet_khong_do_cong() {
    let s = doc(&Path::new(env!("CARGO_MANIFEST_DIR")).join("src/server.rs"));
    for cam in ["webbrowser", "free_port", "xdg-open", "open::", "mo_mac_dinh(", "mo_tho("] {
        assert!(!s.contains(cam), "server.rs có {cam}");
    }
}

#[test]
fn test_cong_khop_proxy_vite() {
    let vite = doc(&fe().join("vite.config.ts"));
    assert!(vite.contains(&format!("http://127.0.0.1:{}", productplanner::server::PORT)));
}

#[test]
fn test_frontend_khong_con_localstorage() {
    // strip_comments: geometry.ts và storage.ts nhắc localStorage trong chú thích.
    let bad: Vec<String> = rglob_khi(&src(), &|n: &str| n.contains(".ts")).into_iter()
        .filter(|p| !p.components().any(|c| c.as_os_str() == "test"))
        .filter(|p| strip_comments(&doc(p)).contains("localStorage"))
        .map(|p| p.display().to_string()).collect();
    assert!(bad.is_empty(), "{bad:?}");
}

#[test]
fn test_index_html_co_marker_setting() {
    assert!(doc(&fe().join("index.html")).contains("name=\"pp-settings\""));
    assert!(doc(&goc().join("web/index.html")).contains("name=\"pp-settings\""));
}

/// = test_requirements_co_openpyxl_va_pywebview: Cargo.toml có crate thay openpyxl (zip +
/// quick-xml), pywebview (tao + wry) và pystray (tray-icon + muda).
#[test]
fn cargo_co_crate_thay_openpyxl_pywebview_pystray() {
    let c = doc(&Path::new(env!("CARGO_MANIFEST_DIR")).join("Cargo.toml"));
    for crate_ in ["zip", "quick-xml", "tao", "wry", "tray-icon", "muda"] {
        assert!(re(&format!(r"(?m)^{}\s*(=|\.workspace)", regex::escape(crate_))).is_match(&c), "thiếu crate {crate_}");
    }
}

/// = test_hai_diem_vao_cung_goi_desktop_main: một file chạy — không lệnh con trên Windows là
/// cửa sổ desktop, `--debug` thay `chay.py`; không mở trình duyệt.
#[test]
fn mot_diem_vao_desktop_co_debug() {
    let s = doc(&Path::new(env!("CARGO_MANIFEST_DIR")).join("src/main.rs"));
    assert!(re(r"None if cfg!\(windows\) => [^\n]*desktop").is_match(&s), "không lệnh con trên Windows phải là desktop");
    assert!(re(r"#\[arg\(long, global = true\)\]\s*debug: bool").is_match(&s), "thiếu cờ chung --debug");
    for cam in ["webbrowser", "xdg-open", "open::"] {
        assert!(!s.contains(cam), "main.rs có {cam}");
    }
}

/// = test_app_khong_con_cell_changes (mọi module, trừ db.rs nhắc tới để từ chối DB cũ).
#[test]
fn test_chuyen_app_cung_diem_ngat_700() {
    let t = doc(&goc().join("frontend-chung/chuyen-app/dieuKien.ts"));
    assert!(t.contains("'(max-width: 700px)'"), "module chuyển app lệch điểm ngắt 700px của useNarrow.ts");
}

#[test]
fn test_app_khong_con_cell_changes() {
    for p in rglob(&Path::new(env!("CARGO_MANIFEST_DIR")).join("src"), ".rs") {
        if ten(&p) == "db.rs" {
            continue;
        }
        assert!(!doc(&p).contains("cell_changes"), "{}", p.display());
    }
}
