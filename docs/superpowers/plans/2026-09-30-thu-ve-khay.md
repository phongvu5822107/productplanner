# Thu về khay hệ thống — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đóng cửa sổ chỉ ẩn giao diện; server + Tailscale chạy tiếp với icon ở khay; chỉ "Thoát hẳn" từ khay (hoặc Windows tắt máy) mới tắt app.
**Architecture:** `app/tray.py` mới bọc pystray (module duy nhất import pystray/PIL). `desktop._open_window` tạo khay trong `webview.start(func=...)`, handler `closing` huỷ đóng + ẩn khi có khay, cờ `dang_thoat` cho mọi đường thoát thật. `main()` và chuỗi tắt không đổi.
**Tech Stack:** Python 3.10 · pywebview ≥ 6.2 · pystray · Pillow · unittest
**Spec:** `docs/superpowers/specs/2026-09-30-thu-ve-khay-design.md`

## Global Constraints

- `pystray` và `PIL` chỉ được import trong `app/tray.py`, và chỉ bên trong hàm (import ở đầu module làm hỏng mọi test khi chưa cài).
- `webview` vẫn chỉ được import trong `app/desktop.py`.
- Không bao giờ có cửa sổ ẩn mà không có icon khay: không có khay → đóng là tắt hẳn như cũ.
- Handler `closing` chạy trên luồng giao diện: không lấy `server._LOCK`, không gọi `window.hide()` trực tiếp — mọi việc đó qua `desktop._nen()`.
- `on_closing()` hiện có giữ nguyên hợp đồng: luôn trả `None`.
- Chuỗi hiển thị tiếng Việt. Menu khay: đúng `"Mở Product Planner"` (default) và `"Thoát hẳn"`. Tooltip icon: `"Product Planner"`.
- Chạy test từ thư mục `productplanner/`: `python -m unittest …`.
- **Git trên thư mục đồng bộ này không xoá được file** (`index.lock` bị bỏ lại, git lần sau báo có tiến trình khác). Trước commit đầu tiên: xin quyền xoá cho thư mục `productplanner` (một lần). Không có quyền → không commit, gom thay đổi và để người dùng commit; lock sót lại thì chuyển vào `to_delete/git-lock-rac/`.

## Review Focus

1. **pywebview đang cài không huỷ đóng khi handler trả `False`** → cửa sổ đóng thật, app tắt (an toàn nhưng tính năng không chạy). Không test tự động được — Task 2 Step 7 kiểm tay trên máy thật; hỏng thì chuyển sang hook `window.native.FormClosing` (`args.Cancel = True`).
2. **Icon không bao giờ lên** (pystray treo, Explorer chưa sẵn sàng) mà cửa sổ vẫn ẩn → tiến trình ma. `create()` chờ `setup` tối đa `timeout` rồi trả `None`. *Task 1: `test_icon_khong_len_trong_han_thi_none`.*
3. **Bấm X trước khi khay kịp lên** (khay tạo trong luồng `func`, có thể mất tới 5 giây) → phải đóng thật, không ẩn. *Task 2: `test_khong_co_khay_thi_dong_nhu_cu` phủ đúng trạng thái `khay is None`.*
4. **Bấm "Thoát hẳn" hai lần** (người dùng sốt ruột vì chuỗi tắt Tailscale mất vài giây) → `destroy()` lần hai trên cửa sổ đã huỷ có thể ném. *Task 2: `test_thoat_han_hai_lan_chi_destroy_mot_lan`.*
5. **`stop()` bị hiểu nhầm là khay chết** → lúc thoát lại bật cửa sổ lên. *Task 1: `test_stop_khong_goi_on_lost`.*

---

### Task 1: `app/tray.py` + phụ thuộc

**Files:**
- Create: `app/tray.py`
- Create: `tests/test_tray.py`
- Modify: `requirements.txt` (thêm hai dòng `pystray`, `Pillow`)
- Modify: `tests/test_giao_dien.py` (class `TestCuaSoRieng`)

