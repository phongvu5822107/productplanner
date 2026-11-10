//! Bộ khớp mã khung BOM: dòng BOM → mã Tengen, bằng luật + bài học đã duyệt — port
//! `app/bom/khop.py`.
//!
//! Thứ tự cho một dòng (spec mục *Bài học*):
//!   1. bài `ghi_nho` trúng mã gốc/tên → xong, mức `chac`;
//!   2. `dong_nghia` (loại) + `giai_ma` (thông số từ mã hãng khác) + đọc thông số từ chữ;
//!   3. luật trong code (file này);
//!   4. `mac_dinh` cho thông số BOM không ghi — mỗi lần áp là một giả định, mức `kiem`.
//!
//! Chỉ đề xuất mã Tengen còn trong danh mục (`brand='Tengen' AND is_present`). Regex chạy bằng
//! `py::re_py` (ngữ nghĩa sre); thông số một dòng (`r`) là dict có thứ tự như Python — giá trị từ
//! bài học có thể sai kiểu, phép so sánh thứ tự khi đó ném TypeError đúng câu Python và chỉ làm
//! hỏng dòng đó (`khop_bom`).
use std::collections::HashMap;
use std::sync::LazyLock;

use rusqlite::Connection;
use serde_json::{Map, Value, json};

use super::doc::{self, DongVao};
use crate::db;
use crate::py::re_py::{IGNORECASE, Khop, LoiRe, Re};
use crate::py::{self, PyLoi};
use crate::search::la_truthy;

/// Loại thiết bị đóng cắt khớp theo cực/In/kA; thiết bị phụ ở `phu`.
pub const DONG_CAT: [&str; 7] = ["MCCB", "MCB", "RCBO", "RCCB", "ELCB", "ACB", "Contactor"];
pub const PHU: [&str; 9] = ["Controller", "Capacitor", "CT", "Indicator", "SPD", "Ampe kế", "Vôn kế", "Chuyển mạch vôn",
                            "Công tơ"];
const TEN_TS: [(&str, &str); 7] = [("tiep", "tiếp điểm phụ"), ("cuc", "số cực"), ("v", "điện áp"), ("ka", "dòng cắt"),
                                   ("imax", "Imax"), ("cong", "đặc tính cắt"), ("a", "dòng định mức")];
const VO_CUC: f64 = 9e12;

fn re(mau: &str) -> Re {
    Re::moi(mau, 0).unwrap_or_else(|e| panic!("regex {mau}: {}", e.cau(mau)))
}

macro_rules! mau {
    ($ten:ident, $m:expr) => {
        static $ten: LazyLock<Re> = LazyLock::new(|| re($m));
    };
}
mau!(RE_SO, r"(\d+(?:[.,]\d+)?)");
mau!(RE_CUC1, r"\b([1-4])P(\s*\+\s*N)?\b");
mau!(RE_CUC2, r"\b([1-4])\s*(?:CỰC|PHA|POLES?)\b()");
mau!(RE_KA, r"(\d+(?:[.,]\d+)?)\s*KA\b");
mau!(RE_A1, r"(?<![\dK.,/])(\d+(?:[.,]\d+)?)\s*A\b");
mau!(RE_A2, r"\b[BCD](\d+)A?\b");
mau!(RE_CONG1, r"(?:ĐẶC TÍNH|ĐƯỜNG CONG|CURVE|TYPE)\s*([BCD])\b");
mau!(RE_CONG2, r"\b([BCD])\d+");
mau!(RE_MA, r"(\d+)\s*MA\b");
mau!(RE_V, r"(\d+)\s*V(AC|DC)?\b");
mau!(RE_TIEP1, r"(\d)\s*NO\s*\+\s*(\d)\s*NC");
mau!(RE_TIEP2, r"\b(\d)\s*(NO|NC)\b");
mau!(RE_TY_SO, r"(\d+)\s*/\s*5\s*A?\b");
mau!(RE_KVAR, r"(\d+(?:[.,]\d+)?)\s*KVAR");
mau!(RE_CAP, r"(\d+)\s*CẤP");
mau!(RE_VI_TRI, r"(\d+)\s*VỊ TRÍ");
mau!(RE_DAI, r"([\d.]+)\s*-\s*([\d.]+)");
mau!(RE_PHA, r"\bPHA\b");

// --- giá trị kiểu Python ------------------------------------------------------------------------

fn nhom(m: &Khop, n: usize) -> String {
    m.group(n).unwrap_or_default()
}

/// `float(s)` của Python cho chuỗi (ValueError như Python khi không đọc được).
fn float_chu(s: &str) -> Result<f64, PyLoi> {
    py::float_str(s).ok_or_else(|| PyLoi::value(format!("could not convert string to float: {}", py::repr_str(s))))
}

/// `float(v)` của Python cho một giá trị JSON.
pub(crate) fn float_v(v: &Value) -> Result<f64, PyLoi> {
    match v {
        Value::Bool(b) => Ok(f64::from(u8::from(*b))),
        Value::String(s) => match py::thuc_dau(s) {
            Some(x) => Ok(x),
            None => float_chu(s),
        },
        Value::Number(n) => Ok(n.as_f64().unwrap_or(0.0)),
        khac => Err(PyLoi::new("TypeError", format!("float() argument must be a string or a real number, not '{}'",
                                                    py::ten_kieu(khac)))),
    }
}

/// Số (int / float / bool) của một giá trị Python, không thì None.
fn so_v(v: &Value) -> Option<f64> {
    match v {
        Value::Bool(b) => Some(f64::from(u8::from(*b))),
        v => py::thuc(v),
    }
}

/// Toán hạng của một phép so sánh: số của danh mục (float | None) hoặc giá trị bài học.
#[derive(Clone, Copy)]
enum Ve<'a> {
    So(Option<f64>),
    V(&'a Value),
}

impl Ve<'_> {
    fn so(&self) -> Option<f64> {
        match self {
            Ve::So(x) => *x,
            Ve::V(v) => so_v(v),
        }
    }

    fn kieu(&self) -> &'static str {
        match self {
            Ve::So(Some(_)) => "float",
            Ve::So(None) => "NoneType",
            Ve::V(v) => py::ten_kieu(v),
        }
    }
}

/// `a <op> b` của Python cho <, <=, >, >= (số với số; chữ với chữ; khác → TypeError).
fn so_sanh(a: Ve, op: &str, b: Ve) -> Result<bool, PyLoi> {
    let kq = |o: std::cmp::Ordering| match op {
        "<" => o.is_lt(),
        "<=" => o.is_le(),
        ">" => o.is_gt(),
        _ => o.is_ge(),
    };
    if let (Some(x), Some(y)) = (a.so(), b.so()) {
        return Ok(x.partial_cmp(&y).is_some_and(kq));
    }
    if let (Ve::V(Value::String(x)), Ve::V(Value::String(y))) = (a, b) {
        return Ok(kq(x.cmp(y)));
    }
    Err(PyLoi::new("TypeError", format!("'{op}' not supported between instances of '{}' and '{}'", a.kieu(), b.kieu())))
}

