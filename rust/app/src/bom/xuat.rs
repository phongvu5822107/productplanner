//! Ghi kết quả bốc BOM ra Excel trong outputs/ (cùng chỗ, cùng quy tắc tên với nút Xuất) —
//! port `app/bom/xuat.py` (ô, kiểu, độ rộng, ô đứng yên như openpyxl ghi).
use std::collections::HashMap;
use std::path::Path;

use chrono::NaiveDate;
use serde_json::{Map, Value};

use super::doc::DongVao;
use super::khop::{DanhMuc, KetQua};
use crate::excel::ghi::{CanLe, Font, GiaTri, Kieu, SachMoi};
use crate::export;
use crate::py::{self, PyLoi};

pub const COT: [(&str, f64); 21] = [
    ("STT", 6.0), ("Tên gốc", 30.0), ("Mã gốc", 24.0), ("Hãng gốc", 10.0), ("ĐVT", 6.0), ("SL", 7.0),
    ("Mã Tengen", 30.0), ("Tên", 32.0), ("Thông số", 50.0), ("Nguồn", 11.0), ("Trạng thái", 16.0),
    ("Ghi chú", 44.0), ("Mã script ban đầu", 26.0), ("Tồn MB", 8.0), ("Tồn MN", 8.0), ("Tổng tồn", 8.0),
    ("Thiếu", 7.0), ("Giá List", 12.0), ("Giá đại lý", 12.0), ("Thành tiền", 14.0), ("Phương án khác", 34.0)];
pub const NGUON: [(&str, &str); 4] =
    [("script", "Script"), ("bai_hoc", "Bài học"), ("claude_sua", "Claude sửa"), ("claude_them", "Claude thêm")];
const MAU_MUC: [(&str, &str); 3] = [("chac", "E7F6ED"), ("kiem", "FFF4D6"), ("khong", "FBE3E4")];
const MAU_CLAUDE: &str = "DDEBFF";

/// `re.sub(r"\.[A-Za-z0-9]{1,5}$", "", s)`: `$` khớp ở cuối hoặc trước "\n" cuối cùng, nên chỉ
/// có một chỗ khớp được — đuôi 1–5 chữ/số ASCII đứng sau dấu chấm, sát chỗ đó.
fn bo_duoi(s: &str) -> String {
    let het = s.strip_suffix('\n').map_or(s.len(), str::len);
    let than = &s[..het];
    let duoi = than.len() - than.trim_end_matches(|c: char| c.is_ascii_alphanumeric()).len();
    if (1..=5).contains(&duoi) && than[..het - duoi].ends_with('.') {
        format!("{}{}", &than[..het - duoi - 1], &s[het..])
    } else {
        s.to_string()
    }
}

/// Phần tên file trong `BOM_<slug>_YYMMDD.xlsx`: bỏ đuôi, bỏ dấu, chỉ còn chữ/số ASCII nối
/// bằng "-", tối đa 40 ký tự. Dán chữ → "dan-chu"; không còn gì → "bom".
pub fn slug(ten_dau_vao: Option<&str>) -> String {
    let Some(ten) = ten_dau_vao.filter(|t| !t.is_empty()) else { return "dan-chu".into() };
    let s = py::bo_mn(&py::nfd(&bo_duoi(ten).replace('đ', "d").replace('Đ', "D")));
    let mut t = String::new();
    for c in s.chars() {
        if c.is_ascii_alphanumeric() {
            t.push(c);
        } else if !t.ends_with('-') || t.is_empty() {
            t.push('-');
        }
    }
    let t: String = t.trim_matches('-').chars().take(40).collect();
    let t = t.trim_matches('-');
    if t.is_empty() { "bom".into() } else { t.to_string() }
}

/// Giá trị một ô (`ws.cell(r, c, v)`).
enum O {
    Khong,
    Chu(String),
    So(f64),
    Bool(bool),
}

impl O {
    /// Giá trị JSON (cột lấy thẳng từ DB / Claude).
    fn json(v: &Value) -> O {
        match v {
            Value::Null => O::Khong,
            Value::Bool(b) => O::Bool(*b),
            Value::String(s) => py::thuc_dau(s).map_or_else(|| O::Chu(s.clone()), O::So),
            khac => py::thuc(khac).map_or_else(|| O::Chu(py::str_json(khac)), O::So),
        }
    }

    fn chu_tuy(s: Option<String>) -> O {
        s.map_or(O::Khong, O::Chu)
    }
}

/// `check_string` của openpyxl: cắt 32767 ký tự, ký tự điều khiển cấm → IllegalCharacterError.
fn kiem_chu(s: &str) -> Result<String, PyLoi> {
    let s: String = s.chars().take(32767).collect();
    if s.chars().any(|c| matches!(c as u32, 0..=8 | 11 | 12 | 14..=31)) {
        return Err(PyLoi::new("IllegalCharacterError", format!("{s} cannot be used in worksheets.")));
    }
    Ok(s)
}

fn dam() -> Option<Font> {
    Some(Font { dam: true, ..Default::default() })
}

