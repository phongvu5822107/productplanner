//! Ánh xạ header của sheet Master Data sang tên kỹ thuật ổn định — port `app/columns.py`.
//!
//! - Cột CÓ trong CORE → cột riêng của bảng products
//! - Cột KHÔNG có trong CORE → products.extra (JSON), vẫn tra cứu được
//! - Cột CORE bị thiếu → clone dừng lại và báo, không ghi một phần
//!
//! So khớp theo TÊN (đã chuẩn hoá khoảng trắng/xuống dòng), trừ 16 cột phân quyền
//! chiết khấu so theo VỊ TRÍ (Excel lặp đúng bốn tiêu đề TBP/BUH/GDKD/TGD cho hai khối).
use std::collections::{BTreeMap, HashSet};
use std::sync::LazyLock;

use indexmap::IndexMap;

use crate::excel::OCell;
use crate::py;

// Bố cục sheet Master_Data
pub const ROW_BLOCK_TITLE: usize = 1; // tiêu đề khối: "Các kênh phân phối", "Lợi nhuận phân quyền..."
pub const ROW_PARAMS: usize = 2; // tham số: tỷ giá, các mức %
pub const ROW_HEADER: usize = 3; // tên cột
pub const ROW_DATA_START: usize = 4; // dữ liệu bắt đầu

pub const SHEET_NAME: &str = "Master_Data";

/// `norm_header` cho chuỗi: gộp mọi khoảng trắng, bỏ hai đầu, thường hoá (kiểu Python).
pub fn norm_chu(s: &str) -> String {
    py::lower(&py::split(s).join(" "))
}

/// `norm_header(value)`: ô trống → ""; còn lại chuẩn hoá `str(value)`.
pub fn norm_header(v: &OCell) -> String {
    v.py_str().map(|s| norm_chu(&s)).unwrap_or_default()
}

/// 'A' → 1, 'AA' → 27 (thường hoá bằng `str.upper` của Python).
pub fn col_letter_to_index(letters: &str) -> i64 {
    py::upper(letters).chars().fold(0i64, |n, c| n.wrapping_mul(26).wrapping_add(c as i64 - 64))
}

/// 1 → 'A', 42 → 'AP'; ≤ 0 → "".
pub fn col_index_to_letter(index: i64) -> String {
    let mut i = index;
    let mut ra = Vec::new();
    while i > 0 {
        let (q, r) = ((i - 1).div_euclid(26), (i - 1).rem_euclid(26));
        ra.push(char::from(b'A' + r as u8));
        i = q;
    }
    ra.iter().rev().collect()
}

/// Tám tiêu đề (đã chuẩn hoá) của một khối lợi nhuận phân quyền, đúng thứ tự Excel.
pub const PERM_SLOTS: [&str; 8] = ["tbp", "buh", "gdkd", "tgd", "% tbp", "% buh", "% gdkd", "% tgd"];
pub const PERM_BLOCK_SIZE: usize = PERM_SLOTS.len();

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum Khoi {
    Panel,
    Dealer,
}

impl Khoi {
    pub fn ten(self) -> &'static str {
        match self {
            Khoi::Panel => "panel",
            Khoi::Dealer => "dealer",
        }
    }
}

/// Vị trí (cột 1-based) đầu hai khối phân quyền — Python trả {"panel": …, "dealer": …}.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct KhoiPhanQuyen {
    pub panel: usize,
    pub dealer: usize,
}

impl KhoiPhanQuyen {
    pub fn get(&self, k: Khoi) -> usize {
        match k {
            Khoi::Panel => self.panel,
            Khoi::Dealer => self.dealer,
        }
    }
}

