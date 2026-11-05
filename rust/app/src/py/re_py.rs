//! Cú pháp `re` của Python: port `re/_parser.py` (CPython 3.13 — Tokenizer, `_escape`,
//! `_class_escape`, `_parse_sub`, `_parse`, `_parse_flags`, `fix_flags`, `parse`) cùng phép
//! kiểm lookbehind của `re/_compiler.py`. `bien_dich(mau)` thành công đúng khi
//! `re.compile(mau)` của Python thành công, và lỗi cùng loại: `re.error` → `LoiRe::Re`
//! (câu + vị trí như Python), `OverflowError` / `ValueError` (Python ném ra ngoài, không phải
//! re.error) → `LoiRe::Tran` / `LoiRe::GiaTri`.
//!
//! Cây cú pháp (`Op`) giữ nghĩa của cây sre; hai phép tối ưu chỉ đổi hình chứ không đổi
//! nghĩa (gom tiền tố chung của các nhánh, nhánh một ký tự → tập ký tự) không làm.
//!
//! Khác Python: `\N{tên}` (cần bảng tên Unicode) luôn là "undefined character name";
//! `str.isidentifier()` của tên nhóm theo bảng Unicode của crate `unicode-ident`.

/// `_sre.MAXREPEAT` / `_sre.MAXGROUPS`.
pub const MAXREPEAT: u64 = 4_294_967_295;
pub const MAXGROUPS: u128 = 1_073_741_823;
/// `SubPattern.getwidth()` không vượt quá (1 << 64); `_compiler.MAXCODE`.
const MAXWIDTH: u128 = 1 << 64;
const MAXCODE: u128 = (1 << 32) - 1;

// SRE_FLAG_*
pub const IGNORECASE: u32 = 2;
pub const LOCALE: u32 = 4;
pub const MULTILINE: u32 = 8;
pub const DOTALL: u32 = 16;
pub const UNICODE: u32 = 32;
pub const VERBOSE: u32 = 64;
pub const ASCII: u32 = 256;
const TYPE_FLAGS: u32 = ASCII | LOCALE | UNICODE;

const SPECIAL_CHARS: &str = ".\\[{()*+?^$|";
const REPEAT_CHARS: &str = "*+?{";
const WHITESPACE: &str = " \t\n\r\u{b}\u{c}";

/// Lỗi của `re.compile`.
#[derive(Debug, Clone, PartialEq)]
pub enum LoiRe {
    /// `re.error(msg, pattern, pos)`.
    Re { msg: String, pos: Option<usize> },
    /// `OverflowError` (số lặp quá lớn).
    Tran(String),
    /// `ValueError` (cờ ASCII và UNICODE cùng lúc).
    GiaTri(String),
}

impl LoiRe {
    /// Câu `str(exc)` của Python (re.error thêm " at position N"; mẫu nhiều dòng thì thêm
    /// dòng/cột như Python).
    pub fn cau(&self, mau: &str) -> String {
        match self {
            LoiRe::Re { msg, pos: Some(p) } => {
                let truoc: Vec<char> = mau.chars().take(*p).collect();
                if mau.contains('\n') {
                    let dong = truoc.iter().filter(|c| **c == '\n').count() + 1;
                    let cot = p - truoc.iter().rposition(|c| *c == '\n').map_or(0, |i| i + 1) + 1;
                    format!("{msg} at position {p} (line {dong}, column {cot})")
                } else {
                    format!("{msg} at position {p}")
                }
            }
            LoiRe::Re { msg, pos: None } => msg.clone(),
            LoiRe::Tran(m) | LoiRe::GiaTri(m) => m.clone(),
        }
    }
}

fn loi(msg: impl Into<String>, pos: usize) -> LoiRe {
    LoiRe::Re { msg: msg.into(), pos: Some(pos) }
}

/// Mục của một tập ký tự `[...]` (IN).
#[derive(Debug, Clone, PartialEq)]
pub enum Muc {
    Negate,
    Literal(u32),
    Range(u32, u32),
    Category(Loai),
}

/// CATEGORY_*.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Loai {
    Digit,
    NotDigit,
    Space,
    NotSpace,
    Word,
    NotWord,
}

/// AT_*.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum At {
    Beginning,
    BeginningString,
    Boundary,
    NonBoundary,
    End,
    EndString,
}

/// MAX_REPEAT / MIN_REPEAT / POSSESSIVE_REPEAT.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum KieuLap {
    Tham,
    Luoi,
    ChiemHuu,
}

/// Một phần tử của SubPattern.
#[derive(Debug, Clone, PartialEq)]
pub enum Op {
    Literal(u32),
    NotLiteral(u32),
    Any,
    In(Vec<Muc>),
    At(At),
    Branch(Vec<Vec<Op>>),
    /// SUBPATTERN (group, add_flags, del_flags, p); group None = nhóm không bắt có cờ.
    Nhom { so: Option<usize>, them: u32, bo: u32, p: Vec<Op> },
    /// ATOMIC_GROUP.
    NguyenTu(Vec<Op>),
    Lap { kieu: KieuLap, min: u64, max: u64, p: Vec<Op> },
    GroupRef(usize),
    GroupRefExists { so: usize, co: Vec<Op>, khong: Option<Vec<Op>> },
    /// ASSERT / ASSERT_NOT; `sau` = lookbehind (dir < 0).
    Assert { sau: bool, p: Vec<Op> },
    AssertNot { sau: bool, p: Vec<Op> },
    Failure,
}

