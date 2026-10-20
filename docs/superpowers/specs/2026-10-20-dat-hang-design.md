# Khung "Đặt hàng" — review đặt hàng theo sale plan — Design

Ngày: 2026-10-20 · Trạng thái: **đã triển khai 20/10** (duyệt 20/10: Q1, Q2, Q3, Q5, Q8, Q9, Q13, Q14 người dùng duyệt từng mục; Q8 đặt tên file `check_ERP`). Làm thẳng trên `main`. Chỗ triển khai khác spec: mục cuối.

## Mục tiêu

Mỗi đợt đặt hàng, người dùng đang làm tay: cộng sale plan của các sale, tra tồn,
số bán 3 tháng, hàng đang về, dán vào phiếu đề nghị mua hàng, rồi xoá mã nào đủ
hàng để bán và cân nhắc số đặt cho mã thiếu. Mục đích duy nhất: **bảo đảm đủ hàng
để sale bán theo plan**.

Khung thứ 7 "Đặt hàng" nhận danh sách **mã + số lượng = sale plan của tháng cần
đặt**, tự điền tồn / bán / hàng đang về / hàng KD giữ, bật đèn **Đủ / Thiếu / Mã
mới** cho từng dòng, cho sửa số đặt, rồi xuất một lần vào `outputs/`: phiếu
TRÌNH CHIẾU, phiếu TRÌNH KÝ (đúng mẫu, giữ công thức) và — nếu có — file mã chưa
có trong Master.

Một người dùng, chỉ trên máy tính.

## Căn cứ: phân tích 5 đợt đặt hàng (17/9 → 30/10/2026)

Nguồn: `Data/Product Master/Đặt hàng/` (phiếu v1/final/v3, trình ký, `Stock Purchase
Request.xls`), FC Plan Q4 của 4 sale, Master/DB của tool.

| Phát hiện | Hệ quả cho thiết kế |
|---|---|
| Bản nháp 15/10 (89 dòng): 88 dòng có SL **đúng bằng tổng FC Plan tháng 11** của 4 sale — danh sách review chính là sale plan tháng kế tiếp | Đầu vào = mã + SL plan; tháng plan mặc định = tháng sau ngày review |
| Cộng tay sinh lỗi: 2 mã lặp dòng; cùng sản phẩm mỗi sale viết một kiểu; 13/89 mã (15%) không khớp Master, phần lớn do viết khác (`…12-18A` vs `…12-18`, `25kA`, thiếu `50/60Hz`) | Gộp dòng trùng; khớp mã chuẩn hoá + gợi ý mã gần nhất cho người chọn |
| Cột Bán 3 tháng trên phiếu = cột SO tháng của Master (20/27 và 23/24 dòng; lệch do T9 cập nhật sau); Tồn = Tổng tồn kho Master | Tự điền từ DB, không cần nguồn mới |
| Chọn tháng bán không thống nhất (17/9 lấy T6–T8, 24/9 lấy T7–T9); file 30/10 còn tiêu đề "Bán T5–T7", "tháng 9" | Tool tự đặt tiêu đề tháng |
| Cột "Trạng thái đặt hàng" (công thức theo lịch sử bán) báo KHÔNG ĐẶT 4 mã đợt 17/9 nhưng vẫn đặt ("Stock tránh thiếu hàng") — quyết định thực tế theo plan | Đèn của tool theo **plan**, không theo công thức đó; công thức vẫn giữ trong file |
| Bình quân 2025 luôn 0, MOQ luôn trống; Master không có hai số này | Để trống |
| Plan có thể cao bất thường so với bán thực (TGB1N-125H 2P C125 plan 500 vs bán 10–20/tháng; TGU3DC-C40 plan 600 vs 27–48) | Cờ cảnh báo "plan cao" |

## Đã chốt (người dùng quyết)

