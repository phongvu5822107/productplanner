//! Ghi workbook MỚI theo đúng cách openpyxl 3.1.5 ghi `Workbook()` + `wb.save()`:
//! cùng các phần của gói, cùng bảng kiểu (font/fill/xf theo thứ tự dùng lần đầu, định
//! dạng số tự đặt từ 164), cùng cách ghi ô (`cell/_writer.py`: chữ inlineStr, số
//! `"%.16g"`, công thức `<f>…</f><v></v>`), cùng khung cố định và lọc. Vì sao không
//! dùng rust_xlsxwriter: nó ghi độ rộng cột đã cộng lề (42 → 42.7109375) và bảng kiểu
//! mặc định khác — file mở ra khác file bản Python ghi.
use std::collections::BTreeMap;
use std::io::Write;
use std::path::Path;

use crate::excel::translate::{coordinate_to_tuple, get_column_letter};
use crate::py;

const THEME: &str = include_str!("theme1.xml");
const MAU_INDEX: &str = include_str!("mau_index.xml");
const NS_MAIN: &str = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const NS_REL: &str = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

/// Giá trị một ô mới.
#[derive(Clone, Debug, PartialEq)]
pub enum GiaTri {
    Trong,
    /// Chữ (kể cả chữ mở đầu "=" đã ép thành chữ như `_chu` của Python).
    Chu(String),
    /// Số (int hay float của Python đều ghi `"%.16g"`).
    So(f64),
    Bool(bool),
    /// Ô lỗi (`"#N/A"` gán vào ô — data_type 'e').
    Loi(String),
    /// "=" + công thức.
    CongThuc(String),
}

/// `ERROR_CODES` của openpyxl: chuỗi gán vào ô thành kiểu lỗi.
pub const ERROR_CODES: [&str; 7] = ["#NULL!", "#DIV/0!", "#VALUE!", "#REF!", "#NAME?", "#NUM!", "#N/A"];

impl GiaTri {
    /// `cell.value = v` cho một chuỗi: "=…" (dài > 1) là công thức, mã lỗi là lỗi.
    pub fn tu_chu(s: &str) -> GiaTri {
        if s.chars().count() > 1 && s.starts_with('=') {
            GiaTri::CongThuc(s.to_string())
        } else if ERROR_CODES.contains(&s) {
            GiaTri::Loi(s.to_string())
        } else {
            GiaTri::Chu(s.to_string())
        }
    }
}

#[derive(Clone, Debug, Default, PartialEq)]
pub struct Font {
    pub dam: bool,
    /// "RRGGBB" hoặc "AARRGGBB"
    pub mau: Option<String>,
    pub co: Option<f64>,
}

#[derive(Clone, Debug, Default, PartialEq)]
pub struct CanLe {
    pub ngang: Option<String>,
    pub doc: Option<String>,
    pub xuong_dong: bool,
}

/// Kiểu một ô (chỉ các phần app dùng).
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Kieu {
    pub font: Option<Font>,
    /// Nền đặc `PatternFill("solid", fgColor=…)`
    pub nen: Option<String>,
    pub can_le: Option<CanLe>,
    pub dinh_dang: Option<String>,
}

/// Luật định dạng có điều kiện `FormulaRule(formula, font=Font(color), fill=PatternFill(
/// "solid", start_color, end_color))`.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct LuatCf {
    pub cong_thuc: Vec<String>,
    pub mau_chu: Option<String>,
    pub nen: Option<String>,
}

#[derive(Clone, Debug)]
struct O {
    gia_tri: GiaTri,
    xf: usize,
}

#[derive(Clone, Debug, Default)]
pub struct TrangMoi {
    pub ten: String,
    o: BTreeMap<(u32, u32), O>,
    rong: BTreeMap<u32, f64>,
    dong_bang: Option<String>,
    loc: Option<String>,
    cf: Vec<(String, LuatCf)>,
}

/// Mã màu như openpyxl `Color(rgb=…)`: 6 chữ số → thêm "00" đứng trước.
fn mau(rgb: &str) -> String {
    if rgb.len() == 6 { format!("00{rgb}") } else { rgb.to_string() }
}

/// Thoát chữ trong nội dung phần tử XML.
pub fn esc(s: &str) -> String {
    let mut r = String::with_capacity(s.len());
    for c in s.chars() {
        match c {
            '&' => r.push_str("&amp;"),
            '<' => r.push_str("&lt;"),
            '>' => r.push_str("&gt;"),
            '\r' => r.push_str("&#13;"),
            _ => r.push(c),
        }
    }
    r
}

