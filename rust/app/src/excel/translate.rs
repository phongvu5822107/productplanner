//! Dịch công thức khi chép sang ô khác — port 1-1 `openpyxl.formula.tokenizer` +
//! `openpyxl.formula.translate` (3.1.5). `app/dat_hang/xuat.py` chép công thức dòng
//! dữ liệu đầu xuống từng dòng và dời công thức định dạng có điều kiện bằng đúng
//! `Translator(...).translate_formula(...)`, nên bản Rust phải ra CÙNG chữ — kể cả
//! các tật của openpyxl: dãy khoảng trắng gộp còn một ký tự, tên vùng có tên sheet
//! bị mất phần "Sheet!" khi không phải tham chiếu ô.
use std::sync::LazyLock;

use regex::Regex;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Kieu {
    Literal,
    Operand,
    Func,
    Array,
    Paren,
    Sep,
    OpPre,
    OpIn,
    OpPost,
    WSpace,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Phu {
    Khong,
    Text,
    Number,
    Logical,
    Error,
    Range,
    Open,
    Close,
    Arg,
    Row,
}

#[derive(Clone, Debug, PartialEq)]
pub struct Token {
    pub value: String,
    pub kieu: Kieu,
    pub phu: Phu,
}

impl Token {
    fn moi(value: impl Into<String>, kieu: Kieu) -> Token {
        Token { value: value.into(), kieu, phu: Phu::Khong }
    }

    /// `Token.make_operand`.
    fn operand(value: String) -> Token {
        let phu = if value.starts_with('"') {
            Phu::Text
        } else if value.starts_with('#') {
            Phu::Error
        } else if value == "TRUE" || value == "FALSE" {
            Phu::Logical
        } else if py_float_ok(&value) {
            Phu::Number
        } else {
            Phu::Range
        };
        Token { value, kieu: Kieu::Operand, phu }
    }

    /// `Token.make_subexp` (so khớp "value in '{}'" của Python là so chuỗi con).
    fn subexp(value: String, func: bool) -> Token {
        let kieu = if func {
            Kieu::Func
        } else if "{}".contains(value.as_str()) {
            Kieu::Array
        } else if "()".contains(value.as_str()) {
            Kieu::Paren
        } else {
            Kieu::Func
        };
        let phu = if ")}".contains(value.as_str()) { Phu::Close } else { Phu::Open };
        Token { value, kieu, phu }
    }

    fn closer(&self) -> Token {
        let v = if self.kieu == Kieu::Array { "}" } else { ")" };
        Token::subexp(v.to_string(), self.kieu == Kieu::Func)
    }

    fn separator(v: char) -> Token {
        Token { value: v.to_string(), kieu: Kieu::Sep, phu: if v == ',' { Phu::Arg } else { Phu::Row } }
    }
}

/// `float(value)` của Python có nhận chuỗi này không (khoảng trắng hai đầu, dấu,
/// gạch dưới giữa chữ số, inf/infinity/nan).
fn py_float_ok(s: &str) -> bool {
    let t = crate::py::strip(s).to_ascii_lowercase();
    let t = t.strip_prefix(['+', '-']).unwrap_or(&t);
    if matches!(t, "inf" | "infinity" | "nan") {
        return true;
    }
    static RE: LazyLock<Regex> = LazyLock::new(|| {
        let so = r"[0-9](?:_?[0-9])*";
        Regex::new(&format!(r"^(?:{so}(?:\.(?:{so})?)?|\.{so})(?:e[+-]?{so})?$")).unwrap()
    });
    RE.is_match(t)
}

const TOKEN_ENDERS: &str = ",;}) +-*/^&=><%";
const ERROR_CODES: [&str; 8] = ["#NULL!", "#DIV/0!", "#VALUE!", "#REF!", "#NAME?", "#NUM!", "#N/A", "#GETTING_DATA"];

struct Tokenizer {
    f: Vec<char>,
    items: Vec<Token>,
    stack: Vec<Token>,
    offset: usize,
    token: Vec<char>,
}

impl Tokenizer {
    fn loi(&self, msg: impl Into<String>) -> String {
        msg.into()
    }

    fn formula(&self) -> String {
        self.f.iter().collect()
    }

    fn assert_empty_token(&self, can_follow: &[char]) -> Result<(), String> {
        match self.token.last() {
            Some(c) if !can_follow.contains(c) => Err(self.loi(format!(
                "Unexpected character at position {} in '{}'", self.offset, self.formula()))),
            _ => Ok(()),
        }
    }

    fn save_token(&mut self) {
        if !self.token.is_empty() {
            let v: String = self.token.drain(..).collect();
            self.items.push(Token::operand(v));
        }
    }

    fn check_scientific_notation(&mut self) -> bool {
        static SN_RE: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"^[1-9](\.[0-9]+)?[Ee]$").unwrap());
        let c = self.f[self.offset];
        if (c == '+' || c == '-') && !self.token.is_empty() {
            let t: String = self.token.iter().collect();
            if SN_RE.is_match(&t) {
                self.token.push(c);
                self.offset += 1;
                return true;
            }
        }
        false
    }

    fn parse_string(&mut self) -> Result<usize, String> {
        self.assert_empty_token(&[':'])?;
        let q = self.f[self.offset];
        // "(?:[^"]*"")*[^"]*"(?!")": cặp dấu nháy kép là nháy thường.
        let mut j = self.offset + 1;
        let ket = loop {
            match self.f[j..].iter().position(|&c| c == q) {
                None => {
                    let loai = if q == '"' { "string" } else { "link" };
                    return Err(self.loi(format!("Reached end of formula while parsing {loai} in {}", self.formula())));
                }
                Some(k) => {
                    let vt = j + k;
                    if self.f.get(vt + 1) == Some(&q) {
                        j = vt + 2;
                    } else {
                        break vt;
                    }
                }
            }
        };
        let m: String = self.f[self.offset..=ket].iter().collect();
        let n = ket + 1 - self.offset;
        if q == '"' {
            self.items.push(Token::operand(m));
        } else {
            self.token.extend(m.chars());
        }
        Ok(n)
    }

    fn parse_brackets(&mut self) -> Result<usize, String> {
        let mut dem: i64 = 0;
        for (i, &c) in self.f[self.offset..].iter().enumerate() {
            match c {
                '[' => dem += 1,
                ']' => dem -= 1,
                _ => continue,
            }
            if dem == 0 {
                self.token.extend(self.f[self.offset..self.offset + i + 1].iter());
                return Ok(i + 1);
            }
        }
        Err(self.loi(format!("Encountered unmatched '[' in {}", self.formula())))
    }

    fn parse_error(&mut self) -> Result<usize, String> {
        self.assert_empty_token(&['!'])?;
        let sub: String = self.f[self.offset..].iter().collect();
        for err in ERROR_CODES {
            if sub.starts_with(err) {
                let v: String = self.token.drain(..).collect::<String>() + err;
                self.items.push(Token::operand(v));
                return Ok(err.chars().count());
            }
        }
        Err(self.loi(format!("Invalid error code at position {} in '{}'", self.offset, self.formula())))
    }

    fn parse_whitespace(&mut self) -> usize {
        self.items.push(Token::moi(self.f[self.offset].to_string(), Kieu::WSpace));
        self.f[self.offset..].iter().take_while(|c| **c == ' ' || **c == '\n').count()
    }

    fn parse_operator(&mut self) -> usize {
        let hai: String = self.f[self.offset..(self.offset + 2).min(self.f.len())].iter().collect();
        if matches!(hai.as_str(), ">=" | "<=" | "<>") {
            self.items.push(Token::moi(hai, Kieu::OpIn));
            return 2;
        }
        let c = self.f[self.offset];
        let t = if c == '%' {
            Token::moi("%", Kieu::OpPost)
        } else if "*/^&=><".contains(c) {
            Token::moi(c.to_string(), Kieu::OpIn)
        } else if self.items.is_empty() {
            Token::moi(c.to_string(), Kieu::OpPre)
        } else {
            let prev = self.items.iter().rev().find(|i| i.kieu != Kieu::WSpace);
            let infix = prev.is_some_and(|p| p.phu == Phu::Close || p.kieu == Kieu::OpPost || p.kieu == Kieu::Operand);
            Token::moi(c.to_string(), if infix { Kieu::OpIn } else { Kieu::OpPre })
        };
        self.items.push(t);
        1
    }

    fn parse_opener(&mut self) -> Result<usize, String> {
        let c = self.f[self.offset];
        let t = if c == '{' {
            self.assert_empty_token(&[])?;
            Token::subexp("{".into(), false)
        } else if !self.token.is_empty() {
            let v: String = self.token.drain(..).collect::<String>() + "(";
            Token::subexp(v, false)
        } else {
            Token::subexp("(".into(), false)
        };
        self.items.push(t.clone());
        self.stack.push(t);
        Ok(1)
    }

    fn parse_closer(&mut self) -> Result<usize, String> {
        let t = self.stack.pop().ok_or_else(|| self.loi("pop from empty list"))?.closer();
        if t.value != self.f[self.offset].to_string() {
            return Err(self.loi(format!("Mismatched ( and {{ pair in '{}'", self.formula())));
        }
        self.items.push(t);
        Ok(1)
    }

    fn parse_separator(&mut self) -> usize {
        let c = self.f[self.offset];
        let t = if c == ';' {
            Token::separator(';')
        } else {
            match self.stack.last() {
                None => Token::moi(",", Kieu::OpIn),
                Some(top) if top.kieu == Kieu::Paren => Token::moi(",", Kieu::OpIn),
                Some(_) => Token::separator(','),
            }
        };
        self.items.push(t);
        1
    }

    fn parse(&mut self) -> Result<(), String> {
        if self.f.is_empty() {
            return Ok(());
        }
        if self.f[0] == '=' {
            self.offset = 1;
        } else {
            self.items.push(Token::moi(self.formula(), Kieu::Literal));
            return Ok(());
        }
        while self.offset < self.f.len() {
            if self.check_scientific_notation() {
                continue;
            }
            let c = self.f[self.offset];
            if TOKEN_ENDERS.contains(c) {
                self.save_token();
            }
            let n = match c {
                '"' | '\'' => self.parse_string()?,
                '[' => self.parse_brackets()?,
                '#' => self.parse_error()?,
                ' ' | '\n' => self.parse_whitespace(),
                '+' | '-' | '*' | '/' | '^' | '&' | '=' | '>' | '<' | '%' => self.parse_operator(),
                '{' | '(' => self.parse_opener()?,
                ')' | '}' => self.parse_closer()?,
                ';' | ',' => self.parse_separator(),
                _ => {
                    self.token.push(c);
                    1
                }
            };
            self.offset += n;
        }
        self.save_token();
        Ok(())
    }
}

