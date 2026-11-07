# Viết lại bằng Rust — kết quả (Task 30 – 31)

Plan: `2026-11-05-viet-lai-bang-rust.md`. Spec: `../specs/2026-11-05-viet-lai-bang-rust-design.md`
(cổng P5: so khớp trên mockup **và** dữ liệu thật, kiểm tay đạt, bảng tick đủ, số đo mục 11).
Nhánh `claude/dreamy-ritchie-cnbdse`. Cập nhật 2026-11-07.

Phần làm được trên máy phát triển (Linux, không có dữ liệu thật — spec A4) đã xong; các ô
**CHỜ NGƯỜI DÙNG** chạy trên Windows của người dùng theo `rust/README.md`.

## 1. So khớp HTTP — dữ liệu giả

```
cd rust
cargo run -p pp-parity --release -- --nhom p1,p2_viec,p2_tailscale,p3_dat_hang,p3_pl,p4_bom --excel parity/fixtures/master_mau.xlsx
```

| Nhóm | Ca | Khác |
|---|---|---|
| p1 (tra cứu, lịch sử, tồn, tổng quan, setting, phục vụ file, 2 route vòng đời) | 60 | 0 |
| p2_viec (khung Việc) | 52 | 0 |
| p2_tailscale (Từ xa, Tailscale giả) | 14 | 0 |
| p3_dat_hang (Đặt hàng, xuất phiếu) | 68 | 0 |
| p3_pl (P&L) | 48 | 0 |
| p4_bom (Bốc BOM, Claude giả) | 92 | 0 |
| **Tổng** | **334** | **0** |

Route có ca trong corpus: **55/55** = 53 route của `api.ROUTES` (phụ lục B liệt kê đủ 53 —
con số "54 route" ở đầu spec là đếm nhầm) + 2 route vòng đời `instance`, `focus` (thêm ở
Task 30). So JSON, mã HTTP, mọi bảng của 4 DB sau route có ghi, file Excel xuất ra.

Thêm — Master giả **4.800 mã** (nhân 60 lần `master_mau.xlsx`, mã đổi hậu tố) cho danh mục và
kết quả tìm kiếm cỡ thật: cả 6 nhóm → **334 ca, 0 khác**.

## 2. So khớp HTTP — dữ liệu thật

**CHỜ NGƯỜI DÙNG** — `rust/README.md`, mục "So khớp HTTP trên bản sao dữ liệu thật" (đủ 6 nhóm,
bản sao `data` + Master thật). Kỳ vọng: mỗi nhóm `0 khác`.

## 3. Bảng đối chiếu

`PP_DOI_CHIEU_DU=1 cargo test -p productplanner --test doi_chieu` → **qua**: 1262 dòng = 427
hàm + 835 test Python, mỗi dòng trỏ tới hàm / test Rust có thật hoặc ghi `BỎ: <lý do>`
(23 dòng BỎ: 9 hàm, 14 test — nâng DB v1–v5 (spec §9.1), pywebview, hàm dựng không cần).

## 4. Test

| Bộ | Kết quả |
|---|---|
| `cargo test --workspace` (Linux) | 976 test qua, 0 hỏng |
| `python -m unittest discover -s tests` | 835 OK (6 bỏ qua) |
| `./kiem-windows.sh -p productplanner --lib --bins --examples` | biên dịch sạch cho x86_64-pc-windows-msvc |
| clippy (Linux + target Windows) | 0 cảnh báo trên mã mới |

## 5. Số đo (spec mục 11; cổng: clone và tìm kiếm của Rust không chậm hơn Python)

`python3 rust/parity/gen/do_hieu_nang.py --excel <master.xlsx> [--du-lieu <thư mục DB>]` — chạy
trên bản sao trong thư mục tạm: clone `--force` (trung vị), RAM đỉnh server (VmHWM, chỉ Linux)
sau các ca chỉ đọc của corpus p1, `search "MCB"` trung bình 100 lần (mỗi lần một kết nối).

Máy phát triển (Linux, bản release):

