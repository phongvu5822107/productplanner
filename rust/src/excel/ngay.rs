//! Ngày giờ kiểu openpyxl: `styles/numbers.py` (định dạng nào là ngày / khoảng thời
//! gian), `utils/datetime.py` (`from_excel`, `from_ISO8601`) và cách `datetime.timedelta`
//! của Python làm tròn micro giây — port từng phép tính để cùng kết quả từng bit.
use std::sync::LazyLock;

use chrono::{Datelike, NaiveDate, NaiveDateTime, NaiveTime, TimeDelta};

use super::OCell;
use crate::py;

/// Giá trị số của ô như `_cast_number` trả: int hay float theo chữ trong XML.
#[derive(Clone, Copy, Debug)]
pub(crate) enum So {
    Int(i64),
    Float(f64),
}

impl So {
    fn f(self) -> f64 {
        match self {
            So::Int(i) => i as f64,
            So::Float(x) => x,
        }
    }
}

const US_PER_DAY: i128 = 86_400_000_000;
const MAX_DELTA_DAYS: i128 = 999_999_999;

/// `BUILTIN_FORMATS` của openpyxl (không có 23–36: openpyxl không biết các mã đó).
pub(crate) fn builtin_format_code(id: i64) -> Option<&'static str> {
    Some(match id {
        0 => "General",
        1 => "0",
        2 => "0.00",
        3 => "#,##0",
        4 => "#,##0.00",
        5 => "\"$\"#,##0_);(\"$\"#,##0)",
        6 => "\"$\"#,##0_);[Red](\"$\"#,##0)",
        7 => "\"$\"#,##0.00_);(\"$\"#,##0.00)",
        8 => "\"$\"#,##0.00_);[Red](\"$\"#,##0.00)",
        9 => "0%",
        10 => "0.00%",
        11 => "0.00E+00",
        12 => "# ?/?",
        13 => "# ??/??",
        14 => "mm-dd-yy",
        15 => "d-mmm-yy",
        16 => "d-mmm",
        17 => "mmm-yy",
        18 => "h:mm AM/PM",
        19 => "h:mm:ss AM/PM",
        20 => "h:mm",
        21 => "h:mm:ss",
        22 => "m/d/yy h:mm",
        37 => "#,##0_);(#,##0)",
        38 => "#,##0_);[Red](#,##0)",
        39 => "#,##0.00_);(#,##0.00)",
        40 => "#,##0.00_);[Red](#,##0.00)",
        41 => r#"_(* #,##0_);_(* \(#,##0\);_(* "-"_);_(@_)"#,
        42 => r#"_("$"* #,##0_);_("$"* \(#,##0\);_("$"* "-"_);_(@_)"#,
        43 => r#"_(* #,##0.00_);_(* \(#,##0.00\);_(* "-"??_);_(@_)"#,
        44 => r#"_("$"* #,##0.00_)_("$"* \(#,##0.00\)_("$"* "-"??_)_(@_)"#,
        45 => "mm:ss",
        46 => "[h]:mm:ss",
        47 => "mmss.0",
        48 => "##0.0E+0",
        49 => "@",
        _ => return None,
    })
}