**Interfaces:**
- Produces:
  - `tray.TITLE = "Product Planner"`
  - `tray.make_image(size: int = 64) -> PIL.Image.Image` — RGBA, vẽ bằng `ImageDraw` (hình tròn màu hoa anh đào, không file ảnh).
  - `tray.create(on_open, on_quit, on_lost, *, pystray=None, image=None, timeout=5.0) -> Tray | None` — `pystray=None` → `import pystray`; `image=None` → `make_image()`. Mọi callback không tham số.
  - `class Tray` với `stop() -> None` (idempotent, nuốt lỗi).
  - Hành vi: `Icon("productplanner", image, TITLE, Menu(MenuItem("Mở Product Planner", …, default=True), MenuItem("Thoát hẳn", …)))`; action của pystray nhận `(icon, item)`. `icon.run(setup)` trên luồng daemon; `setup` đặt `icon.visible = True` rồi báo sẵn sàng. `run` ném lỗi hoặc không báo sẵn sàng trong `timeout` → `icon.stop()` (nuốt lỗi) và trả `None` — ném lỗi thì trả ngay, không chờ hết hạn. Sau khi đã sẵn sàng, `run` kết thúc (trả về hoặc ném) mà không qua `Tray.stop()` → gọi `on_lost()`.

- [x] **Step 1: Viết test đỏ `tests/test_tray.py`**

Pystray giả dựng bằng `types.SimpleNamespace(Icon=…, Menu=…, MenuItem=…)`:

```python
class _MenuItem:
    def __init__(self, text, action, default=False):
        self.text, self.action, self.default = text, action, default

class _Icon:
    # kieu: "chay" (setup rồi chờ stop) | "chet" (setup rồi trả về ngay)
    #       | "loi" (ném trước setup) | "treo" (không gọi setup, chờ stop)
    def __init__(self, name, icon, title, menu): ...  # lưu lại, stopped = Event()
    def run(self, setup=None): ...
    def stop(self): self.stopped.set()
```

Test (mỗi test một `create(..., pystray=gia, image=object(), timeout=...)`):
- `test_menu_hai_muc_mo_la_mac_dinh`: `[i.text for i in items] == ["Mở Product Planner", "Thoát hẳn"]`; `items[0].default is True`; `icon.title == "Product Planner"`.
- `test_bam_mo_va_thoat_goi_dung_callback`: `items[0].action(icon, items[0])` → `on_open` gọi 1 lần; `items[1].action(...)` → `on_quit` gọi 1 lần.
- `test_icon_hien_sau_setup`: `icon.visible is True` khi `create` trả về.
- `test_stop_go_icon_va_idempotent`: `t.stop(); t.stop()` → `icon.stopped.is_set()`, không ném.
- `test_stop_khong_goi_on_lost`: `t.stop()`, chờ luồng kết thúc (join ≤ 1s) → `on_lost` không được gọi.
- `test_luong_chet_ngoai_y_muon_goi_on_lost`: kiểu `"chet"` → trong 1s `on_lost` được gọi đúng 1 lần.
- `test_run_nem_loi_thi_none_ngay`: kiểu `"loi"`, `timeout=5` → trả `None` trong < 1s.
- `test_icon_khong_len_trong_han_thi_none`: kiểu `"treo"`, `timeout=0.2` → `None`, và `icon.stopped.is_set()`.
- `test_thieu_pystray_thi_none`: `mock.patch.dict(sys.modules, {"pystray": None})`, gọi không truyền `pystray` → `None`.
- `test_anh_loi_thi_none`: `image` là callable? Không — truyền `pystray=gia` và patch `tray.make_image` ném `RuntimeError` → `None`.
- `test_make_image_64_rgba` (`@unittest.skipUnless(importlib.util.find_spec("PIL"), "chưa cài Pillow")`): `img.size == (64, 64)`, `img.mode == "RGBA"`.

