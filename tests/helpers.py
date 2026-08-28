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


def make_workbook(path, rows, headers=None, extra_headers=None,
                  drop_headers=(), params=None):
    """Tạo file .xlsx có cấu trúc giống Master Data thật.

    rows:          list dict {tên cột Excel: giá trị}
    extra_headers: [(chỉ số cột, tiêu đề)] cột lạ thêm vào
    drop_headers:  tên cột bị bỏ đi, để thử tình huống thiếu cột lõi
    params:        {ô: giá trị} ghi vào dòng 2, ví dụ {"W": 26500}
    """
    headers = list(headers or BASIC_HEADERS)
    headers = [(i, t) for i, t in headers if t not in drop_headers]
    headers += list(extra_headers or [])

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = C.SHEET_NAME

    ws.cell(row=C.ROW_BLOCK_TITLE, column=41, value="Lợi nhuận phân quyền theo kênh Tủ Bảng")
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

    wb.save(str(path))
    return path


def sku(model, brand="Tengen", **kwargs):
    row = {"Hãng": brand, "Model": model, "Nhóm sản phẩm": "MCCB",
           "Sản phẩm": f"Thiết bị {model}"}
    row.update(kwargs)
    return row
