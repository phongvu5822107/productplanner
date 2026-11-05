//! Làm sạch hai file mẫu phiếu đề nghị mua hàng — port scripts/lam_sach_mau_dat_hang.py (lệnh
//! `lam-sach-mau <TRÌNH CHIẾU> <TRÌNH KÝ>`). Chạy lại mỗi khi phòng ban đổi mẫu:
//!
//! - xoá giá trị mọi dòng dữ liệu mẫu (giữ định dạng, giữ công thức) — trừ cột "Tên hàng /
//!   Quy cách": công thức VLOOKUP sang file ngoài bị bỏ hẳn, tool ghi mã người dùng nhập vào đó;
//! - bỏ liên kết ngoài `[1]Bán hàng 2026` khỏi workbook (mở không còn hỏi cập nhật) — cùng
//!   calcChain, như openpyxl không ghi lại (các ô công thức bị xoá không còn trong chuỗi tính);
//! - trả dòng tiêu đề phiếu (số phiếu / ngày / người đề nghị) về ô trống.
//!
//! Sheet đầu được đọc và ghi lại như openpyxl (chuỗi dùng chung → chuỗi trong ô, công thức
//! chia sẻ → công thức riêng từng ô); phần còn lại của gói giữ nguyên. File gốc không bị đụng.
use std::path::{Path, PathBuf};

use regex::Regex;

use super::xuat;
use crate::excel::ghi::{self, GiaTri};

const SHEET_DAU: &str = "xl/worksheets/sheet1.xml";

fn chu(goi: &[(String, Vec<u8>)], ten: &str) -> Result<String, String> {
    let (_, b) = goi.iter().find(|(n, _)| n == ten).ok_or_else(|| format!("mẫu thiếu {ten}"))?;
    String::from_utf8(b.clone()).map_err(|e| format!("{ten}: {e}"))
}

fn dat(goi: &mut [(String, Vec<u8>)], ten: &str, noi_dung: String) {
    if let Some((_, b)) = goi.iter_mut().find(|(n, _)| n == ten) {
        *b = noi_dung.into_bytes();
    }
}

/// Đường dẫn phần (trong gói) của đích một quan hệ `target` khai trong `xl/_rels/…`.
fn dich_xl(target: &str) -> String {
    match target.strip_prefix('/') {
        Some(t) => t.to_string(),
        None => format!("xl/{target}"),
    }
}

