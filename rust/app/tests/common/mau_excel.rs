//! Port `tests/helpers.py`: dựng file Excel giả lập sheet Master Data để kiểm thử clone.
//! Ghi bằng `excel::ghi::SachMoi` (định dạng như openpyxl: số "%.16g", chữ inline).
use std::path::Path;

use productplanner::columns as c;
pub use productplanner::excel::ghi::GiaTri;
use productplanner::excel::ghi::{Kieu, SachMoi};

/// Bộ cột tối thiểu nhưng đủ đại diện: định danh, một cột số, một cột theo vị trí.
pub const BASIC_HEADERS: [(u32, &str); 10] = [(1, "Hãng"), (2, "Nhóm sản phẩm"), (3, "Series"), (4, "Sản phẩm"),
    (5, "Model"), (6, "Mô tả"), (7, "Thông số"), (8, "Ghi chú"), (20, "FOB"), (33, "Giá List")];

pub const PERM_NAMES: [&str; 8] = ["TBP", "BUH", "GDKD", "TGD", "% TBP", "% BUH", "% GDKD", "% TGD"];

/// Ba cột tồn kho như Excel thật.
pub const STOCK_HEADERS: [(u32, &str); 3] = [(69, "Miền bắc"), (70, "Miền Nam"), (71, "Tổng")];

/// Cột "Giá NK (VND)" cho test giá trị tồn kho (chỉ số 31 còn trống trong BASIC_HEADERS).
pub const PRICE_NK_HEADERS: [(u32, &str); 1] = [(31, "Giá NK (VND)")];

/// Cột "Giá vốn (VND)" cho khung P&L (chỉ số 32 còn trống trong BASIC_HEADERS).
pub const COST_HEADERS: [(u32, &str); 1] = [(32, "Giá vốn (VND) (Giá cost + chi phí bán hàng)")];

/// Tiêu đề dòng 1 của sheet Stockuptodate thật (ERP xuất, cùng file Master).
pub const STOCK_SHEET_HEADERS: [Option<&str>; 11] = [Some("Sản phẩm"), Some("Storage Warehouse"), Some("Số lượng"),
    Some("Số lượng đã giữ"), Some("Số lượng sẵn bán"), Some("Đơn vị tính"), None, None, None, Some("Model"),
    Some("Model chuẩn")];

/// [(chỉ số cột, tiêu đề)] cho hai khối lợi nhuận phân quyền.
pub fn perm_headers(panel_start: u32, dealer_start: u32) -> Vec<(u32, String)> {
    let mut out: Vec<(u32, String)> = PERM_NAMES.iter().enumerate().map(|(i, n)| (panel_start + i as u32, n.to_string())).collect();
    out.extend(PERM_NAMES.iter().enumerate().map(|(i, n)| (dealer_start + i as u32, n.to_string())));
    out
}

pub fn chu(s: &str) -> GiaTri {
    GiaTri::tu_chu(s)
}

pub fn so(x: f64) -> GiaTri {
    GiaTri::So(x)
}

/// Một dòng dữ liệu: [(tên cột Excel, giá trị)] theo thứ tự như dict Python.
pub type Dong = Vec<(String, GiaTri)>;

/// `sku(model, brand="Tengen", **kwargs)`.
pub fn sku(model: &str, them: &[(&str, GiaTri)]) -> Dong {
    sku_hang(model, "Tengen", them)
}

pub fn sku_hang(model: &str, brand: &str, them: &[(&str, GiaTri)]) -> Dong {
    let mut d: Dong = vec![("Hãng".into(), chu(brand)), ("Model".into(), chu(model)),
                           ("Nhóm sản phẩm".into(), chu("MCCB")), ("Sản phẩm".into(), chu(&format!("Thiết bị {model}")))];
    for (k, v) in them {
        match d.iter_mut().find(|(t, _)| t == k) {
            Some(o) => o.1 = v.clone(),
            None => d.push((k.to_string(), v.clone())),
        }
    }
    d
}

