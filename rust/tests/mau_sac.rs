//! Hệ màu Sakura: tương phản WCAG AA và luật "màu chỉ mang nghĩa" — port
//! tests/test_mau_sac.py (KT1). Đọc `frontend/src/styles/tokens.css` và các file CSS như
//! bản Python. Chữ chỉ nằm trên bốn bề mặt --panel-a, --panel-b, --raise, --raise-2.
use std::collections::{BTreeMap, HashMap};
use std::path::{Path, PathBuf};

use productplanner::py::round_n;
use regex::Regex;

fn src() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../frontend/src")
}

fn doc(p: &Path) -> String {
    std::fs::read_to_string(p).unwrap_or_else(|e| panic!("{}: {e}", p.display()))
}

fn re(p: &str) -> Regex {
    Regex::new(p).unwrap_or_else(|e| panic!("regex {p}: {e}"))
}

fn ten(p: &Path) -> String {
    p.file_name().unwrap_or_default().to_string_lossy().into_owned()
}

/// CSS_FILES = sorted(SRC.rglob("*.css")).
fn css_files() -> Vec<PathBuf> {
    fn di(d: &Path, ra: &mut Vec<PathBuf>) {
        for e in std::fs::read_dir(d).unwrap().flatten() {
            let p = e.path();
            if p.is_dir() {
                di(&p, ra);
            } else if ten(&p).ends_with(".css") {
                ra.push(p);
            }
        }
    }
    let mut ra = Vec::new();
    di(&src(), &mut ra);
    ra.sort();
    assert!(ra.len() > 5, "không thấy CSS trong {}", src().display());
    ra
}

fn bo_chu_thich(t: &str) -> String {
    re(r"(?s)/\*.*?\*/").replace_all(t, "").into_owned()
}

// --- WCAG 2.1 và CIELAB ----------------------------------------------------------------------

fn kenh(hex: &str) -> [f64; 3] {
    let h = hex.trim_start_matches('#');
    [0, 2, 4].map(|i| u8::from_str_radix(&h[i..i + 2], 16).unwrap() as f64 / 255.0)
}

fn luminance(hex: &str) -> f64 {
    let l = kenh(hex).map(|c| if c <= 0.03928 { c / 12.92 } else { ((c + 0.055) / 1.055).powf(2.4) });
    0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]
}

fn contrast(a: &str, b: &str) -> f64 {
    let (la, lb) = (luminance(a), luminance(b));
    (la.max(lb) + 0.05) / (la.min(lb) + 0.05)
}

/// sRGB → CIELAB (D65). So hai màu mang nghĩa bằng Lab, không bằng độ sáng.
fn to_lab(hex: &str) -> [f64; 3] {
    let [r, g, b] = kenh(hex).map(|c| if c <= 0.04045 { c / 12.92 } else { ((c + 0.055) / 1.055).powf(2.4) });
    let x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047;
    let y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    let z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
    let f = |t: f64| if t > 0.008856 { t.powf(1.0 / 3.0) } else { 7.787 * t + 16.0 / 116.0 };
    let (fx, fy, fz) = (f(x), f(y), f(z));
    [116.0 * fy - 16.0, 500.0 * (fx - fy), 200.0 * (fy - fz)]
}

/// Khoảng cách CIE76. Dưới ~20 là hai màu dễ bị nhầm khi nhìn lướt.
fn delta_e(a: &str, b: &str) -> f64 {
    let (x, y) = (to_lab(a), to_lab(b));
    x.iter().zip(&y).map(|(p, q)| (p - q).powi(2)).sum::<f64>().powf(0.5)
}

