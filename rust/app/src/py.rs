//! Hành vi của Python mà bản Rust phải bắt chước từng bit (spec §7): `repr` của float,
//! `round()`, chữ hoa/thường, chuẩn hoá Unicode, `isalnum/isspace/isdigit`,
//! `str.split()/strip()`, `difflib.SequenceMatcher.ratio()`.
//!
//! Bảng ký tự (`py/bang.rs`) sinh thẳng từ Python (Unicode của Python, không phải của
//! Rust) — lệch một ký tự là một mã khớp khác, một `row_hash` khác (bẫy 7.1, 7.5).
use std::collections::HashMap;

use unicode_normalization::UnicodeNormalization;

mod bang;
pub mod re_py;

/// `repr(x)` (cũng là `str(x)`) của float Python: chữ số ngắn nhất khứ hồi, dạng mũ
/// khi vị trí dấu thập phân `<= -4` hoặc `> 16` (luật 'r' của `format_float_short`).
pub fn float_repr(x: f64) -> String {
    if x.is_nan() {
        return "nan".into();
    }
    if x.is_infinite() {
        return if x > 0.0 { "inf" } else { "-inf" }.into();
    }
    if x == 0.0 {
        return if x.is_sign_negative() { "-0.0" } else { "0.0" }.into();
    }
    let dau = if x < 0.0 { "-" } else { "" };
    // `{:e}` của Rust cho đúng dãy chữ số ngắn nhất khứ hồi: "d.ddde-5", "1e16".
    let s = format!("{:e}", x.abs());
    let (mant, mu) = s.split_once('e').expect("định dạng {:e}");
    let mu: i32 = mu.parse().expect("số mũ");
    let so: String = mant.chars().filter(|c| *c != '.').collect();
    let decpt = mu + 1; // giá trị = 0.d1d2… × 10^decpt
    if decpt <= -4 || decpt > 16 {
        let (d0, con) = so.split_at(1);
        let m = if con.is_empty() { d0.to_string() } else { format!("{d0}.{con}") };
        let e = decpt - 1;
        format!("{dau}{m}e{}{:02}", if e < 0 { '-' } else { '+' }, e.abs())
    } else if decpt <= 0 {
        format!("{dau}0.{}{so}", "0".repeat((-decpt) as usize))
    } else if decpt as usize >= so.len() {
        format!("{dau}{so}{}.0", "0".repeat(decpt as usize - so.len()))
    } else {
        let (a, b) = so.split_at(decpt as usize);
        format!("{dau}{a}.{b}")
    }
}

/// `"%.16g" % x` của Python (printf %g, 16 chữ số có nghĩa) — cách openpyxl ghi số
/// vào ô (`compat.strings.safe_string`). Đọc lại file thì giá trị là số của chữ này:
/// 0.1+0.2 ghi thành "0.3", số nguyên ≥ 1e16 ghi dạng mũ (đọc lại thành float).
pub fn fmt_g16(x: f64) -> String {
    fmt_g(x, 16)
}

/// `format(x, f".{p}g")` (p ≥ 1): làm tròn tới p chữ số có nghĩa rồi chọn dạng thường hoặc
/// dạng mũ theo số mũ SAU làm tròn, bỏ số 0 thừa. `f"{x:g}"` là p = 6.
pub fn fmt_g(x: f64, p: usize) -> String {
    if x.is_nan() {
        return "nan".into();
    }
    if x.is_infinite() {
        return if x > 0.0 { "inf" } else { "-inf" }.into();
    }
    if x == 0.0 {
        return if x.is_sign_negative() { "-0" } else { "0" }.into();
    }
    let e = format!("{:.*e}", p - 1, x); // làm tròn đúng tới p chữ số có nghĩa
    let (mant, mu) = e.split_once('e').expect("định dạng {:e}");
    let mu: i32 = mu.parse().expect("số mũ");
    let bo_0 = |s: &str| -> String {
        if s.contains('.') { s.trim_end_matches('0').trim_end_matches('.').to_string() } else { s.to_string() }
    };
    if !(-4..p as i32).contains(&mu) {
        format!("{}e{}{:02}", bo_0(mant), if mu < 0 { '-' } else { '+' }, mu.abs())
    } else {
        bo_0(&format!("{:.*}", (p as i32 - 1 - mu) as usize, x))
    }
}

/// `round(x, n)` của float Python: làm tròn nửa-về-chẵn trên giá trị thập phân CHÍNH
/// XÁC của số double (`_Py_dg_dtoa` mode 3), rồi đọc lại. Định dạng `{:.n}` của Rust
/// cũng dựng chữ số chính xác và làm tròn nửa-về-chẵn, nên đi cùng một đường.
pub fn round_n(x: f64, n: i32) -> f64 {
    if !x.is_finite() {
        return x;
    }
    // NDIGITS_MAX / NDIGITS_MIN của floatobject.c.
    if n > 323 {
        return x;
    }
    // Python chỉ gọi round với n ≥ 0 (NUM_PRECISION = 6, 1, 4).
    assert!(n >= 0, "round_n chỉ hỗ trợ n >= 0");
    let s = format!("{:.*}", n as usize, x);
    s.parse::<f64>().expect("đọc lại số đã làm tròn")
}

