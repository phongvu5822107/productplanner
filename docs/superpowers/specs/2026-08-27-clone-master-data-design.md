# Product Planner v2 — Clone Master Data

Ngày 27/08/2026

Bản v1 (7 màn hình, importer, sync, bulkedit, pricing) bị khai tử toàn bộ.
Tool mới làm đúng ba việc: clone, tra cứu, và chịu được mở rộng.

---

## 1. Bối cảnh và lý do dựng lại

`Product Master Database.xlsx` là cơ sở dữ liệu chính. Người dùng nhập liệu
trong Excel và sẽ tiếp tục như vậy.

Bản v1 được dựng cho một phiên bản Excel đã lỗi thời:

| | v1 giả định | Excel ngày 27/08/2026 |
|---|---|---|
| Số SKU | 930 | 1.600 |
| Số cột `Master Data` | 29 | 55 |
| Hãng | 3 | 4 (thêm Hao Phuong) |
| FOB / Giá List | trống, chờ người điền | 92,3% đã có |
| Tên sáu sheet tham khảo | `Bảng tính giá X`, `Price list X` | đã đổi hết |

Toàn bộ giá trị của v1 — điền ô trống, tính giá vốn, phát hiện mã trùng để gộp —
đã bị chính file Excel làm thay. Giữ lại là nợ kỹ thuật.

**Quan sát chi phối thiết kế mới:** Master Data đi từ 29 lên 55 cột trong vài
tháng. Nó sẽ còn đổi. Tool phải chịu được drift, không phải chống lại nó.

---

## 2. Phạm vi

### Trong phạm vi

1. Clone sheet `Master Data` sang SQLite, định kỳ hằng ngày và theo yêu cầu
2. Log mỗi lần chạy, và log từng ô đã đổi
3. Quick search trên web UI
4. Nền tảng để mở rộng: tồn kho, vận chuyển, báo giá & chiết khấu, so giá đối
   thủ, demand từ sale

### Ngoài phạm vi

- Ghi ngược vào Excel. **Tool không bao giờ ghi vào file `.xlsx`.**
- Sửa dữ liệu sản phẩm trong tool. `products` là gương, chỉ đọc.
- Tính giá. Excel đã tính sẵn ở các cột `Giá NK (VND)`, `Giá vốn (VND)`.
- Sáu sheet còn lại trong workbook. Chỉ `Master Data` được clone.
- Tạo trước bảng rỗng cho tính năng tương lai. v1 đã làm vậy với bốn bảng
  `inventory`/`stock_movements`/`customers`/`demand_records`; cả bốn nằm rỗng
  suốt vòng đời của nó.

---

## 3. Ba quyết định nền

### 3.1 Lõi cố định, thân linh hoạt

`app/columns.py` ánh xạ *tên tiếng Việt trong Excel* → *tên kỹ thuật ổn định*,
cho 47 cột mà tính năng sau này sẽ đụng tới. Mọi cột không có trong ánh xạ vẫn
được clone đầy đủ vào cột JSON `products.extra`.

Hệ quả:

- Thêm cột mới trong Excel → tool tự nuốt vào `extra`, không vỡ, vẫn tìm được
- Đổi tên một cột lõi → tool **dừng và báo**, không ghi một phần
- Tính năng tồn kho/báo giá sau này bám vào tên kỹ thuật, không bám vị trí cột

Đây là điểm khác biệt lớn nhất với v1, nơi 29 cột được khai báo cứng trong
`MASTER_COLUMNS` và một thay đổi ở Excel làm hỏng cả importer.

### 3.2 `sku_id` là danh tính bền vững

`products.sku_id` là INTEGER PRIMARY KEY, sinh một lần và không bao giờ đổi,
kể cả khi Model được sửa chính tả trong Excel.

Mọi bảng tính năng tương lai tham chiếu `sku_id`, không tham chiếu chuỗi
`model`. Đây là điều kiện đủ cho yêu cầu mở rộng — không cần dựng sẵn bảng nào.

Khoá tự nhiên để đối chiếu giữa các lần clone là `model_norm` (Model đã chuẩn
hoá: bỏ dấu tiếng Việt, bỏ mọi khoảng trắng, viết hoa).