/// Kết quả `parse`: cây + cờ toàn cục (sau `fix_flags`) + số nhóm + tên nhóm.
#[derive(Debug, Clone)]
pub struct Mau {
    pub cay: Vec<Op>,
    pub co: u32,
    pub so_nhom: usize,
    pub ten_nhom: Vec<(String, usize)>,
}

// --- Tokenizer ---------------------------------------------------------------------------------

struct Nguon {
    s: Vec<char>,
    index: usize,
    next: Option<String>,
}

impl Nguon {
    fn moi(mau: &str) -> Result<Nguon, LoiRe> {
        let mut n = Nguon { s: mau.chars().collect(), index: 0, next: None };
        n.tien()?;
        Ok(n)
    }

    /// `__next`.
    fn tien(&mut self) -> Result<(), LoiRe> {
        let mut index = self.index;
        let Some(&c) = self.s.get(index) else {
            self.next = None;
            return Ok(());
        };
        let mut ch = c.to_string();
        if c == '\\' {
            index += 1;
            match self.s.get(index) {
                Some(&d) => ch.push(d),
                None => return Err(loi("bad escape (end of pattern)", self.s.len() - 1)),
            }
        }
        self.index = index + 1;
        self.next = Some(ch);
        Ok(())
    }

    fn la(&self, c: &str) -> bool {
        self.next.as_deref() == Some(c)
    }

    /// `match`.
    fn khop(&mut self, c: &str) -> Result<bool, LoiRe> {
        if self.la(c) {
            self.tien()?;
            return Ok(true);
        }
        Ok(false)
    }

    fn get(&mut self) -> Result<Option<String>, LoiRe> {
        let this = self.next.clone();
        self.tien()?;
        Ok(this)
    }

    fn getwhile(&mut self, n: usize, tap: &str) -> Result<String, LoiRe> {
        let mut kq = String::new();
        for _ in 0..n {
            match self.next.clone() {
                Some(c) if mot_trong(&c, tap) => {
                    kq.push_str(&c);
                    self.tien()?;
                }
                _ => break,
            }
        }
        Ok(kq)
    }

    fn getuntil(&mut self, ket: &str, ten: &str) -> Result<String, LoiRe> {
        let mut kq = String::new();
        loop {
            let c = self.next.clone();
            self.tien()?;
            match c {
                None => {
                    if kq.is_empty() {
                        return Err(self.error(format!("missing {ten}"), 0));
                    }
                    return Err(self.error(format!("missing {ket}, unterminated name"), dai(&kq)));
                }
                Some(c) if c == ket => {
                    if kq.is_empty() {
                        return Err(self.error(format!("missing {ten}"), 1));
                    }
                    break;
                }
                Some(c) => kq.push_str(&c),
            }
        }
        Ok(kq)
    }

    /// `tell()` (= `pos`).
    fn tell(&self) -> usize {
        self.index - self.next.as_deref().map_or(0, dai)
    }

    fn seek(&mut self, index: usize) -> Result<(), LoiRe> {
        self.index = index;
        self.tien()
    }

    fn error(&self, msg: impl Into<String>, lui: usize) -> LoiRe {
        loi(msg, self.tell().saturating_sub(lui))
    }

    fn checkgroupname(&self, ten: &str, lui: usize) -> Result<(), LoiRe> {
        if !la_dinh_danh(ten) {
            return Err(self.error(format!("bad character in group name {}", super::repr_str(ten)), dai(ten) + lui));
        }
        Ok(())
    }
}

fn dai(s: &str) -> usize {
    s.chars().count()
}

/// `c in tap` cho một token (token hai ký tự — escape — không bao giờ thuộc tập).
fn mot_trong(c: &str, tap: &str) -> bool {
    let mut it = c.chars();
    matches!((it.next(), it.next()), (Some(x), None) if tap.contains(x))
}

const DIGITS: &str = "0123456789";
const OCTDIGITS: &str = "01234567";
const HEXDIGITS: &str = "0123456789abcdefABCDEF";

/// `str.isidentifier()`.
fn la_dinh_danh(s: &str) -> bool {
    let mut it = s.chars();
    match it.next() {
        Some(c) if c == '_' || unicode_ident::is_xid_start(c) => it.all(unicode_ident::is_xid_continue),
        _ => false,
    }
}

/// `int(chu_so)` so với một ngưỡng: chuỗi số thập phân ASCII (có thể rất dài) → u128 bão hoà.
fn so_bao_hoa(s: &str) -> u128 {
    s.chars().fold(0u128, |a, c| a.saturating_mul(10).saturating_add(c.to_digit(10).unwrap_or(0) as u128))
}

