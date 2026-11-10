//! Đọc NGỮ NGHĨA một file .xlsx để so hai bản (Python ghi / Rust ghi): giá trị +
//! kiểu, công thức, kiểu ô đã giải (định dạng số, chữ đậm, màu, nền, viền, căn lề),
//! ô gộp, độ rộng cột, thuộc tính dòng, khung cố định, định dạng có điều kiện, tên
//! định nghĩa (vùng in). Viết riêng, không dùng chung code với bộ ghi của bản Rust —
//! một lỗi đọc chung sẽ che lỗi ghi.
use std::collections::{BTreeMap, BTreeSet, HashMap};
use std::fs::File;
use std::io::Read;
use std::path::Path;

use quick_xml::NsReader;
use quick_xml::XmlVersion;
use quick_xml::events::Event;
use quick_xml::name::ResolveResult;

const REL: &str = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

#[derive(Debug, Default, Clone)]
pub struct El {
    pub ns: String,
    pub ten: String,
    pub attrs: Vec<(String, String, String)>,
    pub text: Option<String>,
    pub con: Vec<El>,
}

impl El {
    pub fn get(&self, ten: &str) -> Option<&str> {
        self.attrs.iter().find(|(ns, t, _)| ns.is_empty() && t == ten).map(|(_, _, v)| v.as_str())
    }
    fn get_ns(&self, ns: &str, ten: &str) -> Option<&str> {
        self.attrs.iter().find(|(n, t, _)| n == ns && t == ten).map(|(_, _, v)| v.as_str())
    }
    pub fn con<'a>(&'a self, ten: &'a str) -> impl Iterator<Item = &'a El> + 'a {
        self.con.iter().filter(move |c| c.ten == ten)
    }
    pub fn mot(&self, ten: &str) -> Option<&El> {
        self.con.iter().find(|c| c.ten == ten)
    }
    /// Thuộc tính không namespace, sắp theo tên (để so).
    fn attr_map(&self) -> BTreeMap<String, String> {
        self.attrs.iter().filter(|(ns, _, _)| ns.is_empty()).map(|(_, k, v)| (k.clone(), v.clone())).collect()
    }
    /// Toàn bộ cây dạng chữ chuẩn (thuộc tính sắp xếp) — để so phần tử lạ.
    fn chuan(&self) -> String {
        let mut s = format!("<{}", self.ten);
        for (k, v) in self.attr_map() {
            s += &format!(" {k}={v:?}");
        }
        s.push('>');
        if let Some(t) = &self.text {
            s += t;
        }
        for c in &self.con {
            s += &c.chuan();
        }
        s + &format!("</{}>", self.ten)
    }
}

fn ns_str(r: &ResolveResult) -> String {
    match r {
        ResolveResult::Bound(ns) => ns.0.to_string(),
        _ => String::new(),
    }
}

fn dung<R: std::io::BufRead>(rd: &mut NsReader<R>, st: &quick_xml::events::BytesStart, ns: String, rong: bool)
    -> Result<El, String> {
    let mut el = El { ns, ten: st.local_name().as_ref().to_string(), ..Default::default() };
    for a in st.attributes() {
        let a = a.map_err(|e| e.to_string())?;
        if a.key.as_ref().starts_with("xmlns") {
            continue;
        }
        let (rns, local) = rd.resolver().resolve_attribute(a.key);
        let v = a.normalized_value(XmlVersion::Implicit1_0).map_err(|e| e.to_string())?.into_owned();
        el.attrs.push((ns_str(&rns), local.as_ref().to_string(), v));
    }
    if rong {
        return Ok(el);
    }
    let mut buf = Vec::new();
    let mut chu = String::new();
    let mut co = false;
    loop {
        buf.clear();
        let (rr, ev) = rd.read_resolved_event_into(&mut buf).map_err(|e| e.to_string())?;
        let ns = ns_str(&rr);
        match ev {
            Event::Start(s) => {
                let s = s.into_owned();
                el.con.push(dung(rd, &s, ns, false)?);
            }
            Event::Empty(s) => {
                let s = s.into_owned();
                el.con.push(dung(rd, &s, ns, true)?);
            }
            Event::End(_) => break,
            Event::Text(t) if el.con.is_empty() => {
                chu += &t.xml10_content();
                co = true;
            }
            Event::CData(c) if el.con.is_empty() => {
                chu += &c.into_inner();
                co = true;
            }
            Event::GeneralRef(r) if el.con.is_empty() => {
                co = true;
                match r.resolve_char_ref().map_err(|e| e.to_string())? {
                    Some(c) => chu.push(c),
                    None => chu += match r.into_inner().as_ref() {
                        "amp" => "&",
                        "lt" => "<",
                        "gt" => ">",
                        "quot" => "\"",
                        "apos" => "'",
                        x => return Err(format!("thực thể lạ &{x};")),
                    },
                }
            }
            Event::Eof => return Err("hết file giữa chừng".into()),
            _ => {}
        }
    }
    if co {
        el.text = Some(chu);
    }
    Ok(el)
}

