# Chọn file Excel nguồn, bỏ clone định kỳ, nền lưới cho Cơ bản — thiết kế

Ngày 23/11/2026. Nối tiếp `2026-11-21-thiet-ke-giao-dien-design.md`.

## Yêu cầu (chủ dự án)

1. Thiết kế **Cơ bản**: không dùng ảnh nền sakura, thay bằng **nền canvas dạng lưới (grid)**. Hiệu ứng, màu sắc, bố cục của
   Cơ bản **giữ nguyên** (bóng panel, hover, xoay trống…); chỉ đổi nền.
2. Bỏ đường dẫn nguồn cố định: cho **chọn file Excel** để clone. File chọn **thay hẳn nguồn mặc định** (`source_path`).
3. Nút chọn file nằm chung nút Clone thành nút 2 ngăn `|Excel|Clone|`. Ngăn Clone giữ thiết kế hiện tại; ngăn Excel dùng icon.
4. Bấm ngăn nào thì ngăn đó **lõm xuống**, ngăn còn lại giữ nguyên.
5. **Bỏ hẳn clone định kỳ** (script/module `clone_daily`, workflow và lịch tự tạo, node Clone trong FlowDeck). Từ nay chủ
   dự án tự bấm Clone.
6. Điện thoại không có nút Clone.
7. File Excel tên gì cũng được; **chỉ lấy dữ liệu từ sheet `Master_Data`**, cấu trúc cột giữ nguyên.

## Mục tiêu, không làm, không được

**Mục tiêu.** Chọn file nguồn ngay trong app bằng một cú bấm; không còn đường nào clone tự động; Cơ bản có nền lưới.

**Không làm.**
- Không đổi cách đọc và ghi của clone (`clone.rs`: băm nội dung, "Cần xem lại", cảnh báo, sheet `Stockuptodate`).
- Không đổi 4 thiết kế Sakura và Steampunk.
- Không tự clone ngay sau khi chọn file. Chủ dự án bấm Clone sau.
- Không có lịch sử các file đã chọn hay danh sách file gần đây.
- Không bỏ sự kiện "sau clone" của FlowDeck (`flow::su_kien::sau_clone`). Bấm Clone tay vẫn phát sự kiện cho các workflow
  đang nghe nó. Đây là phản ứng *sau* clone, không phải clone tự động.

**Không được (chạy đúng vẫn là hỏng).**
- Chọn một file không có sheet `Master_Data` (hoặc thiếu cột bắt buộc) mà `source_path` vẫn bị ghi đè.
- Hộp thoại chọn file mở ra mà các API khác (tìm kiếm, Tồn kho…) bị treo theo: hộp thoại không được giữ khoá DB.
- Gọi từ xa (điện thoại, PC khác qua Tailscale) mà mở được hộp thoại chọn file trên máy chủ.
- Xoá dữ liệu FlowDeck của chủ dự án mà không có bản sao lưu, hoặc xoá nhầm workflow/lịch không phải bản tự tạo.
- Ở thiết kế Cơ bản vẫn còn tải `sakura.webp`.

## Hiện trạng (đã đọc mã)

- Đường dẫn Excel nằm trong setting `source_path` (bảng `settings` của `productplanner.db`). `clone::run` đọc nó khi
  `CloneOpts.source_path = None`. Route `set_source` đã có và đã nằm trong `LOCAL_DB` (chỉ chạy tại máy), nhưng giao diện
  chưa dùng; README hướng dẫn đổi bằng PowerShell.
- `clone_now` cố ý không nhận đường dẫn trong payload (route mở cho điện thoại). Giữ nguyên.
- Hộp thoại chọn file Windows có sẵn: `HeThong::chon_tep` (rfd), FlowDeck dùng qua route `flow_pick_file` (`LOCAL_ONLY`,
  chạy ngoài khoá DB).
- Sheet: `columns::SHEET_NAME = "Master_Data"`; `read_workbook` đã báo lỗi `File không có sheet 'Master_Data'`. Tên file
  không được kiểm ở đâu cả → yêu cầu 7 về đọc đã đúng; chỉ thiếu phần **kiểm lúc chọn**.