/// `a == b` của Python (số so theo giá trị, kể cả bool; khác kiểu → False).
fn bang(a: Ve, b: Ve) -> bool {
    match (a, b) {
        (Ve::So(None), Ve::So(None)) => true,
        (Ve::So(None), Ve::V(v)) | (Ve::V(v), Ve::So(None)) => v.is_null(),
        (Ve::V(x), Ve::V(y)) if !(so_v(x).is_some() && so_v(y).is_some()) => x == y,
        _ => match (a.so(), b.so()) {
            (Some(x), Some(y)) => x == y,
            _ => false,
        },
    }
}

/// `f"{v:g}"`.
fn g(v: &Value) -> Result<String, PyLoi> {
    match v {
        Value::String(s) if py::thuc_dau(s).is_none() => {
            Err(PyLoi::value("Unknown format code 'g' for object of type 'str'"))
        }
        v => match so_v(v) {
            Some(x) => Ok(py::fmt_g(x, 6)),
            None => Err(PyLoi::new("TypeError", format!("unsupported format string passed to {}.__format__",
                                                        py::ten_kieu(v)))),
        },
    }
}

fn dung(v: Option<&Value>) -> bool {
    v.is_some_and(la_truthy)
}

fn chu_la(v: Option<&Value>, s: &str) -> bool {
    v.and_then(Value::as_str) == Some(s)
}

/// `x in {…}` cho một tập chuỗi (list / dict không băm được → TypeError).
fn trong_tap(v: Option<&Value>, tap: &[&str]) -> Result<bool, PyLoi> {
    match v {
        Some(v @ (Value::Array(_) | Value::Object(_))) => {
            Err(PyLoi::new("TypeError", format!("unhashable type: '{}'", py::ten_kieu(v))))
        }
        Some(Value::String(s)) => Ok(tap.contains(&s.as_str())),
        _ => Ok(false),
    }
}

// --- chữ, thông số ---------------------------------------------------------------------------------

/// Số đầu tiên trong chữ ("63A" → 63.0, "2,5" → 2.5); không có → None.
pub fn so(s: Option<&str>) -> Option<f64> {
    let m = RE_SO.search(s.unwrap_or(""))?;
    py::float_str(&nhom(&m, 1).replace(',', "."))
}

