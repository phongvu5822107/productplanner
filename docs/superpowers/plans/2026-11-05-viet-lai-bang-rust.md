# Clone toàn bộ Python sang Rust — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `ProductPlanner.exe` (Rust) làm y hệt mọi chức năng của bản Python — 77 mã chức năng, 427 hàm, 54 route — chứng minh bằng test + so khớp, rồi thay hẳn Python.

**Architecture:** Workspace Cargo `rust/` có hai crate: `productplanner` (lib + bin `ProductPlanner`, mỗi module trùng tên module Python) và `pp-parity` (công cụ so khớp, chỉ dùng lúc phát triển). Bản Python trong `app/` là bản tham chiếu và vẫn là bản người dùng chạy hằng ngày tới Task 32. Phát triển và so khớp trên Linux; phần cửa sổ/khay (`cfg(windows)`) build trên máy Windows của người dùng bằng `build.bat`.

**Tech Stack:** Rust ≥ 1.97 (edition 2024, resolver 3) · rusqlite (`bundled`, FTS5) · axum + tokio · zip + quick-xml (đọc xlsx) · rust_xlsxwriter · umya-spreadsheet · tao + wry + tray-icon + muda + windows-sys · serde_json (`preserve_order`) · chrono · sha1 / sha2 · unicode-normalization · regex / fancy-regex · clap.

**Spec:** `docs/superpowers/specs/2026-11-05-viet-lai-bang-rust-design.md` (+ phụ lục `2026-11-05-viet-lai-bang-rust-phu-luc.md`).

## Global Constraints

- Làm thẳng trên `main`, không branch, **không push** (người dùng tự push).
- Không xoá file trong thư mục người dùng: chuyển vào `to_delete/<việc>/`.
- Không đổi API, schema, khoá setting, câu chữ, giao diện; không thêm chức năng; không sửa `frontend/`, `web/`.
- Spec im lặng → **hành vi Python trong `app/` là đúng**, kể cả câu thông báo tiếng Việt và thứ tự khoá JSON.
- Mỗi module Rust trùng tên module Python (`clone`, `search`, `bom::khop`, `dat_hang::tinh`…); chú thích "vì sao" trong code Python mang sang.
- Bản ghi kiểu dict của Python → `serde_json::Map<String, Value>` (feature `preserve_order`), dựng khoá **cùng thứ tự** như Python.
- Hàm Python trả `dict`/`list`/`None` → Rust trả `Map<String, Value>` / `Vec<…>` / `Option`, **cùng cấu trúc và tên khoá**; ngày → `chrono::NaiveDate`, giờ máy lấy qua `HeThong::bay_gio()`; đường dẫn → `&Path`; tham số `conn` → `&Connection` (`&mut` khi cần giao dịch). Interfaces của task chỉ ghi chữ ký khi khác quy tắc này.
- Cổng 8760. Còn file `rust/.chua-chuyen` thì bản Rust **từ chối mở `data/` thật** (A1, A3); test dùng thư mục tạm, so khớp dùng bản sao.
- Dữ liệu thật (DB, Master, BOM khách) chỉ nằm trên máy người dùng (máy ảo + Windows), không bao giờ chép lên container (A4).
- Build được bằng Rust 1.97 (container) và 1.99 (Windows): `rust-version = "1.97"`, resolver 3, commit `Cargo.lock`.
- Crate cửa sổ/khay chỉ khai báo dưới `[target.'cfg(windows)'.dependencies]`; trên Linux `ProductPlanner` không lệnh con = chạy server không cửa sổ.
- Mọi lệnh ngoài (tailscale, claude, explorer, cmd.exe, taskkill) và đồng hồ đi qua trait `HeThong` (Task 6) — test giả lập như test Python monkeypatch.
- **Port test 1-1:** mỗi `def test_x` Python → `#[test] fn test_x` (cùng tên, cùng dữ liệu vào, cùng assert) trong file Rust task ghi. Test không còn nghĩa ở Rust → dòng `BỎ: <lý do>` trong `rust/doi_chieu.tsv`.
- Test Python đi qua `api.handle`/HTTP: task trước Task 12 port phần gọi thẳng module; phần qua API port ở Task 12 hoặc task của module nếu Task 12 đã xong.
- Mỗi task kết thúc bằng: dòng `rust/doi_chieu.tsv` cho mọi hàm + test Python của module → `cargo test --workspace` xanh → commit → đồng bộ (mục Môi trường) → **test Python vẫn xanh** trên máy ảo (`cd $HOME/work && python3 -m unittest discover -s tests`): script Python mới trong `rust/parity/` không được làm đỏ test quét nguồn của bản Python (vd chỉ gọi `app.tray.make_image`, không import `PIL` trực tiếp).
- Commit message kết thúc bằng hai dòng attribution của phiên (`Co-Authored-By: …`, `Claude-Session: …`).

## Review Focus

1. Chạy nhầm bản Rust trên `data/` thật trước khi chuyển (quên `--data`, exe chép nhầm chỗ) → phải từ chối, không tạo/sửa file nào. Test: Task 6 `tu_choi_data_that_khi_chua_chuyen`.
2. Đường dẫn Windows có khoảng trắng + tiếng Việt (`…\Desktop\Product Agentic\…\Product Master Database.xlsx`) ở clone (chép file tạm), Explorer, `mcp.json`, `TodoList.txt`. Test: Task 8 `clone_duong_dan_co_khoang_trang_va_dau`, Task 11 `lenh_explorer_khoang_trang`, Task 23 `mcp_json_duong_dan_co_khoang_trang`.
3. Request đồng thời khi clone hoặc lần BOM nền đang ghi (giao diện hỏi `status`/`bom_status` liên tục) → không "database is locked", trả trong hạn như Python. Test: Task 12 `tim_kiem_trong_luc_clone`, Task 26 `bom_status_trong_luc_chay_nen`.
4. Excel thật có ô lỗi (`#N/A`, `#REF!`), công thức có/không có giá trị lưu sẵn, số lưu dạng chữ, ô ngày/giờ/khoảng thời gian, chữ nhiều định dạng → cùng kiểu + giá trị như openpyxl. Test: Task 3 `doc_kho_giong_openpyxl`.
5. Chữ dán có NBSP, tab cuối dòng, CRLF, mã viết NFD, hoa/thường lẫn lộn → tách/khớp như Python (Đặt hàng, P&L, BOM dán chữ, Tra nhiều mã). Test: Task 2 golden khoảng trắng/chuẩn hoá; Task 9 `lookup_nbsp_nfd`; Task 17 `tach_dong_nbsp_crlf_nfd`; Task 19 `pl_dan_nbsp_nfd`; Task 21 `doc_chu_nbsp_crlf`.

## Môi trường làm việc

| Nơi | Dùng để | Ghi chú |
|---|---|---|
| **Container** (`Bash`) | Viết + test Rust, chạy Python tham chiếu, so khớp trên dữ liệu giả | Rust 1.97, Python 3.13 + openpyxl 3.1.5 (`/usr/local/lib/python3.13/dist-packages/openpyxl/` — mã nguồn tham chiếu cho Task 3, 4), `soffice` có. Repo ở `/home/claude/pp` |
| **Máy ảo** (`device_bash`) | So khớp trên bản sao dữ liệu thật, cầu nối git | Clone `$HOME/work`; thư mục người dùng `$HOME/mnt/Product Agentic/productplanner`; Python 3.10 + openpyxl 3.1.5; glibc 2.35. DB thật **luôn chép ra `/tmp` trước khi mở** (SQLite trên ổ mount lỗi I/O) |
| **Windows** (người dùng) | Build `.exe`, thử cửa sổ/khay, kiểm tay | rustup 1.99.1 + Visual Studio C++ đã cài; chạy `build.bat` |

Container có thể bị thu hồi khi lâu không dùng — vì thế **đồng bộ cuối mọi task**; mất container thì lấy lại repo từ máy ảo như bước dưới (cài lại `cargo-zigbuild` nếu cần).

**Lấy repo vào container (một lần, Task 1):** máy ảo `git -C $HOME/work bundle create "$HOME/mnt/Product Agentic/productplanner/outputs/_dong_bo/goc.bundle" --all` → `device_stage_files` file đó → container `git clone <bundle> /home/claude/pp`.

**Đồng bộ container → `main` của người dùng (cuối mỗi task):**
1. Container: `git -C /home/claude/pp bundle create /mnt/user-data/outputs/pp.bundle main`.
2. `device_commit_files` → `C:\Users\user\Desktop\Product Agentic\productplanner\outputs\_dong_bo\pp.bundle` (`outputs/` bị git bỏ qua).
3. Máy ảo: `git -C $HOME/work fetch "<mount>/outputs/_dong_bo/pp.bundle" main && git -C $HOME/work merge --ff-only FETCH_HEAD`.
4. Thư mục người dùng: `git fetch $HOME/work main`; với mỗi file cột `M`/`D` trong `git diff --name-status HEAD FETCH_HEAD`, chuyển bản cũ vào `to_delete/dong-bo-<YYMMDD>/` (git không xoá được file trên ổ mount); `git merge --ff-only FETCH_HEAD`; chuyển mọi `.git/*.lock`, `.git/objects/maintenance.lock`, `.git/objects/*/tmp_obj_*` vào cùng thư mục (đuôi `.tmp`).
5. Kiểm: `git status --short` rỗng, `git fsck --no-dangling` không in gì, `git log -1` = commit vừa làm.

**Bản Linux cho máy ảo (Task 3 trở đi):** container `pip install --break-system-packages ziglang && cargo install cargo-zigbuild`, rồi `cargo zigbuild --release --target x86_64-unknown-linux-gnu.2.35 -p productplanner -p pp-parity`; chép hai file chạy qua `device_commit_files` vào `<repo>/rust/target/linux/` (git bỏ qua). Không chạy được trên máy ảo → chạy bước dữ liệu thật trên Windows bằng `parity.exe` (người dùng chạy, gửi kết quả).

## Cấu trúc file

```
build.bat                          build release + chép ProductPlanner.exe ra gốc repo; `build.bat thu` chạy ví dụ cửa sổ
rust/
  Cargo.toml  Cargo.lock           workspace (app, parity), edition 2024, rust-version 1.97, resolver 3
  .chua-chuyen                     còn file này = cấm mở data/ thật (chuyển đi ở Task 32)
  doi_chieu.tsv                    <python_ref> TAB <rust_ref | BỎ: lý do>
  README.md                        lệnh phát triển
  app/                             crate productplanner
    src/main.rs                    CLI
    src/lib.rs
    src/py.rs                      bắt chước Python: repr float, round, chữ, isalnum/split, difflib
    src/he_thong.rs                trait HeThong (lệnh ngoài, tiến trình, đồng hồ, biến môi trường)
    src/paths.rs                   Paths: gốc, data, outputs, web, tài nguyên
    src/excel/{mod,doc,translate}.rs   đọc xlsx kiểu openpyxl; dịch công thức kiểu openpyxl Translator
    src/sql/schema_v6.sql          câu CREATE lấy nguyên từ DB do Python tạo
    src/{db,columns,clone,clone_daily,search,history,stock,overview,ui_settings,export,api,server,tailscale,todo,pl}.rs
    src/dat_hang/{mod,tinh,kho,xuat,lam_sach}.rs
    src/bom/{mod,kho,khuon,doc,khop,ung_vien,claude,mcp_tra,cham,chay,xuat,hoc,thu_claude}.rs
    src/desktop/{mod.rs (logic chung, test trên Linux), win.rs, tray.rs (cfg windows)}
    examples/thu_cua_so.rs         S3 (cfg windows)
    tests/<module>.rs, tests/common/mod.rs, tests/fixtures/
  parity/                          crate pp-parity, bin `parity`
    src/{main,so_json,so_db,so_xlsx,chay}.rs
    py_server.py                   chạy bản Python tham chiếu
    gen/*.py                       sinh fixture + golden từ Python
    gia/claude                     Claude giả (gọi tests/fixtures/bom/claude_gia.py)
    corpus/<nhom>.jsonl  fixtures/
```

**Corpus so khớp** — mỗi dòng `rust/parity/corpus/<nhom>.jsonl`:
`{"ten": "...", "route": "...", "payload": {...}, "ghi": false, "truoc": [{"route": "...", "payload": {...}}], "mien": ["/items/*/updated_at"], "headers": {...}}` — hoặc ca tĩnh `{"ten": "...", "get": "/assets/…"}` (so mã HTTP, Content-Type, header cache, thân). `headers` mặc định giống trình duyệt của app (`Host`, `Origin` = `http://127.0.0.1:<cổng>`, `Content-Type: application/json`).
`ghi: true` → mỗi bên một bản sao DB mới, chạy `truoc` rồi ca chính, so thêm dump DB (giá trị + `typeof`) và file mới trong outputs. Luôn miễn so: `started_at finished_at created_at updated_at touched_at changed_at edited_at done_at decided_at xuat_luc last_clone_at`. Lệnh: `cargo run -p pp-parity --release -- --nhom <nhom> --du-lieu <thư mục DB> [--excel <master.xlsx>]` → in `OK`/`KHÁC <diff>` từng ca, dòng cuối `Tổng: N ca, 0 khác`, mã thoát 0 khi không khác.

