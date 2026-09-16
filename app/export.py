"""Xuất kết quả tra cứu ra .xlsx.

Module này KHÔNG biết gì về HTTP: không nhận đường dẫn từ ngoài, không đọc
file Excel gốc. Nó đọc SQLite, ghi một file vào OUT_DIR, trả về tên file.

Ranh giới đó là có chủ đích. Endpoint bọc quanh nó chỉ còn việc chuyển tham số,
nên phần logic dễ sai nhất — kiểu ô, phân biệt trống với N/A, chống ghi đè —
kiểm thử được mà không cần dựng server.
"""
import re
import subprocess
import sys
from datetime import date
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font

from . import search

OUT_DIR = Path(__file__).resolve().parent.parent / "outputs"

COLUMNS = [
    ("Hãng", "brand"),
    ("Nhóm sản phẩm", "category"),
    ("Model", "model"),
    ("Giá List", "list_price"),
]

# Bề rộng cột, cùng thứ tự với COLUMNS. Model là cột dài nhất: mã thật dài tới
# 33 ký tự ("BH(SDH)-0.66 100 1000/5 Class 0.5").
WIDTHS = [16, 20, 42, 14]

#: Ghi vào ba cột còn lại của một mã KHÔNG có trong danh mục.
#:
#: Khác hẳn ô trống. Ô trống nghĩa là "có mặt hàng này, chưa ai điền giá" —
#: việc phải làm là đi hỏi giá. N/A nghĩa là "không có mặt hàng này" — việc
#: phải làm là kiểm lại mã. Dùng chung một ký hiệu cho hai việc khác nhau là
#: bắt người đọc file tự đoán.
NOT_FOUND = "N/A"

_MAX_TRUNG = 999


def _tim_theo_truy_van(conn, query, filters, order, direction):
    """Chạy lại đúng truy vấn của panel, KHÔNG giới hạn số dòng."""
    total = search.search(conn, query=query, filters=filters, limit=1,
                          order=order, direction=direction)["total"]
    if total == 0:
        return []
    return search.search(conn, query=query, filters=filters, limit=total,
                         order=order, direction=direction)["items"]


def _tim_theo_ids(conn, sku_ids):
    """Giữ đúng thứ tự người dùng thấy trên màn hình, không phải thứ tự SQL trả về."""
    ids = [int(i) for i in (sku_ids or [])]
    if not ids:
        return []
    ra = []
    # SQLite chỉ nhận 999 tham số một câu lệnh; danh sách tick có thể dài hơn.
    for i in range(0, len(ids), 400):
        chunk = ids[i:i + 400]
        holes = ",".join("?" * len(chunk))
        ra.extend(conn.execute(
            f"SELECT * FROM products WHERE sku_id IN ({holes}) AND is_present = 1",
            chunk).fetchall())
    theo_id = {r["sku_id"]: search._shape(r) for r in ra}
    return [theo_id[i] for i in ids if i in theo_id]


def _tim_theo_models(conn, models):
    """Trả về [(sản phẩm hoặc None, nguyên văn mã đã dán)], giữ thứ tự đã dán.

    Mã không tìm thấy nằm CUỐI, không phải đầu: danh sách này là bản xem trước
    của file sắp xuất, và một bảng thì chỉ có một thứ tự.
    """
    kq = search.lookup_many(conn, models or [])
    ra = [(hit["product"], hit["input"]) for hit in kq["items"]]
    ra += [(None, m) for m in kq["missing"]]
    return ra


def _ten_trong(hom_nay):
    """Tên file chưa bị dùng, tạo bằng cờ 'x' nên nguyên tử.

    Server là ThreadingHTTPServer. Hai request cùng lúc mà cùng đọc "chưa có
    ketqua-260904.xlsx" rồi cùng ghi thì một file biến mất không dấu vết.
    Cờ 'x' của open() ném FileExistsError nếu file đã có, và phép kiểm-rồi-tạo
    đó do hệ điều hành làm trong MỘT bước.
    """
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    goc = f"ketqua-{hom_nay:%y%m%d}"
    for i in range(1, _MAX_TRUNG + 1):
        ten = f"{goc}.xlsx" if i == 1 else f"{goc}-{i}.xlsx"
        try:
            (OUT_DIR / ten).open("xb").close()
            return ten
        except FileExistsError:
            continue
    raise RuntimeError(f"Đã có {_MAX_TRUNG} file {goc} trong outputs/")


def _o_cua_dong(dong):
    """Bốn ô của một dòng: (sản phẩm hoặc None, nguyên văn mã)."""
    sp, nguyen_van = dong
    if sp is None:
        # Model giữ NGUYÊN VĂN người dùng gõ, không chuẩn hoá — để họ dò lại
        # đúng ký tự đã gõ sai trong danh sách gốc của mình.
        return [NOT_FOUND, NOT_FOUND, nguyen_van, NOT_FOUND]

    gia = sp.get("list_price")
    return [
        sp.get("brand") or None,
        sp.get("category") or None,
        sp.get("model") or "",
        gia if isinstance(gia, (int, float)) else None,
    ]


