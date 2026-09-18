# Clone không mất cột — Kế hoạch triển khai

> **Trạng thái: ĐÃ SHIP — đối soát 2026-09-18.**
> Bằng chứng: `columns.col_index_to_letter`, `PERM_SLOTS`, `find_permission_blocks`;
> `Column` dùng `(block, slot)`; nhãn extra có hậu tố chữ cột;
> `tests/test_cot_phan_quyen.py::TestBatBienKhongMatCot` (14 test) chạy xanh.
> Commit: `374eace`, `0de120d`, `342a425`, `b502586`, `7a9b99a`.
> Task 5 (vận hành): README đã có mục "dò động", bản sao lưu tạm
> `data/productplanner.db.truoc-sua-cot` đã xoá.


> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mọi cột có tiêu đề trong Excel tới được đúng một chỗ trong DB, không cột nào đè cột nào.

**Architecture:** Thay việc định vị 16 cột phân quyền bằng chữ cột ghi cứng (`"AN"`, `"AV"`…) bằng việc dò mẫu tám tên liên tiếp trong hàng tiêu đề. Thêm hậu tố chữ cột cho khoá `extra` khi tên trùng. Một test đo bất biến bằng phép cộng.

**Tech Stack:** Python 3.10, thư viện chuẩn, `openpyxl`, `unittest`.

**Spec:** `docs/superpowers/specs/2026-08-28-clone-khong-mat-cot-design.md`

## Global Constraints

- Tool **không bao giờ ghi vào file `.xlsx`**. Mọi thao tác Excel là chỉ đọc.
- Chỉ dùng thư viện chuẩn cộng `openpyxl`. Không thêm dependency mới.
- Tên hàm, biến, docstring và commit message viết bằng tiếng Việt, theo đúng lối đang dùng trong `app/` và `tests/`.
- `map_headers(header_row)` phải còn gọi được với một tham số. Tham số thứ hai là tuỳ chọn.
- Không đụng `db.py`, `search.py`, `overview.py`, `api.py`, `server.py`, hay bất kỳ file nào trong `frontend/`.
- Chạy toàn bộ test bằng `python -m unittest discover -s tests` từ thư mục gốc `productplanner/`.
- Hiện có **157 test Python** đang xanh. Không được làm đỏ test nào.

---

## Cấu trúc file

| File | Trạng thái | Trách nhiệm |
|---|---|---|
| `app/columns.py` | Sửa | Ánh xạ tiêu đề Excel → tên kỹ thuật. Thêm việc dò khối và sinh khoá `extra` duy nhất |
| `app/clone.py` | Sửa | Đọc sheet. Chỉ thêm việc giữ hàng 1 và truyền xuống |
| `tests/helpers.py` | Sửa | Dựng workbook giả lập. Thêm khả năng dựng hai khối phân quyền ở vị trí tuỳ ý |
| `tests/test_cot_phan_quyen.py` | Tạo | Toàn bộ test cho việc dò khối và bất biến không mất cột |

Test đặt vào file mới thay vì nhồi vào `test_clone.py` (20 test, đã đủ dài). File mới có một trách nhiệm rõ: canh việc ánh xạ cột không rơi mất gì.

---

## Task 1: Dò khối phân quyền theo mẫu tên

**Files:**
- Modify: `app/columns.py` (thêm `col_index_to_letter`, `PERM_SLOTS`, `find_permission_blocks`)
- Test: `tests/test_cot_phan_quyen.py` (tạo mới)

**Interfaces:**
- Consumes: `norm_header(value)` — đã có sẵn trong `app/columns.py`
- Produces:
  - `col_index_to_letter(index: int) -> str` — `1 -> "A"`, `42 -> "AP"`
  - `PERM_SLOTS: list[str]` — tám tên đã chuẩn hoá
  - `find_permission_blocks(header_row: list, block_title_row: list | None = None) -> dict` — trả `{"panel": int, "dealer": int}` (chỉ số cột 1-based của ô đầu mỗi khối) hoặc `{}` khi không xác định được

- [x] **Step 1: Viết test thất bại**

Tạo `tests/test_cot_phan_quyen.py`:

```python
"""Canh việc ánh xạ cột không rơi mất dữ liệu.

Excel dùng lặp đúng bốn tiêu đề TBP/BUH/GDKD/TGD cho hai khối khác nhau. Trước
đây tool phân biệt chúng bằng chữ cột ghi cứng, và khi Excel chèn thêm hai cột
thì mười sáu cột phân quyền rỗng suốt mà không ai biết. Bộ này canh đúng chỗ đó.
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import columns as C  # noqa: E402

PERM_NAMES = ["TBP", "BUH", "GDKD", "TGD", "% TBP", "% BUH", "% GDKD", "% TGD"]


def dung_hang_tieu_de(panel_start, dealer_start, tong_cot=60):
    """Dựng một hàng tiêu đề có hai khối phân quyền ở vị trí cho trước."""
    row = [None] * tong_cot
    row[0] = "Hãng"
    row[4] = "Model"
    for i, name in enumerate(PERM_NAMES):
        row[panel_start - 1 + i] = name
        row[dealer_start - 1 + i] = name
    return row


def dung_hang_tieu_de_khoi(panel_title_at=None, dealer_title_at=None, tong_cot=60):
    """Dựng hàng 1 — tiêu đề khối, đặt ở vị trí cho trước."""
    row = [None] * tong_cot
    if panel_title_at:
        row[panel_title_at - 1] = "Lợi nhuận phân quyền theo kênh Tủ Bảng"
    if dealer_title_at:
        row[dealer_title_at - 1] = "Lợi nhuận phân quyền theo kênh Đại Lý"
    return row


class TestDoKhoiPhanQuyen(unittest.TestCase):
    def test_layout_hom_nay_59_cot(self):
        """Excel ngày 28/08/2026: panel ở AP(42), dealer ở AX(50)."""
        header = dung_hang_tieu_de(42, 50)
        title = dung_hang_tieu_de_khoi(panel_title_at=45, dealer_title_at=52)
        self.assertEqual(C.find_permission_blocks(header, title),
                         {"panel": 42, "dealer": 50})
```

- [x] **Step 2: Chạy test để chắc nó đỏ**

```
python -m unittest tests.test_cot_phan_quyen -v
```

Expected: FAIL — `AttributeError: module 'app.columns' has no attribute 'find_permission_blocks'`

- [x] **Step 3: Viết `col_index_to_letter` và `find_permission_blocks`**

Trong `app/columns.py`, đặt ngay sau hàm `col_letter_to_index` đã có:

```python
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
    cứng thì phá ngay lần đầu ai đó chèn một cột.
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
```

- [x] **Step 4: Chạy test để chắc nó xanh**

```
python -m unittest tests.test_cot_phan_quyen -v
```

Expected: PASS — 1 test

- [x] **Step 5: Thêm năm test còn lại cho hàm dò**

Thêm vào `class TestDoKhoiPhanQuyen`:

```python
    def test_layout_cu_55_cot_van_dung(self):
        """Chứng minh không còn phụ thuộc vị trí tuyệt đối.

        Layout tháng 7: panel ở AN(40), dealer ở AV(48). Chính hai vị trí này
        đang bị ghi cứng trong bản cũ.
        """
        header = dung_hang_tieu_de(40, 48)
        title = dung_hang_tieu_de_khoi(panel_title_at=43, dealer_title_at=50)
        self.assertEqual(C.find_permission_blocks(header, title),
                         {"panel": 40, "dealer": 48})

    def test_chen_ba_cot_bat_ky_van_dung(self):
        header = dung_hang_tieu_de(45, 53)
        title = dung_hang_tieu_de_khoi(panel_title_at=48, dealer_title_at=55)
        self.assertEqual(C.find_permission_blocks(header, title),
                         {"panel": 45, "dealer": 53})

    def test_chi_mot_khoi_thi_tra_rong(self):
        """Một khối là cấu trúc đã khác giả định. Không đoán."""
        row = [None] * 60
        for i, name in enumerate(PERM_NAMES):
            row[41 + i] = name
        self.assertEqual(C.find_permission_blocks(row), {})

    def test_ba_khoi_thi_tra_rong(self):
        """Mơ hồ thì dừng, không chọn bừa hai trong ba."""
        header = dung_hang_tieu_de(42, 50, tong_cot=70)
        for i, name in enumerate(PERM_NAMES):
            header[57 + i] = name
        self.assertEqual(C.find_permission_blocks(header), {})

    def test_dao_thu_tu_hai_khoi_van_phan_biet_dung(self):
        """Đại Lý đứng trước Tủ Bảng. Tiêu đề hàng 1 phải thắng thứ tự."""
        header = dung_hang_tieu_de(42, 50)
        title = dung_hang_tieu_de_khoi(dealer_title_at=45, panel_title_at=52)
        self.assertEqual(C.find_permission_blocks(header, title),
                         {"dealer": 42, "panel": 50})

    def test_khong_co_tieu_de_khoi_thi_dung_thu_tu(self):
        header = dung_hang_tieu_de(42, 50)
        self.assertEqual(C.find_permission_blocks(header),
                         {"panel": 42, "dealer": 50})
```