---
## P0 — Khung và ba việc thử trước

### Task 1: Khung workspace, CLI, bảng đối chiếu

**Spec:** §6.2, §8 (đối chiếu hàm). **Files:**
- Create: `build.bat`, `rust/Cargo.toml`, `rust/.chua-chuyen`, `rust/doi_chieu.tsv`, `rust/README.md`, `rust/app/Cargo.toml`, `rust/app/src/{main.rs,lib.rs}`, `rust/app/tests/{cli.rs,doi_chieu.rs}`, `rust/parity/Cargo.toml`, `rust/parity/src/main.rs`, `rust/parity/gen/tao_danh_muc.py`, `rust/parity/danh_muc_python.json`
- Modify: `.gitignore` (thêm `/ProductPlanner.exe`, `/rust/target/`); Create `.gitattributes` (`*.bat text eol=crlf`)

**Interfaces — Produces:**
- CLI: `ProductPlanner [--debug] [--data <dir>] [--out <dir>] [--port <n>] [server | clone [--force] | mcp-tra <args…> | lam-sach-mau <tc.xlsx> <tk.xlsx> | thu-claude-bom [--nhanh]]`. Lệnh chưa làm in `chưa làm: <lệnh>` và thoát 3. Task sau thêm lệnh ẩn (`doc-excel`).
- `rust/parity/danh_muc_python.json`: `{"ham": [{"module": "app/clone.py", "ten": "to_text", "loai": "def|class", "dong": 48}], "test": [{"file": "tests/test_clone.py", "ten": "test_…"}], "route": ["meta", …]}` — sinh bằng AST (cùng cách sinh phụ lục spec: duyệt mọi nút con, kể cả hàm lồng; `ten` hàm lồng dạng `cha.con`).
- `rust/doi_chieu.tsv`: dòng đầu `python<TAB>rust`; mỗi dòng `app/clone.py::to_text<TAB>app/src/clone.rs::to_text`, `tests/test_clone.py::test_x<TAB>app/tests/clone.rs::test_x`, hoặc `…<TAB>BỎ: <lý do>`.
- `rust/.chua-chuyen`: một dòng `Còn file này thì bản Rust không mở data/ thật. Chỉ chuyển đi ở Task 32.`

- [ ] **Bước 1 — Lấy repo vào container** theo mục Môi trường (bundle `goc.bundle` → `/home/claude/pp`). Kiểm: `git -C /home/claude/pp log -1 --oneline` = commit spec bản 2 hoặc mới hơn.
- [ ] **Bước 2 — Test (đỏ):** `tests/cli.rs::cli_co_du_lenh_con` — chạy `env!("CARGO_BIN_EXE_ProductPlanner") --help`, stdout chứa đủ `server`, `clone`, `mcp-tra`, `lam-sach-mau`, `thu-claude-bom`. `tests/doi_chieu.rs`: `danh_muc_khop_ma_nguon` (đúng **427** mục `loai == "def"`, **835** test, **54** route); `doi_chieu_tro_dung_cho` (mọi dòng không `BỎ`: file Rust tồn tại và chứa `fn <tên cuối>`; mỗi `python_ref` xuất hiện ≤ 1 lần); `doi_chieu_du_khi_yeu_cau` (chỉ khi `PP_DOI_CHIEU_DU=1`: mọi hàm + test trong danh mục có đúng một dòng; không đặt biến thì in số còn thiếu và qua).
- [ ] **Bước 3 — Chạy:** `cd rust && cargo test --workspace` → Kỳ vọng: lỗi (chưa có workspace).
- [ ] **Bước 4 — Code:** workspace (`members = ["app", "parity"]`, `edition = "2024"`, `rust-version = "1.97"`, `resolver = "3"`); crate `productplanner` có `[lib] name = "productplanner"` và `[[bin]] name = "ProductPlanner"`; CLI bằng `clap` derive; `pp-parity` bin `parity` (chưa có lệnh); chạy `python3 rust/parity/gen/tao_danh_muc.py > rust/parity/danh_muc_python.json` từ gốc repo; `build.bat` (chữ ASCII, không dấu):
  ```bat
  @echo off
  rem Build ProductPlanner.exe va chep ra goc repo. "build.bat thu" = chay vi du cua so (S3).
  cd /d "%~dp0rust" || exit /b 1
  if /i "%1"=="thu" ( cargo run --release -p productplanner --example thu_cua_so & exit /b %errorlevel% )
  cargo build --release -p productplanner || exit /b 1
  copy /Y "target\release\ProductPlanner.exe" "..\ProductPlanner.exe" >nul || exit /b 1
  echo Da build: %~dp0ProductPlanner.exe
  ```
  `rust/README.md`: lệnh `cargo test --workspace`, `build.bat`, lệnh so khớp, quy tắc `.chua-chuyen`.
- [ ] **Bước 5 — Chạy:** `cargo test --workspace` → Kỳ vọng: 4 test qua (`doi_chieu_du_khi_yeu_cau` in "còn thiếu 1262 dòng" hoặc số tương ứng).
- [ ] **Bước 6 — Commit** `Rust: khung workspace, CLI, bảng đối chiếu` + đồng bộ lần đầu (mục Môi trường, bước 1–5).

### Task 2: `py` — hành vi Python phải bắt chước

**Spec:** §7.1, 7.3, 7.4, 7.5, 7.6 (phần chữ). **Files:** Create `rust/app/src/py.rs`, `rust/parity/gen/tao_golden_py.py`, `rust/app/tests/fixtures/py_golden.json`, `rust/app/tests/py.rs`; Modify `lib.rs`.

**Interfaces — Produces** (`productplanner::py`):
```rust
pub fn float_repr(x: f64) -> String;   // = repr(x) == str(x) của float Python
pub fn round_n(x: f64, n: i32) -> f64; // = round(x, n)
pub fn round_i(x: f64) -> i64;         // = round(x)
pub fn lower(s: &str) -> String;   pub fn upper(s: &str) -> String;   pub fn casefold(s: &str) -> String;
pub fn nfc(s: &str) -> String;     pub fn nfd(s: &str) -> String;
pub fn bo_mn(s: &str) -> String;       // bỏ mọi ký tự unicodedata.category(c) == "Mn"
pub fn isalnum(c: char) -> bool;   pub fn isspace(c: char) -> bool;  pub fn isdigit(c: char) -> bool;
pub fn split(s: &str) -> Vec<&str>;    // = s.split()
pub fn strip(s: &str) -> &str;         // = s.strip()
pub fn ratio(a: &str, b: &str) -> f64; // = difflib.SequenceMatcher(None, a, b).ratio()
```

- [ ] **Bước 1 — Golden:** `tao_golden_py.py` ghi `py_golden.json` gồm: `float_repr` ≥ 400 số (`random.Random(5)` trải mọi số mũ + `[0.0, -0.0, 0.1+0.2, 1e16, 9999999999999998.0, 1e-5, 0.0001, 1.5e-7, 123456789.123456789, 2.0**53+1, 1e22, 5e-324, 1.7976931348623157e308]`); `round_n` với `n ∈ {0, 2, 6}` và `round_i` trên ≥ 200 số gồm `[0.5, 1.5, 2.5, -0.5, -1.5, 2.675, 1.0000005, 1234.5678905, 0.1234565, 1e-7]`; chữ cho `lower/upper/casefold/nfc/nfd/bo_mn` (câu tiếng Việt dạng NFC và NFD, `"ĐđĐ"`, `"ẞß"`, `"İ"`, `"ΣΑΣ"`, `"ﬁ"`, chữ toàn chiều rộng); `isalnum/isspace/isdigit` cho mọi mã `U+0000–U+FFFF` (lưu dạng dải `[đầu, cuối]` của các mã True); `split/strip` trên chuỗi có `  \x1c \x1f   　 \t \r\n \x0b`; `ratio` trên ≥ 300 cặp (mã model giả + chuỗi > 200 ký tự để chạm autojunk).
- [ ] **Bước 2 — Test (đỏ):** `tests/py.rs` — mỗi mục golden một test (`golden_float_repr`, `golden_round_n`, `golden_round_i`, `golden_lower_upper_casefold`, `golden_nfc_nfd_bo_mn`, `golden_isalnum`, `golden_isspace`, `golden_isdigit`, `golden_split_strip`, `golden_ratio`); số thực so bằng `to_bits()`, in mục sai đầu tiên.
- [ ] **Bước 3 — Chạy:** `cargo test -p productplanner --test py` → Kỳ vọng: lỗi biên dịch (chưa có `py`).
- [ ] **Bước 4 — Code `py.rs`.** `float_repr`: chữ số ngắn nhất khứ hồi (`{}`/`{:e}` của Rust cho chữ số), rồi định dạng theo luật `repr` Python: số mũ thập phân `< -4` hoặc `≥ 16` → `d.ddde±XX` (mũ ≥ 2 chữ số), còn lại dạng thập phân luôn có `.0`. `round_n`: làm tròn nửa-về-chẵn trên **giá trị thập phân chính xác** của số double (như `_Py_dg_dtoa` mode 3). `ratio`: chép đúng `difflib.SequenceMatcher` (b2j, autojunk khi `len(b) ≥ 200`, `find_longest_match`, `get_matching_blocks`; độ dài tính theo code point; `T == 0` → `1.0`). Bảng `isalnum/isspace/isdigit/Mn` sinh từ golden thành mảng dải hằng trong `py.rs` nếu crate Unicode của Rust lệch Python.
- [ ] **Bước 5 — Chạy:** như bước 3 → Kỳ vọng: `10 passed; 0 failed`.
- [ ] **Bước 6 — Commit** `Rust: py — bắt chước repr/round/chữ/difflib của Python` + đồng bộ.

### Task 3: Đọc xlsx kiểu openpyxl + thử S1a

**Spec:** §7.2, §10 S1 (bước a). **Files:** Create `rust/app/src/excel/{mod.rs,doc.rs}`, `rust/parity/src/so_json.rs`, `rust/parity/gen/{tao_excel_kho.py,dump_excel.py}`, `rust/app/tests/fixtures/excel/{kho.xlsx,kho_lo.xlsx,kho.json,kho_lo.json}`, `rust/app/tests/excel_doc.rs`; Modify `main.rs` (lệnh ẩn `doc-excel <file> <out.json>`), `parity/src/main.rs` (lệnh `so-json <a> <b>`).

**Ruling (ghi ledger):** đọc thẳng XML (`zip` + `quick-xml`) thay vì `calamine` — S1 đòi đúng kiểu int/float/ngày như openpyxl, calamine làm mất chuỗi số gốc. Cái giá nếu sai: ~400 dòng code đọc xlsx.

**Interfaces — Produces** (`productplanner::excel`):
```rust
pub enum OCell { Trong, Bool(bool), Int(i64), Float(f64), Chu(String),
                 NgayGio(chrono::NaiveDateTime), Gio(chrono::NaiveTime), KhoangTg(chrono::TimeDelta), Loi(String) }
impl OCell {
    pub fn py_str(&self) -> Option<String>;      // = str(value) Python; Trong → None
    pub fn to_json(&self) -> serde_json::Value;  // {"t": "none|bool|int|float|str|datetime|time|timedelta|error", "s": str(value) | null}
}
pub struct Sheet { pub ten: String, pub hang: Vec<Vec<OCell>> }
pub enum ExcelLoi { KhongMo(String), HongFile(String) }
pub fn ten_sheet(path: &Path) -> Result<Vec<String>, ExcelLoi>;
pub fn doc_sheet(path: &Path, ten: &str, data_only: bool) -> Result<Option<Sheet>, ExcelLoi>;
// data_only=false: ô công thức → Chu("=…") như openpyxl
```
- `pp-parity`: `pub fn so_json(a: &Value, b: &Value, mien: &[String]) -> Vec<String>` (một dòng mỗi khác, đường dẫn JSON Pointer).