/// `Tokenizer(formula).items`.
pub fn tokenize(formula: &str) -> Result<Vec<Token>, String> {
    let mut t = Tokenizer { f: formula.chars().collect(), items: Vec::new(), stack: Vec::new(), offset: 0, token: Vec::new() };
    t.parse()?;
    Ok(t.items)
}

fn column_index_from_string(col: &str) -> Result<i64, String> {
    let loi = || format!("'{col}' is not a valid column name. Column names are from A to ZZZ");
    if col.chars().count() > 3 {
        return Err(loi());
    }
    let mut idx = 0i64;
    for (ch, mu) in col.to_uppercase().chars().rev().zip([1i64, 26, 676]) {
        if !ch.is_ascii_uppercase() {
            return Err(loi());
        }
        idx += (ch as i64 - 64) * mu;
    }
    if !(0 < idx && idx < 18279) {
        return Err(loi());
    }
    Ok(idx)
}

/// `get_column_letter`.
pub fn get_column_letter(idx: i64) -> Result<String, String> {
    if !(1..=18278).contains(&idx) {
        return Err(format!("Invalid column index {idx}"));
    }
    let mut n = idx;
    let mut s = Vec::new();
    while n > 0 {
        let (q, r) = ((n - 1) / 26, (n - 1) % 26);
        s.push((b'A' + r as u8) as char);
        n = q;
    }
    Ok(s.into_iter().rev().collect())
}

