# Chọn file Excel nguồn, bỏ clone định kỳ, nền lưới Cơ bản — kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nút 2 ngăn `|Excel|Clone|` chọn file nguồn ngay trong app (thay hẳn `source_path`, kiểm sheet `Master_Data`), gỡ hẳn mọi đường clone tự động, nền canvas lưới cho thiết kế Cơ bản.

**Architecture:** Route Rust mới `source_pick` (LOCAL_ONLY, ngoài khoá DB) mở hộp thoại và kiểm file bằng `clone::kiem_nguon`; frontend lưu bằng `set_source` có sẵn. Clone định kỳ gỡ ở ba nơi (seed FlowDeck, node `pp_clone`, lệnh CLI `clone`) cộng một migration có sao lưu cho `flow.db`. Nền lưới là một lớp CSS trong `Backdrop` khi thiết kế không có ảnh nền.

**Tech Stack:** Rust (axum, rusqlite, rfd), React 19 + TypeScript + Vite 7, Vitest + jsdom, `@phosphor-icons/react`.

**Spec:** `docs/superpowers/specs/2026-11-23-nguon-excel-va-nen-luoi-design.md`

## Global Constraints

- Làm thẳng trên `main` (bản sao cloud: nhánh `may-main`), mỗi task một commit, cuối cùng ghi về máy bằng bundle + fast-forward như các đợt trước; file rác git đưa vào `to_delete/`. **Không xoá file**: file bỏ đi chuyển vào `to_delete/` của repo.
- `clone.rs` (đọc/ghi clone), `columns.rs`, `clone_now`, `set_source`, 4 thiết kế Sakura/Steampunk: **không đổi hành vi**.
- `source_pick` nằm trong `api::LOCAL_ONLY` (không giữ khoá DB, chặn từ xa 403).
- Bộ lọc hộp thoại: tên `Excel`, đuôi `xlsx`, `xlsm`.
- Câu lỗi đúng chữ: `File không có sheet 'Master_Data'`, `Sheet Master_Data thiếu cột <Model, Hãng>` (liệt kê cột thiếu theo tên hiển thị), `Không mở được file: <chi tiết>`.
- Toast đúng chữ: `Nguồn clone: <tên file>` (ok), lý do lỗi nguyên văn (tone `warn`). Huỷ: không toast.
- `aria-label`: nhóm `Nguồn và clone`, ngăn trái `Chọn file Excel nguồn`; `title` ngăn trái = `source_path` hoặc `Chưa chọn file nguồn`. Icon Phosphor `FileXls` 15px.
- Lưới: ô 24px nét 1px `--grid-1`, ô 120px nét 1px `--grid-2`; token như bảng spec mục 5. Ghi chú dưới thanh Làm mờ ở Cơ bản: `Không áp dụng cho nền lưới`.
- Migration: cờ `da_go_clone_dinh_ky` trong `flow.setting`; sao lưu `<thư mục flow.db>/_backup/flow-<yyyymmdd-HHMMSS>.db`; workflow tên `Clone định kỳ`, lịch tên `Clone 8h–16h`.
- Màu chỉ trong `tokens.css` và `frontend/public/designs/*.css`; CSS component chỉ dùng token (ngoại lệ: bóng lõm `rgb(0 0 0 / .28)`).
- Commit kết thúc bằng `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` và `Claude-Session: https://claude.ai/code/session_01XcbiG5NYxFqr5e7t1AvTHF`.

## Review Focus

1. File Excel đang mở trong Excel (bị khoá) khi chọn: phải kiểm được qua bản chép tạm, không báo "Không mở được". → test `kiem_nguon_file_dang_khoa_van_doc_duoc` (Task 1).
2. Đường dẫn có dấu tiếng Việt và khoảng trắng (`D:\Dữ liệu\Product Master (copy).xlsx`): kiểm, lưu, clone đúng. → test `source_pick_ten_co_dau_va_khoang_trang` (Task 1).
3. Bấm Excel hai lần liên tiếp thật nhanh: chỉ một hộp thoại / một lời gọi. → test `bam_excel_hai_lan_chi_goi_mot_lan` (Task 4).
4. Migration chạy trên `flow.db` mà người dùng đã đổi tên workflow seed hoặc sửa nó (không còn node `pp_clone`): không xoá. → test `go_clone_khong_xoa_workflow_da_sua` (Task 2).
5. Đang ở Cơ bản rồi chuyển sang Kính hoa: `<img>` ảnh nền hiện lại, lưới biến mất (không dính cả hai). → test `doi_tu_co_ban_sang_kinh_het_luoi` (Task 5).

