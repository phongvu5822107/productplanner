# Product Planner

Clone sheet `Master_Data` của `Product Master Database.xlsx` sang SQLite, ghi lại model
thêm/xoá và thay đổi ở các cột quan trọng, tra cứu nhanh toàn bộ danh mục — kèm các khung
Tồn kho, Việc, BOM, Đặt hàng, P&L.

**Hiện trạng (11/11/2026):** app chỉ gồm backend Rust + giao diện React. Đã chuyển hẳn từ
bản Python ngày 10/11/2026, kiểm trên dữ liệu thật. **Mã Python cũ đã gỡ khỏi project, không
còn chạy được và không dùng tiếp** — chỉ còn trong lịch sử git (commit `7543b32` trở về trước).

| Phần | Công nghệ | Chỗ |
|---|---|---|
| Backend | Rust — một file chạy `ProductPlanner.exe`: cửa sổ WebView2 + icon khay + server HTTP `127.0.0.1:8760` | `rust/` |
| Giao diện | React + TypeScript (Vite) | `frontend/` (mã nguồn) → `web/` (bản build, app đọc từ đây) |
| Dữ liệu | SQLite + file xuất — chỉ nằm trên máy, không vào git | `data/`, `outputs/` |

- **File Excel là dữ liệu gốc. Tool chỉ đọc, không bao giờ ghi vào nó.**
- Chạy hoàn toàn trên máy, không gửi dữ liệu đi đâu — **trừ khung BOM khi bấm Bốc BOM có bật
  "Dùng Claude"**: dòng BOM, ứng viên (mã, thông số, tồn, giá List) và ảnh/PDF được gửi lên
  Claude bằng tài khoản Claude đã đăng nhập trên máy.

---

## Chạy

Double-click **`ProductPlanner.exe`**. Cần WebView2 Runtime (Windows 10/11 có sẵn); không cần
cài Python hay Node.

- **Bấm X = thu về khay**, không tắt: server và Tailscale chạy tiếp, giao diện giữ nguyên chỗ
  đang làm. Bấm icon khay, hoặc mở exe lần nữa → cửa sổ cũ hiện lại (không có cửa sổ thứ hai).
- **Tắt thật: chuột phải icon khay → Thoát hẳn.** Windows tắt máy thì app tắt theo. Không dựng
  được icon khay thì X là tắt hẳn.
- `ProductPlanner.exe --debug`: thêm cửa sổ console và DevTools (F12).
- Lối tắt Desktop: chuột phải `ProductPlanner.exe` → Send to → Desktop (create shortcut).
- Cổng 8760 cố định; bị chương trình khác chiếm thì app báo rồi thoát.

## Build

```powershell
.\build.bat
```