/// `re.sub(r"\s+", " ", s)`.
fn gom(s: &str) -> String {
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

/// Khoá so khớp: NFC, chữ hoa, gộp khoảng trắng.
pub fn chuan(s: &str) -> String {
    py::upper(py::strip(&gom(&py::nfc(s))))
}

/// `chuan(str(s or ""))` cho giá trị JSON.
fn chuan_v(v: &Value) -> String {
    if la_truthy(v) { chuan(&py::str_json(v)) } else { String::new() }
}

/// "Số cực: 3P | Khung: 63A" → {"Số cực": "3P", "Khung": "63A"}.
pub fn thong_so(specs: Option<&str>) -> Map<String, Value> {
    let mut out = Map::new();
    for kv in specs.unwrap_or("").split('|') {
        if let Some((k, v)) = kv.split_once(':') {
            out.insert(py::strip(k).to_string(), json!(py::strip(v)));
        }
    }
    out
}

/// Một mã Tengen trong danh mục.
#[derive(Debug, Clone)]
pub struct SP {
    pub sku_id: i64,
    pub model: String,
    pub ten: String,
    pub loai: String,
    pub series: String,
    pub cuc: String,
    pub a: Option<f64>,
    pub ka: Option<f64>,
    pub ma: Option<f64>,
    pub cong: Option<String>,
    pub dien: String,
    pub v: Option<f64>,
    pub khung: Option<f64>,
    pub tiep: String,
    pub ton_mb: Value,
    pub ton_mn: Value,
    pub ton: Value,
    pub gia: Value,
    pub gia_dl: Value,
    pub s: Map<String, Value>,
}

impl SP {
    pub fn s_chu(&self, k: &str) -> Option<&str> {
        self.s.get(k).and_then(Value::as_str)
    }

    fn s_hoac(&self, k: &str) -> &str {
        self.s_chu(k).unwrap_or("")
    }

    /// `p.ton < sl`.
    fn ton_duoi(&self, sl: f64) -> Result<bool, PyLoi> {
        so_sanh(Ve::V(&self.ton), "<", Ve::So(Some(sl)))
    }

    /// `p.gia or _VO_CUC`.
    fn gia_xep(&self) -> f64 {
        if la_truthy(&self.gia) { so_v(&self.gia).unwrap_or(VO_CUC) } else { VO_CUC }
    }
}

/// Danh mục Tengen còn bán.
#[derive(Debug, Clone, Default)]
pub struct DanhMuc {
    pub ds: Vec<SP>,
    id: HashMap<i64, usize>,
}

fn hoac(a: Option<&str>, b: Option<&str>) -> Option<String> {
    a.filter(|s| !s.is_empty()).or(b).map(str::to_string)
}

impl DanhMuc {
    pub fn moi(ds: Vec<SP>) -> DanhMuc {
        let id = ds.iter().enumerate().map(|(i, p)| (p.sku_id, i)).collect();
        DanhMuc { ds, id }
    }

    /// Mã Tengen còn trong Master (`main.products`), theo sku_id.
    pub fn tu_db(conn: &Connection) -> Result<DanhMuc, PyLoi> {
        let mut st = conn.prepare("SELECT sku_id, model, product_name, category, series, specs, stock_mb, stock_mn, \
                                   stock_total, list_price, price_dealer FROM main.products \
                                   WHERE brand = 'Tengen' AND is_present = 1 ORDER BY sku_id")
            .map_err(|e| PyLoi::tu_chuoi(&db::loi_sqlite(e)))?;
        let rows: Vec<Map<String, Value>> = st.query_map([], db::dong_map).and_then(Iterator::collect)
            .map_err(|e| PyLoi::tu_chuoi(&db::loi_sqlite(e)))?;
        let chu = |v: &Value| v.as_str().map(str::to_string);
        let o0 = |v: &Value| if la_truthy(v) { v.clone() } else { json!(0) };
        let mut ds = Vec::with_capacity(rows.len());
        for r in rows {
            let s = thong_so(r["specs"].as_str());
            let sc = |k: &str| s.get(k).and_then(Value::as_str);
            let model = chu(&r["model"]).unwrap_or_default();
            ds.push(SP {
                sku_id: r["sku_id"].as_i64().unwrap_or(0),
                ten: if la_truthy(&r["product_name"]) { py::str_json(&r["product_name"]) } else { model.clone() },
                loai: if la_truthy(&r["category"]) { py::str_json(&r["category"]) } else { String::new() },
                series: if la_truthy(&r["series"]) { py::str_json(&r["series"]) } else { String::new() },
                cuc: sc("Số cực").unwrap_or("").replace(' ', ""),
                a: so(hoac(sc("Dòng định mức In"), sc("Dòng định mức Ie (AC3)")).as_deref()),
                ka: so(hoac(sc("Icu (400V)"), hoac(sc("Icn"), hoac(sc("Icu"), sc("Inc")).as_deref()).as_deref()).as_deref()),
                ma: so(hoac(sc("Dòng rò IΔn"), sc("Dòng rò")).as_deref()),
                cong: sc("Đặc tính cắt").map(str::to_string),
                dien: sc("Điện").unwrap_or("AC").to_string(),
                v: so(hoac(sc("Điện áp cuộn hút"), sc("Điện áp")).as_deref()),
                khung: so(hoac(sc("Khung"), sc("Frame")).as_deref()),
                tiep: sc("Tiếp điểm phụ").unwrap_or("").replace(' ', ""),
                ton_mb: o0(&r["stock_mb"]),
                ton_mn: o0(&r["stock_mn"]),
                ton: o0(&r["stock_total"]),
                gia: r["list_price"].clone(),
                gia_dl: r["price_dealer"].clone(),
                model,
                s,
            });
        }
        Ok(DanhMuc::moi(ds))
    }

    pub fn theo_id(&self, sku_id: i64) -> Option<&SP> {
        self.id.get(&sku_id).map(|&i| &self.ds[i])
    }
}

/// Bài học `da_duyet` đã dựng sẵn để tra nhanh.
#[derive(Debug, Clone, Default)]
pub struct BaiHoc {
    pub ghi_nho: HashMap<String, i64>,
    pub dong_nghia: Vec<(String, Value)>,
    /// `{khoá: giá trị}` theo thứ tự chèn của dict Python.
    pub mac_dinh: Vec<(Value, Value)>,
    pub giai_ma: Vec<(Re, Value)>,
}

impl BaiHoc {
    pub fn tu_ds(lessons: &[Map<String, Value>]) -> Result<BaiHoc, PyLoi> {
        let mut bh = BaiHoc::default();
        let khoa_loi = |k: &str| PyLoi::new("KeyError", py::repr_str(k));
        for b in lessons {
            if b.get("status").unwrap_or(&json!("da_duyet")) != "da_duyet" {
                continue;
            }
            let k = b.get("kind").ok_or_else(|| khoa_loi("kind"))?;
            let v = b.get("gia_tri").ok_or_else(|| khoa_loi("gia_tri"))?;
            let khoa = || b.get("khoa").ok_or_else(|| khoa_loi("khoa"));
            match k.as_str() {
                Some("ghi_nho") => {
                    let kh = chuan_v(khoa()?);
                    bh.ghi_nho.insert(kh, py::int_json(v)?);
                }
                Some("dong_nghia") => bh.dong_nghia.push((chuan_v(khoa()?), v.clone())),
                Some("mac_dinh") => {
                    let kh = khoa()?.clone();
                    match bh.mac_dinh.iter_mut().find(|(x, _)| *x == kh) {
                        Some((_, cu)) => *cu = v.clone(),
                        None => bh.mac_dinh.push((kh, v.clone())),
                    }
                }
                Some("giai_ma") => {
                    let Value::String(m) = khoa()? else {
                        return Err(PyLoi::new("TypeError", "first argument must be string or compiled pattern"));
                    };
                    match Re::moi(m, IGNORECASE) {
                        Ok(r) => bh.giai_ma.push((r, v.clone())),
                        Err(LoiRe::Re { .. }) => continue,
                        Err(LoiRe::Tran(c)) => return Err(PyLoi::new("OverflowError", c)),
                        Err(LoiRe::GiaTri(c)) => return Err(PyLoi::value(c)),
                    }
                }
                _ => {}
            }
        }
        // cụm dài thắng: "ĐIỀU KHIỂN TỤ BÙ" > "TỤ BÙ"
        bh.dong_nghia.sort_by_key(|(k, _)| std::cmp::Reverse(k.chars().count()));
        Ok(bh)
    }
}

/// Kiểu giá trị hợp lệ của từng thông số trong bài học (`mac_dinh`, `giai_ma`).
fn kieu_ts(ts: &str) -> Option<&'static str> {
    Some(match ts {
        "a" | "ka" | "ma" | "v" | "kvar" | "khung" | "ty_so" | "cap" | "vi_tri" => "so",
        "cuc" | "tiep" | "cong" | "loai" => "chu",
        "khung_hang" => "ds_so",
        _ => return None,
    })
}

/// Giá trị `v` dùng được cho thông số `ts` không — bài học sai kiểu bị loại từ lúc đề xuất.
pub fn gia_tri_hop_le(ts: &str, v: &Value) -> bool {
    let la_so = |x: &Value| x.is_number() && x.as_f64().is_some_and(|f| f > 0.0);
    match kieu_ts(ts) {
        Some("so") => la_so(v),
        Some("chu") => v.as_str().is_some_and(|s| !py::strip(s).is_empty()),
        Some("ds_so") => {
            let vs: Vec<&Value> = match v {
                Value::Array(a) => a.iter().collect(),
                v => vec![v],
            };
            !vs.is_empty() && vs.into_iter().all(la_so)
        }
        _ => false,
    }
}

/// `int(s)` của Python cho chuỗi đã qua `str.isdigit()`: chữ số thập phân → giá trị (rất lớn →
/// float); chữ số không thập phân (², ①) → ValueError.
fn int_chu_so(s: &str) -> Result<Value, PyLoi> {
    if !s.chars().all(|c| py::thap_phan(c).is_some()) {
        return Err(PyLoi::value(format!("invalid literal for int() with base 10: {}", py::repr_str(s))));
    }
    let v = s.chars().fold(0u128, |a, c| a.saturating_mul(10).saturating_add(py::thap_phan(c).unwrap_or(0) as u128));
    Ok(i64::try_from(v).map_or_else(|_| json!(v as f64), |i| json!(i)))
}

fn la_chu_so(s: &str) -> bool {
    !s.is_empty() && s.chars().all(py::isdigit)
}