/// Tìm hai khối lợi nhuận phân quyền theo MẪU tám tên liền nhau (không theo chữ cột:
/// chèn cột ở đâu cũng không phá được). Phải thấy đúng hai khối — 0, 1, 3+ → None
/// (thà rỗng còn hơn sai). Vai trò đọc từ tiêu đề khối ở hàng 1; không đọc được thì
/// theo thứ tự xuất hiện (Tủ Bảng trước Đại Lý).
pub fn find_permission_blocks(header_row: &[OCell], block_title_row: Option<&[OCell]>) -> Option<KhoiPhanQuyen> {
    let norm: Vec<String> = header_row.iter().map(norm_header).collect();
    let starts: Vec<usize> = (0..(norm.len() + 1).saturating_sub(PERM_BLOCK_SIZE))
        .filter(|&i| norm[i..i + PERM_BLOCK_SIZE].iter().zip(PERM_SLOTS).all(|(a, b)| a == b))
        .map(|i| i + 1)
        .collect();
    if starts.len() != 2 {
        return None;
    }
    let titles: Vec<String> = block_title_row.unwrap_or(&[]).iter().map(norm_header).collect();
    let (mut panel, mut dealer) = (None, None);
    for &start in &starts {
        match vai_tro(&titles, start) {
            Some(Khoi::Panel) if panel.is_none() => panel = Some(start),
            Some(Khoi::Dealer) if dealer.is_none() => dealer = Some(start),
            _ => {}
        }
    }
    if let (Some(panel), Some(dealer)) = (panel, dealer) {
        return Some(KhoiPhanQuyen { panel, dealer });
    }
    Some(KhoiPhanQuyen { panel: starts[0], dealer: starts[1] })
}

/// Đọc tiêu đề khối ở hàng 1, trong khoảng cột của khối bắt đầu ở `start`.
fn vai_tro(titles: &[String], start: usize) -> Option<Khoi> {
    for idx in start..start + PERM_BLOCK_SIZE {
        let text = titles.get(idx - 1).map(String::as_str).unwrap_or("");
        if text.contains("tủ bảng") {
            return Some(Khoi::Panel);
        }
        if text.contains("đại lý") {
            return Some(Khoi::Dealer);
        }
    }
    None
}

/// kind: "text" giữ nguyên chuỗi | "num" số thực | "int" số nguyên.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum Kind {
    Text,
    Num,
    Int,
}

impl Kind {
    pub fn ten(self) -> &'static str {
        match self {
            Kind::Text => "text",
            Kind::Num => "num",
            Kind::Int => "int",
        }
    }

    /// `kind in NUMERIC_KINDS`.
    pub fn la_so(self) -> bool {
        matches!(self, Kind::Num | Kind::Int)
    }
}

use Kind::{Int, Num, Text};

/// (column_key, tiêu đề trong Excel, kiểu, vị trí dò động (khối, chỉ số) hay None).
type DongCore = (&'static str, &'static str, Kind, Option<(Khoi, usize)>);

const P: Khoi = Khoi::Panel;
const D: Khoi = Khoi::Dealer;