def build(conn, *, sku_ids=None, query=None, filters=None,
          order=None, direction=None, models=None):
    if models is not None:
        hang = _tim_theo_models(conn, models)
    elif sku_ids is not None:
        hang = [(p, p["model"]) for p in _tim_theo_ids(conn, sku_ids)]
    else:
        hang = [(p, p["model"]) for p in _tim_theo_truy_van(
            conn, query or "", filters or {}, order or "model", direction or "asc")]

    ten = _ten_trong(date.today())
    duong_dan = OUT_DIR / ten
    try:
        wb = Workbook()
        ws = wb.active
        ws.title = "Ket qua"

        dam = Font(bold=True)
        for i, (nhan, _) in enumerate(COLUMNS, start=1):
            o = ws.cell(1, i, nhan)
            o.font = dam
            o.alignment = Alignment(vertical="center")
            ws.column_dimensions[o.column_letter].width = WIDTHS[i - 1]

        for r, dong in enumerate(hang, start=2):
            for c, gt in enumerate(_o_cua_dong(dong), start=1):
                o = ws.cell(r, c, gt)
                # Định dạng số CHỈ đặt khi ô thật sự là số. Đặt lên ô "N/A"
                # thì Excel hiện một ô chuỗi mang định dạng số — vô hại nhưng
                # gây hiểu nhầm khi người nhận mở hộp Format Cells.
                if c == 4 and isinstance(gt, (int, float)):
                    o.number_format = "#,##0"

        ws.freeze_panes = "A2"
        if hang:
            ws.auto_filter.ref = f"A1:D{len(hang) + 1}"

        wb.save(duong_dan)
    except Exception:
        # File rỗng đã được _ten_trong tạo ra để giữ chỗ. Ghi hỏng giữa chừng
        # mà để nó lại thì outputs/ đầy file 0 byte không ai biết là gì.
        duong_dan.unlink(missing_ok=True)
        raise

    return {
        "file": ten,
        "rows": len(hang),
        "missing": sum(1 for sp, _ in hang if sp is None),
    }


#: Mẫu tên file được phép mở.
#:
#: Mẫu này KHÔNG chứa "/", "\", ".." hay dấu hai chấm — nên mọi phép vượt thư
#: mục chết ngay ở bước so khớp, trước khi có bất kỳ thao tác đường dẫn nào.
TEN_HOP_LE = re.compile(r"^ketqua-\d{6}(-\d{1,3})?\.xlsx$")


def _lenh_explorer(duong_dan):
    r"""Dòng lệnh mở Explorer và highlight sẵn file. Trả về CHUỖI, không list.

    explorer.exe là một trong số ít chương trình Windows tự phân tích dòng
    lệnh thô thay vì để CRT làm, và nó chỉ chấp nhận đúng một dạng:

        explorer /select,"C:\đường dẫn có khoảng trắng\file.xlsx"

    Ngoặc kép bọc ĐƯỜNG DẪN, `/select,` nằm ngoài.

    Truyền list cho Popen là hỏng. Trên Windows, Python ghép list lại bằng
    `list2cmdline`; hàm đó thấy khoảng trắng trong "Product Agentic" nên bọc
    cả cụm `/select,C:\...` vào MỘT cặp ngoặc. Explorer đọc không ra đường dẫn
    nào và im lặng mở Documents — không lỗi, không cảnh báo, chỉ là sai thư
    mục. Đây là lỗi đã xảy ra thật.

    Bọc ngoặc vô điều kiện, kể cả khi đường dẫn không có khoảng trắng: bọc có
    điều kiện nghĩa là có hai đường chạy, và đường ít gặp hơn là đường không
    ai thử.
    """
    return f'explorer /select,"{duong_dan}"'


def open_in_explorer(ten):
    """Mở Explorer và highlight sẵn file.

    Ba lớp chặn, không lớp nào bỏ được:

    1. Client gửi TÊN FILE, không bao giờ gửi đường dẫn. Server tự ghép.
    2. Tên phải khớp TEN_HOP_LE.
    3. Sau resolve(), đường dẫn cuối phải nằm trong OUT_DIR.

    Lớp 3 là thừa nếu lớp 2 đúng. Nó ở đó chính vì lớp 2 có thể bị nới ra một
    ngày nào đó mà người sửa không nghĩ tới hệ quả.
    """
    if not isinstance(ten, str) or not TEN_HOP_LE.match(ten):
        raise ValueError(f"Tên file không hợp lệ: {ten!r}")

    duong_dan = (OUT_DIR / ten).resolve()
    goc = OUT_DIR.resolve()
    if goc not in duong_dan.parents:
        raise ValueError(f"Đường dẫn nằm ngoài outputs/: {ten!r}")
    if not duong_dan.is_file():
        raise FileNotFoundError(f"Không còn file {ten}")

    if sys.platform != "win32":
        raise RuntimeError(
            f"Chỉ mở được thư mục trên Windows. File đã tạo xong tại {duong_dan}")

    # Truyền CHUỖI THÔ, không phải list — xem chú thích trong _lenh_explorer.
    subprocess.Popen(_lenh_explorer(str(duong_dan)))
