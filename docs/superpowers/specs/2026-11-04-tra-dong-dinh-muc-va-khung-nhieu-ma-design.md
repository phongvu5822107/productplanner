# Gõ "1600A" chỉ ra dòng định mức · Khung "Nhiều mã" riêng — Design

Ngày: 2026-11-04 · Trạng thái: **chờ duyệt** (D1–D4 ở cuối cần người dùng chốt). Plan: chưa lập.

## Mục tiêu

1. Gõ một dòng điện có chữ A (`1600A`, `63A`, `0.5A`) vào ô tìm kiếm thì **chỉ ra
   mã có dòng định mức đúng bằng số đó** — không ra mã chỉ có *Khung* 1600A, *Dải
   chỉnh* …-1600A, hay tên series chứa `63A`.
2. Tra nhiều mã thành **một khung riêng** trên trống xoay, thay cho nút bật chế độ
   trong ô tìm kiếm ở đầu trang.

## Hiện trạng (đo trên DB thật, 2.548 SKU đang có)

Tìm kiếm dùng FTS5 trên 7 cột (`model, product_name, description, specs, series,
brand, category`), mỗi từ thành tiền tố `"tok"*`, nối AND. Vì cột G (`specs`) và
mô tả chứa cả khung lẫn dải chỉnh, một từ `1600A` khớp ở bất cứ đâu:

| Gõ | Ra | Đúng dòng định mức | Ra thừa vì |
|---|---|---|---|
| `1600A` | 45 | 30 | 15 ACB chỉ có `Khung: 1600A` (vd `TGW1N-1600/3P 1000A …`) |
| `63A` | 655 | ~63 | 374 MCB/RCBO chỉ có `Khung: 63A`; model series `TGB1N-63A 1P C1` (In 1A) |
| `16A` | 105 | 102 | 3 mã khớp qua `Dải chỉnh` |

Dòng định mức nằm trong cột G dưới 6 tên khoá, dữ liệu sạch (chỉ 2 giá trị không
phải dạng `số A`, đều là dải):

| Khoá trong G | SKU |
|---|---|
| `Dòng định mức In` | 1.117 |
| `Dòng định mức` | 226 (10 mã có thêm `Ith`) |
| `Ith` | 96 |
| `Dòng định mức Ie` | 50 |
| `Dòng định mức Ie (AC3)` | 46 |
| `Dòng` | 46 (2 DOL Starter dạng dải `6.8-11A`, `10-16A`) |

1.571/2.548 SKU có khoá định mức. 977 SKU không có — phần lớn là hàng không có dòng
định mức (nút nhấn, đèn báo, tụ, phụ kiện…), ngoài ra: 44 CT (`Tỷ số: 100/5A`), 29
rơ le nhiệt (`Dải chỉnh dòng: 125-200A`), 5 MCCB/ACB **cột G rỗng** (vd
`TGM1N-630M/3300 630A`).

Phát hiện phụ: câu truy vấn hiện tại `JOIN products_fts … WHERE is_present = 1 AND
MATCH` để SQLite quét theo `idx_products_present` rồi dò FTS từng dòng — `MCB` mất
**179 ms**, `1600A` 55 ms. Đưa MATCH vào truy vấn con: **3,7 ms** và 1,2 ms, cùng
số kết quả.

## Phần 1 — Từ dòng điện

### Approaches

| | Cách | Đánh đổi |
|---|---|---|
| **A — đề xuất** | Hàm SQLite `khop_dong(specs, so)` đăng ký trong `db.connect()` (như `py_lower`), đọc G lúc truy vấn | Không đổi schema, không migrate, không cần Clone lại; tốn vài ms/truy vấn trên ≤2.548 dòng |
| B | Cột dẫn xuất `dong_dm` tính khi Clone + migrate điền lại | Nhanh nhất khi lọc, nhưng thêm cột vào luồng clone/row_hash/"clone không mất cột"; phải Clone lại mới có |
| C | Bỏ khoá `Khung`/`Dải chỉnh` khỏi chỉ mục FTS | Vẫn khớp nhầm qua mô tả, tên và model (`TGB1N-63A`); sửa chỉ mục = rebuild |

### Quy tắc (chốt theo A)

- **T1 — Nhận diện.** Một *từ đứng riêng* (cách nhau bằng khoảng trắng) khớp
  `^\d+([.,]\d+)?A$`, không phân biệt hoa thường: `1600A`, `1600a`, `0.5A`, `2,5A`.
  **Không** nhận: `6kA`, `30mA`, `100VA`, `100/5A`, `125-200A`, `1600 A` (có cách), và
  từ nằm trong mã như `TGB1N-63A` — gõ nguyên mã vẫn tra như cũ.
- **T2 — Lọc.** Từ dòng điện **không** đi vào FTS; thay bằng điều kiện mã có dòng
  định mức bằng số đó. Các từ còn lại vẫn FTS như cũ, nối AND:
  `MCB 63A 2P` = FTS(`MCB`, `2P`) **và** định mức 63 A.
- **T3 — Đọc dòng định mức.** Lấy **một** giá trị theo thứ tự ưu tiên khoá:
  `Dòng định mức Ie (AC3)` → `Dòng định mức Ie` → `Dòng định mức In` →
  `Dòng định mức` → `Ith` → `Dòng`. So khớp tên khoá sau khi bỏ khoảng trắng thừa.
  Số so bằng nhau sau khi đổi `,`→`.` (`2,5A` = `2.5A`).