/// Thoát giá trị thuộc tính.
pub fn esc_attr(s: &str) -> String {
    esc(s).replace('"', "&quot;").replace('\n', "&#10;").replace('\t', "&#09;")
}

/// Một `<c>` như `etree_write_cell` của openpyxl. `s` = chỉ số xf (None = không kiểu).
pub fn xml_o(ra: &mut String, r: u32, c: u32, s: Option<usize>, gia_tri: &GiaTri) {
    let toa = format!("{}{r}", get_column_letter(c as i64).expect("cột hợp lệ"));
    let s_attr = s.map(|x| format!(" s=\"{x}\"")).unwrap_or_default();
    let t = match gia_tri {
        GiaTri::Chu(_) => " t=\"inlineStr\"",
        GiaTri::CongThuc(_) => "",
        GiaTri::Bool(_) => " t=\"b\"",
        GiaTri::Loi(_) => " t=\"e\"",
        GiaTri::So(_) | GiaTri::Trong => " t=\"n\"",
    };
    let mo = format!("<c r=\"{toa}\"{s_attr}{t}>");
    match gia_tri {
        GiaTri::Trong => ra.push_str(&format!("{mo}</c>")),
        GiaTri::Chu(v) if v.is_empty() => ra.push_str(&format!("{mo}</c>")),
        GiaTri::Chu(v) => {
            let gon = py::strip(v);
            let giu = if !gon.is_empty() && gon != v { " xml:space=\"preserve\"" } else { "" };
            ra.push_str(&format!("{mo}<is><t{giu}>{}</t></is></c>", esc(v)));
        }
        GiaTri::CongThuc(f) => ra.push_str(&format!("{mo}<f>{}</f><v></v></c>", esc(&f[1..]))),
        // `safe_string` của openpyxl: nan / inf ghi chữ rỗng.
        GiaTri::So(x) if !x.is_finite() => ra.push_str(&format!("{mo}<v></v></c>")),
        GiaTri::So(x) => ra.push_str(&format!("{mo}<v>{}</v></c>", py::fmt_g16(*x))),
        GiaTri::Bool(b) => ra.push_str(&format!("{mo}<v>{}</v></c>", if *b { 1 } else { 0 })),
        GiaTri::Loi(e) => ra.push_str(&format!("{mo}<v>{}</v></c>", esc(e))),
    }
}

/// `quote_sheetname` của openpyxl trong tên định nghĩa.
pub fn ten_sheet_trich(ten: &str) -> String {
    format!("'{}'", ten.replace('\'', "''"))
}

/// `absolute_coordinate`: "A1:B2" → "$A$1:$B$2".
pub fn tuyet_doi(vung: &str) -> String {
    vung.split(':')
        .map(|o| {
            let i = o.find(|c: char| c.is_ascii_digit()).unwrap_or(o.len());
            format!("${}${}", &o[..i], &o[i..])
        })
        .collect::<Vec<_>>()
        .join(":")
}

/// Pane + selection cho `ws.freeze_panes = o` (setter của openpyxl) trên một
/// sheetView có danh sách selection `chon` (mỗi selection: thuộc tính theo thứ tự).
pub fn dong_bang(o: &str, chon: &mut Vec<Vec<(String, String)>>) -> Option<Vec<(String, String)>> {
    if o == "A1" || o.is_empty() {
        return None;
    }
    let (row, col) = coordinate_to_tuple(o).ok()?;
    let mut pane: Vec<(String, String)> = Vec::new();
    let mut active = "topRight";
    let dat = |sel: &mut Vec<(String, String)>, v: &str| {
        match sel.iter_mut().find(|(k, _)| k == "pane") {
            Some(x) => x.1 = v.to_string(),
            None => sel.insert(0, ("pane".into(), v.into())),
        }
    };
    if chon.is_empty() {
        chon.push(vec![("activeCell".into(), "A1".into()), ("sqref".into(), "A1".into())]);
    }
    dat(&mut chon[0], "topRight");
    if col > 1 {
        pane.push(("xSplit".into(), (col - 1).to_string()));
    }
    if row > 1 {
        pane.push(("ySplit".into(), (row - 1).to_string()));
        active = "bottomLeft";
        dat(&mut chon[0], "bottomLeft");
        if col > 1 {
            dat(&mut chon[0], "bottomRight");
            active = "bottomRight";
        }
    }
    if row > 1 && col > 1 {
        chon.insert(0, vec![("pane".into(), "topRight".into())]);
        chon.insert(1, vec![("pane".into(), "bottomLeft".into())]);
    }
    pane.push(("topLeftCell".into(), o.to_string()));
    pane.push(("activePane".into(), active.into()));
    pane.push(("state".into(), "frozen".into()));
    Some(pane)
}