Trong `tests/test_giao_dien.py::TestCuaSoRieng`:
- `test_requirements_co_openpyxl_va_pywebview` thêm: `assertIn("pystray", req)`, `assertIn("Pillow", req)`.
- `test_chi_tray_import_pystray_va_pil`: với mọi `app/*.py` khác `tray.py`, nội dung không khớp `r"^\s*(import|from)\s+(pystray|PIL)\b"` (re.M).

- [x] **Step 2: Chạy, xác nhận đỏ**

Run: `python -m unittest tests.test_tray tests.test_giao_dien.TestCuaSoRieng -v`
Expected: `test_tray` lỗi `ImportError: cannot import name 'tray'`; test requirements FAIL vì thiếu `pystray`.

- [x] **Step 3: Cài `app/tray.py` theo Interfaces; thêm `pystray`, `Pillow` vào `requirements.txt`**

Docstring module ghi: vì sao chỉ module này import pystray/PIL, vì sao chờ `setup` (không để cửa sổ ẩn khi icon chưa lên), vì sao `stop()` phải bật cờ TRƯỚC `icon.stop()` (để luồng kết thúc không bị đọc thành khay chết). Lỗi in ra `stderr` dạng `Không có icon khay: {exc}`.

- [x] **Step 4: Chạy, xác nhận xanh**

Run: `python -m unittest tests.test_tray tests.test_giao_dien -v`
Expected: tất cả PASS (`test_make_image_64_rgba` SKIP nếu máy chạy test chưa có Pillow).

- [x] **Step 5: Commit**

```bash
git add app/tray.py tests/test_tray.py requirements.txt tests/test_giao_dien.py
git commit -m "Khay hệ thống: app/tray.py bọc pystray, icon vẽ bằng Pillow"
```

---

### Task 2: `desktop.py` — ẩn khi bấm X, thoát hẳn từ khay

**Files:**
- Modify: `app/desktop.py` (docstring "Vòng đời" đầu file; `_open_window` dòng 323–362; thêm `_nen`, `dang_tat_may`, `nen_an`)
- Test: `tests/test_desktop.py` (`_CuaSoWebview`, `TestMoCuaSo._webview`, `TestMoCuaSo._mo`, test mới)

**Interfaces:**
- Consumes: `tray.create(on_open, on_quit, on_lost) -> Tray | None`, `Tray.stop()` (Task 1).
- Produces:
  - `desktop._nen(fn, *args) -> None` — chạy `fn(*args)` trên luồng daemon mới.
  - `desktop.dang_tat_may() -> bool` — Windows: `bool(ctypes.windll.user32.GetSystemMetrics(0x2000))`; nơi khác hoặc lỗi → `False`.
  - `desktop.nen_an(co_khay: bool, dang_thoat: bool, tat_may: bool) -> bool` — `co_khay and not dang_thoat and not tat_may`.
  - `desktop._open_window(url, geometry, debug, make_tray=tray.create, tat_may=dang_tat_may)` — `make_tray` được gọi bằng keyword `on_open=, on_quit=, on_lost=`, và CHỈ bên trong `func` truyền cho `webview.start(func=..., debug=debug)`.

Trạng thái trong `_open_window`: `an` (đang ẩn), `dang_thoat`, `khay` (Tray | None).
- `closing`: nếu không `an` → `on_closing(tracker, chup.append, window)` như cũ. Rồi nếu `nen_an(khay is not None, dang_thoat, tat_may())` → `an = True`, `_nen(_ghi_ui_window, chup[-1] if chup else None)`, `_nen(window.hide)`, trả `False`; ngược lại trả `None`.
- `focus()` hiện có: thêm `an = False`.
- `on_open` = `focus`. `on_quit`: đã `dang_thoat` thì bỏ qua; không thì `dang_thoat = True` rồi `window.destroy()` (lỗi in stderr). `on_lost`: `khay = None` rồi `focus()` (lỗi in stderr).
- Sau `webview.start()` (trong `finally` cùng chỗ `set_focus_hook(None)`): `khay.stop()` nếu có. Rồi `_ghi_ui_window(...)` như cũ.

