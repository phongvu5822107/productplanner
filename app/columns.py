"""Ánh xạ header của sheet Master Data sang tên kỹ thuật ổn định.

Đây là file quan trọng nhất của tool. Excel là cơ sở dữ liệu chính và nó sẽ
còn đổi — từ 29 cột (đầu 2026) lên 55 (tháng 8/2026) rồi 76 (tháng 9/2026). Thiết kế ở đây cho
phép Excel thêm cột tự do mà tool không vỡ, đồng thời giữ một tập tên kỹ thuật
đứng yên để các tính năng sau này (tồn kho, vận chuyển, báo giá) bám vào.

Quy tắc:

- Cột CÓ trong CORE  → đi vào cột riêng của bảng products
- Cột KHÔNG có trong CORE → đi vào products.extra dạng JSON, vẫn tra cứu được
- Cột CORE bị thiếu trong Excel → clone dừng lại và báo, không ghi một phần

So khớp theo TÊN (đã chuẩn hoá khoảng trắng/xuống dòng), trừ 16 cột phân quyền
chiết khấu phải so theo VỊ TRÍ vì Excel dùng lặp lại đúng bốn tiêu đề
TBP/BUH/GDKD/TGD cho hai khối khác nhau.
"""
import re

# Bố cục sheet Master_Data
ROW_BLOCK_TITLE = 1   # tiêu đề khối: "Các kênh phân phối", "Lợi nhuận phân quyền..."
ROW_PARAMS = 2        # tham số: tỷ giá ở W2, các mức % ở AH2..AQ2 và AV2..AY2
ROW_HEADER = 3        # tên cột
ROW_DATA_START = 4    # dữ liệu bắt đầu

SHEET_NAME = "Master_Data"


def norm_header(value):
    """Chuẩn hoá tiêu đề cột để so khớp: gộp mọi khoảng trắng, bỏ hai đầu, thường hoá.

    Excel có xuống dòng ngay trong tiêu đề ("% Chi phí vận chuyển\\n(từ kho...").
    Người dùng cũng hay thêm/bớt một dấu cách. Cả hai không được coi là đổi cột.
    """
    if value is None:
        return ""
    return re.sub(r"\s+", " ", str(value)).strip().lower()


def col_letter_to_index(letters):
    """'A' -> 1, 'AA' -> 27. Dùng cho các cột so khớp theo vị trí."""
    n = 0
    for ch in letters.upper():
        n = n * 26 + (ord(ch) - 64)
    return n


def col_index_to_letter(index):
    """1 -> 'A', 42 -> 'AP'. Nghịch đảo của col_letter_to_index."""
    letters = ""
    while index > 0:
        index, rem = divmod(index - 1, 26)
        letters = chr(65 + rem) + letters
    return letters


# Tám tiêu đề của một khối lợi nhuận phân quyền, đã chuẩn hoá, theo đúng thứ tự
# Excel đặt. Excel lặp đúng bộ này hai lần — một cho kênh Tủ Bảng, một cho kênh
# Đại Lý — nên tên cột không đủ để phân biệt, phải dựa vào cấu trúc.
PERM_SLOTS = ["tbp", "buh", "gdkd", "tgd", "% tbp", "% buh", "% gdkd", "% tgd"]
PERM_BLOCK_SIZE = len(PERM_SLOTS)