| Chủ đề | Quyết định |
|---|---|
| Đầu vào | Danh sách **mã + SL** người dùng nhập/dán. Đây là sale plan; tool **không** tự đọc file FC Plan |
| Tồn, bán | Từ Master (DB của tool) |
| Hàng đang về | **Chỉ** lấy cột "Hàng đang về" của Master_Data (người dùng thêm 19/10, nguồn sheet `Incoming_Stock` → `Pivot_Incoming_Stock`). Không lấy từ file theo dõi, không lấy từ lần review trước. Điền vào cột **"Hàng đang vận chuyển"** của phiếu |
| Đèn | Mỗi dòng: đủ / thiếu; mã chưa có trong Master báo ngay trên dòng |
| Cột "Tên hàng / Quy cách" | = **mã người dùng nhập** (bỏ công thức VLOOKUP sang file ngoài của mẫu) |
| Xuất | Một lần vào `outputs/`: TRÌNH CHIẾU + TRÌNH KÝ, **đúng định dạng và công thức của mẫu**, mở ra là tính |
| Mã chưa có trong Master | Xuất **file riêng**, chỉ hai cột **Mã** và **SL** |

## Quyết định của người viết spec (người dùng kiểm lại)

| # | Chủ đề | Quyết định | Lý do |
|---|---|---|---|
| Q1 | Vị trí | Khung thứ 7 "Đặt hàng" sau BOM; **chỉ máy tính** (màn ≤ 700px không có tab, không có mặt), như BOM | Xuất file ra máy chủ; route xuất đã là chỉ-tại-máy |
| Q2 | SL plan đi vào cột nào | **X "Dự kiến bán hàng tháng N"** = SL plan; **G "SL đề nghị đặt"** = số đặt (mặc định = phần thiếu, sửa được) | Phiếu 24/9: X là plan, G là số đặt — hai số khác nhau |
| Q3 | Số đặt mặc định | `max(0, plan − khả dụng)`, **không làm tròn** (chưa có MOQ); người dùng sửa trong khung | Phiếu cũ làm tròn tay theo cảm nhận, không có quy tắc chung |
| Q4 | Khả dụng | `tồn + đang về − KD giữ` (cùng cách cột M của mẫu: `L − K`, `L = H+I+J`) | Khớp công thức có sẵn |
| Q5 | KD giữ hàng (cột K) | Đọc thêm sheet **`Stockuptodate`** cùng file Master, cộng "Số lượng đã giữ" theo "Model chuẩn" (cột K của sheet). Sheet/cột không có → 0 | Hôm 19/10 có 31 mã đang giữ (TGB1N-63 2P C25 giữ 34…); phiếu cũ điền tay. **Bỏ được** nếu người dùng không muốn |
| Q6 | Tháng bán | 3 tháng trọn trước tháng review (review 20/10 → T9, T8, T7), mới nhất đứng trước như mẫu | Bỏ tháng đang chạy dở |
| Q7 | Tháng plan | Mặc định tháng sau tháng review; chọn được trong khung | Bản nháp 15/10 dùng T11 |
| Q8 | Mã chưa có trong Master | Không vào hai phiếu; chỉ vào file riêng **`check_ERP`** (SL = SL plan). Mã có trong DB nhưng đã rời Excel (`is_present = 0`) cũng tính là chưa có, ghi chú "đã rời Master" | "File riêng" theo người dùng; phiếu là để duyệt mã có mã |
| Q9 | Dòng nào vào phiếu | Có ô tick từng dòng; mặc định tick dòng **Thiếu** có số đặt > 0. Dòng Đủ hiện mờ, tick tay được (đặt dự phòng) | "Đủ để bán thì xoá" |
| Q10 | Cờ "plan cao" | Plan > 3 × bình quân bán 3 tháng (chỉ khi bình quân > 0). Chỉ cảnh báo, không đổi đèn | Mục "Căn cứ" |
| Q11 | Cột khác của phiếu | D = `SKU`; E = hãng (viết hoa, `TENGEN`); F = `Cái`; J (đã đặt – đang SX) = trống; R (BQ 2025), V (MOQ) = trống; AF (KD đề xuất) = G; AG (lý do KD) = ghi chú dòng, mặc định `Theo sale plan tháng N`. Cột của Cung ứng (AA, AC, AE), AB, AH, AI để trống | Như phiếu cũ |
| Q12 | Dòng tiêu đề phiếu | Ngày đề nghị = ngày review; Người đề nghị = setting `ui.dat_hang_nguoi_de_nghi` (nhớ lần trước); Số phiếu để trống; Loại nhu cầu giữ như mẫu | |
| Q13 | Mẫu | Chép hai file từ `Data/Product Master/Đặt hàng/Mẫu/` (`(Mẫu) PHIEU DE NGHI MUA HANG - TRINH CHIEU.xlsx`, `(Mẫu) PHIEU DNMH - TRINH KY.xlsx`) vào repo `app/dat_hang/mau/`, **làm sạch**: xoá giá trị các dòng dữ liệu mẫu (giữ định dạng, công thức), xoá công thức cột C và phần liên kết ngoài `[1]Bán hàng 2026` khỏi workbook (không còn hỏi "cập nhật liên kết" khi mở), xoá giá trị mẫu ở dòng tiêu đề phiếu (số phiếu 09.08, ngày 10/8/2026, người đề nghị). Đổi mẫu = thay file | Tool tự chứa; dữ liệu mẫu (IDEC) không lẫn vào phiếu |
| Q14 | Lưu lịch sử | Chỉ khi **Xuất**: `data/dat_hang.db` (không dựng lại được, như `todo.db`/`bom.db`). Khung hiện cột tham khảo **"Đặt lần trước"** (SL + ngày, lần xuất gần nhất có mã đó) — **không cộng** vào khả dụng | Sau này đổi nguồn hàng đang về sang lịch sử chỉ là bật lên |
| Q15 | Tên file | `DNMH_TrinhChieu_YYMMDD.xlsx`, `DNMH_TrinhKy_YYMMDD.xlsx`, `check_ERP_YYMMDD.xlsx`; trùng tên thêm `-2`, `-3` như nút Xuất | ASCII để qua `TEN_HOP_LE`; ngày trong tên để không đè lần trước |
| Q16 | Nhập liệu | Ô dán chữ: mỗi dòng một mã; tách cột theo tab (copy 2 cột từ Excel), không có tab thì số cuối dòng là SL. SL đọc như BOM (`1,478`, `1.478`, `10 cái`). Dòng không có SL hoặc SL ≤ 0 → bỏ, báo | Giống cách dán ở BOM / Tra nhiều mã |

