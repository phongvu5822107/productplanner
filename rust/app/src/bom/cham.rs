//! Chấm: gửi Claude các dòng script chưa chắc, kiểm kết quả trả về, chia lô, điểm — port
//! `app/bom/cham.py`.
//!
//! Claude chỉ được đưa ra mã CÓ THẬT trong danh mục Tengen đang bán; mọi thứ khác bị bỏ và ghi
//! lại. Hàm gọi Claude được truyền vào (`chay_claude(prompt) -> dict`) để test không cần Claude
//! thật. Kết quả Claude là JSON tuỳ ý (đã qua khuôn, nhưng vẫn kiểm từng trường như Python:
//! `isinstance(x, int)` gồm cả bool, tra set/dict theo hash — 2.0 trùng khoá 2, list/dict
//! → TypeError unhashable —, câu lỗi dùng `str()` / `repr()` của Python).
use std::collections::{BTreeSet, HashMap};

use serde_json::{Map, Value, json};

use super::claude::LoiChay;
use super::doc::DongVao;
use super::kho;
use super::khop::{self, BaiHoc, DanhMuc, KetQua};
use super::ung_vien::{self, LOAI_DM};
use crate::py::{self, PyLoi};
use crate::search::la_truthy;

pub const LO: usize = 60;

/// Kết quả chấm. `them`: (sau_stt, dòng thêm, sl — int/float như Claude trả); `bai_hoc`:
/// {kind, khoa, gia_tri, ly_do, bang_chung}; `giu`: dòng script CÓ mã mà Claude giữ;
/// `tong_cham`: dòng script CÓ mã đã gửi (trả lời hay không); `lo_loi`: số lô không chấm được.
#[derive(Debug, Clone, PartialEq, Default)]
pub struct KetQuaCham {
    pub kq: Vec<KetQua>,
    pub them: Vec<(i64, KetQua, Value)>,
    pub bai_hoc: Vec<Map<String, Value>>,
    pub nhan_xet: String,
    pub loi: Vec<String>,
    pub giu: usize,
    pub tong_cham: usize,
    pub lo_loi: usize,
}

/// Các dòng gửi Claude: trừ dòng nhóm; `toan_bo` = cả dòng đã chắc.
pub fn can_cham(kq: &[KetQua], toan_bo: bool) -> Vec<i64> {
    kq.iter().filter(|k| k.trang_thai != "Nhóm" && (toan_bo || k.muc != "chac")).map(|k| k.stt).collect()
}

/// `if k.sku_id` của Python (0 là sai).
fn co_ma(sku: Option<i64>) -> Option<i64> {
    sku.filter(|s| *s != 0)
}

/// `_model`.
fn model(dm: &DanhMuc, sku: Option<i64>) -> Value {
    co_ma(sku).and_then(|s| dm.theo_id(s)).map_or(Value::Null, |p| json!(p.model))
}

/// JSON gửi Claude: BOM rút gọn (ngữ cảnh) + các dòng cần chấm kèm ứng viên.
pub fn loi_nhan(dong: &[DongVao], kq: &[KetQua], stt_lo: &[i64], dm: &DanhMuc, bh: &BaiHoc) -> Result<String, PyLoi> {
    let theo: HashMap<i64, &DongVao> = dong.iter().map(|d| (d.stt, d)).collect();
    let mut can = Vec::new();
    for k in kq {
        if !stt_lo.contains(&k.stt) {
            continue;
        }
        let d = theo.get(&k.stt).ok_or_else(|| PyLoi::new("KeyError", k.stt.to_string()))?;
        let mut ids: Vec<i64> = co_ma(k.sku_id).into_iter().collect();
        ids.extend(ung_vien::ung_vien(&khop::tach(&d.ten, &d.ma, bh)?, dm, ung_vien::GIOI_HAN)?
            .into_iter().filter(|i| Some(*i) != k.sku_id));
        let uv = ids.iter().take(20)
            .map(|i| dm.theo_id(*i).map(ung_vien::mo_ta)
                .ok_or_else(|| PyLoi::new("AttributeError", "'NoneType' object has no attribute 'sku_id'")))
            .collect::<Result<Vec<_>, _>>()?;
        can.push(json!({"stt": k.stt, "ten": d.ten, "ma_goc": d.ma, "hang": d.hang, "sl": d.sl_json(),
                        "ma_script": model(dm, k.sku_id), "trang_thai": k.trang_thai, "ghi_chu": k.ghi_chu,
                        "ung_vien": uv}));
    }
    let bom: Vec<Value> = dong.iter().zip(kq)
        .map(|(d, k)| json!({"stt": d.stt, "ten": d.ten, "ma_goc": d.ma, "ma_script": model(dm, k.sku_id)}))
        .collect();
    Ok(py::json_dumps(&json!({"bom": bom, "can_cham": can})))
}