/// `_giai`: giá trị bài `giai_ma` — "$1" = nhóm bắt 1 (số → int); khung_hang luôn là list.
/// "$x", "$9" khi regex không có nhóm đó → bỏ qua thông số, không ném.
fn giai(v: &Value, m: &Khop, so_nhom: usize) -> Result<Vec<(String, Value)>, PyLoi> {
    let cap: Vec<(String, Value)> = if !la_truthy(v) {
        Vec::new()
    } else {
        match v {
            Value::Object(o) => o.iter().map(|(k, x)| (k.clone(), x.clone())).collect(),
            khac => return Err(PyLoi::new("AttributeError", format!("'{}' object has no attribute 'items'", py::ten_kieu(khac)))),
        }
    };
    let mut out: Vec<(String, Value)> = Vec::new();
    for (k, mut x) in cap {
        if let Value::String(s) = &x
            && let Some(con) = s.strip_prefix('$')
        {
            let n: u128 = if la_chu_so(con) {
                match int_chu_so(con)? {
                    Value::Number(n) => n.as_u64().map_or(u128::MAX, u128::from),
                    _ => u128::MAX,
                }
            } else {
                0
            };
            let gr = if (1..=so_nhom as u128).contains(&n) { m.group(n as usize) } else { None };
            x = match gr {
                Some(gr) if la_chu_so(&gr) => int_chu_so(&gr)?,
                Some(gr) => json!(gr),
                None => continue,
            };
        }
        if k == "khung_hang" && !x.is_null() && !x.is_array() {
            x = json!([x]);
        }
        out.push((k, x));
    }
    Ok(out)
}

fn dat_mac_dinh(r: &mut Map<String, Value>, k: &str, v: Value) {
    if !r.contains_key(k) {
        r.insert(k.to_string(), v);
    }
}

/// Thông số của một dòng BOM (dict có thứ tự như Python, gồm `_t`, `_gia_dinh`, `_md`). Lấy
/// từ cột tên trước, thiếu mới lấy từ mã gốc.
pub fn tach(ten: &str, ma: &str, bh: &BaiHoc) -> Result<Map<String, Value>, PyLoi> {
    let (d, t) = (chuan(ten), chuan(&format!("{ten} {ma}")));
    let mut r = Map::new();
    for (cum, loai) in &bh.dong_nghia {
        if co_cum(&t, cum) {
            r.insert("loai".into(), loai.clone());
            break;
        }
    }
    let ma60: String = chuan(ma).chars().take(60).collect();
    for (rx, v) in &bh.giai_ma {
        if let Some(m) = rx.search(&ma60) {
            for (k, x) in giai(v, &m, rx.so_nhom())? {
                if k == "loai" && r.contains_key("loai") {
                    continue;
                }
                dat_mac_dinh(&mut r, &k, x);
            }
        }
    }
    let m = RE_CUC1.search(&d).or_else(|| RE_CUC1.search(&t)).or_else(|| RE_CUC2.search(&d)).or_else(|| RE_CUC2.search(&t));
    if let Some(m) = m {
        let n = if m.group(2).is_some_and(|x| !x.is_empty()) { "+N" } else { "" };
        r.insert("cuc".into(), json!(format!("{}P{n}", nhom(&m, 1))));
    }
    for src in [&d, &t] {
        if let Some(x) = RE_KA.search(src) {
            r.insert("ka".into(), py::so_tuy(so(Some(&nhom(&x, 1)))));
            break;
        }
    }
    if let Some(x) = RE_A1.search(&d).or_else(|| RE_A2.search(&t)) {
        r.insert("a".into(), py::so_tuy(so(Some(&nhom(&x, 1)))));
    }
    if let Some(x) = RE_CONG1.search(&t).or_else(|| RE_CONG2.search(&t)) {
        r.insert("cong".into(), json!(nhom(&x, 1)));
    }
    if let Some(x) = RE_MA.search(&t) {
        r.insert("ma".into(), py::so_tuy(so(Some(&nhom(&x, 1)))));
    }
    if let Some(x) = RE_V.search(&t) {
        r.insert("v".into(), py::so_tuy(so(Some(&nhom(&x, 1)))));
    }
    if let Some(x) = RE_TIEP1.search(&t).or_else(|| RE_TIEP2.search(&t)) {
        let (g1, g2) = (nhom(&x, 1), nhom(&x, 2));
        let v = if la_chu_so(&g2) { format!("{g1}NO+{g2}NC") } else { format!("{g1}{g2}") };
        r.insert("tiep".into(), json!(v));
    }
    for (k, rx, la_int) in [("ty_so", &*RE_TY_SO, true), ("kvar", &*RE_KVAR, false), ("cap", &*RE_CAP, true),
                            ("vi_tri", &*RE_VI_TRI, true)] {
        if let Some(x) = rx.search(&t) {
            let v = if la_int { json!(py::int_json(&json!(nhom(&x, 1)))?) } else { py::so_tuy(so(Some(&nhom(&x, 1)))) };
            r.insert(k.into(), v);
        }
    }
    if chu_la(r.get("loai"), "RCBO/RCCB") {
        // "chống giật": có dòng cắt mới là RCBO
        let l = if r.contains_key("ka") { "RCBO" } else { "RCCB" };
        r.insert("loai".into(), json!(l));
    }
    r.insert("_t".into(), json!(t));
    r.insert("_gia_dinh".into(), json!([]));
    r.insert("_md".into(), json!([]));
    for (khoa, v) in &bh.mac_dinh {
        let Value::String(khoa) = khoa else {
            return Err(PyLoi::new("AttributeError", format!("'{}' object has no attribute 'partition'", py::ten_kieu(khoa))));
        };
        let (loai, ts) = khoa.split_once('.').unwrap_or((khoa, ""));
        if r.get("loai") == Some(&json!(loai)) && !ts.is_empty() && !r.contains_key(ts) {
            r.insert(ts.to_string(), v.clone());
            if let Some(Value::Array(md)) = r.get_mut("_md") {
                md.push(json!(ts));
            }
            let ten_ts = TEN_TS.iter().find(|(k, _)| *k == ts).map_or(ts, |(_, t)| t);
            let cau = match v {
                Value::Number(_) | Value::Bool(_) if ts == "v" => format!("{ten_ts} không ghi → AC{}V", g(v)?),
                v => format!("{ten_ts} không ghi → {}", py::str_json(v)),
            };
            if let Some(Value::Array(gd)) = r.get_mut("_gia_dinh") {
                gd.push(json!(cau));
            }
        }
    }
    Ok(r)
}

/// `re.search(rf"(?<!\w){re.escape(cum)}(?!\w)", t)`.
fn co_cum(t: &str, cum: &str) -> bool {
    let tc: Vec<char> = t.chars().collect();
    let cc: Vec<char> = cum.chars().collect();
    let tu = |c: char| c == '_' || py::isalnum(c);
    (0..=tc.len().saturating_sub(cc.len())).filter(|_| cc.len() <= tc.len()).any(|i| {
        tc[i..i + cc.len()] == cc[..]
            && !(i > 0 && tu(tc[i - 1]))
            && !tc.get(i + cc.len()).copied().is_some_and(tu)
    })
}