def find_permission_blocks(header_row, block_title_row=None):
    """Tìm vị trí hai khối lợi nhuận phân quyền trong hàng tiêu đề.

    Trả về {"panel": chỉ_số_đầu, "dealer": chỉ_số_đầu} theo chỉ số cột 1-based,
    hoặc {} khi cấu trúc không rõ ràng.

    Vì sao dò theo mẫu chứ không theo chữ cột: tám tên đó, theo đúng thứ tự đó,
    liền nhau, là một cấu trúc đặc thù không trùng ngẫu nhiên với chỗ nào khác
    trong sheet. Chèn thêm cột ở bất kỳ đâu cũng không phá được nó. Chữ cột ghi
    cứng thì phá ngay lần đầu ai đó chèn một cột — và đã phá thật, tháng 8/2026,
    khi hai cột Stock được chèn vào vị trí T–U.
    """
    norm = [norm_header(v) for v in header_row]
    starts = []
    for i in range(len(norm) - PERM_BLOCK_SIZE + 1):
        if norm[i:i + PERM_BLOCK_SIZE] == PERM_SLOTS:
            starts.append(i + 1)

    # Phải thấy đúng hai khối. Thấy 0, 1, hay 3 trở lên là cấu trúc đã khác hẳn
    # so với giả định — trả về rỗng để mười sáu cột rơi vào `missing` thay vì
    # map bừa. Thà rỗng còn hơn sai.
    if len(starts) != 2:
        return {}

    titles = [norm_header(v) for v in (block_title_row or [])]

    def vai_tro(start):
        """Đọc tiêu đề khối ở hàng 1, trong khoảng cột của khối này."""
        for idx in range(start, start + PERM_BLOCK_SIZE):
            text = titles[idx - 1] if idx - 1 < len(titles) else ""
            if "tủ bảng" in text:
                return "panel"
            if "đại lý" in text:
                return "dealer"
        return None

    found = {}
    for start in starts:
        role = vai_tro(start)
        if role and role not in found:
            found[role] = start
    if len(found) == 2:
        return found

    # Không đọc được tiêu đề khối thì dùng thứ tự xuất hiện. Excel xếp Tủ Bảng
    # trước Đại Lý, và đã như vậy suốt từ bản 29 cột.
    return {"panel": starts[0], "dealer": starts[1]}


# ---------------------------------------------------------------------------
# Cột lõi — (column_key, tiêu đề trong Excel, kiểu, cột cố định hay không)
#
# kind: "text" giữ nguyên chuỗi | "num" số thực | "int" số nguyên
# position: nếu có, (tên_khối, chỉ_số) — vị trí dò động, xem find_permission_blocks
# ---------------------------------------------------------------------------

