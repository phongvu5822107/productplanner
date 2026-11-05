//! Port `openpyxl.load_workbook(read_only=True)` + `ReadOnlyWorksheet.iter_rows(
//! values_only=True)` của openpyxl 3.1.5. Mỗi hàm ghi chỗ tương ứng bên openpyxl.
use std::collections::{HashMap, HashSet};
use std::fs::File;
use std::io::{BufReader, Read};
use std::path::Path;

use quick_xml::NsReader;
use quick_xml::events::Event;
use quick_xml::name::ResolveResult;
use quick_xml::XmlVersion;
use zip::ZipArchive;

use super::ngay::{self, So};
use super::{ExcelLoi, OCell, Sheet};

const SHEET_MAIN_NS: &str = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const REL_NS: &str = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const XLSX: &str = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml";
const XLSM: &str = "application/vnd.ms-excel.sheet.macroEnabled.main+xml";
const XLTX: &str = "application/vnd.openxmlformats-officedocument.spreadsheetml.template.main+xml";
const XLTM: &str = "application/vnd.ms-excel.template.macroEnabled.main+xml";
const SHARED_STRINGS: &str = "application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml";
const ARC_STYLE: &str = "xl/styles.xml";
const ARC_WORKBOOK: &str = "xl/workbook.xml";
const SUPPORTED_FORMATS: [&str; 4] = [".xlsx", ".xlsm", ".xltx", ".xltm"];

/// Một phần tử XML đã dựng (cho file nhỏ và cho từng `<row>`/`<si>`).
#[derive(Clone, Debug, Default)]
pub(crate) struct El {
    pub(crate) ns: String,
    pub(crate) ten: String,
    /// (namespace, tên cục bộ, giá trị đã chuẩn hoá)
    pub(crate) attrs: Vec<(String, String, String)>,
    /// `.text` của ElementTree: chữ trước phần tử con đầu tiên.
    pub(crate) text: Option<String>,
    pub(crate) con: Vec<El>,
}

impl El {
    pub(crate) fn get(&self, ten: &str) -> Option<&str> {
        self.attrs.iter().find(|(ns, t, _)| ns.is_empty() && t == ten).map(|(_, _, v)| v.as_str())
    }
    fn get_ns(&self, ns: &str, ten: &str) -> Option<&str> {
        self.attrs.iter().find(|(n, t, _)| n == ns && t == ten).map(|(_, _, v)| v.as_str())
    }
    /// `element.find('{ns}ten')`: con trực tiếp đầu tiên.
    fn find(&self, ns: &str, ten: &str) -> Option<&El> {
        self.con.iter().find(|c| c.ns == ns && c.ten == ten)
    }
}

fn loi_xml(e: impl std::fmt::Display) -> ExcelLoi {
    ExcelLoi::HongFile(format!("XML hỏng: {e}"))
}

fn ns_str(r: &ResolveResult) -> String {
    match r {
        ResolveResult::Bound(ns) => ns.0.to_string(),
        _ => String::new(),
    }
}

fn chuan_eol(s: &str) -> String {
    s.replace("\r\n", "\n").replace('\r', "\n")
}

