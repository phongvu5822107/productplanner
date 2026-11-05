"""Fixture "khó" cho bộ đọc xlsx của bản Rust (Task 3, Review Focus 4).

Ghi vào rust/app/tests/fixtures/excel/:
  kho.xlsx      openpyxl dựng: mọi kiểu ô (int/float/chữ số/ngày/giờ/khoảng/lỗi/bool/
                rich text/_x000D_/công thức) + sheet Master_Data của tests/helpers.
  kho_lo.xlsx   kho.xlsx qua LibreOffice (có giá trị công thức lưu sẵn, style khác).
  kho_tay.xlsx  sửa tay XML: hàng/ô không có r, inlineStr, t="str", t="d", chuỗi
                chung có x005F_ và rPh, dimension nhỏ hơn dữ liệu, CRLF và &#13;,
                tiền tố namespace.
  kho_1904.xlsx lịch 1904.
và <tên>.json = dump_excel.py của từng file.

Chạy từ gốc repo:  python3 rust/parity/gen/tao_excel_kho.py
"""
import datetime
import pathlib
import shutil
import subprocess
import sys
import tempfile
import zipfile

import openpyxl
from openpyxl.cell.rich_text import CellRichText, TextBlock
from openpyxl.cell.text import InlineFont

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))
sys.path.insert(0, str(GOC / "rust" / "parity" / "gen"))

from tests.helpers import BASIC_HEADERS, STOCK_HEADERS, make_workbook, sku  # noqa: E402
import dump_excel  # noqa: E402

RA = GOC / "rust" / "app" / "tests" / "fixtures" / "excel"


def kho(path):
    make_workbook(path, [sku("A", **{"Giá List": 100, "FOB": 1.5, "Miền bắc": 3}),
                         sku("B", **{"Giá List": 0.1 + 0.2, "Mô tả": "  có  khoảng  "}),
                         sku("C", **{"Thông số": "Dòng 1600A | Khung: 1600A"})],
                  headers=BASIC_HEADERS + STOCK_HEADERS, params={"W": 26500, "X": 0.08},
                  stock_rows=[("A", 3), ("A", 4)])
    wb = openpyxl.load_workbook(path)
    ws = wb.create_sheet("KieuO")
    hang = [
        [1, 1.0, 0.1, 1e20, -0.0, 2 ** 40, 2 ** 53 + 1, -7, 1e-7, 123456789.123456789],
        ["0123", "1,478", "  khoảng  ", "", "TGB1N-63 2P C63", "a_x000D_b", "x\ny", "x\ty", "=chữ", "Đ"],
        [True, False, None, None, "#N/A", "#REF!", "#DIV/0!", 0, 1, 1e16],
    ]
    for r in hang:
        ws.append(r)
    ws["E3"].data_type = "e"
    ws["F3"].data_type = "e"
    ws["G3"].data_type = "e"
    ngay = [(datetime.datetime(2026, 11, 5, 13, 45, 30), "dd/mm/yyyy"),
            (datetime.datetime(2026, 11, 5, 13, 45, 30, 500000), "yyyy-mm-dd hh:mm"),
            (datetime.time(13, 45, 30), "h:mm"),
            (datetime.timedelta(days=1, hours=2, minutes=3, seconds=4), "[h]:mm:ss"),
            (datetime.date(1900, 2, 28), "d-mmm-yy"),
            (datetime.datetime(1900, 3, 1), "mm-dd-yy"),
            (datetime.timedelta(seconds=1.5), "[mm]:ss"),
            (45965.25, "[$-409]dd mmm yyyy"),
            (45965.25, '"Ngày" dd'),
            (0.5, "General")]
    for i, (v, fmt) in enumerate(ngay, start=1):
        c = ws.cell(4, i, v)
        c.number_format = fmt
    ws.cell(5, 1, CellRichText(["Thiết ", TextBlock(InlineFont(b=True), "bị"), " đóng"]))
    ws.cell(5, 2, "=A1*2")
    ws.cell(5, 3, "=SUM(A1:C1)")
    ws.cell(5, 4, '=IF(A1>0,"dương","âm")')
    ws.cell(5, 5, "=A1&\"x\"")
    # Số thô + định dạng: from_excel ở biên (0.999…, âm, tràn năm 9999, lỗi 1900).
    so = [0.9999999999, -1.5, 2958466, 60, 59.99999, 1e-9, 45965.123456789, 0, 1, 0.5]
    for i, v in enumerate(so, start=1):
        ws.cell(9, i, v).number_format = "yyyy-mm-dd hh:mm:ss"
    kh = [1.0000000115740741, 0.5000000057870371, -0.25, 1e-9, 12345.678901234, 2.5e-7, 3, -2, 0.0000057870, 1e-6]
    for i, v in enumerate(kh, start=1):
        ws.cell(10, i, v).number_format = "[h]:mm:ss"
    gan = ["0.00E+00", '"ngày" 0', "[Red]0.00", "[hh]:mm", "mm:ss.0", '_d0', "\\d0", "[$-42A]0", "General;dd", "[m]"]
    for i, fmt in enumerate(gan, start=1):
        ws.cell(11, i, 45965.5).number_format = fmt
    ws.cell(8, 3, "sau hàng trống")         # hàng 6, 7 trống; cột A, B trống
    ws.cell(8, 12, 99)                       # rộng hơn các hàng khác
    wb.create_sheet("Trong")
    wb.save(path)


def lo(src, dst):
    tmp = pathlib.Path(tempfile.mkdtemp())
    try:
        subprocess.run(["soffice", "--headless", "--convert-to", "xlsx", "--outdir", str(tmp), str(src)],
                       check=True, capture_output=True, timeout=180)
        shutil.copy(tmp / src.name, dst)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