/// Bảng màu của một bản nền đọc từ tokens.css: `#rrggbb` và `rgb(r g b / <alpha>)` (bỏ
/// alpha — tương phản đo ở mức đục hoàn toàn, mặc định của app).
fn palette(selector: &str) -> HashMap<String, String> {
    let css = doc(&src().join("styles/tokens.css"));
    let start = css.find(selector).unwrap_or_else(|| panic!("thiếu {selector}"));
    let block = &css[start..start + css[start..].find('}').unwrap()];
    let mut pal = HashMap::new();
    for c in re(r"(--[\w-]+):\s*(#[0-9a-fA-F]{6})").captures_iter(block) {
        pal.insert(c[1].to_string(), c[2].to_string());
    }
    for c in re(r"(--[\w-]+):\s*rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*/").captures_iter(block) {
        let so = |i: usize| c[i].parse::<u32>().unwrap();
        pal.insert(c[1].to_string(), format!("#{:02x}{:02x}{:02x}", so(2), so(3), so(4)));
    }
    pal
}

/// Washi ở :root vì nền sáng là mặc định.
fn themes() -> [(&'static str, HashMap<String, String>); 2] {
    [("Washi", palette(":root {")), ("Sumi", palette("[data-theme='dark'] {"))]
}

const SURFACES: [&str; 4] = ["--panel-a", "--panel-b", "--raise", "--raise-2"];

const TEXT_TOKENS: [(&str, &str); 13] = [
    ("tx", "chữ chính"), ("tx-2", "chữ phụ"), ("tx-3", "chữ mờ và \"chưa có\""), ("sakura", "chữ nhấn"),
    ("ok", "chữ xanh lá"), ("warn", "chữ hổ phách"), ("err", "chữ đỏ"), ("kin", "chữ vàng kim"),
    ("b-tengen", "nhãn Tengen"), ("b-megmeet", "nhãn Megmeet"), ("b-shizuma", "nhãn Shizuma"),
    ("b-hao", "nhãn Hao Phuong"), ("b-other", "nhãn hãng khác"),
];

fn mau<'a>(pal: &'a HashMap<String, String>, k: &str) -> &'a str {
    pal.get(k).unwrap_or_else(|| panic!("thiếu token {k}"))
}

// --- TestTuongPhan ---------------------------------------------------------------------------

fn kiem_tuong_phan(pal: &HashMap<String, String>, mode: &str) {
    for (token, nhan) in TEXT_TOKENS {
        let fg = pal.get(&format!("--{token}")).unwrap_or_else(|| panic!("bản {mode} thiếu token --{token}"));
        for bg in SURFACES {
            let ratio = contrast(fg, mau(pal, bg));
            assert!(round_n(ratio, 2) >= 4.5, "bản {mode}: {nhan} trên {bg} chỉ {ratio:.2}:1");
        }
    }
}

#[test]
fn test_chu_dat_aa_ban_sang() {
    kiem_tuong_phan(&palette(":root {"), "Washi");
}

#[test]
fn test_chu_dat_aa_ban_toi() {
    kiem_tuong_phan(&palette("[data-theme='dark'] {"), "Sumi");
}

/// Không có data-theme nào thì trang phải ra nền sáng (không nháy tối trước khi React chạy).
#[test]
fn test_nen_sang_la_mac_dinh() {
    let css = doc(&src().join("styles/tokens.css"));
    let (i, j) = (css.find(":root {").unwrap(), css.find("[data-theme='dark'] {").unwrap());
    assert!(i < j);
    let root = &css[i..j];
    assert!(root.contains("color-scheme: light"));
    assert!(root.contains("--ink-0: #d5cee0"), ":root phải mang bảng màu Washi");
}

/// Nút Clone là nút được bấm nhiều nhất trong app.
#[test]
fn test_chu_tren_nut_chinh_doc_duoc() {
    for (mode, pal) in themes() {
        let ratio = contrast(mau(&pal, "--sakura-ink"), mau(&pal, "--sakura-btn"));
        assert!(round_n(ratio, 2) >= 4.5, "bản {mode}: chữ nút chỉ {ratio:.2}:1");
    }
}