_CORE = [
    # Định danh và mô tả
    ("brand",              "Hãng",                            "text", None),
    ("category",           "Nhóm sản phẩm",                   "text", None),
    ("series",             "Series",                          "text", None),
    ("product_name",       "Sản phẩm",                        "text", None),
    ("model",              "Model",                           "text", None),
    ("description",        "Mô tả",                           "text", None),
    ("specs",              "Thông số",                        "text", None),
    ("note",               "Ghi chú",                         "text", None),

    # Logistics — nền cho tính năng kho vận sau này
    ("weight_box_kg",      "Trọng lượng bao gồm hộp (kg)",    "num",  None),
    ("box_l_cm",           "Chiều dài hộp (cm)",              "num",  None),
    ("box_w_cm",           "Chiều rộng hộp (cm)",             "num",  None),
    ("box_h_cm",           "Chiều cao hộp (cm)",              "num",  None),
    # Tên theo Excel 23/9 chiều ("thùng", "pcs/box"); tên cũ ("kiện hàng",
    # "Quy cách đóng gói") vẫn nhận, xem ALIASES.
    ("pack_qty",           "Quy cách hộp (pcs/box)",          "int",  None),
    ("weight_carton_kg",   "Trọng lượng thùng (kg)",          "num",  None),
    ("carton_l_cm",        "Chiều dài thùng (cm)",            "num",  None),
    ("carton_w_cm",        "Chiều rộng thùng (cm)",           "num",  None),
    ("carton_h_cm",        "Chiều cao thùng (cm)",            "num",  None),
    ("carton_qty",         "Quy cách thùng (pcs/carton)",     "int",  None),

    # Tài liệu
    ("catalogue",          "Catalogue",                       "text", None),
    ("image",              "Image",                           "text", None),

    # Giá — Excel đã tính sẵn, tool không tính lại
    ("fob_usd",            "FOB",                             "num",  None),
    ("pct_import",         "Chi phí nhập khẩu",               "num",  None),

    # Năm cột chi phí bán hàng và hệ số giá list. Trước đây nằm trong extra;
    # nâng lên cột lõi vì chúng là đầu vào tay của người dùng và là thứ cần
    # theo dõi lịch sử (xem TRACKED_KEYS).
    ("pct_ship",           "% Chi phí vận chuyển (từ kho đến khách hàng)", "num", None),
    ("pct_sales_staff",    "% Chi phí lương nhân sự trực tiếp bán hàng",  "num", None),
    ("pct_marketing",      "% Chi phí Marketing",                          "num", None),
    ("pct_other",          "% Chi phí khác (dịch vụ, commission...)",      "num", None),

    # Bốn cột chi phí bán hàng bằng tiền — Excel tính từ bốn cột % ngay trên.
    ("cost_ship_vnd",        "Chi phí vận chuyển (từ kho đến khách hàng)", "num", None),
    ("cost_sales_staff_vnd", "Chi phí lương nhân sự trực tiếp bán hàng",   "num", None),
    ("cost_marketing_vnd",   "Chi phí Marketing",                          "num", None),
    ("cost_other_vnd",       "Chi phí khác (dịch vụ, commission...)",      "num", None),
    ("list_factor",        "Hệ số giá list",                               "num", None),

    ("price_nk_usd",       "Giá NK",                          "num",  None),
    ("price_nk_vnd",       "Giá NK (VND)",                    "num",  None),
    ("cost_vnd",           "Giá vốn (VND) (Giá cost + chi phí bán hàng)", "num", None),
    ("list_price",         "Giá List",                        "num",  None),

    # Bậc giá theo kênh phân phối
    ("price_retail",       "Bán Lẻ",                          "num",  None),
    ("price_oem",          "OEM",                             "num",  None),
    ("price_dealer",       "Đại lý",                          "num",  None),
    ("price_panel",        "Tủ Bảng",                         "num",  None),
    ("bonus_quarter",      "Thưởng Quý (chỉ Đại Lý)",         "num",  None),
    ("bonus_year",         "Thưởng Năm (chỉ Đại Lý)",         "num",  None),

    # Tồn kho — ba cột dưới tiêu đề khối "Dữ liệu tồn kho" (BR–BT, tháng
    # 9/2026). Excel tính Tổng, tool chỉ lưu và so. Không bắt buộc, không đi
    # qua bảng changes: thay đổi ghi vào stock_changes riêng, xem STOCK_KEYS.
    # "Tổng tồn kho" từng tên là "Tổng" — vẫn nhận tên cũ, xem ALIASES.
    ("stock_mb",           "Miền Bắc",                        "num",  None),
    ("stock_mn",           "Miền Nam",                        "num",  None),
    ("stock_total",        "Tổng tồn kho",                    "num",  None),
    # Hàng đang về (cột người dùng thêm 19/10/2026, Excel tra từ sheet
    # Incoming_Stock). Nguồn DUY NHẤT của "hàng đang về" cho khung Đặt hàng.
    # Không ghi lịch sử: không nằm trong TRACKED_KEYS lẫn STOCK_KEYS.
    ("incoming_qty",       "Hàng đang về",                    "num",  None),

    # Doanh số (SO = sell-out) theo tháng và cả năm. Cột cả năm đổi tên mỗi
    # năm ("SO 2026 (Updating)") nên so theo mẫu, xem PATTERNS.
    *[(f"so_m{i:02d}", f"SO T{i}", "num", None) for i in range(1, 13)],
    ("so_total",           "SO cả năm",                       "num",  None),

    # Tình trạng bán — Excel tự phân loại, tool chỉ đọc.
    ("sale_freq",          "Tần suất",                        "num",  None),
    ("sale_months",        "Số tháng bán hàng",               "num",  None),
    ("sale_status",        "Trạng thái",                      "text", None),

    # Lợi nhuận phân quyền — kênh Tủ Bảng. Vị trí dò động theo mẫu tám tên,
    # không ghi cứng chữ cột: Excel đã đi từ 29 lên 55 lên 59 cột và sẽ còn đổi.
    ("profit_panel_tbp",       "TBP",    "num", ("panel", 0)),
    ("profit_panel_buh",       "BUH",    "num", ("panel", 1)),
    ("profit_panel_gdkd",      "GDKD",   "num", ("panel", 2)),
    ("profit_panel_tgd",       "TGD",    "num", ("panel", 3)),
    ("pct_profit_panel_tbp",   "% TBP",  "num", ("panel", 4)),
    ("pct_profit_panel_buh",   "% BUH",  "num", ("panel", 5)),
    ("pct_profit_panel_gdkd",  "% GDKD", "num", ("panel", 6)),
    ("pct_profit_panel_tgd",   "% TGD",  "num", ("panel", 7)),

    # Lợi nhuận phân quyền — kênh Đại Lý
    ("profit_dealer_tbp",      "TBP",    "num", ("dealer", 0)),
    ("profit_dealer_buh",      "BUH",    "num", ("dealer", 1)),
    ("profit_dealer_gdkd",     "GDKD",   "num", ("dealer", 2)),
    ("profit_dealer_tgd",      "TGD",    "num", ("dealer", 3)),
    ("pct_profit_dealer_tbp",  "% TBP",  "num", ("dealer", 4)),
    ("pct_profit_dealer_buh",  "% BUH",  "num", ("dealer", 5)),
    ("pct_profit_dealer_gdkd", "% GDKD", "num", ("dealer", 6)),
    ("pct_profit_dealer_tgd",  "% TGD",  "num", ("dealer", 7)),
]


