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
`--port <n>`. Lệnh chưa port xong in `chưa làm: <lệnh>` và thoát 3.

## Không đụng dữ liệu thật trước khi chuyển

Còn file `rust/.chua-chuyen` thì bản Rust **từ chối mở `data/` thật** — mọi lần chạy
phải có `--data <thư mục khác>` (bản sao, thư mục tạm). File này chỉ bỏ đi ở bước
chuyển hẳn (Task 32), sau khi người dùng duyệt.

DB: bản Rust chỉ mở DB **v6** (và tạo mới). DB cũ hơn → báo lỗi, không đụng gì: mở
một lần bằng bản Python `python-final` để nâng cấp. Schema do bản Rust tạo giống hệt
bản Python (`app/src/sql/schema_v6.sql`, sinh bằng `parity/gen/tao_schema.py`), nên
bản Python mở lại được DB bản Rust đã ghi.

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
