# 20 cột mở rộng thành cột chính + biểu đồ Trạng thái tồn kho — Design

Ngày: 2026-09-23 · Trạng thái: **hoàn tất** — đã triển khai (`44920d4` → `7ababd4`), chỉnh thêm sau đó ở `fb2241d`, `89ee69a`, `18acdc0`.

## Mục tiêu

1. Mọi cột của `Master_Data` đều là cột có tên riêng trong DB. Nhờ vậy xuất file chọn được cả 20 cột đang nằm trong `extra`, ra đúng kiểu số hoặc chữ.
2. Tool vẫn đọc đúng sau khi Excel đổi hai tiêu đề: `Tổng` → `Tổng tồn kho` và `Total` → `SO 2026 (Updating)`.
3. Màn Tổng quan có một biểu đồ Trạng thái tồn kho, vừa tổng hợp vừa chi tiết. Bấm vào biểu đồ thì mở panel Tồn kho đã lọc sẵn theo trạng thái đó.
4. README khớp với file Excel thật.

## Hiện trạng (đo trên file thật ngày 23/9)

- Có 75 cột có tiêu đề: 55 cột lõi và 20 cột nằm trong `extra`. 2.392 SKU.
- `Tổng tồn kho` (BT) hiện KHÔNG khớp với `stock_total`. Nếu clone lúc này, tổng tồn của 591 SKU thành ô trống và bảng `stock_changes` ghi thêm 591 thay đổi giả. **Cho tới khi bản này ra, người dùng không clone.**
- Cột `Trạng thái` có 8 giá trị. Tính trên SKU có tổng tồn > 0 thì còn 570 SKU, tổng giá trị tồn 11,92 tỷ:
  - DƯ 143 SKU / 5,40 tỷ
  - TỒN CHẾT 287 / 3,55
  - CHẬM 103 / 2,56
  - ỔN 28 / 0,40
  - SẮP HẾT 9 / 0,01
- Có 21 SKU tổng tồn = 0, gồm ĐẶT NGAY 9, DỰ ÁN 8, NGỦ 4.

## 1. Cột mới (DB v3 → v4)

| Tiêu đề Excel | Khoá | Kiểu | Nhóm |
|---|---|---|---|
| Chi phí vận chuyển (từ kho đến khách hàng) | `cost_ship_vnd` | num | Giá nhập, đặt sau `pct_other` |
| Chi phí lương nhân sự trực tiếp bán hàng | `cost_sales_staff_vnd` | num | Giá nhập |
| Chi phí Marketing | `cost_marketing_vnd` | num | Giá nhập |
| Chi phí khác (dịch vụ, commission...) | `cost_other_vnd` | num | Giá nhập |
| SO T1 … SO T12 | `so_m01` … `so_m12` | num | **Doanh số** (nhóm mới) |
| `SO <năm>` (nhận theo mẫu, xem mục 2) | `so_total` | num | Doanh số |
| Tần suất | `sale_freq` | num | **Tình trạng bán** (nhóm mới) |
| Số tháng bán hàng | `sale_months` | num | Tình trạng bán |
| Trạng thái | `sale_status` | text | Tình trạng bán |

- Tổng cộng 75 cột lõi, 11 nhóm. Cột Excel thêm sau này vẫn rơi vào `extra` như cũ.
- Cả 20 cột đều không ghi changelog (không vào `TRACKED_KEYS`), vì số SO đổi mỗi tháng.
- Cả 20 cột đều không bắt buộc: Excel thiếu cột nào thì ô đó để trống, clone vẫn chạy.
- Nhãn hiển thị của `so_total` là `SO cả năm`. Nhãn của `stock_total` đổi thành `Tổng tồn kho`.

## 2. Nhận tiêu đề

Ngoài `label`, một cột lõi có thể có thêm:

- `aliases`: các tên cũ vẫn được nhận. `stock_total` nhận `Tổng tồn kho` (nhãn chính) và `Tổng` (tên cũ).
- `pattern`: một regex so trên tiêu đề đã chuẩn hoá. `so_total` dùng `^so \d{4}\b`, nên nhận `SO 2026 (Updating)` và `SO 2027`, còn `SO T1` thì không.

Thứ tự ưu tiên khi so: nhãn chính, rồi alias, rồi pattern. Nếu nhiều cột Excel cùng khớp thì lấy cột đầu tiên, các cột sau vào `duplicates`, giống cơ chế hiện có. Clone và migration dùng CHUNG một hàm so.