pub fn doc_xml(b: &[u8]) -> Result<El, String> {
    let mut rd = NsReader::from_reader(b);
    let mut buf = Vec::new();
    loop {
        buf.clear();
        let (rr, ev) = rd.read_resolved_event_into(&mut buf).map_err(|e| e.to_string())?;
        let ns = ns_str(&rr);
        match ev {
            Event::Start(s) => {
                let s = s.into_owned();
                return dung(&mut rd, &s, ns, false);
            }
            Event::Empty(s) => {
                let s = s.into_owned();
                return dung(&mut rd, &s, ns, true);
            }
            Event::Eof => return Err("XML rỗng".into()),
            _ => {}
        }
    }
}

/// Giá trị ô.
#[derive(Clone, Debug, PartialEq)]
pub enum GiaTri {
    Trong,
    Chu(String),
    Int(i64),
    Float(f64),
    Bool(bool),
    Loi(String),
    /// "=" + công thức
    CongThuc(String),
}

impl std::fmt::Display for GiaTri {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            GiaTri::Trong => write!(f, "∅"),
            GiaTri::Chu(s) => write!(f, "{s:?}"),
            GiaTri::Int(i) => write!(f, "{i}"),
            GiaTri::Float(x) => write!(f, "{x:?}"),
            GiaTri::Bool(b) => write!(f, "{b}"),
            GiaTri::Loi(s) => write!(f, "lỗi {s}"),
            GiaTri::CongThuc(s) => write!(f, "{s}"),
        }
    }
}

#[derive(Clone, Debug)]
pub struct O {
    pub gia_tri: GiaTri,
    /// Kiểu ô đã giải thành chữ chuẩn (xem `KieuSach::giai`).
    pub kieu: String,
    /// Màu nền (fgColor rgb) — cho test đọc thẳng.
    pub nen_rgb: Option<String>,
    pub dam: bool,
}

#[derive(Clone, Debug, Default)]
pub struct Cf {
    pub sqref: String,
    /// Mỗi luật: chữ chuẩn (thuộc tính + công thức + dxf đã giải).
    pub luat: Vec<String>,
}

#[derive(Clone, Debug, Default)]
pub struct Trang {
    pub ten: String,
    pub o: BTreeMap<(u32, u32), O>,
    pub gop: BTreeSet<String>,
    /// cột (1-based) → (độ rộng, ẩn, kiểu)
    pub cot: BTreeMap<u32, (Option<f64>, bool, String)>,
    /// dòng → thuộc tính đã chuẩn (ht làm tròn, s đã giải)
    pub dong: BTreeMap<u32, BTreeMap<String, String>>,
    pub pane: Option<BTreeMap<String, String>>,
    pub chon: Vec<BTreeMap<String, String>>,
    pub cf: Vec<Cf>,
    pub dimension: Option<String>,
    /// Phần tử khác của worksheet (printOptions, pageMargins, pageSetup…): chữ chuẩn.
    pub khac: Vec<String>,
    /// Kiểu của ô không có trong file (xf 0).
    pub kieu_mac_dinh: String,
}

impl Trang {
    pub fn o(&self, ref_: &str) -> Option<&O> {
        let (r, c) = toa_do(ref_)?;
        self.o.get(&(r, c))
    }
    pub fn gia_tri(&self, ref_: &str) -> GiaTri {
        self.o(ref_).map(|o| o.gia_tri.clone()).unwrap_or(GiaTri::Trong)
    }
    pub fn cao(&self, r: u32) -> Option<f64> {
        self.dong.get(&r).and_then(|d| d.get("ht")).and_then(|v| v.parse().ok())
    }
}