// --- trạng thái ---------------------------------------------------------------------------------

struct TrangThai {
    flags: u32,
    ten: Vec<(String, usize)>,
    /// `groupwidths`: None = nhóm đang mở.
    rong: Vec<Option<(u128, u128)>>,
    lookbehindgroups: Option<usize>,
    /// `grouprefpos`: nhóm được `(?(n)…)` nhắc tới → vị trí (giữ thứ tự chèn).
    grouprefpos: Vec<(u128, usize)>,
}

impl TrangThai {
    fn groups(&self) -> usize {
        self.rong.len()
    }

    fn opengroup(&mut self, ten: Option<&str>) -> Result<usize, String> {
        let gid = self.groups();
        self.rong.push(None);
        if self.groups() as u128 > MAXGROUPS {
            return Err("too many groups".into());
        }
        if let Some(t) = ten {
            if let Some((_, cu)) = self.ten.iter().find(|(n, _)| n == t) {
                return Err(format!("redefinition of group name {} as group {gid}; was group {cu}", super::repr_str(t)));
            }
            self.ten.push((t.to_string(), gid));
        }
        Ok(gid)
    }

    fn closegroup(&mut self, gid: usize, p: &[Op]) {
        let w = self.getwidth(p);
        self.rong[gid] = Some(w);
    }

    fn checkgroup(&self, gid: u128) -> bool {
        gid < self.groups() as u128 && self.rong[gid as usize].is_some()
    }

    fn checklookbehindgroup(&self, gid: u128, nguon: &Nguon) -> Result<(), LoiRe> {
        if let Some(lb) = self.lookbehindgroups {
            if !self.checkgroup(gid) {
                return Err(nguon.error("cannot refer to an open group", 0));
            }
            if gid >= lb as u128 {
                return Err(nguon.error("cannot refer to group defined in the same lookbehind subpattern", 0));
            }
        }
        Ok(())
    }

    fn so_nhom_ten(&self, ten: &str) -> Option<usize> {
        self.ten.iter().find(|(n, _)| n == ten).map(|(_, g)| *g)
    }

    /// `SubPattern.getwidth()`.
    fn getwidth(&self, p: &[Op]) -> (u128, u128) {
        rong(p, &self.rong)
    }
}

/// `SubPattern.getwidth()` với `groupwidths` đã biết.
pub fn rong(p: &[Op], nhom: &[Option<(u128, u128)>]) -> (u128, u128) {
    let (mut lo, mut hi) = (0u128, 0u128);
    for op in p {
        let (i, j) = match op {
            Op::Branch(nh) => {
                let (mut i, mut j) = (MAXWIDTH, 0u128);
                for x in nh {
                    let (l, h) = rong(x, nhom);
                    i = i.min(l);
                    j = j.max(h);
                }
                (i, j)
            }
            Op::NguyenTu(x) | Op::Nhom { p: x, .. } => rong(x, nhom),
            Op::Lap { min, max, p: x, .. } => {
                let (i, j) = rong(x, nhom);
                lo = lo.saturating_add(i.saturating_mul(*min as u128));
                if *max == MAXREPEAT && j > 0 {
                    hi = MAXWIDTH;
                } else {
                    hi = hi.saturating_add(j.saturating_mul(*max as u128));
                }
                continue;
            }
            Op::Any | Op::In(_) | Op::Literal(_) | Op::NotLiteral(_) => (1, 1),
            Op::GroupRef(g) => nhom.get(*g).copied().flatten().unwrap_or((0, 0)),
            Op::GroupRefExists { co, khong, .. } => {
                let (mut i, mut j) = rong(co, nhom);
                match khong {
                    Some(k) => {
                        let (l, h) = rong(k, nhom);
                        i = i.min(l);
                        j = j.max(h);
                    }
                    None => i = 0,
                }
                (i, j)
            }
            Op::At(_) | Op::Assert { .. } | Op::AssertNot { .. } | Op::Failure => (0, 0),
        };
        lo = lo.saturating_add(i);
        hi = hi.saturating_add(j);
    }
    (lo.min(MAXWIDTH), hi.min(MAXWIDTH))
}

// --- escape ------------------------------------------------------------------------------------

enum Ma {
    Op(Op),
    /// `(IN, [(CATEGORY, …)])` của `\d \D \s \S \w \W`.
    In(Loai),
}

fn ma_literal(m: &Ma) -> Option<u32> {
    match m {
        Ma::Op(Op::Literal(c)) => Some(*c),
        _ => None,
    }
}

fn escapes(e: &str) -> Option<u32> {
    Some(match e {
        "\\a" => 7,
        "\\b" => 8,
        "\\f" => 12,
        "\\n" => 10,
        "\\r" => 13,
        "\\t" => 9,
        "\\v" => 11,
        "\\\\" => '\\' as u32,
        _ => return None,
    })
}