## 3. Migration v4

- `SCHEMA_VERSION = 4`. Khung `migrate()` hiện có đã tự `ADD COLUMN` các khoá lõi còn thiếu, nên 20 khoá mới đi qua `thieu`.
- `_dien_cot_tu_extra` được sửa hai chỗ:
  - so tên bằng hàm chung ở mục 2;
  - ép giá trị theo kiểu của từng cột (`sale_status` là text), không ép mọi thứ về num như hiện nay.
- Khoá `Total` cũ trong `extra` không khớp mẫu `SO <năm>` nên được giữ nguyên. Lần clone kế thay `extra` bằng dữ liệu mới và điền `so_total` từ `SO 2026 (Updating)`.
- **Sao lưu trước khi nâng:** khi DB có `db_version` < 4 và là file thật, chép DB bằng `sqlite3.backup` ra `data/productplanner-v3.bak` trước khi `BEGIN`. Đã có file cùng tên thì thêm hậu tố thời gian, không ghi đè. DB mới tạo thì không sao lưu.
- Lần clone đầu tiên sau v4 sẽ báo khoảng 2.392 dòng "đổi", vì `row_hash` giờ tính trên 75 cột. Việc này xảy ra một lần và không sinh dòng `changes` nào. README sẽ ghi rõ.

## 4. Lọc

- `search._filters` nhận thêm:
  - `status` → `p.sale_status = ?`
  - `stock: 'pos'` → `p.stock_total > 0`
- `facets()` trả thêm `sale_status`.
- Thanh lọc dùng chung thêm ô **Trạng thái** (`Mọi trạng thái` / `NGỦ (1798)` …), tổng cộng 6 ô. Lưới đổi `repeat(5)` → `repeat(6)`; ở 3 cột và 2 cột thì 6 ô chia hết, không còn hàng dở.
- `MISSING_KEYS` thêm `sale_status` (hiện là `Ô trống: Trạng thái`).
- `stock: 'pos'` không có ô chọn riêng. Khi bộ lọc này đang bật, panel Tồn kho hiện chip **`Tổng tồn > 0 ✕`**, bấm vào thì bỏ lọc. Không có bộ lọc nào ẩn mà người dùng không thấy.

## 5. Biểu đồ Trạng thái tồn kho

**Dữ liệu:** `overview.statuses(conn)` trả về `[{status, total, stock_value}]`.

- Chỉ tính SKU `is_present = 1 AND stock_total > 0`.
- Nhóm theo `NULLIF(TRIM(sale_status), '')`; `status: null` là "Chưa có trạng thái".
- `stock_value` dùng cùng công thức với `brands()`: `SUM(ROUND(COALESCE(price_nk_vnd, 0) * stock_total))`.
- Sắp theo `stock_value` giảm dần, rồi theo `total` giảm dần, rồi theo tên.
- `build()` trả thêm khoá `statuses`.

**Hình:** một ô bento rộng hết hàng, nằm sau các ô hãng và trước dải Clone.

```
TRẠNG THÁI TỒN KHO                                  570 SKU · 11,92 tỷ
[▦ DƯ ▦▦▦▦▦▦▦▦▦▦▦▦▦▦▦│☠ TỒN CHẾT ▦▦▦▦▦▦▦│⌛ CHẬM ▦▦▦▦│▏│]   ← tổng hợp
 ▦  DƯ          143 SKU    5,40 tỷ    45%  ━━━━━━━━━━━━          ← chi tiết
 ☠  TỒN CHẾT    287 SKU    3,55 tỷ    30%  ━━━━━━━━
 ⌛  CHẬM        103 SKU    2,56 tỷ    21%  ━━━━━━
 ✓  ỔN           28 SKU    0,40 tỷ     3%  ━
 ▭  SẮP HẾT       9 SKU    0,01 tỷ    <1%  ▏
```

- **Không phân biệt bằng màu.** Mọi đoạn thanh và thanh ngắn đều dùng cùng một tông trung tính, các đoạn cách nhau 2px. Trạng thái được nhận ra bằng **icon và chữ**.
- Icon (Phosphor) gán theo tên trạng thái đã chuẩn hoá (viết hoa, bỏ khoảng trắng thừa):

  | Trạng thái | Icon |
  |---|---|
  | TỒN CHẾT | `Skull` |
  | DƯ | `Stack` |
  | CHẬM | `Hourglass` |
  | ỔN | `CheckCircle` |
  | SẮP HẾT | `BatteryLow` |
  | ĐẶT NGAY | `ShoppingCart` |
  | NGỦ | `Moon` |
  | DỰ ÁN | `Briefcase` |
  | trạng thái lạ | `Question` |
  | chưa có trạng thái | `Minus` |