- [x] **Step 6: Chạy và chắc cả bảy test xanh**

```
python -m unittest tests.test_cot_phan_quyen -v
```

Expected: PASS — 7 test

- [x] **Step 7: Chạy toàn bộ để chắc không phá gì**

```
python -m unittest discover -s tests
```

Expected: `Ran 164 tests` — `OK` (157 cũ + 7 mới)

- [x] **Step 8: Commit**

```bash
git add app/columns.py tests/test_cot_phan_quyen.py
git commit -m "Dò khối phân quyền theo mẫu tên thay vì chữ cột ghi cứng

Tám tên TBP/BUH/GDKD/TGD cộng bốn bản % , theo đúng thứ tự, liền nhau,
là một cấu trúc đặc thù không trùng ngẫu nhiên chỗ nào khác trong sheet.
Dò theo nó thì chèn thêm cột ở đâu cũng không phá được.

Thấy khác hai khối thì trả rỗng, để mười sáu cột rơi vào missing thay vì
map bừa. Thà rỗng còn hơn sai.

Hàm mới, chưa nối vào map_headers."
```

---

## Task 2: Nối hàm dò vào `map_headers`

**Files:**
- Modify: `app/columns.py` (`_CORE` 16 dòng, `class Column`, `map_headers`)
- Modify: `app/clone.py:118-132` (giữ thêm hàng 1)
- Modify: `tests/helpers.py` (dựng được hai khối phân quyền)
- Test: `tests/test_cot_phan_quyen.py`

**Interfaces:**
- Consumes: `find_permission_blocks(header_row, block_title_row)` từ Task 1
- Produces:
  - `Column` có thuộc tính `block: str | None` và `slot: int | None`, bỏ `col_index`
  - `map_headers(header_row, block_title_row=None) -> HeaderMap` — chữ ký mở rộng, tham số hai tuỳ chọn
  - `make_workbook(..., perm_blocks=None, block_titles=None)` trong `tests/helpers.py`

- [x] **Step 1: Viết test thất bại**

Thêm vào `tests/test_cot_phan_quyen.py`:

```python
from tests.helpers import make_workbook, sku  # noqa: E402


class TestMapHeadersDungKhoi(unittest.TestCase):
    def test_map_du_16_cot_phan_quyen_layout_hom_nay(self):
        header = dung_hang_tieu_de(42, 50)
        title = dung_hang_tieu_de_khoi(panel_title_at=45, dealer_title_at=52)
        hm = C.map_headers(header, title)

        self.assertEqual(hm.resolved["profit_panel_tbp"], 42)
        self.assertEqual(hm.resolved["pct_profit_panel_tgd"], 49)
        self.assertEqual(hm.resolved["profit_dealer_tbp"], 50)
        self.assertEqual(hm.resolved["pct_profit_dealer_tgd"], 57)

        for key in ("profit_panel_buh", "profit_dealer_gdkd",
                    "pct_profit_panel_tbp", "pct_profit_dealer_buh"):
            self.assertNotIn(key, hm.missing, f"{key} phải được map")

    def test_khong_do_duoc_khoi_thi_16_cot_vao_missing(self):
        """Giữ nguyên tính phòng thủ: không map được thì rỗng, không ghi bừa."""
        header = [None] * 60
        header[0] = "Hãng"
        header[4] = "Model"
        hm = C.map_headers(header)
        for key in ("profit_panel_tbp", "profit_dealer_tgd"):
            self.assertIn(key, hm.missing)
```

- [x] **Step 2: Chạy test để chắc nó đỏ**

```
python -m unittest tests.test_cot_phan_quyen.TestMapHeadersDungKhoi -v
```

Expected: FAIL — `KeyError: 'profit_panel_tbp'` (hiện `resolved` không có khoá này vì hàng tiêu đề không có cột ở AN)

- [x] **Step 3: Đổi `class Column` sang dùng `(block, slot)`**

Trong `app/columns.py`, thay nguyên `class Column`:

```python
class Column:
    __slots__ = ("key", "label", "kind", "block", "slot", "by_position")

    def __init__(self, key, label, kind, position):
        """position: None, hoặc (tên_khối, chỉ_số_trong_khối) cho cột so theo cấu trúc."""
        self.key = key
        self.label = label
        self.kind = kind
        self.by_position = position is not None
        self.block, self.slot = position if position else (None, None)

    def __repr__(self):
        return f"<Column {self.key}>"


CORE = [Column(k, lbl, kind, position) for k, lbl, kind, position in _CORE]
```