/// Dựng phần tử từ sự kiện Start/Empty vừa đọc, đọc tiếp tới End tương ứng.
fn dung_el<R: std::io::BufRead>(
    rd: &mut NsReader<R>,
    start: &quick_xml::events::BytesStart,
    ns: String,
    rong: bool,
    buf: &mut Vec<u8>,
) -> Result<El, ExcelLoi> {
    let mut el = El { ns, ten: start.local_name().as_ref().to_string(), ..Default::default() };
    for a in start.attributes() {
        let a = a.map_err(loi_xml)?;
        let k = a.key;
        if k.as_ref().starts_with("xmlns") {
            continue;
        }
        let (rns, local) = rd.resolver().resolve_attribute(k);
        let v = a.normalized_value(XmlVersion::Implicit1_0).map_err(loi_xml)?.into_owned();
        el.attrs.push((ns_str(&rns), local.as_ref().to_string(), v));
    }
    if rong {
        return Ok(el);
    }
    let mut chu = String::new();
    let mut co_chu = false;
    loop {
        buf.clear();
        let (rr, ev) = rd.read_resolved_event_into(buf).map_err(loi_xml)?;
        let rns = ns_str(&rr);
        match ev {
            Event::Start(s) => {
                let s = s.into_owned();
                let con = dung_el(rd, &s, rns, false, buf)?;
                el.con.push(con);
            }
            Event::Empty(s) => {
                let s = s.into_owned();
                let con = dung_el(rd, &s, rns, true, buf)?;
                el.con.push(con);
            }
            Event::End(_) => break,
            Event::Text(t) if el.con.is_empty() => {
                chu.push_str(&t.xml10_content());
                co_chu = true;
            }
            Event::CData(c) if el.con.is_empty() => {
                chu.push_str(&chuan_eol(&c.into_inner()));
                co_chu = true;
            }
            Event::GeneralRef(r) if el.con.is_empty() => {
                co_chu = true;
                match r.resolve_char_ref().map_err(loi_xml)? {
                    Some(c) => chu.push(c),
                    None => chu.push_str(match r.into_inner().as_ref() {
                        "amp" => "&",
                        "lt" => "<",
                        "gt" => ">",
                        "quot" => "\"",
                        "apos" => "'",
                        khac => return Err(ExcelLoi::HongFile(format!("XML hỏng: thực thể lạ &{khac};"))),
                    }),
                }
            }
            Event::Eof => return Err(ExcelLoi::HongFile("XML hỏng: hết file giữa chừng".into())),
            _ => {}
        }
    }
    if co_chu {
        el.text = Some(chu);
    }
    Ok(el)
}

pub(crate) fn doc_xml(byte: &[u8]) -> Result<El, ExcelLoi> {
    let mut rd = NsReader::from_reader(byte);
    let mut buf = Vec::new();
    loop {
        buf.clear();
        let (rr, ev) = rd.read_resolved_event_into(&mut buf).map_err(loi_xml)?;
        let ns = ns_str(&rr);
        match ev {
            Event::Start(s) => {
                let s = s.into_owned();
                return dung_el(&mut rd, &s, ns, false, &mut Vec::new());
            }
            Event::Empty(s) => {
                let s = s.into_owned();
                return dung_el(&mut rd, &s, ns, true, &mut Vec::new());
            }
            Event::Eof => return Err(ExcelLoi::HongFile("XML rỗng".into())),
            _ => {}
        }
    }
}

/// `localname(el)`: Serialisable.from_tree bỏ namespace khi khớp tên con.
fn con_ten<'a>(el: &'a El, ten: &'a str) -> impl Iterator<Item = &'a El> + 'a {
    el.con.iter().filter(move |c| c.ten == ten)
}

/// `Text.from_tree(node).content`: chữ `<t>` trực tiếp (cái cuối thắng) rồi chữ của
/// từng `<r>` (mỗi `<r>` lấy `<t>` cuối); bỏ `<rPh>` (phiên âm).
pub(crate) fn text_content(node: &El) -> String {
    let mut ra = String::new();
    if let Some(t) = con_ten(node, "t").last().and_then(|t| t.text.as_deref()) {
        ra.push_str(t);
    }
    for r in con_ten(node, "r") {
        if let Some(t) = con_ten(r, "t").last().and_then(|t| t.text.as_deref()) {
            ra.push_str(t);
        }
    }
    ra
}

