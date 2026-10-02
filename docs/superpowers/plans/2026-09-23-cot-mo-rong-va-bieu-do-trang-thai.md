# 20 cột mở rộng thành cột chính + biểu đồ Trạng thái — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 75/75 cột Excel thành cột lõi (DB v4, có sao lưu), tool nhận lại `Tổng tồn kho` và `SO <năm>`, thanh lọc thêm ô Trạng thái, màn Tổng quan có biểu đồ Trạng thái tồn kho bấm được sang panel Tồn kho.

**Architecture:** Mỗi cột lõi có thể mang thêm `aliases` và `pattern`; một hàm so duy nhất (`header_rank`) được cả clone lẫn migration dùng. Migration v4 dựa trên cơ chế `thieu` sẵn có, sửa `_dien_cot_tu_extra` cho ép kiểu theo cột và sao lưu DB trước khi nâng. Biểu đồ là component React thuần (không thư viện chart), dữ liệu từ `overview.statuses()`; điều hướng sang Tồn kho qua prop `preset` có nonce.

**Tech Stack:** Python 3.10 + sqlite3 + openpyxl · React 19 + TypeScript + Vite · @phosphor-icons/react · unittest · Vitest + Testing Library

**Spec:** `docs/superpowers/specs/2026-09-23-cot-mo-rong-va-bieu-do-trang-thai-design.md`

## Global Constraints

- `SCHEMA_VERSION = 4`. Không xoá bảng/cột nào.
- 20 cột mới không vào `TRACKED_KEYS`, không vào `REQUIRED_KEYS`.
- Giá trị tồn: `SUM(ROUND(COALESCE(price_nk_vnd,0) * stock_total))` — ROUND từng dòng rồi SUM, cùng công thức với `brands()` / `stock.summary()`.
- Biểu đồ chỉ đếm `is_present = 1 AND stock_total > 0`.
- Không phân biệt trạng thái bằng màu — một tông trung tính, nhận dạng bằng icon + chữ.
- Không có bộ lọc ẩn: `stock: 'pos'` luôn hiện chip `Tổng tồn > 0` bỏ được.
- Không bao giờ xoá file trong thư mục người dùng: file thay thế chuyển vào `Product Agentic/to_delete/`.
- Git qua `sh "$HOME/g" …`; sau mỗi commit dọn khoá `.git` vào `to_delete/git-lock-rac/`.
- Frontend chạy test/build trong `$HOME/ppf` (chép `frontend/src` sang trước), không dùng `node_modules` trong mount.
- Chuỗi hiển thị tiếng Việt; ô trống ≠ số 0.

## Review Focus

1. **Hai cột cùng khớp mẫu `SO <năm>`** (Excel giữ `SO 2025` bên cạnh `SO 2026`) — cột đầu vào `so_total`, cột sau vào `extra`, KHÔNG bị bỏ như "tiêu đề lặp". *Test ở Task 1.*
2. **Excel còn cả `Tổng` lẫn `Tổng tồn kho`** — nhãn chính thắng alias; `Tổng` rơi vào `extra`, không đè `stock_total`. *Test ở Task 1.*
3. **Đã có file `-v3.bak` từ lần trước** — migration không ghi đè, tạo bản có hậu tố thời gian. *Test ở Task 2.*
4. **Trạng thái viết khác hoa/thường, thừa khoảng trắng** (`tồn  chết`) — vẫn ra icon Skull; trạng thái lạ ra Question. *Test ở Task 6.*
5. **Bấm biểu đồ khi panel Tồn kho đang có từ khoá gõ dở** — từ khoá và timer debounce bị huỷ, request cuối cùng chỉ mang bộ lọc trạng thái. *Test ở Task 7.*

---

## Task 1: Cột lõi mới + so tiêu đề bằng alias/mẫu

**Files:**
- Modify: `app/columns.py` (`_CORE`, `Column`, `GROUPS`, `map_headers`, thêm `ALIASES`, `PATTERNS`, `header_rank`, `best_match`)
- Modify: `tests/test_ton_kho.py:24` (nhãn `Tổng tồn kho`), `tests/test_xuat_file.py:320,328` (tiêu đề `Tổng tồn kho`)
- Create: `tests/test_cot_mo_rong.py`

**Interfaces:**
- Produces: `C.header_rank(col, text) -> int | None` (0 nhãn chính, 1 alias, 2 mẫu); `C.best_match(cols, text) -> Column | None`; 20 khoá mới trong `C.CORE_BY_KEY`; `C.GROUPS` 11 nhóm.

- [x] **Step 1: Test đỏ** — `tests/test_cot_mo_rong.py`:

```python
"""20 cột từng nằm trong extra giờ là cột lõi; tiêu đề đổi tên vẫn nhận."""
import shutil, sys, tempfile, unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import clone, columns as C, db, export  # noqa: E402
from tests.helpers import BASIC_HEADERS, make_workbook, sku  # noqa: E402

MOI = {
    "Chi phí vận chuyển\n(từ kho đến khách hàng)": "cost_ship_vnd",
    "Chi phí lương nhân sự trực tiếp bán hàng": "cost_sales_staff_vnd",
    "Chi phí Marketing": "cost_marketing_vnd",
    "Chi phí khác (dịch vụ, commission...)": "cost_other_vnd",
    **{f"SO T{i}": f"so_m{i:02d}" for i in range(1, 13)},
    "SO 2026 (Updating)": "so_total",
    "Tần suất": "sale_freq",
    "Số tháng bán hàng": "sale_months",
    "Trạng thái": "sale_status",
}


def hang(*texts, start=80):
    """Hàng tiêu đề = BASIC_HEADERS + các tiêu đề cho thêm, từ cột `start`."""
    row = [None] * (start + len(texts))
    for i, t in BASIC_HEADERS:
        row[i - 1] = t
    for j, t in enumerate(texts):
        row[start - 1 + j] = t
    return row


class TestAnhXa(unittest.TestCase):
    def test_hai_muoi_tieu_de_that_deu_thanh_cot_loi(self):
        hm = C.map_headers(hang(*MOI))
        for text, key in MOI.items():
            self.assertIn(key, hm.resolved, text)
            self.assertEqual(hm.headers[hm.resolved[key]].replace("\n", " "),
                             text.replace("\n", " "))
        self.assertEqual(hm.extra, [])

    def test_tong_ton_kho_va_ten_cu_tong(self):
        for t in ("Tổng tồn kho", "Tổng", "tổng  TỒN kho"):
            hm = C.map_headers(hang(t))
            self.assertIn("stock_total", hm.resolved, t)

    def test_nhan_chinh_thang_alias(self):
        hm = C.map_headers(hang("Tổng", "Tổng tồn kho"))
        self.assertEqual(hm.headers[hm.resolved["stock_total"]], "Tổng tồn kho")
        self.assertIn("Tổng", [t for _, t in hm.extra])

    def test_mau_so_nam(self):
        for t in ("SO 2026 (Updating)", "SO 2027", "so 2030"):
            self.assertIn("so_total", C.map_headers(hang(t)).resolved, t)
        hm = C.map_headers(hang("SO T1"))
        self.assertNotIn("so_total", hm.resolved)
        self.assertIn("so_m01", hm.resolved)

    def test_hai_cot_cung_khop_mau_cot_sau_vao_extra_khong_mat(self):
        hm = C.map_headers(hang("SO 2025", "SO 2026"))
        self.assertEqual(hm.headers[hm.resolved["so_total"]], "SO 2025")
        self.assertIn("SO 2026", [t for _, t in hm.extra])
        self.assertEqual(hm.duplicates, [])

    def test_moi_cot_loi_nam_dung_mot_nhom(self):
        keys = [k for _, ks in C.GROUPS for k in ks]
        self.assertEqual(sorted(keys), sorted(C.CORE_KEYS))
        self.assertEqual(len(C.GROUPS), 11)
        self.assertEqual(len(C.CORE), 75)

    def test_khong_cot_moi_nao_bat_buoc_hay_bi_theo_doi(self):
        for key in MOI.values():
            self.assertNotIn(key, C.REQUIRED_KEYS)
            self.assertNotIn(key, C.TRACKED_KEYS)


class TestCloneVaXuat(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "m.xlsx"
        self.conn = db.open_db(":memory:")
        hdr = [(80 + i, t) for i, t in enumerate(MOI)]
        make_workbook(self.xlsx, [sku("A-1", **{
            "Trạng thái": "TỒN CHẾT", "SO T4": 17, "SO 2026 (Updating)": 20,
            "Chi phí Marketing": 34174.4, "Tần suất": 3})], extra_headers=hdr)
        clone.run(self.conn, str(self.xlsx), trigger="test")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_clone_dung_kieu_va_extra_rong(self):
        r = self.conn.execute("SELECT * FROM products").fetchone()
        self.assertEqual(r["sale_status"], "TỒN CHẾT")
        self.assertEqual(r["so_m04"], 17.0)
        self.assertEqual(r["so_total"], 20.0)
        self.assertEqual(r["cost_marketing_vnd"], 34174.4)
        self.assertEqual(r["sale_freq"], 3.0)
        self.assertIsNone(r["extra"])

    def test_xuat_duoc_cot_moi_theo_thu_tu_nhom(self):
        cot = export._cot_tu_khoa(["sale_status", "so_total"])
        self.assertEqual([n for n, _ in cot], ["Model", "SO cả năm", "Trạng thái"])


if __name__ == "__main__":
    unittest.main()
```

