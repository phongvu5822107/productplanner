//! Ghi phiếu đề nghị mua hàng từ mẫu: TRÌNH CHIẾU, TRÌNH KÝ, và check_ERP — port
//! `app/dat_hang/xuat.py`.
//!
//! Mẫu nằm trong `mau/` (đã làm sạch bằng lệnh `lam-sach-mau`). Cột được nhận theo
//! TIÊU ĐỀ ở dòng tiêu đề của mẫu, không theo chữ cột — đổi mẫu (thêm/bớt cột) không
//! làm ghi lệch. Công thức của mẫu được giữ: mỗi dòng dữ liệu nhận bản dịch công thức
//! của dòng dữ liệu đầu, nên mở file là Excel tự tính.
//!
//! Mẫu có số dòng dữ liệu cố định (TRÌNH CHIẾU 65, TRÌNH KÝ 4). Danh sách dài hơn thì
//! chèn dòng, ngắn hơn thì xoá dòng thừa; khối "B. Ý KIẾN VÀ PHÊ DUYỆT", chữ ký và các
//! ô gộp của nó đi theo, định dạng có điều kiện và vùng in cũng vậy.
//!
//! Vì sao sửa thẳng XML của mẫu thay vì một thư viện xlsx: mẫu do openpyxl ghi, và
//! openpyxl đọc-rồi-ghi lại nó cho ra đúng từng byte mọi phần của gói trừ sheet1.xml
//! (và vùng in) — kể cả styles.xml. Nên bản Rust giữ nguyên mọi phần, chỉ dựng lại
//! sheet1.xml theo ĐÚNG các bước openpyxl làm: `insert_rows`/`delete_rows` chỉ dời ô
//! (sau khi tạo ô rỗng dày đặc), không đụng công thức ở chỗ khác; chiều cao dòng gắn
//! với SỐ dòng nên code tự dời; ô gộp bỏ gộp rồi gộp lại; định dạng có điều kiện dựng
//! lại. Một thư viện "đúng kiểu Excel" sẽ tự chỉnh tham chiếu — và ra file khác bản
//! Python.
use std::collections::BTreeMap;
use std::io::Read;
use std::path::Path;

use chrono::NaiveDate;
use serde_json::{Map, Value};

use crate::excel::doc::{El, doc_xml, text_content};
use crate::excel::ghi::{self, GiaTri, Kieu, SachMoi, attrs_xml, esc, esc_attr, xml_o};
use crate::excel::translate::{get_column_letter, translate_formula};
use crate::{export, py};

pub struct BoCuc {
    pub file: &'static str,
    /// dòng tiêu đề cột
    pub hdr: i64,
    /// dòng dữ liệu đầu
    pub dau: i64,
    /// số dòng dữ liệu của mẫu
    pub so_mau: i64,
    /// dòng "Số phiếu / Ngày đề nghị / Người đề nghị"
    pub tieu_de_phieu: i64,
    pub goc: &'static str,
}

pub const TRINH_CHIEU: BoCuc = BoCuc { file: "trinh_chieu.xlsx", hdr: 8, dau: 9, so_mau: 65, tieu_de_phieu: 4, goc: "DNMH_TrinhChieu" };
pub const TRINH_KY: BoCuc = BoCuc { file: "trinh_ky.xlsx", hdr: 6, dau: 7, so_mau: 4, tieu_de_phieu: 3, goc: "DNMH_TrinhKy" };

pub fn bo_cuc(loai: &str) -> &'static BoCuc {
    match loai {
        "trinh_chieu" => &TRINH_CHIEU,
        _ => &TRINH_KY,
    }
}

/// khoá → tiền tố tiêu đề (đã chuẩn hoá), có phải khớp đúng nguyên tiêu đề không.
/// "ban" lấy mọi cột "Bán T…" theo thứ tự.
const TIEU_DE: [(&str, &str, bool); 15] = [
    ("stt", "stt", true), ("ma", "mã hàng", true), ("ten", "tên hàng", false),
    ("sku", "sku/non sku", false), ("hang", "hãng", true), ("dvt", "đvt", true),
    ("sl_de_nghi", "sl đề nghị đặt", false), ("ton", "tồn kho hiện tại", false),
    ("dang_vc", "hàng đang vận chuyển", false), ("da_dat_sx", "hàng đã đặt", false),
    ("giu", "số lượng kd giữ", false), ("du_kien_ban", "dự kiến bán hàng", false),
    ("kd_de_xuat", "phòng kinh doanh đề xuất", false), ("ly_do_kd", "lý do (kinh doanh", false),
    ("stock_khach", "stock/", false),
];

// ---------------------------------------------------------------------------
// Mô hình sheet — đúng những gì openpyxl giữ trong `ws._cells` / `row_dimensions`
// ---------------------------------------------------------------------------

#[derive(Clone, Debug)]
pub(crate) struct OMau {
    s: u32,
    pub(crate) gt: GiaTri,
    /// số nguyên (không có "."/"E" trong XML) — cho `str(value)`
    pub(crate) la_int: bool,
}

#[derive(Clone, Debug, Default)]
struct Dim {
    ht: Option<String>,
    /// thuộc tính khác của <row> (trừ r, spans, ht, customHeight), giữ thứ tự
    khac: Vec<(String, String)>,
}

