"""Dựng file Excel giả lập sheet Master Data để kiểm thử clone."""
import openpyxl

from app import columns as C

# Bộ cột tối thiểu nhưng đủ đại diện: định danh, một cột số, một cột theo vị trí.
BASIC_HEADERS = [
    (1, "Hãng"),
    (2, "Nhóm sản phẩm"),
    (3, "Series"),
    (4, "Sản phẩm"),
    (5, "Model"),
    (6, "Mô tả"),
    (7, "Thông số"),
    (8, "Ghi chú"),
    (20, "FOB"),
    (33, "Giá List"),
]


PERM_NAMES = ["TBP", "BUH", "GDKD", "TGD", "% TBP", "% BUH", "% GDKD", "% TGD"]


def perm_headers(panel_start, dealer_start):
    """[(chỉ số cột, tiêu đề)] cho hai khối lợi nhuận phân quyền."""
    out = []
    for i, name in enumerate(PERM_NAMES):
        out.append((panel_start + i, name))
    for i, name in enumerate(PERM_NAMES):
        out.append((dealer_start + i, name))
    return out


#: Tiêu đề dòng 1 của sheet Stockuptodate thật (ERP xuất, cùng file Master).
STOCK_SHEET_HEADERS = ["Sản phẩm", "Storage Warehouse", "Số lượng", "Số lượng đã giữ",
                       "Số lượng sẵn bán", "Đơn vị tính", None, None, None, "Model", "Model chuẩn"]


def make_workbook(path, rows, headers=None, extra_headers=None,
                  drop_headers=(), params=None, block_titles=None, stock_rows=None):
    """Tạo file .xlsx có cấu trúc giống Master Data thật.

    rows:          list dict {tên cột Excel: giá trị}
    extra_headers: [(chỉ số cột, tiêu đề)] cột lạ thêm vào
    drop_headers:  tên cột bị bỏ đi, để thử tình huống thiếu cột lõi
    params:        {ô: giá trị} ghi vào dòng 2, ví dụ {"W": 26500}
    stock_rows:    [(model chuẩn, số lượng đã giữ)] → thêm sheet Stockuptodate
                   (một dòng mỗi kho, như file thật). None = không có sheet.
    """
    headers = list(headers or BASIC_HEADERS)
    headers = [(i, t) for i, t in headers if t not in drop_headers]
    headers += list(extra_headers or [])

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = C.SHEET_NAME

    if block_titles is None:
        block_titles = {41: "Lợi nhuận phân quyền theo kênh Tủ Bảng"}
    for idx, text in block_titles.items():
        ws.cell(row=C.ROW_BLOCK_TITLE, column=idx, value=text)
    for letter, value in (params or {}).items():
        ws[f"{letter}{C.ROW_PARAMS}"] = value

    for idx, text in headers:
        ws.cell(row=C.ROW_HEADER, column=idx, value=text)

    label_to_idx = {text: idx for idx, text in headers}
    for offset, data in enumerate(rows):
        r = C.ROW_DATA_START + offset
        for label, value in data.items():
            if label in label_to_idx:
                ws.cell(row=r, column=label_to_idx[label], value=value)

    if stock_rows is not None:
        st = wb.create_sheet("Stockuptodate")
        for c, t in enumerate(STOCK_SHEET_HEADERS, start=1):
            if t:
                st.cell(row=1, column=c, value=t)
        for r, (model, giu) in enumerate(stock_rows, start=2):
            st.cell(row=r, column=1, value=f"[{model}] Thiết bị")
            st.cell(row=r, column=4, value=giu)
            st.cell(row=r, column=10, value=model)
            st.cell(row=r, column=11, value=model)

    wb.save(str(path))
    return path


def sku(model, brand="Tengen", **kwargs):
    row = {"Hãng": brand, "Model": model, "Nhóm sản phẩm": "MCCB",
           "Sản phẩm": f"Thiết bị {model}"}
    row.update(kwargs)
    return row


# Ba cột tồn kho BQ/BR/BS như Excel thật. Không nằm trong BASIC_HEADERS để
# các test cũ không bỗng nhiên có thêm ba cột; test tồn kho truyền qua
# extra_headers=STOCK_HEADERS.
STOCK_HEADERS = [(69, "Miền bắc"), (70, "Miền Nam"), (71, "Tổng")]

# Cột "Giá NK (VND)" cho test giá trị tồn kho. Chỉ số 31 còn trống trong
# BASIC_HEADERS; `columns.py` dò cột theo TÊN nên chỉ số nào cũng được.
PRICE_NK_HEADERS = [(31, "Giá NK (VND)")]

# Cột "Giá vốn (VND)" cho khung P&L. Chỉ số 32 còn trống trong BASIC_HEADERS.
COST_HEADERS = [(32, "Giá vốn (VND) (Giá cost + chi phí bán hàng)")]