/// `coordinate_to_tuple`: (hàng, cột).
pub fn coordinate_to_tuple(c: &str) -> Result<(i64, i64), String> {
    let ky: Vec<char> = c.chars().collect();
    let mut i = ky.iter().position(|c| c.is_ascii_digit()).unwrap_or(ky.len().saturating_sub(1));
    if ky.is_empty() {
        i = 0;
    }
    let col: String = ky[..i].iter().collect();
    let row: String = ky[i..].iter().collect();
    let r = row.trim().parse::<i64>().map_err(|_| format!("invalid literal for int() with base 10: '{row}'"))?;
    Ok((r, column_index_from_string(&col)?))
}

static ROW_RANGE_RE: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"^(\$?[1-9][0-9]{0,6}):(\$?[1-9][0-9]{0,6})$").unwrap());
static COL_RANGE_RE: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"^(\$?[A-Za-z]{1,3}):(\$?[A-Za-z]{1,3})$").unwrap());
static CELL_REF_RE: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"^(\$?[A-Za-z]{1,3})(\$?[1-9][0-9]{0,6})$").unwrap());

fn translate_row(r: &str, rdelta: i64) -> Result<String, String> {
    if r.starts_with('$') {
        return Ok(r.to_string());
    }
    let moi = r.parse::<i64>().map_err(|e| e.to_string())? + rdelta;
    if moi <= 0 {
        return Err("Formula out of range".into());
    }
    Ok(moi.to_string())
}