- [ ] **Bước 1 — Fixture:** `tao_excel_kho.py` dựng `kho.xlsx` bằng openpyxl: sheet `KieuO` có int, float (`1.0`, `0.1`, `1e20`, `-0.0`), `2**40`, chữ `"0123"`, `"1,478"`, ngày/giờ với định dạng `dd/mm/yyyy`, `yyyy-mm-dd hh:mm`, `h:mm`, `[h]:mm:ss`, ô lỗi `#N/A`/`#REF!`, bool, chữ nhiều định dạng (`CellRichText`), chữ chứa `_x000D_`, công thức `=A1*2`, `=SUM(B1:B3)`; sheet `Master_Data` nhỏ dựng bằng `tests/helpers.make_workbook`. Rồi `soffice --headless --convert-to xlsx --outdir <tmp>` ra `kho_lo.xlsx` (có giá trị công thức lưu sẵn). `dump_excel.py <file> <out.json>` = mọi sheet qua `openpyxl.load_workbook(read_only=True, data_only=True)` + `iter_rows(values_only=True)` (và một lượt `data_only=False`), ghi theo định dạng `to_json`.
- [ ] **Bước 2 — Test (đỏ):** `tests/excel_doc.rs`: `doc_kho_giong_openpyxl` (cả hai file, mọi sheet, cả hai chế độ data_only → JSON bằng golden, `so_json` rỗng), `doc_sheet_khong_co_thi_none`, `ten_sheet_dung_thu_tu`.
- [ ] **Bước 3 — Chạy:** `cargo test -p productplanner --test excel_doc` → Kỳ vọng: lỗi biên dịch.
- [ ] **Bước 4 — Code `excel/doc.rs`** theo đúng openpyxl 3.1.5: `worksheet/_reader.py` (`parse_cell`, `_cast_number`: có `.`/`E`/`e` → float, không → int), `worksheet/_read_only.py` (`_cells_by_row`: số hàng từ 1 tới max_row, hàng đệm tới max_column theo `<dimension>`, hàng trống chen giữa), `reader/strings.py` (rich text nối các `t`), `utils/escape.py` (`_xHHHH_`), `styles/numbers.py` (`is_date_format`, `is_timedelta_format`, BUILTIN_FORMATS), `utils/datetime.py` (`from_excel`, epoch 1900/1904, giá trị < 1 → time). Lệnh `doc-excel` ghi `{"<sheet>": [[OCell.to_json…]…]}` cho mọi sheet.
- [ ] **Bước 5 — Chạy:** như bước 3 → Kỳ vọng: `3 passed`.
- [ ] **Bước 6 — S1a trên file thật (máy ảo):** dựng bản Linux (mục Môi trường), rồi trên máy ảo: `mkdir -p /tmp/s1 && cp "$HOME/mnt/Product Agentic/Product Master Database.xlsx" /tmp/s1/m.xlsx && python3 rust/parity/gen/dump_excel.py /tmp/s1/m.xlsx /tmp/s1/py.json && rust/target/linux/ProductPlanner doc-excel /tmp/s1/m.xlsx /tmp/s1/rs.json && rust/target/linux/parity so-json /tmp/s1/py.json /tmp/s1/rs.json` (chạy trong `$HOME/work`) → Kỳ vọng: `0 khác` trên `Master_Data` và `Stockuptodate`. Khác → sửa reader, chạy lại; **không sang Task 6 khi S1a chưa đạt**. Ghi ledger `S1a: đạt (<số ô> ô)`.
- [ ] **Bước 7 — Commit** `Rust: đọc xlsx kiểu openpyxl, S1a đạt` + đồng bộ.

### Task 4: Dịch công thức, so sánh xlsx, ghi phiếu Đặt hàng — thử S2

**Spec:** §10 S2, DH2 (phần Excel). **Files:** Create `rust/app/src/excel/translate.rs`, `rust/app/src/dat_hang/{mod.rs,xuat.rs}`, `rust/parity/src/so_xlsx.rs`, `rust/parity/gen/{tao_master_mau.py,tao_golden_translate.py,tao_phieu_mau.py}`, `rust/parity/fixtures/master_mau.xlsx`, `rust/app/tests/fixtures/{translate_golden.json, phieu/vao_{tc3,tc65,tc120,tk30,erp}.json, phieu/py/*.xlsx}`, `rust/app/tests/{excel_translate.rs,dat_hang_xuat.rs}`; Modify `parity/src/main.rs` (lệnh `so-xlsx <a> <b>`).

**Interfaces — Produces:**
```rust
// productplanner::excel::translate — = openpyxl.formula.translate.Translator(formula, origin).translate_formula(dest)
pub fn translate_formula(formula: &str, origin: &str, dest: &str) -> String;
// productplanner::dat_hang::xuat — = app/dat_hang/xuat.py ghi(); Task 18 gọi qua Paths
pub fn ghi(mau_dir: &Path, out_dir: &Path, phieu: &[Map<String, Value>], ma_moi: &[Map<String, Value>],
           ngay: chrono::NaiveDate, thang_plan: u32, thang_ban: &[u32], nguoi_de_nghi: &str)
           -> Result<Map<String, Value>, String>;   // {"trinh_chieu","trinh_ky","check_erp"}: tên file | null
// pp-parity — mỗi khác một dòng "<Sheet>!<Ô>: <trường> py=… rs=…"
pub fn so_xlsx(a: &Path, b: &Path) -> Vec<String>;
```
`so_xlsx` so (đọc cả hai file bằng umya-spreadsheet): tên + thứ tự sheet; từng ô trong hợp hai vùng dùng: giá trị, công thức, mã định dạng số, đậm, màu nền; ô gộp; độ rộng cột (2 chữ số lẻ); định dạng có điều kiện (vùng, loại, công thức, màu chữ/nền của dxf).

- [ ] **Bước 1 — Master giả + golden + đầu vào:** `tao_master_mau.py` dựng `master_mau.xlsx` bằng `tests/helpers.make_workbook` (dùng lại ở Task 8–13): 80 SKU bịa (Tengen 40, Megmeet 15, Shizuma 15, Chint 10; MCCB/MCB/ACB/Contactor/Relay), cột Thông số dạng thật (`Dòng định mức In: 1000A | Khung: 1600A | Số cực: 3P`), 8 mã thiếu Giá List (6 Shizuma), 2 dòng trùng mã, 1 dòng trống Model, tồn có ô trống và ô 0, Hàng đang về, SO T1–T12, nhiều Trạng thái, tham số dòng 2, sheet `Stockuptodate` có KD giữ. `tao_golden_translate.py`: mọi công thức trong hai mẫu `app/dat_hang/mau/*.xlsx` + 40 công thức tự dựng (`$A$1`, `A$1`, `$A1`, `A1:B9`, `A:A`, `1:1`, `Sheet2!B3`, `'Tên có dấu'!C4`, `SUM(OFFSET(A1,1,0))`, chuỗi `"A1"` trong công thức) × 6 cặp origin/dest (dời xuống, lên, sang phải, trái) → `translate_golden.json`. `tao_phieu_mau.py`: dựng DB giả bằng clone Python trên Master giả, gọi `tinh.review` cho 3/65/120 dòng (TRÌNH CHIẾU), 30 dòng (TRÌNH KÝ), 4 mã mới (check_ERP); ghi đầu vào JSON + chạy `xuat.ghi` Python (gán `OUT_DIR` về `phieu/py/`) với `ngay = 2026-11-05`, `thang_plan = 12`, `nguoi_de_nghi = "Nguyễn Văn A"`.
- [ ] **Bước 2 — Test (đỏ):** `tests/excel_translate.rs::golden_translate` (mọi dòng bằng golden). `tests/dat_hang_xuat.rs`: port 1-1 **8** test của `tests/test_dat_hang_xuat.py` + `trinh_chieu_3_khop_python`, `trinh_chieu_65_khop_python`, `trinh_chieu_120_khop_python`, `trinh_ky_30_khop_python`, `check_erp_khop_python` (mỗi test: `ghi` Rust cùng đầu vào → `so_xlsx(py, rs)` rỗng) + `tinh_lai_libreoffice_cung_so` (có `soffice` thì chuyển cả hai file qua LibreOffice rồi so giá trị đã tính bằng `doc_sheet(data_only=true)`; không có thì in "bỏ qua: không có soffice").
- [ ] **Bước 3 — Chạy:** `cargo test -p productplanner --test excel_translate --test dat_hang_xuat` → Kỳ vọng: lỗi biên dịch.
- [ ] **Bước 4 — Code.** `translate.rs`: port `openpyxl/formula/tokenizer.py` + `translate.py`. `xuat.rs`: port 1-1 `app/dat_hang/xuat.py` trên umya-spreadsheet. **Bắt chước openpyxl, không "sửa cho đúng Excel":** `insert_rows/delete_rows` của openpyxl chỉ dời ô (giá trị + style), không đụng công thức ở chỗ khác, ô gộp, định dạng có điều kiện — những phần đó `xuat.py` tự làm; bản Rust phải đi đúng các bước đó (không dùng hàm chèn dòng tự chỉnh tham chiếu của umya).
- [ ] **Bước 5 — Chạy:** như bước 3 → Kỳ vọng: `golden_translate ok`, `14 passed` ở `dat_hang_xuat`. Không đạt sau khi sửa → **dự phòng của spec:** viết `xuat.rs` sửa XML trực tiếp (`zip` + `quick-xml`) cho hai mẫu; ghi ledger ruling.
- [ ] **Bước 6 — Commit** `Rust: dịch công thức, so xlsx, ghi phiếu Đặt hàng — S2 đạt` + đồng bộ. Ghi ledger `S2: đạt`.

### Task 5: Thử S3 — cửa sổ + khay trên Windows

**Spec:** §10 S3, VD2–VD5 (bản thử). **Files:** Create `rust/app/examples/thu_cua_so.rs`; Modify `rust/app/Cargo.toml` (`[target.'cfg(windows)'.dependencies]`: `tao`, `wry`, `tray-icon`, `muda`, `windows-sys`).

- [ ] **Bước 1 — Code:** `#[cfg(windows)] fn main()`: cửa sổ `"Product Planner — thử"` 1600×900 nạp `http://127.0.0.1:8760` (bản Python đang chạy phục vụ); icon khay 64×64 vẽ bằng code (đĩa màu `(244,163,190)`, nhuỵ `(255,232,240)` như `tray.py`), tooltip `Product Planner`, menu **Mở Product Planner** · **Thoát hẳn**; X → ẩn cửa sổ; bấm icon hoặc Mở → hiện lại + focus; Thoát hẳn → thoát. `#[cfg(not(windows))] fn main()` in "chỉ chạy trên Windows".
- [ ] **Bước 2 — Kiểm Linux:** `cargo build -p productplanner --examples` → Kỳ vọng: biên dịch được (bản stub).
- [ ] **Bước 3 — Commit + đồng bộ**, rồi nhờ người dùng (bản Python vẫn mở) chạy `build.bat thu` và kiểm 4 điểm: (1) cửa sổ hiện giao diện thật; (2) bấm X → cửa sổ ẩn, có icon ở khay; (3) bấm icon → cửa sổ hiện lại đúng kích thước; (4) chuột phải → Thoát hẳn → icon mất. Lỗi build → người dùng dán output, sửa, lặp tối đa 3 vòng; vẫn hỏng → làm lại bằng Tauri 2 (`examples/thu_tauri.rs`), ghi ruling.
- [ ] **Bước 4 — Ghi ledger** `S3: đạt 4/4` (hoặc ruling). **Cổng P0:** ledger có S1a, S2, S3 đạt (hoặc ruling sang dự phòng) mới sang Task 6.

---
## P1 — Lõi: dữ liệu, clone, tra cứu, server

### Task 6: `paths`, `he_thong`, `db`

**Spec:** DL1–DL4, §9.1, A1/A3. **Files:** Create `rust/app/src/{paths.rs,he_thong.rs,db.rs,sql/schema_v6.sql}`, `rust/parity/gen/tao_schema.py`, `rust/app/tests/fixtures/db_golden.json`, `rust/app/tests/{paths.rs,db.rs}`, `rust/app/tests/common/{mod.rs,he_thong_gia.rs}`; Modify `main.rs` (mọi lệnh mở DB qua `kiem_mo_data`), `lib.rs`.

**Interfaces — Produces:**
```rust
// paths
pub struct Paths { pub root: PathBuf, pub data: PathBuf, pub out: PathBuf, pub web: PathBuf,
                   pub mau_dat_hang: PathBuf, pub loi_dan_bom: PathBuf, pub todolist: PathBuf }
impl Paths {
    pub fn tu_exe(data: Option<PathBuf>, out: Option<PathBuf>) -> Paths; // gốc = thư mục chứa exe; nằm trong rust/target/** thì đi lên tới thư mục có web/
    pub fn tai(root: &Path, data: Option<PathBuf>, out: Option<PathBuf>) -> Paths;
    pub fn db(&self) -> PathBuf;              // <data>/productplanner.db
    pub fn la_data_that(&self) -> bool;       // data == root/data
}
pub fn kiem_mo_data(p: &Paths) -> Result<(), String>; // còn root/rust/.chua-chuyen và la_data_that() → Err
// he_thong
pub trait HeThong: Send + Sync {
    fn bay_gio(&self) -> chrono::NaiveDateTime;                                   // = datetime.now()
    fn chay(&self, lenh: &[String], opt: &ChayOpt) -> std::io::Result<KetQuaLenh>;   // = subprocess.run
    fn mo(&self, lenh: &[String], opt: &ChayOpt) -> std::io::Result<Box<dyn TienTrinh>>; // = subprocess.Popen
    fn mo_tho(&self, dong_lenh: &str) -> std::io::Result<()>;                      // Popen(chuỗi thô) — explorer
    fn bien(&self, ten: &str) -> Option<String>;
    fn tim_lenh(&self, ten: &str) -> Option<PathBuf>;                             // = shutil.which
    fn la_windows(&self) -> bool;
}
pub struct ChayOpt { pub het_gio: Option<Duration>, pub an_cua_so: bool /*0x08000000*/, pub nhom_rieng: bool /*0x200*/,
                     pub console_moi: bool /*0x10*/, pub stdin: Option<Vec<u8>>, pub cwd: Option<PathBuf>, pub env: Vec<(String, String)> }
pub struct KetQuaLenh { pub ma: Option<i32>, pub stdout: Vec<u8>, pub stderr: Vec<u8>, pub het_gio: bool }
pub trait TienTrinh: Send {
    fn pid(&self) -> u32;
    fn cho_xong(&mut self, het_gio: Duration, huy: &AtomicBool) -> std::io::Result<KetQuaLenh>; // đọc 2 ống song song; hết giờ/huỷ → giết cả cây
}
pub struct HeThongThat;
// db
pub const SCHEMA_VERSION: i64 = 6;
pub enum DbLoi { MoiHon(i64), CuHon(i64), Sqlite(rusqlite::Error), Io(std::io::Error) } // Display: MoiHon = đúng câu Python; CuHon = §9.1
pub fn connect(path: &Path) -> rusqlite::Result<Connection>;   // = db.connect (PRAGMA như Python, đăng ký py_lower)
pub fn open_db(path: &Path) -> Result<Connection, DbLoi>;      // = db.open_db, chỉ v6; chưa có file thì tạo
pub fn init(conn: &Connection) -> rusqlite::Result<()>;        // chạy schema_v6.sql
pub fn normalize_model(v: &str) -> String;  pub fn normalize_label(v: &str) -> String;
pub fn has_fts5(conn: &Connection) -> bool;  pub fn rebuild_fts(conn: &Connection) -> rusqlite::Result<()>;
pub fn get_setting(conn: &Connection, key: &str) -> Option<String>;
pub fn set_setting(conn: &Connection, key: &str, value: &str) -> rusqlite::Result<()>;
pub fn sao_luu(conn: &Connection, phien_ban: i64) -> Result<Option<PathBuf>, DbLoi>;   // = _sao_luu
pub fn dong_map(row: &rusqlite::Row) -> rusqlite::Result<Map<String, Value>>;          // = dict(sqlite3.Row)
```
`Paths` mặc định: `mau_dat_hang = root/app/dat_hang/mau`, `loi_dan_bom = root/app/bom/loi_dan` (Task 32 đổi sang `assets/`), `todolist = root/../TodoList.txt`.

