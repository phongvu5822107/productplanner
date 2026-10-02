# Changelog mới cho Master_Data

Ngày 16/09/2026. Trạng thái: **hoàn tất** — đã triển khai (`ca32e81`, `ede7197`, `6f2bf07`, `8e7cb3c`); DB hiện ở `SCHEMA_VERSION = 5`.

---

## 1. Vấn đề

Bảng `cell_changes` có 617 nghìn dòng (~130 MB trên DB 133 MB) sau 67 lần
clone. Phần lớn là nhiễu:

- 16 cột lợi nhuận phân quyền là giá trị công thức. Đổi một tham số % ở dòng
  2 là 2.400 dòng × 16 cột thành "thay đổi" — mỗi cột ~20 nghìn dòng log.
- Cột `extra` ghi cả khối JSON cho mỗi lần đổi một khoá: 27 nghìn dòng, 20 MB.
- SKU mới sinh ~25 dòng NEW_SKU, một dòng cho mỗi ô có giá trị, dù giá trị đó
  đã nằm trong `products`.
- `run_detail` cắt ở 2.000 dòng mà giao diện không báo.

Câu hỏi thật của người dùng là: *giá nhập của mã này đổi khi nào, từ bao
nhiêu lên bao nhiêu, và danh mục thêm bớt mã nào.* Không câu nào cần tới
log của cột công thức.

## 2. Phạm vi

**Làm:**

- Log chỉ ghi: model thêm/xoá; thay đổi của 7 cột theo dõi; thay đổi tham số
  dòng 2.
- Nâng 5 cột (% chi phí bán hàng ×4, Hệ số giá list) từ `extra` lên cột lõi.
- Bảng `changes` thay `cell_changes`; migration một chiều, xoá lịch sử cũ,
  VACUUM.
- Giao diện Lịch sử và card chi tiết hiển thị 4 loại sự kiện; `run_detail`
  không giới hạn.

**Không làm:**

- Giữ hay chuyển đổi lịch sử cũ (đã chọn xoá sạch).
- Log cấu trúc cột (đã có `schema_log`), đổi Hãng/Nhóm/Series.
- Lọc lịch sử theo cột, xuất lịch sử ra file, biểu đồ giá theo thời gian.
- Giới hạn thời gian lưu. Log giữ vô hạn: một đợt cập nhật giá toàn hãng
  ~2.400 dòng (~200 KB), clone hằng ngày vài chục dòng — mười năm là vài chục
  MB. Cần thì thêm bước dọn theo `changed_at` sau.
- Changelog tồn kho (phần D, bảng riêng).

## 3. Quyết định đã duyệt

| Hạng mục | Quyết định |
|---|---|
| Hướng | Lọc lúc ghi (không chụp ảnh mỗi lần clone rồi so lúc đọc) |
| Lịch sử cũ | Xoá sạch, bắt đầu lại |
| Tham số dòng 2 | Ghi cả tỷ giá lẫn các mức %, ở cấp lần chạy |
| Trống ↔ có giá trị | Tính là thay đổi bình thường |
| Model rời rồi quay lại | Ghi như thêm mới, giữ `sku_id` |
| Không ghi | Cột ngoài danh sách theo dõi, `extra`, cấu trúc cột, phân loại |

---

## 4. Dữ liệu

### 4.1 Năm cột lõi mới (`app/columns.py`, nhóm "Giá nhập")

| Khoá | Tiêu đề Excel | Kiểu |
|---|---|---|
| `pct_ship` | % Chi phí vận chuyển (từ kho đến khách hàng) | num |
| `pct_sales_staff` | % Chi phí lương nhân sự trực tiếp bán hàng | num |
| `pct_marketing` | % Chi phí Marketing | num |
| `pct_other` | % Chi phí khác (dịch vụ, commission...) | num |
| `list_factor` | Hệ số giá list | num |

So khớp theo tên như các cột lõi khác (`norm_header` gộp xuống dòng và khoảng
trắng). `GROUPS["Giá nhập"]` thêm 5 khoá này sau `pct_import`.

### 4.2 Danh sách theo dõi

```python
TRACKED_KEYS = ["fob_usd", "pct_import", "pct_ship", "pct_sales_staff",
                "pct_marketing", "pct_other", "list_factor"]
```

Hằng trong `columns.py`. Muốn theo dõi thêm cột nào thì thêm vào đây; test bất
biến canh `TRACKED_KEYS ⊆ CORE_KEYS`.

### 4.3 Bảng `changes`

```sql
CREATE TABLE changes (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id      INTEGER NOT NULL REFERENCES sync_runs(run_id),
  kind        TEXT NOT NULL,      -- MODEL_ADDED | MODEL_REMOVED | VALUE | PARAM
  sku_id      INTEGER REFERENCES products(sku_id),   -- NULL với PARAM
  model_norm  TEXT,                                  -- NULL với PARAM
  field       TEXT,   -- VALUE: khoá cột; PARAM: chỉ số cột Excel; model: NULL
  label       TEXT,   -- tiêu đề Excel, để hiển thị không cần tra lại
  old_value   TEXT,
  new_value   TEXT,
  changed_at  TEXT NOT NULL
);
CREATE INDEX idx_changes_run ON changes(run_id);
CREATE INDEX idx_changes_sku ON changes(sku_id, id);
```

