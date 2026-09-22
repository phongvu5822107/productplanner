# Bento Tổng quan, trống xoay không cố định số mặt, giá trị tồn kho

Ngày 22/09/2026

Bốn thay đổi đi cùng một đợt vì chúng chạm vào nhau: bỏ hai mặt khỏi trống
xoay buộc phải sửa chỗ chép cứng số mặt, và hai cảnh báo mất panel thì phải
có chỗ khác để ở — chỗ đó là màn Tổng quan, mà màn Tổng quan lại đang được
xếp lại theo bento.

---

## 1. Vì sao

**Trống xoay đang chép cứng sáu mặt ở bốn chỗ.** `SLOTS` là tuple sáu số,
`Slot` là union type của sáu số đó, `clampSlot` chép cứng biên `-2` và `3`,
và `App.tsx` gọi `setAt(0)` / `setAt(1)` bằng số trần. Thêm hay bớt một mặt
là sửa bốn chỗ ở ba file, và không chỗ nào báo khi bỏ sót.

**Tổng quan đang trả lời câu hỏi cũ.** Hai thẻ lớn nhất màn hình đếm SKU
thiếu giá và dòng trùng mã — việc dọn dữ liệu của đợt dựng đầu. Việc thường
ngày bây giờ là tồn kho, mà tồn kho trên màn Tổng quan chỉ có ba con số
lượng, không có đồng nào.

**Vòng cung bốn thẻ khoá ở đúng bốn.** `.oarc__i:nth-child(1..4)` chép cứng
bốn góc xoay. Hãng thứ năm xuất hiện trong Excel thì thẻ thứ năm không có
góc, nằm thẳng giữa bốn thẻ nghiêng.

---

## 2. Ngoài phạm vi

- Không đụng schema SQLite. Không migrate. `SCHEMA_VERSION` giữ nguyên 3.
- Không đụng clone, tra cứu, xuất file, lịch sử.
- Card chi tiết SKU giữ nguyên, không thêm dòng giá trị tồn.
- Không đụng bốn thanh trượt hình học, nền vườn hoa, hai bản nền.

---

## 3. Trống xoay: vị trí là thứ tự trong mảng

### Trước

```ts
export const SLOTS = [-2, -1, 0, 1, 2, 3] as const
export type Slot = (typeof SLOTS)[number]
export interface Face { slot: Slot; label: string; ... }
export function clampSlot(n: number): Slot {
  return Math.max(-2, Math.min(3, n)) as Slot
}
```

### Sau

```ts
export type FaceId = string
export interface Face { id: FaceId; label: string; ... }
```

Mặt không còn mang số. **Vị trí của một mặt là thứ tự của nó trong mảng
`faces`.** Drum đếm mảng để biết có bao nhiêu mặt và biên xoay là
`0 … faces.length - 1`.

Toán CSS không đổi một chữ. `--slot` nhận chỉ số mảng thay cho số slot,
`--spin` nhận chỉ số của mặt đang mở, công thức
`rotateY(calc(var(--spin) - var(--slot) * var(--ANG)))` giữ nguyên. Sáu mặt
cũ chạy từ `-2` tới `3`; bốn mặt mới chạy từ `0` tới `3`. Hiệu số giữa hai
mặt kề nhau vẫn là 1, nên góc giữa chúng vẫn là `ANG`.

### Vì sao `at` là chuỗi, không phải số

`at` là trạng thái sống trong React. Nếu nó là chỉ số `3` mà danh sách mặt
đổi — thêm một mặt ở đầu, bỏ một mặt ở giữa — thì `3` âm thầm trỏ sang mặt
khác, và không có gì báo. Một `id` chữ thì hoặc tìm thấy, hoặc không; không
tìm thấy thì Drum về mặt đầu tiên.

Đây không phải chuyện giả định. Đợt này bỏ đúng hai mặt ở đầu dãy.

### Ngưỡng `data-far` là một lỗi thật

Luật hiện tại cho mặt cách ba nấc trở lên `opacity: 0`:

```tsx
data-far={dist >= 3 ? '1' : '0'}
```

Con số 3 được chọn cho sáu mặt trải từ slot `-2`: đứng ở Tổng quan, mặt xa
nhất cách 3 nấc và bị ẩn, nhưng đó là mặt ngoài rìa nên không ai để ý.

Với bốn mặt chạy `0…3`, đứng ở Tổng quan thì **Tồn kho cách đúng 3 nấc và sẽ
tàng hình**. Người dùng bấm nút Tồn kho ở thanh đáy, trống xoay tới, mặt hiện
ra — nhưng trong lúc đứng ở Tổng quan thì nó không có ở đó.

**Luật đúng: chỉ ẩn khi dãy đủ dài để có mặt nằm ngoài khung nhìn.**

```ts
const FAR_DIST = 3
const fades = faces.length > 4
...
data-far={fades && dist >= FAR_DIST ? '1' : '0'}
```

Khoảng cách lớn nhất giữa hai mặt trong một dãy `n` mặt là `n - 1`. Dãy bốn
mặt có khoảng cách lớn nhất bằng 3 — đúng bằng ngưỡng — nên mọi ngưỡng cố
định đều sẽ nuốt mất mặt cuối. Điều kiện `faces.length > 4` tách hai trường
hợp ra: dãy ngắn thì mặt xa nhất vẫn nằm trong khung nhìn và ẩn nó đi là mất
thông tin, không phải giảm nhiễu; dãy dài thì luật cũ vẫn bật đúng như trước.

Hành vi của sáu mặt không đổi. Có một bài test canh đúng mệnh đề này.

### Bàn phím và thanh điều hướng

`←` `→` đi lùi/tiến một chỉ số, kẹp trong `0 … n-1`. Thanh đáy vẫn liệt kê
đủ mọi mặt theo thứ tự mảng. Nút của mặt đang mở vẫn mang ba nghĩa cũ
(xoay tới · bung · thu).

### Bốn mặt sau đợt này

| # | id | Nhãn | Số đếm |
|---|---|---|---|
| 0 | `overview` | Tổng quan | — |
| 1 | `results` | Kết quả / Nhiều mã | số dòng |
| 2 | `history` | Lịch sử | — |
| 3 | `stock` | Tồn kho | số SKU có hàng |

Mặt mở đầu là `overview`. Tự xoay sang `results` khi bắt đầu gõ, về
`overview` khi xoá hết — logic không đổi, chỉ thay số trần bằng id.

---

## 4. Hai cảnh báo: từ mặt trống thành lớp nổi

Hai mặt `Thiếu giá` và `Trùng mã` biến mất khỏi trống. Hai thẻ cảnh báo
trong Tổng quan **ở lại nguyên hình dạng và nguyên con số**; chỉ đổi việc
xảy ra khi bấm: thay vì xoay trống, danh sách bật ra thành lớp nổi đè lên
tất cả.

Lớp nổi dùng lại đúng cơ chế của card chi tiết SKU: ✕ · `Esc` · bấm nền để
đóng. Không dựng cơ chế thứ hai cho cùng một hành vi.

`MissingPricePanel.tsx` và `DuplicatesPanel.tsx` bị xoá. Thân của chúng —
phần tải dữ liệu, danh sách, và dòng `Note` cuối — chuyển vào
`features/issues/IssueSheet.tsx`, một component nhận `kind: 'price' | 'dup'`.

**Backend không đổi một dòng.** Hai endpoint `issues/missing_price` và
`issues/duplicates` vẫn còn, vẫn được client gọi, nên bài test parity
client-backend trong `test_giao_dien.py` vẫn xanh.

### Vì sao không xoá hẳn hai cảnh báo

Chúng là kênh *duy nhất* báo rằng Excel có dòng bị clone bỏ qua vì trùng mã.
`model_norm` là UNIQUE nên trong DB vĩnh viễn không có dòng trùng — con số
thật chỉ nằm trong `run_warnings`. Bỏ giao diện đi thì những dòng đó biến
mất im lặng, và "im lặng" là đúng loại lỗi mà repo này đã trả giá một lần
với 16 cột phân quyền rỗng suốt 20 lần clone.