---

## Cấu trúc file

| File | Việc |
|---|---|
| `rust/src/clone.rs` | + `pub fn kiem_nguon(path: &Path) -> Result<(), String>` |
| `rust/src/api.rs` | + route `source_pick`, thêm vào `ROUTES` và `LOCAL_ONLY` |
| `rust/tests/common/he_thong_gia.rs` | + trường `tep_chon`, override `chon_tep` |
| `rust/tests/source_pick.rs` (mới) | Test Task 1 |
| `rust/src/flow/store.rs` | − `tao_mac_dinh`; + `go_clone_dinh_ky` |
| `rust/tests/flow_go_clone.rs` (mới) | Test Task 2 |
| `rust/src/flow/pp.rs`, `rust/src/main.rs`, `rust/src/lib.rs` | − `pp_clone`, − lệnh `clone`, − `mod clone_daily` |
| `frontend-flowdeck/src/nodes/nodeTypes.ts`, `components/Inspector.tsx` | − `pp_clone` |
| `frontend/src/components/NutClone.tsx` (mới), `frontend/src/app/shell.css` | Nút 2 ngăn |
| `frontend/src/app/AppShell.tsx`, `store.tsx`, `services/api.ts`, `services/types.ts` | Nối nút, `pickSource` |
| `frontend/src/design/designs.ts`, `components/Backdrop.tsx`, `components/backdrop.css`, `styles/tokens.css`, `cockpit/SizeDial.tsx` | Nền lưới |
| `README.md` | Mục Clone dữ liệu, Thiết kế |

---

### Task 1: Kiểm file nguồn và route `source_pick`

**Files:**
- Modify: `rust/src/clone.rs` (cạnh `read_workbook`), `rust/src/api.rs` (route, `ROUTES`, `LOCAL_ONLY`), `rust/tests/common/he_thong_gia.rs`
- Create: `rust/tests/source_pick.rs`, fixture `rust/tests/fixtures/source_pick/` (sinh bằng helper `common::xlsx` sẵn có: `dung.xlsx` có sheet `Master_Data` đủ cột ở dòng `ROW_HEADER`; `sai_sheet.xlsx` chỉ có sheet `Sheet1`; `thieu_cot.xlsx` có `Master_Data` nhưng thiếu cột Hãng; `khong_phai.xlsx` là file text)

**Interfaces:**
- Produces: `clone::kiem_nguon(path: &Path) -> Result<(), String>`; route POST `/api/source_pick` payload `{}` → `{"path": null}` | `{"path": String, "ok": true}` | `{"path": String, "ok": false, "error": String}`; `HeThongGia.tep_chon: Mutex<Option<PathBuf>>`.

- [ ] **Step 1: Viết test hỏng** trong `rust/tests/source_pick.rs`:
  - `kiem_nguon_file_dung` → `Ok(())`
  - `kiem_nguon_thieu_sheet` → `Err` chứa `File không có sheet 'Master_Data'`
  - `kiem_nguon_thieu_cot` → `Err` bắt đầu `Sheet Master_Data thiếu cột` và chứa `Hãng`
  - `kiem_nguon_khong_phai_excel` → `Err` bắt đầu `Không mở được file:`
  - `kiem_nguon_file_dang_khoa_van_doc_duoc` (chỉ Windows, `#[cfg(windows)]`: mở file bằng share mode chặn ghi rồi gọi) → `Ok(())`
  - `source_pick_huy` (`tep_chon = None`) → `{"path": null}`, setting `source_path` không đổi
  - `source_pick_ok` → `ok: true`, setting `source_path` **không đổi** (route không ghi DB)
  - `source_pick_ten_co_dau_va_khoang_trang` (chép `dung.xlsx` thành `Dữ liệu/Product Master (copy).xlsx`) → `ok: true`, `path` đúng chuỗi đó
  - `source_pick_tu_xa_bi_chan` (header `Tailscale-User-Login`) → 403
  - `source_pick_khong_cho_khoa_db`: giữ khoá DB ở luồng khác (theo cách test `LOCAL_ONLY` sẵn có trong `rust/tests/api.rs`), gọi `source_pick` → trả trong < 1 s
  - `clone_sau_doi_nguon_doc_file_moi`: `set_source` tới file tên khác → `clone_now` → `sync_runs.source_path` là file mới, status `OK`