- Trong thanh tổng hợp, icon chỉ hiện khi đoạn chiếm từ 6% giá trị trở lên (với ô rộng 400px thì đoạn ≈ 24px, vừa một icon). Bảng chi tiết luôn có icon.
- `%` tính theo giá trị: dưới 0,5% hiện `<1%`, bằng 0 hiện `0%`. Giá trị hiện bằng `money()` như tile tổng; `title` ghi số VNĐ đầy đủ.
- Tổng ở góc phải bằng tổng giá trị các dòng, và **bằng đúng tile Tổng giá trị tồn kho** (có test canh).
- Chưa có SKU nào tồn > 0 thì hiện `Chưa có SKU nào còn tồn`, không để khung trắng.

**Tương tác:**

- Rê chuột vào một đoạn thì dòng tương ứng sáng lên, và ngược lại; đoạn có `title` làm tooltip.
- Mỗi dòng là một `<button>` (bấm được bằng bàn phím). Thanh tổng hợp là `aria-hidden`, bảng là nguồn cho trình đọc màn hình.
- **Bấm một dòng hoặc một đoạn** thì trống xoay sang mặt Tồn kho. Panel Tồn kho **xoá từ khoá và mọi bộ lọc cũ**, rồi đặt:
  - trạng thái có tên: `{status: X, stock: 'pos'}`;
  - "Chưa có trạng thái": `{missing: 'sale_status', stock: 'pos'}`.

  Số dòng panel hiện bằng đúng số SKU trên dòng vừa bấm.
- Cách truyền: `App` giữ `stockPreset = {filters, n}` (`n` tăng mỗi lần bấm). `StockPanel` nhận prop `preset` và dùng effect theo `n` để đặt lại `text`, `q` và `filters`.

## 6. README

- Tồn kho nằm ở BR–BT; tên cột là `Miền Nam`, `Miền Bắc`, `Tổng tồn kho` (vẫn nhận `Tổng`).
- 75 cột, 11 nhóm; bỏ câu cũ "SO T1…SO T12, Stock bán được MN/MB… vào phần mở rộng".
- Mục migration v3→v4: có bản sao lưu `-v3.bak`, và lần clone đầu tiên báo nhiều dòng đổi.
- Mục biểu đồ Trạng thái; ô lọc Trạng thái; chip `Tổng tồn > 0`.
- Mục xuất file: có thêm nhóm Doanh số và Tình trạng bán.
- Cập nhật số test.

## 7. Kiểm thử

**Python:**
- ánh xạ 75/75 trên bộ tiêu đề thật;
- alias `Tổng`;
- pattern `SO 2026 (Updating)` và `SO 2027` khớp, `SO T1` không khớp;
- clone ghi `sale_status` dạng chữ và `so_m04` dạng số;
- migrate v3→v4 điền theo kiểu cột, có file sao lưu, chạy hai lần không hỏng, DB mới không sao lưu;
- `_filters` với `status` và `stock=pos`; `facets` có `sale_status`;
- `overview.statuses`: base tồn > 0, nhóm null, thứ tự, bỏ SKU đã rời Excel, tổng khớp `stock.summary().value_total`;
- xuất file có cột `sale_status`.

**Vitest:**
- biểu đồ hiện đủ dòng, icon, `<1%`, tổng;
- bấm dòng thì trống sang Tồn kho và `api.stock` nhận đúng filters, từ khoá cũ bị xoá;
- chip `Tổng tồn > 0` bỏ được;
- thanh lọc có 6 ô.

**Kiểm trên dữ liệu thật:** mở bản sao DB thật, migrate lên v4, clone file Excel hiện tại. Kết quả phải là 75/75 cột lõi, 0 cột `extra`, `stock_total` có ở 591 SKU, và biểu đồ ra 570 SKU / 11,92 tỷ. DB thật chỉ được nâng khi người dùng mở app.

## Ngoài phạm vi

- Lọc hoặc sắp xếp theo SO, theo Tần suất.
- Biểu đồ doanh số theo tháng.
- Ghi changelog cho trạng thái.