- [ ] **Bước 1 — Fixture:** `tao_schema.py` mở DB mới bằng `db.open_db` Python, ghi `schema_v6.sql` = `sql` của `sqlite_master` (theo `rowid`, bỏ `sqlite_%` và bảng phụ `products_fts_*` do FTS tự tạo) + các câu ghi `settings` mà `init` làm; ghi `db_golden.json` = `normalize_model/normalize_label` Python trên 300 chuỗi (mã giả, NFD, khoảng trắng thừa, NBSP, chữ thường, gạch, ngoặc).
- [ ] **Bước 2 — Test (đỏ):** `tests/db.rs`: port **phần áp dụng** của `tests/test_db_migrate.py` (từ chối DB mới hơn, sao lưu không ghi đè, bản sao hỏng giữa chừng không để file dở, tạo mới); test v1→v5 → `BỎ: spec §9.1 chỉ mở v6`. Thêm: `schema_moi_giong_python` (DB Rust mới tạo: `sqlite_master` bằng fixture), `tu_choi_db_cu_hon_v6` (setting `db_version = 5` → `DbLoi::CuHon`, câu báo chứa `python-final`), `golden_normalize`. `tests/paths.rs`: `tu_choi_data_that_khi_chua_chuyen` (gốc tạm có `rust/.chua-chuyen`: data mặc định → Err và không tạo file nào trong `data/`; `--data` khác → Ok; không có file đánh dấu → Ok), `cli_tu_choi_data_that` (`ProductPlanner server` không `--data`, chạy trong repo → thoát 2, stderr chứa "chưa được duyệt").
- [ ] **Bước 3 — Chạy:** `cargo test -p productplanner --test db --test paths` → Kỳ vọng: lỗi biên dịch.
- [ ] **Bước 4 — Code** 3 module theo Interfaces; port 1-1 `app/db.py` trừ `migrate` (giữ `sao_luu` cho lần nâng sau). `HeThongGia` trong `tests/common` ghi lại lệnh đã gọi, trả kết quả dựng sẵn, giờ cố định.
- [ ] **Bước 5 — Chạy:** như bước 3 → Kỳ vọng: qua hết. **Bước 6 — Commit** `Rust: paths, he_thong, db` + đồng bộ.

### Task 7: `columns`

**Spec:** CL3. **Files:** Create `rust/app/src/columns.rs`, `rust/app/tests/columns.rs`.

**Interfaces — Produces:** port 1-1 `app/columns.py`: `enum Kind` (đúng các kind trong file), `struct Column` (đủ trường dataclass), `static CORE: &[Column]` (77 cột, đúng thứ tự), `core_by_key(&str) -> Option<&'static Column>`, `GROUPS`, `TRACKED_KEYS`, `STOCK_KEYS`, `NUMERIC_KINDS`, `SEARCH_KEYS`, `PATTERNS`, `ROW_BLOCK_TITLE = 1`, `ROW_PARAMS = 2`, `ROW_HEADER = 3`, `ROW_DATA_START = 4`, `SHEET_NAME = "Master_Data"`, `struct HeaderMap`, `map_headers(header_row: &[OCell], block_title_row: Option<&[OCell]>) -> HeaderMap`, `norm_header(&OCell) -> String`, `col_letter_to_index`, `col_index_to_letter`, `find_permission_blocks`, `header_rank`, `header_year`, `best_match`, `coerce(&OCell, Kind) -> OCell`.

- [ ] **Bước 1 — Test (đỏ):** `tests/columns.rs`: port 1-1 các test **không gọi `clone.run`** của `test_cot_phan_quyen.py` (14), `test_cot_theo_doi.py` (6), `test_cot_mo_rong.py` (12); test có gọi clone → Task 8. Thêm `core_77_cot_dung_thu_tu` (so danh sách `key` với golden do Python in ra).
- [ ] **Bước 2 — Chạy:** `cargo test -p productplanner --test columns` → lỗi biên dịch. **Bước 3 — Code** `columns.rs`. **Bước 4 — Chạy** → qua hết. **Bước 5 — Commit** `Rust: columns` + đồng bộ.

### Task 8: `clone`, lệnh `clone` theo lịch — thử S1b

**Spec:** CL1–CL9, LE1, §7.1, §10 S1 (bước b). **Files:** Create `rust/app/src/{clone.rs,clone_daily.rs}`, `rust/parity/src/so_db.rs`, `rust/parity/gen/clone_py.py`, `rust/app/tests/{clone.rs,clone_daily.rs}`; Modify `tests/common/mod.rs` (port `tests/helpers.py`: `make_workbook`, `perm_headers`, `sku` — ghi xlsx bằng `rust_xlsxwriter`), `main.rs` (lệnh `clone [--force] [--nguon <file>]` — `--nguon` là cờ phát triển, = tham số `source_path` của `clone.run`), `parity/src/main.rs` (lệnh `so-db <a.db> <b.db>`).

**Interfaces — Consumes:** `excel::{doc_sheet, OCell}`, `columns::*`, `db::*`, `Paths`, `HeThong`, `py::{float_repr, round_n}`. **Produces:**
```rust
pub const NUM_PRECISION: i32 = 6;  pub const STOCK_SHEET: &str = "Stockuptodate";
pub fn now(he: &dyn HeThong) -> String;                          // = clone.now()
pub fn sha256_file(p: &Path) -> std::io::Result<String>;
pub fn to_text(v: &OCell, kind: Kind) -> Option<String>;         // số: float_repr(round_n(v, 6)) | int; chữ: py_str
pub fn row_hash(values: &[Option<String>]) -> String;            // sha1 hex của các giá trị nối "\x1f", None → ""
pub struct CloneOpts { pub source_path: Option<PathBuf>, pub trigger: String, pub force: bool,
                       #[doc(hidden)] pub loi_sau_dong: Option<usize> }   // chèn lỗi cho test savepoint
pub enum CloneLoi { /* ExcelUnavailable + lỗi khác như Python */ }
pub fn run(conn: &mut Connection, paths: &Paths, he: &dyn HeThong, opts: &CloneOpts) -> Result<Map<String, Value>, CloneLoi>; // = dict dòng sync_runs
pub fn chay_theo_lich(paths: &Paths, he: &dyn HeThong) -> i32;   // clone_daily: 0 / 1 / 2, ghi data/clone.log, cắt > 512 KB
// pp-parity: dump mọi bảng (bỏ bảng phụ FTS) theo khoá chính, so giá trị + typeof, miễn cột giờ
pub fn so_db(a: &Path, b: &Path) -> Vec<String>;
```

- [ ] **Bước 1 — Test (đỏ):** `tests/clone.rs`: port 1-1 `test_clone.py` (34, **trừ** lớp `TestTuaNguoc` → Task 10), `test_clone_savepoint.py` (4), phần còn lại của `test_cot_*` (gọi clone), `test_dat_hang_du_lieu.py` (5). Thêm `clone_duong_dan_co_khoang_trang_va_dau` (nguồn `<tmp>/Product Agentic/Product Master Database.xlsx` → `OK`, đủ dòng), `clone_khop_python_tren_master_mau` (Python `clone_py.py` và Rust clone `master_mau.xlsx` vào hai DB mới → `so_db` rỗng). `tests/clone_daily.rs`: `ma_thoat_0_khi_ok_va_skipped`, `ma_thoat_1_khi_needs_review`, `ma_thoat_2_khi_thieu_file_hoac_chua_cau_hinh`, `clone_log_cat_khi_qua_512kb`.
- [ ] **Bước 2 — Chạy:** `cargo test -p productplanner --test clone --test clone_daily` → lỗi biên dịch.
- [ ] **Bước 3 — Code:** port 1-1 `app/clone.py` + `scripts/clone_daily.py`; mọi chuỗi so sánh đi qua `to_text`; ghi trong savepoint như Python.
- [ ] **Bước 4 — Chạy:** như bước 2 → qua hết.
- [ ] **Bước 5 — S1b (máy ảo, bản Linux mới):** chép DB thật (`.db` + `-wal` + `-shm`) vào `/tmp/s1b/A/` và `/tmp/s1b/B/`, Master thật vào `/tmp/s1b/m.xlsx`; `python3 rust/parity/gen/clone_py.py /tmp/s1b/m.xlsx /tmp/s1b/A/productplanner.db --force`; `rust/target/linux/ProductPlanner --data /tmp/s1b/B clone --nguon /tmp/s1b/m.xlsx --force`; `rust/target/linux/parity so-db /tmp/s1b/A/productplanner.db /tmp/s1b/B/productplanner.db` → Kỳ vọng `0 khác`. Rồi `ProductPlanner --data /tmp/s1b/A clone --nguon /tmp/s1b/m.xlsx --force` → dòng `sync_runs` mới có `rows_new = rows_changed = rows_gone = rows_returned = cells_changed = stock_changed = 0`, không thêm dòng `changes`/`stock_changes`. Ghi ledger `S1b: đạt`; chưa đạt thì không sang Task 15.
- [ ] **Bước 6 — Commit** `Rust: clone + clone theo lịch, S1b đạt` + đồng bộ.

### Task 9: `search`

**Spec:** TC1–TC3 (TC4 ở Task 12). **Files:** Create `rust/app/src/search.rs`, `rust/parity/gen/tao_golden_tra.py`, `rust/app/tests/fixtures/tra_golden.json`, `rust/app/tests/search.rs`.

**Interfaces — Produces:**
```rust
pub const MAX_LIMIT: i64 = 500;  pub const MAX_LOOKUP: usize = 500;  // _CHUNK = 400 nội bộ
pub fn fts_query(text: &str) -> Option<String>;                                       // = _fts_query
pub fn filters(f: &Map<String, Value>) -> (Vec<String>, Vec<rusqlite::types::Value>); // = _filters, stock dùng chung
pub fn search(conn: &Connection, query: &str, filters: &Map<String, Value>, limit: i64, offset: i64,
              order: &str, direction: &str) -> rusqlite::Result<Map<String, Value>>;
pub fn get(conn: &Connection, sku_id: i64) -> rusqlite::Result<Option<Map<String, Value>>>;
pub fn get_by_model(conn: &Connection, model: &str) -> rusqlite::Result<Option<Map<String, Value>>>;
pub fn lookup_many(conn: &Connection, models: &[Value]) -> rusqlite::Result<Map<String, Value>>;
pub fn facets(conn: &Connection) -> rusqlite::Result<Map<String, Value>>;
```
Được dùng dạng truy vấn con `p.sku_id IN (SELECT rowid FROM products_fts WHERE … MATCH ?)` (nhanh ~50 lần, xem spec 2026-11-04 §T10) miễn kết quả và thứ tự giống Python.

- [ ] **Bước 1 — Test (đỏ):** port 1-1 phần gọi thẳng module của `test_search.py` (17), `test_sap_xep.py` (14), `test_tra_nhieu_ma.py` (20). Thêm `lookup_nbsp_nfd` và `golden_tra_master_mau`: `tao_golden_tra.py` chạy `search/lookup_many/facets` Python trên DB clone từ `master_mau.xlsx` với 20 đầu vào (gồm `"MCB"`, `"1600A"`, `"TGM1N-1250M/3300 1000A(small volumn)"`, mã có NBSP, mã NFD, `"' OR 1=1 --"`) → test Rust dựng DB bằng clone Rust, so từng kết quả.
- [ ] **Bước 2 — Chạy:** `cargo test -p productplanner --test search` → lỗi biên dịch. **Bước 3 — Code** `search.rs`. **Bước 4 — Chạy** → qua hết. **Bước 5 — Commit** `Rust: search` + đồng bộ.

