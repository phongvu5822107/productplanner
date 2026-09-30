# Bugs — Thu về khay hệ thống (2026-09-30)

Tính năng: bấm X thu cửa sổ về khay, chỉ "Thoát hẳn" từ khay mới tắt app.
Spec: `docs/superpowers/specs/2026-09-30-thu-ve-khay-design.md` ·
Plan: `docs/superpowers/plans/2026-09-30-thu-ve-khay.md`

Môi trường lỗi: Windows, Python 3.14, **pywebview 6.2.1** (WinForms + WebView2), pystray.

| # | Lỗi | Phát hiện bởi | Commit sửa |
|---|---|---|---|
| 1 | Icon khay có thể lên trước khi cửa sổ tồn tại | Review code | `2bda3ac` |
| 2 | Bấm Mở ngay sau X, cửa sổ có thể bị ẩn lại | Review code | `2bda3ac` |
| 3 | Mở lại từ khay → cửa sổ **Not Responding** | Kiểm tay trên máy thật | `b9cd162`, `49b3b60` |

---

## Bug 1 — Khay dựng trước khi cửa sổ tồn tại

**Triệu chứng (tiềm ẩn):** bấm "Mở" / "Thoát hẳn" trong khoảng dưới một giây
sau khi mở app → `show()` / `destroy()` gọi vào cửa sổ chưa dựng, ném lỗi.

**Nguyên nhân gốc:** spec giả định `webview.start(func=...)` chạy `func` *sau*
khi vòng lặp giao diện chạy. Sai: `webview/__init__.py` khởi luồng `func`
**trước** `guilib.create_window()`, hai việc chạy song song. Test giả của
`webview.start` gọi `func` sau khi cửa sổ hiện — mã hoá đúng giả định sai, nên
test `test_khay_tao_sau_khi_giao_dien_chay` xanh mà không chứng minh gì.

**Sửa:** `bat_khay` chờ `window.events.shown.wait(CHO_HIEN)` (15 giây) rồi mới
dựng khay; cửa sổ không hiện → không có khay, bấm X là tắt như bản cũ. Test giả
`start()` chạy `func` trên luồng khởi trước khi cửa sổ hiện — đúng thứ tự thật.

**Test canh:** `test_khay_tao_sau_khi_giao_dien_chay` (giờ đỏ được với code cũ),
`test_cua_so_khong_hien_thi_khong_tao_khay`.

## Bug 2 — Bấm Mở ngay sau X bị ẩn lại

**Triệu chứng (tiềm ẩn):** bấm X rồi bấm icon rất nhanh → cửa sổ hiện rồi biến
mất, cờ `an` báo "đang hiện".

**Nguyên nhân gốc:** `hide()` chạy ở luồng phụ (`_nen`) cho khỏi chặn
`FormClosing`. `focus()` lọt vào trước khi luồng phụ chạy → thứ tự thành
show → hide.

**Sửa:** luồng phụ gọi `an_neu_con_an()` — chỉ `hide()` khi cờ `an` vẫn bật.

**Test canh:** `test_mo_ngay_sau_bam_x_thi_khong_an_lai`.

## Bug 3 — Mở lại từ khay: Not Responding

**Triệu chứng:** bấm X → cửa sổ ẩn, icon ở khay. Bấm icon → cửa sổ hiện ra rồi
đứng hình, Windows báo "Not Responding". Console `chay.py` không in lỗi gì.

### Lần sửa 1 — đúng một phần, chưa đủ (`b9cd162`)

Giả thuyết: pystray gọi action của menu **ngay trên luồng bơm thông điệp** của
cửa sổ ẩn top-level giữ icon (đã đọc `pystray/_win32.py`: `WS_POPUP`, không
phải message-only, để nhận `WM_TASKBARCREATED`). Action gọi `show()` =
`Invoke` sang luồng WinForms rồi đứng chờ; Show/Activate gửi đồng bộ
`WM_ACTIVATEAPP` tới mọi cửa sổ top-level của tiến trình, kể cả cửa sổ pystray
→ hai luồng chờ nhau.

Sửa: `tray._rieng()` — action chỉ khởi một luồng daemon rồi trả về ngay.
Test: `test_callback_khong_chay_tren_luong_cua_pystray`.

Kết quả kiểm tay: **vẫn treo.** Giữ lại vì đúng (pystray không bao giờ được
đứng chờ), nhưng không phải nguyên nhân chính.

### Lần sửa 2 — nguyên nhân gốc (`49b3b60`)

Đọc thẳng mã pywebview **đang cài** (`site-packages/webview/platforms/winforms.py`):

```python
def set_on_top(uid, on_top):
    i = BrowserView.instances.get(uid)
    if i:
        i.TopMost = on_top        # ngay trên luồng gọi, không Invoke
```

Đúng lỗi đã báo ở [r0x0r/pywebview#1823](https://github.com/r0x0r/pywebview/issues/1823)
(6.2.1, chưa sửa trong bản phát hành): `on_top` gán `Form.TopMost` không qua
`Invoke`. `focus()` nháy `on_top = True/False` từ luồng khác đúng lúc luồng
giao diện đang kích hoạt lại một WebView2 vừa ẩn → hai luồng chờ nhau mãi.

Vì sao trước đây không lộ: `focus()` cũ chỉ chạy qua `/api/focus` trên cửa sổ
**đang hiện** (double-click `.pyw` lần hai) — không có việc kích hoạt lại
WebView2 sau khi ẩn.

**Sửa:** `desktop._tren_luong_giao_dien(window, fn)` — chạy `fn` bằng
`window.native.Invoke(Func[Type](fn))`. Toàn bộ restore / show / `on_top` của
`focus()` chạy trọn trên luồng giao diện. Chưa có form hoặc đã ở luồng giao
diện thì chạy thẳng. Đã kiểm `_shown_call` của pywebview chỉ chờ
`events.shown` (đã set) nên gọi từ luồng giao diện không tự kẹt.

**Test canh:** `test_focus_chay_tron_tren_luong_giao_dien`.

**Kết quả kiểm tay:** hết treo; cả 6 bước checklist README đạt.

---

## Bài học

1. **Test giả không bắt được lỗi luồng WinForms.** Cả ba lỗi đều lọt qua test
   xanh: bản giả của pywebview/pystray không có luồng giao diện, không có vòng
   bơm thông điệp. Với `desktop.py`/`tray.py`, kiểm tay trên Windows là bắt
   buộc, không phải tuỳ chọn.
2. **Đọc mã của đúng bản đang cài, không phải `master`.** `master` của
   pywebview đã bọc `set_on_top` bằng `InvokeRequired`; bản 6.2.1 thì chưa.
   Phân tích theo `master` sẽ kết luận sai rằng `on_top` an toàn.
3. **Mọi thao tác lên cửa sổ từ luồng ngoài giao diện đi qua
   `_tren_luong_giao_dien`.** Không tin rằng API của pywebview tự Invoke.
4. **Callback của pystray không được đứng chờ luồng giao diện.** Luôn đẩy
   sang luồng riêng (`tray._rieng`).
5. **Khi nâng pywebview:** đọc lại `winforms.py` của bản mới (`set_on_top`,
   `show`, `hide`, `on_closing`) và chạy lại checklist README.