- [x] **Step 2: Chạy, xác nhận đỏ** — `python3 -m unittest tests.test_cot_mo_rong -v` → FAIL (`stock_total`/`so_total` chưa có, `len(C.CORE) == 55`).

- [x] **Step 3: Thêm cột vào `_CORE`** — ngay sau dòng `("pct_other", …)`:

```python
    # Bốn cột chi phí bán hàng bằng tiền — Excel tính từ bốn cột % ngay trên.
    ("cost_ship_vnd",        "Chi phí vận chuyển (từ kho đến khách hàng)", "num", None),
    ("cost_sales_staff_vnd", "Chi phí lương nhân sự trực tiếp bán hàng",   "num", None),
    ("cost_marketing_vnd",   "Chi phí Marketing",                          "num", None),
    ("cost_other_vnd",       "Chi phí khác (dịch vụ, commission...)",      "num", None),
```

Khối tồn kho đổi chú thích và nhãn `stock_total`, rồi thêm hai khối mới ngay sau:

```python
    # Tồn kho — ba cột dưới tiêu đề khối "Dữ liệu tồn kho" (BR–BT, tháng
    # 9/2026). Excel tính Tổng, tool chỉ lưu và so. Không bắt buộc, không đi
    # qua bảng changes: thay đổi ghi vào stock_changes riêng, xem STOCK_KEYS.
    # "Tổng tồn kho" từng tên là "Tổng" — vẫn nhận tên cũ, xem ALIASES.
    ("stock_mb",           "Miền bắc",                        "num",  None),
    ("stock_mn",           "Miền Nam",                        "num",  None),
    ("stock_total",        "Tổng tồn kho",                    "num",  None),

    # Doanh số (SO = sell-out) theo tháng và cả năm. Cột cả năm đổi tên mỗi
    # năm ("SO 2026 (Updating)") nên so theo mẫu, xem PATTERNS.
    *[(f"so_m{i:02d}", f"SO T{i}", "num", None) for i in range(1, 13)],
    ("so_total",           "SO cả năm",                       "num",  None),

    # Tình trạng bán — Excel tự phân loại, tool chỉ đọc.
    ("sale_freq",          "Tần suất",                        "num",  None),
    ("sale_months",        "Số tháng bán hàng",               "num",  None),
    ("sale_status",        "Trạng thái",                      "text", None),
```

Đổi câu docstring đầu file "từ 29 cột (đầu 2026) lên 55 cột (tháng 8/2026)" thành "từ 29 cột (đầu 2026) lên 55 (tháng 8/2026) rồi 75 (tháng 9/2026)" và chú thích "# 36 cột lõi" thành "# Cột lõi".

- [x] **Step 4: Alias, mẫu và hàm so** — ngay trước `class Column`:

```python
# Tên cũ vẫn nhận, và mẫu cho cột đổi tên theo năm. So trên tiêu đề đã
# norm_header. Thứ tự ưu tiên: nhãn chính → alias → mẫu (xem header_rank).
ALIASES = {"stock_total": ["Tổng"]}
PATTERNS = {"so_total": r"^so \d{4}\b"}
```

Trong `Column.__slots__` thêm `"aliases", "pattern"`; cuối `__init__`:

```python
        self.aliases = tuple(norm_header(a) for a in ALIASES.get(key, ()))
        self.pattern = re.compile(PATTERNS[key]) if key in PATTERNS else None
```

Ngay sau `CORE_KEYS = …`:

```python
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


def best_match(cols, text):
    """Cột khớp `text` tốt nhất trong `cols` (hạng thấp nhất), hoặc None."""
    tot = None
    for col in cols:
        r = header_rank(col, text)
        if r is not None and (tot is None or r < tot[0]):
            tot = (r, col)
    return tot[1] if tot else None
```

- [x] **Step 5: `GROUPS`** — nhóm Giá nhập thêm bốn cột sau `pct_other`; thêm hai nhóm sau Tồn kho:

```python
    ("Giá nhập", ["fob_usd", "pct_import", "pct_ship", "pct_sales_staff",
                  "pct_marketing", "pct_other",
                  "cost_ship_vnd", "cost_sales_staff_vnd",
                  "cost_marketing_vnd", "cost_other_vnd",
                  "list_factor", "price_nk_usd", "price_nk_vnd", "cost_vnd"]),
    …
    ("Tồn kho", ["stock_mb", "stock_mn", "stock_total"]),
    ("Doanh số", [f"so_m{i:02d}" for i in range(1, 13)] + ["so_total"]),
    ("Tình trạng bán", ["sale_freq", "sale_months", "sale_status"]),
```

- [x] **Step 6: Vòng 2 của `map_headers`** — thay khối từ `# Vòng 2 — so khớp theo TÊN.` tới hết `dup_indexes = …` bằng:

```python
    # Vòng 2 — so theo TÊN: nhãn chính, rồi tên cũ, rồi mẫu. Trong cùng một
    # hạng mà nhiều cột Excel khớp thì lấy cột đầu. Cột sau khớp NHÃN hoặc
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
            resolved[col.key] = found[0]
            used_indexes.add(found[0])
            if hang < 2:
                for extra_idx in found[1:]:
                    duplicates.append((extra_idx, headers[extra_idx]))
                    dup_indexes.add(extra_idx)
            break

    missing = [c.key for c in CORE if c.key not in resolved]
```

(`dup_indexes` đã được định nghĩa ở trên, xoá dòng `dup_indexes = {i for i, _ in duplicates}` cũ.)

- [x] **Step 7: Sửa test cũ theo nhãn mới** — `tests/test_ton_kho.py:24` → `"Tổng tồn kho"`; `tests/test_xuat_file.py:320` → `["Model", "Tổng tồn kho"]`, `:328` → `["Model", "Hãng", "Tổng tồn kho"]`.