- [x] **Step 4: Đổi 16 dòng cuối của `_CORE`**

Thay hai khối cuối trong `_CORE`:

```python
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
```

Cũng sửa docstring của `_CORE` ở trên: dòng `# col_letter: nếu có, so khớp theo VỊ TRÍ thay vì theo tên` đổi thành `# position: nếu có, (tên_khối, chỉ_số) — vị trí dò động, xem find_permission_blocks`.

- [x] **Step 5: Đổi vòng một của `map_headers`**

Trong `app/columns.py`, đổi chữ ký và vòng một:

```python
def map_headers(header_row, block_title_row=None):
    """Đối chiếu một dòng tiêu đề thật với bảng ánh xạ.

    header_row:      list giá trị ô của dòng ROW_HEADER (index 0 = cột A).
    block_title_row: list giá trị ô của dòng ROW_BLOCK_TITLE, để phân biệt hai
                     khối phân quyền. Bỏ trống thì dùng thứ tự xuất hiện.
    """
    headers = {}
    for i, value in enumerate(header_row, start=1):
        if value is not None and str(value).strip():
            headers[i] = str(value).strip()

    resolved = {}
    used_indexes = set()

    # Vòng 1 — các cột so khớp theo CẤU TRÚC. Chạy trước để giữ chỗ, tránh vòng
    # 2 so theo tên vớ phải chúng.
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
```

Phần còn lại của hàm (vòng 2 so theo tên, `duplicates`, `missing`, `extra`) giữ nguyên.

Kiểm tra tên ở vị trí đã dò vẫn giữ lại — nó là lớp phòng thủ thứ hai, và chính nó đã ngăn tool ghi giá trị `Thưởng Quý` vào cột `profit_panel_tbp` khi layout lệch.

- [x] **Step 6: Chạy test map_headers**

```
python -m unittest tests.test_cot_phan_quyen -v
```

Expected: PASS — 9 test

- [x] **Step 7: Cho `clone.py` giữ hàng 1**

Trong `app/clone.py`, hàm `read_sheet`, sửa khối đọc:

```python
        header_row = []
        block_title_row = []
        params = {}
        data_rows = []

        for idx, row in enumerate(ws.iter_rows(values_only=True), start=1):
            if idx == C.ROW_BLOCK_TITLE:
                block_title_row = list(row)
            elif idx == C.ROW_PARAMS:
                params = {i: v for i, v in enumerate(row, start=1) if v is not None}
            elif idx == C.ROW_HEADER:
                header_row = list(row)
            elif idx >= C.ROW_DATA_START:
                if any(v is not None and str(v).strip() for v in row):
                    data_rows.append((idx, list(row)))

        return C.map_headers(header_row, block_title_row), data_rows, params
```

- [x] **Step 8: Cho `helpers.py` dựng được hai khối phân quyền**

Trong `tests/helpers.py`, thêm hằng và sửa `make_workbook`:

```python
PERM_NAMES = ["TBP", "BUH", "GDKD", "TGD", "% TBP", "% BUH", "% GDKD", "% TGD"]


def perm_headers(panel_start, dealer_start):
    """[(chỉ số cột, tiêu đề)] cho hai khối lợi nhuận phân quyền."""
    out = []
    for i, name in enumerate(PERM_NAMES):
        out.append((panel_start + i, name))
    for i, name in enumerate(PERM_NAMES):
        out.append((dealer_start + i, name))
    return out
```

Trong `make_workbook`, thêm hai tham số và thay dòng ghi tiêu đề khối:

```python
def make_workbook(path, rows, headers=None, extra_headers=None,
                  drop_headers=(), params=None, block_titles=None):
```

```python
    if block_titles is None:
        block_titles = {41: "Lợi nhuận phân quyền theo kênh Tủ Bảng"}
    for idx, text in block_titles.items():
        ws.cell(row=C.ROW_BLOCK_TITLE, column=idx, value=text)
```

Giữ mặc định cũ nguyên vẹn để 20 test trong `test_clone.py` không đổi hành vi.

- [x] **Step 9: Test đầu-cuối qua clone thật**

Thêm vào `tests/test_cot_phan_quyen.py`:

```python
import shutil
import tempfile

from app import clone, db  # noqa: E402
from tests.helpers import BASIC_HEADERS, perm_headers  # noqa: E402


class TestCloneGhiDuCotPhanQuyen(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "master.xlsx"
        self.conn = db.open_db(":memory:")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_gia_tri_16_cot_vao_dung_cot_rieng(self):
        header = list(BASIC_HEADERS) + perm_headers(42, 50)
        row = sku("ABC-100")
        # Khối Tủ Bảng ở 42..49, khối Đại Lý ở 50..57. Hai khối cùng tên cột nên
        # phải ghi theo chỉ số, không theo nhãn.
        make_workbook(self.xlsx, [row], headers=header,
                      block_titles={45: "Lợi nhuận phân quyền theo kênh Tủ Bảng",
                                    52: "Lợi nhuận phân quyền theo kênh Đại Lý"})

        import openpyxl
        wb = openpyxl.load_workbook(str(self.xlsx))
        ws = wb[C.SHEET_NAME]
        for i in range(8):
            ws.cell(row=C.ROW_DATA_START, column=42 + i, value=100 + i)
            ws.cell(row=C.ROW_DATA_START, column=50 + i, value=200 + i)
        wb.save(str(self.xlsx))

        clone.run(self.conn, str(self.xlsx), trigger="test")
        p = self.conn.execute(
            "SELECT * FROM products WHERE model_norm = ?", ("ABC-100",)).fetchone()

        self.assertEqual(p["profit_panel_tbp"], 100)
        self.assertEqual(p["pct_profit_panel_tgd"], 107)
        self.assertEqual(p["profit_dealer_tbp"], 200)
        self.assertEqual(p["pct_profit_dealer_tgd"], 207)
```

- [x] **Step 10: Chạy toàn bộ**

```
python -m unittest discover -s tests
```

Expected: `Ran 167 tests` — `OK`

Nếu có test đỏ trong `test_clone.py` hoặc `test_giao_dien.py`, dừng lại và đọc kỹ trước khi sửa — đó là dấu hiệu thay đổi đã chạm vào chỗ không định chạm.

- [x] **Step 11: Commit**

```bash
git add app/columns.py app/clone.py tests/helpers.py tests/test_cot_phan_quyen.py
git commit -m "Nối hàm dò khối vào map_headers, mười sáu cột phân quyền hết rỗng

Column bỏ col_index tĩnh, thay bằng (block, slot). map_headers nhận thêm
block_title_row để phân biệt khối Tủ Bảng với khối Đại Lý; tham số này
tuỳ chọn nên mọi lời gọi cũ vẫn chạy.

clone.py giữ thêm hàng 1 khi đọc sheet — trước đây nó bỏ hàng này.

Vẫn kiểm tra tên cột ở vị trí đã dò trước khi nhận. Chính lớp kiểm tra
này đã ngăn tool ghi giá trị Thưởng Quý vào cột profit_panel_tbp khi
layout lệch hai cột."
```

---

## Task 3: Khoá `extra` chống va chạm

**Files:**
- Modify: `app/columns.py` (`map_headers`, đoạn dựng `extra`)
- Test: `tests/test_cot_phan_quyen.py`

**Interfaces:**
- Consumes: `col_index_to_letter(index)` từ Task 1
- Produces: `HeaderMap.extra` là `[(chỉ_số_cột, nhãn_duy_nhất)]` — nhãn thứ hai trở đi mang hậu tố chữ cột, ví dụ `"TBP (AX)"`

- [x] **Step 1: Viết test thất bại**

Thêm vào `tests/test_cot_phan_quyen.py`:

```python
class TestExtraKhongDeNhau(unittest.TestCase):
    def test_hai_cot_trung_ten_khong_de_len_nhau(self):
        """Đây là lỗi đã làm mất tám cột lợi nhuận Tủ Bảng.

        extra là dict khoá theo tên. Hai cột cùng tên thì cột sau ghi đè cột
        trước, và không có gì báo.
        """
        header = [None] * 60
        header[0] = "Hãng"
        header[4] = "Model"
        header[19] = "Ghi chú riêng"
        header[24] = "Ghi chú riêng"
        hm = C.map_headers(header)

        nhan = [label for _, label in hm.extra]
        self.assertEqual(len(nhan), len(set(nhan)),
                         f"nhãn extra bị trùng: {nhan}")
        self.assertIn("Ghi chú riêng", nhan)
        self.assertIn("Ghi chú riêng (Y)", nhan)

    def test_ten_khong_trung_thi_giu_nguyen(self):
        header = [None] * 60
        header[0] = "Hãng"
        header[4] = "Model"
        header[19] = "Cột lạ"
        hm = C.map_headers(header)
        self.assertEqual([label for _, label in hm.extra], ["Cột lạ"])
```

- [x] **Step 2: Chạy test để chắc nó đỏ**

```
python -m unittest tests.test_cot_phan_quyen.TestExtraKhongDeNhau -v
```

