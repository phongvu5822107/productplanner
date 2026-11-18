//! If/Else compatibility with FlowDeck's structured rules and legacy migration.
use serde_json::{Map, Value, json};

#[derive(Debug)]
pub struct KetQuaDK {
    pub ket_qua: bool,
    pub tom_tat: String,
    pub warning: Option<String>,
}

fn js_string(v: &Value) -> String {
    match v {
        Value::Null => String::new(),
        Value::String(s) => s.clone(),
        Value::Bool(b) => b.to_string(),
        Value::Number(n) => {
            if let Some(i) = n.as_i64() {
                i.to_string()
            } else if let Some(i) = n.as_u64() {
                i.to_string()
            } else {
                let n = n.as_f64().unwrap_or_default();
                if n == 0. { "0".into() } else { n.to_string() }
            }
        }
        Value::Array(a) => a.iter().map(js_string).collect::<Vec<_>>().join(","),
        Value::Object(_) => "[object Object]".into(),
    }
}

fn js_space(c: char) -> bool {
    matches!(
        c,
        '\t' | '\n' | '\x0b' | '\x0c' | '\r' | ' ' | '\u{a0}' | '\u{1680}' | '\u{2000}'
            ..='\u{200a}'
                | '\u{2028}'
                | '\u{2029}'
                | '\u{202f}'
                | '\u{205f}'
                | '\u{3000}'
                | '\u{feff}'
    )
}

fn trim(s: &str) -> &str {
    s.trim_matches(js_space)
}

/// Restricted numeric grammar used by FlowDeck. It never evaluates program code.
pub fn to_number(value: &Value) -> Option<f64> {
    let s = js_string(value);
    let s = trim(&s);
    if s.is_empty() || s.encode_utf16().count() > 200 {
        return None;
    }
    let plain = s.strip_prefix('-').unwrap_or(s);
    let mut parts = plain.split('.');
    let whole = parts.next().unwrap_or("");
    let fraction = parts.next();
    if !whole.is_empty()
        && whole.bytes().all(|c| c.is_ascii_digit())
        && fraction.is_none_or(|f| !f.is_empty() && f.bytes().all(|c| c.is_ascii_digit()))
        && parts.next().is_none()
    {
        return s.parse::<f64>().ok().filter(|v| v.is_finite());
    }
    if !s
        .chars()
        .all(|c| c.is_ascii_digit() || js_space(c) || "+-*/().".contains(c))
        || s.contains("++")
        || s.contains("--")
    {
        return None;
    }
    let mut parser = Arithmetic {
        chars: s.chars().filter(|c| !js_space(*c)).collect(),
        at: 0,
    };
    // Spaces separate numeric tokens in JS: they cannot turn `1 2` into `12`.
    let mut previous = None;
    let mut separated = false;
    for c in s.chars() {
        if js_space(c) {
            separated = true;
            continue;
        }
        if separated
            && previous.is_some_and(|p: char| p.is_ascii_digit() || p == '.')
            && (c.is_ascii_digit() || c == '.')
        {
            return None;
        }
        previous = Some(c);
        separated = false;
    }
    let n = parser.sum()?;
    (parser.at == parser.chars.len() && n.is_finite()).then_some(n)
}

struct Arithmetic {
    chars: Vec<char>,
    at: usize,
}
impl Arithmetic {
    fn take(&mut self, c: char) -> bool {
        if self.chars.get(self.at) == Some(&c) {
            self.at += 1;
            true
        } else {
            false
        }
    }
    fn sum(&mut self) -> Option<f64> {
        let mut n = self.product()?;
        loop {
            if self.take('+') {
                n += self.product()?;
            } else if self.take('-') {
                n -= self.product()?;
            } else {
                return Some(n);
            }
        }
    }
    fn product(&mut self) -> Option<f64> {
        let mut n = self.unary()?;
        loop {
            if self.take('*') {
                n *= self.unary()?;
            } else if self.take('/') {
                n /= self.unary()?;
            } else {
                return Some(n);
            }
        }
    }
    fn unary(&mut self) -> Option<f64> {
        if self.take('+') {
            return self.unary();
        }
        if self.take('-') {
            return Some(-self.unary()?);
        }
        if self.take('(') {
            let n = self.sum()?;
            return self.take(')').then_some(n);
        }
        let start = self.at;
        while self.chars.get(self.at).is_some_and(|c| c.is_ascii_digit()) {
            self.at += 1;
        }
        let integer_end = self.at;
        if self.take('.') {
            while self.chars.get(self.at).is_some_and(|c| c.is_ascii_digit()) {
                self.at += 1;
            }
        }
        if start == self.at {
            return None;
        }
        // JS's strict expression evaluation rejects legacy octal/leading-zero literals.
        if integer_end - start > 1 && self.chars[start] == '0' {
            return None;
        }
        self.chars[start..self.at]
            .iter()
            .collect::<String>()
            .parse()
            .ok()
    }
}