#[derive(Clone, Debug, Default)]
pub struct Sach {
    pub trang: Vec<Trang>,
    /// (tên, localSheetId) → giá trị
    pub ten_dinh_nghia: BTreeMap<(String, String), String>,
    /// số phần externalLink trong gói
    pub lien_ket_ngoai: usize,
}

impl Sach {
    pub fn trang(&self, ten: &str) -> Option<&Trang> {
        self.trang.iter().find(|t| t.ten == ten)
    }
    pub fn dau(&self) -> &Trang {
        &self.trang[0]
    }
    pub fn vung_in(&self, sheet: usize) -> Option<&str> {
        self.ten_dinh_nghia.get(&("_xlnm.Print_Area".to_string(), sheet.to_string())).map(String::as_str)
    }
}

pub fn toa_do(r: &str) -> Option<(u32, u32)> {
    let r = r.replace('$', "");
    let i = r.find(|c: char| c.is_ascii_digit())?;
    let (cs, rs) = r.split_at(i);
    let mut c = 0u32;
    for ch in cs.chars() {
        c = c * 26 + (ch.to_ascii_uppercase() as u32 - 64);
    }
    Some((rs.parse().ok()?, c))
}

pub fn chu_cot(mut n: u32) -> String {
    let mut s = Vec::new();
    while n > 0 {
        s.push((b'A' + ((n - 1) % 26) as u8) as char);
        n = (n - 1) / 26;
    }
    s.into_iter().rev().collect()
}

fn builtin_fmt(id: u32) -> Option<&'static str> {
    Some(match id {
        0 => "General", 1 => "0", 2 => "0.00", 3 => "#,##0", 4 => "#,##0.00",
        5 => "\"$\"#,##0_);(\"$\"#,##0)", 6 => "\"$\"#,##0_);[Red](\"$\"#,##0)",
        7 => "\"$\"#,##0.00_);(\"$\"#,##0.00)", 8 => "\"$\"#,##0.00_);[Red](\"$\"#,##0.00)",
        9 => "0%", 10 => "0.00%", 11 => "0.00E+00", 12 => "# ?/?", 13 => "# ??/??", 14 => "mm-dd-yy",
        15 => "d-mmm-yy", 16 => "d-mmm", 17 => "mmm-yy", 18 => "h:mm AM/PM", 19 => "h:mm:ss AM/PM",
        20 => "h:mm", 21 => "h:mm:ss", 22 => "m/d/yy h:mm", 37 => "#,##0_);(#,##0)",
        38 => "#,##0_);[Red](#,##0)", 39 => "#,##0.00_);(#,##0.00)", 40 => "#,##0.00_);[Red](#,##0.00)",
        45 => "mm:ss", 46 => "[h]:mm:ss", 47 => "mmss.0", 48 => "##0.0E+0", 49 => "@",
        _ => return None,
    })
}

/// Bảng kiểu đã đọc của một file.
struct KieuSach {
    fmt: HashMap<u32, String>,
    fonts: Vec<El>,
    fills: Vec<El>,
    borders: Vec<El>,
    xfs: Vec<El>,
    dxfs: Vec<El>,
}

fn mau(el: Option<&El>) -> String {
    match el {
        None => "-".into(),
        Some(c) => {
            let m = c.attr_map();
            m.iter().map(|(k, v)| format!("{k}:{v}")).collect::<Vec<_>>().join(",")
        }
    }
}

fn bat(el: Option<&El>) -> bool {
    el.is_some_and(|e| !matches!(e.get("val"), Some("0") | Some("false")))
}