#[derive(Default)]
pub(crate) struct Trang {
    pub(crate) o: BTreeMap<(i64, i64), OMau>,
    dong: BTreeMap<i64, Dim>,
    gop: Vec<String>,
    cf: Vec<(String, Vec<El>)>,
    view: Vec<(String, String)>,
    pane: Option<Vec<(String, String)>>,
    chon: Vec<Vec<(String, String)>>,
}

impl Trang {
    pub(crate) fn cell(&mut self, r: i64, c: i64) -> &mut OMau {
        self.o.entry((r, c)).or_insert(OMau { s: 0, gt: GiaTri::Trong, la_int: false })
    }
    fn dim(&mut self, r: i64) -> &mut Dim {
        self.dong.entry(r).or_default()
    }
    fn max_row(&self) -> i64 {
        self.o.keys().map(|k| k.0).max().unwrap_or(1)
    }
    pub(crate) fn max_column(&self) -> i64 {
        self.o.keys().map(|k| k.1).max().unwrap_or(1)
    }
    fn min_column(&self) -> i64 {
        self.o.keys().map(|k| k.1).min().unwrap_or(1)
    }
    /// `str(cell.value or "")`.
    fn chu_o(&self, r: i64, c: i64) -> String {
        match self.o.get(&(r, c)).map(|o| (&o.gt, o.la_int)) {
            None | Some((GiaTri::Trong, _)) => String::new(),
            Some((GiaTri::Chu(s) | GiaTri::CongThuc(s) | GiaTri::Loi(s), _)) => s.clone(),
            Some((GiaTri::So(x), la_int)) if *x != 0.0 => {
                if la_int { format!("{}", *x as i64) } else { py::float_repr(*x) }
            }
            Some((GiaTri::So(_), _)) => String::new(),
            Some((GiaTri::Bool(b), _)) => if *b { "True".into() } else { String::new() },
        }
    }
    /// `ws.iter_rows(min_row=r)` — tạo mọi ô rỗng trong hình chữ nhật.
    pub(crate) fn day_dac(&mut self, tu_dong: i64) {
        let (max_row, max_col) = (self.max_row(), self.max_column());
        for r in tu_dong..=max_row {
            for c in 1..=max_col {
                self.cell(r, c);
            }
        }
    }
    /// `ws.insert_rows(idx, amount)`.
    fn insert_rows(&mut self, idx: i64, amount: i64) {
        self.day_dac(idx);
        let mut ds: Vec<(i64, i64)> = self.o.keys().filter(|k| k.0 >= idx).copied().collect();
        ds.sort_by(|a, b| b.0.cmp(&a.0));
        for k in ds {
            let o = self.o.remove(&k).unwrap();
            self.o.insert((k.0 + amount, k.1), o);
        }
    }
    /// `ws.delete_rows(idx, amount)` — dời lên bằng GHI ĐÈ, rồi xoá "gutter" cuối.
    fn delete_rows(&mut self, idx: i64, amount: i64) {
        let max_row = self.max_row();
        let gutter = (max_row + 1 - amount).max(idx)..=(idx + amount).min(max_row);
        let tu = idx + amount;
        self.day_dac(tu);
        let ds: Vec<(i64, i64)> = self.o.keys().filter(|k| k.0 >= tu).copied().collect(); // tăng dần theo dòng
        for k in ds {
            let o = self.o.remove(&k).unwrap();
            self.o.insert((k.0 - amount, k.1), o);
        }
        let (c0, c1) = (self.min_column(), self.max_column());
        for r in gutter {
            for c in c0..=c1 {
                self.o.remove(&(r, c));
            }
        }
    }
}

fn so_dong_vung(vung: &str) -> Option<(i64, i64, i64, i64)> {
    // CellRange: (min_col, min_row, max_col, max_row)
    let mut it = vung.split(':');
    let a = it.next()?;
    let b = it.next().unwrap_or(a);
    let tach = |o: &str| -> Option<(i64, i64)> {
        let o = o.replace('$', "");
        let i = o.find(|c: char| c.is_ascii_digit())?;
        let mut col = 0i64;
        for ch in o[..i].chars() {
            col = col * 26 + (ch.to_ascii_uppercase() as i64 - 64);
        }
        Some((col, o[i..].parse().ok()?))
    };
    let (c0, r0) = tach(a)?;
    let (c1, r1) = tach(b)?;
    Some((c0.min(c1), r0.min(r1), c0.max(c1), r0.max(r1)))
}

/// `_dich_vung`: cộng `delta` vào mọi số trong chuỗi vùng.
fn dich_vung(rng: &str, delta: i64) -> String {
    static RE: std::sync::LazyLock<regex::Regex> = std::sync::LazyLock::new(|| regex::Regex::new(r"\d+").unwrap());
    RE.replace_all(rng, |m: &regex::Captures| (m[0].parse::<i64>().unwrap() + delta).to_string()).into_owned()
}