- [x] **Step 1: Sửa fixture test (chưa đổi hành vi)**

- `_CuaSoWebview`: thêm `hide()` → `self.goi.append("hide")`; `destroy()` → `self.goi.append("destroy")` rồi `self.huy_luc_destroy = self.events.closing.set()`.
- `TestMoCuaSo._webview.start`: đổi thành `def start(func=None, **_)`: `self.window.hien = True`; nếu có `func` thì gọi `func()`; rồi `trong_start(self.window)`.
- `TestMoCuaSo._mo(self, trong_start, make_tray=None, tat_may=lambda: False, dong_bo=True)`: `make_tray=None` → `lambda **kw: None`; `dong_bo=True` → patch `desktop._nen` thành `lambda fn, *a: fn(*a)`. Gọi `desktop._open_window(url, None, False, make_tray=..., tat_may=...)`.
- Khay giả:

```python
class _KhayGia:
    def __init__(self): self.cb, self.dung, self.hien_luc_tao = None, False, None
    def tao(self, cua_so=None, **cb): ...   # lưu cb; ghi window.hien lúc được gọi
    def stop(self): self.dung = True
```

- [x] **Step 2: Viết test đỏ trong `TestMoCuaSo`**

Mỗi test dùng `khay = _KhayGia()`, `self._mo(trong_start, make_tray=khay.tao)` trừ khi ghi khác:
- `test_bam_x_co_khay_thi_huy_dong_an_va_ghi_ui_window`: `closing.set()` trả `True`; `"hide" in goi`; `_ui_window() == _win(x=160, y=90, width=1600, height=900)`.
- `test_bam_x_khi_lock_bi_giu_khong_do` (`dong_bo=False`): giữ `server._LOCK`, `closing.set()` trên luồng phụ xong trong 2s; nhả khoá; trong 2s `_ui_window()` khác `None`.
- `test_thoat_han_khi_dang_an_thi_dong_va_go_icon`: `closing.set()`; `khay.cb["on_quit"]()` → `"destroy" in goi`, `self.window.huy_luc_destroy is False`; sau `_mo` → `khay.dung is True`.
- `test_thoat_han_hai_lan_chi_destroy_mot_lan`: gọi `on_quit` hai lần → `goi.count("destroy") == 1`.
- `test_tat_may_thi_dong_that` (`tat_may=lambda: True`): `closing.set()` trả `False`; `"hide" not in goi`.
- `test_khong_co_khay_thi_dong_nhu_cu` (`make_tray` mặc định trả `None`): `closing.set()` trả `False`; `"hide" not in goi`.
- `test_khay_chet_thi_hien_cua_so_va_dong_la_tat`: `on_lost()` → `"show" in goi`; `closing.set()` trả `False`.
- `test_mo_tu_khay_thi_hien`: `closing.set()`; `on_open()` → `"show"` xuất hiện sau `"hide"`.
- `test_khay_tao_sau_khi_giao_dien_chay`: `khay.hien_luc_tao is True`.
- `test_nen_an_bang_chan_tri`: `nen_an(True, False, False)` là `True`; ba tổ hợp còn lại có một điều kiện hỏng đều `False`.
- `test_dang_tat_may_la_bool_va_false_luc_binh_thuong`: `desktop.dang_tat_may() is False`.

Mọi test cũ trong file phải vẫn chạy nguyên văn.

- [x] **Step 3: Chạy, xác nhận đỏ**

Run: `python -m unittest tests.test_desktop -v`
Expected: test mới FAIL/ERROR (`_open_window() got an unexpected keyword argument 'make_tray'`); test cũ PASS.

- [x] **Step 4: Cài theo Interfaces**

Cập nhật sơ đồ "Vòng đời" trong docstring đầu `desktop.py`: nhánh `closing` → (có khay, không thoát, không tắt máy) → ẩn; khay "Thoát hẳn" → `destroy` → như cũ. Thêm một đoạn vì sao `hide()` và ghi DB đi qua `_nen()`.