### Task 10: `history`, `stock`, `overview`

**Spec:** LS1, TK1, TQ1–TQ2, §7.3. **Files:** Create `rust/app/src/{history.rs,stock.rs,overview.rs}`, `rust/app/tests/{history.rs,stock.rs,overview.rs}`.

**Interfaces — Produces** (cùng tên, cùng tham số như Python, trả `Map`/`Vec<Map>`): `history::{runs(conn, limit: Option<i64>, offset: i64), run_detail(conn, run_id: i64), sku_history(conn, sku_id: i64, limit: i64 /*200*/), value_at(conn, model_norm: &str, column_key: &str, run_id: i64) -> Value, stats(conn)}`; `stock::{list_stock(conn, q: Option<&str>, order: &str /*"total"*/, direction: &str /*"desc"*/, limit: i64 /*40*/, offset: i64, filters: &Map), sku_stock_history(conn, sku_id, limit /*200*/), summary(conn)}`, `stock::MAX_LIMIT = 500`; `overview::{brands, statuses, latest_run(conn, only_ok: bool), recent_changes(conn, run_id, limit /*12*/), missing_price_summary, missing_price_items(conn, limit /*40*/, offset), duplicates, build(conn)}`. Giá trị tồn: làm tròn **từng dòng** bằng `py::round_i`.

- [ ] **Bước 1 — Test (đỏ):** port 1-1 phần gọi module của `test_tong_quan.py` (27), `test_trang_thai.py` (9), `test_ton_kho.py` (30), `test_stock_api.py` (21) và lớp `TestTuaNguoc` của `test_clone.py`.
- [ ] **Bước 2 — Chạy:** `cargo test -p productplanner --test history --test stock --test overview` → lỗi biên dịch. **Bước 3 — Code.** **Bước 4 — Chạy** → qua hết. **Bước 5 — Commit** `Rust: history, stock, overview` + đồng bộ.

### Task 11: `ui_settings`, `export`

**Spec:** ST1, XU1–XU2. **Files:** Create `rust/app/src/{ui_settings.rs,export.rs}`, `rust/parity/gen/tao_xuat_mau.py`, `rust/app/tests/fixtures/xuat/{vao.json,py/*.xlsx}`, `rust/app/tests/{ui_settings.rs,export.rs}`.

**Interfaces — Produces:**
```rust
// ui_settings — khoá, enum, khoảng, bool, chuỗi ≤ 60, drum W/H/P/ANG đúng như ui_settings.py
pub const PREFIX: &str = "ui.";  pub const WINDOW_KEY: &str = "ui.window";  pub const EXPORT_COLS_KEY: &str = "ui.exportCols";
pub fn validate(key: &str, value: &Value) -> Result<Value, String>;
pub fn read_all(conn: &Connection) -> Map<String, Value>;
pub fn apply(conn: &Connection, values: &Map<String, Value>, allow_window: bool) -> Result<Map<String, Value>, String>;
// export
pub const NOT_FOUND: &str = "N/A";  // W_MODEL 42, W_TEXT 20, W_NUM 14, _MAX_TRUNG 999 như Python
pub struct XuatYeuCau { pub sku_ids: Option<Vec<i64>>, pub query: Option<String>, pub filters: Option<Map<String, Value>>,
    pub order: Option<String>, pub direction: Option<String>, pub models: Option<Vec<Value>>, pub cols: Option<Vec<String>> }
pub fn build(conn: &Connection, paths: &Paths, he: &dyn HeThong, req: &XuatYeuCau) -> Result<String, String>; // tên file trong outputs/
pub fn lenh_explorer(duong_dan: &Path) -> String;                       // explorer /select,"<đường dẫn>"
pub fn duong_dan_hop_le(paths: &Paths, ten: &str) -> Result<PathBuf, String>;  // TEN_HOP_LE + trong outputs/ + tồn tại
pub fn open_file(paths: &Paths, he: &dyn HeThong, ten: &str) -> Result<(), String>;
pub fn open_in_explorer(paths: &Paths, he: &dyn HeThong, ten: &str) -> Result<(), String>;
```
- [ ] **Bước 1 — Test (đỏ):** port 1-1 `test_ui_settings.py` (31) và phần module của `test_xuat_file.py` (45). Thêm `lenh_explorer_khoang_trang`: `lenh_explorer(Path::new(r"C:\đường dẫn có khoảng trắng\file.xlsx")) == r#"explorer /select,"C:\đường dẫn có khoảng trắng\file.xlsx""#`; `xuat_khop_python_theo_tick`, `…_theo_tu_khoa_loc`, `…_theo_danh_sach_ma` (đầu vào `vao.json`, file Python do `tao_xuat_mau.py` ghi → `so_xlsx` rỗng).
- [ ] **Bước 2 — Chạy:** `cargo test -p productplanner --test ui_settings --test export` → lỗi biên dịch. **Bước 3 — Code** (ghi xlsx bằng `rust_xlsxwriter`). **Bước 4 — Chạy** → qua hết. **Bước 5 — Commit** `Rust: ui_settings, export` + đồng bộ.

### Task 12: `api`, `server`, lệnh `server`

**Spec:** SV1–SV9, ST2, TC4, CL10, LE2, Review Focus 3. **Files:** Create `rust/app/src/{api.rs,server.rs}`, `rust/app/tests/{api.rs,server.rs,phuc_vu_build.rs}`; Modify `main.rs` (`server`; Linux không lệnh con = `server`).

**Interfaces — Produces:**
```rust
// api
pub struct Ctx<'a> { pub conn: Option<&'a mut Connection>, pub app: &'a AppState }   // None cho route LOCAL_ONLY
pub enum Fail { ThieuThamSo(String), Loi { lop: String, cau: String } }  // 400 "Thiếu tham số '<k>'" | 500 "<lop>: <cau>"
pub type Route = fn(&mut Ctx, &Value) -> Result<Value, Fail>;            // Ok có "error" khác rỗng → 400
pub fn routes() -> &'static [(&'static str, Route)];   // đủ 54 tên, đúng thứ tự api.ROUTES; route của task sau tạm trả Fail::Loi{"NotImplementedError","chưa làm"}
pub const LOCAL_ONLY: &[&str];  pub const LOCAL_DB: &[&str];          // y api.py
pub fn handle(ctx: &mut Ctx, name: &str, payload: &Value) -> (Value, u16);
pub fn p_get<'a>(p: &'a Value, k: &str) -> Option<&'a Value>;          // = p.get(k)
pub fn p_req<'a>(p: &'a Value, k: &str) -> Result<&'a Value, Fail>;    // = p[k]
// server
pub const PORT: u16 = 8760;  pub const APP_SIGNATURE: &str = "productplanner";
pub struct AppState { pub paths: Paths, pub he: Arc<dyn HeThong>, pub db: Mutex<Connection>,
                      pub focus_hook: Mutex<Option<Box<dyn Fn() + Send>>>, pub dang_dong: AtomicBool }  // task sau thêm trạng thái BOM
pub struct ServerHandle { pub addr: SocketAddr, /* luồng + tín hiệu tắt */ }
pub fn build(port: u16, paths: Paths, he: Arc<dyn HeThong>, mac_dinh: bool) -> Result<ServerHandle, String>; // = server.build; mac_dinh = không có --data
pub fn run(h: &ServerHandle);  pub fn stop(h: ServerHandle);   // stop chờ request dở
pub fn set_focus_hook(app: &AppState, f: Box<dyn Fn() + Send>);
```
- [ ] **Bước 1 — Test (đỏ):** port 1-1 `test_server.py` (35, trừ ca `todo.db`/`TodoList.txt` → Task 15 và ca Tailscale → Task 16), `test_phuc_vu_build.py` (14), `test_api.py` (30, trừ route `todo_*` → Task 15) và phần qua API còn treo của Task 8–11. Thêm `tim_kiem_trong_luc_clone`: server trên data tạm (clone `master_mau.xlsx`), gửi `clone_now` đồng thời 20 `search` → mọi request 200 trong 5 s, không thân nào chứa `locked`.
- [ ] **Bước 2 — Chạy:** `cargo test -p productplanner --test api --test server --test phuc_vu_build` → lỗi biên dịch.
- [ ] **Bước 3 — Code:** port 1-1 `app/api.py` (phần P1) + `app/server.py` trên `axum`; mỗi request API chạy trong `spawn_blocking`, khoá `db` trừ `LOCAL_ONLY`.
- [ ] **Bước 4 — Chạy** → qua hết. **Bước 5 — Commit** `Rust: api, server` + đồng bộ.

### Task 13: Bộ so khớp HTTP + corpus P1

**Spec:** §8.2. **Files:** Create `rust/parity/src/chay.rs`, `rust/parity/py_server.py`, `rust/parity/corpus/p1.jsonl`; Modify `parity/src/main.rs` (lệnh mặc định chạy corpus).

**Interfaces — Consumes:** `so_json`, `so_db`, `so_xlsx`; bản Python qua `py_server.py <port> <data_dir> <out_dir>` (gán mọi `OUT_DIR` của `app.*` về `out_dir`, rồi `server.build(port=…, db_path=<data_dir>/productplanner.db)` + `server.run`); bản Rust qua `ProductPlanner --data <dir> --out <dir> --port <p> server`. Python cổng 8761, Rust 8762.

- [ ] **Bước 1 — Corpus P1** `p1.jsonl` (mỗi ý một ca, payload theo đúng tham số Python nhận): `meta`, `status`, `facets`, `overview`, `duplicates`; `search` với `""`, `"MCB"`, `"1600A"`, `"TGM1N-1250M/3300 1000A(small volumn)"`, `"mcb"` + lọc hãng `Tengen`, lọc tồn, `order=list_price desc`, `order=relevance`, `limit=1000`, `offset=60`, `query="' OR 1=1 --"` + `order="list_price; DROP TABLE products"`; `lookup_many` với 3 mã có + 1 không có + 1 lặp + `null`, và 501 mã; `missing_price` `{}` và `offset=40`; `stock` `{}`, `q="Tengen"` + `order=mb asc`, lọc hãng `Megmeet`; `product` `sku_id=1`, `sku_id=99999`, `{}`; `runs` `{}`, `limit=1`; `run_detail` `1`, `999`; `set_source` (ghi) rồi `clone_now` (ghi), `clone_now` gửi kèm `source_path="/etc/passwd"`; `export` (ghi) theo tick, theo từ khoá + cột, theo danh sách mã có mã không thấy; `open_export` tên `../x.xlsx`; `ui_settings`; `ui_settings_set` hợp lệ (ghi), enum sai, `ui.window` (bị chặn); route `khong_co`; route `set_source` với `Host` sai, `Origin` lạ, `Content-Type: text/plain`, header kiểu `tailscale serve`; ca tĩnh `GET /`, `/assets/<file thật>`, `/khong/co`, `/../app/db.py`.
- [ ] **Bước 2 — Chạy (đỏ trước khi có `chay.rs`):** `cargo run -p pp-parity --release -- --nhom p1 --excel rust/parity/fixtures/master_mau.xlsx` → lỗi.
- [ ] **Bước 3 — Code `chay.rs`:** dựng DB gốc bằng clone **Python** trên Master giả (hoặc chép `--du-lieu`), khởi động hai server, chạy corpus theo luật mục Corpus, in kết quả.
- [ ] **Bước 4 — Chạy:** như bước 2 → Kỳ vọng `Tổng: <N> ca, 0 khác`. Khác → sửa module Rust (không sửa corpus để che).
- [ ] **Bước 5 — Dữ liệu thật (máy ảo):** chép `data/*.db` (+ `-wal`, `-shm`) và Master thật vào `/tmp/p1/`; `rust/target/linux/parity --nhom p1 --du-lieu /tmp/p1/data --excel /tmp/p1/m.xlsx` → `0 khác`.
- [ ] **Bước 6 — Commit** `Rust: bộ so khớp, corpus P1 xanh` + đồng bộ.

### Task 14: Kiểm tra quét nguồn

**Spec:** KT1–KT4, XU3. **Files:** Create `rust/app/tests/{giao_dien.rs,mau_sac.rs,quet_nguon.rs}`.

- [ ] **Bước 1 — Test (đỏ → xanh ngay vì đọc file có sẵn; đỏ chỉ khi port sai):** port 1-1 `test_giao_dien.py` (51), `test_mau_sac.py` (18); test route ↔ `frontend/src/services/api.ts` của `test_api.py` thành `quet_nguon.rs::moi_route_co_ham_goi_trong_api_ts` (đọc `api::routes()`); test chỉ có nghĩa với mã Python → thay: `chi_module_duoc_phep_ghi_workbook` (chỉ `export.rs`, `pl.rs`, `bom/xuat.rs`, `dat_hang/xuat.rs` dùng API ghi của `rust_xlsxwriter`/`umya`; `pl.rs` chỉ ghi vào `paths.out`), `crate_khay_chi_trong_tray_rs` (`tray-icon`/`muda` chỉ ở `src/desktop/tray.rs`), `crate_cua_so_chi_trong_win_rs` (`tao`/`wry` chỉ ở `src/desktop/win.rs` và `examples/`). Đường dẫn file tính từ `env!("CARGO_MANIFEST_DIR")/../..`.
- [ ] **Bước 2 — Chạy:** `cargo test -p productplanner --test giao_dien --test mau_sac --test quet_nguon` → qua hết (`chi_module_duoc_phep_ghi_workbook` đúng với code hiện có).
- [ ] **Bước 3 — Commit** `Rust: test quét nguồn` + đồng bộ. **Cổng P1:** `cargo test --workspace` xanh; corpus P1 `0 khác` trên giả và thật; ledger có S1b đạt.