impl KieuSach {
    fn font(&self, f: &El) -> String {
        let mut s = Vec::new();
        for k in ["b", "i", "strike", "outline", "shadow", "condense", "extend"] {
            if bat(f.mot(k)) {
                s.push(k.to_string());
            }
        }
        if let Some(u) = f.mot("u") {
            s.push(format!("u={}", u.get("val").unwrap_or("single")));
        }
        for k in ["sz", "name", "family", "scheme", "vertAlign", "charset"] {
            if let Some(v) = f.mot(k).and_then(|e| e.get("val")) {
                s.push(format!("{k}={v}"));
            }
        }
        s.push(format!("color=({})", mau(f.mot("color"))));
        s.join(" ")
    }
    fn fill(&self, f: &El) -> String {
        if let Some(p) = f.mot("patternFill") {
            let t = p.get("patternType").unwrap_or("none");
            if t == "none" {
                return "none".into();
            }
            format!("{t} fg=({}) bg=({})", mau(p.mot("fgColor")), mau(p.mot("bgColor")))
        } else {
            f.con.first().map(|g| g.chuan()).unwrap_or_else(|| "none".into())
        }
    }
    fn border(&self, b: &El) -> String {
        let mut s = Vec::new();
        for k in ["left", "right", "top", "bottom", "diagonal", "vertical", "horizontal"] {
            if let Some(e) = b.mot(k) {
                if let Some(st) = e.get("style") {
                    s.push(format!("{k}={st}:({})", mau(e.mot("color"))));
                }
            }
        }
        for k in ["diagonalUp", "diagonalDown", "outline"] {
            if let Some(v) = b.get(k) {
                s.push(format!("{k}={v}"));
            }
        }
        s.join(" ")
    }
    fn so(&self, id: u32) -> String {
        self.fmt.get(&id).cloned().or_else(|| builtin_fmt(id).map(str::to_string)).unwrap_or_else(|| format!("#{id}"))
    }
    /// Kiểu xf `s` → (chữ chuẩn, nền rgb, đậm).
    fn giai(&self, s: u32) -> (String, Option<String>, bool) {
        let Some(xf) = self.xfs.get(s as usize) else { return (format!("xf#{s}?"), None, false) };
        let n = |k: &str| xf.get(k).and_then(|v| v.parse::<usize>().ok()).unwrap_or(0);
        let font = self.fonts.get(n("fontId"));
        let fill = self.fills.get(n("fillId"));
        let border = self.borders.get(n("borderId"));
        let mut s = format!(
            "fmt={:?} | font={} | fill={} | border={}",
            self.so(n("numFmtId") as u32),
            font.map(|f| self.font(f)).unwrap_or_default(),
            fill.map(|f| self.fill(f)).unwrap_or_else(|| "none".into()),
            border.map(|b| self.border(b)).unwrap_or_default()
        );
        if let Some(a) = xf.mot("alignment") {
            let m: Vec<String> = a.attr_map().into_iter().map(|(k, v)| format!("{k}={v}")).collect();
            if !m.is_empty() {
                s += &format!(" | align={}", m.join(","));
            }
        }
        if let Some(p) = xf.mot("protection") {
            let m: Vec<String> = p.attr_map().into_iter().map(|(k, v)| format!("{k}={v}")).collect();
            if !m.is_empty() {
                s += &format!(" | prot={}", m.join(","));
            }
        }
        if xf.get("quotePrefix").is_some_and(|v| v == "1" || v == "true") {
            s += " | quotePrefix";
        }
        let nen = fill.and_then(|f| f.mot("patternFill")).and_then(|p| p.mot("fgColor")).and_then(|c| c.get("rgb"))
            .map(str::to_string);
        let dam = font.is_some_and(|f| bat(f.mot("b")));
        (s, nen, dam)
    }
    fn dxf(&self, id: usize) -> String {
        let Some(d) = self.dxfs.get(id) else { return format!("dxf#{id}?") };
        let mut s = Vec::new();
        if let Some(f) = d.mot("font") {
            s.push(format!("font={}", self.font(f)));
        }
        if let Some(f) = d.mot("fill") {
            s.push(format!("fill={}", self.fill(f)));
        }
        if let Some(b) = d.mot("border") {
            s.push(format!("border={}", self.border(b)));
        }
        if let Some(n) = d.mot("numFmt") {
            s.push(format!("fmt={:?}", n.get("formatCode").unwrap_or("")));
        }
        s.join(" ")
    }
}

fn doc_zip(z: &mut zip::ZipArchive<File>, ten: &str) -> Option<Vec<u8>> {
    let mut f = z.by_name(ten).ok()?;
    let mut v = Vec::new();
    f.read_to_end(&mut v).ok()?;
    Some(v)
}

fn normpath(p: &str) -> String {
    let mut ds: Vec<&str> = Vec::new();
    for x in p.split('/') {
        match x {
            "" | "." => {}
            ".." => {
                ds.pop();
            }
            x => ds.push(x),
        }
    }
    ds.join("/")
}

