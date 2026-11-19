# Tab Review: gộp Tra nhiều mã, P&L và Đặt hàng — thiết kế

Ngày 20/11/2026. Trạng thái: **đã duyệt** (20/11/2026, kèm các điều chỉnh ở cuối tài liệu).

## Yêu cầu (người dùng)

Làm lại luồng làm việc, không chỉ gộp giao diện:

1. Một tab **Review** thay cho chế độ Tra nhiều mã, tab Đặt hàng và tab P&L.
2. Dùng lại bảng nhập của P&L: Model · SL · Giá đang báo (dán từ Excel).
3. Chỉ nhập mã: **SL mặc định = 1** (cho cả ba nút) và **Giá đang báo mặc định = Giá List
   hiện tại** của mã. Tên cột giữ nguyên "Giá đang báo", chỉ giá trị kết quả là Giá List.
4. Nút **Review**: bảng như Tra nhiều mã hiện nay, thêm **tồn kho hiện tại** (MB · MN · Tổng)
   và **SL** lấy từ bảng nhập.
5. Nút **P&L**: kết quả theo cơ chế P&L hiện tại.
6. Nút **Đặt hàng**: kết quả theo cơ chế Đặt hàng hiện tại, với một thay đổi: SL đề xuất phải
   bảo đảm **tổng hàng = SL sẽ bán + 10% để bảo hành**.

Lý do (suy ra từ yêu cầu, người dùng chưa nói rõ): ba việc này thường bắt đầu từ cùng một danh
sách mã dán từ Excel; hiện phải dán lại ở ba nơi với ba bảng nhập khác nhau.

## Mục tiêu, không làm, không được

**Mục tiêu:** dán một lần, xem ba kiểu kết quả bằng ba nút; mặc định SL và giá như trên; luật
+10% bảo hành trong Đặt hàng.

**Không làm:** không đổi mẫu phiếu Excel (TRÌNH CHIẾU, TRÌNH KÝ, check_ERP), không đổi bố cục
`PL_*.xlsx`, không đổi hộp chọn cột của Xuất (tra mã), không đổi BOM, không thêm route mới.

**Không được (dù chạy đúng vẫn là hỏng):**
- Số trên màn hình khác số trong file xuất.
- Node FlowDeck `pp_tra`, `pp_dat_hang` hỏng hoặc đổi tham số.
- Điện thoại / truy cập qua Tailscale mất chức năng tra nhiều mã.

## Ràng buộc

- Route Đặt hàng và P&L nằm trong `LOCAL_DB`: bị chặn khi truy cập từ xa. Giữ nguyên.
- Mọi con số trong file xuất do server tính lại từ DB lúc xuất, không lấy từ bảng đang hiện.
- Trạng thái khung (`sessionStorage` `pp.trangThai.v1`) phải khôi phục được khi chuyển
  Product Planner ↔ FlowDeck.
- Các test bất biến đếm route (53 Product Planner + 25 FlowDeck) và đối chiếu route ↔ `api.ts`:
  không thêm route để khỏi đổi các bất biến đó.

## Các cách đã cân nhắc

1. **Server tự điền mặc định (đã chọn).** P&L: Giá trống → Giá List, SL trống → 1. Đặt hàng:
   dòng thiếu SL → 1; luật +10% ở server. Giao diện gửi đúng chữ người dùng gõ. Số trên màn
   hình và trong file luôn do một chỗ tính; sau Clone giá tự theo pricelist mới; FlowDeck cùng
   luật. Đánh đổi: dòng thiếu SL không còn báo lỗi, kể cả dữ liệu gửi từ FlowDeck.
2. **Giao diện tự điền trước khi gửi.** Route cũ giữ nguyên, chỉ thêm +10%. Đánh đổi: thêm một
   lượt gọi trước P&L; giá điền sẵn có thể cũ nếu Clone giữa lúc Tính và Xuất; FlowDeck không
   có luật mặc định.
