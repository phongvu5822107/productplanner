# Clone toàn bộ chức năng Python sang Rust — Design

Ngày: 2026-11-05 · **Bản 2** (viết lại: thêm danh mục chức năng đầy đủ) · Trạng thái: **chờ duyệt** · Plan: chưa lập.
Phụ lục sinh tự động: `2026-11-05-viet-lai-bang-rust-phu-luc.md` (427 hàm, 54 route, 4 file SQLite, khoá setting, 835 test, lệnh ngoài).

## 1. Ý định

"Clone toàn bộ bằng Rust" = bản Rust **làm mọi việc bản Python đang làm, y hệt**, rồi thay
hẳn Python. Không thêm, không bớt, không sửa chức năng nào.

Thước đo "toàn bộ" là hai danh sách, dùng làm bảng tick đến cuối:
- **Mục 3** — 17 nhóm chức năng, mỗi dòng một mã (VD1, CL4…), hành vi phải giữ, chỗ vào, nguồn Python, test Python.
- **Phụ lục** — mọi hàm, route, bảng, khoá setting, file test, lệnh ngoài; sinh từ mã nguồn nên không sót.

Xong = mọi dòng mục 3 và mọi hàm ở phụ lục A có bằng chứng theo mục 8.

Đã nói trước với người dùng (người dùng vẫn quyết làm): RAM chủ yếu nằm ở WebView2
(150–300 MB, giữ nguyên khi đổi ngôn ngữ); tìm kiếm chậm do câu truy vấn, không do Python.
Spec **không hứa** nhanh hơn hay nhẹ hơn — chỉ đo và báo (mục 11).

## 2. Phạm vi

| | Gồm |
|---|---|
| **Clone sang Rust** | `app/` (31 file, ~8.300 dòng), `scripts/` (3 file), `ProductPlanner.pyw`, `chay.py`, `tests/*.py` (45 file, 835 test — kể cả test quét CSS/git đang viết bằng Python) |
| **Dùng lại, không đổi** | `frontend/` + `web/` (React, 421 test vitest), mẫu `app/dat_hang/mau/*.xlsx`, lời dặn `app/bom/loi_dan/*.md`, fixture `tests/fixtures/bom/danh_muc_mau.json`, mọi file trong `data/`, `docs/` |
| **Không làm** | Đổi API, schema, giao diện, câu chữ; thêm chức năng; bản desktop cho Linux/macOS; spec đang treo `2026-11-04-tra-dong-dinh-muc-va-khung-nhieu-ma` (làm sau, trên bản Rust); sửa spec/plan cũ trong `docs/` (là lịch sử) |

**Không được xảy ra (chạy được vẫn là hỏng):**
- A1. Mất/hỏng `todo.db`, `bom.db`, `dat_hang.db` — không dựng lại được.
- A2. Clone bằng Rust sinh **"sửa" giả** trong `changes` vì `row_hash` lệch.
- A3. Bản Python hằng ngày bị ảnh hưởng trước khi bản Rust được duyệt.
- A4. Dữ liệu thật (giá, tồn, BOM khách) rời máy người dùng.

## 3. Danh mục chức năng phải clone

Cột *Test* = file test Python phải có bản Rust phủ cùng hành vi. Hành vi chi tiết: code
Python + README mục tương ứng + spec cũ trong `docs/superpowers/specs/`.

### VD — Khởi động, cửa sổ, khay · `desktop.py`, `tray.py`, `ProductPlanner.pyw`, `chay.py` · Test: `test_desktop` (77), `test_tray` (12) · README "Dùng hằng ngày", "Khay hệ thống", "Cửa sổ và setting"

| Mã | Chức năng phải giữ |
|---|---|
| VD1 | Dò cổng 8760 (`probe`): trống → chạy; đang có Product Planner → `focus` rồi thoát 0; chương trình khác / bản cũ / treo → hộp báo lỗi rồi thoát 2 |
| VD2 | Cửa sổ WebView2 riêng, mặc định 1600×900; khôi phục `ui.window` (x, y, rộng, cao, phóng to); chồng < 100 px lên mọi màn hình → về giữa màn chính; theo dõi phóng to |
| VD3 | Bấm X: lưu `ui.window`, ẩn về khay, server + Tailscale chạy tiếp; không dựng được khay / khay chết → X là thoát hẳn (không bao giờ ẩn mà không có icon) |
| VD4 | Khay: icon vẽ bằng code (hoa 64×64, đúng màu `tray.py`), menu **Mở Product Planner** · **Thoát hẳn**, bấm icon = Mở; khay chỉ dựng sau khi cửa sổ hiện; callback chạy ngoài luồng khay; Explorer khởi động lại → icon quay lại |
| VD5 | Mở lại (khay hoặc mở exe lần 2): đúng vị trí/trạng thái, đưa lên trước; mọi thao tác cửa sổ chạy trên luồng giao diện; bấm Mở ngay sau X không bị ẩn lại |
| VD6 | Thoát hẳn: lưu `ui.window` → huỷ lần BOM đang chạy → ngắt chia sẻ Tailscale → chờ request dở → tắt |
| VD7 | Windows tắt máy/đăng xuất: không chặn (`SM_SHUTTINGDOWN`) |
| VD8 | Thiếu WebView2 → báo kèm link tải; `--debug` (thay `chay.py`): console + DevTools F12 |
| VD9 | Hai route vòng đời `instance` (chữ ký `productplanner`), `focus` (gọi hook đưa cửa sổ lên) |