---
## P2 — Việc, Tailscale

### Task 15: `todo` + route `todo_*`

**Spec:** VI1–VI6, SV8, DL5 (todo), TQ1 (`overview.todo`). **Files:** Create `rust/app/src/todo.rs`, `rust/app/tests/todo.rs`, `rust/parity/corpus/p2_viec.jsonl`; Modify `api.rs` (9 route `todo_*`, `overview` thêm `todo`), `server.rs` (ATTACH `todo.db`; cấu hình mặc định nhập `Paths::todolist` một lần).

**Interfaces — Produces:** port 1-1 `app/todo.py`: `TODO_SCHEMA_VERSION = 1`, `SAP_HAN = 3`, `LAU_KHONG_DUNG = 14`, `STATUSES = ["todo","doing","done"]`, `PRIORITIES = ["high","normal","low"]`; `attach(conn, path: &Path, import_from: Option<&Path>)`, `duong_dan`, `available`, `get_task(conn, id, today)`, `classify(task: &Map, today) -> (&'static str, Option<i64>, Option<&'static str>)` (nhóm, số ngày, lý do — như tuple Python), `summary(conn, today)`, `list_tasks(conn, today, status: &str /*"open"*/, priority: Option<&str>, group: Option<&str>, q: Option<&str>, order: &str /*"default"*/)`, `tasks_for_sku`, `save_task(conn, data: &Map, today)`, `delete_task`, `add_log`, `edit_log`, `delete_log`, `import_todolist(conn, path: &Path)`, `pop_import_note(conn)`.

- [ ] **Bước 1 — Test (đỏ):** port 1-1 `test_todo.py` (42) + ca `todo_*` của `test_api.py` + ca `todo.db`/`TodoList.txt` của `test_server.py` (nhập đúng một lần ở cấu hình mặc định, test không đọc `TodoList.txt` thật, `todo.db` hỏng vẫn chạy, cổng bận thì không nối và không nhập).
- [ ] **Bước 2 — Chạy:** `cargo test -p productplanner --test todo --test api --test server` → đỏ. **Bước 3 — Code.** **Bước 4 — Chạy** → qua hết.
- [ ] **Bước 5 — Corpus `p2_viec`:** `todo_summary`; `todo_list` mặc định, `status=all`, `q="dat hang"` (không dấu), `priority=high`, theo từng nhóm; `todo_save` (ghi) việc mới, tên rỗng, ngày `1999-12-31`, sửa với `updated_at` cũ (xung đột); `todo_get`; `todo_delete` (ghi); `todo_log_add/edit/delete` (ghi); `todo_for_sku` có mã gắn; `overview` sau khi thêm việc. Chạy giả + thật → `0 khác`.
- [ ] **Bước 6 — Commit** `Rust: todo` + đồng bộ.

### Task 16: `tailscale` + route `tailscale_*`

**Spec:** TS1–TS3. **Files:** Create `rust/app/src/tailscale.rs`, `rust/app/tests/tailscale.rs`, `rust/parity/corpus/p2_tailscale.jsonl`; Modify `api.rs`.

**Interfaces — Produces** (port `tailscale_*` của `app/api.py`, mọi câu `TS_*` giữ nguyên): `status(he: &dyn HeThong) -> Map`, `on(he, dang_dong: &AtomicBool) -> Map`, `off(he) -> Map`, `close(he, dang_dong: &AtomicBool)`; `GO_CHIA_SE = ["serve", "--https=443", "off"]`; lệnh chạy với `an_cua_so = true`.

- [ ] **Bước 1 — Test (đỏ):** port 1-1 `test_tailscale.py` (26) + ca Tailscale của `test_server.py` (403 qua `tailscale serve`), giả lập CLI bằng `HeThongGia` với đúng output các test Python dùng.
- [ ] **Bước 2 — Chạy** `cargo test -p productplanner --test tailscale` → đỏ. **Bước 3 — Code.** **Bước 4 — Chạy** → qua hết.
- [ ] **Bước 5 — Corpus `p2_tailscale`:** `tailscale_status`, `tailscale_on`, `tailscale_off` trên máy không có Tailscale (container, máy ảo) → cùng câu lỗi; cùng ba route kèm header `tailscale serve` → 403. `0 khác`.
- [ ] **Bước 6 — Commit** `Rust: tailscale` + đồng bộ.

## P3 — Đặt hàng, P&L

### Task 17: `dat_hang::{tinh, kho}` + route review / lịch sử / mở / xoá

**Spec:** DH1, DH3, DL5 (dh). **Files:** Create `rust/app/src/dat_hang/{tinh.rs,kho.rs}`, `rust/parity/gen/tao_golden_tach.py`, `rust/app/tests/fixtures/tach_golden.json`, `rust/app/tests/dat_hang.rs`, `rust/parity/corpus/p3_dat_hang.jsonl`; Modify `api.rs` (`dat_hang_review`, `dat_hang_lich_su`, `dat_hang_mo`, `dat_hang_xoa_lan`), `server.rs` (ATTACH `dat_hang.db` as `dh`).

**Interfaces — Produces:** port 1-1 `tinh.py` (`tach_dong(text)`, `thang_ban(ngay) -> Vec<u32>`, `thang_plan_mac_dinh(ngay)`, `goi_y(conn, ma, n /*5*/)` — điểm bằng `py::ratio`, `review(conn, dong, ngay, thang_plan, chon: Option<&Map>)`) và `kho.py` (`DH_SCHEMA_VERSION = 1`, `attach`, `duong_dan`, `available`, `luu_lan(conn, meta, dong)`, `xoa_lan(conn, ids: Option<&[i64]>)`, `lich_su(conn, n /*10*/)`, `dat_lan_truoc(conn, sku_ids)`).

- [ ] **Bước 1 — Test (đỏ):** port 1-1 `test_dat_hang_tinh.py` (10), `test_dat_hang_kho.py` (6), ca không Xuất của `test_dat_hang_api.py`. Thêm `tach_dong_nbsp_crlf_nfd` (golden `tao_golden_tach.py`: 30 đoạn dán có NBSP, CRLF, tab cuối dòng, mã NFD, `1,478`, `10 cái`).
- [ ] **Bước 2 — Chạy** `cargo test -p productplanner --test dat_hang` → đỏ. **Bước 3 — Code.** **Bước 4 — Chạy** → qua hết.
- [ ] **Bước 5 — Corpus `p3_dat_hang`:** `dat_hang_review` với danh sách có mã trùng, mã không có, SL `1,478`, SL `0`, dòng thiếu mã, `chon` cho dòng chưa khớp, `thang_plan = 1` và `12` (qua năm); `dat_hang_lich_su`; `dat_hang_xoa_lan` một lần và `tat_ca` (ghi); `dat_hang_mo` tên lạ. `0 khác` (giả + thật).
- [ ] **Bước 6 — Commit** `Rust: đặt hàng — tính, kho` + đồng bộ.

### Task 18: route `dat_hang_xuat`, check_ERP, lệnh `lam-sach-mau`

**Spec:** DH2, DH4, LE4. **Files:** Create `rust/app/src/dat_hang/lam_sach.rs`, `rust/parity/gen/tao_lam_sach_mau.py`, `rust/app/tests/fixtures/lam_sach/py/*.xlsx`, `rust/app/tests/dat_hang_xuat_api.rs`; Modify `api.rs` (`dat_hang_xuat`), `main.rs` (`lam-sach-mau <tc> <tk>` ghi vào `Paths::mau_dat_hang`).

**Interfaces — Consumes:** `dat_hang::xuat::ghi` (Task 4) với `paths.mau_dat_hang`, `paths.out`. **Produces:** `dat_hang::lam_sach::chay(tc: &Path, tk: &Path, dich: &Path) -> Result<(), String>` (= `scripts/lam_sach_mau_dat_hang.py`).

- [ ] **Bước 1 — Test (đỏ):** port 1-1 ca Xuất còn lại của `test_dat_hang_api.py` (số lấy từ DB dù client gửi khác, tick dòng Đủ, chặn SL ≤ 0 / không có gì để xuất, `ui.dhNguoiDeNghi` ≤ 60 ký tự, 403 qua Tailscale). Thêm `lam_sach_khop_python` (chạy trên hai mẫu hiện có → `so_xlsx` với bản Python rỗng).
- [ ] **Bước 2 — Chạy** `cargo test -p productplanner --test dat_hang_xuat_api` → đỏ. **Bước 3 — Code.** **Bước 4 — Chạy** → qua hết.
- [ ] **Bước 5 — Corpus `p3_dat_hang` thêm:** `dat_hang_xuat` (ghi) có tick, có mã mới (check_ERP), số client khác DB, SL ≤ 0, rỗng, người đề nghị 61 ký tự → so JSON + bảng `dh.*` + ba file xlsx. `0 khác`.
- [ ] **Bước 6 — Commit** `Rust: xuất phiếu đặt hàng, làm sạch mẫu` + đồng bộ.

### Task 19: `pl` + route `pl_*`

**Spec:** PL1–PL2. **Files:** Create `rust/app/src/pl.rs`, `rust/parity/gen/tao_golden_pl.py`, `rust/app/tests/{pl.rs,fixtures/pl/*}`, `rust/parity/corpus/p3_pl.jsonl`; Modify `api.rs`.

**Interfaces — Produces:** `pub const VAT: f64 = 0.08;` `doc_gia(text: &str) -> Option<f64>` (theo `doc_gia` Python), `tinh(conn, dong: &[Value]) -> Map`, `ghi_excel(paths: &Paths, kq: &Map, ngay: NaiveDate) -> Result<String, String>` (file tạm rồi đổi tên; chỉ ghi vào `paths.out`).

- [ ] **Bước 1 — Test (đỏ):** port 1-1 `test_pl.py` (12), `test_pl_xuat.py` (5), `test_pl_api.py` (7). Thêm `pl_dan_nbsp_nfd` (golden `tao_golden_pl.py`), `pl_xuat_khop_python` (`so_xlsx` rỗng).
- [ ] **Bước 2 — Chạy** `cargo test -p productplanner --test pl` → đỏ. **Bước 3 — Code.** **Bước 4 — Chạy** → qua hết.
- [ ] **Bước 5 — Corpus `p3_pl`:** `pl_tinh` với giá `"1.500.000 ₫"`, `"2,5"`, `"VND 300000"`, SL trống, mã không có, dòng tiêu đề lỡ dán, mã trùng, số âm, 0, mã chưa có giá vốn; `pl_xuat` (ghi) → file so bằng `so_xlsx`; `pl_mo` tên lạ. `0 khác`.
- [ ] **Bước 6 — Commit** `Rust: P&L` + đồng bộ.

## P4 — BOM

### Task 20: `bom::{kho, khuon}` + tài nguyên

**Spec:** BO7 (kho), DL5 (bom). **Files:** Create `rust/app/src/bom/{mod.rs,kho.rs,khuon.rs,bai_hoc_san.json,khuon.json}`, `rust/parity/gen/tao_tai_nguyen_bom.py`, `rust/app/tests/bom_kho.rs`; Modify `server.rs` (ATTACH `bom.db`; lần chạy dở → `failed`).

**Interfaces — Produces:** port 1-1 `kho.py` (`BOM_SCHEMA_VERSION = 1`, `attach`, `duong_dan`, `available`, `ket_noi_rieng(db_path, bom_path) -> Connection`, `danh_sach(conn, status: Option<&str>)`, `de_xuat(conn, kind, khoa, gia_tri, ly_do, bang_chung, nguon /*"claude"*/)`, `quyet(conn, id, duyet: bool)`, `them_tay`, `xoa_bai_hoc`, `bat_tat`, `tao_run`, `cap_nhat_run(conn, run_id, cot: &Map)`, `luu_dong`, `xoa_run(conn, ids: Option<&[i64]>)`, `lich_su(conn, n /*10*/)`, `kiem_regex(khoa: &str) -> Result<(), String>` bằng `fancy-regex`). Bài học nạp sẵn và khuôn JSON **không chép tay**: `tao_tai_nguyen_bom.py` xuất từ Python ra `bai_hoc_san.json`, `khuon.json`; Rust `include_str!`.

- [ ] **Bước 1 — Test (đỏ):** port 1-1 `test_bom_kho.py` (12); thêm `bai_hoc_san_giong_python`, `kiem_regex_giong_python` (golden 40 mẫu regex, gồm lookahead, backref, lặp lồng `(a+)+`).
- [ ] **Bước 2 — Chạy** `cargo test -p productplanner --test bom_kho` → đỏ. **Bước 3 — Code.** **Bước 4 — Chạy** → qua hết. **Bước 5 — Commit** `Rust: bom kho, khuôn` + đồng bộ.

