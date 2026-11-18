# Spec: Port FlowDeck sang Rust và hợp nhất với ProductPlanner

13/11/2026 · Phong

Plan thực thi: `docs/superpowers/plans/2026-11-13-flowdeck-rust.md`

## Bối cảnh & mục tiêu

Không dựng app Rust thứ hai. Engine FlowDeck vào crate `productplanner` thành module `flow`; giao diện FlowDeck là một bộ frontend riêng, giữ nguyên tên **FlowDeck**. Chuyển qua lại bằng dropdown ở chữ ProductPlanner góc trái trên. Kết quả là một exe, một khay, một server `127.0.0.1:8760`, hai giao diện.

Lý do:

- ProductPlanner đã là Rust (axum + wry/tao + tray-icon), đã có sẵn khay, một-bản-chạy, CLI, test. Viết lại FlowDeck trên Tauri là làm lại phần này lần nữa.
- FlowDeck (Electron, bản cài khoảng 79 MB) và ProductPlanner (khoảng 11 MB) cùng chạy nền ở khay: hai tiến trình, hai icon, hai cơ chế lịch.
- Lịch clone hiện dựa vào Task Scheduler của Windows, ngoài app. Gộp lại thì clone, BOM, xuất phiếu có thể trở thành node trong workflow.

**Mục tiêu**

1. Giữ tính năng FlowDeck 1.0, trừ node codex, node macro và kênh email (node, lịch, lịch sử, thông báo, dừng, thử lại, `{{prev}}`).
2. Workflow gọi được nghiệp vụ ProductPlanner như node gốc, không qua script.
3. Mở được workflow, lịch, lịch sử cũ của FlowDeck (migrate một lần).

**Không làm (non-goals)**

- Không dùng FlowDeck qua Tailscale, kể cả xem trạng thái. Trang `/flowdeck/` và mọi route `flow_*` là chỉ-tại-máy.
- Không port node `codex`, node `macro` và bộ ghi macro (`macro-codegen.cjs`, `recorder.py`, `record-toolbar.ahk`).
- Không có kênh email trong node Thông báo; không port `sendEmail`, không có cấu hình SMTP.
- Không chạy bù lịch lỡ khi app tắt hoặc máy ngủ.
- Không đổi cách dùng canvas. Giữ ReactFlow, viết lại hẳn bằng TypeScript.

## Hiện trạng kỹ thuật

Hai app đã trùng nhau ở toàn bộ lớp vỏ desktop. Khác biệt chỉ nằm ở lớp nghiệp vụ và cách giao diện nói chuyện với backend.

| Lớp | FlowDeck 1.0 | ProductPlanner 0.1 |
| --- | --- | --- |
| Vỏ desktop | Electron 31 | wry 0.57 + tao 0.37 (WebView2) |
| Khay, một-bản-chạy | Có (`Tray`, `requestSingleInstanceLock`) | Có (`tray-icon`, `muda`, `desktop/`) |
| Tự khởi động cùng Windows | Có (`setLoginItemSettings`) | Chưa có |
| UI ↔ backend | IPC Electron: ~50 handler `invoke` + 8 kênh event | HTTP `POST /api/<tên>` qua axum, route đồng bộ; việc dài chạy nền rồi hỏi trạng thái (`bom_start` / `bom_status`) |
| Giao diện | React 18 JSX + ReactFlow 11, Vite | React 19 + TypeScript, Vite, trống xoay 8 khung |
| Lưu trữ | File JSON trong `userData` (workflows, schedules, history ≤ 200, settings, macros) | SQLite: `productplanner.db`, và `todo.db`, `bom.db`, `dat_hang.db` ATTACH vào cùng kết nối |
| Lịch | node-cron, chỉ chạy khi app bật | Không có trong app; dùng Task Scheduler gọi `ProductPlanner.exe clone` |
| Gọi Claude | Node `claude` (CLI, gỡ `ANTHROPIC_API_KEY`) | `bom/claude.rs` (CLI, tài khoản đăng nhập) |
| Chạm hệ điều hành | Gọi thẳng `child_process` | Qua trait `HeThong` (test bằng `HeThongGia`) |
| Test | `node --test`, 3 file | `cargo test`, ~45 file + fixtures |
| Main/engine | `electron/main.cjs` 2.148 dòng, một file | Chia module rõ trong `rust/src/` |