/// `str(MultiCellRange(s))` của openpyxl (cách nó ghi `sqref`): các vùng bỏ trùng, sắp theo
/// (min_col, min_row, max_col, max_row), mỗi vùng là `CellRange.coord` — bỏ `$`, ô đơn
/// "AD9:AD9" thành "AD9". Có vùng không đọc được thì giữ nguyên chữ.
fn sqref_chuan(s: &str) -> String {
    let mut vung: Vec<(i64, i64, i64, i64)> = Vec::new();
    for r in py::split(s) {
        match so_dong_vung(r) {
            Some(v) if !vung.contains(&v) => vung.push(v),
            Some(_) => {}
            None => return s.to_string(),
        }
    }
    vung.sort();
    let mut ra = Vec::new();
    for (c0, r0, c1, r1) in vung {
        let (Ok(a), Ok(b)) = (get_column_letter(c0), get_column_letter(c1)) else { return s.to_string() };
        ra.push(if (c0, r0) == (c1, r1) { format!("{a}{r0}") } else { format!("{a}{r0}:{b}{r1}") });
    }
    ra.join(" ")
}

pub(crate) fn cot_chu(c: i64) -> String {
    get_column_letter(c).expect("cột hợp lệ")
}

/// `_chuan`: gộp khoảng trắng, bỏ hai đầu, chữ thường.
fn chuan(v: &str) -> String {
    py::lower(&py::split(v).join(" "))
}

/// `cot_theo_tieu_de`: {khoá: cột}; "ban" là danh sách cột.
pub(crate) fn cot_theo_tieu_de(t: &mut Trang, hdr: i64) -> (BTreeMap<&'static str, i64>, Vec<i64>) {
    let mut ra = BTreeMap::new();
    let mut ban = Vec::new();
    for c in 1..=t.max_column() {
        t.cell(hdr, c);
        let s = chuan(&t.chu_o(hdr, c));
        if s.is_empty() {
            continue;
        }
        if s.starts_with("bán t") {
            ban.push(c);
            continue;
        }
        for (khoa, tien_to, dung) in TIEU_DE {
            if !ra.contains_key(khoa) && (if dung { s == tien_to } else { s.starts_with(tien_to) }) {
                ra.insert(khoa, c);
                break;
            }
        }
    }
    (ra, ban)
}

/// `dong_tieu_de_phieu`: ghi lại các ô "Số phiếu", "Ngày đề nghị", "Người đề nghị".
pub(crate) fn dong_tieu_de_phieu(t: &mut Trang, row: i64, ngay: Option<NaiveDate>, nguoi: &str) {
    for c in 1..=t.max_column() {
        t.cell(row, c);
        let s = chuan(&t.chu_o(row, c));
        let moi = if s.starts_with("số phiếu") {
            "Số phiếu : ".to_string()
        } else if s.starts_with("ngày đề nghị") {
            format!("Ngày đề nghị : {}", ngay.map(|d| d.format("%d/%m/%Y").to_string()).unwrap_or_default())
        } else if s.starts_with("người đề nghị") {
            format!("Người đề nghị: {nguoi}")
        } else {
            continue;
        };
        gan(t, row, c, GiaTri::tu_chu(&moi));
    }
}

fn gan(t: &mut Trang, r: i64, c: i64, gt: GiaTri) {
    let o = t.cell(r, c);
    o.la_int = false;
    o.gt = gt;
}

/// `check_string` của openpyxl: cắt 32767 ký tự, ký tự điều khiển cấm → lỗi.
fn check_string(s: &str) -> Result<String, String> {
    let s: String = s.chars().take(32767).collect();
    if s.chars().any(|c| matches!(c as u32, 0..=8 | 11 | 12 | 14..=31)) {
        return Err(format!("IllegalCharacterError: {s} cannot be used in worksheets."));
    }
    Ok(s)
}

/// Giá trị JSON → giá trị ô như `cell.value = v` (`_chu` khi `ep_chu`: chữ mở đầu "="
/// giữ là CHỮ — openpyxl coi mọi chuỗi "=…" là công thức, và một công thức hỏng làm
/// Excel báo "sửa chữa file" khi mở).
fn gia_tri(v: Option<&Value>, ep_chu: bool) -> Result<(GiaTri, bool), String> {
    Ok(match v {
        None | Some(Value::Null) => (GiaTri::Trong, false),
        Some(Value::Bool(b)) => (GiaTri::Bool(*b), false),
        Some(Value::Number(n)) => {
            let x = n.as_f64().unwrap_or(0.0);
            (GiaTri::So(x), !n.is_f64() || x.fract() == 0.0)
        }
        Some(Value::String(s)) if crate::py::thuc_dau(s).is_some() => (GiaTri::So(crate::py::thuc_dau(s).unwrap_or(0.0)), false),
        Some(Value::String(s)) => {
            let s = check_string(s)?;
            if ep_chu && s.starts_with('=') { (GiaTri::Chu(s), false) } else { (GiaTri::tu_chu(&s), false) }
        }
        Some(x) => (GiaTri::Chu(x.to_string()), false),
    })
}

// ---------------------------------------------------------------------------
// Đọc / ghi XML của mẫu
// ---------------------------------------------------------------------------