3. **Một route mới trả cả ba kết quả.** Loại: luôn tính cả hai dù chỉ cần một, xuất vẫn tách,
   nhiều code mới nhất.

Người dùng chọn cách 1 (20/11/2026).

## Thiết kế

### Trống xoay và thanh trên

- Bảy mặt trên máy tính: Tổng quan · Kết quả · Lịch sử · Tồn kho · Việc · BOM · **Review**.
  Cửa sổ hẹp / điện thoại: như nay bỏ BOM, nhưng **giữ Review** (6 mặt).
- Bỏ nút ☰ "Tra nhiều mã" và ô dán mã nhiều dòng trên thanh trên. Phím `/` chỉ còn nhảy vào ô
  tìm kiếm. Mặt Kết quả chỉ còn kết quả tìm kiếm thường (bỏ chế độ "Nhiều mã").
- Khung đã lưu là `dathang` hoặc `pl` (phiên cũ) → mở `review`.

### Chọn khung trên điện thoại (quyết định 20/11/2026)

Sáu tab không vừa thanh đáy ở 360px ("Tổng quan" cần 57px, mỗi tab chỉ còn ~46px). Người dùng
chọn: **dồn các tab vào một nút bật danh sách**.

```
            ┌──────────────────────┐
            │ Tổng quan            │
            │ Kết quả         128  │
            │ Lịch sử              │
            │ Tồn kho        1.204 │
            │ Việc              2  │  ← số cảnh báo giữ màu như tab hiện nay
            │ ✓ Review             │
            └──────────────────────┘
 ┌──────────────────────────────┐ ┌──┐
 │ Review ▾                   • │ │⤢ │   ← thanh đáy: nút chọn khung + nút chỉnh cỡ
 └──────────────────────────────┘ └──┘
```

- Cửa sổ hẹp (≤ 700px, điểm ngắt của `useNarrow`): thanh đáy chỉ còn **một nút chọn khung**
  chiếm hết chỗ cạnh nút chỉnh cỡ, cao ≥ 44px. Nút ghi tên khung đang mở, số đếm của khung đó
  (nếu có) và ▾.
- Bấm nút → danh sách bật lên **phía trên** nút (thanh nằm ở đáy màn hình), liệt kê mọi khung
  theo thứ tự trống; mỗi dòng cao ≥ 44px, có số đếm và màu cảnh báo như tab hiện nay; khung đang
  mở có dấu ✓. Chọn một dòng → xoay tới khung đó và đóng danh sách.
- Đóng khi bấm ra ngoài, phím Esc (focus về nút), hoặc nút Back của điện thoại (`useBackClose`,
  như các tấm khác trên điện thoại).
- Đề xuất của Claude: khi một khung **khác** khung đang mở có số cảnh báo (Việc cần xử lý), nút
  hiện một chấm màu cảnh báo, để không mất tín hiệu mà tab "Việc 2" đang cho thấy.
- Máy tính: thanh tab giữ nguyên.

### Khung Review

```
┌ Review ──────────────────────── Dữ liệu Master lúc 10:05 ┐
│ Model              │ SL  │ Giá báo     ← BangNhap của P&L │
│ TGM1NE-160L/3300   │ 10  │                                │
│ TGB1N-63C          │     │ 1,250,000                      │
│ Plan T12 ▾   Người đề nghị [        ]                       │
│ [Review]   [P&L]   [Đặt hàng]                     Xoá hết  │
├────────────────────────────────────────────────────────────┤
│ Kết quả của nút vừa bấm                                     │
└────────────────────────────────────────────────────────────┘
```

- Bảng nhập: `BangNhap` với đúng ba cột của P&L hiện nay (nhãn, gợi ý, kiểu dán "trái-phải").
- Hàng tuỳ chọn Plan tháng + Người đề nghị: chỉ Đặt hàng dùng; giữ hành vi hiện nay (tháng
  mặc định = tháng sau, người đề nghị nhớ trong `localStorage` `dhNguoiDeNghi`).