### 3.3 Không bao giờ xoá dòng

SKU biến mất khỏi Excel chỉ bị tắt cờ `is_present = 0`. Quay lại thì bật lại và
ghi `RETURNED`.

Bắt buộc, vì tồn kho và báo giá sau này sẽ trỏ tới `sku_id` của cả những SKU đã
ngừng bán.

---

## 4. Mô hình dữ liệu

Sáu bảng.

### `products` — gương của Master Data

| Cột | Ghi chú |
|---|---|
| `sku_id` | INTEGER PK, bền vững |
| `model_norm` | UNIQUE NOT NULL, khoá đối chiếu |
| `model` | nguyên văn từ Excel |
| 47 cột lõi | xem `columns.py`, mục 5 |
| `extra` | JSON, mọi cột chưa được map |
| `row_hash` | sha1 của toàn dòng, để so nhanh |
| `excel_row` | số dòng trong sheet, để tra ngược |
| `first_seen_run`, `last_seen_run` | FK `sync_runs` |
| `is_present` | 0 = không còn trong Excel |
| `created_at`, `updated_at` | |

### `sync_runs` — một dòng mỗi lần clone

`run_id`, `started_at`, `finished_at`, `trigger` (`scheduled`/`manual`),
`source_path`, `source_mtime`, `source_size`, `source_sha256`,
`status`, `rows_read`, `rows_new`, `rows_changed`, `rows_gone`, `rows_returned`,
`cells_changed`, `note`, `error`.

`status` ∈ `OK` · `SKIPPED` (file không đổi) · `NEEDS_REVIEW` (thiếu cột lõi,
không ghi gì) · `FAILED`.

### `cell_changes` — từng ô đã đổi

`id`, `run_id`, `sku_id`, `model_norm`, `column_key`, `column_label`,
`old_value`, `new_value`, `change_type`.

`change_type` ∈ `NEW_SKU` · `CELL_UPDATE` · `GONE` · `RETURNED`.

Với `NEW_SKU`, ghi một dòng cho mỗi ô có giá trị. Với `GONE`/`RETURNED`, ghi một
dòng duy nhất, `column_key = NULL`.

Index: `(sku_id, run_id)`, `(run_id)`, `(column_key)`.

### `schema_log` — header quan sát được mỗi lần chạy

`run_id`, `position`, `header_text`, `mapped_to`, `status`
(`MAPPED` · `EXTRA` · `MISSING_CORE` · `DUPLICATE_HEADER`).

Chỉ ghi khi header khác lần chạy OK gần nhất. Đây là thứ trả lời câu hỏi "cột
này xuất hiện từ ngày nào".

### `run_warnings`

`run_id`, `kind`, `model`, `excel_row`, `detail`.
`kind` ∈ `DUP_MODEL` · `EMPTY_MODEL` · `BAD_VALUE`.

### `settings`

`key`, `value`. Gồm `source_path`, `db_version`, và các tham số đọc từ dòng 2.

### Tìm kiếm

`products_fts` — bảng ảo FTS5 trên `model`, `product_name`, `description`,
`specs`, `series`, `brand`, `category`, đồng bộ bằng trigger.

Nếu bản SQLite trên máy không có FTS5, `db.py` phát hiện lúc khởi tạo, bỏ qua
bảng ảo, và `search.py` hạ xuống `LIKE`. Ở 1.600 dòng, khác biệt không cảm nhận
được.

---

## 5. `columns.py`

Một danh sách `(column_key, excel_header, kind)`. `kind` ∈ `text` · `num` ·
`int`. `excel_header` so khớp sau khi chuẩn hoá khoảng trắng và xuống dòng.

**Định danh và mô tả (8):** `brand` `category` `series` `product_name` `model`
`description` `specs` `note`

**Logistics (9):** `weight_box_kg` `box_l_cm` `box_w_cm` `box_h_cm` `pack_qty`
`weight_carton_kg` `carton_l_cm` `carton_w_cm` `carton_h_cm`

**Tài liệu (2):** `catalogue` `image`

**Giá (6):** `fob_usd` `pct_import` `price_nk_usd` `price_nk_vnd` `cost_vnd`
`list_price`