fn categories(e: &str) -> Option<Ma> {
    Some(match e {
        "\\A" => Ma::Op(Op::At(At::BeginningString)),
        "\\b" => Ma::Op(Op::At(At::Boundary)),
        "\\B" => Ma::Op(Op::At(At::NonBoundary)),
        "\\d" => Ma::In(Loai::Digit),
        "\\D" => Ma::In(Loai::NotDigit),
        "\\s" => Ma::In(Loai::Space),
        "\\S" => Ma::In(Loai::NotSpace),
        "\\w" => Ma::In(Loai::Word),
        "\\W" => Ma::In(Loai::NotWord),
        "\\Z" => Ma::Op(Op::At(At::EndString)),
        _ => return None,
    })
}

/// Phần chung của hai hàm escape cho `\x \u \U \N`; None = không phải các escape đó.
fn escape_so(nguon: &mut Nguon, escape: &mut String) -> Result<Option<Result<u32, ()>>, LoiRe> {
    let c = escape.chars().nth(1).unwrap_or('\0');
    let (can, dai_dung) = match c {
        'x' => (2, 4),
        'u' => (4, 6),
        'U' => (8, 10),
        'N' => {
            if !nguon.khop("{")? {
                return Err(nguon.error("missing {", 0));
            }
            let ten = nguon.getuntil("}", "character name")?;
            return Err(nguon.error(format!("undefined character name {}", super::repr_str(&ten)), dai(&ten) + 4));
        }
        _ => return Ok(None),
    };
    escape.push_str(&nguon.getwhile(can, HEXDIGITS)?);
    if dai(escape) != dai_dung {
        return Err(nguon.error(format!("incomplete escape {escape}"), dai(escape)));
    }
    let v = u32::from_str_radix(&escape[2..], 16).unwrap_or(u32::MAX);
    // `chr(c)` của \U: > 0x10FFFF → ValueError → "bad escape".
    Ok(Some(if c == 'U' && v > 0x10FFFF { Err(()) } else { Ok(v) }))
}

fn sai_escape(nguon: &Nguon, escape: &str) -> LoiRe {
    nguon.error(format!("bad escape {escape}"), dai(escape))
}

/// `_class_escape`.
fn class_escape(nguon: &mut Nguon, mut escape: String) -> Result<Ma, LoiRe> {
    if let Some(c) = escapes(&escape) {
        return Ok(Ma::Op(Op::Literal(c)));
    }
    if let Some(m @ Ma::In(_)) = categories(&escape) {
        return Ok(m);
    }
    match escape_so(nguon, &mut escape)? {
        Some(Ok(v)) => return Ok(Ma::Op(Op::Literal(v))),
        Some(Err(())) => return Err(sai_escape(nguon, &escape)),
        None => {}
    }
    let c = escape.chars().nth(1).unwrap_or('\0');
    if OCTDIGITS.contains(c) {
        escape.push_str(&nguon.getwhile(2, OCTDIGITS)?);
        let v = u32::from_str_radix(&escape[1..], 8).unwrap_or(0);
        if v > 0o377 {
            return Err(nguon.error(format!("octal escape value {escape} outside of range 0-0o377"), dai(&escape)));
        }
        return Ok(Ma::Op(Op::Literal(v)));
    }
    if DIGITS.contains(c) {
        return Err(sai_escape(nguon, &escape));
    }
    if dai(&escape) == 2 {
        if c.is_ascii_alphabetic() {
            return Err(sai_escape(nguon, &escape));
        }
        return Ok(Ma::Op(Op::Literal(c as u32)));
    }
    Err(sai_escape(nguon, &escape))
}

/// `_escape`.
fn escape_ngoai(nguon: &mut Nguon, mut escape: String, tt: &TrangThai) -> Result<Ma, LoiRe> {
    if let Some(m) = categories(&escape) {
        return Ok(m);
    }
    if let Some(c) = escapes(&escape) {
        return Ok(Ma::Op(Op::Literal(c)));
    }
    match escape_so(nguon, &mut escape)? {
        Some(Ok(v)) => return Ok(Ma::Op(Op::Literal(v))),
        Some(Err(())) => return Err(sai_escape(nguon, &escape)),
        None => {}
    }
    let c = escape.chars().nth(1).unwrap_or('\0');
    if c == '0' {
        escape.push_str(&nguon.getwhile(2, OCTDIGITS)?);
        return Ok(Ma::Op(Op::Literal(u32::from_str_radix(&escape[1..], 8).unwrap_or(0))));
    }
    if DIGITS.contains(c) {
        // octal hoặc tham chiếu nhóm thập phân
        if nguon.next.as_deref().is_some_and(|n| mot_trong(n, DIGITS)) {
            escape.push_str(&nguon.get()?.unwrap_or_default());
            let cs: Vec<char> = escape.chars().collect();
            if OCTDIGITS.contains(cs[1]) && OCTDIGITS.contains(cs[2])
                && nguon.next.as_deref().is_some_and(|n| mot_trong(n, OCTDIGITS))
            {
                escape.push_str(&nguon.get()?.unwrap_or_default());
                let v = u32::from_str_radix(&escape[1..], 8).unwrap_or(0);
                if v > 0o377 {
                    return Err(nguon.error(format!("octal escape value {escape} outside of range 0-0o377"), dai(&escape)));
                }
                return Ok(Ma::Op(Op::Literal(v)));
            }
        }
        let nhom = so_bao_hoa(&escape[1..]);
        if nhom < tt.groups() as u128 {
            if !tt.checkgroup(nhom) {
                return Err(nguon.error("cannot refer to an open group", dai(&escape)));
            }
            tt.checklookbehindgroup(nhom, nguon)?;
            return Ok(Ma::Op(Op::GroupRef(nhom as usize)));
        }
        return Err(nguon.error(format!("invalid group reference {nhom}"), dai(&escape) - 1));
    }
    if dai(&escape) == 2 {
        if c.is_ascii_alphabetic() {
            return Err(sai_escape(nguon, &escape));
        }
        return Ok(Ma::Op(Op::Literal(c as u32)));
    }
    Err(sai_escape(nguon, &escape))
}