#[rustfmt::skip]
const CORE_DONG: &[DongCore] = &[
    // Định danh và mô tả
    ("brand",              "Hãng",                            Text, None),
    ("category",           "Nhóm sản phẩm",                   Text, None),
    ("series",             "Series",                          Text, None),
    ("product_name",       "Sản phẩm",                        Text, None),
    ("model",              "Model",                           Text, None),
    ("description",        "Mô tả",                           Text, None),
    ("specs",              "Thông số",                        Text, None),
    ("note",               "Ghi chú",                         Text, None),
    // Logistics
    ("weight_box_kg",      "Trọng lượng bao gồm hộp (kg)",    Num,  None),
    ("box_l_cm",           "Chiều dài hộp (cm)",              Num,  None),
    ("box_w_cm",           "Chiều rộng hộp (cm)",             Num,  None),
    ("box_h_cm",           "Chiều cao hộp (cm)",              Num,  None),
    ("pack_qty",           "Quy cách hộp (pcs/box)",          Int,  None),
    ("weight_carton_kg",   "Trọng lượng thùng (kg)",          Num,  None),
    ("carton_l_cm",        "Chiều dài thùng (cm)",            Num,  None),
    ("carton_w_cm",        "Chiều rộng thùng (cm)",           Num,  None),
    ("carton_h_cm",        "Chiều cao thùng (cm)",            Num,  None),
    ("carton_qty",         "Quy cách thùng (pcs/carton)",     Int,  None),
    // Tài liệu
    ("catalogue",          "Catalogue",                       Text, None),
    ("image",              "Image",                           Text, None),
    // Giá — Excel đã tính sẵn, tool không tính lại
    ("fob_usd",            "FOB",                             Num,  None),
    ("pct_import",         "Chi phí nhập khẩu",               Num,  None),
    ("pct_ship",           "% Chi phí vận chuyển (từ kho đến khách hàng)", Num, None),
    ("pct_sales_staff",    "% Chi phí lương nhân sự trực tiếp bán hàng",  Num, None),
    ("pct_marketing",      "% Chi phí Marketing",                          Num, None),
    ("pct_other",          "% Chi phí khác (dịch vụ, commission...)",      Num, None),
    ("cost_ship_vnd",        "Chi phí vận chuyển (từ kho đến khách hàng)", Num, None),
    ("cost_sales_staff_vnd", "Chi phí lương nhân sự trực tiếp bán hàng",   Num, None),
    ("cost_marketing_vnd",   "Chi phí Marketing",                          Num, None),
    ("cost_other_vnd",       "Chi phí khác (dịch vụ, commission...)",      Num, None),
    ("list_factor",        "Hệ số giá list",                               Num, None),
    ("price_nk_usd",       "Giá NK",                          Num,  None),
    ("price_nk_vnd",       "Giá NK (VND)",                    Num,  None),
    ("cost_vnd",           "Giá vốn (VND) (Giá cost + chi phí bán hàng)", Num, None),
    ("list_price",         "Giá List",                        Num,  None),
    // Bậc giá theo kênh phân phối
    ("price_retail",       "Bán Lẻ",                          Num,  None),
    ("price_oem",          "OEM",                             Num,  None),
    ("price_dealer",       "Đại lý",                          Num,  None),
    ("price_panel",        "Tủ Bảng",                         Num,  None),
    ("bonus_quarter",      "Thưởng Quý (chỉ Đại Lý)",         Num,  None),
    ("bonus_year",         "Thưởng Năm (chỉ Đại Lý)",         Num,  None),
    // Tồn kho
    ("stock_mb",           "Miền Bắc",                        Num,  None),
    ("stock_mn",           "Miền Nam",                        Num,  None),
    ("stock_total",        "Tổng tồn kho",                    Num,  None),
    ("incoming_qty",       "Hàng đang về",                    Num,  None),
    // Doanh số (SO = sell-out) theo tháng và cả năm
    ("so_m01", "SO T1", Num, None), ("so_m02", "SO T2", Num, None), ("so_m03", "SO T3", Num, None),
    ("so_m04", "SO T4", Num, None), ("so_m05", "SO T5", Num, None), ("so_m06", "SO T6", Num, None),
    ("so_m07", "SO T7", Num, None), ("so_m08", "SO T8", Num, None), ("so_m09", "SO T9", Num, None),
    ("so_m10", "SO T10", Num, None), ("so_m11", "SO T11", Num, None), ("so_m12", "SO T12", Num, None),
    ("so_total",           "SO cả năm",                       Num,  None),
    // Tình trạng bán
    ("sale_freq",          "Tần suất",                        Num,  None),
    ("sale_months",        "Số tháng bán hàng",               Num,  None),
    ("sale_status",        "Trạng thái",                      Text, None),
    // Lợi nhuận phân quyền — kênh Tủ Bảng (vị trí dò động theo mẫu tám tên)
    ("profit_panel_tbp",       "TBP",    Num, Some((P, 0))),
    ("profit_panel_buh",       "BUH",    Num, Some((P, 1))),
    ("profit_panel_gdkd",      "GDKD",   Num, Some((P, 2))),
    ("profit_panel_tgd",       "TGD",    Num, Some((P, 3))),
    ("pct_profit_panel_tbp",   "% TBP",  Num, Some((P, 4))),
    ("pct_profit_panel_buh",   "% BUH",  Num, Some((P, 5))),
    ("pct_profit_panel_gdkd",  "% GDKD", Num, Some((P, 6))),
    ("pct_profit_panel_tgd",   "% TGD",  Num, Some((P, 7))),
    // Lợi nhuận phân quyền — kênh Đại Lý
    ("profit_dealer_tbp",      "TBP",    Num, Some((D, 0))),
    ("profit_dealer_buh",      "BUH",    Num, Some((D, 1))),
    ("profit_dealer_gdkd",     "GDKD",   Num, Some((D, 2))),
    ("profit_dealer_tgd",      "TGD",    Num, Some((D, 3))),
    ("pct_profit_dealer_tbp",  "% TBP",  Num, Some((D, 4))),
    ("pct_profit_dealer_buh",  "% BUH",  Num, Some((D, 5))),
    ("pct_profit_dealer_gdkd", "% GDKD", Num, Some((D, 6))),
    ("pct_profit_dealer_tgd",  "% TGD",  Num, Some((D, 7))),
];