- [x] **Step 8: Chạy** — `python3 -m unittest tests.test_cot_mo_rong tests.test_ton_kho tests.test_xuat_file tests.test_cot_phan_quyen tests.test_clone -v` → PASS.

- [x] **Step 9: Commit** — `sh "$HOME/g" add app/columns.py tests && sh "$HOME/g" commit -m "20 cột mở rộng thành cột lõi; nhận Tổng tồn kho và SO <năm>"` (kèm footer attribution), dọn khoá `.git`.

---

## Task 2: Migration v4 + sao lưu

**Files:**
- Modify: `app/db.py` (`SCHEMA_VERSION`, `_dien_cot_tu_extra`, `migrate`, thêm `_sao_luu`)
- Modify: `tests/test_db_migrate.py` (DDL cũ bỏ cột v4, đổi cột lính canh `SO T1` → `Cột lạ`, phiên bản), `tests/test_ton_kho.py:56-57`

**Interfaces:**
- Consumes: `C.best_match`, 20 khoá mới (Task 1).
- Produces: DB v4; `db._sao_luu(conn, phien_ban) -> Path | None`.

- [x] **Step 1: Sửa fixture cũ** trong `tests/test_db_migrate.py`:
  - Dưới `COT_MOI` thêm `COT_V4 = [k for k in C.CORE_KEYS if k.startswith(("cost_", "so_", "sale_"))]`.
  - `_ddl_products_v1`: điều kiện `c.key not in COT_MOI` → `c.key not in COT_MOI + COT_V4`.
  - Mọi lời gọi `_ddl_v2(C.STOCK_KEYS)` → `_ddl_v2(C.STOCK_KEYS + COT_V4)`.
  - Cột lính canh "cột không ai biết" `SO T1` (dòng 55, 108, 151, 156, 186, 322, 346) → `Cột lạ` (giữ nguyên giá trị). `SO T1` giờ là cột lõi nên không còn làm lính canh được.
  - `"3"` ở dòng 341, 373, 398 → `str(db.SCHEMA_VERSION)`.
  - `test_tu_choi_v4` → đổi tên `test_tu_choi_ban_moi_hon`, ghi `str(db.SCHEMA_VERSION + 1)`.
  - `tests/test_ton_kho.py:56-57` → `"4"` và `4`.

- [x] **Step 2: Test đỏ cho v3→v4** — thêm vào cuối `tests/test_db_migrate.py` (trước `if __name__`):

```python
def _ddl_v3():
    """DB v3: đủ tồn kho và stock_changes, thiếu 20 cột v4."""
    return _ddl_v2(COT_V4).replace("('db_version', '2')", "('db_version', '3')")


EXTRA_V3 = {"Chi phí Marketing": "34174.4", "SO T4": "17", "Total": "20",
            "Trạng thái": "TỒN CHẾT", "Tần suất": "3", "Cột lạ": "x"}


class TestNangCapV3LenV4(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.path = self.tmp / "pp.db"
        conn = db.connect(self.path)
        conn.executescript(_ddl_v3())
        conn.execute("ALTER TABLE sync_runs ADD COLUMN stock_changed INTEGER NOT NULL DEFAULT 0")
        for stmt in db._DDL_STOCK:
            conn.execute(stmt)
        conn.execute(
            "INSERT INTO products(model_norm, model, brand, extra, is_present, created_at, updated_at) "
            "VALUES('ABC-100','ABC-100','Tengen',?,1,'t','t')",
            (json.dumps(EXTRA_V3, ensure_ascii=False),))
        conn.commit()
        conn.close()

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def _bak(self):
        return sorted(self.tmp.glob("*.bak"))

    def test_dien_theo_kieu_cot(self):
        conn = db.open_db(self.path)
        try:
            self.assertEqual(db.get_setting(conn, "db_version"), "4")
            r = conn.execute("SELECT * FROM products").fetchone()
            self.assertEqual(r["cost_marketing_vnd"], 34174.4)
            self.assertEqual(r["so_m04"], 17.0)
            self.assertEqual(r["sale_status"], "TỒN CHẾT")   # chữ, không bị ép thành NULL
            self.assertEqual(r["sale_freq"], 3.0)
            self.assertIsNone(r["so_total"])                  # "Total" không khớp mẫu SO <năm>
            self.assertEqual(json.loads(r["extra"]), {"Total": "20", "Cột lạ": "x"})
        finally:
            conn.close()

    def test_sao_luu_truoc_khi_nang(self):
        db.open_db(self.path).close()
        bak = self._bak()
        self.assertEqual([b.name for b in bak], ["pp-v3.bak"])
        k = db.connect(bak[0])
        try:
            self.assertEqual(db.get_setting(k, "db_version"), "3")
            cols = {r[1] for r in k.execute("PRAGMA table_info(products)")}
            self.assertNotIn("sale_status", cols)
        finally:
            k.close()

    def test_khong_ghi_de_ban_sao_luu_cu(self):
        cu = self.tmp / "pp-v3.bak"
        cu.write_bytes(b"ban cu")
        db.open_db(self.path).close()
        self.assertEqual(cu.read_bytes(), b"ban cu")
        self.assertEqual(len(self._bak()), 2)

    def test_mo_lan_hai_khong_sao_luu_them(self):
        db.open_db(self.path).close()
        db.open_db(self.path).close()
        self.assertEqual(len(self._bak()), 1)

    def test_db_moi_khong_sao_luu(self):
        db.open_db(self.tmp / "moi.db").close()
        self.assertFalse(list(self.tmp.glob("moi*.bak")))
```

- [x] **Step 3: Chạy, xác nhận đỏ** — `python3 -m unittest tests.test_db_migrate -v` → các test v3→v4 FAIL (db_version "3", không có `.bak`).

- [x] **Step 4: Cài đặt** trong `app/db.py`:
  - `SCHEMA_VERSION = 4`; thêm `import time` nếu chưa có.
  - `_dien_cot_tu_extra`: thay `theo_ten = {…}` và vòng `for nhan in list(d)` bằng:

```python
    cot = [C.CORE_BY_KEY[k] for k in keys]
    …
        for nhan in list(d):
            col = C.best_match(cot, nhan)
            if col:
                gan[col.key] = C.coerce(d.pop(nhan), col.kind)
```

  và thêm vào docstring: "So tên bằng `C.best_match` — cùng hàm clone dùng, nên tên cũ (`Tổng`) và mẫu (`SO <năm>`) cũng nhận. Ép theo kiểu của từng cột: `sale_status` là chữ."
  - Hàm mới, ngay trước `migrate`:

```python
def _sao_luu(conn, phien_ban):
    """Chép DB ra `<tên>-v<phiên bản cũ>.bak` trước khi nâng cấp.

    Không bao giờ ghi đè bản sao lưu đã có — nó có thể là bản duy nhất còn
    trước một lần nâng cấp khác. DB trong bộ nhớ thì không có gì để chép.
    Dùng Connection.backup chứ không copy file: DB đang ở chế độ WAL, copy
    riêng file .db có thể thiếu những trang còn nằm trong -wal.
    """
    duong = conn.execute("PRAGMA database_list").fetchone()[2]
    if not duong:
        return None
    goc = Path(duong)
    dich = goc.with_name(f"{goc.stem}-v{phien_ban}.bak")
    n = 1
    while dich.exists():
        dich = goc.with_name(
            f"{goc.stem}-v{phien_ban}-{time.strftime('%Y%m%d-%H%M%S')}-{n}.bak")
        n += 1
    dst = sqlite3.connect(dich)
    try:
        conn.backup(dst)
    finally:
        dst.close()
    return dich
```

  - Trong `migrate`, ngay trước `conn.execute("BEGIN")`:

```python
    if chua_dung_ban:
        _sao_luu(conn, phien_ban)
```

  - Thêm vào docstring `migrate`: "v3→v4: thêm 20 cột (đi qua `thieu`, điền từ extra theo kiểu cột). Mọi lần nâng phiên bản đều sao lưu trước, xem `_sao_luu`."

- [x] **Step 5: Chạy** — `python3 -m unittest discover -s tests` → PASS toàn bộ.

- [x] **Step 6: Kiểm trên bản sao DB thật** (không commit gì từ bước này):

```bash
cp "$HOME/mnt/Product Agentic/productplanner/data/productplanner.db" "$HOME/pp-v3.db"
cd "$HOME/mnt/Product Agentic/productplanner" && python3 - <<'PY'
import sys, os; sys.path.insert(0, '.')
from app import db, clone, overview
p = os.path.expanduser("~/pp-v3.db")
conn = db.open_db(p)
print(db.get_setting(conn, "db_version"), os.path.exists(os.path.expanduser("~/pp-v3-v3.bak")))
print(conn.execute("select count(*) from products where sale_status is not null").fetchone()[0])
r = clone.run(conn, "../Product Master Database.xlsx", trigger="test", force=True)
print(r)
print(conn.execute("select count(*) from products where is_present=1 and stock_total is not null").fetchone()[0])
print(conn.execute("select count(*) from products where is_present=1 and extra is not null").fetchone()[0])
PY
```

Kỳ vọng: `4 True`; ~2.392 dòng có `sale_status`; clone `OK`, ghi chú không có "thiếu"; 591 SKU có `stock_total`; 0 dòng còn `extra`.

- [x] **Step 7: Commit** — `"DB v4: 20 cột mới điền từ extra theo kiểu, sao lưu trước khi nâng"`.

---

## Task 3: Lọc theo trạng thái + tồn > 0, facets

**Files:**
- Modify: `app/search.py` (`_filters`, `facets`)
- Create: `tests/test_trang_thai.py` (dùng chung cho Task 4)

**Interfaces:**
- Produces: bộ lọc `{"status": str}`, `{"stock": "pos"}`; `facets()["sale_status"]`.

- [x] **Step 1: Test đỏ** — `tests/test_trang_thai.py`:

```python
"""Trạng thái tồn kho: lọc, facets, và dữ liệu biểu đồ Tổng quan."""
import shutil, sys, tempfile, unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import clone, db, overview, search, stock  # noqa: E402
from tests.helpers import PRICE_NK_HEADERS, STOCK_HEADERS, make_workbook, sku  # noqa: E402

HDR = STOCK_HEADERS + PRICE_NK_HEADERS + [(72, "Trạng thái")]


def dong(model, tt, ton, gia=100):
    d = {"Giá NK (VND)": gia}
    if tt is not None:
        d["Trạng thái"] = tt
    if ton is not None:
        d["Tổng"] = ton
        d["Miền bắc"] = ton
    return sku(model, **d)


class TrangThaiCase(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "m.xlsx"
        self.conn = db.open_db(":memory:")
        rows = [
            dong("A-1", "TỒN CHẾT", 10),         # 1000
            dong("B-2", "TỒN CHẾT", 5),          # 500
            dong("C-3", "DƯ", 20, gia=200),      # 4000
            dong("D-4", "NGỦ", 0),               # tồn 0 → ngoài biểu đồ
            dong("E-5", None, 1, gia=50),        # không trạng thái → 50
            dong("F-6", "DƯ", None),             # không có ô tồn
        ]
        make_workbook(self.xlsx, rows + [dong("G-7", "TỒN CHẾT", 3)], extra_headers=HDR)
        clone.run(self.conn, str(self.xlsx), trigger="test")
        make_workbook(self.xlsx, rows, extra_headers=HDR)      # G-7 rời Excel
        clone.run(self.conn, str(self.xlsx), trigger="test", force=True)

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_loc_trang_thai_va_ton_duong(self):
        n = lambda f: stock.list_stock(self.conn, filters=f)["total"]  # noqa: E731
        self.assertEqual(n({"status": "TỒN CHẾT"}), 2)                  # G-7 đã rời
        self.assertEqual(n({"status": "NGỦ"}), 1)
        self.assertEqual(n({"status": "NGỦ", "stock": "pos"}), 0)
        self.assertEqual(n({"missing": "sale_status", "stock": "pos"}), 1)

    def test_loc_trang_thai_o_khung_ket_qua(self):
        r = search.search(self.conn, query="", filters={"status": "DƯ"})
        self.assertEqual(sorted(i["model"] for i in r["items"]), ["C-3", "F-6"])

    def test_stock_la_gia_tri_la_bi_bo_qua(self):
        base = stock.list_stock(self.conn)["total"]
        self.assertEqual(stock.list_stock(self.conn, filters={"stock": "x"})["total"], base)

    def test_facets_co_trang_thai(self):
        f = {d["value"]: d["count"] for d in search.facets(self.conn)["sale_status"]}
        self.assertEqual(f, {"TỒN CHẾT": 2, "DƯ": 2, "NGỦ": 1})


if __name__ == "__main__":
    unittest.main()
```

- [x] **Step 2: Chạy, xác nhận đỏ** — `python3 -m unittest tests.test_trang_thai -v` → FAIL (`KeyError: 'sale_status'`, lọc chưa có tác dụng).

- [x] **Step 3: Cài đặt** — trong `_filters`, sau khối `series`:

```python
    if f.get("status"):
        where.append("p.sale_status = ?")
        args.append(f["status"])
    # "Còn tồn" = tổng tồn > 0. Chỉ nhận đúng chuỗi 'pos'; giá trị lạ bị bỏ
    # qua như mọi khoá lọc không hợp lệ khác.
    if f.get("stock") == "pos":
        where.append("p.stock_total > 0")
```

  và `facets()` trả thêm `"sale_status": distinct("sale_status")`.

- [x] **Step 4: Chạy** — `python3 -m unittest tests.test_trang_thai tests.test_search tests.test_ton_kho -v` → PASS.

- [x] **Step 5: Commit** — `"Lọc theo trạng thái và tồn > 0, facets trạng thái"`.

---

## Task 4: `overview.statuses()`

**Files:**
- Modify: `app/overview.py` (hàm mới, `build`)
- Test: `tests/test_trang_thai.py`

**Interfaces:**
- Produces: `overview.statuses(conn) -> list[{"status": str|None, "total": int, "stock_value": int}]`; `build()["statuses"]`.

- [x] **Step 1: Test đỏ** — thêm vào `TrangThaiCase`:

```python
    def test_bieu_do_chi_dem_ton_duong_sap_theo_gia_tri(self):
        self.assertEqual(overview.statuses(self.conn), [
            {"status": "DƯ", "total": 1, "stock_value": 4000},
            {"status": "TỒN CHẾT", "total": 2, "stock_value": 1500},
            {"status": None, "total": 1, "stock_value": 50},
        ])

    def test_tong_bieu_do_bang_tile_tong_gia_tri(self):
        tong = sum(r["stock_value"] for r in overview.statuses(self.conn))
        self.assertEqual(tong, stock.summary(self.conn)["value_total"])

    def test_build_co_statuses(self):
        self.assertIn("statuses", overview.build(self.conn))

    def test_chua_clone_thi_rong(self):
        c = db.open_db(":memory:")
        try:
            self.assertEqual(overview.statuses(c), [])
        finally:
            c.close()
```