/// `x.get(k)` (x phải là dict, không thì AttributeError như Python).
pub(crate) fn lay<'a>(x: &'a Value, k: &str) -> Result<&'a Value, PyLoi> {
    match x {
        Value::Object(m) => Ok(m.get(k).unwrap_or(&Value::Null)),
        khac => Err(PyLoi::new("AttributeError", format!("'{}' object has no attribute 'get'", py::ten_kieu(khac)))),
    }
}

/// `for x in v or []`.
pub(crate) fn lap_hoac_rong(v: &Value) -> Result<Vec<Value>, PyLoi> {
    if la_truthy(v) { py::lap(v) } else { Ok(Vec::new()) }
}

/// `str(v or "")`.
pub(crate) fn chu_hoac_rong(v: &Value) -> String {
    if la_truthy(v) { py::str_json(v) } else { String::new() }
}

/// `isinstance(v, int)` (bool là int).
fn la_int(v: &Value) -> bool {
    matches!(v, Value::Bool(_)) || matches!(v, Value::Number(n) if !n.is_f64())
}

/// `dm.theo_id(v) if isinstance(v, int) else None` (int vượt i64 → không có mã nào).
fn sp_int<'a>(dm: &'a DanhMuc, v: &Value) -> Option<&'a khop::SP> {
    match v {
        Value::Bool(b) => dm.theo_id(i64::from(*b)),
        Value::Number(n) if !n.is_f64() => n.as_i64().and_then(|i| dm.theo_id(i)),
        _ => None,
    }
}

/// Khoá int mà `v` trùng khi tra set / dict khoá int của Python: int, bool, float nguyên;
/// chuỗi / None / float lẻ → không trùng khoá nào; list / dict → TypeError unhashable.
fn khoa_int(v: &Value) -> Result<Option<i64>, PyLoi> {
    match v {
        Value::Bool(b) => Ok(Some(i64::from(*b))),
        Value::Number(n) => Ok(n.as_i64().or_else(|| {
            n.as_f64().filter(|f| f.fract() == 0.0 && (-9.223_372_036_854_776e18..9.223_372_036_854_776e18).contains(f))
                .map(|f| f as i64)
        })),
        Value::Array(_) | Value::Object(_) => Err(PyLoi::new("TypeError", format!("unhashable type: '{}'", py::ten_kieu(v)))),
        _ => Ok(None),
    }
}

/// `sku == k.sku_id` của Python.
fn bang_ma(sku: &Value, ma: Option<i64>) -> bool {
    match ma {
        None => sku.is_null(),
        Some(m) => matches!(khoa_int(sku), Ok(Some(x)) if x == m),
    }
}

/// `int(s)` cho chuỗi đã `isdigit()`: chữ số thập phân Unicode → số (bão hoà — chỉ để so với số
/// nhóm); chữ số "digit" không thập phân (², ①) → ValueError như Python; quá 4300 chữ số →
/// ValueError giới hạn của Python.
fn int_chu_so(s: &str) -> Result<u64, PyLoi> {
    let dau = s.chars().take_while(|c| py::thap_phan(*c).is_some()).count();
    if dau > 4300 {
        return Err(PyLoi::value(format!("Exceeds the limit (4300 digits) for integer string conversion: value has {dau} \
                                         digits; use sys.set_int_max_str_digits() to increase the limit")));
    }
    let mut n: u64 = 0;
    for c in s.chars() {
        let Some(d) = py::thap_phan(c) else {
            let r: String = py::repr_str(s).chars().take(200).collect();
            return Err(PyLoi::value(format!("invalid literal for int() with base 10: {r}")));
        };
        n = n.saturating_mul(10).saturating_add(u64::from(d));
    }
    Ok(n)
}

/// Thông số bài `giai_ma` được lấy từ nhóm bắt ("$1").
const THAM_CHIEU: [&str; 11] = ["a", "ka", "ma", "v", "khung", "khung_hang", "cuc", "tiep", "cong", "loai", "kvar"];