FlowDeck đã có sẵn node `claude`, `codex`, `macro` và lịch `once`, dù checklist trong `FlowDeck/plan.md` chưa tích. Spec này lấy code làm chuẩn, không lấy `plan.md`. Trong đó `codex` và `macro` không được port.

## Kiến trúc đích

Một process `ProductPlanner.exe` chứa thêm module `flow`. Giao diện gọi `POST /api/flow_*` như mọi khung khác. Log và trạng thái chạy lấy về bằng cách hỏi định kỳ `POST /api/flow_poll` (400 ms khi có workflow đang chạy, 2 giây khi rảnh), theo đúng kiểu `bom_status` đang dùng.

```
ProductPlanner.exe
├─ desktop/   cửa sổ wry (1 webview) + khay (DÙNG CHUNG; khay thêm dòng trạng thái FlowDeck,
│             mục Tự khởi động cùng Windows; cờ --hidden)
├─ server.rs  axum :8760, kiểm Host/Origin (DÙNG CHUNG)
│             /           → web/           (ProductPlanner)
│             /flowdeck/  → web-flowdeck/  (FlowDeck, chỉ-tại-máy)
├─ api.rs     + route flow_* (khai báo trong LOCAL_ONLY / LOCAL_DB)
├─ he_thong.rs  + chạy lệnh có stream, gỡ env, tự khởi động, hộp thoại chọn file
└─ flow/      MỚI
   ├─ model.rs      Workflow, Node, Edge, DoThi (đọc từ serde_json::Value)
   ├─ text.rs       nội suy {{prev}}, tách tham số, tách env
   ├─ lenh.rs       node → lệnh chạy: python, ahk, app, claude
   ├─ condition.rs  If/Else (port từ electron/condition.cjs)
   ├─ store.rs      flow.db: workflow, run, run_log, schedule, setting
   ├─ events.rs     bộ đệm sự kiện cho flow_poll
   ├─ engine.rs     chạy workflow trên luồng nền, hàng chờ, hủy
   ├─ cron.rs       bộ khớp cron 5 trường (tự viết)
   ├─ scheduler.rs  nhịp mỗi 5 giây; không chạy bù
   ├─ notify.rs     toast Windows + banner in-app
   ├─ pp.rs         node nghiệp vụ pp_*
   ├─ su_kien.rs    trigger theo sự kiện
   ├─ nhap.rs       nhập dữ liệu FlowDeck cũ
   └─ api.rs        các route flow_*

frontend/           mã nguồn ProductPlanner  → web/
frontend-flowdeck/  mã nguồn FlowDeck (TSX)  → web-flowdeck/
```

Nguyên tắc:

- Engine chạy mỗi workflow trên một `std::thread`, hủy bằng cờ `AtomicBool`, đúng cách khung BOM đang chạy nền. Tối đa 2 workflow chạy đồng thời; nhiều hơn thì xếp hàng.
- Node nghiệp vụ gọi các route sẵn có qua `AppState::goi("clone_now", …)`. Nhờ vậy workflow và nút bấm dùng chung khóa DB và chung kiểm tra tham số; không có hai đường code.
- Mọi thứ chạm hệ điều hành (spawn, đồng hồ, biến môi trường, toast, registry, hộp thoại) đi qua trait `HeThong` để test bằng `HeThongGia`.
- Không dùng Tauri, không thêm tiến trình, không thêm cổng. Thư viện mới duy nhất: `rfd` (hộp thoại chọn file, chỉ trên Windows). Không thêm `tokio-util`, `croner`, thư viện TLS hay thư viện toast.
- Không dùng `serde` derive; đọc/ghi JSON bằng `Value` như code hiện có.