/// Dòng tự do (không qua sku).
pub fn dong(cap: &[(&str, GiaTri)]) -> Dong {
    cap.iter().map(|(k, v)| (k.to_string(), v.clone())).collect()
}

/// Tham số tuỳ chọn của make_workbook.
#[derive(Clone, Default)]
pub struct Wb {
    pub headers: Option<Vec<(u32, String)>>,
    pub extra_headers: Vec<(u32, String)>,
    pub drop_headers: Vec<String>,
    /// {chữ cột: giá trị} ghi vào dòng 2
    pub params: Vec<(String, GiaTri)>,
    /// None = mặc định {41: "Lợi nhuận phân quyền theo kênh Tủ Bảng"}
    pub block_titles: Option<Vec<(u32, String)>>,
    /// [(model chuẩn, số lượng đã giữ)] → thêm sheet Stockuptodate. None = không có sheet.
    pub stock_rows: Option<Vec<(String, GiaTri)>>,
    /// (dòng, cột, giá trị) ghi đè sau cùng — như mở lại bằng openpyxl rồi gán ô.
    pub o_them: Vec<(u32, u32, GiaTri)>,
}

pub fn cot(xs: &[(u32, &str)]) -> Vec<(u32, String)> {
    xs.iter().map(|(i, t)| (*i, t.to_string())).collect()
}

/// `make_workbook(path, rows, …)`: tạo file .xlsx có cấu trúc giống Master Data thật.
pub fn make_workbook(path: &Path, rows: &[Dong], o: &Wb) {
    let mut headers: Vec<(u32, String)> = o.headers.clone().unwrap_or_else(|| cot(&BASIC_HEADERS));
    headers.retain(|(_, t)| !o.drop_headers.contains(t));
    headers.extend(o.extra_headers.iter().cloned());

    let k = Kieu::default();
    let mut wb = SachMoi::new();
    let ws = wb.them_trang(c::SHEET_NAME);
    let titles = o.block_titles.clone().unwrap_or_else(|| vec![(41, "Lợi nhuận phân quyền theo kênh Tủ Bảng".into())]);
    for (idx, text) in &titles {
        wb.dat(ws, c::ROW_BLOCK_TITLE as u32, *idx, chu(text), &k);
    }
    for (letter, v) in &o.params {
        wb.dat(ws, c::ROW_PARAMS as u32, c::col_letter_to_index(letter) as u32, v.clone(), &k);
    }
    for (idx, text) in &headers {
        wb.dat(ws, c::ROW_HEADER as u32, *idx, chu(text), &k);
    }
    // label_to_idx = {text: idx} — nhãn trùng thì cột sau thắng (như dict Python).
    let label_to_idx = |label: &str| headers.iter().rev().find(|(_, t)| t == label).map(|(i, _)| *i);
    for (offset, data) in rows.iter().enumerate() {
        let r = (c::ROW_DATA_START + offset) as u32;
        for (label, v) in data {
            if let Some(i) = label_to_idx(label) {
                wb.dat(ws, r, i, v.clone(), &k);
            }
        }
    }
    for (r, col, v) in &o.o_them {
        wb.dat(ws, *r, *col, v.clone(), &k);
    }
    if let Some(stock) = &o.stock_rows {
        let st = wb.them_trang("Stockuptodate");
        for (i, t) in STOCK_SHEET_HEADERS.iter().enumerate() {
            if let Some(t) = t {
                wb.dat(st, 1, i as u32 + 1, chu(t), &k);
            }
        }
        for (j, (model, giu)) in stock.iter().enumerate() {
            let r = j as u32 + 2;
            wb.dat(st, r, 1, chu(&format!("[{model}] Thiết bị")), &k);
            wb.dat(st, r, 4, giu.clone(), &k);
            wb.dat(st, r, 10, chu(model), &k);
            wb.dat(st, r, 11, chu(model), &k);
        }
    }
    let gio = chrono::NaiveDate::from_ymd_opt(2026, 11, 5).unwrap().and_hms_opt(2, 30, 0).unwrap();
    wb.luu(path, gio).unwrap();
}