# Tên cũ vẫn nhận, và mẫu cho cột đổi tên theo năm. So trên tiêu đề đã
# norm_header. Thứ tự ưu tiên: nhãn chính → tên cũ → mẫu (xem header_rank).
ALIASES = {
    "stock_total": ["Tổng"],
    "pack_qty": ["Quy cách đóng gói (pcs)"],
    "weight_carton_kg": ["Trọng lượng kiện hàng (kg)"],
    "carton_l_cm": ["Chiều dài kiện hàng (cm)"],
    "carton_w_cm": ["Chiều rộng kiện hàng (cm)"],
    "carton_h_cm": ["Chiều cao kiện hàng (cm)"],
    "image": ["Hình ảnh"],
}
PATTERNS = {"so_total": r"^so \d{4}\b"}


class Column:
    __slots__ = ("key", "label", "kind", "block", "slot", "by_position",
                 "aliases", "pattern")

    def __init__(self, key, label, kind, position):
        """position: None, hoặc (tên_khối, chỉ_số_trong_khối) cho cột so theo cấu trúc."""
        self.key = key
        self.label = label
        self.kind = kind
        self.by_position = position is not None
        self.block, self.slot = position if position else (None, None)
        self.aliases = tuple(norm_header(a) for a in ALIASES.get(key, ()))
        self.pattern = re.compile(PATTERNS[key]) if key in PATTERNS else None

    def __repr__(self):
        return f"<Column {self.key}>"


CORE = [Column(k, lbl, kind, position) for k, lbl, kind, position in _CORE]
CORE_BY_KEY = {c.key: c for c in CORE}
CORE_KEYS = [c.key for c in CORE]


def header_rank(col, text):
    """0 = khớp nhãn chính, 1 = khớp tên cũ, 2 = khớp mẫu, None = không khớp.

    Clone và migration dùng CHUNG hàm này — hai nơi so tiêu đề theo hai cách
    là hai nơi ra hai kết quả khác nhau cho cùng một file.
    """
    n = norm_header(text)
    if n == norm_header(col.label):
        return 0
    if n in col.aliases:
        return 1
    if col.pattern is not None and col.pattern.search(n):
        return 2
    return None