/// `round(x)` của float Python (không ndigits): số nguyên gần nhất, hoà về chẵn.
pub fn round_i(x: f64) -> i64 {
    x.round_ties_even() as i64
}

fn tra_dai(bang: &[(u32, u32)], c: char) -> bool {
    let c = c as u32;
    bang.binary_search_by(|&(a, b)| {
        if b < c {
            std::cmp::Ordering::Less
        } else if a > c {
            std::cmp::Ordering::Greater
        } else {
            std::cmp::Ordering::Equal
        }
    })
    .is_ok()
}

fn tra_dai_ma(bang: &[(u32, u32)], c: u32) -> bool {
    bang.binary_search_by(|&(a, b)| {
        if b < c {
            std::cmp::Ordering::Less
        } else if a > c {
            std::cmp::Ordering::Greater
        } else {
            std::cmp::Ordering::Equal
        }
    }).is_ok()
}

/// `_sre.unicode_tolower(c)`: chữ thường ĐƠN mà re (sre) dùng khi IGNORECASE.
pub fn sre_lower(c: u32) -> u32 {
    bang::SRE_LOWER.binary_search_by_key(&c, |&(k, _)| k).map_or(c, |i| bang::SRE_LOWER[i].1)
}

/// `_sre.unicode_iscased(c)`.
pub fn sre_cased(c: u32) -> bool {
    tra_dai_ma(bang::SRE_CASED, c)
}

/// Có mã nào trong [lo, hi] có hoa/thường (`any(map(iscased, range(lo, hi + 1)))`).
pub fn sre_cased_trong(lo: u32, hi: u32) -> bool {
    bang::SRE_CASED.iter().any(|&(a, b)| a <= hi && lo <= b)
}

/// `_EXTRA_CASES.get(c, ())`: các chữ thường khác cùng chữ hoa với `c` (c đã thường).
pub fn sre_extra(c: u32) -> impl Iterator<Item = u32> {
    let i = bang::SRE_EXTRA.partition_point(|&(k, _)| k < c);
    bang::SRE_EXTRA[i..].iter().take_while(move |&&(k, _)| k == c).map(|&(_, v)| v)
}

/// Mọi mã `i` có `sre_lower(i) == x` (gồm chính x nếu x không đổi khi thường hoá).
pub fn sre_lower_nguoc(x: u32) -> Vec<u32> {
    static NGUOC: std::sync::LazyLock<HashMap<u32, Vec<u32>>> = std::sync::LazyLock::new(|| {
        let mut m: HashMap<u32, Vec<u32>> = HashMap::new();
        for &(k, v) in bang::SRE_LOWER {
            m.entry(v).or_default().push(k);
        }
        m
    });
    let mut ra = NGUOC.get(&x).cloned().unwrap_or_default();
    if sre_lower(x) == x {
        ra.push(x);
    }
    ra
}

fn tra_doi(bang: &'static [(u32, &'static str)], c: char) -> Option<&'static str> {
    bang.binary_search_by_key(&(c as u32), |&(k, _)| k).ok().map(|i| bang[i].1)
}

fn doi_tung_ky_tu(s: &str, bang: &'static [(u32, &'static str)]) -> String {
    let mut ra = String::with_capacity(s.len());
    for c in s.chars() {
        match tra_doi(bang, c) {
            Some(v) => ra.push_str(v),
            None => ra.push(c),
        }
    }
    ra
}

/// `str.lower()`: ánh xạ đầy đủ từng ký tự, riêng Σ theo ngữ cảnh final sigma
/// (`handle_capital_sigma` của unicodeobject.c).
pub fn lower(s: &str) -> String {
    let ky_tu: Vec<char> = s.chars().collect();
    let mut ra = String::with_capacity(s.len());
    for (i, &c) in ky_tu.iter().enumerate() {
        if c == '\u{3A3}' {
            ra.push(if final_sigma(&ky_tu, i) { '\u{3C2}' } else { '\u{3C3}' });
        } else {
            match tra_doi(bang::LOWER, c) {
                Some(v) => ra.push_str(v),
                None => ra.push(c),
            }
        }
    }
    ra
}

/// \p{cased}\p{case-ignorable}* Σ !(\p{case-ignorable}* \p{cased})
fn final_sigma(s: &[char], i: usize) -> bool {
    let bo_qua = |c: char| tra_dai(bang::BO_QUA_HOA_THUONG, c);
    let co_hoa_thuong = |c: char| tra_dai(bang::CASED_KHONG_BO_QUA, c);
    let truoc = s[..i].iter().rev().find(|&&c| !bo_qua(c));
    let mut fin = matches!(truoc, Some(&c) if co_hoa_thuong(c));
    if fin && i + 1 < s.len() {
        fin = match s[i + 1..].iter().find(|&&c| !bo_qua(c)) {
            None => true,
            Some(&c) => !co_hoa_thuong(c),
        };
    }
    fin
}

/// `str.upper()`.
pub fn upper(s: &str) -> String {
    doi_tung_ky_tu(s, bang::UPPER)
}