---

## 5. Giá trị tồn kho

### Công thức

```
giá trị tồn của một SKU = price_nk_vnd × stock_total
```

Chỉ tính SKU `is_present = 1`. SKU đã rời Excel không có trong bất kỳ con số
nào trên màn Tổng quan, và tồn kho không phải ngoại lệ.

### Đo trên dữ liệu thật (22/09/2026)

| | |
|---|---|
| SKU đang có | 2.392 |
| có `price_nk_vnd` | 2.392 — **đủ 100%** |
| có `stock_total` | 591 |
| `stock_total > 0` | 571 |
| có tồn mà thiếu giá NK | **0** |
| `stock_total` trống trong khi MB/MN có số | **0** |

Không có lỗ hổng cần luật xử lý. Vẫn dùng `COALESCE(..., 0)` phòng khi Excel
đổi — một cột công thức có thể trả trống ở bất kỳ lần lưu nào.

### Làm tròn trong SQL, không ở frontend

```sql
SUM(ROUND(COALESCE(price_nk_vnd, 0) * COALESCE(stock_total, 0)))
```

`price_nk_vnd` là `REAL`. Cộng dồn 571 số dấu phẩy động rồi làm tròn ở cuối
sẽ trôi vài đồng lẻ, và hai lần chạy có thể ra hai con số khác nhau ở hàng
đơn vị. Làm tròn từng dòng trước khi cộng cho ra một con số ổn định — tiền
không phải đại lượng đo được, nó phải lặp lại y hệt.

### Hình dạng dữ liệu

`overview.brands()` thêm một khoá:

```json
{ "brand": "Tengen", "total": 1270, "stock_value": 7717055279 }
```

`stock.summary()` thêm một khoá:

```json
{ "skus": 571, "total_mb": ..., "total_mn": ..., "value_total": 12038894786 }
```

Gộp `stock_value` vào `brands` thay vì dựng một endpoint riêng, vì thẻ hãng
cần cả số model lẫn giá trị tồn trong cùng một ô — hai nguồn cho một ô là
hai lần tải và một cơ hội lệch nhau.

### Định dạng

Thêm `money()` vào `services/format.ts`: từ một tỷ trở lên rút về `12,04 tỷ`;
từ một triệu tới dưới một tỷ rút về `950,5 tr`; dưới một triệu ghi số đầy đủ.
Số đầy đủ luôn nằm trong thuộc tính `title` để rê chuột đọc được.

Hãng không có tồn hiện `—`, không phải `0 tỷ`. Đây là cùng một phân biệt mà
panel Tồn kho đã giữ giữa ô trống và số 0.

---

## 6. Tổng quan: bento

### Bố cục

```
┌───────────────────────┬───────────┬───────────┐
│ TỔNG GIÁ TRỊ TỒN KHO  │ ● Tengen  │ ● Megmeet │
│                       │ 1.270 mã  │ 76 mã     │
│ 12,04 tỷ              │ 7,72 tỷ   │ 2,50 tỷ   │
│ 571 SKU · 165.864 sp  ├───────────┼───────────┤
│                       │ ● Shizuma │ ● HaoPhg  │
│                       │ 247 mã    │ 5 mã      │
│                       │ 1,82 tỷ   │ —         │
├───────────────────────┴─────┬─────┴───────────┤
│ 124  Chưa có Giá List       │ 8  Trùng mã     │
├─────────────────────────────┴─────────────────┤
│ ● Clone 10:00 · 2.419 dòng · 15 sự kiện       │
└───────────────────────────────────────────────┘
```

`grid-template-columns: repeat(4, 1fr)`. Ô tổng chiếm `2 × 2`. Thẻ hãng
chiếm một ô, **tự chảy** — bốn hãng lấp vừa khít, hãng thứ năm xuống hàng
dưới mà không hỏng gì. Hai thẻ cảnh báo mỗi thẻ hai cột. Dải clone bốn cột.

