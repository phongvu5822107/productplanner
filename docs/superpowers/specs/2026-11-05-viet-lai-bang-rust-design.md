# Viết lại toàn bộ phần Python bằng Rust — Design

Ngày: 2026-11-05 · Trạng thái: **nháp, chờ duyệt** · Plan: chưa lập.
Hướng đã chọn: **A — viết song song, so khớp, chuyển hẳn một lần.**

## 1. Ý định

Người dùng muốn **"clone toàn bộ bằng Rust"**: mọi thứ đang viết bằng Python
(`app/`, `scripts/`, `chay.py`, `ProductPlanner.pyw`, test Python) có bản Rust
**làm y hệt**, rồi bỏ Python. Không thêm, không bớt, không đổi chức năng.

Người viết spec đã nói trước khi chọn (người dùng vẫn quyết làm): RAM chủ yếu nằm
ở WebView2 (150–300 MB, giữ nguyên khi đổi ngôn ngữ); tìm kiếm chậm do cách viết
câu truy vấn, không do Python. Vì vậy spec **không hứa** nhanh hơn hay nhẹ hơn —
chỉ đo và báo (mục 9).

## 2. Mục tiêu · Không làm · Không được xảy ra

**Mục tiêu**
- G1. Một file chạy `ProductPlanner.exe` thay `ProductPlanner.pyw`: cửa sổ, khay,
  server `127.0.0.1:8760`, 54 route API + 2 route vòng đời, lệnh clone theo lịch.
- G2. **Cùng hành vi**: cùng đường API, cùng JSON trả về, cùng thông báo lỗi tiếng
  Việt, cùng file Excel xuất ra, cùng thay đổi trong DB — chứng minh bằng bộ so
  khớp (mục 7), không bằng đọc code.
- G3. **Dùng chung dữ liệu hiện có**: `data/productplanner.db` (schema v6),
  `todo.db`, `bom.db`, `dat_hang.db`, bảng `settings` — không chuyển đổi gì.
- G4. Không còn cần cài Python để dùng tool.

**Không làm**
- Không đổi giao diện React (`frontend/`, `web/`), không đổi API, không đổi schema.
- Không gộp spec đang treo (`2026-11-04-tra-dong-dinh-muc-va-khung-nhieu-ma`) — làm
  sau, trên bản Rust.
- Không làm Linux/macOS bản desktop (chỉ Windows 10/11). Phần lõi vẫn build/test
  được trên Linux để phát triển.

**Không được xảy ra (dù chạy được vẫn là hỏng)**
- A1. Mất hay hỏng `todo.db`, `bom.db`, `dat_hang.db` — không dựng lại được.
- A2. Lần clone đầu bằng Rust sinh **sự kiện "sửa" giả** trong `changes`
  (`row_hash` lệch vì định dạng số/chữ khác Python).
- A3. Bản Python hằng ngày bị ảnh hưởng trước khi bản Rust được duyệt.
- A4. Dữ liệu thật (giá, tồn, BOM khách) rời máy người dùng.

## 3. Ràng buộc

| Ràng buộc | Hệ quả |
|---|---|
| Làm thẳng trên `main`, không branch; người dùng tự push | Code Rust nằm ở `rust/`, tool đang chạy không đụng tới cho tới lúc chuyển |
| Không xoá file — chuyển vào `to_delete/` | Lúc chuyển, Python vào `to_delete/python/`; đường lùi là git tag |
| Máy phát triển (cloud) có Rust 1.97 Linux, tải crate được, **không tải được bộ build Windows** (`static.rust-lang.org` bị chặn) | Người dùng tự cài Rust + Visual Studio C++ trên Windows và build `.exe` bằng `build.bat` (D1) |
| Máy ảo trên PC người dùng: glibc 2.35, không có Rust | Bản Linux để so khớp dữ liệu thật build bằng `cargo zigbuild --target x86_64-unknown-linux-gnu.2.35` |
| Cổng 8760 cố định, `data/`, `outputs/`, `web/` giữ nguyên vị trí | Rust đọc cùng đường dẫn tương đối từ thư mục chứa exe |
| Excel nguồn chỉ đọc, có thể đang mở trong Excel | Giữ cách chép ra file tạm rồi đọc |

## 4. Approaches

| | Cách | Đánh đổi |
|---|---|---|
| **A — chọn** | Bản Rust song song trong `rust/`, cùng API + cùng DB; bộ so khớp gửi cùng yêu cầu cho cả hai bản; đủ mới đổi file khởi động | Python vẫn là bản dùng tới phút chót, lùi lại tức thì. Tốn công dựng bộ so khớp |
| B | Rust nhận dần route, chuyển tiếp phần còn lại sang Python | Hai tiến trình chạy cùng lúc, thêm lớp chuyển tiếp dễ lỗi; đích cuối như A |
| C | Rust làm lõi, giữ Python cho Excel | Không còn là "toàn bộ" — loại |