/// `_o`: ghi một ô. Chữ mở đầu "=" (của khách, của Claude) giữ là CHỮ — openpyxl sẽ coi nó là
/// công thức, và một công thức lạ đặt cạnh cột giá đại lý là lỗ rò. Số (không phải bool) ở cột
/// sau cột 6 định dạng "#,##0". `kieu` = font / căn lề / nền gán thêm.
fn o(wb: &mut SachMoi, t: usize, r: u32, c: u32, v: O, cong_thuc: bool, mut kieu: Kieu) -> Result<(), PyLoi> {
    let gt = match v {
        O::Khong => GiaTri::Trong,
        O::Chu(s) => {
            let s = kiem_chu(&s)?;
            if s.starts_with('=') && !cong_thuc { GiaTri::Chu(s) } else { GiaTri::tu_chu(&s) }
        }
        O::So(x) => {
            if c > 6 {
                kieu.dinh_dang = Some("#,##0".into());
            }
            GiaTri::So(x)
        }
        O::Bool(b) => GiaTri::Bool(b),
    };
    wb.dat(t, r, c, gt, &kieu);
    Ok(())
}

/// Một dòng thiết bị (`d` None = dòng Claude thêm).
#[allow(clippy::too_many_arguments)]
fn hang(wb: &mut SachMoi, t: usize, r: u32, stt: O, d: Option<&DongVao>, k: &KetQua, sl: &Value, dm: &DanhMuc,
        script_sku: Option<i64>) -> Result<(), PyLoi> {
    let co = |x: Option<i64>| x.filter(|i| *i != 0);
    let p = co(k.sku_id).and_then(|i| dm.theo_id(i));
    let mut ghi = k.ghi_chu.join("; ");
    if !k.ly_do.is_empty() && k.nguon != "claude_them" {
        ghi = if ghi.is_empty() { format!("Claude: {}", k.ly_do) } else { format!("{ghi} | Claude: {}", k.ly_do) };
    }
    let goc = if k.nguon == "claude_sua" && co(script_sku).is_some() && script_sku != k.sku_id {
        script_sku.and_then(|i| dm.theo_id(i))
    } else {
        None
    };
    let dc = |f: fn(&DongVao) -> &String| O::chu_tuy(d.map(|d| f(d).clone()));
    let thieu = match p {
        Some(p) => {
            let ton = py::thuc(&p.ton).unwrap_or(0.0);
            let sl = match sl {
                Value::Bool(b) => f64::from(u8::from(*b)),
                khac => py::thuc(khac).unwrap_or(0.0),
            };
            let x = sl - ton;
            O::So(if x > 0.0 { x } else { 0.0 }) // max(0, x)
        }
        None => O::Khong,
    };
    let pa: Vec<&str> = k.phuong_an.iter().filter_map(|i| dm.theo_id(*i)).map(|x| x.model.as_str()).collect();
    let nguon = NGUON.iter().find(|(a, _)| *a == k.nguon).map_or(k.nguon.as_str(), |(_, b)| b);
    let gia: [O; 21] = [
        stt,
        dc(|d| &d.ten),
        dc(|d| &d.ma),
        dc(|d| &d.hang),
        dc(|d| &d.dvt),
        O::json(sl),
        O::chu_tuy(p.map(|p| p.model.clone())),
        O::chu_tuy(p.map(|p| p.ten.clone())),
        O::chu_tuy(p.map(|p| {
            p.s.iter().filter(|(a, _)| a.as_str() != "Tiêu chuẩn").map(|(a, b)| format!("{a}: {}", py::str_json(b)))
                .collect::<Vec<_>>().join(" | ")
        })),
        O::Chu(nguon.to_string()),
        O::Chu(k.trang_thai.clone()),
        O::chu_tuy(Some(ghi).filter(|g| !g.is_empty())),
        O::chu_tuy(goc.map(|g| g.model.clone())),
        p.map_or(O::Khong, |p| O::json(&p.ton_mb)),
        p.map_or(O::Khong, |p| O::json(&p.ton_mn)),
        p.map_or(O::Khong, |p| O::json(&p.ton)),
        thieu,
        p.map_or(O::Khong, |p| O::json(&p.gia)),
        p.map_or(O::Khong, |p| O::json(&p.gia_dl)),
        if p.is_some_and(|p| !p.gia.is_null()) { O::Chu(format!("=F{r}*R{r}")) } else { O::Khong },
        O::chu_tuy(Some(pa.join(" / ")).filter(|x| !x.is_empty())),
    ];
    let claude = k.nguon == "claude_sua" || k.nguon == "claude_them";
    for (i, v) in gia.into_iter().enumerate() {
        let c = i as u32 + 1;
        let kieu = match c {
            11 => Kieu { nen: Some(MAU_MUC.iter().find(|(m, _)| *m == k.muc).map_or("FFFFFF", |(_, x)| x).into()),
                         ..Default::default() },
            10 if claude => Kieu { nen: Some(MAU_CLAUDE.into()), ..Default::default() },
            12 => Kieu { can_le: Some(CanLe { doc: Some("top".into()), xuong_dong: true, ..Default::default() }),
                         ..Default::default() },
            _ => Kieu::default(),
        };
        o(wb, t, r, c, v, c == 20, kieu)?;
    }
    Ok(())
}