/// `_bai_hoc_hop_le`.
fn bai_hoc_hop_le(b: &Value, dm: &DanhMuc) -> Result<Option<String>, PyLoi> {
    let (kind, khoa, gt) = (lay(b, "loai")?, lay(b, "khoa")?, lay(b, "gia_tri")?);
    let (kind, khoa_s) = match (kind.as_str(), khoa) {
        (Some(k), Value::String(s)) if kho::KINDS.contains(&k) && !py::strip(s).is_empty() => (k, s.as_str()),
        _ => return Ok(Some(format!("bài học sai khuôn ({})", py::repr_json(kind)))),
    };
    if kind == "giai_ma" {
        if !kho::kiem_regex(khoa)? || !matches!(gt, Value::Object(m) if !m.is_empty()) {
            return Ok(Some(format!("bài giai_ma hỏng ({})", py::repr_json(khoa))));
        }
        let nhom = py::re_py::bien_dich(khoa_s).map_err(|e| PyLoi::new("error", e.cau(khoa_s)))?.so_nhom as u64 - 1;
        for (k, v) in gt.as_object().into_iter().flatten() {
            match v {
                Value::String(s) if s.starts_with('$') => {
                    let so = &s[1..];
                    let dung = py::str_isdigit(so) && (1..=nhom).contains(&int_chu_so(so)?) && THAM_CHIEU.contains(&k.as_str());
                    if !dung {
                        return Ok(Some(format!("bài giai_ma tham chiếu nhóm sai ({k}: {})", py::repr_json(v))));
                    }
                }
                _ if !khop::gia_tri_hop_le(k, v) => {
                    return Ok(Some(format!("bài giai_ma giá trị sai kiểu ({k}: {})", py::repr_json(v))));
                }
                _ => {}
            }
        }
    }
    if kind == "ghi_nho" && sp_int(dm, gt).is_none() {
        return Ok(Some(format!("bài ghi_nho trỏ mã không có ({})", py::repr_json(gt))));
    }
    if kind == "dong_nghia" && !gt.is_string() {
        return Ok(Some("bài dong_nghia phải là tên loại".into()));
    }
    if kind == "mac_dinh" {
        let ts = khoa_s.split_once('.').map_or("", |(_, t)| t);
        if ts.is_empty() {
            return Ok(Some(format!("bài mac_dinh cần khoá dạng <loại>.<thông số> ({})", py::repr_json(khoa))));
        }
        if !khop::gia_tri_hop_le(ts, gt) {
            return Ok(Some(format!("bài mac_dinh giá trị sai kiểu ({khoa_s}: {})", py::repr_json(gt))));
        }
    }
    Ok(None)
}

/// Tên loại của bộ khớp → tên nhóm trong danh mục, ngoài bảng của ung_vien.
const LOAI_DM_THEM: [(&str, &str); 1] = [("Shunt trip", "MCCB Accessory")];

/// `_cung_loai`.
fn cung_loai(loai_dong: &Value, loai_dm: &str) -> Result<bool, PyLoi> {
    if !la_truthy(loai_dong) {
        return Ok(true);
    }
    let l = match loai_dong {
        Value::String(s) => s.as_str(),
        Value::Array(_) | Value::Object(_) => {
            return Err(PyLoi::new("TypeError", format!("unhashable type: '{}'", py::ten_kieu(loai_dong))));
        }
        khac => return Err(PyLoi::new("AttributeError", format!("'{}' object has no attribute 'lower'", py::ten_kieu(khac)))),
    };
    let ten = LOAI_DM_THEM.iter().chain(LOAI_DM.iter()).find(|(k, _)| *k == l).map_or(l, |(_, v)| *v);
    Ok(py::lower(ten) == py::lower(loai_dm))
}

/// None nếu bài học ({loai, khoa, gia_tri}) dùng được, ngược lại câu lý do.
pub fn kiem_bai_hoc(b: &Value, dm: &DanhMuc) -> Result<Option<String>, PyLoi> {
    bai_hoc_hop_le(b, dm)
}

