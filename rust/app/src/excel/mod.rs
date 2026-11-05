//! Đọc file .xlsx cho ĐÚNG giá trị và kiểu như openpyxl 3.1.5 đọc với
//! `load_workbook(read_only=True, data_only=True)` + `iter_rows(values_only=True)`.
//!
//! Vì sao không dùng calamine: clone so `str(giá trị)` để dựng `row_hash` (spec §7.1).
//! openpyxl quyết int hay float theo CHỮ trong XML (`"1"` → int, `"1.0"` → float) và
//! ngày theo định dạng số của style — calamine làm mất chuỗi gốc, lệch một kiểu là
//! hàng loạt "sửa" giả (A2). Nên đọc thẳng XML (zip + quick-xml), port từng bước của
//! `worksheet/_reader.py`, `_read_only.py`, `reader/strings.py`, `styles/numbers.py`,
//! `utils/datetime.py`.
use chrono::{NaiveDate, NaiveDateTime, NaiveTime, TimeDelta, Timelike};
use serde_json::{Value, json};

pub(crate) mod doc;
pub mod ghi;
pub(crate) mod ngay;
pub mod translate;

pub use doc::{Workbook, doc_sheet, ten_sheet};

/// Một giá trị ô như openpyxl trả (`values_only=True`). Ô lỗi (`#N/A`, `#REF!`…)
/// openpyxl trả là chuỗi, nên ở đây cũng là `Chu`.
#[derive(Clone, Debug, PartialEq)]
pub enum OCell {
    Trong,
    Bool(bool),
    Int(i64),
    Float(f64),
    Chu(String),
    NgayGio(NaiveDateTime),
    Ngay(NaiveDate),
    Gio(NaiveTime),
    KhoangTg(TimeDelta),
}

impl OCell {
    /// `str(value)` của Python; `Trong` (None) → None.
    pub fn py_str(&self) -> Option<String> {
        Some(match self {
            OCell::Trong => return None,
            OCell::Bool(b) => if *b { "True" } else { "False" }.to_string(),
            OCell::Int(i) => i.to_string(),
            OCell::Float(f) => crate::py::float_repr(*f),
            OCell::Chu(s) => s.clone(),
            OCell::NgayGio(d) => format!("{} {}", d.date().format("%Y-%m-%d"), gio_str(&d.time())),
            OCell::Ngay(d) => d.format("%Y-%m-%d").to_string(),
            OCell::Gio(t) => gio_str(t),
            OCell::KhoangTg(td) => khoang_str(td),
        })
    }

    /// `{"t": kiểu Python, "s": str(value) | null}` — cùng định dạng với dump_excel.py.
    pub fn to_json(&self) -> Value {
        let t = match self {
            OCell::Trong => "none",
            OCell::Bool(_) => "bool",
            OCell::Int(_) => "int",
            OCell::Float(_) => "float",
            OCell::Chu(_) => "str",
            OCell::NgayGio(_) => "datetime",
            OCell::Ngay(_) => "date",
            OCell::Gio(_) => "time",
            OCell::KhoangTg(_) => "timedelta",
        };
        json!({"t": t, "s": self.py_str()})
    }

    pub fn la_trong(&self) -> bool {
        matches!(self, OCell::Trong)
    }
}

/// `str(datetime.time)`: HH:MM:SS[.ffffff].
fn gio_str(t: &NaiveTime) -> String {
    let us = t.nanosecond() / 1000;
    let mut s = format!("{:02}:{:02}:{:02}", t.hour(), t.minute(), t.second());
    if us != 0 {
        s.push_str(&format!(".{us:06}"));
    }
    s
}

/// `str(datetime.timedelta)`: "[-]N day[s], H:MM:SS[.ffffff]" với ngày âm, giây và
/// micro giây luôn không âm (cách Python chuẩn hoá timedelta).
fn khoang_str(td: &TimeDelta) -> String {
    let tong_us = td.num_microseconds().expect("timedelta trong giới hạn");
    let ngay = tong_us.div_euclid(86_400_000_000);
    let con = tong_us.rem_euclid(86_400_000_000);
    let giay = con / 1_000_000;
    let us = con % 1_000_000;
    let (hh, mm, ss) = (giay / 3600, (giay % 3600) / 60, giay % 60);
    let mut s = format!("{hh}:{mm:02}:{ss:02}");
    if ngay != 0 {
        let so_nhieu = if ngay.abs() != 1 { "s" } else { "" };
        s = format!("{ngay} day{so_nhieu}, {s}");
    }
    if us != 0 {
        s.push_str(&format!(".{us:06}"));
    }
    s
}

/// Một sheet đọc xong: các hàng như `iter_rows(values_only=True)`.
#[derive(Clone, Debug)]
pub struct Sheet {
    pub ten: String,
    pub hang: Vec<Vec<OCell>>,
}

#[derive(Debug)]
pub enum ExcelLoi {
    /// Không mở được file (không có, đang bị khoá, không có quyền).
    KhongMo(String),
    /// Mở được nhưng không phải xlsx đọc được (zip/XML hỏng, thiếu phần).
    HongFile(String),
}

impl std::fmt::Display for ExcelLoi {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            ExcelLoi::KhongMo(s) | ExcelLoi::HongFile(s) => f.write_str(s),
        }
    }
}

impl std::error::Error for ExcelLoi {}

impl ExcelLoi {
    /// `f"{type(exc).__name__}: {exc}"` của ngoại lệ openpyxl / zipfile tương ứng — clone
    /// ghi nguyên câu này vào sync_runs.error. Lỗi XML không khớp được chữ của
    /// ElementTree → "ParseError: …".
    pub fn loi_python(&self) -> String {
        match self {
            ExcelLoi::KhongMo(s) => s.clone(),
            ExcelLoi::HongFile(s) => {
                let kieu = if s == "File is not a zip file" {
                    "BadZipFile"
                } else if s.starts_with("openpyxl does not support") {
                    "InvalidFileException"
                } else if s.starts_with("\"There is no item named") || (s.len() > 1 && s.starts_with('\'') && s.ends_with('\'')) {
                    "KeyError"
                } else if s == "File contains no valid workbook part" {
                    "OSError"
                } else if s == "list index out of range" {
                    "IndexError"
                } else if s.starts_with("XML") {
                    "ParseError"
                } else {
                    "ValueError"
                };
                format!("{kieu}: {s}")
            }
        }
    }
}
