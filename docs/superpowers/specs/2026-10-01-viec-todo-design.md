# Khung "Việc" (todo list) — Design

Ngày: 2026-10-01 · Trạng thái: **hoàn tất 2026-10-02** — đã triển khai, người dùng thử tay đạt.
Card kiểu nhiệm vụ (mục *Card việc*) bổ sung ngày 02/10 sau khi thử tay.

## Mục tiêu

Thay `Product Agentic/TodoList.txt` (mỗi dòng `-<việc> | Tiến độ: <chữ tự do>`)
bằng khung thứ 5 trong Product Planner, giải bốn vấn đề người dùng nêu:

1. **Quên theo dõi đúng hẹn** → hạn chót + ngày nhắc lại, nhắc trong app.
2. **Việc bị bỏ quên lâu** → nhãn "lâu không đụng" cho việc không có mốc nào.
3. **Mất lịch sử tiến độ** → nhật ký từng lần cập nhật thay cho một ô ghi đè.
4. **Khó nhìn tổng thể** → nhóm theo mức khẩn, số đếm ở thanh đáy và Tổng quan.

Một người dùng (máy tính + điện thoại qua Tailscale). Không tài khoản, không
người phụ trách.

## Đã chốt

| Chủ đề | Quyết định |
|---|---|
| Trạng thái | 3: Chưa bắt đầu (`todo`) · Đang làm (`doing`) · Xong (`done`) |
| Mốc thời gian | Hạn chót (`due_date`) và Ngày nhắc lại (`remind_date`), đều là ngày, không giờ, không bắt buộc |
| Việc không mốc | Nhãn "lâu không đụng" sau 14 ngày không cập nhật; không thông báo |
| Kênh nhắc | **Chỉ trong app** — không thông báo Windows |
| Tiến độ | Nhật ký: mỗi lần một dòng có ngày giờ; dòng cũ sửa/xoá được |
| Trường thêm | Ưu tiên (`high` · `normal` · `low`), mô tả, gắn 0..n mã sản phẩm |
| Dữ liệu cũ | Nhập 9 việc từ `TodoList.txt` một lần |
| Lưu trữ | File riêng `data/todo.db` |
| Vị trí | Khung thứ 5 "Việc" của trống, sau Tồn kho |

## Dữ liệu — `data/todo.db`

SQLite riêng, `TODO_SCHEMA_VERSION = 1`, tạo/nâng cấp lúc mở như `db.py`
(nâng cấp sau này sao lưu `todo-v<N>.bak` trước, cùng cách). Giữ nguyên luật
của README: `productplanner.db` xoá được và dựng lại từ Excel; `todo.db` thì
**không** — phải sao lưu riêng.

| Bảng | Cột |
|---|---|
| `tasks` | `id` INTEGER PK · `title` TEXT NOT NULL (≠ rỗng sau strip) · `description` TEXT · `status` TEXT CHECK in (`todo`,`doing`,`done`) DEFAULT `todo` · `priority` TEXT CHECK in (`high`,`normal`,`low`) DEFAULT `normal` · `due_date` TEXT `YYYY-MM-DD` · `remind_date` TEXT `YYYY-MM-DD` · `created_at` · `updated_at` · `touched_at` · `done_at` |
| `task_logs` | `id` PK · `task_id` FK → tasks ON DELETE CASCADE · `text` TEXT NOT NULL · `created_at` · `edited_at` |
| `task_skus` | `task_id` FK ON DELETE CASCADE · `sku_id` INTEGER · PK(`task_id`,`sku_id`) |
| `meta` | `key` · `value` — `imported_todolist` = thời điểm đã nhập file text |

- Thời điểm lưu ISO giờ máy, `timespec="seconds"`.
- `touched_at` = lần đụng cuối: sửa việc, đổi trạng thái, thêm/sửa/xoá dòng
  nhật ký, gắn/gỡ mã. `updated_at` chỉ đổi khi sửa chính việc (dùng chống ghi
  đè, xem dưới).
- `done_at` đặt khi chuyển sang `done`, xoá khi rời `done`.
- `sku_id` là móc bất biến của `products` bên `productplanner.db`; tên mã, tên
  sản phẩm và cờ `is_present` tra lúc đọc. Không khoá ngoại xuyên file.

## Phân loại nhắc

Tính theo **ngày hôm nay của máy**, chỉ cho việc chưa `done`, một việc thuộc
**nhóm đầu tiên** khớp:

| Nhóm | Điều kiện | Nhãn trên card |
|---|---|---|
| `overdue` Quá hạn | `due_date` < hôm nay | "Quá hạn N ngày" |
| `due` Đến hạn | `due_date` = hôm nay **hoặc** `remind_date` ≤ hôm nay | "Hạn hôm nay" / "Nhắc hôm nay" / "Nhắc từ dd/mm" |
| `soon` Sắp hạn | hôm nay < `due_date` ≤ hôm nay + 3 | "Còn N ngày" |
| `stale` Lâu không đụng | không có cả hai mốc **và** `touched_at` ≤ hôm nay − 14 | "N ngày chưa đụng" |
| `other` Còn lại | còn lại | (hạn nếu có) |

**Cần xử lý** = `overdue` + `due`. Hằng số: `SAP_HAN = 3`, `LAU_KHONG_DUNG = 14`.

`remind_date` sau `due_date`: cho phép, card hiện chữ mờ "sau hạn chót".

## Backend

- **`app/todo.py`** (mới) — mọi truy cập `todo.db`:
  `open_todo(path=None)`, `list_tasks(conn, pp_conn, *, status, priority,
  group, q, today)`, `save_task(conn, data, today)` (tạo khi không có `id`),
  `delete_task(conn, id)`, `add_log` / `edit_log` / `delete_log`,
  `tasks_for_sku(conn, sku_id, today)`, `summary(conn, today)` (đếm từng nhóm),
  `classify(task, today)`, `import_todolist(conn, path)`.
- **Khoá**: `todo.db` có kết nối riêng (`same_thread=False`) dưới cùng
  `server._LOCK` như mọi route — một Lock cho cả hai DB, không thêm luồng mới.
- **Endpoint mới trong `api.ROUTES`**: `todo_list`, `todo_save`, `todo_delete`,
  `todo_log_add`, `todo_log_edit`, `todo_log_delete`, `todo_for_sku`,
  `todo_summary`. Mỗi route có hàm gọi trong `frontend/src/services/api.ts`
  (test parity sẵn có canh).
- **`overview`**: thêm khối `todo` = `summary()` để ô bento và số đếm thanh đáy
  dùng chung một lần gọi.

### Chống ghi đè (máy tính + điện thoại)

`todo_save` gửi kèm `updated_at` đã đọc. Khác với DB → trả lỗi
`"Việc vừa được sửa ở nơi khác"` + bản hiện tại; giao diện nạp lại card, giữ
chế độ sửa với giá trị mới. Nhật ký không cần: mỗi dòng là một bản ghi riêng.

### Nhập `TodoList.txt`

- Đường dẫn: `<thư mục cha của productplanner>/TodoList.txt`.
- Chạy khi mở `todo.db` mà `tasks` rỗng **và** chưa có `meta.imported_todolist`.
- Mỗi dòng khớp `^-\s*(?P<ten>.+?)\s*\|\s*Tiến độ:\s*(?P<td>.*)$` → một việc
  `todo`, ưu tiên `normal`; `td` khác "chưa có" (so không phân biệt hoa thường,
  bỏ khoảng trắng) → dòng nhật ký đầu tiên. Không đoán ngày từ chữ.
- Dòng trống bỏ qua; dòng không khớp mẫu bỏ qua và đếm.
- Ghi `meta.imported_todolist` dù nhập được 0 việc → không bao giờ nhập lần hai,
  kể cả khi người dùng xoá hết việc.
- **Không sửa, không xoá file text.**

## Giao diện

### Khung "Việc"

- Mặt thứ 5 của trống (`id: 'todo'`, nhãn "Việc", `count` = cần xử lý).
- Tiêu đề: `Việc N` · dòng phụ `K cần xử lý` · ô "Lọc việc…" (tìm trong tên +
  mô tả, bỏ dấu vẫn tìm ra như ô chọn cột Xuất).
- Hàng lọc, lưới chia đều như các khung khác: **Trạng thái** (Chưa xong ·
  Đang làm · Chưa bắt đầu · Xong · Tất cả; mặc định Chưa xong) · **Ưu tiên** ·
  **Nhắc** (Mọi nhóm · Cần xử lý · Quá hạn · Đến hạn · Sắp hạn · Lâu không đụng)
  · **Sắp** (Mặc định · Hạn chót · Mới tạo · Mới đụng).