/// `column_index_from_string`.
fn column_index_from_string(col: &str) -> Result<i64, String> {
    let loi = || format!("'{col}' is not a valid column name. Column names are from A to ZZZ");
    if col.chars().count() > 3 {
        return Err(loi());
    }
    let mut idx: i64 = 0;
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

/// `coordinate_to_tuple`: (hàng, cột).
fn coordinate_to_tuple(c: &str) -> Result<(i64, i64), String> {
    let ky: Vec<char> = c.chars().collect();
    let mut i = 0;
    while i < ky.len() && !ky[i].is_ascii_digit() {
        i += 1;
    }
    if i == ky.len() && i > 0 {
        i -= 1; // vòng for của Python dừng ở ký tự cuối
    }
    let col: String = ky[..i].iter().collect();
    let row: String = ky[i..].iter().collect();
    let r = row.trim().parse::<i64>().map_err(|_| format!("invalid literal for int() with base 10: '{row}'"))?;
    Ok((r, column_index_from_string(&col)?))
}

/// `range_boundaries` → (max_col, max_row) cho `<dimension ref>`; None = ValueError.
fn dimension_max(r: &str) -> Option<(Option<i64>, Option<i64>)> {
    static RE: std::sync::LazyLock<regex::Regex> = std::sync::LazyLock::new(|| {
        regex::Regex::new(r"^[$]?(?P<min_col>[A-Za-z]{1,3})?[$]?(?P<min_row>\d+)?(:[$]?(?P<max_col>[A-Za-z]{1,3})?[$]?(?P<max_row>\d+)?)?$").unwrap()
    });
    let m = RE.captures(r)?;
    if m.get(3).is_some() {
        let co = |k: &str| m.name(k).is_some();
        let cols = [co("min_col"), co("max_col")];
        let rows = [co("min_row"), co("max_row")];
        let hop_le = (cols.iter().all(|x| *x) && rows.iter().all(|x| *x))
            || (cols.iter().all(|x| *x) && !rows.iter().any(|x| *x))
            || (rows.iter().all(|x| *x) && !cols.iter().any(|x| *x));
        if !hop_le {
            return None;
        }
    }
    let col = |k: &str| m.name(k).and_then(|g| column_index_from_string(g.as_str()).ok());
    let row = |k: &str| m.name(k).map(|g| g.as_str().parse::<i64>().unwrap_or(0));
    let max_col = if m.name("max_col").is_some() { col("max_col") } else { col("min_col") };
    let max_row = if m.name("max_row").is_some() { row("max_row") } else { row("min_row") };
    Some((max_col, max_row))
}

/// Ô sau `parse_cell`: (cột, giá trị).
struct OCot {
    cot: i64,
    gia_tri: OCell,
}

struct Doc<'a> {
    shared: &'a [String],
    data_only: bool,
    e1904: bool,
    date_formats: &'a HashSet<i64>,
    timedelta_formats: &'a HashSet<i64>,
    row_counter: i64,
    col_counter: i64,
    /// si → (công thức gốc, ô gốc) của công thức dùng chung.
    shared_formulae: HashMap<String, (String, String)>,
}

