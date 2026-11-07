# Product Planner — bản Rust

Bản Rust làm **y hệt** bản Python trong `app/`, rồi thay hẳn nó (spec
`docs/superpowers/specs/2026-11-05-viet-lai-bang-rust-design.md`, plan
`docs/superpowers/plans/2026-11-05-viet-lai-bang-rust.md`). Tới lúc chuyển hẳn,
bản Python vẫn là bản dùng hằng ngày; bản Rust chỉ chạy trên dữ liệu tạm / bản sao.

## Lệnh phát triển

```
cd rust
cargo test --workspace                 # mọi test Rust
cargo run -p productplanner -- --help  # các lệnh của ProductPlanner
./kiem-windows.sh -p productplanner --lib --examples   # kiểm biên dịch mã Windows ngay trên Linux
```

`kiem-windows.sh` = `cargo check --target x86_64-pc-windows-msvc` với trình biên
dịch C giả cho SQLite (check không link) — cần `clang`, `llvm-lib` và
`rustup target add x86_64-pc-windows-msvc`.

Trên Windows, ở gốc repo: `build.bat` (build release, chép `ProductPlanner.exe` ra
gốc repo), `build.bat thu` (chạy ví dụ cửa sổ + khay).

| Bản Python | Bản Rust |
|---|---|
| `ProductPlanner.pyw` | `ProductPlanner.exe` |
| `chay.py` | `ProductPlanner.exe --debug` |
| `python -m app.server` | `ProductPlanner.exe server` |
| `scripts/clone_daily.py` | `ProductPlanner.exe clone` (`--force`: clone lại dù file không đổi) |
| `scripts/lam_sach_mau_dat_hang.py` | `ProductPlanner.exe lam-sach-mau <tc.xlsx> <tk.xlsx>` |
| `scripts/thu_claude_bom.py` | `ProductPlanner.exe thu-claude-bom [--nhanh]` |
| `python -m app.bom.mcp_tra` | `ProductPlanner.exe mcp-tra` |

Cờ chung: `--data <dir>` (thư mục DB), `--out <dir>` (thư mục file xuất),
`--port <n>`.

Trên Windows `ProductPlanner.exe` là ứng dụng cửa sổ (như `pythonw`): double-click không bật
console. Lệnh con gõ trong cmd / PowerShell vẫn in ra console đang mở, nhưng PowerShell không
chờ ứng dụng cửa sổ — muốn chờ và lấy mã thoát:

```powershell
$p = Start-Process .\ProductPlanner.exe -ArgumentList '--data','data-thu','clone' -NoNewWindow -Wait -PassThru
$p.ExitCode
```

(`cargo run …` trong các bước dưới đây tự chờ.) Lịch Task Scheduler chờ bình thường.

## Không đụng dữ liệu thật trước khi chuyển

Còn file `rust/.chua-chuyen` thì bản Rust **từ chối mở `data/` thật** — mọi lần chạy
phải có `--data <thư mục khác>` (bản sao, thư mục tạm). File này chỉ bỏ đi ở bước
chuyển hẳn (Task 32), sau khi người dùng duyệt.

DB: bản Rust chỉ mở DB **v6** (và tạo mới). DB cũ hơn → báo lỗi, không đụng gì: mở
một lần bằng bản Python `python-final` để nâng cấp. Schema do bản Rust tạo giống hệt
bản Python (`app/src/sql/schema_v6.sql`, sinh bằng `parity/gen/tao_schema.py`), nên
bản Python mở lại được DB bản Rust đã ghi.

## So khớp HTTP với bản Python (`parity`)

```
cd rust
cargo run -p pp-parity --release -- --nhom p1 --excel parity/fixtures/master_mau.xlsx
```