- [x] **Step 2: Chạy, xác nhận đỏ** — `AttributeError: statuses`.

- [x] **Step 3: Cài đặt** — sau `brands()`:

```python
def statuses(conn):
    """SKU CÒN TỒN (tổng tồn > 0) theo cột Trạng thái của Excel, kèm tiền vốn.

    Chỉ đếm SKU có tồn dương vì biểu đồ trả lời "tiền trong kho đang nằm ở
    trạng thái nào" — SKU tồn 0 không giữ đồng nào. Cùng tập với bộ lọc
    `stock: 'pos'`, nên bấm một dòng sang Tồn kho ra đúng số SKU trên dòng.

    Trạng thái trống gom thành `None` ("Chưa có trạng thái"). `stock_value`
    cùng công thức với `brands()` và `stock.summary()`: tổng các dòng ở đây
    bằng đúng tile Tổng giá trị tồn kho.
    """
    return _rows(conn, """
        SELECT NULLIF(TRIM(sale_status), '')                       AS status,
               COUNT(*)                                            AS total,
               CAST(SUM(ROUND(COALESCE(price_nk_vnd, 0) * stock_total))
                    AS INTEGER)                                    AS stock_value
        FROM products
        WHERE is_present = 1 AND stock_total > 0
        GROUP BY 1
        ORDER BY stock_value DESC, total DESC, status
    """)
```

  và trong `build()` thêm `"statuses": statuses(conn),`.

- [x] **Step 4: Chạy** — `python3 -m unittest tests.test_trang_thai tests.test_tong_quan -v` → PASS.

- [x] **Step 5: Commit** — `"Tổng quan: dữ liệu biểu đồ trạng thái tồn kho"`.

---

## Task 5: Frontend — kiểu dữ liệu, fixture, ô lọc Trạng thái

**Files:**
- Modify: `frontend/src/services/types.ts` (`Facets`, `SearchFilters`, `Overview`, thêm `StatusSlice`)
- Modify: `frontend/src/test/fixtures.ts` (`meta`, `facets`, `overview.statuses`)
- Modify: `frontend/src/components/FilterBar.tsx`, `frontend/src/components/filterbar.css`
- Modify: `tests/test_giao_dien.py` (`repeat(5,` → `repeat(6,`, lời chú thích "NĂM" → "SÁU")
- Test: `frontend/src/test/app.test.tsx`

**Interfaces:**
- Produces:
  ```ts
  export interface StatusSlice { status: string | null; total: number; stock_value: number }
  // SearchFilters thêm: status?: string; stock?: 'pos'
  // Facets thêm: sale_status: Facet[]
  // Overview thêm: statuses: StatusSlice[]
  ```

- [x] **Step 1: Kiểu** — trong `types.ts`:

```ts
export interface Facets { brand: Facet[]; category: Facet[]; series: Facet[]; sale_status: Facet[] }

export interface SearchFilters {
  brand?: string
  category?: string
  series?: string
  /** Giá trị cột Trạng thái của Excel, khớp nguyên văn. */
  status?: string
  missing?: string
  has?: string
  /** 'pos' = chỉ SKU có tổng tồn > 0. Luôn hiện chip bỏ được — không lọc ẩn. */
  stock?: 'pos'
}

/** Một dòng biểu đồ Trạng thái. status null = "Chưa có trạng thái". */
export interface StatusSlice { status: string | null; total: number; stock_value: number }
```

  và `Overview` thêm `statuses: StatusSlice[]`.

- [x] **Step 2: Fixture** — trong `fixtures.ts`:
  - `meta.columns` thêm `{ key: 'sale_status', label: 'Trạng thái', full_label: 'Trạng thái', kind: 'text' }`.
  - `facets` thêm `sale_status: [{ value: 'NGỦ', count: 1798 }, { value: 'TỒN CHẾT', count: 287 }]`.
  - `overview` thêm (tổng đúng bằng `stock.value_total` = 12 038 894 786):

```ts
  statuses: [
    { status: 'DƯ', total: 143, stock_value: 5400000000 },
    { status: 'TỒN CHẾT', total: 287, stock_value: 3550000000 },
    { status: 'CHẬM', total: 103, stock_value: 2560000000 },
    { status: 'ỔN', total: 28, stock_value: 400000000 },
    { status: 'SẮP HẾT', total: 9, stock_value: 90000000 },
    { status: 'ĐẶT NGAY', total: 1, stock_value: 38894786 },
    { status: null, total: 2, stock_value: 0 },
  ],
```

- [x] **Step 3: Test đỏ** — thêm vào `app.test.tsx`, trong `describe` của hàng lọc (hoặc một `describe('Ô lọc Trạng thái')` mới):

```tsx
describe('Ô lọc Trạng thái', () => {
  it('có ở cả hai khung, chọn thì gửi filters.status', async () => {
    const user = await boot()
    expect(fl(/Tồn kho/, 'Lọc theo trạng thái')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520')
    await within(panel(/Kết quả/)).findAllByRole('checkbox')
    await user.selectOptions(fl(/Kết quả/, 'Lọc theo trạng thái'), 'TỒN CHẾT')
    await waitFor(() =>
      expect((srv.last('search')?.filters as Record<string, string>).status).toBe('TỒN CHẾT'))
  })

  it('ô trống có thêm Trạng thái', async () => {
    await boot()
    const o = within(fl(/Tồn kho/, 'Lọc theo ô trống') as HTMLElement)
      .getByRole('option', { name: /Ô trống: Trạng thái/ })
    expect(o).toHaveValue('sale_status')
  })
})
```

  Chạy (trong `$HOME/ppf`, sau khi chép `src`): `npx vitest run -t "Ô lọc Trạng thái"` → FAIL (không tìm thấy nhãn).

- [x] **Step 4: Cài đặt `FilterBar`** — `MISSING_KEYS` thêm `'sale_status'`; thêm ô ngay sau ô series:

```tsx
      <select className="fsel" aria-label="Lọc theo trạng thái"
              value={filters.status ?? ''} onChange={(e) => onPatch({ status: e.target.value })}>
        <option value="">Mọi trạng thái</option>
        {facets?.sale_status?.map((f) => (
          <option key={f.value} value={f.value}>{f.value} ({f.count})</option>
        ))}
      </select>
```

  Sửa chú thích đầu file "Bốn ô lọc" → "Năm ô lọc". `filterbar.css`: `repeat(5, minmax(0, 1fr))` → `repeat(6, minmax(0, 1fr))` và thêm chú thích: "Sáu ô: chia hết cho 3 và 2, nên ở hai breakpoint hẹp không còn hàng dở."

- [x] **Step 5: Sửa test nguồn** — `tests/test_giao_dien.py` trong `test_luoi_hang_tieu_de_khong_de_lai_lo_hong`: regex `repeat\(5,` → `repeat\(6,`, thông điệp "năm cột" → "sáu cột".

- [x] **Step 6: Chạy** — `npx tsc -b --pretty false && npx vitest run` (trong `$HOME/ppf`) và `python3 -m unittest tests.test_giao_dien` → PASS. Test cũ nào đếm số ô lọc thì sửa con số cho khớp 6.

- [x] **Step 7: Commit** — mọi sửa làm trong `frontend/src` của repo, chép sang `$HOME/ppf` chỉ để chạy test; commit `"Thanh lọc thêm ô Trạng thái, lưới sáu cột"`.

---

## Task 6: Component biểu đồ Trạng thái

