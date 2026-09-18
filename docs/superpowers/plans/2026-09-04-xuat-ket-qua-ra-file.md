# Xuất kết quả ra file Excel — Kế hoạch triển khai

> **Trạng thái: ĐÃ SHIP — đối soát 2026-09-18.**
> Bằng chứng: `app/export.py` (`build`, `open_in_explorer`); route `export` +
> `open_export` trong `app/api.py`; `outputs/` trong `.gitignore`;
> `frontend/src/features/search/{useTick.ts,useExport.ts,ExportDialog.tsx,export.css}`;
> prop `missing` trong `List.tsx`; README mục "Xuất ra file";
> `tests/test_xuat_file.py` (28 test) xanh.
> Commit: `6a99393`, `75f6436`, `200a824`, `cff1530`, `8d2b451`, `75c6ce7`.


> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Xuất kết quả tra cứu ra file `.xlsx` trong `outputs/`, bấm một cái mở Explorer và highlight file đó.

**Architecture:** Một module Python thuần (`app/export.py`) đọc SQLite và ghi `.xlsx` bằng openpyxl — không biết gì về HTTP. Hai endpoint mỏng bọc quanh nó. Phía React thêm tick chọn vào hai chế độ của khung Kết quả, một nút Xuất, và một hộp thoại ba trạng thái.

**Tech Stack:** Python 3.10 + openpyxl (đã là dependency duy nhất của dự án) · React 19 + TypeScript · unittest · Vitest

**Spec:** `docs/superpowers/specs/2026-09-04-xuat-ket-qua-ra-file-design.md`

## Global Constraints

- **Bốn cột, đúng thứ tự này:** Hãng (`brand`) · Nhóm sản phẩm (`category`) · Model (`model`) · Giá List (`list_price`).
- **Ô trống ≠ `N/A`.** SKU có nhưng cột chưa điền → ô **trống**. Mã dán vào không có trong danh mục → `N/A` ở ba cột Hãng/Nhóm/Giá List, cột Model giữ **nguyên văn** người dùng gõ.
- **Giá List ghi kiểu số** (`int`/`float`), định dạng `#,##0`. Không bao giờ ghi `0` thay cho ô trống.
- **Model ghi kiểu chuỗi tường minh.**
- **Tên file:** `ketqua-YYMMDD.xlsx`; trùng thì `ketqua-YYMMDD-2.xlsx`, `-3`… tới `-999`.
- **Tạo file bằng `open(path, "xb")`.** Không bao giờ kiểm-tồn-tại-rồi-ghi.
- **`open_export` chỉ nhận TÊN FILE**, khớp `^ketqua-\d{6}(-\d{1,3})?\.xlsx$`, rồi kiểm lại sau `resolve()` rằng đường dẫn nằm trong `OUT_DIR`.
- **Mọi chuỗi hiển thị bằng tiếng Việt**, theo giọng đang có trong dự án.
- **Chú thích giải thích VÌ SAO**, không mô tả lại code. Đây là quy ước xuyên suốt repo này.
- Chạy test Python: `python -m unittest discover -s tests`
- Chạy test giao diện: `cd frontend && npx vitest run`

---

### Task 1: `app/export.py` — dựng bảng và ghi file

**Files:**
- Create: `app/export.py`
- Create: `tests/test_xuat_file.py`
- Modify: `.gitignore` (thêm `outputs/`)

**Interfaces:**
- Consumes: `app.search.search(conn, query, filters, limit, offset, order, direction)`, `app.search.lookup_many(conn, models)`, `app.db.open_db`
- Produces:
  - `export.OUT_DIR` — `pathlib.Path` trỏ tới `<gốc dự án>/outputs`
  - `export.COLUMNS` — `[("Hãng", "brand"), ("Nhóm sản phẩm", "category"), ("Model", "model"), ("Giá List", "list_price")]`
  - `export.build(conn, *, sku_ids=None, query=None, filters=None, order=None, direction=None, models=None) -> {"file": str, "rows": int, "missing": int}`
  - `export.NOT_FOUND` — hằng chuỗi `"N/A"`

- [x] **Step 1: Viết test thất bại cho ba đường vào**

Tạo `tests/test_xuat_file.py`:

```python
"""Xuất kết quả ra .xlsx.

Bộ này canh ba thứ mà mắt không thấy khi mở file: KIỂU của từng ô, phân biệt
giữa ô trống và "N/A", và việc không bao giờ ghi đè file cũ.
"""
import re
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import openpyxl

from app import clone, db, export
from tests.helpers import make_workbook, sku


class Nen(unittest.TestCase):
    """Dựng một DB thật từ Excel giả lập, và chuyển OUT_DIR sang thư mục tạm."""

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        xlsx = self.tmp / "master.xlsx"
        make_workbook(xlsx, [
            {"Hãng": "Tengen", "Nhóm sản phẩm": "MCB",
             "Model": "TG-001", "Giá List": 150000},
            {"Hãng": "Tengen", "Nhóm sản phẩm": "MCB",
             "Model": "TG-002", "Giá List": 90000},
            # Không có Giá List: ô TRỐNG, không phải 0.
            {"Hãng": "Shizuma", "Nhóm sản phẩm": "", "Model": "SZ-100"},
        ])
        self.conn = db.open_db(self.tmp / "test.db")
        clone.run(self.conn, str(xlsx), trigger="test")

        self._out_goc = export.OUT_DIR
        export.OUT_DIR = self.tmp / "outputs"

    def tearDown(self):
        export.OUT_DIR = self._out_goc
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def doc(self, ten):
        wb = openpyxl.load_workbook(export.OUT_DIR / ten)
        return wb, wb.active


class TestBaDuongVao(Nen):
    def test_theo_truy_van_lay_toan_bo_khong_phai_mot_trang(self):
        """Panel chỉ tải 60 dòng mỗi lượt. Xuất 60 dòng rồi gọi nó là "kết quả"
        là cái bẫy im lặng: file trông đúng, không báo lỗi, và thiếu phần còn
        lại."""
        r = export.build(self.conn, query="", filters={}, order="model",
                         direction="asc")
        self.assertEqual(r["rows"], 3)
        self.assertEqual(r["missing"], 0)

    def test_theo_sku_ids_chi_lay_dong_da_tick(self):
        ids = [p["sku_id"] for p in
               export._tim_theo_truy_van(self.conn, "", {}, "model", "asc")][:2]
        r = export.build(self.conn, sku_ids=ids)
        self.assertEqual(r["rows"], 2)

    def test_theo_models_giu_nguyen_thu_tu_da_dan(self):
        r = export.build(self.conn, models=["SZ-100", "TG-001"])
        _, ws = self.doc(r["file"])
        self.assertEqual([ws.cell(2, 3).value, ws.cell(3, 3).value],
                         ["SZ-100", "TG-001"])
```

- [x] **Step 2: Chạy để chắc chắn nó đỏ**