## 5. Thiết kế

### 5.1 Nguyên tắc: code Python là bản đặc tả

Mỗi module Python có một module Rust **cùng tên, cùng trách nhiệm** (giữ tên tiếng
Việt để đối chiếu: `clone`, `search`, `bom::khop`, `dat_hang::tinh`…). Khi spec này
im lặng, **hành vi của bản Python ở commit gắn tag `python-final` là đúng**, kể cả
câu chữ thông báo lỗi. Chú thích "vì sao" trong code Python (rất nhiều) được mang
sang bản Rust.

### 5.2 Bố cục

```
rust/                      workspace Cargo; một binary ProductPlanner(.exe)
  src/ hoặc crates/        lõi · server · desktop · cli  (chia crate: người code quyết)
  tests/                   test Rust + test quét nguồn (CSS, git) chuyển từ Python
  parity/                  bộ so khớp: corpus yêu cầu, Master mockup, trình so
```

Binary có lệnh con, thay mọi điểm vào Python:

| Python | Rust |
|---|---|
| `ProductPlanner.pyw` | `ProductPlanner.exe` (không console) |
| `chay.py` (console + DevTools F12) | `ProductPlanner.exe --debug` |
| `python -m app.server` (API cho `npm run dev`) | `ProductPlanner.exe server` |
| `scripts/clone_daily.py` (mã thoát 0/1/2, `data/clone.log` cắt ở 512 KB) | `ProductPlanner.exe clone` |
| `scripts/lam_sach_mau_dat_hang.py` | `ProductPlanner.exe lam-sach-mau` |
| `scripts/thu_claude_bom.py` | `ProductPlanner.exe thu-claude-bom` |
| `python -m app.bom.mcp_tra` (Claude gọi qua stdio) | `ProductPlanner.exe mcp-tra` |

`ProductPlanner.exe` nằm ở **gốc repo** (cạnh `web/`, `data/`), do script build chép từ
`rust/target/release/`; `.gitignore` thêm `ProductPlanner.exe` và `rust/target/` — exe
không lên git (như DB).

Tài nguyên không phải code (`app/dat_hang/mau/*.xlsx`, `app/bom/loi_dan/*.md`) đọc
từ đĩa lúc chạy như hiện nay (để thay mẫu không cần build lại), qua **một** hàm
đường dẫn; lúc chuyển hẳn, chúng dời sang `assets/` và chỉ hàm đó đổi.

### 5.3 Thư viện (lựa chọn của người viết spec)

| Việc | Python | Rust |
|---|---|---|
| SQLite + FTS5, hàm `py_lower` | sqlite3 | `rusqlite` (feature `bundled`, FTS5) |
| HTTP, phục vụ `web/` | http.server, Lock | `axum` + `tokio`; DB sau **một** Mutex như `_LOCK`; route LOCAL_ONLY chạy ngoài khoá như cũ |
| Đọc Excel (Master, BOM, học từ Excel đã sửa) | openpyxl read_only data_only | `calamine` (+ đọc XML thô nếu cần, xem 6.1) |
| Ghi Excel mới (Xuất, BOM, P&L, check_ERP) | openpyxl | `rust_xlsxwriter` |
| Điền mẫu TRÌNH CHIẾU/TRÌNH KÝ | openpyxl + Translator | `umya-spreadsheet`; không đạt thì tự sửa XML trong file (zip + `quick-xml`) |
| Cửa sổ WebView2 | pywebview | `tao` + `wry` |
| Khay | pystray + Pillow | `tray-icon` (+ `muda`), icon vẽ bằng code như `tray.make_image` |
| Win32 (MessageBox, đưa cửa sổ lên, phát hiện tắt máy, Explorer, cửa sổ console mới, giết cây tiến trình) | ctypes, subprocess | `windows-sys`, `std::process` (`raw_arg` cho `explorer /select,"…"`) |
| Regex bài học BOM do người dùng nhập | re | `fancy-regex` (đỡ lookaround/backref như `re`); regex nội bộ: `regex` |
| Chuẩn hoá Unicode, bỏ dấu | unicodedata | `unicode-normalization` + bảng category Mn |
| Băm | hashlib | `sha1`, `sha2` |
| Giờ địa phương, tên file `YYMMDD` | datetime | `chrono` |
| JSON | json | `serde_json` (giữ `ensure_ascii=False`, `sort_keys` cho meta setting, thay `<` bằng `<`) |
| Lệnh con | argparse | `clap` |