Expected: FAIL — `AssertionError: nhãn extra bị trùng: ['Ghi chú riêng', 'Ghi chú riêng']`

- [x] **Step 3: Sinh nhãn extra duy nhất**

Trong `app/columns.py`, cuối `map_headers`, thay đoạn dựng `extra`:

```python
    missing = [c.key for c in CORE if c.key not in resolved]
    dup_indexes = {i for i, _ in duplicates}

    # Nhãn extra phải duy nhất. Nó thành khoá của dict `products.extra` ở
    # clone.py, nên hai cột cùng tên thì cột sau ghi đè cột trước và dữ liệu
    # cột trước biến mất không dấu vết. Đúng lỗi này đã xoá sạch tám cột lợi
    # nhuận Tủ Bảng khỏi DB.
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
```

- [x] **Step 4: Chạy test để chắc nó xanh**

```
python -m unittest tests.test_cot_phan_quyen.TestExtraKhongDeNhau -v
```

Expected: PASS — 2 test

- [x] **Step 5: Chạy toàn bộ**

```
python -m unittest discover -s tests
```

Expected: `Ran 169 tests` — `OK`

- [x] **Step 6: Commit**

```bash
git add app/columns.py tests/test_cot_phan_quyen.py
git commit -m "Nhãn extra duy nhất, cột trùng tên không đè nhau nữa

Nhãn extra thành khoá dict products.extra trong clone.py. Hai cột cùng
tên thì cột sau ghi đè cột trước, im lặng. Đây là lỗi đã xoá sạch tám
cột lợi nhuận Tủ Bảng khỏi DB — chúng có trong Excel và không có ở đâu
trong tool.

Sau Task 2 thì tám tên trùng đó rời khỏi extra nên với Excel hôm nay
phần này không sửa gì. Nó tồn tại để bất biến còn đúng lần Excel đổi
tiếp theo."
```

---

## Task 4: Test bất biến trên file Excel thật

**Files:**
- Test: `tests/test_cot_phan_quyen.py`

**Interfaces:**
- Consumes: `map_headers`, `HeaderMap` từ Task 2 và Task 3; `app.db.get_setting`

Bất biến từ spec mục 3:

```
số cột có tiêu đề  ==  số cột MAPPED  +  số nhãn extra duy nhất
```

- [x] **Step 1: Viết test**

Thêm vào `tests/test_cot_phan_quyen.py`:

```python
ROOT = Path(__file__).resolve().parent.parent


class TestBatBienKhongMatCot(unittest.TestCase):
    """Mọi cột có tiêu đề phải tới được đúng một chỗ. Không cột nào đè cột nào.

    Đây là loại lỗi không test hành vi nào bắt được: clone vẫn chạy, vẫn báo
    'Xong', tra cứu vẫn ra kết quả, giao diện vẫn bình thường. Chỉ là mười sáu
    cột rỗng và tám cột không tồn tại. Phải đếm mới thấy.
    """

    def _duong_dan_excel(self):
        db_path = ROOT / "data" / "productplanner.db"
        if not db_path.is_file():
            self.skipTest("chưa có data/productplanner.db")
        conn = db.open_db(str(db_path))
        try:
            path = db.get_setting(conn, "source_path", "")
        finally:
            conn.close()
        if not path or not Path(path).is_file():
            self.skipTest("chưa cấu hình đường dẫn Excel, hoặc file không có")
        return path

    def test_khong_cot_nao_roi_mat(self):
        path = self._duong_dan_excel()
        header_map, _, _ = clone.read_sheet(path)

        so_tieu_de = len(header_map.headers)
        so_mapped = len(header_map.resolved)
        nhan_extra = [label for _, label in header_map.extra]
        so_dup = len(header_map.duplicates)

        self.assertEqual(len(nhan_extra), len(set(nhan_extra)),
                         "có nhãn extra trùng nhau, dữ liệu sẽ bị đè")
        self.assertEqual(
            so_tieu_de, so_mapped + len(nhan_extra) + so_dup,
            f"cột rơi mất: {so_tieu_de} tiêu đề nhưng chỉ tới được "
            f"{so_mapped} cột riêng + {len(nhan_extra)} extra + {so_dup} trùng")

    def test_16_cot_phan_quyen_deu_duoc_map(self):
        path = self._duong_dan_excel()
        header_map, _, _ = clone.read_sheet(path)
        thieu = [c.key for c in C.CORE if c.by_position and c.key in header_map.missing]
        self.assertEqual(thieu, [], f"cột phân quyền không map được: {thieu}")
```