- Clone định kỳ gồm:
  - `flow/store.rs::tao_mac_dinh`: tạo một lần lịch **Clone 8h–16h** (cron `0 8-16/2 * * *`) và workflow **Clone định kỳ**
    (schedule → `pp_clone` → condition → notify), đánh dấu bằng setting `da_tao_clone_dinh_ky`.
  - Node `pp_clone` "Clone Master Data": `flow/pp.rs` (`KIND_PP`, nhánh gọi `clone_now`), `frontend-flowdeck` (`nodeTypes.ts`,
    `PALETTE_ORDER`, `Inspector.tsx`).
  - Lệnh `ProductPlanner.exe clone` (`main.rs` `Lenh::Clone`) → `clone_daily.rs` (ghi `data/clone.log`).
  - Test: `rust/tests/clone_daily.rs`, `cli.rs`, `flow_pp.rs`, `flow_su_kien.rs`, `frontend-flowdeck/src/test/pp.test.tsx`.
  - README mục "Clone dữ liệu".
- Nút Clone: `frontend/src/app/AppShell.tsx` (`.btn.btn--go.btn--clone`, icon `ArrowsClockwise`, `.spin` khi đang chạy).
  `laTaiMay()` trong `services/trangThai.ts` đã phân biệt tại máy / từ xa.
- Nền: `components/Backdrop.tsx` vẽ `<img class="bg__media">` theo `DESIGNS[design].nen`; Cơ bản đang dùng `bg/sakura.webp`.

## Các cách đã cân nhắc (phần gỡ clone định kỳ)

| Cách | Nội dung | Đổi lại |
|---|---|---|
| **A. Gỡ hẳn — chủ dự án chọn** | Bỏ tự tạo, bỏ node `pp_clone`, bỏ lệnh `clone` và `clone_daily.rs`; migration (có sao lưu) gỡ workflow/lịch tự tạo | Sạch, không còn đường clone tự động; có xoá bản ghi trong `flow.db` (đã sao lưu) |
| B. Tắt mềm | Workflow `active=false`, ẩn node khỏi palette, giữ CLI | Còn code chết, bật lại được; trái ý "loại bỏ" |
| C. Chỉ gỡ lịch | Xoá workflow/lịch, giữ node và CLI | Vẫn tự dựng lại được clone định kỳ |

Phần chọn file: dùng lại `chon_tep` + `set_source` sẵn có, thêm một route kiểm file. Không cân nhắc cách cho `clone_now`
nhận đường dẫn (mở lỗ dò file từ xa).

## Thiết kế

### 1. Chọn file Excel nguồn

**Route mới `source_pick`** (Rust, `api.rs`), thêm vào `LOCAL_ONLY` (chặn từ xa, chạy **ngoài** khoá DB):
1. Mở `he.chon_tep` với bộ lọc `Excel` = `xlsx`, `xlsm`. Huỷ → `{"path": null}`.
2. Kiểm file vừa chọn, không ghi gì: mở workbook **chỉ đọc** theo đúng cách `clone.rs` đang mở (Excel đang khoá thì chép ra
   chỗ tạm); có sheet `Master_Data`; dòng tiêu đề có các cột bắt buộc theo `columns.rs` (ít nhất `Model`, `Hãng` — người
   làm lấy đúng danh sách cột bắt buộc mà clone đang dùng để quyết định "Cần xem lại"). Chỉ đọc dòng tiêu đề nếu thư viện
   cho phép.
3. Trả `{"path": "<đường dẫn>", "ok": true}` hoặc `{"path": "<đường dẫn>", "ok": false, "error": "<lý do tiếng Việt>"}`.
   Lý do: "File không có sheet 'Master_Data'", "Sheet Master_Data thiếu cột Model, Hãng", "Không mở được file: …".

Frontend: `source_pick` trả `ok: true` thì gọi `set_source` (đã có, `LOCAL_DB`), cập nhật `status.source_path`, toast
"Nguồn clone: <tên file>". `ok: false` thì toast lỗi kèm lý do; `source_path` giữ nguyên. Huỷ thì im lặng.

Không đổi `set_source`, `clone_now`, `clone::run`. Lịch sử đã ghi `source_path` cho mỗi lần chạy (`sync_runs`) nên biết lần
nào clone từ file nào.

### 2. Nút 2 ngăn `|Excel|Clone|`

Component mới `components/NutClone.tsx` (thay khối nút Clone trong `AppShell`), CSS trong `shell.css`:

```
┌──────┬─────────────┐
│ [📄] │ ⟳  Clone    │     ngăn trái: icon Phosphor FileXls 15px, ô vuông 36px, kiểu .btn (kính)
└──────┴─────────────┘     ngăn phải: y như nút Clone hiện nay (.btn--go, ArrowsClockwise, chữ, .spin)
```