### SV — Server HTTP · `server.py`, `api.handle` · Test: `test_server` (35), `test_phuc_vu_build` (14), phần `test_api`

| Mã | Chức năng phải giữ |
|---|---|
| SV1 | Bind `127.0.0.1:8760` cố định; cổng bận → báo, không lên cổng khác |
| SV2 | Phục vụ `web/`: bảng MIME (+ charset cho kiểu chữ), SPA fallback về `index.html` cho đường dẫn không có dấu chấm và không bắt đầu `/api`, chặn ra ngoài `web/`, header cache như Python |
| SV3 | Nhúng `ui.*` vào `<meta name="pp-settings">` của `index.html` (JSON `sort_keys`, `<` → `<`) |
| SV4 | `POST /api/<tên>` JSON; 200 / 400 (`{error}` hoặc `Thiếu tham số …`) / 404 / 500 như `api.handle`; JSON `ensure_ascii=False`, `default=str` |
| SV5 | Chỉ trả lời chính app: kiểm Host (`127.0.0.1`/`localhost`:cổng, `*.ts.net`:443), Origin, Content-Type → 403 "Chỉ nhận request từ chính Product Planner." |
| SV6 | Route tại máy (`LOCAL_ONLY`, `LOCAL_DB` — phụ lục B) → 403 khi request mang dấu `tailscale serve` |
| SV7 | Một khoá DB quanh mọi route trừ `LOCAL_ONLY`; request đồng thời an toàn |
| SV8 | Khởi tạo: mở DB chính, ATTACH `todo`/`bom`/`dh` cạnh DB; cấu hình mặc định mới nhập `TodoList.txt`; file phụ hỏng → chỉ khung đó báo lỗi; cổng bận → không ATTACH, không nhập |
| SV9 | Tắt êm: chờ request đang dở (setting vừa thả chuột không mất) |

### DL — Dữ liệu · `db.py` · Test: `test_db_migrate` (25, phần còn áp dụng — xem 9.1) · Phụ lục C, D

| Mã | Chức năng phải giữ |
|---|---|
| DL1 | Mở/tạo `productplanner.db` v6: WAL, mọi bảng, chỉ mục, FTS5 `products_fts` + trigger `products_ai/ad/au` — câu `CREATE` giống hệt Python (test: so `sqlite_master` của DB mới tạo bởi hai bản) |
| DL2 | DB mới hơn code → từ chối, câu báo như Python; DB cũ hơn v6 → mục 9.1 |
| DL3 | `normalize_model`, hàm SQL `py_lower`, `get/set_setting`, `has_fts5` (+ nhánh LIKE khi thiếu FTS5) |
| DL4 | Sao lưu `.bak` trước khi nâng schema (SQLite backup → file tạm → đổi tên, không ghi đè, hậu tố thời gian) — giữ cho lần nâng sau |
| DL5 | ATTACH 3 DB phụ: tạo bảng nếu chưa có, `meta` phiên bản; file hỏng không ném ra ngoài |

### CL — Clone Excel → DB · `clone.py`, `columns.py` · Test: `test_clone` (34), `test_clone_savepoint` (4), `test_cot_phan_quyen` (14), `test_cot_theo_doi` (6), `test_cot_mo_rong` (12), `test_dat_hang_du_lieu` (5) · README "Bốn trạng thái…", "Khi bạn đổi cấu trúc cột", "Cấu trúc dữ liệu"

