# Tồn kho: cột lõi, changelog riêng và panel

Ngày: 2026-09-17. Trạng thái: đã duyệt hướng A và ba mục thiết kế trong
phiên brainstorm. Phần D của lộ trình A→B→C→D. Kế thừa spec
`2026-09-16-changelog-master-data-design.md` (DB v2, bảng `changes`).

## 1. Vấn đề

Excel `Product Master Database.xlsx` nay có ba cột tồn kho trong sheet
`Master_Data`: BQ `Miền bắc`, BR `Miền Nam`, BS `Tổng`, dưới tiêu đề khối
`Dữ liệu tồn kho` (dòng 1). Tool hiện đọc chúng vào `products.extra` như mọi
cột lạ: không có tên kỹ thuật, không theo dõi thay đổi, không hiện thành nhóm
riêng trên card, không có chỗ tra tồn kho toàn cục.

Sheet `Stockuptodate` KHÔNG được đọc — người dùng đã chốt nguồn duy nhất là ba
cột trong `Master_Data`. Ba cột hiện trống trên toàn bộ 2.436 dòng; Excel sẽ
điền (công thức hoặc dán số). Tool đọc giá trị đã tính, không tính lại `Tổng`.

## 2. Phạm vi

Làm:

- Ba cột lõi mới + nhóm "Tồn kho" trên card.
- Bảng `stock_changes` tách khỏi `changes`, một dòng/model/lần chạy chứa đủ
  ba cặp cũ→mới.
- Panel "Tồn kho" hiện tồn hiện tại (không hiện nhật ký).
- Lịch sử tồn kho của một SKU hiện trong card SKU.
- Cột `sync_runs.stock_changed`; dòng lịch sử hiện "· N tồn kho".
- DB v2 → v3, một chiều, không xoá gì.

Không làm:

- Không đọc `Stockuptodate`.
- Không xuất Excel từ panel Tồn kho.
- Không liệt kê sự kiện tồn kho trong chi tiết lần chạy (HistoryPanel).
- Không đưa tồn kho vào bảng `changes`, không đổi nghĩa `cells_changed`.
- Không có nút clone riêng: tồn kho đi cùng lần clone Master_Data.

## 3. Quyết định đã duyệt

| # | Quyết định | Hệ quả |
|---|---|---|
| D1 | Sự kiện = bất kỳ ô nào trong 3 cột đổi | So cả ba, khác một là ghi |
| D2 | Panel chỉ hiện tồn hiện tại | Nhật ký xem trong card SKU |
| D3 | Nguồn = 3 cột BQ/BR/BS trong `Master_Data` | Không đụng `Stockuptodate` |
| D4 | Trống ≠ 0 | Trống→0 và 0→trống đều là sự kiện, giống cột giá |
| D5 | 1 dòng/model, đủ 3 cặp cũ→mới | Bảng riêng có cột cố định, không dạng field/value |
| D6 | Hướng A: cột lõi + bảng riêng | Panel query thẳng `products`, tên kỹ thuật ổn định |

## 4. Dữ liệu

### 4.1 Ba cột lõi mới (`app/columns.py`)

Thêm vào `_CORE`, ngay sau khối "Giá bán" (sau `bonus_year`), trước khối
phân quyền:

| key | Tiêu đề Excel (so theo tên, đã `norm_header`) | kind |
|---|---|---|
| `stock_mb` | `Miền bắc` | num |
| `stock_mn` | `Miền Nam` | num |
| `stock_total` | `Tổng` | num |

Ba tiêu đề là duy nhất trong sheet (đã kiểm: chỉ 8 tiêu đề phân quyền trùng
nhau). `norm_header` thường hoá nên "Miền Bắc"/"Miền bắc" như nhau.

- KHÔNG đưa vào `REQUIRED_KEYS`: thiếu cột → clone vẫn chạy, ba cột NULL,
  `header_map.missing` báo như hiện nay.
- KHÔNG đưa vào `TRACKED_KEYS`: tồn kho không đi qua `changes`.
- `GROUPS` thêm `("Tồn kho", ["stock_mb", "stock_mn", "stock_total"])` ngay
  sau nhóm "Giá bán".
- `CORE_KEYS` tự mở rộng → `row_hash` đã bao gồm ba cột, nên dòng không đổi
  gì vẫn đi đường tắt `row_hash == digest`.