- [ ] **Step 2: Chạy** `cargo test --test source_pick` → FAIL (chưa có hàm/route).

- [ ] **Step 3: Cài `kiem_nguon`**: dùng `open_readonly` (đã lo bản chép tạm, nhớ dọn `tam`), kiểm `sheetnames()` chứa `c::SHEET_NAME`, đọc dòng `ROW_BLOCK_TITLE` và `ROW_HEADER` (chỉ đọc tới dòng tiêu đề nếu `Workbook::doc` cho phép; không thì đọc cả sheet), `c::map_headers(...)`, `blocking()` rỗng thì `Ok`. Tên hiển thị cột thiếu: `brand` → `Hãng`, `model` → `Model`. Lỗi mở → `Không mở được file: <loi_python()>`.

- [ ] **Step 4: Cài route `source_pick`** trong `api.rs`: `ctx.app.he.chon_tep(&[("Excel".into(), vec!["xlsx".into(), "xlsm".into()])])`, rồi `kiem_nguon`. Thêm `"source_pick"` vào `ROUTES` và `LOCAL_ONLY`. `HeThongGia::moi()` khởi `tep_chon: Mutex::new(None)`; `chon_tep` trả `tep_chon.lock().clone()`.

- [ ] **Step 5: Chạy** `cargo test --test source_pick` và `cargo test --test api` → PASS.

- [ ] **Step 6: Commit** `feat(clone): route source_pick chọn và kiểm file Excel nguồn`

---

### Task 2: Gỡ seed và migration `flow.db`

**Files:**
- Modify: `rust/src/flow/store.rs` (bỏ `tao_mac_dinh` + lời gọi trong `attach`; thêm `go_clone_dinh_ky`)
- Create: `rust/tests/flow_go_clone.rs`
- Modify: test/fixture đang khẳng định có workflow seed (`rust/tests/flow*.rs`, `fixtures/flow/*.golden.json` — `grep -rln "Clone định kỳ\|da_tao_clone_dinh_ky" rust/tests`)

**Interfaces:**
- Produces: `pub fn go_clone_dinh_ky(c: &Connection, flow_db: &Path, gio: &str) -> Result<bool, String>` — `true` = đã gỡ lần này, `false` = cờ đã có. Gọi trong `attach` ở chỗ `tao_mac_dinh` cũ; lỗi chỉ ghi log, không làm `attach` lỗi.

- [ ] **Step 1: Viết test hỏng** (dựng DB bằng `tao_mac_dinh` cũ được chép vào helper test `common::flow::tao_seed_cu(c, gio)` — giữ y nguyên JSON seed hiện nay):
  - `db_moi_khong_co_workflow_clone`: `attach` DB trống → `wf_list` rỗng, không có lịch.
  - `go_clone_xoa_seed_va_sao_luu`: có seed → `go_clone_dinh_ky` = `true`; không còn workflow `Clone định kỳ`, không còn lịch `Clone 8h–16h`; có đúng một file `_backup/flow-*.db` và file đó còn workflow seed; cờ `da_go_clone_dinh_ky` = `1`.
  - `go_clone_chay_lan_hai_khong_lam_gi` → `false`, không thêm file sao lưu.
  - `go_clone_workflow_tu_tao_chi_tat`: workflow khác tên có node `pp_clone`, `active=1` → còn, `active=0`.
  - `go_clone_khong_xoa_workflow_da_sua`: workflow tên `Clone định kỳ` nhưng không có node `pp_clone` → còn nguyên.
  - `go_clone_giu_lich_con_duoc_tham_chieu`: workflow khác dùng `scheduleId` của lịch seed → lịch còn.
  - `go_clone_khong_sao_luu_duoc_thi_khong_sua`: thư mục `_backup` là một **file** (không tạo thư mục được) → `Err`, seed còn, cờ chưa đặt.

- [ ] **Step 2: Chạy** `cargo test --test flow_go_clone` → FAIL.