| Số đo | Master mẫu 80 mã: Python | Rust | Master giả 4.800 mã: Python | Rust |
|---|---|---|---|---|
| clone `--force` | 0,28 s | 0,03 s | 2,57 s | 1,02 s |
| `search "MCB"` trung bình | 4,55 ms | 2,49 ms | 456,30 ms | 6,65 ms |
| RAM đỉnh server | 53,5 MB | 13,7 MB | 65,5 MB | 26,1 MB |
| File chạy (Linux) | — | 12,3 MB | — | 12,3 MB |

Cổng trên dữ liệu giả: **đạt** (Rust nhanh hơn ở cả clone và tìm kiếm, kết quả giống hệt).

Dữ liệu thật / Windows — **CHỜ NGƯỜI DÙNG** (PowerShell, gốc repo, bản Python đã Thoát hẳn,
sau `.\build.bat`):

```powershell
python rust\parity\gen\do_hieu_nang.py --du-lieu data --excel "<đường dẫn Master thật>"
```

(chỉ đọc `data`, đo trên bản sao tạm; dòng RAM in "—" trên Windows). RAM khi chạy app:
`(Get-Process ProductPlanner,msedgewebview2 | Measure-Object WorkingSet64 -Sum).Sum / 1MB` so
với `pythonw,msedgewebview2`; thời gian từ double-click tới thấy cửa sổ; dung lượng
`ProductPlanner.exe`.

| Số đo (thật) | Python | Rust |
|---|---|---|
| clone `--force` Master thật | chờ | chờ |
| `search "MCB"` trung bình | chờ | chờ |
| RAM app (gồm WebView2) | chờ | chờ |
| Double-click → thấy cửa sổ | chờ | chờ |
| Dung lượng `ProductPlanner.exe` | — | chờ |

## 6. Ghi nhận

- Test chập chờn `cli.rs::server_ctrl_c_dong_db` (Task 26, "Connection reset by peer"): test
  chọn cổng bằng bind 0 rồi thả cho server bind lại — tiến trình khác có thể chiếm cổng ở giữa
  và client nối nhầm vào server đang tắt của nó. Sửa: server in cổng thật đã bind (giống hệt khi
  cổng cố định), test chạy `--port 0` rồi đọc cổng từ dòng in đầu.
- Bước máy người dùng còn chờ: S1a, S1b, S3, so khớp thật (mục 2), lam-sach-mau trên mẫu thật,
  BOM thật, thử Claude với exe Rust, build + kiểm cửa sổ (Task 29), số đo thật (mục 5), kiểm tay
  (mục 7) — lệnh ở `rust/README.md`.

## 7. Kiểm tay trên Windows (Task 31)

Chuẩn bị: khay Python → Thoát hẳn; chép `data` → `data-thu`; `.\build.bat`; chạy
`.\ProductPlanner.exe --data data-thu`. Xong mở lại bản Python.

| # | Kiểm | Kết quả |
|---|---|---|
| 1 | 6 bước khay của README "Khay hệ thống — thử lần đầu" | chờ |
| 2 | Bật Từ xa → điện thoại mở link → tra một mã → tắt | chờ |
| 3 | Bốc BOM một file mẫu với Claude thật → ra Excel | chờ |
| 4 | Đăng nhập Claude mở cửa sổ console | chờ |
| 5 | Xuất kết quả → Mở thư mục chọn đúng file | chờ |
| 6 | Xuất phiếu Đặt hàng (TRÌNH CHIẾU, TRÌNH KÝ, check_ERP) và P&L → mở bằng Excel không báo sửa file, số đúng | chờ |
| 7 | Nút Clone | chờ |
| 8 | `ProductPlanner.exe --data data-thu clone` → mã thoát 0, có dòng mới trong `data-thu\clone.log` | chờ |
| 9 | Mở exe lần 2 → không có cửa sổ thứ hai (cửa sổ cũ lên trước) | chờ |

Thêm từ Task 29 (README "Cửa sổ + khay thật"): mở lại đúng chỗ / đúng cỡ (cả phóng to);
`--debug` có console + F12; không `--data` → hộp báo `.chua-chuyen`; máy không có WebView2
Runtime → hộp báo kèm link tải; đăng xuất Windows khi app ở khay → mở lại thấy Từ xa đang tắt.