fn translate_col(c: &str, cdelta: i64) -> Result<String, String> {
    if c.starts_with('$') {
        return Ok(c.to_string());
    }
    column_index_from_string(c)
        .and_then(|i| get_column_letter(i + cdelta))
        .map_err(|_| "Formula out of range".to_string())
}

/// `Translator.translate_range`.
fn translate_range(range_str: &str, rdelta: i64, cdelta: i64) -> Result<String, String> {
    let (ws_part, range_str) = match range_str.rsplit_once('!') {
        Some((sheet, r)) => (format!("{sheet}!"), r),
        None => (String::new(), range_str),
    };
    if let Some(m) = ROW_RANGE_RE.captures(range_str) {
        return Ok(format!("{ws_part}{}:{}", translate_row(&m[1], rdelta)?, translate_row(&m[2], rdelta)?));
    }
    if let Some(m) = COL_RANGE_RE.captures(range_str) {
        return Ok(format!("{ws_part}{}:{}", translate_col(&m[1], cdelta)?, translate_col(&m[2], cdelta)?));
    }
    if range_str.contains(':') {
        let phan: Result<Vec<String>, String> =
            range_str.split(':').map(|p| translate_range(p, rdelta, cdelta)).collect();
        return Ok(format!("{ws_part}{}", phan?.join(":")));
    }
    match CELL_REF_RE.captures(range_str) {
        // Tên vùng: openpyxl trả range_str — bỏ mất phần "Sheet!".
        None => Ok(range_str.to_string()),
        Some(m) => Ok(format!("{ws_part}{}{}", translate_col(&m[1], cdelta)?, translate_row(&m[2], rdelta)?)),
    }
}

/// `Translator(formula, origin).translate_formula(dest)`.
pub fn translate_formula(formula: &str, origin: &str, dest: &str) -> Result<String, String> {
    let (r0, c0) = coordinate_to_tuple(origin)?;
    let tokens = tokenize(formula)?;
    let Some(dau) = tokens.first() else { return Ok(String::new()) };
    if dau.kieu == Kieu::Literal {
        return Ok(dau.value.clone());
    }
    let (r1, c1) = coordinate_to_tuple(dest)?;
    let (rd, cd) = (r1 - r0, c1 - c0);
    let mut ra = String::from("=");
    for t in &tokens {
        if t.kieu == Kieu::Operand && t.phu == Phu::Range {
            ra.push_str(&translate_range(&t.value, rd, cd)?);
        } else {
            ra.push_str(&t.value);
        }
    }
    Ok(ra)
}
