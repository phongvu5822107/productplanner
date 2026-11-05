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
```

Trên Windows, ở gốc repo: `build.bat` (build release, chép `ProductPlanner.exe` ra
gốc repo), `build.bat thu` (chạy ví dụ cửa sổ + khay).

| Bản Python | Bản Rust |
|---|---|
| `ProductPlanner.pyw` | `ProductPlanner.exe` |
| `chay.py` | `ProductPlanner.exe --debug` |
| `python -m app.server` | `ProductPlanner.exe server` |
| `scripts/clone_daily.py` | `ProductPlanner.exe clone` |
| `scripts/lam_sach_mau_dat_hang.py` | `ProductPlanner.exe lam-sach-mau <tc.xlsx> <tk.xlsx>` |
| `scripts/thu_claude_bom.py` | `ProductPlanner.exe thu-claude-bom [--nhanh]` |
| `python -m app.bom.mcp_tra` | `ProductPlanner.exe mcp-tra` |

Cờ chung: `--data <dir>` (thư mục DB), `--out <dir>` (thư mục file xuất),
`--port <n>`. Lệnh chưa port xong in `chưa làm: <lệnh>` và thoát 3.

## Không đụng dữ liệu thật trước khi chuyển

Còn file `rust/.chua-chuyen` thì bản Rust **từ chối mở `data/` thật** — mọi lần chạy
phải có `--data <thư mục khác>` (bản sao, thư mục tạm). File này chỉ bỏ đi ở bước
chuyển hẳn (Task 32), sau khi người dùng duyệt.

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