def header_year(text):
    """Năm (4 chữ số đầu tiên) trong tiêu đề, -1 nếu không có.

    Nhiều tiêu đề cùng khớp MẪU `SO <năm>` thì lấy năm mới nhất — Excel hay
    giữ cột năm cũ bên trái cột năm nay, và "SO cả năm" phải là năm nay.
    """
    m = re.search(r"\d{4}", norm_header(text))
    return int(m.group()) if m else -1


def best_match(cols, text):
    """Cột khớp `text` tốt nhất trong `cols` (hạng thấp nhất), hoặc None."""
    tot = None
    for col in cols:
        r = header_rank(col, text)
        if r is not None and (tot is None or r < tot[0]):
            tot = (r, col)
    return tot[1] if tot else None

# Cột bắt buộc phải có, thiếu là dừng clone. Không phải mọi cột lõi đều nằm đây:
# một cột giá biến mất là chuyện đáng báo nhưng vẫn clone được; mất Model thì
# không còn gì để đối chiếu.
REQUIRED_KEYS = ["brand", "model"]

# Cột được ghi changelog. Mọi cột khác vẫn được clone vào products nhưng
# không sinh dòng log nào: 16 cột phân quyền là công thức, đổi một tham số là
# 2.400 dòng × 16 cột "thay đổi" — đó là lý do bảng log cũ phình tới 130 MB.
TRACKED_KEYS = ["fob_usd", "pct_import", "pct_ship", "pct_sales_staff",
                "pct_marketing", "pct_other", "list_factor"]

# Ba cột tồn kho. Không nằm trong TRACKED_KEYS: đổi tồn kho ghi MỘT dòng
# stock_changes chứa đủ ba cặp cũ→mới (bảng có cột cố định), không phải ba
# dòng VALUE trong changes. Thứ tự này là thứ tự cột old_/new_ trong bảng.
STOCK_KEYS = ["stock_mb", "stock_mn", "stock_total"]

NUMERIC_KINDS = {"num", "int"}

# Cột dùng cho tìm kiếm toàn văn
SEARCH_KEYS = ["model", "product_name", "description", "specs",
               "series", "brand", "category"]

# Cột hiển thị mặc định trên bảng kết quả
DEFAULT_TABLE_KEYS = ["model", "brand", "category", "product_name",
                      "fob_usd", "list_price"]

# Nhóm hiển thị trong panel chi tiết
GROUPS = [
    ("Định danh", ["brand", "category", "series", "product_name", "model"]),
    ("Mô tả", ["description", "specs", "note"]),
    ("Đóng gói", ["weight_box_kg", "box_l_cm", "box_w_cm", "box_h_cm", "pack_qty",
                  "weight_carton_kg", "carton_l_cm", "carton_w_cm", "carton_h_cm",
                  "carton_qty"]),
    ("Tài liệu", ["catalogue", "image"]),
    ("Giá nhập", ["fob_usd", "pct_import", "pct_ship", "pct_sales_staff",
                  "pct_marketing", "pct_other",
                  "cost_ship_vnd", "cost_sales_staff_vnd",
                  "cost_marketing_vnd", "cost_other_vnd",
                  "list_factor", "price_nk_usd", "price_nk_vnd", "cost_vnd"]),
    ("Giá bán", ["list_price", "price_retail", "price_oem", "price_dealer",
                 "price_panel", "bonus_quarter", "bonus_year"]),
    ("Tồn kho", ["stock_mb", "stock_mn", "stock_total", "incoming_qty"]),
    ("Doanh số", [f"so_m{i:02d}" for i in range(1, 13)] + ["so_total"]),
    ("Tình trạng bán", ["sale_freq", "sale_months", "sale_status"]),
    ("Phân quyền — Tủ Bảng", ["profit_panel_tbp", "profit_panel_buh",
                              "profit_panel_gdkd", "profit_panel_tgd",
                              "pct_profit_panel_tbp", "pct_profit_panel_buh",
                              "pct_profit_panel_gdkd", "pct_profit_panel_tgd"]),
    ("Phân quyền — Đại Lý", ["profit_dealer_tbp", "profit_dealer_buh",
                             "profit_dealer_gdkd", "profit_dealer_tgd",
                             "pct_profit_dealer_tbp", "pct_profit_dealer_buh",
                             "pct_profit_dealer_gdkd", "pct_profit_dealer_tgd"]),
]