- Bọc `<div class="split" role="group" aria-label="Nguồn và clone">`; hai ngăn dính nhau: bo góc ngoài `var(--r)`, góc trong
  0, chung một đường viền giữa (`--line-2`). Màn hẹp (≤ 900px) ngăn Clone vẫn thu về icon như nay.
- Ngăn Excel: `aria-label="Chọn file Excel nguồn"`, `title` = đường dẫn nguồn hiện tại (trống thì "Chưa chọn file nguồn").
- **Lõm** (`.is-down`), áp cho ngăn được bấm, giữ suốt thời gian việc của ngăn đó đang chạy:
  - Excel: từ lúc bấm tới khi `source_pick` (và `set_source` nếu có) trả về.
  - Clone: suốt lúc `cloning` (thay cho kiểu `disabled` mờ .55 hiện nay của chính nó; chữ "Đang clone…" và `.spin` giữ nguyên).
  - Kiểu lõm: `transform: translateY(1px)`, `box-shadow: inset 0 2px 4px rgb(0 0 0 / .28)`, nền tối hơn 8%
    (`color-mix` với nền của ngăn), không `filter: brightness` khi rê chuột. Chỉ dùng token, không mã màu cứng ngoài `rgb(0 0 0 / …)`
    của bóng.
  - `:active` (đang nhấn chuột) cũng lõm như trên, để cảm giác bấm có ngay.
  - Có `aria-pressed` = trạng thái lõm.
- **Ngăn còn lại giữ nguyên giao diện** (không mờ, không lõm) nhưng không nhận bấm khi ngăn kia đang chạy (`aria-disabled="true"`,
  `onClick` bỏ qua). Lý do: đang chọn file mà bấm Clone sẽ clone file cũ; đang clone mà đổi nguồn thì lần chạy dở dang lẫn nguồn.
- Giảm chuyển động: không có animation mới; `transform` lõm là tức thời (không transition), nên không cần luật riêng.

### 3. Ẩn khi không ở tại máy

`AppShell` chỉ vẽ `NutClone` khi `laTaiMay()`. Điện thoại và PC khác qua Tailscale **không có** cả hai ngăn. Server vẫn chặn
`source_pick`/`set_source` từ xa (LOCAL_ONLY/LOCAL_DB); `clone_now` giữ nguyên quyền như hiện nay (ẩn nút là đủ theo yêu cầu,
không đổi quyền route để FlowDeck và test sẵn có không vỡ).

### 4. Gỡ clone định kỳ (cách A)

**Mã nguồn**
- `flow/store.rs`: bỏ `tao_mac_dinh` và lời gọi nó. Setting `da_tao_clone_dinh_ky` để nguyên (vô hại).
- `flow/pp.rs`: bỏ `pp_clone` khỏi `KIND_PP` và nhánh thực thi.
- `frontend-flowdeck`: bỏ `pp_clone` khỏi `nodeTypes.ts`, `PALETTE_ORDER`, `Inspector.tsx`.
- `main.rs`: bỏ lệnh con `Clone` và dòng mô tả trong doc đầu file; `lib.rs` bỏ `mod clone_daily`.
- `rust/src/clone_daily.rs`, `rust/tests/clone_daily.rs` → chuyển vào `to_delete/` (không xoá).
- Test sửa theo: `cli.rs` (lệnh `clone` không còn), `flow_pp.rs`, `flow_su_kien.rs` (bỏ phần dựa vào node `pp_clone`; sự kiện
  `sau_clone` vẫn test qua `clone_now`), `pp.test.tsx` (bỏ test inspector `pp_clone`), fixture golden liên quan.

**Dữ liệu `flow.db` đang có** — migration chạy một lần lúc mở app, đánh dấu bằng setting `da_go_clone_dinh_ky`:
1. Chép `data/flow.db` thành `data/_backup/flow-<yyyymmdd-HHMMSS>.db` trước khi sửa. Không chép được → **không** làm bước 2–4,
   ghi log, thử lại lần mở sau.
2. Workflow tên "Clone định kỳ" **và** có node `pp_clone` → xoá (cùng lịch sử chạy của nó nếu bảng có khoá ngoại; người làm kiểm).
3. Lịch tên "Clone 8h–16h" **và** không còn workflow nào khác tham chiếu → xoá. Còn tham chiếu thì giữ, chỉ ghi log.
4. Workflow khác (do chủ dự án tự tạo) có node `pp_clone` → **không xoá**; đặt `active=false`, ghi log tên workflow. Khi mở
   trong FlowDeck, node lạ hiện như node không hỗ trợ (người làm chọn cách hiện, miễn không trắng trang và lưu lại không mất node khác).