/// Tách worksheet thành (thẻ mở gốc, [(tên phần tử con, XML thô)], thẻ đóng).
pub(crate) fn tach_phan(xml: &str) -> Result<(String, Vec<(String, String)>, String), String> {
    let mut rd = quick_xml::Reader::from_str(xml);
    let mut sau_goc = 0usize;
    let mut sau_cuoi = xml.len();
    let mut sau_bd = 0usize;
    let mut sau_con = Vec::new();
    let mut ten = String::new();
    let mut sau_depth = 0i32;
    loop {
        let truoc = rd.buffer_position() as usize;
        let ev = rd.read_event().map_err(|e| e.to_string())?;
        let sau_ev = rd.buffer_position() as usize;
        match ev {
            quick_xml::events::Event::Start(s) => {
                sau_depth += 1;
                if sau_depth == 1 {
                    sau_goc = sau_ev;
                } else if sau_depth == 2 {
                    sau_bd = truoc;
                    ten = s.local_name().as_ref().to_string();
                }
            }
            quick_xml::events::Event::Empty(s) => {
                if sau_depth == 1 {
                    sau_con.push((s.local_name().as_ref().to_string(), xml[truoc..sau_ev].to_string()));
                }
            }
            quick_xml::events::Event::End(_) => {
                if sau_depth == 2 {
                    sau_con.push((ten.clone(), xml[sau_bd..sau_ev].to_string()));
                } else if sau_depth == 1 {
                    sau_cuoi = truoc;
                }
                sau_depth -= 1;
            }
            quick_xml::events::Event::Eof => break,
            _ => {}
        }
    }
    Ok((xml[..sau_goc].to_string(), sau_con, xml[sau_cuoi..].to_string()))
}

fn attrs(el: &El) -> Vec<(String, String)> {
    el.attrs.iter().filter(|(ns, _, _)| ns.is_empty()).map(|(_, k, v)| (k.clone(), v.clone())).collect()
}

/// Phần tử con (không namespace) → XML (cho cfRule).
fn xml_el(el: &El) -> String {
    let mut s = format!("<{}{}>", el.ten, attrs_xml(&attrs(el)));
    if let Some(t) = &el.text {
        s += &esc(t);
    }
    for c in &el.con {
        s += &xml_el(c);
    }
    s + &format!("</{}>", el.ten)
}

/// Chuỗi dùng chung của gói (`xl/sharedStrings.xml`); không có → rỗng.
pub(crate) fn doc_sst(goi: &[(String, Vec<u8>)]) -> Result<Vec<String>, String> {
    match goi.iter().find(|(n, _)| n == "xl/sharedStrings.xml") {
        Some((_, b)) => crate::excel::doc::doc_shared(b).map_err(|e| e.to_string()),
        None => Ok(Vec::new()),
    }
}

/// Đọc sheet như openpyxl (`load_workbook`, không data_only): chuỗi dùng chung `t="s"`;
/// công thức chia sẻ dịch từ ô gốc bằng Translator; công thức mảng chưa hỗ trợ (báo lỗi).
pub(crate) fn doc_trang(phan: &[(String, String)], sst: &[String]) -> Result<Trang, String> {
    let mut t = Trang::default();
    let mut chia_se: BTreeMap<String, (String, String)> = BTreeMap::new();
    for (ten, raw) in phan {
        match ten.as_str() {
            "sheetData" => {
                let sd = doc_xml(raw.as_bytes()).map_err(|e| e.to_string())?;
                for row in sd.con.iter().filter(|e| e.ten == "row") {
                    let r: i64 = row.get("r").and_then(|v| v.parse().ok()).ok_or("dòng mẫu thiếu r")?;
                    let mut d = Dim::default();
                    let mut co = false;
                    for (k, v) in attrs(row) {
                        match k.as_str() {
                            "r" | "spans" => {}
                            "ht" => {
                                d.ht = Some(v);
                                co = true;
                            }
                            "customHeight" => co = true,
                            _ => {
                                d.khac.push((k, v));
                                co = true;
                            }
                        }
                    }
                    if co {
                        t.dong.insert(r, d);
                    }
                    for c in row.con.iter().filter(|e| e.ten == "c") {
                        let (rr, cc) = crate::excel::translate::coordinate_to_tuple(c.get("r").ok_or("ô thiếu r")?)?;
                        let s: u32 = c.get("s").and_then(|v| v.parse().ok()).unwrap_or(0);
                        let v = c.con.iter().find(|e| e.ten == "v").and_then(|e| e.text.clone()).filter(|x| !x.is_empty());
                        let (gt, la_int) = if let Some(f) = c.con.iter().find(|e| e.ten == "f") {
                            let o = c.get("r").unwrap_or("");
                            let mut gt = format!("={}", f.text.as_deref().unwrap_or(""));
                            match f.get("t") {
                                Some("array") => return Err(format!("{o}: công thức mảng chưa hỗ trợ")),
                                Some("shared") => {
                                    let si = f.get("si").unwrap_or("").to_string();
                                    if let Some((goc, o_goc)) = chia_se.get(&si) {
                                        gt = translate_formula(goc, o_goc, o)?;
                                    } else if gt != "=" {
                                        chia_se.insert(si, (gt.clone(), o.to_string()));
                                    }
                                }
                                _ => {}
                            }
                            (GiaTri::CongThuc(gt), false)
                        } else {
                            match (c.get("t").unwrap_or("n"), v) {
                                ("s", Some(v)) => {
                                    let i: usize = v.trim().parse().map_err(|_| format!("chỉ số chuỗi lạ {v}"))?;
                                    (GiaTri::Chu(sst.get(i).cloned().ok_or_else(|| format!("chuỗi dùng chung {i} không có"))?), false)
                                }
                                ("inlineStr", _) => match c.con.iter().find(|e| e.ten == "is") {
                                    Some(is) => (GiaTri::Chu(text_content(is)), false),
                                    None => (GiaTri::Trong, false),
                                },
                                (_, None) => (GiaTri::Trong, false),
                                ("b", Some(v)) => (GiaTri::Bool(v != "0"), false),
                                ("e", Some(v)) => (GiaTri::Loi(v), false),
                                ("str", Some(v)) => (GiaTri::Chu(v), false),
                                (_, Some(v)) => {
                                    let la_int = !v.contains(['.', 'E', 'e']);
                                    (GiaTri::So(v.trim().parse().map_err(|_| format!("số lạ {v}"))?), la_int)
                                }
                            }
                        };
                        t.o.insert((rr, cc), OMau { s, gt, la_int });
                    }
                }
            }
            "mergeCells" => {
                let m = doc_xml(raw.as_bytes()).map_err(|e| e.to_string())?;
                t.gop = m.con.iter().filter_map(|e| e.get("ref").map(str::to_string)).collect();
            }
            "conditionalFormatting" => {
                let cf = doc_xml(raw.as_bytes()).map_err(|e| e.to_string())?;
                let sqref = sqref_chuan(cf.get("sqref").unwrap_or(""));
                let luat: Vec<El> = cf.con.iter().filter(|e| e.ten == "cfRule").cloned().collect();
                // openpyxl gom luật theo sqref (MultiCellRange) khi đọc
                match t.cf.iter_mut().find(|(s, _)| *s == sqref) {
                    Some((_, ds)) => ds.extend(luat),
                    None => t.cf.push((sqref, luat)),
                }
            }
            "sheetViews" => {
                let sv = doc_xml(raw.as_bytes()).map_err(|e| e.to_string())?;
                if let Some(v) = sv.con.iter().find(|e| e.ten == "sheetView") {
                    t.view = attrs(v);
                    t.pane = v.con.iter().find(|e| e.ten == "pane").map(attrs);
                    t.chon = v.con.iter().filter(|e| e.ten == "selection").map(attrs).collect();
                }
            }
            _ => {}
        }
    }
    // Lúc đọc, openpyxl tạo MergedCell cho mọi ô (trừ ô đầu) của vùng gộp — kể cả ô
    // file không ghi — nên chúng có trong `_cells` (tính vào dimension, max_column…).
    for m in t.gop.clone() {
        dam_bao_vung(&mut t, &m);
    }
    Ok(t)
}