Chạy: `python -m unittest tests.test_xuat_file -v`
Kỳ vọng: `ModuleNotFoundError: No module named 'app.export'`

- [x] **Step 3: Viết `app/export.py`**

```python
"""Xuất kết quả tra cứu ra .xlsx.

Module này KHÔNG biết gì về HTTP: không nhận đường dẫn từ ngoài, không đọc
file Excel gốc. Nó đọc SQLite, ghi một file vào OUT_DIR, trả về tên file.

Ranh giới đó là có chủ đích. Endpoint bọc quanh nó chỉ còn việc chuyển tham số,
nên phần logic dễ sai nhất — kiểu ô, phân biệt trống với N/A, chống ghi đè —
kiểm thử được mà không cần dựng server.
"""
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
    holes = ",".join("?" * len(ids))
    rows = conn.execute(
        f"SELECT * FROM products WHERE sku_id IN ({holes})", ids).fetchall()
    theo_id = {r["sku_id"]: search._shape(r) for r in rows}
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


def _ghi(ws, hang):
    """Một dòng: (sản phẩm hoặc None, nguyên văn mã)."""
    sp, nguyen_van = hang
    if sp is None:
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
            for c, gt in enumerate(_ghi(ws, dong), start=1):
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
```

- [x] **Step 4: Chạy test, phải xanh**

Chạy: `python -m unittest tests.test_xuat_file -v`
Kỳ vọng: 3 test PASS

- [x] **Step 5: Thêm test cho kiểu ô và phân biệt trống/N-A**

Thêm vào `tests/test_xuat_file.py`:

```python
class TestKieuO(Nen):
    def test_gia_la_kieu_so_khong_phai_chuoi(self):
        """Ghi giá bằng chuỗi thì Excel không cộng được, không sắp xếp được,
        và người nhận phải tự sửa cả cột."""
        r = export.build(self.conn, models=["TG-001"])
        _, ws = self.doc(r["file"])
        self.assertIsInstance(ws.cell(2, 4).value, (int, float))
        self.assertEqual(ws.cell(2, 4).number_format, "#,##0")

    def test_model_la_kieu_chuoi(self):
        r = export.build(self.conn, models=["TG-001"])
        _, ws = self.doc(r["file"])
        self.assertIsInstance(ws.cell(2, 3).value, str)

    def test_o_trong_de_TRONG_khong_phai_so_khong(self):
        """SZ-100 có trong danh mục nhưng chưa có giá. Ghi 0 vào đó là bịa ra
        một cái giá bằng không."""
        r = export.build(self.conn, models=["SZ-100"])
        _, ws = self.doc(r["file"])
        self.assertIsNone(ws.cell(2, 4).value)
        self.assertIsNone(ws.cell(2, 2).value)   # Nhóm sản phẩm cũng trống

    def test_ma_khong_co_ghi_N_A_o_ba_cot_va_giu_nguyen_van(self):
        r = export.build(self.conn, models=["KHONG-CO-MA-NAY"])
        _, ws = self.doc(r["file"])
        self.assertEqual(ws.cell(2, 1).value, "N/A")
        self.assertEqual(ws.cell(2, 2).value, "N/A")
        self.assertEqual(ws.cell(2, 3).value, "KHONG-CO-MA-NAY")
        self.assertEqual(ws.cell(2, 4).value, "N/A")

    def test_ma_khong_co_nam_CUOI_bang(self):
        r = export.build(self.conn, models=["ZZZ-KHONG-CO", "TG-001"])
        _, ws = self.doc(r["file"])
        self.assertEqual(ws.cell(2, 3).value, "TG-001")
        self.assertEqual(ws.cell(3, 3).value, "ZZZ-KHONG-CO")
        self.assertEqual(r["missing"], 1)
        self.assertEqual(r["rows"], 2)

    def test_chi_mot_sheet(self):
        r = export.build(self.conn, models=["TG-001", "KHONG-CO"])
        wb, _ = self.doc(r["file"])
        self.assertEqual(wb.sheetnames, ["Ket qua"])
```

- [x] **Step 6: Chạy, phải xanh ngay**

Chạy: `python -m unittest tests.test_xuat_file -v`
Kỳ vọng: 9 test PASS (bước 3 đã cài đủ)

- [x] **Step 7: Thêm test đặt tên và chống ghi đè**

```python
class TestDatTen(Nen):
    def test_lan_dau_trong_ngay_khong_co_so_thu_tu(self):
        r = export.build(self.conn, models=["TG-001"])
        self.assertRegex(r["file"], r"^ketqua-\d{6}\.xlsx$")

    def test_ba_lan_trong_ngay_ra_ba_file_khong_de_nhau(self):
        tens = [export.build(self.conn, models=["TG-001"])["file"]
                for _ in range(3)]
        self.assertEqual(len(set(tens)), 3)
        for t in tens:
            self.assertTrue((export.OUT_DIR / t).is_file())
        self.assertRegex(tens[1], r"-2\.xlsx$")
        self.assertRegex(tens[2], r"-3\.xlsx$")

    def test_thu_muc_duoc_tao_khi_can(self):
        self.assertFalse(export.OUT_DIR.exists())
        export.build(self.conn, models=["TG-001"])
        self.assertTrue(export.OUT_DIR.is_dir())


class TestGitignore(unittest.TestCase):
    def test_outputs_khong_vao_git(self):
        """outputs/ là kết quả sinh ra, .xlsx binary, đổi mỗi lần chạy — cùng
        lý do với data/."""
        goc = Path(__file__).resolve().parent.parent
        self.assertIn("outputs/", (goc / ".gitignore").read_text(encoding="utf-8"))
```

- [x] **Step 8: Chạy — `TestGitignore` phải đỏ**

Chạy: `python -m unittest tests.test_xuat_file -v`
Kỳ vọng: `test_outputs_khong_vao_git` FAIL, 12 test còn lại PASS

- [x] **Step 9: Thêm `outputs/` vào `.gitignore`**

Sửa `.gitignore`, chèn ngay sau khối `data/`:

```
# ─── Kết quả xuất ra ───────────────────────────────────────
# File .xlsx sinh ra từ nút Xuất. Tái tạo được bất cứ lúc nào
# bằng cách tra lại và bấm Xuất; commit chúng là làm repo phình
# bằng binary mà diff không nói được gì.
outputs/
```

- [x] **Step 10: Chạy toàn bộ, phải xanh**

Chạy: `python -m unittest discover -s tests`
Kỳ vọng: OK, số test tăng thêm 13

- [x] **Step 11: Commit**

```bash
git add app/export.py tests/test_xuat_file.py .gitignore
git commit -m "Xuất kết quả ra .xlsx: module dựng bảng và ghi file"
```

---

### Task 2: Hai endpoint và ba lớp chặn đường dẫn