## Ngoài phạm vi

- Đọc tự động file FC Plan của các sale.
- Cột của Cung ứng (Lead time, đề xuất, lý do), BGĐ, Kinh doanh chốt.
- File nhập ERP `Stock Purchase Request.xls`, mẫu `File_tạo_mã` cho mã mới.
- MOQ, quy tắc làm tròn theo hãng, ghi chú theo hãng trong sheet README của Master (Tengen 6–7 tuần, Megmeet ≥ 2–3 CBM, Shizuma theo MOQ).
- Bình quân bán 2025 (không có dữ liệu).
- Ghi gì vào file Excel Master — Master vẫn **chỉ đọc**.
- Đèn theo công thức "Trạng thái đặt hàng" của mẫu (công thức vẫn nằm trong file).
- Điện thoại.

## Dữ liệu vào

| Thứ | Nguồn | Ghi chú |
|---|---|---|
| Tồn | `products.stock_total` | Đã có |
| Bán 3 tháng | `products.so_m01..so_m12` | Đã có. Lấy theo **số tháng** (T9 → `so_m09`), không biết năm: Master chỉ có 12 cột tháng. Ô trống → trống trên phiếu (công thức BQ của mẫu đã chịu được ô trống) |
| Hàng đang về | Cột Master_Data tiêu đề **"Hàng đang về"** → cột lõi mới `incoming_qty` | Nhận theo **tên**, không theo vị trí (hiện ở BV). Thiếu cột → 0 và khung báo "Master chưa có cột Hàng đang về" |
| KD giữ hàng (Q5) | Sheet `Stockuptodate`: cột "Số lượng đã giữ", gom (cộng mọi kho) theo "Model chuẩn" đã chuẩn hoá; nhận cột theo **tên tiêu đề** ở dòng 1 | → cột `reserved_qty` của `products`, cập nhật mỗi lần clone; mã không có dòng nào → 0 |
| Hãng, mã | `products.brand`, `products.model` | Đã có |

### Thay đổi phần đang có