| Mã | Chức năng phải giữ |
|---|---|
| CL1 | Chép Excel nguồn ra file tạm rồi đọc chỉ-đọc sheet `Master_Data`; Excel đang mở vẫn đọc được; không bao giờ ghi vào Excel |
| CL2 | sha256 file trùng lần OK trước → `SKIPPED` |
| CL3 | Dò tiêu đề → 77 cột lõi + `extra` (JSON) cho cột lạ; tên cũ (`Tổng`…), mẫu `SO <năm>` (lấy năm mới nhất, không mất cột kia), khối phân quyền 16 cột, khối tồn kho theo tiêu đề khối; `schema_log` mỗi lần |
| CL4 | Thiếu Model/Hãng hoặc cấu trúc đổi → `NEEDS_REVIEW`, không ghi gì; lỗi → `FAILED` kèm lý do thật; mọi ghi trong savepoint |
| CL5 | `sku_id` bền: thêm, sửa, rời Excel (`is_present=0`, không xoá), quay lại; trùng mã → bỏ dòng sau + `run_warnings`; model trống → cảnh báo |
| CL6 | `changes`: thêm/xoá model, 7 cột `TRACKED_KEYS`, tham số dòng 2 (`excel_param.col<n>`, một dòng PARAM mỗi lần); `row_hash` = sha1 của `to_text` các cột lõi nối `\x1f` (bẫy 7.1) |
| CL7 | Tồn kho: 3 cột, `stock_changes` một dòng đủ ba cặp cũ→mới (trống ≠ 0), không vào `changes` |
| CL8 | KD giữ hàng từ sheet `Stockuptodate` → `reserved_qty` (ngoài `row_hash`, không đổi `updated_at`); thiếu sheet → `NO_STOCK_SHEET`, clone vẫn OK |
| CL9 | `sync_runs` đủ cột (trigger `manual`/`scheduled`, nguồn, mtime, size, sha, số đếm, note, error); `last_clone_at` |
| CL10 | Route `clone_now` (bỏ qua đường dẫn client gửi), `set_source` (tại máy) |

### TC — Tra cứu · `search.py` · Test: `test_search` (17), `test_sap_xep` (14), `test_tra_nhieu_ma` (20)

| Mã | Chức năng phải giữ |
|---|---|
| TC1 | `search`: FTS5 tiền tố từng từ nối AND, ký tự lạ thành khoảng trắng (đúng chỗ tokenizer `unicode61` cắt); không FTS5 → LIKE; bỏ SKU đã rời; lọc `brand/category/series/status/stock/has/missing`; sắp `relevance/recent/<cột>` có hướng, ô trống cuối, phá hoà bằng model, chống injection; `limit ≤ MAX_LIMIT`, `offset`, `total` |
| TC2 | `lookup_many`: ≤ 500 mã, chia lô 400 tham số, mã lặp, mã không có, SKU rời = không thấy, giữ thứ tự |
| TC3 | `facets`: brand, category, series, sale_status kèm số đếm |
| TC4 | `product`: chi tiết SKU + lịch sử thay đổi + lịch sử tồn |

### TQ — Tổng quan · `overview.py` · Test: `test_tong_quan` (27), `test_trang_thai` (9)

| Mã | Chức năng phải giữ |
|---|---|
| TQ1 | `overview`: totals, theo hãng, lần clone gần nhất, thay đổi gần đây, thiếu Giá List (count, by_brand), trùng mã, tồn kho (skus, MB, MN, **giá trị = Σ làm tròn từng dòng** Giá NK VND × Tổng tồn), trạng thái tồn kho (trống ≠ 0), `todo` (lỗi todo không làm hỏng Tổng quan); chỉ đọc |
| TQ2 | `missing_price`, `duplicates` (lấy từ cảnh báo lần clone, không từ DB sản phẩm) |

### TK — Tồn kho · `stock.py` · Test: `test_ton_kho` (30), `test_stock_api` (21)

| Mã | Chức năng phải giữ |
|---|---|
| TK1 | `stock`: SKU có ≥ 1 ô tồn, mặc định Tổng giảm dần, ô trống cuối, bộ lọc dùng chung `_filters`, ô lọc tìm cả tên; tổng hợp; lịch sử tồn một SKU |

### LS — Lịch sử · `history.py` · Test: trong `test_clone`, `test_api`

| Mã | Chức năng phải giữ |
|---|---|
| LS1 | `status`, `runs` (mới nhất trước), `run_detail` (sự kiện theo `ORDER_KIND`), `sku_history`, `value_at` (tua ngược `changes` từ hiện tại) |

### XU — Xuất kết quả · `export.py` · Test: `test_xuat_file` (45), phần `test_api`