5. Tất cả trong một giao dịch; lỗi giữa chừng thì quay lại, không đặt cờ.

**Ngoài app**: tác vụ Task Scheduler cũ "ProductPlanner Clone" (nếu còn) sẽ báo lỗi vì lệnh `clone` không còn. README hướng dẫn
gỡ tay (`schtasks /Delete /TN "ProductPlanner Clone"`); app không tự đụng Task Scheduler. `data/clone.log` để nguyên.

### 5. Nền canvas lưới cho Cơ bản

- `designs.ts`: Cơ bản `nen: null`, thêm `nenLuoi: true` (hoặc kiểu nền `'luoi'`; người làm chọn tên).
- `Backdrop.tsx`: thiết kế có nền lưới thì không vẽ `<img>` (không tải `sakura.webp`), vẽ `<div class="bg__grid">`. Ba lớp
  `.bg` (nền `--ink-0`), `bg__scrim`, `bg__vig` giữ như cũ.
- `.bg__grid`: hai lớp lưới bằng `linear-gradient` lặp: ô nhỏ 24px nét 1px `--grid-1`, ô lớn 120px nét 1px `--grid-2`; cố
  định theo màn hình, không chuyển động, không blur.
- Token mới trong `tokens.css` (khai báo đủ để guard "biến dùng tới phải khai báo" xanh):

  | Token | Sáng | Tối |
  |---|---|---|
  | `--grid-1` | `color-mix(in srgb, var(--tx) 6%, transparent)` | `color-mix(in srgb, var(--tx) 5%, transparent)` |
  | `--grid-2` | `color-mix(in srgb, var(--tx) 11%, transparent)` | `color-mix(in srgb, var(--tx) 9%, transparent)` |

  Số % là đề xuất của người viết spec; chỉnh khi chủ dự án thử trên máy.
- Thanh **Làm mờ** trong Cài đặt: ở Cơ bản vẫn hiện nhưng không tác động lên lưới (lưới mờ nhìn bẩn). Ghi chú nhỏ dưới thanh:
  "Không áp dụng cho nền lưới".

## Đánh giá ảnh hưởng (trước khi sửa/xoá)

| Thay đổi | Ảnh hưởng | Chặn rủi ro |
|---|---|---|
| Bỏ node `pp_clone` | Workflow tự tạo của chủ dự án có node này sẽ không chạy được | Migration chỉ tắt (không xoá) workflow tự tạo; sao lưu `flow.db` |
| Xoá workflow/lịch tự tạo | Mất lịch 8h–16h (đúng ý) | Khớp cả tên và cấu trúc; sao lưu trước; một giao dịch |
| Bỏ lệnh `clone` | Task Scheduler cũ báo lỗi | README hướng dẫn gỡ; không đụng hệ thống |
| `source_pick` mới | Không đổi route cũ | LOCAL_ONLY, ngoài khoá DB, chỉ đọc file |
| Đổi nền Cơ bản | Chỉ khi chọn Cơ bản | 4 thiết kế khác không đổi (test A1 cũ vẫn xanh) |
| Ẩn nút Clone từ xa | Từ xa không clone được bằng nút | Đúng yêu cầu; FlowDeck/API giữ nguyên |
| `clone.rs`, `columns.rs`, DB nghiệp vụ | Không đổi | — |

## Kiểm thử

**Rust (`cargo test`)**
- `source_pick`: huỷ → `path: null`; file đủ sheet và cột → `ok: true`; thiếu sheet `Master_Data` → `ok: false` đúng lý do;
  thiếu cột → đúng lý do; file không phải Excel → lỗi mở; tên file bất kỳ (có dấu, có khoảng trắng) → `ok: true`; không ghi DB.
  Dùng `HeThong` giả trả đường dẫn fixture.
- `source_pick` gọi từ xa (header Tailscale) → 403; gọi khi một request khác đang giữ khoá DB → không bị chờ.
- Clone sau khi đổi nguồn sang file tên khác → đọc đúng `Master_Data`, `sync_runs.source_path` là file mới.
- Migration: DB có seed → xoá workflow + lịch, có file sao lưu, đặt cờ; chạy lần 2 không làm gì; workflow tự tạo có `pp_clone` →
  còn, `active=false`; lịch còn được tham chiếu → giữ; không ghi được sao lưu → không sửa gì, không đặt cờ.