- [ ] **Step 3: Cài `go_clone_dinh_ky`**: kiểm cờ trong `flow.setting`; tạo `_backup/` cạnh `flow_db`; sao lưu bằng `VACUUM flow INTO ?` (phải chạy **ngoài** savepoint); rồi `SAVEPOINT` → xoá workflow khớp tên + có node `pp_clone` (cùng `flow.run`/`flow.run_log` của nó nếu không có ON DELETE CASCADE) → xoá lịch khớp tên nếu không workflow nào còn tham chiếu `scheduleId` → `active=0` cho workflow còn lại có `pp_clone` (ghi tên vào log `eprintln!`/log sẵn có) → đặt cờ → `RELEASE`; lỗi thì `ROLLBACK TO`.

- [ ] **Step 4: Bỏ `tao_mac_dinh`** và sửa các test/golden đang dựa vào seed.

- [ ] **Step 5: Chạy** `cargo test` (toàn bộ) → PASS.

- [ ] **Step 6: Commit** `feat(flow): gỡ workflow/lịch Clone định kỳ (có sao lưu flow.db)`

---

### Task 3: Bỏ node `pp_clone`, lệnh `clone`, `clone_daily`

**Files:**
- Modify: `rust/src/flow/pp.rs` (`KIND_PP` còn 5 loại, bỏ nhánh `"pp_clone"`), `rust/src/main.rs` (bỏ `Lenh::Clone`, doc dòng 2 và 43–45), `rust/src/lib.rs` (bỏ `pub mod clone_daily`)
- Move → `to_delete/`: `rust/src/clone_daily.rs`, `rust/tests/clone_daily.rs`
- Modify: `rust/tests/cli.rs`, `rust/tests/flow_pp.rs`, `rust/tests/flow_su_kien.rs`
- Modify: `frontend-flowdeck/src/nodes/nodeTypes.ts` (bỏ mục `pp_clone`, bỏ khỏi `PALETTE_ORDER`), `frontend-flowdeck/src/components/Inspector.tsx`, `frontend-flowdeck/src/test/pp.test.tsx`

**Interfaces:**
- Consumes: Task 2 (không còn seed dùng `pp_clone`).
- Produces: `KIND_PP == ["pp_xuat","pp_bom","pp_dat_hang","pp_viec","pp_tra"]`.

- [ ] **Step 1: Sửa/viết test hỏng**:
  - `cli.rs`: `lenh_clone_khong_con` — chạy exe với `clone` → mã thoát khác 0, stderr có `unrecognized subcommand` (clap).
  - `flow_pp.rs`: `kind_pp_khong_con_clone` — `!KIND_PP.contains(&"pp_clone")`; workflow có node `pp_clone` chạy → node báo lỗi loại không hỗ trợ, không gọi `clone_now`.
  - `flow_su_kien.rs`: các test sự kiện sau clone gọi thẳng route `clone_now` thay vì qua node.
  - `pp.test.tsx`: bỏ `inspector_pp_clone_co_o_force`; thêm `palette_khong_con_clone_master_data`; thêm `mo_workflow_co_node_la_khong_trang` (render workflow có node `pp_clone` → không throw, node khác vẫn hiện).

- [ ] **Step 2: Chạy** `cargo test --test cli --test flow_pp --test flow_su_kien` và `cd frontend-flowdeck && npx vitest run src/test/pp.test.tsx` → FAIL.

- [ ] **Step 3: Gỡ mã** theo danh sách Files; node lạ trong FlowDeck hiện bằng nhánh mặc định sẵn có của `CustomNode` (nếu nhánh đó throw, thêm fallback hiện nhãn + `type`).

- [ ] **Step 4: Chạy** `cargo test` và `cd frontend-flowdeck && npx tsc -b && npm test` → PASS.

- [ ] **Step 5: Commit** `refactor: bỏ node pp_clone, lệnh clone và clone_daily`

---

### Task 4: Nút 2 ngăn `|Excel|Clone|`

**Files:**
- Create: `frontend/src/components/NutClone.tsx`, `frontend/src/test/nut-clone.test.tsx`
- Modify: `frontend/src/services/api.ts` (+ `sourcePick`), `services/types.ts` (+ `SourcePickResult`), `app/store.tsx` (+ `picking`, `pickSource`), `app/AppShell.tsx` (thay khối nút Clone, chỉ vẽ khi `laTaiMay()`), `app/shell.css` (`.split`, `.is-down`), `test/server.ts` (+ `source_pick`)