**Files:**
- Modify: `app/api.py` (thêm hai hàm và hai dòng vào `ROUTES`)
- Modify: `app/export.py` (thêm `open_in_explorer`)
- Modify: `tests/test_xuat_file.py` (thêm lớp test)
- Modify: `tests/test_api.py` (thêm test định tuyến)

**Interfaces:**
- Consumes: `export.build`, `export.OUT_DIR`
- Produces:
  - `export.TEN_HOP_LE` — `re.Pattern` khớp `^ketqua-\d{6}(-\d{1,3})?\.xlsx$`
  - `export.open_in_explorer(ten: str) -> None` — ném `ValueError` nếu tên không hợp lệ, `FileNotFoundError` nếu file không có, `RuntimeError` nếu không phải Windows
  - Endpoint `export` → `{file, rows, missing}`
  - Endpoint `open_export` → `{ok: True}`

- [x] **Step 1: Viết test thất bại cho ba lớp chặn**

Thêm vào `tests/test_xuat_file.py`:

```python
class TestChanDuongDan(Nen):
    """Đây là chỗ DUY NHẤT trong dự án mà một request HTTP sinh ra một tiến
    trình. Nó phải được canh chặt hơn mọi endpoint khác."""

    def test_tu_choi_vuot_thu_muc(self):
        for xau in ("../data/productplanner.db",
                    "..\\data\\productplanner.db",
                    "/etc/passwd",
                    "C:\\Windows\\System32\\calc.exe",
                    "ketqua-260904.xlsx/../../x"):
            with self.subTest(ten=xau):
                with self.assertRaises(ValueError):
                    export.open_in_explorer(xau)

    def test_tu_choi_ten_khong_khop_mau(self):
        for xau in ("bao-cao.xlsx", "ketqua.xlsx", "ketqua-26090.xlsx",
                    "ketqua-260904.exe", "ketqua-260904-1234.xlsx", ""):
            with self.subTest(ten=xau):
                with self.assertRaises(ValueError):
                    export.open_in_explorer(xau)

    def test_ten_dung_mau_nhung_file_khong_co(self):
        export.OUT_DIR.mkdir(parents=True, exist_ok=True)
        with self.assertRaises(FileNotFoundError):
            export.open_in_explorer("ketqua-260904.xlsx")
```

- [x] **Step 2: Chạy để chắc chắn nó đỏ**

Chạy: `python -m unittest tests.test_xuat_file.TestChanDuongDan -v`
Kỳ vọng: FAIL với `AttributeError: module 'app.export' has no attribute 'open_in_explorer'`

- [x] **Step 3: Thêm `open_in_explorer` vào `app/export.py`**

Thêm `import re`, `import subprocess`, `import sys` ở đầu file, và cuối file:

```python
#: Mẫu tên file được phép mở.
#:
#: Mẫu này KHÔNG chứa "/", "\", ".." hay dấu hai chấm — nên mọi phép vượt thư
#: mục chết ngay ở bước so khớp, trước khi có bất kỳ thao tác đường dẫn nào.
TEN_HOP_LE = re.compile(r"^ketqua-\d{6}(-\d{1,3})?\.xlsx$")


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
            "Chỉ mở được thư mục trên Windows. File đã tạo xong tại "
            f"{duong_dan}")

    # /select, có dấu phẩy dính liền là đúng cú pháp của explorer.exe, không
    # phải lỗi đánh máy. Tách ra thành hai tham số thì nó mở My Documents.
    subprocess.Popen(["explorer", f"/select,{duong_dan}"])
```

- [x] **Step 4: Chạy test, phải xanh**

Chạy: `python -m unittest tests.test_xuat_file.TestChanDuongDan -v`
Kỳ vọng: 3 test PASS

- [x] **Step 5: Viết test thất bại cho hai endpoint**

Thêm vào `tests/test_api.py`:

```python
    def test_co_endpoint_xuat_va_mo_thu_muc(self):
        from app import api
        self.assertIn("export", api.ROUTES)
        self.assertIn("open_export", api.ROUTES)

    def test_mo_thu_muc_bao_loi_ro_rang_thay_vi_no(self):
        """Tên xấu phải ra thông báo đọc được, không phải ValueError trần
        kèm traceback — người dùng cuối là người đọc chuỗi này."""
        from app import api
        body, code = api.handle(self.conn, "open_export", {"file": "../x"})
        self.assertEqual(code, 400)
        self.assertIn("không hợp lệ", body["error"])
```

- [x] **Step 6: Chạy để chắc chắn nó đỏ**

Chạy: `python -m unittest tests.test_api -v`
Kỳ vọng: FAIL — `'export' not found in ROUTES`

- [x] **Step 7: Thêm hai endpoint vào `app/api.py`**

Thêm `export` vào dòng import đầu file, rồi thêm hai hàm ngay trước `ROUTES`:

```python
def do_export(conn, p):
    return export.build(
        conn,
        sku_ids=p.get("sku_ids"),
        query=p.get("query"),
        filters=p.get("filters"),
        order=p.get("order"),
        direction=p.get("direction"),
        models=p.get("models"),
    )


def do_open_export(conn, p):
    # ValueError bắt riêng để ra HTTP 400 kèm thông báo đọc được, thay vì rơi
    # xuống handler chung và thành 500 "ValueError: ...".
    try:
        export.open_in_explorer(p.get("file"))
    except ValueError as exc:
        return {"error": str(exc)}
    return {"ok": True}
```

Thêm vào dict `ROUTES`:

```python
    "export": do_export,
    "open_export": do_open_export,
```

Sửa `handle` để lỗi có khoá `error` trả về 400 thay vì 200 — tìm đoạn:

```python
        return fn(conn, payload or {}), 200
```

đổi thành:

```python
        ket_qua = fn(conn, payload or {})
        # Hàm trả về {"error": ...} là lỗi do người dùng gửi sai, không phải
        # sự cố máy chủ. Trả 200 kèm error thì client phải đoán, và mọi thứ
        # nhìn như thành công trong tab Network.
        if isinstance(ket_qua, dict) and ket_qua.get("error"):
            return ket_qua, 400
        return ket_qua, 200
```

- [x] **Step 8: Chạy toàn bộ test Python**

Chạy: `python -m unittest discover -s tests`
Kỳ vọng: OK. Nếu có test cũ đỏ vì đổi mã trạng thái, sửa test đó cho khớp — endpoint `product` và `run_detail` cũng trả `{"error": ...}` khi không tìm thấy, và 400 là mã đúng cho chúng.

- [x] **Step 9: Commit**

```bash
git add app/api.py app/export.py tests/test_xuat_file.py tests/test_api.py
git commit -m "Hai endpoint xuất file, ba lớp chặn đường dẫn cho open_export"
```

---

### Task 3: Client API và kiểu dữ liệu

**Files:**
- Modify: `frontend/src/services/api.ts`
- Modify: `frontend/src/services/types.ts`
- Modify: `frontend/src/test/server.ts`