## Mapping JS → Rust

Phần lớn là port 1-1. Ba chỗ đổi cách làm: IPC thành HTTP + hỏi định kỳ, file JSON thành SQLite, hộp thoại của Electron thành hộp thoại Windows.

| Nguồn FlowDeck | Đích | Cách làm |
| --- | --- | --- |
| `executeWorkflow` (main.cjs 1344–1518), `executeSingleNode` | `flow/engine.rs` | Port 1-1; giữ thứ tự cạnh, handle true/false, `stopOnError`, retry |
| `buildGraph`, `findStartNodes` | `flow/model.rs` | Port 1-1; sắp cạnh theo `edge.data.order` |
| `interpolate`, `resolveConfig`, `splitArgs`, `parseEnv` | `flow/text.rs` | Port 1-1 |
| `buildCommandForNode` (724–850) | `flow/lenh.rs` | Một hàm `lenh_cho_node`; bỏ `case "codex"` và `case "macro"` |
| `runCommand`, `killProcessTree` | `HeThong::chay_dong` trong `he_thong.rs` | Stream từng dòng, decode UTF-8, giết cả cây; `bo_env` cho node claude |
| `condition.cjs`, `conditionMigrate.js` | `flow/condition.rs` | Port 1-1. Biểu thức dạng cũ (`evalCondition` dùng eval JavaScript) chỉ chạy được nếu migrate được; không thì báo lỗi |
| `registerCron`, `reloadAllCrons`, mode `once` | `flow/cron.rs`, `flow/scheduler.rs` | Bộ khớp cron tự viết; lịch giữ chuỗi cron do giao diện tính sẵn; mode `once` tự `expired` khi quá mốc; không chạy bù |
| `runNotify` | `flow/notify.rs` | Toast qua `desktop::notify` sẵn có; banner qua sự kiện `notify_inapp` |
| `sendEmail`, `settings.json`, bảng Cài đặt | Không port | Loại bỏ |
| `saveHistory`, `listHistory` | `flow/store.rs` | Bảng `run`, `run_log`; giữ 200 lần gần nhất |
| ~30 `ipcMain.handle` (trừ nhóm `macro:*`, `settings:*`) | `flow/api.rs`, đăng ký trong `api.rs` | Ví dụ `workflow:run` → `POST /api/flow_run` |
| 5 kênh `webContents.send` (trừ `macro:*`) | `POST /api/flow_poll` | `{since}` → `{events, next, running}`; loại sự kiện: `log`, `status`, `done`, `history_new`, `notify_inapp` |
| `dialog:pickFile/pickFolder` | `HeThong::chon_tep`, `chon_thu_muc` | Crate `rfd` |
| Hộp thoại lưu/mở khi xuất/nhập workflow | `flow_wf_export`, `flow_wf_import` | Xuất ra `outputs/flowdeck_<tên>_<YYMMDD>.json`; nhập từ đường dẫn do `flow_pick_file` trả |
| Khay, một-bản-chạy | `desktop/` | Dùng cơ chế có sẵn của ProductPlanner |
| `autostart:*`, `--hidden` | `HeThong::tu_khoi_dong`, `desktop/` | Thêm mới: giá trị `ProductPlanner` trong khóa Run của HKCU, mở ẩn xuống khay |
| `macro-codegen.cjs`, `recorder.py`, `record-toolbar.ahk`, nhóm IPC `macro:*` | Không port | Loại bỏ |
| `src/` React JSX | `frontend-flowdeck/src/` | Viết lại hẳn bằng TSX, giữ React 18 + reactflow 11; `window.flowdeck.*` thành client `api.ts` |

## Data model & migration

