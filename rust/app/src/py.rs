//! Hành vi của Python mà bản Rust phải bắt chước từng bit (spec §7): `repr` của float,
//! `round()`, chữ hoa/thường, chuẩn hoá Unicode, `isalnum/isspace/isdigit`,
//! `str.split()/strip()`, `difflib.SequenceMatcher.ratio()`.
//!
//! Bảng ký tự (`py/bang.rs`) sinh thẳng từ Python (Unicode của Python, không phải của
//! Rust) — lệch một ký tự là một mã khớp khác, một `row_hash` khác (bẫy 7.1, 7.5).
use std::collections::HashMap;

use unicode_normalization::UnicodeNormalization;

mod bang;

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
    if x.is_nan() {
        return "nan".into();
    }
    if x.is_infinite() {
        return if x > 0.0 { "inf" } else { "-inf" }.into();
    }
    if x == 0.0 {
        return if x.is_sign_negative() { "-0" } else { "0" }.into();
    }
    let e = format!("{:.15e}", x); // làm tròn đúng tới 16 chữ số có nghĩa
    let (mant, mu) = e.split_once('e').expect("định dạng {:e}");
    let mu: i32 = mu.parse().expect("số mũ");
    let bo_0 = |s: &str| -> String {
        if s.contains('.') { s.trim_end_matches('0').trim_end_matches('.').to_string() } else { s.to_string() }
    };
    if !(-4..16).contains(&mu) {
        format!("{}e{}{:02}", bo_0(mant), if mu < 0 { '-' } else { '+' }, mu.abs())
    } else {
        bo_0(&format!("{:.*}", (15 - mu) as usize, x))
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