Cần [Rust](https://rustup.rs) (toolchain ≥ 1.97) và Visual Studio C++ Build Tools. Kết quả:
`ProductPlanner.exe` ở gốc thư mục (không vào git). **Thoát hẳn app trước khi build** —
Windows không ghi đè được exe đang chạy.

Build lại khi `rust/` đổi (ví dụ sau `git pull`). `web/` và `assets/` được đọc từ đĩa lúc
chạy: đổi hai thư mục này không cần build lại exe.

---

## Clone dữ liệu

App **không tự clone**. Dữ liệu chỉ đổi khi bấm nút **Clone** (thanh trên cùng) hoặc khi lịch
tự động chạy. Excel đang mở cũng clone được — tool copy file ra chỗ tạm rồi đọc bản copy.

| Trạng thái | Nghĩa |
|---|---|
| **Xong** | Đã đọc và ghi xong |
| **Không đổi** | Nội dung file y hệt lần trước (so bằng mã băm, không theo giờ sửa) — không làm gì |
| **Cần xem lại** | Cột `Model` hoặc `Hãng` bị đổi tên — **không ghi gì**, chờ xử lý |
| **Lỗi** | Không đọc được file hoặc hỏng giữa lúc ghi — không có gì bị ghi dở |

Thêm cột mới / đổi tên cột phụ: clone vẫn chạy, cột lạ hiện ở cuối card chi tiết. Dòng bị
xoá khỏi Excel: SKU không bị xoá khỏi DB, chỉ ẩn khỏi mọi tra cứu và file xuất; đưa lại thì
tự hiện. Hai dòng cùng mã: dòng trên thắng, dòng dưới bị bỏ qua kèm cảnh báo.

**Clone tự động** bằng Task Scheduler (8h–16h, cách 2 tiếng) — tạo lịch trong **cmd**:

```bat
schtasks /Create /TN "ProductPlanner Clone" /TR "\"C:\Users\user\Desktop\Product Agentic\productplanner\ProductPlanner.exe\" clone" /SC DAILY /ST 08:00 /RI 120 /DU 08:01 /F
```

Mã thoát của lệnh `clone`: `0` xong hoặc không đổi · `1` cần xem lại (hoặc không mở được DB) ·
`2` lỗi. Mỗi lần chạy ghi một dòng vào `data/clone.log` (tự cắt khi quá 512 KB). Nút Clone
**không** ghi vào `clone.log` — nguồn sự thật về mọi lần clone là khung **Lịch sử**.

**Đổi đường dẫn file Excel** (lưu trong DB, không có nút trong giao diện) — PowerShell, lúc
app đang mở:

```powershell
$b = [Text.Encoding]::UTF8.GetBytes((@{ source_path = 'C:\đường\dẫn\Product Master Database.xlsx' } | ConvertTo-Json))
Invoke-RestMethod http://127.0.0.1:8760/api/set_source -Method Post -ContentType 'application/json' -Body $b
```

---

## Một màn hình, tám khung

Không có menu: tám khung nằm trên một "trống xoay". Chuyển khung bằng cách bấm khung bên
cạnh, bấm nút ở thanh đáy, hoặc phím `←` `→`; bấm nút của khung đang mở để bung nó ra kín
màn hình. Trống tự xoay theo việc đang làm: gõ tìm kiếm → sang Kết quả, xoá hết từ khoá → về
Tổng quan.

Thanh trên cùng: ô tìm kiếm · nút **Tra nhiều mã** · công tắc **Từ xa** (Tailscale) · nền
sáng/tối · **Clone**.

| Khung | Làm gì |
|---|---|
| **Tổng quan** | Mở app là ở đây: giá trị tồn kho (Giá NK × tổng SL tồn) chung và theo hãng, số Việc cần xử lý, cảnh báo *Chưa có Giá List* / *Trùng mã*, biểu đồ Trạng thái tồn kho, lần clone gần nhất |
| **Kết quả** | Danh sách mã + tên · thông số · Giá List; sáu ô lọc (hãng, nhóm, series, trạng thái, ô trống, sắp xếp); bấm dòng mở card chi tiết (giá, đóng gói, lịch sử, việc liên quan, icon copy từng mục). **Tra nhiều mã**: dán tối đa 500 mã, giữ đúng thứ tự dán, mã không thấy vẫn nằm đúng chỗ. **Xuất** `.xlsx` có bảng chọn cột |
| **Lịch sử** | Mọi lần clone và sự kiện của từng lần: thêm / xoá model, đổi giá trị ở **bảy cột theo dõi** (FOB, % chi phí nhập khẩu, bốn cột % chi phí bán hàng, hệ số giá List), đổi tham số ở dòng 2 (tỷ giá, % chiết khấu) |
| **Tồn kho** | SKU đang có tồn: Hãng · Model · MB · MN · Tổng. Thay đổi tồn ghi vào bảng riêng, xem trong card của từng SKU |
| **Việc** | Việc có trạng thái, ưu tiên, hạn chót, ngày nhắc, nhật ký tiến độ, mã gắn kèm. Nhắc chỉ trong app: Quá hạn · Đến hạn · Sắp hạn (≤ 3 ngày) · Lâu không đụng (≥ 14 ngày). Xoá là xoá thật |
| **BOM** | BOM của khách (Excel, CSV, dán chữ; ảnh/PDF cần Claude; ≤ 20 MB) → bốc mã Tengen tương ứng → `BOM_*.xlsx` có giá và tồn. Luật trong code + **bài học đã duyệt** làm phần chính; bật **Dùng Claude** thì Claude chấm lại dòng chưa chắc và đề xuất bài học chờ duyệt |
| **Đặt hàng** | Dán Model · SL theo sale plan → **Review** (tồn, đang về, KD giữ, bán 3 tháng; đèn Đủ / Thiếu / Mã mới) → xuất phiếu Đề nghị mua hàng TRÌNH CHIẾU + TRÌNH KÝ, và `check_ERP` khi có mã mới |
| **P&L** | Dán Model · SL · Giá báo → thành tiền, giá vốn, VAT 8%, profit; xuất `PL_*.xlsx` bằng công thức. Không lưu gì |

**Tìm kiếm** không phân biệt dấu, hoa/thường; dấu câu coi như dấu cách — dán nguyên tên mã từ
catalogue là ra. **BOM, Đặt hàng, P&L chỉ có trên máy tính.**

**Khung BOM với Claude** (không bắt buộc): cài Claude Code ≥ 2.1.259, đăng nhập bằng tài khoản
Claude (`claude auth login`, không dùng API key), rồi bấm **Kiểm tra** trong khung.

**Phím tắt:** `/` nhảy vào ô tìm kiếm · `←` `→` xoay trống · `Ctrl+Enter` tra danh sách mã ·
`Esc` đóng lớp đang mở.

## Từ xa và điện thoại

Công tắc **Từ xa** chạy `tailscale up` + `tailscale serve --bg 8760`; nút copy bên cạnh chép
link `https://<tên-máy>.<mạng>.ts.net` để mở trên máy/điện thoại đã bật Tailscale cùng tài
khoản. Cần cài và đăng nhập Tailscale trước, bật MagicDNS + HTTPS trong trang quản trị.
**Tắt công tắc (hoặc Thoát hẳn khi đang chia sẻ) là `tailscale down`** — Tailscale trên máy
này ngắt hẳn.

Màn hình ≤ 700px tự chuyển bố cục điện thoại: một khung lấp màn, tab đáy năm nút. Từ xa dùng
được tra cứu, Lịch sử, Tồn kho, Việc và nút Clone; **Xuất file, BOM, Đặt hàng, P&L và công tắc
Từ xa chỉ dùng được tại máy** (server trả 403).

---

## Dữ liệu và sao lưu

| Thứ | Chỗ | Dựng lại được? |
|---|---|---|
| Danh mục, lịch sử thay đổi, setting giao diện (`ui.*`) | `data/productplanner.db` | Danh mục: có (clone lại). Lịch sử, setting: không |
| Việc và nhật ký | `data/todo.db` | **Không** |
| Lần bốc BOM, bài học | `data/bom.db` | **Không** |
| Lần xuất phiếu đặt hàng | `data/dat_hang.db` | **Không** |
| Nhật ký clone tự động | `data/clone.log` | — |
| File đã xuất | `outputs/`: `ketqua-`, `BOM_<tên>_`, `DNMH_TrinhChieu_`, `DNMH_TrinhKy_`, `check_ERP_`, `PL_` + `YYMMDD.xlsx` (trùng tên thì thêm `-2`, `-3`, không ghi đè) | — |

**Sao lưu:** chuột phải icon khay → **Thoát hẳn**, rồi copy cả thư mục `data/` đi chỗ khác.
Lúc app còn chạy, phần ghi gần nhất nằm trong file `-wal` — copy riêng file `.db` là thiếu.
**Khôi phục:** thoát hẳn rồi chép đè trở lại.

Bản này chỉ mở `productplanner.db` phiên bản 6 (bản hiện tại). DB sao lưu từ phiên bản cũ
hơn không mở được nữa (trước đây nâng cấp bằng bản Python, nay đã gỡ).

---

## Cấu trúc thư mục

```
productplanner/
├── ProductPlanner.exe   bản chạy — build.bat tạo ra, không vào git
├── build.bat            build exe
├── assets/              file app đọc lúc chạy: mẫu phiếu Đặt hàng, lời dặn Claude cho BOM
│                        + icon.ico: icon của exe (nhúng lúc build; đổi icon thì thay file rồi build lại)
├── rust/                backend
│   ├── src/             mã nguồn
│   └── tests/           test + dữ liệu mẫu (fixtures/)
├── frontend/            mã nguồn giao diện
├── web/                 giao diện đã build — exe phục vụ thư mục này
├── data/                DB — không vào git
├── outputs/             file đã xuất — không vào git
└── to_delete/           file chờ xoá — không vào git
```

`ProductPlanner.exe` lấy thư mục chứa nó làm gốc: `data/`, `outputs/`, `web/`, `assets/` phải
nằm cạnh exe. File `TodoList.txt` cạnh thư mục `productplanner/` (nếu có) được nhập vào khung
Việc đúng một lần, lúc `todo.db` được tạo lần đầu.

## Dòng lệnh

```
ProductPlanner.exe                    mở cửa sổ app
ProductPlanner.exe clone [--force]    clone một lần rồi thoát (cho Task Scheduler)
ProductPlanner.exe server             chỉ chạy server, không cửa sổ
ProductPlanner.exe thu-claude-bom     thử gọi Claude thật cho khung BOM, ghi kết quả vào outputs/
ProductPlanner.exe lam-sach-mau "<mẫu TRÌNH CHIẾU>.xlsx" "<mẫu TRÌNH KÝ>.xlsx"
                                      tạo lại hai file mẫu trong assets/ khi phòng ban đổi mẫu phiếu
```

Tuỳ chọn chung: `--debug`, `--data <thư mục>`, `--out <thư mục>`, `--port <cổng>`. Exe không
gắn console, nên muốn đọc mã thoát trong PowerShell:
`(Start-Process .\ProductPlanner.exe clone -Wait -PassThru).ExitCode`.

---

## Phát triển

```bash
cd rust && cargo test                  # backend
cd frontend && npm ci && npm test      # giao diện (Node 20+)
cd frontend && npm run build           # build giao diện → web/ (commit cả web/)
cd frontend && npm run dev             # cổng 5199; /api chuyển về app đang chạy ở cổng 8760
```

Không sửa tay file trong `web/` — lần build sau ghi đè hết. Bộ test backend chạy trên Linux
(môi trường phát triển); phần chỉ có trên Windows (cửa sổ, khay) được kiểm biên dịch bằng
`rust/kiem-windows.sh`. Hai bài test tính lại công thức Excel tự bỏ qua khi máy không có
LibreOffice.

| Muốn sửa | Mở |
|---|---|
| Cột đọc từ Excel, cột theo dõi lịch sử, tên cũ của cột | `rust/src/columns.rs` |
| Clone, so sánh thay đổi | `rust/src/clone.rs`; lệnh `clone`: `clone_daily.rs` |
| Route API (`POST /api/<tên>`), route chỉ-tại-máy | `rust/src/api.rs` |
| Server, kiểm Host / Origin / Content-Type, phục vụ `web/` | `rust/src/server.rs` |
| Cấu trúc DB | `rust/src/db.rs`, `rust/src/sql/schema_v6.sql` |
| Tìm kiếm, tra nhiều mã · Lịch sử · Tồn kho · Tổng quan | `rust/src/search.rs`, `history.rs`, `stock.rs`, `overview.rs` |
| Đọc / ghi Excel, nút Xuất | `rust/src/excel/`, `rust/src/export.rs` |
| Khung Việc (ngưỡng nhắc, phân nhóm) | `rust/src/todo.rs` |
| Khung BOM: khớp mã · gọi Claude · bài học cài sẵn | `rust/src/bom/khop.rs`, `claude.rs`, `bai_hoc_san.json`; lời dặn: `assets/bom/loi_dan/` |
| Khung Đặt hàng · P&L | `rust/src/dat_hang/`, `rust/src/pl.rs`; mẫu phiếu: `assets/dat_hang/mau/` |
| Cửa sổ, khay, một-bản-chạy | `rust/src/desktop/` |
| Tailscale | `rust/src/tailscale.rs` |
| Giao diện | `frontend/src/` (xem `frontend/README.md`) |

Backend được viết lại 1-1 từ bản Python (11/2026) và đã đối chiếu trên dữ liệu thật trước
khi chuyển. Module `rust/src/py/` giữ các quy tắc định dạng số/chữ của bản cũ để dữ liệu cũ
(mã băm dòng, nhật ký thay đổi) vẫn khớp — đừng "dọn" nó. Chú thích trong mã nhắc `app/…py`,
`tests/test_…py`, `rust/parity/…` (và thông báo lỗi nhắc `pythonbackend/`) là file của bản
cũ — không còn trong project, chỉ xem được trong lịch sử git.