Dựng DB gốc bằng clone **Python** trên `--excel` (hoặc chép `--du-lieu <thư mục DB>`),
chạy bản Python (`parity/py_server.py`, cổng 8761) và bản Rust (`ProductPlanner server`,
cổng 8762) — mỗi bên một bản sao trong thư mục tạm — rồi gửi cùng các yêu cầu của
`parity/corpus/<nhóm>.jsonl` và so: mã HTTP, header (trừ `Date`/`Server`), thân (JSON
sau khi parse; số nguyên ≠ số thực; thân không phải JSON hợp lệ — Python ghi `Infinity` /
`NaN` khi số tràn — thì so nguyên văn). Ca `"ghi": true` chạy trên bản sao mới, so thêm
danh sách file trong data, mọi DB (giá trị + kiểu lưu) và file mới trong outputs
(`.xlsx` so từng ô). Khoá giờ (`started_at`, `updated_at`, … `last_clone_at`) chỉ so
có/không. Mỗi ca in `OK`/`KHÁC` kèm mã HTTP bên Python; dòng cuối `Tổng: N ca, M khác`,
thoát 0 khi không khác. Không có `--nhom` = mọi nhóm. `--giu` giữ thư mục làm việc (DB,
outputs, log hai bên); `--rs <file>` chọn file chạy Rust (qua `cargo run` thì tự build
`ProductPlanner` cùng profile). So mọi DB trong data (`productplanner.db`, `todo.db`,
`bom.db`, `dat_hang.db`); DB nào bản Rust chưa nối thì thêm vào `DB_CHUA_NOI` trong
`parity/src/chay.rs`. Hai bên chạy với Claude GIẢ tất định (`parity/gia/claude_gia.py`, đặt
qua `PP_CLAUDE`): trả lời chỉ phụ thuộc lời nhắn (hai bản gửi trùng từng byte), không mạng.
File kết quả BOM: ô "Thời điểm" / "Thời gian chạy" của sheet Tóm tắt chỉ so khuôn (chữ số → 0).

Dòng corpus: `{"ten", "route", "payload", "ghi", "truoc": [{"route", "payload", "cho"}],
"mien": ["/items/*/x"], "headers": {"Host": "…"}, "cho"}` hoặc ca tĩnh `{"ten", "get": "/…"}`;
biến `{excel}`, `{asset}` (một file thật trong `web/assets`), `{cong}`, `{ngay}` /
`{ngay+N}` / `{ngay-N}` (hôm nay theo giờ máy ± N ngày). `"cho": {"route": "bom_status",
"con_tro": "/buoc", "ket_thuc": ["xong", "loi", "huy"], "mien": ["/giay"]}` sau một yêu cầu:
hỏi `route` mỗi 200 ms (tối đa 120 s) tới khi giá trị ở con trỏ JSON nằm trong `ket_thuc`,
rồi so trả lời cuối hai bên — cho việc chạy nền (bốc BOM). `parity/corpus/p4_bom.jsonl`
sinh bằng `python3 rust/parity/gen/tao_corpus_p4_bom.py`.

### Khác biệt đã biết với bản Python

Chỉ gặp khi cố tình gửi / nhập dữ liệu vô lý; giao diện không bao giờ tạo ra:

- Thân yêu cầu có chữ `NaN` / `Infinity` / số vượt float (`1e400`): `json.loads` của Python
  nhận (thành nan / inf), bản Rust trả 400 `{"error":"JSON khong hop le"}` (giao diện dùng
  `JSON.stringify`, không ghi được các giá trị này).
- Số inf trong DB (ô Master số có chữ `inf` / `1e999`, hoặc SL 309+ chữ số đã lưu): trả về
  y như Python (`Infinity`), nhưng phép tính trên nó (tổng tồn, tỉ lệ…) bản Rust coi là
  không phải số, Python tính với inf. NaN không lưu được vào SQLite (thành NULL) ở cả hai.
- `ProductPlanner mcp-tra` (Claude CLI gửi bằng `JSON.stringify`, không tạo ra các trường hợp
  này): thông điệp có `NaN` / `Infinity` → bản Rust trả lỗi -32700 "JSON hỏng", Python nhận;
  `id` nguyên vượt 64 bit → Rust trả lại dạng số thực; byte UTF-8 hỏng → cả hai dừng (mã 1)
  nhưng Python giải mã theo khúc nên có thể dừng trước cả vài dòng hợp lệ cùng khúc; khi
  dừng vì lỗi, stderr của Rust chỉ có một dòng lỗi thay cho traceback đầy đủ.

Lúc mở app (cửa sổ), hai chỗ bản Python ném lỗi ra ngoài — pythonw không có console nên app
tắt im lặng — thì bản Rust báo bằng hộp thoại:

- Cổng 8760 có chương trình trả lời không phải HTTP (hoặc chuyển hướng 301/302/303 — urllib
  của Python đi theo): bản Rust coi là chương trình lạ, hộp "Cổng 8760 đang bị một chương
  trình khác dùng…", thoát mã 2.