/// `str.casefold()`.
pub fn casefold(s: &str) -> String {
    doi_tung_ky_tu(s, bang::CASEFOLD)
}

/// `unicodedata.normalize("NFC", s)`.
pub fn nfc(s: &str) -> String {
    s.nfc().collect()
}

/// `unicodedata.normalize("NFD", s)`.
pub fn nfd(s: &str) -> String {
    s.nfd().collect()
}

/// Bỏ mọi ký tự có `unicodedata.category(c) == "Mn"` (dấu thanh, dấu mũ sau NFD).
pub fn bo_mn(s: &str) -> String {
    s.chars().filter(|&c| !tra_dai(bang::MN, c)).collect()
}

/// `c.isalnum()`.
pub fn isalnum(c: char) -> bool {
    tra_dai(bang::ISALNUM, c)
}

/// `c.isalpha()`.
pub fn isalpha(c: char) -> bool {
    tra_dai(bang::ISALPHA, c)
}

/// `c.isupper()` (một ký tự: có hoa/thường và là chữ hoa).
pub fn isupper(c: char) -> bool {
    tra_dai(bang::ISUPPER, c)
}

/// `c.isspace()` — gồm cả \x1c–\x1f, \x85, NBSP, U+3000… như Python.
pub fn isspace(c: char) -> bool {
    tra_dai(bang::ISSPACE, c)
}

/// `c.isdigit()` — chữ số thập phân và chữ số "digit" (², ①…).
pub fn isdigit(c: char) -> bool {
    tra_dai(bang::ISDIGIT, c)
}

/// `s.isdigit()` của cả chuỗi: không rỗng và mọi ký tự là digit.
pub fn str_isdigit(s: &str) -> bool {
    !s.is_empty() && s.chars().all(isdigit)
}

/// `unicodedata.decimal(c)` (= `c.isdecimal()` khi Some): chữ số Nd luôn thành dải liền
/// 0..9 nên giá trị = (mã − đầu dải) % 10 (tao_bang_py.py kiểm điều này lúc sinh bảng).
pub fn thap_phan(c: char) -> Option<u32> {
    let m = c as u32;
    let i = bang::DECIMAL.binary_search_by(|&(a, b)| {
        if b < m {
            std::cmp::Ordering::Less
        } else if a > m {
            std::cmp::Ordering::Greater
        } else {
            std::cmp::Ordering::Equal
        }
    }).ok()?;
    Some((m - bang::DECIMAL[i].0) % 10)
}

/// `float(chuỗi)` của Python; None = ValueError. Như CPython: ký tự ngoài ASCII là
/// khoảng trắng → ' ', chữ số Unicode → chữ số ASCII, còn lại → lỗi; gạch dưới chỉ được
/// nằm giữa hai chữ số; bỏ khoảng trắng ASCII hai đầu; còn lại cú pháp số thực / inf /
/// infinity / nan (không phân biệt hoa thường) — trùng cú pháp `f64::from_str`. Tràn
/// thành ±inf / 0 như Python (không báo lỗi).
pub fn float_str(s: &str) -> Option<f64> {
    let mut t = String::with_capacity(s.len());
    for c in s.chars() {
        if (c as u32) < 127 {
            t.push(c);
        } else if isspace(c) {
            t.push(' ');
        } else {
            t.push(char::from(b'0' + thap_phan(c)? as u8));
        }
    }
    if t.contains('\0') {
        return None;
    }
    if t.contains('_') {
        let mut bo = String::with_capacity(t.len());
        let mut truoc = '\0';
        for c in t.chars() {
            if c == '_' {
                if !truoc.is_ascii_digit() {
                    return None;
                }
            } else {
                if truoc == '_' && !c.is_ascii_digit() {
                    return None;
                }
                bo.push(c);
            }
            truoc = c;
        }
        if truoc == '_' {
            return None;
        }
        t = bo;
    }
    let lo = t.trim_matches(|c: char| matches!(c, ' ' | '\t' | '\n' | '\x0b' | '\x0c' | '\r'));
    lo.parse::<f64>().ok()
}

/// `c.isprintable()` — sai với Cc, Cf, Cs, Co, Cn, Zl, Zp và Zs trừ dấu cách.
pub fn isprintable(c: char) -> bool {
    tra_dai(bang::ISPRINTABLE, c)
}

/// `repr(chuỗi)` của Python: nháy đơn, trừ khi có ' mà không có " thì nháy kép;
/// `\\`, `\t`, `\n`, `\r`; ký tự không in được → `\xNN` / `\uNNNN` / `\UNNNNNNNN`.
pub fn repr_str(s: &str) -> String {
    let nhay = if s.contains('\'') && !s.contains('"') { '"' } else { '\'' };
    let mut ra = String::with_capacity(s.len() + 2);
    ra.push(nhay);
    for c in s.chars() {
        match c {
            '\\' => ra.push_str("\\\\"),
            '\t' => ra.push_str("\\t"),
            '\n' => ra.push_str("\\n"),
            '\r' => ra.push_str("\\r"),
            c if c == nhay => {
                ra.push('\\');
                ra.push(c);
            }
            c if (c as u32) < 0x20 || c as u32 == 0x7f => ra.push_str(&format!("\\x{:02x}", c as u32)),
            c if (c as u32) < 0x7f || isprintable(c) => ra.push(c),
            c if (c as u32) <= 0xff => ra.push_str(&format!("\\x{:02x}", c as u32)),
            c if (c as u32) <= 0xffff => ra.push_str(&format!("\\u{:04x}", c as u32)),
            c => ra.push_str(&format!("\\U{:08x}", c as u32)),
        }
    }
    ra.push(nhay);
    ra
}