- `app/columns.py`: thêm cột lõi `incoming_qty` (nhãn "Hàng đang về", kiểu số, nhóm Tồn kho). Không đưa vào `TRACKED_KEYS`/`STOCK_KEYS` (không ghi lịch sử).
- `app/db.py`: `SCHEMA_VERSION = 6` — thêm `incoming_qty`, `reserved_qty`; điền `incoming_qty` từ `extra` (khoá "Hàng đang về" hiện nằm ở đó cho 72 mã); sao lưu `.bak` trước như các lần trước.
- `app/clone.py`: sau khi đọc Master_Data, đọc thêm sheet `Stockuptodate` (read-only, cùng file) để tính `reserved_qty`. Sheet hỏng/thiếu → `reserved_qty` = NULL, **không** làm hỏng lần clone; ghi một `run_warnings` loại `NO_STOCK_SHEET`. `row_hash` không gồm `reserved_qty` (không sinh "sửa" giả).
- `app/export.py`: mở rộng `TEN_HOP_LE` cho ba tên file mới.
- `app/api.py`: các lệnh `dat_hang_*` vào `LOCAL_DB` (bị chặn khi đi qua Tailscale).
- Frontend: thêm mặt `{ id: 'dathang', label: 'Đặt hàng' }` sau BOM, chỉ khi không hẹp (như BOM).

## Khớp mã

1. Chuẩn hoá bằng `db.normalize_model` (bỏ dấu, bỏ khoảng trắng, viết hoa) — `…1000A (Small volumn)` và `…1000A(small volumn)` là **một** mã.
2. Dòng trùng mã chuẩn hoá → gộp, cộng SL, ghi "gộp n dòng".
3. Không khớp → gợi ý tối đa 5 mã Master gần nhất (cùng tiền tố series, rồi độ giống chuỗi). Người dùng chọn một gợi ý → dòng thành mã Master đó (cột Tên hàng vẫn giữ chữ đã nhập); hoặc để nguyên → **Mã mới**.
4. Hai dòng nhập khác nhau cùng được chọn về một mã Master → gộp lại sau khi chọn.

## Tính và đèn

Mỗi mã có trong Master:

```
khả dụng = tồn + đang về − KD giữ          (giá trị trống tính 0)
Đủ    : khả dụng ≥ plan
Thiếu : khả dụng < plan           → SL đặt mặc định = plan − khả dụng
Plan cao (cờ phụ): BQ3 > 0 và plan > 3 × BQ3,  BQ3 = trung bình 3 tháng bán (làm tròn lên như mẫu)
```

Mã không có trong Master → đèn **Mã mới**, không tính.

## Khung "Đặt hàng"

```
┌ Đặt hàng ─────────────────────────────────────────────────────────────────┐
│ Dữ liệu Master lúc 10:00 20/10  [Clone]       Plan tháng [11 ▾]  Người đề nghị [__] │
│ ┌ Dán mã + SL (copy 2 cột từ Excel) ────────────────┐  [Review]          │
│ │ TGB1N-63 2P C63    1475                            │                    │
│ └────────────────────────────────────────────────────┘                    │
│ Đủ 54 · Thiếu 20 · Mã mới 13 · gộp 2      Lọc: [Tất cả|Thiếu|Đủ|Mã mới]  │
│ ☑ STT Mã nhập → Mã Master  Hãng  Plan  Tồn  Đang về  Giữ  Khả dụng  Bán T9/T8/T7 │
│      Đèn  Đặt lần trước  [SL đặt]  [Lý do]                                │
│ ...                                                                       │
│ [Xuất 2 phiếu (+ file mã mới)]  → Mở thư mục                              │
│ Lịch sử: 15/10 · plan T11 · 35 dòng · 3 file                              │
└───────────────────────────────────────────────────────────────────────────┘
```

- Review không lưu gì; chỉnh SL đặt / lý do / tick / chọn gợi ý chỉ là trạng thái trong khung.
- **Xuất** chặn khi còn dòng tick mà SL đặt ≤ 0, hoặc không có dòng nào tick và không có mã mới. Hai phiếu chỉ tạo khi có ít nhất một dòng tick; file mã mới chỉ tạo khi có mã mới.
- Lịch sử: 10 lần xuất gần nhất (ngày, tháng plan, số dòng, file) + Mở file / Mở thư mục. Không mở lại lần cũ vào khung (để sau).
- Danh sách dài: cuộn trong khung; không giới hạn số dòng.