**Interfaces:**
- Consumes: route `source_pick` (Task 1).
- Produces:
  - `api.sourcePick(): Promise<SourcePickResult>`; `type SourcePickResult = { path: string | null; ok?: boolean; error?: string }`
  - store: `picking: boolean`, `pickSource(): Promise<void>` (gọi `sourcePick`; `ok` → `api.setSource(path)`, cập nhật `status.source_path`, toast `Nguồn clone: <basename>`; `ok:false` → toast lý do tone `warn`; `null` → im; bỏ qua nếu `picking || cloning`). `cloneNow` thêm: bỏ qua nếu `picking`.
  - `<NutClone />` không props, đọc `useApp()`.

- [ ] **Step 1: Viết test hỏng** `nut-clone.test.tsx`:
  - `tai_may_co_hai_ngan`: nhóm `role=group` tên `Nguồn và clone`; nút `Chọn file Excel nguồn` có `title` = `source_path`; nút `Clone`.
  - `title_khi_chua_co_nguon` → `Chưa chọn file nguồn`.
  - `tu_xa_khong_co_nut` (`window.location.hostname` = `may.tail1234.ts.net`) và `dien_thoai_tu_xa_khong_co_nut` (narrow + từ xa) → không có nhóm.
  - `bam_excel_ok`: lúc chờ — Excel `aria-pressed=true` có `.is-down`, Clone `aria-pressed=false`, không `disabled`, không `.is-down`; xong — gọi `set_source` với path, toast `Nguồn clone: Product Master (copy).xlsx`, hết lõm.
  - `bam_excel_loi`: `ok:false, error:"File không có sheet 'Master_Data'"` → toast đúng chữ, **không** gọi `set_source`.
  - `bam_excel_huy` → không toast, không `set_source`.
  - `bam_excel_hai_lan_chi_goi_mot_lan` → `source_pick` được gọi 1 lần.
  - `dang_clone_clone_lom_excel_giu_nguyen`: Clone `aria-pressed=true`, chữ `Đang clone…`; bấm Excel → không gọi `source_pick`.
  - `dang_chon_bam_clone_khong_goi`.

- [ ] **Step 2: Chạy** `cd frontend && npx vitest run src/test/nut-clone.test.tsx` → FAIL.

- [ ] **Step 3: Cài** theo spec mục 2: `.split` dính hai ngăn (góc trong 0, chung viền `--line-2`); ngăn trái `.btn.btn--sq` + `FileXls size={15}`; ngăn phải giữ nguyên markup/class nút Clone hiện nay nhưng **bỏ `disabled`** (thay bằng `aria-disabled` + bỏ qua click khi bận). `.is-down, .split .btn:active:not([aria-disabled="true"])`: `transform: translateY(1px)`, `box-shadow: inset 0 2px 4px rgb(0 0 0 / .28)`, nền `color-mix(in srgb, <nền ngăn> 92%, black)`, `filter: none`, `transition: none`. Ngăn bị khoá (`aria-disabled`) giữ nguyên kiểu, `cursor: default`. Luật ≤ 900px thu ngăn Clone về icon giữ như cũ.

- [ ] **Step 4: Chạy** `cd frontend && npx tsc -b && npm test` → PASS (các test cũ tìm nút `Clone` theo tên vẫn xanh; test cũ kiểm `disabled` khi clone thì đổi sang `aria-pressed`).

- [ ] **Step 5: Commit** `feat(ui): nút 2 ngăn Excel|Clone, chỉ có tại máy`

---

### Task 5: Nền canvas lưới cho Cơ bản

**Files:**
- Modify: `frontend/src/design/designs.ts` (`nen: string | null`; `coban.nen = null`), `frontend/src/components/Backdrop.tsx`, `components/backdrop.css` (+ `.bg__grid`), `styles/tokens.css` (+ `--grid-1`, `--grid-2` sáng/tối), `cockpit/SizeDial.tsx` (ghi chú dưới Làm mờ khi `design === 'coban'`)
- Modify tests: `frontend/src/test/thiet-ke.test.tsx` (hoặc file đang test `Backdrop`/danh mục), `rust/tests/giao_dien.rs` (guard)