- Danh sách **dạng card** (cùng token `--float-*`), sắp mặc định: nhóm
  `overdue → due → soon → stale → other`, trong nhóm theo ưu tiên
  (high → normal → low) rồi `due_date` (trống cuối) rồi `created_at`. Có tiêu
  đề nhóm khi sắp mặc định.

### Card việc (trong danh sách)

- Hiển thị: huy hiệu trạng thái · chấm ưu tiên (high đỏ, low mờ — luôn kèm chữ
  cho trình đọc màn hình) · tên · nhãn nhắc (chữ, không chỉ màu) · dòng nhật ký
  mới nhất in mờ · chip số mã gắn. **Không có chữ trạng thái.**
- **Kiểu nhiệm vụ (battle pass):** viền, dải màu trên cùng và huy hiệu (góc
  trái) theo trạng thái — xanh lá nhạt Chưa bắt đầu (cờ), tím nhạt Đang làm
  (tia sét), cam Xong (cúp). Token `--q-*` cho cả Washi và Sumi.
- **Ba nút trạng thái:** cột dọc ở mép phải, nút vuông chỉ icon (28px, điện
  thoại 40px); tên hiện khi rê chuột và nằm trong `aria-label`; nút đang chọn
  tô đặc kèm bậc bóng, `aria-pressed`. Bấm là lưu ngay `{id, updated_at,
  status}`; card đổi màu liền, lỗi thì quay về trạng thái cũ và báo lỗi. Bấm
  nút đang chọn: không làm gì.
- **Hiệu ứng:** Đang làm — card nảy nhẹ + vệt sáng quét chéo; Chưa bắt đầu —
  lùi nhẹ; **Xong** — vệt sáng cam lướt rõ trái → phải (~0,7 s), đóng dấu
  **HOÀN THÀNH**, ~1,5 s card trượt ra, ~2 s rời danh sách, toast "Hoàn thành:
  <tên>" có **Hoàn tác** (8 giây, gửi `updated_at` mới). Trong lúc hiệu ứng
  Xong chạy, ba nút khoá. *Giảm chuyển động*: không vệt sáng, không nảy/trượt.
  Việc đã Xong luôn mang dấu HOÀN THÀNH.
- **Dưới dòng nhật ký, bên trái: hai icon ✎ Sửa và 🗑 Xoá** (nút thật, có
  `aria-label`).
- **✎** → card đổi sang **chế độ nhập** (bố cục y như card trống, bên dưới) với
  **Lưu · Huỷ**; Esc = Huỷ. Một lúc chỉ một card ở chế độ sửa.
- **🗑** → xác nhận ngay trong card: "Xoá hẳn việc này và N dòng nhật ký?
  **Xoá** · Huỷ", hai nút sát câu hỏi bên trái; lúc đang hỏi, dấu HOÀN THÀNH
  tạm cất. Không dùng hộp thoại trình duyệt.
- **Bấm thân card** (ngoài các nút) → mở **card nhật ký** (dưới).

### Card trống — thêm việc

- Luôn nằm **đầu danh sách**, bố cục như card việc ở chế độ nhập: ô tên · ưu
  tiên · hạn chót · ngày nhắc lại · mô tả · gắn mã. **Không có ô Trạng thái**:
  việc mới luôn Chưa bắt đầu; form sửa cũng không có. Khác duy nhất:
  nút **Lưu** ở góc phải dưới (không có ✎ 🗑).
- Lưu mờ khi tên rỗng. Enter ở ô tên = Lưu. Lưu xong card trống về rỗng, focus
  ô tên — nhập việc kế tiếp liền.
- **Không có nút "Thêm việc" riêng.**
- Lọc Trạng thái = Xong thì vẫn hiện card trống; việc mới tạo hiện ra theo bộ
  lọc đang đặt (có thể không thấy) — toast "Đã lưu" xác nhận.

### Gắn mã (card trống + chế độ sửa)

Ô tìm mã gợi ý từ danh mục (dùng `search`), chọn → chip; dán nhiều mã (tách như
Tra nhiều mã) → gắn các mã tìm thấy, báo mã không thấy. Chip mã đã rời Excel
giữ nguyên, ghi "đã rời". Bấm chip → mở card SKU.

### Card nhật ký

Card nổi (máy tính) / tấm trượt (điện thoại), như card SKU:

- Tên, trạng thái, mô tả đầy đủ, chip mã.
- Ô "Ghi tiến độ…" + Enter → dòng mới. Dòng thời gian mới nhất ở trên, mỗi dòng
  sửa/xoá được tại chỗ, có dấu "đã sửa dd/mm".
