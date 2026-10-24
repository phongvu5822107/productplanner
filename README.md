# Product Planner

Clone sheet `Master_Data` của `Product Master Database.xlsx` sang cơ sở dữ liệu
SQLite, ghi lại model thêm/xoá và thay đổi ở các cột quan trọng, và cho tra cứu
nhanh toàn bộ danh mục.

Chạy hoàn toàn trên máy bạn. Không cần internet, không gửi dữ liệu đi đâu —
**trừ khung BOM khi bạn bấm Bốc BOM**: dòng BOM, ứng viên (mã, thông số, tồn,
giá List) và ảnh/PDF được gửi lên Claude bằng gói Claude đăng nhập trên máy
(xem mục [BOM](#bom)). Khung [Đặt hàng](#đặt-hàng) và khung [P&L](#pl) chỉ đọc
DB và ghi file vào `outputs/`, không gửi gì đi.

**File Excel là cơ sở dữ liệu chính. Tool chỉ đọc, không bao giờ ghi vào nó.**

---

## Sơ đồ nhanh

### Luồng dữ liệu

```
 Product Master Database.xlsx  (sheet Master_Data — CHỈ ĐỌC)
            │  copy ra file tạm, openpyxl read_only
            ▼
 clone.run() ─┬─ so sha256 với lần OK trước → trùng thì SKIPPED
              ├─ columns.map_headers()  dò tiêu đề → 77 cột lõi + phần mở rộng
              ├─ thiếu Model/Hãng → NEEDS_REVIEW, không ghi gì
              ├─ sheet Stockuptodate → KD giữ hàng (reserved_qty)
              └─ ghi trong savepoint ───────────────┐
                                                    ▼
 data/productplanner.db  (SQLite, SCHEMA_VERSION = 6, tự nâng cấp lúc mở)
   products + products_fts  danh mục; sku_id bất biến; is_present = còn trong Excel
   sync_runs                mỗi lần clone (OK / SKIPPED / NEEDS_REVIEW / FAILED)
   run_warnings             cảnh báo từng lần (trùng mã, model trống…)
   changes                  thêm/xoá model, 7 cột TRACKED_KEYS, tham số dòng 2
   stock_changes            3 cột tồn kho, một dòng đủ ba cặp cũ→mới
   schema_log               tiêu đề cột từng lần → phát hiện đổi cấu trúc
   settings                 đường dẫn Excel, ui.*, cột xuất đã chọn
 data/todo.db  (SQLite riêng, ATTACH vào cùng kết nối; KHÔNG dựng lại được từ Excel)
   tasks · task_logs · task_skus · meta   khung Việc; sku_id nối sang products
 data/bom.db   (SQLite riêng, ATTACH như todo.db; KHÔNG dựng lại được)
   runs · lines · lessons · meta          khung BOM: lần chạy, dòng, bài học
 data/dat_hang.db  (SQLite riêng, ATTACH như todo.db; KHÔNG dựng lại được)
   lan · dong · meta                      khung Đặt hàng: lần xuất, dòng từng lần
            │
            ▼  search · overview · stock · history · export  (chỉ đọc DB)
               todo  (đọc/ghi data/todo.db) · bom (đọc/ghi data/bom.db, gọi `claude -p`)
               dat_hang  (đọc products, ghi data/dat_hang.db) · pl  (chỉ đọc products, không lưu gì)
 api.ROUTES ◀── POST /api/<tên> ──  server.py (127.0.0.1:8760, một Lock cho DB)
                                           │ phục vụ web/ (bản build)
                                           ▼
                 frontend/src/services/api.ts ──▶ React: trống 8 khung (BOM, Đặt hàng, P&L chỉ trên máy tính), lớp nổi, card
                                           │
                                           ├─ Xuất → export.build() → outputs/ketqua-YYMMDD.xlsx
                                           ├─ Bốc BOM → app/bom → outputs/BOM_<tên>_YYMMDD.xlsx
                                           ├─ Xuất Đặt hàng → app/dat_hang → outputs/DNMH_TrinhChieu / DNMH_TrinhKy / check_ERP_YYMMDD.xlsx
                                           └─ Xuất P&L → app/pl.py → outputs/PL_YYMMDD.xlsx
```

Hai đường vào clone, cùng một hàm `clone.run()`: nút **Clone**
(`api.clone_now`) và `scripts/clone_daily.py` (ghi thêm `data/clone.log`).

### Sơ đồ module

```
ProductPlanner.pyw / chay.py
  └─▶ app/desktop.py        cửa sổ pywebview, một app duy nhất, lưu hình học cửa sổ
        ├─▶ app/tray.py     icon khay (pystray): Mở · Thoát hẳn
        └─▶ app/server.py   HTTP localhost, phục vụ web/, Lock quanh API
              └─▶ app/api.py  bảng ROUTES → module nghiệp vụ; ba lệnh Tailscale
                    ├─ clone.py        Excel → DB: sự kiện, tồn kho, savepoint
                    │    └─ columns.py ánh xạ cột (CORE, GROUPS, TRACKED_KEYS, STOCK_KEYS)
                    ├─ search.py       FTS5, lọc, sắp xếp, tra nhiều mã, facets
                    ├─ overview.py     Tổng quan, Thiếu Giá List, Trùng mã, trạng thái tồn
                    ├─ stock.py        danh sách tồn kho, lịch sử tồn một SKU
                    ├─ todo.py         khung Việc: todo.db, nhóm nhắc, nhật ký, nhập TodoList.txt
                    ├─ bom/            khung BOM (chỉ tại máy):
                    │    ├─ chay.py    điều phối một lần chạy nền: đọc → khớp → chấm → ghi, huỷ
                    │    ├─ doc.py     đọc Excel/CSV/chữ dán, nhận dòng nhóm, JSON từ Claude
                    │    ├─ khop.py    luật khớp mã + bài học → chac / kiem / khong
                    │    ├─ ung_vien.py  ứng viên gửi kèm từng dòng
                    │    ├─ cham.py    chia lô 60 dòng, kiểm kết quả Claude, điểm
                    │    ├─ claude.py  gọi `claude -p` ẩn: cờ khoá chặt, hết giờ, giết cả cây tiến trình
                    │    ├─ mcp_tra.py công cụ tra cứu chỉ-đọc cho Claude (tim_ma, xem_ma, bai_hoc)
                    │    ├─ khuon.py · loi_dan/   khuôn JSON + lời dặn hệ thống
                    │    ├─ kho.py     bom.db: lần chạy, dòng, bài học (chờ duyệt / nạp sẵn)
                    │    ├─ hoc.py     học từ Excel kết quả đã sửa tay → bài ghi_nho chờ duyệt
                    │    └─ xuat.py    Excel hai sheet BOM + Tóm tắt
                    ├─ dat_hang/       khung Đặt hàng (chỉ tại máy):
                    │    ├─ tinh.py    tách dòng dán, gộp trùng, khớp mã + gợi ý, đèn, tháng bán/plan
                    │    ├─ xuat.py    ghi TRÌNH CHIẾU / TRÌNH KÝ từ mẫu (chèn/xoá dòng, công thức) + check_ERP
                    │    ├─ kho.py     dat_hang.db: lần xuất, dòng, "đặt lần trước"
                    │    └─ mau/       hai mẫu phiếu đã làm sạch
                    ├─ pl.py           khung P&L (chỉ tại máy): đọc số, khớp mã, giá vốn, tổng/VAT/profit,
                    │                  ghi PL_YYMMDD.xlsx bằng công thức; không lưu gì
                    ├─ history.py      lịch sử clone, lịch sử một SKU
                    ├─ export.py       dựng .xlsx vào outputs/, mở Explorer
                    ├─ ui_settings.py  setting ui.* và kiểm tra hợp lệ
                    └─ db.py           schema, migrate + sao lưu .bak, normalize_model

frontend/src/
  main.tsx → app/App.tsx → app/AppShell.tsx   thanh trên, ô tìm kiếm, phím tắt
    app/store.tsx        state dùng chung: nền, meta, facets, overview, clone, toast
    cockpit/             Drum (trống xoay 3D) · SizeDial (chỉnh hình học) · geometry.ts
    features/overview    bento, biểu đồ Trạng thái tồn kho
    features/search      Kết quả, Tra nhiều mã, card chi tiết, hộp Xuất
    features/stock       khung Tồn kho
    features/todo        khung Việc: danh sách, card trống, card nhật ký, gắn mã
    features/bom         khung BOM: đầu vào, tiến độ, kết quả, bài học, lịch sử
    features/dathang     khung Đặt hàng: bảng nhập Model · SL, bảng review, gợi ý, Xuất, lịch sử
    features/pl          khung P&L: bảng nhập Model · SL · Giá, bảng kết quả + tổng, Xuất
    features/history     khung Lịch sử
    features/issues      lớp nổi Thiếu Giá List / Trùng mã
    components/          List, FilterBar, Backdrop, Toasts, TailscaleSwitch, Boundary, CopyBtn, Bits (Pill, BrandTag, Spinner),
                         BangNhap (bảng nhập nhiều cột dùng chung của Đặt hàng và P&L)
    services/            api · types · format · brands · storage · clipboard · runStatus · useNarrow · useBackClose
    styles/              tokens.css (hai nền, hình học) · global · fonts
```

### Muốn sửa gì thì mở đâu

| Việc | File |
|---|---|
| Thêm/đổi tên cột Excel, cột theo dõi, nhóm cột | `app/columns.py` (+ bước migrate trong `app/db.py` nếu thêm cột lõi) |
| Đổi cách clone, sự kiện, tồn kho | `app/clone.py` |
| Thêm endpoint | hàm trong `app/api.py` + một dòng `ROUTES` + hàm gọi trong `frontend/src/services/api.ts` |
| Đổi cấu trúc DB | `app/db.py`: tăng `SCHEMA_VERSION`, thêm bước migrate (tự sao lưu `.bak`) |
| Giao diện một khung | `frontend/src/features/<khung>/`, rồi `npm run build` ra `web/` |
| Ngưỡng nhắc việc (sắp hạn 3 ngày, lâu không đụng 14 ngày), luật chia nhóm | `app/todo.py`: `SAP_HAN`, `LAU_KHONG_DUNG`, `classify()` |
| Màu, hình học mặc định | `frontend/src/styles/tokens.css` |
| Luật khớp mã BOM (loại thiết bị, chọn dòng cắt, phụ kiện) | `app/bom/khop.py`; luật-dữ-liệu (đồng nghĩa, mặc định, giải mã) là bài học nạp sẵn trong `app/bom/kho.py` |
| Lời dặn / khuôn JSON gửi Claude | `app/bom/loi_dan/*.md`, `app/bom/khuon.py` |
| Model / effort Claude nhận | `app/bom/claude.py`: `MODELS`, `EFFORT_HOP_LE` |
| Cách tính đèn Đủ / Thiếu, tháng bán, gợi ý mã (Đặt hàng) | `app/dat_hang/tinh.py` |
| Mẫu phiếu đề nghị mua hàng | thay file trong `app/dat_hang/mau/` bằng `scripts/lam_sach_mau_dat_hang.py`; cột ghi gì: `app/dat_hang/xuat.py` |
| Thuế suất VAT, cách tính P&L, bố cục file P&L | `app/pl.py`: `VAT`, `tinh()`, `ghi_excel()` |
| Bảng nhập dán từ Excel (ghép cột, dòng trống cuối) | `frontend/src/components/BangNhap.tsx` |

---

## Cài một lần

```
pip install -r requirements.txt
```

Đã cài từ trước thì chạy lại đúng lệnh này: có hai gói mới, `pystray` và
`Pillow`, cho icon ở khay hệ thống.

Cần WebView2 Runtime — Windows 10/11 có sẵn; thiếu thì app hiện link tải.

Muốn có lối tắt trên Desktop: chuột phải `ProductPlanner.pyw` → **Gửi tới** →
**Desktop (tạo lối tắt)**.

---

## Dùng hằng ngày

Double-click **ProductPlanner.pyw**. App mở trong cửa sổ riêng, không dùng
Chrome hay Edge.

**Bấm X là thu về khay hệ thống, không phải tắt.** Server và Tailscale chạy
tiếp, giao diện giữ nguyên (từ khoá, bộ lọc, khung đang mở) — điện thoại vẫn
vào được qua link Tailscale. Bấm icon ở khay, hoặc double-click
`ProductPlanner.pyw` lần nữa, để mở lại đúng chỗ đang dừng. **Muốn tắt thật:
chuột phải icon → Thoát hẳn.** Windows tắt máy hay đăng xuất thì app tắt theo,
không chặn.

Thiếu `pystray`/`Pillow`, hoặc icon không lên được, thì không có khay và bấm X
là tắt hẳn như trước: app không bao giờ ẩn mà không có icon để mở lại. Cửa sổ
ẩn vẫn giữ WebView2 trong RAM (khoảng 150–300MB) — đổi lại là mở lên y nguyên.

Đang mở (kể cả đang ở khay) mà double-click lần nữa thì cửa sổ đang có được
đưa lên trước, không có cửa sổ thứ hai.

Nếu cần xem lỗi, chạy bản có console: `python chay.py` — cùng cửa sổ đó, thêm
console và DevTools (F12).

Clone bằng nút **Clone** ở cuối hàng tiêu đề trên cùng. Nó gọi đúng hàm
mà `clone_daily.py` gọi. **App không tự clone** — clone tự động là việc của
Task Scheduler chạy `clone_daily.py` (xem [Clone bằng script](#clone-bằng-script)).
Máy hiện tại đang có lịch đó: 8h, 10h, 12h, 14h, 16h mỗi ngày.

### Hai đường clone ghi nhật ký ở hai chỗ khác nhau

Chỗ dễ nhầm nhất của tool. Đọc kỹ một lần rồi khỏi mất buổi chiều:

| Chạy bằng | Vào bảng `sync_runs` (khung Lịch sử) | Vào `data/clone.log` |
|---|---|---|
| Nút **Clone** | có | **không** |
| `scripts/clone_daily.py` | có | có |

`clone.log` chỉ do `clone_daily.py` ghi — `app/db.py` định nghĩa `LOG_PATH`,
nhưng `api.clone_now()` không hề đụng tới nó. Nên nếu bạn chỉ bấm nút,
`clone.log` đứng yên ở lần cuối chạy script, **và điều đó không có nghĩa là
không ai clone.**

Nguồn sự thật về mọi lần chạy — bấm nút lẫn chạy script, thành công lẫn thất
bại — là bảng `sync_runs`. Xem ở khung **Lịch sử**.

### Khay hệ thống — thử lần đầu

Phần này không test tự động được (cần cửa sổ WinForms thật). Sau `pip install -r
requirements.txt`, chạy `python chay.py` rồi thử lần lượt:

1. Bấm **X** → cửa sổ biến mất, icon hiện ở khay, `http://127.0.0.1:8760` vẫn
   trả trang, điện thoại vẫn vào được link Tailscale.
2. Bấm icon (hoặc chuột phải → **Mở Product Planner**) → cửa sổ hiện lại y
   nguyên: cùng từ khoá, bộ lọc, khung đang mở, cùng vị trí và kích thước.
3. Ẩn lại, double-click `ProductPlanner.pyw` → cửa sổ cũ hiện lên, không có
   cửa sổ thứ hai.
4. Chuột phải icon → **Thoát hẳn** → icon mất, link Tailscale chết.
5. Để app ở khay rồi tắt máy → Windows không báo "đang ngăn tắt máy".
6. Khởi động lại Explorer khi app ở khay → icon quay lại.

**Hiện trạng:** đã kiểm đạt cả 6 bước ngày 30/09/2026 trên Windows, Python
3.14, pywebview 6.2.1.

Bước 1 mà app tắt hẳn (icon biến mất theo) dù đã có icon: việc huỷ đóng phụ
thuộc bản pywebview đang cài (cần ≥ 6.2). Ghi lại kết quả `pip show pywebview`
trước khi sửa.

**Lưu ý pywebview 6.2.1:** `window.on_top` gán `TopMost` ngay trên luồng gọi,
không chuyển về luồng giao diện ([pywebview#1823](https://github.com/r0x0r/pywebview/issues/1823)).
Gọi nó từ luồng khác lúc cửa sổ vừa hiện lại là treo (Not Responding). Mọi
thao tác lên cửa sổ từ ngoài luồng giao diện phải đi qua
`desktop._tren_luong_giao_dien`; callback của khay luôn chạy trên luồng riêng.
Nâng pywebview thì đọc lại `winforms.py` của bản mới và chạy lại checklist trên.
Chi tiết ba lỗi đã gặp khi làm tính năng này: `docs/bugs/2026-09-30-thu-ve-khay.md`.

---

## Clone bằng script

Ngoài nút **Clone**, có một script chạy được từ dòng lệnh:

```
python scripts/clone_daily.py
```

Không tham số. Nó đọc đường dẫn Excel từ `settings` trong DB, chạy một lần
clone, ghi kết quả vào `data/clone.log` rồi thoát. Chạy từ thư mục nào cũng
được — script tự xác định đường dẫn gốc. Nhật ký tự cắt bớt khi vượt 512KB.

**Mã thoát:**

| Mã | Nghĩa |
|---|---|
| `0` | Clone xong, hoặc file không đổi nên bỏ qua |
| `1` | Cấu trúc cột đã đổi — không ghi gì, cần xem lại |
| `2` | Lỗi: không tìm thấy file, chưa cấu hình đường dẫn, hoặc đọc hỏng |

**Chạy tự động bằng Task Scheduler.** Repo không tự tạo lịch; lịch nằm trong
Windows Task Scheduler (script viết để chạy bằng `pythonw.exe`, không bật cửa sổ). Hiện
trạng máy này, theo khung Lịch sử: lần chạy nguồn `scheduled` đều đặn lúc 8h,
10h, 12h, 14h, 16h mỗi ngày từ 27/08/2026. Clone tự động ghi vào cả
`sync_runs` lẫn `data/clone.log`; file Excel không đổi thì là `SKIPPED`.

---

## Một màn hình, tám khung

Không có điều hướng. Tám khung nằm trên một vòng cung ôm quanh bạn, như ngồi
giữa một dàn ba màn hình. Khung nào cũng ở cùng một khoảng cách tới mắt.

```
  TỔNG QUAN  ·  Kết quả  ·  Lịch sử  ·  Tồn kho  ·  Việc  ·  BOM  ·  Đặt hàng  ·  P&L
                   (4)                    (37)       (2)
```

**BOM, Đặt hàng và P&L chỉ có trên máy tính.** Màn hẹp (≤ 700px — điện thoại qua
Tailscale, hoặc cửa sổ kéo hẹp) không có ba khung này: trống còn năm mặt, tab
đáy năm nút. Đang ở một trong ba mà cửa sổ hẹp lại thì trống về Tổng quan.

**Số mặt không chép cứng trong code.** Vị trí của một mặt là thứ tự của nó
trong danh sách mặt; khung thứ năm (Việc), thứ sáu (BOM), thứ bảy (Đặt hàng) và
thứ tám (P&L) được thêm đúng bằng một phần tử, không sửa gì trong logic xoay của `Drum.tsx`.

Luật duy nhất phụ thuộc số mặt là **độ mờ của mặt xa**: từ năm mặt trở lên
(`FADE_FROM = 5`), mặt cách mặt đang mở từ ba nấc (`FAR_DIST = 3`) mờ hẳn — ở
Tổng quan là Tồn kho và Việc. Dãy bốn mặt thì không mờ mặt nào: mặt xa nhất
cách đúng ba nấc, mờ nó là mất một khung chứ không phải bớt nhiễu.

**Ô tìm kiếm nằm ngoài trống**, cố định trên cùng, dùng được ở mọi vị trí xoay.

**Khung tiêu đề panel xếp hai hàng.** Hàng trên là tiêu đề, số đếm, dòng phụ,
rồi điều khiển phụ đẩy sát mép phải. Hàng dưới là **đúng sáu ô lọc, chia đều
hết bề ngang** — hãng · nhóm · series · trạng thái · ô trống · sắp xếp, mỗi
khung một bộ với state riêng.

```
Kết quả:   Kết quả 179  khớp "TGM1N"                     [Xuất 2] [Xoá]
           [ Hãng ][ Nhóm ][ Series ][Trạng thái][Ô trống][ Sắp ]

Tồn kho:   Tồn kho 571  571 SKU có hàng… [Có tổng tồn ✕] [Lọc theo model…]
           [ Hãng ][ Nhóm ][ Series ][Trạng thái][Ô trống][ Sắp ]
```

**Tiêu đề KHÔNG chung lưới với ô lọc.** Bản trước để chung: tiêu đề chiếm hai
cột nên các ô lọc bị cắt thành hai hàng lệch, và ở mọi bề rộng từ 710px trở
lên bố cục trông lệch. Tách ra thì hàng lọc có trọn một cột cho mỗi ô.

Ô lọc **không có bề ngang riêng** — lưới cấp cho chúng. Bản flex-wrap trước đó
để chúng co theo nội dung, nên "Mọi hãng" hẹp còn "Ô trống: bỏ qua" rộng.

Panel hẹp thì **bớt cột chứ không bóp ô**: dưới 700px còn ba cột, dưới 480px
còn hai. Đo theo bề rộng PANEL chứ không phải cửa sổ, vì panel bung full-bleed
và panel trong trống 3D rộng khác hẳn nhau.

Sáu ô chia hết cho cả ba lẫn hai, nên ở hai breakpoint hẹp không còn hàng dở:

```
3 cột:   [   Hãng   ][   Nhóm   ][  Series  ]
         [Trạng thái][ Ô trống  ][   Sắp    ]
```

Luật cũ vẫn giữ cho ngày số ô đổi lần nữa: **ô cuối của một hàng dở vẫn đúng
một cột**, chỗ trống để nguyên. Cho ô cuối kéo tới mép thì lưới kín, nhưng đổi
lại là một ô rộng gấp đôi những ô kia — hết "chia đều", và mắt đọc ra ngay ô
đó to bất thường.

**Ô Trạng thái** lọc theo cột `Trạng thái` của Excel (NGỦ, TỒN CHẾT, DƯ…),
danh sách lấy từ dữ liệu thật kèm số SKU. Ô "Ô trống" có thêm lựa chọn
`Ô trống: Trạng thái`. Đặt bộ lọc ở Kết quả không đụng tới Tồn kho và
ngược lại. Năm ô lọc giống nhau ở hai khung vì chúng lọc trên cùng bảng
`products` qua cùng một hàm; chỉ ô sắp xếp là khác — Kết quả sắp theo giá,
Tồn kho sắp theo lượng tồn.

Đánh đổi: từ Tổng quan không đặt được bộ lọc nữa, phải xoay sang khung tương
ứng trước. Bù lại, gõ vào ô tìm kiếm thì trống tự xoay sang Kết quả nên đường
đi thường ngày không dài thêm.

### Xoay

Bấm một khung bên cạnh, bấm nút dưới đáy, hoặc phím `←` `→`.

Nhưng phần lớn thời gian bạn không cần xoay: **trống tự xoay theo việc bạn
làm**. Bắt đầu gõ thì sang Kết quả, xoá hết từ khoá thì về Tổng quan, bấm một
thẻ cảnh báo ở Tổng quan thì lớp nổi bật ra ngay tại chỗ.

### Bung ra full-bleed

Nút trong thanh đáy mang **ba nghĩa**, phân biệt bằng khung đang mở:

| Đang | Bấm nút | Kết quả |
|---|---|---|
| Khung khác đang mở | X | xoay tới X, vẫn ở trống 3D |
| X đang mở | X | **bung X ra lấp kín màn hình** |
| X đang bung | X | thu về trống 3D |

Nút của khung đang bung có thêm viền trong, để một nút bấm ra hai kết quả
không thành một trò đoán.

**Bung là một chế độ, không phải trạng thái của riêng một mặt.** Đang bung mà
đổi khung thì trống vẫn xoay như thường rồi khung mới bung ra ở đúng chỗ khung
cũ vừa rời đi — kể cả khi trống tự xoay vì bạn bắt đầu gõ tìm kiếm. Nếu bung
theo từng mặt thì mỗi lần gõ bạn lại rơi về trống 3D và phải bấm thêm một cú.

Lúc bung, các mặt kia mang `inert`: không nhận chuột, và trình đọc màn hình
cũng không lạc vào một panel không ai nhìn thấy.

Trống xoay **vẫn là cơ chế chuyển khung** — bung chỉ đổi khuôn, không thay nó.
Chuyển giữa hai chế độ là một nhịp mờ dần 0,28 giây, cố tình **không** co giãn
khung: panel chứa danh sách cuộn, đổi bề rộng từng frame là reflow từng frame.

Khung ngoài cùng nằm ngoài khung hình lúc nghỉ. Đó là bản chất của trống xoay:
các mặt không thể cùng nằm trong một khung hình mà vẫn giữ mặt giữa ở đúng tỉ
lệ 1:1. Thanh dưới đáy luôn liệt kê đủ các khung kèm số đếm nên không có gì bị
giấu.

Đứng ở Tổng quan thì không còn mặt nào bên trái. Đó là hình dạng đúng của một
dãy mặt, không phải lỗi.

### Tổng quan

Mở tool lên là ở đây. Một lưới bento, ô to nhỏ theo độ quan trọng:

```
┌───────────────────────┬───────────┬───────────┐
│ TỔNG GIÁ TRỊ TỒN KHO  │ ● Tengen  │ ● Megmeet │
│                       │ 1.270 mã  │ 76 mã     │
│ 12,04 tỷ              │ 7,72 tỷ   │ 2,50 tỷ   │
│ 571 SKU · 165.864 sp  ├───────────┼───────────┤
│                       │ ● Shizuma │ ● HaoPhg  │
│                       │ 247 mã    │ 5 mã      │
│                       │ 1,82 tỷ   │ —         │
├───────────────────────┴───────────┴───────────┤
│ 3  Việc                                       │
│    1 quá hạn · 2 đến hạn · 5 lâu không đụng   │
├─────────────────────────────┬─────────────────┤
│ 124  Chưa có Giá List       │ 8  Trùng mã     │
├─────────────────────────────┴─────────────────┤
│ TRẠNG THÁI TỒN KHO          587 SKU · 11,92 tỷ│
│ [▦ DƯ ▦▦▦▦▦▦▦│☠ TỒN CHẾT ▦▦│⌛ CHẬM ▦│▏│]      │
│ ▦ DƯ        143 SKU  5,40 tỷ  45% ━━━━━━      │
│ ☠ TỒN CHẾT  287 SKU  3,55 tỷ  30% ━━━━        │
│ …                                             │
│ 🛒 ĐẶT NGAY   9 SKU  0         0% ▏            │
│ Ẩn NGỦ · 4 SKU                                │
├───────────────────────────────────────────────┤
│ ● Clone 10:00 · 2.419 dòng · 15 sự kiện       │
└───────────────────────────────────────────────┘
```

**Thẻ hãng tự chảy theo lưới.** Bản trước xếp bốn thẻ thành vòng cung bằng bốn
góc xoay chép cứng vào `nth-child`; hãng thứ năm xuất hiện trong Excel là thẻ
thứ năm không có góc, nằm thẳng giữa bốn thẻ nghiêng, và không có gì báo. Lưới
thì hãng thứ năm xuống hàng dưới, xong.

Hai thẻ cảnh báo (Giá List, Trùng mã) bấm ra **lớp nổi**, không xoay trống.

Ô **Việc** có hàng riêng, số to là **cần xử lý** (quá hạn + đến hạn), dòng dưới
là ba con số quá hạn · đến hạn · lâu không đụng. Bấm thì trống xoay sang khung
Việc và đặt lọc Nhắc về **Cần xử lý**; hết việc cần xử lý thì sang **Lâu không
đụng**; cả hai đều 0 thì mở với bộ lọc mặc định. Ô ẩn khi `todo.db` không mở
được — Tổng quan không hỏng theo.

#### Biểu đồ Trạng thái tồn kho

Tiền trong kho đang nằm ở trạng thái nào — theo cột `Trạng thái` của Excel.
**Thanh trên là tổng hợp** (một thanh 100%, chia theo giá trị tồn), **bảng dưới
là chi tiết**: mỗi trạng thái một dòng với số SKU, giá trị, % và một thanh ngắn.

- **Đếm mọi SKU có ô Tổng tồn kho — kể cả 0. Trống khác 0.** Ô Tổng trống là
  "không biết", không đếm. Tồn 0 là "đã biết là hết", vẫn đếm với giá trị 0 —
  nên ĐẶT NGAY (hết hàng, cần nhập) hiện trên biểu đồ với 0 đồng.
- **Chỉ ẩn NGỦ** — gần như toàn tồn 0 và đông hơn mọi trạng thái khác cộng
  lại. Nó không lặng lẽ biến mất: dưới biểu đồ ghi `Ẩn NGỦ · N SKU` (kèm giá
  trị nếu có). Dữ liệu từ server vẫn đủ mọi trạng thái; ẩn là quyết định của
  giao diện (`AN` trong `statusChart.ts`).
- **Sắp theo giá trị tồn giảm dần**, không theo một thứ tự chép cứng: Excel đổi
  hay thêm trạng thái thì biểu đồ tự theo.
- Tổng ở góc phải tính trên các dòng đang hiện. Cộng thêm phần NGỦ đã ẩn thì
  **bằng đúng ô Tổng giá trị tồn kho** — cùng công thức. Có test canh.
- **Màu theo nghĩa, luôn kèm icon và chữ.** Năm tông, gom theo việc cần làm:

  | Trạng thái | Icon | Màu | Nghĩa |
  |---|---|---|---|
  | ỔN | dấu tích | xanh ngọc | không cần làm gì |
  | CHẬM | đồng hồ cát | vàng hổ phách | tiền đang nằm lâu |
  | DƯ | chồng hàng | vàng hổ phách | tiền đang nằm lâu |
  | TỒN CHẾT | đầu lâu | đỏ | tiền kẹt hẳn |
  | SẮP HẾT | pin yếu | xanh dương | cần nhập hàng |
  | ĐẶT NGAY | giỏ hàng | xanh dương | cần nhập hàng |
  | NGỦ · DỰ ÁN · trạng thái lạ | mặt trăng · cặp · dấu hỏi | xám | trung tính |
  | chưa có trạng thái | gạch ngang | xám | trung tính |

  Màu chỉ nằm ở đoạn thanh, thanh ngắn và icon — chữ và số giữ mực thường. Bốn
  tông màu đã chạy qua bộ kiểm bảng màu (tách được với cả ba dạng mù màu, đủ
  tương phản với nền) cho **từng** bản nền sáng/tối, nên mỗi bản có bộ mã màu
  riêng (`--st-*` trong `tokens.css`). Rê chuột vào một dòng thì các đoạn khác
  lùi mờ lại. Icon có **quầng sáng cùng màu trạng thái**, sáng mạnh lên khi rê
  chuột; quầng chỉ đặt trên chính icon, không trên cả dòng, để chữ không nhoè
  trong trống xoay 3D.

  So tên không phân biệt hoa thường và khoảng trắng thừa. Trong thanh tổng hợp,
  icon chỉ hiện ở đoạn chiếm từ 6% trở lên; bảng chi tiết luôn có icon.
- **Bấm một dòng (hoặc một đoạn)** thì trống xoay sang **Tồn kho**, xoá từ khoá
  và mọi bộ lọc cũ ở đó, rồi lọc theo đúng trạng thái đó **và có ô Tổng tồn
  kho** (kể cả 0) — số dòng hiện ra bằng số SKU trên dòng vừa bấm. Điều kiện
  này không có ô chọn riêng nên hiện thành chip **`Có tổng tồn ✕`** cạnh tiêu
  đề; bấm là bỏ.
  Không có bộ lọc nào ẩn mà bạn không thấy.

### Thiếu Giá List

Lớp nổi bật ra khi bấm thẻ cảnh báo trong Tổng quan — không còn là khung riêng
của trống. Đóng bằng ✕, `Esc`, hoặc bấm ra nền.

Danh sách SKU chưa có giá, kèm một dòng nói con số đó dồn vào đâu:
*118 trong số 124 là Shizuma, gần một nửa hãng này.*

**Chỉ đếm ô trống thật sự.** SKU có giá bằng 0 không tính vào đây — đó là ô đã
điền, khác hẳn ô chưa ai đụng tới.

### Trùng mã

Lớp nổi, mở giống mục trên.

Những dòng Excel bị clone bỏ qua vì trùng mã, kèm số dòng để bạn mở Excel sửa
được ngay.

Con số này **không lấy từ cơ sở dữ liệu**. Trong DB không bao giờ có dòng trùng
nào vì clone đã loại chúng ngay lúc ghi. Nó lấy từ cảnh báo của lần clone gần
nhất, và nó đếm số **dòng Excel** bị bỏ qua.

### Kết quả

Danh sách gọn: mã + tên · **thông số** (cột giữa) · Giá List. Bấm một dòng mở card chi tiết.

Cột **Thông số** lấy cột `Thông số` của mã, nối các cặp bằng " · ", bỏ phần
"Tiêu chuẩn", tối đa hai dòng (rê chuột xem đủ). Màn hẹp (điện thoại) ẩn cột này.

**Số hiển thị theo đúng Master Data:** phẩy ngăn hàng nghìn, chấm cho phần lẻ —
`3,163,000` · `88.2` (áp cho cả app).

**Dấu câu trong từ khoá là dấu cách.** Tìm `1000A(small volumn)` và
`1000A (small volumn)` ra cùng một kết quả; `BH(SDH)-0.66` cũng vậy. Copy
nguyên tên mã từ catalogue dán vào ô tìm kiếm là ra.

Lý do phải nói ra: index dùng tokenizer cắt chuỗi ở mọi ký tự không phải chữ
hay số, nên `TGM1N-1250M/3300 1000A(small volumn)` nằm trong đó thành sáu
mảnh rời. Ô tìm kiếm cắt ở đúng những chỗ ấy. Bản trước XOÁ dấu ngoặc thay vì
cắt, làm `1000A(small` dính thành `1000Asmall` — một từ không tồn tại ở đâu
cả, nên dán nguyên mã vào là không ra gì trong khi thêm một dấu cách lại ra.

Sắp xếp: ô chọn "Sắp" trong hàng lọc, hoặc **bấm tiêu đề Mã / Giá List** trên
đầu danh sách — lần đầu tăng dần, bấm lại đảo chiều, mũi tên ▲/▼ chỉ cột đang
sắp. Hai chỗ dùng chung một trạng thái nên luôn khớp nhau. **Ô trống luôn xuống cuối ở cả hai chiều:** sắp
FOB tăng dần là thấy ngay SKU rẻ nhất, 124 dòng chưa có giá nằm ở đuôi.

### Tra nhiều mã

Nút bên phải ô tìm kiếm đổi sang chế độ dán danh sách. Ô tìm kiếm nở thành một
vùng nhiều dòng; dán vào đó danh sách mã từ một yêu cầu báo giá, `Ctrl + Enter`
để tra.

Tách theo xuống dòng, dấu phẩy, chấm phẩy và tab — dán từ Excel hay từ email
đều được. **Không tách theo khoảng trắng**, vì mã thật có khoảng trắng bên trong
(`BH(SDH)-0.66 100 1000/5 Class 0.5`).

**SKU đã rời khỏi Excel coi như không tìm thấy** — file xuất ghi `N/A`. Giá
của nó là giá cũ; trả nó về như hàng bình thường là để một báo giá gửi đi mang
giá của mặt hàng đã bỏ.

**Mã không tìm thấy nằm ĐÚNG CHỖ BẠN DÁN**, là những dòng bình thường với các
cột còn lại ghi "không tìm thấy". Đầu panel có một dòng tóm tắt bấm được để
nhảy xuống mã không tìm thấy đầu tiên.

Trước đây chúng là một khối riêng — lúc đầu đứng đầu bảng, sau dồn xuống cuối.
Cả hai đều sai một chỗ: panel này là **bản xem trước của file sắp xuất**, mà
file xuất giữ nguyên thứ tự dán. Dán 50 mã thì dòng thứ 7 trong file phải là mã
thứ 7 bạn dán, kể cả khi nó không tìm thấy — có thế mới dò ngược lại được.

Mã lặp trong chính danh sách được báo riêng và chỉ tra một lần. Tối đa 500 mã
một lượt; dài hơn thế gần như chắc chắn là dán nhầm cả cột Excel.

Chấp nhận sai hoa thường và thừa khoảng trắng: đối chiếu bằng `model_norm`, cùng
khoá mà clone dùng.

### Xuất ra file

Nút **Xuất** ở khung Kết quả, cả hai chế độ (không có trên điện thoại). Ghi `.xlsx` vào `outputs/`, tên
`ketqua-260904.xlsx` — xuất lần thứ hai trong ngày thì thành `-2`, `-3`. Không
hỏi tên, không bao giờ ghi đè.

#### Chọn cột

Bấm **Xuất** chỉ MỞ một bảng chọn, chưa chạy gì. Bảng có **một ô cho mỗi cột**,
xếp dưới mười một tiêu đề nhóm — cùng các nhóm của card chi tiết:

```
ĐỊNH DANH 3/5 ─────────────────────────
 (Hãng)  (Nhóm sản phẩm)  (Series)  Sản phẩm  (Model · luôn có)
MÔ TẢ 0/3 ─────────────────────────────
 Mô tả  Thông số  Ghi chú
TỒN KHO 0/3 ───────────────────────────
 Miền Bắc  Miền Nam  Tổng tồn kho
DOANH SỐ 0/13 ─────────────────────────
 SO T1 … SO T12  SO cả năm
TÌNH TRẠNG BÁN 0/3 ────────────────────
 Tần suất  Số tháng bán hàng  Trạng thái
…
```

**Model luôn bật và không tắt được** — ô của nó khoá, gắn nhãn "luôn có". Mọi
cột khác mặc định tắt; bấm ô nào thì ô đó sáng lên. **Bấm tiêu đề nhóm là bật
cả nhóm** — nhóm đã bật đủ thì bấm lần nữa là tắt hết (Model vẫn ở lại). Con số
cạnh tiêu đề đếm số cột đang bật trong nhóm đó.

**Ô tìm kiếm** ở đầu bảng lọc theo tên cột, **bỏ dấu vẫn tìm ra**: gõ
`gia list` ra `Giá List`. Nhóm không còn cột nào khớp thì biến mất hẳn thay vì
để lại một tiêu đề rỗng. Lọc chỉ đổi thứ đang HIỆN, không đụng tới những cột
đã bật ngoài bộ lọc.

Nút Xuất đếm tổng số cột và luôn bấm được — ít nhất Model đã ở đó, nên không
còn đường nào ra một file rỗng cột.

**Nút Chọn tất cả** đứng ngay cạnh nút Xuất. Chưa chọn cột nào (chỉ có Model) thì
bấm là bật mọi cột; đang có cột nào được chọn — đủ hết hay chỉ vài cột — thì nút
đổi thành **Bỏ chọn tất cả** và bấm là bỏ hết các cột đó (Model vẫn ở lại). "Tất
cả" là mọi cột trong bảng, không theo ô tìm kiếm.

**Model là cột ĐẦU TIÊN của file**, rồi tới các cột khác theo **thứ tự khai báo
trong `GROUPS`**, không theo thứ tự bấm: hai lần xuất cùng một bộ cột phải ra
hai file giống hệt nhau. Model đứng đầu kể cả khi trong `GROUPS` nó nằm cuối
nhóm Định danh, vì nó là cột bạn dò theo.

Lựa chọn được **nhớ cho lần sau**, lưu trong `settings` cùng chỗ với setting
giao diện. Nó chỉ ghi lúc bạn bấm Xuất, không phải mỗi cú bấm ô.

**Vì sao Model không tắt được:** với một mã không tìm thấy thì Model là ô DUY
NHẤT mang dữ liệu — tắt đi thì dòng ấy ra toàn `N/A` và không còn gì nói cho
bạn biết mã nào đã sai. Trước đây bảng chọn chỉ cảnh báo; giờ chặn hẳn, vì một
cảnh báo bỏ qua được vẫn ra đúng cái file vô dụng đó. Ô Model ghi nguyên văn
chuỗi bạn dán, không phải chuỗi đã chuẩn hoá.

**Chưa tick dòng nào thì xuất TOÀN BỘ kết quả khớp**, không phải 60 dòng đang
hiện. Tìm `TGM` ra 400 kết quả mà mới tải 60 — xuất 60 rồi gọi nó là "kết quả"
là một cái bẫy im lặng: file trông đúng, không báo lỗi, và thiếu 340 dòng. Tick
vài dòng thì chỉ xuất đúng những dòng đó.

Đổi từ khoá hay bộ lọc là **tick bị xoá sạch**. Giữ lại tick của một tập kết
quả cũ sẽ tạo ra file chứa những dòng bạn không còn nhìn thấy.

**Ô trống và `N/A` là hai thứ khác nhau:**

| Trong file | Nghĩa | Việc phải làm |
|---|---|---|
| ô trống | Có mặt hàng, chưa ai điền | Đi hỏi giá |
| `N/A` | Không có mặt hàng này | Kiểm lại mã |

Cột số ghi bằng **kiểu số** với định dạng `#,##0`, nên cộng và sắp xếp được
ngay. Kiểu ô quyết định theo `kind` của từng cột trong `columns.py`, không theo
vị trí — thêm nhóm mới không phải sửa gì ở đây. Model ghi bằng kiểu chuỗi
tường minh — đó là lý do chọn `.xlsx` chứ không phải
CSV, vì Excel đọc CSV sẽ tự biến `1-4T0.75` thành ngày tháng.

Xuất xong, bấm **Mở thư mục** là Explorer mở ra với file đã chọn sẵn. Mở thư
mục hỏng **không** làm việc xuất thành hỏng — file đã nằm trên đĩa rồi.

Dòng lệnh gửi cho explorer.exe phải là **chuỗi thô**, không phải list:

```
explorer /select,"C:\...\productplanner\outputs\ketqua-260905.xlsx"
```

Ngoặc kép bọc đường dẫn, `/select,` nằm ngoài. Truyền list cho `Popen` thì
Python ghép lại bằng `list2cmdline`, hàm đó thấy khoảng trắng trong đường dẫn
nên bọc cả cụm `/select,C:\...` vào một cặp ngoặc — explorer đọc không ra
đường dẫn nào và im lặng mở Documents. Không lỗi, không cảnh báo, chỉ là sai
thư mục. Bản đầu hỏng đúng như vậy; giờ có test canh cách ghép chuỗi.

`outputs/` không vào git. Xoá cả thư mục cũng không mất gì: tra lại và bấm Xuất.

### Card chi tiết

Nổi đè lên tất cả. Mặc định chỉ bốn thứ: hãng · series, mã, tên, **Giá List**.

Phần còn lại thu gọn sau nút **Mở rộng** ở góc phải phía dưới. Mở ra thì có giá
nhập, giá bán theo kênh, đóng gói và lịch sử của riêng SKU đó (thêm/xoá, bảy
cột theo dõi). Ô trống được ẩn.

**Icon copy** cạnh mọi mục (hãng, series, mã, tên, Giá List và từng trường bên
dưới): hiện khi rê chuột vào dòng, bấm là chép đúng chữ đang hiện — số giữ dấu
phẩy ngăn hàng nghìn (`3,163,000`, `88.2`); bấm xong icon đổi thành ✓.

Ba cách đóng: nút ✕, phím `Esc`, bấm ra nền.

Ngay dưới Giá List (cả khi card đang thu gọn) là khối **Việc liên quan**: các
việc chưa Xong gắn mã này — bấm một dòng mở card nhật ký ngay trên card SKU
(`Esc` đóng card nhật ký trước, rồi mới tới card SKU) — và nút **Thêm việc cho
mã này**: card SKU đóng, trống xoay sang Việc, card trống đã gắn sẵn mã, focus ở
ô tên. Khối ẩn khi `todo.db` không mở được.

### Lịch sử clone

Mọi lần chạy, mới nhất trước. Bấm một dòng để xem sự kiện của lần đó. Có bốn
loại:

| Sự kiện | Nghĩa |
|---|---|
| **Thêm** | Model mới xuất hiện trong Excel, hoặc quay lại sau khi đã rời |
| **Xoá** | Model không còn trong Excel (vẫn giữ trong DB, ẩn khỏi tra cứu) |
| **Đổi giá trị** | Một trong bảy cột theo dõi đổi: FOB, Chi phí nhập khẩu, bốn cột % chi phí bán hàng, Hệ số giá list |
| **Tham số** | Một ô ở dòng 2 đổi: tỷ giá hoặc các mức % chiết khấu |

**Chỉ bảy cột đó được ghi lịch sử.** Mọi cột khác vẫn được clone vào DB đầy
đủ, nhưng đổi thì không ghi. Lý do: 16 cột lợi nhuận phân quyền và các cột
giá VND là công thức — đổi một tham số là 2.400 dòng × 16 cột "thay đổi", và
bảng log cũ đã phình tới 130 MB toàn nhiễu như thế. Danh sách theo dõi nằm ở
`TRACKED_KEYS` trong `app/columns.py`.

Trống → có giá trị và ngược lại đều là một thay đổi. Model mới không kèm giá
trị từng ô — giá trị hiện tại nằm ở card chi tiết.

Lịch sử giữ vô hạn. Một đợt cập nhật giá toàn hãng ~2.400 dòng (~200 KB),
clone hằng ngày vài chục dòng.

Dòng lịch sử hiện thêm `· N tồn kho` khi lần chạy có thay đổi tồn kho; những
thay đổi đó không nằm trong bốn loại sự kiện ở trên — xem mục Tồn kho.

---

## Truy cập từ xa (Tailscale)

Công tắc **Từ xa** trên thanh trên cùng, cạnh nút đổi nền. Nó vừa là nút, vừa
là đèn báo: trạng thái lấy từ Tailscale thật — dò mỗi 15 giây và mỗi lần cửa
sổ được focus — nên tắt Tailscale ở khay thì công tắc cũng tắt theo.

| Thao tác | Tool chạy ngầm (không hiện cửa sổ đen) | Kết quả |
|---|---|---|
| Bật | `tailscale status` → (đang ngắt) `tailscale up` → `tailscale serve --bg 8760` | Công tắc xanh, nút copy sáng |
| Tắt | `tailscale serve --https=443 off` → `tailscale down` | Nút copy mờ, không bấm được |
| Thoát hẳn (khay) / tắt máy | như Tắt, nếu đang chia sẻ — làm cả trước lẫn sau khi tắt server | Không ai vào được nữa |

**Đóng cửa sổ không còn ngắt Tailscale**: bấm X chỉ thu app về khay, server và
chia sẻ chạy tiếp nên điện thoại vẫn vào được. Muốn ngắt thì tắt công tắc, hoặc
**Thoát hẳn** từ icon ở khay.

Nút **copy** cạnh công tắc chép link dạng `https://<tên-máy>.<mạng>.ts.net`.
Mở link đó trên điện thoại/máy khác **đã bật Tailscale cùng tài khoản**.

**Popup "Tailscale không kết nối"** hiện khi bật mà không kết nối được, kèm lý
do: Tailscale chưa mở, chưa đăng nhập, chưa cài (hoặc `tailscale` không có
trong PATH), mạng chưa bật HTTPS cho Serve (kèm link bật). Nó cũng hiện khi
công tắc **đang bật** mà lần dò thấy đã rơi xuống. Công tắc đang tắt thì không
bao giờ popup — mở tool khi Tailscale chưa chạy không phải lỗi.

Tool **không tự tìm hay tự mở** Tailscale: mở app Tailscale là việc của bạn.
`tailscale up` báo phải nhắc lại các cờ đã đặt trong app (ví dụ Run unattended)
thì tool chạy lại đúng dòng lệnh Tailscale gợi ý, một lần.

**Chỉ trên máy chạy tool.** Mở tool qua link từ xa thì không có công tắc —
tắt công tắc từ điện thoại là tự cắt đường vào của mình. Server từ chối ba lệnh
Tailscale (HTTP 403) nếu request KHÔNG đi thẳng từ cửa sổ app: Host không phải
`127.0.0.1`/`localhost`, có header mà `tailscale serve` gắn (danh tính,
`X-Forwarded-*`), không phải JSON, hoặc Origin là một trang web lạ. Hai lớp cuối
chặn một trang web bất kỳ đang mở trong trình duyệt thường tự bật chia sẻ. Ba lệnh này chạy ngoài khoá DB, nên một
lệnh Tailscale vài giây không làm treo tra cứu.

**Mọi route chỉ trả lời chính app.** Bind `127.0.0.1` không chặn được một
trang web lạ đang mở trong trình duyệt trên cùng máy: nó vẫn gửi được POST tới
`127.0.0.1:8760` (CSRF — xoá việc, đổi đường dẫn Excel), hoặc trỏ tên miền của
nó về `127.0.0.1` để đọc được câu trả lời (DNS rebinding — cả bảng giá). Nên
trước khi chạy bất kỳ route nào, server kiểm (HTTP 403 nếu sai):

- **Host** là `127.0.0.1:8760`, `localhost:8760` hoặc tên `*.ts.net` (điện
  thoại qua `tailscale serve`) — áp cả cho GET trang và file tĩnh;
- **Content-Type** là `application/json` — POST text/plain hay form (thứ trang
  lạ gửi được mà không qua preflight) bị từ chối;
- **Origin**, nếu có, là `localhost`/`127.0.0.1` (cửa sổ app, Vite dev ở cổng
  khác) hoặc `*.ts.net`.

Cửa sổ app, `desktop.py`, `npm run dev` và điện thoại qua link đều qua được ba
lớp này. Ngoài ra **đổi đường dẫn Excel (`set_source`), Xuất (`export`) và Mở
thư mục (`open_export`) chỉ dùng được tại máy**, như ba lệnh Tailscale; nút
**Clone** từ điện thoại vẫn chạy, nhưng `clone_now` luôn đọc đúng đường dẫn đã
lưu, không nhận đường dẫn gửi kèm — không ai dùng nó để dò file trên máy được.

**Tắt là ngắt hẳn** (`tailscale down`): nếu bạn dùng Tailscale cho việc khác
trên máy này, nó cũng ngắt theo. Phần chia sẻ thì gỡ **đúng** handler HTTPS 443
tool đặt, không `serve reset` — chia sẻ khác bạn tự đặt (cổng khác, Funnel)
không bị xoá.

Chưa có (để sau): tải file xuất về điện thoại — giao diện điện thoại không có
nút Xuất (xem **Trên điện thoại**); máy tính khác mở qua link mà bấm Xuất thì
server từ chối (HTTP 403) — file xuất chỉ tạo tại máy. Và chạy server không cần
mở cửa sổ.

### Thử lần đầu

1. Máy chạy tool: mở app Tailscale, đăng nhập.
2. Trang quản trị Tailscale → **DNS**: MagicDNS bật, bấm **Enable HTTPS**.
3. Mở Product Planner → bật **Từ xa**. Popup thì làm theo lý do trong đó.
4. Bấm copy, gửi link sang điện thoại (đã cài Tailscale, cùng tài khoản), mở
   bằng trình duyệt — thử cả khi tắt wifi, dùng 5G.
5. Tắt công tắc → link trên điện thoại không vào được nữa.
6. Bật lại, rồi **Thoát hẳn** từ khay → link cũng không vào được nữa.

---

## Trên điện thoại

Mở link Tailscale (mục trên) bằng trình duyệt điện thoại là dùng được **mọi
việc như trên máy tính, trừ Xuất file, khung BOM và khung Đặt hàng**. Không có app riêng, không scale cả
giao diện: bố cục tự sắp xếp lại, chữ và nút giữ cỡ thật.

**Khi nào chuyển:** khung nhìn **≤ 700px** — điện thoại, hoặc cửa sổ máy tính
kéo hẹp. Đo theo bề ngang, không dò loại máy. Một điểm ngắt duy nhất:
`useNarrow()` và mọi `@media` cùng dùng `(max-width: 700px)`; test Python canh
hai bên khớp nhau (lệch là có dải bề ngang JS nói "phẳng" còn CSS vẽ 3D).

| Máy tính | Điện thoại |
|---|---|
| Trống xoay 3D, bung/thu | Luôn phẳng, một khung lấp màn; các khung khác `inert`. Bấm tab đang mở không làm gì |
| Thanh chuyển khung giữa đáy (8 khung) | **Tab đáy** 5 nút chia đều (không có BOM, Đặt hàng, P&L), cao 44px, chữ 11px, chừa thanh home iPhone |
| Header một hàng | Hai hàng: logo + nút · ô tìm kiếm rộng hết màn. Clone chỉ còn icon, công tắc Từ xa bỏ chữ (tên vẫn trong `aria-label`) |
| Sáu ô lọc trong panel | Nút **Lọc · n** (n = bộ lọc đang bật, không tính Sắp) → tấm trượt từ dưới, sáu ô một cột, nút Xong |
| Bảng Tồn kho 5 cột | Dòng card: Model + hãng bên trái, Bắc · Nam · **Tổng** bên phải. Ô lọc chữ xuống hàng riêng; sắp xếp qua ô Sắp trong tấm Lọc |
| Khung Việc | Bốn ô lọc gom sau nút **Lọc · n** (tấm trượt, hai cột); card nhật ký là tấm trượt; ✎ và 🗑 cao 44px; ba nút trạng thái 40px, không tooltip |
| Card chi tiết nổi giữa màn | Tấm trượt từ dưới, cao vừa phần đầu; bấm **Mở rộng** thì thành toàn màn. Nút đóng 40px |
| Lớp nổi Thiếu Giá List / Trùng mã | Toàn màn |
| Xuất file, ô tick, Chọn tất cả | **Không có** — tick chỉ phục vụ xuất. Nút Xoá giữ nguyên |
| Chỉnh hình học khung | Chỉ còn **Trong suốt, Làm mờ** (4 thanh 3D vô nghĩa khi phẳng). Mặc định trên điện thoại không xoá hình học 3D của máy tính |
| Thông báo góc phải dưới | Rộng hết màn, nằm trên tab đáy |

Setting lưu phía server nên **dùng chung** giữa máy tính và điện thoại: nền
sáng/tối, độ trong, làm mờ chỉnh ở đâu cũng áp cho cả hai.

**Nút Back của điện thoại** đóng tấm đang mở (card, tấm Lọc, lớp nổi cảnh báo)
thay vì rời trang. Mỗi tấm mở đẩy một mục vào lịch sử trình duyệt
(`useBackClose`); đóng bằng nút thì tự lùi đúng mục đó, nên lịch sử không phình
dần. Card mở trên lớp nổi: Back lần một đóng card, lần hai đóng lớp nổi.
Forward không đóng oan tấm bên dưới. Đóng xong focus trở về nút đã mở tấm.

**Chạm và chữ:** nút, tab và dòng ≥ 44px. Ô nhập và ô chọn cỡ 16px — dưới mức
đó iPhone tự phóng to trang khi chạm vào. `viewport-fit=cover` cộng
`env(safe-area-*)` chừa tai thỏ, góc bo và thanh home, kể cả khi xoay ngang.
Chiều cao dùng `dvh` nên bàn phím ảo không đẩy khung ra ngoài màn.

**Kéo cửa sổ máy tính** hẹp rồi nới lại: trạng thái bung/thu cũ giữ nguyên —
chế độ phẳng không ghi đè nó.

### Kiểm tra trên máy thật

1. Bật **Từ xa**, mở link trên điện thoại.
2. Đi qua năm tab (chữ "Tổng quan" không bị cắt ở 360px); gõ tìm, mở **Lọc**, chọn một hãng → nút thành "Lọc · 1".
3. Mở một dòng → card trượt lên; bấm **Mở rộng**; bấm **Back** của điện
   thoại → card đóng, vẫn ở trong app.
4. Tổng quan → Thiếu Giá List → mở một mã → Back hai lần.
5. Tồn kho: dòng card đọc được Bắc · Nam · Tổng, tên dài không đẩy số ra ngoài.
6. Chạm ô tìm kiếm: trang không tự phóng to; bàn phím ảo không che ô.
7. Tab **Việc**: thêm một việc có hạn chót ngày mai; bấm thân card → tấm nhật
   ký trượt lên, ghi một dòng; **Back** đóng tấm, vẫn ở trong app. Mở **Lọc**
   thấy bốn ô, chọn một → nút thành "Lọc · 1". Chạm nút **Xong** (cúp) ở cột
   phải: dòng điện lướt, dấu HOÀN THÀNH, card rời danh sách; **Hoàn tác** trên toast
   đưa nó về.

### Chưa có (để sau)

- Tải file xuất về điện thoại.
- Tablet / điện thoại xoay ngang rộng hơn 700px: về giao diện 3D như máy
  tính, chưa co giãn riêng cho màn thấp. Màn đó vẫn hiện nút Xuất, khung BOM, Đặt hàng và P&L,
  nhưng bấm sẽ nhận "Chỉ dùng được trên máy chạy tool" — server chặn mọi route
  chỉ-tại-máy khi request đi qua Tailscale.
- Tấm Lọc chưa bẫy focus: dùng bàn phím, Tab có thể đi xuống trang phía sau.
- Cử chỉ vuốt để đổi khung.

---

## Tồn kho

Nguồn: ba cột `Miền Nam`, `Miền Bắc`, `Tổng tồn kho` trong `Master_Data`,
dưới tiêu đề khối `Dữ liệu tồn kho`. Vị trí cột được dò theo tiêu đề, không
theo chữ cột — Excel chèn cột phía trước cũng không sao. Tên cũ `Tổng` vẫn được
nhận. Tool đọc giá trị đã tính — Excel điền
bằng công thức hay dán số đều được, miễn đã lưu. Sheet `Stockuptodate`
không được đọc. Thiếu ba cột thì clone vẫn chạy, tồn kho để trống.

Khung **Tồn kho** (mặt ngoài cùng bên phải) liệt kê SKU có ít nhất một ô
tồn, mặc định Tổng giảm dần, ô trống xếp cuối và hiện `—`. Năm cột: **Hãng ·
Model · MB · MN · Tổng**. Bấm dòng mở card.

Đổi sắp xếp bằng **hai đường vào một trạng thái**: bấm tiêu đề cột, hoặc ô
chọn "Sắp" trong hàng lọc. Hai chỗ luôn báo cùng một thứ — tách chúng ra hai
state là để chúng lệch nhau lúc nào không biết.

Ô lọc **vẫn tìm theo cả tên sản phẩm**, dù tên không còn hiện trong bảng. Gõ
"biến tần" vẫn ra đúng SKU; kết quả trông như không liên quan tới chữ vừa gõ,
nhưng bỏ đi thì mất một đường tra hữu ích.

Thay đổi tồn kho KHÔNG đi vào bảng `changes` và không đếm vào "sự kiện".
Mỗi model đổi bất kỳ ô nào trong ba ô sinh MỘT dòng trong bảng riêng
`stock_changes` chứa đủ ba cặp cũ→mới; ô trống và 0 là hai giá trị khác
nhau. Model mới (hoặc quay lại) có hàng thì dòng đầu có ba ô cũ trống.
Model rời Excel không sinh dòng tồn kho. Dòng lịch sử clone hiện thêm
"· N tồn kho". Lịch sử tồn kho của một SKU xem trong card, khối "Lịch sử
tồn kho", ngay dưới "Lịch sử thay đổi".

---

### Giá trị tồn kho

Màn Tổng quan quy tồn kho ra tiền: **Giá NK (VND) × Tổng SL tồn**, cộng trên
mọi SKU đang có trong Excel. SKU đã rời Excel không được tính.

Phép nhân làm tròn **TỪNG DÒNG** rồi mới cộng. `Giá NK (VND)` là số thực; cộng
vài trăm số dấu phẩy động rồi làm tròn ở cuối sẽ trôi vài đồng lẻ, và hai lần
mở tool có thể ra hai con số khác nhau ở hàng đơn vị. Tiền không phải đại lượng
đo được — nó phải lặp lại y hệt.

Hãng không có ô tồn nào hiện `—`, không phải `0 tỷ`. Đây là cùng một phân biệt
giữa ô trống và số 0 mà phần tồn kho giữ ở mọi chỗ. Số rút gọn về tỷ hoặc triệu
cho vừa ô; rê chuột lên nó để đọc số đầy đủ.

**`Giá NK (VND)` là cột công thức trong Excel.** Tool đọc giá trị đã tính. Lưu
file mà Excel chưa tính lại thì tiền là con số cũ — và khác với sai lệch số
lượng tồn, sai lệch tiền không nhìn ra được bằng mắt.

## Việc

Khung thứ năm của trống, thay file `TodoList.txt` cũ. Một việc có tên, mô tả,
**trạng thái** (Chưa bắt đầu · Đang làm · Xong), **ưu tiên** (Cao · Bình thường
· Thấp), **hạn chót** và **ngày nhắc lại** (đều là ngày, không giờ, không bắt
buộc), một **nhật ký tiến độ**, và 0..n mã sản phẩm gắn kèm. Một người dùng,
không tài khoản, không người phụ trách. Nhắc **chỉ trong app** — không có
thông báo Windows.

### Việc nào cần xử lý

Tính theo **ngày hôm nay của máy chạy tool**, chỉ cho việc chưa Xong. Một việc
thuộc **nhóm đầu tiên** khớp:

| Nhóm | Điều kiện | Nhãn trên card |
|---|---|---|
| Quá hạn | hạn chót < hôm nay | "Quá hạn N ngày" |
| Đến hạn | hạn chót = hôm nay, **hoặc** ngày nhắc ≤ hôm nay | "Hạn hôm nay" · "Nhắc hôm nay" · "Nhắc từ dd/mm" |
| Sắp hạn | hôm nay < hạn chót ≤ hôm nay + 3 | "Còn N ngày" |
| Lâu không đụng | không có cả hạn chót lẫn ngày nhắc **và** lần đụng cuối cách đây ≥ 14 ngày | "N ngày chưa đụng" |
| Còn lại | còn lại | "Hạn dd/mm" nếu có |

**Cần xử lý** = Quá hạn + Đến hạn. Đó là số hiện cạnh nút Việc ở thanh đáy
(0 thì không hiện số) và là số to ở ô Việc của Tổng quan. Hai ngưỡng nằm ở
`app/todo.py`: `SAP_HAN = 3`, `LAU_KHONG_DUNG = 14`. Ngày nhắc đặt sau hạn
chót vẫn được; card ghi mờ "Nhắc sau hạn chót".

"Đụng" là mọi thao tác lên một việc: sửa, đổi trạng thái, thêm/sửa/xoá một
dòng nhật ký, gắn hoặc gỡ mã. Việc đã có hạn chót hoặc ngày nhắc thì không bao
giờ vào nhóm Lâu không đụng — mốc đó chính là lời nhắc rồi.

Nhãn nhắc luôn bằng chữ, không chỉ màu.

### Danh sách

Tiêu đề `Việc N`, dòng phụ `K cần xử lý`, ô **Lọc việc…** (tìm trong tên và mô
tả, gõ không dấu vẫn ra). Hàng lọc, bốn ô chia đều như các khung khác:

| Ô | Lựa chọn |
|---|---|
| Trạng thái | Chưa xong (mặc định) · Đang làm · Chưa bắt đầu · Xong · Tất cả |
| Ưu tiên | Mọi mức · Cao · Bình thường · Thấp |
| Nhắc | Mọi nhóm · Cần xử lý · Quá hạn · Đến hạn · Sắp hạn · Lâu không đụng |
| Sắp | Mặc định · Hạn chót · Mới tạo · Mới đụng |

Sắp **mặc định** đi theo nhóm (Quá hạn → Đến hạn → Sắp hạn → Lâu không đụng →
Còn lại, có tiêu đề nhóm), trong nhóm theo ưu tiên, rồi hạn chót (trống xuống
cuối), rồi ngày tạo. Danh sách nạp lại sau mỗi lần ghi — việc vừa tạo có thể
rơi ra ngoài bộ lọc đang đặt, toast "Đã lưu" là xác nhận.

### Thêm, sửa, xoá

- **Card trống luôn nằm đầu danh sách** — không có nút "Thêm việc" riêng. Ô
  tên · ưu tiên · hạn chót · ngày nhắc lại · mô tả · gắn mã. **Không có ô
  Trạng thái**: việc mới luôn là *Chưa bắt đầu*. **Lưu** mờ khi tên rỗng; Enter ở ô tên là Lưu. Lưu xong card về rỗng, focus
  ở ô tên: nhập việc kế tiếp liền.
- **✎ Sửa** (dưới dòng nhật ký của card) đổi card sang chế độ nhập, giống card
  trống; **Lưu · Huỷ**, `Esc` = Huỷ. Một lúc chỉ một card ở chế độ sửa. Form
  sửa cũng không có Trạng thái — đổi trạng thái chỉ bằng ba nút trên card.
- **🗑 Xoá** hỏi ngay trong card: "Xoá hẳn việc này và N dòng nhật ký?" — không
  dùng hộp thoại trình duyệt. Xoá là xoá thật, kèm cả nhật ký.
- **Bấm thân card** (ngoài các nút) mở **card nhật ký**.

### Card việc kiểu nhiệm vụ

Mỗi card trông như một nhiệm vụ trong battle pass: **viền, dải màu trên cùng
và huy hiệu** (góc trái) mang màu trạng thái — **xanh lá nhạt** Chưa bắt đầu
(cờ), **tím nhạt** Đang làm (tia sét), **cam** Xong (cúp). Card không còn chữ
trạng thái.

Đổi trạng thái bằng **cột ba nút vuông ở mép phải** card, xếp dọc
Chưa bắt đầu → Đang làm → Xong. Nút chỉ có icon; **tên hiện khi rê chuột** (và
nằm trong `aria-label`, trình đọc màn hình đọc được). Nút đang chọn tô đặc kèm
bậc bóng. Bấm nút đang chọn không làm gì. Bấm là lưu ngay, chỉ gửi
`{id, updated_at, status}`; card đổi màu liền, lưu lỗi thì quay về như cũ và
báo lỗi.

| Bấm | Hiệu ứng |
|---|---|
| Đang làm | card nảy nhẹ, vệt sáng quét chéo, nút nảy |
| Chưa bắt đầu | card lùi nhẹ sang trái |
| **Xong** | **dòng điện cam lướt trái → phải** (cùng kiểu vệt sáng của Đang làm, đậm và rõ hơn, ~0,7 s), rồi **đóng dấu "HOÀN THÀNH"**; ~1,5 s card trượt ra, ~2 s rời danh sách; toast **"Hoàn thành: <tên>"** kèm nút **Hoàn tác** (8 giây) |

Trong lúc hiệu ứng Xong chạy, ba nút khoá — không bấm chồng được. **Hoàn tác**
trả việc về trạng thái trước đó. Việc đã Xong (lọc Xong / Tất cả) luôn mang
dấu HOÀN THÀNH. **🗑 Xoá** hỏi lại ngay dưới card, nút Xoá (đỏ) · Huỷ đứng
sát câu hỏi bên trái; lúc đang hỏi, dấu HOÀN THÀNH tạm cất để không đè lên nút.
Hệ điều hành bật *giảm chuyển động*: không dòng điện, không
nảy/trượt, dấu hiện thẳng. Nhịp hiệu ứng nằm ở `NHIP` trong
`features/todo/TaskCard.tsx`; màu ở các token `--q-*` trong `tokens.css` (đủ
cả Washi và Sumi).

**Gắn mã:** gõ vào ô *Gắn mã sản phẩm* để tìm trong danh mục rồi chọn, hoặc dán
nhiều mã (tách như Tra nhiều mã) — mã tìm thấy được gắn, mã không thấy được
báo. Mã đã rời Excel vẫn gắn được, chip ghi "đã rời". Bấm chip mở card SKU.

### Card nhật ký

Nổi trên máy tính, tấm trượt trên điện thoại (như card SKU): tên, trạng thái,
mô tả đầy đủ, chip mã, và **ô "Ghi tiến độ…"** — Enter thêm một dòng có ngày
giờ, mới nhất ở trên. Mỗi dòng sửa/xoá được tại chỗ, dòng đã sửa có dấu "đã
sửa dd/mm". Đóng bằng ✕, `Esc`, bấm nền, hoặc Back của điện thoại.

Việc đang ở **Đến hạn vì ngày nhắc** mà vừa ghi một dòng thì dưới ô hiện thêm
**Nhắc lại: +3 ngày · +7 ngày · Chọn ngày · Bỏ nhắc**. Không chọn thì ngày
nhắc giữ nguyên và việc vẫn "Đến hạn".

**Chọn ngày** mở ô ngày kèm nút **Đặt** — chỉ lưu khi bấm Đặt. WebView2
(Chromium) báo đổi giá trị ngay khi bạn đang gõ dở năm (`0002-10-08`,
`0020-10-08`…); lưu theo từng lần đổi là lưu đúng ngày sai đó. Server cũng từ
chối mọi ngày ngoài các năm 2000–2099.

### Nối với các khung khác

- **Thanh đáy / tab điện thoại:** nút Việc kèm số cần xử lý.
- **Tổng quan:** ô **Việc** (xem mục Tổng quan).
- **Card SKU:** khối **Việc liên quan** và nút **Thêm việc cho mã này** (xem
  Card chi tiết).
- **Làm tươi:** nhãn và số đếm được tính lại khi mở khung Việc, khi cửa sổ được
  focus, và mỗi 60 phút — để qua nửa đêm khi app nằm ở khay, "Nhắc hôm nay" vẫn
  tự đổi đúng ngày.

### Nhập từ TodoList.txt

Lần đầu mở `todo.db` mà chưa có việc nào, tool đọc
`Product Agentic/TodoList.txt` (cạnh thư mục `productplanner`): mỗi dòng
`-<việc> | Tiến độ: <chữ>` thành một việc Chưa bắt đầu, ưu tiên Bình thường;
phần tiến độ khác "chưa có" thành dòng nhật ký đầu tiên. Không đoán ngày từ
chữ. Dòng trống bị bỏ qua; dòng sai mẫu bị bỏ qua và đếm. Lần đầu mở khung Việc
sau khi nhập có thông báo "Đã nhập N việc từ TodoList.txt (bỏ K dòng sai mẫu)" —
đúng một lần.

Chỉ nhập **một lần** — kể cả khi nhập được 0 việc, và kể cả khi sau đó bạn xoá
hết việc. **Không sửa, không xoá** file text. Muốn nhập lại thì phải xoá
`todo.db` (mất luôn mọi việc đã thêm tay). Khi dựng server với một DB tuỳ chọn
(test), `todo.db` nằm cạnh DB đó và không đọc `TodoList.txt` thật.

### Khi `todo.db` hỏng hoặc không mở được

Khung Việc báo lỗi kèm đường dẫn file; mọi khung khác vẫn chạy. Ô Việc ở Tổng
quan và khối "Việc liên quan" trong card SKU tự ẩn, số ở thanh đáy không hiện.
Cổng 8760 đã bị chiếm (đang có một bản chạy) thì bản đến sau thoát trước
khi đụng `todo.db`, nên không có chuyện hai bản cùng nhập `TodoList.txt`.

### Hai nơi cùng sửa một việc

Máy tính và điện thoại có thể cùng mở một việc. Mỗi lần lưu gửi kèm mốc
`updated_at` đã đọc; nếu việc đã đổi ở nơi khác thì lần lưu bị từ chối với
"Việc vừa được sửa ở nơi khác", card nạp lại bản mới và giữ nguyên chế độ sửa —
không có chuyện ghi đè lặng lẽ. Nhật ký không cần luật này: mỗi dòng là một
bản ghi riêng.

### Thử tay trên máy thật

**Hiện trạng:** đã thử trên Windows + điện thoại qua Tailscale ngày
02/10/2026 — đạt, kể cả card kiểu nhiệm vụ (ba nút trạng thái, Xong + Hoàn tác,
xoá trong card). Chạy lại danh sách này sau mỗi lần sửa khung Việc:

- [x] Lần mở đầu: khung Việc có đúng **9 việc** từ `TodoList.txt`, file text
  còn nguyên; đóng mở lại không nhập thêm.
- [x] Thêm việc ở card trống (Enter ở ô tên); ✎ sửa rồi Lưu / `Esc`; 🗑 xoá có
  hỏi lại ngay trong card.
- [x] Mở card nhật ký, ghi tiến độ; việc đang "Nhắc hôm nay" thì hiện hàng
  **Nhắc lại**, bấm +3 ngày → việc rời nhóm Đến hạn.
- [x] Gắn một mã (gõ tìm, rồi thử dán nhiều mã); bấm chip mở card SKU. Từ card
  SKU bấm **Thêm việc cho mã này** → sang Việc, card trống đã gắn mã.
- [x] Mở cùng một việc ở máy tính và điện thoại, sửa tên ở cả hai → lần lưu sau
  báo "Việc vừa được sửa ở nơi khác", card nạp lại bản mới.
- [x] Số ở thanh đáy và ô **Việc** ở Tổng quan khớp nhau; bấm ô → sang Việc,
  lọc **Cần xử lý**.
- [x] Đổi ngày hệ thống sang ngày mai (hoặc để app ở khay qua nửa đêm), mở lại:
  nhãn và số đếm tự cập nhật. **Đặc biệt:** khi cửa sổ khôi phục từ khay, kiểm
  WebView2 có bắn sự kiện `focus` không — đây là đường làm tươi chính khi app
  nằm khay.
- [x] Điện thoại: 5 tab, chữ không bị cắt ở 360px; Lọc · n; tấm nhật ký + Back.
- [x] Ba nút trạng thái: rê chuột thấy tên; Đang làm đổi viền tím; **Xong** →
  vệt sáng cam, dấu HOÀN THÀNH, card rời danh sách; **Hoàn tác** đưa về.
  🗑 trên việc đã Xong: Xoá · Huỷ không bị dấu đè.
- [x] Bấm **Thêm việc cho mã này** làm trang không nhảy lên đầu hay lệch 3D (đã
  chặn bằng `focus({ preventScroll: true })`, nhưng chỉ kiểm bằng test).

### Chưa có (để sau)

- Thông báo Windows, việc lặp định kỳ, nhóm/dự án, đính kèm file, xuất danh
  sách việc ra file, đồng bộ ngược về `TodoList.txt`.
- Số dòng sai mẫu khi nhập `TodoList.txt` chưa hiện lên giao diện — chỉ tool
  biết (console của `chay.py`).
- Bấm "Thêm việc cho mã này" khi card trống đang có nội dung dở thì nội dung dở
  bị thay bằng card trống gắn mã.

---

## BOM

Khung thứ sáu, **chỉ trên máy tính**. Nhận BOM (danh sách thiết bị) của khách,
bốc mã Tengen tương ứng từ danh mục, ra file Excel có giá và tồn kho trong
`outputs/`. Script làm phần chính bằng luật; **Claude** (Claude Code CLI, chạy
ẩn bằng gói Claude của bạn) chấm lại những dòng script chưa chắc. Những gì
Claude học được thành **bài học chờ bạn duyệt** — duyệt càng nhiều, lần sau
script tự chắc càng nhiều dòng và càng ít phải gọi Claude.

### Một lần chạy

```
1. Đầu vào ─┬─ Excel (.xlsx/.xlsm) · CSV · dán chữ ──────────────► dòng
            └─ ảnh (.png/.jpg/.webp) · PDF ─► Claude đọc ra bảng ─► dòng (+ cảnh báo đọc)
2. Khớp mã từng dòng: luật trong code + bài học đã duyệt → chac / kiem / khong
3. Gửi Claude các dòng chưa chắc (hoặc tất cả nếu tick "Chấm toàn bộ"), lô 60 dòng
     └─ không có dòng nào → bỏ qua
4. Claude giữ / đổi mã / báo không có mã, thêm dòng thiếu (ví dụ cuộn cắt đi kèm MCCB),
   đề xuất bài học. Server kiểm từng câu trả lời: mã phải CÓ THẬT trong danh mục.
5. Ghi bom.db + Excel → khung hiện tên file, Mở file · Mở thư mục
```

- **Mức chắc:** `chac` (khớp đủ thông số, một mã duy nhất), `kiem` (phải đoán
  một thông số, có mã ngang nhau, hoặc Claude đổi sang loại khác), `khong`
  (không có mã phù hợp). Excel tô màu theo mức.
- **Claude lỗi ở bước chấm** (hết hạn mức, mạng, quá giờ) → vẫn có Excel từ kết
  quả script, ghi rõ trạng thái Claude. **Ảnh/PDF mà không có Claude** → báo lỗi,
  không ghi file.
- **Huỷ** dừng cả cây tiến trình Claude, lần chạy thành `cancelled`, không ghi
  file. **Thoát hẳn** app từ khay khi đang chạy cũng huỷ như vậy; lần chạy dở
  lúc app tắt đột ngột được đánh `failed` ở lần mở sau.
- Một lúc chỉ một lần chạy. File > 20 MB bị từ chối trước khi gửi.
- **Công tắc có đèn "Dùng Claude"** (lưu như mọi setting). Tắt: chỉ chạy script,
  không kiểm tra Claude, không gửi gì đi; dòng chưa chắc để vàng/đỏ trong Excel;
  không bốc được ảnh/PDF. Bật mới hiện công tắc **Chấm toàn bộ** và chọn
  **Model / Effort** (mặc định Sonnet / Vừa). Effort cao hơn = chậm và tốn hạn mức hơn.
- **Xoá lịch sử:** từng lần hoặc tất cả, có hỏi lại. Lần đang chạy thì huỷ rồi xoá.
  File Excel trong `outputs/` giữ nguyên.

### Dữ liệu gửi lên Claude

Dòng BOM (tên, mã gốc, hãng, SL), **ứng viên** của từng dòng cần chấm (model,
thông số, tồn, giá List — tối đa 20 mã/dòng), bản BOM rút gọn làm ngữ cảnh, và
file ảnh/PDF. Claude được tra thêm danh mục qua bộ công cụ **chỉ đọc**
(`app/bom/mcp_tra.py`: `tim_ma`, `xem_ma`, `bai_hoc`). Lệnh gọi khoá chặt:
không đọc setting/hook/plugin của Claude Code trên máy (`--restricted`), chỉ có
công cụ Read + bộ tra cứu, không bao giờ chờ duyệt quyền, kết quả ép theo khuôn
JSON. Route `bom_*` chỉ nhận request từ chính máy chạy tool — qua Tailscale
(điện thoại) bị chặn 403.

### Bài học

| Loại | Khoá → giá trị | Ví dụ |
|---|---|---|
| Ghi nhớ | mã/tên gốc → một mã Tengen | `NXM-250S/3300 160A` → mã MCCB 160A tương ứng |
| Đồng nghĩa | cụm từ → loại thiết bị | `APTOMAT KHỐI` → MCCB |
| Mặc định | `loại.thông số` → giá trị | `Contactor.tiep` → `1NO+1NC` |
| Giải mã | regex trên mã gốc → thông số | `^SHT-?M3` → khung 250 |

- **Mọi bài Claude đề xuất đều chờ duyệt** (khung **Bài học chờ duyệt**: Duyệt ·
  Bỏ). Bài chưa duyệt không đổi kết quả nào. Đề xuất lặp lại → tăng số lần,
  thêm dòng làm bằng chứng. Bài đã Bỏ thì Claude không đề xuất lại được.
- Trùng khoá mà khác giá trị với bài đã duyệt → hiện **"Sửa bài cũ"** (cũ → mới);
  duyệt thì bài cũ tự tắt.
- **Bài học đã duyệt**: lọc theo loại, **Tắt/Bật** từng bài. Các luật-dữ-liệu
  sẵn có (đồng nghĩa, mặc định, giải mã mã Chint) nạp sẵn ở trạng thái đã duyệt
  lúc tạo `bom.db` — tắt được như mọi bài.
- Bài học chỉ áp từ lần chạy **sau** khi duyệt.
- **Tự thêm bài học** (tab **Bài học** → Thêm bài học): chọn loại; Ghi nhớ tìm mã
  Tengen trong ô tìm; Mặc định chọn loại thiết bị + thông số; Giải mã nhập regex và
  các dòng `thông số=giá trị` (`$1` là nhóm bắt). Server kiểm như bài Claude đề xuất;
  lưu là dùng luôn, trùng khoá bài đang dùng thì bài cũ tự tắt.
- **Nạp Excel đã sửa** (cạnh Bài học chờ duyệt): sửa cột **Mã Tengen** trong file
  kết quả rồi nạp lại — mỗi dòng đổi mã thành một bài Ghi nhớ chờ duyệt (khoá = mã
  gốc, không có thì tên gốc). Lần chạy nhận qua dòng "Lần chạy #id" ở sheet Tóm tắt
  (file cũ: theo tên file). Mã không có trong danh mục được liệt kê ra.
- **Xoá hẳn** bất kỳ bài nào (kể cả nạp sẵn, kể cả bài đã Bỏ — xoá bài đã Bỏ thì
  Claude được đề xuất lại). Tab **Bài học** mặc định thu gọn — chỉ hiện số bài đang
  dùng / đã tắt / đã bỏ; bấm **Xem toàn bộ** mới mở danh sách và bộ lọc (Đã duyệt ·
  Đã bỏ · Tất cả, theo loại), **Thu gọn** để ẩn lại.

### Excel

`outputs/BOM_<tên đầu vào>_YYMMDD.xlsx` (dán chữ → `BOM_dan-chu_…`; trùng tên
thì thêm `-2`, `-3` như nút Xuất). Sheet **BOM**: dòng gốc · mã Tengen · nguồn
(Script / Bài học / Claude sửa / Claude thêm) · trạng thái · ghi chú · mã script
ban đầu (khi Claude đổi) · tồn MB/MN/tổng · thiếu · giá List · giá đại lý ·
thành tiền (công thức) · phương án khác; dòng Claude thêm nằm ngay sau dòng nó
bổ sung, STT dạng `7a`; dòng tổng tiền cuối. Sheet **Tóm tắt**: đầu vào, thời
điểm, thời gian, model + effort, trạng thái Claude, các con số, điểm, nhận xét,
chi phí ước tính.

**Điểm** chỉ có ở lần **Chấm toàn bộ**: % dòng script chọn mà Claude giữ
nguyên. Lần thường hiện "`n_chac`/`n_dong` dòng script tự chắc". Khung giữ
**Lịch sử BOM** 10 lần gần nhất.

### Cài Claude Code (một lần)

1. Cài Claude Code ≥ 2.1.259 theo hướng dẫn chính thức (trên Windows bản cài
   đặt đặt `claude.exe` ở `%USERPROFILE%\.local\bin`; tool tự tìm ở đó nếu
   `claude` không có trong PATH).
2. Mở terminal, chạy `claude auth login` (hoặc bấm **Đăng nhập Claude** ở bước 3),
   đăng nhập bằng tài khoản Claude của bạn. **Không dùng API key.**
3. Mở khung BOM → **Kiểm tra**: "Claude sẵn sàng · <phiên bản>" là xong.
   Báo "cũ" thì làm theo dòng hướng dẫn hiện ngay dưới. Báo **chưa đăng nhập**
   thì bấm **Đăng nhập Claude**: tool mở một cửa sổ dòng lệnh mới trên máy chạy
   `claude auth login` (lệnh cố định, cửa sổ giữ lại để đọc kết quả); đăng nhập
   trong trình duyệt xong, khung tự Kiểm tra lại mỗi 4 giây (tối đa 3 phút) tới
   khi "Claude sẵn sàng". Chỉ tại máy — qua Tailscale bị chặn; chỉ chạy trên Windows.

Không có Claude vẫn bốc được BOM từ Excel/CSV/chữ dán — chỉ thiếu bước chấm.

`scripts/thu_claude_bom.py` thử bộ cờ `claude -p` trên máy thật (3 model × 5
effort, hoặc `--nhanh` một lần) và ghi kết quả vào `outputs/`.

### Thử tay trên máy thật

**Hiện trạng:** đã thử trên Windows ngày 03/10/2026 — đạt.

- [x] Kiểm tra Claude (đã đăng nhập / chưa đăng nhập).
- [x] BOM Chint dạng Excel; dán chữ vài dòng.
- [x] Ảnh chụp BOM Chint; một PDF.
- [x] Huỷ giữa lúc Claude chấm → không có file mới, Lịch sử ghi Huỷ.
- [x] Thoát hẳn từ khay khi đang chạy rồi mở lại → lần chạy thành Lỗi ("App tắt giữa chừng").
- [x] Duyệt một bài học rồi chạy lại cùng BOM → dòng đó thành `chac`, không gửi Claude.

---

## Đặt hàng

Khung thứ bảy, **chỉ trên máy tính**. Review đặt hàng theo sale plan: dán mã +
SL của tháng cần đặt, tool tự điền tồn, bán 3 tháng, hàng đang về, KD giữ hàng,
bật đèn **Đủ / Thiếu / Mã mới** từng dòng, rồi xuất một lần phiếu đề nghị mua
hàng **TRÌNH CHIẾU** + **TRÌNH KÝ** (đúng mẫu, giữ công thức — mở ra là tính) và
file mã chưa có trong Master. Không gửi gì ra ngoài máy. Thiết kế:
`docs/superpowers/specs/2026-10-20-dat-hang-design.md`.

### Một lần review

1. Nhập sale plan (đã cộng của các sale) vào bảng hai cột **Model · SL**. Mở
   khung là một dòng hai ô trống. Copy cột Model trong Excel, dán vào ô Model
   dòng 1: bảng nhảy ra đủ số dòng + một dòng trống cuối; làm tương tự với cột
   SL (dán vào ô SL dòng 1). Copy cả 2 cột rồi dán vào ô Model thì điền luôn SL.
   Dán từ một dòng giữa là ghi đè từ dòng đó xuống. Gõ tay vào dòng trống cuối
   thì có thêm dòng mới; Enter / ↑ ↓ đi lên xuống trong cùng cột; × xoá một
   dòng, **Xoá hết** về một dòng trống. SL không phải số dương (`abc`, `0`) tô
   đỏ ngay; SL đọc như BOM (`1,478`). Dòng thiếu Model hoặc SL bị bỏ và báo
   "Dòng n" khi Review — Review dồn các dòng trống ở giữa nên n đúng là số
   dòng trên bảng.
2. Chọn **Plan tháng** (mặc định tháng sau) và **Người đề nghị** (nhớ lần trước).
3. **Review**. Mã trùng sau chuẩn hoá (hoa/thường, khoảng trắng, dấu) gộp một
   dòng, cộng plan, ghi "gộp n dòng". Mã không khớp Master là **Mã mới**, kèm
   tối đa 5 gợi ý (cùng series, rồi độ giống chữ): chọn một gợi ý thì dòng thành
   mã Master đó — cột Tên hàng trên phiếu vẫn là chữ bạn nhập; **Bỏ chọn** để quay lại.

| Cột | Lấy từ |
|---|---|
| Tồn | `Tổng tồn kho` của Master |
| Đang về | cột **Hàng đang về** của Master_Data (nhận theo tên; thiếu cột → 0 và khung báo) |
| Giữ | sheet **Stockuptodate** cùng file: cộng "Số lượng đã giữ" theo "Model chuẩn" (thiếu sheet → 0, khung báo) |
| Bán T9 · T8 · T7 | cột SO tháng của Master — 3 tháng trọn trước tháng review, mới nhất trước (review tháng 1 → T12, T11, T10) |

`Khả dụng = Tồn + Đang về − Giữ` (ô trống tính 0). **Đủ** khi khả dụng ≥ plan;
**Thiếu** thì SL đặt mặc định = plan − khả dụng, không làm tròn (chưa có MOQ).
Cờ **plan cao** khi plan > 3 × bình quân bán 3 tháng — chỉ cảnh báo, không đổi
đèn. **Đặt lần trước** = SL + ngày của lần xuất gần nhất có mã đó trong phiếu:
tham khảo, **không** cộng vào khả dụng.

Review không lưu gì. Clone xong (nút Clone thanh trên) khung tự review lại cùng
danh sách, giữ gợi ý đã chọn.

### Xuất

Dòng **Thiếu** có SL > 0 được tick sẵn; dòng **Đủ** hiện nhạt, tick tay được
(đặt dự phòng). SL đặt và lý do (mặc định `Theo sale plan tháng N`) sửa ngay
trên bảng. Nút Xuất khoá khi còn dòng tick có SL ≤ 0 / không phải số, khi không
có gì để xuất, hoặc khi bảng Model · SL đã đổi sau lần Review cuối.

Lúc Xuất, **server tính lại mọi con số từ DB** — từ giao diện chỉ nhận tick, SL
đặt và lý do — nên phiếu không bao giờ mang số cũ của một bảng để lâu.

| File trong `outputs/` | Nội dung |
|---|---|
| `DNMH_TrinhChieu_YYMMDD.xlsx` | mẫu TRÌNH CHIẾU, chỉ dòng đã tick, theo thứ tự nhập; công thức của mẫu chép xuống từng dòng; tiêu đề `Bán T9`…, `Dự kiến bán hàng tháng N`; ngày + người đề nghị |
| `DNMH_TrinhKy_YYMMDD.xlsx` | mẫu TRÌNH KÝ, cùng các dòng |
| `check_ERP_YYMMDD.xlsx` | chỉ khi có mã mới (kể cả mã đã rời Master): hai cột `Mã` · `SL` (SL plan) |

Trùng tên thì thêm `-2`, `-3` như nút Xuất. Danh sách dài hơn mẫu (TRÌNH KÝ chỉ
có 4 dòng) thì chèn dòng mang đúng định dạng và công thức của dòng đầu; khối
phê duyệt / chữ ký / nguyên tắc luôn nằm ngay dưới dòng cuối; định dạng có điều
kiện cột AD phủ đủ. Danh sách ngắn hơn thì xoá dòng thừa.

Mỗi lần Xuất ghi vào `data/dat_hang.db`; dưới khung là **Lịch sử xuất** 10 lần
gần nhất, mở lại được từng file. **Xoá** (từng lần) / **Xoá tất cả** — hỏi lại
trước — xoá hẳn lần xuất và mọi dòng của nó khỏi `dat_hang.db`, nên cột "Đặt
lần trước" cũng mất số của lần đó; file Excel trong `outputs/` giữ nguyên.

Hai nút dọn khung, không đụng DB hay file: **Xoá review** bỏ bảng kết quả review
cùng mọi chỉnh sửa (tick, SL đặt, lý do, gợi ý đã chọn) — bảng nhập Model · SL
giữ nguyên, xoá nó là nút **Xoá hết**; **Xoá kết quả xuất** ẩn hộp file vừa xuất.

### Mẫu phiếu

`app/dat_hang/mau/trinh_chieu.xlsx` và `trinh_ky.xlsx` là bản **đã làm sạch**
của hai file trong `Data/Product Master/Đặt hàng/Mẫu/`: bỏ dữ liệu mẫu, bỏ công thức
VLOOKUP cột Tên hàng và liên kết ngoài `[1]Bán hàng 2026` (mở không còn hỏi cập
nhật liên kết). Cột được nhận theo **chữ tiêu đề**, không theo chữ cột. Phòng
ban đổi mẫu thì chạy lại:

```
python scripts/lam_sach_mau_dat_hang.py "<mẫu TRINH CHIEU>.xlsx" "<mẫu TRINH KY>.xlsx"
```

### Thử trên dữ liệu thật

**20/10/2026**, bản sao Master + bản nháp 15/10 (89 dòng, plan tháng 11): 87 mã
sau gộp (2 cặp trùng), **Đủ 56 · Thiếu 18 · Mã mới 13**; 10 mã chọn ngẫu nhiên
khớp tính tay từ Master (tồn, đang về, giữ, khả dụng, bán 3 tháng, đèn). Mã mới
phần lớn do viết khác Master (`…AC220V` thiếu `50/60Hz`, `…25kA`, `…24-32A`) và
gợi ý đúng đứng đầu. Phiếu TRÌNH KÝ 18 dòng render bằng LibreOffice: khối phê
duyệt nằm dưới dòng cuối.

Còn phải thử tay trên Windows: mở hai phiếu bằng Excel (không báo sửa chữa
file, công thức ra số), Mở file / Mở thư mục.

---

## P&L

Khung thứ tám, **chỉ trên máy tính**. Tính lời lãi một báo giá: dán Model · SL ·
Giá đang báo, bấm **Tính** là thấy thành tiền, giá vốn, thành tiền vốn, tổng,
VAT và profit; bấm **Xuất Excel** ra file **bằng công thức** (mở bằng Excel là tự
tính). **Không lưu gì** — không database, không lịch sử. Không gửi gì ra ngoài
máy. Thiết kế: `docs/superpowers/specs/2026-10-24-pl-design.md`.

### Một lần tính

1. Dán vào bảng ba cột **Model · SL · Giá báo**. Copy cả ba cột trong Excel rồi
   dán vào ô Model dòng 1: điền sang phải theo thứ tự (Model → SL → Giá), ô thừa
   bỏ; dán một cột vào ô SL hay ô Giá thì chỉ đổi cột đó. Bảng luôn chừa một
   dòng trống cuối; Enter / ↑ ↓ đi trong cột; × xoá dòng; **Xoá hết** về một
   dòng trống và bỏ luôn kết quả. Số đọc như khung Đặt hàng (`1,478`,
   `59.500`, `2.957.000` là số nghìn); giá copy từ ô định dạng tiền (`59,500 ₫`,
   `59.500 đ`, `59500 VND`) đọc được. Ô số không phải số dương tô đỏ ngay.
2. **Tính**. Mã khớp Master như Đặt hàng (hoa/thường, khoảng trắng, dấu; chỉ SKU
   đang có). Mã trùng **không gộp**: mỗi dòng nhập là một dòng kết quả, đúng thứ
   tự. Cột Model là chữ bạn nhập; khớp mã viết khác thì hiện `→ mã Master`.

| Dòng | Hiện | Vào tổng |
|---|---|---|
| Có Model khớp, có giá vốn, có giá báo (SL trống → **1**) | Thành tiền = Giá × SL, Giá vốn, Thành tiền vốn = Giá vốn × SL | **có** |
| Mã không có trong Master | "Không có trong Master" | không |
| Khớp mà Master chưa có Giá vốn | "Chưa có giá vốn" | không |
| Có SL, thiếu giá | "Chưa có giá báo" | không |
| SL / giá không đọc được, ≤ 0 (cả dòng tiêu đề `Model · SL · Giá` lỡ dán vào) | "SL không hợp lệ" / "Giá báo không hợp lệ" | không |
| Có SL/giá mà thiếu Model | "Thiếu Model" | không |

Chỉ dòng **tính được** vào **mọi** tổng (thành tiền, vốn, VAT, profit) — cộng
doanh thu mà không cộng vốn tương ứng là profit sai. Dưới bảng ghi "n dòng chưa
tính". Dòng giá báo thấp hơn giá vốn **tô đỏ** (lỗ).

Cuối bảng: **Tổng (chưa VAT)** → **VAT 8%** → **Tổng gồm VAT**, cho cả cột thành
tiền và cột vốn; rồi **Profit (chưa VAT)** = Tổng thành tiền − Tổng thành tiền
vốn, và % profit = Profit / Tổng thành tiền. Profit tính **trước VAT** (VAT thu
của khách rồi nộp lại, không phải lời).

**Giá vốn** là cột "Giá vốn (VND) (Giá cost + chi phí bán hàng)" của Master =
giá NK + chi phí vận chuyển, lương sale, marketing, khác. Vì vậy profit ở đây là
**lời sau chi phí bán hàng**, thấp hơn lãi gộp tính trên giá NK như các file P&L
làm tay.

Sửa bất kỳ ô nào sau khi Tính: bảng kết quả mờ đi, ghi "Đã sửa — bấm Tính lại",
**Xuất Excel** khoá tới khi Tính lại — file xuất luôn khớp bảng đang thấy. Clone
xong (nút Clone thanh trên) thì khung tự tính lại cùng danh sách.

### Xuất

**Xuất Excel** cần ít nhất một dòng tính được. Server **tính lại từ dữ liệu
nhập** (giá vốn lấy từ DB lúc xuất, không lấy số trên màn hình), ghi
`outputs/PL_YYMMDD.xlsx` (trùng tên thêm `-2`, `-3`), rồi hiện tên file + **Mở
file** / **Mở thư mục**.

File một sheet "P&L": tiêu đề, ngày, bảng từ hàng 4.

| Cột | Dòng tính được | Dòng chưa tính |
|---|---|---|
| A STT · B Model (chữ bạn nhập) · C SL · D Giá đang báo | số / chữ | như có |
| E Thành tiền | `=C*D` | trống |
| F Giá vốn (VND) | **số** từ DB | trống |
| G Thành tiền vốn | `=C*F` | trống |
| H Ghi chú | trống | lý do chưa tính |

Khối tổng dưới bảng: `=SUM(E…)` / `=SUM(G…)`; **thuế suất nằm ở một ô riêng**
(8%), VAT = Tổng × ô đó — đổi sang 10% chỉ sửa một ô; Tổng gồm VAT; Profit
`=Tổng E − Tổng G`; % profit `=IFERROR(Profit/Tổng E,0)`. Ô tiền của dòng chưa
tính để trống nên `SUM` tự bỏ qua. Định dạng `#,##0`, `0.0%`; dòng `D < F` tô
đỏ bằng định dạng có điều kiện; cố định dòng tiêu đề. Chữ mở đầu "=" giữ là chữ.

File có giá vốn — **chỉ dùng nội bộ**, không gửi khách.

### Thử trên dữ liệu thật

**24/10/2026**, trên Master mockup: tính + xuất qua Chromium (nền sáng / tối,
khung thường + bung), file xuất mở bằng LibreOffice → công thức ra đúng số của
khung; đổi ô thuế suất 8% → 10% thì VAT đổi theo, profit giữ nguyên.

Còn phải thử tay trên Windows: dán lại 5 mã của `Data/Product Master/Báo giá/P&L
KhachB-2026.09.15.xlsx` (SL + đơn giá bán) → mọi dòng tính được, tổng thành tiền
khớp cột E của file KhachB (vốn khác vì KhachB dùng giá NK); mở file xuất bằng Excel
(không báo sửa chữa file), Mở file / Mở thư mục.

---

## Phím tắt

| Phím | Việc |
|---|---|
| `/` | Nhảy vào ô tìm kiếm |
| `←` `→` | Xoay trống |
| `Ctrl` `Enter` | Tra danh sách mã (trong chế độ nhiều mã) |
| `Esc` | Đóng lớp đang mở: card, card nhật ký, lớp nổi cảnh báo, tấm Lọc, hộp Xuất, bảng chỉnh, popup Tailscale; hoặc huỷ việc đang sửa |

Nút mặt trời/mặt trăng đổi giữa hai bản nền: **Washi** (giấy ngà, mặc định) và
**Sumi** (mực đen ngả tím). Lựa chọn được nhớ lại cho lần mở sau.

Washi nằm ở `:root` chứ không phải Sumi. Nhờ vậy khoảnh khắc trước khi React
chạy, trang đã đúng nền sáng thay vì nháy tối một nhịp rồi mới đổi.

Bật **Reduce motion** trong cài đặt hệ điều hành thì mọi chuyển động tắt: trống
xoay tức thì, bung và thu cũng tức thì, **nền chuyển sang ảnh tĩnh**, card mở
không có hiệu ứng vào.

Reduce motion **thắng công tắc nền**. Một vòng lặp bốn giây chạy vô hạn đúng là
thứ thiết lập đó muốn tắt; để lựa chọn của người dùng đè lên nó là hiểu sai bản
chất của một thiết lập trợ năng.

---

## Chỉnh hình học khung

Nút ở **cuối trang**, bên phải thanh điều hướng các khung. Bấm bung lên sáu
thanh trượt và một công tắc (trên điện thoại chỉ còn Trong suốt, Làm mờ, Nền —
xem **Trên điện thoại**):

| Thanh | Đổi gì |
|---|---|
| **Rộng** | Bề rộng panel |
| **Cao** | Chiều cao panel |
| **Khoảng cách** | Hai panel bên dạt ra xa hay xích lại gần |
| **Góc** | Độ xoè của hai mặt bên |
| **Trong suốt** | Độ đục của nền panel, 0–100% |
| **Làm mờ** | Bán kính blur của nền, 0–30px (mặc định **0** — nền hiện nguyên vẹn) |

**Bốn thanh trên chỉ chi phối chế độ 3D.** Khung đã bung ra full-bleed lấy
kích thước từ cửa sổ, không từ `--W`/`--H`. Kéo thanh Rộng trong lúc đang bung
sẽ không thấy gì đổi cho tới khi thu về trống.

**Trong suốt là thanh duy nhất không có sàn an toàn.** Kéo hết cỡ về 0 thì nền
VÀ viền panel biến mất, chỉ còn chữ nổi trên nền hoa. Bốn thanh hình học tự
chặn ở chỗ panel sắp đè nhau vì ở đó không còn cấu hình nào dùng được; còn
"mờ tới đâu thì vẫn đọc được" là chuyện của mắt người kéo. Bóng đổ cố ý giữ
lại — ở mức 0 nó là thứ duy nhất còn định vị được vùng nội dung.

Nó nằm dưới một vạch ngăn vì không thuộc ba bất đẳng thức của bốn thanh kia — nó chỉ làm loãng *nền* panel, chữ và viền vẫn vẽ đặc, nên nền
hoa hiện qua mà tương phản chữ không đổi. Áp cho mọi panel ở cả hai chế độ,
trừ hai ngoại lệ tự ghim về đục: **card chi tiết** (mặt duy nhất nằm đè lên
một mặt khác, độ trong cộng dồn hai lần) và **chính popover này** (kéo xuống
35% mà nó cũng mờ theo thì không còn đọc được số để kéo ngược lên).

Đây là lý do dùng màu nền có alpha chứ không dùng `opacity` trên `.panel`:
`opacity` tạo composited layer, và trong ngữ cảnh 3D trình duyệt rasterize nó
ở độ phân giải thấp rồi phóng to lên — chữ nhoè. Cùng cái bẫy mà `.panel::after`
đã tránh từ đầu.

Kéo là thấy đổi ngay, không cần build lại. Lựa chọn được nhớ cho lần mở sau.
Nút **Mặc định** trả về cấu hình gốc.

**Bốn thanh hình học hoạt động riêng lẻ.** Kéo một thanh không làm đổi giá trị của ba
thanh kia. Thứ đổi là **khoảng kéo** của chúng.

**Không có trạng thái sai để phục hồi.** `min` và `max` của mỗi thanh được
tính động từ ba giá trị còn lại, nên nó không kéo tới chỗ panel đè nhau hay
chữ nhoè được. Không có cảnh báo nào cần đọc — thanh trượt đơn giản là dừng ở
đó.

Số thật, xuất phát từ `Rộng 760 · Khoảng cách 1872 · Góc 28°` trên màn
1920×1080:

| Thanh | Kéo được trong |
|---|---|
| Rộng | 420 – 913 px |
| Cao | 300 – 958 px |
| Khoảng cách | 1565 – 3800 px |
| Góc | 23,6° – 36° |

Kéo Rộng lên hết cỡ 913 thì khoảng của Góc co lại còn 28°–34,2°, nhưng giá trị
28° đang dùng vẫn nguyên. Nới Khoảng cách lên 3000 thì Góc mở rộng ra
15°–39,5°.

**Cao** độc lập tuyệt đối — nó không nằm trong bất đẳng thức nào, chỉ bị chặn
bởi chiều cao cửa sổ.

Cắm sang màn hình nhỏ hơn thì mọi thứ tự thu lại vừa màn, **nhưng giá trị đã
lưu không bị ghi đè** — cắm về màn cũ là nó tự trở lại.

**Muốn sửa mặc định cho mọi máy** thì vẫn sửa `frontend/src/styles/tokens.css`
rồi build lại. Nhớ rằng `--W` và `--P` đi thành cặp: sửa một cái mà quên cái
kia là làm trôi hình học. Bài test `RATIO khớp tokens.css` canh đúng chỗ đó
(và đã bắt được một lần quên thật).

---

## Nền vườn hoa

Nền là một **ảnh tĩnh** vườn hoa anh đào, làm mờ theo thanh Làm mờ, phủ vignette.
Nền video (`sakura.mp4` + công tắc Động ⇄ Tĩnh) đã bỏ ngày 21/10/2026: 576 KB
nạp mỗi lần mở app và giải mã liên tục, chỉ để nhìn qua một lớp mờ. Setting cũ
`ui.bgMode` còn trong DB thì bị bỏ qua khi đọc. Ba lớp:

```
bg__media   ảnh sakura.webp · blur(--bg-blur) · nới mép bù blur
bg__scrim   chỉ ở Sumi — phủ tối
bg__vig     vignette
```

`blur` lấy trung bình cả pixel nằm **ngoài** mép phần tử, mà ngoài mép là trong
suốt — không nới ra thì bốn cạnh màn hình có một viền xám nhạt rộng đúng bằng
bán kính blur. Phần bù là `inset: calc(-2 * var(--bg-blur))`, **không** phải
`transform: scale()`: scale nới theo TỈ LỆ bề rộng cửa sổ, nên cùng một hệ số
vừa đủ trên màn lớn lại thiếu trên màn nhỏ, và khi kéo blur về 0 thì nó vẫn cắt
cụt ảnh vô cớ.

### Vì sao làm mờ ở nền chứ không phải trên panel

Đây là câu hỏi ai cũng hỏi khi nhìn thấy hiệu ứng kính mờ. Câu trả lời:
`backdrop-filter` đặt lên `.panel` **không chạy**, không phải chậm.

`.drum__rig` mang `transform-style: preserve-3d`, nên theo spec CSS nó là một
*backdrop root*. Panel nằm trong đó sẽ lấy mẫu vùng nền bên trong rig — tức là
rỗng. Kéo thanh nào cũng không thấy gì mờ.

Làm mờ chính lớp nền cho ra đúng cảm giác đó, chạy được ở mọi nơi, và tốn đúng
một lần lọc trên GPU thay vì một lần cho mỗi panel.

### Một file, và trần dung lượng

| File | Cỡ | Từ bản gốc |
|---|---|---|
| `frontend/public/bg/sakura.webp` | 282 KB | 2,7 MB PNG — 1600 rộng, q82 |

Ảnh giữ **đúng độ phân giải gốc**. Bản đầu của nền video từng hạ xuống 960×540
vì nghĩ "đằng nào cũng blur" — sai: trình duyệt phóng 960 lên kín màn hình rồi
mới blur, hai lần làm mềm cộng dồn thành một mảng hồng không đọc ra là cái gì.

**Bán kính blur là thanh trượt, không phải hằng số.** Con số đúng phụ thuộc ảnh
nền cụ thể, cỡ màn hình, và người dùng đang kéo panel trong tới đâu — không đoán
được bằng lời, phải nhìn mới biết. **Mặc định 0**: nền hiện nguyên vẹn, ai muốn
mờ thì tự kéo.

**`.bg__media` phải khai báo `width`/`height` tường minh.** `<img>` là replaced
element: với `width: auto` nó lấy kích thước NỘI TẠI, không giãn theo `inset`
như một `<div>`. Thời còn nền video, bản đầu chỉ đặt `inset` và video 1280×720
vẽ đúng 1280px, hở một dải trống bên phải trên mọi màn rộng hơn thế; ảnh 1600px
chỉ tình cờ che lỗi. Có test canh cả hai chiều.

**Có test canh trần dung lượng** — webp ≤ 300KB và phải nằm trong `git ls-files`. Đây là loại lỗi im lặng mà repo này đã có tiền lệ với
`data/`: thả file gốc vào `public/bg/` thì mọi thứ vẫn chạy đúng, chỉ là repo
phình lên và không ai biết cho tới lúc clone về máy khác. Một bài nữa chặn nền
video quay lại: không file `.mp4` trong `public/bg/` hay `web/bg/`, không thẻ
`<video>`, không `bgMode` trong mã giao diện.

**Ảnh nền không được cache.** `server.py` chỉ cache vĩnh viễn `assets/` và
`fonts/`; `bg/` nhận `no-store`, nên mỗi lần F5 là đọc lại 282KB từ đĩa. Không
đáng kể ở localhost, và đổi lại là thay file lúc nào cũng thấy ngay.

---

## Kính mờ và card lơ lửng

Thanh **Trong suốt** kéo về 0 thì nền, viền, bóng, vệt sáng chéo và vạch dưới
tiêu đề của panel **cùng tan hết** — không còn mảnh nào của khung. Cùng lúc đó
các card bên trong nổi bóng lên và trở thành vật thể lơ lửng trước vườn hoa.

Hai chiều ngược nhau ấy chạy bằng **một biến duy nhất**:

```css
--panel-op: 1;                        /* thanh trượt ghi vào đây */
--lift: calc(1 - var(--panel-op));    /* phần còn lại tự suy ra */
```

Bóng của card nhân cả ba giá trị — độ dời, độ nhoè, độ đậm — với `--lift`, nên
ở mức đục hoàn toàn bóng bằng 0 và giao diện y hệt trước khi có tính năng này.
Không có mức trung gian nào lộ ra một cái bóng cứng trên nền còn đục, và không
có hai con số nào phải nhớ đồng bộ bằng tay.

**Card giữ nền đục.** Chúng là vật thể lơ lửng, không phải kính — và là thứ duy
nhất còn bảo đảm đọc được khi nền đã là ảnh chụp. Cùng luật cho popover chỉnh,
tấm Lọc và lớp nổi cảnh báo. Cách làm: `tokens.css` khai báo **lại chính**
`--panel-a/--panel-b` (không có alpha) cho các mặt này. Ghim `--panel-op: 1`
trên phần tử con là KHÔNG đủ — `--panel-a` đã được tính xong ở `<html>` rồi mới
kế thừa xuống; bản trước làm thế và card vẫn trong 30% khi kéo thanh về 30%.

**Dòng Kết quả, Tra nhiều mã và Tồn kho cũng thành card.** Chúng vốn không có
nền riêng — chỉ nằm trên nền panel — nên panel tan là chỉ còn chữ trôi trên
ảnh. Giờ mỗi dòng mang nền, viền và bóng **theo cùng `--lift`**: đục 100% thì
danh sách gọn y như cũ, kéo thanh xuống thì từng dòng hiện dần thành một card
đục như card Lịch sử. Hàng tiêu đề cột, dòng "Chọn tất cả" và nút Tải thêm đi
theo. Ô tick nằm TRONG card của dòng, không trôi ngoài. Bảng Tồn kho chuyển sang
`border-collapse: separate` để từng dòng tách ra được; vạch kẻ dòng mờ dần khi
dòng đã có mép card.

Cả ba loại card (ô bento, dòng Kết quả, dòng Tồn kho) dùng chung một bộ token
`--float-bg` / `--float-line` / `--float-shadow` trong `tokens.css` — không có
hai bộ bóng phải chỉnh đồng bộ bằng tay.

**Ở mức trong suốt thấp, bảo đảm WCAG không còn hiệu lực.** 15 bài trong
`test_mau_sac.py` đo chữ trên bốn bề mặt panel; khi panel đã trong suốt thì
không còn bề mặt nào để đo, chữ nằm thẳng trên ảnh. Chữ trong card vẫn an toàn,
nhưng nhãn nhóm và tiêu đề panel thì không. Blur 16 và vignette giúp nhiều,
nhưng đây là đánh đổi có thật và người kéo thanh là người chịu.

---

## Bốn trạng thái của một lần clone

| Trạng thái | Nghĩa |
|---|---|
| **Xong** | Đã đọc và ghi xong |
| **Không đổi** | File Excel y hệt lần trước, không làm gì cả |
| **Cần xem lại** | Cấu trúc cột đã đổi — **không ghi gì**, chờ bạn xử lý |
| **Lỗi** | Không đọc được file, hoặc hỏng giữa lúc ghi, lý do hiện trong chi tiết |

**Hỏng giữa lúc ghi thì không có gì bị ghi dở.** Phần ghi dữ liệu nằm trong một
savepoint: lỗi ở dòng thứ 1.000 thì 999 dòng trước quay về như cũ, còn lần chạy
vẫn ở lại trong Lịch sử với trạng thái **Lỗi** và lý do thật.

**"Không đổi" so bằng mã băm nội dung file, không phải theo giờ sửa.** Mở Excel
rồi đóng mà không sửa gì vẫn làm đổi giờ sửa — nếu so theo giờ thì mỗi lần mở
file là một lần clone rỗng.

Excel đang mở nên khoá file cũng không sao: tool copy ra chỗ tạm rồi đọc bản copy.

---

## Khi bạn đổi cấu trúc cột trong Excel

| Việc bạn làm | Tool phản ứng |
|---|---|
| **Thêm cột mới** | Tự nuốt vào phần mở rộng. Không vỡ, vẫn tra cứu được. Cột hiện ở cuối panel chi tiết, mục "Cột ngoài danh sách". |
| **Đổi tên cột phụ** | Cột cũ coi như mất, cột mới vào phần mở rộng. Có ghi nhận trong màn hình Lịch sử. Ngoại lệ: các cột có tên cũ trong bảng "Tên cũ và mẫu" (mục Cấu trúc dữ liệu) vẫn nhận tên cũ, và `SO <năm>` nhận theo mẫu. |
| **Đổi tên cột `Model` hoặc `Hãng`** | **Dừng hẳn, không ghi một ô nào.** Trạng thái "Cần xem lại". |
| **Xoá bớt dòng** | SKU đó **không bị xoá** khỏi DB, chỉ đánh dấu đã rời khỏi Excel và **biến khỏi mọi tra cứu, danh sách và file xuất**. Đưa lại vào thì tự bật lại. |
| **Hai dòng cùng mã** | Dòng trên thắng, dòng dưới bị bỏ qua kèm cảnh báo có số dòng. |

Điều thứ ba là có chủ đích. Nếu cột `Model` bị đổi tên, tool mất khoá đối chiếu
và sẽ coi toàn bộ danh mục là mới toanh. Dừng lại và hỏi là hành vi đúng duy nhất.

---

## Dữ liệu nằm ở đâu

| Thứ | Chỗ |
|---|---|
| Cơ sở dữ liệu | `data/productplanner.db` |
| Việc và nhật ký (khung Việc) | `data/todo.db` — **không dựng lại được từ Excel** |
| Lần bốc BOM, dòng, bài học (khung BOM) | `data/bom.db` — **không dựng lại được** |
| Lần xuất phiếu đặt hàng, dòng từng lần (khung Đặt hàng) | `data/dat_hang.db` — **không dựng lại được** |
| Nhật ký khi clone bằng script | `data/clone.log` |
| Bản sao lưu trước mỗi lần nâng cấp DB | `data/productplanner-v<phiên bản cũ>.bak` |
| File đã xuất | `outputs/ketqua-YYMMDD.xlsx`, `outputs/BOM_<tên>_YYMMDD.xlsx`, `outputs/DNMH_TrinhChieu_YYMMDD.xlsx`, `outputs/DNMH_TrinhKy_YYMMDD.xlsx`, `outputs/check_ERP_YYMMDD.xlsx`, `outputs/PL_YYMMDD.xlsx` |

**Sao lưu:** **thoát hẳn tool** (khay → Thoát hẳn) rồi copy `data/productplanner.db`
đi chỗ khác. DB chạy ở chế độ WAL: lúc tool đang mở, phần ghi gần nhất còn nằm
trong `productplanner.db-wal`, copy riêng file `.db` là thiếu. Thoát hẳn thì
SQLite gộp `-wal` vào `.db` và xoá nó. **Khôi phục:** thoát hẳn tool rồi chép trở lại.

`productplanner.db` không cần sao lưu gấp — dữ liệu gốc luôn nằm trong file
Excel, xoá cả DB đi thì lần clone sau dựng lại được toàn bộ. Thứ mất là lịch sử
thay đổi, và **mã gắn vào việc** (xem dưới).

**`data/todo.db` thì khác: không có nguồn nào dựng lại.** Việc, nhật ký tiến độ
và mã gắn chỉ nằm ở đó, nên phải sao lưu riêng: **thoát hẳn tool** (chuột phải
icon khay → Thoát hẳn; bấm X chỉ thu về khay, server vẫn giữ file), rồi copy
`todo.db` đi chỗ khác (file đơn, không có `-wal`/`-shm`; copy lúc tool đang chạy
có thể bắt đúng lúc đang ghi). Khôi phục: thoát hẳn tool rồi chép đè. `git` bỏ qua cả thư mục
`data/`. Chưa có bước nâng cấp nào cho `todo.db` (`TODO_SCHEMA_VERSION = 1`).

**`data/bom.db` cũng vậy:** bài học bạn đã duyệt và lịch sử bốc BOM chỉ nằm ở
đó. Sao lưu cùng cách với `todo.db` (thoát hẳn tool rồi copy). Xoá nó thì lần
mở sau tạo lại với bài học nạp sẵn — mất mọi bài đã duyệt. Bài học ghi nhớ trỏ
tới `sku_id`, nên cùng rủi ro "xoá `productplanner.db` rồi clone lại" như khung
Việc. `BOM_SCHEMA_VERSION = 1`.

**`data/dat_hang.db` cũng vậy:** lịch sử các lần xuất phiếu đặt hàng (và cột
"Đặt lần trước") chỉ nằm ở đó; sao lưu cùng cách. Hỏng hay mất thì khung Đặt
hàng vẫn Review được, chỉ báo lỗi ở Lịch sử / Xuất. `DH_SCHEMA_VERSION = 1`.

**Mọi file database (`*.db`, `*.sqlite*`, `*.bak`)
đều bị `.gitignore` chặn ở mọi thư mục** — danh mục, giá, tồn và BOM của khách
không bao giờ lên git; test khung BOM dùng danh mục mockup
(`tests/fixtures/bom/danh_muc_mau.json`, mã bịa).

**Việc nối với model qua `sku_id`**, không có khoá ngoại xuyên file. `sku_id`
bất biến chừng nào còn dùng cùng một `productplanner.db`; **xoá DB đó rồi
clone lại thì `sku_id` được cấp lại từ đầu** — mã gắn trong Việc có thể trỏ
sang model khác, hoặc hiện "mã #id không còn" (gỡ chip đi được). Đây là lý do
duy nhất khiến "xoá DB cho sạch" không vô hại với khung Việc.

**Nâng cấp DB qua các bản là một chiều.** DB tự nâng cấp lúc mở, tới đúng
phiên bản code đang chạy (`SCHEMA_VERSION`), không cần thao tác gì thêm.

**v1 → v2:** lần mở đầu tiên với bản có changelog xoá bảng `cell_changes` cũ,
thêm năm cột theo dõi, điền lại từ `extra`, rồi VACUUM thu gọn file.

**v2 → v3:** thêm ba cột tồn kho `stock_mb`/`stock_mn`/`stock_total`, bảng
`stock_changes`, cột `sync_runs.stock_changed`. Không xoá gì nên không
VACUUM. Lần clone đầu sau nâng cấp báo mọi dòng là "sửa" (`row_hash` đổi vì
thêm ba khoá vào `CORE_KEYS`), 0 sự kiện, 0 tồn kho — bình thường.

**v3 → v4:** thêm 20 cột (bốn cột chi phí bằng tiền, SO T1–T12, SO cả năm,
Tần suất, Số tháng bán hàng, Trạng thái), điền từ `extra` theo đúng kiểu của
từng cột (`Trạng thái` là chữ). Khoá `Total` cũ trong `extra` không khớp mẫu
`SO <năm>` nên nằm lại đó tới lần clone kế, khi `SO cả năm` được điền từ
Excel. Lần clone đầu sau nâng cấp báo mọi dòng là "sửa" — `row_hash` giờ tính
trên 75 cột — 0 sự kiện, 0 tồn kho, bình thường.

**v4 → v5:** thêm cột **Quy cách thùng** (`carton_qty`) — Excel 23/9 chiều
tách "quy cách đóng gói" thành quy cách hộp và quy cách thùng.

**v5 → v6:** thêm cột **Hàng đang về** (`incoming_qty`, cột lõi, điền lại từ
`extra` — người dùng thêm cột này vào Master_Data 19/10) và `reserved_qty` (KD
giữ hàng, đọc từ sheet `Stockuptodate` mỗi lần clone, không phải cột Excel nên
không nằm trong `row_hash`). Cho khung Đặt hàng. Lần clone đầu sau nâng cấp
báo mọi dòng là "sửa" (`row_hash` giờ có thêm `incoming_qty`), 0 ô đổi, 0 sự
kiện — bình thường, như các lần nâng trước (thử trên bản sao DB thật 20/10:
2.534 dòng "sửa", lần clone sau 0).

**Mọi lần nâng phiên bản đều tự sao lưu trước.** DB được chép (bằng SQLite
backup, an toàn với WAL) ra `data/productplanner-v<phiên bản cũ>.bak` — ví dụ
`-v3.bak`, `-v4.bak` — trước khi đụng tới cấu trúc. Bản sao ghi ra file tạm
rồi mới đổi tên, nên hỏng giữa chừng (đầy đĩa, bị khoá file) không để lại một
bản dở mang đúng tên đó. Đã có file cùng tên thì bản mới mang thêm hậu tố thời
gian — không bao giờ ghi đè. Khôi phục: thoát hẳn tool (khay → Thoát hẳn), **xoá `productplanner.db-wal` và
`productplanner.db-shm` nếu có**, rồi chép `.bak` đè lên `productplanner.db`.
Bỏ sót hai file đó thì SQLite có thể chép lại những trang v4 còn nằm trong
`-wal` lên bản cũ vừa khôi phục, và file hỏng.

**Đừng chạy bản cũ trên DB đã nâng cấp.** Bản cũ từ chối mở DB mới hơn, cùng cách
bản v2 từ chối DB v3 dưới đây.

**Với DB v3:** Bản v2 từ chối mở, báo
"DB phiên bản 3 mới hơn bản code này (2) — cập nhật Product Planner": khôi
phục bản sao lưu hoặc cập nhật lên bản mới. Chỉ bản v1 mới mở được — nó tạo
lại `cell_changes` và ghi tồn kho ngược vào `extra`; bản v3 mở lại sẽ dọn
`cell_changes` và điền lại cả tám cột (năm cột giá, ba cột tồn kho) từ
`extra`. Muốn giữ lịch sử cũ thì copy `data/productplanner.db` đi chỗ khác
TRƯỚC khi mở bằng bản mới.

---

## Cấu trúc dữ liệu

77 cột được ánh xạ sang tên kỹ thuật ổn định, chia mười một nhóm: định danh,
mô tả, đóng gói (hộp và thùng), tài liệu, giá nhập (kể cả bốn cột chi phí bán hàng bằng
tiền), giá bán, **tồn kho**, **doanh số** (SO T1–T12, SO cả năm), **tình trạng
bán** (Tần suất, Số tháng bán hàng, Trạng thái), phân quyền Tủ Bảng, phân quyền
Đại Lý.

Nhóm **Tồn kho** là ba cột `stock_mb`/`stock_mn`/`stock_total` (Miền Bắc /
Miền Nam / Tổng tồn kho) — xem mục Tồn kho ở trên — cộng `incoming_qty` (Hàng
đang về, từ v6; không ghi lịch sử). Thay đổi ở ba cột này đi vào bảng
riêng `stock_changes`, không phải `changes`.

Hiện **không còn cột nào nằm trong phần mở rộng**. Cột Excel thêm sau này vẫn
vào đó như cũ — clone đủ, tra được, chỉ chưa có tên riêng.

**Tên cũ và mẫu.** Ngoài nhãn chính, một cột lõi có thể nhận thêm tên cũ và một
mẫu. Tên cũ đang nhận:

| Cột | Tên hiện tại trong Excel | Tên cũ vẫn nhận |
|---|---|---|
| `pack_qty` | Quy cách hộp (pcs/box) | Quy cách đóng gói (pcs) |
| `weight_carton_kg` | Trọng lượng thùng (kg) | Trọng lượng kiện hàng (kg) |
| `carton_l_cm` / `_w_` / `_h_` | Chiều dài / rộng / cao thùng (cm) | … kiện hàng (cm) |
| `image` | Image | Hình ảnh |
| `stock_total` | Tổng tồn kho | Tổng |

`carton_qty` — **Quy cách thùng (pcs/carton)** — là cột mới từ v5. `so_total` nhận mọi
tiêu đề bắt đầu bằng `SO <năm>` — `SO 2026 (Updating)`, `SO 2027` — vì tên cột
này đổi mỗi năm; `SO T1` thì không khớp. Thứ tự ưu tiên: nhãn chính → tên cũ →
mẫu. Hai cột cùng khớp nhãn hay tên cũ là tiêu đề lặp (cột sau bị bỏ, có báo);
hai cột cùng khớp MẪU thì không phải lặp — `SO 2025` cạnh `SO 2026` là hai cột
khác nhau — nên **năm mới nhất** thành `SO cả năm` (dù nằm trái hay phải), cột
năm cũ vào phần mở rộng, không mất. Clone và nâng cấp DB dùng
chung một hàm so.

Bảy cột trong `TRACKED_KEYS` là những cột được ghi changelog. Ba cột tồn kho
không nằm trong đó — chúng có bảng lịch sử riêng.

**Vị trí 16 cột lợi nhuận phân quyền được dò động, không ghi cứng.** Excel dùng
lặp đúng bốn tiêu đề `TBP`/`BUH`/`GDKD`/`TGD` cho hai khối, nên tên cột không đủ
để phân biệt. Tool tìm mẫu tám tên liên tiếp trong hàng tiêu đề, rồi đọc tiêu đề
khối ở hàng 1 để biết khối nào là Tủ Bảng. Chèn thêm cột ở bất kỳ đâu cũng không
phá được cách này.

Bản trước ghi cứng chữ cột và đã hỏng đúng như vậy: Excel chèn hai cột `Stock bán
được` vào vị trí T–U, đẩy mọi thứ sang phải hai cột, và 16 cột phân quyền rỗng
suốt 20 lần clone mà không ai biết. Tám cột lợi nhuận Tủ Bảng còn mất hẳn — chúng
rơi vào phần mở rộng và bị khối Đại Lý trùng tên ghi đè.

**Nhãn phần mở rộng luôn duy nhất.** Hai cột cùng tên thì cột sau mang thêm chữ
cột: `TBP (AX)`. Không có nó thì cột sau đè cột trước, im lặng.

Mỗi SKU có một `sku_id` **không bao giờ đổi**, kể cả khi bạn sửa chính tả mã
hàng trong Excel. Đây là móc để các tính năng sau này — tồn kho, vận chuyển,
báo giá — bám vào.

Ánh xạ nằm trong `app/columns.py`. Muốn đưa một cột từ phần mở rộng thành cột
chính thức thì thêm một dòng vào đó.

Con số hiện tại không chép cứng vào tài liệu này. Chúng nằm ở đâu:

- **Tổng số SKU** — tiêu đề trên cùng, cạnh tên tool. Chỉ đếm SKU **đang có**
  trong Excel; thẻ hãng ở Tổng quan và các ô lọc cũng vậy.
- **Lần clone gần nhất** — hai chỗ: dải dưới cùng khung Tổng quan, và khung
  Lịch sử.

---

## Cửa sổ và setting

App luôn chạy ở `http://127.0.0.1:8760` — cổng cố định, không dò. Nếu cổng bị
chương trình khác chiếm, app báo và thoát chứ không tự lên cổng khác. Bản
trước dò cổng trống, và mỗi lần lên cổng mới là trình duyệt coi đó là một site
khác: mọi setting biến mất. Đó là lý do duy nhất khiến setting "tự reset".

**Setting giao diện nằm trong `data/productplanner.db`**, bảng `settings`,
khoá `ui.*`: nền sáng/tối, bốn thanh hình học, trong suốt, làm mờ, nền
động/tĩnh, và kích thước · vị trí · trạng thái phóng to của cửa sổ (`ui.window`,
lưu mỗi lần ẩn về khay và lúc thoát). Không còn gì trong trình duyệt. Sao lưu DB
là sao lưu luôn setting.

Thanh trượt gửi giá trị **ngay khi thả chuột**; lúc đang kéo thì gom 250ms một
lần. Thoát hẳn ngay sau khi thả vẫn không mất gì — server chờ request đang
dở xong rồi mới tắt.

Setting cũ lưu trong Chrome/Edge **không mang sang được**: cửa sổ mới dùng
WebView2 với profile riêng. Chỉnh lại một lần là xong.

Trạng thái làm việc — khung đang mở, từ khoá, bộ lọc, danh sách mã đã dán —
**không** được nhớ. Mở lại là về Tổng quan.

Muốn chạy giao diện bằng `npm run dev` thì dựng riêng API: `python -m app.server`.

---

## Chạy kiểm thử

**835 test Python** — logic clone, tra cứu, API, cửa sổ/khay/setting, khung BOM, khung Đặt hàng, khung P&L, và quét mã nguồn (test BOM trên dữ liệu thật ngoài git tự bỏ qua khi máy không có dữ liệu đó):

```
python -m unittest discover -s tests
```

| File | Số test | Nội dung |
|---|---|---|
| `test_giao_dien.py` | 51 | Quét mã nguồn: không gọi mạng, hình học trống xoay, truy cập được, bất biến git, điểm ngắt điện thoại, mọi biến CSS đều được khai báo, `pystray`/`PIL` chỉ import trong `tray.py` |
| `test_tong_quan.py` | 27 | Ba nhóm chỉ số, giá trị tồn theo hãng, chỉ đọc |
| `test_clone.py` | 34 | Phát hiện sự kiện model, tham số dòng 2, vòng đời SKU, chống trôi cấu trúc cột |
| `test_clone_savepoint.py` | 4 | Clone hỏng giữa chừng: dữ liệu quay về, lần chạy vẫn ghi FAILED kèm lý do thật |
| `test_cot_phan_quyen.py` | 14 | Dò khối phân quyền, nhãn extra duy nhất, bất biến không mất cột |
| `test_cot_theo_doi.py` | 6 | Bảy cột theo dõi, năm cột lõi mới, coerce |
| `test_db_migrate.py` | 25 | Nâng cấp v1→v2→v3→v4→v5→v6, bản sao hỏng giữa chừng không để lại file dở: xoá cell_changes, điền cột từ extra theo kiểu, thêm cột/bảng tồn kho, sao lưu không ghi đè, VACUUM chỉ ở v1→v2, chạy lại được |
| `test_cot_mo_rong.py` | 12 | 20 cột thành cột lõi, khối Đóng gói đổi tên (thùng/hộp/Image) và tên cũ, tên cũ `Tổng`, mẫu `SO <năm>`, hai cột cùng khớp mẫu lấy năm mới nhất và không mất cột kia |
| `test_trang_thai.py` | 9 | Lọc trạng thái và có tổng tồn (trống khác 0), facets, dữ liệu biểu đồ khớp tile tổng và khớp số dòng khi bấm |
| `test_ton_kho.py` | 30 | Ba cột tồn kho, sắp xếp theo hãng, bộ lọc dùng chung với Kết quả |
| `test_stock_api.py` | 21 | Danh sách tồn kho, lịch sử một SKU, tổng hợp, giá trị tồn bằng tiền |
| `test_tra_nhieu_ma.py` | 20 | Tra danh sách mã, mã không có, mã lặp, giới hạn 500 |
| `test_mau_sac.py` | 18 | Tương phản WCAG AA hai bản nền, ΔE màu hãng, nền sáng mặc định, nút chính giữ màu khi rê chuột và khi tắt hiệu ứng trong suốt |
| `test_sap_xep.py` | 14 | Sắp xếp có hướng, ô trống xuống cuối, chống injection |
| `test_xuat_file.py` | 45 | Kiểu ô, trống vs `N/A`, chống ghi đè, cột dựng theo lựa chọn, Model luôn đứng đầu, giữ thứ tự dán |
| `test_api.py` | 30 | Định tuyến JSON, quét mã nguồn bảo vệ file `.xlsx` (chỉ `export.py` và `pl.py` được ghi workbook, `pl.py` chỉ ghi vào `outputs/`), chín route `todo_*` qua API (vòng đời một việc, lỗi 400, chưa nối `todo.db`, `import_note` trả đúng một lần), `overview.todo` và tóm tắt việc lỗi không làm hỏng Tổng quan |
| `test_search.py` | 17 | Tìm kiếm, lọc, dấu câu tách token, SKU đã rời bị loại |
| `test_phuc_vu_build.py` | 14 | Kiểu MIME, SPA fallback, hàng rào thư mục, cache |
| `test_server.py` | 35 | Phục vụ file tĩnh, gọi API đa luồng, chặn đường dẫn lạ, lệnh Tailscale chỉ tại máy, chỉ trả lời chính app (Host / Content-Type / Origin — CSRF, DNS rebinding), đổi nguồn / Xuất / Mở thư mục chỉ tại máy, `clone_now` bỏ qua đường dẫn gửi kèm, nối `todo.db` cạnh DB chính (test không đọc `TodoList.txt` thật), nhập `TodoList.txt` đúng một lần ở cấu hình mặc định, `todo.db` hỏng vẫn chạy, cổng bận thì không nối và không nhập |
| `test_tailscale.py` | 26 | Công tắc Tailscale: mọi lý do lỗi, chạy lại cờ gợi ý, link bật HTTPS, tắt, ngắt khi đóng |
| `test_ui_settings.py` | 31 | Khoá ui.*, kiểm tra hợp lệ (cả model/effort/công tắc Claude của BOM), cột xuất file, đọc/ghi |
| `test_desktop.py` | 77 | Dò app đang chạy, hình học cửa sổ, theo dõi phóng to, main(), huỷ lần bốc BOM rồi ngắt Tailscale khi thoát, thu về khay (bấm X ẩn, Thoát hẳn, tắt máy, khay chết, không khay thì đóng như cũ, khay chỉ dựng sau khi cửa sổ hiện, bấm Mở ngay sau X không bị ẩn lại, đưa cửa sổ lên chạy trọn trên luồng giao diện) |
| `test_todo.py` | 42 | `todo.db`: nối lại được, file hỏng không ném; tạo/sửa/xoá việc, kiểm tra tên và ngày (chỉ năm 2000–2099), chống ghi đè theo `updated_at`; nhật ký (xoá việc xoá cả nhật ký và mã, `touched_at` khác `updated_at`); `classify` ở các biên; tóm tắt, sắp mặc định, lọc không dấu; gắn/gỡ mã (đã rời Excel, không còn trong DB); nhập `TodoList.txt` thật (BOM/CRLF, dòng sai mẫu, một giao dịch, không nhập lần hai, báo kết quả một lần) |
| `test_tray.py` | 12 | Icon khay bằng pystray giả: menu hai mục, callback chạy ngoài luồng pystray (chống deadlock khi bấm Mở), `stop()` không bị đọc thành khay chết, lỗi/quá hạn/thiếu pystray thì không có khay, icon 64×64 |
| `test_bom_kho.py` | 12 | `bom.db`: nối, bài học nạp sẵn, vòng đời đề xuất → chờ duyệt / tăng số lần / sửa bài cũ / bị bỏ, bật-tắt, lần chạy dở thành `failed` khi mở lại |
| `test_bom_doc.py` | 13 | Đọc Excel/CSV/chữ dán (cột STT, ĐVT, hàng tiêu đề khi dán): dò cột theo chữ không dấu, SL "1,478" / "10 cái", dòng nhóm, JSON từ Claude |
| `test_bom_khop.py` | 20 | Khớp mã trên danh mục mockup: loại, cực, dòng, kA, MCCB chỉnh dòng, ngang nhau → `kiem`, mặc định, giải mã, ghi nhớ, phụ kiện (cuộn cắt theo MCCB dòng trên, CT, tụ, đèn báo, SPD, đồng hồ) |
| `test_bom_mcp.py` | 8 | Bộ công cụ tra cứu MCP chỉ-đọc qua stdio thật: `tim_ma`, `xem_ma`, `bai_hoc`, không ghi được DB |
| `test_bom_cham.py` | 14 | Chọn dòng gửi, lời nhắn kèm ứng viên, kiểm câu trả lời (mã không có bị bỏ, đổi loại → `kiem`, dòng không chấm), chia lô 60, lô lỗi, Huỷ ném tiếp, điểm |
| `test_bom_claude.py` | 16 | `claude -p` giả: bộ cờ, dữ liệu qua stdin, kiểm phiên bản/đăng nhập, sai khuôn, hết giờ, Huỷ giết cả cây tiến trình, dịch lỗi; nút Đăng nhập mở cửa sổ mới `cmd /k claude auth login` (lệnh cố định), không có claude / không phải Windows / bị chặn thì báo lỗi |
| `test_bom_xuat.py` | 9 | Excel hai sheet, công thức thành tiền/tổng, chữ mở đầu "=" giữ là chữ, dòng Claude thêm `3a`, tên file hợp lệ, không ghi đè |
| `test_bom_api.py` | 22 | Một lần chạy đủ bước qua API: không cần Claude, có chấm, chấm toàn bộ có điểm, Claude lỗi vẫn ghi Excel, ảnh không có Claude báo lỗi, Huỷ không ghi file, đang chạy thì từ chối, kiểm đầu vào, route bài học/lịch sử, chặn qua Tailscale |
| `test_bom_that.py` | 4 | Dữ liệu thật ngoài git (`data/bom_mau/`): BOM Chint 23/23, mốc testbaogia — tự bỏ qua khi thiếu |
| `test_bom_them.py` | 16 | Tắt Claude (không gọi, chặn ảnh/PDF, setting bool), "Lần chạy #id" ở Tóm tắt, bài học nhập tay (duyệt luôn, bài cũ tắt, bật lại bài đã bỏ, từ chối giá trị sai), tìm mã, học từ Excel đã sửa (theo dòng Lần chạy hoặc tên file, mã lạ), xoá lần chạy / tất cả / lần đang chạy, xoá bài học |
| `test_dat_hang_du_lieu.py` | 5 | Cột Hàng đang về, KD giữ từ `Stockuptodate` (có / thiếu sheet → `NO_STOCK_SHEET`, clone vẫn OK), không sinh "sửa" giả, migrate v5→v6 điền `incoming_qty` từ extra |
| `test_dat_hang_tinh.py` | 10 | Tách dòng dán (tab, số cuối dòng, `1,478`, SL ≤ 0, dòng thiếu Model báo thiếu mã), tháng bán qua năm, gộp trùng, khớp chuẩn hoá + gợi ý, chọn gợi ý gộp, đèn ở biên, plan cao |
| `test_dat_hang_kho.py` | 6 | `dat_hang.db`: nối lại không mất dữ liệu, lịch sử mới nhất trước, "đặt lần trước", xoá lần xuất (cả dòng), file hỏng, server nối cạnh DB chính |
| `test_dat_hang_xuat.py` | 8 | Mẫu sạch (không liên kết ngoài), tên file + `-2`, TRÌNH CHIẾU 3 / 65 / 120 dòng (công thức, tiêu đề tháng, khối phê duyệt, định dạng có điều kiện), TRÌNH KÝ 30 dòng, check_ERP, chữ mở đầu "=" giữ là chữ |
| `test_dat_hang_api.py` | 16 | Review (đèn, lỗi nhập, tháng plan sai, kho hỏng), Xuất lấy số từ DB dù client gửi số khác, tick dòng Đủ, chặn SL ≤ 0 / không có gì để xuất, lịch sử, xoá lịch sử từng lần / tất cả (file Excel giữ), setting người đề nghị ≤ 60 ký tự, năm route 403 qua Tailscale |
| `test_bom_review.py` | 18 | Các lỗi bắt được ở lần review cuối: số cực ghi "3 pha"/"4 poles", thiếu cực/dòng/tiếp điểm không được `chac`, thiết bị viết hoa không SL không thành dòng nhóm, bài học sai kiểu hoặc regex lặp lồng bị loại và không làm hỏng cả BOM, ghi nhớ theo mã gốc lệch thông số → `kiem`, Claude đổi loại khi script không có mã, điểm theo đúng spec |
| `test_pl.py` | 12 | Tính P&L trên Master mockup: thành tiền / vốn / tổng / VAT / profit / %, SL trống = 1, có SL thiếu giá, mã không có / chưa có giá vốn không vào tổng nào, dòng tiêu đề Excel lỡ dán, giá định dạng tiền (`₫`, `đ`, `VND`), khớp không phân biệt hoa/khoảng trắng, mã trùng giữ hai dòng, số âm / 0, dòng lỗ, thiếu Model, mã đã rời Master |
| `test_pl_xuat.py` | 5 | `PL_YYMMDD.xlsx`: tên + `-2`, công thức từng cột và khối tổng trỏ đúng ô thuế suất, dòng chưa tính để trống, định dạng có điều kiện, chữ "=" giữ là chữ, lưu lỗi không để file dở, LibreOffice tính ra đúng số |
| `test_pl_api.py` | 7 | `pl_tinh` / `pl_xuat` / `pl_mo`: tổng, dòng sai kiểu → 400, Xuất lấy giá vốn từ DB dù client gửi số khác, không có dòng tính được → 400, tên file lạ, ba route 403 qua Tailscale |

**421 test giao diện** chạy trên DOM giả lập (trong đó 39 test khung BOM, `bom.test.tsx`; 24 test khung Đặt hàng, `dat-hang.test.tsx`; 7 test khung P&L, `pl.test.tsx`; 8 test bảng nhập dùng chung, `bang-nhap.test.tsx`):

```
cd frontend && npm install && npm test
```

Trong đó **30 test hình học trống xoay** (`hinh-hoc.test.ts`) đọc thẳng `tokens.css` và kiểm bất
đẳng thức `ANG > 2·atan(Ws / 2P)` ở mọi breakpoint. Đây là loại lỗi không test
hành vi nào bắt được: panel vẫn render, vẫn bấm được, vẫn 60fps — chỉ là chúng
đè lên nhau. Bản đầu sai đúng 2,1 độ và hai panel chồng nhau 40px.

Ba bộ bắt ba loại lỗi khác nhau. Vài lỗi thật đã bị bắt trong lúc dựng:

| Lỗi | Bắt bởi |
|---|---|
| `None` trong danh sách mã bị `str()` biến thành chuỗi `"None"` rồi tra như mã thật | Python |
| `brands.ts` trỏ tới tên token cũ, chấm màu hãng không hiện màu nào | Python, quét nguồn |
| Panel ở xa bị `aria-hidden`, trình đọc màn hình không tới được | Vitest |
| Lỗi nạp dữ liệu làm biến mất luôn ô tìm kiếm và nút Clone | Vitest |
| Chữ trắng trên nút chính chỉ đạt 2,9:1 | Python, tính tương phản |
| Rê chuột lên nút chính (Clone, Bốc BOM, Xuất…) hoặc tắt hiệu ứng trong suốt của Windows: nền thành sáng/đặc, chữ còn 1,1:1 — luật `.btn:hover` nặng hơn `.btn--go` | đo thật bằng Playwright, rồi test Python đọc luật CSS |
| Panel chồng nhau vì góc đặt nhỏ hơn góc panel chiếm | test hình học |
| DB 37MB lọt vào git, hoặc `web/` quên không commit | Python, đọc `git ls-files` |
| Excel chèn hai cột làm 16 cột phân quyền rỗng suốt 20 lần clone | test bất biến |
| Card và popover "đục" vẫn loãng theo thanh Trong suốt: ghim `--panel-op: 1` trên phần tử con vô tác dụng vì `--panel-a` đã tính xong ở `<html>` | đo thật bằng Playwright, rồi test Python |
| Pill "Không đổi" trắng trên trắng, chữ ô trống gần như vô hình, nền lớp nổi cảnh báo trong suốt — CSS trỏ tới biến không tồn tại hoặc dùng màu nền làm màu chữ | Python, quét biến CSS |

---

## Cần gì để chạy

**Để dùng tool:** Python 3.10 trở lên, cộng `openpyxl`, `pywebview`, `pystray`
và `Pillow` (`pip install -r requirements.txt`), và WebView2 Runtime. **Không cần cài Node** —
giao diện đã được build sẵn trong `web/`.

**Để dùng khung BOM với Claude** (không bắt buộc): Claude Code ≥ 2.1.259 đã
đăng nhập bằng `claude auth login` — xem [Cài Claude Code](#cài-claude-code-một-lần).

Hai bộ phông chữ nằm trong `web/fonts/` (~140KB) và được nhúng thẳng, không gọi
mạng. **Copy thư mục đi nơi khác thì phải mang theo cả `web/fonts/`**, thiếu nó
giao diện rơi về phông hệ thống và dấu tiếng Việt hiển thị kém ở cỡ chữ nhỏ.

**Để sửa giao diện:** thêm Node 20 trở lên. Nguồn React nằm trong `frontend/`,
build ra `web/`.

```
cd frontend
npm install
npm run build     # dựng lại web/
npm run dev       # cổng 5199, cần tool Python chạy song song để có API
```

**Không sửa file trong `web/` bằng tay** — lần build sau ghi đè hết.

---

## Cấu trúc thư mục

```
productplanner/
├── .gitignore             ← bỏ data/, outputs/, mọi file database, node_modules, __pycache__
├── ProductPlanner.pyw     ← double-click để chạy
├── chay.py                ← bản có console, dùng khi cần xem lỗi
├── requirements.txt       ← openpyxl, pywebview, pystray, Pillow
├── app/
│   ├── columns.py         ← ánh xạ cột Excel, file quan trọng nhất
│   ├── clone.py           ← đọc Excel, so sánh, ghi
│   ├── db.py              ← schema bảy bảng, normalize_model
│   ├── search.py          ← tra cứu, lọc, sắp xếp
│   ├── history.py         ← lịch sử clone, tua ngược changelog
│   ├── overview.py        ← ba nhóm chỉ số, chỉ đọc
│   ├── stock.py           ← danh sách tồn kho, lịch sử một SKU
│   ├── todo.py            ← khung Việc: todo.db, nhóm nhắc, nhật ký, nhập TodoList.txt
│   ├── bom/               ← khung BOM: khớp mã, gọi Claude, bài học, Excel (xem Sơ đồ module)
│   ├── dat_hang/          ← khung Đặt hàng: review theo sale plan, ghi phiếu từ mẫu (mau/)
│   ├── pl.py              ← khung P&L: tính lời lãi một báo giá, ghi PL_YYMMDD.xlsx bằng công thức
│   ├── export.py          ← dựng bảng và ghi .xlsx vào outputs/
│   ├── api.py             ← bảng ROUTES: 53 endpoint JSON (+ 2 endpoint vòng đời ở server.py)
│   ├── ui_settings.py     ← setting ui.*
│   ├── desktop.py         ← điểm vào: cửa sổ, một app, thu về khay
│   ├── tray.py            ← icon khay hệ thống (pystray)
│   └── server.py          ← HTTP server localhost
├── scripts/
│   ├── clone_daily.py     ← clone từ dòng lệnh, không cần mở app
│   ├── thu_claude_bom.py  ← thử bộ cờ `claude -p` của khung BOM trên máy thật
│   └── lam_sach_mau_dat_hang.py ← làm sạch hai mẫu phiếu đề nghị mua hàng vào app/dat_hang/mau/
├── frontend/              ← NGUỒN React, cần Node để build
│   ├── public/bg/         ← ảnh nền sakura.webp, build copy sang web/bg/
│   └── src/
│       ├── app/           ← shell, state toàn cục
│       ├── cockpit/       ← trống xoay, CSS 3D thuần
│       ├── components/    ← danh sách, toast, nền, error boundary, bảng nhập dùng chung
│       ├── features/      ← overview · issues · search · history · stock · todo · bom · dathang · pl
│       ├── services/      ← api · types · storage · format · brands (màu hãng) · clipboard · runStatus · useNarrow · useBackClose
│       ├── styles/        ← tokens (hai nền) · global · fonts
│       └── test/          ← 421 test Vitest
├── web/                   ← BẢN BUILD, server phục vụ thư mục này
├── data/                  ← productplanner.db, todo.db + bom.db + dat_hang.db (SAO LƯU RIÊNG) và nhật ký (git bỏ qua)
├── outputs/               ← file .xlsx đã xuất (git bỏ qua)
├── docs/
│   ├── bugs/              ← lỗi đã gặp: nguyên nhân gốc, cách sửa, bài học
│   └── superpowers/       ← specs/ (thiết kế) · plans/ (kế hoạch triển khai)
└── tests/                 ← 835 test Python (BOM: danh mục mockup trong fixtures/bom/)
```

Hai thư mục dễ nhầm: **`frontend/`** là nguồn bạn sửa, **`web/`** là bản build
sinh ra tự động từ nó. Sửa nhầm vào `web/` thì lần `npm run build` sau ghi đè
mất.