- Không mở được DB lúc khởi động (file hỏng, hoặc DB cũ hơn v6 — bản Rust không tự nâng cấp,
  spec §9.1): hộp thông báo đúng câu lỗi, thoát mã 1.

Khác do bộ cửa sổ (tao + WebView2 thay WinForms):

- Windows tắt máy / đăng xuất khi app đang mở (kể cả đang ở khay): bản Python đi đường
  FormClosing rồi chuỗi tắt thường; bản Rust ghi ui.window, huỷ lần bốc BOM và ngắt chia sẻ
  Tailscale ngay khi nhận WM_ENDSESSION (không chờ server dừng — Windows sắp giết tiến trình).
  Cả hai không bao giờ chặn tắt máy.
- Cỡ nhỏ nhất 900×600 tính phần trong cửa sổ (bản Python tính cả khung): cửa sổ nhỏ nhất to
  hơn vài pixel. Dữ liệu WebView2 ở `%TEMP%\ProductPlanner.WebView2`.

## Bảng đối chiếu

`parity/danh_muc_python.json` là danh mục hàm / lớp / test / route của bản Python,
sinh bằng AST:

```
python3 rust/parity/gen/tao_danh_muc.py > rust/parity/danh_muc_python.json   # từ gốc repo
```

`doi_chieu.tsv`: mỗi hàm và mỗi test Python một dòng `<python_ref><TAB><rust_ref>`
(`app/clone.py::to_text	app/src/clone.rs::to_text`,
`tests/test_clone.py::TestX.test_y	app/tests/clone.rs::test_y`) hoặc
`<python_ref><TAB>BỎ: <lý do>`. `cargo test --test doi_chieu` kiểm mọi dòng trỏ đúng
chỗ; `PP_DOI_CHIEU_DU=1` bắt buộc đủ 1262 dòng (427 hàm + 835 test).

## Chạy trên máy người dùng (dữ liệu thật — không rời máy)

Phiên phát triển trên cloud không có dữ liệu thật (spec A4) và không có Windows. Các
bước dưới đây chạy trên **Windows của người dùng** (đã có Python + openpyxl của bản
Python, rustup + Visual Studio C++), trong PowerShell, ở gốc repo
`C:\Users\user\Desktop\Product Agentic\productplanner`. Mỗi bước in `Tổng: 0 khác` là đạt;
gửi lại phần in ra khi khác.

### S1a — bộ đọc xlsx trên file Master thật (Task 3)

```powershell
$m = "$env:TEMP\s1a"; New-Item -ItemType Directory -Force $m | Out-Null
Copy-Item "..\Product Master Database.xlsx" "$m\m.xlsx"
python rust\parity\gen\dump_excel.py "$m\m.xlsx" "$m\py.json" --chi-gia-tri
cd rust
cargo run --release -q -p productplanner -- doc-excel "$m\m.xlsx" "$m\rs.json" --chi-gia-tri
cargo run --release -q -p pp-parity -- so-json "$m\py.json" "$m\rs.json"
cd ..
```

Kỳ vọng: `Tổng: 0 khác` (mọi sheet, mọi ô: cùng kiểu int/float/ngày/chữ như openpyxl).

### S1b — clone trên DB + Master thật (Task 8)

Tắt bản Python trước (để `productplanner.db-wal` không còn dở), rồi ở gốc repo:

```powershell
$s = "$env:TEMP\s1b"; Remove-Item -Recurse -Force $s -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force "$s\A", "$s\B" | Out-Null
Copy-Item data\productplanner.db* "$s\A\"; Copy-Item data\productplanner.db* "$s\B\"
Copy-Item "..\Product Master Database.xlsx" "$s\m.xlsx"
python rust\parity\gen\clone_py.py "$s\m.xlsx" "$s\A\productplanner.db" --force
cd rust
cargo run --release -q -p productplanner -- --data "$s\B" clone --nguon "$s\m.xlsx" --force
cargo run --release -q -p pp-parity -- so-db "$s\A\productplanner.db" "$s\B\productplanner.db"
cargo run --release -q -p productplanner -- --data "$s\A" clone --nguon "$s\m.xlsx" --force
cd ..
python -c "import sqlite3,sys; c=sqlite3.connect(sys.argv[1]); r=c.execute('SELECT MAX(run_id) FROM sync_runs').fetchone()[0]; print(c.execute('SELECT status,rows_new,rows_changed,rows_gone,rows_returned,cells_changed,stock_changed FROM sync_runs WHERE run_id=?',(r,)).fetchone(), c.execute('SELECT COUNT(*) FROM changes WHERE run_id=?',(r,)).fetchone()[0], c.execute('SELECT COUNT(*) FROM stock_changes WHERE run_id=?',(r,)).fetchone()[0])" "$s\A\productplanner.db"
```

