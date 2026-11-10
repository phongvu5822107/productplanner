//! Đầu vào khung BOM → danh sách dòng — port `app/bom/doc.py`.
//!
//! Excel/CSV: tìm dòng tiêu đề trong 15 dòng đầu; không có tiêu đề thì cột nhiều ô chữ nhất là
//! tên. Chữ dán: mỗi dòng một mục, tab tách cột (copy từ Excel). Ảnh/PDF không đọc ở đây —
//! Claude đọc ra JSON rồi qua `tu_json`.
//!
//! Regex của bản Python viết tay lại với đúng nghĩa của `re` (\d = chữ số thập phân Unicode,
//! \s = `str.isspace`, \b theo `str.isalnum` + "_"). CSV đọc như `open(…, encoding="utf-8-sig",
//! newline="")` + `csv.reader` (giải mã theo khúc 8192 byte như TextIOWrapper — vị trí trong
//! câu UnicodeDecodeError y như Python).
use std::path::Path;

use serde_json::{Map, Value, json};

use crate::excel::{OCell, Workbook};
use crate::py::{self, PyLoi};
use crate::search::la_truthy;

/// `DUOI`: đuôi file → loại đầu vào.
pub const DUOI: [(&str, &str); 8] = [(".xlsx", "excel"), (".xlsm", "excel"), (".csv", "csv"), (".png", "image"),
                                     (".jpg", "image"), (".jpeg", "image"), (".webp", "image"), (".pdf", "pdf")];

/// Một dòng BOM đọc được. `sl` = số đọc được (float) khi `co_sl`, không thì 1 (int của Python).
#[derive(Debug, Clone, PartialEq)]
pub struct DongVao {
    pub stt: i64,
    pub ten: String,
    pub ma: String,
    pub hang: String,
    pub dvt: String,
    pub sl: f64,
    pub co_sl: bool,
    pub nhom: bool,
}

impl DongVao {
    fn moi(stt: usize, ten: String, ma: String, hang: String, dvt: String, sl: Option<f64>) -> DongVao {
        let nhom = la_nhom(&ten, &ma, sl);
        DongVao { stt: stt as i64, ten, ma, hang, dvt, sl: sl.unwrap_or(1.0), co_sl: sl.is_some(), nhom }
    }

    /// `sl` như bản Python giữ: float đọc được, hoặc int 1 (`sl or 1`).
    pub fn sl_json(&self) -> Value {
        if self.co_sl { py::so_thuc(self.sl) } else { json!(1) }
    }

    /// `dataclasses.asdict(d)`.
    pub fn to_json(&self) -> Value {
        let mut m = Map::new();
        for (k, v) in [("stt", json!(self.stt)), ("ten", json!(self.ten)), ("ma", json!(self.ma)), ("hang", json!(self.hang)),
                       ("dvt", json!(self.dvt)), ("sl", self.sl_json()), ("co_sl", json!(self.co_sl)),
                       ("nhom", json!(self.nhom))] {
            m.insert(k.into(), v);
        }
        Value::Object(m)
    }
}

// --- chữ ---------------------------------------------------------------------------------------

/// `re.sub(r"\s+", " ", s)`.
fn gom_khoang(s: &str) -> String {
    let mut ra = String::with_capacity(s.len());
    let mut trong = false;
    for c in s.chars() {
        if py::isspace(c) {
            if !trong {
                ra.push(' ');
            }
            trong = true;
        } else {
            ra.push(c);
            trong = false;
        }
    }
    ra
}

/// `_phang`: bỏ dấu (NFD, đ→d, bỏ Mn), "_" thành cách, gom khoảng trắng, viết hoa.
fn phang(s: &str) -> String {
    let s = py::nfd(s).replace('đ', "d").replace('Đ', "D");
    let s = py::bo_mn(&s).replace('_', " ");
    py::upper(py::strip(&gom_khoang(&s)))
}

/// `_chu` cho chữ đã `str()`: gom khoảng trắng + strip.
fn chu(s: &str) -> String {
    py::strip(&gom_khoang(s)).to_string()
}

/// `_chu(v)` cho ô: None → "".
fn chu_o(o: Option<&OCell>) -> String {
    o.and_then(OCell::py_str).map(|s| chu(&s)).unwrap_or_default()
}