| Mã | Chức năng phải giữ |
|---|---|
| XU1 | `export` theo tick (`sku_ids`) / từ khoá + lọc / danh sách mã (giữ thứ tự dán, không thấy = `N/A`); cột theo `ui.exportCols`, Model luôn đầu; kiểu ô, trống vs `N/A`, độ rộng; tên `ketqua-YYMMDD.xlsx`, `-2`, `-3`, không ghi đè |
| XU2 | `open_export` và mở file chung: ba lớp chặn tên (`TEN_HOP_LE`, trong `outputs/`, tồn tại); `explorer /select,"…"` truyền chuỗi thô |
| XU3 | Chỉ `export`, `pl`, `bom/xuat`, `dat_hang/xuat` được ghi workbook; P&L chỉ ghi vào `outputs/` |

### ST — Setting và meta · `ui_settings.py`, `api.meta` · Test: `test_ui_settings` (31)

| Mã | Chức năng phải giữ |
|---|---|
| ST1 | `ui_settings` / `ui_settings_set`: kiểm từng khoá (enum, khoảng, bool thật, chuỗi ≤ 60, drum `W/H/P/ANG`, `exportCols`); `ui.window` chỉ desktop ghi; sai → 400, không ghi gì |
| ST2 | `meta`: thông tin app, nguồn Excel, có FTS5 |

### TS — Tailscale · `api.tailscale_*` · Test: `test_tailscale` (26) · spec `2026-09-26-cong-tac-tailscale`

| Mã | Chức năng phải giữ |
|---|---|
| TS1 | `tailscale_status`: đọc trạng thái, ra link `https://*.ts.net`; đủ lý do lỗi (chưa cài/không trong PATH, chưa mở, chưa đăng nhập, đang ngắt, quá giờ) — đúng câu chữ |
| TS2 | `tailscale_on`: lệnh `serve --bg` HTTPS 443 → `127.0.0.1:8760` như Python, chạy lại cờ Tailscale gợi ý, dừng nếu cửa sổ đang đóng |
| TS3 | `tailscale_off` và lúc thoát: chỉ `serve --https=443 off` (không `serve reset`); không bật cửa sổ console |

### VI — Việc · `todo.py` · Test: `test_todo` (42), phần `test_api` · spec `2026-10-01-viec-todo`

| Mã | Chức năng phải giữ |
|---|---|
| VI1 | `todo_get`, `todo_save`, `todo_delete` — tạo/sửa/xoá việc: tên bắt buộc, ngày 2000–2099, trạng thái/ưu tiên hợp lệ; chống ghi đè theo `updated_at` ("Việc vừa được sửa ở nơi khác") |
| VI2 | `todo_log_add`, `todo_log_edit`, `todo_log_delete` — nhật ký; `touched_at` ≠ `updated_at`; xoá việc xoá cả nhật ký và mã gắn |
| VI3 | Gắn/gỡ mã, mã đã rời Excel / không còn trong DB; `todo_for_sku` |
| VI4 | `todo_list`, `todo_summary` — `classify` theo ngày máy (Quá hạn, Đến hạn, Sắp hạn 3 ngày, Lâu không đụng 14 ngày), `summary`, sắp mặc định, lọc không dấu |
| VI5 | Nhập `TodoList.txt` một lần (BOM/CRLF, dòng sai mẫu, một giao dịch, không nhập lần hai); `import_note` trả đúng một lần |
| VI6 | `todo.db` hỏng → route todo báo lỗi kèm đường dẫn, phần khác chạy |

### BO — BOM · `app/bom/*` · Test: 11 file `test_bom_*` (152) · spec `2026-10-03-bom`