Kỳ vọng: `so-db` in `Tổng: 0 khác` (Python và Rust clone cùng file ra cùng dữ liệu, cùng
nhật ký thay đổi); dòng cuối in `('OK', 0, 0, 0, 0, 0, 0) 0 0` — bản Rust clone lại
đúng file mà bản Python vừa clone thì không sinh "sửa" giả nào (spec A2).

### So khớp HTTP trên bản sao dữ liệu thật (Task 13 trở đi)

Khay bản Python → **Thoát hẳn** (để DB không ghi dở lúc chép), rồi ở gốc repo:

```powershell
$p = "$env:TEMP\p1"; Remove-Item -Recurse -Force $p -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force "$p\data" | Out-Null
Copy-Item data\*.db* "$p\data\"
Copy-Item "..\Product Master Database.xlsx" "$p\m.xlsx"
cd rust
cargo run --release -q -p pp-parity -- --nhom p1,p2_viec,p2_tailscale,p3_dat_hang,p3_pl,p4_bom --du-lieu "$p\data" --excel "$p\m.xlsx"
cd ..
```

Kỳ vọng: dòng cuối `… ca, 0 khác` (mỗi task sau thêm nhóm corpus của nó vào `--nhom`).
Máy có cài Tailscale: các ca `tailscale_on`/`tailscale_off` được **bỏ qua** (dòng `BỎ`,
cuối có `9 bỏ qua`) — bộ so khớp không bao giờ bật/tắt Tailscale thật; chỉ
`tailscale_status` (đọc trạng thái) chạy. Trên Windows ca `bom_claude_login` (không qua
Tailscale) cũng **bỏ qua** — nó mở cửa sổ đăng nhập Claude thật. Nhóm `p4_bom` dùng Claude
giả, không gọi Claude thật; bom.db chép từ `$p\data` nên số lần chạy / id bài học khác máy
thử, hai bên vẫn phải trả lời như nhau. Bộ so khớp chỉ **chép** từ `$p\data` ra thư
mục tạm riêng của nó (không mở, không ghi `$p\data`) và xoá thư mục tạm đó khi xong.
Xong thì mở lại bản Python như thường.

### lam-sach-mau trên mẫu phòng ban thật (Task 18)

Bản Rust làm sạch mẫu phải ra giống bản Python. Ở gốc repo, thay hai đường dẫn mẫu gốc
phòng ban gửi (file gốc không bị sửa; kết quả ghi vào thư mục tạm, không đụng
`app\dat_hang\mau`):

```powershell
$tc = "<đường dẫn mẫu TRÌNH CHIẾU>.xlsx"; $tk = "<đường dẫn mẫu TRÌNH KÝ>.xlsx"
$l = "$env:TEMP\lamsach"; Remove-Item -Recurse -Force $l -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force "$l\py", "$l\rs" | Out-Null
python -c "import sys; sys.path.insert(0, 'scripts'); import lam_sach_mau_dat_hang as LS; from pathlib import Path; LS.MAU_DIR = Path(sys.argv[3]); print(LS.lam_sach(sys.argv[1], 'trinh_chieu')); print(LS.lam_sach(sys.argv[2], 'trinh_ky'))" $tc $tk "$l\py"
cd rust
cargo run --release -q -p productplanner -- lam-sach-mau $tc $tk --dich "$l\rs"
cargo run --release -q -p pp-parity -- so-xlsx "$l\py\trinh_chieu.xlsx" "$l\rs\trinh_chieu.xlsx"
cargo run --release -q -p pp-parity -- so-xlsx "$l\py\trinh_ky.xlsx" "$l\rs\trinh_ky.xlsx"
cd ..
```

Kỳ vọng: hai lần `Tổng: 0 khác`. Còn `rust/.chua-chuyen` thì `lam-sach-mau` không có
`--dich` bị từ chối (không ghi đè mẫu bản Python đang dùng).

### BOM thật — đọc + khớp trên danh mục và BOM mẫu thật (Task 27)