Workflow lưu trong `data/flow.db`, ATTACH vào kết nối chính với schema `flow`, đúng cách `todo.db`, `bom.db`, `dat_hang.db` đang làm. Đồ thị (nodes, edges) giữ dạng JSON trong một cột để không phải chuẩn hóa cấu hình từng loại node.

| Bảng | Cột | Ghi chú |
| --- | --- | --- |
| `workflow` | id, name, graph_json, active, updated_at | `graph_json` = nguyên `{nodes, edges}` của ReactFlow, kể cả `edge.data.order` và trường lạ |
| `schedule` | id, json | Giữ nguyên đối tượng lịch của FlowDeck (`mode`, `cron`, `crons`, `onceDate`, `firedAt`, `expired`…) |
| `run` | id, workflow_id, workflow_name, trigger, status, started_at, finished_at, node_count | trigger: `manual` / `node` / `schedule:<tên>` / `event:<tên>`; status: `success` / `error` / `stopped` |
| `run_log` | run_id, seq, node_id, level, message, time | Thay file `history/<runId>.json`; giữ 200 run; tối đa 20.000 dòng mỗi run |
| `setting` | key, value | Cờ nội bộ của FlowDeck (đã tạo workflow mặc định, ngày đã phát sự kiện việc đến hạn) |
| `meta` | key, value | `schema_version = 1` |

**Migrate một lần** (lệnh `ProductPlanner.exe nhap-flowdeck [<thư mục userData>]`, mặc định `%APPDATA%\FlowDeck\data`; phải thoát hẳn app trước):

1. Đọc `workflows/*.json`, `schedules.json`, `history/*.json`. Không nhập `settings.json` (chỉ chứa SMTP) và dữ liệu macro.
2. Condition dạng `expression` cũ: thay bằng kết quả `migrate_expression` nếu migrate được.
3. Workflow có node `codex` / `macro` hoặc biểu thức không migrate được: vẫn nhập, node đó hiện là "không còn hỗ trợ" trên canvas và báo lỗi khi chạy tới. Lệnh in danh sách các workflow này.
4. Ghi vào `flow.db` trong một transaction; trùng id thì bỏ qua và báo. File JSON hỏng thì bỏ qua file đó.
5. Không xóa, không sửa thư mục FlowDeck gốc. Người dùng tự gỡ sau khi kiểm tra.

File `.json` xuất/nhập workflow giữ đúng định dạng FlowDeck 1.0 để trao đổi qua lại được.

## Hợp nhất với ProductPlanner

Giá trị của việc gộp nằm ở node nghiệp vụ và trigger theo sự kiện. Nếu chỉ gộp vỏ thì lợi ích chỉ là bớt một icon khay.

**Giao diện**

- FlowDeck là bộ frontend riêng (`frontend-flowdeck/`, build ra `web-flowdeck/`), phục vụ tại `/flowdeck/`. Hai giao diện tách hẳn: không nằm trong trống xoay, không dùng chung component, ProductPlanner không hiện thông tin nào của FlowDeck.
- Chuyển đổi: bấm chữ **Product Planner** ở góc trái trên, dropdown nhả xuống với hai mục Product Planner và FlowDeck. Bên FlowDeck, cùng vị trí hiện chữ **FlowDeck** với cùng dropdown. Dropdown là điểm chung duy nhất của hai giao diện.
- Một webview duy nhất. Chọn mục kia thì trang hiện tại lưu trạng thái vào `sessionStorage` rồi điều hướng (`/` ↔ `/flowdeck/`); trang đích đọc lại trạng thái của mình khi tải. Không tốn thêm RAM so với hiện tại.
- ProductPlanner lưu: khung đang mở và có bung kín màn hình không, từ khóa tìm kiếm, sáu ô lọc, vị trí cuộn, card chi tiết đang mở, nội dung đã dán ở Tra nhiều mã, BOM, Đặt hàng, P&L.
- FlowDeck lưu: workflow đang mở, vị trí và mức zoom canvas, node đang chọn, bảng đang mở (Inspector, Nhật ký, Lịch, Lịch sử). Nội dung workflow đã có tự lưu.
- Không khôi phục: lịch sử Hoàn tác/Làm lại của canvas, và kết quả đang hiện của BOM, Đặt hàng, P&L (phải bấm chạy lại từ nội dung đã dán).
- Workflow đang chạy không bị ảnh hưởng khi chuyển, vì engine nằm ở backend. Quay lại FlowDeck thì lần hỏi `flow_poll` đầu tiên lấy lại log của run đang chạy.
- App nhớ lựa chọn cuối (`ui.app`) để lần mở sau vào đúng chỗ. Trạng thái trong `sessionStorage` mất khi Thoát hẳn.
- Mở từ xa hoặc trên điện thoại: dropdown không hiện, `/flowdeck/` trả 403.