- Ba nút. Nút **Review** luôn có. Nút **P&L**, **Đặt hàng** và hàng tuỳ chọn chỉ hiện khi
  `laTaiMay()` và cửa sổ không hẹp (như điều kiện hiện có của hai tab cũ).
- Bảng nhập chưa có mã nào → cả ba nút khoá, như nút Review / Tính của khung cũ hiện nay.
- Vùng kết quả hiện kết quả của nút bấm gần nhất. Mỗi nút giữ kết quả lần chạy cuối của nó;
  bấm nút nào thì chạy lại nút đó với bảng nhập hiện tại.
- Sửa bảng nhập sau khi chạy: P&L và Đặt hàng giữ cơ chế hiện có ("Đã sửa — bấm Tính lại",
  "Danh sách đã đổi — bấm Review lại trước khi Xuất"). Kết quả Review không khoá (xem dưới).
- Clone xong (`dataVersion` đổi): chạy lại kết quả đang có của cả ba (Đặt hàng, P&L đã làm vậy;
  thêm cho Review, như mặt Kết quả tự tải lại sau Clone).
- "Xoá hết" của bảng nhập: xoá bảng và cả ba kết quả.
- Không thêm phím tắt (bỏ luôn Ctrl+Enter của ô dán mã cũ).
- Bảng nhập trước đây chỉ có trên máy tính: phải dùng được trên điện thoại (cửa sổ hẹp), kiểm
  bằng `dien-thoai.test.tsx`.

#### Kết quả nút Review

Là chức năng Tra nhiều mã hiện nay **chuyển nguyên** từ nút ☰ trên thanh trên vào tab Review,
thêm cột tồn và SL. Gọi `lookup_many` với `models` + `sl` (xem Server). Bảng:

| Cột | Nguồn |
|---|---|
| Mã (Model Master; dòng phụ: tên hoặc series) | `product.model`, `product_name` / `series` |
| Giá List | `product.list_price` (trống → "chưa có giá", tô cảnh báo như nay) |
| Tồn MB · Tồn MN · Tồn tổng | `stock_mb`, `stock_mn`, `stock_total` |
| SL | `sl` của dòng (đã cộng các dòng trùng mã) |

- Thứ tự theo bảng nhập; mã không tìm thấy là dòng thường nằm cuối như hiện nay, có nút nhảy
  xuống. SL nhập sai (chữ không đọc được) → ô SL tô lỗi, dòng đó không cộng.
- Giữ nguyên mọi thứ còn lại của Tra nhiều mã: tick, "Xoá", bấm dòng mở card SKU, ghi chú
  "n mã bị lặp", ghi chú vượt 500 mã. Điện thoại: không tick, không Xuất (như nay).
- **Xuất** chạy y như nút Xuất của mặt Kết quả: luôn bấm được khi có kết quả; có tick → gửi
  `sku_ids` đã tick; không tick → gửi `models` của **kết quả đang hiện** (không phải bảng nhập
  đang sửa dở); mở hộp chọn cột hiện có. Không khoá khi bảng nhập đã sửa.

#### Kết quả nút P&L

Phần kết quả của khung P&L hiện nay, không đổi: bảng, Tổng / VAT / Tổng gồm VAT / Profit,
"n dòng chưa tính", Xuất Excel, Mở file / Mở thư mục. Gửi các dòng `{ma, sl, gia}` như nay;
dòng có Giá trống nhận Giá List từ server và hiện ở cột "Giá đang báo".

#### Kết quả nút Đặt hàng

