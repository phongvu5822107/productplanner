//! Khung P&L: tính lời lãi một báo giá — thành tiền, giá vốn, tổng, VAT, profit — port
//! `app/pl.py`. Chỉ đọc DB, không lưu gì. Giá vốn là `products.cost_vnd` (Master "Giá vốn
//! (VND)" = giá NK + chi phí bán hàng), nên profit là lời SAU chi phí bán hàng. Mã trùng
//! không gộp: mỗi dòng nhập là một dòng kết quả, đúng thứ tự.
use std::collections::{BTreeSet, HashMap};
use std::sync::LazyLock;

use chrono::NaiveDate;
use regex::Regex;
use rusqlite::{Connection, params_from_iter};
use serde_json::{Map, Value, json};

use crate::excel::ghi::{Font, GiaTri, Kieu, LuatCf, SachMoi};
use crate::paths::Paths;
use crate::py::{self, PyLoi};
use crate::{db, export};

/// Thuế suất VAT. Trong file Excel nằm ở một ô riêng, công thức trỏ vào đó.
pub const VAT: f64 = 0.08;

/// Ký hiệu tiền dán kèm từ ô định dạng tiền: 59,500 ₫ · ₫59,500 · 59.500 đ · 59500 VND.
static TIEN: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"(?i)₫|vnđ|vnd|đ").unwrap());

pub const GHI_CHU: [(&str, &str); 3] = [("khong_master", "Không có trong Master"), ("chua_von", "Chưa có giá vốn"),
                                        ("chua_gia", "Chưa có giá báo")];

/// `_chu`: "" khi None, còn lại `str(v).strip()`.
fn chu(v: &Value) -> String {
    if v.is_null() { String::new() } else { py::strip(&py::str_json(v)).to_string() }
}

/// `_doc`: số dương từ một ô nhập (chuỗi như Đặt hàng, hoặc số từ API). Không đọc ra → None.
fn doc(v: &Value, tien: bool) -> Option<f64> {
    match v {
        Value::Bool(_) => None,
        Value::Number(n) => n.as_f64().filter(|x| *x > 0.0),
        _ => {
            let s = chu(v);
            let s = if tien { py::strip(&TIEN.replace_all(&s, "")).to_string() } else { s };
            crate::dat_hang::tinh::sl(&s)
        }
    }
}

/// Giá đang báo: bỏ ký hiệu tiền (₫, đ, vnđ, vnd) rồi đọc như SL của Đặt hàng.
pub fn doc_gia(text: &Value) -> Option<f64> {
    doc(text, true)
}

/// `_master`: {model_norm: dòng products đang có}; một truy vấn mỗi lô 400 mã; trùng mã
/// thì SKU cũ nhất thắng.
fn master(conn: &Connection, norms: &[String]) -> rusqlite::Result<HashMap<String, Map<String, Value>>> {
    let ds: Vec<&String> = norms.iter().filter(|n| !n.is_empty()).collect::<BTreeSet<_>>().into_iter().collect();
    let mut ra = HashMap::new();
    for chunk in ds.chunks(400) {
        let holes = vec!["?"; chunk.len()].join(",");
        let mut st = conn.prepare(&format!("SELECT model_norm, model, brand, cost_vnd, list_price FROM products \
                                            WHERE is_present = 1 AND model_norm IN ({holes}) ORDER BY sku_id DESC"))?;
        for r in st.query_map(params_from_iter(chunk), db::dong_map)? {
            let r = r?;
            ra.insert(py::str_json(&r["model_norm"]), r);
        }
    }
    Ok(ra)
}