/// Kết quả khớp một dòng.
#[derive(Debug, Clone, PartialEq)]
pub struct KetQua {
    pub stt: i64,
    pub sku_id: Option<i64>,
    pub trang_thai: String,
    pub muc: String,
    pub ghi_chu: Vec<String>,
    pub phuong_an: Vec<i64>,
    pub nguon: String,
    pub ly_do: String,
}

impl KetQua {
    pub fn moi(stt: i64) -> KetQua {
        KetQua { stt, sku_id: None, trang_thai: String::new(), muc: "khong".into(), ghi_chu: Vec::new(),
                 phuong_an: Vec::new(), nguon: "script".into(), ly_do: String::new() }
    }

    /// `dataclasses.asdict(k)`.
    pub fn to_json(&self) -> Value {
        let mut m = Map::new();
        for (k, v) in [("stt", json!(self.stt)), ("sku_id", json!(self.sku_id)), ("trang_thai", json!(self.trang_thai)),
                       ("muc", json!(self.muc)), ("ghi_chu", json!(self.ghi_chu)), ("phuong_an", json!(self.phuong_an)),
                       ("nguon", json!(self.nguon)), ("ly_do", json!(self.ly_do))] {
            m.insert(k.into(), v);
        }
        Value::Object(m)
    }
}

/// `_dai`: dải chỉnh dòng của MCCB chỉnh được ("100-250").
fn dai(p: &SP) -> Result<Option<(f64, f64)>, PyLoi> {
    let Some(m) = RE_DAI.khop_dau(p.s_hoac("Dải chỉnh")) else { return Ok(None) };
    Ok(Some((float_chu(&nhom(&m, 1))?, float_chu(&nhom(&m, 2))?)))
}

/// `dai[0] <= x <= dai[1]` (dai có thì mới so).
fn trong_dai(d: Option<(f64, f64)>, x: &Value) -> Result<bool, PyLoi> {
    let Some((lo, hi)) = d else { return Ok(false) };
    Ok(so_sanh(Ve::So(Some(lo)), "<=", Ve::V(x))? && so_sanh(Ve::V(x), "<=", Ve::So(Some(hi)))?)
}

/// Sắp ổn định theo khoá tính trước (khoá ném lỗi → lỗi như `list.sort(key=…)`).
fn sap<K: PartialOrd>(ds: Vec<&SP>, khoa: impl Fn(&SP) -> Result<K, PyLoi>) -> Result<Vec<&SP>, PyLoi> {
    let mut cap: Vec<(K, &SP)> = Vec::with_capacity(ds.len());
    for p in ds {
        cap.push((khoa(p)?, p));
    }
    cap.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap_or(std::cmp::Ordering::Equal));
    Ok(cap.into_iter().map(|(_, p)| p).collect())
}

type KqDongCat<'a> = (String, Vec<&'a SP>, Vec<String>, bool);

/// `_dong_cat` → (trạng thái, ứng viên đã xếp, ghi chú, có giả định?).
fn dong_cat<'a>(r: &Map<String, Value>, dm: &'a DanhMuc, sl: f64) -> Result<KqDongCat<'a>, PyLoi> {
    let loai = r.get("loai").cloned().unwrap_or(Value::Null);
    let la = |s: &str| loai.as_str() == Some(s);
    let (mut ghi, mut gd) = (Vec::new(), false);
    let mut ung: Vec<&SP> = dm.ds.iter().filter(|p| loai.as_str() == Some(p.loai.as_str()) && p.dien != "DC").collect();
    if dung(r.get("cuc")) {
        ung.retain(|p| r["cuc"].as_str() == Some(p.cuc.as_str()));
    }
    let du_ka = |p: &SP| -> Result<bool, PyLoi> {
        if !dung(r.get("ka")) {
            return Ok(true);
        }
        match p.ka {
            Some(k) if k != 0.0 => so_sanh(Ve::So(Some(k)), ">=", Ve::V(&r["ka"])),
            _ => Ok(false),
        }
    };
    let loc = |ds: Vec<&'a SP>, f: &dyn Fn(&SP) -> Result<bool, PyLoi>| -> Result<Vec<&'a SP>, PyLoi> {
        let mut ra = Vec::new();
        for p in ds {
            if f(p)? {
                ra.push(p);
            }
        }
        Ok(ra)
    };
    if la("Contactor") {
        if dung(r.get("a")) {
            ung = loc(ung, &|p| match p.a {
                Some(a) if a != 0.0 => so_sanh(Ve::So(Some(a)), ">=", Ve::V(&r["a"])),
                _ => Ok(false),
            })?;
        }
        if dung(r.get("v")) {
            ung.retain(|p| p.v.is_none_or(|v| v == 0.0) || bang(Ve::So(p.v), Ve::V(&r["v"])));
        }
        if dung(r.get("tiep")) {
            let co: Vec<&SP> = ung.iter().copied().filter(|p| r["tiep"].as_str() == Some(p.tiep.as_str())).collect();
            if !ung.is_empty() && co.is_empty() {
                ghi.push(format!("không có tiếp điểm phụ {} → lấy loại khác", py::str_json(&r["tiep"])));
                gd = true;
            }
            if !co.is_empty() {
                ung = co;
            }
        }
    } else if dung(r.get("a")) {
        let a = &r["a"];
        let mut khop_a: Vec<&SP> = ung.iter().copied().filter(|p| bang(Ve::So(p.a), Ve::V(a))).collect();
        if la("MCCB") || la("ELCB") {
            // kA xét ngay: có In đúng nhưng kA thấp thì vẫn phải sang phương án sau.
            ung = loc(ung, &du_ka)?;
            khop_a = loc(khop_a, &du_ka)?;
            if khop_a.is_empty() {
                let dai_ds = loc(ung.clone(), &|p| trong_dai(dai(p)?, a))?;
                if !dai_ds.is_empty() {
                    let dai_ds = sap(dai_ds, |p| Ok((p.ka.unwrap_or(0.0), p.ton_duoi(sl)?, p.gia_xep())))?;
                    let kat = if dung(r.get("ka")) { format!(" ≥ {}kA", g(&r["ka"])?) } else { String::new() };
                    let ga = g(a)?;
                    return Ok((format!("Chỉnh dòng {ga}A"), dai_ds,
                               vec![format!("không có MCCB {ga}A cố định{kat} → MCCB chỉnh dòng, đặt {ga}A")], true));
                }
                let mut lon: Vec<f64> = Vec::new();
                for p in &ung {
                    if let Some(pa) = p.a.filter(|x| *x != 0.0)
                        && so_sanh(Ve::So(Some(pa)), ">", Ve::V(a))?
                        && !lon.contains(&pa)
                    {
                        lon.push(pa);
                    }
                }
                lon.sort_by(|x, y| x.total_cmp(y));
                if let Some(&nho) = lon.first() {
                    khop_a = ung.iter().copied().filter(|p| p.a == Some(nho)).collect();
                    ghi.push(format!("không có {}A → lấy {}A", g(a)?, py::fmt_g(nho, 6)));
                    gd = true;
                }
            }
        }
        ung = khop_a;
    }
    if dung(r.get("ma")) {
        ung.retain(|p| bang(Ve::So(p.ma), Ve::V(&r["ma"])));
    }
    if dung(r.get("cong")) && (la("MCB") || la("RCBO")) {
        ung.retain(|p| p.cong.as_deref().is_none_or(str::is_empty) || r["cong"].as_str() == p.cong.as_deref());
    }
    ung = loc(ung, &du_ka)?;
    if ung.is_empty() {
        return Ok(("Không có mã".into(), Vec::new(), ghi, gd));
    }
    let co_ka = dung(r.get("ka"));
    let khoa = |p: &SP| -> Result<(f64, f64, bool, f64), PyLoi> {
        Ok((if la("Contactor") { p.a.unwrap_or(0.0) } else { 0.0 }, if co_ka { p.ka.unwrap_or(0.0) } else { 0.0 },
            p.ton_duoi(sl)?, p.gia_xep()))
    };
    let ung = sap(ung, khoa)?;
    let b = ung[0];
    let nang = (co_ka && b.ka.is_some_and(|k| k != 0.0) && so_sanh(Ve::So(b.ka), ">", Ve::V(&r["ka"]))?)
        || (la("Contactor") && dung(r.get("a")) && so_sanh(Ve::So(b.a), ">", Ve::V(&r["a"]))?);
    if ung.len() > 1 && khoa(ung[1])? == khoa(b)? {
        ghi.push(format!("nhiều mã ngang nhau: {} / {}", b.model, ung[1].model));
        gd = true;
    }
    if gd && ghi.first().is_some_and(|x| x.starts_with("không có ")) {
        return Ok(("Gần nhất – cần kiểm".into(), ung, ghi, true));
    }
    Ok((if nang { "Khớp – nâng cấp" } else { "Khớp" }.into(), ung, ghi, gd || nang))
}

