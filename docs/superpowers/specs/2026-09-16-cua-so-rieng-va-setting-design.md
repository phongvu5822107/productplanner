# Cửa sổ riêng và lưu setting

Ngày 16/09/2026. Trạng thái: đã duyệt.

**Sửa đổi r2 (cùng ngày), sau lần rà lại:** bỏ đường lấy setting đang chờ bằng
`evaluate_js` lúc đóng (dễ kẹt luồng giao diện) — thay bằng gửi ngay khi thả
chuột; nhúng setting vào `index.html` thay vì boot chờ API; sửa cách theo dõi
phóng to; thêm khoá DB, thông báo server treo, DevTools cho `chay.py`.

---

## 1. Vấn đề

Tool mở giao diện bằng trình duyệt mặc định. Ba hệ quả:

1. **Đóng tab không tắt server.** `ProductPlanner.pyw` không có cửa sổ, server
   chạy ngầm tới khi tắt máy. Người dùng vẫn mở trình duyệt cho việc khác nên
   không có tín hiệu nào để biết "đã xong".
2. **Setting như bị reset.** `free_port()` dò cổng 8760–8799. Lần mở sau cổng
   8760 còn bận vì server cũ, server mới lên 8761. localStorage gắn với
   `http://127.0.0.1:<cổng>`, nên cổng đổi là toàn bộ setting giao diện biến
   mất. Về lại 8760 thì setting cũ "hồi sinh".
3. **Nhiều server song song cùng ghi một file DB.**

Ngoài ra thanh trượt ghi localStorage sau 250ms, không có handler lúc đóng, và
bộ đếm giờ bị huỷ khi unmount — đóng ngay sau khi kéo là mất giá trị cuối.
Mọi thanh trượt đều có sự kiện `change` bắn đúng lúc thả chuột; không dùng nó
là tự tạo ra một khoảng trống 250ms không cần thiết.

## 2. Phạm vi

**Làm:**

- Cửa sổ riêng bằng pywebview (WebView2). Đóng cửa sổ là tắt server.
- Cổng cố định 8760. Chỉ một app chạy; mở lần hai thì đưa cửa sổ cũ lên trước.
- Setting giao diện lưu trong SQLite thay vì localStorage.
- Nhớ kích thước, vị trí, trạng thái phóng to của cửa sổ.
- `chay.py` mở cùng cửa sổ riêng, kèm console và DevTools
  (`webview.start(debug=True)`) — thay cho DevTools của trình duyệt đã mất.

**Không làm:**

- Nhớ trạng thái khung (khung đang mở, bung, chế độ tra) và trạng thái tìm
  kiếm (từ khoá, bộ lọc, sắp xếp, danh sách mã).
- Tự quay về mở trình duyệt khi thiếu pywebview. Một đường chạy duy nhất.
- Icon tray, phím tắt toàn cục, đóng gói `.exe`.
- Mang setting cũ từ Chrome/Edge sang. WebView2 dùng profile riêng, không đọc
  được localStorage của trình duyệt — không có đường nào để làm.

## 3. Quyết định đã duyệt

| Hạng mục | Quyết định |
|---|---|
| Cửa sổ | pywebview ≥ 6.2 (WebView2 qua pythonnet 3.1, hỗ trợ Python 3.14) |
| Phương án bị loại | `msedge --app` — phát hiện đóng dựa vào tiến trình Edge, dễ vỡ |
| Mở lần hai | Đưa cửa sổ cũ lên trước, không dựng server mới |
| Thiếu pywebview | Hộp thông báo kèm lệnh cài, thoát |
| Nơi lưu setting | Bảng `settings` trong SQLite, khoá `ui.*` |
| `chay.py` | Cửa sổ riêng + console |

---

## 4. Khởi chạy và vòng đời

Module mới `app/desktop.py`. `ProductPlanner.pyw` và `chay.py` cùng gọi
`desktop.main()`.