**Bậc kênh (6):** `price_retail` `price_oem` `price_dealer` `price_panel`
`bonus_quarter` `bonus_year`

**Phân quyền chiết khấu (16):** hai khối bốn cấp, mỗi cấp có giá trị và phần
trăm.

| Khối | Cột Excel | Tên kỹ thuật |
|---|---|---|
| Kênh Tủ Bảng | AN–AQ | `profit_panel_tbp/buh/gdkd/tgd` |
| Kênh Tủ Bảng | AR–AU | `pct_profit_panel_tbp/buh/gdkd/tgd` |
| Kênh Đại Lý | AV–AY | `profit_dealer_tbp/buh/gdkd/tgd` |
| Kênh Đại Lý | AZ–BC | `pct_profit_dealer_tbp/buh/gdkd/tgd` |

Tám tiêu đề `TBP`/`BUH`/`GDKD`/`TGD` xuất hiện hai lần trong dòng 3. Phân biệt
bằng **vị trí cột**, đọc từ tiêu đề khối ở dòng 1 (`AQ1` = "Lợi nhuận phân quyền
theo kênh Tủ Bảng", `AX1` = "... theo kênh Đại Lý"). Đây là ngoại lệ duy nhất
của quy tắc "so khớp theo tên": các cột này khai báo kèm `col_letter`.

**Vào `extra`:** 8 cột còn lại, gồm bốn cột `% Chi phí ...` (X–AA) và bốn cột
`Chi phí ...` đã quy đổi (AB–AE), cùng các cột chưa đặt tên.

### Bố cục sheet

Dòng 1: tiêu đề khối. Dòng 2: tham số (`W2` = tỷ giá 26500; `AH2`–`AQ2`,
`AV2`–`AY2` = các mức %). Dòng 3: header. Dòng 4 trở đi: dữ liệu.

Dòng 1–2 **không** clone vào `products`. Đọc riêng vào `settings` với tiền tố
`excel_param.` để tính năng báo giá sau này dùng.

---

## 6. Luồng clone

```
1. đọc settings.source_path → stat → sha256
2. sha256 trùng lần chạy OK gần nhất?
       → ghi sync_runs status=SKIPPED, dừng
3. file bị Excel khoá? → copy sang temp rồi đọc; copy lỗi → FAILED
4. mở read_only=True, data_only=True; đọc header dòng 3
5. đối chiếu header với columns.py
       thiếu cột lõi → status=NEEDS_REVIEW, ghi schema_log, KHÔNG ghi products
       cột lạ        → vào extra, ghi schema_log status=EXTRA, chạy tiếp
6. đọc dòng 4 → hết; bỏ dòng trống Model (ghi run_warnings EMPTY_MODEL)
7. mỗi dòng: model_norm ← normalize_model(Model); row_hash ← sha1(toàn dòng)
       model_norm đã thấy trong file này → run_warnings DUP_MODEL, bỏ dòng sau
       chưa có trong DB      → INSERT, cell_changes NEW_SKU
       có, row_hash khác     → so từng ô, cell_changes CELL_UPDATE cho ô lệch
       có, row_hash giống    → chỉ cập nhật last_seen_run
       is_present đang 0     → bật lại, cell_changes RETURNED
8. SKU trong DB có is_present=1 mà không thấy trong file → is_present=0, GONE
9. toàn bộ trong một transaction; lỗi giữa chừng → rollback, status=FAILED
```

### Ba điểm cần giữ

**Dùng `sha256` chứ không chỉ `mtime`.** Mở Excel rồi đóng không sửa gì vẫn đổi
`mtime`. Hash tránh hàng trăm lần clone rỗng và hàng trăm dòng log vô nghĩa.

**Thiếu cột lõi thì dừng hẳn, không ghi một phần.** Nếu cột `FOB` bị đổi tên,
so khớp theo tên sẽ trả `None` cho cả 1.477 dòng có dữ liệu. Ghi vào là mất sạch
và `cell_changes` sẽ đầy 1.477 dòng rác. Dừng và hỏi là hành vi đúng duy nhất.

**So sánh giá trị sau khi ép kiểu, không so chuỗi thô.** `26500` và `26500.0`
là một. Cột `num` làm tròn 6 chữ số thập phân trước khi so; nếu không, mỗi lần
Excel tính lại là hàng nghìn `CELL_UPDATE` giả.

---

## 7. Chạy nền

`scripts/clone_daily.py` — không tham số, đọc `settings`, gọi `clone.run(trigger="scheduled")`,
ghi `data/clone.log`. Chạy bằng `pythonw.exe` nên không có cửa sổ đen.


---

## 8. Web UI

Hai màn hình. Không framework, không bước build, nạp bằng thẻ `<script>` theo
thứ tự `api → ui → search → history → app`; `app.js` nạp cuối vì nó gọi `boot()`
ngay.

### Màn hình Tìm kiếm

Ô search gõ tới đâu lọc tới đó (debounce 150ms). Bộ lọc: Hãng, Nhóm sản phẩm,
Series, trạng thái (còn trong Excel / đã rời đi / tất cả), và **ô trống theo
cột** — chọn `Ô trống: FOB` để lọc ra những SKU chưa có giá.

Bảng cứng 6 cột: Model, Hãng, Nhóm, Sản phẩm, FOB, Giá List. Cột Model dính
lại khi cuộn ngang. Cột số căn phải cả ở tiêu đề lẫn ô trống, để con số thẳng
hàng. Hãng hiện dưới dạng huy hiệu màu.

Click một dòng → panel bên phải: 47 cột lõi nhóm theo tám chủ đề cộng phần mở
rộng, và tab **Lịch sử thay đổi** của riêng SKU đó, đọc từ `cell_changes`.

**Panel đẩy bảng hẹp lại, không đè lên bảng** — cột thứ ba trong CSS Grid, chỉ
tồn tại khi bật. Bề rộng kéo được và lưu vào `localStorage`. Dưới 1100px thì
quay về kiểu phủ kèm lớp che, vì đẩy không còn đủ chỗ.

Panel **mặc định ẩn ô trống**: phần lớn SKU chỉ có dữ liệu ở khoảng một phần ba
trong 55 cột. Nhóm rỗng hoàn toàn thì bỏ luôn tiêu đề. Số ô đã ẩn hiện cạnh nút
gạt. Lựa chọn lưu vào `localStorage`.

**Ba đường đóng panel:** nút ✕, phím `Esc`, bấm lại đúng dòng đang mở. Ba đường
vì mỗi người có một phản xạ khác nhau.

Bàn phím: `/` nhảy vào ô tìm kiếm; `↑` `↓` duyệt kết quả và **chạy được cả khi
con trỏ đang ở ô tìm kiếm**, để gõ xong là duyệt luôn; `Ctrl+Shift+,` đổi mật độ.

### Màn hình Lịch sử clone

Danh sách `sync_runs` mới nhất trước: giờ, trigger, trạng thái, và dòng tóm tắt
`3 mới · 47 sửa · 1 mất · 92 ô đổi`. Run `NEEDS_REVIEW` hiện nổi bật kèm lý do.

Click một run → tổng kết, danh sách `run_warnings`, các thay đổi cấu trúc cột từ
`schema_log`, rồi bảng `cell_changes` của run đó (giới hạn 500 dòng hiển thị).

Trên cùng: thời điểm clone gần nhất và nút **Clone ngay**. Thanh đáy: số SKU
đang có, số đã rời đi, đường dẫn file Excel.

### Ràng buộc kỹ thuật của lớp giao diện

Ba luật dưới đây là ràng buộc kiến trúc, không phải sở thích thẩm mỹ. Mỗi luật
có test canh trong `tests/test_mau_sac.py` và `tests/test_giao_dien.py`.

**`[hidden]{display:none !important}` phải đứng đầu `app.css`.** Thuộc tính
`hidden` của HTML chỉ là `display:none` trong UA stylesheet, nên bất kỳ class
nào đặt `display` cũng đè được nó. Bản đầu dính đúng lỗi này: `.panel{display:flex}`
thắng `<aside hidden>` nên panel không bao giờ đóng được, dù nút ✕ vẫn gọi đúng
hàm. Test canh cả sự tồn tại lẫn vị trí của dòng này.

**`backdrop-filter` không bao giờ đặt lên dòng bảng.** Chỉ đặt trên khung cố
định: thanh trên, panel, thanh đáy, và lớp bao ngoài của bảng. Mỗi dòng một lớp
làm mờ nghĩa là GPU vẽ lại toàn bộ mỗi khi cuộn. Test quét selector.

**Chỉ animate `transform` và `opacity`.** Animate `width`/`height`/`top`/`left`
buộc trình duyệt tính lại layout mỗi khung hình. Mọi khối animation nằm trong
`@media (prefers-reduced-motion: no-preference)`; test khẳng định không có
`animation:` nào nằm ngoài khối đó. Hiệu ứng xếp lệch pha khi tải kết quả chỉ
áp cho 14 dòng đầu và chỉ ở mẻ đầu tiên — trải cho cả danh mục thì dòng cuối
đợi hơn một phút, còn bấm "Tải thêm" mà dòng cũ chạy lại thì thành nhiễu.

Ngoài ra: lớp kính có nền đặc dự phòng dưới `prefers-reduced-transparency`, và
mọi cặp màu chữ/nền đạt WCAG AA ở cả hai bản nền — có test tính tỉ lệ tương phản.

---

## 9. Kiểm thử

| Nhóm | Nội dung |
|---|---|
| Hash | File không đổi → `SKIPPED`, không sinh `cell_changes` |
| Schema | Thêm cột lạ → vào `extra`, `schema_log` = `EXTRA`, clone thành công |
| Schema | Thiếu cột lõi → `NEEDS_REVIEW`, `products` không đổi một dòng nào |
| Diff | Sửa đúng một ô → đúng một dòng `cell_changes`, đúng old/new |
| Diff | Ép kiểu: `26500` vs `26500.0` không sinh thay đổi giả |
| Vòng đời | SKU mới → `NEW_SKU`; biến mất → `is_present=0` + `GONE`, không bị xoá; quay lại → `RETURNED` |
| Trùng | Hai dòng cùng Model trong một file → `DUP_MODEL`, dòng đầu thắng |
| Tua ngược | Replay `cell_changes` từ hiện tại về run N cho ra đúng trạng thái run N |
| Bảo vệ | Quét mã nguồn: không module nào mở `.xlsx` để ghi; mọi `load_workbook` đều `read_only=True` |
| Thật | Clone `Product Master Database.xlsx` thật: 1.600 dòng, 4 hãng, `fob_usd` có giá trị ở khoảng 1.475 dòng |
| HTTP | Phục vụ file tĩnh, gọi API từ nhiều luồng cùng lúc, chặn đường dẫn ra ngoài `web/` |
| Giao diện | Quét mã nguồn: hàng rào `[hidden]`, mọi `getElementById` đều có id thật trong HTML, panel có đủ ba đường đóng |
| Màu sắc | Tương phản WCAG AA cho từng cặp màu ở cả hai bản nền, kể cả hai đầu dải chuyển của nút chính |
| Hiệu năng | Không `backdrop-filter` trên dòng bảng, keyframes chỉ động vào `transform`/`opacity`, mọi animation nằm trong `prefers-reduced-motion` |

### Hai bộ, hai loại lỗi

**66 test Python** — logic và quét mã nguồn:

```
python -m unittest discover -s tests
```

| File | Số test |
|---|---|
| `test_clone.py` | 20 |
| `test_mau_sac.py` | 12 |
| `test_giao_dien.py` | 11 |
| `test_api.py` | 9 |
| `test_search.py` | 9 |
| `test_server.py` | 5 |

**20 test hành vi giao diện** chạy trên DOM giả lập (`jsdom`):

```
cd tests/ui && npm install && node kiem_tra_giao_dien.mjs
```

Cần cả hai vì chúng bắt hai loại lỗi khác nhau. Lỗi "panel không đóng được" ở
bản đầu là lỗi CSS thuần: nó lọt qua toàn bộ bộ Python vì không test nào chạm
tới cascade, nhưng bộ jsdom chặn được vì nó thật sự bấm vào nút.

Ba lỗi khác bị bắt trong lúc dựng, đều đã có test hồi quy: connection SQLite
dùng chéo luồng dưới `ThreadingHTTPServer` (trả 500), regex quét `load_workbook`
bị `str(path)` cắt sớm nên hàng rào bảo vệ có điểm mù, và chữ trắng trên dải
chuyển của nút chính chỉ đạt 2,26:1 ở đầu lam.

---

## 10. Cấu trúc thư mục

```
productplanner/
├── ProductPlanner.pyw        mở app (pythonw, không console)
├── chay.py                   bản có console, xem lỗi
├── app/
│   ├── db.py                 connect, schema, migration, normalize_model
│   ├── columns.py            ánh xạ header Excel ↔ tên kỹ thuật
│   ├── clone.py              đọc Excel, so sánh, ghi
│   ├── history.py            truy vấn sync_runs và cell_changes
│   ├── search.py             quick search + lọc
│   ├── api.py                định tuyến JSON
│   └── server.py             HTTP server localhost
├── scripts/
│   └── clone_daily.py        entrypoint cho cron / Task Scheduler
├── web/
│   ├── index.html
│   ├── css/                  tokens.css (hệ màu, chữ) + app.css
│   ├── js/                   api · ui · search · history · app
│   └── fonts/                phông nhúng, 108KB, bắt buộc mang theo
├── data/                     productplanner.db, clone.log, productplanner.old.db
├── docs/superpowers/specs/   tài liệu này
└── tests/
    └── ui/                   test hành vi giao diện chạy bằng Node
```

---

## 11. Dọn v1

- `data/productplanner.db` → đổi tên `data/productplanner.old.db`. **Không xoá.**
  Chứa 930 SKU, 4.153 dòng `reference_data`, 24 dòng `change_log`.
- Xoá: `app/` cũ (13 module), `web/js/` cũ (11 file), `tests/` cũ (6 file),
  `plan.md`, `architecture.md`, `exports/`, `tai_font.py`, `build_exe.bat`.
- Giữ: `normalize_model()` (chuyển sang `db.py` mới, đã có test), `tao_shortcut.py`,
  `ProductPlanner.pyw`.
- `web/css/tokens.css` ban đầu định giữ nguyên nhưng cuối cùng đã viết lại hoàn
  toàn, nên trong cây hiện tại không còn dòng nào của v1.

## 12. Phụ thuộc

`openpyxl` — **bắt buộc**, không còn tuỳ chọn. Mọi thứ khác lúc chạy đều là thư
viện chuẩn: `sqlite3`, `http.server`, `json`, `hashlib`, `unicodedata`.

`jsdom` chỉ cần khi chạy bộ test hành vi giao diện, không cần để dùng tool.

Phông chữ nhúng thẳng trong `web/fonts/`, không gọi mạng lúc chạy. Copy thư mục
đi nơi khác phải mang theo cả thư mục đó.

---

## 13. Đã làm và chưa làm

### Đã xong

Clone có phát hiện thay đổi, log theo lần chạy và theo từng ô, chống trôi cấu
trúc cột, tra cứu FTS5 có lọc, hai màn hình web, script chạy nền cho cron.

### Chưa làm, theo thứ tự đáng làm trước

1. **Sắp xếp theo cột.** Bấm tiêu đề chưa làm gì. Thiếu sót lớn nhất hiện tại.
2. **Chọn cột hiển thị.** Bảng cứng 6 trong 55 cột; muốn xem giá đại lý phải mở
   từng SKU một.
3. **Xuất kết quả ra file.** Lọc xong không lấy dữ liệu ra được.
4. **Màn tổng quan.** Mở tool là vào thẳng bảng, chưa trả lời ngay được câu
   "hôm nay có gì đổi".

Bốn bảng `inventory`/`shipments`/`quotes`/`demand` **vẫn cố ý chưa dựng**. v1 đã
tạo trước bốn bảng tương tự và cả bốn nằm rỗng suốt vòng đời của nó. Khả năng mở
rộng nằm ở `sku_id` bền vững và `columns.py` chịu được drift, không nằm ở việc
tạo sẵn bảng rỗng.