**Interfaces:**
- Produces:
  - `types.ExportResult` — `{ file: string; rows: number; missing: number }`
  - `api.exportFile(p: {sku_ids?: number[]; query?: string; filters?: SearchFilters; order?: string; direction?: SortDir; models?: string[]}) => Promise<ExportResult>`
  - `api.openExport(file: string) => Promise<{ ok: true }>`

- [x] **Step 1: Thêm kiểu vào `types.ts`**

```typescript
export interface ExportResult {
  file: string
  rows: number
  /** Số dòng "không tìm thấy" trong file. 0 nghĩa là mọi mã đều khớp. */
  missing: number
}
```

- [x] **Step 2: Thêm hai hàm vào `api.ts`**

Thêm `ExportResult` vào khối import kiểu, rồi thêm vào object `api`:

```typescript
  exportFile: (p: {
    sku_ids?: number[]
    query?: string
    filters?: SearchFilters
    order?: string
    direction?: SortDir
    models?: string[]
  }) => post<ExportResult>('export', p),

  openExport: (file: string) => post<{ ok: true }>('open_export', { file }),
```

- [x] **Step 3: Dạy server giả lập trả lời hai endpoint mới**

Trong `frontend/src/test/server.ts`, thêm vào bảng phản hồi:

```typescript
  export: { file: 'ketqua-260904.xlsx', rows: 3, missing: 1 },
  open_export: { ok: true },
```

- [x] **Step 4: Chạy test giao diện, phải vẫn xanh**

Chạy: `cd frontend && npx vitest run`
Kỳ vọng: mọi test cũ PASS, chưa có test mới

- [x] **Step 5: Commit**

```bash
git add frontend/src/services frontend/src/test/server.ts
git commit -m "Client API cho xuất file"
```

---

### Task 4: Mã không tìm thấy thành dòng nằm cuối bảng

**Files:**
- Modify: `frontend/src/features/search/LookupPanel.tsx`
- Modify: `frontend/src/features/search/lookup.css`
- Modify: `frontend/src/components/List.tsx` (thêm prop `missing` vào `Row`)
- Modify: `frontend/src/components/list.css`
- Modify: `frontend/src/test/app.test.tsx`
- Modify: `README.md`

**Interfaces:**
- Consumes: `LookupResult` (đã có `items` và `missing`, cả hai theo thứ tự đã dán)
- Produces: `Row` nhận thêm prop `missing?: boolean`

- [x] **Step 1: Viết test thất bại**

Sửa bài đang có trong `tests` Vitest — tìm `'tra và tách rõ mã tìm thấy với mã không có'` trong `frontend/src/test/app.test.tsx` và thay bằng:

```typescript
  it('mã không tìm thấy thành dòng thường, nằm CUỐI bảng', async () => {
    const user = await boot()
    await user.type(await toMulti(user),
      'KHONG-TON-TAI{Enter}MV520G1-4T0.75B{Enter}TGM1NE-160L/3300 160A')
    await user.click(screen.getByRole('button', { name: /^Tra 3$/ }))

    const p = panel(/Tra nhiều mã/)
    const dong = await within(p).findAllByRole('button', { name: /MV520|TGM1NE|KHONG-TON-TAI/ })
    // Một bảng, một thứ tự: tìm thấy trước, không tìm thấy sau.
    expect(dong[dong.length - 1]).toHaveTextContent('KHONG-TON-TAI')
    expect(dong[dong.length - 1]).toHaveTextContent(/không tìm thấy/)
  })

  it('dòng tóm tắt ở đầu panel vẫn nói ngay có bao nhiêu mã hỏng', async () => {
    const user = await boot()
    await user.type(await toMulti(user), 'KHONG-TON-TAI{Enter}MV520G1-4T0.75B')
    await user.click(screen.getByRole('button', { name: /^Tra 2$/ }))

    const p = panel(/Tra nhiều mã/)
    expect(await within(p).findByRole('button', { name: /1 mã không tìm thấy/ }))
      .toBeInTheDocument()
  })
```

- [x] **Step 2: Chạy để chắc chắn nó đỏ**

Chạy: `cd frontend && npx vitest run -t "nằm CUỐI bảng"`
Kỳ vọng: FAIL — dòng cuối hiện đang là `TGM1NE...`, và `KHONG-TON-TAI` đang nằm trong khối `lk__miss` ở đầu

- [x] **Step 3: Thêm prop `missing` vào `Row`**

Trong `frontend/src/components/List.tsx`, sửa `Row`:

```typescript
export function Row({ color, title, sub, value, tone, missing, onClick }: {
  color?: string
  title: string
  sub?: string | null
  value?: ReactNode
  tone?: 'warn' | 'err' | 'plain'
  /** Mã người dùng dán vào nhưng không có trong danh mục. */
  missing?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      className={`lrow ${missing ? 'is-missing' : ''}`}
      style={color ? { ['--bc' as string]: color } : undefined}
      onClick={onClick}
      // Dòng không tìm thấy không mở được card — không có SKU nào để mở.
      disabled={missing}
    >
```

Phần còn lại của `Row` giữ nguyên.

Thêm vào `frontend/src/components/list.css`:

```css
/* Dòng của một mã không có trong danh mục. Nhạt đi và bỏ con trỏ tay: nó
   không bấm được, vì không có SKU nào để mở. */
.lrow.is-missing { cursor: default; opacity: .72; }
.lrow.is-missing .lrow__m { color: var(--tx-2); }
```

- [x] **Step 4: Sửa `LookupPanel` — một bảng, tóm tắt bấm được ở đầu**

Thay toàn bộ khối `{!loading && !error && result && (...)}` bằng:

```tsx
        {!loading && !error && result && (
          <>
            {/* Tóm tắt ở đầu, chi tiết ở cuối.
                Mã không tìm thấy trước đây là một khối riêng ĐỨNG ĐẦU panel.
                Giờ chúng là dòng thường nằm cuối cùng một bảng, vì panel này
                là bản xem trước của file sắp xuất và một bảng chỉ có một thứ
                tự. Con số vẫn đập vào mắt ngay ở đây; bấm vào là nhảy xuống. */}
            {result.missing.length > 0 && (
              <button type="button" className="lk__jump"
                      onClick={() => {
                        document.querySelector('.lrow.is-missing')
                          ?.scrollIntoView({ block: 'center' })
                      }}>
                <Warning size={13} weight="fill" aria-hidden="true" />
                {count(result.missing.length)} mã không tìm thấy
                <span className="lk__jhint">bấm để xem</span>
              </button>
            )}

            {result.items.length === 0 && result.missing.length === 0 ? (
              <Empty>Không mã nào trong danh sách khớp danh mục.</Empty>
            ) : (
              <>
                <ListHead left="Mã" right="Giá List" />
                <div className="lst">
                  {result.items.map((hit) => {
                    const p = hit.product
                    const price = p.list_price as number | null
                    const gone = p.is_present === 0
                    return (
                      <Row
                        key={p.sku_id}
                        color={`var(${brandVar(p.brand as string)})`}
                        title={p.model}
                        sub={gone
                          ? 'đã rời khỏi Excel'
                          : (p.product_name as string) || (p.series as string)}
                        value={price ? num(price) : 'chưa có giá'}
                        tone={price ? 'plain' : 'warn'}
                        onClick={() => onOpen(p.sku_id)}
                      />
                    )
                  })}
                  {result.missing.map((m, i) => (
                    <Row key={`miss-${i}`} title={m} sub="không tìm thấy"
                         value="không tìm thấy" tone="warn" missing />
                  ))}
                </div>
              </>
            )}

            {result.duplicates.length > 0 && (
              <Note tone="warn">
                {count(result.duplicates.length)} mã bị lặp trong danh sách bạn dán,
                mỗi mã chỉ tra một lần: {result.duplicates.slice(0, 5).join(', ')}
                {result.duplicates.length > 5 && '…'}
              </Note>
            )}

            {result.overflow > 0 && (
              <Note tone="err">
                Danh sách vượt 500 mã. {count(result.overflow)} mã cuối bị bỏ qua.
                Chia nhỏ ra rồi tra lại.
              </Note>
            )}
          </>
        )}
```