```
1. POST http://127.0.0.1:8760/api/instance
   ├─ trả {"app": "productplanner"} → POST /api/focus → thoát (mã 0)
   ├─ 404 "Không có endpoint 'instance'" → bản cũ chạy ngầm → hộp thông báo
   │                                  "tắt pythonw.exe" → thoát (mã 2)
   ├─ kết nối bị từ chối            → cổng trống, sang bước 2
   └─ trả thứ khác / lỗi lạ         → hộp thông báo "Cổng 8760 đang bị chương
                                      trình khác dùng" → thoát (mã 2)
2. Chạy server trên 127.0.0.1:8760 trong luồng nền
   (bind thất bại vì hai lần mở cùng lúc → quay lại bước 1, đúng một lần)
3. Đọc ui.window → kiểm tra còn nằm trên màn hình → tạo cửa sổ "Product Planner"
   (không có / nằm ngoài màn hình → 1600×900, căn giữa)
4. webview.start() — chặn tới khi cửa sổ đóng
   sự kiện closing → chụp hình học cửa sổ vào bộ nhớ (không chạm DB, 5.4)
5. Cửa sổ đã đóng → ghi ui.window → tắt server → đóng DB → thoát, cổng được giải phóng
```

### 4.1 Endpoint mới cho vòng đời

| Endpoint | Trả về | Ghi chú |
|---|---|---|
| `instance` | `{"app": "productplanner"}` | Chữ ký để phân biệt với chương trình lạ trên cổng 8760 |
| `focus` | `{"ok": true}`, hook lỗi → `{"ok": false, "error": "…"}` | `restore()` **chỉ khi cửa sổ đang thu nhỏ** (đọc `window.native.WindowState`; không đọc được thì không restore — restore là bỏ phóng to), rồi `show()`, bật tắt nhanh `on_top` để Windows chịu đưa cửa sổ lên. Bên gọi (`request_focus`) gọi `AllowSetForegroundWindow(-1)` trước khi POST để nhường quyền foreground. Không có cửa sổ (chạy test, `npm run dev`) thì no-op |

`focus` gọi vào cửa sổ qua một hook do `desktop.py` đăng ký với `server.py`.
`server.py` không import pywebview. Hook chạy trên luồng của server; pywebview
tự chuyển lời gọi sang luồng giao diện, không cần làm gì thêm.

### 4.2 `server.py`

- Bỏ `free_port()` và `webbrowser`. Cổng cố định `PORT = 8760`.
- `serve()` tách thành hai phần: dựng server (trả về đối tượng để dừng được) và
  chạy vòng lặp. `desktop.py` chạy vòng lặp trong luồng nền và gọi
  `shutdown()` rồi `server_close()` khi cửa sổ đóng. `server_close()` của
  `ThreadingHTTPServer` chờ các request đang dở xong — đây là điều kiện để lần
  ghi setting cuối cùng (5.4) không bị cắt ngang.
- Phục vụ `index.html`: thay marker `<meta name="pp-settings">` bằng
  `<script>window.__ppSettings = {…}</script>` chứa các khoá `ui.*` hiện có
  (5.3), chỉ khoá trong danh sách 5.1, mọi `<` trong JSON thành `\u003c`.
  `index.html` đã là `no-store` nên không có chuyện dính bản cũ.
- Mở ra một hàm `run_locked(fn)` để `desktop.py` ghi DB qua đúng Lock mà mọi
  lời gọi API đang dùng. Server giữ một connection `same_thread=False`; hai
  luồng cùng chạm nó mà không qua Lock là hỏng.
- Proxy của Vite (`frontend/vite.config.ts`) đã trỏ 8760 — giữ nguyên.
- Server là lớp con của `ThreadingHTTPServer` với
  `allow_reuse_address = sys.platform != "win32"`: SO_REUSEADDR trên Windows cho
  tiến trình thứ hai bind đè lên cổng đang nghe, và "một app duy nhất" mất hẳn.

### 4.3 Lỗi khởi động

| Tình huống | Phản ứng |
|---|---|
| `import webview` thất bại | Hộp thông báo: "Thiếu thư viện pywebview. Cài bằng: `pip install -r requirements.txt`" |
| `webview.start()` ném lỗi khi dựng cửa sổ (thường là thiếu WebView2 Runtime) | Hộp thông báo kèm nội dung lỗi và link tải WebView2 của Microsoft, tắt server, thoát mã 2 |
| Cổng 8760 bị chương trình lạ chiếm | Hộp thông báo nêu rõ cổng, thoát mã 2 |
| Cổng 8760 là Product Planner bản cũ (404 JSON `Không có endpoint 'instance'`) | Hộp thông báo: "Một Product Planner bản cũ đang chạy ngầm — tắt `pythonw.exe` trong Task Manager rồi mở lại", thoát mã 2 |
| Dò instance bị timeout 3s (server cũ treo) | Hộp thông báo: "Product Planner cũ có thể đang treo — tắt `pythonw.exe` trong Task Manager rồi mở lại", thoát mã 2 |