### Task 21: `bom::doc`

**Spec:** BO1. **Files:** Create `rust/app/src/bom/doc.rs`, `rust/parity/gen/tao_golden_doc_bom.py`, `rust/app/tests/bom_doc.rs`.

**Interfaces — Produces:** port 1-1 `doc.py`: `struct DongVao` (đủ trường), `loai_dau_vao(ten_file: &str)`, `dau_nhom(ten: &str) -> bool`, `doc_bang(path: &Path)` (Excel qua `excel::doc_sheet`, CSV như module `csv` Python), `doc_chu(text: &str)`, `tu_json(ds: &Value)`.

- [ ] **Bước 1 — Test (đỏ):** port 1-1 `test_bom_doc.py` (13); thêm `doc_chu_nbsp_crlf` và `doc_bang_khop_python` (golden trên các file trong `tests/fixtures/bom/` + 5 file dựng thêm: CSV UTF-8 có BOM, CSV `;`, xlsx có dòng nhóm, xlsx tiêu đề ở dòng 12).
- [ ] **Bước 2 — Chạy** `cargo test -p productplanner --test bom_doc` → đỏ. **Bước 3 — Code.** **Bước 4 — Chạy** → qua hết. **Bước 5 — Commit** `Rust: bom doc` + đồng bộ.

### Task 22: `bom::{khop, ung_vien}`

**Spec:** BO2. **Files:** Create `rust/app/src/bom/{khop.rs,ung_vien.rs}`, `rust/app/tests/common/bom.rs` (port `tests/bom_helpers.py`), `rust/parity/gen/tao_golden_khop.py`, `rust/app/tests/bom_khop.rs`.

**Interfaces — Produces:** port 1-1 `khop.py` (`so`, `chuan`, `thong_so`, `struct SP`, `struct DanhMuc`, `struct BaiHoc`, `gia_tri_hop_le`, `tach`, `struct KetQua`, `khop_bom(dong, dm, bh)`, `mo_ta_bai_hoc`) và `ung_vien.py` (`GIOI_HAN = 20`, `mo_ta`, `tim_ma(dm, loai, tu_khoa, thong_so, chi_con_ton, n)`, `ung_vien(ts, dm, n)`). `DanhMuc` dựng được từ DB (`productplanner.db`) và từ `danh_muc_mau.json`.

- [ ] **Bước 1 — Test (đỏ):** port 1-1 `test_bom_khop.py` (20) + ca khớp của `test_bom_review.py`; thêm `khop_khop_python` (golden: `khop_bom` Python trên 150 dòng BOM dựng từ danh mục mẫu — loại, cực, dòng, kA, MCCB chỉnh dòng, phụ kiện — so mức + mã + lý do).
- [ ] **Bước 2 — Chạy** `cargo test -p productplanner --test bom_khop` → đỏ. **Bước 3 — Code.** **Bước 4 — Chạy** → qua hết. **Bước 5 — Commit** `Rust: bom khớp, ứng viên` + đồng bộ.

### Task 23: `bom::claude`

**Spec:** BO4, Review Focus 2. **Files:** Create `rust/app/src/bom/claude.rs`, `rust/app/tests/bom_claude.rs`.

**Interfaces — Produces:**
```rust
pub const PHIEN_BAN_TOI_THIEU: (u32, u32, u32) = (2, 1, 259);  pub const MODELS: [&str; 3] = ["haiku", "sonnet", "opus"];  pub const MAX_TURNS: u32 = 30;
pub enum ClaudeLoi { /* = class ClaudeLoi, câu dịch lỗi như Python */ }
pub fn tim_claude(he: &dyn HeThong) -> Option<PathBuf>;                 // PATH, rồi %USERPROFILE%\.local\bin
pub fn kiem_tra(he: &dyn HeThong, het_gio: Duration) -> Map<String, Value>;   // bom_check
pub fn mo_dang_nhap(he: &dyn HeThong) -> Result<(), ClaudeLoi>;        // cmd.exe /k <claude> auth login, console_moi
pub fn chay(he: &dyn HeThong, prompt: &str, thu_muc: &Path, khuon: &Value, loi_dan: &Path, mcp_cmd: &[String],
            model: &str, effort: &str, het_gio: Duration, huy: &AtomicBool, mcp_env: Option<&[(String, String)]>)
            -> Result<Value, ClaudeLoi>;
```
Bộ cờ **y hệt** `claude.py` (`-p`, `--output-format json`, `--json-schema`, `--restricted`, `--tools Read`, `--strict-mcp-config`, `--mcp-config <thu_muc>/mcp.json`, `--allowedTools "Read(./**),mcp__pp__*"`, `--permission-mode dontAsk`, `--permission-prompts none`, `--system-prompt-file`, `--model`, `--effort`, `--max-turns 30`, `--no-session-persistence`, `--disable-slash-commands`); prompt qua stdin; `an_cua_so + nhom_rieng`; huỷ/hết giờ → giết cả cây (Windows `taskkill /T /F`). `mcp_cmd` của bản Rust = `[<exe>, "mcp-tra", "--db", <db>, "--bom-db", <bom.db>]`.

- [ ] **Bước 1 — Test (đỏ):** port 1-1 `test_bom_claude.py` (16) bằng `HeThongGia`; thêm `mcp_json_duong_dan_co_khoang_trang` (`thu_muc` = `<tmp>/Product Agentic/BOM thử`: `mcp.json` đúng JSON, lệnh gọi đúng từng phần tử).
- [ ] **Bước 2 — Chạy** `cargo test -p productplanner --test bom_claude` → đỏ. **Bước 3 — Code.** **Bước 4 — Chạy** → qua hết. **Bước 5 — Commit** `Rust: gọi Claude Code` + đồng bộ.

### Task 24: lệnh `mcp-tra`

**Spec:** BO5, LE4. **Files:** Create `rust/app/src/bom/mcp_tra.rs`, `rust/parity/gen/tao_golden_mcp.py`, `rust/app/tests/bom_mcp.rs`; Modify `main.rs`.

**Interfaces — Produces:** `pub fn main(args: &[String], vao: &mut dyn BufRead, ra: &mut dyn Write) -> i32` (= `mcp_tra.main`: JSON-RPC 2.0 mỗi dòng một thông điệp; công cụ `tim_ma`, `xem_ma`, `bai_hoc`; hai DB mở `file:<path>?mode=ro`); CLI `ProductPlanner mcp-tra --db <p> --bom-db <p>`.

- [ ] **Bước 1 — Test (đỏ):** port 1-1 `test_bom_mcp.py` (8) qua stdio thật (chạy binary); thêm `phien_mcp_giong_python` (golden: một phiên 12 thông điệp — `initialize`, `tools/list`, mỗi công cụ đúng + sai tham số, method lạ — so từng dòng trả lời).
- [ ] **Bước 2 — Chạy** `cargo test -p productplanner --test bom_mcp` → đỏ. **Bước 3 — Code.** **Bước 4 — Chạy** → qua hết. **Bước 5 — Commit** `Rust: mcp-tra` + đồng bộ.

### Task 25: `bom::cham`

**Spec:** BO3. **Files:** Create `rust/app/src/bom/cham.rs`, `rust/parity/gen/tao_golden_cham.py`, `rust/app/tests/bom_cham.rs`.

**Interfaces — Produces:** port 1-1 `cham.py`: `LO = 60`, `struct KetQuaCham`, `can_cham(kq, toan_bo)`, `loi_nhan(dong, kq, stt_lo, dm, bh) -> String`, `kiem_bai_hoc(b, dm)`, `ap_dung(kq, tra_loi, stt_da_gui, dm, loai_dong)`, `cham(dong, kq, dm, bh, toan_bo: bool, chay_claude: &mut dyn FnMut(&str) -> Result<Value, ClaudeLoi>)`, `diem(kc)`.

- [ ] **Bước 1 — Test (đỏ):** port 1-1 `test_bom_cham.py` (14) + ca chấm còn lại của `test_bom_review.py`; thêm `loi_nhan_giong_python` (golden: lời nhắn gửi Claude trùng từng byte cho 5 lô dựng sẵn).
- [ ] **Bước 2 — Chạy** `cargo test -p productplanner --test bom_cham` → đỏ. **Bước 3 — Code.** **Bước 4 — Chạy** → qua hết. **Bước 5 — Commit** `Rust: bom chấm` + đồng bộ.

### Task 26: `bom::{chay, xuat}` + route `bom_*`

**Spec:** BO6, BO8, Review Focus 3. **Files:** Create `rust/app/src/bom/{chay.rs,xuat.rs}`, `rust/app/tests/{bom_api.rs,bom_xuat.rs}`, `rust/parity/gia/claude`, `rust/parity/corpus/p4_bom.jsonl`; Modify `api.rs` (mọi route `bom_*` trừ `bom_learn`), `server.rs`/`AppState` (dừng lần chạy khi thoát).

**Interfaces — Produces:** port 1-1 `chay.py` (`HET_GIO_DOC = 300 s`, `HET_GIO_CHAM = 600 s`; một lần chạy toàn tiến trình như biến module Python; `trang_thai()`, `huy()`, `dung_khi_thoat()`, `bat_dau(paths, he, ten_file, du_lieu: Option<Vec<u8>>, chu: Option<String>, cham_toan_bo, model, effort, dung_claude)`, `bo_lan(ids)`; luồng nền dùng `kho::ket_noi_rieng`) và `xuat.py` (`slug(ten) -> String`, `ghi(…)` → `BOM_<slug>_YYMMDD.xlsx`, `-2`, `-3`). Corpus thêm trường `"cho": {"route": "bom_status", "con_tro": "/trang_thai", "ket_thuc": ["xong","loi","huy"]}` — harness hỏi mỗi 200 ms, tối đa 120 s.

- [ ] **Bước 1 — Test (đỏ):** port 1-1 `test_bom_api.py` (22), `test_bom_xuat.py` (9), ca không phải "học" của `test_bom_them.py`; thêm `bom_status_trong_luc_chay_nen` (Claude giả trả sau 2 s; trong lúc đó 20 `bom_status` + 20 `search` → 200 trong 5 s, không `locked`) và `bom_xuat_khop_python` (`so_xlsx` rỗng).
- [ ] **Bước 2 — Chạy** `cargo test -p productplanner --test bom_api --test bom_xuat` → đỏ. **Bước 3 — Code.** **Bước 4 — Chạy** → qua hết.
- [ ] **Bước 5 — Corpus `p4_bom`** (PATH trỏ `parity/gia/` cho cả hai bên): `bom_check`; `bom_start` dán chữ khi tắt Claude (`ui.bomClaude = false`), file xlsx khi bật Claude giả, `cham_toan_bo = true`, ảnh khi tắt Claude (lỗi), lúc đang chạy (từ chối) — mỗi ca `cho` tới khi xong rồi so JSON + `bom.*` + file Excel; `bom_cancel`; `bom_lessons` + `decide` + `toggle` + `add` (hợp lệ / regex sai) + `delete` (ghi); `bom_history`; `bom_history_delete` một lần / tất cả; `bom_codes`; `bom_open` tên lạ. `0 khác`.
- [ ] **Bước 6 — Commit** `Rust: BOM chạy nền, xuất, route` + đồng bộ.

### Task 27: `bom::hoc`, route `bom_learn`, lệnh `thu-claude-bom`, BOM thật

**Spec:** BO7 (học), LE3. **Files:** Create `rust/app/src/bom/{hoc.rs,thu_claude.rs}`, `rust/app/tests/{bom_hoc.rs,bom_that.rs}`; Modify `api.rs` (`bom_learn`), `main.rs` (`thu-claude-bom [--nhanh]`, lệnh ẩn `thu-bom-that --data <dir> --mau <dir>`).

**Interfaces — Produces:** `hoc::hoc_tu_file(conn, path: &Path, ten_file: &str)`; `thu_claude::chay(he, nhanh: bool) -> i32` (= `scripts/thu_claude_bom.py`: 3 model × 5 effort, `--nhanh` = sonnet/medium, đúng bộ cờ Task 23).

- [ ] **Bước 1 — Test (đỏ):** port 1-1 ca "học" của `test_bom_them.py`, `test_bom_that.py` (4 — tự bỏ qua khi thiếu `data/bom_mau/`, như Python); thêm `thu_claude_dung_lenh` (bằng `HeThongGia`: 15 lệnh đúng thứ tự, `--nhanh` 1 lệnh).
- [ ] **Bước 2 — Chạy** `cargo test -p productplanner --test bom_hoc --test bom_that` → đỏ. **Bước 3 — Code.** **Bước 4 — Chạy** → qua hết (`bom_that` bỏ qua trên container).
- [ ] **Bước 5 — BOM thật (máy ảo):** chép `data/productplanner.db` + `data/bom_mau/` vào `/tmp/bt/`; `rust/target/linux/ProductPlanner thu-bom-that --data /tmp/bt --mau /tmp/bt/bom_mau` → Kỳ vọng: BOM Chint 23/23, mốc testbaogia đạt (giống `python -m unittest tests.test_bom_that`).
- [ ] **Bước 6 — Commit** `Rust: BOM học, thử Claude, BOM thật` + đồng bộ.