/// `dong` = [{"ma", "sl", "gia"}] theo thứ tự nhập → kết quả từng dòng + tổng. Dòng cả ba
/// ô trống bị bỏ (không có stt). Chỉ dòng "tinh" vào MỌI tổng.
pub fn tinh(conn: &Connection, dong: &[Map<String, Value>]) -> Result<Map<String, Value>, PyLoi> {
    let lay = |x: &Map<String, Value>, k: &str| x.get(k).cloned().unwrap_or(Value::Null);
    let vao: Vec<&Map<String, Value>> = dong.iter()
        .filter(|x| !chu(&lay(x, "ma")).is_empty() || !chu(&lay(x, "sl")).is_empty() || !chu(&lay(x, "gia")).is_empty())
        .collect();
    let norms: Vec<String> = vao.iter().map(|x| db::normalize_model(&chu(&lay(x, "ma")))).collect();
    let master = master(conn, &norms).map_err(|e| PyLoi::tu_chuoi(&db::loi_sqlite(e)))?;

    let mut ra: Vec<Map<String, Value>> = Vec::new();
    let mut tien: Vec<(f64, f64)> = Vec::new(); // (thanh_tien, thanh_tien_von) của dòng "tinh"
    for (i, x) in vao.iter().enumerate() {
        let ma_v = lay(x, "ma");
        let ma = if ma_v.is_null() { String::new() } else { py::str_json(&ma_v) };
        let (sl_chu, gia_chu) = (chu(&lay(x, "sl")), chu(&lay(x, "gia")));
        let mut sl = doc(&lay(x, "sl"), false);
        let p = master.get(&db::normalize_model(py::strip(&ma)));
        // Ô Giá trống → Giá List hiện tại của mã (nếu Master có và > 0); không có → "chưa giá".
        let gia = if gia_chu.is_empty() {
            p.and_then(|p| py::thuc(&p["list_price"])).filter(|g| *g > 0.0)
        } else {
            doc_gia(&lay(x, "gia"))
        };
        let mut r = Map::new();
        for (k, v) in [("stt", json!(i + 1)), ("ma", json!(ma)), ("model", Value::Null), ("hang", Value::Null),
                       ("sl", py::so_tuy(sl)), ("gia", py::so_tuy(gia)), ("thanh_tien", Value::Null), ("gia_von", Value::Null),
                       ("thanh_tien_von", Value::Null), ("trang_thai", json!("tinh")), ("ghi_chu", Value::Null),
                       ("lo", json!(false))] {
            r.insert(k.into(), v);
        }
        if let Some(p) = p {
            r.insert("model".into(), p["model"].clone());
            r.insert("hang".into(), p["brand"].clone());
        }
        let von = p.and_then(|p| py::thuc(&p["cost_vnd"]));
        let trang_thai = if py::strip(&ma).is_empty() {
            r.insert("ghi_chu".into(), json!("Thiếu Model"));
            "loi"
        } else if !sl_chu.is_empty() && sl.is_none() {
            r.insert("ghi_chu".into(), json!("SL không hợp lệ"));
            "loi"
        } else if !gia_chu.is_empty() && gia.is_none() {
            r.insert("ghi_chu".into(), json!("Giá báo không hợp lệ"));
            "loi"
        } else if p.is_none() {
            "khong_master"
        } else if von.is_none_or(|v| v <= 0.0) {
            "chua_von"
        } else if gia.is_none() {
            "chua_gia"
        } else {
            let (g, v) = (gia.unwrap_or(0.0), von.unwrap_or(0.0));
            let s = *sl.get_or_insert(1.0);
            for (k, val) in [("sl", py::so_thuc(s)), ("thanh_tien", py::so_thuc(g * s)), ("gia_von", py::so_thuc(v)),
                             ("thanh_tien_von", py::so_thuc(v * s)), ("lo", json!(g < v))] {
                r.insert(k.into(), val);
            }
            tien.push((g * s, v * s));
            "tinh"
        };
        r.insert("trang_thai".into(), json!(trang_thai));
        if let Some((_, g)) = GHI_CHU.iter().find(|(k, _)| *k == trang_thai) {
            r.insert("ghi_chu".into(), json!(g));
        }
        ra.push(r);
    }

    // sum([]) của Python là int 0; có dòng thì là float (cộng bù sai số như Python ≥ 3.12).
    let tong = if tien.is_empty() {
        json!({"ban": 0, "von": 0, "vat_ban": 0.0, "vat_von": 0.0, "ban_gom_vat": 0.0, "von_gom_vat": 0.0,
               "profit": 0, "pct": 0})
    } else {
        let ban = py::sum_thuc(tien.iter().map(|t| t.0));
        let von = py::sum_thuc(tien.iter().map(|t| t.1));
        let profit = ban - von;
        let mut t = Map::new();
        for (k, x) in [("ban", ban), ("von", von), ("vat_ban", ban * VAT), ("vat_von", von * VAT),
                       ("ban_gom_vat", ban * (1.0 + VAT)), ("von_gom_vat", von * (1.0 + VAT)), ("profit", profit)] {
            t.insert(k.into(), py::so_thuc(x));
        }
        // `profit / ban if ban else 0`: nan là truthy.
        t.insert("pct".into(), if ban != 0.0 { py::so_thuc(profit / ban) } else { json!(0) });
        Value::Object(t)
    };
    let chua = ra.len() - tien.len();
    let mut kq = Map::new();
    kq.insert("dong".into(), Value::Array(ra.into_iter().map(Value::Object).collect()));
    kq.insert("tong".into(), tong);
    kq.insert("chua_tinh".into(), json!(chua));
    kq.insert("vat".into(), json!(VAT));
    Ok(kq)
}