- Hằng mới `STOCK_KEYS = ["stock_mb", "stock_mn", "stock_total"]` để
  `clone.py`, `db.py`, `stock.py` dùng chung.

### 4.2 Bảng `stock_changes` (`app/db.py`, trong `SCHEMA`)

```sql
CREATE TABLE IF NOT EXISTS stock_changes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    run_id     INTEGER NOT NULL REFERENCES sync_runs(run_id),
    sku_id     INTEGER NOT NULL REFERENCES products(sku_id),
    model_norm TEXT    NOT NULL,
    old_mb     REAL, new_mb    REAL,
    old_mn     REAL, new_mn    REAL,
    old_total  REAL, new_total REAL,
    changed_at TEXT    NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_stk_sku ON stock_changes(sku_id, id);
CREATE INDEX IF NOT EXISTS idx_stk_run ON stock_changes(run_id);
```

Giá trị lưu dạng số thật (REAL) chứ không phải chuỗi như `changes`, vì đây
là bảng có cột cố định và giao diện cần định dạng số. NULL nghĩa là ô trống.

### 4.3 `sync_runs.stock_changed`

`ALTER TABLE sync_runs ADD COLUMN stock_changed INTEGER NOT NULL DEFAULT 0`
(cũng thêm vào DDL tạo mới trong `SCHEMA`). `_finish_run` ghi
`counts["stock_changed"]`.

## 5. Luồng clone (`app/clone.py`)

Hàm mới:

```python
def _log_stock(conn, run_id, sku_id, model_norm, old, new):
    """old/new: dict key→float|None cho STOCK_KEYS. Một dòng, đủ ba cặp."""
```

Hàm so sánh:

```python
def _stock_doi(old_row, current):
    """True nếu bất kỳ cột STOCK_KEYS nào khác nhau theo to_text (trống ≠ 0)."""
```

Điểm ghi trong `_apply`:

1. Model mới (`old is None`): sau `_insert`, nếu ít nhất một trong ba ô có
   giá trị → `_log_stock(old=None×3, new=current)`. Cả ba trống → không ghi.
2. Model quay lại (`returned`): cùng quy tắc như model mới, `old = NULL×3`
   (không so với giá trị cũ trong DB — "quay lại = thêm mới").
3. Model đang có, hash khác, không quay lại: sau vòng so `TRACKED_KEYS`, nếu
   `_stock_doi(old, current)` → `_log_stock(old=từ DB, new=current)`.
4. Model rời đi: không ghi `stock_changes`.

`counts["stock_changed"]` = số dòng `_log_stock` đã ghi. `cells_changed` giữ
nguyên nghĩa, KHÔNG cộng tồn kho. `rows_changed` không đổi cách đếm.

Ép kiểu khi ghi: `current[key]` là chuỗi `to_text` → `float(...)` hoặc None;
`old[key]` đọc từ cột REAL của `products` đã là số/None. So sánh dùng
`to_text(old[key], "num") != current[key]` để nhất quán với cách so cột giá.

Không commit riêng; `_finish_run` là điểm commit duy nhất (giữ savepoint của
phần A).

## 6. API và giao diện

### 6.1 Backend

Module mới `app/stock.py`:

```python
ORDERS = {"total": "stock_total", "mb": "stock_mb", "mn": "stock_mn", "model": "model"}

def list_stock(conn, q=None, order="total", direction="desc", limit=40, offset=0):
    """SKU is_present=1 có ít nhất một ô tồn không NULL. q lọc LIKE trên
    model và product_name (không phân biệt hoa thường). Trả về
    {total, limit, offset, items:[{sku_id, brand, model, product_name,
    stock_mb, stock_mn, stock_total}]}. order ngoài ORDERS → 'total';
    direction ngoài asc/desc → 'desc'. limit kẹp [1, 500]. Sắp xếp phụ theo
    model COLLATE NOCASE; NULL xếp cuối ở mọi chiều."""

def sku_stock_history(conn, sku_id, limit=200):
    """Dòng stock_changes của SKU, mới nhất trước, kèm r.started_at.
    Mỗi dòng: {id, run_id, started_at, old_mb, new_mb, old_mn, new_mn,
    old_total, new_total, changed_at}."""

def summary(conn):
    """{skus: COUNT(stock_total > 0), total_mb: SUM(stock_mb),
    total_mn: SUM(stock_mn)} trên is_present=1; SUM NULL → 0."""
```

`app/api.py`:

- route mới `stock` → `stock.list_stock(conn, p.get("q"), p.get("order","total"),
  p.get("direction","desc"), p.get("limit",40), p.get("offset",0))`.
- `product` trả thêm `"stock_history": stock.sku_stock_history(conn, sku_id)`.
- `overview.build` thêm `"stock": stock.summary(conn)`.
- `runs` không đổi mã: `SELECT *` đã trả `stock_changed`.

### 6.2 Frontend

`frontend/src/services/types.ts`:

```ts
export interface StockItem { sku_id: number; brand: string | null; model: string;
  product_name: string | null; stock_mb: number | null; stock_mn: number | null;
  stock_total: number | null }
export interface StockList { total: number; limit: number; offset: number; items: StockItem[] }
export interface StockChange { id: number; run_id: number; started_at: string;
  old_mb: number | null; new_mb: number | null; old_mn: number | null; new_mn: number | null;
  old_total: number | null; new_total: number | null; changed_at: string }
export type StockOrder = 'total' | 'mb' | 'mn' | 'model'
```

`Overview` thêm `stock: { skus: number; total_mb: number; total_mn: number }`;
`Run` thêm `stock_changed: number`; `ProductDetail` thêm `stock_history: StockChange[]`.

`services/api.ts`: `stock(q, order, direction, limit, offset)`.

Panel `frontend/src/features/stock/StockPanel.tsx` + `stock.css`, mặt mới
trong `App.tsx`: `{ slot: 3, label: 'Tồn kho', count: overview?.stock.skus ?? 0,
node: <StockPanel onOpen={setOpenSku} /> }`. Theo mẫu `MissingPricePanel`:

- Dòng tóm tắt: "N SKU có hàng · Miền Bắc x · Miền Nam y" (từ `overview.stock`).
- Ô lọc theo model/tên, debounce 250 ms, gọi lại từ `offset 0`.
- Bảng: Hãng · Model · Sản phẩm · MB · MN · Tổng. Bấm tiêu đề MB/MN/Tổng/Model
  đổi `order`; bấm lại đảo `direction`. Mặc định `total desc`.
- Bấm dòng → `onOpen(sku_id)`. "Tải thêm" 40 dòng/lần. Nạp lại khi
  `dataVersion` đổi.
- Rỗng: "Chưa có dữ liệu tồn kho — ba cột Miền bắc / Miền Nam / Tổng trong
  Excel đang trống" khi `total === 0 && !q`; "Không có model khớp" khi có `q`.

Card `ProductCard.tsx`:

- Nhóm "Tồn kho" tự hiện qua `meta.groups` (không sửa logic nhóm).
- Khối mới "Lịch sử tồn kho" đặt ngay dưới "Lịch sử thay đổi", chỉ hiện khi
  `stock_history.length > 0`. Mỗi dòng: `ngày (started_at) · MB a→b · MN c→d ·
  Tổng e→f`. Cặp không đổi in class `muted`; NULL hiện "—". Định dạng số bằng
  `count()` trong `services/format`.

`HistoryPanel.tsx` / `runStatus.ts`: `runSummary` nối thêm "· N tồn kho" khi
`stock_changed > 0`.

## 7. Nâng cấp DB (`app/db.py`)

`SCHEMA_VERSION = 3`. `migrate()` giữ khung hiện tại (từ chối phiên bản > 3
trước BEGIN; điều kiện chạy theo cấu trúc thật; BEGIN/commit/rollback):

- Điều kiện chạy thêm: `stock_changes` chưa có, hoặc `sync_runs` thiếu
  `stock_changed`, hoặc `db_version < 3`.
- Trong transaction, sau phần v2 sẵn có: `CREATE TABLE IF NOT EXISTS
  stock_changes` + 2 index; `ALTER TABLE sync_runs ADD COLUMN stock_changed`
  nếu thiếu. Ba cột lõi mới đã được cơ chế `thieu` sẵn có thêm và điền từ
  `extra` (DB hiện tại chứa khoá "Miền bắc"… = NULL trong `extra` sau lần
  clone gần nhất; điền xong xoá khoá).
- `db_version = 3`.
- `_vacuum_an_toan` chỉ gọi khi có `DROP` (tức đường v1→v2). v2→v3 không xoá
  gì, không VACUUM.