// --- parse ---------------------------------------------------------------------------------------

/// `_parse_sub`: a|b|c.
fn parse_sub(nguon: &mut Nguon, tt: &mut TrangThai, mut verbose: bool, nested: usize) -> Result<Vec<Op>, LoiRe> {
    let mut items: Vec<Vec<Op>> = Vec::new();
    loop {
        let first = nested == 0 && items.is_empty();
        items.push(parse(nguon, tt, verbose, nested + 1, first)?);
        if !nguon.khop("|")? {
            break;
        }
        if nested == 0 {
            verbose = tt.flags & VERBOSE != 0;
        }
    }
    if items.len() == 1 {
        return Ok(items.pop().unwrap_or_default());
    }
    Ok(vec![Op::Branch(items)])
}

fn ky(c: &str) -> u32 {
    c.chars().next().map_or(0, |c| c as u32)
}

/// `_parse`: một chuỗi phần tử (tới `|`, `)` hoặc hết mẫu).
fn parse(nguon: &mut Nguon, tt: &mut TrangThai, mut verbose: bool, nested: usize, first: bool) -> Result<Vec<Op>, LoiRe> {
    let mut sp: Vec<Op> = Vec::new();
    while let Some(this) = nguon.next.clone() {
        if this == "|" || this == ")" {
            break;
        }
        nguon.tien()?;

        if verbose {
            if mot_trong(&this, WHITESPACE) {
                continue;
            }
            if this == "#" {
                loop {
                    match nguon.get()? {
                        None => break,
                        Some(t) if t == "\n" => break,
                        Some(_) => {}
                    }
                }
                continue;
            }
        }

        if this.starts_with('\\') {
            match escape_ngoai(nguon, this, tt)? {
                Ma::Op(op) => sp.push(op),
                Ma::In(l) => sp.push(Op::In(vec![Muc::Category(l)])),
            }
        } else if !mot_trong(&this, SPECIAL_CHARS) {
            sp.push(Op::Literal(ky(&this)));
        } else if this == "[" {
            sp.push(tap_ky_tu(nguon)?);
        } else if mot_trong(&this, REPEAT_CHARS) {
            let here = nguon.tell();
            let (min, max): (u64, u64) = match this.as_str() {
                "?" => (0, 1),
                "*" => (0, MAXREPEAT),
                "+" => (1, MAXREPEAT),
                _ => {
                    // "{"
                    if nguon.la("}") {
                        sp.push(Op::Literal('{' as u32));
                        continue;
                    }
                    let (mut lo, mut hi) = (String::new(), String::new());
                    while nguon.next.as_deref().is_some_and(|n| mot_trong(n, DIGITS)) {
                        lo.push_str(&nguon.get()?.unwrap_or_default());
                    }
                    if nguon.khop(",")? {
                        while nguon.next.as_deref().is_some_and(|n| mot_trong(n, DIGITS)) {
                            hi.push_str(&nguon.get()?.unwrap_or_default());
                        }
                    } else {
                        hi = lo.clone();
                    }
                    if !nguon.khop("}")? {
                        sp.push(Op::Literal('{' as u32));
                        nguon.seek(here)?;
                        continue;
                    }
                    let (mut min, mut max) = (0u64, MAXREPEAT);
                    if !lo.is_empty() {
                        let v = so_bao_hoa(&lo);
                        if v >= MAXREPEAT as u128 {
                            return Err(LoiRe::Tran("the repetition number is too large".into()));
                        }
                        min = v as u64;
                    }
                    if !hi.is_empty() {
                        let v = so_bao_hoa(&hi);
                        if v >= MAXREPEAT as u128 {
                            return Err(LoiRe::Tran("the repetition number is too large".into()));
                        }
                        max = v as u64;
                        if max < min {
                            return Err(nguon.error("min repeat greater than max repeat", nguon.tell() - here));
                        }
                    }
                    (min, max)
                }
            };
            let lui = nguon.tell() - here + dai(&this);
            let item = match sp.last() {
                None | Some(Op::At(_)) => return Err(nguon.error("nothing to repeat", lui)),
                Some(Op::Lap { .. }) => return Err(nguon.error("multiple repeat", lui)),
                Some(_) => sp.pop().unwrap_or(Op::Any),
            };
            let p = match item {
                Op::Nhom { so: None, them: 0, bo: 0, p } => p,
                khac => vec![khac],
            };
            let kieu = if nguon.khop("?")? {
                KieuLap::Luoi
            } else if nguon.khop("+")? {
                KieuLap::ChiemHuu
            } else {
                KieuLap::Tham
            };
            sp.push(Op::Lap { kieu, min, max, p });
        } else if this == "." {
            sp.push(Op::Any);
        } else if this == "(" {
            let start = nguon.tell() - 1;
            let (mut capture, mut atomic) = (true, false);
            let mut ten: Option<String> = None;
            let (mut them, mut bo) = (0u32, 0u32);
            if nguon.khop("?")? {
                let Some(ch) = nguon.get()? else { return Err(nguon.error("unexpected end of pattern", 0)) };
                if ch == "P" {
                    if nguon.khop("<")? {
                        let t = nguon.getuntil(">", "group name")?;
                        nguon.checkgroupname(&t, 1)?;
                        ten = Some(t);
                    } else if nguon.khop("=")? {
                        let t = nguon.getuntil(")", "group name")?;
                        nguon.checkgroupname(&t, 1)?;
                        let Some(gid) = tt.so_nhom_ten(&t) else {
                            return Err(nguon.error(format!("unknown group name {}", super::repr_str(&t)), dai(&t) + 1));
                        };
                        if !tt.checkgroup(gid as u128) {
                            return Err(nguon.error("cannot refer to an open group", dai(&t) + 1));
                        }
                        tt.checklookbehindgroup(gid as u128, nguon)?;
                        sp.push(Op::GroupRef(gid));
                        continue;
                    } else {
                        let Some(c) = nguon.get()? else { return Err(nguon.error("unexpected end of pattern", 0)) };
                        return Err(nguon.error(format!("unknown extension ?P{c}"), dai(&c) + 2));
                    }
                } else if ch == ":" {
                    capture = false;
                } else if ch == "#" {
                    loop {
                        if nguon.next.is_none() {
                            return Err(nguon.error("missing ), unterminated comment", nguon.tell() - start));
                        }
                        if nguon.get()?.as_deref() == Some(")") {
                            break;
                        }
                    }
                    continue;
                } else if ch == "=" || ch == "!" || ch == "<" {
                    let mut ch = ch;
                    let mut sau = false;
                    let mut lb_cu = None;
                    if ch == "<" {
                        let Some(c) = nguon.get()? else { return Err(nguon.error("unexpected end of pattern", 0)) };
                        if c != "=" && c != "!" {
                            return Err(nguon.error(format!("unknown extension ?<{c}"), dai(&c) + 2));
                        }
                        ch = c;
                        sau = true;
                        lb_cu = Some(tt.lookbehindgroups);
                        if tt.lookbehindgroups.is_none() {
                            tt.lookbehindgroups = Some(tt.groups());
                        }
                    }
                    let p = parse_sub(nguon, tt, verbose, nested + 1)?;
                    if let Some(None) = lb_cu {
                        tt.lookbehindgroups = None;
                    }
                    if !nguon.khop(")")? {
                        return Err(nguon.error("missing ), unterminated subpattern", nguon.tell() - start));
                    }
                    if ch == "=" {
                        sp.push(Op::Assert { sau, p });
                    } else if !p.is_empty() {
                        sp.push(Op::AssertNot { sau, p });
                    } else {
                        sp.push(Op::Failure);
                    }
                    continue;
                } else if ch == "(" {
                    let ten_dk = nguon.getuntil(")", "group name")?;
                    let so: u128 = if !(ten_dk.chars().all(|c| c.is_ascii_digit())) {
                        nguon.checkgroupname(&ten_dk, 1)?;
                        match tt.so_nhom_ten(&ten_dk) {
                            Some(g) => g as u128,
                            None => {
                                return Err(nguon.error(format!("unknown group name {}", super::repr_str(&ten_dk)),
                                                       dai(&ten_dk) + 1));
                            }
                        }
                    } else {
                        let g = so_bao_hoa(&ten_dk);
                        if g == 0 {
                            return Err(nguon.error("bad group number", dai(&ten_dk) + 1));
                        }
                        if g >= MAXGROUPS {
                            return Err(nguon.error(format!("invalid group reference {g}"), dai(&ten_dk) + 1));
                        }
                        if !tt.grouprefpos.iter().any(|(x, _)| *x == g) {
                            tt.grouprefpos.push((g, nguon.tell() - dai(&ten_dk) - 1));
                        }
                        g
                    };
                    tt.checklookbehindgroup(so, nguon)?;
                    let co = parse(nguon, tt, verbose, nested + 1, false)?;
                    let khong = if nguon.khop("|")? {
                        let k = parse(nguon, tt, verbose, nested + 1, false)?;
                        if nguon.la("|") {
                            return Err(nguon.error("conditional backref with more than two branches", 0));
                        }
                        Some(k)
                    } else {
                        None
                    };
                    if !nguon.khop(")")? {
                        return Err(nguon.error("missing ), unterminated subpattern", nguon.tell() - start));
                    }
                    sp.push(Op::GroupRefExists { so: so as usize, co, khong });
                    continue;
                } else if ch == ">" {
                    capture = false;
                    atomic = true;
                } else if mot_trong(&ch, "iLmsxau") || ch == "-" {
                    match parse_flags(nguon, tt, ch)? {
                        None => {
                            if !first || !sp.is_empty() {
                                return Err(nguon.error("global flags not at the start of the expression",
                                                       nguon.tell() - start));
                            }
                            verbose = tt.flags & VERBOSE != 0;
                            continue;
                        }
                        Some((a, d)) => {
                            them = a;
                            bo = d;
                            capture = false;
                        }
                    }
                } else {
                    return Err(nguon.error(format!("unknown extension ?{ch}"), dai(&ch) + 1));
                }
            }

            let nhom = if capture {
                match tt.opengroup(ten.as_deref()) {
                    Ok(g) => Some(g),
                    Err(m) => return Err(nguon.error(m, ten.as_deref().map_or(0, dai) + 1)),
                }
            } else {
                None
            };
            let sub_verbose = (verbose || them & VERBOSE != 0) && bo & VERBOSE == 0;
            let p = parse_sub(nguon, tt, sub_verbose, nested + 1)?;
            if !nguon.khop(")")? {
                return Err(nguon.error("missing ), unterminated subpattern", nguon.tell() - start));
            }
            if let Some(g) = nhom {
                tt.closegroup(g, &p);
            }
            if atomic {
                sp.push(Op::NguyenTu(p));
            } else {
                sp.push(Op::Nhom { so: nhom, them, bo, p });
            }
        } else if this == "^" {
            sp.push(Op::At(At::Beginning));
        } else if this == "$" {
            sp.push(Op::At(At::End));
        }
    }

    // gỡ nhóm không bắt, không cờ
    let mut ra = Vec::with_capacity(sp.len());
    for op in sp {
        match op {
            Op::Nhom { so: None, them: 0, bo: 0, p } => ra.extend(p),
            khac => ra.push(khac),
        }
    }
    Ok(ra)
}