pub fn attrs_xml(a: &[(String, String)]) -> String {
    a.iter().map(|(k, v)| format!(" {k}=\"{}\"", esc_attr(v))).collect()
}

/// Mã định dạng có sẵn của Excel → id (BUILTIN_FORMATS_REVERSE).
fn builtin_id(code: &str) -> Option<u32> {
    (0..=49).find(|&i| super::ngay::builtin_format_code(i as i64) == Some(code))
}

#[derive(Default)]
struct BangKieu {
    fonts: Vec<String>,
    fills: Vec<String>,
    numfmts: Vec<String>,
    xfs: Vec<String>,
    dxfs: Vec<String>,
}

impl BangKieu {
    fn moi() -> Self {
        BangKieu {
            fonts: vec!["<font><name val=\"Calibri\"/><family val=\"2\"/><color theme=\"1\"/><sz val=\"11\"/><scheme val=\"minor\"/></font>".into()],
            fills: vec!["<fill><patternFill/></fill>".into(), "<fill><patternFill patternType=\"gray125\"/></fill>".into()],
            numfmts: Vec::new(),
            xfs: vec![Self::xf(0, 0, 0, None)],
            dxfs: Vec::new(),
        }
    }
    fn them(ds: &mut Vec<String>, x: String) -> usize {
        match ds.iter().position(|y| *y == x) {
            Some(i) => i,
            None => {
                ds.push(x);
                ds.len() - 1
            }
        }
    }
    fn font_xml(f: &Font) -> String {
        let mut s = String::from("<font>");
        if f.dam {
            s += "<b val=\"1\"/>";
        }
        if let Some(m) = &f.mau {
            s += &format!("<color rgb=\"{}\"/>", mau(m));
        }
        if let Some(c) = f.co {
            s += &format!("<sz val=\"{}\"/>", py::fmt_g16(c));
        }
        s + "</font>"
    }
    fn xf(num: u32, font: usize, fill: usize, can: Option<&CanLe>) -> String {
        let mut s = format!("<xf numFmtId=\"{num}\" fontId=\"{font}\" fillId=\"{fill}\" borderId=\"0\"");
        if can.is_some() {
            s += " applyAlignment=\"1\"";
        }
        s += " pivotButton=\"0\" quotePrefix=\"0\" xfId=\"0\"";
        match can {
            None => s + "/>",
            Some(a) => {
                let mut at = String::new();
                if let Some(h) = &a.ngang {
                    at += &format!(" horizontal=\"{h}\"");
                }
                if let Some(v) = &a.doc {
                    at += &format!(" vertical=\"{v}\"");
                }
                if a.xuong_dong {
                    at += " wrapText=\"1\"";
                }
                s + &format!("><alignment{at}/></xf>")
            }
        }
    }
    fn xf_cua(&mut self, k: &Kieu) -> usize {
        let font = k.font.as_ref().map(|f| Self::them(&mut self.fonts, Self::font_xml(f))).unwrap_or(0);
        let fill = k.nen.as_ref().map(|n| {
            Self::them(&mut self.fills, format!("<fill><patternFill patternType=\"solid\"><fgColor rgb=\"{}\"/></patternFill></fill>", mau(n)))
        }).unwrap_or(0);
        let num = match &k.dinh_dang {
            None => 0,
            Some(code) => builtin_id(code).unwrap_or_else(|| 164 + Self::them(&mut self.numfmts, code.clone()) as u32),
        };
        Self::them(&mut self.xfs, Self::xf(num, font, fill, k.can_le.as_ref()))
    }
    fn dxf_cua(&mut self, l: &LuatCf) -> usize {
        let mut s = String::from("<dxf>");
        if let Some(m) = &l.mau_chu {
            s += &format!("<font><color rgb=\"{}\"/></font>", mau(m));
        }
        if let Some(n) = &l.nen {
            let n = mau(n);
            s += &format!("<fill><patternFill patternType=\"solid\"><fgColor rgb=\"{n}\"/><bgColor rgb=\"{n}\"/></patternFill></fill>");
        }
        s += "</dxf>";
        self.dxfs.push(s);
        self.dxfs.len() - 1
    }
    fn xml(&self) -> String {
        let mut s = format!("<styleSheet xmlns=\"{NS_MAIN}\"><numFmts count=\"{}\">", self.numfmts.len());
        for (i, f) in self.numfmts.iter().enumerate() {
            s += &format!("<numFmt numFmtId=\"{}\" formatCode=\"{}\"/>", 164 + i, esc_attr(f));
        }
        s += "</numFmts>";
        s += &format!("<fonts count=\"{}\">{}</fonts>", self.fonts.len(), self.fonts.concat());
        s += &format!("<fills count=\"{}\">{}</fills>", self.fills.len(), self.fills.concat());
        s += "<borders count=\"1\"><border><left/><right/><top/><bottom/><diagonal/></border></borders>";
        s += "<cellStyleXfs count=\"1\"><xf numFmtId=\"0\" fontId=\"0\" fillId=\"0\" borderId=\"0\"/></cellStyleXfs>";
        s += &format!("<cellXfs count=\"{}\">{}</cellXfs>", self.xfs.len(), self.xfs.concat());
        s += "<cellStyles count=\"1\"><cellStyle name=\"Normal\" xfId=\"0\" builtinId=\"0\" hidden=\"0\"/></cellStyles>";
        if !self.dxfs.is_empty() {
            s += &format!("<dxfs count=\"{}\">{}</dxfs>", self.dxfs.len(), self.dxfs.concat());
        }
        s += "<tableStyles count=\"0\" defaultTableStyle=\"TableStyleMedium9\" defaultPivotStyle=\"PivotStyleLight16\"/>";
        s + MAU_INDEX.trim_end() + "</styleSheet>"
    }
}