| Mã | Chức năng phải giữ |
|---|---|
| BO1 | Đọc đầu vào: Excel/CSV (tiêu đề trong 15 dòng đầu, cột theo chữ không dấu, STT, ĐVT, SL `1,478` / `10 cái`, dòng nhóm), chữ dán (tab), ảnh/PDF → Claude đọc ra JSON |
| BO2 | Khớp mã: `ghi_nho`, `dong_nghia`, `giai_ma` (regex người dùng), đọc thông số (loại, cực, dòng, kA, MCCB chỉnh dòng, phụ kiện…) → `chac/kiem/khong`; ứng viên ≤ 20/dòng |
| BO3 | Chấm bằng Claude: chọn dòng gửi (hoặc toàn bộ), lô 60, kiểm câu trả lời (mã phải có thật, đổi loại → `kiem`), lô lỗi, điểm, nhận xét |
| BO4 | Gọi `claude -p` với **đúng bộ cờ** của `bom/claude.py`, dữ liệu qua stdin, `mcp.json` trỏ lệnh `mcp-tra`, hết giờ, giết cả cây tiến trình, dịch lỗi; tìm `claude` ở PATH hoặc `%USERPROFILE%\.local\bin`; `bom_check` (phiên bản ≥ 2.1.259, đăng nhập); `bom_claude_login` mở cửa sổ mới `cmd.exe /k claude auth login` |
| BO5 | MCP stdio chỉ đọc (JSON-RPC 2.0, mỗi dòng một thông điệp): `tim_ma`, `xem_ma`, `bai_hoc`; DB mở `mode=ro` |
| BO6 | `bom_start`, `bom_status`, `bom_cancel` — chạy nền, một lần một lúc, kết nối SQLite riêng (không giữ khoá server); Huỷ không ghi file; tắt Claude (`ui.bomClaude`) → không gọi, chặn ảnh/PDF; lần dở thành `failed` khi mở lại |
| BO7 | `bom_lessons`, `bom_lesson_decide`, `bom_lesson_toggle`, `bom_lesson_delete`, `bom_lesson_add`, `bom_learn` — bài học: nạp sẵn; đề xuất → chờ duyệt / tăng số lần / sửa bài cũ / đã bỏ thì không đề xuất lại; duyệt, bật/tắt, xoá, thêm tay (kiểm regex, loại regex lặp lồng); học từ Excel đã sửa (`bom_learn`) |
| BO8 | `bom_history`, `bom_open`, `bom_history_delete`, `bom_codes` — Excel `BOM_<tên>_YYMMDD.xlsx`: sheet BOM + Tóm tắt, công thức thành tiền/tổng, dòng Claude thêm `3a`, chữ mở đầu `=` giữ là chữ; lịch sử, mở file, xoá một lần/tất cả; tìm mã |

### DH — Đặt hàng · `app/dat_hang/*` · Test: `test_dat_hang_tinh` (10), `_xuat` (8), `_kho` (6), `_api` (16) · spec `2026-10-20-dat-hang`

| Mã | Chức năng phải giữ |
|---|---|
| DH1 | `dat_hang_review`: tách dòng dán (tab, số cuối dòng, `1,478`, SL ≤ 0, thiếu mã), tháng plan/tháng bán qua năm, gộp trùng, khớp chuẩn hoá + gợi ý (`SequenceMatcher`), đèn Đủ/Thiếu/Mã mới, tồn/đang về/giữ/khả dụng, bán 3 tháng, "đặt lần trước"; không lưu |
| DH2 | `dat_hang_xuat`: số lấy lại từ DB (bỏ số client gửi), chặn SL ≤ 0 / không có gì; TRÌNH CHIẾU (chèn/xoá dòng, dịch công thức, tiêu đề tháng, khối phê duyệt, định dạng có điều kiện), TRÌNH KÝ, check_ERP; tên + `-2`; lưu lần xuất; `ui.dhNguoiDeNghi` |
| DH3 | `dat_hang_lich_su`, `dat_hang_mo`, `dat_hang_xoa_lan` (một lần / tất cả, file Excel giữ) |
| DH4 | Lệnh `lam-sach-mau` (thay `scripts/lam_sach_mau_dat_hang.py`): làm sạch hai mẫu, ghi vào thư mục mẫu |

### PL — P&L · `pl.py` · Test: `test_pl` (12), `test_pl_xuat` (5), `test_pl_api` (7) · spec `2026-10-24-pl`

| Mã | Chức năng phải giữ |
|---|---|
| PL1 | `pl_tinh`: đọc số (`₫`/`đ`/`VND`, dấu phẩy), dòng tiêu đề lỡ dán, SL trống = 1, thứ tự trạng thái lỗi → không master → chưa vốn → chưa giá → tính; tổng, VAT 8 %, profit, %; mã trùng giữ dòng; không lưu |
| PL2 | `pl_xuat`: `PL_YYMMDD.xlsx` bằng công thức (bố cục như Python: A1 "P&L", ngày, tiêu đề dòng 4, dữ liệu từ dòng 5, khối tổng trỏ ô VAT), định dạng có điều kiện dòng lỗ, ghi file tạm rồi đổi tên, giá vốn lấy từ DB; `pl_mo` |

### LE — Lệnh chạy ngoài giao diện