/// Tên cũ vẫn nhận. Thứ tự ưu tiên: nhãn chính → tên cũ → mẫu (xem header_rank).
pub const ALIASES: &[(&str, &[&str])] = &[
    ("stock_total", &["Tổng"]),
    ("pack_qty", &["Quy cách đóng gói (pcs)"]),
    ("weight_carton_kg", &["Trọng lượng kiện hàng (kg)"]),
    ("carton_l_cm", &["Chiều dài kiện hàng (cm)"]),
    ("carton_w_cm", &["Chiều rộng kiện hàng (cm)"]),
    ("carton_h_cm", &["Chiều cao kiện hàng (cm)"]),
    ("image", &["Hình ảnh"]),
];

/// Mẫu cho cột đổi tên theo năm (regex Python, so trên tiêu đề đã norm_header).
pub const PATTERNS: &[(&str, &str)] = &[("so_total", r"^so \d{4}\b")];

#[derive(Debug)]
pub struct Column {
    pub key: &'static str,
    pub label: &'static str,
    pub kind: Kind,
    pub by_position: bool,
    pub block: Option<Khoi>,
    pub slot: Option<usize>,
    /// Tên cũ, đã norm_header.
    pub aliases: Vec<String>,
    /// Mẫu regex (nguyên văn PATTERNS), None nếu không có.
    pub pattern: Option<&'static str>,
    nhan_chuan: String,
}

impl Column {
    /// vi_tri: None, hoặc (khối, chỉ số trong khối) cho cột so theo cấu trúc.
    fn new(key: &'static str, label: &'static str, kind: Kind, vi_tri: Option<(Khoi, usize)>) -> Column {
        Column {
            key,
            label,
            kind,
            by_position: vi_tri.is_some(),
            block: vi_tri.map(|v| v.0),
            slot: vi_tri.map(|v| v.1),
            aliases: ALIASES.iter().filter(|(k, _)| *k == key).flat_map(|(_, a)| a.iter().map(|x| norm_chu(x))).collect(),
            pattern: PATTERNS.iter().find(|(k, _)| *k == key).map(|(_, p)| *p),
            nhan_chuan: norm_chu(label),
        }
    }
}

pub static CORE: LazyLock<Vec<Column>> =
    LazyLock::new(|| CORE_DONG.iter().map(|&(key, label, kind, vi_tri)| Column::new(key, label, kind, vi_tri)).collect());

pub static CORE_KEYS: LazyLock<Vec<&'static str>> = LazyLock::new(|| CORE_DONG.iter().map(|d| d.0).collect());

/// `CORE_BY_KEY[key]`.
pub fn core_by_key(key: &str) -> Option<&'static Column> {
    CORE.iter().find(|c| c.key == key)
}