Dưới `620px` rơi về hai cột, ô tổng chiếm cả hàng.

### Vòng cung bị bỏ

Bốn thẻ hãng hiện xoay quanh trục Y rồi bật thẳng lại khi rê chuột. Bento là
lưới phẳng; giữ cả hai thì thành thẻ nghiêng trong ô vuông, nhìn như lỗi
dựng. Đổi lại được hai thứ: ô to nhỏ theo độ quan trọng, và số hãng không
còn bị khoá ở bốn.

Bài `test_vong_cung_bon_the_khong_de_nhau` trong `test_giao_dien.py` mất đối
tượng để canh. Thay bằng một bài canh lưới: mọi ô khai báo `grid-column`
không vượt quá số cột, và không ô nào có `max-width` cố định — đó chính là
thứ đã khoá vòng cung ở bốn thẻ.

### Cái gì giữ lại

Bóng nổi theo `--lift` giữ nguyên trên mọi ô bento. Đó là cơ chế nối giao
diện với thanh Trong suốt, và nó không phụ thuộc bố cục.

---

## 7. Panel Tồn kho

**Thêm cột Hãng** đứng trước Model, có chữ tên hãng chứ không chỉ chấm màu.
Sắp xếp được: `ORDERS` trong `app/stock.py` thêm khoá `brand`, `StockOrder`
trong `types.ts` thêm `'brand'`.

**Bỏ dòng tên sản phẩm** dưới model. Panel còn năm cột: Hãng · Model · MB ·
MN · Tổng.

**Ô lọc vẫn tìm theo cả tên sản phẩm**, dù tên không còn hiện. Gõ "biến tần"
vẫn ra đúng SKU; kết quả trông như không liên quan tới chữ vừa gõ, nhưng đó
là đánh đổi có lợi và placeholder đã nói rõ "Lọc theo model hoặc tên".

---

## 8. Kiểm thử

### Python

| Bài | Canh gì |
|---|---|
| `test_stock_api` | `value_total` đúng số; ô trống và tồn 0 không làm hỏng tổng |
| `test_tong_quan` | `brands[].stock_value` đúng; SKU đã rời không được tính |
| `test_ton_kho` | sắp xếp theo `brand`, ô trống xuống cuối |
| `test_giao_dien` | lưới bento không có `max-width` cố định; parity endpoint |

### Vitest

| Bài | Canh gì |
|---|---|
| Trống xoay | đúng bốn mặt; `←` `→` kẹp ở biên; không mặt nào bị ẩn khi ≤ 4 mặt |
| Trống xoay | id không tồn tại thì về mặt đầu, không vỡ |
| Bento | ô tổng hiện `money()`; hãng không tồn hiện `—` |
| Lớp nổi | bấm card mở đúng danh sách; `Esc` đóng; trống KHÔNG xoay |
| Tồn kho | cột Hãng hiện chữ; tên sản phẩm không còn trong DOM |

Gỡ: mọi bài trỏ tới `MissingPricePanel`, `DuplicatesPanel` như một mặt trống,
và `test_vong_cung_bon_the_khong_de_nhau`.

---

## 9. Rủi ro

**`price_nk_vnd` là cột công thức trong Excel.** Tool đọc giá trị đã tính.
File được lưu mà Excel chưa tính lại thì con số tiền là giá trị cũ — và khác
với sai lệch số lượng tồn, sai lệch tiền không nhìn ra được bằng mắt. Không
có cách nào trong tool phát hiện điều này; nó là đánh đổi của việc đọc giá
trị thay vì tính lại công thức.

**Bốn mặt là dãy ngắn nhất mà trống xoay từng chạy.** Cung xoay ngắn lại,
và đứng ở Tổng quan thì không còn mặt nào bên trái. Đó là hình dạng đúng của
một dãy bốn mặt, không phải lỗi — nhưng nó trông khác hẳn thói quen sáu mặt.