/// `_chu(d.get(k))` cho giá trị JSON: None → "", còn lại `str(v)`.
fn chu_json(v: Option<&Value>) -> String {
    match v {
        None | Some(Value::Null) => String::new(),
        Some(v) => chu(&py::str_json(v)),
    }
}

fn la_so(c: char) -> bool {
    py::thap_phan(c).is_some()
}

/// Ký tự "từ" của `\b` trong `re` (str): `isalnum()` hoặc "_".
fn la_tu(c: char) -> bool {
    c == '_' || py::isalnum(c)
}

// --- số lượng ----------------------------------------------------------------------------------

/// `re.fullmatch(r"\d{1,3}([.,]\d{3})+", s)` — nhóm nghìn: 1,478 / 1.478 / 1.234.567.
fn la_nhom_nghin(s: &str) -> bool {
    let nhom: Vec<&str> = s.split(['.', ',']).collect();
    nhom.len() >= 2
        && (1..=3).contains(&nhom[0].chars().count())
        && nhom[0].chars().all(la_so)
        && nhom[1..].iter().all(|g| g.chars().count() == 3 && g.chars().all(la_so))
}

/// `_so_luong`: số từ ô SL — 104, 104.0, "1,478", "10 cái". Không có số (hoặc ≤ 0) → None.
pub fn so_luong(v: &Value) -> Option<f64> {
    match v {
        Value::Null | Value::Bool(_) => None,
        Value::Number(n) => n.as_f64().filter(|x| *x > 0.0),
        khac => so_luong_chu(&py::str_json(khac)),
    }
}

/// `_so_luong` cho chuỗi: `re.search(r"\d[\d.,]*")` → bỏ dấu nhóm nghìn hoặc "," → "." →
/// `float()`.
pub fn so_luong_chu(s: &str) -> Option<f64> {
    let dau = s.char_indices().find(|(_, c)| la_so(*c))?.0;
    let het = s[dau..].char_indices().find(|(_, c)| !(la_so(*c) || *c == '.' || *c == ','))
        .map(|(i, _)| dau + i).unwrap_or(s.len());
    let m = &s[dau..het];
    let t = if la_nhom_nghin(m) { m.replace(['.', ','], "") } else { m.replace(',', ".") };
    py::float_str(&t).filter(|n| *n > 0.0)
}

/// `_so_luong` cho một ô Excel/CSV.
fn so_luong_o(o: Option<&OCell>) -> Option<f64> {
    match o {
        None | Some(OCell::Trong) | Some(OCell::Bool(_)) => None,
        Some(OCell::Int(i)) => (*i > 0).then_some(*i as f64),
        Some(OCell::Float(f)) => (*f > 0.0).then_some(*f),
        Some(khac) => so_luong_chu(&khac.py_str().unwrap_or_default()),
    }
}

// --- dòng nhóm ---------------------------------------------------------------------------------

/// `_DAU_NHOM.search(t)`: `^(TU|PHAN|HANG MUC|NHOM|KHU|TANG|PHONG)\b|^([IVX]+|[A-Z])[.)]\s`.
fn dau_nhom_phang(t: &str) -> bool {
    for w in ["TU", "PHAN", "HANG MUC", "NHOM", "KHU", "TANG", "PHONG"] {
        if let Some(sau) = t.strip_prefix(w)
            && !sau.chars().next().is_some_and(la_tu)
        {
            return true;
        }
    }
    let c: Vec<char> = t.chars().collect();
    let duoi = |i: usize| c.get(i).is_some_and(|x| *x == '.' || *x == ')') && c.get(i + 1).is_some_and(|x| py::isspace(*x));
    let k = c.iter().take_while(|x| matches!(x, 'I' | 'V' | 'X')).count();
    (k > 0 && duoi(k)) || (c.first().is_some_and(char::is_ascii_uppercase) && duoi(1))
}

/// Mở đầu như tiêu đề nhóm (Tủ/Phần/Hạng mục/…/số La Mã) — khác "chỉ viết hoa".
pub fn dau_nhom(ten: &str) -> bool {
    dau_nhom_phang(&phang(ten))
}

/// `_la_nhom`: tiêu đề nhóm giữa BOM ("TỦ ĐIỆN MSB", "II. TỦ PHÂN PHỐI") — không mã, không SL,
/// không chữ số, VÀ viết hoa toàn bộ hoặc mở đầu như tiêu đề nhóm.
fn la_nhom(ten: &str, ma: &str, sl: Option<f64>) -> bool {
    if !ma.is_empty() || sl.is_some() || ten.chars().any(la_so) {
        return false;
    }
    let chu: Vec<char> = ten.chars().filter(|c| py::isalpha(*c)).collect();
    (!chu.is_empty() && chu.iter().all(|c| py::isupper(*c))) || dau_nhom(ten)
}