Sửa luôn `panel__n` ở đầu panel để nó đếm cả dòng không tìm thấy:

```tsx
        {result && (
          <span className="panel__n">
            {count(result.items.length + result.missing.length)}
          </span>
        )}
```

- [x] **Step 5: Thêm CSS cho nút tóm tắt**

Trong `frontend/src/features/search/lookup.css`, xoá các quy tắc `.lk__miss`, `.lk__mt`, `.lk__codes` (không còn ai dùng) và thêm:

```css
/* Tóm tắt bấm được. Là <button> chứ không phải <p> vì nó thật sự làm một
   việc — cuộn tới dòng hỏng đầu tiên. */
.lk__jump {
  display: flex; align-items: center; gap: 7px; width: 100%;
  margin-bottom: 10px; padding: 8px 11px;
  border: 1px solid var(--warn); border-radius: 10px;
  background: var(--warn-s); color: var(--warn);
  font-family: inherit; font-size: 11.5px; text-align: left;
  cursor: pointer;
}
.lk__jhint { margin-left: auto; color: var(--tx-3); font-size: 10.5px; }
```

- [x] **Step 6: Chạy test, phải xanh**

Chạy: `cd frontend && npx vitest run`
Kỳ vọng: tất cả PASS

- [x] **Step 7: Sửa README cho khớp**

Trong `README.md`, mục **Tra nhiều mã**, thay đoạn:

```
**Mã không tìm thấy hiện lên TRƯỚC.** Đó là phần bạn phải đi xử lý; phần tìm
thấy thì bạn đã có sẵn trong danh sách của mình rồi.
```

bằng:

```
**Mã không tìm thấy nằm CUỐI bảng**, là những dòng bình thường với ba cột còn
lại ghi "không tìm thấy". Đầu panel có một dòng tóm tắt bấm được để nhảy thẳng
xuống chúng.

Trước đây chúng là một khối riêng đứng đầu. Đổi vì panel này giờ là **bản xem
trước của file sắp xuất** — một bảng thì chỉ có một thứ tự, và hai khối tách
rời trên màn mà hợp nhất trong file là hai thứ khác nhau đội cùng một tên.
```

- [x] **Step 8: Commit**

```bash
git add frontend/src README.md
git commit -m "Mã không tìm thấy thành dòng nằm cuối bảng, tóm tắt bấm được ở đầu"
```

---

### Task 5: Tick chọn ở hai chế độ của khung Kết quả

**Files:**
- Create: `frontend/src/features/search/useTick.ts`
- Modify: `frontend/src/components/List.tsx`
- Modify: `frontend/src/components/list.css`
- Modify: `frontend/src/features/search/ResultsPanel.tsx`
- Modify: `frontend/src/features/search/LookupPanel.tsx`
- Modify: `frontend/src/test/app.test.tsx`

**Interfaces:**
- Produces:
  - `useTick(resetKey: string) => { picked: Set<number>; toggle(id: number): void; setAll(ids: number[]): void; clear(): void; count: number }`
  - `Row` nhận thêm `ticked?: boolean` và `onTick?: () => void`
  - `TickAll` — component dòng điều khiển

- [x] **Step 1: Viết test thất bại**

Thêm vào `frontend/src/test/app.test.tsx`:

```typescript
describe('Tick chọn', () => {
  it('tick một dòng thì hiện số đã chọn', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520')
    const p = panel(/Kết quả/)
    const o = await within(p).findAllByRole('checkbox')
    await user.click(o[1])   // o[0] là "Chọn tất cả"
    expect(within(p).getByText(/Đã chọn 1/)).toBeInTheDocument()
  })

  it('chọn tất cả rồi bỏ chọn', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520')
    const p = panel(/Kết quả/)
    const all = await within(p).findByLabelText('Chọn tất cả')
    await user.click(all)
    expect(within(p).getByText(/Đã chọn/)).toBeInTheDocument()
    await user.click(all)
    expect(within(p).queryByText(/Đã chọn/)).not.toBeInTheDocument()
  })

  it('đổi từ khoá thì tick bị xoá sạch', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520')
    const p = panel(/Kết quả/)
    await user.click((await within(p).findAllByRole('checkbox'))[1])
    expect(within(p).getByText(/Đã chọn 1/)).toBeInTheDocument()

    // Giữ tick của một tập kết quả cũ là cách tạo ra một file chứa những
    // dòng người dùng không còn nhìn thấy.
    await user.clear(screen.getByLabelText('Tra cứu'))
    await user.type(screen.getByLabelText('Tra cứu'), 'TGM')
    await waitFor(() =>
      expect(within(panel(/Kết quả/)).queryByText(/Đã chọn/)).not.toBeInTheDocument())
  })
})
```

- [x] **Step 2: Chạy để chắc chắn nó đỏ**

Chạy: `cd frontend && npx vitest run -t "Tick chọn"`
Kỳ vọng: FAIL — không tìm thấy checkbox nào

- [x] **Step 3: Viết `useTick.ts`**

```typescript
/** Tick chọn dòng để xuất.
 *
 *  State của RIÊNG panel, không đẩy lên store. Cùng lý do đã ghi trong
 *  store.tsx: mỗi cú tick mà làm render lại cả app thì kéo theo cả trống 3D.
 */
import { useCallback, useEffect, useState } from 'react'

export function useTick(resetKey: string) {
  const [picked, setPicked] = useState<Set<number>>(() => new Set())

  // Đổi từ khoá, bộ lọc hay thứ tự sắp xếp là XOÁ SẠCH tick. Giữ lại tick của
  // một tập kết quả cũ là cách tạo ra một file chứa những dòng người dùng
  // không còn nhìn thấy — file trông đúng, và sai ở chỗ không ai kiểm.
  useEffect(() => { setPicked(new Set()) }, [resetKey])

  const toggle = useCallback((id: number) => {
    setPicked((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id); else n.add(id)
      return n
    })
  }, [])

  const setAll = useCallback((ids: number[]) => {
    setPicked((s) => (s.size >= ids.length ? new Set() : new Set(ids)))
  }, [])

  const clear = useCallback(() => setPicked(new Set()), [])

  return { picked, toggle, setAll, clear, count: picked.size }
}
```

