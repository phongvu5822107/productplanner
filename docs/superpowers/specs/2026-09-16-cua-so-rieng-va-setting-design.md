# Cửa sổ riêng và lưu setting

Ngày 16/09/2026. Trạng thái: đã duyệt thiết kế trong hội thoại, chờ duyệt tài liệu.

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

## 2. Phạm vi

**Làm:**

- Cửa sổ riêng bằng pywebview (WebView2). Đóng cửa sổ là tắt server.
- Cổng cố định 8760. Chỉ một app chạy; mở lần hai thì đưa cửa sổ cũ lên trước.
- Setting giao diện lưu trong SQLite thay vì localStorage.
- Nhớ kích thước, vị trí, trạng thái phóng to của cửa sổ.
- `chay.py` mở cùng cửa sổ riêng, kèm console.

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
   ├─ kết nối bị từ chối            → cổng trống, sang bước 2
   └─ trả thứ khác / lỗi lạ         → hộp thông báo "Cổng 8760 đang bị chương
                                      trình khác dùng" → thoát (mã 2)
2. Chạy server trên 127.0.0.1:8760 trong luồng nền
   (bind thất bại vì hai lần mở cùng lúc → quay lại bước 1, đúng một lần)
3. Đọc ui.window → kiểm tra còn nằm trên màn hình → tạo cửa sổ "Product Planner"
   (không có / nằm ngoài màn hình → 1600×900, căn giữa)
4. webview.start() — chặn tới khi cửa sổ đóng
   sự kiện closing → lấy thay đổi đang chờ từ JS + lưu hình học cửa sổ → ghi DB
5. Cửa sổ đã đóng → tắt server → đóng DB → thoát, cổng được giải phóng
```

### 4.1 Endpoint mới cho vòng đời

| Endpoint | Trả về | Ghi chú |
|---|---|---|
| `instance` | `{"app": "productplanner"}` | Chữ ký để phân biệt với chương trình lạ trên cổng 8760 |
| `focus` | `{"ok": true}` | `restore()` + `show()`, bật tắt nhanh `on_top` để Windows chịu đưa cửa sổ lên. Không có cửa sổ (chạy test, `npm run dev`) thì no-op |

`focus` gọi vào cửa sổ qua một hook do `desktop.py` đăng ký với `server.py`.
`server.py` không import pywebview.

### 4.2 `server.py`

- Bỏ `free_port()` và `webbrowser`. Cổng cố định `PORT = 8760`.
- `serve()` tách thành hai phần: dựng server (trả về đối tượng để dừng được) và
  chạy vòng lặp. `desktop.py` chạy vòng lặp trong luồng nền và gọi
  `shutdown()` khi cửa sổ đóng.
- Proxy của Vite (`frontend/vite.config.ts`) đã trỏ 8760 — giữ nguyên.

### 4.3 Lỗi khởi động

| Tình huống | Phản ứng |
|---|---|
| `import webview` thất bại | Hộp thông báo: "Thiếu thư viện pywebview. Cài bằng: `pip install -r requirements.txt`" |
| `webview.start()` ném lỗi khi dựng cửa sổ (thường là thiếu WebView2 Runtime) | Hộp thông báo kèm nội dung lỗi và link tải WebView2 của Microsoft, tắt server, thoát mã 2 |
| Cổng 8760 bị chương trình lạ chiếm | Hộp thông báo nêu rõ cổng, thoát mã 2 |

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

- **Boot:** `store.tsx` gọi `ui_settings` song song với `meta`/`status`/
  `facets`/`overview`, và **chờ có kết quả mới render**. Kết quả nạp vào một
  Map trong bộ nhớ; `load()` đọc Map đó, đồng bộ như trước.
- **`Backdrop.tsx`** đang đọc `bgMode` ở cấp module, lúc import — trước khi có
  dữ liệu. Chuyển sang đọc khi Map đã nạp.
- **`save()`:** cập nhật Map ngay, đưa khoá vào hàng chờ, gửi `ui_settings_set`
  sau 250ms kể từ lần `save` cuối. Ba bộ đếm giờ riêng trong `SizeDial.tsx` bị
  bỏ — debounce gom về một chỗ.
- **`window.__ppTakePending()`:** trả object các khoá đang chờ và xoá hàng chờ.
- Không còn lời gọi `localStorage` nào trong `frontend/src`.

Lỗi `ui_settings` lúc boot: không chặn app. Dùng giá trị mặc định và hiện toast
cảnh báo — mất setting tệ hơn nhiều so với không mở được app.

### 5.4 Đóng cửa sổ

```
closing
  → pending = window.evaluate_js("window.__ppTakePending()")   (tối đa 1 giây)
  → ui_settings.apply(conn, pending)   ghi thẳng DB, không qua HTTP
  → ghi ui.window