| Mã | Chức năng phải giữ |
|---|---|
| LE1 | `ProductPlanner.exe clone` (thay `scripts/clone_daily.py`): đọc `source_path`, trigger `scheduled`, mã thoát 0/1/2, ghi `data/clone.log` (cắt khi > 512 KB), không bật cửa sổ |
| LE2 | `ProductPlanner.exe server` (thay `python -m app.server`) cho `npm run dev` |
| LE3 | `ProductPlanner.exe thu-claude-bom [--nhanh]` (thay `scripts/thu_claude_bom.py`) |
| LE4 | `ProductPlanner.exe mcp-tra` (BO5), `ProductPlanner.exe lam-sach-mau` (DH4) |

### KT — Kiểm tra quét nguồn (đang là test Python) · `test_giao_dien` (51), `test_mau_sac` (18), phần `test_api`, `test_phuc_vu_build`

| Mã | Chức năng phải giữ |
|---|---|
| KT1 | Frontend không gọi mạng, hình học trống xoay, truy cập được, điểm ngắt điện thoại, mọi biến CSS được khai báo, tương phản WCAG AA hai nền, ΔE màu hãng, nút chính giữ màu khi rê/tắt trong suốt |
| KT2 | Bất biến git: không file DB nào lên git, `web/` đã commit |
| KT3 | Mọi route trong bảng route có hàm gọi ở `frontend/src/services/api.ts` |
| KT4 | Test chỉ có nghĩa với Python (vd "`pystray`/`PIL` chỉ import trong `tray.py`") → thay bằng bất biến tương đương bên Rust (vd module khay là chỗ duy nhất dùng crate khay) |

## 4. Ràng buộc

| Ràng buộc | Hệ quả |
|---|---|
| Làm thẳng trên `main`, không branch; người dùng tự push | Code Rust ở `rust/`, tool đang chạy không đụng tới cho tới lúc chuyển |
| Không xoá file, chuyển vào `to_delete/` | Lúc chuyển, Python vào `to_delete/python/`; đường lùi là tag git |
| Máy phát triển (cloud): Rust 1.97 Linux, tải crate được, **không tải được bộ build Windows** | Mọi phát triển + so khớp trên Linux; `.exe` build trên Windows (D1) |
| Người dùng đã cài rustup 1.99.1 + Visual Studio C++ trên Windows, `cargo run` chạy được | `build.bat` ở gốc repo; code phải build được bằng Rust ≥ 1.97 |
| Máy ảo trên PC người dùng: glibc 2.35, không có Rust, có Python 3.10 + openpyxl 3.1.5, thấy được thư mục `Product Agentic` (có file Master thật) | Bản Linux cho so khớp dữ liệu thật build bằng `cargo zigbuild --target x86_64-unknown-linux-gnu.2.35`, đặt vào `rust/target/` (git bỏ qua) trong thư mục người dùng |
| Cổng 8760, `data/`, `outputs/`, `web/` giữ vị trí | Exe đặt ở gốc repo, đường dẫn tính từ thư mục chứa exe |

## 5. Approaches (đã chọn A)

| | Cách | Đánh đổi |
|---|---|---|
| **A — chọn** | Bản Rust song song trong `rust/`, cùng API, cùng DB; bộ so khớp gửi cùng yêu cầu cho hai bản; đủ mới đổi file khởi động | Python vẫn là bản dùng tới phút chót, lùi tức thì; tốn công dựng bộ so khớp |
| B | Rust nhận dần route, chuyển tiếp phần còn lại sang Python | Hai tiến trình cùng chạy, thêm lớp chuyển tiếp dễ lỗi; đích như A |
| C | Rust làm lõi, giữ Python cho Excel | Không còn "toàn bộ" — loại |

## 6. Thiết kế bản Rust

**6.1 Nguyên tắc.** Mỗi module Python có module Rust **cùng tên, cùng trách nhiệm** (giữ tên
tiếng Việt để đối chiếu: `clone`, `search`, `bom::khop`, `dat_hang::tinh`…). Khi spec im
lặng, **hành vi Python ở tag `python-final` là đúng**, kể cả câu chữ thông báo. Chú thích
"vì sao" trong code Python được mang sang.

**6.2 Một file chạy, nhiều lệnh.** `ProductPlanner.exe` ở gốc repo (script build chép từ
`rust/target/release/`; `.gitignore` thêm `ProductPlanner.exe`, `rust/target/`):

| Python | Rust |
|---|---|
| `ProductPlanner.pyw` | `ProductPlanner.exe` (không console) |
| `chay.py` | `ProductPlanner.exe --debug` |
| `python -m app.server` | `ProductPlanner.exe server` |
| `scripts/clone_daily.py` | `ProductPlanner.exe clone` |
| `scripts/lam_sach_mau_dat_hang.py` | `ProductPlanner.exe lam-sach-mau` |
| `scripts/thu_claude_bom.py` | `ProductPlanner.exe thu-claude-bom` |
| `python -m app.bom.mcp_tra` | `ProductPlanner.exe mcp-tra` |

