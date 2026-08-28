# Sakura Cockpit — Đặc tả thiết kế

**Ngày:** 2026-08-28
**Trạng thái:** Đã duyệt qua mockup, được phép thi công
**Thay thế:** `2026-08-27-product-planner-react-spatial-lab-design.md` (bao gồm cả bản sửa đổi mục 21)
**Mockup chuẩn:** [`docs/mockup/index.html`](../../mockup/index.html)

---

## 1. Vì sao làm lại

Bản Spatial Lab đã chạy được và đã qua kiểm thử, nhưng ba vấn đề khiến nó không đáng giữ:

**Kho 3D không kiếm được chỗ đứng của nó.** Nó chiếm 60% màn hình, tốn 890KB three.js, không tương tác được, và phải nói dối về tỉ lệ (sàn tối thiểu 4 kệ) để hãng 5 SKU không biến mất cạnh hãng 1.270 SKU. Một biểu đồ cột trả lời cùng câu hỏi rẻ hơn nhiều.

**Bảng 55 cột là sai công cụ cho việc này.** Bộ chọn cột và sắp xếp theo tiêu đề được dựng ở đợt trước để chữa triệu chứng. Điều người dùng thật sự làm là: gõ mã, xem một SKU, đóng lại. Đó là thao tác với *một* bản ghi, không phải với một bảng.

**Ba màn hình tách rời buộc phải điều hướng.** Mỗi lần đổi màn là mất bối cảnh.

Bản này giữ nguyên toàn bộ backend clone và schema SQLite. Chỉ đổi tầng trình bày.

---

## 2. Hình dạng: trống xoay năm mặt

Năm panel đặt trên một vòng cung, **mắt người dùng ở tâm vòng cung**.

```
  slot -2      slot -1      slot 0        slot +1     slot +2
 Trùng mã  ·  Thiếu giá  ·  TỔNG QUAN  ·  Kết quả  ·  Lịch sử
    (8)        (124)                                    (4)
```

### 2.1 Phép biến hình

```css
transform: translateZ(P) rotateY(spin - slot·ANG) translateZ(-R);
```

Đi tới vị trí mắt, xoay quanh **chính mắt người dùng**, rồi lùi ra `R`. Đặt `R = P`.

Hệ quả, và đây là lý do phải làm đúng như vậy:

| | Hệ số phóng | Ý nghĩa |
|---|---|---|
| Mặt trước | **1,000×** | Rơi đúng mặt phẳng màn hình. Chữ vẽ 1:1, không nội suy pixel. |
| Mặt bên, cạnh trong | 0,99× | |
| Mặt bên, cạnh ngoài | 1,29× | Gần mắt hơn, đúng như dàn ba màn hình |

Vì trục xoay đi qua mắt, panel nào xoay tới cũng **không đổi khoảng cách**. Đây là điều kiện để trống xoay không gây chóng mặt.

**Cách dựng sai đã loại bỏ:** đặt panel trên hình trụ tâm O rồi để camera cách O một đoạn. Khi đó mặt trước ở `z = R` còn mặt bên ở `z = R·cos(ANG)`, nên cạnh **luôn** xa hơn giữa. Không sửa được bằng cách chỉnh số.

### 2.2 Điều kiện không chồng panel

Một panel rộng `Ws` cách mắt `P` chiếm `2·atan(Ws / 2P)` độ trong tầm nhìn. Bắt buộc:

```
ANG > 2·atan(Ws / 2P) + biên an toàn
```

Tham số đã chọn, kiểm ở cả ba breakpoint:

| Breakpoint | Wc | Ws | H | P | ANG | Panel chiếm | Khe hở |
|---|---|---|---|---|---|---|---|
| mặc định | 460 | 360 | 540 | 950 | 28° | 21,5° | 65px |
| ≤ 1400px | 420 | 330 | 540 | 880 | 28° | 21,2° | 65px |
| ≤ 1180px | 380 | 300 | 540 | 800 | 28° | 21,2° | 60px |