- [x] **Step 4: Thêm ô tick vào `Row` và component `TickAll`**

Trong `frontend/src/components/List.tsx`, sửa `Row` để nhận thêm hai prop và render ô tick **ngoài** thẻ `<button>` — nút lồng trong nút là HTML không hợp lệ và trình duyệt sẽ tự gỡ:

```tsx
export function Row({ color, title, sub, value, tone, missing, ticked, onTick, onClick }: {
  color?: string
  title: string
  sub?: string | null
  value?: ReactNode
  tone?: 'warn' | 'err' | 'plain'
  missing?: boolean
  ticked?: boolean
  onTick?: () => void
  onClick?: () => void
}) {
  const row = (
    <button
      type="button"
      className={`lrow ${missing ? 'is-missing' : ''}`}
      style={color ? { ['--bc' as string]: color } : undefined}
      onClick={onClick}
      disabled={missing}
    >
      <span className="lrow__l">
        <span className="lrow__m">
          {color && <i aria-hidden="true" />}
          {title}
        </span>
        {sub ? <span className="lrow__s">{sub}</span> : null}
      </span>
      {value !== undefined && (
        <span className={`lrow__v ${tone ? `is-${tone}` : ''}`}>{value}</span>
      )}
    </button>
  )

  if (!onTick) return row
  return (
    <div className="lrow__wrap">
      <input type="checkbox" className="lrow__tick" checked={!!ticked}
             onChange={onTick} aria-label={`Chọn ${title}`} />
      {row}
    </div>
  )
}

export function TickAll({ total, picked, onAll, onClear }: {
  total: number; picked: number; onAll: () => void; onClear: () => void
}) {
  return (
    <div className="lst__tick">
      <input type="checkbox" checked={picked > 0 && picked >= total}
             onChange={onAll} aria-label="Chọn tất cả" />
      <span>Chọn tất cả</span>
      {picked > 0 && (
        <>
          <b>Đã chọn {picked.toLocaleString('vi-VN')}</b>
          <button type="button" onClick={onClear}>Bỏ chọn</button>
        </>
      )}
    </div>
  )
}
```

Thêm vào `frontend/src/components/list.css`:

```css
.lrow__wrap { display: flex; align-items: center; gap: 9px; }
.lrow__wrap .lrow { flex: 1; min-width: 0; }
.lrow__tick { flex: none; width: 14px; height: 14px; cursor: pointer; accent-color: var(--sakura); }

.lst__tick {
  display: flex; align-items: center; gap: 8px;
  padding: 7px 2px 8px;
  font-size: 11px; color: var(--tx-3);
}
.lst__tick input { width: 14px; height: 14px; cursor: pointer; accent-color: var(--sakura); }
.lst__tick b { margin-left: auto; color: var(--sakura); font-weight: 500; }
.lst__tick button {
  border: none; background: none; padding: 0;
  color: var(--tx-3); font-family: inherit; font-size: 11px;
  cursor: pointer; text-decoration: underline;
}
.lst__tick button:hover { color: var(--err); }
```

- [x] **Step 5: Gắn tick vào `ResultsPanel`**

Thêm vào `Props`: `tick: ReturnType<typeof useTick>`. Trong khối `items.length > 0`, chèn `<TickAll>` ngay trước `<ListHead>` và truyền `ticked`/`onTick` vào từng `Row`:

```tsx
            <TickAll
              total={items.length}
              picked={tick.count}
              onAll={() => tick.setAll(items.map((p) => p.sku_id))}
              onClear={tick.clear}
            />
            <ListHead left="Mã" right="Giá List" />
```

và trên mỗi `Row`:

```tsx
                    ticked={tick.picked.has(p.sku_id)}
                    onTick={() => tick.toggle(p.sku_id)}
```

Làm y hệt cho `LookupPanel`, nhưng **chỉ các dòng tìm thấy** mới có tick — dòng không tìm thấy không có `sku_id` để tick:

```tsx
              <TickAll
                total={result.items.length}
                picked={tick.count}
                onAll={() => tick.setAll(result.items.map((h) => h.product.sku_id))}
                onClear={tick.clear}
              />
```

- [x] **Step 6: Nối `useTick` vào `App.tsx`**

Trong `Cockpit`, thêm sau `const lk = useLookup()`:

```tsx
  // Khoá reset gói mọi thứ làm đổi tập kết quả. Đổi bất kỳ thứ nào trong đó
  // là tick cũ không còn nghĩa gì.
  const tickSearch = useTick(`${s.debQuery}|${JSON.stringify(s.filters)}|${s.order}|${s.direction}`)
  const tickLookup = useTick(lk.text)
```

Truyền `tick={tickSearch}` vào `ResultsPanel` và `tick={tickLookup}` vào `LookupPanel`.

- [x] **Step 7: Chạy test, phải xanh**

Chạy: `cd frontend && npx vitest run`
Kỳ vọng: tất cả PASS

- [x] **Step 8: Commit**

```bash
git add frontend/src
git commit -m "Tick chọn dòng ở hai chế độ của khung Kết quả"
```

---

### Task 6: Nút Xuất và hộp thoại ba trạng thái

**Files:**
- Create: `frontend/src/features/search/ExportDialog.tsx`
- Create: `frontend/src/features/search/export.css`
- Create: `frontend/src/features/search/useExport.ts`
- Modify: `frontend/src/features/search/ResultsPanel.tsx`
- Modify: `frontend/src/features/search/LookupPanel.tsx`
- Modify: `frontend/src/app/App.tsx`
- Modify: `frontend/src/test/app.test.tsx`
- Modify: `README.md`

**Interfaces:**
- Consumes: `api.exportFile`, `api.openExport`, `useTick`
- Produces:
  - `useExport() => { state: 'idle'|'busy'|'done'|'error'; result: ExportResult | null; error: string | null; openError: string | null; run(p): Promise<void>; open(): Promise<void>; close(): void }`
  - `<ExportDialog />` — hộp thoại, tự ẩn khi `state === 'idle'`

- [x] **Step 1: Viết test thất bại**