fn so_hang(v: &str) -> GiaTri {
    let t = v.trim();
    if t.contains(['.', 'E', 'e']) {
        t.parse().map(GiaTri::Float).unwrap_or_else(|_| GiaTri::Chu(v.into()))
    } else {
        t.parse().map(GiaTri::Int).unwrap_or_else(|_| GiaTri::Chu(v.into()))
    }
}

fn noi_dung_chu(is: &El) -> String {
    let mut s = String::new();
    for c in &is.con {
        match c.ten.as_str() {
            "t" => s += c.text.as_deref().unwrap_or(""),
            "r" => {
                for t in c.con("t") {
                    s += t.text.as_deref().unwrap_or("");
                }
            }
            _ => {}
        }
    }
    s
}

/// Đọc cả file.
pub fn doc(path: &Path) -> Result<Sach, String> {
    let f = File::open(path).map_err(|e| format!("{}: {e}", path.display()))?;
    let mut z = zip::ZipArchive::new(f).map_err(|e| format!("{}: {e}", path.display()))?;
    let ten_file: Vec<String> = z.file_names().filter_map(|t| t.ok().map(|t| t.into_owned())).collect();
    let lien_ket_ngoai = ten_file.iter().filter(|t| t.starts_with("xl/externalLinks/")).count();
    let wb = doc_xml(&doc_zip(&mut z, "xl/workbook.xml").ok_or("thiếu xl/workbook.xml")?)?;
    let rels = doc_xml(&doc_zip(&mut z, "xl/_rels/workbook.xml.rels").ok_or("thiếu rels")?)?;
    let mut rel: HashMap<String, String> = HashMap::new();
    for r in rels.con("Relationship") {
        let tg = r.get("Target").unwrap_or("");
        let p = if let Some(x) = tg.strip_prefix('/') { x.to_string() } else { normpath(&format!("xl/{tg}")) };
        rel.insert(r.get("Id").unwrap_or("").to_string(), p);
    }
    let chuoi: Vec<String> = match doc_zip(&mut z, "xl/sharedStrings.xml") {
        Some(b) => doc_xml(&b)?.con("si").map(noi_dung_chu).collect(),
        None => Vec::new(),
    };
    let st = match doc_zip(&mut z, "xl/styles.xml") {
        Some(b) => doc_xml(&b)?,
        None => El::default(),
    };
    let lay = |cha: &str, con: &str| -> Vec<El> {
        st.mot(cha).map(|k| k.con(con).cloned().collect()).unwrap_or_default()
    };
    let kieu = KieuSach {
        fmt: st.mot("numFmts").map(|k| {
            k.con("numFmt").filter_map(|n| Some((n.get("numFmtId")?.parse().ok()?, n.get("formatCode")?.to_string())))
                .collect()
        }).unwrap_or_default(),
        fonts: lay("fonts", "font"),
        fills: lay("fills", "fill"),
        borders: lay("borders", "border"),
        xfs: lay("cellXfs", "xf"),
        dxfs: lay("dxfs", "dxf"),
    };
    let mut sach = Sach { lien_ket_ngoai, ..Default::default() };
    if let Some(dn) = wb.mot("definedNames") {
        for d in dn.con("definedName") {
            sach.ten_dinh_nghia.insert(
                (d.get("name").unwrap_or("").to_string(), d.get("localSheetId").unwrap_or("").to_string()),
                d.text.clone().unwrap_or_default(),
            );
        }
    }
    let sheets: Vec<(String, String)> = wb.mot("sheets").map(|s| {
        s.con("sheet").map(|x| (x.get("name").unwrap_or("").to_string(),
                               rel.get(x.get_ns(REL, "id").unwrap_or("")).cloned().unwrap_or_default())).collect()
    }).unwrap_or_default();
    for (ten, p) in sheets {
        let ws = doc_xml(&doc_zip(&mut z, &p).ok_or_else(|| format!("thiếu {p}"))?)?;
        sach.trang.push(doc_trang(ten, &ws, &chuoi, &kieu)?);
    }
    Ok(sach)
}