/// `s.splitlines()` — ngắt ở \n, \r, \r\n, \v, \f, \x1c–\x1e, \x85, U+2028, U+2029.
pub fn splitlines(s: &str) -> Vec<&str> {
    let mut ra = Vec::new();
    let mut dau = 0;
    let mut it = s.char_indices().peekable();
    while let Some((i, c)) = it.next() {
        if matches!(c, '\n' | '\r' | '\x0b' | '\x0c' | '\x1c' | '\x1d' | '\x1e' | '\u{85}' | '\u{2028}' | '\u{2029}') {
            ra.push(&s[dau..i]);
            dau = i + c.len_utf8();
            if c == '\r' && it.peek().is_some_and(|&(_, n)| n == '\n') {
                it.next();
                dau += 1;
            }
        }
    }
    if dau < s.len() {
        ra.push(&s[dau..]);
    }
    ra
}

/// `str(PurePosixPath(p))`: bỏ "." và "/" thừa (giữ đúng hai "/" đầu), "" → ".".
pub fn path_str_posix(p: &str) -> String {
    let goc = if p.starts_with("//") && !p.starts_with("///") {
        "//"
    } else if p.starts_with('/') {
        "/"
    } else {
        ""
    };
    let phan: Vec<&str> = p.split('/').filter(|x| !x.is_empty() && *x != ".").collect();
    let ra = format!("{goc}{}", phan.join("/"));
    if ra.is_empty() { ".".into() } else { ra }
}

/// `ntpath.splitroot` (p đã đổi "/" thành "\\").
fn nt_splitroot(p: &str) -> (&str, &str, &str) {
    let b = p.as_bytes();
    if b.first() == Some(&b'\\') {
        if b.get(1) == Some(&b'\\') {
            let start = if p.len() >= 8 && p.is_char_boundary(8) && p[..8].eq_ignore_ascii_case("\\\\?\\UNC\\") { 8 } else { 2 };
            let Some(i) = p[start..].find('\\').map(|x| x + start) else { return (p, "", "") };
            let Some(j) = p[i + 1..].find('\\').map(|x| x + i + 1) else { return (p, "", "") };
            return (&p[..j], &p[j..j + 1], &p[j + 1..]);
        }
        return ("", &p[..1], &p[1..]);
    }
    if b.get(1) == Some(&b':') && p.is_char_boundary(2) {
        if b.get(2) == Some(&b'\\') {
            return (&p[..2], &p[2..3], &p[3..]);
        }
        return (&p[..2], "", &p[2..]);
    }
    ("", "", p)
}

/// `str(PureWindowsPath(p))` (pathlib 3.13): "/" → "\\", tách ổ/gốc như ntpath.splitroot,
/// bỏ phần rỗng và "."; ổ UNC "\\\\máy\\chia_sẻ" luôn có gốc "\\".
pub fn path_str_windows(p: &str) -> String {
    let p = p.replace('/', "\\");
    let (drv, root, rel) = nt_splitroot(&p);
    let mut root = root.to_string();
    if root.is_empty() && drv.starts_with('\\') && !drv.ends_with('\\') {
        let n = drv.split('\\').count();
        let thu3 = drv.split('\\').nth(2).unwrap_or("");
        if (n == 4 && thu3 != "?" && thu3 != "." && !thu3.is_empty()) || n == 6 {
            root = "\\".into();
        }
    }
    let phan: Vec<&str> = rel.split('\\').filter(|x| !x.is_empty() && *x != ".").collect();
    if !drv.is_empty() || !root.is_empty() {
        return format!("{drv}{root}{}", phan.join("\\"));
    }
    let mut phan = phan;
    if phan.first().is_some_and(|x| !nt_splitroot(x).0.is_empty()) {
        phan.insert(0, ".");
    }
    let ra = phan.join("\\");
    if ra.is_empty() { ".".into() } else { ra }
}

/// `str(Path(p))` trên máy đang chạy.
pub fn path_str(p: &str) -> String {
    if cfg!(windows) { path_str_windows(p) } else { path_str_posix(p) }
}

/// Chuỗi JSON kiểu `json.dumps(…, ensure_ascii=False)`: chỉ thoát `"`, `\\`, \b \f \n \r \t
/// và ký tự điều khiển < 0x20 (`\u00XX`, hex thường).
pub fn json_chuoi(ra: &mut String, s: &str) {
    ra.push('"');
    for c in s.chars() {
        match c {
            '"' => ra.push_str("\\\""),
            '\\' => ra.push_str("\\\\"),
            '\n' => ra.push_str("\\n"),
            '\r' => ra.push_str("\\r"),
            '\t' => ra.push_str("\\t"),
            '\x08' => ra.push_str("\\b"),
            '\x0c' => ra.push_str("\\f"),
            c if (c as u32) < 0x20 => ra.push_str(&format!("\\u{:04x}", c as u32)),
            c => ra.push(c),
        }
    }
    ra.push('"');
}