/// Dựng hai sheet (BOM, Tóm tắt).
#[allow(clippy::too_many_arguments)]
fn dung(dong: &[DongVao], kq: &[KetQua], them: &[(i64, KetQua, Value)], kq_script: &[KetQua], dm: &DanhMuc,
        tom_tat: &Map<String, Value>) -> Result<SachMoi, PyLoi> {
    let mut wb = SachMoi::new();
    let ws = wb.them_trang("BOM");
    let tieu_de = Kieu { font: Some(Font { dam: true, mau: Some("FFFFFF".into()), ..Default::default() }),
                         nen: Some("9C1A4A".into()),
                         can_le: Some(CanLe { doc: Some("center".into()), xuong_dong: true, ..Default::default() }),
                         ..Default::default() };
    for (i, (nhan, rong)) in COT.iter().enumerate() {
        let c = i as u32 + 1;
        wb.dat(ws, 1, c, GiaTri::Chu(nhan.to_string()), &tieu_de);
        wb.rong_cot(ws, c, *rong);
    }
    let script: HashMap<i64, Option<i64>> = kq_script.iter().map(|k| (k.stt, k.sku_id)).collect();
    let mut sau: HashMap<i64, Vec<(&KetQua, &Value)>> = HashMap::new();
    for (s, k, sl) in them {
        sau.entry(*s).or_default().push((k, sl));
    }
    let mut r = 2;
    for (d, k) in dong.iter().zip(kq) {
        if d.nhom {
            o(&mut wb, ws, r, 1, O::So(d.stt as f64), false, Kieu::default())?;
            o(&mut wb, ws, r, 2, O::Chu(d.ten.clone()), false, Kieu { font: dam(), ..Default::default() })?;
            r += 1;
            continue;
        }
        hang(&mut wb, ws, r, O::So(d.stt as f64), Some(d), k, &d.sl_json(), dm, script.get(&d.stt).copied().flatten())?;
        r += 1;
        for (j, (kt, sl)) in sau.get(&d.stt).into_iter().flatten().enumerate() {
            let stt = format!("{}{}", d.stt, char::from_u32(97 + j as u32).unwrap_or('?')); // chr(97 + j)
            hang(&mut wb, ws, r, O::Chu(stt), None, kt, sl, dm, None)?;
            r += 1;
        }
    }
    r += 1;
    wb.dat(ws, r, 2, GiaTri::Chu("Tổng tiền (giá List)".into()), &Kieu { font: dam(), ..Default::default() });
    o(&mut wb, ws, r, 20, O::Chu(format!("=SUM(T2:T{})", r - 2)), true, Kieu { font: dam(), ..Default::default() })?;
    wb.dong_bang(ws, "C2");
    let tt = wb.them_trang("Tóm tắt");
    wb.rong_cot(tt, 1, 26.0);
    wb.rong_cot(tt, 2, 80.0);
    for (i, (a, b)) in tom_tat.iter().enumerate() {
        let r = i as u32 + 1;
        o(&mut wb, tt, r, 1, O::Chu(a.clone()), false, Kieu { font: dam(), ..Default::default() })?;
        o(&mut wb, tt, r, 2, O::json(b), false,
          Kieu { can_le: Some(CanLe { doc: Some("top".into()), xuong_dong: true, ..Default::default() }), ..Default::default() })?;
    }
    Ok(wb)
}

/// Ghi `outputs/BOM_<slug>_YYMMDD.xlsx` (trùng tên thì -2, -3…) — trả tên file. Lỗi giữa chừng
/// thì xoá file dở rồi ném tiếp.
#[allow(clippy::too_many_arguments)]
pub fn ghi(dong: &[DongVao], kq: &[KetQua], them: &[(i64, KetQua, Value)], kq_script: &[KetQua], dm: &DanhMuc,
           tom_tat: &Map<String, Value>, ten_dau_vao: Option<&str>, hom_nay: NaiveDate, out_dir: &Path)
           -> Result<String, PyLoi> {
    let goc = format!("BOM_{}_{}", slug(ten_dau_vao), hom_nay.format("%y%m%d"));
    let ten = export::ten_trong(out_dir, hom_nay, Some(&goc)).map_err(|e| {
        if e.starts_with("Đã có ") { PyLoi::new("RuntimeError", e) } else { PyLoi::new("OSError", e) }
    })?;
    let kq = dung(dong, kq, them, kq_script, dm, tom_tat)
        .and_then(|wb| wb.luu(&out_dir.join(&ten), chrono::Utc::now().naive_utc()).map_err(|e| PyLoi::new("OSError", e)));
    match kq {
        Ok(()) => Ok(ten),
        Err(e) => {
            let _ = std::fs::remove_file(out_dir.join(&ten));
            Err(e)
        }
    }
}
