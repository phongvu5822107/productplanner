# Thu về khay hệ thống — Design

Ngày: 2026-09-30 · Trạng thái: **hoàn tất 2026-09-30** — đã triển khai, merge vào `main`, thử tay đạt 6/6 (lỗi treo khi mở lại: `docs/bugs/2026-09-30-thu-ve-khay.md`).

## Mục tiêu

Đổi vòng đời app: **đóng cửa sổ chỉ ẩn giao diện**, server và Tailscale vẫn
chạy, app có icon ở khay hệ thống. **Chỉ tắt hẳn khi chọn "Thoát hẳn" từ khay**
(hoặc khi Windows tắt máy/đăng xuất). Mục đích: điện thoại vẫn vào được qua
link Tailscale khi cửa sổ trên máy đã đóng.

Mô hình theo Electron: `close` → `preventDefault()` + `hide()`, cờ `isQuitting`
cho mọi đường thoát thật.

## Hành vi (đã chốt)

| Thao tác | Kết quả |
|---|---|
| Bấm X | Lưu `ui.window` (luồng phụ) rồi ẩn cửa sổ. Server, Tailscale, trạng thái giao diện (từ khoá, bộ lọc, khung đang mở) giữ nguyên. **Ẩn lặng**, không thông báo |
| Bấm trái icon khay / menu "Mở Product Planner" | Hiện cửa sổ, đưa lên trước — dùng lại `focus()` hiện có |
| Double-click `.pyw` khi app đang ở khay | Như trên, qua đường sẵn có probe → `/api/focus` → `focus()`; không có bản thứ hai |
| Menu "Thoát hẳn" | Bật cờ `dang_thoat`, `window.destroy()` → icon biến mất → chuỗi tắt hiện có của `main()`: ngắt Tailscale → `server.stop()` → ngắt Tailscale lần hai |
| Windows tắt máy / đăng xuất | `GetSystemMetrics(SM_SHUTTINGDOWN)` ≠ 0 → coi như Thoát hẳn, không chặn Windows |
| Không có khay (thiếu pystray/Pillow, tạo icon lỗi, icon không lên trong 5 giây) | **Hành vi cũ**: đóng cửa sổ là tắt hẳn |
| Khay chết giữa chừng (luồng pystray ném lỗi / dừng ngoài ý muốn) | Hiện cửa sổ, chuyển sang "đóng là tắt hẳn" |

Menu khay chỉ có hai mục: **Mở Product Planner** (mặc định, cũng là hành động
bấm trái) và **Thoát hẳn**. Không tự khởi động cùng Windows.

Nguyên tắc an toàn: **không bao giờ có cửa sổ ẩn mà không có icon khay** — đó
là một tiến trình ma không mở lại được, không tắt được.

## Kiến trúc

```
main() ─┬─ server (luồng nền, như cũ)
        └─ _open_window ─ webview.start(func=bat_khay)   luồng chính: cửa sổ
                              └─ bat_khay (luồng pywebview) → tray.create(...)
                                     └─ luồng pystray: icon + menu
```

- **`app/tray.py` (mới)** — module DUY NHẤT import `pystray`/`PIL`, và chỉ
  trong `create()`. `create(on_open, on_quit, on_lost, *, pystray=None,
  image=None) -> Tray | None`: vẽ icon bằng Pillow (không thêm file ảnh), chạy
  `icon.run(setup)` trên luồng riêng, chờ `setup` báo icon đã lên (tối đa 5 giây).
  Lỗi hay quá hạn → `None`. `Tray.stop()` gỡ icon, nuốt lỗi. Luồng pystray kết
  thúc mà không qua `stop()` (hoặc ném lỗi) → gọi `on_lost()`.