impl Doc<'_> {
    /// `WorkSheetParser.parse_row`.
    fn parse_row(&mut self, row: &El) -> Result<(i64, Vec<OCot>), ExcelLoi> {
        match row.get("r") {
            Some(r) => {
                self.row_counter = match r.trim().parse::<i64>() {
                    Ok(n) => n,
                    Err(_) => match r.trim().parse::<f64>() {
                        Ok(f) if f.fract() == 0.0 => f as i64,
                        _ => return Err(ExcelLoi::HongFile(format!("{r} is not a valid row number"))),
                    },
                }
            }
            None => self.row_counter += 1,
        }
        self.col_counter = 0;
        let mut o = Vec::with_capacity(row.con.len());
        for el in &row.con {
            o.push(self.parse_cell(el)?);
        }
        Ok((self.row_counter, o))
    }

    /// `WorkSheetParser.parse_cell` (chỉ phần giá trị).
    fn parse_cell(&mut self, el: &El) -> Result<OCot, ExcelLoi> {
        let data_type = el.get("t").unwrap_or("n");
        // element.get('s', 0): thiếu → 0; "" (falsy) giữ nguyên → không khớp style nào.
        let style_id: Option<i64> = match el.get("s") {
            None => Some(0),
            Some("") => None,
            Some(s) => Some(s.trim().parse::<i64>().map_err(|_| ExcelLoi::HongFile(format!("style lạ {s}")))?),
        };
        let mut value: Option<String> = if data_type == "inlineStr" {
            None
        } else {
            el.find(SHEET_MAIN_NS, "v").map(|v| v.text.clone().unwrap_or_default()).filter(|s| !s.is_empty())
        };
        let cot = match el.get("r") {
            Some(r) if !r.is_empty() => {
                let (_, c) = coordinate_to_tuple(r).map_err(ExcelLoi::HongFile)?;
                self.col_counter = c;
                c
            }
            _ => {
                self.col_counter += 1;
                self.col_counter
            }
        };
        let gia_tri = if !self.data_only && el.find(SHEET_MAIN_NS, "f").is_some() {
            OCell::Chu(self.parse_formula(el)?)
        } else if let Some(v) = value.take() {
            match data_type {
                "n" => {
                    let so = cast_number(&v)?;
                    match style_id {
                        Some(sid) if self.date_formats.contains(&sid) => {
                            ngay::from_excel(so, self.e1904, self.timedelta_formats.contains(&sid))
                                .unwrap_or_else(|| OCell::Chu("#VALUE!".into()))
                        }
                        _ => match so {
                            So::Int(i) => OCell::Int(i),
                            So::Float(f) => OCell::Float(f),
                        },
                    }
                }
                "s" => {
                    let i: usize = v.trim().parse().map_err(|_| ExcelLoi::HongFile(format!("chỉ số chuỗi lạ {v}")))?;
                    OCell::Chu(self.shared.get(i).cloned()
                        .ok_or_else(|| ExcelLoi::HongFile("list index out of range".into()))?)
                }
                "b" => OCell::Bool(v.trim().parse::<i64>().map_err(|_| ExcelLoi::HongFile(format!("bool lạ {v}")))? != 0),
                "d" => ngay::from_iso8601(&v).map_err(ExcelLoi::HongFile)?,
                // "str" (kết quả công thức dạng chữ), "e" (lỗi) và kiểu lạ: giữ chữ.
                _ => OCell::Chu(v),
            }
        } else if data_type == "inlineStr" {
            match el.find(SHEET_MAIN_NS, "is") {
                Some(is) => OCell::Chu(text_content(is)),
                None => OCell::Trong,
            }
        } else {
            OCell::Trong
        };
        Ok(OCot { cot, gia_tri })
    }

    /// `parse_formula` khi data_only=False: "=" + chữ công thức; công thức dùng
    /// chung dịch từ ô gốc bằng Translator.
    fn parse_formula(&mut self, el: &El) -> Result<String, ExcelLoi> {
        let f = el.find(SHEET_MAIN_NS, "f").expect("đã kiểm có <f>");
        let mut value = format!("={}", f.text.as_deref().unwrap_or(""));
        if f.get("t") == Some("shared") {
            let si = f.get("si").unwrap_or("").to_string();
            let o = el.get("r").unwrap_or("").to_string();
            if let Some((goc, o_goc)) = self.shared_formulae.get(&si) {
                value = super::translate::translate_formula(goc, o_goc, &o).map_err(ExcelLoi::HongFile)?;
            } else if value != "=" {
                self.shared_formulae.insert(si, (value.clone(), o));
            }
        }
        Ok(value)
    }
}

/// `_cast_number`: có "." / "E" / "e" → float, không → int.
fn cast_number(v: &str) -> Result<So, ExcelLoi> {
    let s = crate::py::strip(v);
    if v.contains('.') || v.contains('E') || v.contains('e') {
        s.parse::<f64>().map(So::Float)
            .map_err(|_| ExcelLoi::HongFile(format!("could not convert string to float: '{v}'")))
    } else {
        s.parse::<i64>().map(So::Int)
            .map_err(|_| ExcelLoi::HongFile(format!("invalid literal for int() with base 10: '{v}'")))
    }
}