**Files:**
- Create: `frontend/src/features/overview/statusChart.ts` (hàm thuần: icon, phần trăm, bộ lọc)
- Create: `frontend/src/features/overview/StatusChart.tsx`
- Modify: `frontend/src/features/overview/overview.css`
- Create: `frontend/src/test/trang-thai.test.ts`

**Interfaces:**
- Consumes: `StatusSlice`, `SearchFilters` (Task 5).
- Produces:
  ```ts
  export function iconOf(status: string | null): { name: string; C: Icon }
  export function phanTram(v: number, tong: number): string
  export function locCua(status: string | null): SearchFilters
  export function StatusChart(p: { rows: StatusSlice[]; onPick: (f: SearchFilters) => void }): JSX.Element
  ```

- [x] **Step 1: Test đỏ (hàm thuần)** — `frontend/src/test/trang-thai.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { iconOf, locCua, phanTram } from '@/features/overview/statusChart'

describe('icon trạng thái', () => {
  it('theo tên, không phân biệt hoa thường và khoảng trắng', () => {
    expect(iconOf('TỒN CHẾT').name).toBe('skull')
    expect(iconOf('  tồn   chết ').name).toBe('skull')
    expect(iconOf('Sắp hết').name).toBe('battery-low')
  })
  it('trạng thái lạ ra dấu hỏi, trống ra gạch ngang', () => {
    expect(iconOf('HÀNG MẪU').name).toBe('question')
    expect(iconOf(null).name).toBe('minus')
  })
})

describe('phần trăm', () => {
  it('dưới 0,5% là <1%, bằng 0 là 0%, còn lại làm tròn', () => {
    expect(phanTram(38894786, 12038894786)).toBe('<1%')
    expect(phanTram(0, 100)).toBe('0%')
    expect(phanTram(5, 0)).toBe('0%')
    expect(phanTram(5400000000, 12038894786)).toBe('45%')
  })
})

describe('bộ lọc khi bấm', () => {
  it('trạng thái có tên và trạng thái trống', () => {
    expect(locCua('DƯ')).toEqual({ status: 'DƯ', stock: 'pos' })
    expect(locCua(null)).toEqual({ missing: 'sale_status', stock: 'pos' })
  })
})
```

  `npx vitest run src/test/trang-thai.test.ts` → FAIL (module không tồn tại).

- [x] **Step 2: `statusChart.ts`**

```ts
/** Phần logic thuần của biểu đồ Trạng thái — tách khỏi JSX để test trực tiếp. */
import {
  BatteryLow, Briefcase, CheckCircle, Hourglass, Minus, Moon, Question,
  ShoppingCart, Skull, Stack,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import type { SearchFilters } from '@/services/types'

/** Icon theo NGHĨA của trạng thái, thay cho màu: nhận ra được cả khi in đen
 *  trắng hay với người mù màu, và không đụng tới bảng màu hãng. Trạng thái
 *  Excel thêm sau này ra dấu hỏi — biểu đồ vẫn chạy, chỉ thiếu hình. */
const ICONS: Record<string, { name: string; C: Icon }> = {
  'TỒN CHẾT': { name: 'skull', C: Skull },
  'DƯ': { name: 'stack', C: Stack },
  'CHẬM': { name: 'hourglass', C: Hourglass },
  'ỔN': { name: 'check-circle', C: CheckCircle },
  'SẮP HẾT': { name: 'battery-low', C: BatteryLow },
  'ĐẶT NGAY': { name: 'shopping-cart', C: ShoppingCart },
  'NGỦ': { name: 'moon', C: Moon },
  'DỰ ÁN': { name: 'briefcase', C: Briefcase },
}
const LA = { name: 'question', C: Question }
const TRONG = { name: 'minus', C: Minus }

export const NHAN_TRONG = 'Chưa có trạng thái'

/** Đoạn thanh chiếm từ tỷ lệ này trở lên mới đủ chỗ cho icon. */
export const MIN_ICON = 0.06

export function chuanTen(s: string): string {
  return s.trim().replace(/\s+/g, ' ').toLocaleUpperCase('vi')
}

export function iconOf(status: string | null) {
  if (status === null) return TRONG
  return ICONS[chuanTen(status)] ?? LA
}

export function phanTram(v: number, tong: number): string {
  if (tong <= 0 || v <= 0) return '0%'
  const p = (v / tong) * 100
  return p < 0.5 ? '<1%' : `${Math.round(p)}%`
}

/** Bộ lọc gửi sang panel Tồn kho — cùng tập SKU với dòng vừa bấm. */
export function locCua(status: string | null): SearchFilters {
  return status === null
    ? { missing: 'sale_status', stock: 'pos' }
    : { status, stock: 'pos' }
}
```

- [x] **Step 3: `StatusChart.tsx`**

```tsx
/** Biểu đồ Trạng thái tồn kho: một thanh 100% (tổng hợp) + bảng dòng (chi tiết).
 *
 *  Một tông màu cho mọi đoạn; trạng thái nhận ra bằng icon và chữ. Thanh là
 *  aria-hidden — bảng dòng mới là thứ trình đọc màn hình và bàn phím dùng.
 */
import { useState } from 'react'
import { count, money, num } from '@/services/format'
import type { SearchFilters, StatusSlice } from '@/services/types'
import { iconOf, locCua, MIN_ICON, NHAN_TRONG, phanTram } from './statusChart'

export function StatusChart({ rows, onPick }: {
  rows: StatusSlice[]
  onPick: (f: SearchFilters) => void
}) {
  const [hot, setHot] = useState<number | null>(null)
  const tong = rows.reduce((s, r) => s + r.stock_value, 0)
  const sku = rows.reduce((s, r) => s + r.total, 0)
  const ten = (r: StatusSlice) => r.status ?? NHAN_TRONG
  const len = (i: number) => ({
    onMouseEnter: () => setHot(i), onMouseLeave: () => setHot(null),
  })

  return (
    <div className="btile btile--status">
      <div className="stc__hd">
        <p className="btile__k">Trạng thái tồn kho</p>
        <p className="stc__sum mono" title={`${num(tong)} VNĐ`}>
          {count(sku)} SKU · {money(tong)}
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="stc__empty">Chưa có SKU nào còn tồn</p>
      ) : (
        <>
          <div className="stc__bar" aria-hidden="true">
            {rows.map((r, i) => {
              const w = tong > 0 ? r.stock_value / tong : 0
              if (w <= 0) return null
              const { C } = iconOf(r.status)
              return (
                <span key={ten(r)} className="stc__seg"
                      data-hot={hot === i ? '1' : undefined}
                      style={{ flex: `${w} 1 0` }}
                      title={`${ten(r)} · ${count(r.total)} SKU · ${money(r.stock_value)}`}
                      onClick={() => onPick(locCua(r.status))} {...len(i)}>
                  {w >= MIN_ICON && <C size={14} weight="bold" />}
                </span>
              )
            })}
          </div>

          <ul className="stc__rows" aria-label="Trạng thái tồn kho">
            {rows.map((r, i) => {
              const { name, C } = iconOf(r.status)
              const w = tong > 0 ? r.stock_value / tong : 0
              return (
                <li key={ten(r)}>
                  <button type="button" className="stc__row"
                          data-hot={hot === i ? '1' : undefined}
                          onClick={() => onPick(locCua(r.status))}
                          onFocus={() => setHot(i)} onBlur={() => setHot(null)}
                          {...len(i)}>
                    <span className="stc__ic" data-icon={name} aria-hidden="true">
                      <C size={16} />
                    </span>
                    <span className="stc__name">{ten(r)}</span>
                    <span className="stc__n mono">{count(r.total)} SKU</span>
                    <span className="stc__v mono" title={`${num(r.stock_value)} VNĐ`}>
                      {money(r.stock_value)}
                    </span>
                    <span className="stc__p mono">{phanTram(r.stock_value, tong)}</span>
                    <span className="stc__mini" aria-hidden="true">
                      <i style={{ width: `${w * 100}%` }} />
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}
```