```

Ghi thẳng DB chứ không để JS gửi HTTP: server sắp tắt, request có thể tới sau
khi luồng server đã dừng.

`evaluate_js` lỗi hoặc quá 1 giây → bỏ qua phần đang chờ, vẫn ghi `ui.window`,
vẫn đóng. Lưu setting không bao giờ chặn việc đóng app.

### 5.5 Hình học cửa sổ

- Bộ theo dõi nghe `resized`, `moved`, `maximized`, `restored`. Chỉ cập nhật
  `x, y, width, height` khi cửa sổ **không** phóng to — để lúc bỏ phóng to ở
  lần mở sau, cửa sổ về đúng cỡ thường cũ.
- Lúc mở: vị trí đã lưu hợp lệ khi hình chữ nhật cửa sổ giao với ít nhất một
  màn hình trong `webview.screens` một vùng tối thiểu 100×100px. Không hợp lệ
  (màn ngoài đã rút) → 1600×900 căn giữa màn hình chính. `maximized` vẫn áp.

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
- hàm kiểm tra vị trí cửa sổ với danh sách màn hình giả;
- bộ theo dõi hình học: resize khi phóng to không ghi đè cỡ thường;
- luồng đóng: `evaluate_js` giả trả pending / ném lỗi / quá giờ → DB ghi đúng,
  hàm đóng luôn trả về.

Quét mã nguồn (thêm vào `test_giao_dien.py`):

- `frontend/src` không còn `localStorage`;
- `app/server.py` không còn `webbrowser` hay `free_port`;
- cổng trong `server.py` khớp proxy trong `vite.config.ts`;
- `requirements.txt` có `openpyxl` và `pywebview`.

### 6.2 Vitest

- boot chờ `ui_settings`, áp đúng theme, hình học, trong suốt, làm mờ, nền;
- `save()` gom nhiều thay đổi thành một lần gửi sau 250ms;
- `__ppTakePending()` trả đúng pending rồi xoá hàng chờ;
- nút Mặc định gửi `null` cho `ui.drum`, `ui.panelOp`, `ui.bgBlur`;
- `ui_settings` lỗi lúc boot → app vẫn render, có toast.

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
7. `chay.py` → cùng cửa sổ riêng, có console.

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
| `app/server.py` | Cổng cố định, tách dựng/chạy/dừng, hook focus |
| `app/api.py` | 4 endpoint: `instance`, `focus`, `ui_settings`, `ui_settings_set` |
| `ProductPlanner.pyw`, `chay.py` | Gọi `desktop.main()` |
| `frontend/src/services/storage.ts` | Map trong bộ nhớ + hàng chờ + `__ppTakePending` |
| `frontend/src/app/store.tsx` | Boot chờ `ui_settings` |
| `frontend/src/components/Backdrop.tsx` | Đọc `bgMode` sau khi nạp |
| `frontend/src/cockpit/SizeDial.tsx` | Bỏ ba bộ đếm giờ riêng |
| `frontend/src/services/api.ts`, `types.ts` | Hai lời gọi mới |
| `requirements.txt`, `README.md` | Cài đặt và tài liệu |
| `web/` | Build lại |