/// Workbook đã mở chỉ-đọc: tên sheet, bảng chuỗi chung, định dạng ngày.
pub struct Workbook {
    zip: ZipArchive<File>,
    /// (tên, đường dẫn trong zip | None cho chartsheet)
    sheets: Vec<(String, Option<String>)>,
    shared: Vec<String>,
    e1904: bool,
    date_formats: HashSet<i64>,
    timedelta_formats: HashSet<i64>,
}

fn doc_zip(zip: &mut ZipArchive<File>, ten: &str) -> Result<Option<Vec<u8>>, ExcelLoi> {
    match zip.by_name(ten) {
        Ok(mut f) => {
            let mut v = Vec::new();
            f.read_to_end(&mut v).map_err(|e| ExcelLoi::HongFile(format!("{ten}: {e}")))?;
            Ok(Some(v))
        }
        Err(zip::result::ZipError::FileNotFound) => Ok(None),
        Err(e) => Err(ExcelLoi::HongFile(format!("{ten}: {e}"))),
    }
}

fn can(zip: &mut ZipArchive<File>, ten: &str) -> Result<Vec<u8>, ExcelLoi> {
    doc_zip(zip, ten)?.ok_or_else(|| ExcelLoi::HongFile(format!("\"There is no item named '{ten}' in the archive\"")))
}

/// `posixpath.normpath`.
fn normpath(p: &str) -> String {
    let mut ds: Vec<&str> = Vec::new();
    for phan in p.split('/') {
        match phan {
            "" | "." => {}
            ".." => {
                if ds.last().is_some_and(|x| *x != "..") {
                    ds.pop();
                } else if !p.starts_with('/') {
                    ds.push("..");
                }
            }
            x => ds.push(x),
        }
    }
    let s = ds.join("/");
    if p.starts_with('/') { format!("/{s}") } else if s.is_empty() { ".".into() } else { s }
}