/// `^so \d{4}\b` theo ngữ nghĩa `re` của Python (\d = chữ số Unicode Nd, \b = ranh giới
/// \w kiểu Python: isalnum hoặc '_'), viết tay để khỏi lệch phiên bản Unicode.
fn khop_mau(mau: &str, n: &str) -> bool {
    match mau {
        r"^so \d{4}\b" => {
            let Some(con) = n.strip_prefix("so ") else { return false };
            let mut it = con.chars();
            for _ in 0..4 {
                match it.next() {
                    Some(c) if py::thap_phan(c).is_some() => {}
                    _ => return false,
                }
            }
            it.next().is_none_or(|c| !(py::isalnum(c) || c == '_'))
        }
        _ => panic!("mẫu chưa hỗ trợ: {mau}"),
    }
}

/// 0 = khớp nhãn chính, 1 = khớp tên cũ, 2 = khớp mẫu, None = không khớp. Clone và
/// migration dùng CHUNG hàm này.
pub fn header_rank(col: &Column, text: &str) -> Option<u8> {
    hang_chuan(col, &norm_chu(text))
}

/// `header_rank` trên tiêu đề ĐÃ norm_header.
fn hang_chuan(col: &Column, n: &str) -> Option<u8> {
    if n == col.nhan_chuan {
        return Some(0);
    }
    if col.aliases.iter().any(|a| a == n) {
        return Some(1);
    }
    if col.pattern.is_some_and(|m| khop_mau(m, n)) {
        return Some(2);
    }
    None
}

/// Năm (4 chữ số thập phân liền nhau đầu tiên, kể cả chữ số Unicode) trong tiêu đề,
/// -1 nếu không có — `int(re.search(r"\d{4}", …).group())`.
pub fn header_year(text: &str) -> i64 {
    let n: Vec<char> = norm_chu(text).chars().collect();
    (0..n.len().saturating_sub(3))
        .find(|&i| n[i..i + 4].iter().all(|&c| py::thap_phan(c).is_some()))
        .map(|i| n[i..i + 4].iter().fold(0i64, |s, &c| s * 10 + py::thap_phan(c).unwrap() as i64))
        .unwrap_or(-1)
}

/// Cột khớp `text` tốt nhất trong `cols` (hạng thấp nhất, hoà thì cột đầu), hoặc None.
pub fn best_match<'a>(cols: &[&'a Column], text: &str) -> Option<&'a Column> {
    let mut tot: Option<(u8, &'a Column)> = None;
    for &col in cols {
        if let Some(r) = header_rank(col, text) {
            if tot.is_none_or(|(h, _)| r < h) {
                tot = Some((r, col));
            }
        }
    }
    tot.map(|t| t.1)
}

/// Cột bắt buộc phải có, thiếu là dừng clone.
pub const REQUIRED_KEYS: [&str; 2] = ["brand", "model"];

/// Cột được ghi changelog.
pub const TRACKED_KEYS: [&str; 7] = ["fob_usd", "pct_import", "pct_ship", "pct_sales_staff",
                                     "pct_marketing", "pct_other", "list_factor"];

/// Ba cột tồn kho — một dòng stock_changes chứa đủ ba cặp cũ→mới, đúng thứ tự này.
pub const STOCK_KEYS: [&str; 3] = ["stock_mb", "stock_mn", "stock_total"];

/// `NUMERIC_KINDS` (Python là set; ở đây theo thứ tự `sorted`).
pub const NUMERIC_KINDS: [Kind; 2] = [Kind::Int, Kind::Num];

/// Cột dùng cho tìm kiếm toàn văn.
pub const SEARCH_KEYS: [&str; 7] = ["model", "product_name", "description", "specs", "series", "brand", "category"];

/// Cột hiển thị mặc định trên bảng kết quả.
pub const DEFAULT_TABLE_KEYS: [&str; 6] = ["model", "brand", "category", "product_name", "fob_usd", "list_price"];