// --- tiêu đề cột ---------------------------------------------------------------------------------

/// Một nhánh của regex `_COT`: chữ cố định, có `\b` hai bên, hoặc `^…$`.
#[derive(Clone, Copy)]
enum Nhanh {
    Chu(&'static str),
    Tu(&'static str),
    CaChuoi(&'static str),
}

const COT: [(&str, &[Nhanh]); 5] = [
    ("ten", &[Nhanh::Tu("TEN"), Nhanh::Chu("QUY CACH"), Nhanh::Chu("MO TA"), Nhanh::Chu("DIEN GIAI"),
              Nhanh::Chu("DESCRIPTION"), Nhanh::Chu("NOI DUNG"), Nhanh::Chu("VAT TU")]),
    ("ma", &[Nhanh::Tu("MA"), Nhanh::Chu("MODEL"), Nhanh::Tu("CODE"), Nhanh::Chu("KY HIEU"), Nhanh::Chu("PART NO")]),
    ("hang", &[Nhanh::Chu("XUAT XU"), Nhanh::Tu("HANG"), Nhanh::Chu("NHAN HIEU"), Nhanh::Chu("BRAND"),
               Nhanh::Chu("ORIGIN"), Nhanh::Chu("MAKER")]),
    ("dvt", &[Nhanh::CaChuoi("DVT"), Nhanh::Chu("DON VI"), Nhanh::Tu("UNIT")]),
    ("sl", &[Nhanh::CaChuoi("SL"), Nhanh::Chu("SO LUONG"), Nhanh::Chu("QTY"), Nhanh::Chu("Q'TY"),
             Nhanh::Chu("QUANTITY")]),
];

/// `re.search(p, t)` cho một mẫu của `_COT`.
fn khop_cot(nhanh: &[Nhanh], t: &str) -> bool {
    nhanh.iter().any(|n| match *n {
        Nhanh::Chu(w) => t.contains(w),
        Nhanh::CaChuoi(w) => t == w || t.strip_suffix('\n') == Some(w),
        Nhanh::Tu(w) => t.match_indices(w).any(|(i, _)| {
            !t[..i].chars().next_back().is_some_and(la_tu) && !t[i + w.len()..].chars().next().is_some_and(la_tu)
        }),
    })
}

/// Cột của các khoá tìm được (`ten`, `ma`, `hang`, `dvt`, `sl`).
#[derive(Default, Clone, Copy)]
struct Cot {
    ten: Option<usize>,
    ma: Option<usize>,
    hang: Option<usize>,
    dvt: Option<usize>,
    sl: Option<usize>,
}

impl Cot {
    fn o(&mut self, k: &str) -> &mut Option<usize> {
        match k {
            "ten" => &mut self.ten,
            "ma" => &mut self.ma,
            "hang" => &mut self.hang,
            "dvt" => &mut self.dvt,
            _ => &mut self.sl,
        }
    }

    fn so_khoa(&self) -> usize {
        [self.ten, self.ma, self.hang, self.dvt, self.sl].iter().filter(|x| x.is_some()).count()
    }
}

/// `_tieu_de`: hàng tiêu đề trong 15 hàng đầu → (cột, hàng dữ liệu đầu).
fn tieu_de(rows: &[Vec<OCell>]) -> Option<(Cot, usize)> {
    for (i, r) in rows.iter().take(15).enumerate() {
        let mut m = Cot::default();
        for (j, v) in r.iter().enumerate() {
            let t = match v {
                OCell::Trong => continue,
                OCell::Chu(s) if s.is_empty() => continue,
                v => phang(&v.py_str().unwrap_or_default()),
            };
            if t.is_empty() {
                continue;
            }
            for (k, p) in COT {
                if m.o(k).is_none() && khop_cot(p, &t) {
                    *m.o(k) = Some(j);
                    break;
                }
            }
        }
        if m.ten.is_some() && m.so_khoa() >= 2 {
            return Some((m, i + 1));
        }
    }
    None
}

/// `re.fullmatch(r"[\d.,\s]+", v)`.
fn chi_so_dau(s: &str) -> bool {
    !s.is_empty() && s.chars().all(|c| la_so(c) || c == '.' || c == ',' || py::isspace(c))
}

/// `_tim_cot`: theo tiêu đề, không thì cột nhiều ô chữ nhất là tên.
fn tim_cot(rows: &[Vec<OCell>]) -> (Cot, usize) {
    if let Some(td) = tieu_de(rows) {
        return td;
    }
    let mut dem: Vec<(usize, usize)> = Vec::new(); // (cột, số ô) theo thứ tự gặp
    for r in rows {
        for (j, v) in r.iter().enumerate() {
            if let OCell::Chu(s) = v
                && !py::strip(s).is_empty()
                && !chi_so_dau(s)
            {
                match dem.iter_mut().find(|(c, _)| *c == j) {
                    Some((_, n)) => *n += 1,
                    None => dem.push((j, 1)),
                }
            }
        }
    }
    // max(dem, key=dem.get): cột gặp trước thắng khi bằng
    let mut ten = 0;
    let mut nhat = 0;
    for (c, n) in &dem {
        if *n > nhat {
            nhat = *n;
            ten = *c;
        }
    }
    (Cot { ten: Some(ten), ..Cot::default() }, 0)
}

/// `_tu_hang`.
fn tu_hang(rows: &[Vec<OCell>]) -> Vec<DongVao> {
    let (cot, dau) = tim_cot(rows);
    let mut out: Vec<DongVao> = Vec::new();
    for r in rows.iter().skip(dau) {
        let g = |j: Option<usize>| j.and_then(|j| r.get(j));
        let ten = chu_o(g(cot.ten));
        if ten.is_empty() {
            continue;
        }
        let ma = chu_o(g(cot.ma));
        let sl = if cot.sl.is_some() { so_luong_o(g(cot.sl)) } else { None };
        let d = DongVao::moi(out.len() + 1, ten, ma, chu_o(g(cot.hang)), chu_o(g(cot.dvt)), sl);
        out.push(d);
    }
    out
}

// --- đuôi file ---------------------------------------------------------------------------------

/// `PurePath(p).name` (Windows: cả "\" và ổ đĩa; bỏ phần "." như pathlib).
pub fn ten_cuoi(p: &str) -> &str {
    let tach = |c: char| c == '/' || (cfg!(windows) && c == '\\');
    let p = if cfg!(windows) && p.chars().nth(1) == Some(':') { &p[p.char_indices().nth(2).map_or(p.len(), |(i, _)| i)..] } else { p };
    p.split(tach).rfind(|x| !x.is_empty() && *x != ".").unwrap_or("")
}

/// `PurePath(p).suffix` (Python 3.13: "a." và ".xlsx" không có đuôi).
pub fn hau_to(p: &str) -> String {
    let ten: Vec<char> = ten_cuoi(p).chars().collect();
    match ten.iter().rposition(|c| *c == '.') {
        Some(i) if i > 0 && i < ten.len() - 1 => ten[i..].iter().collect(),
        _ => String::new(),
    }
}

/// Loại đầu vào theo đuôi file: excel / csv / image / pdf; đuôi lạ → ValueError.
pub fn loai_dau_vao(ten_file: Option<&str>) -> Result<&'static str, PyLoi> {
    let duoi = py::lower(&hau_to(ten_file.unwrap_or("")));
    DUOI.iter().find(|(d, _)| *d == duoi).map(|(_, l)| *l).ok_or_else(|| {
        PyLoi::value(format!("Không đọc được loại file {}", if duoi.is_empty() { "(không đuôi)" } else { &duoi }))
    })
}

// --- CSV ---------------------------------------------------------------------------------------

const BOM: &[u8] = b"\xef\xbb\xbf";

fn loi_giai(phan: &[u8], dau: usize, cuoi: usize, ly_do: &str) -> PyLoi {
    let cau = if cuoi == dau + 1 {
        format!("'utf-8' codec can't decode byte 0x{:02x} in position {dau}: {ly_do}", phan[dau])
    } else {
        format!("'utf-8' codec can't decode bytes in position {dau}-{}: {ly_do}", cuoi - 1)
    };
    PyLoi::new("UnicodeDecodeError", cau)
}

/// Đọc hết file mở bằng `encoding="utf-8-sig"`: TextIOWrapper giải từng khúc 8192 byte (phần
/// dư của ký tự cắt ngang khúc ghép vào khúc sau), nên vị trí lỗi tính trong khúc đang giải.
fn giai_utf8_sig(b: &[u8]) -> Result<String, PyLoi> {
    const KHUC: usize = 8192;
    let mut ra = String::new();
    let mut du: Vec<u8> = Vec::new();
    let mut dau = true;
    let mut pos = 0;
    loop {
        let khuc = &b[pos..(pos + KHUC).min(b.len())];
        pos += khuc.len();
        let het = khuc.is_empty();
        let mut data = std::mem::take(&mut du);
        data.extend_from_slice(khuc);
        let bo = if dau {
            if data.len() < 3 && BOM.starts_with(&data) {
                // chưa đủ để biết có BOM không: chờ khúc sau (hết file thì bỏ luôn, như Python)
                du = data;
                if het {
                    break;
                }
                continue;
            }
            dau = false;
            if data.starts_with(BOM) { 3 } else { 0 }
        } else {
            0
        };
        let phan = &data[bo..];
        match std::str::from_utf8(phan) {
            Ok(s) => ra.push_str(s),
            Err(e) => {
                let v = e.valid_up_to();
                ra.push_str(std::str::from_utf8(&phan[..v]).unwrap_or_default());
                let surrogate_cut = !het && phan.len() - v == 2 && phan[v] == 0xED && (0xA0..=0xBF).contains(&phan[v + 1]);
                match e.error_len() {
                    None if !het => du = phan[v..].to_vec(),
                    _ if surrogate_cut => du = phan[v..].to_vec(),
                    None => return Err(loi_giai(phan, v, phan.len(), "unexpected end of data")),
                    Some(n) => {
                        let ly_do = if matches!(phan[v], 0xC2..=0xF4) { "invalid continuation byte" } else { "invalid start byte" };
                        return Err(loi_giai(phan, v, v + n, ly_do));
                    }
                }
            }
        }
        if het {
            break;
        }
    }
    Ok(ra)
}

/// Dòng của file mở với `newline=""`: kết thúc ở "\n", "\r\n" hoặc "\r", giữ ký tự xuống dòng.
fn tach_dong_csv(s: &str) -> Vec<&str> {
    let b = s.as_bytes();
    let mut ra = Vec::new();
    let (mut dau, mut i) = (0, 0);
    while i < b.len() {
        match b[i] {
            b'\n' => {
                ra.push(&s[dau..=i]);
                dau = i + 1;
            }
            b'\r' => {
                let het = if b.get(i + 1) == Some(&b'\n') { i + 1 } else { i };
                ra.push(&s[dau..=het]);
                i = het;
                dau = het + 1;
            }
            _ => {}
        }
        i += 1;
    }
    if dau < b.len() {
        ra.push(&s[dau..]);
    }
    ra
}

/// `list(csv.reader(f))`, dialect excel mặc định (port `Modules/_csv.c`: strict=False,
/// field_size_limit 131072).
pub fn doc_csv(text: &str) -> Result<Vec<Vec<String>>, PyLoi> {
    #[derive(Clone, Copy, PartialEq)]
    enum Tt {
        DauDong,
        DauO,
        TrongO,
        TrongNgoac,
        NgoacTrongNgoac,
        AnXuongDong,
    }
    const GIOI_HAN: usize = 131_072;
    let mut rows = Vec::new();
    let mut o = String::new();
    let mut dai = 0usize;
    let mut cac_o: Vec<String> = Vec::new();
    let mut st = Tt::DauDong;
    let them = |o: &mut String, dai: &mut usize, c: char| -> Result<(), PyLoi> {
        if *dai >= GIOI_HAN {
            return Err(PyLoi::new("Error", format!("field larger than field limit ({GIOI_HAN})")));
        }
        o.push(c);
        *dai += 1;
        Ok(())
    };
    for dong in tach_dong_csv(text) {
        // None = EOL (hết một dòng vào)
        for c in dong.chars().map(Some).chain(std::iter::once(None)) {
            let xd = matches!(c, Some('\n' | '\r'));
            let mut lai = true;
            while lai {
                lai = false;
                match st {
                    Tt::DauDong => {
                        if c.is_none() {
                        } else if xd {
                            st = Tt::AnXuongDong;
                        } else {
                            st = Tt::DauO;
                            lai = true;
                        }
                    }
                    Tt::DauO => {
                        if xd || c.is_none() {
                            cac_o.push(std::mem::take(&mut o));
                            dai = 0;
                            st = if c.is_none() { Tt::DauDong } else { Tt::AnXuongDong };
                        } else if c == Some('"') {
                            st = Tt::TrongNgoac;
                        } else if c == Some(',') {
                            cac_o.push(std::mem::take(&mut o));
                            dai = 0;
                        } else {
                            them(&mut o, &mut dai, c.unwrap_or_default())?;
                            st = Tt::TrongO;
                        }
                    }
                    Tt::TrongO => {
                        if xd || c.is_none() {
                            cac_o.push(std::mem::take(&mut o));
                            dai = 0;
                            st = if c.is_none() { Tt::DauDong } else { Tt::AnXuongDong };
                        } else if c == Some(',') {
                            cac_o.push(std::mem::take(&mut o));
                            dai = 0;
                            st = Tt::DauO;
                        } else {
                            them(&mut o, &mut dai, c.unwrap_or_default())?;
                        }
                    }
                    Tt::TrongNgoac => {
                        if c.is_none() {
                        } else if c == Some('"') {
                            st = Tt::NgoacTrongNgoac;
                        } else {
                            them(&mut o, &mut dai, c.unwrap_or_default())?;
                        }
                    }
                    Tt::NgoacTrongNgoac => {
                        if c == Some('"') {
                            them(&mut o, &mut dai, '"')?;
                            st = Tt::TrongNgoac;
                        } else if c == Some(',') {
                            cac_o.push(std::mem::take(&mut o));
                            dai = 0;
                            st = Tt::DauO;
                        } else if xd || c.is_none() {
                            cac_o.push(std::mem::take(&mut o));
                            dai = 0;
                            st = if c.is_none() { Tt::DauDong } else { Tt::AnXuongDong };
                        } else {
                            them(&mut o, &mut dai, c.unwrap_or_default())?;
                            st = Tt::TrongO;
                        }
                    }
                    Tt::AnXuongDong => {
                        if xd {
                        } else if c.is_none() {
                            st = Tt::DauDong;
                        } else {
                            return Err(PyLoi::new("Error", "new-line character seen in unquoted field - do you need to \
                                                            open the file with newline=''?"));
                        }
                    }
                }
            }
        }
        if st == Tt::DauDong {
            rows.push(std::mem::take(&mut cac_o));
        }
    }
    // hết file giữa chừng một ô
    if dai != 0 || st == Tt::TrongNgoac {
        cac_o.push(o);
        rows.push(cac_o);
    }
    Ok(rows)
}

/// Đọc bảng BOM từ file Excel (sheet đầu, giá trị đã tính) hoặc CSV.
pub fn doc_bang(path: &Path) -> Result<Vec<DongVao>, PyLoi> {
    let rows: Vec<Vec<OCell>> = if py::lower(&hau_to(&path.to_string_lossy())) == ".csv" {
        let b = std::fs::read(path).map_err(|e| PyLoi::tu_chuoi(&crate::clone::loi_os(&e, &path.to_string_lossy())))?;
        doc_csv(&giai_utf8_sig(&b)?)?.into_iter().map(|r| r.into_iter().map(OCell::Chu).collect()).collect()
    } else {
        let loi = |e: crate::excel::ExcelLoi| PyLoi::tu_chuoi(&e.loi_python());
        let mut wb = Workbook::mo(path).map_err(loi)?;
        let Some(dau) = wb.worksheets().into_iter().next() else {
            return Err(PyLoi::new("IndexError", "list index out of range"));
        };
        wb.doc(&dau, true).map_err(loi)?.map(|s| s.hang).unwrap_or_default()
    };
    Ok(tu_hang(&rows))
}

// --- chữ dán -----------------------------------------------------------------------------------

/// Đơn vị tính hay gặp (đã bỏ dấu, viết hoa) — ô dán chỉ chứa một từ này là ĐVT.
const DVT: [&str; 20] = ["CAI", "BO", "CHIEC", "M", "MET", "CUON", "HOP", "PCS", "PC", "SET", "EA", "CAY", "TAM", "THANH",
                         "CON", "QUA", "DAY", "TU", "UNIT", "UNITS"];

/// `_STT.fullmatch(s)`: `\d{1,4}([.,]\d{1,3})?|[IVXivx]{1,5}|[A-Za-z]`.
fn la_stt(s: &str) -> bool {
    let c: Vec<char> = s.chars().collect();
    let k = c.iter().take_while(|x| la_so(**x)).count();
    let so = (1..=4).contains(&k)
        && (k == c.len()
            || (matches!(c[k], '.' | ',') && (1..=3).contains(&(c.len() - k - 1)) && c[k + 1..].iter().all(|x| la_so(*x))));
    let la_ma = (1..=5).contains(&c.len()) && c.iter().all(|x| "IVXivx".contains(*x));
    so || la_ma || (c.len() == 1 && c[0].is_ascii_alphabetic())
}

/// `re.fullmatch(r"[\d.,]+(\s*\S+)?", s)`.
fn la_o_so(s: &str) -> bool {
    let k = s.chars().take_while(|c| la_so(*c) || *c == '.' || *c == ',').count();
    if k == 0 {
        return false;
    }
    let con: String = s.chars().skip(k).skip_while(|c| py::isspace(*c)).collect();
    let nguyen: usize = s.chars().count() - k;
    nguyen == 0 || (!con.is_empty() && !con.chars().any(py::isspace))
}

/// Chữ dán (thường copy từ Excel: cột cách nhau bằng tab). Có hàng tiêu đề → đọc theo tiêu đề
/// như file. Không có → ô đầu là STT thì bỏ; ô chỉ là đơn vị tính → ĐVT; ô số cuối → SL; còn
/// lại theo thứ tự tên · mã · hãng.
pub fn doc_chu(text: &str) -> Vec<DongVao> {
    let rows: Vec<Vec<String>> = py::splitlines(text).into_iter().filter(|d| !py::strip(d).is_empty())
        .map(|d| d.split('\t').map(|c| py::strip(c).to_string()).collect()).collect();
    if rows.iter().any(|r| r.len() > 1) {
        let o: Vec<Vec<OCell>> = rows.iter().map(|r| r.iter().map(|c| OCell::Chu(c.clone())).collect()).collect();
        if tieu_de(&o).is_some() {
            return tu_hang(&o);
        }
    }
    let mut out: Vec<DongVao> = Vec::new();
    for o in rows {
        let mut o: Vec<String> = if o.len() > 1 && la_stt(&o[0]) { o[1..].to_vec() } else { o };
        let mut dvt = String::new();
        for i in 1..o.len() {
            if DVT.contains(&phang(&o[i]).as_str()) {
                dvt = o.remove(i);
                break;
            }
        }
        let mut sl = None;
        for i in (1..o.len()).rev() {
            if la_o_so(&o[i]) {
                sl = so_luong_chu(&o[i]);
                if sl.is_some() {
                    o.remove(i);
                    break;
                }
            }
        }
        let ten = o.first().map(|t| chu(t)).unwrap_or_default();
        if ten.is_empty() {
            continue;
        }
        let ma = o.get(1).map(|t| chu(t)).unwrap_or_default();
        let hang = o.get(2).map(|t| chu(t)).unwrap_or_default();
        let d = DongVao::moi(out.len() + 1, ten, ma, hang, dvt, sl);
        out.push(d);
    }
    out
}

/// Dòng Claude đọc ra từ ảnh / PDF (JSON) → DongVao.
pub fn tu_json(ds: &Value) -> Result<Vec<DongVao>, PyLoi> {
    // `for d in ds or []`
    let cac: Vec<Value> = if !la_truthy(ds) {
        Vec::new()
    } else {
        match ds {
            Value::Array(a) => a.clone(),
            Value::Object(m) => m.keys().map(|k| json!(k)).collect(),
            Value::String(s) => s.chars().map(|c| json!(c.to_string())).collect(),
            khac => return Err(PyLoi::new("TypeError", format!("'{}' object is not iterable", py::ten_kieu(khac)))),
        }
    };
    let mut out: Vec<DongVao> = Vec::new();
    for d in &cac {
        let Value::Object(d) = d else {
            return Err(PyLoi::new("AttributeError", format!("'{}' object has no attribute 'get'", py::ten_kieu(d))));
        };
        let ten = chu_json(d.get("ten"));
        if ten.is_empty() {
            continue;
        }
        let sl = so_luong(d.get("sl").unwrap_or(&Value::Null));
        let ma = chu_json(d.get("ma"));
        let dong = DongVao::moi(out.len() + 1, ten, ma, chu_json(d.get("hang")), chu_json(d.get("dvt")), sl);
        out.push(dong);
    }
    Ok(out)
}