impl Workbook {
    /// `load_workbook(path, read_only=True)` — mọi phần trừ nội dung sheet.
    pub fn mo(path: &Path) -> Result<Workbook, ExcelLoi> {
        let duoi = path.extension().map(|e| format!(".{}", e.to_string_lossy().to_lowercase())).unwrap_or_default();
        if !SUPPORTED_FORMATS.contains(&duoi.as_str()) {
            return Err(ExcelLoi::HongFile(match duoi.as_str() {
                ".xls" => "openpyxl does not support the old .xls file format, please use xlrd to read this file, \
                           or convert it to the more recent .xlsx file format.".to_string(),
                ".xlsb" => "openpyxl does not support binary format .xlsb, please convert this file to .xlsx format \
                            if you want to open it with openpyxl".to_string(),
                _ => format!("openpyxl does not support {duoi} file format, please check you can open it with Excel \
                              first. Supported formats are: {}", SUPPORTED_FORMATS.join(",")),
            }));
        }
        let f = File::open(path).map_err(|e| ExcelLoi::KhongMo(e.to_string()))?;
        let mut zip = ZipArchive::new(f).map_err(|_| ExcelLoi::HongFile("File is not a zip file".into()))?;
        let ten_file: HashSet<String> = zip.file_names().filter_map(|t| t.ok().map(|t| t.into_owned())).collect();

        // read_manifest
        let ct = doc_xml(&can(&mut zip, "[Content_Types].xml")?)?;
        let ov: Vec<(&str, &str)> = con_ten(&ct, "Override")
            .filter_map(|o| Some((o.get("PartName")?, o.get("ContentType")?)))
            .collect();
        let tim = |kieu: &str| ov.iter().find(|(_, c)| *c == kieu).map(|(p, _)| p.trim_start_matches('/').to_string());
        // read_strings
        let shared = match tim(SHARED_STRINGS) {
            Some(p) => match doc_zip(&mut zip, &p)? {
                Some(b) => doc_shared(&b)?,
                None => return Err(ExcelLoi::HongFile(format!("\"There is no item named '{p}' in the archive\""))),
            },
            None => Vec::new(),
        };
        // _find_workbook_part
        let wb_part = [XLTM, XLTX, XLSM, XLSX].iter().find_map(|k| tim(k)).or_else(|| {
            let mac_dinh: HashSet<&str> = con_ten(&ct, "Default").filter_map(|d| d.get("ContentType")).collect();
            [XLTM, XLTX, XLSM, XLSX].iter().any(|k| mac_dinh.contains(k)).then(|| ARC_WORKBOOK.to_string())
        }).ok_or_else(|| ExcelLoi::HongFile("File contains no valid workbook part".into()))?;
        // WorkbookParser.parse
        let wb = doc_xml(&can(&mut zip, &wb_part)?)?;
        let e1904 = con_ten(&wb, "workbookPr").last().and_then(|p| p.get("date1904"))
            .is_some_and(|v| !matches!(v, "false" | "f" | "0" | ""));
        // rels: get_dependents
        let (thu_muc, ten) = wb_part.rsplit_once('/').unwrap_or(("", &wb_part));
        let rels_path = if thu_muc.is_empty() { format!("_rels/{ten}.rels") } else { format!("{thu_muc}/_rels/{ten}.rels") };
        let rels = doc_xml(&can(&mut zip, &rels_path)?)?;
        let cha = rels_path.rsplit_once('/').map(|x| x.0).unwrap_or("");
        let cha = cha.rsplit_once('/').map(|x| x.0).unwrap_or("");
        let mut rel: HashMap<String, (String, String)> = HashMap::new();
        for r in con_ten(&rels, "Relationship") {
            let (Some(id), Some(tg)) = (r.get("Id"), r.get("Target")) else { continue };
            let kieu = r.get("Type").unwrap_or("").to_string();
            let dich = if r.get("TargetMode") == Some("External") {
                tg.to_string()
            } else if let Some(x) = tg.strip_prefix('/') {
                x.to_string()
            } else {
                normpath(&if cha.is_empty() { tg.to_string() } else { format!("{cha}/{tg}") })
            };
            rel.insert(id.to_string(), (kieu, dich));
        }
        // find_sheets + read_worksheets
        let mut sheets = Vec::new();
        // NestedSequence: khối <sheets> cuối thắng.
        if let Some(khoi) = con_ten(&wb, "sheets").last() {
            for s in con_ten(khoi, "sheet") {
                let Some(id) = s.get_ns(REL_NS, "id").filter(|x| !x.is_empty()) else { continue };
                let (kieu, dich) = rel.get(id).ok_or_else(|| ExcelLoi::HongFile(format!("'{id}'")))?;
                if !ten_file.contains(dich) {
                    continue;
                }
                let ten = s.get("name").unwrap_or("").to_string();
                sheets.push((ten, (!kieu.contains("chartsheet")).then(|| dich.clone())));
            }
        }
        // apply_stylesheet
        let (date_formats, timedelta_formats) = match doc_zip(&mut zip, ARC_STYLE)? {
            Some(b) => dinh_dang_ngay(&doc_xml(&b)?)?,
            None => (HashSet::new(), HashSet::new()),
        };
        Ok(Workbook { zip, sheets, shared, e1904, date_formats, timedelta_formats })
    }

    /// `wb.sheetnames`.
    pub fn sheetnames(&self) -> Vec<String> {
        self.sheets.iter().map(|(t, _)| t.clone()).collect()
    }