Chiều cao giảm còn 480px dưới 820px viewport, 420px dưới 720px.

Panel giữa rộng hơn hai bên vì nội dung dày hơn. Toàn bộ nằm trong biến CSS `--Wc --Ws --H --P --ANG --spin`.

### 2.3 Đánh đổi phải chấp nhận

Ở trạng thái nghỉ, hai panel ngoài cùng nằm **ngoài màn hình** (`x = ±959` đến `±2209px`). Năm mặt không thể cùng trong một khung hình mà vẫn giữ mặt giữa ở tỉ lệ 1:1.

Bù lại: thanh điều hướng dưới đáy luôn liệt kê đủ năm panel kèm số đếm, nên không có gì bị giấu.

### 2.4 Cách xoay

- Bấm một panel bên cạnh
- Bấm nút trong thanh điều hướng
- Phím `←` `→`
- **Tự động:** gõ vào ô tìm kiếm thì xoay sang Kết quả; xoá keyword thì về Tổng quan; bấm thẻ cảnh báo ở Tổng quan thì xoay sang panel tương ứng

Panel cách 1 nấc mờ nhẹ, cách 2 nấc mờ đậm. `z-index` giảm theo khoảng cách để panel xa không ăn mất cú bấm của panel gần.

---

## 3. Nội dung từng panel

### 3.1 Header cố định (không xoay)

Ô tìm kiếm và hàng filter nằm ngoài trống, luôn thao tác được ở mọi vị trí xoay.

- Ô tìm kiếm, nút xoá, phím tắt `/`
- Nút đổi nền, nút Clone ngay
- Sáu ô filter: hãng, nhóm, series, trạng thái, ô trống, sắp xếp
- Thời điểm clone gần nhất

### 3.2 Slot 0 — Tổng quan

Ba nhóm, không hơn:

1. **Model theo hãng** — bốn thẻ, mỗi thẻ là một mặt phẳng riêng xoay `10°, 3,5°, -3,5°, -10°` quanh trục Y. Cả hàng đọc thành vòng cung nhưng từng thẻ phẳng tuyệt đối nên chữ không méo. Rê chuột thì thẻ xoay về 0° và tiến ra trước 12px.
2. **Cần xử lý** — hai thẻ, bấm được, xoay sang panel tương ứng.
3. **Dải trạng thái clone** — giờ chạy gần nhất và tóm tắt.

### 3.3 Slot -1 — Thiếu Giá List

Danh sách SKU có `list_price IS NULL`. Cột: mã, tên, hãng. Tải 40 dòng mỗi lần.

Kèm một dòng diễn giải, vì con số trần không nói được gì:
> *118 trong số 124 là Shizuma, gần một nửa hãng này. Hao Phuong thiếu cả 5 trên 5.*

**Định nghĩa đã chốt:** chỉ đếm `list_price IS NULL`. 20 SKU có `list_price = 0` **không** tính vào đây; đó là ô đã điền, khác với ô chưa điền.

### 3.4 Slot -2 — Trùng mã

**Không lấy từ bảng `products`.** `model_norm` là UNIQUE nên trong DB vĩnh viễn không có dòng trùng nào; clone đã loại trùng ngay lúc ghi.

Nguồn đúng là `run_warnings` với `kind = 'DUP_MODEL'` của **lần chạy `OK` gần nhất**. Cột: số dòng Excel bị bỏ, mã, số dòng đã thắng.

Kèm diễn giải:
> *Dòng trên thắng, dòng dưới bị bỏ qua. Tám dòng này cần sửa trong Excel, tool không tự xử lý được.*

### 3.4b Tra nhiều mã

Nút cạnh ô tìm kiếm đổi ô đó thành vùng dán nhiều dòng. Khung Kết quả biến
thành khung Tra nhiều mã.