```typescript
describe('Xuất file', () => {
  const nutXuat = (p: HTMLElement) =>
    within(p).getByRole('button', { name: /^Xuất/ })

  it('chưa có kết quả thì không có nút Xuất', async () => {
    await boot()
    expect(screen.queryByRole('button', { name: /^Xuất/ })).not.toBeInTheDocument()
  })

  it('chưa tick thì gửi truy vấn, đã tick thì gửi danh sách id', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520')
    const p = panel(/Kết quả/)
    await within(p).findAllByRole('checkbox')

    await user.click(nutXuat(p))
    await waitFor(() => expect(srv.last('export')?.query).toBe('MV520'))
    expect(srv.last('export')?.sku_ids).toBeUndefined()

    await user.click(screen.getByRole('button', { name: /^Đóng$/ }))
    await user.click((await within(panel(/Kết quả/)).findAllByRole('checkbox'))[1])
    await user.click(nutXuat(panel(/Kết quả/)))
    await waitFor(() =>
      expect(Array.isArray(srv.last('export')?.sku_ids)).toBe(true))
  })

  it('xong thì hiện tên file và nút mở thư mục', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520')
    await within(panel(/Kết quả/)).findAllByRole('checkbox')
    await user.click(nutXuat(panel(/Kết quả/)))

    const hop = await screen.findByRole('dialog', { name: /Xuất file/ })
    expect(await within(hop).findByText(/ketqua-260904\.xlsx/)).toBeInTheDocument()
    expect(within(hop).getByRole('button', { name: /Mở thư mục/ })).toBeInTheDocument()
  })

  it('mở thư mục hỏng KHÔNG làm mất trạng thái Xong', async () => {
    const user = await boot()
    srv.fail('open_export', 'Chỉ mở được thư mục trên Windows')
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520')
    await within(panel(/Kết quả/)).findAllByRole('checkbox')
    await user.click(nutXuat(panel(/Kết quả/)))

    const hop = await screen.findByRole('dialog', { name: /Xuất file/ })
    await user.click(within(hop).getByRole('button', { name: /Mở thư mục/ }))

    // File đã nằm trên đĩa. Hai việc khác nhau, một cái hỏng không kéo cái kia.
    expect(await within(hop).findByText(/Chỉ mở được thư mục trên Windows/))
      .toBeInTheDocument()
    expect(within(hop).getByText(/ketqua-260904\.xlsx/)).toBeInTheDocument()
  })
})
```

- [x] **Step 2: Chạy để chắc chắn nó đỏ**

Chạy: `cd frontend && npx vitest run -t "Xuất file"`
Kỳ vọng: FAIL — không tìm thấy nút `Xuất`

- [x] **Step 3: Viết `useExport.ts`**

```typescript
/** Trạng thái của một lần xuất file. */
import { useCallback, useState } from 'react'
import { api, ApiError } from '@/services/api'
import type { ExportResult, SearchFilters, SortDir } from '@/services/types'

export type ExportState = 'idle' | 'busy' | 'done' | 'error'

export interface ExportInput {
  sku_ids?: number[]
  query?: string
  filters?: SearchFilters
  order?: string
  direction?: SortDir
  models?: string[]
}

export function useExport() {
  const [state, setState] = useState<ExportState>('idle')
  const [result, setResult] = useState<ExportResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  // Lỗi mở thư mục để RIÊNG. Nó không được phép đẩy hộp thoại về trạng thái
  // lỗi: file đã tạo xong và đang nằm trên đĩa, hai việc khác nhau.
  const [openError, setOpenError] = useState<string | null>(null)
  const [last, setLast] = useState<ExportInput | null>(null)

  const run = useCallback(async (p: ExportInput) => {
    setLast(p); setState('busy'); setError(null); setOpenError(null)
    try {
      setResult(await api.exportFile(p))
      setState('done')
    } catch (e: unknown) {
      setError(e instanceof ApiError ? e.message : String(e))
      setState('error')
    }
  }, [])

  const retry = useCallback(() => { if (last) void run(last) }, [last, run])

  const open = useCallback(async () => {
    if (!result) return
    setOpenError(null)
    try {
      await api.openExport(result.file)
    } catch (e: unknown) {
      setOpenError(e instanceof ApiError ? e.message : String(e))
    }
  }, [result])

  const close = useCallback(() => {
    setState('idle'); setResult(null); setError(null); setOpenError(null)
  }, [])

  return { state, result, error, openError, run, retry, open, close }
}
```

- [x] **Step 4: Viết `ExportDialog.tsx`**

```tsx
import { useCallback, useEffect } from 'react'
import { CheckCircle, FolderOpen, Warning, X } from '@phosphor-icons/react'
import { Spinner } from '@/components/Bits'
import { count } from '@/services/format'
import type { useExport } from './useExport'
import './export.css'

export function ExportDialog({ x }: { x: ReturnType<typeof useExport> }) {
  const { state, result, error, openError, retry, open, close } = x

  useEffect(() => {
    if (state === 'idle') return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { e.stopPropagation(); close() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [state, close])

  const onScrim = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) close()
  }, [close])

  if (state === 'idle') return null

  return (
    <div className="xp__scrim" onClick={onScrim}>
      <div className="xp" role="dialog" aria-modal="true" aria-label="Xuất file">
        <div className="xp__hd">
          <span>Xuất file</span>
          <button type="button" className="xp__x" onClick={close} aria-label="Đóng">
            <X size={11} weight="bold" />
          </button>
        </div>

        {/* Cố tình KHÔNG có thanh phần trăm. 2.490 dòng ghi xong dưới 200ms —
            thanh chạy được một frame rồi biến mất, trông như hỏng. */}
        {state === 'busy' && <Spinner label="Đang tạo file" />}

        {state === 'error' && (
          <>
            <p className="xp__err"><Warning size={14} weight="fill" /> {error}</p>
            <div className="xp__ft">
              <button type="button" className="xp__go" onClick={retry}>Thử lại</button>
              <button type="button" className="xp__no" onClick={close}>Đóng</button>
            </div>
          </>
        )}

        {state === 'done' && result && (
          <>
            <p className="xp__ok"><CheckCircle size={14} weight="fill" /> Đã tạo xong</p>
            <p className="xp__file mono">{result.file}</p>
            <p className="xp__meta">
              {count(result.rows)} dòng
              {result.missing > 0 && ` · ${count(result.missing)} mã không tìm thấy`}
            </p>
            {openError && <p className="xp__warn">{openError}</p>}
            <div className="xp__ft">
              <button type="button" className="xp__go" onClick={() => void open()}>
                <FolderOpen size={13} weight="fill" /> Mở thư mục
              </button>
              <button type="button" className="xp__no" onClick={close}>Đóng</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
```

- [x] **Step 5: Viết `export.css`**