/// Đường dẫn sheet đầu (`wb.worksheets[0]`) theo workbook.xml + workbook.xml.rels.
fn sheet_dau(goi: &[(String, Vec<u8>)]) -> Result<String, String> {
    let wb = chu(goi, "xl/workbook.xml")?;
    let sheet = Regex::new(r"<sheet\b[^>]*>").unwrap().find(&wb).ok_or("workbook không có sheet")?.as_str().to_string();
    let rid = Regex::new(r#"\b[A-Za-z][\w.-]*:id="([^"]+)""#).unwrap().captures(&sheet)
        .map(|c| c[1].to_string()).ok_or("sheet đầu thiếu r:id")?;
    let rels = chu(goi, "xl/_rels/workbook.xml.rels")?;
    for m in Regex::new(r"<Relationship\b[^>]*>").unwrap().find_iter(&rels) {
        let a = |k: &str| Regex::new(&format!(r#"\b{k}="([^"]*)""#)).unwrap().captures(m.as_str()).map(|c| c[1].to_string());
        if a("Id").as_deref() == Some(rid.as_str()) {
            return Ok(dich_xl(&a("Target").ok_or("quan hệ thiếu Target")?));
        }
    }
    Err(format!("không thấy quan hệ {rid} của sheet đầu"))
}

/// `wb._external_links = []` + không ghi calcChain: bỏ phần, quan hệ, khai báo kiểu nội dung và
/// `<externalReferences>` của workbook.
fn bo_lien_ket(goi: &mut Vec<(String, Vec<u8>)>) -> Result<(), String> {
    let rels = chu(goi, "xl/_rels/workbook.xml.rels")?;
    let re_rel = Regex::new(r"(?s)<Relationship\b[^>]*?(?:/>|>.*?</Relationship>)").unwrap();
    let mut bo: Vec<String> = Vec::new();
    let rels_moi = re_rel.replace_all(&rels, |m: &regex::Captures| {
        let s = &m[0];
        let kieu = Regex::new(r#"\bType="([^"]*)""#).unwrap().captures(s).map(|c| c[1].to_string()).unwrap_or_default();
        if kieu.ends_with("/externalLink") || kieu.ends_with("/calcChain") {
            if let Some(t) = Regex::new(r#"\bTarget="([^"]*)""#).unwrap().captures(s) {
                let p = dich_xl(&t[1]);
                let (thu_muc, ten) = p.rsplit_once('/').unwrap_or(("", p.as_str()));
                bo.push(format!("{thu_muc}/_rels/{ten}.rels"));
                bo.push(p);
            }
            String::new()
        } else {
            s.to_string()
        }
    }).into_owned();
    dat(goi, "xl/_rels/workbook.xml.rels", rels_moi);
    goi.retain(|(n, _)| !bo.contains(n));
    let wb = chu(goi, "xl/workbook.xml")?;
    let wb = Regex::new(r"(?s)<externalReferences\b[^>]*?(?:/>|>.*?</externalReferences>)").unwrap().replace_all(&wb, "");
    dat(goi, "xl/workbook.xml", wb.into_owned());
    let ct = chu(goi, "[Content_Types].xml")?;
    let ct = Regex::new(r#"<Override\b[^>]*\bPartName="/([^"]*)"[^>]*/>"#).unwrap().replace_all(&ct, |m: &regex::Captures| {
        if bo.iter().any(|b| *b == m[1]) { String::new() } else { m[0].to_string() }
    });
    dat(goi, "[Content_Types].xml", ct.into_owned());
    Ok(())
}

/// Làm sạch mẫu `nguon` của `loai` ("trinh_chieu" / "trinh_ky") và ghi vào
/// `mau_dir/<tên cố định>` — chỗ ghi duy nhất. Còn ô nào trỏ file ngoài (`[1]`) thì từ chối
/// ("Còn tham chiếu file ngoài ở …", như SystemExit của bản Python), không ghi gì.
pub fn lam_sach(nguon: &Path, loai: &str, mau_dir: &Path) -> Result<PathBuf, String> {
    let bc = xuat::bo_cuc(loai);
    let mut goi = xuat::doc_mau(nguon)?;
    let ws = sheet_dau(&goi)?;
    if ws != SHEET_DAU {
        return Err(format!("sheet đầu của mẫu nằm ở {ws}; khung Đặt hàng đọc {SHEET_DAU}"));
    }
    let sst = xuat::doc_sst(&goi)?;
    let (goc, phan, cuoi) = xuat::tach_phan(&chu(&goi, &ws)?)?;
    let mut t = xuat::doc_trang(&phan, &sst)?;
    let (cot, _) = xuat::cot_theo_tieu_de(&mut t, bc.hdr);
    let cot_ten = *cot.get("ten").ok_or("KeyError: 'ten'")?;
    for r in bc.dau..bc.dau + bc.so_mau {
        for c in 1..=t.max_column() {
            let o = t.cell(r, c);
            let la_cong_thuc = match &o.gt {
                GiaTri::CongThuc(_) => true,
                GiaTri::Chu(s) => s.starts_with('='),
                _ => false,
            };
            if !la_cong_thuc || c == cot_ten {
                o.gt = GiaTri::Trong;
                o.la_int = false;
            }
        }
    }
    xuat::dong_tieu_de_phieu(&mut t, bc.tieu_de_phieu, None, "");
    t.day_dac(1); // = ws.iter_rows(): tạo mọi ô trong hình chữ nhật từ A1
    for (&(r, c), o) in &t.o {
        if let GiaTri::Chu(s) | GiaTri::CongThuc(s) | GiaTri::Loi(s) = &o.gt
            && s.contains("[1]")
        {
            return Err(format!("Còn tham chiếu file ngoài ở {}{r}: {}", xuat::cot_chu(c), s.chars().take(60).collect::<String>()));
        }
    }
    dat(&mut goi, &ws, xuat::xml_trang(&t, &goc, &phan, &cuoi));
    bo_lien_ket(&mut goi)?;
    std::fs::create_dir_all(mau_dir).map_err(|e| crate::clone::loi_os(&e, &mau_dir.to_string_lossy()))?;
    let dich = mau_dir.join(bc.file);
    ghi::ghi_zip(&dich, goi.iter().map(|(n, v)| (n.as_str(), v.as_slice())))?;
    Ok(dich)
}