Tách theo `[\r\n,;\t]+`, **không tách theo khoảng trắng** vì mã thật có
khoảng trắng bên trong (`BH(SDH)-0.66 100 1000/5 Class 0.5`).

**Mã không tìm thấy hiện TRƯỚC danh sách tìm thấy.** Người dùng dán danh sách
này từ một yêu cầu báo giá; phần họ đã có thì không cần đọc lại, phần thiếu mới
là việc phải làm.

Kết quả giữ đúng thứ tự nhập để đối chiếu ngược lại từng dòng. Mã lặp báo
riêng, chỉ tra một lần. Trần 500 mã một lượt. Truy vấn chia lô 400 vì SQLite
chỉ nhận 999 tham số một câu lệnh.

Endpoint `lookup_many { models: string[] }` trả về `{ asked, items, missing,
duplicates, overflow }`. `items[].input` giữ nguyên văn người dùng gõ.

### 3.5 Slot +1 — Kết quả

Danh sách gọn: mã, tên, Giá List. **Không phải bảng 55 cột.** Bấm một dòng mở card.

Trạng thái rỗng, trạng thái không khớp, và nút Tải thêm đều có.

### 3.6 Slot +2 — Lịch sử clone

Giữ nguyên nghiệp vụ hiện có: 60 lần chạy gần nhất, trạng thái, tóm tắt, bấm để xem chi tiết ô đã đổi.

### 3.7 Card chi tiết — overlay

Nổi đè lên tất cả, không phải một mặt của trống.

- **Luôn hiện:** hãng · series, mã, tên, **Giá List**
- **Mặc định thu gọn** phần còn lại
- Mũi tên ở **góc phải phía dưới** để mở rộng
- Khi mở rộng: giá nhập, giá bán theo kênh, đóng gói, lịch sử thay đổi của SKU đó
- Ô trống được ẩn, có đếm số trường đã ẩn
- Ba đường đóng: nút ✕, phím `Esc`, bấm ra nền

---

## 4. Hệ hình ảnh

### 4.1 Hai bảng màu

| | Washi (sáng, mặc định) | Sumi (tối) |
|---|---|---|
| Nền trang | `#d5cee0` tím xám | `#07050c` mực đen ngả tím |
| Panel | trắng → `#f6f3fa` | `#181327` → `#100d1b` |
| Hồng anh đào | `#b8265a` | `#ff6f9c` |
| Nút chính | `#9c1a4a` / chữ trắng | `#ff6f9c` / chữ `#2a0a17` |

**Washi nằm ở `:root`, Sumi ở `[data-theme='dark']`.** Nền sáng là mặc định,
nên khoảnh khắc trước khi React gắn thuộc tính `data-theme` trang đã phải đúng
nền sáng. Để Sumi ở `:root` thì trang nháy tối một nhịp rồi mới đổi, và cách
duy nhất khử cú nháy đó là một đoạn script chặn render trong `<head>` — đắt hơn
nhiều so với việc đổi thứ tự hai khối CSS.

Bản Washi **không phải** bản Sumi đảo ngược. Hồng phải đậm hẳn mới đọc được trên giấy; lưới chân trời phải nhạt đi nếu không nó thành đường kẻ vở.

**Một màu nhấn duy nhất.** Không dùng cặp hồng-lam neon của cyberpunk. Chất "cyber" đến từ cấu trúc: lưới chân trời chạy về điểm tụ, chữ mono cho mọi con số, viền một pixel, mặt kính tối.

### 4.2 Tương phản

Mọi màu chữ phải đạt **WCAG AA (4,5:1)** trên **bốn bề mặt thật sự có chữ**: `--panel-a`, `--panel-b`, `--raise`, `--raise-2`.

Đo trên panel chứ không đo với nền trang, vì không có chữ nào nằm trên nền trang — ở đó chỉ có lưới và cánh hoa.

Chữ trên nút chính: 6,94 (Sumi), 7,89 (Washi).