/// Tập ký tự sau `[`.
fn tap_ky_tu(nguon: &mut Nguon) -> Result<Op, LoiRe> {
    let here = nguon.tell() - 1;
    let mut tap: Vec<Muc> = Vec::new();
    let muc = |m: Ma| -> Muc {
        match m {
            Ma::In(l) => Muc::Category(l),
            Ma::Op(Op::Literal(c)) => Muc::Literal(c),
            _ => Muc::Negate, // không tới được: class_escape chỉ trả Literal / In
        }
    };
    let negate = nguon.khop("^")?;
    loop {
        let Some(this) = nguon.get()? else {
            return Err(nguon.error("unterminated character set", nguon.tell() - here));
        };
        if this == "]" && !tap.is_empty() {
            break;
        }
        let code1 = if this.starts_with('\\') { class_escape(nguon, this.clone())? } else { Ma::Op(Op::Literal(ky(&this))) };
        if nguon.khop("-")? {
            let Some(that) = nguon.get()? else {
                return Err(nguon.error("unterminated character set", nguon.tell() - here));
            };
            if that == "]" {
                tap.push(muc(code1));
                tap.push(Muc::Literal('-' as u32));
                break;
            }
            let code2 = if that.starts_with('\\') { class_escape(nguon, that.clone())? } else { Ma::Op(Op::Literal(ky(&that))) };
            let sai = || nguon.error(format!("bad character range {this}-{that}"), dai(&this) + 1 + dai(&that));
            let (Some(lo), Some(hi)) = (ma_literal(&code1), ma_literal(&code2)) else { return Err(sai()) };
            if hi < lo {
                return Err(sai());
            }
            tap.push(Muc::Range(lo, hi));
        } else {
            tap.push(muc(code1));
        }
    }
    // _uniq
    let mut uniq: Vec<Muc> = Vec::with_capacity(tap.len());
    for m in tap {
        if !uniq.contains(&m) {
            uniq.push(m);
        }
    }
    if uniq.len() == 1
        && let Muc::Literal(c) = uniq[0]
    {
        return Ok(if negate { Op::NotLiteral(c) } else { Op::Literal(c) });
    }
    if negate {
        uniq.insert(0, Muc::Negate);
    }
    Ok(Op::In(uniq))
}