**Interfaces:**
- Consumes: `useThietKe().nen` (giờ có thể `null`), `DESIGNS`.

- [ ] **Step 1: Viết test hỏng**:
  - `co_ban_ve_luoi_khong_anh`: design `coban` → `.bg` không có `img`, có `.bg__grid`; vẫn có `.bg__scrim`, `.bg__vig`.
  - `kinh_van_co_anh_khong_luoi`: `kinh` → `img[src="bg/sakura.webp"]`, không `.bg__grid`.
  - `doi_tu_co_ban_sang_kinh_het_luoi`: render `coban`, `setDesign('kinh')` → có `img`, không `.bg__grid`.
  - `danh_muc_co_ban_nen_null` (sửa test A1 cũ đang khẳng định `coban.nen = SAKURA`).
  - `ghi_chu_lam_mo_co_ban`: Cài đặt ở `coban` có chữ `Không áp dụng cho nền lưới`; ở `kinh` không có.
  - Rust `giao_dien.rs`: `test_luoi_chi_dung_token` — `.bg__grid` trong `backdrop.css` chỉ dùng `var(--grid-1)`/`var(--grid-2)`, không có `filter`/`animation`; `--grid-1`, `--grid-2` được khai báo trong `tokens.css` cả khối sáng và tối.

- [ ] **Step 2: Chạy** `cd frontend && npm test` và `cargo test --test giao_dien` → FAIL.

- [ ] **Step 3: Cài**: `Backdrop` vẽ `nen ? <img…> : <div className="bg__grid" />`. `.bg__grid { position:absolute; inset:0; background-image: linear-gradient(var(--grid-2) 1px, transparent 1px), linear-gradient(90deg, var(--grid-2) 1px, transparent 1px), linear-gradient(var(--grid-1) 1px, transparent 1px), linear-gradient(90deg, var(--grid-1) 1px, transparent 1px); background-size: 120px 120px, 120px 120px, 24px 24px, 24px 24px; }`. Token theo bảng spec mục 5.

- [ ] **Step 4: Chạy** `cd frontend && npx tsc -b && npm test` và `cargo test` → PASS.

- [ ] **Step 5: Commit** `feat(ui): nền canvas lưới cho thiết kế Cơ bản`

---

### Task 6: README, build, kiểm thử cuối

**Files:**
- Modify: `README.md` (mục "Clone dữ liệu": bỏ đoạn Clone tự động, lệnh `clone`, mã thoát, `clone.log`, PowerShell `set_source`; thêm đoạn chọn file theo spec mục Tài liệu và lệnh `schtasks /Delete /TN "ProductPlanner Clone" /F`; dòng "Thanh trên cùng" ghi `Excel|Clone (chỉ tại máy)`; mục Thiết kế: Cơ bản nền lưới), `web/` (build)

- [ ] **Step 1: Sửa README** theo danh sách trên; `grep -n "clone_daily\|ProductPlanner.exe clone\|Clone định kỳ\|set_source" README.md` → chỉ còn dòng hướng dẫn gỡ Task Scheduler.
- [ ] **Step 2: Build web**: `cd frontend && npm run build` (ra `web/`) và `cd frontend-flowdeck && npm run build`.
- [ ] **Step 3: Toàn bộ test**: `cargo test`, `cd frontend && npx tsc -b && npm test`, `cd frontend-flowdeck && npx tsc -b && npm test` → xanh, không thêm cảnh báo `act(...)`.
- [ ] **Step 4: Chrome headless** (server tạm, dữ liệu mẫu, cổng riêng): Cơ bản sáng/tối 1440×900 chụp thấy lưới, log mạng không có `sakura.webp`; Kính hoa vẫn ảnh nền; chụp trạng thái lõm từng ngăn (giả `source_pick` chậm 1 s); 360×780 qua host `*.ts.net` không có nút; FlowDeck palette không có "Clone Master Data"; không lỗi console.
- [ ] **Step 5: Commit** `docs: README nguồn Excel, bỏ clone định kỳ; build web`
- [ ] **Step 6: Giao cho chủ dự án thử tay** theo bảng "Chủ dự án thử tay" của spec (chạy `.\build.bat` vì có đổi Rust).