/// Tạo (rỗng, không kiểu) mọi ô chưa có trong vùng `m`.
fn dam_bao_vung(t: &mut Trang, m: &str) {
    if let Some((c0, r0, c1, r1)) = so_dong_vung(m) {
        for r in r0..=r1 {
            for c in c0..=c1 {
                t.cell(r, c);
            }
        }
    }
}

const THU_TU_DONG: [&str; 9] = ["hidden", "outlineLevel", "collapsed", "ht", "customFormat", "customHeight", "s", "thickBot", "thickTop"];

pub(crate) fn xml_trang(t: &Trang, goc: &str, phan: &[(String, String)], cuoi: &str) -> String {
    let mut s = goc.to_string();
    let mut da_cf = false;
    for (ten, raw) in phan {
        match ten.as_str() {
            "dimension" => {
                let dim = if t.o.is_empty() {
                    "A1:A1".to_string()
                } else {
                    let r0 = t.o.keys().map(|k| k.0).min().unwrap();
                    format!("{}{r0}:{}{}", cot_chu(t.min_column()), cot_chu(t.max_column()), t.max_row())
                };
                s += &format!("<dimension ref=\"{dim}\"/>");
            }
            "sheetViews" => {
                s += &format!("<sheetViews><sheetView{}>", attrs_xml(&t.view));
                if let Some(p) = &t.pane {
                    s += &format!("<pane{}/>", attrs_xml(p));
                }
                for c in &t.chon {
                    s += &format!("<selection{}/>", attrs_xml(c));
                }
                s += "</sheetView></sheetViews>";
            }
            "sheetData" => {
                s += "<sheetData>";
                let mut dong: std::collections::BTreeSet<i64> = t.dong.keys().copied().collect();
                dong.extend(t.o.keys().map(|k| k.0));
                for r in dong {
                    let mut a: Vec<(String, String)> = Vec::new();
                    if let Some(d) = t.dong.get(&r) {
                        for k in THU_TU_DONG {
                            match k {
                                "ht" => {
                                    if let Some(h) = &d.ht {
                                        a.push(("ht".into(), h.clone()));
                                    }
                                }
                                "customHeight" => {
                                    if d.ht.is_some() {
                                        a.push(("customHeight".into(), "1".into()));
                                    }
                                }
                                k => {
                                    if let Some((_, v)) = d.khac.iter().find(|(x, _)| x == k) {
                                        a.push((k.to_string(), v.clone()));
                                    }
                                }
                            }
                        }
                        for (k, v) in &d.khac {
                            if !THU_TU_DONG.contains(&k.as_str()) {
                                a.push((k.clone(), v.clone()));
                            }
                        }
                    }
                    s += &format!("<row r=\"{r}\"{}>", attrs_xml(&a));
                    for (&(_, c), o) in t.o.range((r, i64::MIN)..=(r, i64::MAX)) {
                        if o.gt == GiaTri::Trong && o.s == 0 {
                            continue;
                        }
                        xml_o(&mut s, r as u32, c as u32, (o.s != 0).then_some(o.s as usize), &o.gt);
                    }
                    s += "</row>";
                }
                s += "</sheetData>";
            }
            "mergeCells" => {
                if !t.gop.is_empty() {
                    s += &format!("<mergeCells count=\"{}\">", t.gop.len());
                    for m in &t.gop {
                        s += &format!("<mergeCell ref=\"{m}\"/>");
                    }
                    s += "</mergeCells>";
                }
            }
            "conditionalFormatting" => {
                if !da_cf {
                    da_cf = true;
                    for (sqref, luat) in &t.cf {
                        s += &format!("<conditionalFormatting sqref=\"{}\">", esc_attr(sqref));
                        for l in luat {
                            s += &xml_el(l);
                        }
                        s += "</conditionalFormatting>";
                    }
                }
            }
            _ => s += raw,
        }
    }
    s + cuoi
}