- **`app/desktop.py` (sửa)**:
  - `_open_window(url, geometry, debug, make_tray=tray.create, tat_may=dang_tat_may)`.
  - Khay được tạo **sau khi vòng lặp giao diện chạy** (`webview.start(func=...)`),
    vì trước `webview.start()` không được chạm cửa sổ (xem docstring module).
  - Handler `closing` mới: chụp hình học như cũ (`on_closing`, không đổi, vẫn
    luôn trả None) — trừ khi cửa sổ đang ẩn (dùng bản đã chụp lúc ẩn); rồi
    `nen_an()` quyết định: có khay **và** chưa `dang_thoat` **và** không tắt
    máy → trả `False` (huỷ đóng) và ẩn.
  - **Ẩn và ghi DB đều qua `_nen()`** (luồng daemon). pywebview chạy handler
    `closing` ĐỒNG BỘ ngay trong `FormClosing` trên luồng giao diện
    (`should_lock=True`, đã đọc `webview/event.py`). Gọi `hide()` ngay giữa một
    `FormClosing` đang bị huỷ là rủi ro không cần thiết; đẩy sang luồng phụ thì
    `hide()` (`Invoke`) chạy sau khi handler đã trả về. Ghi `ui.window` phải chờ
    `_LOCK` — không được làm đơ cửa sổ.
  - `focus()` bật lại `an = False`. Sau khi `webview.start()` trả về: ghi
    `ui.window` như cũ rồi `tray.stop()`.
  - `dang_tat_may()`: Windows → `user32.GetSystemMetrics(0x2000)`; nơi khác
    hoặc lỗi → `False`.
  - `main()` **không đổi**.
- **`requirements.txt`**: thêm `pystray`, `Pillow`.

## Lỗi và trường hợp biên

| Tình huống | Xử lý |
|---|---|
| Request đang giữ `_LOCK` lúc bấm X | Ẩn ngay; ghi `ui.window` ở luồng phụ, chờ khoá |
| Thoát hẳn khi cửa sổ đang ẩn | `destroy()` → `closing` → `dang_thoat` → cho đóng; không đọc lại hình học cửa sổ ẩn |
| Explorer khởi động lại | pystray tự gắn lại icon (`WM_TASKBARCREATED`) |
| Bấm X khi phóng to / thu nhỏ | Ẩn giữ nguyên trạng thái; mở lại qua `focus()` (thu nhỏ thì restore, phóng to giữ nguyên) |
| Tailscale rớt khi đang ẩn | Lần dò 15 giây vẫn chạy trong WebView ẩn; popup nằm sẵn, thấy khi mở lại |
| Tắt máy | Chuỗi tắt Tailscale có thể bị Windows cắt ngang — như hiện nay |
| RAM | WebView2 ẩn vẫn giữ ~150–300MB — chấp nhận, đổi lấy "mở lại y nguyên" |

**Phải kiểm trên máy thật** (không test tự động được):

1. Bản pywebview đang cài: handler `closing` trả `False` thì huỷ đóng (mã nguồn
   mới nhất: `args.Cancel = True`). Nếu không → hook `FormClosing` qua
   `window.native` (ghi rõ trong plan).
2. Tắt máy khi app ở khay: Windows không báo "đang ngăn tắt máy".

## Kiểm thử

- `tests/test_tray.py` (mới), pystray giả: menu đúng hai mục, mục Mở là
  `default`, bấm gọi `on_open`/`on_quit`; `stop()` gỡ icon và không gọi
  `on_lost`; luồng chết ngoài ý muốn → `on_lost`; thiếu pystray / ảnh lỗi /
  icon không lên → `None`; ảnh thật (khi có Pillow) 64×64 RGBA.
- `tests/test_desktop.py` (sửa `TestMoCuaSo`), khay giả: bấm X → huỷ đóng + ẩn
  + ghi `ui.window`; ẩn khi `_LOCK` bị giữ không đơ; Thoát hẳn khi ẩn → đóng;
  tắt máy → đóng; không có khay → đóng như cũ; khay chết → hiện cửa sổ, lần
  sau đóng là tắt; Mở từ khay → hiện; khay tạo trong `func` của start; thoát →
  `tray.stop()`. Mọi test cũ giữ nguyên (khay giả trả `None`).
- `tests/test_giao_dien.py`: `requirements.txt` có `pystray`, `Pillow`;
  `pystray`/`PIL` chỉ được import trong `app/tray.py`.
- Thử tay (ghi vào README): bấm X → ẩn, điện thoại vẫn vào; bấm icon → hiện y
  nguyên; double-click `.pyw` → hiện; Thoát hẳn → icon mất, link chết; tắt máy
  → không bị chặn; restart Explorer → icon quay lại.

## Tài liệu

README: "Dùng hằng ngày" (đóng = thu về khay, thoát từ khay), bảng Tailscale
(dòng "Đóng cửa sổ" → "Thoát hẳn"), "Cần gì để chạy" (hai gói mới), sơ đồ module
(`tray.py`), cấu trúc thư mục, số test, checklist thử tay.

## Ngoài phạm vi

Tự khởi động cùng Windows; thêm mục vào menu khay (Tailscale, copy link, Clone);
thông báo khi ẩn; chạy server không mở cửa sổ ngay từ đầu.