- [x] **Step 5: Chạy, xác nhận xanh**

Run: `python -m unittest tests.test_desktop -v`
Expected: tất cả PASS.

- [x] **Step 6: Toàn bộ test Python**

Run: `python -m unittest discover -s tests`
Expected: `OK` (có thể kèm `skipped`); ghi lại tổng số test cho Task 3.

- [x] **Step 7: Kiểm tay trên Windows (Review Focus 1)**

> **Kết quả 2026-09-30 (pywebview 6.2.1):** bấm X huỷ đóng được. Mở lại từ khay lộ lỗi treo (Not Responding) — nguyên nhân và cách sửa ở `docs/bugs/2026-09-30-thu-ve-khay.md` (`b9cd162`, `49b3b60`). Sau sửa: đạt cả 6 bước checklist README.

`pip install -r requirements.txt`, chạy `python chay.py`, bấm X. Đạt: cửa sổ biến mất, icon ở khay, `http://127.0.0.1:8760` vẫn trả trang. Không đạt (app tắt) → ghi lại bản `pywebview` (`pip show pywebview`), dừng, báo người dùng trước khi chuyển sang hook `window.native.FormClosing`.

- [x] **Step 8: Commit**

```bash
git add app/desktop.py tests/test_desktop.py
git commit -m "Desktop: bấm X thu về khay, Thoát hẳn từ khay, tắt máy không bị chặn"
```

---

### Task 3: README

**Files:**
- Modify: `README.md`

- [x] **Step 1: Sửa các mục**

- **Sơ đồ nhanh → Sơ đồ module**: thêm nhánh `app/tray.py  icon khay (pystray): Mở · Thoát hẳn` dưới `desktop.py`.
- **Cài một lần**: sau `pip install -r requirements.txt` ghi rõ bản cài trước đây phải chạy lại lệnh này (có hai gói mới).
- **Dùng hằng ngày**: thay "Đóng cửa sổ là tắt hẳn — không còn server chạy ngầm" bằng: bấm X là thu về khay (server + Tailscale chạy tiếp, giao diện giữ nguyên); bấm icon hoặc double-click `.pyw` để mở lại; **Thoát hẳn** ở menu chuột phải icon là tắt thật; thiếu `pystray`/`Pillow` thì quay về đóng là tắt. Ghi WebView2 ẩn vẫn giữ RAM.
- **Truy cập từ xa**: dòng bảng "Đóng cửa sổ" → "Thoát hẳn (khay) / tắt máy"; thêm câu: đóng cửa sổ KHÔNG còn ngắt Tailscale. "Thử lần đầu" bước 6 → "Bật lại, rồi **Thoát hẳn** từ khay → link không vào được nữa".
- **Cửa sổ và setting**: `ui.window` được lưu mỗi lần ẩn và lúc thoát.
- Thêm mục **Khay hệ thống — thử lần đầu** với checklist 6 bước của spec (bấm X; bấm icon; double-click `.pyw`; Thoát hẳn; tắt máy; restart Explorer).
- **Chạy kiểm thử**: tổng số test Python theo Task 2 Step 6; bảng: thêm dòng `test_tray.py`, cập nhật số test `test_desktop.py`, `test_giao_dien.py` (đếm bằng `grep -c "def test_"`).
- **Cần gì để chạy**: thêm `pystray`, `Pillow`.
- **Cấu trúc thư mục**: thêm `tray.py`; `requirements.txt ← openpyxl, pywebview, pystray, Pillow`; số test.

- [x] **Step 2: Kiểm**

Run: `grep -n "Đóng cửa sổ là tắt hẳn\|432 test\|đóng cửa sổ tool" README.md`
Expected: không dòng nào. Số test trong README khớp output Task 2 Step 6.

- [x] **Step 3: Commit**

```bash
git add README.md
git commit -m "README: thu về khay, thoát hẳn từ khay, checklist thử tay"
```