/// `json.dumps(d, ensure_ascii=False, sort_keys=True)` cho dict chuỗi → chuỗi.
pub fn json_dumps_dict_chu(d: &[(String, String)]) -> String {
    let mut cap: Vec<&(String, String)> = d.iter().collect();
    cap.sort_by(|a, b| a.0.cmp(&b.0));
    let mut ra = String::from("{");
    for (i, (k, v)) in cap.into_iter().enumerate() {
        if i > 0 {
            ra.push_str(", ");
        }
        json_chuoi(&mut ra, k);
        ra.push_str(": ");
        json_chuoi(&mut ra, v);
    }
    ra.push('}');
    ra
}

/// `s.split()` — tách theo dãy khoảng trắng kiểu Python, bỏ phần rỗng.
pub fn split(s: &str) -> Vec<&str> {
    s.split(isspace).filter(|p| !p.is_empty()).collect()
}

/// `s.strip()` — bỏ khoảng trắng kiểu Python ở hai đầu.
pub fn strip(s: &str) -> &str {
    s.trim_matches(isspace)
}

/// `difflib.SequenceMatcher(None, a, b).ratio()` — chép đúng thuật toán (b2j,
/// autojunk khi `len(b) >= 200`, find_longest_match, get_matching_blocks), phần tử
/// là code point.
pub fn ratio(a: &str, b: &str) -> f64 {
    let a: Vec<char> = a.chars().collect();
    let b: Vec<char> = b.chars().collect();
    let t = a.len() + b.len();
    if t == 0 {
        return 1.0;
    }
    let m = SequenceMatcher::new(&a, &b).matches();
    2.0 * m as f64 / t as f64
}

struct SequenceMatcher<'a> {
    a: &'a [char],
    b: &'a [char],
    b2j: HashMap<char, Vec<usize>>,
}

impl<'a> SequenceMatcher<'a> {
    fn new(a: &'a [char], b: &'a [char]) -> Self {
        let mut b2j: HashMap<char, Vec<usize>> = HashMap::new();
        for (i, &c) in b.iter().enumerate() {
            b2j.entry(c).or_default().push(i);
        }
        // isjunk = None nên bjunk rỗng; autojunk bỏ phần tử "phổ biến" khỏi b2j
        // nhưng KHÔNG đưa vào bjunk — các vòng nới rộng vẫn đi qua được chúng.
        let n = b.len();
        if n >= 200 {
            let ntest = n / 100 + 1;
            b2j.retain(|_, idx| idx.len() <= ntest);
        }
        SequenceMatcher { a, b, b2j }
    }

    fn find_longest_match(&self, alo: usize, ahi: usize, blo: usize, bhi: usize) -> (usize, usize, usize) {
        let (a, b) = (self.a, self.b);
        let (mut besti, mut bestj, mut bestsize) = (alo, blo, 0usize);
        let mut j2len: HashMap<usize, usize> = HashMap::new();
        for i in alo..ahi {
            let mut newj2len: HashMap<usize, usize> = HashMap::new();
            if let Some(js) = self.b2j.get(&a[i]) {
                for &j in js {
                    if j < blo {
                        continue;
                    }
                    if j >= bhi {
                        break;
                    }
                    let k = j.checked_sub(1).and_then(|jj| j2len.get(&jj)).copied().unwrap_or(0) + 1;
                    newj2len.insert(j, k);
                    if k > bestsize {
                        besti = i + 1 - k;
                        bestj = j + 1 - k;
                        bestsize = k;
                    }
                }
            }
            j2len = newj2len;
        }
        // bjunk rỗng: chỉ hai vòng nới đầu có tác dụng.
        while besti > alo && bestj > blo && a[besti - 1] == b[bestj - 1] {
            besti -= 1;
            bestj -= 1;
            bestsize += 1;
        }
        while besti + bestsize < ahi && bestj + bestsize < bhi && a[besti + bestsize] == b[bestj + bestsize] {
            bestsize += 1;
        }
        (besti, bestj, bestsize)
    }

    fn matches(&self) -> usize {
        let (la, lb) = (self.a.len(), self.b.len());
        let mut hang = vec![(0usize, la, 0usize, lb)];
        let mut khop = Vec::new();
        while let Some((alo, ahi, blo, bhi)) = hang.pop() {
            let (i, j, k) = self.find_longest_match(alo, ahi, blo, bhi);
            if k > 0 {
                khop.push((i, j, k));
                if alo < i && blo < j {
                    hang.push((alo, i, blo, j));
                }
                if i + k < ahi && j + k < bhi {
                    hang.push((i + k, ahi, j + k, bhi));
                }
            }
        }
        // Gộp khối kề nhau không đổi tổng số phần tử khớp.
        khop.iter().map(|&(_, _, k)| k).sum()
    }
}