/// Một màu không thể vừa làm chữ trên nền tối vừa làm nền cho chữ trắng đạt AA.
#[test]
fn test_nen_nut_va_mau_chu_nhan_la_hai_token() {
    for (mode, pal) in themes() {
        assert!(pal.contains_key("--sakura-btn"), "{mode}");
        assert!(pal.contains_key("--sakura-ink"), "{mode}");
    }
}

#[test]
fn test_ba_bac_chu_phan_tang_ro_rang() {
    for (mode, pal) in themes() {
        let bg = mau(&pal, "--panel-a");
        let [r1, r2, r3] = ["", "-2", "-3"].map(|s| contrast(mau(&pal, &format!("--tx{s}")), bg));
        assert!(r1 > r2, "bản {mode}: tx không đậm hơn tx-2");
        assert!(r2 > r3, "bản {mode}: tx-2 không đậm hơn tx-3");
    }
}

// --- TestNutChinh ------------------------------------------------------------------------------

/// Một quy tắc CSS: (selector, {thuộc tính: giá trị}, vị trí, nằm trong
/// @media prefers-reduced-transparency) — đủ cho CSS của repo (lồng tối đa một tầng).
type QuyTac = (String, HashMap<String, String>, usize, bool);

fn gon(s: &str) -> String {
    s.split_whitespace().collect::<Vec<_>>().join(" ")
}

fn quy_tac(css: &str) -> Vec<QuyTac> {
    let css = bo_chu_thich(css);
    let vung_rt: Vec<(usize, usize)> = re(r"@media[^{]*prefers-reduced-transparency[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}")
        .find_iter(&css).map(|m| (m.start(), m.end())).collect();
    let mut ra = Vec::new();
    for c in re(r"([^{}]+)\{([^{}]*)\}").captures_iter(&css) {
        let sel = gon(&c[1]);
        if sel.starts_with('@') {
            continue;
        }
        let mut decl = HashMap::new();
        for d in c[2].split(';') {
            if let Some((k, v)) = d.split_once(':') {
                decl.insert(k.trim().to_string(), gon(v));
            }
        }
        let vt = c.get(0).unwrap().start();
        let rt = vung_rt.iter().any(|(a, b)| *a <= vt && vt < *b);
        ra.push((sel, decl, vt, rt));
    }
    ra
}

/// {(file, lớp chính): lớp gốc} — lớp gốc là phần trước "--" (`.btn--go` → `.btn`).
fn nut_chinh() -> BTreeMap<(PathBuf, String), String> {
    let r = re(r"^\.[\w-]+--[\w-]+$");
    let mut ra = BTreeMap::new();
    for path in css_files() {
        for (sel, decl, _, _) in quy_tac(&doc(&path)) {
            let nen = decl.get("background").or_else(|| decl.get("background-color"));
            if r.is_match(&sel) && nen.map(String::as_str) == Some("var(--sakura-btn)") {
                let goc = sel.split("--").next().unwrap().to_string();
                ra.insert((path.clone(), sel), goc);
            }
        }
    }
    ra
}

#[test]
fn test_co_tim_thay_nut_chinh() {
    let sel: Vec<String> = nut_chinh().into_keys().map(|(_, s)| s).collect();
    assert!(sel.contains(&".btn--go".to_string()), "{sel:?}");
    assert!(sel.contains(&".todo__btn--pri".to_string()), "{sel:?}");
}