/// MCCB ở dòng ngay phía trên (cho cuộn cắt): khung mã Tengen đã chọn + khung theo mã hãng.
#[derive(Debug, Clone)]
pub struct Tren {
    pub khung: Option<f64>,
    pub khung_hang: Value,
}

type KqPhu<'a> = (String, Vec<&'a SP>, Vec<String>);

/// `_cuon_cat`: cuộn cắt lắp cho MCCB ở dòng ngay phía trên → khung của mã Tengen đã chọn cho
/// dòng đó. Không có MCCB phía trên thì lấy khung giải mã từ mã hãng.
fn cuon_cat<'a>(r: &Map<String, Value>, dm: &'a DanhMuc, sl: f64, tren: Option<&Tren>) -> Result<KqPhu<'a>, PyLoi> {
    let mut ghi = Vec::new();
    // `r.get("khung_hang") or []` — chỉ lặp khi Python lặp (giá trị sai kiểu không lỗi nếu không cần).
    let kh_hang: Value = r.get("khung_hang").filter(|v| la_truthy(v)).cloned().unwrap_or(json!([]));
    let khung: Vec<Value> = if let Some(tr) = tren {
        if la_truthy(&kh_hang) && la_truthy(&tr.khung_hang) {
            let th = py::lap(&tr.khung_hang)?;
            let kh = py::lap(&kh_hang)?;
            let giao = th.iter().any(|x| kh.iter().any(|y| bang(Ve::V(x), Ve::V(y))));
            if !giao {
                let noi = |ds: &[Value]| -> Result<String, PyLoi> { Ok(ds.iter().map(g).collect::<Result<Vec<_>, _>>()?.join("/")) };
                ghi.push(format!("mã {} là khung {} theo catalogue Chint, nhưng dòng trên là MCCB khung {} → theo dòng trên",
                                 py::str_json(r.get("_ma_goc").unwrap_or(&Value::Null)), noi(&kh)?, noi(&th)?));
            }
        }
        vec![py::so_tuy(tr.khung)]
    } else if la_truthy(&kh_hang) {
        ghi.push("không có MCCB phía trên → khung theo mã hãng".into());
        py::lap(&kh_hang)?
    } else {
        return Ok(("Cần chọn tay".into(), Vec::new(), vec!["không biết cuộn cắt lắp cho MCCB nào".into()]));
    };
    let v = r.get("v").filter(|v| la_truthy(v));
    let cuon: Vec<&SP> = dm.ds.iter()
        .filter(|p| py::lower(p.s_hoac("Loại")).contains("shunt") && p.khung.is_some_and(|k| k != 0.0)
                && !p.s_hoac("Điện áp").contains("DC") && v.is_none_or(|v| bang(Ve::So(p.v), Ve::V(v))))
        .collect();
    let mut chon = Vec::new();
    for k in &khung {
        // khung đúng bằng, không có thì khung nhỏ nhất lớn hơn
        let mut hop: Vec<&SP> = cuon.iter().copied().filter(|p| bang(Ve::So(p.khung), Ve::V(k))).collect();
        if hop.is_empty() {
            let mut lon = Vec::new();
            for p in &cuon {
                if so_sanh(Ve::So(p.khung), ">", Ve::V(k))? {
                    lon.push(*p);
                }
            }
            hop = sap(lon, |p| Ok(p.khung.unwrap_or(0.0)))?.into_iter().take(2).collect();
        }
        let hop = sap(hop, |p| Ok((p.ton_duoi(sl)?, !p.s_hoac("Vị trí lắp").contains("trái"), p.gia_xep())))?;
        if let Some(p) = hop.first() {
            chon.push(*p);
        }
    }
    if chon.is_empty() {
        return Ok(("Không có mã".into(), Vec::new(), ghi));
    }
    let tt = if chon.len() == 1 { "Khớp – cần kiểm".to_string() } else { format!("Cần chọn ({} khung)", chon.len()) };
    Ok((tt, chon, ghi))
}

/// `_xep`: còn tồn trước, rồi giá thấp trước.
fn xep(ds: Vec<&SP>, sl: f64) -> Result<Vec<&SP>, PyLoi> {
    sap(ds, |p| Ok((p.ton_duoi(sl)?, p.gia_xep())))
}