/// Nhóm hiển thị trong panel chi tiết.
#[rustfmt::skip]
pub const GROUPS: &[(&str, &[&str])] = &[
    ("Định danh", &["brand", "category", "series", "product_name", "model"]),
    ("Mô tả", &["description", "specs", "note"]),
    ("Đóng gói", &["weight_box_kg", "box_l_cm", "box_w_cm", "box_h_cm", "pack_qty",
                   "weight_carton_kg", "carton_l_cm", "carton_w_cm", "carton_h_cm", "carton_qty"]),
    ("Tài liệu", &["catalogue", "image"]),
    ("Giá nhập", &["fob_usd", "pct_import", "pct_ship", "pct_sales_staff", "pct_marketing", "pct_other",
                   "cost_ship_vnd", "cost_sales_staff_vnd", "cost_marketing_vnd", "cost_other_vnd",
                   "list_factor", "price_nk_usd", "price_nk_vnd", "cost_vnd"]),
    ("Giá bán", &["list_price", "price_retail", "price_oem", "price_dealer", "price_panel",
                  "bonus_quarter", "bonus_year"]),
    ("Tồn kho", &["stock_mb", "stock_mn", "stock_total", "incoming_qty"]),
    ("Doanh số", &["so_m01", "so_m02", "so_m03", "so_m04", "so_m05", "so_m06", "so_m07", "so_m08",
                   "so_m09", "so_m10", "so_m11", "so_m12", "so_total"]),
    ("Tình trạng bán", &["sale_freq", "sale_months", "sale_status"]),
    ("Phân quyền — Tủ Bảng", &["profit_panel_tbp", "profit_panel_buh", "profit_panel_gdkd", "profit_panel_tgd",
                               "pct_profit_panel_tbp", "pct_profit_panel_buh", "pct_profit_panel_gdkd",
                               "pct_profit_panel_tgd"]),
    ("Phân quyền — Đại Lý", &["profit_dealer_tbp", "profit_dealer_buh", "profit_dealer_gdkd", "profit_dealer_tgd",
                              "pct_profit_dealer_tbp", "pct_profit_dealer_buh", "pct_profit_dealer_gdkd",
                              "pct_profit_dealer_tgd"]),
];

/// Nhãn phân biệt được cho 16 cột phân quyền dùng lặp bốn tiêu đề: nhãn trùng thì mang
/// tiền tố nhóm ("Tủ Bảng · TBP"). Thứ tự = CORE.
pub static FULL_LABELS: LazyLock<IndexMap<&'static str, String>> = LazyLock::new(build_full_labels);

fn build_full_labels() -> IndexMap<&'static str, String> {
    let mut dem: std::collections::HashMap<&str, usize> = std::collections::HashMap::new();
    for c in CORE.iter() {
        *dem.entry(c.label).or_default() += 1;
    }
    let mut nhom: std::collections::HashMap<&str, &str> = std::collections::HashMap::new();
    for (title, keys) in GROUPS {
        let ngan = title.rsplit('—').next().unwrap_or(title);
        let ngan = py::strip(ngan);
        for k in *keys {
            nhom.insert(k, ngan);
        }
    }
    CORE.iter().map(|c| {
        let nhan = match nhom.get(c.key) {
            Some(g) if dem[c.label] > 1 => format!("{g} · {}", c.label),
            _ => c.label.to_string(),
        };
        (c.key, nhan)
    }).collect()
}

/// Preset cho bộ chọn cột = GROUPS, `model` luôn ghim đầu.
pub static PRESETS: LazyLock<Vec<(&'static str, Vec<&'static str>)>> = LazyLock::new(|| {
    GROUPS.iter().map(|(title, keys)| {
        let mut ks = vec!["model"];
        ks.extend(keys.iter().copied().filter(|k| *k != "model"));
        (*title, ks)
    }).collect()
});

/// Cột không bao giờ được bỏ khỏi bảng.
pub const PINNED_TABLE_KEYS: [&str; 1] = ["model"];