const TIEU_DE: [&str; 8] = ["STT", "Model", "SL", "Giá đang báo", "Thành tiền", "Giá vốn (VND)", "Thành tiền vốn", "Ghi chú"];
const HDR: u32 = 4;
const DAU: u32 = 5;
const SO_FMT: &str = "#,##0";
const RONG: [(u32, f64); 8] = [(1, 6.0), (2, 34.0), (3, 10.0), (4, 16.0), (5, 18.0), (6, 16.0), (7, 18.0), (8, 26.0)];

/// `_chu` của dat_hang.xuat: chữ người dùng gõ mở đầu "=" giữ là CHỮ (không thành công thức);
/// chữ có ký tự điều khiển → IllegalCharacterError như openpyxl.
fn o_chu(v: &Value) -> Result<GiaTri, PyLoi> {
    let s = py::str_json(v);
    let s: String = s.chars().take(32767).collect();
    if s.chars().any(|c| matches!(c as u32, 0..=8 | 11 | 12 | 14..=31)) {
        return Err(PyLoi::new("IllegalCharacterError", format!("{s} cannot be used in worksheets.")));
    }
    Ok(if s.starts_with('=') { GiaTri::Chu(s) } else { GiaTri::tu_chu(&s) })
}

/// Số (cả inf / nan của `py::so_thuc` — openpyxl ghi ô rỗng) → ô số.
fn so(v: &Value) -> GiaTri {
    GiaTri::So(py::thuc(v).unwrap_or(0.0))
}

/// Kết quả `tinh` → `outputs/PL_YYMMDD.xlsx` (trùng tên thì -2, -3…). Mọi số tính ra là
/// CÔNG THỨC; giá vốn ghi thành số (lấy từ DB lúc xuất). Dòng chưa tính để trống ba ô tiền
/// nên SUM tự bỏ qua. Trả tên file.
pub fn ghi_excel(kq: &Map<String, Value>, ngay: NaiveDate, paths: &Paths) -> Result<String, PyLoi> {
    ghi_excel_voi(kq, ngay, paths, None)
}