`old_value`/`new_value` là chuỗi đã chuẩn hoá bằng `to_text` (số làm tròn 6
chữ số), `NULL` là ô trống. Với sự kiện model, cả hai đều NULL.

`sync_runs.cells_changed` = số dòng `changes` của lần chạy. `rows_returned`
giữ cột nhưng luôn 0 (quay lại đã gộp vào `rows_new`).

`cell_changes` và ba index của nó bị xoá. `schema_log`, `run_warnings`,
`settings` không đổi. `SCHEMA_VERSION = 2`.

---

## 5. Luồng clone (`app/clone.py`)

`run()` giữ nguyên: hash file, đối chiếu header, savepoint, bốn trạng thái.
Chỉ `_apply` và `_save_params` đổi.

```
Với từng dòng Excel (khoá = model_norm):
  ├─ chưa có trong DB        → insert products; 1 dòng MODEL_ADDED
  ├─ có, is_present=0        → bật lại; 1 dòng MODEL_ADDED (cùng sku_id)
  ├─ row_hash không đổi      → cập nhật last_seen_run
  └─ row_hash đổi            → cập nhật CẢ 47+5 cột lõi và extra vào products
                                1 dòng VALUE cho mỗi cột trong TRACKED_KEYS có
                                giá trị khác (so bằng to_text; NULL ↔ giá trị là khác)
SKU trong DB không còn trong Excel → is_present=0; 1 dòng MODEL_REMOVED
```

- Cột ngoài `TRACKED_KEYS` (kể cả 16 cột phân quyền) và `extra`: chỉ cập nhật,
  không log.
- MODEL_ADDED không kèm giá trị từng ô. Giá trị hiện tại nằm ở `products`; giá
  trị tại một thời điểm cũ tua ngược qua các dòng VALUE sau đó (`value_at`).
- `rows_new` đếm cả SKU mới lẫn SKU quay lại.

### 5.1 Tham số dòng 2

Trước khi `_save_params` ghi, so từng ô `params[idx]` với
`settings["excel_param.col{idx}"]` hiện có (so bằng `to_text(…, "num")` khi cả
hai là số, còn lại so chuỗi). Khác → 1 dòng `PARAM`: `field = str(idx)`,
`label` = tiêu đề dòng 3 của cột đó (`header_map.headers.get(idx)`, ví dụ
"Giá NK (VND)" cho tỷ giá ở W2), `old_value`/`new_value` là chuỗi. Ô mất
(có trong settings, không có trong Excel) hay mới xuất hiện cũng là một dòng.

Lần clone đầu sau nâng cấp không sinh PARAM giả vì `settings` đã có tham số
từ trước. DB hoàn toàn mới: lần clone đầu ghi tham số mà không log (không có
"cũ" để so).

---

## 6. API và giao diện

Hình dạng JSON giữ nguyên tên trường (`change_type`, `column_key`,
`column_label`, `old_value`, `new_value`, `model`, `model_norm`), ánh xạ từ
`changes`: `change_type = kind`, `column_key = field`, `column_label = label`.

| Endpoint | Đổi |
|---|---|
| `run_detail` | Trả TOÀN BỘ sự kiện của lần chạy, không cắt. Thứ tự: PARAM, rồi MODEL_ADDED/MODEL_REMOVED, rồi VALUE; trong mỗi nhóm theo `id`. Bỏ `expand_changes`. |
| `product` | `history`: sự kiện của SKU đó (model thêm/xoá, VALUE 7 cột), mới nhất trước, tối đa 200. |
| `overview` | `recent_changes` 12 dòng gần nhất từ `changes`, gồm PARAM (khi đó `model`/`brand`/`series` là NULL). |
| `value_at` | Giữ, chỉ có nghĩa với cột trong `TRACKED_KEYS`; cột khác trả giá trị hiện tại. |
| `status`, `runs`, các endpoint khác | Không đổi. |

**Frontend:**

- `types.ts`: `Change.change_type: 'MODEL_ADDED' | 'MODEL_REMOVED' | 'VALUE' | 'PARAM'`; `model` có thể null.
- `runStatus.ts`: nhãn `MODEL_ADDED → "Thêm"`, `MODEL_REMOVED → "Xoá"`, `VALUE → "Đổi giá trị"`, `PARAM → "Tham số"`; tone: added `ok`, removed `err`, param `info`, value `muted`.
- `HistoryPanel`: dòng PARAM hiển thị "Tham số · <label>: cũ → mới", không có model. Dòng model hiển thị model + nhãn, không có cũ/mới.
- `ProductCard`: lịch sử dùng cùng cách hiển thị; 5 cột mới hiện trong nhóm Giá nhập.
- `OverviewPanel`: thẻ thay đổi gần nhất hiển thị được dòng PARAM.

---

## 7. Nâng cấp DB (`app/db.py`)

`init()` đọc `settings.db_version`. Bằng `1` (hoặc thiếu mà có bảng
`cell_changes`) thì chạy một lần, trong một transaction:

1. `DROP TABLE cell_changes` (index đi theo).
2. `CREATE TABLE changes` + 2 index.
3. `ALTER TABLE products ADD COLUMN` cho 5 cột mới.
4. Điền 5 cột mới từ `products.extra`: với mỗi dòng có `extra`, đọc JSON, tìm
   khoá có `norm_header` khớp tiêu đề của từng cột (dùng ánh xạ trong
   `columns.py`), ép kiểu số (dùng `coerce` chuyển sang `columns.py` để `db.py` không phải
   import `clone.py` — import vòng), ghi vào cột mới và
   **xoá khoá đó khỏi `extra`**. Không làm vậy thì lần clone kế thấy 5 cột đi
   từ NULL lên giá trị và sinh ~12 nghìn dòng VALUE giả.
5. `UPDATE settings SET value='2' WHERE key='db_version'`.

Sau commit: `VACUUM` (ngoài transaction) để thu hồi ~130 MB. DB mới tạo dựng
thẳng schema v2. Nâng cấp là một chiều. Đừng chạy bản cũ trên DB đã nâng cấp:
nó tạo lại `cell_changes` và ghi năm cột ngược vào `extra`; bản mới mở lại sẽ
dọn và điền lại, nhưng lịch sử trong khoảng đó không có.

`row_hash` của mọi dòng vẫn đổi ở lần clone kế (thứ tự cột trong hash đổi),
nên lần đó cập nhật `products` toàn bộ nhưng không sinh VALUE nào ngoài thay
đổi thật.

---

## 8. Kiểm thử

**Python**

- `test_clone.py` (viết lại phần log): sửa cột theo dõi → đúng 1 VALUE với
  label và old/new; sửa cột không theo dõi (Mô tả, TBP) → `products` đổi, 0
  dòng log; sửa `extra` → 0 dòng; SKU mới → 1 MODEL_ADDED, không dòng ô; rời
  → MODEL_REMOVED; quay lại → MODEL_ADDED cùng `sku_id`, `rows_new` = 1;
  trống → có giá trị và ngược lại → VALUE; `cells_changed` = số dòng; tham số
  dòng 2 đổi → PARAM đúng label; lần đầu không PARAM; tham số mất/mới → PARAM;
  `value_at` đúng với cột theo dõi.
- `test_db_migrate.py` (mới): dựng DB v1 bằng schema cũ có `cell_changes` và
  `extra` chứa 5 cột → `open_db` → không còn `cell_changes`, có `changes`, 5
  cột điền đúng và khoá biến khỏi `extra`, `db_version=2`, file nhỏ hơn sau
  VACUUM; mở lần hai không đổi gì; clone ngay sau migration không sinh VALUE
  cho 5 cột.
- `test_lich_su_extra.py`: xoá (8 test, `expand_extra_change` không còn).
- `test_tong_quan.py`, `test_api.py`, `test_xuat_file.py`, `test_search.py`:
  cập nhật theo tên `kind` mới; `test_cot_phan_quyen.py` bất biến tự canh 5
  cột mới.
- `test_giao_dien.py`: `TRACKED_KEYS ⊆ CORE_KEYS`; `app/` không còn chuỗi
  `cell_changes` ngoài `db.py` (migration).

**Vitest**

- fixtures đổi `change_type`; HistoryPanel hiển thị dòng PARAM ("Tham số ·
  …") và nhãn Thêm/Xoá; ProductCard hiển thị `list_factor` trong nhóm Giá
  nhập; OverviewPanel hiển thị dòng PARAM không sập khi `model` null.

## 9. Tài liệu và vận hành

- README: viết lại "Lịch sử clone" (4 loại sự kiện, 7 cột theo dõi, vì sao
  không log cột công thức, giữ vô hạn), "Cấu trúc dữ liệu" (52 cột lõi, bảng
  `changes`), "Dữ liệu nằm ở đâu" (nâng cấp một chiều), số test.
- Người dùng sau khi merge: **sao lưu `data/productplanner.db`** trước lần mở
  đầu (migration xoá lịch sử cũ, không khôi phục được), mở app một lần để nâng
  cấp, rồi bấm Clone ngay.

## 10. File đụng tới

| File | Việc |
|---|---|
| `app/columns.py` | 5 cột lõi mới, `TRACKED_KEYS`, GROUPS |
| `app/db.py` | schema v2, migration, VACUUM |
| `app/clone.py` | log theo TRACKED_KEYS, sự kiện model, PARAM |
| `app/history.py` | `run_detail` không cắt, bỏ `expand_*`, `sku_history`, `value_at` |
| `app/overview.py` | `recent_changes` từ `changes` |
| `frontend/src/services/{types,runStatus}.ts`, `features/history/HistoryPanel.tsx`, `features/search/ProductCard.tsx`, `features/overview/OverviewPanel.tsx`, `test/*` | hiển thị 4 loại sự kiện |
| `tests/test_db_migrate.py` (mới), `tests/test_clone.py`, các test khác, `tests/test_lich_su_extra.py` (xoá) | kiểm thử |
| `README.md`, `web/` | tài liệu, build |