# ---------------------------------------------------------------------------
# Nhãn đầy đủ và preset — dùng cho bộ chọn cột của bảng tra cứu
# ---------------------------------------------------------------------------

def _build_full_labels():
    """Nhãn phân biệt được cho 16 cột phân quyền dùng lặp đúng bốn tiêu đề.

    Excel đặt `TBP`, `BUH`, `GDKD`, `TGD` (và bốn bản `%`) cho cả hai khối Tủ
    Bảng và Đại Lý. Trong Excel người ta phân biệt bằng vị trí; trong một bộ
    chọn cột dạng danh sách thì không còn vị trí nào để dựa vào, nên tám cặp
    trùng tên phải mang tiền tố nhóm.
    """
    counts = {}
    for c in CORE:
        counts[c.label] = counts.get(c.label, 0) + 1

    group_of = {}
    for title, keys in GROUPS:
        short = title.split("—")[-1].strip()
        for k in keys:
            group_of[k] = short

    full = {}
    for c in CORE:
        if counts[c.label] > 1 and c.key in group_of:
            full[c.key] = f"{group_of[c.key]} · {c.label}"
        else:
            full[c.key] = c.label
    return full


FULL_LABELS = _build_full_labels()

# Preset cho bộ chọn cột. Dùng lại đúng GROUPS để không sinh ra một nguồn sự
# thật thứ hai; `model` luôn được ghim đầu vì đó là cột sticky và là danh tính
# của dòng — một bảng không có Model thì không tra ngược về Excel được.
PRESETS = [
    {"title": title,
     "keys": ["model"] + [k for k in keys if k != "model"]}
    for title, keys in GROUPS
]

# Cột không bao giờ được bỏ khỏi bảng
PINNED_TABLE_KEYS = ["model"]


class HeaderMap:
    """Kết quả đối chiếu header thật của Excel với bảng ánh xạ.

    - resolved:  {column_key: chỉ số cột (1-based)}
    - extra:     [(chỉ số cột, tiêu đề gốc)] — sẽ vào products.extra
    - missing:   [column_key] — cột lõi không tìm thấy
    - duplicates:[(chỉ số cột, tiêu đề gốc)] — tiêu đề lặp mà không so theo vị trí
    """

    def __init__(self, resolved, extra, missing, duplicates, headers):
        self.resolved = resolved
        self.extra = extra
        self.missing = missing
        self.duplicates = duplicates
        self.headers = headers

    @property
    def blocking(self):
        """Thiếu cột bắt buộc thì clone phải dừng, không ghi gì."""
        return [k for k in self.missing if k in REQUIRED_KEYS]

    def summary(self):
        parts = []
        if self.missing:
            parts.append("thiếu " + ", ".join(self.missing))
        if self.extra:
            parts.append(f"{len(self.extra)} cột lạ → extra")
        if self.duplicates:
            parts.append(f"{len(self.duplicates)} tiêu đề lặp")
        return "; ".join(parts) or "khớp hoàn toàn"