## Xuất file

Ghi từ mẫu trong `app/dat_hang/mau/`, chỉ dòng **đã tick**, theo thứ tự nhập.

### TRÌNH CHIẾU (`(Mẫu) PHIEU DE NGHI MUA HANG - TRINH CHIEU.xlsx`)

Tiêu đề cột ở dòng 8, dữ liệu từ dòng 9 (mẫu có sẵn 65 dòng 9–73), khối "B. Ý KIẾN VÀ PHÊ DUYỆT" + chữ ký + "NGUYÊN TẮC KIỂM SOÁT" từ dòng 75. Định dạng có điều kiện ở `AD9:AD73`, `AD74:AE88`.

| Cột | Giá trị |
|---|---|
| A | STT 1..n |
| B | Mã Master |
| C | Mã người dùng nhập (chữ, không công thức) |
| D, E, F | `SKU` · hãng viết hoa · `Cái` |
| G | SL đặt |
| H | Tồn |
| I | Hàng đang về |
| J | trống |
| K | KD giữ |
| L, M, Q, S, T, U, W, Y, Z, AD | **công thức của mẫu**, chép xuống từng dòng, đổi số dòng |
| N, O, P | bán 3 tháng (Q6); tiêu đề dòng 8 đổi thành `Bán T9`, `Bán T8`, `Bán T7` |
| R, V | trống |
| X | SL plan; tiêu đề đổi thành `Dự kiến bán hàng tháng 11` |
| AF | = G (số) |
| AG | lý do dòng |
| AA, AB, AC, AE, AH, AI | trống |

Dòng 4: `Ngày đề nghị : 20/10/2026`, `Người đề nghị: <setting>`.

### TRÌNH KÝ (`(Mẫu) PHIEU DNMH - TRINH KY.xlsx`)

Tiêu đề dòng 6, dữ liệu từ dòng 7 (mẫu có 4 dòng 7–10), khối phê duyệt từ dòng 12.

| Cột | Giá trị |
|---|---|
| A–F | như TRÌNH CHIẾU A–F |
| G | SL đặt |
| J | `Stock` |
| M | = G |
| N | lý do dòng |
| H, I, K, L, O, P | trống |

Dòng 3: ngày đề nghị, người đề nghị như trên.

### Khi số dòng vượt sức chứa của mẫu

Phải chèn thêm dòng dữ liệu (TRÌNH KÝ chỉ có 4 dòng, đợt 24/9 có 30 dòng). Yêu cầu
với kết quả, không phải cách làm:

- dòng thêm mang đúng định dạng (viền, màu ô KD/CU/tự động, cỡ chữ, định dạng số) và công thức của dòng dữ liệu đầu;
- khối phê duyệt / chữ ký / nguyên tắc nằm ngay dưới dòng cuối, giữ nguyên các ô gộp;
- định dạng có điều kiện của cột AD phủ đủ mọi dòng dữ liệu;
- thừa dòng (danh sách ngắn hơn mẫu) → xoá dòng trống thừa, không để dòng STT rỗng;
- Excel mở không báo "sửa chữa file", công thức tự tính khi mở.

### File mã chưa có trong Master (`check_ERP_YYMMDD.xlsx`)

Một sheet, hai cột `Mã` · `SL` (mã như người dùng nhập, SL plan), theo thứ tự nhập. Chỉ tạo khi có ít nhất một mã mới.

## Lưu trữ `data/dat_hang.db`

ATTACH như `todo.db`/`bom.db`; mở hỏng → khung Đặt hàng báo lỗi, phần khác chạy bình thường. `.gitignore` đã chặn `*.db`.

- `lan`: id, xuat_luc, ngay_phieu, thang_plan, nguoi_de_nghi, so_dong, so_du, so_thieu, so_moi, ba tên file.
- `dong`: lan_id, stt, ma_nhap, sku_id (NULL nếu mã mới), plan, ton, dang_ve, giu, kha_dung, ban_1/2/3, den, sl_dat, trong_phieu, ly_do.