/// Workbook mới.
pub struct SachMoi {
    trang: Vec<TrangMoi>,
    kieu: BangKieu,
}

impl Default for SachMoi {
    fn default() -> Self {
        Self::new()
    }
}

impl SachMoi {
    pub fn new() -> Self {
        SachMoi { trang: Vec::new(), kieu: BangKieu::moi() }
    }

    /// `wb.active` (lần đầu) / `wb.create_sheet(ten)`.
    pub fn them_trang(&mut self, ten: &str) -> usize {
        self.trang.push(TrangMoi { ten: ten.to_string(), ..Default::default() });
        self.trang.len() - 1
    }

    /// `ws.cell(r, c, value)` (+ gán kiểu). Ô `Trong` không kiểu vẫn "tồn tại" như openpyxl
    /// (tính vào dimension) nhưng không được ghi.
    pub fn dat(&mut self, t: usize, r: u32, c: u32, gia_tri: GiaTri, kieu: &Kieu) {
        let xf = self.kieu.xf_cua(kieu);
        self.trang[t].o.insert((r, c), O { gia_tri, xf });
    }

    /// Đổi kiểu một ô đã có (hoặc tạo ô rỗng) — `o.font = …`, `o.fill = …`.
    pub fn dat_kieu(&mut self, t: usize, r: u32, c: u32, kieu: &Kieu) {
        let xf = self.kieu.xf_cua(kieu);
        let o = self.trang[t].o.entry((r, c)).or_insert(O { gia_tri: GiaTri::Trong, xf: 0 });
        o.xf = xf;
    }

    pub fn rong_cot(&mut self, t: usize, c: u32, rong: f64) {
        self.trang[t].rong.insert(c, rong);
    }

    pub fn dong_bang(&mut self, t: usize, o: &str) {
        self.trang[t].dong_bang = Some(o.to_string());
    }

    pub fn loc(&mut self, t: usize, vung: &str) {
        self.trang[t].loc = Some(vung.to_string());
    }

    /// `ws.conditional_formatting.add(vung, FormulaRule(…))`.
    pub fn cf(&mut self, t: usize, vung: &str, luat: LuatCf) {
        self.trang[t].cf.push((vung.to_string(), luat));
    }