- [x] **Step 2: Chạy test**

```
python -m unittest tests.test_cot_phan_quyen.TestBatBienKhongMatCot -v
```

Expected: PASS — 2 test. Trên máy không có file Excel thì `skipped`, không đỏ.

Nếu đỏ ở `test_khong_cot_nao_roi_mat`: đọc kỹ thông báo, nó in ra đúng ba con số cần so.

- [x] **Step 3: Chạy toàn bộ**

```
python -m unittest discover -s tests
```

Expected: `Ran 171 tests` — `OK`

- [x] **Step 4: Commit**

```bash
git add tests/test_cot_phan_quyen.py
git commit -m "Test bất biến: mọi cột có tiêu đề phải tới được đúng một chỗ

Đo bằng một phép cộng trên file Excel thật:
  số tiêu đề == số cột MAPPED + số nhãn extra duy nhất + số cột trùng

Trước khi sửa phép này không cân: 57 tiêu đề nhưng chỉ tới được
31 + 16 = 47 chỗ. Tám cột rơi mất.

Skip khi không có file Excel, để không làm đỏ bộ test trên máy khác."
```

---

## Task 5: Clone lại và xác minh trên dữ liệu thật

**Files:** không sửa file nào. Đây là bước vận hành và kiểm chứng.

**Interfaces:**
- Consumes: toàn bộ Task 1–4

Mã băm file Excel không đổi nên clone thường sẽ báo `SKIPPED`. Phải ép.

- [x] **Step 1: Sao lưu DB trước khi chạy**

```bash
cd "C:\Users\user\Desktop\Product Agentic\productplanner"
copy data\productplanner.db data\productplanner.db.truoc-sua-cot
```

DB không nằm trong git (`.gitignore` bỏ `data/`), nên đây là đường lùi duy nhất. Đừng bỏ bước này.

- [x] **Step 2: Đếm trước khi clone**

```bash
python -c "import sqlite3; c=sqlite3.connect('data/productplanner.db'); print('cell_changes:', c.execute('select count(*) from cell_changes').fetchone()[0]); print('profit_panel_tbp có giá trị:', c.execute('select count(profit_panel_tbp) from products').fetchone()[0])"
```

Expected: `cell_changes: 168389`, `profit_panel_tbp có giá trị: 0`

- [x] **Step 3: Clone ép**

```bash
python -c "from app import db, clone; conn=db.open_db('data/productplanner.db'); r=clone.run(conn, trigger='manual', force=True); print(r); conn.commit()"
```

Expected: `status` là `OK`, `cells_changed` khoảng 39.000.

- [x] **Step 4: Đếm sau khi clone**

```bash
python -c "import sqlite3; c=sqlite3.connect('data/productplanner.db'); [print(k, c.execute(f'select count({k}) from products').fetchone()[0]) for k in ('profit_panel_tbp','profit_panel_tgd','pct_profit_panel_tbp','profit_dealer_tbp','pct_profit_dealer_tgd')]"
```

Expected: mỗi cột khoảng **2.272** trên 2.451 SKU. Không phải 2.451 — một số SKU vốn không có giá trị ở các cột này trong Excel, đúng như `extra` đang cho thấy hôm nay.

Nếu vẫn là 0: dừng lại. Nghĩa là `find_permission_blocks` không dò được trên file thật, và Task 4 lẽ ra đã bắt được. Đọc `schema_log` của lần chạy mới nhất.

- [x] **Step 5: Kiểm một SKU cụ thể so với Excel**

```bash
python -c "
import sqlite3
c=sqlite3.connect('data/productplanner.db'); c.row_factory=sqlite3.Row
p=c.execute(\"select * from products where model='MV820G1-2S0.4B'\").fetchone()
print('panel TBP :', p['profit_panel_tbp'],  '  (Excel AP4 = 124382.7)')
print('dealer TBP:', p['profit_dealer_tbp'], '  (Excel AX4 = 186422.7)')
print('bonus quý :', p['bonus_quarter'],     '  (Excel AN4 = 51183.0)')
"
```

Expected: ba con số khớp đúng chú thích. Đây là chỗ bắt lỗi lệch một cột — nếu `panel TBP` ra `51183.0` thì khối bị dò lệch.

- [x] **Step 6: Chạy lại toàn bộ test trên dữ liệu mới**

```
python -m unittest discover -s tests
```

Expected: `Ran 171 tests` — `OK`. Test bất biến giờ chạy thật (không skip) trên DB đã cập nhật.

- [x] **Step 7: Cập nhật README**

Trong `README.md`, mục **Cấu trúc dữ liệu**, sửa câu:

> 8 cột còn lại (`% Chi phí vận chuyển`, `Chi phí Marketing`…) vào phần mở rộng.

thành:

> 10 cột còn lại (`Stock bán được MN`, `% Chi phí vận chuyển`, `Chi phí Marketing`…) vào phần mở rộng. Vẫn được clone đủ, chỉ là chưa có tên riêng cho tới khi có tính năng cần đến.
>
> **Vị trí 16 cột lợi nhuận phân quyền được dò động, không ghi cứng.** Excel dùng lặp đúng bốn tiêu đề `TBP`/`BUH`/`GDKD`/`TGD` cho hai khối, nên tên cột không đủ để phân biệt. Tool tìm mẫu tám tên liên tiếp và đọc tiêu đề khối ở hàng 1 để biết khối nào là Tủ Bảng. Chèn thêm cột ở bất kỳ đâu cũng không phá được cách này — bản trước ghi cứng chữ cột và đã hỏng đúng như vậy.

Trong bảng **Chạy kiểm thử**, thêm một dòng:

```
| `test_cot_phan_quyen.py` | 14 | Dò khối phân quyền, nhãn extra duy nhất, bất biến không mất cột |
```

và sửa tổng `157 test Python` thành `171 test Python` ở cả hai chỗ (đầu mục và cây thư mục cuối file).

Trong bảng **lỗi thật đã bắt được**, thêm:

```
| Excel chèn hai cột làm mười sáu cột phân quyền rỗng suốt hai mươi lần clone | test bất biến |
```

- [x] **Step 8: Commit**

```bash
git add README.md
git commit -m "README: vị trí cột phân quyền dò động, cập nhật số test

10 cột vào extra chứ không phải 8 — Stock bán được MN và MB là cột mới.

171 test Python, thêm test_cot_phan_quyen.py."
```

- [x] **Step 9: Xoá bản sao lưu tạm sau khi yên tâm**

```bash
del data\productplanner.db.truoc-sua-cot
```

Chỉ làm sau khi đã dùng tool vài ngày và thấy dữ liệu đúng.

---

## Tự soát

**Bao phủ spec:**

| Mục spec | Task |
|---|---|
| 4.1 Dò khối theo mẫu tên | Task 1 (hàm), Task 2 (nối vào) |
| 4.2 Khoá `extra` chống va chạm | Task 3 |
| 4.3 Test canh bất biến | Task 4 |
| 6 Thay đổi cụ thể — `columns.py` | Task 1, 2, 3 |
| 6 Thay đổi cụ thể — `clone.py` | Task 2 Step 7 |
| 6 Thay đổi cụ thể — `tests/` | File mới `test_cot_phan_quyen.py`, và `helpers.py` ở Task 2 Step 8 |
| 7 Bảy test | Task 1 có 7 test cho hàm dò; Task 2 thêm 3; Task 3 thêm 2; Task 4 thêm 2 |
| 8 Clone lại `force=True` | Task 5 |

Spec mục 7 dự tính 7 test, kế hoạch này ra 14. Chênh vì spec đếm ở mức kịch bản còn kế hoạch tách theo tầng: sáu test cho hàm dò thuần, ba cho `map_headers` và clone đầu-cuối, hai cho `extra`, hai cho bất biến, một cho trường hợp không có tiêu đề khối. Nhiều hơn thì tốt hơn, không phải lệch phạm vi.

**Nhất quán kiểu và tên:**

- `find_permission_blocks(header_row, block_title_row=None) -> dict` — dùng y nguyên chữ ký này ở Task 1 Step 3, Task 2 Step 5
- `col_index_to_letter(index) -> str` — định nghĩa Task 1 Step 3, dùng Task 3 Step 3
- `Column.block: str | None`, `Column.slot: int | None` — định nghĩa Task 2 Step 3, dùng Task 2 Step 5 và Task 4 Step 1
- `HeaderMap.extra: list[tuple[int, str]]` — cấu trúc không đổi, chỉ nội dung nhãn thành duy nhất. `clone.py` dòng 174 và 314 không cần sửa
- `"panel"` và `"dealer"` là hai khoá khối duy nhất, khớp tiền tố `profit_panel_*` / `profit_dealer_*`

**Chỗ dễ sai nhất:** Task 2 Step 3 đổi `__slots__` của `Column`. Bỏ `col_index` mà còn chỗ nào đọc nó là `AttributeError` ngay. Đã rà: chỉ `columns.py` dòng 120, 126, 127, 267, 269, 283 dùng tới, tất cả nằm trong phạm vi Task 2.