// ---------------------------------------------------------------------------
// Giá trị JSON đã `json.loads` theo mắt Python: kiểu, str/repr, int(), lặp,
// json.dumps; và ngoại lệ Python (`PyLoi`) để tầng API phân biệt 400 / 500.
// ---------------------------------------------------------------------------

use serde_json::Value;

/// Một ngoại lệ Python: lớp + câu (`str(exc)`). `Display` = `"<Lớp>: <câu>"` như
/// `api.handle` trả khi lỗi 500.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct PyLoi {
    pub kieu: &'static str,
    pub cau: String,
}

impl PyLoi {
    pub fn new(kieu: &'static str, cau: impl Into<String>) -> PyLoi {
        PyLoi { kieu, cau: cau.into() }
    }

    pub fn value(cau: impl Into<String>) -> PyLoi {
        PyLoi::new("ValueError", cau)
    }

    /// Chuỗi `"<Lớp>: <câu>"` (đã có sẵn ở các module trả `Result<_, String>`) → PyLoi.
    pub fn tu_chuoi(s: &str) -> PyLoi {
        match s.split_once(": ") {
            Some((k, c)) if !k.is_empty() && k.chars().all(|ch| ch.is_ascii_alphanumeric() || ch == '_') => {
                PyLoi::new(ten_loi(k), c)
            }
            _ => PyLoi::new("Exception", s),
        }
    }
}

/// Tên lớp ngoại lệ hay gặp dưới dạng &'static (khác → "Exception").
fn ten_loi(k: &str) -> &'static str {
    const DS: [&str; 29] = ["UnicodeDecodeError", "Error", "JSONDecodeError", "IllegalCharacterError", "ValueError", "TypeError", "KeyError", "IndexError", "AttributeError", "RuntimeError",
                            "OSError", "FileNotFoundError", "PermissionError", "OverflowError", "OperationalError",
                            "IntegrityError", "ProgrammingError", "BadZipFile", "InvalidFileException", "ParseError",
                            "DatabaseError", "DataError", "InterfaceError", "InternalError", "MemoryError",
                            "IsADirectoryError", "NotADirectoryError", "FileExistsError", "NotImplementedError"];
    DS.iter().find(|x| **x == k).copied().unwrap_or("Exception")
}

impl std::fmt::Display for PyLoi {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "{}: {}", self.kieu, self.cau)
    }
}

impl std::error::Error for PyLoi {}

/// Tên kiểu Python của một giá trị JSON đã `json.loads`.
pub fn ten_kieu(v: &Value) -> &'static str {
    match v {
        Value::Null => "NoneType",
        Value::Bool(_) => "bool",
        Value::Number(n) if n.is_f64() => "float",
        Value::Number(_) => "int",
        Value::String(_) => "str",
        Value::Array(_) => "list",
        Value::Object(_) => "dict",
    }
}

/// `str(x)` của Python cho một giá trị JSON.
pub fn str_json(v: &Value) -> String {
    match v {
        Value::String(s) => thuc_dau(s).map(float_repr).unwrap_or_else(|| s.clone()),
        khac => repr_json(khac),
    }
}

fn so_json(n: &serde_json::Number) -> String {
    n.as_i64().map(|i| i.to_string()).or_else(|| n.as_u64().map(|u| u.to_string()))
        .unwrap_or_else(|| float_repr(n.as_f64().unwrap_or(f64::NAN)))
}

/// `repr(x)` của Python cho một giá trị JSON.
pub fn repr_json(v: &Value) -> String {
    match v {
        Value::Null => "None".into(),
        Value::Bool(b) => if *b { "True" } else { "False" }.into(),
        Value::Number(n) => so_json(n),
        Value::String(s) => thuc_dau(s).map(float_repr).unwrap_or_else(|| repr_str(s)),
        Value::Array(a) => format!("[{}]", a.iter().map(repr_json).collect::<Vec<_>>().join(", ")),
        Value::Object(o) => format!("{{{}}}", o.iter().map(|(k, v)| format!("{}: {}", repr_str(k), repr_json(v)))
            .collect::<Vec<_>>().join(", ")),
    }
}

/// Dấu mở đầu chuỗi mang số thực không hữu hạn trong `Value` (phi ký tự Unicode U+FDD0 —
/// dành cho dùng nội bộ, không có trong dữ liệu trao đổi).
const DAU_THUC: char = '\u{FDD0}';

/// Số thực của Python → JSON. serde_json không chở được inf / nan (`json!(f64::INFINITY)` là
/// null), còn Python giữ nguyên: `json.dumps` ghi `Infinity` / `-Infinity` / `NaN`, repr/str
/// ghi `inf` / `-inf` / `nan`, sqlite3 ghi REAL. Nên số không hữu hạn đi trong `Value` dưới
/// dạng chuỗi đánh dấu; `json_dumps`, `repr_json`, `str_json`, tham số SQL và ô Excel hiểu dấu
/// này. Đọc lại bằng `thuc`.
pub fn so_thuc(x: f64) -> Value {
    match serde_json::Number::from_f64(x) {
        Some(n) => Value::Number(n),
        None => Value::String(format!("{DAU_THUC}{}", float_repr(x))),
    }
}

