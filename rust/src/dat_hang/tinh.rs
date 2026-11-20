//! Tách danh sách dán, khớp mã với Master, gộp dòng trùng, tính đèn Đủ / Thiếu — port
//! `app/dat_hang/tinh.py`. Chỉ đọc DB: tồn `stock_total`, đang về `incoming_qty`, KD giữ
//! `reserved_qty`, bán `so_m01..so_m12`.
use chrono::{Datelike, NaiveDate};
use indexmap::IndexMap;
use rusqlite::{Connection, OptionalExtension};
use serde_json::{Map, Value, json};

use crate::bom::doc::so_luong_chu;
use crate::db;
use crate::py::{self, PyLoi};

/// Một dòng đã tách: (số thứ tự, mã, số lượng).
#[derive(Debug, Clone, PartialEq)]
pub struct Dong {
    pub stt: i64,
    pub ma: String,
    pub sl: f64,
}

impl Dong {
    pub fn json(&self) -> Value {
        json!({"stt": self.stt, "ma": self.ma, "sl": crate::py::so_thuc(self.sl)})
    }
}

/// `_SO = ^\d[\d.,]*$` (chữ số Unicode như `\d` của Python).
fn la_so_dung_rieng(s: &str) -> bool {
    let mut it = s.chars();
    it.next().is_some_and(|c| py::thap_phan(c).is_some())
        && it.all(|c| py::thap_phan(c).is_some() || c == '.' || c == ',')
}

/// Chữ "giống số": có chữ số và chỉ gồm chữ số, dấu + - . , e E (0 · -5 · 1e3 · 1.2.3). Chữ cuối
/// dòng giống số mà không phải SL hợp lệ là gõ sai SL — báo lỗi, không coi cả dòng là mã.
fn giong_so(s: &str) -> bool {
    s.chars().any(|c| py::thap_phan(c).is_some())
        && s.chars().all(|c| py::thap_phan(c).is_some() || "+-.,eE".contains(c))
}

/// `_sl`: số lượng đứng riêng (1475 · 1,478 · 1.478 · 12.5), > 0.
pub(crate) fn sl(text: &str) -> Option<f64> {
    let s = py::strip(text);
    if la_so_dung_rieng(s) { so_luong_chu(s) } else { None }
}

/// `s.rsplit(None, 1)` (s đã strip).
fn tach_phai(s: &str) -> (&str, Option<&str>) {
    let Some((i, c)) = s.char_indices().rev().find(|(_, c)| py::isspace(*c)) else {
        return (s, None);
    };
    let phai = &s[i + c.len_utf8()..];
    let trai = s[..i].trim_end_matches(py::isspace);
    (trai, Some(phai))
}

/// `re.sub(r"\s+", " ", s).strip()`.
fn gon(s: &str) -> String {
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
    py::strip(&ra).to_string()
}

fn dau60(s: &str) -> String {
    s.chars().take(60).collect()
}

/// Danh sách dán → (dòng, lỗi). Mỗi dòng một mã. Có tab: ô ĐẦU là mã (trống là thiếu mã),
/// ô cuối có số là SL, các ô sau mã đều trống → SL 1. Không tab: chữ cuối dòng là SL; chữ cuối
/// không giống số → cả dòng là mã, SL 1. Dòng trống bỏ qua, không tính số thứ tự; dòng thiếu
/// mã, có ô SL mà không đọc được, hoặc chữ cuối giống số mà không phải SL > 0 bị bỏ kèm lỗi
/// "Dòng n: …".
pub fn tach_dong(text: &str) -> (Vec<Dong>, Vec<String>) {
    let (mut dong, mut loi, mut n) = (Vec::new(), Vec::new(), 0i64);
    for tho in py::splitlines(text) {
        let gon_tho = py::strip(tho);
        if gon_tho.is_empty() {
            continue;
        }
        n += 1;
        let (ma, so) = if tho.contains('\t') {
            let o: Vec<&str> = tho.split('\t').map(py::strip).collect();
            let so = if o[1..].iter().all(|x| x.is_empty()) { Some(1.0) } else { o[1..].iter().rev().find_map(|x| sl(x)) };
            (o[0].to_string(), so)
        } else {
            let (ma, cuoi) = tach_phai(gon_tho);
            match cuoi.and_then(sl) {
                Some(x) => (ma.to_string(), Some(x)),
                None if giong_so(cuoi.unwrap_or(ma)) => (ma.to_string(), None),
                None => (gon_tho.to_string(), Some(1.0)),
            }
        };
        if ma.is_empty() {
            loi.push(format!("Dòng {n}: thiếu mã — \"{}\"", dau60(gon_tho)));
            continue;
        }
        let Some(so) = so else {
            loi.push(format!("Dòng {n}: thiếu số lượng hợp lệ (> 0) — \"{}\"", dau60(gon_tho)));
            continue;
        };
        dong.push(Dong { stt: n, ma: gon(&ma), sl: so });
    }
    (dong, loi)
}