/// Kết quả đối chiếu header thật của Excel với bảng ánh xạ.
#[derive(Clone, Debug, Default)]
pub struct HeaderMap {
    /// column_key → chỉ số cột (1-based), theo thứ tự nhận (vị trí trước, rồi theo tên).
    pub resolved: IndexMap<&'static str, usize>,
    /// (chỉ số cột, nhãn duy nhất) — sẽ vào products.extra
    pub extra: Vec<(usize, String)>,
    /// cột lõi không tìm thấy, thứ tự CORE
    pub missing: Vec<&'static str>,
    /// (chỉ số cột, tiêu đề gốc) — tiêu đề lặp mà không so theo vị trí
    pub duplicates: Vec<(usize, String)>,
    /// chỉ số cột → tiêu đề gốc (đã strip)
    pub headers: BTreeMap<usize, String>,
}

impl HeaderMap {
    /// Thiếu cột bắt buộc thì clone phải dừng, không ghi gì.
    pub fn blocking(&self) -> Vec<&'static str> {
        self.missing.iter().copied().filter(|k| REQUIRED_KEYS.contains(k)).collect()
    }

    pub fn summary(&self) -> String {
        let mut parts = Vec::new();
        if !self.missing.is_empty() {
            parts.push(format!("thiếu {}", self.missing.join(", ")));
        }
        if !self.extra.is_empty() {
            parts.push(format!("{} cột lạ → extra", self.extra.len()));
        }
        if !self.duplicates.is_empty() {
            parts.push(format!("{} tiêu đề lặp", self.duplicates.len()));
        }
        if parts.is_empty() { "khớp hoàn toàn".to_string() } else { parts.join("; ") }
    }
}

/// Đối chiếu một dòng tiêu đề thật với bảng ánh xạ. `header_row`: giá trị ô của dòng
/// ROW_HEADER (index 0 = cột A); `block_title_row`: dòng ROW_BLOCK_TITLE (None → theo
/// thứ tự xuất hiện).
pub fn map_headers(header_row: &[OCell], block_title_row: Option<&[OCell]>) -> HeaderMap {
    let mut headers = BTreeMap::new();
    for (i, v) in header_row.iter().enumerate() {
        if let Some(s) = v.py_str() {
            let s = py::strip(&s);
            if !s.is_empty() {
                headers.insert(i + 1, s.to_string());
            }
        }
    }
    let chuan: BTreeMap<usize, String> = headers.iter().map(|(i, t)| (*i, norm_chu(t))).collect();
    let mut resolved: IndexMap<&'static str, usize> = IndexMap::new();
    let mut used = HashSet::new();

    // Vòng 1 — cột so theo CẤU TRÚC, chạy trước để giữ chỗ. Vẫn kiểm tên ở vị trí đã
    // dò: lệch layout thì để cột rỗng thay vì để cột sai.
    if let Some(khoi) = find_permission_blocks(header_row, block_title_row) {
        for col in CORE.iter().filter(|c| c.by_position) {
            let idx = khoi.get(col.block.unwrap()) + col.slot.unwrap();
            if chuan.get(&idx).is_some_and(|h| *h == col.nhan_chuan) {
                resolved.insert(col.key, idx);
                used.insert(idx);
            }
        }
    }

    // Vòng 2 — so theo TÊN: nhãn chính, tên cũ, mẫu. Cùng hạng nhiều cột khớp: lấy cột
    // đầu (mẫu: năm mới nhất); cột sau khớp nhãn/tên cũ = tiêu đề lặp thật.
    let mut duplicates = Vec::new();
    let mut dup = HashSet::new();
    for col in CORE.iter() {
        if col.by_position || resolved.contains_key(col.key) {
            continue;
        }
        for hang in 0..3u8 {
            let found: Vec<usize> = chuan.iter()
                .filter(|(i, n)| !used.contains(*i) && !dup.contains(*i) && hang_chuan(col, n) == Some(hang))
                .map(|(i, _)| *i)
                .collect();
            if found.is_empty() {
                continue;
            }
            let chon = if hang == 2 {
                *found.iter().max_by_key(|&&i| (header_year(&headers[&i]), std::cmp::Reverse(i))).unwrap()
            } else {
                found[0]
            };
            resolved.insert(col.key, chon);
            used.insert(chon);
            if hang < 2 {
                for &i in &found[1..] {
                    duplicates.push((i, headers[&i].clone()));
                    dup.insert(i);
                }
            }
            break;
        }
    }

    let missing = CORE.iter().map(|c| c.key).filter(|k| !resolved.contains_key(k)).collect();

    // Nhãn extra phải duy nhất (thành khoá dict products.extra): trùng thì thêm "(chữ cột)".
    let mut extra = Vec::new();
    let mut da_thay = HashSet::new();
    for (&i, label) in &headers {
        if used.contains(&i) || dup.contains(&i) {
            continue;
        }
        let khoa = chuan[&i].clone();
        let nhan = if da_thay.contains(&khoa) {
            format!("{label} ({})", col_index_to_letter(i as i64))
        } else {
            da_thay.insert(khoa);
            label.clone()
        };
        extra.push((i, nhan));
    }

    HeaderMap { resolved, extra, missing, duplicates, headers }
}