Người code được thay thư viện tương đương nếu bộ so khớp vẫn xanh; ghi lý do vào plan.

### 5.4 Chỗ phải bắt chước Python từng ký tự (bẫy tương đương)

Mỗi dòng có test riêng so với giá trị Python sinh ra:

1. **`str()`/`repr()` của số** khi ghép chuỗi băm `row_hash`, tên khoá, chữ hiển thị
   (`1.0`, `1e-05`, `1e+16`, `-0.0`) — Rust `{}` khác.
2. **Kiểu int/float openpyxl trả về** từ ô Excel (chuỗi số trong XML có `.`/`E` →
   float, không → int) và ô ngày → datetime theo định dạng ô.
3. **`round()` làm tròn về chẵn** (Python) ≠ `f64::round` (ra xa 0) — tiền tính
   từng dòng.
4. **`difflib.SequenceMatcher.ratio()`** (gợi ý mã Đặt hàng) — chép đúng thuật toán,
   cả heuristic autojunk.
5. **`str.lower()` / `casefold()`**, NFD/NFC, bỏ dấu Mn, `đ→d`.
6. **Ngữ nghĩa `re`**: `\d`, `\w` khớp Unicode; `re.match` neo đầu; `re.I`.
7. **JSON**: `default=str` cho kiểu lạ; số nguyên vs số thực giữ như Python trả.
8. **Giao dịch sqlite3** (savepoint khi clone, rollback khi lỗi, FAILED vẫn ghi).
9. **Lỗi 500** dạng `"<TênLỗi>: <câu>"`: câu tiếng Việt do code tự ném phải giống;
   tên lớp lỗi Python (`KeyError`…) được phép khác.

### 5.5 Desktop (Windows)

Hành vi giữ y `desktop.py`/`tray.py`/README "Khay hệ thống": bấm X thu về khay;
mở lại đúng chỗ; một instance (dò `POST /api/instance`, `/api/focus` như cũ); lưu
`ui.window` khi ẩn và khi thoát; vị trí vô màn hình thì về giữa màn chính; tắt máy
không chặn; khay chết hoặc không dựng được thì X là thoát hẳn; thoát hẳn thì huỷ
lần BOM đang chạy rồi ngắt Tailscale; thiếu WebView2 thì báo kèm link; cổng bận
thì báo và thoát. Mọi thao tác lên cửa sổ đi qua luồng giao diện (bài học
`docs/bugs/2026-09-30-thu-ve-khay.md`).

## 6. Rủi ro và thử trước (làm đầu tiên, trước mọi phần khác)

| # | Thử | Đạt khi | Không đạt thì |
|---|---|---|---|
| S1 | Clone bằng Rust trên **bản sao** DB thật ngay sau một lần clone Python cùng file Excel, ép chạy lại (bỏ qua so sha256) | 0 dòng "sửa", 0 sự kiện, 0 dòng tồn kho | Đọc giá trị ô từ XML thô thay vì qua calamine (6.1); không đi tiếp khi S1 chưa đạt |
| S2 | Điền TRÌNH CHIẾU 3/65/120 dòng, TRÌNH KÝ 30 dòng bằng Rust | Khớp từng ô với bản Python: giá trị, công thức, định dạng, ô gộp, định dạng có điều kiện; LibreOffice tính ra cùng số | Chuyển sang tự sửa XML (zip + quick-xml) cho riêng hai mẫu |
| S3 | "Hello window" `tao`+`wry`+`tray-icon` build trên máy Windows người dùng | Cửa sổ mở `http://127.0.0.1:8760`, X thu về khay, mở lại được | Thử Tauri 2 thay `tao`+`wry` |

6.1: nếu `row_hash` lệch do kiểu số, đọc `sheet1.xml` thô cho riêng clone (giữ chuỗi
số gốc như openpyxl thấy).

## 7. Chứng minh tương đương

**7.1 Test Rust** — mỗi file `tests/test_*.py` có bản Rust phủ cùng hành vi (bảng
"Chạy kiểm thử" trong README là danh mục). Test gắn chặt thư viện Python
(pywebview, pystray giả) viết lại theo chỗ nối của tầng desktop Rust. Test quét
nguồn (CSS, tương phản màu, biến CSS, git) chuyển thành test Rust đọc cùng file.
Thêm test bẫy 5.4. Lệnh: `cargo test`.

**7.2 Bộ so khớp `rust/parity/`** — khởi động bản Python (`python -m app.server`,
cổng 8761) và bản Rust (`server`, cổng 8762), mỗi bên một **bản sao** DB, gửi cùng
danh sách yêu cầu, so:
- JSON trả về (so sau khi parse; danh sách so theo thứ tự; trường thay đổi theo
  giờ chạy như thời điểm, id lần chạy, thời lượng nằm trong danh sách miễn so);