Mẫu Excel và lời dặn đọc từ đĩa lúc chạy (thay mẫu không cần build lại) qua **một** hàm
đường dẫn; lúc chuyển hẳn chúng dời sang `assets/`, chỉ hàm đó đổi.

**6.3 Thư viện** (lựa chọn của người viết spec; người code đổi được nếu so khớp vẫn xanh, ghi lý do vào plan):

| Việc | Python | Rust |
|---|---|---|
| SQLite + FTS5, `py_lower` | sqlite3 | `rusqlite` (`bundled`) |
| HTTP | http.server + Lock | `axum` + `tokio`, DB sau một Mutex |
| Đọc Excel | openpyxl read_only data_only | `calamine` (+ XML thô nếu S1 cần) |
| Ghi Excel mới | openpyxl | `rust_xlsxwriter` |
| Điền mẫu Đặt hàng | openpyxl + Translator | `umya-spreadsheet`; dự phòng: tự sửa XML (`zip` + `quick-xml`) |
| Cửa sổ / khay | pywebview / pystray + Pillow | `tao` + `wry` / `tray-icon` + `muda` |
| Win32 | ctypes, subprocess | `windows-sys`, `std::process` (`raw_arg`) |
| Regex người dùng (bài học BOM) / nội bộ | re | `fancy-regex` / `regex` |
| Unicode, băm, giờ, JSON, lệnh con | unicodedata, hashlib, datetime, json, argparse | `unicode-normalization`, `sha1`/`sha2`, `chrono`, `serde_json`, `clap` |

## 7. Bẫy tương đương (mỗi dòng có test so với giá trị Python sinh ra)

1. **`clone.to_text`**: cột số → `str(round(float(v), NUM_PRECISION))` (repr float Python: `1.0`, `1e-05`, `1e+16`); cột chữ → `str(v)` **theo kiểu openpyxl trả** (int/float/datetime). Sai là A2.
2. **Kiểu ô openpyxl**: số trong XML có `.`/`E` → float, không → int; ô định dạng ngày → datetime.
3. **`round()` làm tròn về chẵn** ≠ `f64::round`.
4. **`difflib.SequenceMatcher.ratio()`**, gồm autojunk.
5. **Chữ**: `lower()`/`casefold()`, NFD/NFC, bỏ dấu Mn, `đ→d`.
6. **`re`**: `\d`, `\w` khớp Unicode; `match` neo đầu; `re.I`.
7. **JSON**: `default=str`; giữ int vs float như Python.
8. **Giao dịch**: savepoint clone, rollback, `FAILED` vẫn ghi.
9. **Lỗi 500** `"<Lớp>: <câu>"`: câu tiếng Việt phải giống; tên lớp lỗi Python được phép khác.
10. **Ngày giờ** máy cục bộ, định dạng chuỗi lưu DB và tên file `YYMMDD`.

## 8. Chứng minh "đã clone"

Một dòng mục 3 là **xong** khi đủ:
1. **Test Rust** phủ hành vi của file test Python ghi ở nhóm đó (`cargo test` xanh). Test dính thư viện Python (pywebview, pystray giả) viết lại theo chỗ nối của tầng desktop Rust.
2. **So khớp** (nếu có route): bộ `rust/parity/` chạy bản Python (`server.build(port, db_path)`, cổng 8761) và bản Rust (`server`, cổng 8762), mỗi bên một **bản sao** DB, cùng danh sách yêu cầu; so JSON (sau parse, danh sách theo thứ tự; trường giờ/id lần chạy/thời lượng miễn so), mã HTTP + câu lỗi, các bảng sau route có ghi, file Excel (giá trị, công thức, định dạng số, đậm, nền, ô gộp, độ rộng, định dạng có điều kiện, tên sheet). Corpus phủ 54 route, cả đường đúng lẫn đường lỗi. Claude được thay bằng bản giả (theo `tests/fixtures/bom/claude_gia.py`) cho cả hai bên.
   - **Mockup** (Master giả, mã/giá bịa, commit ở `rust/parity/fixtures/`) — chạy trên máy phát triển.
   - **Bản sao dữ liệu thật** — chạy trong máy ảo trên PC người dùng; không rời máy (A4).
3. **Kiểm tay trên Windows** cho VD1–VD9, TS1–TS3, BO4, XU2: 6 bước khay của README, Tailscale + điện thoại, Bốc BOM với Claude thật, Đăng nhập Claude, mở Explorer, xuất ba loại phiếu, clone theo lịch.

