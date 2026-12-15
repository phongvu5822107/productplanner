# Plan: Port FlowDeck sang Rust trong ProductPlanner

Nov 13, 2026 · @Phong

> **Cho agent thực thi:** dùng superpowers:subagent-driven-development (khuyên dùng) hoặc superpowers:executing-plans, làm từng task. Mỗi bước là một checkbox.

**Mục tiêu:** đưa engine FlowDeck vào `ProductPlanner.exe` thành module Rust `flow`, kèm bộ frontend FlowDeck riêng bằng TypeScript, rồi tắt app Electron cũ.

**Kiến trúc:** module `rust/src/flow/` chạy workflow trên luồng nền, lưu vào `data/flow.db`, lộ ra qua route `POST /api/flow_*` chỉ-tại-máy. Giao diện `frontend-flowdeck/` build ra `web-flowdeck/`, phục vụ tại `/flowdeck/` trong cùng một webview.

**Tech stack:** Rust 1.97 (axum, rusqlite, serde\_json, chrono, regex — đã có), React 18.3 + reactflow 11.11.4 + TypeScript + Vite + vitest.

**Spec:** `docs/superpowers/specs/2026-11-13-flowdeck-rust-design.md`

## Khác với bản spec đầu (đã duyệt 13/11/2026, spec đã sửa theo)

Đọc code ProductPlanner cho thấy 5 chỗ bản spec đầu không khớp với cách app đang làm. Plan và spec hiện tại đều theo cách của app.

| Bản spec đầu | Hiện tại | Lý do |
| --- | --- | --- |
| Log đẩy qua SSE `GET /api/flow_events` | Giao diện hỏi định kỳ `POST /api/flow_poll` (400 ms khi đang chạy) | Server chỉ có route POST JSON; kiểm tra chỉ-tại-máy (`tai_may`) đòi JSON; khung BOM đã làm kiểu `bom_start` / `bom_status` |
| Engine chạy trên tokio, thêm `tokio-util`, `croner` | Luồng `std::thread` + cờ hủy `AtomicBool`; tự viết bộ khớp cron 5 trường | Route đồng bộ, BOM chạy nền bằng thread; lịch FlowDeck lưu sẵn chuỗi cron do giao diện tính |
| `flow.db` mở riêng | `flow.db` ATTACH vào kết nối chính, schema `flow` | Đúng cách `todo.db`, `bom.db`, `dat_hang.db` đang làm |
| Node `pp_*` gọi hàm Rust trực tiếp | Gọi qua `AppState::goi("clone_now", …)` và các route sẵn có | Dùng chung khóa DB và kiểm tra tham số với nút bấm; không có hai đường code |
| Toast bằng crate WinRT | Dùng `desktop::notify` sẵn có | Không thêm dependency |

Chưa có trong ProductPlanner, phải thêm mới: tự khởi động cùng Windows, cờ `--hidden`, hộp thoại chọn file.

## Ràng buộc chung