- DB mới tinh: không còn workflow/lịch clone nào được tạo.
- `pp_clone` không còn trong `KIND_PP`; lệnh `ProductPlanner.exe clone` báo lệnh không tồn tại; `sau_clone` vẫn phát khi gọi `clone_now`.
- Guard sẵn có (`giao_dien.rs`, `mau_sac.rs`…) xanh; guard ảnh nền: Cơ bản không tham chiếu `sakura.webp`.

**Frontend ProductPlanner (vitest)**
- Tại máy: có nhóm 2 ngăn; ngăn Excel có icon, `aria-label`, `title` = nguồn hiện tại; ngăn Clone như cũ.
- Từ xa / điện thoại (`laTaiMay()` = false, cả bề rộng hẹp): không có ngăn nào.
- Bấm Excel → ngăn Excel `aria-pressed=true`, ngăn Clone `aria-pressed=false` và vẫn không mờ; trả `ok` → gọi `set_source`,
  toast tên file, hết lõm; `ok: false` → toast lỗi, không gọi `set_source`; huỷ → không toast.
- Bấm Clone → ngăn Clone lõm suốt lúc `cloning`, ngăn Excel giữ nguyên; bấm Excel lúc đó không gọi API (và ngược lại).
- Cơ bản: `Backdrop` không có `<img>`, có `.bg__grid`; thiết kế khác vẫn có `<img>` đúng ảnh.
- `npx tsc -b` sạch, `npm test` xanh.

**FlowDeck (vitest)**: palette không còn "Clone Master Data"; mở workflow chứa node lạ không trắng trang.

**Chạy thử Chrome headless**: Cơ bản sáng/tối chụp 1440×900 thấy lưới, không request `sakura.webp`; bấm hai ngăn chụp trạng thái
lõm; 360×780 không có nút.

**Chủ dự án thử tay**: chọn file Master tên khác (vd. bản copy đổi tên) → Clone → Lịch sử ghi file mới; chọn file sai sheet →
báo lỗi, nguồn cũ giữ; mở FlowDeck không còn workflow Clone định kỳ, có file sao lưu trong `data/_backup/`; xem lưới sáng/tối
ở các cỡ cửa sổ; điện thoại không có nút Clone.

## Tài liệu

README mục "Clone dữ liệu": bỏ đoạn Clone tự động, lệnh `clone`, mã thoát, `clone.log`, và đoạn PowerShell đổi đường dẫn; thay bằng:
"Bấm ngăn Excel cạnh nút Clone để chọn file nguồn (tên bất kỳ, phải có sheet `Master_Data` đúng cấu trúc cột). Chỉ có khi dùng tại
máy." Thêm hướng dẫn gỡ tác vụ Task Scheduler cũ. Mục thiết kế: Cơ bản dùng nền lưới.

## Quyết định

Của chủ dự án (23/11/2026):
- Chọn file thay hẳn nguồn mặc định; bỏ hẳn clone định kỳ (cách A).
- Điện thoại không có nút Clone; duyệt ẩn cả nút khi dùng từ xa.
- Cơ bản: chỉ đổi nền sang canvas lưới, giữ hiệu ứng, màu, bố cục.
- Duyệt kiểu lõm: ngăn được bấm lõm suốt lúc việc của nó chạy, ngăn kia giữ nguyên.
- File tên bất kỳ, chỉ đọc sheet `Master_Data`, cột giữ nguyên.

Của người viết spec (chủ dự án xem lại):
- Chọn file xong không tự clone; kiểm sheet + cột trước khi lưu nguồn.
- Ngăn còn lại không nhận bấm khi ngăn kia đang chạy (giao diện vẫn giữ nguyên).
- Icon ngăn Excel: Phosphor `FileXls`.
- Migration gỡ seed có sao lưu; workflow tự tạo có `pp_clone` chỉ bị tắt, không xoá.
- Sheet `Stockuptodate` (cột "Số lượng đã giữ") vẫn đọc như cũ nếu file có; không có thì cảnh báo như hiện nay.
- Lưới 24px/120px, độ đậm 6–11%; Làm mờ không áp cho lưới.

## Để lại cho người làm

Tên component/route/class cụ thể; cách đọc chỉ dòng tiêu đề; cách FlowDeck hiện node không hỗ trợ; thứ tự task; tên test.