/// `_phu`: thiết bị phụ trong tủ — lọc theo một hai thông số chính, còn lại xếp tồn → giá.
/// Ghi chú = giả định (khung BOM gửi Claude những dòng có ghi chú).
fn phu<'a>(r: &Map<String, Value>, dm: &'a DanhMuc, sl: f64) -> Result<KqPhu<'a>, PyLoi> {
    let loai = r.get("loai").and_then(Value::as_str).unwrap_or("");
    let mut ghi: Vec<String> = Vec::new();
    let t = r.get("_t").and_then(Value::as_str).unwrap_or("");
    let ten = |p: &SP| py::lower(&p.ten);
    let s_so = |p: &SP, k: &str| so(p.s_chu(k));
    let bang_opt = |a: Option<f64>, b: Option<&Value>| bang(Ve::So(a), Ve::V(b.unwrap_or(&Value::Null)));
    let ds: Vec<&SP> = match loai {
        "Công tơ" => return Ok(("Không có mã".into(), Vec::new(), vec!["danh mục không có công tơ".into()])),
        "CT" => {
            let dau = format!("{}/5", py::str_json(r.get("ty_so").unwrap_or(&Value::Null)));
            ghi.push("cỡ lỗ CT không ghi → chọn theo tồn/giá; kiểm cỡ thanh cái/cáp".into());
            dm.ds.iter().filter(|p| p.loai == "CT" && p.s_hoac("Tỷ số").starts_with(&dau)).collect()
        }
        "Capacitor" => dm.ds.iter()
            .filter(|p| p.loai == "Capacitor" && bang_opt(s_so(p, "Dung lượng"), r.get("kvar"))
                    && (!dung(r.get("v")) || bang_opt(s_so(p, "Điện áp"), r.get("v"))))
            .collect(),
        "Controller" => {
            let ds: Vec<&SP> = dm.ds.iter().filter(|p| p.loai == "Controller" && bang_opt(s_so(p, "Số cấp"), r.get("cap"))).collect();
            let ds = sap(ds, |p| Ok((!p.s_hoac("Điện áp").contains("380"), p.ton_duoi(sl)?, p.gia_xep())))?;
            return Ok((if ds.is_empty() { "Không có mã" } else { "Khớp" }.into(), ds, ghi));
        }
        "Indicator" => {
            let mut ds: Vec<&SP> = dm.ds.iter().filter(|p| p.loai == "Indicator" && p.s_hoac("Điện áp").starts_with("220VAC")).collect();
            let mau: Vec<&str> = ["đỏ", "vàng", "xanh lá", "xanh dương", "trắng"].into_iter()
                .filter(|m| t.contains(&py::upper(m))).collect();
            if !mau.is_empty() {
                ds.retain(|p| p.s_chu("Màu").is_some_and(|m| mau.contains(&m)));
            } else if RE_PHA.search(t).is_some() {
                // đèn báo pha: mỗi pha một màu
                let mut ra = Vec::new();
                for m in ["đỏ", "vàng", "xanh dương"] {
                    if ds.iter().any(|p| p.s_chu("Màu") == Some(m)) {
                        let cung: Vec<&SP> = ds.iter().copied().filter(|p| p.s_chu("Màu") == Some(m)).collect();
                        ra.push(xep(cung, sl)?[0]);
                    }
                }
                return Ok(("Cần kiểm (bộ 3 màu)".into(), ra, vec!["đèn báo pha = 3 đèn đỏ/vàng/xanh → SL ×3".into()]));
            } else {
                ghi.push("màu không ghi → chọn theo tồn/giá".into());
            }
            ds
        }
        "SPD" => {
            let mut ds: Vec<&SP> = dm.ds.iter()
                .filter(|p| p.loai == "SPD" && !p.s_hoac("Uc").contains("VDC")
                        && (!dung(r.get("cuc")) || r["cuc"].as_str() == Some(p.cuc.as_str())))
                .collect();
            if dung(r.get("ka")) {
                let mut loc = Vec::new();
                for p in ds {
                    if so_sanh(Ve::So(Some(s_so(p, "Imax").unwrap_or(0.0))), ">=", Ve::V(&r["ka"]))? {
                        loc.push(p);
                    }
                }
                ds = loc;
            } else {
                ghi.push("Imax không ghi → nhỏ nhất".into());
            }
            let ds = sap(ds, |p| Ok((s_so(p, "Imax").unwrap_or(0.0), p.ton_duoi(sl)?, p.gia_xep())))?;
            return Ok((if ds.is_empty() { "Không có mã" } else { "Khớp – cần kiểm" }.into(), ds, ghi));
        }
        "Ampe kế" | "Vôn kế" => {
            let l = py::lower(loai);
            ghi.push("thang đo không có trong danh mục → kiểm khi đặt hàng".into());
            dm.ds.iter().filter(|p| ten(p).contains(&l)).collect()
        }
        "Chuyển mạch vôn" => {
            let mut ds: Vec<&SP> = dm.ds.iter().filter(|p| ten(p).contains("chuyển mạch vôn")).collect();
            let vt = r.get("vi_tri");
            let so_do = match vt.and_then(so_v) {
                Some(x) if x == 7.0 && !vt.is_some_and(Value::is_boolean) => Some("YH3/3"),
                Some(x) if x == 4.0 && !vt.is_some_and(Value::is_boolean) => Some("YH2/2"),
                _ => None,
            };
            if let Some(sd) = so_do {
                ds.retain(|p| p.model.contains(sd));
            }
            ghi.push(match so_do {
                Some(sd) => format!("{} vị trí → sơ đồ {sd}", py::str_json(vt.unwrap_or(&Value::Null))),
                None => "số vị trí không rõ".into(),
            });
            ds
        }
        _ => {
            let l = py::str_json(r.get("loai").unwrap_or(&Value::Null));
            return Ok(("Không có mã".into(), Vec::new(), vec![format!("chưa có luật cho loại {l}")]));
        }
    };
    let ds = xep(ds, sl)?;
    let tt = if ds.is_empty() { "Không có mã" } else if ghi.is_empty() { "Khớp" } else { "Khớp – cần kiểm" };
    Ok((tt.into(), ds, ghi))
}

/// `_lech`: thông số dòng BOM ghi (không tính giá trị mặc định) mà mã `p` không đáp ứng.
fn lech(r: &Map<String, Value>, p: &SP) -> Result<Vec<String>, PyLoi> {
    let md: Vec<&str> = r.get("_md").and_then(Value::as_array).map(|a| a.iter().filter_map(Value::as_str).collect()).unwrap_or_default();
    let mut out = Vec::new();
    if dung(r.get("a")) && !md.contains(&"a") && p.a.is_some_and(|a| a != 0.0) && !bang(Ve::So(p.a), Ve::V(&r["a"]))
        && !trong_dai(dai(p)?, &r["a"])?
    {
        out.push(format!("{}A", g(&r["a"])?));
    }
    if dung(r.get("cuc")) && !md.contains(&"cuc") && !p.cuc.is_empty() && r["cuc"].as_str() != Some(p.cuc.as_str()) {
        out.push(py::str_json(&r["cuc"]));
    }
    if dung(r.get("ka")) && !md.contains(&"ka") && p.ka.is_some_and(|k| k != 0.0) && so_sanh(Ve::So(p.ka), "<", Ve::V(&r["ka"]))? {
        out.push(format!("{}kA", g(&r["ka"])?));
    }
    Ok(out)
}