fn flag(c: &str) -> u32 {
    match c {
        "i" => IGNORECASE,
        "L" => LOCALE,
        "m" => MULTILINE,
        "s" => DOTALL,
        "x" => VERBOSE,
        "a" => ASCII,
        "u" => UNICODE,
        _ => 0,
    }
}

fn la_flag(c: &str) -> bool {
    mot_trong(c, "iLmsxau")
}

fn la_chu(c: &str) -> bool {
    !c.is_empty() && c.chars().all(super::isalpha)
}

/// `_parse_flags`: None = cờ toàn cục `(?…)`; Some((thêm, bỏ)) = `(?…:…)`.
fn parse_flags(nguon: &mut Nguon, tt: &mut TrangThai, mut ch: String) -> Result<Option<(u32, u32)>, LoiRe> {
    let (mut them, mut bo) = (0u32, 0u32);
    if ch != "-" {
        loop {
            let f = flag(&ch);
            if ch == "L" {
                return Err(nguon.error("bad inline flags: cannot use 'L' flag with a str pattern", 0));
            }
            them |= f;
            if f & TYPE_FLAGS != 0 && them & TYPE_FLAGS != f {
                return Err(nguon.error("bad inline flags: flags 'a', 'u' and 'L' are incompatible", 0));
            }
            let Some(c) = nguon.get()? else { return Err(nguon.error("missing -, : or )", 0)) };
            ch = c;
            if mot_trong(&ch, ")-:") {
                break;
            }
            if !la_flag(&ch) {
                let msg = if la_chu(&ch) { "unknown flag" } else { "missing -, : or )" };
                return Err(nguon.error(msg, dai(&ch)));
            }
        }
    }
    if ch == ")" {
        tt.flags |= them;
        return Ok(None);
    }
    if ch == "-" {
        let Some(c) = nguon.get()? else { return Err(nguon.error("missing flag", 0)) };
        ch = c;
        if !la_flag(&ch) {
            let msg = if la_chu(&ch) { "unknown flag" } else { "missing flag" };
            return Err(nguon.error(msg, dai(&ch)));
        }
        loop {
            let f = flag(&ch);
            if f & TYPE_FLAGS != 0 {
                return Err(nguon.error("bad inline flags: cannot turn off flags 'a', 'u' and 'L'", 0));
            }
            bo |= f;
            let Some(c) = nguon.get()? else { return Err(nguon.error("missing :", 0)) };
            ch = c;
            if ch == ":" {
                break;
            }
            if !la_flag(&ch) {
                let msg = if la_chu(&ch) { "unknown flag" } else { "missing :" };
                return Err(nguon.error(msg, dai(&ch)));
            }
        }
    }
    if them & bo != 0 {
        return Err(nguon.error("bad inline flags: flag turned on and off", 1));
    }
    Ok(Some((them, bo)))
}