/// `ghi_excel` với lỗi lưu giả (`hong_ghi`, chỉ cho test — = vá Workbook.save ném OSError).
#[doc(hidden)]
pub fn ghi_excel_voi(kq: &Map<String, Value>, ngay: NaiveDate, paths: &Paths, hong_ghi: Option<&str>)
                     -> Result<String, PyLoi> {
    let mut wb = SachMoi::new();
    let ws = wb.them_trang("P&L");
    let dam = Kieu { font: Some(Font { dam: true, ..Default::default() }), ..Default::default() };
    let thuong = Kieu::default();
    let kieu_so = Kieu { dinh_dang: Some(SO_FMT.into()), ..Default::default() };
    wb.dat(ws, 1, 1, GiaTri::Chu("P&L".into()),
           &Kieu { font: Some(Font { dam: true, co: Some(14.0), ..Default::default() }), ..Default::default() });
    wb.dat(ws, 2, 1, GiaTri::Chu(format!("Ngày: {}", ngay.format("%d/%m/%Y"))), &thuong);
    for (i, t) in TIEU_DE.iter().enumerate() {
        wb.dat(ws, HDR, i as u32 + 1, GiaTri::Chu(t.to_string()), &dam);
    }

    let dong: Vec<&Map<String, Value>> = kq["dong"].as_array().into_iter().flatten().filter_map(Value::as_object).collect();
    let rn = HDR + dong.len() as u32;
    for (i, x) in dong.iter().enumerate() {
        let r = DAU + i as u32;
        wb.dat(ws, r, 1, so(&x["stt"]), &thuong);
        wb.dat(ws, r, 2, o_chu(&x["ma"])?, &thuong);
        if !x["sl"].is_null() {
            wb.dat(ws, r, 3, so(&x["sl"]), &thuong);
        }
        if !x["gia"].is_null() {
            wb.dat(ws, r, 4, so(&x["gia"]), &thuong);
        }
        if x["trang_thai"] == "tinh" {
            wb.dat(ws, r, 5, GiaTri::CongThuc(format!("=C{r}*D{r}")), &thuong);
            wb.dat(ws, r, 6, so(&x["gia_von"]), &thuong);
            wb.dat(ws, r, 7, GiaTri::CongThuc(format!("=C{r}*F{r}")), &thuong);
        } else {
            wb.dat(ws, r, 8, o_chu(&x["ghi_chu"])?, &thuong);
        }
        for c in 3..8 {
            wb.dat_kieu(ws, r, c, &kieu_so);
        }
    }

    let t = rn + 2;
    let cuoi = rn.max(DAU);
    let vung = |c: char| format!("=SUM({c}{DAU}:{c}{cuoi})");
    let o: [(char, u32, GiaTri); 14] = [
        ('D', t, GiaTri::Chu("Tổng (chưa VAT)".into())), ('E', t, GiaTri::CongThuc(vung('E'))),
        ('G', t, GiaTri::CongThuc(vung('G'))),
        ('C', t + 1, GiaTri::Chu("VAT".into())), ('D', t + 1, GiaTri::So(VAT)),
        ('E', t + 1, GiaTri::CongThuc(format!("=E{t}*$D${}", t + 1))),
        ('G', t + 1, GiaTri::CongThuc(format!("=G{t}*$D${}", t + 1))),
        ('D', t + 2, GiaTri::Chu("Tổng gồm VAT".into())), ('E', t + 2, GiaTri::CongThuc(format!("=E{t}+E{}", t + 1))),
        ('G', t + 2, GiaTri::CongThuc(format!("=G{t}+G{}", t + 1))),
        ('D', t + 3, GiaTri::Chu("Profit (chưa VAT)".into())), ('E', t + 3, GiaTri::CongThuc(format!("=E{t}-G{t}"))),
        ('D', t + 4, GiaTri::Chu("% profit".into())), ('E', t + 4, GiaTri::CongThuc(format!("=IFERROR(E{}/E{t},0)", t + 3))),
    ];
    for (cot, r, gt) in o {
        let fmt = if (cot, r) == ('D', t + 1) {
            Some("0%")
        } else if (cot, r) == ('E', t + 4) {
            Some("0.0%")
        } else if matches!(cot, 'E' | 'G') {
            Some(SO_FMT)
        } else {
            None
        };
        let kieu = Kieu { dinh_dang: fmt.map(String::from), ..dam.clone() };
        wb.dat(ws, r, cot as u32 - 'A' as u32 + 1, gt, &kieu);
    }

    if !dong.is_empty() {
        wb.cf(ws, &format!("A{DAU}:H{rn}"), LuatCf {
            cong_thuc: vec![format!("AND(ISNUMBER($D{DAU}),ISNUMBER($F{DAU}),$D{DAU}<$F{DAU})")],
            mau_chu: Some("C00000".into()),
            nen: Some("FDE2E2".into()),
        });
    }
    wb.dong_bang(ws, &format!("A{DAU}"));
    for (c, w) in RONG {
        wb.rong_cot(ws, c, w);
    }

    let ten = export::ten_trong(&paths.out, ngay, Some(&format!("PL_{}", ngay.format("%y%m%d")))).map_err(|e| {
        if e.starts_with("Đã có ") { PyLoi::new("RuntimeError", e) } else { PyLoi::new("OSError", e) }
    })?;
    let luu = match hong_ghi {
        Some(e) => Err(e.to_string()),
        None => wb.luu(&paths.out.join(&ten), chrono::Utc::now().naive_utc()),
    };
    if let Err(e) = luu {
        let _ = std::fs::remove_file(paths.out.join(&ten));
        return Err(PyLoi::new("OSError", e));
    }
    Ok(ten)
}