fn op_label(op: &str) -> &str {
    match op {
        "contains" => "có chứa",
        "not_contains" => "không chứa",
        "equals" => "bằng đúng",
        "not_equals" => "khác",
        "starts_with" => "bắt đầu bằng",
        "ends_with" => "kết thúc bằng",
        "regex" => "khớp regex",
        "is_empty" => "rỗng",
        "is_not_empty" => "không rỗng",
        "gt" => "lớn hơn",
        "gte" => "lớn hơn hoặc bằng",
        "lt" => "nhỏ hơn",
        "lte" => "nhỏ hơn hoặc bằng",
        _ => op,
    }
}

fn shorten(s: &str, max: usize) -> String {
    let s = s.replace("\r\n", "⏎").replace('\n', "⏎");
    let utf16 = s.encode_utf16().collect::<Vec<_>>();
    if utf16.len() > max {
        format!("{}…", String::from_utf16_lossy(&utf16[..max]))
    } else {
        s
    }
}

fn summary(left: &str, op: &str, right: &str, result: bool) -> String {
    let b = if matches!(op, "is_empty" | "is_not_empty") {
        String::new()
    } else {
        format!(" \"{}\"", shorten(right, 30))
    };
    format!(
        "◆ Điều kiện: \"{}\" {}{} → {}",
        shorten(left, 60),
        op_label(op),
        b,
        if result { "TRUE" } else { "FALSE" }
    )
}

/// JS regular expressions use ASCII digit/word classes even for Unicode strings.
fn regex_pattern(s: &str) -> String {
    let mut out = String::new();
    let mut chars = s.chars();
    while let Some(c) = chars.next() {
        if c != '\\' {
            out.push(c);
            continue;
        }
        match chars.next() {
            Some('d') => out.push_str("[0-9]"),
            Some('D') => out.push_str("[^0-9]"),
            Some('w') => out.push_str("[A-Za-z0-9_]"),
            Some('W') => out.push_str("[^A-Za-z0-9_]"),
            Some(c) => {
                out.push('\\');
                out.push(c);
            }
            None => out.push('\\'),
        }
    }
    out
}

fn match_one(a: &str, b: &str, op: &str, case_sensitive: bool) -> Option<bool> {
    if matches!(op, "gt" | "gte" | "lt" | "lte") {
        let x = to_number(&json!(a))?;
        let y = to_number(&json!(b))?;
        return Some(match op {
            "gt" => x > y,
            "gte" => x >= y,
            "lt" => x < y,
            _ => x <= y,
        });
    }
    if op == "regex" {
        return fancy_regex::RegexBuilder::new(&regex_pattern(b))
            .case_insensitive(!case_sensitive)
            .build()
            .ok()?
            .is_match(a)
            .ok();
    }
    if op == "equals"
        && let (Some(x), Some(y)) = (to_number(&json!(a)), to_number(&json!(b)))
    {
        return Some(x == y);
    }
    let (a, b) = if case_sensitive {
        (a.to_string(), b.to_string())
    } else {
        (a.to_lowercase(), b.to_lowercase())
    };
    match op {
        "equals" => Some(a == b),
        "contains" => Some(a.contains(&b)),
        "starts_with" => Some(a.starts_with(&b)),
        "ends_with" => Some(a.ends_with(&b)),
        _ => None,
    }
}