SHEET_TAY = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<x:worksheet xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<x:dimension ref="A1:E8"/>
<x:sheetData>
<x:row><x:c><x:v>1</x:v></x:c><x:c t="s"><x:v>{S0}</x:v></x:c><x:c t="inlineStr"><x:is><x:r><x:t>rich </x:t></x:r><x:r><x:rPr><x:b/></x:rPr><x:t>inline</x:t></x:r></x:is></x:c></x:row>
<x:row><x:c t="str"><x:v>kết quả công thức</x:v></x:c><x:c t="d"><x:v>2026-11-05T13:45:30</x:v></x:c><x:c t="d"><x:v>2026-11-05</x:v></x:c><x:c t="d"><x:v>13:45:00</x:v></x:c></x:row>
<x:row r="5"><x:c r="B5" t="s"><x:v>{S1}</x:v></x:c><x:c><x:v>2.5E-3</x:v></x:c><x:c t="inlineStr"><x:is><x:t>dòng1\r\ndòng2&#13;cr</x:t></x:is></x:c></x:row>
<x:row r="3"><x:c r="A3"><x:v>333</x:v></x:c></x:row>
<x:row r="6" spans="1:3"><x:c r="A6" t="b"><x:v>1</x:v></x:c><x:c r="D6"><x:v>  42  </x:v></x:c><x:c r="C6" t="e"><x:v>#NAME?</x:v></x:c></x:row>
<x:row r="7"><x:c r="A7" s="0"><x:v></x:v></x:c><x:c r="B7"><x:f>1+1</x:f></x:c></x:row>
<x:row r="8"><x:c r="A8"><x:f t="shared" ref="A8:C8" si="0">B7*2+$A$1</x:f><x:v>4</x:v></x:c><x:c r="B8"><x:f t="shared" si="0"/><x:v>5</x:v></x:c><x:c r="C8"><x:f t="shared" si="0">bỏ qua</x:f></x:c></x:row>
</x:sheetData>
</x:worksheet>"""

#: dimension nhỏ hơn dữ liệu: openpyxl read_only cắt theo dimension (A1:B2).
SHEET_CAT = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<dimension ref="A1:B2"/>
<sheetData>
<row r="1"><c r="A1"><v>1</v></c><c r="B1"><v>2</v></c><c r="C1"><v>3</v></c></row>
<row r="2"><c r="A2"><v>4</v></c></row>
<row r="3"><c r="A3"><v>7</v></c><c r="B3"><v>8</v></c><c r="C3"><v>9</v></c></row>
</sheetData>
</worksheet>"""

#: không có dimension: hàng dài ngắn tuỳ ô cuối, hàng rỗng, ô lệch thứ tự.
SHEET_KHONG_DIM = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<sheetData>
<row r="2"><c r="C2"><v>1</v></c></row>
<row r="3"/>
<row r="4"><c r="B4"><v>2</v></c><c r="A4"><v>3</v></c></row>
<row r="6"><c r="E6" t="inlineStr"><is><t>xa</t></is></c></row>
</sheetData>
</worksheet>"""

#: Hai chuỗi thêm vào CUỐI bảng chuỗi chung có sẵn (các sheet khác vẫn trỏ đúng).
SI_TAY = ('<si><t xml:space="preserve"> a_x005F_x000D_b </t><rPh sb="0" eb="1"><t>PH</t></rPh></si>'
          '<si><r><t>ghép</t></r><r><rPr><i/></rPr><t xml:space="preserve"> runs</t></r></si>')


def tay(src, dst):
    """Thay sheet đầu và bảng chuỗi chung của src bằng XML viết tay."""
    with zipfile.ZipFile(src) as zi, zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED) as zo:
        sst = zi.read("xl/sharedStrings.xml").decode("utf-8")
        n = sst.count("<si>") + sst.count("<si ")
        for it in zi.infolist():
            data = zi.read(it.filename)
            if it.filename == "xl/worksheets/sheet1.xml":
                data = SHEET_TAY.replace("{S0}", str(n)).replace("{S1}", str(n + 1)).encode("utf-8")
            elif it.filename == "xl/worksheets/sheet2.xml":
                data = SHEET_KHONG_DIM.encode("utf-8")
            elif it.filename == "xl/worksheets/sheet4.xml":
                data = SHEET_CAT.encode("utf-8")
            elif it.filename == "xl/sharedStrings.xml":
                data = sst.replace("</sst>", SI_TAY + "</sst>").encode("utf-8")
            zo.writestr(it, data)


def ky_1904(path):
    wb = openpyxl.Workbook()
    wb.epoch = openpyxl.utils.datetime.CALENDAR_MAC_1904
    ws = wb.active
    ws.title = "L1904"
    for i, v in enumerate([datetime.datetime(2026, 11, 5, 8, 0), datetime.date(1904, 1, 1), 0.25], start=1):
        c = ws.cell(1, i, v)
        c.number_format = "dd/mm/yyyy hh:mm"
    wb.save(path)


def main():
    RA.mkdir(parents=True, exist_ok=True)
    kho(RA / "kho.xlsx")
    lo(RA / "kho.xlsx", RA / "kho_lo.xlsx")
    # kho_tay cần một file có sharedStrings: lấy bản LibreOffice (luôn có sst).
    tay(RA / "kho_lo.xlsx", RA / "kho_tay.xlsx")
    ky_1904(RA / "kho_1904.xlsx")
    for ten in ("kho", "kho_lo", "kho_tay", "kho_1904"):
        sys.argv = ["dump", str(RA / f"{ten}.xlsx"), str(RA / f"{ten}.json")]
        dump_excel.main()
        print(f"ghi {ten}.xlsx + {ten}.json", file=sys.stderr)


if __name__ == "__main__":
    main()