// LITERAL_GROUP | LOCALE_GROUP của numbers.py.
static STRIP_RE: LazyLock<fancy_regex::Regex> = LazyLock::new(|| {
    fancy_regex::Regex::new(r#"".*?"|\[(?!hh?\]|mm?\]|ss?\])[^\]]*\]"#).unwrap()
});
static DATE_RE: LazyLock<fancy_regex::Regex> =
    LazyLock::new(|| fancy_regex::Regex::new(r"(?<![_\\])[dmhysDMHYS]").unwrap());
static TIMEDELTA_RE: LazyLock<regex::Regex> = LazyLock::new(|| {
    regex::Regex::new(r"(?i)\[hh?\](:mm(:ss(\.0*)?)?)?|\[mm?\](:ss(\.0*)?)?|\[ss?\](\.0*)?").unwrap()
});

/// `is_date_format`: chỉ xét phần đầu (trước ";"), bỏ chữ trong ngoặc kép và
/// `[...]` (trừ [h] [mm] [ss]), còn một chữ d/m/h/y/s không đứng sau `_` hay `\`.
pub(crate) fn is_date_format(fmt: Option<&str>) -> bool {
    let Some(fmt) = fmt else { return false };
    let dau = fmt.split(';').next().unwrap_or("");
    let bo = STRIP_RE.replace_all(dau, "");
    DATE_RE.is_match(bo.as_ref()).unwrap_or(false)
}

/// `is_timedelta_format`: [h]:mm:ss, [mm]:ss, [ss]…
pub(crate) fn is_timedelta_format(fmt: Option<&str>) -> bool {
    let Some(fmt) = fmt else { return false };
    TIMEDELTA_RE.is_match(fmt.split(';').next().unwrap_or(""))
}

/// `divmod(x, y)` của float Python (floatobject.c `float_divmod`).
pub(crate) fn py_divmod(vx: f64, wx: f64) -> (f64, f64) {
    let mut m = vx % wx; // fmod
    let mut div = (vx - m) / wx;
    if m != 0.0 {
        if (wx < 0.0) != (m < 0.0) {
            m += wx;
            div -= 1.0;
        }
    } else {
        m = 0.0f64.copysign(wx);
    }
    let floordiv = if div != 0.0 {
        let mut f = div.floor();
        if div - f > 0.5 {
            f += 1.0;
        }
        f
    } else {
        0.0f64.copysign(vx / wx)
    };
    (floordiv, m)
}

/// Cộng dồn một tham số float của `timedelta(...)` (hàm `accum` của _datetimemodule.c):
/// phần nguyên tính đúng bằng số nguyên, phần lẻ dồn vào `leftover`.
fn accum(sofar: &mut i128, leftover: &mut f64, so: So, factor: i128) -> Option<()> {
    match so {
        So::Int(i) => {
            *sofar = sofar.checked_add((i as i128).checked_mul(factor)?)?;
        }
        So::Float(d) => {
            let intpart = d.trunc();
            let fracpart = d - intpart;
            if !intpart.is_finite() || intpart.abs() > 1e30 {
                return None;
            }
            *sofar = sofar.checked_add((intpart as i128).checked_mul(factor)?)?;
            if fracpart != 0.0 {
                let dnum = factor as f64 * fracpart;
                let ip = dnum.trunc();
                *sofar += ip as i128;
                *leftover += dnum - ip;
            }
        }
    }
    Some(())
}

/// `timedelta(days=…, hours=…, …)` → tổng micro giây, None khi tràn
/// (|days| > 999999999 → OverflowError).
fn delta_us(phan: &[(So, i128)]) -> Option<i128> {
    let mut x: i128 = 0;
    let mut leftover = 0.0f64;
    for &(so, factor) in phan {
        accum(&mut x, &mut leftover, so, factor)?;
    }
    if leftover != 0.0 {
        let mut whole_us = leftover.round(); // C round(): nửa xa 0
        if (whole_us - leftover).abs() == 0.5 {
            let x_is_odd = x.rem_euclid(2) as f64;
            whole_us = 2.0 * ((leftover + x_is_odd) * 0.5).round() - x_is_odd;
        }
        x += whole_us as i128;
    }
    let ngay = x.div_euclid(US_PER_DAY);
    if ngay.abs() > MAX_DELTA_DAYS {
        return None;
    }
    Some(x)
}

fn td(us: i128) -> TimeDelta {
    TimeDelta::microseconds(us as i64)
}

fn epoch(e1904: bool) -> NaiveDateTime {
    if e1904 {
        NaiveDate::from_ymd_opt(1904, 1, 1).unwrap().and_hms_opt(0, 0, 0).unwrap()
    } else {
        NaiveDate::from_ymd_opt(1899, 12, 30).unwrap().and_hms_opt(0, 0, 0).unwrap()
    }
}

/// datetime + timedelta của Python: tràn ngoài năm 1–9999 → OverflowError (None).
fn cong(dt: NaiveDateTime, us: i128) -> Option<NaiveDateTime> {
    let r = dt.checked_add_signed(td(us))?;
    (1..=9999).contains(&r.year()).then_some(r)
}

/// `from_excel(value, epoch, timedelta)`; None = OverflowError/ValueError, openpyxl
/// khi đó coi ô là lỗi "#VALUE!".
pub(crate) fn from_excel(v: So, e1904: bool, timedelta: bool) -> Option<OCell> {
    if timedelta {
        let mut us = delta_us(&[(v, US_PER_DAY)])?;
        let micro = us.rem_euclid(1_000_000);
        if micro != 0 {
            // td = timedelta(seconds=td.total_seconds() // 1, microseconds=round(td.microseconds, -3))
            let tong_giay = us as f64 / 1e6;
            let giay = py_divmod(tong_giay, 1.0).0;
            let q = micro / 1000;
            let r = micro % 1000;
            let ms = if r > 500 || (r == 500 && q % 2 == 1) { q + 1 } else { q };
            us = delta_us(&[(So::Float(giay), 1_000_000), (So::Int((ms * 1000) as i64), 1)])?;
        }
        return Some(OCell::KhoangTg(td(us)));
    }
    let la_windows = !e1904;
    let (mut day, diff_ms): (So, i128) = match v {
        So::Int(i) => (So::Int(i), 0),
        So::Float(x) => {
            let (d, frac) = py_divmod(x, 1.0);
            (So::Float(d), py::round_i(frac * 86400.0 * 1000.0) as i128)
        }
    };
    let gt = v.f();
    if (0.0..1.0).contains(&gt) && diff_ms.div_euclid(86_400_000) == 0 {
        let ms = diff_ms.rem_euclid(86_400_000) as u32;
        let t = NaiveTime::from_num_seconds_from_midnight_opt(ms / 1000, (ms % 1000) * 1_000_000)?;
        return Some(OCell::Gio(t));
    }
    if gt > 0.0 && gt < 60.0 && la_windows {
        day = match day {
            So::Int(i) => So::Int(i + 1),
            So::Float(d) => So::Float(d + 1.0),
        };
    }
    let ngay_us = delta_us(&[(day, US_PER_DAY)])?;
    let dt = cong(epoch(e1904), ngay_us)?;
    let dt = cong(dt, diff_ms * 1000)?;
    Some(OCell::NgayGio(dt))
}

static ISO_RE: LazyLock<regex::Regex> = LazyLock::new(|| {
    regex::Regex::new(concat!(
        r"^(?P<date>(?P<year>\d{4})-(?P<month>\d{2})-(?P<day>\d{2}))?T?",
        r"(?P<time>(?P<hour>\d{2}):(?P<minute>\d{2})(:(?P<second>\d{2})(?P<microsecond>\.\d{1,3})?)?)?Z?"
    ))
    .unwrap()
});
static ISO_DURATION: LazyLock<regex::Regex> = LazyLock::new(|| {
    regex::Regex::new(r"^PT((?P<hours>\d+)H)?((?P<minutes>\d+)M)?((?P<seconds>\d+(\.\d{1,3})?)S)?").unwrap()
});

/// `from_ISO8601` (ô `t="d"`). Err = ValueError của Python.
pub(crate) fn from_iso8601(s: &str) -> Result<OCell, String> {
    if s.is_empty() {
        return Ok(OCell::Trong);
    }
    let loi = || format!("Invalid datetime value {s}");
    if let Some(m) = ISO_RE.captures(s) {
        if m.iter().skip(1).any(|g| g.is_some_and(|g| !g.as_str().is_empty())) {
            let so = |k: &str| m.name(k).map(|g| g.as_str().parse::<u32>().unwrap()).unwrap_or(0);
            let us = m.name("microsecond").map(|g| (g.as_str().parse::<f64>().unwrap() * 1_000_000.0) as u32)
                .unwrap_or(0);
            let gio = || NaiveTime::from_hms_micro_opt(so("hour"), so("minute"), so("second"), us);
            let ngay = || NaiveDate::from_ymd_opt(so("year") as i32, so("month"), so("day"));
            return match (m.name("date").is_some(), m.name("time").is_some()) {
                (false, _) => gio().map(OCell::Gio).ok_or_else(loi),
                (true, false) => ngay().map(OCell::Ngay).ok_or_else(loi),
                (true, true) => match (ngay(), gio()) {
                    (Some(d), Some(t)) => Ok(OCell::NgayGio(d.and_time(t))),
                    _ => Err(loi()),
                },
            };
        }
    }
    if let Some(m) = ISO_DURATION.captures(s) {
        if m.iter().skip(1).any(|g| g.is_some_and(|g| !g.as_str().is_empty())) {
            let f = |k: &str| So::Float(m.name(k).map(|g| g.as_str().parse::<f64>().unwrap()).unwrap_or(0.0));
            let us = delta_us(&[(f("hours"), 3_600_000_000), (f("minutes"), 60_000_000), (f("seconds"), 1_000_000)])
                .ok_or_else(loi)?;
            return Ok(OCell::KhoangTg(td(us)));
        }
    }
    Err(loi())
}