/// Bảo hành = 10% Plan, làm tròn LÊN (1 → 1 · 10 → 1 · 11 → 2 · 12.5 → 2). Plan lẻ: thương làm
/// tròn tới 9 chữ số trước khi lấy trần, để sai số cộng float (30.000000000000004) không đội lên 1.
pub fn bao_hanh(plan: f64) -> i64 {
    if plan.fract() == 0.0 {
        (plan as i64 + 9) / 10
    } else {
        ((plan / 10.0 * 1e9).round() / 1e9).ceil() as i64
    }
}

/// Ba tháng trọn trước tháng của `ngay`, mới nhất trước: 20/10 → [9, 8, 7].
pub fn thang_ban(ngay: NaiveDate) -> Vec<u32> {
    (1..4).map(|i| (ngay.month() as i64 - i - 1).rem_euclid(12) as u32 + 1).collect()
}

pub fn thang_plan_mac_dinh(ngay: NaiveDate) -> u32 {
    ngay.month() % 12 + 1
}

fn tien_to(norm: &str) -> &str {
    norm.split('-').next().unwrap_or(norm)
}

/// Tối đa `n` mã Master đang có, gần `ma` nhất: cùng tiền tố series rồi độ giống
/// (`SequenceMatcher.ratio`) ≥ 0.5.
pub fn goi_y(conn: &Connection, ma: &str, n: usize) -> rusqlite::Result<Vec<Value>> {
    let norm = db::normalize_model(ma);
    if norm.is_empty() {
        return Ok(Vec::new());
    }
    let doc = |sql: &str, ts: &[&dyn rusqlite::ToSql]| -> rusqlite::Result<Vec<(i64, Value, String)>> {
        conn.prepare(sql)?.query_map(ts, |r| Ok((r.get(0)?, db::gia_tri(r.get_ref(1)?), r.get(2)?)))?.collect()
    };
    let mut rows = doc("SELECT sku_id, model, model_norm FROM products WHERE is_present = 1 \
                        AND model_norm LIKE ? || '%'", &[&tien_to(&norm)])?;
    if rows.is_empty() {
        rows = doc("SELECT sku_id, model, model_norm FROM products WHERE is_present = 1", &[])?;
    }
    let mut cham: Vec<(f64, (i64, Value, String))> = rows.into_iter().map(|r| (py::ratio(&norm, &r.2), r)).collect();
    cham.sort_by(|a, b| b.0.partial_cmp(&a.0).unwrap_or(std::cmp::Ordering::Equal));
    Ok(cham.into_iter().take(n).filter(|(s, _)| *s >= 0.5)
        .map(|(_, (id, model, _))| json!({"sku_id": id, "model": model})).collect())
}

/// Số kiểu Python giữ phân biệt int / float (JSON `12` khác `12.0`).
#[derive(Debug, Clone, Copy, PartialEq)]
enum So {
    I(i64),
    F(f64),
}

impl So {
    fn f(self) -> f64 {
        match self {
            So::I(i) => i as f64,
            So::F(x) => x,
        }
    }

    fn cong(self, b: So) -> So {
        match (self, b) {
            (So::I(a), So::I(b)) => So::I(a + b),
            (a, b) => So::F(a.f() + b.f()),
        }
    }