/// Luật :hover của lớp gốc đổi nền/chữ thì lớp chính phải đặt lại đúng hai màu của nó.
#[test]
fn test_re_chuot_khong_doi_mau_nut_chinh() {
    for ((path, chinh), goc) in nut_chinh() {
        let qt = quy_tac(&doc(&path));
        for (sel, decl, vt, _) in &qt {
            if !sel.starts_with(&format!("{goc}:hover")) {
                continue;
            }
            let duoi = &sel[goc.len()..];
            let doi: Vec<&str> = ["background", "background-color", "color"].into_iter()
                .filter(|k| decl.contains_key(*k)).collect();
            if doi.is_empty() {
                continue;
            }
            let dich = format!("{chinh}{duoi}");
            let rieng: Vec<&HashMap<String, String>> = qt.iter().filter(|(s, _, v, _)| *s == dich && v > vt).map(|x| &x.1).collect();
            assert!(!rieng.is_empty(), "{}: {sel} đổi {doi:?} mà {dich} không đặt lại", ten(&path));
            let mut gop = HashMap::new();
            for d in rieng {
                gop.extend(d.iter().map(|(k, v)| (k.clone(), v.clone())));
            }
            for k in doi {
                let mong = if k == "color" { "var(--sakura-ink)" } else { "var(--sakura-btn)" };
                let k = if k == "background-color" && gop.contains_key("background") { "background" } else { k };
                assert_eq!(gop.get(k).map(String::as_str), Some(mong), "{}: {dich}: {k}", ten(&path));
            }
        }
    }
}

/// Nền đặc khi tắt hiệu ứng trong suốt không được nhuộm luôn nút chính.
#[test]
fn test_nen_dac_khi_tat_trong_suot_khong_nhuom_nut_chinh() {
    let mut goc_cua: BTreeMap<String, Vec<String>> = BTreeMap::new();
    for ((_, chinh), goc) in nut_chinh() {
        let v = goc_cua.entry(goc).or_default();
        if !v.contains(&chinh) {
            v.push(chinh);
        }
    }
    for path in css_files() {
        for (sel, decl, _, rt) in quy_tac(&doc(&path)) {
            if !rt || !(decl.contains_key("background") || decl.contains_key("background-color")) {
                continue;
            }
            for phan in sel.split(',').map(str::trim) {
                for (goc, chinhs) in &goc_cua {
                    if phan == goc || phan.starts_with(&format!("{goc}:")) {
                        for chinh in chinhs {
                            assert!(phan.contains(&format!(":not({chinh})")),
                                    "{}: {phan} nhuộm cả {chinh} khi tắt trong suốt", ten(&path));
                        }
                    }
                }
            }
        }
    }
}

// --- TestMauMangNghia: ràng buộc theo từng HỌ màu ----------------------------------------------

const BRANDS: [&str; 5] = ["b-tengen", "b-megmeet", "b-shizuma", "b-hao", "b-other"];
const STATUSES: [&str; 3] = ["ok", "warn", "err"];

fn cap_mau(keys: &[&str], san: f64, ho: &str) {
    for (mode, pal) in themes() {
        for (i, a) in keys.iter().enumerate() {
            for b in &keys[i + 1..] {
                let d = delta_e(mau(&pal, &format!("--{a}")), mau(&pal, &format!("--{b}")));
                assert!(d >= san, "bản {mode}: {ho} {a} và {b} quá gần (ΔE {d:.1}, cần ≥ {san})");
            }
        }
    }
}

#[test]
fn test_nam_mau_hang_phan_biet_duoc() {
    cap_mau(&BRANDS, 25.0, "màu hãng");
}

#[test]
fn test_mau_trang_thai_phan_biet_duoc() {
    cap_mau(&STATUSES, 20.0, "màu trạng thái");
}