### 4.3 Phông

- **Be Vietnam Pro** 400/500/700 — thiết kế riêng cho tiếng Việt, dấu không chồng ở cỡ nhỏ
- **IBM Plex Mono** 400/500 — mã SKU, số, timestamp

Cả hai nhúng cục bộ, subset latin + vietnamese, tổng 160KB. Không `@import`, không CDN.

### 4.4 Khoảnh khắc đáng nhớ

**15 cánh hoa anh đào** rơi chậm trên nền lưới chân trời. Không phải mưa hoa. Nó ở đó để nhận ra sau vài giây, không phải để gây chú ý. Tắt hoàn toàn khi `prefers-reduced-motion: reduce`.

---

## 5. Chất lượng hiển thị

Ba luật, cả ba đều rút ra từ lỗi thật ở bản trước.

**Không dùng `opacity` để làm mờ panel.** `opacity` tạo composited layer riêng, và Chrome rasterize layer đó ở độ phân giải thấp khi nó nằm trong ngữ cảnh 3D. Chữ bị scale lên từ bitmap mờ. Dùng **lớp phủ màu** (`::after` với `background: var(--veil-n)`).

**Mặt trước phải ở tỉ lệ 1:1.** `R = P` đảm bảo điều này. Bất kỳ hệ số phóng nào khác 1 đều làm chữ bị nội suy.

**Không `backdrop-filter` trên phần tử trong ngữ cảnh 3D.** Chỉ dùng cho header, thanh điều hướng, và nền mờ của card overlay.

---

## 6. Kiến trúc mã nguồn

### 6.1 Thư viện: bỏ ba, giữ ba

| | |
|---|---|
| **Bỏ** | `three`, `@react-three/fiber`, `animejs` |
| **Giữ** | `react`, `react-dom`, `@phosphor-icons/react` |

Trống xoay là CSS 3D transform thuần. Chuyển động là CSS transition. Anime.js không còn việc gì để làm.

Bundle dự kiến: **từ 1,21MB xuống khoảng 250KB** (giảm 79%).

### 6.2 Cây thư mục

```
frontend/src/
├── app/          App · store · AppShell · shell.css
├── cockpit/      Drum · drum.css          ← trống xoay
├── components/   Bits · Boundary · Toasts
├── features/
│   ├── overview/    OverviewPanel
│   ├── issues/      MissingPricePanel · DuplicatesPanel
│   ├── search/      ResultsPanel · ProductCard · useSearch
│   └── history/     HistoryPanel
├── services/     api · types · format · brands · storage · runStatus
├── styles/       tokens · global · fonts
└── test/         fixtures · server · *.test.tsx
```

**Xoá:** toàn bộ `scene/`, `useColumns.ts`, `ColumnPicker.tsx`, `ProductTable.tsx`, `ProductDrawer.tsx`, `motion.ts`, `WarehouseFallback2D.tsx`.

### 6.3 API

Backend giữ nguyên schema SQLite và toàn bộ logic clone. Thay đổi:

**`overview` mở rộng** — thêm hai khối:

```json
{
  "totals":  { "total": 1598, "present": 1598, "gone": 0 },
  "brands":  [ { "brand": "Tengen", "total": 1270, "present": 1270, "gone": 0 } ],
  "latest_run": { },
  "missing_price": {
    "count": 124,
    "by_brand": [ { "brand": "Shizuma", "missing": 118, "total": 247 } ]
  },
  "duplicates": { "count": 8, "run_id": 3 }
}
```

**Hai endpoint mới, chỉ đọc, có phân trang:**

- `missing_price` — `{ limit, offset }` → SKU có `list_price IS NULL`
- `duplicates` — `{}` → cảnh báo `DUP_MODEL` của lần chạy `OK` gần nhất

**Bỏ khỏi `meta`:** `presets` và `pinned_table_keys`. Không còn bộ chọn cột.