/// `so_thuc` cho số có thể thiếu (None → null).
pub fn so_tuy(x: Option<f64>) -> Value {
    x.map_or(Value::Null, so_thuc)
}

/// Số thực không hữu hạn mà `s` đánh dấu (xem `so_thuc`).
pub fn thuc_dau(s: &str) -> Option<f64> {
    match s.strip_prefix(DAU_THUC)? {
        "inf" => Some(f64::INFINITY),
        "-inf" => Some(f64::NEG_INFINITY),
        "nan" => Some(f64::NAN),
        _ => None,
    }
}

/// Giá trị số (int / float, kể cả inf / nan của `so_thuc`) của `v` dưới dạng f64; khác → None.
pub fn thuc(v: &Value) -> Option<f64> {
    match v {
        Value::Number(n) => n.as_f64(),
        Value::String(s) => thuc_dau(s),
        _ => None,
    }
}

/// `sum(xs)` của Python ≥ 3.12 cho dãy float khác rỗng (bắt đầu từ int 0): cộng bù sai số
/// Neumaier như `builtin_sum_impl` — phần bù chỉ cộng vào cuối khi khác 0 và hữu hạn. Dãy
/// rỗng → 0.0 (Python trả int 0: nơi gọi tự xử lý).
pub fn sum_thuc(xs: impl IntoIterator<Item = f64>) -> f64 {
    let mut it = xs.into_iter();
    let Some(dau) = it.next() else { return 0.0 };
    let (mut f, mut c) = (0.0 + dau, 0.0_f64); // int 0 + float: -0.0 thành 0.0
    for x in it {
        let t = f + x;
        c += if f.abs() >= x.abs() { (f - t) + x } else { (x - t) + f };
        f = t;
    }
    if c != 0.0 && c.is_finite() {
        f += c;
    }
    f
}

/// `json.dumps(v, ensure_ascii=False)` (dấu phân cách mặc định ", " và ": ").
pub fn json_dumps(v: &Value) -> String {
    let mut ra = String::new();
    json_ghi(&mut ra, v, false, false);
    ra
}

/// `json.dumps(v)` mặc định (`ensure_ascii=True`): ngoài ASCII in được thì `\uXXXX` (hex
/// thường, ngoài BMP thành cặp surrogate) — như `c_encode_basestring_ascii`.
pub fn json_dumps_ascii(v: &Value) -> String {
    let mut ra = String::new();
    json_ghi(&mut ra, v, false, true);
    ra
}

fn json_chuoi_ascii(ra: &mut String, s: &str) {
    ra.push('"');
    for c in s.chars() {
        match c {
            '"' => ra.push_str("\\\""),
            '\\' => ra.push_str("\\\\"),
            '\n' => ra.push_str("\\n"),
            '\r' => ra.push_str("\\r"),
            '\t' => ra.push_str("\\t"),
            '\x08' => ra.push_str("\\b"),
            '\x0c' => ra.push_str("\\f"),
            ' '..='~' => ra.push(c),
            c => {
                let mut b = [0u16; 2];
                for u in c.encode_utf16(&mut b) {
                    ra.push_str(&format!("\\u{:04x}", u));
                }
            }
        }
    }
    ra.push('"');
}

/// `json.dumps(v, ensure_ascii=False, sort_keys=True)` — sắp khoá ở mọi tầng dict.
pub fn json_dumps_sorted(v: &Value) -> String {
    let mut ra = String::new();
    json_ghi(&mut ra, v, true, false);
    ra
}

fn json_ghi(ra: &mut String, v: &Value, sap: bool, ascii: bool) {
    let chuoi = |ra: &mut String, s: &str| if ascii { json_chuoi_ascii(ra, s) } else { json_chuoi(ra, s) };
    match v {
        Value::Null => ra.push_str("null"),
        Value::Bool(b) => ra.push_str(if *b { "true" } else { "false" }),
        Value::Number(n) => ra.push_str(&so_json(n)),
        Value::String(s) => match thuc_dau(s) {
            Some(x) if x.is_nan() => ra.push_str("NaN"),
            Some(x) => ra.push_str(if x > 0.0 { "Infinity" } else { "-Infinity" }),
            None => chuoi(ra, s),
        },
        Value::Array(a) => {
            ra.push('[');
            for (i, x) in a.iter().enumerate() {
                if i > 0 {
                    ra.push_str(", ");
                }
                json_ghi(ra, x, sap, ascii);
            }
            ra.push(']');
        }
        Value::Object(o) => {
            ra.push('{');
            let mut cap: Vec<(&String, &Value)> = o.iter().collect();
            if sap {
                cap.sort_by(|a, b| a.0.cmp(b.0));
            }
            for (i, (k, x)) in cap.into_iter().enumerate() {
                if i > 0 {
                    ra.push_str(", ");
                }
                chuoi(ra, k);
                ra.push_str(": ");
                json_ghi(ra, x, sap, ascii);
            }
            ra.push('}');
        }
    }
}