"Đặt lần trước" của một mã = `sl_dat` + `ngay_phieu` của dòng `trong_phieu = 1` gần nhất cùng `sku_id`.

## Kiểm thử

Theo quy ước repo: danh mục/Master **mockup** trong `tests/fixtures`, không dữ liệu thật lên git.

- Python: tách dòng dán (tab, số cuối dòng, `1,478`, SL ≤ 0); gộp trùng; khớp chuẩn hoá + gợi ý; đèn ở biên (khả dụng = plan, thiếu cột đang về, giữ > tồn); cờ plan cao; tháng bán khi review tháng 1–3 (T12/T11/T10); migrate v5→v6 điền `incoming_qty` từ extra, sao lưu; clone đọc `Stockuptodate` (có/thiếu sheet); xuất: mở lại bằng openpyxl kiểm công thức từng cột, tiêu đề tháng, dòng 4/dòng 3, 3 dòng / 65 dòng / 120 dòng, khối phê duyệt nằm dưới dòng cuối, không còn liên kết ngoài; tên file trùng; route `dat_hang_*` trả 403 khi đi qua Tailscale.
- Vitest: dán → Review → chọn gợi ý → sửa SL → bỏ tick → Xuất; khung ẩn khi màn hẹp.

## Thử tay (nghiệm thu)

1. Dán lại danh sách bản nháp 15/10 (89 dòng), plan tháng 11: số đủ/thiếu/mã mới hiện ra; 10 mã chọn ngẫu nhiên khớp tính tay từ Master.
2. Chọn gợi ý cho `TGR1-18 12-18A` → thành `TGR1-18 12-18`, dòng gộp nếu trùng.
3. Xuất: hai phiếu + file mã mới trong `outputs/`; mở bằng Excel không báo lỗi, công thức ra số, tiêu đề tháng đúng, khối chữ ký nằm dưới.
4. Mở lại khung: lịch sử có lần vừa xuất; Review lại cùng danh sách → cột "Đặt lần trước" có số.

## Triển khai khác spec ở đâu (20/10)

- Setting người đề nghị là `ui.dhNguoiDeNghi` (Q12 ghi `ui.dat_hang_nguoi_de_nghi`) — theo cách đặt tên camelCase của mọi khoá `ui.*`. Lưu ngay khi gõ, và lưu lại lúc Xuất.
- Khung không có nút Clone riêng: các mặt trống luôn cùng mount nên hai nút cùng tên "Clone" làm rối trình đọc màn hình; dùng nút Clone của thanh trên, clone xong khung tự review lại.
- Thứ tự cột bảng: ☑ · STT · Mã nhập → Mã Master · Đèn (+ plan cao) · Plan · Tồn · Đang về · Giữ · Khả dụng · SL đặt · Bán T9/T8/T7 · Đặt lần trước · Lý do · Hãng — để Đèn và SL đặt nằm trong bề rộng mặc định của khung (~750px).
- Đổi chữ trong ô dán sau Review thì khoá Xuất tới khi Review lại (Xuất gửi đúng chữ đã review).
- Review vẫn chạy khi `dat_hang.db` hỏng (không có cột "Đặt lần trước"); Lịch sử và Xuất báo lỗi.
- `check_ERP`: mã mới gộp nhiều dòng thì lấy cách viết của dòng nhập đầu tiên. Lý do mỗi dòng ≤ 200 ký tự; gửi rỗng = để trống trên phiếu.
- `freeze_panes` của phiếu = ô C ở dòng dữ liệu đầu (mẫu để B62).
- **20/10 chiều, người dùng đổi Q16:** bỏ ô dán nguyên khối, thay bằng bảng hai cột Model · SL (mặc định một dòng hai ô trống; dán một cột vào ô nào thì điền xuống từ dòng đó, tự thêm dòng, luôn chừa một dòng trống cuối; dán 2 cột vào ô Model điền cả SL). Khung vẫn gửi chữ "model\tsl" từng dòng; server lấy ô ĐẦU làm mã — dòng thiếu Model báo "thiếu mã" thay vì đọc số SL thành mã.