Bản code v2 từ chối mở DB v3 (`migrate()` ném "DB phiên bản 3 mới hơn bản
code này (2) — cập nhật Product Planner"): khôi phục bản sao lưu hoặc cập
nhật. Chỉ bản v1 mới mở được: nó tạo lại `cell_changes` và ghi tồn kho ngược
vào `extra`; bản v3 mở lại thấy `cell_changes` nên dọn bảng và điền lại cả
tám cột (năm cột giá `_COT_GIA_TU_EXTRA`, ba cột `C.STOCK_KEYS`) từ `extra`,
không đợi lần clone kế. README ghi "đừng chạy bản cũ trên DB này".

Sau nâng cấp, Excel còn trống ba cột → lần clone đầu ghi 0 dòng
`stock_changes`. Khi Excel được điền → mỗi SKU có ít nhất một ô có giá trị
sinh 1 dòng `old = NULL×3` (điểm gốc); từ đó chỉ ghi khi đổi.

## 8. Kiểm thử

`tests/test_ton_kho.py` (Python, unittest, fixture openpyxl tại chỗ như
`test_clone.py`):

- map ba cột theo tên, kể cả "Miền Bắc" viết hoa; nhóm "Tồn kho" có đủ ba
  key; không nằm trong `REQUIRED_KEYS`/`TRACKED_KEYS`.
- Excel thiếu ba cột → clone OK, ba cột NULL, 0 dòng `stock_changes`.
- Điền lần đầu: SKU có 1 ô giá trị → 1 dòng old NULL×3; SKU cả ba trống →
  0 dòng.
- Đổi một cột → đúng 1 dòng, đủ ba cặp; trống→0 là sự kiện; 0→trống là sự
  kiện; không đổi → 0 dòng; `cells_changed` không đổi khi chỉ tồn kho đổi.
- Model rời → 0 dòng; model quay lại có hàng → 1 dòng old NULL×3.
- `sync_runs.stock_changed` = số dòng ghi; clone hỏng giữa chừng không để
  lại dòng `stock_changes` (savepoint).

`tests/test_db_migrate.py` thêm: fixture v2 (có `changes`, `db_version=2`,
`extra` chứa `"Miền bắc": "5"`) → v3 đủ cột/bảng/index, `stock_mb = 5.0`,
khoá bị xoá khỏi `extra`; hỏng giữa chừng rollback rồi chạy lại được; từ
chối v4; DB v3 mở lại không làm gì.

`tests/test_stock_api.py`: lọc `q`, mỗi `order`/`direction`, NULL cuối, kẹp
`limit`, phân trang, `product.stock_history` thứ tự mới nhất trước,
`overview.stock`, `runs[].stock_changed`.

Vitest: `StockPanel` (render tóm tắt/bảng, đổi sắp xếp, mở card, tải thêm,
trạng thái rỗng hai kiểu), `ProductCard` khối "Lịch sử tồn kho" (ẩn khi
rỗng, cặp không đổi mờ, NULL "—"), `runSummary` "· N tồn kho". Build `web/`.

## 9. Tài liệu và vận hành

README: mục "Tồn kho" (nguồn ba cột, quy tắc sự kiện, panel, card), bảng
phiên bản DB thêm dòng v3, câu "đừng chạy bản cũ" cập nhật cho v3.

Bàn giao: sao lưu `data/productplanner.db` (+`-wal`/`-shm`) khi app đóng;
mở app một lần → `db_version=3`, bảng `stock_changes` có; clone → 0 dòng
(lần clone đầu sau nâng cấp báo mọi dòng là "sửa" — `row_hash` đổi vì thêm
ba khoá vào `CORE_KEYS` — 0 sự kiện, 0 tồn kho: bình thường);
điền thử ba ô cho một SKU → clone → 1 dòng old NULL; đổi một ô → 1 dòng đủ
ba cặp; panel Tồn kho hiện SKU đó; card hiện nhóm và lịch sử.

## 10. File đụng tới

Backend: `app/columns.py`, `app/db.py`, `app/clone.py`, `app/stock.py` (mới),
`app/api.py`, `app/overview.py`. Frontend: `services/types.ts`,
`services/api.ts`, `services/runStatus.ts`, `features/stock/StockPanel.tsx`
(mới), `features/stock/stock.css` (mới), `features/search/ProductCard.tsx`,
`app/App.tsx`. Tests: `tests/test_ton_kho.py` (mới),
`tests/test_db_migrate.py`, `tests/test_stock_api.py` (mới), Vitest cạnh
component. Docs: `README.md`. Build: `web/`.