/// `int(x)` của Python cho một giá trị JSON (chuỗi: bỏ khoảng trắng, dấu, gạch dưới giữa
/// chữ số, chữ số Unicode). Vượt i64 → OverflowError như khi đưa vào SQLite.
pub fn int_json(v: &Value) -> Result<i64, PyLoi> {
    let tran = || PyLoi::new("OverflowError", "Python int too large to convert to SQLite INTEGER");
    match v {
        Value::Bool(b) => Ok(*b as i64),
        Value::Number(n) => {
            if let Some(i) = n.as_i64() {
                return Ok(i);
            }
            if n.as_u64().is_some() {
                return Err(tran());
            }
            let f = n.as_f64().unwrap_or(f64::NAN);
            if f.is_nan() {
                return Err(PyLoi::value("cannot convert float NaN to integer"));
            }
            if f.is_infinite() {
                return Err(PyLoi::new("OverflowError", "cannot convert float infinity to integer"));
            }
            let t = f.trunc();
            if (-9_223_372_036_854_775_808.0..9_223_372_036_854_775_808.0).contains(&t) { Ok(t as i64) } else { Err(tran()) }
        }
        Value::String(s) => {
            let sai = || PyLoi::value(format!("invalid literal for int() with base 10: {}", repr_str(s)));
            let t = strip(s);
            let (am, so) = match t.strip_prefix('-') {
                Some(r) => (true, r),
                None => (false, t.strip_prefix('+').unwrap_or(t)),
            };
            if so.is_empty() || so.starts_with('_') || so.ends_with('_') || so.contains("__") {
                return Err(sai());
            }
            let mut gia: i128 = 0;
            for c in so.chars() {
                if c == '_' {
                    continue;
                }
                let d = thap_phan(c).ok_or_else(sai)?;
                gia = gia.checked_mul(10).and_then(|x| x.checked_add(d as i128)).ok_or_else(tran)?;
            }
            let gia = if am { -gia } else { gia };
            i64::try_from(gia).map_err(|_| tran())
        }
        khac => Err(PyLoi::new("TypeError", format!(
            "int() argument must be a string, a bytes-like object or a real number, not '{}'", ten_kieu(khac)))),
    }
}

/// `for x in v` của Python: list → phần tử, chuỗi → từng ký tự, dict → khoá; số / bool /
/// None → TypeError.
pub fn lap(v: &Value) -> Result<Vec<Value>, PyLoi> {
    match v {
        Value::Array(a) => Ok(a.clone()),
        Value::String(s) => Ok(s.chars().map(|c| Value::String(c.to_string())).collect()),
        Value::Object(o) => Ok(o.keys().map(|k| Value::String(k.clone())).collect()),
        khac => Err(PyLoi::new("TypeError", format!("'{}' object is not iterable", ten_kieu(khac)))),
    }
}

/// `x or mac_dinh` của Python cho giá trị JSON.
pub fn hoac<'a>(v: &'a Value, mac_dinh: &'a Value) -> &'a Value {
    let that = match v {
        Value::Null => false,
        Value::Bool(b) => *b,
        Value::Number(n) => n.as_f64().is_some_and(|f| f != 0.0),
        Value::String(s) => !s.is_empty(),
        Value::Array(a) => !a.is_empty(),
        Value::Object(o) => !o.is_empty(),
    };
    if that { v } else { mac_dinh }
}

/// `base64.b64decode(v, validate=True)` (binascii strict_mode, Python ≥ 3.11): chỉ chuỗi ASCII
/// đúng bảng chữ base64 chuẩn; không có '=' đầu, '=' giữa chừng, dữ liệu sau phần đệm, thiếu đệm.
/// None = mọi lỗi Python ném ở đây (binascii.Error / ValueError / TypeError).
pub fn b64decode_chat(v: &Value) -> Option<Vec<u8>> {
    let Value::String(s) = v else { return None };
    let b = s.as_bytes();
    if !s.is_ascii() || b.first() == Some(&b'=') {
        return None;
    }
    let mut ra = Vec::with_capacity(b.len() / 4 * 3);
    let (mut quad, mut trai, mut dem, mut da_dem) = (0u8, 0u8, 0u8, false);
    for (i, &c) in b.iter().enumerate() {
        if c == b'=' {
            da_dem = true;
            if quad == 0 {
                return None;
            }
            if quad >= 2 {
                dem += 1;
                if quad + dem >= 4 {
                    return (i + 1 == b.len()).then_some(ra);
                }
            }
            continue;
        }
        let x = match c {
            b'A'..=b'Z' => c - b'A',
            b'a'..=b'z' => c - b'a' + 26,
            b'0'..=b'9' => c - b'0' + 52,
            b'+' => 62,
            b'/' => 63,
            _ => return None,
        };
        if da_dem {
            return None;
        }
        dem = 0;
        match quad {
            0 => (quad, trai) = (1, x),
            1 => {
                ra.push((trai << 2) | (x >> 4));
                (quad, trai) = (2, x & 0x0f);
            }
            2 => {
                ra.push((trai << 4) | (x >> 2));
                (quad, trai) = (3, x & 0x03);
            }
            _ => {
                ra.push((trai << 6) | x);
                (quad, trai) = (0, 0);
            }
        }
    }
    (quad == 0).then_some(ra)
}