/// `_doi_so_dong`: đổi vùng dữ liệu từ `so_mau` dòng thành `so_can` dòng (≥ 1).
fn doi_so_dong(t: &mut Trang, dau: i64, so_mau: i64, so_can: i64, vung_in: &mut Option<String>) -> Result<(), String> {
    let delta = so_can - so_mau;
    if delta == 0 {
        return Ok(());
    }
    let cuoi_cu = dau + so_mau - 1;
    let duoi: Vec<String> = t.gop.iter().filter(|m| so_dong_vung(m).is_some_and(|v| v.1 > cuoi_cu)).cloned().collect();
    // unmerge_cells: bỏ gộp và xoá các ô MergedCell (trừ ô đầu). Kiểu của chúng là
    // viền suy từ ô đầu (MergedCellRange.format) — gộp lại thì openpyxl suy lại đúng
    // kiểu đó (styles.xml của file Python ghi giống hệt mẫu), nên nhớ để đặt lại.
    let mut nho: Vec<((i64, i64), u32)> = Vec::new();
    for m in &duoi {
        t.gop.retain(|x| x != m);
        let (c0, r0, c1, r1) = so_dong_vung(m).unwrap();
        for r in r0..=r1 {
            for c in c0..=c1 {
                if (r, c) == (r0, c0) {
                    continue;
                }
                if let Some(o) = t.o.remove(&(r, c)) {
                    if o.s != 0 {
                        nho.push(((r, c), o.s));
                    }
                }
            }
        }
    }
    // Chiều cao gắn với SỐ dòng (openpyxl không dời row_dimensions): tự dời.
    let cao: Vec<(i64, String)> = t.dong.iter().filter(|(r, d)| **r > cuoi_cu && d.ht.is_some())
        .map(|(r, d)| (*r, d.ht.clone().unwrap())).collect();
    for (r, _) in &cao {
        t.dim(*r).ht = None;
    }
    if delta > 0 {
        t.insert_rows(cuoi_cu + 1, delta);
        let max_col = t.max_column();
        for r in cuoi_cu + 1..cuoi_cu + 1 + delta {
            for c in 1..=max_col {
                let s = t.cell(dau, c).s;
                t.cell(r, c).s = s;
            }
            let h = t.dim(dau).ht.clone();
            t.dim(r).ht = h;
        }
    } else {
        t.delete_rows(dau + so_can, -delta);
    }
    for (r, h) in cao {
        t.dim(r + delta).ht = Some(h);
    }
    for m in &duoi {
        let m2 = dich_vung(m, delta);
        dam_bao_vung(t, &m2); // merge_cells: MergedCellRange.format() tạo ô còn thiếu
        t.gop.push(m2);
    }
    for ((r, c), s) in nho {
        t.cell(r + delta, c).s = s;
    }

    let mut moi: Vec<(String, Vec<El>)> = Vec::new();
    for (sqref, luat) in std::mem::take(&mut t.cf) {
        for rng in py::split(&sqref) {
            let (c0, r0, c1, _) = so_dong_vung(rng).ok_or_else(|| format!("vùng lạ {rng}"))?;
            let (dich, dt) = if r0 == dau {
                (format!("{}{dau}:{}{}", cot_chu(c0), cot_chu(c1), dau + so_can - 1), 0)
            } else if r0 > cuoi_cu {
                (dich_vung(rng, delta), delta)
            } else {
                (rng.to_string(), 0)
            };
            let dich = sqref_chuan(&dich); // ConditionalFormattingList.add(dich, …)
            for l in &luat {
                let mut l2 = l.clone();
                if dt != 0 {
                    let goc = format!("{}{r0}", cot_chu(c0));
                    let dich_o = format!("{}{}", cot_chu(c0), r0 + dt);
                    for f in l2.con.iter_mut().filter(|e| e.ten == "formula") {
                        let cu = f.text.clone().unwrap_or_default();
                        let ra = translate_formula(&format!("={cu}"), &goc, &dich_o)?;
                        f.text = Some(ra[1..].to_string());
                    }
                }
                match moi.iter_mut().find(|(s, _)| *s == dich) {
                    Some((_, ds)) => ds.push(l2),
                    None => moi.push((dich.clone(), vec![l2])),
                }
            }
        }
    }
    t.cf = moi;

    if let Some(pa) = vung_in.as_mut() {
        let p = pa.rsplit('!').next().unwrap_or(pa).replace('$', "");
        if let Some((a, b)) = p.split_once(':') {
            *pa = format!("{a}:{}", dich_vung(b, delta));
        }
    }
    Ok(())
}