    fn tru(self, b: So) -> So {
        match (self, b) {
            (So::I(a), So::I(b)) => So::I(a - b),
            (a, b) => So::F(a.f() - b.f()),
        }
    }

    fn json(self) -> Value {
        match self {
            So::I(i) => json!(i),
            So::F(x) => crate::py::so_thuc(x),
        }
    }
}

/// `_so`: số (int/float) giữ nguyên, còn lại (NULL, chữ) → 0.
fn so_cua(v: &Value) -> So {
    match v {
        Value::Number(n) => n.as_i64().map(So::I).unwrap_or_else(|| So::F(n.as_f64().unwrap_or(0.0))),
        Value::String(s) => crate::py::thuc_dau(s).map_or(So::I(0), So::F),
        _ => So::I(0),
    }
}

struct Nhom {
    p: Option<Map<String, Value>>,
    roi_master: bool,
    ma_nhap: Vec<String>,
    stt_nhap: Vec<i64>,
    plan: So,
}

fn san_pham(conn: &Connection, sql: &str, p: &dyn rusqlite::ToSql) -> rusqlite::Result<Option<Map<String, Value>>> {
    conn.query_row(sql, [p], db::dong_map).optional()
}

/// Review danh sách (kết quả `tach_dong`). `chon` = {stt nhập: sku_id} người dùng chọn cho
/// dòng chưa khớp (khoá chữ từ JSON, `int()` như Python). Lỗi: `int()` hỏng → ValueError /
/// TypeError; lỗi SQLite → OperationalError….
pub fn review(conn: &Connection, dong: &[Dong], ngay: NaiveDate, thang_plan: i64, chon: Option<&Map<String, Value>>)
              -> Result<Map<String, Value>, PyLoi> {
    let sq = |e: rusqlite::Error| PyLoi::tu_chuoi(&db::loi_sqlite(e));
    let mut chon_i: IndexMap<i64, i64> = IndexMap::new();
    for (k, v) in chon.into_iter().flatten() {
        let k = py::int_json(&Value::String(k.clone()))?;
        chon_i.insert(k, py::int_json(v)?);
    }
    let thang = thang_ban(ngay);
    let mut nhom: IndexMap<String, Nhom> = IndexMap::new();
    for d in dong {
        let mut p = None;
        if let Some(id) = chon_i.get(&d.stt) {
            p = san_pham(conn, "SELECT * FROM products WHERE sku_id = ? AND is_present = 1", id).map_err(sq)?;
        }
        let norm = db::normalize_model(&d.ma);
        if p.is_none() {
            p = san_pham(conn, "SELECT * FROM products WHERE model_norm = ?", &norm).map_err(sq)?;
        }
        let roi = p.as_ref().is_some_and(|p| !crate::search::la_truthy(&p["is_present"]));
        let khoa = match &p {
            Some(p) if !roi => format!("sku:{}", py::str_json(&p["sku_id"])),
            _ => format!("moi:{norm}"),
        };
        let g = nhom.entry(khoa).or_insert_with(|| Nhom {
            p: if roi { None } else { p.clone() }, roi_master: roi, ma_nhap: Vec::new(), stt_nhap: Vec::new(), plan: So::I(0),
        });
        if !g.ma_nhap.contains(&d.ma) {
            g.ma_nhap.push(d.ma.clone());
        }
        g.stt_nhap.push(d.stt);
        g.plan = g.plan.cong(So::F(d.sl));
    }

    let mut dem: IndexMap<&str, i64> = IndexMap::from([("du", 0), ("thieu", 0), ("moi", 0),
                                                       ("gop", dong.len() as i64 - nhom.len() as i64)]);
    let mut ra = Vec::new();
    for (i, (khoa, g)) in nhom.iter().enumerate() {
        let mut x = Map::new();
        x.insert("khoa".into(), json!(khoa));
        x.insert("stt".into(), json!(i + 1));
        x.insert("ma_nhap".into(), json!(g.ma_nhap.join(" / ")));
        x.insert("stt_nhap".into(), json!(g.stt_nhap));
        x.insert("plan".into(), g.plan.json());
        // Mức cần = Plan + 10% bảo hành: đèn và SL đề xuất tính theo mức này.
        let bh = bao_hanh(g.plan.f());
        let muc_can = g.plan.cong(So::I(bh));
        x.insert("bao_hanh".into(), json!(bh));
        x.insert("muc_can".into(), muc_can.json());
        x.insert("gop".into(), json!(g.stt_nhap.len()));
        x.insert("roi_master".into(), json!(g.roi_master));
        x.insert("goi_y".into(), json!([]));
        let den;
        match &g.p {
            None => {
                den = "moi";
                for (k, v) in [("sku_id", Value::Null), ("model", Value::Null), ("hang", Value::Null), ("ton", json!(0)),
                               ("dang_ve", json!(0)), ("giu", json!(0)), ("kha_dung", json!(0)),
                               ("ban", json!([null, null, null])), ("bq3", json!(0)), ("den", json!("moi")),
                               ("plan_cao", json!(false)), ("sl_dat", muc_can.json())] {
                    x.insert(k.into(), v);
                }
                x.insert("goi_y".into(), Value::Array(goi_y(conn, &g.ma_nhap[0], 5).map_err(sq)?));
            }
            Some(p) => {
                let ban: Vec<Value> = thang.iter().map(|m| p.get(&format!("so_m{m:02}")).cloned().unwrap_or(Value::Null)).collect();
                let co: Vec<So> = ban.iter().filter(|v| crate::py::thuc(v).is_some()).map(so_cua).collect();
                let bq3 = if co.is_empty() {
                    0
                } else {
                    // sum() của Python: toàn int → cộng int; toàn float (cột REAL) → cộng bù sai số.
                    let tong = if co.iter().all(|x| matches!(x, So::F(_))) {
                        So::F(crate::py::sum_thuc(co.iter().map(|x| x.f())))
                    } else {
                        co.iter().fold(So::I(0), |a, b| a.cong(*b))
                    };
                    // math.ceil: inf → OverflowError, nan → ValueError.
                    let tb = tong.f() / co.len() as f64;
                    if tb.is_nan() {
                        return Err(PyLoi::value("cannot convert float NaN to integer"));
                    }
                    if tb.is_infinite() {
                        return Err(PyLoi::new("OverflowError", "cannot convert float infinity to integer"));
                    }
                    tb.ceil() as i64
                };
                let (ton, ve, giu) = (so_cua(&p["stock_total"]), so_cua(&p["incoming_qty"]), so_cua(&p["reserved_qty"]));
                let kd = ton.cong(ve).tru(giu);
                den = if kd.f() >= muc_can.f() { "du" } else { "thieu" };
                for (k, v) in [("sku_id", p["sku_id"].clone()), ("model", p["model"].clone()), ("hang", p["brand"].clone()),
                               ("ton", ton.json()), ("dang_ve", ve.json()), ("giu", giu.json()), ("kha_dung", kd.json()),
                               ("ban", Value::Array(ban)), ("bq3", json!(bq3)), ("den", json!(den)),
                               ("plan_cao", json!(bq3 > 0 && g.plan.f() > 3.0 * bq3 as f64)),
                               ("sl_dat", if den == "du" { json!(0) } else { muc_can.tru(kd).json() })] {
                    x.insert(k.into(), v);
                }
            }
        }
        *dem.get_mut(den).unwrap_or(&mut 0) += 1;
        ra.push(Value::Object(x));
    }

    let co_so = |cot: &str| -> Result<bool, PyLoi> {
        conn.query_row(&format!("SELECT 1 FROM products WHERE is_present = 1 AND {cot} IS NOT NULL LIMIT 1"), [], |_| Ok(()))
            .optional().map(|r| r.is_some()).map_err(sq)
    };
    let mut kq = Map::new();
    kq.insert("thang_ban".into(), json!(thang));
    kq.insert("thang_plan".into(), json!(thang_plan));
    kq.insert("co_dang_ve".into(), json!(co_so("incoming_qty")?));
    kq.insert("co_giu".into(), json!(co_so("reserved_qty")?));
    kq.insert("dem".into(), Value::Object(dem.into_iter().map(|(k, v)| (k.to_string(), json!(v))).collect()));
    kq.insert("dong".into(), Value::Array(ra));
    Ok(kq)
}