**Node nghiệp vụ mới (nhóm `pp_*`)**

| Node | Route gọi | Output cho `{{prev}}` |
| --- | --- | --- |
| `pp_clone` Clone Master Data | `clone_now` | Dòng 1: `xong` / `khong_doi` / `can_xem_lai` / `loi`; dòng 2: JSON kết quả |
| `pp_xuat` Xuất kết quả tra cứu | `export` | Đường dẫn `.xlsx` |
| `pp_bom` Bốc BOM | `bom_start`, rồi `bom_status` tới khi xong | Đường dẫn `BOM_*.xlsx`, số dòng chưa chắc |
| `pp_dat_hang` Tạo phiếu Đặt hàng | `dat_hang_review`, rồi `dat_hang_xuat` | Đường dẫn phiếu |
| `pp_viec` Tạo Việc | `todo_save` | Id việc |
| `pp_tra` Đọc tồn kho / giá | `lookup_many` | JSON kết quả |

**Trigger theo sự kiện (mới)**

- Node `start` có thêm ô "Chạy khi": Bấm tay / Clone có thay đổi / Clone cần xem lại / Clone lỗi / Có việc đến hạn.
- Chỉ áp cho workflow đã bật "chạy nền".
- Sự kiện clone phát từ route `clone_now` sau khi có kết quả. Clone chạy bên trong một workflow do sự kiện kích hoạt thì không phát lại (chống lặp).
- Sự kiện việc đến hạn: tối đa một lần mỗi ngày, ở nhịp lịch đầu tiên từ 08:00, khi có việc Quá hạn hoặc Đến hạn.

**Lịch clone**

Lịch clone chuyển hẳn vào scheduler của app; app không bật thì không clone, lịch lỡ không chạy bù.

- Lần chạy đầu sau khi nâng cấp, app tạo sẵn workflow "Clone định kỳ": Lịch (`0 8-16/2 * * *`) → Clone Master Data → nếu `can_xem_lai` hoặc `loi` thì Thông báo. Chỉ tạo một lần; người dùng xóa thì không tạo lại.
- Gỡ tác vụ Task Scheduler ở bước cắt chuyển: `schtasks /Delete /TN "ProductPlanner Clone" /F`.
- Lệnh `ProductPlanner.exe clone` vẫn giữ để chạy tay; README bỏ phần hướng dẫn `schtasks /Create`.
- Vì clone giờ phụ thuộc app đang bật, cần bật tự khởi động cùng Windows.

**Claude dùng chung**

Node `claude` của FlowDeck tìm CLI bằng `bom::claude::tim_claude` và dùng chung nút Kiểm tra (`bom_check`) với khung BOM. Hai bên cùng luật: tài khoản đăng nhập, không dùng API key (node gỡ `ANTHROPIC_API_KEY` khỏi tiến trình con).

**Bảo mật**

Workflow chạy được lệnh tuỳ ý trên máy. Mọi route `flow_*` phải nằm trong `LOCAL_ONLY` hoặc `LOCAL_DB` (trả 403 qua Tailscale), và `/flowdeck/` chỉ phục vụ tại máy. Một test duyệt mọi route có tên bắt đầu bằng `flow_` để bắt route mới quên khai báo.