/// Điều kiện để ràng buộc chéo-họ được nới: mọi trạng thái có nhãn chữ.
#[test]
fn test_moi_trang_thai_deu_co_nhan_chu() {
    let s = doc(&src().join("services/runStatus.ts"));
    for nhan in ["Xong", "Không đổi", "Cần xem lại", "Lỗi", "Đang chạy", "Thêm", "Xoá", "Đổi giá trị", "Tham số"] {
        assert!(re(&format!(r#"['"]{}['"]"#, regex::escape(nhan))).is_match(&s), "thiếu nhãn chữ cho trạng thái: {nhan}");
    }
}

#[test]
fn test_thieu_gia_bao_bang_chu_khong_chi_bang_mau() {
    assert!(doc(&src().join("features/search/ResultsPanel.tsx")).contains("chưa có giá"),
            "SKU thiếu giá phải nói bằng chữ, không chỉ đổi màu");
}

// --- TestHieuNang ------------------------------------------------------------------------------

/// Thân mỗi @keyframes, cắt bằng cách đếm ngoặc (regex ngây thơ hỏng với keyframes một dòng).
fn keyframe_bodies(text: &str) -> Vec<String> {
    let b = text.as_bytes();
    let mut ra = Vec::new();
    for m in re(r"@keyframes[^{]*\{").find_iter(text) {
        let (mut i, mut sau) = (m.end() - 1, 0i32);
        while i < b.len() {
            if b[i] == b'{' {
                sau += 1;
            } else if b[i] == b'}' {
                sau -= 1;
                if sau == 0 {
                    break;
                }
            }
            i += 1;
        }
        ra.push(text[m.end()..i].to_string());
    }
    ra
}

/// Animate width/height/top/left buộc tính lại layout mỗi khung hình.
///
/// `offset-distance` (motion path) được phép: vị trí trên đường đi được áp như một phép
/// biến hình, không đụng layout — cánh hoa của thiết kế Kính hoa chạy quanh mép panel bằng nó.
#[test]
fn test_chi_animate_transform_va_opacity() {
    let cho_phep = ["transform", "opacity", "translate", "scale", "rotate", "offset-distance"];
    let r = re(r"(?:^|[;{\s])([a-z-]+)\s*:");
    let mut thay = false;
    for path in css_files() {
        let t = bo_chu_thich(&doc(&path));
        for block in keyframe_bodies(&t) {
            thay = true;
            for c in r.captures_iter(&block) {
                assert!(cho_phep.contains(&&c[1]), "{}: keyframes animate '{}'", ten(&path), &c[1]);
            }
        }
    }
    assert!(thay, "không tìm thấy @keyframes nào để kiểm tra");
}

#[test]
fn test_moi_file_co_animation_deu_ton_trong_reduced_motion() {
    let r = re(r"(?m)^\s*animation\s*:");
    for path in css_files() {
        let t = doc(&path);
        if r.is_match(&t) {
            assert!(t.contains("prefers-reduced-motion"), "{} có animation nhưng không có đường lui", ten(&path));
        }
    }
}

#[test]
fn test_lop_kinh_co_duong_lui_khi_tat_hieu_ung_trong_suot() {
    let blob: String = css_files().iter().map(|p| doc(p)).collect::<Vec<_>>().join("\n");
    assert!(blob.contains("prefers-reduced-transparency"),
            "phải có nền đặc dự phòng khi người dùng tắt hiệu ứng trong suốt");
}

// --- TestNguonSuThatDuyNhat: màu chỉ khai báo trong tokens.css ----------------------------------

#[test]
fn test_khong_co_ma_mau_cung_ngoai_tokens_css() {
    let (data_uri, mask, hex) = (re(r#"url\("data:[^"]*"\)"#), re(r"mask-image:[^;]*;"), re(r"#[0-9a-fA-F]{3,8}\b"));
    for path in css_files() {
        if ten(&path) == "tokens.css" {
            continue;
        }
        // Bỏ data: URI (icon SVG nhúng) và mask-image: chỉ dùng kênh alpha.
        let t = bo_chu_thich(&doc(&path));
        let t = data_uri.replace_all(&t, "");
        let t = mask.replace_all(&t, "");
        let hits: Vec<&str> = hex.find_iter(&t).map(|m| m.as_str()).collect();
        assert!(hits.is_empty(), "{} viết cứng mã màu {hits:?}", ten(&path));
    }
}

#[test]
fn test_mau_hang_doc_tu_token_khong_chep_lai() {
    let s = doc(&src().join("services/brands.ts"));
    assert!(!re(r"#[0-9a-fA-F]{6}").is_match(&s), "brands.ts viết cứng mã màu thay vì trỏ tới token");
    assert!(s.replace("--b-", "--brand").contains("--brand"));
}