Phần kết quả của khung Đặt hàng hiện nay: đếm Đủ/Thiếu/Mã mới, lọc theo đèn, bảng (tick, SL
đặt, lý do, gợi ý mã Master, bỏ chọn), Xuất 2 phiếu + check_ERP, kết quả xuất, **Lịch sử
xuất** (nạp lần đầu mở kết quả Đặt hàng). Bảng nhập trống thì nút Đặt hàng khoá, nên Lịch sử
xuất chỉ thấy sau khi bấm Đặt hàng có mã (người dùng đã chấp nhận). Gửi `text` = mỗi dòng có nội dung thành
`"ma\tsl"` (SL trống gửi trống; server điền 1). Bảng không thêm cột.

### Server

**`lookup_many`** thêm tham số tuỳ chọn `sl`: mảng cùng độ dài `models`, mỗi phần tử chữ/số/null.
- Có `sl`: mỗi phần tử `rows` (cả mã không tìm thấy) có thêm `sl` (tổng SL hợp lệ của mọi dòng
  nhập cùng mã chuẩn hoá; ô trống → 1), `gop` (số dòng nhập) và `sl_loi` (có dòng SL không đọc
  được). Đọc SL như Đặt hàng (`dat_hang::tinh::sl`: `1,478` · `1.478` · `12.5`, > 0).
- Không có `sl`: trả về y như hiện nay (node `pp_tra`, test hiện có giữ nguyên).
- `duplicates`, `overflow`, giới hạn 500 mã giữ nguyên.

**`pl::tinh`** (dùng cho cả `pl_tinh` và `pl_xuat`):
- Truy vấn Master lấy thêm `list_price`.
- Ô Giá trống: `gia` = Giá List nếu > 0, dòng tính bình thường, `gia` trả về là Giá List (cột
  "Giá đang báo" và file `PL_*.xlsx` hiện giá này). Không có Giá List → `chua_gia` như nay.
- Ô Giá có chữ không đọc được → "Giá báo không hợp lệ" như nay. SL trống → 1 (đã có).

**`dat_hang::tinh::tach_dong`**: dòng có mã nhưng **không có SL** → SL = 1 thay vì lỗi.
- Có tab: ô đầu là mã; SL = ô cuối đọc được trong các ô còn lại; các ô còn lại đều trống → 1;
  có ô không trống mà không ô nào đọc được → lỗi như nay.
- Không tab: chữ cuối là SL hợp lệ → như nay; chữ cuối không phải số → **cả dòng là mã**, SL 1
  (mã có khoảng trắng như `TGM1NE-160L/3300 160A` không còn bị báo thiếu SL); chữ cuối là số
  nhưng ≤ 0 → lỗi như nay.
- Dòng thiếu mã → lỗi như nay.

**`dat_hang::tinh::review`** — luật +10% bảo hành, mỗi dòng (đã gộp):
- `bao_hanh` = 10% × Plan, làm tròn **lên** số nguyên; tính không qua phép nhân số thực, để
  10 × 1,1 không thành 12. Plan nguyên: `(plan + 9) / 10` (chia nguyên). Plan lẻ (`12.5`):
  `ceil(plan / 10)` sau khi làm tròn thương tới 9 chữ số thập phân (12,5 → 2).
- `muc_can` = Plan + `bao_hanh`.
- Đèn: Đủ khi Khả dụng (tồn + đang về − KD giữ) ≥ `muc_can`, còn lại Thiếu.
- `sl_dat`: Đủ → 0; Thiếu → `muc_can` − Khả dụng; Mã mới → `muc_can`.
- Trả thêm `bao_hanh`, `muc_can` mỗi dòng (cho test và FlowDeck; giao diện không hiện cột
  này). `plan_cao` vẫn so Plan với bán TB 3 tháng.

| Plan | Bảo hành | Cần | Khả dụng | Đèn | SL đề xuất |
|---|---|---|---|---|---|
| 1 | 1 | 2 | 0 | Thiếu | 2 |
| 10 | 1 | 11 | 10 | Thiếu | 1 |
| 11 | 2 | 13 | 20 | Đủ | 0 |
| 20 | 2 | 22 | 5 | Thiếu | 17 |
| 8 (mã mới) | 1 | 9 | — | Mã mới | 9 |