## Lộ trình & nghiệm thu

Năm phase nối tiếp, chi tiết 23 task trong plan. FlowDeck Electron vẫn dùng được cho đến khi cắt chuyển xong ở phase 4. Mỗi phase là một nhánh git riêng, merge khi `cargo test`, `kiem-windows.sh` và `npm test` ở cả hai frontend xanh.

1. **P0 — Khóa hành vi.** Ghi golden từ FlowDeck hiện tại: 13 workflow mẫu và bảng case cho các hàm thuần. Golden ghi cả kết quả từng lần spawn để test Rust phát lại bằng `HeThongGia`.
    - Cổng: ghi hai lần cho cùng kết quả.
2. **P1 — Engine core.** `model`, `text`, `lenh`, `condition`, `store`, `events`, `engine`; route chạy, dừng, `flow_poll`, lịch sử.
    - Cổng: 13 golden khớp; Dừng giết cả cây tiến trình; route bị 403 qua Tailscale.
3. **P2 — Lịch, thông báo, migrate.** `cron`, `scheduler`, `notify`, lệnh `nhap-flowdeck`, tự khởi động cùng Windows, `--hidden`, dòng trạng thái ở khay, hộp thoại chọn file.
    - Cổng: các điểm test Feature 1 trong `FlowDeck/plan.md` đạt; migrate dữ liệu thật không mất workflow nào; không lịch nào bắn bù.
4. **P3 — Giao diện FlowDeck.** Dựng `frontend-flowdeck/` bằng TSX, phục vụ tại `/flowdeck/`; dropdown chuyển đổi ở cả hai giao diện; lưu và khôi phục trạng thái khi chuyển.
    - Cổng: mọi nút của FlowDeck 1.0 dùng được, trừ macro, codex, email; chuyển qua lại không làm đứt workflow đang chạy và khôi phục đủ danh sách trạng thái ở mục Giao diện.
5. **P4 — Node Claude, node `pp_*`, cắt chuyển.** Node nghiệp vụ, node Claude, trigger sự kiện, workflow "Clone định kỳ", README.
    - Cắt chuyển từng workflow một: tắt lịch bên FlowDeck cũ rồi mới bật bên mới. Không chạy cùng một workflow ở cả hai app, vì script có tác dụng phụ sẽ chạy hai lần.
    - Cổng: dùng 1 tuần ổn → gỡ tác vụ Task Scheduler, tắt tự khởi động FlowDeck cũ, chuyển thư mục `FlowDeck/` vào `to_delete/`.

**Nghiệm thu chung**

- [ ] Một exe, một icon khay; dung lượng exe tăng dưới 5 MB.
- [ ] Dropdown ở góc trái trên chuyển được giữa Product Planner và FlowDeck, cả hai chiều, khôi phục đúng trạng thái đã lưu ở mỗi bên.
- [ ] Workflow cũ xuất từ FlowDeck 1.0 nhập và chạy đúng (trừ node codex, macro).
- [ ] Clone chạy theo lịch của app; tác vụ "ProductPlanner Clone" trong Task Scheduler đã gỡ.
- [ ] `/flowdeck/` và mọi route `flow_*` trả 403 khi vào qua Tailscale.
- [ ] Dữ liệu `productplanner.db`, `todo.db`, `bom.db`, `dat_hang.db` không bị đụng tới trong quá trình migrate.

## Rủi ro & quyết định đã chốt