/// Kiểm lookbehind như `_compiler._compile` (đi cây theo thứ tự biên dịch).
fn kiem_lookbehind(p: &[Op], nhom: &[Option<(u128, u128)>]) -> Result<(), LoiRe> {
    for op in p {
        match op {
            Op::Assert { sau, p } | Op::AssertNot { sau, p } => {
                if *sau {
                    let (lo, hi) = rong(p, nhom);
                    if lo > MAXCODE {
                        return Err(LoiRe::Re { msg: "looks too much behind".into(), pos: None });
                    }
                    if lo != hi {
                        return Err(LoiRe::Re { msg: "look-behind requires fixed-width pattern".into(), pos: None });
                    }
                }
                kiem_lookbehind(p, nhom)?;
            }
            Op::Branch(nh) => {
                for x in nh {
                    kiem_lookbehind(x, nhom)?;
                }
            }
            Op::Nhom { p, .. } | Op::NguyenTu(p) | Op::Lap { p, .. } => kiem_lookbehind(p, nhom)?,
            Op::GroupRefExists { co, khong, .. } => {
                kiem_lookbehind(co, nhom)?;
                if let Some(k) = khong {
                    kiem_lookbehind(k, nhom)?;
                }
            }
            _ => {}
        }
    }
    Ok(())
}

/// `re.compile(mau)` (cờ 0, mẫu str): cây cú pháp hoặc lỗi y như Python.
pub fn bien_dich(mau: &str) -> Result<Mau, LoiRe> {
    let mut nguon = Nguon::moi(mau)?;
    let mut tt = TrangThai { flags: 0, ten: Vec::new(), rong: vec![None], lookbehindgroups: None, grouprefpos: Vec::new() };
    let cay = parse_sub(&mut nguon, &mut tt, false, 0)?;
    // fix_flags (mẫu str)
    if tt.flags & ASCII == 0 {
        tt.flags |= UNICODE;
    } else if tt.flags & UNICODE != 0 {
        return Err(LoiRe::GiaTri("ASCII and UNICODE flags are incompatible".into()));
    }
    if nguon.next.is_some() {
        return Err(nguon.error("unbalanced parenthesis", 0));
    }
    for (g, vi_tri) in &tt.grouprefpos {
        if *g >= tt.groups() as u128 {
            return Err(LoiRe::Re { msg: format!("invalid group reference {g}"), pos: Some(*vi_tri) });
        }
    }
    kiem_lookbehind(&cay, &tt.rong)?;
    Ok(Mau { cay, co: tt.flags, so_nhom: tt.groups(), ten_nhom: tt.ten })
}