Hộp thông báo dùng `ctypes.windll.user32.MessageBoxW` — có sẵn, không thêm
thư viện, và hoạt động cả khi pywebview không import được.

---

## 5. Lưu setting

### 5.1 Khoá

| Khoá | Giá trị | Ai ghi |
|---|---|---|
| `ui.theme` | `"light"` \| `"dark"` | Frontend |
| `ui.drum` | `{W, H, P, ANG}` — số, từng trường có thể thiếu | Frontend |
| `ui.panelOp` | số 0–100 | Frontend |
| `ui.bgBlur` | số 0–30 | Frontend |
| `ui.bgMode` | `"video"` \| `"image"` | Frontend |
| `ui.window` | `{x, y, width, height, maximized}` | **Chỉ Python** |

Giá trị lưu dạng chuỗi JSON trong cột `value` của `settings`. Không đổi schema.

### 5.2 API

- `ui_settings` → `{"values": {khoá: giá trị}}`, chỉ các khoá `ui.*` đang có.
- `ui_settings_set` nhận `{"values": {khoá: giá trị | null}}`:
  - ghi đúng những khoá được gửi, khoá khác giữ nguyên;
  - `null` xoá khoá (nút **Mặc định**);
  - khoá ngoài danh sách 5 khoá frontend, sai kiểu hoặc ngoài khoảng → 400,
    **không ghi khoá nào** trong lần gọi đó;
  - `ui.window` bị từ chối từ API.

Kiểm tra hợp lệ nằm trong module mới `app/ui_settings.py`, dùng chung cho API
và cho đường ghi trực tiếp lúc đóng cửa sổ (5.4).

### 5.3 Frontend

`services/storage.ts` giữ chữ ký `load(key, fallback)` và `save(key, value)`.

- **Nạp:** `storage.ts` đọc `window.__ppSettings` (do server nhúng vào
  `index.html`, mục 4.2) vào một Map ngay lúc module được import. `load()` đọc
  Map đó — đồng bộ, y như đọc localStorage hiện nay. Không có bước chờ, không
  nháy nền sáng một nhịp với người dùng Sumi, và `Backdrop.tsx` (đọc `bgMode` ở
  cấp module) không phải sửa.
- **`npm run dev`:** Vite phục vụ `index.html` nên không có nhúng. Khi
  `window.__ppSettings` không tồn tại, `store.tsx` fetch `ui_settings` lúc boot
  và nạp vào Map trước khi render. Nháy một nhịp trong dev là chấp nhận được;
  bản chạy thật không đi đường này.
- **`save(key, value)`** cập nhật Map ngay, rồi gửi `ui_settings_set`:
  - `flush: true` → gửi ngay. Dùng cho theme, nền động/tĩnh, nút Mặc định, và
    sự kiện `change` của mọi thanh trượt (bắn đúng lúc thả chuột).
  - mặc định → gom, gửi sau 250ms kể từ lần `save` cuối. Dùng cho sự kiện
    `input` của thanh trượt (đang kéo). Ba bộ đếm giờ riêng trong
    `SizeDial.tsx` bị bỏ — debounce gom về một chỗ.
  - Một `flush` gửi cả những khoá đang chờ trong hàng, không chỉ khoá vừa ghi.
  - Các lần gửi xếp hàng: rảnh thì gửi ngay, đang có request bay thì lần sau
    chờ nó xong — request cũ chậm không ghi đè giá trị mới.
- Không còn lời gọi `localStorage` nào trong `frontend/src`.

Lỗi mạng khi `ui_settings_set`: hiện toast một lần, giữ giá trị trong Map để
giao diện vẫn đúng trong phiên. Lỗi fetch lúc boot (chỉ dev): dùng mặc định,
không chặn app.

### 5.4 Đóng cửa sổ

```
closing                → chụp hình học vào bộ nhớ (không Lock, không DB)
webview.start() trả về → ghi ui.window qua run_locked()
                       → server.shutdown() → server.server_close() (chờ request dở xong) → đóng DB
```