| Rủi ro | Ảnh hưởng | Giảm thiểu |
| --- | --- | --- |
| App không bật thì không clone (trước đây Task Scheduler vẫn chạy) | Dữ liệu cũ mà không ai biết | Tự khởi động cùng Windows; Tổng quan đã hiện lần clone gần nhất |
| Khôi phục trạng thái chỉ gần đúng: thứ gì không được lưu thì mất khi chuyển | Mất Hoàn tác/Làm lại, kết quả BOM/Đặt hàng/P&L đang hiện | Danh sách lưu ghi rõ ở mục Giao diện; test khôi phục cho từng mục; thêm mục vào danh sách khi dùng thực tế thấy thiếu |
| Workflow treo hoặc spawn nặng làm chậm API tra cứu | Người dùng thấy app đơ | Engine chạy trên luồng riêng, không giữ khóa DB khi chạy tiến trình; tối đa 2 run đồng thời |
| Node nghiệp vụ và nút bấm cùng cần khóa DB | Node chờ, hoặc giao diện chờ node | Dùng chung một khóa nên không có lỗi `database is locked`; clone vốn đã khóa giao diện trong lúc chạy |
| Panic trong engine kéo sập cả server | Mất cả tra cứu lẫn workflow | `catch_unwind` quanh mỗi run; ghi vào `run` |
| Thứ tự chạy nhánh lệch với bản JS | Workflow cũ cho kết quả khác | Golden P0; giữ đúng cách sort `edge.data.order` |
| Encoding output (cp1258/UTF-8) của script cũ | Log lỗi font, condition sai | Giữ y hệt cách decode bên JS; golden có script in tiếng Việt |
| Workflow cũ đang dùng node codex/macro, kênh email, hoặc condition dạng biểu thức cũ | Workflow đó hỏng hoặc thiếu thông báo sau migrate | Lệnh migrate liệt kê; sửa tay trước khi cắt chuyển |
| Script in hàng MB output | RAM và `flow.db` phình | Cắt dòng ở 64 KB; tối đa 20.000 dòng log mỗi run |
| Đồ thị có vòng lặp | Workflow chạy mãi | Dừng với lỗi sau 1.000 bước |
| Build/test hạn chế trên Linux | Phần Windows (toast, kill cây, registry, hộp thoại) ít được test | Đặt sau `cfg(windows)`, kiểm biên dịch qua `kiem-windows.sh`, test tay theo checklist |
| Cổng 8760 bị chiếm là app thoát | Mất luôn lịch workflow và lịch clone | Chấp nhận; ghi rõ trong README |

**Đã chốt (13/11/2026)**

| Vấn đề | Quyết định |
| --- | --- |
| Tên và vị trí | Giữ tên FlowDeck; là bộ frontend riêng, không phải khung trong trống xoay |
| Mức tách giao diện | Tách hẳn; không có ô FlowDeck trong khung Tổng quan |
| Chuyển đổi | Dropdown ở chữ Product Planner góc trái trên, chọn 1 trong 2 |
| Trạng thái khi chuyển | Một webview; điều hướng trang, lưu và khôi phục trạng thái; không tốn thêm RAM |
| Lịch clone | Chuyển vào scheduler của app; app không bật thì không chạy |
| Tự khởi động cùng Windows | Bắt buộc có; thêm mới vì ProductPlanner chưa có |
| Chạy bù lịch lỡ | Không |
| Node codex, macro | Loại bỏ |
| Kênh email | Loại bỏ hẳn |
| Frontend FlowDeck | Chuyển hẳn sang TypeScript |
| Tailscale | FlowDeck không dùng qua Tailscale |
| Lấy log về giao diện | Hỏi định kỳ `flow_poll`, không dùng SSE |
| Engine | Luồng `std::thread` + cờ hủy, bộ khớp cron tự viết; không thêm tokio-util, croner |
| `flow.db` | ATTACH vào kết nối chính, schema `flow` |
| Node nghiệp vụ | Gọi route sẵn có qua `AppState::goi` |
| Toast | Dùng `desktop::notify` sẵn có |
| Cắt chuyển | Từng workflow một, không chạy song song |
| Nơi lưu doc | `productplanner/docs/superpowers/` (`specs/`, `plans/`) |