    fn xml_trang(&mut self, i: usize) -> String {
        let t = self.trang[i].clone();
        let dim = if t.o.is_empty() {
            "A1:A1".to_string()
        } else {
            let (r0, r1) = (t.o.keys().map(|k| k.0).min().unwrap(), t.o.keys().map(|k| k.0).max().unwrap());
            let (c0, c1) = (t.o.keys().map(|k| k.1).min().unwrap(), t.o.keys().map(|k| k.1).max().unwrap());
            format!("{}{r0}:{}{r1}", get_column_letter(c0 as i64).unwrap(), get_column_letter(c1 as i64).unwrap())
        };
        let mut s = format!("<worksheet xmlns=\"{NS_MAIN}\"><sheetPr><outlinePr summaryBelow=\"1\" summaryRight=\"1\"/><pageSetUpPr/></sheetPr><dimension ref=\"{dim}\"/><sheetViews><sheetView workbookViewId=\"0\">");
        let mut chon: Vec<Vec<(String, String)>> = vec![vec![("activeCell".into(), "A1".into()), ("sqref".into(), "A1".into())]];
        if let Some(o) = &t.dong_bang {
            if let Some(p) = dong_bang(o, &mut chon) {
                s += &format!("<pane{}/>", attrs_xml(&p));
            }
        }
        for c in &chon {
            s += &format!("<selection{}/>", attrs_xml(c));
        }
        s += "</sheetView></sheetViews><sheetFormatPr baseColWidth=\"8\" defaultRowHeight=\"15\"/>";
        if !t.rong.is_empty() {
            s += "<cols>";
            for (c, w) in &t.rong {
                s += &format!("<col width=\"{}\" customWidth=\"1\" min=\"{c}\" max=\"{c}\"/>", py::fmt_g16(*w));
            }
            s += "</cols>";
        }
        s += "<sheetData>";
        let mut r_hien: Option<u32> = None;
        for (&(r, c), o) in &t.o {
            if r_hien != Some(r) {
                if r_hien.is_some() {
                    s += "</row>";
                }
                s += &format!("<row r=\"{r}\">");
                r_hien = Some(r);
            }
            if o.gia_tri == GiaTri::Trong && o.xf == 0 {
                continue;
            }
            xml_o(&mut s, r, c, (o.xf != 0).then_some(o.xf), &o.gia_tri);
        }
        if r_hien.is_some() {
            s += "</row>";
        }
        s += "</sheetData>";
        if let Some(v) = &t.loc {
            s += &format!("<autoFilter ref=\"{v}\"/>");
        }
        let mut uu_tien = 0;
        for (vung, luat) in &t.cf {
            uu_tien += 1;
            let dxf = self.kieu.dxf_cua(luat);
            let f: String = luat.cong_thuc.iter().map(|x| format!("<formula>{}</formula>", esc(x))).collect();
            s += &format!("<conditionalFormatting sqref=\"{vung}\"><cfRule type=\"expression\" priority=\"{uu_tien}\" dxfId=\"{dxf}\">{f}</cfRule></conditionalFormatting>");
        }
        s + "<pageMargins left=\"0.75\" right=\"0.75\" top=\"1\" bottom=\"1\" header=\"0.5\" footer=\"0.5\"/></worksheet>"
    }