fn doc_trang(ten: String, ws: &El, chuoi: &[String], kieu: &KieuSach) -> Result<Trang, String> {
    let mut t = Trang { ten, kieu_mac_dinh: kieu.giai(0).0, ..Default::default() };
    t.dimension = ws.mot("dimension").and_then(|d| d.get("ref")).map(str::to_string);
    if let Some(sd) = ws.mot("sheetData") {
        for row in sd.con("row") {
            let r: u32 = row.get("r").and_then(|v| v.parse().ok()).ok_or("dòng thiếu r")?;
            let mut a = row.attr_map();
            a.remove("r");
            a.remove("spans");
            if let Some(h) = a.get_mut("ht") {
                *h = format!("{:.4}", h.parse::<f64>().unwrap_or(0.0));
            }
            if let Some(s) = a.remove("s") {
                a.insert("s".into(), kieu.giai(s.parse().unwrap_or(0)).0);
            }
            if a.get("customHeight").is_some_and(|v| v == "1" || v == "true") {
                a.insert("customHeight".into(), "1".into());
            }
            t.dong.insert(r, a);
            for c in row.con("c") {
                let (rr, cc) = toa_do(c.get("r").ok_or("ô thiếu r")?).ok_or("tọa độ lạ")?;
                let s: u32 = c.get("s").and_then(|v| v.parse().ok()).unwrap_or(0);
                let v = c.mot("v").and_then(|v| v.text.clone()).filter(|x| !x.is_empty());
                let gia_tri = if let Some(f) = c.mot("f") {
                    GiaTri::CongThuc(format!("={}", f.text.as_deref().unwrap_or("")))
                } else {
                    match (c.get("t").unwrap_or("n"), v) {
                        ("inlineStr", _) => c.mot("is").map(|i| GiaTri::Chu(noi_dung_chu(i))).unwrap_or(GiaTri::Trong),
                        (_, None) => GiaTri::Trong,
                        ("s", Some(v)) => GiaTri::Chu(chuoi.get(v.parse::<usize>().unwrap_or(usize::MAX)).cloned().unwrap_or_default()),
                        ("str", Some(v)) => GiaTri::Chu(v),
                        ("b", Some(v)) => GiaTri::Bool(v != "0"),
                        ("e", Some(v)) => GiaTri::Loi(v),
                        (_, Some(v)) => so_hang(&v),
                    }
                };
                let (k, nen, dam) = kieu.giai(s);
                t.o.insert((rr, cc), O { gia_tri, kieu: k, nen_rgb: nen, dam });
            }
        }
    }
    if let Some(m) = ws.mot("mergeCells") {
        t.gop = m.con("mergeCell").filter_map(|x| x.get("ref").map(str::to_string)).collect();
    }
    if let Some(cs) = ws.mot("cols") {
        for c in cs.con("col") {
            let (a, b): (u32, u32) = (c.get("min").and_then(|v| v.parse().ok()).unwrap_or(1),
                                       c.get("max").and_then(|v| v.parse().ok()).unwrap_or(1));
            let w = c.get("width").and_then(|v| v.parse().ok());
            let an = c.get("hidden").is_some_and(|v| v == "1" || v == "true");
            let k = c.get("style").map(|s| kieu.giai(s.parse().unwrap_or(0)).0).unwrap_or_default();
            for i in a..=b.min(a + 400) {
                t.cot.insert(i, (w, an, k.clone()));
            }
        }
    }
    if let Some(sv) = ws.mot("sheetViews").and_then(|s| s.mot("sheetView")) {
        t.pane = sv.mot("pane").map(|p| p.attr_map());
        t.chon = sv.con("selection").map(|s| s.attr_map()).collect();
        let mut v = sv.attr_map();
        v.insert("__".into(), "sheetView".into());
        t.khac.push(format!("sheetView {v:?}"));
    }
    for cf in ws.con("conditionalFormatting") {
        let mut luat = Vec::new();
        for r in cf.con("cfRule") {
            let mut a = r.attr_map();
            let dxf = a.remove("dxfId").map(|d| kieu.dxf(d.parse().unwrap_or(usize::MAX)));
            let f: Vec<String> = r.con("formula").map(|x| x.text.clone().unwrap_or_default()).collect();
            let khac: Vec<String> = r.con.iter().filter(|c| c.ten != "formula").map(El::chuan).collect();
            luat.push(format!("{a:?} f={f:?} dxf={dxf:?} {}", khac.join("")));
        }
        t.cf.push(Cf { sqref: cf.get("sqref").unwrap_or("").to_string(), luat });
    }
    for k in ["printOptions", "pageMargins", "pageSetup", "headerFooter", "sheetFormatPr", "sheetPr", "legacyDrawing"] {
        if let Some(e) = ws.mot(k) {
            t.khac.push(e.chuan());
        }
    }
    Ok(t)
}