    /// Tên các sheet trong `wb.worksheets` (bỏ chartsheet), theo thứ tự workbook.
    pub fn worksheets(&self) -> Vec<String> {
        self.sheets.iter().filter(|(_, p)| p.is_some()).map(|(t, _)| t.clone()).collect()
    }

    /// `list(wb[ten].iter_rows(values_only=True))`; sheet không có → None.
    pub fn doc(&mut self, ten: &str, data_only: bool) -> Result<Option<Sheet>, ExcelLoi> {
        let Some(path) = self.sheets.iter().find(|(t, p)| t == ten && p.is_some()).and_then(|(_, p)| p.clone()) else {
            return Ok(None);
        };
        let file = self.zip.by_name(&path).map_err(|e| ExcelLoi::HongFile(format!("{path}: {e}")))?;
        let hang = doc_hang(BufReader::new(file), &Doc {
            shared: &self.shared,
            data_only,
            e1904: self.e1904,
            date_formats: &self.date_formats,
            timedelta_formats: &self.timedelta_formats,
            row_counter: 0,
            col_counter: 0,
            shared_formulae: HashMap::new(),
        })?;
        Ok(Some(Sheet { ten: ten.to_string(), hang }))
    }
}

/// `read_string_table`: mỗi `<si>` một chuỗi, bỏ "x005F_".
pub(crate) fn doc_shared(b: &[u8]) -> Result<Vec<String>, ExcelLoi> {
    let mut rd = NsReader::from_reader(b);
    let mut buf = Vec::new();
    let mut ra = Vec::new();
    loop {
        buf.clear();
        let (rr, ev) = rd.read_resolved_event_into(&mut buf).map_err(loi_xml)?;
        let ns = ns_str(&rr);
        let (s, rong) = match ev {
            Event::Start(s) => (s.into_owned(), false),
            Event::Empty(s) => (s.into_owned(), true),
            Event::Eof => break,
            _ => continue,
        };
        if ns == SHEET_MAIN_NS && s.local_name().as_ref() == "si" {
            let el = dung_el(&mut rd, &s, ns, rong, &mut Vec::new())?;
            ra.push(text_content(&el).replace("x005F_", ""));
        }
    }
    Ok(ra)
}

/// `Stylesheet._normalise_numbers`: chỉ số xf nào có định dạng ngày / khoảng thời gian.
fn dinh_dang_ngay(st: &El) -> Result<(HashSet<i64>, HashSet<i64>), ExcelLoi> {
    let so = |v: &str| v.trim().parse::<i64>().map_err(|_| ExcelLoi::HongFile(format!("số lạ trong styles.xml: {v}")));
    let mut custom: HashMap<i64, String> = HashMap::new();
    for nf in con_ten(st, "numFmts").last().into_iter().flat_map(|k| con_ten(k, "numFmt")) {
        if let (Some(id), Some(code)) = (nf.get("numFmtId"), nf.get("formatCode")) {
            custom.insert(so(id)?, code.to_string());
        }
    }
    let mut ngay_f = HashSet::new();
    let mut khoang_f = HashSet::new();
    let xfs: Vec<&El> = con_ten(st, "cellXfs").last().map(|k| con_ten(k, "xf").collect()).unwrap_or_default();
    for (idx, xf) in xfs.iter().enumerate() {
        let id = match xf.get("numFmtId") {
            Some(v) => so(v)?,
            None => 0,
        };
        let fmt: Option<&str> = match custom.get(&id) {
            Some(c) => Some(c.as_str()),
            None => ngay::builtin_format_code(id),
        };
        if ngay::is_date_format(fmt) {
            ngay_f.insert(idx as i64);
        }
        if ngay::is_timedelta_format(fmt) {
            khoang_f.insert(idx as i64);
        }
    }
    Ok((ngay_f, khoang_f))
}