pub(crate) fn doc_mau(path: &Path) -> Result<Vec<(String, Vec<u8>)>, String> {
    let f = std::fs::File::open(path).map_err(|e| format!("{}: {e}", path.display()))?;
    let mut z = zip::ZipArchive::new(f).map_err(|e| format!("{}: {e}", path.display()))?;
    let mut ra = Vec::new();
    for i in 0..z.len() {
        let mut e = z.by_index(i).map_err(|e| e.to_string())?;
        let mut v = Vec::new();
        e.read_to_end(&mut v).map_err(|e| e.to_string())?;
        ra.push((e.name().map_err(|e| e.to_string())?.into_owned(), v));
    }
    Ok(ra)
}

/// Vùng in của sheet đầu (định nghĩa `_xlnm.Print_Area` localSheetId 0) và tên sheet.
fn vung_in_cua(wb: &str) -> (Option<String>, String) {
    let ten = regex::Regex::new(r#"<sheet [^>]*name="([^"]*)""#).unwrap()
        .captures(wb).map(|m| m[1].to_string()).unwrap_or_default();
    let vi = regex::Regex::new(r#"<definedName name="_xlnm\.Print_Area" localSheetId="0">([^<]*)</definedName>"#).unwrap()
        .captures(wb).map(|m| m[1].to_string());
    (vi, ten)
}

fn ghi_phieu(mau_dir: &Path, out_dir: &Path, loai: &str, dong: &[Map<String, Value>], ngay: NaiveDate,
             thang_plan: u32, thang_ban: &[u32], nguoi: &str) -> Result<String, String> {
    let bc = bo_cuc(loai);
    let mut goi = doc_mau(&mau_dir.join(bc.file))?;
    let (i_ws, i_wb, i_core) = (
        goi.iter().position(|(n, _)| n == "xl/worksheets/sheet1.xml").ok_or("mẫu thiếu sheet1.xml")?,
        goi.iter().position(|(n, _)| n == "xl/workbook.xml").ok_or("mẫu thiếu workbook.xml")?,
        goi.iter().position(|(n, _)| n == "docProps/core.xml"),
    );
    let xml = String::from_utf8(goi[i_ws].1.clone()).map_err(|e| e.to_string())?;
    let (goc, phan, cuoi) = tach_phan(&xml)?;
    let mut t = doc_trang(&phan, &doc_sst(&goi)?)?;
    let wb = String::from_utf8(goi[i_wb].1.clone()).map_err(|e| e.to_string())?;
    let (vi_cu, ten_sheet) = vung_in_cua(&wb);
    let mut vung_in = vi_cu.as_ref().map(|v| v.replace("&apos;", "'"));

    let (dau, hdr) = (bc.dau, bc.hdr);
    let (cot, ban) = cot_theo_tieu_de(&mut t, hdr);
    let mut cong_thuc: BTreeMap<i64, String> = BTreeMap::new();
    for c in 1..=t.max_column() {
        if let GiaTri::CongThuc(f) = &t.cell(dau, c).gt {
            cong_thuc.insert(c, f.clone());
        }
    }
    let vung_truoc = vung_in.clone();
    doi_so_dong(&mut t, dau, bc.so_mau, dong.len() as i64, &mut vung_in)?;
    let mut chon = std::mem::take(&mut t.chon);
    t.pane = ghi::dong_bang(&format!("C{dau}"), &mut chon);
    t.chon = chon;

    for (c, m) in ban.iter().zip(thang_ban) {
        gan(&mut t, hdr, *c, GiaTri::tu_chu(&format!("Bán T{m}")));
    }
    if let Some(&c) = cot.get("du_kien_ban") {
        gan(&mut t, hdr, c, GiaTri::tu_chu(&format!("Dự kiến bán hàng tháng {thang_plan}")));
    }
    dong_tieu_de_phieu(&mut t, bc.tieu_de_phieu, Some(ngay), nguoi);

    for (i, d) in dong.iter().enumerate() {
        let r = dau + i as i64;
        for (&c, f) in &cong_thuc {
            let moi = translate_formula(f, &format!("{}{dau}", cot_chu(c)), &format!("{}{r}", cot_chu(c)))?;
            gan(&mut t, r, c, GiaTri::tu_chu(&moi));
        }
        let hang = d.get("hang").and_then(Value::as_str).map(py::upper).filter(|s| !s.is_empty());
        let ly_do = d.get("ly_do").filter(|v| !matches!(v, Value::Null) && v.as_str() != Some(""));
        let gia: [(&str, Option<Value>); 15] = [
            ("stt", Some(Value::from(i + 1))),
            ("ma", d.get("model").cloned()),
            ("ten", d.get("ma_nhap").cloned()),
            ("sku", Some(Value::from("SKU"))),
            ("hang", hang.map(Value::from)),
            ("dvt", Some(Value::from("Cái"))),
            ("sl_de_nghi", d.get("sl_dat").cloned()),
            ("ton", d.get("ton").cloned()),
            ("dang_vc", d.get("dang_ve").cloned()),
            ("da_dat_sx", None),
            ("giu", d.get("giu").cloned()),
            ("du_kien_ban", d.get("plan").cloned()),
            ("kd_de_xuat", d.get("sl_dat").cloned()),
            ("ly_do_kd", ly_do.cloned()),
            ("stock_khach", Some(Value::from("Stock"))),
        ];
        for (khoa, v) in gia {
            if let Some(&c) = cot.get(khoa) {
                if !cong_thuc.contains_key(&c) {
                    let (gt, la_int) = gia_tri(v.as_ref(), true)?;
                    let o = t.cell(r, c);
                    o.gt = gt;
                    o.la_int = la_int;
                }
            }
        }
        let ds_ban: Vec<Value> = d.get("ban").and_then(Value::as_array).cloned().unwrap_or_default();
        for (c, v) in ban.iter().zip(ds_ban.iter()) {
            let (gt, la_int) = gia_tri(Some(v), false)?;
            let o = t.cell(r, *c);
            o.gt = gt;
            o.la_int = la_int;
        }
    }

    goi[i_ws].1 = xml_trang(&t, &goc, &phan, &cuoi).into_bytes();
    if let (Some(cu), Some(moi)) = (&vi_cu, &vung_in) {
        if vung_truoc.as_deref() != Some(moi.as_str()) {
            let gia = format!("{}!{}", ghi::ten_sheet_trich(&ten_sheet), ghi::tuyet_doi(moi));
            let wb2 = wb.replacen(&format!(">{cu}</definedName>"), &format!(">{}</definedName>", esc(&gia)), 1);
            goi[i_wb].1 = wb2.into_bytes();
        }
    }
    if let Some(i) = i_core {
        let core = String::from_utf8(goi[i].1.clone()).map_err(|e| e.to_string())?;
        let gio = chrono::Utc::now().naive_utc().format("%Y-%m-%dT%H:%M:%SZ").to_string();
        let re = regex::Regex::new(r"(<dcterms:modified[^>]*>)[^<]*(</dcterms:modified>)").unwrap();
        goi[i].1 = re.replace(&core, format!("${{1}}{gio}${{2}}")).into_owned().into_bytes();
    }

    let ten = export::ten_trong(out_dir, ngay, Some(&format!("{}_{}", bc.goc, ngay.format("%y%m%d"))))?;
    ghi::ghi_zip(&out_dir.join(&ten), goi.iter().map(|(n, v)| (n.as_str(), v.as_slice())))?;
    Ok(ten)
}

fn ghi_check_erp(out_dir: &Path, ma_moi: &[Map<String, Value>], ngay: NaiveDate) -> Result<String, String> {
    let mut s = SachMoi::new();
    let t = s.them_trang("check_ERP");
    let dam = Kieu { font: Some(ghi::Font { dam: true, ..Default::default() }), ..Default::default() };
    s.dat(t, 1, 1, GiaTri::Chu("Mã".into()), &dam);
    s.dat(t, 1, 2, GiaTri::Chu("SL".into()), &dam);
    for (i, m) in ma_moi.iter().enumerate() {
        let r = i as u32 + 2;
        s.dat(t, r, 1, gia_tri(m.get("ma"), true)?.0, &Kieu::default());
        s.dat(t, r, 2, gia_tri(m.get("sl"), false)?.0, &Kieu::default());
    }
    s.rong_cot(t, 1, 42.0);
    s.rong_cot(t, 2, 10.0);
    let ten = export::ten_trong(out_dir, ngay, Some(&format!("check_ERP_{}", ngay.format("%y%m%d"))))?;
    s.luu(&out_dir.join(&ten), chrono::Utc::now().naive_utc())?;
    Ok(ten)
}

/// `ghi`: phieu = dòng vào hai phiếu (dòng của tinh::review + "ly_do"); ma_moi =
/// [{"ma", "sl"}]. Trả tên file trong `out_dir` (null khi không có gì để ghi).
#[allow(clippy::too_many_arguments)]
pub fn ghi(mau_dir: &Path, out_dir: &Path, phieu: &[Map<String, Value>], ma_moi: &[Map<String, Value>],
           ngay: NaiveDate, thang_plan: u32, thang_ban: &[u32], nguoi_de_nghi: &str)
           -> Result<Map<String, Value>, String> {
    let mut ra = Map::new();
    for k in ["trinh_chieu", "trinh_ky", "check_erp"] {
        ra.insert(k.into(), Value::Null);
    }
    if !phieu.is_empty() {
        for loai in ["trinh_chieu", "trinh_ky"] {
            let ten = ghi_phieu(mau_dir, out_dir, loai, phieu, ngay, thang_plan, thang_ban, nguoi_de_nghi)?;
            ra.insert(loai.into(), Value::from(ten));
        }
    }
    if !ma_moi.is_empty() {
        ra.insert("check_erp".into(), Value::from(ghi_check_erp(out_dir, ma_moi, ngay)?));
    }
    Ok(ra)
}