def map_headers(header_row, block_title_row=None):
    """Đối chiếu một dòng tiêu đề thật với bảng ánh xạ.

    header_row:      list giá trị ô của dòng ROW_HEADER (index 0 = cột A).
    block_title_row: list giá trị ô của dòng ROW_BLOCK_TITLE, để phân biệt hai
                     khối phân quyền. Bỏ trống thì dùng thứ tự xuất hiện.
    """
    headers = {}          # chỉ số cột (1-based) -> tiêu đề gốc
    for i, value in enumerate(header_row, start=1):
        if value is not None and str(value).strip():
            headers[i] = str(value).strip()

    resolved = {}
    used_indexes = set()

    # Vòng 1 — các cột so khớp theo CẤU TRÚC. Chạy trước để giữ chỗ, tránh vòng
    # 2 so theo tên vớ phải chúng.
    #
    # Vẫn kiểm tra tên ở vị trí đã dò trước khi nhận. Chính lớp kiểm tra này đã
    # ngăn tool ghi giá trị `Thưởng Quý` vào cột `profit_panel_tbp` khi layout
    # lệch hai cột — nó để cột rỗng thay vì để cột sai.
    blocks = find_permission_blocks(header_row, block_title_row)
    for col in CORE:
        if not col.by_position:
            continue
        start = blocks.get(col.block)
        if start is None:
            continue
        idx = start + col.slot
        if idx in headers and norm_header(headers[idx]) == norm_header(col.label):
            resolved[col.key] = idx
            used_indexes.add(idx)

    # Vòng 2 — so theo TÊN: nhãn chính, rồi tên cũ, rồi mẫu. Trong cùng một
    # hạng mà nhiều cột Excel khớp thì lấy cột đầu (khớp mẫu: năm mới nhất,
    # xem header_year). Cột sau khớp NHÃN hoặc
    # TÊN CŨ là tiêu đề lặp thật (Excel gõ trùng) → duplicates như trước.
    # Cột sau khớp MẪU thì không phải lặp — "SO 2025" cạnh "SO 2026" là hai
    # cột khác nhau — nên để nó rơi vào extra, không bỏ đi.
    duplicates = []
    dup_indexes = set()
    for col in CORE:
        if col.by_position or col.key in resolved:
            continue
        for hang in (0, 1, 2):
            found = [i for i in sorted(headers)
                     if i not in used_indexes and i not in dup_indexes
                     and header_rank(col, headers[i]) == hang]
            if not found:
                continue
            # Khớp mẫu: năm mới nhất thắng, hoà thì cột đầu. Còn lại: cột đầu.
            chon = (max(found, key=lambda i: (header_year(headers[i]), -i))
                    if hang == 2 else found[0])
            resolved[col.key] = chon
            used_indexes.add(chon)
            if hang < 2:
                for extra_idx in found[1:]:
                    duplicates.append((extra_idx, headers[extra_idx]))
                    dup_indexes.add(extra_idx)
            break

    missing = [c.key for c in CORE if c.key not in resolved]

    # Nhãn extra phải duy nhất. Nó thành khoá của dict `products.extra` ở
    # clone.py, nên hai cột cùng tên thì cột sau ghi đè cột trước và dữ liệu cột
    # trước biến mất không dấu vết. Đúng lỗi này đã xoá sạch tám cột lợi nhuận
    # Tủ Bảng khỏi DB — chúng có trong Excel và không có ở đâu trong tool.
    extra = []
    da_thay = set()
    for i in sorted(headers):
        if i in used_indexes or i in dup_indexes:
            continue
        label = headers[i]
        khoa = norm_header(label)
        if khoa in da_thay:
            label = f"{label} ({col_index_to_letter(i)})"
        else:
            da_thay.add(khoa)
        extra.append((i, label))

    return HeaderMap(resolved, extra, missing, duplicates, headers)


def coerce(value, kind):
    """Ép giá trị ô Excel về kiểu của cột. Ô trống luôn thành None.

    Phân biệt None (chưa có dữ liệu) với 0 (đã xác nhận bằng không) — hai thứ
    khác nhau và phải giữ khác nhau suốt từ đây lên giao diện.

    Nằm ở đây chứ không ở clone.py vì migration trong db.py cũng cần nó, và
    db.py không thể import clone.py (clone import db — vòng).
    """
    if value is None:
        return None
    if kind == "text":
        s = str(value).strip()
        return s or None
    if isinstance(value, bool):
        return int(value) if kind == "int" else float(value)
    if isinstance(value, (int, float)):
        return int(value) if kind == "int" else float(value)

    s = str(value).strip().replace(" ", "")
    if not s or s.startswith("#"):     # #REF!, #N/A, #DIV/0!
        return None
    s = s.replace(",", "")
    try:
        return int(float(s)) if kind == "int" else float(s)
    except ValueError:
        return None