```css
.xp__scrim {
  position: fixed; inset: 0; z-index: 60;
  display: grid; place-items: center;
  background: rgb(45 20 45 / .34);
}
.xp {
  width: min(360px, calc(100vw - 32px));
  padding: 13px 15px 14px;
  background: linear-gradient(168deg, var(--panel-a), var(--panel-b));
  border: 1px solid var(--line-2); border-radius: var(--r-lg);
  box-shadow: var(--shadow);
  /* Hộp thoại tự ghim đục: nó nổi trên panel, nên độ trong cộng dồn hai lần
     và ở mức thấp thì tên file không còn đọc được. */
  --panel-op: 1;
}
.xp__hd {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 11px; padding-bottom: 9px;
  border-bottom: 1px solid var(--line);
  font-size: 12px; font-weight: 500; color: var(--tx);
}
.xp__x {
  width: 20px; height: 20px; display: grid; place-items: center;
  border: none; background: none; color: var(--tx-3); cursor: pointer;
}
.xp__x:hover { color: var(--err); }
.xp__ok   { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--ok); }
.xp__err  { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--err); }
.xp__warn { margin-top: 8px; font-size: 11px; color: var(--warn); }
.xp__file { margin-top: 9px; font-size: 12.5px; color: var(--tx); word-break: break-all; }
.xp__meta { margin-top: 3px; font-size: 11px; color: var(--tx-3); }
.xp__ft { display: flex; gap: 8px; margin-top: 14px; }
.xp__go {
  display: inline-flex; align-items: center; gap: 6px;
  height: 30px; padding: 0 14px;
  border: 1px solid var(--sakura); border-radius: 100px;
  background: var(--sakura-dim); color: var(--sakura);
  font-family: inherit; font-size: 11.5px; cursor: pointer;
}
.xp__no {
  height: 30px; padding: 0 14px; margin-left: auto;
  border: 1px solid var(--line-2); border-radius: 100px;
  background: none; color: var(--tx-3);
  font-family: inherit; font-size: 11.5px; cursor: pointer;
}
```

- [x] **Step 6: Gắn nút Xuất vào hai panel**

Trong `ResultsPanel`, thêm prop `onExport: () => void` và chèn nút cạnh nút Xoá:

```tsx
        {items.length > 0 && (
          <button type="button" className="panel__clear" onClick={onExport}
                  title="Xuất ra file Excel trong outputs/">
            <DownloadSimple size={13} aria-hidden="true" />
            Xuất {tick.count > 0 ? count(tick.count) : count(total)}
          </button>
        )}
```

Import `DownloadSimple` từ `@phosphor-icons/react`. Làm y hệt cho `LookupPanel`, với `total` thay bằng `result.items.length + result.missing.length`.

- [x] **Step 7: Nối vào `App.tsx`**

```tsx
  const xp = useExport()

  const exportSearch = useCallback(() => {
    void xp.run(tickSearch.count > 0
      ? { sku_ids: [...tickSearch.picked] }
      : { query: s.debQuery, filters: s.filters, order: s.order, direction: s.direction })
  }, [xp, tickSearch, s.debQuery, s.filters, s.order, s.direction])

  const exportLookup = useCallback(() => {
    void xp.run(tickLookup.count > 0
      ? { sku_ids: [...tickLookup.picked] }
      : { models: lk.codes })
  }, [xp, tickLookup, lk.codes])
```

Truyền `onExport` vào hai panel, và render `<ExportDialog x={xp} />` cạnh `<ProductCard>` ở cuối `Cockpit`.

- [x] **Step 8: Chạy toàn bộ test giao diện**

Chạy: `cd frontend && npx vitest run`
Kỳ vọng: tất cả PASS

- [x] **Step 9: Cập nhật README**

Thêm mục mới sau **Tra nhiều mã**:

```markdown
### Xuất ra file

Nút **Xuất** ở khung Kết quả, cả hai chế độ. Ghi `.xlsx` vào `outputs/`, tên
`ketqua-260904.xlsx` — trùng ngày thì thêm `-2`, `-3`.

Bốn cột: **Hãng · Nhóm sản phẩm · Model · Giá List**.

**Chưa tick dòng nào thì xuất TOÀN BỘ kết quả khớp**, không phải 60 dòng đang
hiện. Tìm `TGM` ra 400 kết quả mà mới tải 60 — xuất 60 rồi gọi nó là "kết quả"
là một cái bẫy im lặng. Tick vài dòng thì chỉ xuất đúng những dòng đó.

Đổi từ khoá hay bộ lọc là tick bị xoá sạch: giữ lại tick của một tập kết quả cũ
sẽ tạo ra file chứa những dòng bạn không còn nhìn thấy.

**Ô trống và `N/A` là hai thứ khác nhau.** Ô trống nghĩa là có mặt hàng nhưng
chưa ai điền giá — việc phải làm là đi hỏi giá. `N/A` nghĩa là mã đó không có
trong danh mục — việc phải làm là kiểm lại mã.

Xuất xong, bấm **Mở thư mục** là Explorer mở ra với file đã được chọn sẵn.
Mở thư mục hỏng không làm việc xuất thành hỏng — file đã nằm trên đĩa rồi.

`outputs/` không vào git. Xoá cả thư mục cũng không mất gì: tra lại và bấm Xuất.
```

Xoá dòng **Xuất kết quả ra file** khỏi mục **Chưa có**.

- [x] **Step 10: Chạy đủ ba bộ và build lại `web/`**

```bash
python -m unittest discover -s tests
cd frontend && npx vitest run && npm run build
```

Kỳ vọng: cả hai bộ OK, `web/` có file mới. Xoá file `assets/` cũ không còn được `index.html` trỏ tới.

- [x] **Step 11: Commit**

```bash
git add frontend/src README.md web/
git commit -m "Nút Xuất và hộp thoại ba trạng thái"
```

---

## Tự rà lại

**Spec coverage.** Bốn cột → Task 1. Ô trống vs `N/A` → Task 1 bước 5. Xuất toàn bộ vs đã tick → Task 1 bước 1, Task 6 bước 1. Mã không tìm thấy nằm cuối → Task 4. Một sheet → Task 1 bước 5. Đặt tên và chống ghi đè → Task 1 bước 7. `outputs/` vào gitignore → Task 1 bước 9. Ba lớp chặn đường dẫn → Task 2. Tick chọn → Task 5. Nút Xuất, hộp thoại ba trạng thái, mở thư mục hỏng không kéo theo → Task 6. Dòng tóm tắt bấm được → Task 4 bước 4.

**Không có placeholder.** Mọi bước có code thật hoặc lệnh chạy được.

**Nhất quán tên.** `export.build` · `export.open_in_explorer` · `export.OUT_DIR` · `export.TEN_HOP_LE` · `export.NOT_FOUND` · `useTick` · `useExport` · `ExportDialog` · `TickAll` — dùng cùng một tên ở mọi task.

**Một chỗ cần chú ý khi làm Task 2 bước 8:** đổi `handle` để `{"error": ...}` trả 400 sẽ động vào endpoint `product` và `run_detail` — hai chỗ đó trả `{"error": "Không tìm thấy..."}`. Test cũ có thể đang khẳng định mã 200. 400 là mã đúng; sửa test cho khớp chứ đừng nới `handle`.