    /// `wb.save(path)`. Ghi hỏng giữa chừng → xoá file dở.
    pub fn luu(mut self, path: &Path, bay_gio_utc: chrono::NaiveDateTime) -> Result<(), String> {
        let trang: Vec<String> = (0..self.trang.len()).map(|i| self.xml_trang(i)).collect();
        let n = self.trang.len();
        let mut ten_dn = String::new();
        for (i, t) in self.trang.iter().enumerate() {
            if let Some(v) = &t.loc {
                ten_dn += &format!("<definedName name=\"_xlnm._FilterDatabase\" localSheetId=\"{i}\" hidden=\"1\">{}!{}</definedName>",
                                   esc(&ten_sheet_trich(&t.ten)), tuyet_doi(v));
            }
        }
        let ten_dn = if ten_dn.is_empty() { "<definedNames/>".to_string() } else { format!("<definedNames>{ten_dn}</definedNames>") };
        let sheets: String = self.trang.iter().enumerate().map(|(i, t)| {
            format!("<sheet xmlns:r=\"{NS_REL}\" name=\"{}\" sheetId=\"{}\" state=\"visible\" r:id=\"rId{}\"/>", esc_attr(&t.ten), i + 1, i + 1)
        }).collect();
        let workbook = format!("<workbook xmlns=\"{NS_MAIN}\"><workbookPr/><workbookProtection/><bookViews><workbookView visibility=\"visible\" minimized=\"0\" showHorizontalScroll=\"1\" showVerticalScroll=\"1\" showSheetTabs=\"1\" tabRatio=\"600\" firstSheet=\"0\" activeTab=\"0\" autoFilterDateGrouping=\"1\"/></bookViews><sheets>{sheets}</sheets>{ten_dn}<calcPr calcId=\"124519\" fullCalcOnLoad=\"1\"/></workbook>");
        let mut rels = String::from("<Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\">");
        for i in 1..=n {
            rels += &format!("<Relationship Type=\"{NS_REL}/worksheet\" Target=\"/xl/worksheets/sheet{i}.xml\" Id=\"rId{i}\"/>");
        }
        rels += &format!("<Relationship Type=\"{NS_REL}/styles\" Target=\"styles.xml\" Id=\"rId{}\"/><Relationship Type=\"{NS_REL}/theme\" Target=\"theme/theme1.xml\" Id=\"rId{}\"/></Relationships>", n + 1, n + 2);
        let gio = bay_gio_utc.format("%Y-%m-%dT%H:%M:%SZ");
        let core = format!("<cp:coreProperties xmlns:cp=\"http://schemas.openxmlformats.org/package/2006/metadata/core-properties\"><dc:creator xmlns:dc=\"http://purl.org/dc/elements/1.1/\">openpyxl</dc:creator><dcterms:created xmlns:dcterms=\"http://purl.org/dc/terms/\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" xsi:type=\"dcterms:W3CDTF\">{gio}</dcterms:created><dcterms:modified xmlns:dcterms=\"http://purl.org/dc/terms/\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" xsi:type=\"dcterms:W3CDTF\">{gio}</dcterms:modified></cp:coreProperties>");
        let app = "<Properties xmlns=\"http://schemas.openxmlformats.org/officeDocument/2006/extended-properties\"><Application>Microsoft Excel Compatible / Openpyxl 3.1.5</Application><AppVersion>3.1</AppVersion></Properties>";
        let mut ct = String::from("<Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\"><Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/><Default Extension=\"xml\" ContentType=\"application/xml\"/><Override PartName=\"/xl/styles.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml\"/><Override PartName=\"/xl/theme/theme1.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.theme+xml\"/><Override PartName=\"/docProps/core.xml\" ContentType=\"application/vnd.openxmlformats-package.core-properties+xml\"/><Override PartName=\"/docProps/app.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.extended-properties+xml\"/>");
        for i in 1..=n {
            ct += &format!("<Override PartName=\"/xl/worksheets/sheet{i}.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml\"/>");
        }
        ct += "<Override PartName=\"/xl/workbook.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml\"/></Types>";
        let rels_goc = "<Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\"><Relationship Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument\" Target=\"xl/workbook.xml\" Id=\"rId1\"/><Relationship Type=\"http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties\" Target=\"docProps/core.xml\" Id=\"rId2\"/><Relationship Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties\" Target=\"docProps/app.xml\" Id=\"rId3\"/></Relationships>";

        let mut phan: Vec<(String, String)> = vec![
            ("docProps/app.xml".into(), app.into()),
            ("docProps/core.xml".into(), core),
            ("xl/theme/theme1.xml".into(), THEME.into()),
        ];
        for (i, x) in trang.into_iter().enumerate() {
            phan.push((format!("xl/worksheets/sheet{}.xml", i + 1), x));
        }
        phan.push(("xl/styles.xml".into(), self.kieu.xml()));
        phan.push(("_rels/.rels".into(), rels_goc.into()));
        phan.push(("xl/workbook.xml".into(), workbook));
        phan.push(("xl/_rels/workbook.xml.rels".into(), rels));
        phan.push(("[Content_Types].xml".into(), ct));
        ghi_zip(path, phan.iter().map(|(a, b)| (a.as_str(), b.as_bytes())))
    }
}

/// Ghi một gói zip (deflate); lỗi → xoá file dở.
pub fn ghi_zip<'a>(path: &Path, phan: impl Iterator<Item = (&'a str, &'a [u8])>) -> Result<(), String> {
    let lam = || -> Result<(), String> {
        let f = std::fs::File::create(path).map_err(|e| format!("{}: {e}", path.display()))?;
        let mut z = zip::ZipWriter::new(f);
        let opt = zip::write::SimpleFileOptions::default().compression_method(zip::CompressionMethod::Deflated);
        for (ten, du_lieu) in phan {
            z.start_file(ten, opt).map_err(|e| e.to_string())?;
            z.write_all(du_lieu).map_err(|e| e.to_string())?;
        }
        z.finish().map_err(|e| e.to_string())?;
        Ok(())
    };
    let kq = lam();
    if kq.is_err() {
        let _ = std::fs::remove_file(path);
    }
    kq
}