Mọi hàm ở phụ lục A phải được plan gán vào một task (cùng tên, hoặc ghi rõ gộp/tách). Cuối mỗi giai đoạn: bảng tick mã mục 3 + hàm phụ lục.

## 9. Quyết định của người viết spec (người dùng kiểm lại)

1. **DB cũ hơn v6**: bản Rust chỉ mở v6 (và tạo mới); gặp bản cũ thì báo "mở bằng bản Python `python-final` một lần để nâng cấp". Giá nếu sai: khôi phục một `.bak` cũ phải qua bản Python. Test `test_db_migrate` chỉ port phần còn áp dụng (từ chối DB mới hơn, sao lưu `.bak`, tạo mới v6).
2. Thư viện mục 6.3; exe ở gốc repo; tài nguyên đọc từ đĩa.
3. Test quét CSS/git (KT) chuyển thành `cargo test`, đọc cùng file.

## 10. Thử trước (P0) và thứ tự làm

| # | Thử | Đạt khi | Không đạt thì |
|---|---|---|---|
| S1 | Clone Rust trên bản sao DB thật, ngay sau một lần clone Python cùng file Master thật, ép chạy lại | 0 "sửa", 0 sự kiện, 0 dòng tồn kho | Đọc giá trị ô từ XML thô; **không đi tiếp khi S1 chưa đạt** |
| S2 | Điền TRÌNH CHIẾU 3/65/120 dòng, TRÌNH KÝ 30 dòng | Khớp từng ô với bản Python; LibreOffice tính cùng số | Tự sửa XML cho riêng hai mẫu |
| S3 | Cửa sổ `tao`+`wry` + khay, build bằng `build.bat` trên máy người dùng | Mở `127.0.0.1:8760`, X thu về khay, mở lại được | Thử Tauri 2 |

| Giai đoạn | Mã mục 3 | Cổng qua |
|---|---|---|
| P0 | S1, S2, S3 | Cả ba đạt hoặc đã sang phương án dự phòng |
| P1 | DL, CL, TC, TQ, TK, LS, XU, ST, SV, LE1, LE2, KT | So khớp xanh trên route của các nhóm này |
| P2 | VI, TS | — |
| P3 | DH, PL, DH4 | — |
| P4 | BO, LE3, LE4 | — |
| P5 | VD; đo mục 11 | So khớp 54/54 trên mockup **và** dữ liệu thật; kiểm tay đạt; bảng tick đủ |
| P6 | Chuyển hẳn (mục 12) | Người dùng duyệt |

Trong P0–P5, bản Rust **không bao giờ mở `data/*.db` thật tại chỗ** — chỉ bản sao (A1, A3).

## 11. Đo và báo

RAM tiến trình server; RAM cả app (gồm WebView2); thời gian tới khi thấy cửa sổ; thời gian
clone; độ trễ tìm `MCB`; dung lượng exe. **Cổng duy nhất:** không chậm hơn Python ở clone và tìm kiếm.

## 12. Chuyển hẳn và đường lùi

1. Gắn tag `python-final` ở commit Python cuối.
2. Người dùng build `.exe`, kiểm tay mục 8.3.
3. Một commit: Python (`app/**/*.py`, `scripts/`, `chay.py`, `ProductPlanner.pyw`, `requirements.txt`, `tests/*.py`) chuyển vào `to_delete/python/`; tài nguyên sang `assets/`; README viết lại các phần Cài · Dùng · Clone bằng script · Chạy kiểm thử · Sơ đồ module · Cấu trúc thư mục.
4. Task Scheduler đổi sang `ProductPlanner.exe clone` (kèm một lệnh PowerShell); lối tắt Desktop trỏ exe.
5. **Lùi**: lấy Python từ tag `python-final`. Schema và khoá setting không đổi nên bản Python mở lại đúng dữ liệu bản Rust đã ghi.

## 13. Để lại cho người code

Chia crate; đồng bộ hay async bên trong; cấu trúc corpus và trình so; tự viết MCP stdio hay
dùng crate; cách vẽ icon khay; số lượng test Rust (không cần bằng 835, cần phủ đủ hành vi).

## 14. Đã chốt với người dùng

- "Clone toàn bộ chức năng Python bằng Rust", y hệt, rồi bỏ Python.
- Hướng A (mục 5).
- D1: `.exe` build trên Windows của người dùng (đã cài xong rustup 1.99.1 + Visual Studio C++, `cargo run` chạy được). Build ở các mốc S3, cuối P5, P6.