- Hai repo git riêng: `FlowDeck/` và `productplanner/`. FlowDeck chỉ bị sửa ở Task 1.
- `productplanner` đã được khôi phục file bị xóa (`assets/icon.png`, ngày 13/11/2026). Kiểm \`git status\` sạch trước khi tạo nhánh.
- Mỗi phase một nhánh từ `main`: `flow-p1`, `flow-p2`, `flow-p3`, `flow-p4`. Merge khi `cd rust && cargo test`, `rust/kiem-windows.sh` và `npm test` ở cả hai frontend đều xanh.
- Mọi route `flow_*` nằm trong `api::LOCAL_ONLY` hoặc `api::LOCAL_DB`. `/flowdeck/` trả 403 khi không phải tại máy.
- Không port node `codex`, `macro`, nhóm `macro:*`. Không chạy bù lịch lỡ.
- Một webview. Không thêm tiến trình, không thêm cổng.
- Không dùng `serde` derive (crate chỉ có `serde_json`); đọc/ghi JSON bằng `Value` như code hiện có.
- Mọi thứ chạm hệ điều hành (spawn, đồng hồ, biến môi trường) đi qua trait `HeThong` để test bằng `HeThongGia`.
- Không đụng `productplanner.db`, `todo.db`, `bom.db`, `dat_hang.db` ngoài các route sẵn có. Không sửa `rust/src/py/`.
- Exe tăng dưới 5 MB so với bản hiện tại (11,4 MB).

## Trọng tâm review

Sáu tình huống spec không nói rõ nhưng người dùng sẽ gặp. Mỗi dòng có test ở task ghi trong ngoặc.

1. Thoát hẳn khi workflow đang chạy: giết cả cây tiến trình, run ghi `stopped`, DB đóng sạch (Task 8).
2. Script in hàng MB hoặc một dòng rất dài: cắt dòng ở 64 KB, tối đa 20.000 dòng log mỗi run, RAM không phình (Task 6, 8).
3. Máy ngủ qua mốc lịch hoặc đồng hồ bị chỉnh lùi: không bắn bù, không bắn hai lần trong cùng một phút (Task 11).
4. Đồ thị có chu trình: không treo; dừng với lỗi sau 1.000 bước (Task 8).
5. Lịch bắn khi đã có 2 run đang chạy, hoặc khi nút Clone đang giữ khóa DB: xếp hàng, không lỗi `database is locked` (Task 8, 19).
6. File workflow nhập vào bị hỏng hoặc thiếu trường: trả lỗi đọc được, không panic (Task 3, 13).

## P0 — Khóa hành vi

Ghi lại hành vi của FlowDeck 1.0 thành file golden trước khi viết Rust. Test Rust không chạy tiến trình thật: golden ghi cả kết quả từng lần spawn, `HeThongGia` phát lại.

### Task 1: Chế độ ghi golden trong FlowDeck

**Files** (repo `FlowDeck/`, nhánh `golden`):

- Modify: `electron/main.cjs` (thêm nhánh `--golden` sau `app.whenReady`, bọc `runCommand` để ghi mỗi lần spawn)
- Create: `tests/golden/workflows/*.json` (13 file), `tests/golden/cases.json`, `tests/golden/scripts/*.py`

**Interfaces — Produces:**

- Lệnh `npx electron . --golden tests/golden tests/golden/out`
- `out/<tên>.golden.json`:

```json
{ "workflow": {…}, "trigger": "manual", "startNodeId": null,
  "spawns": [{ "command": "python", "args": ["<FIX>/a.py"], "cwd": "<FIX>", "env": {"PYTHONUTF8":"1"},
               "shell": false, "unsetEnv": [], "code": 0, "stdout": "…", "stderr": "" }],
  "logs": [{ "nodeId": "n1", "level": "info", "message": "…" }],
  "statuses": [{ "nodeId": "n1", "status": "running" }],
  "final": "success" }
```

- `out/cases.golden.json`: kết quả của `interpolate`, `splitArgs`, `parseEnv`, `buildCommandForNode`, `evalConditionConfig`, `evalCondition`, `migrateExpression`, `shouldRunScheduleToday`, `parseOnceTarget` cho từng input trong `cases.json`.
- Chuẩn hóa trước khi ghi: bỏ `time`, `runId`; thay đường dẫn thư mục fixture bằng `<FIX>`; `\` thành `/`.

13 workflow mẫu, mỗi cái một hành vi:

| File | Hành vi khóa |
| --- | --- |
| `tuyen_tinh` | start → python → python |
| `hai_nhanh_order` | một node, hai cạnh ra có `edge.data.order` ngược thứ tự mảng |
| `hai_nhanh_khong_order` | như trên, không có `order` |
| `dieu_kien_true`, `dieu_kien_false` | nhánh TRUE / FALSE |
| `dieu_kien_cu` | condition dạng `expression` cũ |
| `delay` | node delay 1 giây |
| `retry` | `retries: 2`, script lỗi 2 lần rồi thành công |
| `loi_dung` | `stopOnError` mặc định, node sau không chạy |
| `loi_tiep` | `stopOnError: false`, node sau vẫn chạy |
| `noi_suy` | `{{prev}}`, `{{Tên node}}`, `{{node:Tên}}`, nhãn có dấu tiếng Việt |
| `app_shell` | node app `useShell`, in tiếng Việt |
| `tu_node_lich` | chạy với `startNodeId` là node `schedule` |

- [ ] Viết 13 workflow, script Python và `cases.json` (ít nhất 8 input cho mỗi hàm, có chuỗi rỗng, có dấu tiếng Việt, có dấu nháy lồng).
- [ ] Thêm nhánh `--golden <dir> <out>`: chạy lần lượt từng workflow bằng `executeWorkflow`, ghi file, rồi `app.exit(0)`. Không mở cửa sổ, không tạo khay, không đăng ký cron.
- [ ] Chạy lệnh hai lần; `git diff --no-index` giữa hai thư mục `out` phải rỗng (golden ổn định).
- [ ] `npm test` vẫn xanh; chạy `npm run dev` kiểm app mở bình thường khi không có `--golden`.
- [ ] Commit: `test: che do ghi golden cho ban port Rust`.

### Task 2: Đưa golden sang ProductPlanner

**Files** (repo `productplanner/`, nhánh `flow-p1`):

- Create: `rust/tests/fixtures/flow/*.golden.json` (14 file từ `out/`), `rust/tests/fixtures/flow/README.md`, `rust/tests/common/flow.rs`
- Modify: `rust/tests/common/mod.rs`

**Interfaces — Produces** (trong `tests/common/flow.rs`):

- `pub fn doc_golden(ten: &str) -> serde_json::Value` — đọc `fixtures/flow/<ten>.golden.json`, thay `<FIX>` bằng `/fix`.
- `pub fn cases(ham: &str) -> Vec<(Value, Value)>` — cặp (input, output) của một hàm trong `cases.golden.json`.

* [ ] Copy file, viết README ghi commit FlowDeck đã sinh golden và câu "không sửa tay".
* [ ] Viết test `rust/tests/flow_golden_doc.rs::du_14_file` — assert `doc_golden` đọc được đủ 13 workflow và `cases("interpolate").len() >= 8`.
* [ ] `cd rust && cargo test --test flow_golden_doc` → PASS.
* [ ] Commit: `test(flow): golden tu FlowDeck 1.0`.

**Cổng P0:** 13 workflow + `cases` có golden; ghi hai lần cho cùng kết quả.

## P1 — Engine core

Cuối P1, `POST /api/flow_run` chạy được workflow python/ahk/app/delay/condition và 13 golden khớp. Chưa có giao diện; kiểm bằng test và `Invoke-RestMethod`.

Cấu trúc file của cả module (các phase sau thêm dần):

```
rust/src/flow/
  mod.rs        khai báo module, TrangThaiFlow (trạng thái nằm trong AppState)
  model.rs      Workflow, Node, Edge, DoThi
  text.rs       interpolate, split_args, parse_env
  lenh.rs       node → lệnh chạy (python, ahk, app; P4: claude)
  condition.rs  If/Else
  store.rs      flow.db: workflow, run, run_log (P2: schedule, setting)
  events.rs     bộ đệm sự kiện cho flow_poll
  engine.rs     chạy workflow, hàng chờ, hủy
  api.rs        các route flow_*
  cron.rs  scheduler.rs  notify.rs  nhap.rs      (P2)
  pp.rs  su_kien.rs                               (P4)
  sql/flow_v1.sql
```

### Task 3: Model và đồ thị

**Files:** Create `rust/src/flow/mod.rs`, `rust/src/flow/model.rs`; Modify `rust/src/lib.rs` (thêm `pub mod flow;`); Test `rust/tests/flow_model.rs`.

**Interfaces — Produces:**

```rust
pub struct Node { pub id: String, pub kind: String, pub label: String, pub config: Map<String, Value> }
pub struct Edge { pub source: String, pub target: String, pub handle: Option<String>, pub order: f64 }
pub struct Workflow { pub id: String, pub name: String, pub nodes: Vec<Node>, pub edges: Vec<Edge>, pub goc: Value }
impl Workflow { pub fn tu_json(v: &Value) -> Result<Workflow, String>; }
pub struct DoThi<'a> { /* nodes theo id, cạnh ra đã sắp theo order */ }
impl<'a> DoThi<'a> {
    pub fn moi(wf: &'a Workflow) -> DoThi<'a>;
    pub fn ra(&self, id: &str) -> &[&'a Edge];
    pub fn node(&self, id: &str) -> Option<&'a Node>;
}
pub fn node_bat_dau<'a>(wf: &'a Workflow, tu: Option<&str>) -> Vec<&'a Node>;
pub const KIND_BO: [&str; 2] = ["codex", "macro"];
```

- `kind` = `node.data.type`, `label` = `node.data.label`, `config` = `node.data.config`. `goc` giữ nguyên JSON gốc để lưu lại không mất trường lạ.
- `order` = `edge.data.order` nếu có, không thì chỉ số trong mảng `edges`. Sắp xếp ổn định.
- `node_bat_dau`: có `tu` thì chỉ node đó; không thì mọi node `start`, `schedule`, và node không có cạnh vào.

* [ ] Test: `thu_tu_canh_theo_order` (golden `hai_nhanh_order`), `thu_tu_canh_theo_mang` (`hai_nhanh_khong_order`), `bat_dau_tu_node_lich`, `json_hong_tra_loi` — assert `tu_json(&json!({"nodes": 5}))` là `Err` chứa chữ `nodes`, và node thiếu `data` được nhận với `kind == ""`.
* [ ] `cargo test --test flow_model` → FAIL (chưa có module).
* [ ] Viết `model.rs`. Chạy lại → PASS.
* [ ] Commit: `feat(flow): model va do thi`.

### Task 4: Nội suy chuỗi và dựng lệnh

**Files:** Create `rust/src/flow/text.rs`, `rust/src/flow/lenh.rs`; Test `rust/tests/flow_text.rs`, `rust/tests/flow_lenh.rs`.

**Interfaces — Produces:**

```rust
// text.rs
pub struct NguCanh { pub prev: String, pub theo_nhan: HashMap<String, String>, pub bien: HashMap<String, String> }
pub fn interpolate(s: &str, c: &NguCanh) -> String;
pub fn resolve_config(cfg: &Map<String, Value>, c: &NguCanh) -> Map<String, Value>;
pub fn split_args(s: &str) -> Vec<String>;
pub fn parse_env(s: &str) -> Vec<(String, String)>;
// lenh.rs
pub struct Lenh { pub lenh: Vec<String>, pub opt: ChayOpt, pub nhan: &'static str }
pub fn lenh_cho_node(kind: &str, cfg: &Map<String, Value>, he: &dyn HeThong) -> Result<Option<Lenh>, String>;
```

- `interpolate` theo đúng thứ tự tra của `main.cjs:1312`: `prev` → `var:` → `node:` → tự động (nhãn, biến, rỗng). Khóa `theo_nhan` là nhãn viết thường.
- `lenh_cho_node` trả `Ok(None)` cho kind không chạy lệnh. `python`: thêm env `PYTHONUTF8=1`, `PYTHONIOENCODING=utf-8`, trình thông dịch mặc định `python` trên Windows và `python3` ngoài Windows. `ahk`: không thấy AutoHotkey thì `Err` với nguyên câu tiếng Việt ở `main.cjs:743`. `app` + `useShell`: `cmd.exe /c <command>` hoặc `/bin/sh -c`.
- `opt.an_cua_so = true`, `opt.nhom_rieng = true` cho mọi lệnh.

* [ ] Test chạy bảng: với mỗi cặp trong `cases("interpolate")`, `cases("splitArgs")`, `cases("parseEnv")`, `cases("buildCommandForNode")`, assert output Rust bằng output golden (bỏ qua case có `type` là `codex`, `macro`, `claude`).
* [ ] Chạy → FAIL. Viết hai file. Chạy → PASS.
* [ ] Commit: `feat(flow): noi suy va dung lenh`.

### Task 5: Điều kiện If/Else

**Files:** Create `rust/src/flow/condition.rs`; Test `rust/tests/flow_condition.rs`.

**Interfaces — Produces:**

```rust
pub struct KetQuaDK { pub ket_qua: bool, pub tom_tat: String }
pub fn eval_config(cfg: &Map<String, Value>) -> KetQuaDK;                    // = evalConditionConfig
pub fn migrate_expression(expr: &str) -> Option<Map<String, Value>>;        // = migrateExpression
pub fn eval_node(cfg: &Map<String, Value>) -> Result<KetQuaDK, String>;     // có op → eval_config; không → migrate rồi eval
```

- Biểu thức cũ không migrate được: `eval_node` trả `Err("Điều kiện dạng cũ không còn hỗ trợ. Mở node để đặt lại.")`. Bản Rust không có `eval` JavaScript.
- So sánh số: B là công thức `+ - * / ( )` như `toNumber` trong `condition.cjs:10`.

* [ ] Chuyển toàn bộ case của `FlowDeck/tests/condition.test.cjs` và `conditionMigrate.test.mjs` sang Rust, giữ tên test. Thêm test bảng trên `cases("evalConditionConfig")` và `cases("migrateExpression")`.
* [ ] Chạy → FAIL. Viết `condition.rs`. Chạy → PASS.
* [ ] Commit: `feat(flow): dieu kien If/Else`.

### Task 6: `HeThong` chạy lệnh có stream

**Files:** Modify `rust/src/he_thong.rs`, `rust/tests/common/he_thong_gia.rs`; Test `rust/tests/he_thong.rs`.

**Interfaces — Produces:**

```rust
pub enum Luong { Out, Err }
// thêm vào ChayOpt:
pub bo_env: Vec<String>,   // biến môi trường gỡ khỏi tiến trình con
pub qua_shell: bool,       // Windows: chạy qua cmd.exe /c (shim .cmd)
// thêm vào trait HeThong:
fn chay_dong(&self, lenh: &[String], opt: &ChayOpt, huy: &AtomicBool,
             khi_dong: &mut dyn FnMut(Luong, &str)) -> std::io::Result<KetQuaLenh>;
pub const DONG_TOI_DA: usize = 64 * 1024;
```

- `chay_dong` gọi `khi_dong` cho từng dòng ngay khi có, giải mã UTF-8 lossy, bỏ `\r`. Dòng dài hơn `DONG_TOI_DA` bị cắt và nối `…`. `huy` bật thì giết cả cây bằng hàm giết cây sẵn có (`he_thong.rs:148`), trả `ma: None`.
- `KetQuaLenh.stdout` trả về chỉ giữ 1 MB cuối.
- `HeThongGia::chay_dong`: lấy kết quả kế tiếp như `chay`, phát từng dòng của `stdout` rồi `stderr` qua `khi_dong`.

* [ ] Test (chạy tiến trình thật, `sh -c` trên Linux): `stream_tung_dong` — `printf 'a\nb\n'` cho đúng 2 lần gọi; `cat_dong_dai` — dòng 200.000 ký tự bị cắt còn `DONG_TOI_DA`; `huy_giet_cay` — `sh -c 'sleep 30 & sleep 30'`, bật `huy` sau 200 ms, hàm trả về dưới 3 giây với `ma == None`; `bo_env_go_bien` — `bo_env: ["X"]` thì `sh -c 'echo ${X:-rong}'` in `rong`.
* [ ] Chạy → FAIL. Cài đặt. Chạy → PASS. `./kiem-windows.sh` → biên dịch được.
* [ ] Commit: `feat(he_thong): chay lenh co stream, go env, qua shell`.

### Task 7: `flow.db`

**Files:** Create `rust/src/flow/store.rs`, `rust/src/flow/sql/flow_v1.sql`; Modify `rust/src/server.rs:108` (attach sau `dat_hang.db`, cùng cách báo `canh_bao`), `rust/src/api.rs` (thêm `flow_path` vào `AppState`); Test `rust/tests/flow_store.rs`.

**Schema** (`flow_v1.sql`, mọi bảng trong schema `flow`):

| Bảng | Cột |
| --- | --- |
| `workflow` | `id TEXT PK`, `name TEXT`, `graph_json TEXT`, `active INTEGER DEFAULT 0`, `updated_at TEXT` |
| `run` | `id TEXT PK`, `workflow_id TEXT`, `workflow_name TEXT`, `trigger TEXT`, `status TEXT`, `started_at TEXT`, `finished_at TEXT`, `node_count INTEGER` |
| `run_log` | `run_id TEXT`, `seq INTEGER`, `node_id TEXT`, `level TEXT`, `message TEXT`, `time TEXT`, PK (`run_id`, `seq`) |
| `meta` | `key TEXT PK`, `value TEXT` — `schema_version = 1` |

**Interfaces — Produces:**

```rust
pub fn attach(conn: &Connection, path: &Path) -> Map<String, Value>;   // {"ok":true} | {"error":…}
pub fn available(conn: &Connection) -> bool;
pub fn wf_list(conn: &Connection) -> Result<Vec<Value>, String>;       // {id,name,active,updated_at}
pub fn wf_get(conn: &Connection, id: &str) -> Result<Option<Value>, String>;
pub fn wf_save(conn: &Connection, wf: &Value, gio: &str) -> Result<String, String>;  // trả id; thiếu id thì sinh
pub fn wf_delete(conn: &Connection, id: &str) -> Result<bool, String>;
pub fn wf_duplicate(conn: &Connection, id: &str, gio: &str) -> Result<Option<String>, String>;
pub fn wf_rename(conn: &Connection, id: &str, ten: &str) -> Result<bool, String>;
pub fn wf_set_active(conn: &Connection, id: &str, b: bool) -> Result<bool, String>;
pub struct DongLog { pub node_id: Option<String>, pub level: String, pub message: String, pub time: String }
pub fn run_ghi(conn: &Connection, run: &Value, logs: &[DongLog]) -> Result<(), String>;  // ghi run + log, rồi cắt
pub fn run_list(conn: &Connection) -> Result<Vec<Value>, String>;      // mới nhất trước, không kèm log
pub fn run_get(conn: &Connection, id: &str) -> Result<Option<Value>, String>;  // kèm logs
pub fn run_xoa_het(conn: &Connection) -> Result<(), String>;
pub const GIU_RUN: usize = 200;
pub const LOG_TOI_DA: usize = 20_000;
```

- Sinh id bằng `sha1(gio + bộ đếm)` rút 16 ký tự hex (crate `sha1` đã có; không thêm `uuid`).
- `run_ghi` trong một transaction; sau khi ghi, xóa run cũ ngoài `GIU_RUN` bản mới nhất cùng log của chúng.

* [ ] Test: `luu_doc_lai_giu_truong_la` (workflow có trường `viewport` lạ vẫn còn sau `wf_save` → `wf_get`), `nhan_ban_doi_id_va_ten` (tên thêm `  (bản sao) `), `cat_con_200_run` (ghi 205, `run_list().len() == 200`, log của 5 run cũ đã mất), `attach_hai_lan_khong_loi`.
* [ ] Chạy → FAIL. Cài đặt. Chạy → PASS. `cargo test` toàn bộ vẫn xanh (các test `server.rs`, `db.rs` không đổi kết quả).
* [ ] Commit: `feat(flow): flow.db va kho workflow, lich su chay`.

### Task 8: Sự kiện và engine

**Files:** Create `rust/src/flow/events.rs`, `rust/src/flow/engine.rs`; Modify `rust/src/flow/mod.rs`, `rust/src/api.rs` (`AppState` thêm `pub flow: flow::TrangThaiFlow` và `tu_than: Weak<AppState>` qua `Arc::new_cyclic`, thêm `pub fn arc(&self) -> Arc<AppState>`), `rust/src/server.rs:181` (`stop` gọi `flow::engine::dung_het` trước `dong_db`); Test `rust/tests/flow_engine.rs`.

**Interfaces — Consumes:** `DoThi`, `node_bat_dau` (Task 3); `resolve_config`, `lenh_cho_node` (Task 4); `eval_node` (Task 5); `HeThong::chay_dong` (Task 6); `store::run_ghi` (Task 7).

**Interfaces — Produces:**

```rust
// events.rs
pub struct SuKien { pub seq: u64, pub loai: &'static str, pub du_lieu: Value }
// loai: "log" | "status" | "done" | "history_new" | "notify_inapp"
pub struct BoDem { /* VecDeque, tối đa 5000 */ }
impl BoDem { pub fn day(&self, loai: &'static str, d: Value) -> u64;
             pub fn tu(&self, sau: u64) -> (Vec<SuKien>, u64); }       // (sự kiện có seq > sau, seq mới nhất)
// mod.rs
pub struct TrangThaiFlow { pub su_kien: BoDem, /* hàng chờ, run đang chạy, cờ dừng */ }
// engine.rs
pub struct YeuCau { pub wf: Workflow, pub trigger: String, pub tu_node: Option<String>, pub mot_node: bool }
pub fn bat_dau(app: &Arc<AppState>, yc: YeuCau) -> String;             // trả run_id ngay; chạy hoặc xếp hàng
pub fn dung(app: &AppState, run_id: &str) -> bool;
pub fn dang_chay(app: &AppState) -> Vec<Value>;                        // [{runId, workflowId, workflowName}]
pub fn dung_het(app: &AppState);                                       // dừng mọi run, chờ luồng xong (tối đa 5 s)
pub const CHAY_DONG_THOI: usize = 2;
pub const BUOC_TOI_DA: usize = 1000;
```

Hành vi (port từ `executeWorkflow`, `main.cjs:1344–1518`, và `executeSingleNode`, `1520–1560`):

- Mỗi run một `std::thread` tên `flow-<run_id>`. Quá `CHAY_DONG_THOI` thì vào hàng chờ FIFO.
- Duyệt theo đúng thứ tự golden: từ mỗi node bắt đầu, chạy node rồi đi các cạnh ra theo `order`; `condition` chỉ đi cạnh có `handle` khớp `true` / `false`.
- `delay`: ngủ từng nấc 100 ms, kiểm cờ dừng mỗi nấc.
- Node chạy lệnh: thử `retries + 1` lần, chờ `retryDelay` ms giữa các lần. Lỗi và `stopOnError != false` thì dừng cả run với `status = "error"`.
- Output của node = stdout đã trim; ghi vào `prev` và `theo_nhan[nhãn viết thường]`.
- Node có kind trong `KIND_BO` hoặc kind lạ: log mức `err` "Node ‘\<nhãn>’ (\<kind>) không còn hỗ trợ.", xử lý như node lỗi.
- Quá `BUOC_TOI_DA` bước: dừng với lỗi "Workflow lặp quá 1000 bước — kiểm tra vòng lặp."
- Quá `LOG_TOI_DA` dòng: ghi một dòng "… đã cắt bớt log" rồi ngừng lưu (vẫn đọc output để tiến trình không nghẽn).
- Mỗi log, mỗi đổi trạng thái node đẩy vào `su_kien`. Kết thúc: `app.run_locked(|c| store::run_ghi(…))`, đẩy `done` và `history_new`. Luồng engine không bao giờ giữ khóa DB trong lúc chạy tiến trình.
- Toàn bộ thân luồng bọc `catch_unwind`; panic thì run ghi `status = "error"` với câu panic.

* [ ] Viết helper test `chay_golden(ten)`: dựng `HeThongGia` trả lần lượt `code`/`stdout`/`stderr` của mảng `spawns`, gọi `bat_dau`, chờ `done`, trả `(lệnh đã gọi, logs, statuses, final)`.
* [ ] Test `golden_<ten>` cho cả 13 file: lệnh đã gọi khớp `spawns[].command/args/cwd`, logs khớp `(nodeId, level, message)`, statuses khớp, `final` khớp. Riêng `dieu_kien_cu`: nếu biểu thức migrate được thì khớp golden, không thì assert lỗi của Task 5.
* [ ] Test trọng tâm review: `dung_giua_chung_ghi_stopped`; `chu_trinh_dung_sau_1000_buoc`; `log_qua_20000_dong_bi_cat`; `run_thu_ba_xep_hang` (3 run, `dang_chay().len() == 2`, run thứ ba chạy sau khi một run xong); `dung_het_truoc_khi_dong_db` (gọi `server::stop` lúc đang chạy, không panic, run ghi `stopped`); `kind_bo_bao_khong_ho_tro`.
* [ ] Chạy → FAIL. Cài đặt. Chạy → PASS.
* [ ] Commit: `feat(flow): engine chay workflow`.

### Task 9: Route P1

**Files:** Create `rust/src/flow/api.rs`; Modify `rust/src/api.rs` (`ROUTES`, `LOCAL_ONLY`, `LOCAL_DB`); Test `rust/tests/flow_api.rs`, thêm case vào `rust/tests/server.rs`.

| Route | Thay cho IPC | Payload → kết quả | Nhóm |
| --- | --- | --- | --- |
| `flow_wf_list` | `workflow:list` | `{}` → `{items}` | LOCAL\_DB |
| `flow_wf_get` | `workflow:load` | `{id}` → workflow hoặc `null` | LOCAL\_DB |
| `flow_wf_save` | `workflow:save` | `{workflow}` → `{id}` | LOCAL\_DB |
| `flow_wf_delete` | `workflow:delete` | `{id}` → `{ok}` | LOCAL\_DB |
| `flow_wf_duplicate` | `workflow:duplicate` | `{id}` → `{id}` | LOCAL\_DB |
| `flow_wf_rename` | `workflow:rename` | `{id, name}` → `{ok}` | LOCAL\_DB |
| `flow_wf_set_active` | `workflow:setActive` | `{id, active}` → `{ok}` | LOCAL\_DB |
| `flow_run` | `workflow:run` | `{workflow}` → `{runId}` | LOCAL\_DB |
| `flow_run_by_id` | `workflow:runById` | `{id}` → `{runId}` | LOCAL\_DB |
| `flow_run_node` | `node:run` | `{node}` → `{runId}` | LOCAL\_DB |
| `flow_stop` | `workflow:stop` | `{runId}` → `{ok}` | LOCAL\_ONLY |
| `flow_poll` | 5 kênh event | `{since}` → `{events, next, running}` | LOCAL\_ONLY |
| `flow_history_list` | `history:list` | `{}` → `{items}` | LOCAL\_DB |
| `flow_history_get` | `history:get` | `{runId}` → run kèm `logs` | LOCAL\_DB |
| `flow_history_clear` | `history:clear` | `{}` → `{ok}` | LOCAL\_DB |

- [ ] Test `flow_api.rs`: `luu_roi_chay_roi_poll` (save → run\_by\_id → poll tới khi có `done` → history\_list có 1 dòng); `poll_since_chi_tra_su_kien_moi`; `chay_workflow_json_hong_tra_400` (payload `{"workflow": {"nodes": 5}}` → mã 400, `error` không rỗng).
- [ ] Test trong `server.rs`: `flow_route_bi_403_qua_tailscale` — với mọi tên bắt đầu bằng `flow_` trong `api::routes()`, request có header `Tailscale-User-Login` nhận 403. Test này tự bắt route mới thêm ở phase sau nếu quên khai báo.
- [ ] Chạy → FAIL. Cài đặt. `cargo test` → PASS toàn bộ. `./kiem-windows.sh` → OK.
- [ ] Build exe, chạy tay trên Windows: lưu một workflow python bằng `Invoke-RestMethod`, chạy, bấm dừng giữa chừng; Task Manager không còn `python.exe`.
- [ ] Commit: `feat(flow): route P1`. Merge `flow-p1`.

**Cổng P1:** 13 golden khớp; dừng giết cả cây tiến trình; mọi route `flow_*` bị 403 qua Tailscale.

## P2 — Lịch, thông báo, migrate

Cuối P2, workflow chạy theo lịch khi app bật, có thông báo, dữ liệu FlowDeck cũ nhập được, app tự khởi động cùng Windows. Nhánh `flow-p2`.

### Task 10: Bộ khớp cron

**Files:** Create `rust/src/flow/cron.rs`; Test `rust/tests/flow_cron.rs`.

**Interfaces — Produces:**

```rust
pub struct Cron { /* 5 tập: phút, giờ, ngày, tháng, thứ */ }
impl Cron {
    pub fn phan_tich(s: &str) -> Result<Cron, String>;
    pub fn khop(&self, t: chrono::NaiveDateTime) -> bool;
}
```

- 5 trường `phút giờ ngày tháng thứ`. Nhận 6 trường nếu trường giây đầu tiên là `0`; giây khác `0` thì `Err`.
- Mỗi trường: `*`, `a`, `a-b`, `a,b,c`, `*/n`, `a-b/n`. Thứ: `0` và `7` đều là Chủ nhật; nhận tên 3 chữ `SUN`…`SAT`, tháng `JAN`…`DEC`, không phân biệt hoa thường.
- Ngày và thứ cùng khác `*`: khớp khi cả hai khớp (theo node-cron, không theo cron Unix).

* [ ] Test: `moi_phut`, `gio_co_dinh` (`37 8 * * 1-5` khớp thứ Hai 08:37, không khớp thứ Bảy), `buoc` (`0 8-16/2 * * *` khớp 8,10,12,14,16 giờ), `chu_nhat_0_va_7`, `sau_truong_giay_0`, `sai_cu_phap_tra_loi` (`61 * * * *`, `* * *`, `a b c d e`), và một test bảng chạy mọi chuỗi cron do `dayKindToCron` sinh ra trong `FlowDeck/tests/weekdayFilter.test.mjs`.
* [ ] Chạy → FAIL. Cài đặt. Chạy → PASS.
* [ ] Commit: `feat(flow): bo khop cron`.

### Task 11: Scheduler

**Files:** Create `rust/src/flow/scheduler.rs`; Modify `rust/src/flow/sql/flow_v1.sql` (bảng `schedule(id TEXT PK, json TEXT)`), `rust/src/flow/store.rs`, `rust/src/flow/api.rs`, `rust/src/server.rs` (khởi động luồng lịch trong `run`, dừng trong `stop`); Test `rust/tests/flow_scheduler.rs`.

**Interfaces — Produces:**

```rust
// store.rs
pub fn lich_list(conn: &Connection) -> Result<Vec<Value>, String>;
pub fn lich_save(conn: &Connection, lich: &Value) -> Result<String, String>;
pub fn lich_delete(conn: &Connection, id: &str) -> Result<bool, String>;
// scheduler.rs
pub fn den_han(lich: &[Value], nay: NaiveDateTime) -> Vec<String>;          // id các lịch bắn ở phút `nay`
pub fn qua_han_once(lich: &[Value], nay: NaiveDateTime) -> Vec<String>;      // id lịch once đã trôi
pub fn muc_tieu(lich: &Value, wfs: &[Workflow]) -> Vec<(usize, Option<String>)>;  // (chỉ số workflow, id node schedule)
pub struct NhipLich { /* phút đã xử lý gần nhất */ }
impl NhipLich { pub fn nhip(&mut self, app: &Arc<AppState>, nay: NaiveDateTime) -> usize; }  // số run đã bắt đầu
pub fn chay_nen(app: Arc<AppState>, dung: Arc<AtomicBool>);                  // vòng lặp: nhip mỗi 5 giây
```

Đối tượng lịch giữ nguyên dạng JSON của FlowDeck. Các trường engine đọc: `id`, `name`, `enabled`, `mode`, `cron`, `crons[]`, `sequenceCadence`, `sequenceEveryDays`, `sequenceStartDate`, `onceDate`, `onceTime`, `firedAt`, `expired`, `workflowId`.

- `den_han`: lịch `enabled`; mode khác `once` thì khớp bất kỳ chuỗi nào trong `crons` (hoặc `cron`), thêm điều kiện `shouldRunScheduleToday` (`main.cjs:1669`) cho `sequence` + `every-days`. Mode `once`: khớp khi năm-tháng-ngày giờ:phút bằng `onceDate` `onceTime`, chưa `firedAt`, chưa `expired`.
- `nhip`: chỉ xử lý khi phút của `nay` lớn hơn phút đã xử lý; chỉ xét đúng phút của `nay`, không xét các phút đã trôi. Lần gọi đầu tiên sau khi mở app chỉ ghi nhận phút, không bắn.
- Lịch once bắn xong: `enabled=false`, `firedAt=<giờ ISO>`, lưu trước khi gọi `engine::bat_dau`. Lịch once quá mốc hơn 60 giây: `enabled=false`, `expired=true`, log "đã quá hạn — bỏ qua".
- `muc_tieu`: mọi node `schedule` có `config.scheduleId == id`; không có node nào thì dùng `workflowId` cũ. Trigger truyền cho engine: `schedule:<tên lịch>`.
- Chuỗi cron sai: log mức `error` "Lịch không hợp lệ: \<chuỗi>" một lần khi lưu, không bắn.

Route thêm (LOCAL\_DB): `flow_schedule_list` `{}` → `{items}`; `flow_schedule_save` `{schedule}` → `{id}`; `flow_schedule_delete` `{id}` → `{ok}`.

- [ ] Test dùng `HeThongGia::dat_gio`: `ban_dung_mot_lan_moi_phut` (gọi `nhip` 5 lần trong cùng phút → 1 run); `ngu_qua_moc_khong_ban_bu` (nhịp 07:59, rồi nhịp 10:30 với lịch `0 8 * * *` → 0 run); `dong_ho_lui_khong_ban_lai` (nhịp 08:00 bắn, đặt giờ 07:59 rồi 08:00 lại → không bắn lần hai); `once_ban_roi_tat` và `once_qua_han_danh_dau` (đủ 6 điểm test Feature 1 trong `FlowDeck/plan.md`); `nhieu_node_cung_lich`; `sequence_every_days` khớp `cases("shouldRunScheduleToday")`; `mo_app_khong_ban_ngay`.
- [ ] Chạy → FAIL. Cài đặt. Chạy → PASS.
- [ ] Commit: `feat(flow): scheduler, khong chay bu`.

### Task 12: Thông báo và cài đặt

**Files:** Create `rust/src/flow/notify.rs`; Modify `rust/src/flow/sql/flow_v1.sql` (bảng `setting(key TEXT PK, value TEXT)`), `rust/src/flow/store.rs`, `rust/src/flow/engine.rs` (node `notify`), `rust/src/he_thong.rs`, `rust/tests/common/he_thong_gia.rs`; Test `rust/tests/flow_notify.rs`.

**Interfaces — Produces:**

```rust
// he_thong.rs — thêm vào trait HeThong
fn thong_bao(&self, tieu_de: &str, noi_dung: &str);                    // thật: desktop::notify
// store.rs — cờ nội bộ, Task 21 và 22 dùng
pub fn setting_get(conn: &Connection, key: &str) -> Option<String>;
pub fn setting_set(conn: &Connection, key: &str, value: &str) -> Result<(), String>;
// notify.rs
pub fn chay_node(app: &AppState, cfg: &Map<String, Value>, run_id: &str, node_id: &str,
                 log: &mut dyn FnMut(&str, &str)) -> Result<(), String>;   // = runNotify, main.cjs:174, không có email
```

- Hai kênh, bật tắt riêng theo cấu hình node, đúng tên trường và câu log của `runNotify`: toast Windows (`he.thong_bao`) và banner trong app (đẩy sự kiện `notify_inapp`).
- Kênh email bị loại bỏ hẳn: không port `sendEmail`, không có cấu hình SMTP, không có route `flow_settings_*`, không thêm thư viện TLS.
- Node cũ đang bật kênh email: ghi một dòng log mức `err` "Kênh email đã bị loại bỏ.", các kênh khác vẫn chạy, node không bị tính là lỗi.

Không thêm route nào ở task này.

- [ ] Test với `HeThongGia` ghi lại lời gọi: `hai_kenh_doc_lap` (tắt toast thì `thong_bao` không được gọi, banner vẫn có sự kiện `notify_inapp`); `noi_dung_co_noi_suy` (`{{prev}}` trong tiêu đề); `node_bat_email_ghi_canh_bao_khong_loi` (run kết thúc `success`, log có câu loại bỏ); `setting_ghi_roi_doc_lai`.
- [ ] Chạy → FAIL. Cài đặt. Chạy → PASS. `./kiem-windows.sh` → OK.
- [ ] Commit: `feat(flow): thong bao toast va banner`.

### Task 13: Nhập dữ liệu FlowDeck cũ

**Files:** Create `rust/src/flow/nhap.rs`; Modify `rust/src/main.rs` (lệnh con `nhap-flowdeck`); Test `rust/tests/flow_nhap.rs`, fixture `rust/tests/fixtures/flow/userdata/` (2 workflow, `schedules.json`, 3 file history, `settings.json`, 1 workflow có node `macro`, 1 file JSON hỏng).

**Interfaces — Produces:**

```rust
pub struct KetQuaNhap { pub workflow: usize, pub lich: usize, pub run: usize, pub bo_qua: Vec<String>, pub can_sua: Vec<String> }
pub fn nhap(conn: &Connection, thu_muc: &Path, he: &dyn HeThong) -> Result<KetQuaNhap, String>;
```

- CLI: `ProductPlanner.exe nhap-flowdeck [<thư mục>]`, mặc định `%APPDATA%\FlowDeck\data`. Từ chối chạy với mã thoát 1 nếu `desktop::probe` thấy app đang mở ("Thoát hẳn app rồi chạy lại."). Mã thoát 0 khi xong, 2 khi lỗi.
- Một transaction cho cả lần nhập. Id đã có trong `flow.db`: không ghi đè, thêm vào `bo_qua`.
- Node condition dạng `expression`: thay bằng kết quả `migrate_expression` nếu có. Workflow có node `codex` / `macro` hoặc biểu thức không migrate được: vẫn nhập, tên vào `can_sua`.
- File JSON hỏng: bỏ qua file đó, tên file vào `bo_qua`, không hủy cả lần nhập.
- Không nhập `settings.json` (chỉ chứa cấu hình SMTP) và dữ liệu macro. Không ghi, không xóa gì trong thư mục nguồn.
- In ra: số đã nhập, danh sách `bo_qua`, danh sách `can_sua`.

* [ ] Test: `nhap_du_so_luong` (2 workflow + 1 workflow macro = 3, lịch, 3 run kèm log); `nhap_hai_lan_khong_nhan_doi` (lần hai `workflow == 0`, `bo_qua.len() == 3`); `file_hong_bi_bo_qua_khong_panic`; `workflow_macro_vao_can_sua`; `thu_muc_nguon_khong_doi` (so mã băm mọi file trước và sau); `thu_muc_khong_ton_tai_tra_loi`.
* [ ] Chạy → FAIL. Cài đặt. Chạy → PASS. Thêm case vào `rust/tests/cli.rs` cho mã thoát.
* [ ] Commit: `feat(flow): lenh nhap-flowdeck`.

### Task 14: Tự khởi động, `--hidden`, khay, hộp thoại

**Files:** Modify `rust/src/he_thong.rs`, `rust/src/main.rs`, `rust/src/desktop/mod.rs`, `rust/src/desktop/win.rs`, `rust/src/desktop/tray.rs`, `rust/src/flow/api.rs`, `rust/Cargo.toml`, `rust/tests/common/he_thong_gia.rs`; Test `rust/tests/flow_he_thong.rs`, thêm case vào `rust/tests/tray.rs`, `rust/tests/desktop.rs`.

**Interfaces — Produces** (thêm vào trait `HeThong`):

```rust
fn tu_khoi_dong(&self) -> bool;
fn dat_tu_khoi_dong(&self, bat: bool) -> Result<(), String>;
fn chon_tep(&self, loc: &[(String, Vec<String>)]) -> Option<PathBuf>;   // (tên nhóm, đuôi file)
fn chon_thu_muc(&self) -> Option<PathBuf>;
```

- Tự khởi động: giá trị `ProductPlanner` trong `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`, dữ liệu `"<đường dẫn exe>" --hidden`. Thêm feature `Win32_System_Registry` cho `windows-sys`. Khi đang bật mà đường dẫn exe đã đổi: sửa lại lúc mở app.
- `--hidden`: cửa sổ tạo ở trạng thái ẩn, chỉ có khay. Không dựng được khay thì mở cửa sổ bình thường.
- Hộp thoại: crate `rfd` (chỉ trong `[target.'cfg(windows)'.dependencies]`, `default-features = false`).
- Khay: thêm một dòng trạng thái không bấm được (`FlowDeck: rảnh` / `FlowDeck: đang chạy <tên workflow>`) và mục tích `Tự khởi động cùng Windows`, đặt trên mục `Thoát hẳn`.

Route thêm (LOCAL\_ONLY): `flow_autostart_get` → `{enabled}`; `flow_autostart_set` `{enabled}` → `{enabled}`; `flow_pick_file` `{filters}` → `{path}` hoặc `{path:null}`; `flow_pick_folder` → `{path}`; `flow_system_info` → `{platform, version, ahk}`.

- [ ] Test với `HeThongGia`: `autostart_set_roi_get`; `pick_file_huy_tra_null`. Test khay: `menu_co_dong_trang_thai_flowdeck`, `dong_trang_thai_doi_khi_co_run`. Test desktop: `hidden_khong_hien_cua_so`, `hidden_khong_co_khay_thi_hien`.
- [ ] Chạy → FAIL. Cài đặt. `cargo test` → PASS. `./kiem-windows.sh` → OK.
- [ ] Trên Windows: bật tự khởi động, đăng xuất rồi đăng nhập, thấy icon khay và không có cửa sổ; tạo lịch 2 phút tới, thấy workflow chạy và dòng khay đổi; mở hộp chọn file qua route.
- [ ] Commit: `feat: tu khoi dong, --hidden, trang thai khay, hop thoai chon file`. Merge `flow-p2`.

**Cổng P2:** 6 điểm test Feature 1 của `plan.md` đạt; nhập dữ liệu FlowDeck thật, số workflow trong `flow.db` bằng số file trong `workflows/`; không lịch nào bắn bù sau khi máy ngủ.

## P3 — Giao diện FlowDeck

Cuối P3, bấm chữ Product Planner ở góc trái trên, chọn FlowDeck, dùng được mọi tính năng FlowDeck 1.0 trừ macro và codex. Nhánh `flow-p3`.

```
frontend-flowdeck/
  package.json  vite.config.ts  tsconfig.json  index.html
  src/
    main.tsx  App.tsx  theme.ts
    services/  api.ts  types.ts  trangThai.ts
    lib/       conditionMigrate.ts  conditionOps.ts  executionOrder.ts  resourceGroups.ts  weekdayFilter.ts
    nodes/     nodeTypes.ts  CustomNode.tsx  templates.ts
    components/ AppSwitch.tsx  Palette.tsx  Inspector.tsx  LogConsole.tsx  Modals.tsx  WorkflowManager.tsx
                TemplatesModal.tsx  HistoryModal.tsx  InAppToasts.tsx  ScheduleManager.tsx
    styles/global.css
    test/
```

### Task 15: Khung dự án và phục vụ `/flowdeck/`

**Files:** Create `frontend-flowdeck/{package.json, vite.config.ts, tsconfig.json, index.html, src/main.tsx, src/App.tsx}`; Modify `rust/src/paths.rs` (thêm `pub web_flowdeck: PathBuf` = `<gốc>/web-flowdeck`), `rust/src/server.rs:310` (`phuc_vu_get`), `README.md`; Test thêm case vào `rust/tests/server.rs`, `rust/tests/paths.rs`.

- `package.json`: `react` và `react-dom` `^18.3.1`, `reactflow` `^11.11.4`; devDependencies cùng phiên bản với `frontend/package.json` (vite 7, typescript 5.9, vitest 3, testing-library), trừ `@types/react*` dùng bản 18. Script giống `frontend/`.
- `vite.config.ts`: `base: './'`, `build.outDir: '../web-flowdeck'`, `emptyOutDir: true`, dev port `5198`, proxy `/api` → `http://127.0.0.1:8760`.
- `tsconfig.json`: `strict: true`, `noUncheckedIndexedAccess: true`.
- `web-flowdeck/` được commit như `web/`.
- `phuc_vu_get`: đường dẫn `/flowdeck` → chuyển hướng 301 tới `/flowdeck/`. Đường dẫn bắt đầu bằng `/flowdeck/`: nếu không tại máy thì 403 với câu `CHI_TAI_MAY`; tại máy thì phục vụ từ `paths.web_flowdeck` với đúng các luật đang áp cho `web/` (chặn thoát thư mục theo thành phần đường dẫn, SPA fallback, cache `assets/`, nhúng setting vào `index.html`).
- "Tại máy" cho GET (hàm mới `tai_may_get`): `Host` là `127.0.0.1:<port>` hoặc `localhost:<port>`, và không có header nào trong `tailscale-user-login`, `x-forwarded-for`, `x-forwarded-host`, `x-forwarded-proto`.

* [ ] Test Rust: `flowdeck_tai_may_200`; `flowdeck_qua_tailscale_403` (có `Tailscale-User-Login`); `flowdeck_host_ts_net_403`; `flowdeck_khong_thoat_thu_muc` (`/flowdeck/../data/flow.db` → 404); `flowdeck_thieu_gach_chuyen_huong`; `flowdeck_asset_sai_ten_404`; `web_goc_khong_doi` (các test `/` hiện có vẫn xanh).
* [ ] Chạy → FAIL. Cài đặt. Chạy → PASS.
* [ ] `cd frontend-flowdeck && npm install && npm run build`; mở `http://127.0.0.1:8760/flowdeck/` thấy trang trống có chữ FlowDeck.
* [ ] Cập nhật README: bảng công nghệ, cấu trúc thư mục, mục Phát triển (lệnh build frontend thứ hai).
* [ ] Commit: `feat(flowdeck): khung frontend va phuc vu /flowdeck/`.

### Task 16: Client API và thư viện thuần

**Files:** Create `frontend-flowdeck/src/services/{api.ts, types.ts}`, `src/lib/*.ts` (5 file), `src/test/{api.test.ts, weekdayFilter.test.ts, conditionMigrate.test.ts, executionOrder.test.ts}`.

**Interfaces — Produces:**

```ts
// types.ts
export interface FlowNode { id: string; position: {x: number; y: number}; data: { type: string; label: string; config: Record<string, unknown> } }
export interface FlowEdge { id: string; source: string; target: string; sourceHandle?: string | null; data?: { order?: number } }
export interface Workflow { id?: string; name: string; nodes: FlowNode[]; edges: FlowEdge[]; active?: boolean }
export interface LogLine { runId?: string; nodeId?: string; level: 'info' | 'out' | 'err' | 'error'; message: string; time?: string }
export interface RunSummary { runId: string; workflowId: string; workflowName: string; trigger: string; status: 'success' | 'error' | 'stopped'; startedAt: string; finishedAt: string | null }
export type Schedule = Record<string, unknown> & { id?: string; name: string; enabled: boolean; mode: string }
// api.ts
export class ApiError extends Error { status: number }
export const flow: { /* cùng tên hàm với window.flowdeck trong electron/preload.cjs, trừ nhóm macro */ }
export interface Handlers { onLog?(l: LogLine): void; onStatus?(s: {runId: string; nodeId: string; status: string}): void;
  onDone?(d: {runId: string; status: string}): void; onHistoryNew?(): void; onInAppNotify?(n: {title: string; message: string}): void }
export function subscribe(h: Handlers): () => void
export const POLL_CHAY_MS = 400, POLL_NGHI_MS = 2000
```

- `flow.*` giữ tên hàm của `preload.cjs` (`listWorkflows`, `saveWorkflow`, `runWorkflow`, `stopWorkflow`, `listSchedules`, `pickFile`, `getAutoStart`…) để việc port component là thay `window.flowdeck.` bằng `flow.`.
- `subscribe`: một vòng poll dùng chung cho mọi người đăng ký; gọi `flow_poll` với `since` = `next` lần trước; khoảng cách `POLL_CHAY_MS` khi `running` khác rỗng, ngược lại `POLL_NGHI_MS`. Lần poll đầu dùng `since = 0` để lấy lại log của run đang chạy sau khi chuyển giao diện.
- 5 file `lib/`: chuyển từ `FlowDeck/src/lib/*.js`, thêm kiểu, không đổi hành vi.

* [ ] Chuyển `FlowDeck/tests/weekdayFilter.test.mjs` và `conditionMigrate.test.mjs` sang vitest, giữ nguyên tên và assert. Thêm `api.test.ts`: `poll_goi_dung_handler_theo_loai`, `since_tang_theo_next`, `doi_nhip_khi_co_run`, `loi_mang_khong_dung_vong_poll`, `huy_dang_ky_cuoi_thi_dung_poll`.
* [ ] `npm test` → FAIL. Cài đặt. `npm test` → PASS. `npx tsc -b` không lỗi.
* [ ] Commit: `feat(flowdeck): client API va lib TypeScript`.

### Task 17: Canvas và các bảng

**Files:** Create `frontend-flowdeck/src/{App.tsx, theme.ts}`, `src/nodes/*`, `src/components/*` (trừ `AppSwitch.tsx`), `src/styles/global.css`, `src/test/{app.test.tsx, nodes.test.ts, schedule.test.tsx}`; Modify `rust/src/flow/api.rs` (2 route), `rust/tests/flow_api.rs`.

**Interfaces — Consumes:** `flow`, `subscribe`, kiểu (Task 16).

Nguồn → đích, mỗi file một lần chuyển:

| Nguồn `FlowDeck/src/` | Đích | Thay đổi ngoài việc thêm kiểu |
| --- | --- | --- |
| `nodes/nodeTypes.js` | `nodes/nodeTypes.ts` | Bỏ định nghĩa `codex`, `macro`; bỏ trường email của node `notify`; thêm `KIND_BO = ['codex','macro']` |
| `nodes/CustomNode.jsx` | `nodes/CustomNode.tsx` | Kind trong `KIND_BO` hoặc không có định nghĩa: viền đỏ, dòng "Không còn hỗ trợ", chỉ còn nút Xóa |
| `nodes/templates.js` | `nodes/templates.ts` | Bỏ mẫu có node `codex` hoặc `macro`; bỏ kênh email trong các mẫu |
| `App.jsx` | `App.tsx` | Bỏ mọi thứ macro và nút Cài đặt (SMTP); nhập/xuất dùng route mới; gọi `khoiPhuc()` / `luuTrangThai()` của Task 18 |
| `components/Inspector.jsx` | `components/Inspector.tsx` | Bỏ form `codex`, `macro`; node `notify` chỉ còn hai ô tích Toast và Banner |
| `components/Palette.jsx` | `components/Palette.tsx` | Bỏ nút Ghi macro |
| `components/ScheduleManager.jsx` | `components/ScheduleManager.tsx` | Ô Tự khởi động gọi `flow.getAutoStart` / `setAutoStart` |
| `LogConsole`, `Modals`, `WorkflowManager`, `TemplatesModal`, `HistoryModal`, `InAppToasts` | cùng tên `.tsx` | Không |
| `styles/global.css`, `theme.js` | cùng tên | Bỏ CSS của macro và của bảng Cài đặt |
| `components/RecordMacroDialog.jsx`, `StepEditorModal.jsx`, `SettingsModal.jsx` | — | Không port |

Route thêm (LOCAL\_DB), thay hộp thoại lưu/mở của Electron:

- `flow_wf_export` `{id}` → `{file}`: ghi `outputs/flowdeck_<tên không dấu>_<YYMMDD>.json`, trùng tên thì thêm `-2`, `-3` như các file xuất khác; giao diện mở bằng route `open_export` sẵn có. Nội dung đúng định dạng file xuất của FlowDeck 1.0.
- `flow_wf_import` `{path}` → `{id}`: `path` lấy từ `flow_pick_file`; luôn sinh id mới; JSON hỏng hoặc không phải workflow → `{error}` (mã 400).

* [ ] Test Rust: `xuat_roi_nhap_lai_giong_nhau`; `nhap_file_hong_400`; `nhap_file_flowdeck_1_0` (dùng một file xuất thật làm fixture).
* [ ] Test vitest (máy chủ giả theo kiểu `frontend/src/test/server.ts`): `palette_khong_co_codex_macro`; `node_khong_ho_tro_hien_canh_bao`; `bam_chay_doi_thanh_dung_roi_ve_lai` (poll trả `done`); `node_sang_theo_status`; `tu_luu_sau_khi_doi` (fake timer, đúng 1 lần `flow_wf_save`); `ctrl_z_hoan_tac_them_node`; `lich_once_luu_onceDate_onceTime`; `lich_tuan_sinh_cron_dung` (so với `dayKindToCron`); `lich_su_mo_xem_log`.
* [ ] `npm test` → FAIL. Chuyển từng file theo bảng, chạy test sau mỗi file. `npm test` → PASS, `npx tsc -b` không lỗi, không còn chuỗi `window.flowdeck` hay `macro` trong `src/` (`grep -ri`).
* [ ] `npm run build`, mở app thật, đi hết checklist tay: kéo thả node, nối, cấu hình, chọn file script, Chạy, Dừng, chạy riêng một node, If/Else, Delay, Thông báo 2 kênh (toast, banner), Lịch 7 mode, Lịch sử, Mẫu, nhân bản, đổi tên, xóa, xuất, nhập, Ctrl+Z / Ctrl+Y, đổi thứ tự nhánh, số `#n` thứ tự chạy.
* [ ] Commit theo từng nhóm file: `feat(flowdeck): nodes`, `feat(flowdeck): canvas va bang`, `feat(flowdeck): lich`.

### Task 18: Dropdown chuyển đổi, lưu và khôi phục trạng thái

**Files:**

- Create: `frontend/src/components/AppSwitch.tsx` + `appswitch.css`, `frontend/src/services/trangThai.ts`, `frontend/src/test/chuyen-app.test.tsx`
- Create: `frontend-flowdeck/src/components/AppSwitch.tsx`, `frontend-flowdeck/src/services/trangThai.ts`, `frontend-flowdeck/src/test/chuyen-app.test.tsx`
- Modify: `frontend/src/app/AppShell.tsx:50-55` (chữ Product Planner thành nút mở dropdown), `frontend/src/app/store.tsx`, các khung BOM / Đặt hàng / P&L / Tra nhiều mã (đọc và ghi nội dung đã dán), `rust/src/ui_settings.rs:32`, `rust/src/main.rs` (URL mở đầu), `rust/tests/ui_settings.rs`, `rust/tests/desktop.rs`

**Interfaces — Produces** (mỗi frontend một bản, không dùng chung mã):

```ts
// AppSwitch.tsx
export function AppSwitch(props: { hienTai: 'planner' | 'flowdeck'; truocKhiDi: () => void }): JSX.Element | null
// trangThai.ts
export const KHOA = 'pp.trangThai.v1'        // FlowDeck: 'fd.trangThai.v1'
export function luuTrangThai(t: TrangThai): void     // ghi sessionStorage, bọc try/catch
export function docTrangThai(): TrangThai | null     // sai phiên bản hoặc JSON hỏng → null
export function laTaiMay(): boolean                  // hostname là 127.0.0.1 hoặc localhost
```

```ts
// ProductPlanner
interface TrangThai { v: 1; khung: string; bung: boolean; tuKhoa: string; loc: Record<string, string>; cuon: Record<string, number>;
  cardSku: string | null; traNhieuMa: string; bom: string; datHang: string; pl: string }
// FlowDeck
interface TrangThai { v: 1; workflowId: string | null; viewport: { x: number; y: number; zoom: number };
  nodeChon: string | null; bang: 'inspector' | 'log' | 'lich' | 'lichSu' | null }
```

- `AppSwitch` trả `null` khi `laTaiMay()` sai. Hai mục: Product Planner, FlowDeck; mục hiện tại có dấu tích. `Esc` và bấm ra ngoài thì đóng. Điều khiển được bằng phím (`Enter`, mũi tên, `aria-haspopup="menu"`).
- Chọn mục kia: gọi `truocKhiDi()` (lưu trạng thái), `POST /api/ui_settings_set` với `ui.app`, rồi `location.assign('/flowdeck/')` hoặc `location.assign('/')`. Gọi API lỗi vẫn điều hướng.
- FlowDeck: workflow có thay đổi chưa lưu thì `truocKhiDi` chờ lần tự lưu xong rồi mới đi.
- Khôi phục chạy một lần lúc trang tải, trước lần render đầu của khung liên quan. `workflowId` hoặc `cardSku` không còn tồn tại: bỏ qua trường đó, giữ các trường khác.
- Rust: thêm `"ui.app"` vào `FRONTEND_KEYS`, giá trị hợp lệ `"planner"` | `"flowdeck"`. Lúc mở cửa sổ: `ui.app == "flowdeck"` thì URL đầu là `/flowdeck/`.

* [ ] Test vitest ProductPlanner: `dropdown_an_khi_tu_xa`; `chon_flowdeck_luu_roi_dieu_huong` (giả `location.assign`); `khoi_phuc_tu_khoa_bo_loc_khung`; `khoi_phuc_noi_dung_dan_bom`; `json_hong_khong_vo_app`; `card_sku_da_mat_bo_qua`; `phim_esc_dong_menu`. Các test hiện có (`app.test.tsx`, `dien-thoai.test.tsx`) vẫn xanh.
* [ ] Test vitest FlowDeck: `khoi_phuc_workflow_viewport_node_chon`; `workflow_da_xoa_mo_man_trong`; `doi_tu_luu_xong_moi_di`.
* [ ] Test Rust: `ui_app_chi_nhan_hai_gia_tri`; `mo_dau_o_flowdeck_khi_ui_app_flowdeck`.
* [ ] Chạy → FAIL. Cài đặt. `npm test` ở cả hai frontend và `cargo test` → PASS.
* [ ] Build cả hai frontend + exe. Kiểm tay: gõ từ khóa, lọc, mở card → sang FlowDeck → kéo canvas, chọn node → quay lại: cả hai bên đúng chỗ cũ. Chạy workflow 30 giây, sang Product Planner rồi quay lại: log liền mạch, không chạy lại. So RAM của `msedgewebview2.exe` trước và sau khi chuyển 10 lần: không tăng dần.
* [ ] Commit: `feat: dropdown chuyen Product Planner / FlowDeck, luu va khoi phuc trang thai`. Merge `flow-p3`.

**Cổng P3:** checklist tay của Task 17 đạt hết; chuyển qua lại không làm đứt workflow đang chạy và khôi phục đủ các trường trong `TrangThai`; từ xa không thấy dropdown và `/flowdeck/` trả 403.

## P4 — Node Claude, node nghiệp vụ, cắt chuyển

Cuối P4, workflow gọi được Claude và nghiệp vụ ProductPlanner, clone chạy theo lịch của app, FlowDeck Electron và tác vụ Task Scheduler được gỡ. Nhánh `flow-p4`.

### Task 19: Node nghiệp vụ `pp_*`

**Files:** Create `rust/src/flow/pp.rs`; Modify `rust/src/flow/engine.rs`, `frontend-flowdeck/src/nodes/nodeTypes.ts`, `frontend-flowdeck/src/components/{Inspector.tsx, Palette.tsx}`; Test `rust/tests/flow_pp.rs`, `frontend-flowdeck/src/test/pp.test.tsx`.

**Interfaces — Produces:**

```rust
pub const KIND_PP: [&str; 6] = ["pp_clone", "pp_xuat", "pp_bom", "pp_dat_hang", "pp_viec", "pp_tra"];
pub fn chay(app: &AppState, kind: &str, cfg: &Map<String, Value>, huy: &AtomicBool,
            log: &mut dyn FnMut(&str, &str)) -> Result<String, String>;   // Ok = output của node
```

Mỗi node gọi route sẵn có qua `app.goi(<route>, &payload)`; mã khác 200 thì `Err(<câu error của route>)`. Payload dựng theo đúng tham số mà hàm `do_<route>` trong `rust/src/api.rs` đọc.

| Node | Route | Cấu hình trong Inspector | Output |
| --- | --- | --- | --- |
| `pp_clone` Clone Master Data | `clone_now` | `force` (ô tích) | Dòng 1: `xong` / `khong_doi` / `can_xem_lai` / `loi`; dòng 2: JSON kết quả |
| `pp_xuat` Xuất kết quả tra cứu | `export` | từ khóa, 6 ô lọc, cột xuất | Đường dẫn file `.xlsx` |
| `pp_bom` Bốc BOM | `bom_start`, rồi `bom_status` mỗi 1 giây tới khi xong | file BOM, dùng Claude, model, effort | Dòng 1: đường dẫn `BOM_*.xlsx`; dòng 2: số dòng chưa chắc |
| `pp_dat_hang` Tạo phiếu Đặt hàng | `dat_hang_review`, rồi `dat_hang_xuat` | danh sách Model · SL, người đề nghị | Đường dẫn phiếu, mỗi file một dòng |
| `pp_viec` Tạo Việc | `todo_save` | tiêu đề, ưu tiên, hạn chót, mã gắn kèm | Id việc |
| `pp_tra` Đọc tồn kho / giá | `lookup_many` | danh sách mã, mỗi dòng một mã | JSON kết quả |

- `pp_clone` dòng 1 ánh xạ từ kết quả `clone::run` theo đúng cách `clone_daily::chay_theo_lich` (`clone_daily.rs:43`) đang ánh xạ ra mã thoát.
- `pp_bom`: `huy` bật thì gọi `bom_cancel` rồi trả `Err`. BOM đang bận (người dùng đang bốc tay) thì trả `Err` với câu của route, không chờ.
- Engine coi `KIND_PP` là node chạy được: có `retries`, `retryDelay`, `stopOnError`, output vào `{{prev}}`.
- Giao diện: nhóm mới "Product Planner" trong Palette với 6 node; Inspector có form theo cột "Cấu hình".

* [ ] Test Rust (DB mẫu từ `tests/fixtures/master_mau.xlsx`): `pp_clone_xong_dong_dau_la_xong`; `pp_clone_lan_hai_khong_doi`; `pp_clone_cho_khoa_db_khong_loi` (dùng `AppState::dat_cham("search", 500ms)` cho một request giữ khóa, node vẫn xong, không có chuỗi `locked`); `pp_viec_tao_viec_doc_lai_duoc`; `pp_tra_giu_thu_tu_ma`; `pp_xuat_tra_duong_dan_ton_tai`; `pp_bom_huy_goi_bom_cancel`; `route_loi_thanh_node_loi` (`pp_viec` thiếu tiêu đề).
* [ ] Test vitest: `palette_co_nhom_product_planner`, `inspector_pp_clone_co_o_force`.
* [ ] Chạy → FAIL. Cài đặt. Chạy → PASS.
* [ ] Commit: `feat(flow): node nghiep vu pp_*`.

### Task 20: Node Claude

**Files:** Modify `rust/src/flow/lenh.rs`, `rust/src/flow/engine.rs`, `frontend-flowdeck/src/components/Inspector.tsx`; Test thêm vào `rust/tests/flow_lenh.rs`, `rust/tests/flow_engine.rs`.

**Interfaces — Consumes:** `bom::claude::tim_claude(he) -> Option<Vec<String>>`, route `bom_check` (có sẵn); `ChayOpt.bo_env`, `ChayOpt.qua_shell` (Task 6).

- `lenh_cho_node("claude", …)` port từ `main.cjs:814–848`: tham số `-p --output-format <text|json>`, mức quyền `read-only` → `--permission-mode default --disallowedTools "Write Edit MultiEdit NotebookEdit"`, `bypass` → `--permission-mode bypassPermissions`, mặc định `--permission-mode acceptEdits`; rồi `--model`, `--allowedTools`, `--add-dir` nếu có; prompt là tham số cuối.
- Prompt rỗng: `Err("Chưa nhập prompt cho Claude Code.")`.
- `claudePath` rỗng: dùng `tim_claude`; không thấy thì `Err` với câu hướng dẫn cài của khung BOM.
- `forceSubscription != false`: `opt.bo_env = ["ANTHROPIC_API_KEY"]`. Trên Windows và lệnh không kết thúc bằng `.exe`: `opt.qua_shell = true`.
- Inspector: nút **Kiểm tra** gọi `bom_check`, hiện cùng thông báo với khung BOM.

* [ ] Test: `cases("buildCommandForNode")` giờ assert cả các case `claude`; `claude_go_api_key` (golden engine: lệnh đã gọi có `bo_env == ["ANTHROPIC_API_KEY"]`); `claude_khong_go_khi_tat_force`; `claude_prompt_rong_loi`; `node_python_khong_bi_go_env`; `claude_dung_giet_tien_trinh`; `claude_output_vao_prev`.
* [ ] Chạy → FAIL. Cài đặt. Chạy → PASS.
* [ ] Trên Windows với Claude Code thật: 8 điểm test Feature 2 trong `FlowDeck/plan.md`.
* [ ] Commit: `feat(flow): node Claude`.

### Task 21: Trigger theo sự kiện

**Files:** Create `rust/src/flow/su_kien.rs`; Modify `rust/src/flow/engine.rs` (`YeuCau` thêm `pub prev_dau: String`), `rust/src/api.rs` (`do_clone_now` gọi `phat` sau khi có kết quả), `rust/src/flow/scheduler.rs` (`nhip` gọi `kiem_viec`), `frontend-flowdeck/src/components/Inspector.tsx` (node `start`); Test `rust/tests/flow_su_kien.rs`.

**Interfaces — Produces:**

```rust
pub const SU_KIEN: [&str; 4] = ["clone_thay_doi", "clone_can_xem", "clone_loi", "viec_den_han"];
pub fn phat(app: &Arc<AppState>, ten: &str, du_lieu: &Value) -> usize;        // số run đã bắt đầu
pub fn kiem_viec(app: &Arc<AppState>, nay: NaiveDateTime) -> usize;          // phát viec_den_han tối đa 1 lần mỗi ngày
```

- `phat`: với mỗi workflow có `active = 1` và có node `start` với `config.onEvent == ten`, gọi `engine::bat_dau` từ node đó, trigger `event:<ten>`, `prev_dau` = `du_lieu` dạng JSON một dòng.
- Chống lặp: clone chạy bên trong một run có trigger bắt đầu bằng `event:` thì không phát sự kiện.
- `clone_thay_doi`: clone xong và có model thêm, xóa hoặc đổi giá trị ở cột theo dõi. `clone_can_xem`, `clone_loi`: theo trạng thái tương ứng. "Không đổi" không phát gì.
- `kiem_viec`: lần nhịp đầu tiên của mỗi ngày từ 08:00 trở đi; gọi route `todo_summary`; có việc Quá hạn hoặc Đến hạn thì phát `viec_den_han` kèm số lượng. Ngày đã phát lưu trong `flow.setting` khóa `viec_den_han_ngay`.
- Inspector node `start`: ô chọn "Chạy khi" — Bấm tay (mặc định) / Clone có thay đổi / Clone cần xem lại / Clone lỗi / Có việc đến hạn. Chọn sự kiện mà workflow chưa bật "chạy nền" thì hiện nhắc bật.

* [ ] Test: `clone_co_thay_doi_ban_workflow_nghe`; `clone_khong_doi_khong_ban`; `workflow_khong_active_khong_ban`; `prev_la_json_su_kien`; `clone_trong_run_su_kien_khong_ban_lai` (workflow nghe `clone_thay_doi` chứa `pp_clone` chỉ chạy 1 lần); `viec_den_han_mot_lan_moi_ngay`; `truoc_8h_khong_ban`.
* [ ] Chạy → FAIL. Cài đặt. Chạy → PASS.
* [ ] Commit: `feat(flow): trigger theo su kien`.

### Task 22: Lịch clone trong app

**Files:** Modify `rust/src/flow/store.rs` (`attach` gọi `tao_mac_dinh`), `README.md`; Test thêm vào `rust/tests/flow_store.rs`, `rust/tests/flow_scheduler.rs`.

**Interfaces — Produces:** `pub fn tao_mac_dinh(conn: &Connection, gio: &str) -> Result<bool, String>;` — `true` nếu vừa tạo.

- Tạo đúng một lần (đánh dấu bằng `flow.setting` khóa `da_tao_clone_dinh_ky`), kể cả khi người dùng đã xóa workflow đó:
  - Lịch: `name = "Clone 8h–16h"`, `mode = "cron"`, `cron = "0 8-16/2 * * *"`, `enabled = true`.
  - Workflow `"Clone định kỳ"`, `active = 1`: node `schedule` (trỏ lịch trên) → `pp_clone` (`stopOnError: false`) → `condition` (A = `{{prev}}`, op khớp regex, B = `^(can_xem_lai|loi)$`) → nhánh TRUE: `notify` (toast + banner, tiêu đề "Clone cần xem lại").
- README: bỏ đoạn `schtasks /Create`; ghi clone tự động chạy bằng workflow "Clone định kỳ", chỉ khi app đang bật, không chạy bù; hướng dẫn bật Tự khởi động cùng Windows; lệnh `ProductPlanner.exe clone` vẫn còn để chạy tay; thêm mục FlowDeck và dòng `flow.db` (không dựng lại được) vào bảng sao lưu; thêm lệnh `nhap-flowdeck`.

* [ ] Test: `tao_mac_dinh_mot_lan`; `xoa_roi_khong_tao_lai`; `lich_clone_ban_luc_8_10_12_14_16` (đặt giờ giả qua từng mốc, đúng 5 run trong ngày); `clone_can_xem_lai_ra_thong_bao` (fixture `master_mau_sua.xlsx` đổi tên cột `Model`).
* [ ] Chạy → FAIL. Cài đặt. Chạy → PASS.
* [ ] Commit: `feat(flow): lich clone trong app, cap nhat README`. Merge `flow-p4`.

### Task 23: Cắt chuyển (làm tay, cùng người dùng)

Không chạy cùng một workflow ở cả hai app: script có tác dụng phụ (gửi mail, ghi file) sẽ chạy hai lần. Chuyển từng workflow một.

- [ ] Sao lưu: thoát hẳn ProductPlanner, copy `data/`; copy `%APPDATA%\FlowDeck\data`.
- [ ] `.\build.bat`; ghi dung lượng `ProductPlanner.exe`, phải dưới 16,4 MB.
- [ ] `ProductPlanner.exe nhap-flowdeck`; đọc danh sách `can_sua`, mở từng workflow trong FlowDeck mới để thay node codex / macro hoặc xóa.
- [ ] Tắt (`enabled = false`) mọi lịch vừa nhập trong FlowDeck mới. Với từng workflow: tắt lịch bên FlowDeck cũ, bật bên mới, theo dõi 2 lần chạy, so log trong Lịch sử hai bên.
- [ ] Bật Tự khởi động cùng Windows trong FlowDeck mới. Gỡ lịch clone cũ: `schtasks /Delete /TN "ProductPlanner Clone" /F`. Kiểm khung Lịch sử của Product Planner có lần clone từ workflow ở mốc kế tiếp.
- [ ] Dùng 1 tuần. Mỗi ngày xem Lịch sử FlowDeck: không run `error` ngoài dự kiến, không lịch nào bị bỏ.
- [ ] Sau 1 tuần ổn: tắt tự khởi động FlowDeck cũ (tab Lịch), Thoát hẳn, gỡ cài đặt. Chuyển thư mục `FlowDeck/` vào `Product Agentic/to_delete/` (không xóa). Giữ `%APPDATA%\FlowDeck` thêm 1 tháng.

**Nghiệm thu cuối** (từ spec):

- [ ] Một exe, một icon khay; exe tăng dưới 5 MB.
- [ ] Dropdown chuyển được hai chiều, khôi phục đúng trạng thái đã lưu.
- [ ] Workflow xuất từ FlowDeck 1.0 nhập và chạy đúng (trừ node codex, macro).
- [ ] Clone chạy theo lịch của app; tác vụ "ProductPlanner Clone" đã gỡ.
- [ ] `/flowdeck/` và mọi route `flow_*` trả 403 qua Tailscale.
- [ ] `productplanner.db`, `todo.db`, `bom.db`, `dat_hang.db` không bị đụng trong lúc nhập (so mã băm trước và sau `nhap-flowdeck`).

## Rollback và điểm cần xác nhận

**Rollback.** Mọi phase lùi được bằng cách build lại exe từ `main` trước khi merge phase đó.

- `flow.db` là file riêng; exe cũ không đọc nó, bốn DB còn lại không đổi schema.
- Trước khi lùi về exe cũ: chọn Product Planner trong dropdown (để `ui.app = planner`) và tắt Tự khởi động cùng Windows (gỡ giá trị Run).
- Dữ liệu FlowDeck cũ không bị sửa ở bước nào; mở lại FlowDeck Electron là dùng tiếp được cho tới khi gỡ ở Task 23.
- Tạo lại lịch clone cũ: `schtasks /Create /TN "ProductPlanner Clone" /TR "\"C:\Users\user\Desktop\Product Agentic\productplanner\ProductPlanner.exe\" clone" /SC DAILY /ST 08:00 /RI 120 /DU 08:01 /F`.

**Cần xác nhận trước khi bắt đầu**

- [ ] Giao diện FlowDeck giữ React 18 + reactflow 11 như bản cũ, trong khi Product Planner dùng React 19. Hai bộ build riêng nên không xung đột; nâng reactflow lên bản 12 là việc riêng sau này.
- [ ] Trigger sự kiện chỉ áp cho workflow đã bật "chạy nền".
- [ ] Đường dẫn dữ liệu FlowDeck trên máy là `%APPDATA%\FlowDeck\data` (suy từ `productName`; chưa mở thư mục kiểm chứng).

**Đã chốt (13/11/2026):** bỏ hẳn kênh email; cắt chuyển từng workflow một, không chạy song song; `assets/icon.png` đã khôi phục; 5 chỗ khác bản spec đầu đã duyệt và spec đã sửa.

## Kết quả kiểm chứng và cắt chuyển (17–18/11/2026)

*Gộp từ `docs/flowdeck-verification.md` và `docs/flowdeck-cutover.md` ngày 15/12/2026 (hai file đã bỏ).*

**Kiểm chứng tự động trước cắt chuyển (17/11, nhánh `flow-p1`).**

| Kiểm tra | Kết quả |
|---|---|
| Rust toàn bộ trên Windows | 1.085 đạt / 2 lỗi |
| Tiến trình Windows chạy riêng | 18/18 |
| BOM API, unit, node nghiệp vụ sau sửa huỷ | 5 + 39 + 9 |
| FlowDeck frontend / Product Planner frontend | 43/43 · 428/428 |
| Chuyển app và khôi phục | 7/7 |
| Build hai frontend, Rust release Windows, `git diff --check` | Đạt |

- **Hai test hỏng sẵn** `test_chint_khop_23_tren_23`, `test_testbaogia_bang_moc` (`bom_that`): mỗi bộ lệch hai mã trên dữ liệu
  thật; exe cũ cho đúng bốn sai khác đó (`thu-bom-that`, exit 1). Không sửa dữ liệu hay nới đáp án. Đây là căn cứ cho
  ngoại lệ "trừ hai test `bom_that`" ở các plan sau.
- Exe release 12.136.448 byte, tăng 702.976 byte so với exe cũ (yêu cầu < 16,4 MB, tăng < 5 MB): đạt.
- Nhập thử dữ liệu FlowDeck cũ (`%APPDATA%\FlowDeck\data`) vào thư mục kiểm tra: 1 workflow 10 node, 1 lịch, 200 lần chạy,
  2.919 dòng log giữ nguyên; mã băm 204 file nguồn và 4 DB nghiệp vụ trước/sau không đổi.
- Sửa trong lúc kiểm: huỷ BOM truyền `run_id` (kiểm id và bật cờ huỷ dưới cùng khoá); thông báo khay không giữ worker.
- Tự review (không subagent), không thay cho reviewer độc lập.

**Cắt chuyển hoàn tất 18/11/2026.** Build và thay exe; sao lưu `data/` và `%APPDATA%\FlowDeck\data`;
`ProductPlanner.exe nhap-flowdeck`; chuyển hai chiều qua dropdown; chạy lịch trên bản mới; gỡ FlowDeck cũ (Electron) và
mã nguồn. Sửa hai lỗi khi dùng thật (commit `dcdf775`): node App/lệnh báo `os error 123` khi để trống thư mục làm việc;
dropdown FlowDeck bị cắt và lộn ngược.

**Quyết định lệch plan/spec.**
- Bỏ giai đoạn theo dõi một tuần: người dùng đã thử lịch trên bản mới. Đánh đổi: lỗi của lịch thưa có thể chưa lộ.
- Không giữ đường quay lại: đã xoá FlowDeck cũ và bản sao lưu `backup_flowdeck_20261118-0843`; sự cố thì sửa bản mới.
- 23/11/2026: gỡ workflow Clone định kỳ, lịch 8h–16h và node `pp_clone`; clone chỉ chạy khi bấm nút trong app. Tác vụ
  Task Scheduler cũ nếu còn: `Unregister-ScheduledTask -TaskName "ProductPlanner Clone" -Confirm:$false`.

**Chưa nghiệm thu riêng:** node nghiệp vụ `pp_*` chi tiết, node Claude với tài khoản đã đăng nhập, tự khởi động cùng
Windows, thông báo khay. `flow.db` sao lưu cùng `data/` (thoát hẳn app rồi chép cả thư mục).