/// Áp kết quả Claude trả (`tra_loi`) lên các dòng đã gửi. `loai_dong`: {stt: loại bộ khớp đọc
/// từ dòng BOM} — để biết Claude có đổi sang loại khác không cả khi script không chọn được mã nào.
pub fn ap_dung(kq: &[KetQua], tra_loi: &Value, stt_da_gui: &BTreeSet<i64>, dm: &DanhMuc,
               loai_dong: Option<&HashMap<i64, Value>>) -> Result<KetQuaCham, PyLoi> {
    let mut out = kq.to_vec();
    let theo: HashMap<i64, usize> = out.iter().enumerate().map(|(i, k)| (k.stt, i)).collect();
    let (mut loi, mut giu, mut tra) = (Vec::new(), 0, BTreeSet::new());
    let co_ma_gui = stt_da_gui.iter().filter(|s| theo.get(s).is_some_and(|&i| co_ma(out[i].sku_id).is_some())).count();
    let rong = Value::Object(Map::new());
    let tl = py::hoac(tra_loi, &rong);
    for x in lap_hoac_rong(lay(tl, "dong")?)? {
        let stt = lay(&x, "stt")?;
        let Some(s) = khoa_int(stt)?.filter(|s| stt_da_gui.contains(s) && !tra.contains(s)) else {
            loi.push(format!("Claude trả dòng {} không có trong lô gửi", py::str_json(stt)));
            continue;
        };
        tra.insert(s);
        let i = *theo.get(&s).ok_or_else(|| PyLoi::new("KeyError", py::repr_json(stt)))?;
        let (kl, ly, sku) = (lay(&x, "ket_luan")?, chu_hoac_rong(lay(&x, "ly_do")?), lay(&x, "sku_id")?);
        let k = &mut out[i];
        if kl.as_str() == Some("giu") || (kl.as_str() == Some("doi") && bang_ma(sku, k.sku_id)) {
            k.ly_do = ly;
            if co_ma(k.sku_id).is_some() {
                giu += 1;
                // Giả định về thứ BOM không ghi thì Claude cũng không xác nhận được.
                if !k.ghi_chu.iter().any(|g| g.contains("không ghi")) {
                    k.muc = "chac".into();
                }
            }
        } else if kl.as_str() == Some("doi") {
            let Some(sp) = sp_int(dm, sku) else {
                k.ghi_chu.push(format!("Claude đề xuất mã không có ({})", py::str_json(sku)));
                continue;
            };
            let cu = co_ma(k.sku_id).and_then(|m| dm.theo_id(m));
            (k.sku_id, k.nguon, k.ly_do, k.muc, k.trang_thai) =
                (Some(sp.sku_id), "claude_sua".into(), ly, "chac".into(), "Claude đổi".into());
            let khac = match cu {
                Some(cu) => cu.loai != sp.loai,
                None => !cung_loai(loai_dong.and_then(|m| m.get(&s)).unwrap_or(&Value::Null), &sp.loai)?,
            };
            if khac {
                k.ghi_chu.push(format!("Claude đổi sang loại khác ({})", sp.loai));
                k.muc = "kiem".into();
            }
        } else if kl.as_str() == Some("khong_co") {
            if let Some(m) = co_ma(k.sku_id) {
                k.phuong_an = std::iter::once(m).chain(k.phuong_an.iter().copied().filter(|i| *i != m)).collect();
            }
            (k.sku_id, k.trang_thai, k.muc, k.nguon, k.ly_do) =
                (None, "Không có mã".into(), "khong".into(), "claude_sua".into(), ly);
        } else {
            loi.push(format!("Kết luận lạ ở dòng {}: {}", py::str_json(stt), py::repr_json(kl)));
        }
    }
    for s in stt_da_gui.difference(&tra) {
        let i = *theo.get(s).ok_or_else(|| PyLoi::new("KeyError", s.to_string()))?;
        out[i].ghi_chu.push("Claude không chấm".into());
    }
    let mut them = Vec::new();
    for x in lap_hoac_rong(lay(tl, "them")?)? {
        let (sau, sku, sl) = (lay(&x, "sau_stt")?, lay(&x, "sku_id")?, lay(&x, "sl")?);
        let Some(sau_k) = khoa_int(sau)?.filter(|s| theo.contains_key(s)) else {
            loi.push(format!("Claude thêm dòng sau stt {} không có", py::str_json(sau)));
            continue;
        };
        let Some(sp) = sp_int(dm, sku) else {
            loi.push(format!("Claude thêm mã không có ({})", py::str_json(sku)));
            continue;
        };
        let duong = match sl {
            Value::Bool(b) => *b,
            Value::Number(n) => n.as_f64().is_some_and(|f| f > 0.0),
            _ => false,
        };
        if !duong {
            loi.push(format!("Claude thêm dòng SL {}", py::repr_json(sl)));
            continue;
        }
        let ly = chu_hoac_rong(lay(&x, "ly_do")?);
        let k = KetQua { sku_id: Some(sp.sku_id), trang_thai: "Claude thêm".into(), muc: "chac".into(),
                         ghi_chu: if ly.is_empty() { Vec::new() } else { vec![ly.clone()] }, nguon: "claude_them".into(),
                         ly_do: ly, ..KetQua::moi(sau_k) };
        them.push((sau_k, k, sl.clone()));
    }
    let mut bai = Vec::new();
    for b in lap_hoac_rong(lay(tl, "bai_hoc")?)? {
        if let Some(sai) = bai_hoc_hop_le(&b, dm)? {
            loi.push(sai);
            continue;
        }
        let g = |k: &str| b.get(k).cloned().unwrap_or(Value::Null);
        let bang_chung: Vec<Value> = lap_hoac_rong(lay(&b, "bang_chung")?)?.into_iter().filter(la_int).collect();
        let mut m = Map::new();
        m.insert("kind".into(), g("loai"));
        m.insert("khoa".into(), json!(py::strip(g("khoa").as_str().unwrap_or_default())));
        m.insert("gia_tri".into(), g("gia_tri"));
        m.insert("ly_do".into(), json!(chu_hoac_rong(&g("ly_do"))));
        m.insert("bang_chung".into(), Value::Array(bang_chung));
        bai.push(m);
    }
    let nhan_xet = chu_hoac_rong(lay(tl, "nhan_xet")?);
    Ok(KetQuaCham { kq: out, them, bai_hoc: bai, nhan_xet, loi, giu, tong_cham: co_ma_gui, lo_loi: 0 })
}