- [x] **Step 4: CSS** — cuối `overview.css` (trước media query hẹp), dùng token mực/ viền đang có của file (đọc đầu file để dùng đúng tên biến; ví dụ `--ink-2`, `--line`):

```css
/* Biểu đồ Trạng thái: rộng hết hàng. Một tông cho mọi đoạn — trạng thái
   nhận ra bằng icon + chữ, không bằng màu. */
.btile--status { grid-column: 1 / -1; display: flex; flex-direction: column; gap: 10px; }
.stc__hd { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.stc__sum { margin: 0; font-size: 12px; opacity: .8; }
.stc__empty { margin: 0; opacity: .7; }
.stc__bar { display: flex; gap: 2px; height: 26px; border-radius: 6px; overflow: hidden; }
.stc__seg {
  display: flex; align-items: center; justify-content: center; min-width: 0;
  background: color-mix(in srgb, currentColor 22%, transparent);
  cursor: pointer; transition: background .15s;
}
.stc__seg[data-hot] { background: color-mix(in srgb, currentColor 42%, transparent); }
.stc__rows { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; }
.stc__row {
  width: 100%; display: grid; align-items: center; gap: 10px;
  grid-template-columns: 18px minmax(0, 1fr) 76px 72px 40px minmax(40px, 22%);
  padding: 4px 6px; border: 0; border-radius: 6px; background: transparent;
  color: inherit; font: inherit; text-align: left; cursor: pointer;
}
.stc__row[data-hot] { background: color-mix(in srgb, currentColor 8%, transparent); }
.stc__row:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
.stc__ic { display: flex; }
.stc__name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.stc__n, .stc__v, .stc__p { text-align: right; font-size: 12px; }
.stc__mini { height: 6px; border-radius: 3px; background: color-mix(in srgb, currentColor 8%, transparent); }
.stc__mini > i { display: block; height: 100%; border-radius: 3px;
  background: color-mix(in srgb, currentColor 35%, transparent); }
```

  Trong media query hẹp đã có: `.stc__row { grid-template-columns: 18px minmax(0, 1fr) 64px 64px 36px; } .stc__mini { display: none; }`.

- [x] **Step 5: Chạy** — `npx tsc -b --pretty false && npx vitest run src/test/trang-thai.test.ts` → PASS.

- [x] **Step 6: Commit** — `"Component biểu đồ Trạng thái tồn kho (icon, không màu)"`.

---

## Task 7: Gắn biểu đồ vào Tổng quan, bấm sang Tồn kho, chip `Tổng tồn > 0`

**Files:**
- Modify: `frontend/src/features/overview/OverviewPanel.tsx` (prop `onStatus`, render `StatusChart`)
- Modify: `frontend/src/features/stock/StockPanel.tsx` (prop `preset`, chip), `frontend/src/features/stock/stock.css`
- Modify: `frontend/src/app/App.tsx` (state `stockPreset`, `openStatus`)
- Test: `frontend/src/test/app.test.tsx`

**Interfaces:**
- Consumes: `StatusChart`, `locCua` (Task 6); `SearchFilters.stock` (Task 5).
- Produces: `export interface StockPreset { filters: SearchFilters; n: number }` (trong `StockPanel.tsx`).

- [x] **Step 1: Test đỏ** — thêm vào `app.test.tsx`:

```tsx
describe('Biểu đồ Trạng thái tồn kho', () => {
  const bd = () => within(panel(/Tổng quan/)).getByRole('list', { name: 'Trạng thái tồn kho' })

  it('đủ dòng, icon theo trạng thái, tổng khớp tile Tổng giá trị tồn kho', async () => {
    await boot()
    const rows = within(bd()).getAllByRole('button')
    expect(rows).toHaveLength(7)
    expect(rows[0]).toHaveAccessibleName(/^DƯ/)
    expect(rows[1].querySelector('[data-icon]')).toHaveAttribute('data-icon', 'skull')
    expect(rows[5]).toHaveTextContent('<1%')
    expect(rows[6]).toHaveTextContent('Chưa có trạng thái')
    expect(rows[6].querySelector('[data-icon]')).toHaveAttribute('data-icon', 'minus')
    const tile = document.querySelector('.btile--sum .btile__big')!.textContent!
    expect(document.querySelector('.stc__sum')).toHaveTextContent(tile)
    expect(document.querySelector('.stc__sum')).toHaveTextContent('573 SKU')
  })

  it('bấm một dòng: sang Tồn kho, bỏ từ khoá cũ, lọc đúng trạng thái + tồn > 0', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Lọc tồn kho'), 'abc')
    await user.click(within(bd()).getByRole('button', { name: /^TỒN CHẾT/ }))
    expect(nav(/^Tồn kho/)).toHaveAttribute('aria-current', 'true')
    expect(screen.getByLabelText('Lọc tồn kho')).toHaveValue('')
    // Đợi quá DEBOUNCE (250ms): timer gõ dở không được bắn lại "abc".
    await new Promise((r) => setTimeout(r, 400))
    await waitFor(() => {
      expect(srv.last('stock')?.filters).toEqual({ status: 'TỒN CHẾT', stock: 'pos' })
      expect(srv.last('stock')?.q).toBeUndefined()
    })
    expect(fl(/Tồn kho/, 'Lọc theo trạng thái')).toHaveValue('TỒN CHẾT')
  })

  it('chip Tổng tồn > 0 hiện và bỏ được', async () => {
    const user = await boot()
    await user.click(within(bd()).getByRole('button', { name: /^TỒN CHẾT/ }))
    const chip = within(panel(/Tồn kho/)).getByRole('button', { name: /Bỏ lọc tổng tồn > 0/ })
    await user.click(chip)
    await waitFor(() =>
      expect(srv.last('stock')?.filters).toEqual({ status: 'TỒN CHẾT' }))
    expect(within(panel(/Tồn kho/)).queryByRole('button', { name: /Bỏ lọc tổng tồn/ })).toBeNull()
  })

  it('dòng Chưa có trạng thái lọc theo ô trống', async () => {
    const user = await boot()
    await user.click(within(bd()).getByRole('button', { name: /^Chưa có trạng thái/ }))
    await waitFor(() =>
      expect(srv.last('stock')?.filters).toEqual({ missing: 'sale_status', stock: 'pos' }))
  })
})
```

  Ghi chú: fixture `facets.sale_status` phải có `TỒN CHẾT` (đã có từ Task 5) để ô chọn hiện đúng giá trị. Chạy → FAIL (không có list "Trạng thái tồn kho").

- [x] **Step 2: `OverviewPanel`** — thêm prop và render ngay trước `btile--strip`:

```tsx
export function OverviewPanel({ onOpenIssue, onStatus }: {
  onOpenIssue: (kind: 'price' | 'dup') => void
  onStatus: (f: SearchFilters) => void
}) {
  …
          <StatusChart rows={overview.statuses ?? []} onPick={onStatus} />

          <div className="btile btile--strip">
```

  (import `StatusChart` từ `./StatusChart`, `SearchFilters` từ `@/services/types`.)

- [x] **Step 3: `StockPanel`** — thêm:

```tsx
import { X } from '@phosphor-icons/react'

/** Lệnh "mở Tồn kho với bộ lọc này" từ nơi khác (biểu đồ Trạng thái). `n`
 *  tăng mỗi lần bấm, để bấm lại cùng một dòng vẫn là một lệnh mới. */
export interface StockPreset { filters: SearchFilters; n: number }

export function StockPanel({ onOpen, preset }: {
  onOpen: (sku: number) => void
  preset?: StockPreset
}) {
  …
  // Lệnh từ biểu đồ THAY toàn bộ trạng thái lọc: từ khoá, timer gõ dở, bộ
  // lọc cũ. Giữ lại cái nào thì số dòng hiện ra lệch với số trên biểu đồ.
  useEffect(() => {
    if (!preset) return
    if (timer.current) window.clearTimeout(timer.current)
    setText('')
    setQ('')
    setFilters(preset.filters)
  }, [preset])
```

  Trong `panel__top`, ngay sau `panel__sub`:

```tsx
          {filters.stock === 'pos' && (
            <button type="button" className="stk__chip"
                    onClick={() => patch({ stock: undefined })}
                    aria-label="Bỏ lọc tổng tồn > 0">
              Tổng tồn &gt; 0 <X size={11} weight="bold" aria-hidden="true" />
            </button>
          )}
```

  `stock.css`:

```css
/* Chip bộ lọc không có ô chọn riêng (hiện có: tổng tồn > 0 từ biểu đồ
   Trạng thái). Luôn nhìn thấy và bỏ được — không có bộ lọc ẩn. */
.stk__chip {
  display: inline-flex; align-items: center; gap: 4px; flex: none;
  height: 22px; padding: 0 8px; border-radius: 11px;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  background: transparent; color: inherit; font: inherit; font-size: 11px;
  cursor: pointer;
}
.stk__chip:hover { background: color-mix(in srgb, currentColor 8%, transparent); }
```

- [x] **Step 4: `App.tsx`**:

```tsx
import { StockPanel, type StockPreset } from '@/features/stock/StockPanel'
import type { SearchFilters } from '@/services/types'
…
  const [stockPreset, setStockPreset] = useState<StockPreset>()
  const openStatus = useCallback((filters: SearchFilters) => {
    setStockPreset((p) => ({ filters, n: (p?.n ?? 0) + 1 }))
    setAt('stock')
  }, [])
…
      node: <OverviewPanel onOpenIssue={setIssue} onStatus={openStatus} /> },
…
      node: <StockPanel onOpen={setOpenSku} preset={stockPreset} /> },
```

- [x] **Step 5: Chạy** — `npx tsc -b --pretty false && npx vitest run` → PASS toàn bộ.

- [x] **Step 6: Commit** — `"Tổng quan: biểu đồ Trạng thái, bấm sang Tồn kho đã lọc"`.

---

## Task 8: README, build, kiểm trên dữ liệu thật, commit

**Files:**
- Modify: `README.md`
- Modify: `web/index.html`, `web/assets/*` (build)

- [x] **Step 1: README** — sửa đúng các chỗ sau (grep trước khi sửa):
  - Mục Tồn kho (`Nguồn: ba cột …`): → "Nguồn: ba cột `Miền Nam`, `Miền Bắc`, `Tổng tồn kho` (BR–BT) … Tên cũ `Tổng` vẫn được nhận." Nhãn `Tổng` trong câu Empty/khung giữ nguyên nếu là chữ trên giao diện.
  - Thêm đoạn con **Biểu đồ Trạng thái tồn kho** vào mục Tổng quan: dữ liệu (chỉ tồn > 0, sắp theo giá trị, khớp tile tổng), icon thay màu (bảng tám icon + dấu hỏi + gạch ngang), bấm → Tồn kho, xoá từ khoá/bộ lọc cũ, chip `Tổng tồn > 0`.
  - Mục thanh lọc: năm → sáu ô, thêm ô Trạng thái; sơ đồ 3 cột/2 cột vẽ lại cho 6 ô (không còn hàng dở).
  - Mục Cấu trúc dữ liệu: "55 cột … chín nhóm" → "75 cột … mười một nhóm" (liệt kê thêm Doanh số, Tình trạng bán; bốn cột chi phí bằng tiền trong Giá nhập); bỏ câu "Các cột còn lại (`SO T1`…`SO T12`, `Stock bán được MN/MB`…) vào phần mở rộng…", thay bằng: "Hiện không còn cột nào nằm trong phần mở rộng; cột Excel thêm sau này vẫn vào đó." Thêm đoạn **Tên cũ và mẫu**: `Tổng` ↔ `Tổng tồn kho`, `SO <năm>`, thứ tự ưu tiên, hai cột cùng khớp mẫu thì cột sau vào extra.
  - Mục migration: thêm **v3 → v4**: thêm 20 cột, điền từ extra theo kiểu; sao lưu `data/productplanner-v3.bak` (không ghi đè, có hậu tố thời gian nếu đã có); lần clone đầu tiên báo ~2.392 dòng đổi vì dấu vân tay dòng giờ tính trên 75 cột, không sinh dòng changelog nào. Code v3 mở DB v4 bị từ chối.
  - Mục Xuất file: sơ đồ bảng chọn nhắc "chín nhóm" → "mười một nhóm".
  - Bảng số test: cập nhật theo `python3 -m unittest discover -s tests` từng file và tổng Vitest.

- [x] **Step 2: Toàn bộ test** — `python3 -m unittest discover -s tests`, `npx tsc -b --pretty false`, `npx vitest run` → PASS. Kiểm `diff -rq frontend/src "$HOME/ppf/src"` rỗng.

- [x] **Step 3: Kiểm dữ liệu thật trên bản sao** — lặp lại Task 2 Step 6 trên bản sao mới, rồi:

```python
from app import overview, stock
print(overview.statuses(conn))
print(sum(r["stock_value"] for r in overview.statuses(conn)), stock.summary(conn)["value_total"])
print(stock.list_stock(conn, filters={"status": "TỒN CHẾT", "stock": "pos"})["total"])
```

  Kỳ vọng: 5 dòng (DƯ, TỒN CHẾT, CHẬM, ỔN, SẮP HẾT), tổng 570 SKU ≈ 11,92 tỷ, hai tổng bằng nhau, lọc TỒN CHẾT ra 287. Bản sao và `.bak` của nó chuyển vào `to_delete/` sau khi kiểm.

- [x] **Step 4: Build** — `cd "$HOME/ppf" && rm -rf "$HOME/web" && npm run build`; chép `index.html` + asset mới vào `web/`, asset cũ `mv -n` vào `to_delete/productplanner-web-asset-cu/`; `md5sum` hai bên khớp.

- [x] **Step 5: Commit** — `"README + build: 75 cột, DB v4, biểu đồ Trạng thái"`; dọn khoá `.git`.

---

## Self-review

- Spec §1 cột/nhóm → Task 1. §2 alias/mẫu → Task 1 (+ Review Focus 1, 2). §3 migration + sao lưu → Task 2 (+ Focus 3). §4 lọc/facets/chip → Task 3, 5, 7. §5 dữ liệu → Task 4; hình + icon → Task 6 (+ Focus 4); tương tác → Task 7 (+ Focus 5). §6 README → Task 8. §7 kiểm thử dữ liệu thật → Task 2 Step 6, Task 8 Step 3.
- Lệch có chủ đích so với spec: hai cột cùng khớp MẪU thì cột sau vào `extra` thay vì `duplicates` (spec nói "giống cơ chế hiện có") — `duplicates` bị bỏ khỏi `extra`, tức mất dữ liệu cột `SO 2025`. Ghi vào README.