- mã HTTP và câu lỗi;
- route có ghi: dump các bảng sau khi chạy (trừ cột giờ);
- file Excel xuất ra: từng ô (giá trị, công thức, định dạng số, đậm, nền), ô gộp,
  độ rộng cột, định dạng có điều kiện, tên sheet.

Corpus phủ đủ 54 route, mỗi route cả đường đúng lẫn đường lỗi. Hai bộ dữ liệu:
- **Mockup** (Master giả, mã và giá bịa, commit trong `rust/parity/fixtures/`) —
  chạy trên máy phát triển.
- **Bản sao dữ liệu thật** — chạy **trong máy ảo trên PC người dùng** bằng bản
  Linux (ràng buộc mục 3); dữ liệu không rời máy (A4).

BOM: `claude` được thay bằng bản giả sẵn có (`tests/fixtures/bom/claude_gia.py`
→ bản Rust tương đương) để hai bên nhận cùng câu trả lời.

**7.3 Kiểm tay trên Windows** (người dùng) — 6 bước khay của README, Tailscale
bật/tắt + điện thoại vào được, Bốc BOM có Claude thật, Đăng nhập Claude, Mở
Explorer, Xuất ba loại phiếu, clone theo lịch.

## 8. Thứ tự làm

| Giai đoạn | Nội dung | Cổng qua |
|---|---|---|
| P0 | S1, S2, S3 | Cả ba đạt (hoặc đã chuyển phương án dự phòng) |
| P1 | db (mở v6, ATTACH 3 DB phụ, tạo mới từ đầu), columns, clone, search, overview, stock, history, ui_settings, export + server, phục vụ `web/`, bảo vệ Host/Origin/Content-Type, nhúng setting vào `index.html` | So khớp xanh trên các route này |
| P2 | todo (gồm nhập `TodoList.txt` một lần), tailscale | — |
| P3 | dat_hang, pl | — |
| P4 | bom (chạy nền, huỷ, gọi `claude -p` khoá chặt, `mcp-tra`, bài học, học từ Excel) | — |
| P5 | desktop, khay, lệnh con, đo mục 9 | So khớp xanh 54/54 trên mockup **và** dữ liệu thật; kiểm tay 7.3 đạt |
| P6 | Chuyển hẳn (mục 10) | Người dùng duyệt |

## 9. Đo và báo (không phải cổng, trừ dòng cuối)

RAM tiến trình server; RAM cả app (gồm WebView2); thời gian mở tới khi thấy cửa sổ;
thời gian clone; độ trễ tìm kiếm `MCB`; dung lượng exe. **Cổng duy nhất:** không
chậm hơn bản Python ở clone và tìm kiếm.

## 10. Chuyển hẳn và đường lùi

1. Gắn tag `python-final` ở commit Python cuối.
2. Người dùng build `.exe`, chạy kiểm tay 7.3.
3. Một commit: Python (`app/**/*.py`, `scripts/`, `chay.py`, `ProductPlanner.pyw`,
   `requirements.txt`, `tests/*.py`) chuyển vào `to_delete/python/`; tài nguyên sang
   `assets/`; README viết lại phần Cài · Dùng · Clone bằng script · Chạy kiểm thử ·
   Sơ đồ module · Cấu trúc thư mục.
4. Đổi Task Scheduler sang `ProductPlanner.exe clone` (tôi đưa sẵn một lệnh
   PowerShell); lối tắt Desktop trỏ exe.
5. **Lùi**: lấy lại Python từ tag `python-final`. Vì schema và khoá setting không
   đổi, bản Python mở lại đúng dữ liệu Rust đã ghi.

Trong suốt P0–P5: bản Rust **không bao giờ mở `data/*.db` thật tại chỗ** — chỉ bản sao (A1, A3).

## 11. Để lại cho người code

Chia crate; đồng bộ hay async bên trong; cấu trúc corpus và trình so; tự viết MCP
stdio hay dùng crate; cách vẽ icon khay. DB cũ hơn v6: bản Rust **chỉ mở v6** (và tạo
mới), gặp bản cũ thì báo "mở bằng bản Python `python-final` một lần để nâng cấp" —
lựa chọn của người viết spec, cái giá nếu sai: khôi phục một `.bak` cũ phải qua bản
Python.

## 12. Đã chốt với người dùng

- Hướng A (mục 4).
- D1 — `.exe` build trên máy Windows của người dùng: người dùng tự cài rustup +
  Visual Studio C++ một lần; repo có `build.bat` (build release rồi chép exe ra gốc
  repo). Cần build ở các mốc: S3 (P0), cuối P5, P6. Mọi phát triển và so khớp khác
  chạy trên Linux.