pub fn eval_config(cfg: &Map<String, Value>) -> KetQuaDK {
    let op = cfg
        .get("op")
        .filter(|v| truthy(v))
        .map(js_string)
        .unwrap_or_default();
    let left = cfg.get("left").map(js_string).unwrap_or_default();
    let right = cfg.get("right").map(js_string).unwrap_or_default();
    let case_sensitive = cfg.get("caseSensitive") == Some(&Value::Bool(true));
    let mut warning = None;
    let result = if matches!(op.as_str(), "is_empty" | "is_not_empty") {
        let empty = trim(&left).is_empty();
        if op == "is_empty" { empty } else { !empty }
    } else {
        let positive = match op.as_str() {
            "not_contains" => "contains",
            "not_equals" => "equals",
            _ => &op,
        };
        if !matches!(
            positive,
            "contains"
                | "equals"
                | "starts_with"
                | "ends_with"
                | "regex"
                | "gt"
                | "gte"
                | "lt"
                | "lte"
        ) {
            warning = Some(format!("Phép so sánh không hợp lệ: \"{op}\"."));
            false
        } else {
            let mut any = false;
            let mut undecidable = 0;
            let mut count = 0;
            for line in left.split('\n') {
                count += 1;
                match match_one(trim(line), &right, positive, case_sensitive) {
                    Some(true) => {
                        any = true;
                        break;
                    }
                    None => undecidable += 1,
                    _ => {}
                }
            }
            if !any && undecidable == count {
                if matches!(positive, "gt" | "gte" | "lt" | "lte") {
                    warning = Some(if to_number(&json!(right)).is_none() {
                        format!(
                            "Không so sánh được kiểu số: \"{}\" không phải số.",
                            shorten(&right, 30)
                        )
                    } else {
                        "Không so sánh được kiểu số: giá trị bên trái không phải số.".into()
                    });
                } else if positive == "regex" {
                    warning = Some(format!(
                        "Mẫu regex không hợp lệ: \"{}\".",
                        shorten(&right, 30)
                    ));
                }
            }
            if matches!(op.as_str(), "not_contains" | "not_equals") {
                !any
            } else {
                any
            }
        }
    };
    KetQuaDK {
        ket_qua: result,
        tom_tat: summary(&left, &op, &right, result),
        warning,
    }
}

fn truthy(v: &Value) -> bool {
    match v {
        Value::Null => false,
        Value::Bool(b) => *b,
        Value::String(s) => !s.is_empty(),
        Value::Number(n) => n.as_f64().is_some_and(|n| n != 0.),
        _ => true,
    }
}

fn unquote(s: &str) -> &str {
    for quote in ['"', '\''] {
        if let Some(s) = s.strip_prefix(quote).and_then(|s| s.strip_suffix(quote)) {
            return s;
        }
    }
    s
}

pub fn migrate_expression(expr: &str) -> Option<Map<String, Value>> {
    let s = trim(expr);
    if s.is_empty() || s.contains("&&") || s.contains("||") {
        return None;
    }
    if let Some(body) = s.strip_suffix(')')
        && let Some(at) = body.find(".includes(")
        && at > 0
    {
        let right = &body[at + 10..];
        if !right.is_empty() {
            return json!({"left":trim(&body[..at]),"op":"contains","right":unquote(trim(right)),"caseSensitive":false}).as_object().cloned();
        }
    }
    for (sym, op) in [
        ("==", "equals"),
        ("!=", "not_equals"),
        (">=", "gte"),
        ("<=", "lte"),
        (">", "gt"),
        ("<", "lt"),
    ] {
        if let Some(at) = s.find(sym)
            && at > 0
        {
            let left = trim(&s[..at]);
            let right = unquote(trim(&s[at + sym.len()..]));
            if left.is_empty() || right.is_empty() {
                return None;
            }
            return json!({"left":left,"op":op,"right":right,"caseSensitive":false})
                .as_object()
                .cloned();
        }
    }
    None
}

pub fn eval_node(cfg: &Map<String, Value>) -> Result<KetQuaDK, String> {
    if cfg.get("op").is_some_and(truthy) {
        return Ok(eval_config(cfg));
    }
    let expr = cfg
        .get("expression")
        .filter(|v| truthy(v))
        .map(js_string)
        .unwrap_or_default();
    let migrated = migrate_expression(&expr)
        .ok_or("Điều kiện dạng cũ không còn hỗ trợ. Mở node để đặt lại.")?;
    let mut result = eval_config(&migrated);
    result.tom_tat = format!(
        "◆ Điều kiện \"{expr}\" → {}",
        if result.ket_qua { "TRUE" } else { "FALSE" }
    );
    Ok(result)
}