/// `str(exc)` của lỗi khi gọi Claude.
fn chu_loi(e: &LoiChay) -> &str {
    match e {
        LoiChay::Claude(c) => &c.chu,
        LoiChay::Py(p) => &p.cau,
    }
}

/// Chia lô LO dòng, gọi tuần tự, gộp. Lô lỗi (cả lỗi khi dựng lời nhắn): dòng giữ nguyên, ghi
/// vào `loi`. Lỗi có `ma == "huy"` (người dùng bấm Huỷ) thì ném tiếp, không nuốt; lỗi khi áp
/// kết quả ném tiếp như Python.
pub fn cham(dong: &[DongVao], kq: &[KetQua], dm: &DanhMuc, bh: &BaiHoc, toan_bo: bool,
            chay_claude: &mut dyn FnMut(&str) -> Result<Value, LoiChay>) -> Result<KetQuaCham, LoiChay> {
    let stts = can_cham(kq, toan_bo);
    let mut cur = kq.to_vec();
    let mut tong = KetQuaCham::default();
    let mut nx: Vec<String> = Vec::new();
    // bài học hỏng: không biết loại
    let loai_dong: HashMap<i64, Value> = dong.iter()
        .map(|d| (d.stt, khop::tach(&d.ten, &d.ma, bh).ok().and_then(|m| m.get("loai").cloned()).unwrap_or(Value::Null)))
        .collect();
    for (i, lo) in stts.chunks(LO).enumerate() {
        let tra = match loi_nhan(dong, &cur, lo, dm, bh).map_err(LoiChay::Py).and_then(|p| chay_claude(&p)) {
            Ok(t) => t,
            Err(LoiChay::Claude(e)) if e.ma == "huy" => return Err(LoiChay::Claude(e)),
            Err(e) => {
                tong.loi.push(format!("Lô {} ({} dòng) không chấm được: {}", i + 1, lo.len(), chu_loi(&e)));
                tong.lo_loi += 1;
                continue;
            }
        };
        let kc = ap_dung(&cur, &tra, &lo.iter().copied().collect(), dm, Some(&loai_dong))?;
        cur = kc.kq;
        tong.them.extend(kc.them);
        tong.bai_hoc.extend(kc.bai_hoc);
        tong.loi.extend(kc.loi);
        tong.giu += kc.giu;
        tong.tong_cham += kc.tong_cham;
        if !kc.nhan_xet.is_empty() {
            nx.push(kc.nhan_xet);
        }
    }
    Ok(KetQuaCham { kq: cur, nhan_xet: nx.join("\n"), ..tong })
}

/// % dòng script có mã mà Claude giữ nguyên. Có lô lỗi → không có điểm (thiếu dữ liệu).
pub fn diem(kc: &KetQuaCham) -> Option<i64> {
    if kc.lo_loi > 0 || kc.tong_cham == 0 {
        return None;
    }
    Some(py::round_i(kc.giu as f64 / kc.tong_cham as f64 * 100.0))
}