`closing` chạy trên luồng giao diện WinForms (pywebview gọi handler đồng bộ).
Lấy `_LOCK` ở đó thì một request đang giữ Lock làm đơ cửa sổ đúng lúc đóng, nên
việc ghi DB dời ra sau `webview.start()`, trên luồng chính.

Python **không** hỏi ngược JS lúc đóng. Bản r1 định gọi `evaluate_js` trong
`closing` để lấy phần đang chờ 250ms; bỏ vì `closing` chạy trên luồng giao diện
WinForms, còn `evaluate_js` đứng chờ một kết quả cần chính luồng đó để trả về —
kẹt, và timeout chỉ biến "kẹt" thành "mất setting". Với `flush` khi thả chuột
(5.3), khoảng trống còn lại chỉ bằng một request localhost đang bay, và
`server_close()` chờ nó xong. Đủ.

Lưu `ui.window` không bao giờ chặn việc đóng: handler `closing` luôn trả về
`None` (không bao giờ `False`), mọi lỗi chụp hay ghi DB được nuốt và ghi ra
stderr.

### 5.5 Hình học cửa sổ

- Bộ theo dõi nghe `resized`, `moved`, `maximized`, `restored`, giữ hai bộ giá
  trị `normal` và `prev`. Mỗi `resized`/`moved` khi không phóng to:
  `prev = normal; normal = mới`. `maximized`: `normal = prev` — vì `resized` có
  thể bắn **trước** `maximized`, và không lùi lại thì cỡ phóng to bị ghi nhầm
  thành cỡ thường. `restored`: tắt cờ.
- Bộ theo dõi được gieo bằng hình học vừa truyền cho `create_window`
  (`initial`), không đọc cửa sổ: trước `webview.start()` pywebview 6.2.1 chờ
  `events.shown` 15s rồi hỏng. pywebview chạy mỗi handler trên một luồng mới và
  WinForms bắn `maximized` trước `resized`, nên trạng thái đi qua một Lock và
  bộ theo dõi chỉ là đường lùi.
- Lúc đóng, nguồn chính là Form gốc (`native_geometry`): `WindowState` Normal →
  `Bounds`; Maximized → `RestoreBounds`, `maximized: true`; Minimized →
  `RestoreBounds`, `maximized: false`. Pixel vật lý chia `form._scale` như
  `winforms.get_position/get_size`. Đọc lỗi → bộ theo dõi: không phóng to → đọc
  thẳng `x, y, width, height`; đang phóng to → `normal`, `maximized: true`.
- Lúc mở: `ui.window` đọc từ DB phải qua `validate`, hỏng thì coi như không có.
  Vị trí đã lưu hợp lệ khi hình chữ nhật cửa sổ giao với ít nhất một màn hình
  trong `webview.screens` một vùng tối thiểu 100×100px. Không hợp lệ (màn ngoài
  đã rút) → 1600×900 căn giữa màn hình chính (màn chứa điểm (0, 0), không có thì
  `screens[0]`), thu lại cho vừa màn (rộng ≤ màn − 40, cao ≤ màn − 60, mép trên
  không vượt mép trên màn). `maximized` vẫn áp.

Bộ theo dõi và hàm kiểm tra vị trí là code thuần, nhận cửa sổ và danh sách màn
hình qua tham số — test được không cần pywebview.

---

## 6. Kiểm thử

### 6.1 Python

`tests/test_ui_settings.py`:

- đọc/ghi khứ hồi; ghi một phần không mất khoá khác; `null` xoá khoá;
- khoá lạ, sai kiểu, ngoài khoảng → 400 và không ghi khoá nào;
- `ui.window` bị từ chối từ API.

`tests/test_desktop.py`:

- dò app đang chạy trên server giả ở cổng tạm: Product Planner → focus rồi
  thoát; cổng trống → khởi động; chương trình lạ (HTML, 404) → báo lỗi;
  không phản hồi → thông báo server treo;
- hàm kiểm tra vị trí cửa sổ với danh sách màn hình giả;
- bộ theo dõi hình học: `resized` rồi `maximized` không ghi đè cỡ thường;
  lúc đóng khi không phóng to đọc thẳng cửa sổ;
- `closing` với DB lỗi vẫn trả về, không trả `False`.