fn ket(stt: i64, trang_thai: &str, muc: &str) -> KetQua {
    KetQua { trang_thai: trang_thai.into(), muc: muc.into(), ..KetQua::moi(stt) }
}

/// `_khop_dong` → (KetQua, MCCB dòng trên mới).
fn khop_dong(d: &mut DongVao, dm: &DanhMuc, bh: &BaiHoc, tren: Option<Tren>) -> Result<(KetQua, Option<Tren>), PyLoi> {
    if d.nhom && !doc::dau_nhom(&d.ten) && dung(tach(&d.ten, &d.ma, bh)?.get("loai")) {
        d.nhom = false; // viết hoa, không SL nhưng là thiết bị ("ĐÈN BÁO PHA")
    }
    if d.nhom {
        return Ok((ket(d.stt, "Nhóm", "chac"), tren));
    }
    let mut r = tach(&d.ten, &d.ma, bh)?;
    r.insert("_ma_goc".into(), json!(d.ma));
    let khoa = if d.ma.is_empty() { chuan(&d.ten) } else { chuan(&d.ma) };
    let nho = bh.ghi_nho.get(&khoa).copied().filter(|x| *x != 0);
    if let Some(p_nho) = nho.and_then(|n| dm.theo_id(n)) {
        // Bài nhớ theo MÃ gốc không biết dòng định mức ghi ở cột tên: lệch thì để kiểm.
        let l = if d.ma.is_empty() { Vec::new() } else { lech(&r, p_nho)? };
        let mut ghi = vec!["theo bài học ghi nhớ".to_string()];
        if !l.is_empty() {
            ghi.push(format!("bài học ghi nhớ theo mã gốc trỏ {}, nhưng dòng ghi {}", p_nho.model, l.join(", ")));
        }
        let k = KetQua { sku_id: nho, trang_thai: "Khớp – bài học".into(), muc: if l.is_empty() { "chac" } else { "kiem" }.into(),
                         ghi_chu: ghi, nguon: "bai_hoc".into(), ..KetQua::moi(d.stt) };
        let tren = if chu_la(r.get("loai"), "MCCB") {
            Some(Tren { khung: p_nho.khung, khung_hang: r.get("khung_hang").cloned().unwrap_or(Value::Null) })
        } else {
            tren
        };
        return Ok((k, tren));
    }
    let loai = r.get("loai").cloned();
    let sl = d.sl;
    let Some(loai) = loai.filter(|l| !l.is_null()) else {
        return Ok((ket(d.stt, "Không nhận ra loại", "khong"), tren));
    };
    let (tt, ung, mut ghi, mut gd) = if loai.as_str() == Some("Shunt trip") {
        let (tt, ung, ghi) = cuon_cat(&r, dm, sl, tren.as_ref())?;
        (tt, ung, ghi, true)
    } else if trong_tap(Some(&loai), &PHU)? {
        let (tt, ung, ghi) = phu(&r, dm, sl)?;
        let gd = !ghi.is_empty();
        (tt, ung, ghi, gd)
    } else if trong_tap(Some(&loai), &DONG_CAT)? {
        let (tt, ung, mut ghi, mut gd) = dong_cat(&r, dm, sl)?;
        if loai.as_str() != Some("Contactor") {
            // Thiếu số cực / dòng định mức là chọn theo giá — không bao giờ "chắc".
            for (ts, ten_ts) in [("cuc", "số cực"), ("a", "dòng định mức")] {
                if !dung(r.get(ts)) {
                    ghi.push(format!("{ten_ts} không ghi"));
                    gd = true;
                }
            }
        }
        (tt, ung, ghi, gd)
    } else {
        ("Không có mã".into(), Vec::new(), vec![format!("chưa có luật cho loại {}", py::str_json(&loai))], true)
    };
    let gia_dinh: Vec<String> = r.get("_gia_dinh").and_then(Value::as_array)
        .map(|a| a.iter().map(py::str_json).collect()).unwrap_or_default();
    gd = gd || !gia_dinh.is_empty();
    ghi = gia_dinh.into_iter().chain(ghi).collect();
    let b = ung.first().copied();
    let tren = if loai.as_str() == Some("MCCB") {
        b.map(|b| Tren { khung: b.khung, khung_hang: r.get("khung_hang").cloned().unwrap_or(Value::Null) })
    } else {
        tren
    };
    let muc = match b {
        None => "khong",
        Some(_) if gd => "kiem",
        Some(_) => "chac",
    };
    let k = KetQua { sku_id: b.map(|b| b.sku_id), trang_thai: tt, muc: muc.into(), ghi_chu: ghi,
                     phuong_an: ung.iter().skip(1).take(2).map(|p| p.sku_id).collect(), ..KetQua::moi(d.stt) };
    Ok((k, tren))
}

/// Khớp cả BOM theo thứ tự (cuộn cắt cần biết MCCB ở dòng trên). Một dòng lỗi (bài học hỏng
/// đã lỡ duyệt) chỉ làm hỏng dòng đó, không làm hỏng cả lần chạy. Dòng nhóm viết hoa mà nhận
/// ra loại thiết bị thì bỏ cờ nhóm (`d.nhom = False`).
pub fn khop_bom(dong: &mut [DongVao], dm: &DanhMuc, bh: &BaiHoc) -> Vec<KetQua> {
    let mut kq = Vec::with_capacity(dong.len());
    let mut tren: Option<Tren> = None;
    for d in dong.iter_mut() {
        let k = match khop_dong(d, dm, bh, tren.clone()) {
            Ok((k, t)) => {
                tren = t;
                k
            }
            Err(e) => KetQua { trang_thai: "Lỗi khi khớp".into(),
                               ghi_chu: vec![format!("lỗi khi khớp: {e} — kiểm bài học đã duyệt")], ..KetQua::moi(d.stt) },
        };
        kq.push(k);
    }
    kq
}

/// Một dòng chữ cho bài học (giao diện/ghi chú).
pub fn mo_ta_bai_hoc(b: &Map<String, Value>) -> String {
    let lay = |k: &str| b.get(k).cloned().unwrap_or(Value::Null);
    format!("{}: {} → {}", py::str_json(&lay("kind")), py::str_json(&lay("khoa")), py::json_dumps(&lay("gia_tri")))
}