/// `ReadOnlyWorksheet._cells_by_row(1, 1, max_column, max_row, values_only=True)`
/// với dimension đọc cùng lượt (`parse_dimensions` dừng ở cuối sheetData).
fn doc_hang<R: std::io::BufRead>(src: R, mau: &Doc) -> Result<Vec<Vec<OCell>>, ExcelLoi> {
    let mut p = Doc { row_counter: 0, col_counter: 0, shared_formulae: HashMap::new(), ..*mau };
    let mut rd = NsReader::from_reader(src);
    let mut buf = Vec::new();
    let mut dim: Option<(Option<i64>, Option<i64>)> = None;
    let mut het_dim = false; // đã qua </sheetData>: dimension sau đó không tính
    let mut ra: Vec<Vec<OCell>> = Vec::new();
    let (mut counter, mut idx) = (1i64, 1i64);
    loop {
        buf.clear();
        let (rr, ev) = rd.read_resolved_event_into(&mut buf).map_err(loi_xml)?;
        let ns = ns_str(&rr);
        let (s, rong) = match ev {
            Event::Start(s) => (s.into_owned(), false),
            Event::Empty(s) => (s.into_owned(), true),
            Event::End(e) => {
                if ns == SHEET_MAIN_NS && e.local_name().as_ref() == "sheetData" {
                    het_dim = true;
                }
                continue;
            }
            Event::Eof => break,
            _ => continue,
        };
        if ns != SHEET_MAIN_NS {
            continue;
        }
        match s.local_name().as_ref() {
            "dimension" if dim.is_none() && !het_dim => {
                let el = dung_el(&mut rd, &s, ns, rong, &mut Vec::new())?;
                dim = Some(match el.get("ref") {
                    Some(r) => dimension_max(r).ok_or_else(|| ExcelLoi::HongFile(format!("{r} is not a valid coordinate or range")))?,
                    None => (None, None),
                });
            }
            "row" => {
                let el = dung_el(&mut rd, &s, ns, rong, &mut Vec::new())?;
                let (max_col, max_row) = dim.unwrap_or((None, None));
                let (i, cells) = p.parse_row(&el)?;
                idx = i;
                if max_row.is_some_and(|m| idx > m) {
                    break; // openpyxl ngừng đọc hẳn
                }
                let empty_row = || max_col.map(|m| vec![OCell::Trong; m.max(0) as usize]).unwrap_or_default();
                for _ in counter..idx {
                    counter += 1;
                    ra.push(empty_row());
                }
                if counter <= idx {
                    ra.push(get_row(cells, max_col));
                    counter += 1;
                }
            }
            _ => {}
        }
    }
    let (max_col, max_row) = dim.unwrap_or((None, None));
    if let Some(m) = max_row {
        if m < idx {
            for _ in counter..=m {
                ra.push(max_col.map(|c| vec![OCell::Trong; c.max(0) as usize]).unwrap_or_default());
            }
        }
    }
    Ok(ra)
}

/// `ReadOnlyWorksheet._get_row(row, 1, max_col, values_only=True)`.
fn get_row(cells: Vec<OCot>, max_col: Option<i64>) -> Vec<OCell> {
    if cells.is_empty() && max_col.is_none() {
        return Vec::new();
    }
    let max_col = max_col.unwrap_or_else(|| cells.last().map(|c| c.cot).unwrap_or(0));
    let mut ra = vec![OCell::Trong; max_col.max(0) as usize];
    for c in cells {
        if 1 <= c.cot && c.cot <= max_col {
            ra[(c.cot - 1) as usize] = c.gia_tri;
        }
    }
    ra
}

/// `wb.sheetnames` của file.
pub fn ten_sheet(path: &Path) -> Result<Vec<String>, ExcelLoi> {
    Ok(Workbook::mo(path)?.sheetnames())
}

/// Đọc một sheet theo tên (phân biệt hoa/thường như `wb[ten]`); không có → None.
pub fn doc_sheet(path: &Path, ten: &str, data_only: bool) -> Result<Option<Sheet>, ExcelLoi> {
    Workbook::mo(path)?.doc(ten, data_only)
}