`tests/test_server.py` (thêm):

- `index.html` phục vụ ra có `window.__ppSettings` đúng nội dung `ui.*`; file
  khác không bị đụng;
- `server_close()` chờ request đang dở xong: một request `ui_settings_set`
  chậm được gửi, gọi shutdown ngay, giá trị vẫn vào DB.

Quét mã nguồn (thêm vào `test_giao_dien.py`):

- `frontend/src` không còn `localStorage`;
- `frontend/index.html` có marker `<meta name="pp-settings">`;
- `app/server.py` không còn `webbrowser` hay `free_port`;
- cổng trong `server.py` khớp proxy trong `vite.config.ts`;
- `requirements.txt` có `openpyxl` và `pywebview`.

### 6.2 Vitest

- có `window.__ppSettings` → áp đúng theme, hình học, trong suốt, làm mờ, nền
  ngay từ lần render đầu, không gọi `ui_settings`;
- không có `__ppSettings` → boot fetch `ui_settings` rồi mới render;
- kéo thanh trượt (`input` liên tiếp) → một lần gửi sau 250ms; thả chuột
  (`change`) → gửi ngay, kèm cả khoá đang chờ;
- đổi theme, đổi nền → gửi ngay;
- nút Mặc định gửi `null` cho `ui.drum`, `ui.panelOp`, `ui.bgBlur`;
- `ui_settings_set` lỗi → toast, giá trị trong phiên vẫn giữ.

Toàn bộ test hiện có phải xanh.

### 6.3 Checklist trên máy Windows

Môi trường dựng tool là Linux, không mở được cửa sổ WebView2 thật. Phần này
người dùng chạy tay:

1. Double-click `.pyw` → cửa sổ riêng, không mở tab trình duyệt.
2. Đổi setting giao diện, dời và đổi cỡ cửa sổ, đóng, mở lại → giữ nguyên.
3. Kéo thanh trượt rồi đóng ngay → giá trị cuối vẫn còn.
4. Phóng to, đóng, mở lại → vẫn phóng to; bỏ phóng to → về đúng cỡ cũ.
5. Đang mở, double-click lần nữa → cửa sổ cũ hiện lên, không có cửa sổ thứ hai.
6. Đóng → Task Manager không còn `pythonw` của app.
7. `chay.py` → cùng cửa sổ riêng, có console, F12 mở DevTools.

---

## 7. Cài đặt và tài liệu

- File mới `requirements.txt`: `openpyxl`, `pywebview>=6.2`.
- README:
  - "Cài một lần" → `pip install -r requirements.txt`;
  - viết lại "Dùng hằng ngày" và "Cần gì để chạy" (thêm WebView2 Runtime);
  - mục mới "Cửa sổ và setting": setting nằm ở đâu, một app, cổng 8760, setting
    cũ trong trình duyệt không mang sang;
  - bỏ các đoạn nói setting nằm trong localStorage;
  - cập nhật số test.

## 8. File đụng tới

| File | Việc |
|---|---|
| `app/desktop.py` | Mới — vòng đời, dò instance, cửa sổ, đóng |
| `app/ui_settings.py` | Mới — danh sách khoá, kiểm tra hợp lệ, đọc/ghi |
| `app/server.py` | Cổng cố định, tách dựng/chạy/dừng, hook focus, nhúng setting vào `index.html`, `run_locked` |
| `app/api.py` | 4 endpoint: `instance`, `focus`, `ui_settings`, `ui_settings_set` |
| `ProductPlanner.pyw`, `chay.py` | Gọi `desktop.main()` |
| `frontend/index.html` | Marker `<meta name="pp-settings">` |
| `frontend/src/services/storage.ts` | Map từ `__ppSettings` + hàng chờ + `flush` |
| `frontend/src/app/store.tsx` | Fetch `ui_settings` chỉ khi không có `__ppSettings` (dev) |
| `frontend/src/cockpit/SizeDial.tsx` | Bỏ ba bộ đếm giờ riêng; `change` → flush |
| `frontend/src/app/store.tsx`, `Backdrop.tsx` | theme, bgMode → `save(…, {flush: true})` |
| `frontend/src/services/api.ts`, `types.ts` | Hai lời gọi mới |
| `requirements.txt`, `README.md` | Cài đặt và tài liệu |
| `web/` | Build lại |