**Giữ nguyên:** `status`, `facets`, `search`, `product`, `runs`, `run_detail`, `clone_now`, `set_source`.

Sắp xếp vẫn giữ (`order` + `direction`, ô trống xuống cuối) nhưng đổi từ bấm tiêu đề cột sang một ô chọn trong hàng filter.

### 6.4 State

Toàn cục: `spin`, `theme`, `meta/status/facets/overview`, trạng thái clone, toast.
Riêng feature: query, filters, offset, SKU đang mở, run đang chọn.

`localStorage` namespace `pp.*`: `pp.theme` là khoá duy nhất còn lại. Bỏ `pp.density`, `pp.panelW`, `pp.hideEmpty`, `pp.tableCols`.

---

## 7. Kiểm thử

### 7.1 Python

Giữ toàn bộ test hiện có. Sửa và bổ sung:

- `test_tong_quan.py` — bỏ phần preset cột, thêm: đếm `missing_price` đúng, `by_brand` cộng đủ, `duplicates` lấy đúng run `OK` gần nhất, DB rỗng trả về ổn định, hai endpoint mới chỉ đọc
- `test_giao_dien.py` — quét mã nguồn theo cấu trúc mới; bỏ các luật về scene và WebGL, thêm luật về hình học trống xoay
- `test_mau_sac.py` — đo tương phản trên bốn bề mặt panel; thêm luật cấm `opacity` làm mờ panel

### 7.2 Hình học trống xoay

Bộ test riêng, chạy trên mọi breakpoint khai báo trong CSS:

- `ANG > 2·atan(Ws / 2P)` cho mọi breakpoint
- Khe hở giữa hai panel kề nhau ≥ 20px
- Mặt trước có hệ số phóng đúng bằng 1,000
- `R = P` trong mọi cấu hình

Đây là loại lỗi không test hành vi nào bắt được: panel vẫn render, vẫn bấm được, vẫn 60fps — chỉ là chúng đè lên nhau.

### 7.3 Vitest

- Boot, lỗi boot không làm mất header
- Xoay: bấm panel, bấm nút, phím mũi tên, tự xoay khi gõ
- Tìm kiếm debounce, xoá keyword, trạng thái rỗng
- Card: mở, mở rộng, ba đường đóng
- Thiếu giá và Trùng mã: tải danh sách, tải thêm
- Đổi nền, ghi nhớ qua lần mở sau
- Clone: bốn trạng thái, nút sống lại sau lỗi

---

## 8. Di trú

1. `web-legacy/` giữ nguyên, không đụng tới.
2. Backup `web/` hiện tại thành `web-spatial/` trước khi ghi đè.
3. Gỡ ba thư viện, xoá `scene/`.
4. Backend trước, test xanh, rồi mới tới frontend.
5. Build vào `web/`.
6. Lùi về: đổi `WEB_DIR` trong `app/server.py` sang `web-spatial` hoặc `web-legacy`. Không đụng database.

---

## 9. Tiêu chí hoàn thành

- Năm panel tách rời, không panel nào chồng lên panel nào ở mọi breakpoint
- Mặt trước ở tỉ lệ 1:1, không dùng `opacity` để làm mờ panel
- Trống xoay bằng bấm, bằng nút, bằng phím, và tự xoay theo thao tác
- Card mở từ kết quả, mặc định thu gọn, mở rộng bằng mũi tên góc dưới phải
- Chỉ số Thiếu giá đếm `list_price IS NULL`; Trùng mã lấy từ `run_warnings` của run `OK` gần nhất
- Hai bảng màu đạt WCAG AA trên bốn bề mặt panel
- `three`, `@react-three/fiber`, `animejs` không còn trong `package.json`
- Bundle dưới 400KB
- Không gọi mạng, phông nhúng cục bộ
- Toàn bộ test Python và Vitest xanh
- App vẫn mở bằng double-click `ProductPlanner.pyw`, chạy hoàn toàn offline