- Việc đang ở nhóm `due` do `remind_date` mà vừa ghi một dòng → hiện ngay dưới
  ô: **Nhắc lại: +3 ngày · +7 ngày · Chọn ngày · Bỏ nhắc**. Không chọn thì
  ngày nhắc giữ nguyên (vẫn "Đến hạn").
  **Chọn ngày** mở ô ngày kèm nút **Đặt** — chỉ lưu khi bấm Đặt (gõ dở không
  lưu); server chỉ nhận năm 2000–2099.
- Đóng: ✕, Esc, bấm nền, Back trên điện thoại (`useBackClose`).

### Nối vào phần còn lại

- **Thanh đáy / tab điện thoại**: nút "Việc" hiện số cần xử lý (0 thì không
  hiện số). Điện thoại 5 tab chia đều, vẫn ≥ 44px.
- **Tổng quan**: thêm ô bento "Việc · a quá hạn · b đến hạn · c lâu không
  đụng"; bấm → xoay sang Việc, đặt lọc Nhắc tương ứng.
- **Card SKU**: khối "Việc liên quan" (việc chưa xong gắn mã này, bấm → card
  nhật ký) và nút "Thêm việc cho mã này" → xoay sang Việc, card trống gắn sẵn
  mã, focus ô tên.
- **Làm tươi**: nhãn và số đếm tính lại khi mở khung, khi cửa sổ được focus và
  mỗi 60 phút (qua nửa đêm khi app ở khay).
- **Điện thoại**: phẳng, lọc gom sau "Lọc · n", card nhật ký là tấm trượt.

## Lỗi và trường hợp biên

| Tình huống | Xử lý |
|---|---|
| `todo.db` không mở được / hỏng | Khung Việc báo lỗi kèm đường dẫn; khung khác và số đếm (hiện "—") không hỏng theo |
| `TodoList.txt` không có | Không nhập, không báo |
| Dòng sai mẫu | Bỏ qua, ghi số dòng bỏ vào toast lần mở đầu |
| Mã gắn đã rời Excel | Giữ chip, ghi "đã rời" |
| `sku_id` không còn trong DB (DB dựng lại) | Chip "mã #id không còn", gỡ được |
| Lưu lệch `updated_at` | "Việc vừa được sửa ở nơi khác", nạp lại |
| Tên rỗng | Lưu mờ; server cũng từ chối (400) |
| Ngày sai định dạng | Server từ chối (400); ô ngày dùng `<input type="date">` |
| Đang sửa mà xoay khung / thu về khay | Bản nháp giữ trong state; quay lại vẫn đang sửa |

## Kiểm thử (TDD)

- `tests/test_todo.py`: tạo/nâng cấp DB; CRUD việc + nhật ký; cascade khi xoá;
  `touched_at` vs `updated_at`; `classify` ở biên (hôm qua/hôm nay/+3/+4,
  13/14 ngày, có remind không có due, remind > due); `summary`; sắp mặc định;
  gắn/gỡ mã, mã đã rời, mã không còn; chống ghi đè; nhập `TodoList.txt` thật
  (9 việc, 2 có nhật ký đầu), dòng sai mẫu, không nhập lần hai, file text
  không đổi byte nào.
- `tests/test_api.py` / `test_server`: route mới, lỗi 400, parity với `api.ts`.
- Vitest: card trống (Lưu mờ, Enter, về rỗng); ✎ chế độ sửa, Huỷ/Esc; 🗑 xác
  nhận trong card; thân card mở nhật ký; nút nhắc lại; nhóm đúng thứ tự; số
  đếm thanh đáy; ô bento; "Việc liên quan" + "Thêm việc cho mã này"; 5 tab
  điện thoại.
- Test hình học trống: bất đẳng thức với 5 mặt.
- Thử tay trên Windows + điện thoại (checklist ghi README).

## Tài liệu

README: mục mới "Việc", "Dữ liệu nằm ở đâu" (thêm `todo.db` + phải sao lưu
riêng), sơ đồ module (`todo.py`), luồng dữ liệu, số test, cấu trúc thư mục.

## Ngoài phạm vi

Thông báo Windows; việc lặp định kỳ; nhóm/dự án; đính kèm file; xuất danh sách
việc ra file; đồng bộ ngược về `TodoList.txt`.