---
## P5 — Desktop, so khớp toàn bộ, kiểm tay

### Task 28: `desktop` — phần logic (test trên Linux)

**Spec:** VD1, VD2, VD3, VD5, VD6, VD7 (logic), VD9. **Files:** Create `rust/app/src/desktop/mod.rs`, `rust/app/tests/desktop.rs`.

**Interfaces — Produces:** port 1-1 `app/desktop.py` với hai chỗ nối thay pywebview/pystray: `trait CuaSo` (hiện, ẩn, đưa lên trước, đọc hình học/trạng thái `Normal|Minimized|Maximized`, đóng; mọi lệnh tới cửa sổ chạy trên luồng giao diện) và `trait Khay` (dừng, còn sống). Hằng `DEFAULT_SIZE = (1600, 900)`, `CHO_HIEN = 15`, `MIN_OVERLAP = 100`, các câu `MSG_*`. Hàm: `probe(port, het_gio) -> ThamDo { Trong, DangChay, Khac, Cu, Treo }`, `request_focus`, `fits_screen`, `initial_geometry(saved: Option<&Value>, screens: &[Hinh])`, `struct GeometryTracker`, `on_closing`, `nen_an(co_khay, dang_thoat, tat_may) -> bool`, `main(opts, mo_cua_so, thong_bao, tailscale_dong, bom_dung) -> i32` (tham số hàm tiêm vào như `desktop.main` Python).

- [ ] **Bước 1 — Test (đỏ):** port 1-1 `test_desktop.py` (77) bằng `CuaSo`/`Khay` giả; test chỉ về nội bộ pywebview → `BỎ: thay bằng kiểm tay Task 31` (ghi rõ bước kiểm tay tương ứng).
- [ ] **Bước 2 — Chạy** `cargo test -p productplanner --test desktop` → đỏ. **Bước 3 — Code.** **Bước 4 — Chạy** → qua hết. **Bước 5 — Commit** `Rust: desktop — logic` + đồng bộ.

### Task 29: Cửa sổ WebView2 + khay trên Windows

**Spec:** VD2–VD8. **Files:** Create `rust/app/src/desktop/{win.rs,tray.rs}`, `rust/parity/gen/tao_golden_icon.py`, `rust/app/tests/{tray.rs,fixtures/icon64.rgba}`; Modify `main.rs` (Windows, không lệnh con → `desktop::main`; `#![windows_subsystem = "windows"]`; `--debug` gắn console + bật DevTools).

**Interfaces — Consumes:** `CuaSo`, `Khay`, `desktop::main` (Task 28), `server::{build, run, stop, set_focus_hook}`, `tailscale::close`, `bom::chay::dung_khi_thoat`. **Produces:** `win::CuaSoWry` (tao + wry, impl `CuaSo`), `tray::{TITLE = "Product Planner", make_image(size: u32) -> Vec<u8> /*RGBA*/, create(on_open, on_quit, on_lost, het_gio /*5 s*/) -> Option<KhayThat>}` (menu đúng chữ `tray.py`; callback chạy ngoài luồng khay); phát hiện tắt máy `GetSystemMetrics(SM_SHUTTINGDOWN)`; thông báo `MessageBoxW`; thiếu WebView2 → thông báo kèm link như Python.

- [ ] **Bước 1 — Test (đỏ):** port 1-1 `test_tray.py` (12) qua backend khay giả; thêm `icon_giong_pillow` (RGBA 64×64 bằng golden do `tray.make_image` Python sinh).
- [ ] **Bước 2 — Chạy** `cargo test -p productplanner --test tray` → đỏ. **Bước 3 — Code.** **Bước 4 — Chạy** → qua hết (phần `cfg(windows)` chỉ biên dịch trên Windows).
- [ ] **Bước 5 — Build trên Windows (người dùng):** thoát hẳn bản Python, chép `data` → `data-thu`, `build.bat`, chạy `ProductPlanner.exe --data data-thu`: mở được; X về khay; bấm icon hiện lại đúng chỗ; mở exe lần 2 → cửa sổ cũ lên trước; Thoát hẳn. Lỗi build → người dùng dán output, sửa, lặp. Xong thì mở lại bản Python.
- [ ] **Bước 6 — Commit** `Rust: cửa sổ + khay Windows` + đồng bộ.

### Task 30: So khớp toàn bộ, đủ đối chiếu, đo

**Spec:** §8, §11, cổng P5. **Files:** Create `docs/superpowers/plans/2026-11-05-viet-lai-bang-rust-ket-qua.md`.

- [ ] **Bước 1 — Giả:** `for n in p1 p2_viec p2_tailscale p3_dat_hang p3_pl p4_bom; do cargo run -p pp-parity --release -- --nhom $n --excel rust/parity/fixtures/master_mau.xlsx; done` → mỗi nhóm `0 khác`; tổng ca phủ đủ **54** route (harness in route chưa có ca nào → phải rỗng).
- [ ] **Bước 2 — Thật (máy ảo):** cùng vòng lặp với `--du-lieu /tmp/p5/data --excel /tmp/p5/m.xlsx` (bản sao mới) → `0 khác`.
- [ ] **Bước 3 — Đối chiếu đủ:** `PP_DOI_CHIEU_DU=1 cargo test -p productplanner --test doi_chieu` → qua (427 hàm + 835 test đều có dòng).
- [ ] **Bước 4 — Đo** (ghi vào file kết quả, bảng Python | Rust): RAM đỉnh tiến trình server (Linux: `VmHWM` trong `/proc/<pid>/status` sau corpus `p1`); độ trễ `search "MCB"` trung bình 100 lần trên bản sao thật; thời gian clone Master thật (`--force`); dung lượng exe. Windows (người dùng, PowerShell): `Get-Process ProductPlanner,msedgewebview2 | Measure-Object WorkingSet64 -Sum` so với `pythonw,msedgewebview2`; thời gian từ double-click tới thấy cửa sổ. **Cổng:** clone và tìm kiếm của Rust không chậm hơn Python; không đạt → sửa trước khi sang Task 31.
- [ ] **Bước 5 — Commit** `Rust: so khớp 54/54, đủ đối chiếu, số đo` + đồng bộ.

### Task 31: Kiểm tay trên Windows

**Spec:** §8.3. **Files:** Modify `…-ket-qua.md` (bảng kiểm).

- [ ] **Bước 1 — Chuẩn bị (người dùng):** khay Python → Thoát hẳn; chép `data` → `data-thu`; `build.bat`; chạy `ProductPlanner.exe --data data-thu`.
- [ ] **Bước 2 — Kiểm (người dùng làm, tôi ghi kết quả):** (1) 6 bước khay của README "Khay hệ thống — thử lần đầu"; (2) bật Từ xa → điện thoại mở link → tra một mã → tắt; (3) Bốc BOM một file mẫu với Claude thật → ra Excel; (4) Đăng nhập Claude mở cửa sổ console; (5) Xuất kết quả → Mở thư mục chọn đúng file; (6) Xuất phiếu Đặt hàng (TRÌNH CHIẾU, TRÌNH KÝ, check_ERP) và P&L → mở bằng Excel không báo sửa file, số đúng; (7) nút Clone; (8) `ProductPlanner.exe --data data-thu clone` → mã thoát 0, có dòng mới trong `data-thu\clone.log`; (9) mở exe lần 2 → không có cửa sổ thứ hai. Xong mở lại bản Python.
- [ ] **Bước 3 — Ghi kết quả** vào file kết quả; điểm nào hỏng → sửa (task con trong ledger), build lại, kiểm lại điểm đó. **Cổng P5:** đủ 9/9 + Task 30 đạt.
- [ ] **Bước 4 — Commit** `Rust: kiểm tay Windows đạt` + đồng bộ.

## P6 — Chuyển hẳn

### Task 32: Chuyển sang bản Rust

**Spec:** §12. **Dừng hỏi người dùng trước bước 2** (thay đổi khó lùi trên máy người dùng).

**Files:** Create `assets/dat_hang/mau/*`, `assets/bom/loi_dan/*`, `rust/app/tests/fixtures/bom/danh_muc_mau.json`; Modify `rust/app/src/paths.rs` (tài nguyên ở `assets/`), `README.md`, `.gitignore`; xoá khỏi cây git (máy người dùng: bước đồng bộ chuyển vào `to_delete/python/`): `app/**/*.py`, `app/dat_hang/mau/`, `app/bom/loi_dan/`, `scripts/`, `chay.py`, `ProductPlanner.pyw`, `requirements.txt`, `tests/` (sau khi chép fixture cần), `rust/parity/py_server.py`, `rust/.chua-chuyen`.

- [ ] **Bước 1 — Hỏi người dùng** (AskUserQuestion): đã xem kết quả Task 30–31, đồng ý chuyển? Không đồng ý → dừng.
- [ ] **Bước 2 — Tag:** `git tag python-final <commit Python cuối>`; bundle đồng bộ gồm cả tag (`… bundle create … main python-final`).
- [ ] **Bước 3 — Test (đỏ):** `tests/paths.rs::tai_nguyen_o_assets` (`Paths::tai` → `mau_dat_hang == root/assets/dat_hang/mau`, `loi_dan_bom == root/assets/bom/loi_dan`); `tu_choi_data_that_khi_chua_chuyen` đổi thành `mo_data_that_sau_khi_chuyen` (không còn file đánh dấu → Ok). Chạy `cargo test -p productplanner --test paths` → đỏ.
- [ ] **Bước 4 — Code:** chuyển tài nguyên + fixture; sửa `Paths`; `git rm` các file Python ở danh sách trên; README viết lại các mục Cài một lần · Dùng hằng ngày · Clone bằng script · Chạy kiểm thử · Sơ đồ module · Cấu trúc thư mục · Cần gì để chạy (không còn Python; `build.bat`; `cargo test --workspace`); `rust/parity/` giữ phần Rust, ghi chú bản Python tham chiếu ở tag `python-final`.
- [ ] **Bước 5 — Chạy:** `cargo test --workspace` → qua hết. Commit `Chuyển hẳn sang bản Rust` + đồng bộ (file `D` vào `to_delete/python/`).
- [ ] **Bước 6 — Trên Windows (người dùng):** khay Python → Thoát hẳn; `build.bat`; đổi lịch clone (PowerShell, chạy với quyền của người dùng):
  ```powershell
  $goc = "C:\Users\user\Desktop\Product Agentic\productplanner"
  Get-ScheduledTask | Where-Object { $_.Actions.Arguments -like '*clone_daily*' } | ForEach-Object {
    Set-ScheduledTask -TaskName $_.TaskName -TaskPath $_.TaskPath -Action (New-ScheduledTaskAction -Execute "$goc\ProductPlanner.exe" -Argument "clone" -WorkingDirectory $goc) }
  ```
  Lối tắt Desktop trỏ `ProductPlanner.exe`. Mở app trên dữ liệu thật → Tổng quan đúng số; chờ một lần clone theo lịch → dòng mới trong `data/clone.log`, `sync_runs.trigger = scheduled`.
- [ ] **Bước 7 — Đường lùi (ghi vào README):** `git checkout python-final -- app scripts chay.py ProductPlanner.pyw requirements.txt tests`, đổi lịch về `pythonw scripts\clone_daily.py`; dữ liệu dùng chung, không cần chuyển đổi.

---

## Bảng phủ spec

| Spec | Task |
|---|---|
| VD1–VD9 | 28, 29, 31 |
| SV1–SV9 | 12 (SV8 phần Việc: 15) |
| DL1–DL4 · DL5 | 6 · 15, 17, 20 |
| CL1–CL9 · CL10 | 7, 8 · 12 |
| TC1–TC3 · TC4 | 9 · 12 |
| TQ1–TQ2, TK1, LS1 | 10 (+ `overview.todo`: 15) |
| XU1–XU2 · XU3 | 11 · 14 |
| ST1 · ST2 | 11 · 12 |
| TS1–TS3 | 16 |
| VI1–VI6 | 15 |
| BO1 · BO2 · BO3 · BO4 · BO5 · BO6 · BO7 · BO8 | 21 · 22 · 25 · 23 · 24 · 26 · 20, 27 · 26 |
| DH1, DH3 · DH2 · DH4 | 17 · 4, 18 · 18 |
| PL1–PL2 | 19 |
| LE1 · LE2 · LE3 · LE4 | 8 · 12 · 27 · 18, 24 |
| KT1–KT4 | 14 |
| §7 bẫy 1–10 | 2, 3, 8 (1, 2), 2, 10 (3), 2, 17 (4), 2 (5, 6), 12 (7, 9), 8 (8), 8, 11 (10) |
| §8 chứng minh | 1 (đối chiếu), 13, 30 (so khớp), 31 (kiểm tay) |
| §9 quyết định | 6 (v6), Global Constraints (thư viện), 14 (KT) |
| §10 S1 · S2 · S3 | 3, 8 · 4 · 5 |
| §11 đo | 30 |
| §12 chuyển hẳn | 32 |
| Phụ lục A–F | 1 (danh mục), mọi task (dòng `doi_chieu.tsv`), 30 (đủ) |