- **T4 — Giá trị dạng dải** (`6.8-11A`) của chính khoá định mức: khớp khi số gõ nằm
  trong dải (gồm hai đầu).
- **T5 — Nhiều từ dòng điện** (`63A 100A`): khớp **một trong** các số (OR) — AND
  thì luôn rỗng.
- **T6 — Không có khoá định mức** → không khớp khi có từ dòng điện (xem D1, D2).
- **T7 — Sắp xếp.** Chỉ có từ dòng điện (không còn từ cho FTS) thì không có điểm
  liên quan: dùng thứ tự mặc định theo model.
- **T8 — Cùng một luật ở mọi nơi dùng `search()`:** khung Kết quả, Tải thêm, số
  đếm, và **Xuất** kết quả tìm kiếm (`export.py`). Nhánh dự phòng không có FTS5
  (LIKE) cũng tách từ dòng điện như vậy.
- **T9 — Rỗng.** Không có mã nào: khung Kết quả hiện như hiện nay, thêm một dòng
  gợi ý `Lọc theo dòng định mức 1600A` để người dùng hiểu vì sao ít/không có.

### Tốc độ (kèm, xem D4)

- **T10.** `search()` đưa MATCH vào truy vấn con
  `JOIN (SELECT rowid rid, bm25(products_fts) rk FROM products_fts WHERE products_fts MATCH ?) f ON f.rid = p.sku_id`,
  sắp xếp liên quan theo `f.rk`. Mục tiêu: `MCB` < 20 ms, cùng `total` và cùng thứ tự
  như trước.

## Phần 2 — Khung "Nhiều mã"

- **N1 — Khung mới** `nhieuma`, nhãn **Nhiều mã**, đứng ngay sau **Kết quả**; có trên
  cả máy tính lẫn điện thoại (như chế độ hiện nay). Số trên nút: số mã tìm thấy sau
  khi tra; trước khi tra là số mã đang chờ; 0 thì không hiện.
- **N2 — Ô nhập trong khung**: vùng nhiều dòng ở đầu khung, nút **Tra**
  (`Ctrl + Enter`) và **Xoá**. Cách tách giữ nguyên: xuống dòng, phẩy, chấm phẩy,
  tab — **không** tách theo khoảng trắng; tối đa 500 mã (xem D3).
- **N3 — Kết quả** ngay dưới ô nhập, giữ nguyên phần thân `LookupPanel` hiện nay:
  mã tìm thấy, mã không thấy, SKU rời Excel = không thấy, tick + Xuất (máy tính),
  điện thoại không xuất/tick.
- **N4 — Đầu trang**: bỏ nút "Tra nhiều mã cùng lúc" và chế độ ô tìm kiếm nở thành
  vùng nhiều dòng. Ô tìm kiếm đầu trang chỉ còn tra một chuỗi; khung **Kết quả** chỉ
  còn kết quả tìm kiếm (bỏ nhãn đổi thành "Nhiều mã").
- **N5 — Giữ trạng thái**: danh sách đã dán và kết quả còn nguyên khi xoay sang khung
  khác rồi quay lại; gõ vào ô tìm kiếm đầu trang **không** xoá danh sách Nhiều mã.
  **Xoá** trong khung Nhiều mã chỉ xoá danh sách và kết quả, ở lại khung.
- **N6** — README mục "Tra nhiều mã" viết lại theo khung mới; mục Việc "gắn nhiều mã"
  (dùng cùng cách tách) không đổi.

## Kiểm thử

- Python: T1 (bảng từ nhận/không nhận), T2–T5 trên DB mẫu có ACB `In 1000A Khung
  1600A`, MCB `TGB1N-63A 1P C1`, DOL `Dòng: 6.8-11A`, contactor `Dòng định mức` +
  `Ith`; T8 export cùng tập với search; T10 cùng `total`/thứ tự trước–sau. Đo lại
  `1600A` trên DB thật: 30 mã, toàn bộ có In = 1600A.
- Vitest: khung Nhiều mã (dán → Tra → kết quả, Ctrl+Enter, Xoá ở lại khung, giữ trạng
  thái khi xoay khung, điện thoại không có Xuất); đầu trang không còn nút chuyển chế
  độ; gợi ý T9.
- Xem giao diện: máy tính + điện thoại (6 khung trên điện thoại).

## Ngoài phạm vi

Tra theo điện áp/số cực/kA; hiện dòng định mức thành cột riêng; sửa dữ liệu G.

## Cần người dùng chốt

| | Câu hỏi | Đề xuất |
|---|---|---|
| D1 | Rơ le nhiệt chỉ có `Dải chỉnh dòng: 12-18A` (29 mã), gõ `16A` có ra không? | **Không** — đúng yêu cầu "chỉ dòng định mức". Muốn ra thì thêm `Dải chỉnh dòng` vào T4 |
| D2 | 5 MCCB/ACB cột G rỗng (vd `TGM1N-630M/3300 630A`) sẽ không ra khi gõ `630A` | Bổ sung G trong Master (sửa dữ liệu), **không** đoán từ tên |
| D3 | Ô nhập Nhiều mã: giữ vùng nhiều dòng hay đổi sang bảng 1 cột Model (như Đặt hàng/P&L)? | **Giữ vùng nhiều dòng** — nhận cả danh sách phẩy/chấm phẩy từ email |
| D4 | Làm luôn T10 (tăng tốc tìm kiếm ~50 lần)? | **Có** — cùng file, cùng bộ test |