`dat_hang_xuat` dùng lại `review` nên phiếu nhận SL mới; bố cục phiếu không đổi.
`pp_dat_hang` của FlowDeck hưởng cả SL mặc định lẫn +10%.

### Trạng thái lưu khi chuyển app

`TrangThai` thay ba khoá `traNhieuMa`, `datHang`, `pl` bằng một khoá `review` (bảng nhập, mỗi
dòng `ma\tsl\tgia`) và `reviewNut` (nút đang hiện: `review` · `pl` · `dathang` · rỗng). Chỉ lưu
bảng nhập và nút đang hiện; quay lại thì chạy lại nút đó (Review, P&L, Đặt hàng đều chỉ đọc
DB). Phiên cũ thiếu khoá mới → coi là rỗng, không bỏ cả trạng thái.

## Test cần đổi / thêm

- Rust: `tests/dat_hang.rs`, `dat_hang_xuat.rs`, `dat_hang_xuat_api.rs` (thiếu SL, `sl_dat`,
  đèn, cột mới), `tests/pl.rs` (Giá trống → Giá List, không có Giá List), `tests/search.rs`
  (`lookup_many` có/không `sl`), `tests/flow_pp.rs` (`pp_dat_hang`), `tests/giao_dien.rs`
  (`test_nut_xoa_ket_qua_ton_tai_o_ca_hai_khung` trỏ tới `LookupPanel.tsx`; bất biến panel).
- Giao diện: `app.test.tsx`, `chuyen-app.test.tsx`, `khoi-phuc-app.test.tsx`,
  `dat-hang.test.tsx`, `pl.test.tsx`, `viec.test.tsx`, `dien-thoai.test.tsx`, `trang-thai.test.ts`,
  `fixtures.ts`, `server.ts` (giả lập API).
- Mới: luật +10% (bảng ví dụ trên), SL mặc định 1, Giá mặc định Giá List, Review gộp/cộng SL,
  kết quả cũ khoá Xuất, ẩn P&L/Đặt hàng khi từ xa hoặc hẹp, khôi phục `review`/`reviewNut`.

## Tài liệu

`README.md`: "tám khung" → bảy; bảng các khung thay Đặt hàng + P&L bằng Review; bỏ nút Tra
nhiều mã ở thanh trên; mục truy cập từ xa: Review chạy được, P&L / Đặt hàng thì không.

## Quyết định khi duyệt (20/11/2026)

| # | Đề xuất | Người dùng quyết |
|---|---|---|
| 1 | Mở rộng `lookup_many` thay vì thêm route | Tra nhiều mã chỉ **chuyển** từ nút ☰ vào tab Review; bỏ nút ☰. Tham số `sl` của `lookup_many` là chi tiết bên trong để cộng SL, không đổi giao diện tra mã |
| 2 | Kết quả Review khoá Xuất khi đã sửa, chạy lại sau Clone | Xuất chạy **y như nút Xuất của mặt Kết quả**: không khoá; vẫn tự chạy lại sau Clone |
| 3 | Thêm cột "Cần (+10%)" | **Không** thêm cột |
| 4 | Quay lại khung thì chạy lại nút đang hiện | Duyệt |
| 5 | SL sai ở Review: tô lỗi, không cộng | Duyệt |
| 6 | Nút Đặt hàng với bảng trống mở Lịch sử xuất | **Không**: bảng trống thì khoá nút Đặt hàng và P&L như hiện nay |
| 7 | Ctrl+Enter chạy Review | **Không** cài phím tắt |
| — | Bảo hành làm tròn lên (SL 1 → cần 2) | Duyệt |

## Để lại cho người làm

Tách component (bảng nhập dùng chung, ba phần kết quả), tên file, CSS và bố cục bảng Review
trong bề rộng `--W`; nhãn aria; thứ tự commit.