/// `int(x)` của Python cho số thực: NaN → ValueError, ±inf → OverflowError; vượt i64
/// thì giữ dạng Float nguyên giá trị (Python là int lớn; `to_text` cho cùng chuỗi).
fn int_cua_float(x: f64) -> Result<OCell, String> {
    if x.is_nan() {
        return Err("ValueError: cannot convert float NaN to integer".into());
    }
    if x.is_infinite() {
        return Err("OverflowError: cannot convert float infinity to integer".into());
    }
    let t = x.trunc() + 0.0; // -0.0 → 0.0
    if t >= -9_223_372_036_854_775_808.0 && t < 9_223_372_036_854_775_808.0 {
        Ok(OCell::Int(t as i64))
    } else {
        Ok(OCell::Float(t))
    }
}

/// Ép giá trị ô Excel về kiểu của cột. Ô trống luôn thành Trong (None ≠ 0). Err = ngoại
/// lệ Python lọt ra ngoài (`"<Kiểu>: <câu>"`, clone ghi nguyên vào sync_runs.error):
/// ép ±inf sang int.
pub fn coerce(value: &OCell, kind: Kind) -> Result<OCell, String> {
    if value.la_trong() {
        return Ok(OCell::Trong);
    }
    if kind == Kind::Text {
        let s = value.py_str().unwrap_or_default();
        let s = py::strip(&s);
        return Ok(if s.is_empty() { OCell::Trong } else { OCell::Chu(s.to_string()) });
    }
    match value {
        OCell::Bool(b) => {
            return Ok(if kind == Kind::Int { OCell::Int(*b as i64) } else { OCell::Float(*b as i64 as f64) });
        }
        OCell::Int(i) => return Ok(if kind == Kind::Int { OCell::Int(*i) } else { OCell::Float(*i as f64) }),
        OCell::Float(f) => return if kind == Kind::Int { int_cua_float(*f) } else { Ok(OCell::Float(*f)) },
        _ => {}
    }
    let s = value.py_str().unwrap_or_default();
    let s = py::strip(&s).replace(' ', "");
    if s.is_empty() || s.starts_with('#') {
        return Ok(OCell::Trong); // #REF!, #N/A, #DIV/0!
    }
    let s = s.replace(',', "");
    let Some(f) = py::float_str(&s) else { return Ok(OCell::Trong) };
    if kind == Kind::Int {
        // int(float(s)) trong try/except ValueError: NaN → None, inf → lọt ra ngoài.
        return match int_cua_float(f) {
            Err(e) if e.starts_with("ValueError") => Ok(OCell::Trong),
            r => r,
        };
    }
    Ok(OCell::Float(f))
}