Bản Rust phải đạt đúng các mốc của `python -m unittest tests.test_bom_that` (đọc testbaogia
31 dòng, Chint 23 dòng SL 1478, khớp Chint 23/23 theo đáp án, testbaogia đúng mốc). Ở gốc
repo (chỉ chép ra thư mục tạm; DB mở chỉ đọc):

```powershell
$b = "$env:TEMP\bt"; Remove-Item -Recurse -Force $b -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force "$b\data" | Out-Null
Copy-Item data\productplanner.db "$b\data\"
Copy-Item -Recurse data\bom_mau "$b\bom_mau"
python -m unittest tests.test_bom_that
cd rust
cargo run --release -q -p productplanner -- --data "$b\data" thu-bom-that --mau "$b\bom_mau"
cd ..
```

Kỳ vọng: Python `OK`, bản Rust bốn dòng `ĐẠT` (dòng `BỎ QUA` = thiếu file mẫu đó).

### Thử Claude Code với exe Rust (Task 27)

Thay `python scripts\thu_claude_bom.py`: `cd rust` rồi
`cargo run --release -q -p productplanner -- thu-claude-bom --nhanh` (hoặc bỏ `--nhanh`
để thử đủ 3 model × 5 effort). Lần thử dùng chính exe này làm máy chủ MCP giả, nên `ĐẠT`
cũng xác nhận Claude gọi được exe Rust qua stdio. Kết quả in ra và ghi vào
`outputs\thu_claude_bom-<thời điểm>.txt` ở gốc repo (như script Python) — dán lại khối JSON.

### S3 — cửa sổ + khay trên Windows (Task 5)

Bản Python vẫn mở (giao diện ở `http://127.0.0.1:8760`). Ở gốc repo:

```powershell
.\build.bat thu
```

Kiểm 4 điểm: (1) cửa sổ "Product Planner — thử" hiện giao diện thật; (2) bấm X →
cửa sổ ẩn, có icon hoa anh đào ở khay; (3) bấm icon → cửa sổ hiện lại đúng kích
thước; (4) chuột phải icon → **Thoát hẳn** → icon mất. Mã Windows đã qua
`./kiem-windows.sh` trên máy phát triển; lỗi lúc build /
chạy thì gửi lại phần in ra.

### Số đo trên dữ liệu thật (Task 30)

Bản Python → **Thoát hẳn**, sau `.\build.bat`, ở gốc repo:

```powershell
python rust\parity\gen\do_hieu_nang.py --du-lieu data --excel "<đường dẫn Master thật>"
```

Chỉ đọc `data` (đo trên bản sao tạm, xoá khi xong): clone `--force`, `search "MCB"` trung bình 100
lần, cỡ exe — dán lại bảng in ra. Thêm khi app đang mở:
`(Get-Process ProductPlanner,msedgewebview2 | Measure-Object WorkingSet64 -Sum).Sum / 1MB` (bản
Rust) và `(Get-Process pythonw,msedgewebview2 | Measure-Object WorkingSet64 -Sum).Sum / 1MB` (bản
Python), và số giây từ double-click tới thấy cửa sổ của mỗi bản. Kết quả ghi vào
`docs/superpowers/plans/2026-11-05-viet-lai-bang-rust-ket-qua.md`.

### Cửa sổ + khay thật (Task 29)

Khay bản Python → **Thoát hẳn**; chép thư mục `data` thành `data-thu` (bản sao — không đụng
`data` thật). Ở gốc repo:

```powershell
.\build.bat
.\ProductPlanner.exe --data data-thu
```

Kiểm: (1) cửa sổ mở, giao diện như bản Python; (2) bấm X → cửa sổ ẩn, icon hoa anh đào ở
khay; (3) bấm icon → cửa sổ hiện lại đúng chỗ, đúng cỡ (thử cả khi đang phóng to); (4) chạy lại
`.\ProductPlanner.exe --data data-thu` → cửa sổ cũ lên trước, không có cửa sổ thứ hai; (5) chuột
phải icon → **Thoát hẳn** → icon mất; mở lại → cửa sổ về đúng chỗ, đúng cỡ lần trước;
(6) `.\ProductPlanner.exe --data data-thu --debug` → có cửa sổ console, F12 mở DevTools;
(7) `.\ProductPlanner.exe` (không `--data`) → hộp báo "Bản Rust chưa được duyệt…", không mở.
Xong mở lại bản Python. Lỗi thì chạy với `--debug` và gửi lại phần in ra.
