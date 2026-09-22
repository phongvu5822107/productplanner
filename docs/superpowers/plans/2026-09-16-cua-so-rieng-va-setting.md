# Cửa sổ riêng và lưu setting — Kế hoạch triển khai

> **Trạng thái: ĐÃ SHIP — đối soát 2026-09-18.**
> Bằng chứng: `app/ui_settings.py` + 2 route; `server.py` `PORT = 8760`,
> `APP_SIGNATURE`, `SETTINGS_MARKER`; `app/desktop.py` (`main`, `_open_window`, `notify`);
> `ProductPlanner.pyw`, `chay.py`, `requirements.txt`; `__ppSettings` ở frontend;
> `tests/test_desktop.py` (54) + `tests/test_ui_settings.py` (23) xanh.
> Commit: `af110fc`, `f7af485`, `96295a4`, `96bc4ff`, `92d9bff`, `f131c4d`,
> `d0f1b1e`, `c8875b1`, `fc95ab2`.
> **Ngoại lệ:** Task 8 Step 4 (gửi checklist Windows cho người dùng) để trống theo
> đúng ghi chú "không tự tick" trong plan.


> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Product Planner mở trong cửa sổ riêng (pywebview/WebView2), đóng cửa sổ là tắt server, chỉ một app chạy trên cổng 8760, setting giao diện và hình học cửa sổ lưu trong SQLite.

**Architecture:** `app/desktop.py` là điểm vào mới: dò app đang chạy → dựng server trong luồng nền → tạo cửa sổ → `webview.start()` → tắt server. Setting đi qua module `app/ui_settings.py` (kiểm tra hợp lệ + đọc/ghi bảng `settings`), được server nhúng vào `index.html` lúc phục vụ để frontend đọc đồng bộ, và được frontend ghi qua endpoint `ui_settings_set` — gửi ngay khi thả chuột, gom 250ms khi đang kéo.

**Tech Stack:** Python 3.10+ (stdlib `http.server`, `sqlite3`, `ctypes`), pywebview ≥ 6.2 (pythonnet 3.1, WebView2), React 19 + Vite 7 + Vitest 3, TypeScript 5.9.

**Spec:** `docs/superpowers/specs/2026-09-16-cua-so-rieng-va-setting-design.md`

## Global Constraints

- Cổng cố định `8760`; `frontend/vite.config.ts` proxy đã trỏ `http://127.0.0.1:8760`, không đổi.
- Chỉ Python được ghi `ui.window`; API từ chối khoá này.
- `ui.panelOp` trong `0–100`, `ui.bgBlur` trong `0–30`, `ui.theme` ∈ `{"light","dark"}`, `ui.bgMode` ∈ `{"video","image"}`.
- `frontend/src` không còn `localStorage`; `app/server.py` không còn `webbrowser`, `free_port`.
- Thiếu pywebview → hộp thông báo rồi thoát, **không** quay về mở trình duyệt.
- Handler `closing` không bao giờ trả về `False`; lỗi lưu setting không chặn việc đóng.
- `server.py` không import pywebview. `api.py` không biết gì về cửa sổ.
- Tên hàm/biến, chú thích, thông báo: tiếng Việt, theo phong cách các module hiện có.

## Ghi chú môi trường (cho người thực thi trong session này)

- Repo thật nằm ở thư mục người dùng (mount `$HOME/mnt/Product Agentic/productplanner`). Môi trường không xoá được file, nên `git commit` để lại `.git/HEAD.lock` và `tmp_obj_*`. Sau mỗi commit: chuyển các file đó vào `$HOME/mnt/Product Agentic/to_delete/productplanner-git-rac/.git/`. Commit bằng `git -c core.createObject=rename -c maintenance.auto=false -c gc.auto=0 commit …`.
- Test Python chạy trên bản sao `$HOME/pp` (đã có `frontend/node_modules`); đồng bộ bằng `rsync -a --delete --exclude data --exclude frontend/node_modules --exclude __pycache__ --exclude outputs <repo>/ $HOME/pp/` trước khi chạy, và chép ngược từng file đã sửa về repo trước khi commit. `data/` không được chép sang.
- File `.pyw`/console trên Windows không kiểm được ở đây; mục "Checklist trên máy Windows" ở cuối do người dùng chạy.

---

## Cấu trúc file

| File | Trách nhiệm |
|---|---|
| `app/ui_settings.py` (mới) | Danh sách khoá `ui.*`, kiểm tra hợp lệ, `read_all`, `apply` |
| `app/api.py` | Thêm `ui_settings`, `ui_settings_set` vào `ROUTES` |
| `app/server.py` | `PORT`, `LIFECYCLE` (`instance`, `focus`), `set_focus_hook`, `run_locked`, `build/run/stop`, nhúng setting vào `index.html` |
| `app/desktop.py` (mới) | `probe`, `request_focus`, `notify`, `fits_screen`, `GeometryTracker`, `on_closing`, `main` |
| `ProductPlanner.pyw`, `chay.py` | Gọi `desktop.main()` |
| `requirements.txt` (mới) | `openpyxl`, `pywebview>=6.2` |
| `frontend/index.html` | `<meta name="pp-settings">` |
| `frontend/src/services/storage.ts` | Map từ `window.__ppSettings`, hàng chờ, `flushSettings`, `seedSettings` |
| `frontend/src/services/api.ts`, `types.ts` | `uiSettings`, `uiSettingsSet` |
| `frontend/src/app/store.tsx` | Fallback dev fetch `ui_settings`; toast khi ghi lỗi |
| `frontend/src/components/Backdrop.tsx`, `cockpit/SizeDial.tsx` | `save(…, {flush:true})`, bỏ ba timer, `onRelease` |
| `frontend/src/test/{setup,server,app.test}.ts(x)` | Mock hai endpoint, thay assertion localStorage |
| `tests/test_ui_settings.py`, `tests/test_desktop.py` (mới), `tests/test_server.py`, `tests/test_phuc_vu_build.py`, `tests/test_giao_dien.py` | Kiểm thử |
| `README.md`, `web/` | Tài liệu, bản build |

---

### Task 1: Module `ui_settings` — khoá, kiểm tra hợp lệ, đọc/ghi

**Files:**
- Create: `app/ui_settings.py`
- Test: `tests/test_ui_settings.py`

**Interfaces:**
- Produces:
  - `FRONTEND_KEYS: frozenset[str]` = 5 khoá frontend; `WINDOW_KEY = "ui.window"`
  - `validate(key: str, value) -> object` — trả giá trị đã chuẩn hoá, ném `ValueError(msg)` nếu sai
  - `read_all(conn) -> dict[str, object]` — mọi khoá `ui.*` đang có, đã `json.loads`
  - `apply(conn, values: dict, *, allow_window=False) -> dict` — kiểm tra **tất cả** trước, rồi mới ghi; `None` là xoá; commit; trả về `read_all`

- [x] **Step 1: Viết test đỏ**

```python
"""Kiểm thử app/ui_settings.py: khoá hợp lệ, khoảng giá trị, đọc/ghi khứ hồi."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import db, ui_settings as U  # noqa: E402


class TestKiemTraHopLe(unittest.TestCase):
    def test_theme_chi_nhan_hai_gia_tri(self):
        self.assertEqual(U.validate("ui.theme", "dark"), "dark")
        with self.assertRaises(ValueError):
            U.validate("ui.theme", "blue")

    def test_bg_mode_chi_nhan_hai_gia_tri(self):
        self.assertEqual(U.validate("ui.bgMode", "image"), "image")
        with self.assertRaises(ValueError):
            U.validate("ui.bgMode", "gif")

    def test_panel_op_trong_khoang_0_100(self):
        self.assertEqual(U.validate("ui.panelOp", 55), 55)
        for bad in (-1, 101, "55", True, None):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                U.validate("ui.panelOp", bad)

    def test_bg_blur_trong_khoang_0_30(self):
        self.assertEqual(U.validate("ui.bgBlur", 12.5), 12.5)
        with self.assertRaises(ValueError):
            U.validate("ui.bgBlur", 31)

    def test_drum_la_dict_bon_so_duong_co_the_thieu(self):
        self.assertEqual(U.validate("ui.drum", {"W": 760, "ANG": 28}), {"W": 760, "ANG": 28})
        for bad in ({}, {"W": -1}, {"W": "760"}, {"X": 1}, [760], {"W": float("nan")}):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                U.validate("ui.drum", bad)

    def test_window_dung_hinh_dang(self):
        ok = {"x": -5, "y": 0, "width": 1600, "height": 900, "maximized": False}
        self.assertEqual(U.validate("ui.window", ok), ok)
        for bad in ({"x": 0}, {**ok, "width": 100}, {**ok, "maximized": 1}, {**ok, "extra": 1}):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                U.validate("ui.window", bad)

    def test_khoa_la_bi_tu_choi(self):
        with self.assertRaises(ValueError):
            U.validate("ui.font", "x")
        with self.assertRaises(ValueError):
            U.validate("source_path", "x")


class TestDocGhi(unittest.TestCase):
    def setUp(self):
        self.conn = db.open_db(":memory:")

    def tearDown(self):
        self.conn.close()

    def test_rong_thi_tra_dict_rong(self):
        self.assertEqual(U.read_all(self.conn), {})

    def test_khu_hoi(self):
        U.apply(self.conn, {"ui.theme": "dark", "ui.drum": {"W": 800}})
        self.assertEqual(U.read_all(self.conn), {"ui.theme": "dark", "ui.drum": {"W": 800}})

    def test_ghi_mot_phan_khong_mat_khoa_khac(self):
        U.apply(self.conn, {"ui.theme": "dark", "ui.panelOp": 40})
        U.apply(self.conn, {"ui.panelOp": 60})
        self.assertEqual(U.read_all(self.conn), {"ui.theme": "dark", "ui.panelOp": 60})

    def test_none_la_xoa_khoa(self):
        U.apply(self.conn, {"ui.panelOp": 40})
        U.apply(self.conn, {"ui.panelOp": None})
        self.assertEqual(U.read_all(self.conn), {})

    def test_mot_khoa_sai_thi_khong_ghi_khoa_nao(self):
        U.apply(self.conn, {"ui.theme": "light"})
        with self.assertRaises(ValueError):
            U.apply(self.conn, {"ui.theme": "dark", "ui.panelOp": 500})
        self.assertEqual(U.read_all(self.conn), {"ui.theme": "light"})

    def test_window_bi_tu_choi_khi_khong_cho_phep(self):
        win = {"x": 0, "y": 0, "width": 1600, "height": 900, "maximized": False}
        with self.assertRaises(ValueError):
            U.apply(self.conn, {"ui.window": win})
        self.assertEqual(U.apply(self.conn, {"ui.window": win}, allow_window=True),
                         {"ui.window": win})

    def test_khong_dung_toi_setting_khac(self):
        db.set_setting(self.conn, "source_path", "C:/x.xlsx")
        U.apply(self.conn, {"ui.theme": "dark"})
        self.assertEqual(db.get_setting(self.conn, "source_path"), "C:/x.xlsx")
        self.assertNotIn("source_path", U.read_all(self.conn))

    def test_gia_tri_hong_trong_db_bi_bo_qua(self):
        db.set_setting(self.conn, "ui.theme", "{khong-phai-json")
        self.conn.commit()
        self.assertEqual(U.read_all(self.conn), {})


if __name__ == "__main__":
    unittest.main()
```

- [x] **Step 2: Chạy, xác nhận đỏ**

Run: `python3 -m unittest tests.test_ui_settings -v 2>&1 | tail -3`
Expected: `ModuleNotFoundError: No module named 'app.ui_settings'`

- [x] **Step 3: Viết `app/ui_settings.py`**

```python
"""Setting giao diện lưu trong bảng `settings`, khoá `ui.*`, giá trị JSON.

Một chỗ duy nhất biết khoá nào hợp lệ và giá trị nào chấp nhận được. API và
desktop.py đều đi qua đây — không ai ghi thẳng `ui.*` bằng set_setting.

Vì sao kiểm tra chặt: giá trị đi thẳng vào biến CSS và vào kích thước cửa sổ
lúc khởi động. Một `ui.window` có width=0 là một cửa sổ không nhìn thấy, và
người dùng không có cách nào sửa nó ngoài việc xoá DB.
"""
import json
import math

from . import db as D

PREFIX = "ui."
WINDOW_KEY = "ui.window"

_ENUM = {
    "ui.theme": ("light", "dark"),
    "ui.bgMode": ("video", "image"),
}
_RANGE = {
    "ui.panelOp": (0, 100),
    "ui.bgBlur": (0, 30),
}
DRUM_FIELDS = ("W", "H", "P", "ANG")
WINDOW_FIELDS = {"x": int, "y": int, "width": int, "height": int, "maximized": bool}
MIN_WINDOW_SIDE = 200

FRONTEND_KEYS = frozenset(list(_ENUM) + list(_RANGE) + ["ui.drum"])
ALL_KEYS = FRONTEND_KEYS | {WINDOW_KEY}


def _so(value):
    """Số thực hữu hạn, không phải bool. Trả về None nếu không phải."""
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    if isinstance(value, float) and not math.isfinite(value):
        return None
    return value


def validate(key, value):
    """Trả về giá trị đã chuẩn hoá, hoặc ném ValueError với lý do đọc được."""
    if key not in ALL_KEYS:
        raise ValueError(f"Khoá setting không hợp lệ: {key!r}")

    if key in _ENUM:
        if value not in _ENUM[key]:
            raise ValueError(f"{key} phải là một trong {_ENUM[key]}, nhận {value!r}")
        return value

    if key in _RANGE:
        lo, hi = _RANGE[key]
        n = _so(value)
        if n is None or not lo <= n <= hi:
            raise ValueError(f"{key} phải là số trong [{lo}, {hi}], nhận {value!r}")
        return n

    if key == "ui.drum":
        if not isinstance(value, dict) or not value:
            raise ValueError("ui.drum phải là dict không rỗng")
        out = {}
        for k, v in value.items():
            n = _so(v)
            if k not in DRUM_FIELDS or n is None or n <= 0:
                raise ValueError(f"ui.drum.{k} không hợp lệ: {v!r}")
            out[k] = n
        return out

    # ui.window
    if not isinstance(value, dict) or set(value) != set(WINDOW_FIELDS):
        raise ValueError(f"ui.window phải có đúng các trường {sorted(WINDOW_FIELDS)}")
    for k, kind in WINDOW_FIELDS.items():
        v = value[k]
        if kind is bool:
            if not isinstance(v, bool):
                raise ValueError(f"ui.window.{k} phải là bool")
        elif isinstance(v, bool) or not isinstance(v, int):
            raise ValueError(f"ui.window.{k} phải là số nguyên")
    if value["width"] < MIN_WINDOW_SIDE or value["height"] < MIN_WINDOW_SIDE:
        raise ValueError(f"ui.window phải rộng và cao ít nhất {MIN_WINDOW_SIDE}px")
    return dict(value)


def read_all(conn):
    """Mọi khoá ui.* đang có. Giá trị không đọc được (JSON hỏng) bị bỏ qua —
    một dòng hỏng không được làm mất cả bộ setting."""
    rows = conn.execute(
        "SELECT key, value FROM settings WHERE key LIKE ?", (PREFIX + "%",)).fetchall()
    out = {}
    for r in rows:
        try:
            out[r["key"]] = json.loads(r["value"])
        except (TypeError, ValueError):
            continue
    return out


def apply(conn, values, *, allow_window=False):
    """Ghi các khoá được gửi. None là xoá. Kiểm tra TẤT CẢ trước khi ghi bất kỳ
    khoá nào — một khoá sai thì lần gọi đó không để lại dấu vết."""
    if not isinstance(values, dict):
        raise ValueError("values phải là dict")
    checked = {}
    for key, value in values.items():
        if key == WINDOW_KEY and not allow_window:
            raise ValueError("ui.window chỉ do ứng dụng ghi")
        checked[key] = None if value is None else validate(key, value)

    for key, value in checked.items():
        if value is None:
            conn.execute("DELETE FROM settings WHERE key = ?", (key,))
        else:
            D.set_setting(conn, key, json.dumps(value, ensure_ascii=False))
    conn.commit()
    return read_all(conn)
```

- [x] **Step 4: Chạy, xác nhận xanh**

Run: `python3 -m unittest tests.test_ui_settings -v 2>&1 | tail -3`
Expected: `OK` (15 tests)

- [x] **Step 5: Commit**

```bash
git add app/ui_settings.py tests/test_ui_settings.py
git commit -m "ui_settings: khoá ui.*, kiểm tra hợp lệ, đọc/ghi"
```

---

### Task 2: Endpoint `ui_settings` / `ui_settings_set` và client

**Files:**
- Modify: `app/api.py` (thêm 2 hàm + 2 dòng `ROUTES`)
- Modify: `frontend/src/services/api.ts` (thêm 2 lời gọi), `frontend/src/services/types.ts` (thêm `UiSettings`)
- Test: `tests/test_ui_settings.py` (thêm class), `tests/test_giao_dien.py` (test parity đã có sẽ tự canh)

**Interfaces:**
- Produces:
  - POST `ui_settings` `{}` → `{"values": {...}}`
  - POST `ui_settings_set` `{"values": {khoá: giá trị | null}}` → `{"values": {...}}` sau khi ghi; sai → 400 `{"error": …}`
  - TS: `api.uiSettings(): Promise<{values: UiSettings}>`, `api.uiSettingsSet(values: UiSettings): Promise<{values: UiSettings}>`, `type UiSettings = Record<string, unknown>`

- [x] **Step 1: Test đỏ — thêm vào cuối `tests/test_ui_settings.py` (trước `if __name__`)**

```python
class TestApi(unittest.TestCase):
    def setUp(self):
        from app import api
        self.api = api
        self.conn = db.open_db(":memory:")

    def tearDown(self):
        self.conn.close()

    def test_doc_rong(self):
        res, code = self.api.handle(self.conn, "ui_settings", {})
        self.assertEqual((code, res), (200, {"values": {}}))

    def test_ghi_roi_doc(self):
        res, code = self.api.handle(self.conn, "ui_settings_set",
                                    {"values": {"ui.theme": "dark"}})
        self.assertEqual(code, 200)
        self.assertEqual(res["values"], {"ui.theme": "dark"})
        res, _ = self.api.handle(self.conn, "ui_settings", {})
        self.assertEqual(res["values"], {"ui.theme": "dark"})

    def test_sai_tra_400_va_khong_ghi(self):
        res, code = self.api.handle(self.conn, "ui_settings_set",
                                    {"values": {"ui.theme": "dark", "ui.bgBlur": 99}})
        self.assertEqual(code, 400)
        self.assertIn("ui.bgBlur", res["error"])
        self.assertEqual(U.read_all(self.conn), {})

    def test_window_tu_api_bi_tu_choi(self):
        win = {"x": 0, "y": 0, "width": 1600, "height": 900, "maximized": False}
        res, code = self.api.handle(self.conn, "ui_settings_set", {"values": {"ui.window": win}})
        self.assertEqual(code, 400)
        self.assertEqual(U.read_all(self.conn), {})

    def test_thieu_values_tra_400(self):
        _, code = self.api.handle(self.conn, "ui_settings_set", {})
        self.assertEqual(code, 400)
```

- [x] **Step 2: Chạy, xác nhận đỏ**

Run: `python3 -m unittest tests.test_ui_settings.TestApi -v 2>&1 | tail -3`
Expected: FAIL — `code` là 404 (`Không có endpoint 'ui_settings'`)

- [x] **Step 3: Sửa `app/api.py`**

Đổi dòng import đầu file:

```python
from . import clone, columns as C, db as D, export, history, overview, search, ui_settings
```

Thêm hai hàm trước `ROUTES = {`:

```python
def do_ui_settings(conn, _):
    return {"values": ui_settings.read_all(conn)}


def do_ui_settings_set(conn, p):
    # Một khoá sai là cả lần gọi bị từ chối, không ghi gì. ValueError mang lý
    # do đọc được, trả 400 để client hiện đúng câu đó thay vì "Lỗi HTTP 500".
    try:
        return {"values": ui_settings.apply(conn, p.get("values"))}
    except ValueError as exc:
        return {"error": str(exc)}
```

Thêm vào `ROUTES` sau `"open_export": do_open_export,`:

```python
    "ui_settings": do_ui_settings,
    "ui_settings_set": do_ui_settings_set,
```

- [x] **Step 4: Sửa client để test parity endpoint (`test_giao_dien.test_client_va_backend_khop_danh_sach_endpoint`) không đỏ**

`frontend/src/services/types.ts` — thêm cuối file:

```ts
/** Setting giao diện lưu phía server, khoá `ui.*`. Giá trị do storage.ts hiểu. */
export type UiSettings = Record<string, unknown>
```

`frontend/src/services/api.ts` — thêm `UiSettings` vào import type, và thêm vào object `api` sau `setSource`:

```ts
  uiSettings: () => post<{ values: UiSettings }>('ui_settings'),
  uiSettingsSet: (values: UiSettings) =>
    post<{ values: UiSettings }>('ui_settings_set', { values }),
```

- [x] **Step 5: Chạy, xác nhận xanh**

Run: `python3 -m unittest tests.test_ui_settings tests.test_giao_dien -v 2>&1 | tail -3`
Expected: `OK`

- [x] **Step 6: Commit**

```bash
git add app/api.py frontend/src/services/api.ts frontend/src/services/types.ts tests/test_ui_settings.py
git commit -m "API: ui_settings / ui_settings_set"
```

---

### Task 3: `server.py` — cổng cố định, vòng đời, nhúng setting

**Files:**
- Modify: `app/server.py`
- Test: `tests/test_server.py` (thêm class), `tests/test_phuc_vu_build.py` (thêm class), `tests/test_giao_dien.py` (thêm quét nguồn)

**Interfaces:**
- Produces:
  - `PORT = 8760`, `APP_SIGNATURE = "productplanner"`, `SETTINGS_MARKER = re.compile(r'<meta name="pp-settings"[^>]*>')`
  - `set_focus_hook(fn: Callable[[], None] | None)`
  - `run_locked(fn: Callable[[conn], T]) -> T` — chạy `fn(_CONN)` dưới `_LOCK`
  - `build(port=PORT, db_path=None) -> ThreadingHTTPServer` — mở `_CONN`, bind; ném `OSError` nếu cổng bận
  - `run(httpd)` — `serve_forever()` (chặn)
  - `stop(httpd)` — `shutdown()`, `server_close()` (chờ request dở), đóng `_CONN`
  - `serve()` — dựng + chạy tới Ctrl+C + dừng; dùng cho dev (`python -m app.server`)
  - POST `/api/instance` → `{"app": "productplanner"}`; POST `/api/focus` → `{"ok": true}` (gọi hook nếu có)
  - GET `/` / `index.html`: thay `SETTINGS_MARKER` bằng `<script>window.__ppSettings = {…}</script>`

- [x] **Step 1: Test đỏ trong `tests/test_server.py` — thêm class sau `TestServer`**

```python
class TestVongDoi(unittest.TestCase):
    """instance/focus và build/stop — những thứ desktop.py dựa vào."""

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.port = 8795
        self.httpd = server.build(port=self.port, db_path=self.tmp / "t.db")
        self.thread = threading.Thread(target=server.run, args=(self.httpd,), daemon=True)
        self.thread.start()
        self.base = f"http://127.0.0.1:{self.port}"

    def tearDown(self):
        if self.httpd:
            server.stop(self.httpd)
        server.set_focus_hook(None)
        shutil.rmtree(self.tmp, ignore_errors=True)

    def post(self, name, payload=None, timeout=5):
        req = urllib.request.Request(
            f"{self.base}/api/{name}", data=json.dumps(payload or {}).encode(),
            headers={"Content-Type": "application/json"})
        return json.loads(urllib.request.urlopen(req, timeout=timeout).read())

    def test_instance_tra_chu_ky(self):
        self.assertEqual(self.post("instance"), {"app": server.APP_SIGNATURE})

    def test_focus_goi_hook(self):
        called = []
        server.set_focus_hook(lambda: called.append(1))
        self.assertEqual(self.post("focus"), {"ok": True})
        self.assertEqual(called, [1])

    def test_focus_khong_hook_van_ok(self):
        self.assertEqual(self.post("focus"), {"ok": True})

    def test_build_lan_hai_cung_cong_nem_oserror(self):
        with self.assertRaises(OSError):
            server.build(port=self.port, db_path=self.tmp / "t2.db")

    def test_stop_cho_request_dang_do_xong(self):
        """Lần ghi setting cuối cùng có thể đang bay đúng lúc cửa sổ đóng."""
        from app import api
        goc = api.ROUTES["ui_settings_set"]

        def cham(conn, p):
            time.sleep(0.6)
            return goc(conn, p)
        api.ROUTES["ui_settings_set"] = cham
        try:
            t = threading.Thread(target=lambda: self.post(
                "ui_settings_set", {"values": {"ui.theme": "dark"}}), daemon=True)
            t.start()
            time.sleep(0.15)
            server.stop(self.httpd)
            self.httpd = None
            t.join(5)
        finally:
            api.ROUTES["ui_settings_set"] = goc
        conn = db.open_db(self.tmp / "t.db")
        try:
            self.assertEqual(db.get_setting(conn, "ui.theme"), '"dark"')
        finally:
            conn.close()

    def test_lifecycle_khong_nam_trong_routes_cua_api(self):
        from app import api
        self.assertNotIn("instance", api.ROUTES)
        self.assertNotIn("focus", api.ROUTES)
```

- [x] **Step 2: Test đỏ trong `tests/test_phuc_vu_build.py` — thêm class cuối file (trước `if __name__`)**

Xem `setUpClass` của `PhucVuBuildCase` để biết cách dựng `WEB_DIR` giả; class mới tự dựng riêng:

```python
class TestNhungSetting(unittest.TestCase):
    PORT = 8797

    @classmethod
    def setUpClass(cls):
        cls.tmp = Path(tempfile.mkdtemp())
        cls.web = cls.tmp / "web"
        (cls.web / "assets").mkdir(parents=True)
        (cls.web / "index.html").write_text(
            '<!doctype html><head><meta name="pp-settings" content="">'
            '<script type="module" src="./assets/a.js"></script></head><body></body>',
            encoding="utf-8")
        (cls.web / "assets" / "a.js").write_text(
            'const m=\'<meta name="pp-settings">\'', encoding="utf-8")
        (cls.web / "trong.html").write_text("<p>khong marker</p>", encoding="utf-8")
        cls._web_goc = server.WEB_DIR
        server.WEB_DIR = cls.web
        cls.httpd = server.build(port=cls.PORT, db_path=cls.tmp / "t.db")
        threading.Thread(target=server.run, args=(cls.httpd,), daemon=True).start()
        cls.base = f"http://127.0.0.1:{cls.PORT}"

    @classmethod
    def tearDownClass(cls):
        server.stop(cls.httpd)
        server.WEB_DIR = cls._web_goc
        shutil.rmtree(cls.tmp, ignore_errors=True)

    def get(self, path):
        with urllib.request.urlopen(self.base + path, timeout=5) as res:
            return res.read().decode()

    def test_index_nhung_setting_hien_co(self):
        from app import ui_settings
        server.run_locked(lambda c: ui_settings.apply(c, {"ui.theme": "dark", "ui.bgBlur": 4}))
        html = self.get("/")
        self.assertNotIn('name="pp-settings"', html)
        self.assertIn('<script>window.__ppSettings = {"ui.bgBlur": 4, "ui.theme": "dark"}</script>', html)

    def test_index_rong_van_co_object(self):
        server.run_locked(lambda c: ui_settings_xoa(c))
        self.assertIn("window.__ppSettings = {}", self.get("/index.html"))

    def test_file_khac_khong_bi_dung(self):
        self.assertIn('<meta name="pp-settings">', self.get("/assets/a.js"))
        self.assertEqual(self.get("/trong.html"), "<p>khong marker</p>")


def ui_settings_xoa(conn):
    conn.execute("DELETE FROM settings WHERE key LIKE 'ui.%'")
    conn.commit()
```

- [x] **Step 3: Test quét nguồn trong `tests/test_giao_dien.py` — thêm class cuối file**

```python
class TestCuaSoRieng(unittest.TestCase):
    """Cổng cố định và không còn đường mở trình duyệt."""

    def test_server_khong_con_webbrowser_va_free_port(self):
        src = read(ROOT / "app" / "server.py")
        self.assertNotIn("webbrowser", src)
        self.assertNotIn("free_port", src)

    def test_cong_khop_proxy_vite(self):
        src = read(ROOT / "app" / "server.py")
        port = re.search(r"^PORT\s*=\s*(\d+)", src, re.M).group(1)
        vite = read(FE / "vite.config.ts")
        self.assertIn(f"http://127.0.0.1:{port}", vite)
```

(`ROOT`, `FE`, `read`, `re` đã có sẵn đầu file.)

- [x] **Step 4: Chạy, xác nhận đỏ**

Run: `python3 -m unittest tests.test_server tests.test_phuc_vu_build tests.test_giao_dien 2>&1 | grep -E "^(FAIL|ERROR):|^Ran|^OK|^FAILED"`
Expected: `AttributeError: module 'app.server' has no attribute 'build'` và các FAIL quét nguồn.

- [x] **Step 5: Viết lại `app/server.py`**

Thay toàn bộ file:

```python
"""HTTP server chạy trên localhost. Không framework.

Một Lock bao quanh mọi lời gọi API vì SQLite không chịu được ghi đồng thời.
Chỉ bind 127.0.0.1 — không mở ra mạng.

Cổng CỐ ĐỊNH 8760. Bản trước dò cổng trống từ 8760 trở lên; khi server cũ còn
chạy ngầm, server mới lên 8761 và localStorage của trình duyệt — gắn với
origin gồm cả cổng — coi đó là một site khác: mọi setting biến mất. Cổng đổi
là lý do duy nhất khiến setting "tự reset". desktop.py bảo đảm chỉ một app
chạy; server này không cần né ai cả.
"""
import json
import mimetypes
import re
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from . import api, db as D, ui_settings

ROOT = Path(__file__).resolve().parent.parent
WEB_DIR = ROOT / "web"
PORT = 8760

#: Chữ ký để desktop.py phân biệt Product Planner với một chương trình lạ tình
#: cờ chiếm cổng 8760.
APP_SIGNATURE = "productplanner"

#: Thẻ trong index.html được thay bằng setting hiện có lúc phục vụ. Dùng <meta>
#: chứ không dùng comment HTML: Vite chắc chắn giữ lại thẻ, comment thì không.
SETTINGS_MARKER = re.compile(r'<meta name="pp-settings"[^>]*>')

# mimetypes đọc registry Windows và ở nhiều máy trả sai kiểu cho .js — có máy
# trả text/plain, có máy trả application/x-javascript. Trình duyệt từ chối
# ES module không có kiểu JavaScript đúng, nên Vite build sẽ trắng màn hình mà
# không báo lỗi gì ra ngoài console. Khai báo cứng là cách duy nhất chắc chắn.
EXTRA_TYPES = {
    ".js":    "text/javascript",
    ".mjs":   "text/javascript",
    ".css":   "text/css",
    ".json":  "application/json",
    ".map":   "application/json",
    ".svg":   "image/svg+xml",
    ".woff2": "font/woff2",
    ".woff":  "font/woff",
    ".webp":  "image/webp",
    ".png":   "image/png",
    ".ico":   "image/x-icon",
    # Registry Windows hay gán sai kiểu cho .mp4. Trình duyệt nhận sai kiểu
    # thì <video> im lặng không phát — không lỗi, không cảnh báo, chỉ là nền
    # đứng yên và không ai biết vì sao.
    ".mp4":   "video/mp4",
}

TEXTUAL = {"application/javascript", "application/json", "image/svg+xml"}

_LOCK = threading.Lock()
_CONN = None
_FOCUS_HOOK = None


def set_focus_hook(fn):
    """desktop.py đăng ký hàm đưa cửa sổ lên trước. None = không có cửa sổ
    (chạy test, `npm run dev`) và /api/focus thành no-op."""
    global _FOCUS_HOOK
    _FOCUS_HOOK = fn


def run_locked(fn):
    """Chạy fn(conn) dưới đúng Lock mà mọi request đang dùng. desktop.py ghi
    ui.window lúc đóng cửa sổ qua đây; connection là same_thread=False và hai
    luồng cùng chạm nó không qua Lock là hỏng."""
    with _LOCK:
        return fn(_CONN)


def _lifecycle_instance(_):
    return {"app": APP_SIGNATURE}


def _lifecycle_focus(_):
    if _FOCUS_HOOK:
        _FOCUS_HOOK()
    return {"ok": True}


#: Hai endpoint của vòng đời app. Nằm ngoài api.ROUTES có chủ đích: chúng do
#: desktop.py gọi, không phải client React, và test parity endpoint bắt mọi
#: route trong api.ROUTES phải có người gọi ở api.ts.
LIFECYCLE = {
    "instance": _lifecycle_instance,
    "focus": _lifecycle_focus,
}


def _nhung_setting(html):
    """Thay thẻ marker bằng setting hiện có. Không có marker thì trả nguyên."""
    values = run_locked(ui_settings.read_all)
    # `</` → `<\/` để giá trị không bao giờ đóng được thẻ <script>, dù validate
    # đã chặn chuỗi lạ — hai lớp rẻ hơn một lỗi XSS cục bộ.
    payload = json.dumps(values, ensure_ascii=False, sort_keys=True).replace("</", "<\\/")
    return SETTINGS_MARKER.sub(f"<script>window.__ppSettings = {payload}</script>", html, count=1)


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *_):
        pass  # không đổ log ra console

    def _send(self, code, body, ctype="application/json; charset=utf-8", cache=None):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", cache or "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path == "/":
            path = "/index.html"

        root = WEB_DIR.resolve()
        target = (WEB_DIR / path.lstrip("/")).resolve()

        # Chặn thoát ra ngoài web/. So bằng relative_to chứ không bằng startswith:
        # startswith cho "/web-legacy/x" lọt qua vì nó có tiền tố là "/web".
        try:
            target.relative_to(root)
        except ValueError:
            self._send(404, b"khong tim thay", "text/plain; charset=utf-8")
            return

        # SPA fallback. Điều hướng là state trong ứng dụng React, không có route
        # phía server — nhưng refresh hoặc mở link sâu vẫn phải ra được app.
        # Chỉ fallback cho request điều hướng: một file .js gọi sai mà nhận về
        # HTML sẽ hỏng âm thầm, thà để nó 404 cho rõ.
        if not target.is_file():
            if "." in Path(path).name or path.startswith("/api"):
                self._send(404, b"khong tim thay", "text/plain; charset=utf-8")
                return
            target = root / "index.html"
            if not target.is_file():
                self._send(404, b"khong tim thay", "text/plain; charset=utf-8")
                return

        ctype = EXTRA_TYPES.get(target.suffix.lower())
        if not ctype:
            ctype = mimetypes.guess_type(str(target))[0] or "application/octet-stream"
        if ctype.startswith("text/") or ctype in TEXTUAL:
            ctype += "; charset=utf-8"

        # Vite băm tên file trong assets/, nên nội dung đổi thì tên cũng đổi —
        # cache vĩnh viễn là an toàn. Phông chữ cũng vậy. index.html thì không:
        # nó là thứ trỏ tới các file đã băm, cache nó là tự khoá mình vào bản cũ
        # — và giờ nó còn mang setting, đổi theo từng lần mở.
        rel = target.relative_to(root).as_posix()
        cache = ("public, max-age=31536000, immutable"
                 if rel.startswith(("assets/", "fonts/")) else "no-store")

        body = target.read_bytes()
        if rel == "index.html":
            body = _nhung_setting(body.decode("utf-8")).encode("utf-8")
        self._send(200, body, ctype, cache)

    def do_POST(self):
        if not self.path.startswith("/api/"):
            self._send(404, b'{"error":"khong co"}')
            return
        name = self.path[len("/api/"):].strip("/")

        length = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(length) if length else b"{}"
        try:
            payload = json.loads(raw or b"{}")
        except json.JSONDecodeError:
            self._send(400, b'{"error":"JSON khong hop le"}')
            return

        if name in LIFECYCLE:
            result, code = LIFECYCLE[name](payload), 200
        else:
            with _LOCK:
                result, code = api.handle(_CONN, name, payload)
        self._send(code, json.dumps(result, ensure_ascii=False, default=str).encode())


def build(port=PORT, db_path=None):
    """Mở DB và bind cổng. Ném OSError nếu cổng bận — desktop.py bắt lỗi đó
    để dò lại xem có phải một Product Planner khác vừa mở cùng lúc."""
    global _CONN
    conn = D.open_db(db_path, same_thread=False)
    try:
        httpd = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    except OSError:
        conn.close()
        raise
    _CONN = conn
    return httpd


def run(httpd):
    """Chặn tới khi stop() được gọi từ luồng khác."""
    httpd.serve_forever()


def stop(httpd):
    """Dừng nhận request mới, CHỜ request đang dở xong, rồi đóng DB.

    server_close() của ThreadingHTTPServer join mọi luồng request còn sống —
    đó là điều kiện để lần ghi setting cuối cùng, gửi đúng lúc cửa sổ đóng,
    không bị cắt ngang."""
    global _CONN
    httpd.shutdown()
    httpd.server_close()
    if _CONN is not None:
        _CONN.close()
        _CONN = None


def serve(port=PORT):
    """Chạy server không có cửa sổ — cho `npm run dev`. Ctrl+C để dừng."""
    httpd = build(port)
    print(f"Product Planner API đang chạy tại http://127.0.0.1:{port}/   (Ctrl+C để dừng)")
    try:
        run(httpd)
    except KeyboardInterrupt:
        pass
    finally:
        stop(httpd)


if __name__ == "__main__":
    serve()
```

- [x] **Step 6: Chạy, xác nhận xanh — cả bộ Python**

Run: `python3 -m unittest discover -s tests 2>&1 | grep -E "^(FAIL|ERROR):|^Ran|^OK|^FAILED"`
Expected: `OK` (số test tăng thêm 11 so với 251 của Task 2). `test_server.TestServer` cũ vẫn dựng `ThreadingHTTPServer` trực tiếp và đặt `server._CONN` — vẫn chạy được vì `Handler` không đổi hợp đồng.

Nếu `test_stop_cho_request_dang_do_xong` đỏ vì `httpd.shutdown()` treo: `shutdown()` phải gọi từ luồng khác luồng `serve_forever` — trong test, `run` chạy ở thread nền, `stop` ở main thread, đúng. Kiểm lại `ThreadingHTTPServer.block_on_close` (mặc định `True`).

- [x] **Step 7: Commit**

```bash
git add app/server.py tests/test_server.py tests/test_phuc_vu_build.py tests/test_giao_dien.py
git commit -m "server: cổng cố định 8760, instance/focus, build/run/stop, nhúng setting vào index.html"
```

---

### Task 4: Frontend — setting đọc từ `__ppSettings`, ghi qua API, flush khi thả chuột

**Files:**
- Modify: `frontend/index.html`, `frontend/src/services/storage.ts`, `frontend/src/app/store.tsx`, `frontend/src/components/Backdrop.tsx`, `frontend/src/cockpit/SizeDial.tsx`
- Modify: `frontend/src/test/setup.ts`, `frontend/src/test/server.ts`, `frontend/src/test/app.test.tsx`
- Test: `tests/test_giao_dien.py` (thêm 2 test quét nguồn)

**Interfaces:**
- Consumes: `api.uiSettings`, `api.uiSettingsSet` (Task 2); `window.__ppSettings` (Task 3)
- Produces (`storage.ts`):
  - `load<T>(key, fallback): T` — không đổi
  - `save(key, value, opts?: { flush?: boolean }): void`
  - `flushSettings(): void` — gửi ngay mọi khoá đang chờ
  - `seedSettings(values: Record<string, unknown> | null): void` — nạp Map; `null` = giả lập không có nhúng (dev)
  - `hasInitialSettings(): boolean`
  - `onSettingsSaveError(fn: ((msg: string) => void) | null): void`
  - `SETTINGS_DEBOUNCE_MS = 250`

- [x] **Step 1: Sửa mock server và setup của Vitest**

`frontend/src/test/server.ts` — thêm hai handler vào object `H` (sau `open_export`):

```ts
    ui_settings: () => ({ values: {} }),
    ui_settings_set: (p) => ({ values: (p.values as Record<string, unknown>) ?? {} }),
```

`frontend/src/test/setup.ts` — thay import và dòng `localStorage.clear()`:

```ts
import { setBgMode } from '@/components/Backdrop'
import { seedSettings } from '@/services/storage'
```

trong `afterEach`, thay `localStorage.clear()` bằng `seedSettings({})`. Thêm ngay sau `afterEach(...)`:

```ts
// Mỗi bài bắt đầu như bản chạy thật: server đã nhúng setting (rỗng) vào trang.
beforeEach(() => seedSettings({}))
```

(và thêm `beforeEach` vào import từ vitest).

- [x] **Step 2: Test đỏ trong `frontend/src/test/app.test.tsx`**

Thay các assertion `localStorage` hiện có:

| Dòng cũ | Thay bằng |
|---|---|
| `expect(localStorage.getItem('pp.theme')).toBe('"dark"')` | `expect(srv.last('ui_settings_set')?.values).toEqual({ 'ui.theme': 'dark' })` |
| `localStorage.setItem('pp.theme', '"dark"')` (bài "lần mở sau") | `seedSettings({ 'ui.theme': 'dark' })` |
| `await waitFor(() => expect(localStorage.getItem('pp.panelOp')).toBe('55'))` | `await waitFor(() => expect(srv.last('ui_settings_set')?.values).toEqual({ 'ui.panelOp': 55 }))` |
| `expect(localStorage.getItem('pp.drum')).toBeNull()` | `await waitFor(() => expect(srv.last('ui_settings_set')).toBeDefined()); expect(srv.last('ui_settings_set')?.values).not.toHaveProperty('ui.drum')` |
| `await waitFor(() => expect(localStorage.getItem('pp.bgMode')).toBe('"image"'))` | `expect(srv.last('ui_settings_set')?.values).toEqual({ 'ui.bgMode': 'image' })` |
| `localStorage.setItem('pp.bgMode', '"video"')` (bài reduce-motion) | `seedSettings({ 'ui.bgMode': 'video' })` |
| `await waitFor(() => expect(localStorage.getItem('pp.bgBlur')).toBe('12'))` | `await waitFor(() => expect(srv.last('ui_settings_set')?.values).toEqual({ 'ui.bgBlur': 12 }))` |

Thêm import đầu file: `import { seedSettings } from '@/services/storage'`.

Thêm describe mới cuối file:

```ts
describe('Lưu setting phía server', () => {
  it('có __ppSettings thì áp ngay, không gọi ui_settings', async () => {
    seedSettings({ 'ui.theme': 'dark', 'ui.panelOp': 40, 'ui.bgBlur': 6, 'ui.bgMode': 'image' })
    await boot()
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(document.documentElement.style.getPropertyValue('--panel-op')).toBe('0.4')
    expect(document.documentElement.style.getPropertyValue('--bg-blur')).toBe('6px')
    expect(srv.names()).not.toContain('ui_settings')
  })

  it('không có __ppSettings (dev) thì fetch ui_settings rồi mới render', async () => {
    seedSettings(null)
    srv.setUiSettings({ 'ui.theme': 'dark' })
    await boot()
    expect(srv.names()).toContain('ui_settings')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('đang kéo thì gom, 250ms sau gửi một lần', async () => {
    const user = await boot()
    await user.click(screen.getByRole('button', { name: /Chỉnh hình học khung/ }))
    const slider = screen.getByLabelText(/^Trong suốt/)
    fireEvent.change(slider, { target: { value: '70' } })
    fireEvent.change(slider, { target: { value: '60' } })
    fireEvent.change(slider, { target: { value: '50' } })
    expect(srv.names().filter((n) => n === 'ui_settings_set')).toHaveLength(0)
    await waitFor(() => expect(srv.last('ui_settings_set')?.values).toEqual({ 'ui.panelOp': 50 }))
    expect(srv.names().filter((n) => n === 'ui_settings_set')).toHaveLength(1)
  })

  it('thả chuột là gửi ngay, kèm khoá đang chờ', async () => {
    const user = await boot()
    await user.click(screen.getByRole('button', { name: /Chỉnh hình học khung/ }))
    fireEvent.change(screen.getByLabelText(/^Làm mờ/), { target: { value: '8' } })
    const slider = screen.getByLabelText(/^Trong suốt/)
    fireEvent.change(slider, { target: { value: '65' } })
    fireEvent.pointerUp(slider)
    expect(srv.last('ui_settings_set')?.values).toEqual({ 'ui.bgBlur': 8, 'ui.panelOp': 65 })
  })

  it('nút Mặc định gửi null cho ba khoá', async () => {
    const user = await boot()
    await user.click(screen.getByRole('button', { name: /Chỉnh hình học khung/ }))
    fireEvent.change(screen.getByLabelText(/^Trong suốt/), { target: { value: '65' } })
    fireEvent.pointerUp(screen.getByLabelText(/^Trong suốt/))
    await user.click(screen.getByRole('button', { name: /^Mặc định$/ }))
    expect(srv.last('ui_settings_set')?.values).toEqual(
      { 'ui.drum': null, 'ui.panelOp': null, 'ui.bgBlur': null })
  })

  it('ghi lỗi thì có toast, giá trị trong phiên vẫn giữ', async () => {
    srv.fail('ui_settings_set', 'DB khoá')
    const user = await boot()
    await user.click(screen.getByRole('button', { name: /nền tối/i }))
    expect(await screen.findByText(/Không lưu được setting/)).toBeInTheDocument()
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
```

Thêm vào `FakeServer` (interface + return) trong `server.ts`: `setUiSettings: (v: Record<string, unknown>) => void` — lưu vào biến `let ui: Record<string, unknown> = {}` và handler `ui_settings: () => ({ values: ui })`.

- [x] **Step 3: Chạy, xác nhận đỏ**

Run: `cd frontend && npx vitest run 2>&1 | grep -E "×|Tests "`
Expected: các bài mới đỏ vì `seedSettings` không tồn tại (lỗi import làm cả file đỏ — chấp nhận, bước sau xanh lại).

- [x] **Step 4: Viết lại `frontend/src/services/storage.ts`**

```ts
/** Setting giao diện: đọc đồng bộ từ bộ nhớ, ghi lên server.
 *
 *  Server nhúng setting hiện có vào index.html (`window.__ppSettings`) trước
 *  khi module này chạy, nên `load()` đồng bộ như đọc localStorage — không có
 *  bước chờ, không nháy nền sáng một nhịp với người dùng Sumi.
 *
 *  Ghi đi hai đường: `flush` gửi ngay (thả chuột, đổi theme); mặc định gom
 *  250ms (đang kéo thanh trượt). Một lần gửi mang cả những khoá đang chờ.
 *
 *  Không dùng localStorage: nó gắn với origin gồm cả cổng, và đó là lý do
 *  setting từng "tự reset" mỗi khi server lên cổng khác.
 */
import { api, ApiError } from './api'

declare global {
  interface Window { __ppSettings?: Record<string, unknown> }
}

const NS = 'ui.'
export const SETTINGS_DEBOUNCE_MS = 250

const mem = new Map<string, unknown>()
const pending = new Map<string, unknown>()
let timer: number | undefined
let initial = false
let onError: ((msg: string) => void) | null = null
let reported = false

export function seedSettings(values: Record<string, unknown> | null): void {
  mem.clear()
  pending.clear()
  window.clearTimeout(timer)
  timer = undefined
  reported = false
  initial = values !== null
  for (const [k, v] of Object.entries(values ?? {})) mem.set(k, v)
}

export function hasInitialSettings(): boolean {
  return initial
}

export function onSettingsSaveError(fn: ((msg: string) => void) | null): void {
  onError = fn
}

export function load<T>(key: string, fallback: T): T {
  const v = mem.get(NS + key)
  return v === undefined || v === null ? fallback : (v as T)
}

export function save(key: string, value: unknown, opts?: { flush?: boolean }): void {
  const full = NS + key
  if (value === null || value === undefined) mem.delete(full)
  else mem.set(full, value)
  pending.set(full, value ?? null)
  if (opts?.flush) { flushSettings(); return }
  window.clearTimeout(timer)
  timer = window.setTimeout(flushSettings, SETTINGS_DEBOUNCE_MS)
}

export function flushSettings(): void {
  window.clearTimeout(timer)
  timer = undefined
  if (pending.size === 0) return
  const values = Object.fromEntries(pending)
  pending.clear()
  api.uiSettingsSet(values).catch((e: unknown) => {
    // Báo một lần mỗi phiên; giá trị trong `mem` vẫn giữ để giao diện đúng
    // tới khi đóng — mất setting lần sau đỡ tệ hơn giao diện nhảy ngược.
    if (reported) return
    reported = true
    onError?.(e instanceof ApiError ? e.message : String(e))
  })
}

seedSettings(window.__ppSettings ?? null)
```

- [x] **Step 5: Sửa `store.tsx`, `Backdrop.tsx`, `SizeDial.tsx`**

`frontend/src/app/store.tsx`:

- Import: `import { hasInitialSettings, load, onSettingsSaveError, save, seedSettings } from '@/services/storage'`
- `setTheme`: đổi `save('theme', t)` thành `save('theme', t, { flush: true })`.
- Trong effect boot, thay khối `Promise.all([...])`:

```ts
    const boot = async () => {
      // Không có __ppSettings nghĩa là trang do Vite dev phục vụ, không phải
      // server Python — nạp setting qua API trước khi render. Bản chạy thật
      // không đi đường này.
      if (!hasInitialSettings()) {
        try {
          const { values } = await api.uiSettings()
          seedSettings(values)
          setThemeState(load<Theme>('theme', 'light'))
        } catch {
          seedSettings({})
        }
      }
      return Promise.all([api.meta(), api.status(), api.facets(), api.overview()])
    }
    boot()
      .then(([m, s, f, o]) => {
```

(phần `.then`/`.catch` còn lại giữ nguyên.)

- Thêm effect đăng ký toast, sau `dropToast`:

```ts
  useEffect(() => {
    onSettingsSaveError((detail) =>
      pushToast({ text: 'Không lưu được setting', tone: 'warn', detail }))
    return () => onSettingsSaveError(null)
  }, [pushToast])
```

`frontend/src/components/Backdrop.tsx` — trong `setBgMode`, đổi `save(KEY, next)` thành `save(KEY, next, { flush: true })`.

`frontend/src/cockpit/SizeDial.tsx`:

- Import: `import { flushSettings, load, save } from '@/services/storage'`
- Xoá ba `useRef` `writeTimer`, `opTimer`, `blurTimer` và effect dọn chúng.
- `commit`/`commitOp`/`commitBlur` thành:

```ts
  const commit = useCallback((next: Geo) => { setGeo(next); save(KEY, next) }, [])
  const commitOp = useCallback((next: number) => { setOp(next); save(OP_KEY, next) }, [])
  const commitBlur = useCallback((next: number) => { setBlur(next); save(BLUR_KEY, next) }, [])
```

- `reset`:

```ts
  const reset = useCallback(() => {
    setGeo(null); setOp(null); setBlur(null)
    save(KEY, null); save(OP_KEY, null); save(BLUR_KEY, null)
    flushSettings()
    clearCss()
  }, [])
```

- `Row`: thêm prop `onRelease: () => void`; trong `<input>` thêm
  `onPointerUp={() => { onSizing(false); onRelease() }}`,
  `onPointerCancel={() => { onSizing(false); onRelease() }}`,
  `onKeyUp={onRelease}`, `onBlur={onRelease}` (bỏ hai handler `onPointerUp`/`onPointerCancel` cũ). Mọi chỗ dùng `<Row … onSizing={onSizing} />` thêm `onRelease={flushSettings}`.

`frontend/index.html` — thêm vào `<head>` sau thẻ `<title>`:

```html
    <meta name="pp-settings" content="" />
```

- [x] **Step 6: Chạy Vitest + tsc, xác nhận xanh**

Run: `cd frontend && npx tsc -b && npx vitest run 2>&1 | grep -E "×|Tests "`
Expected: `Tests  114 passed (114)` (108 + 6). Nếu bài "thả chuột là gửi ngay" đỏ vì `fireEvent.pointerUp` không chạm `onPointerUp` trong jsdom: dùng `fireEvent.keyUp(slider)` thay thế trong hai bài đó — cả hai đường đều gọi `onRelease`.

- [x] **Step 7: Test quét nguồn — thêm vào `TestCuaSoRieng` trong `tests/test_giao_dien.py`**

```python
    def test_frontend_khong_con_localstorage(self):
        # strip_comments: geometry.ts và storage.ts nhắc tới localStorage trong
        # chú thích để giải thích vì sao KHÔNG dùng nó nữa.
        bad = [str(p) for p in SRC.rglob("*.ts*")
               if "test" not in p.parts and "localStorage" in strip_comments(read(p))]
        self.assertEqual(bad, [])

    def test_index_html_co_marker_setting(self):
        self.assertIn('name="pp-settings"', read(FE / "index.html"))
        self.assertIn('name="pp-settings"', read(ROOT / "web" / "index.html"))
```

- [x] **Step 8: Build và chạy Python**

Run: `cd frontend && npm run build 2>&1 | tail -3 && grep -c 'pp-settings' ../web/index.html`
Expected: build xong, `1`.

Run: `python3 -m unittest discover -s tests 2>&1 | grep -E "^(FAIL|ERROR):|^Ran|^OK|^FAILED"`
Expected: `OK`.

- [x] **Step 9: Commit** (file asset cũ trong `web/assets/` chuyển vào `to_delete/productplanner-web-assets-cu/`)

```bash
git add frontend/index.html frontend/src tests/test_giao_dien.py web
git commit -m "Frontend: setting đọc từ __ppSettings, ghi qua API, gửi ngay khi thả chuột"
```

---

### Task 5: `desktop.py` — dò app đang chạy, focus, thông báo

**Files:**
- Create: `app/desktop.py`
- Test: `tests/test_desktop.py`

**Interfaces:**
- Consumes: `server.PORT`, `server.APP_SIGNATURE`
- Produces:
  - `probe(port, timeout=1.0) -> str` ∈ `{"running", "free", "foreign", "hung"}`
  - `request_focus(port, timeout=2.0) -> bool`
  - `notify(title: str, text: str) -> None` — Windows: `MessageBoxW`; nơi khác: stderr
  - `MSG_THIEU_PYWEBVIEW`, `MSG_CONG_BAN`, `MSG_TREO`, `MSG_WEBVIEW2` — chuỗi thông báo

- [x] **Step 1: Test đỏ — `tests/test_desktop.py`**

```python
"""Kiểm thử app/desktop.py: dò app đang chạy, hình học cửa sổ, đóng cửa sổ.

Không import pywebview. Cửa sổ và màn hình là object giả — phần logic cần
kiểm được ở mọi máy, kể cả máy không có WebView2.
"""
import json
import socket
import sys
import threading
import time
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import desktop, server  # noqa: E402


def _cong_trong():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class _GiaLap(BaseHTTPRequestHandler):
    """Server giả: hành vi do class attribute `kieu` quyết định."""
    kieu = "productplanner"
    focus_calls = []

    def log_message(self, *_):
        pass

    def do_POST(self):
        if self.kieu == "treo":
            time.sleep(3)
            return
        if self.path == "/api/focus":
            _GiaLap.focus_calls.append(1)
            body, code, ctype = b'{"ok": true}', 200, "application/json"
        elif self.kieu == "productplanner":
            body = json.dumps({"app": server.APP_SIGNATURE}).encode()
            code, ctype = 200, "application/json"
        elif self.kieu == "html":
            body, code, ctype = b"<html>khac</html>", 200, "text/html"
        else:  # 404
            body, code, ctype = b"not found", 404, "text/plain"
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


class TestDoAppDangChay(unittest.TestCase):
    def _chay(self, kieu):
        _GiaLap.kieu = kieu
        _GiaLap.focus_calls = []
        port = _cong_trong()
        httpd = HTTPServer(("127.0.0.1", port), _GiaLap)
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        self.addCleanup(httpd.server_close)
        self.addCleanup(httpd.shutdown)
        return port

    def test_product_planner_dang_chay(self):
        self.assertEqual(desktop.probe(self._chay("productplanner")), "running")

    def test_cong_trong(self):
        self.assertEqual(desktop.probe(_cong_trong()), "free")

    def test_chuong_trinh_la_tra_html(self):
        self.assertEqual(desktop.probe(self._chay("html")), "foreign")

    def test_chuong_trinh_la_tra_404(self):
        self.assertEqual(desktop.probe(self._chay("404")), "foreign")

    def test_khong_phan_hoi_la_treo(self):
        self.assertEqual(desktop.probe(self._chay("treo"), timeout=0.3), "hung")

    def test_request_focus_goi_endpoint(self):
        port = self._chay("productplanner")
        self.assertTrue(desktop.request_focus(port))
        self.assertEqual(_GiaLap.focus_calls, [1])

    def test_request_focus_that_bai_tra_false(self):
        self.assertFalse(desktop.request_focus(_cong_trong(), timeout=0.3))


class TestThongBao(unittest.TestCase):
    def test_ngoai_windows_ghi_ra_stderr(self):
        import io
        from unittest import mock
        buf = io.StringIO()
        with mock.patch.object(sys, "platform", "linux"), mock.patch.object(sys, "stderr", buf):
            desktop.notify("Tiêu đề", "Nội dung")
        self.assertIn("Tiêu đề", buf.getvalue())
        self.assertIn("Nội dung", buf.getvalue())


if __name__ == "__main__":
    unittest.main()
```

- [x] **Step 2: Chạy, xác nhận đỏ**

Run: `python3 -m unittest tests.test_desktop -v 2>&1 | tail -3`
Expected: `ModuleNotFoundError: No module named 'app.desktop'`

- [x] **Step 3: Viết `app/desktop.py` (phần 1)**

```python
"""Điểm vào của app: cửa sổ riêng, một app duy nhất, tắt server khi đóng.

Vòng đời:

    probe(8760) ──running──▶ request_focus ──▶ thoát 0
        │ foreign/hung ──▶ notify ──▶ thoát 2
        │ free
        ▼
    server.build() ──OSError──▶ probe lần nữa (hai lần mở cùng lúc)
        │
        ▼
    tạo cửa sổ ──▶ webview.start() ──(đóng)──▶ server.stop() ──▶ thoát 0

`closing` chỉ ghi ui.window. Phần setting đang chờ của giao diện KHÔNG được
hỏi ngược ở đây: `closing` chạy trên luồng giao diện WinForms và evaluate_js
đứng chờ kết quả cần chính luồng đó — kẹt. Frontend đã gửi ngay khi thả
chuột, server.stop() chờ request dở xong; thế là đủ.

Module này là nơi DUY NHẤT import pywebview, và chỉ import bên trong main().
"""
import json
import socket
import sys
import threading
import urllib.error
import urllib.request

from . import server, ui_settings

DEFAULT_SIZE = (1600, 900)
MIN_OVERLAP = 100

MSG_THIEU_PYWEBVIEW = (
    "Thiếu thư viện pywebview.\n\n"
    "Mở Command Prompt trong thư mục productplanner và chạy:\n"
    "    pip install -r requirements.txt")
MSG_CONG_BAN = (
    f"Cổng {server.PORT} đang bị một chương trình khác dùng.\n\n"
    "Tắt chương trình đó hoặc đổi PORT trong app/server.py rồi mở lại.")
MSG_TREO = (
    "Product Planner cũ có thể đang treo.\n\n"
    "Mở Task Manager, tắt pythonw.exe rồi mở lại.")
MSG_WEBVIEW2 = (
    "Không mở được cửa sổ. Máy có thể thiếu WebView2 Runtime.\n\n"
    "Tải tại: https://developer.microsoft.com/microsoft-edge/webview2/\n\nChi tiết: {err}")


def _post(port, name, timeout):
    req = urllib.request.Request(
        f"http://127.0.0.1:{port}/api/{name}", data=b"{}",
        headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as res:
        return res.status, res.read()


def probe(port=server.PORT, timeout=1.0):
    """Có gì đang nghe ở cổng này?

    running  Product Planner — trả đúng chữ ký
    free     không ai nghe (kết nối bị từ chối)
    foreign  có gì đó nhưng không phải Product Planner
    hung     có nghe nhưng không trả lời trong `timeout`
    """
    try:
        status, body = _post(port, "instance", timeout)
    except urllib.error.HTTPError:
        return "foreign"
    except urllib.error.URLError as exc:
        reason = exc.reason
        if isinstance(reason, ConnectionRefusedError):
            return "free"
        if isinstance(reason, (TimeoutError, socket.timeout)):
            return "hung"
        return "foreign"
    except (TimeoutError, socket.timeout):
        # http.client ném thẳng timeout khi server nhận kết nối mà không trả lời
        return "hung"
    except OSError:
        return "foreign"
    try:
        return "running" if json.loads(body).get("app") == server.APP_SIGNATURE else "foreign"
    except (ValueError, AttributeError):
        return "foreign"


def request_focus(port=server.PORT, timeout=2.0):
    try:
        status, _ = _post(port, "focus", timeout)
        return status == 200
    except (urllib.error.URLError, OSError):
        return False


def notify(title, text):
    """Hộp thông báo. Windows: MessageBoxW (0x10 = biểu tượng lỗi); nơi khác:
    stderr. Dùng ctypes chứ không dùng pywebview vì thông báo đầu tiên có thể
    là "thiếu pywebview"."""
    if sys.platform == "win32":
        import ctypes
        ctypes.windll.user32.MessageBoxW(None, text, title, 0x10)
    else:
        print(f"[{title}] {text}", file=sys.stderr)
```

- [x] **Step 4: Chạy, xác nhận xanh**

Run: `python3 -m unittest tests.test_desktop -v 2>&1 | tail -3`
Expected: `OK` (8 tests). Nếu `test_khong_phan_hoi_la_treo` trả `foreign`: in `type(exc.reason)` trong test tạm để biết lớp thật của timeout ở phiên bản Python đang dùng, rồi thêm lớp đó vào `isinstance`.

- [x] **Step 5: Commit**

```bash
git add app/desktop.py tests/test_desktop.py
git commit -m "desktop: dò app đang chạy, focus, hộp thông báo"
```

---

### Task 6: `desktop.py` — hình học cửa sổ và đóng cửa sổ

**Files:**
- Modify: `app/desktop.py`
- Test: `tests/test_desktop.py` (thêm 2 class)

**Interfaces:**
- Produces:
  - `fits_screen(win: dict, screens: list) -> bool` — `screens` là list object có `.x .y .width .height`
  - `class GeometryTracker(window)`: `on_resized(*_)`, `on_moved(*_)`, `on_maximized(*_)`, `on_restored(*_)`, `snapshot() -> dict` (dạng `ui.window`); thuộc tính `maximized: bool`
  - `on_closing(tracker, write: Callable[[dict], None]) -> None` — không bao giờ trả `False`
  - `initial_geometry(saved: dict | None, screens) -> dict` — `{x,y,width,height,maximized}` hoặc mặc định căn giữa màn hình đầu

- [x] **Step 1: Test đỏ — thêm vào `tests/test_desktop.py`**

```python
class _Man:
    def __init__(self, x, y, w, h):
        self.x, self.y, self.width, self.height = x, y, w, h


class _CuaSo:
    def __init__(self, x=100, y=100, width=1600, height=900):
        self.x, self.y, self.width, self.height = x, y, width, height


MAN_CHINH = [_Man(0, 0, 1920, 1080)]


def _win(x=100, y=100, width=1600, height=900, maximized=False):
    return {"x": x, "y": y, "width": width, "height": height, "maximized": maximized}


class TestViTriCuaSo(unittest.TestCase):
    def test_nam_tron_trong_man_hinh(self):
        self.assertTrue(desktop.fits_screen(_win(), MAN_CHINH))

    def test_man_ngoai_da_rut(self):
        self.assertFalse(desktop.fits_screen(_win(x=2500, y=100), MAN_CHINH))

    def test_giao_it_hon_100px_coi_nhu_ngoai(self):
        self.assertFalse(desktop.fits_screen(_win(x=1850, y=100), MAN_CHINH))
        self.assertTrue(desktop.fits_screen(_win(x=1800, y=100), MAN_CHINH))

    def test_hai_man_hinh(self):
        hai = MAN_CHINH + [_Man(1920, 0, 1920, 1080)]
        self.assertTrue(desktop.fits_screen(_win(x=2500, y=100), hai))

    def test_initial_geometry_dung_gia_tri_da_luu(self):
        self.assertEqual(desktop.initial_geometry(_win(maximized=True), MAN_CHINH),
                         _win(maximized=True))

    def test_initial_geometry_mac_dinh_can_giua(self):
        for saved in (None, _win(x=5000, y=5000)):
            with self.subTest(saved=saved):
                g = desktop.initial_geometry(saved, MAN_CHINH)
                self.assertEqual((g["width"], g["height"]), desktop.DEFAULT_SIZE)
                self.assertEqual((g["x"], g["y"]), (160, 90))
                self.assertFalse(g["maximized"])

    def test_initial_geometry_ngoai_man_nhung_maximized_giu_co(self):
        g = desktop.initial_geometry(_win(x=5000, y=5000, maximized=True), MAN_CHINH)
        self.assertTrue(g["maximized"])
        self.assertEqual((g["x"], g["y"]), (160, 90))


class TestTheoDoiHinhHoc(unittest.TestCase):
    def test_snapshot_khi_khong_phong_to_doc_thang_cua_so(self):
        w = _CuaSo(10, 20, 1000, 700)
        t = desktop.GeometryTracker(w)
        w.x, w.width = 30, 1100
        self.assertEqual(t.snapshot(), _win(x=30, y=20, width=1100, height=700))

    def test_resized_truoc_maximized_khong_ghi_de_co_thuong(self):
        w = _CuaSo(10, 20, 1000, 700)
        t = desktop.GeometryTracker(w)
        w.x, w.y, w.width, w.height = 0, 0, 1920, 1040   # Windows phóng to
        t.on_resized(1920, 1040)
        t.on_moved(0, 0)
        t.on_maximized()
        self.assertEqual(t.snapshot(), _win(x=10, y=20, width=1000, height=700, maximized=True))

    def test_restored_tat_co(self):
        w = _CuaSo()
        t = desktop.GeometryTracker(w)
        t.on_maximized(); t.on_restored()
        self.assertFalse(t.maximized)
        self.assertFalse(t.snapshot()["maximized"])

    def test_keo_binh_thuong_duoc_ghi_nhan(self):
        w = _CuaSo(10, 20, 1000, 700)
        t = desktop.GeometryTracker(w)
        w.width = 1200; t.on_resized(1200, 700)
        w.width = 1300; t.on_resized(1300, 700)
        t.on_maximized()
        self.assertEqual(t.snapshot()["width"], 1200)


class TestDongCuaSo(unittest.TestCase):
    def test_ghi_ui_window(self):
        ghi = []
        t = desktop.GeometryTracker(_CuaSo(1, 2, 800, 600))
        self.assertIsNone(desktop.on_closing(t, ghi.append))
        self.assertEqual(ghi, [{"ui.window": _win(x=1, y=2, width=800, height=600)}])

    def test_ghi_loi_van_dong_va_khong_tra_false(self):
        import io
        from unittest import mock

        def hong(_):
            raise RuntimeError("database is locked")
        buf = io.StringIO()
        with mock.patch.object(sys, "stderr", buf):
            ret = desktop.on_closing(desktop.GeometryTracker(_CuaSo()), hong)
        self.assertIsNone(ret)
        self.assertIn("database is locked", buf.getvalue())
```

- [x] **Step 2: Chạy, xác nhận đỏ**

Run: `python3 -m unittest tests.test_desktop 2>&1 | tail -3`
Expected: `AttributeError: module 'app.desktop' has no attribute 'fits_screen'`

- [x] **Step 3: Thêm vào `app/desktop.py` (sau `notify`)**

```python
# ---------------------------------------------------------------------------
# Hình học cửa sổ
# ---------------------------------------------------------------------------

def fits_screen(win, screens):
    """Cửa sổ có giao với một màn hình đang cắm ít nhất MIN_OVERLAP² không.

    Vị trí lưu từ màn ngoài, hôm sau rút màn đi, là một cửa sổ mở ở toạ độ
    không ai nhìn thấy — và không có cách nào kéo nó về."""
    for s in screens:
        dx = min(win["x"] + win["width"], s.x + s.width) - max(win["x"], s.x)
        dy = min(win["y"] + win["height"], s.y + s.height) - max(win["y"], s.y)
        if dx >= MIN_OVERLAP and dy >= MIN_OVERLAP:
            return True
    return False


def initial_geometry(saved, screens):
    """Hình học lúc mở: bản đã lưu nếu còn hợp lệ, không thì mặc định căn giữa
    màn hình đầu. Cờ maximized giữ nguyên kể cả khi vị trí phải về mặc định."""
    maximized = bool(saved and saved.get("maximized"))
    if saved and fits_screen(saved, screens):
        return {k: saved[k] for k in ("x", "y", "width", "height")} | {"maximized": maximized}
    w, h = DEFAULT_SIZE
    s = screens[0]
    return {"x": s.x + (s.width - w) // 2, "y": s.y + (s.height - h) // 2,
            "width": w, "height": h, "maximized": maximized}


class GeometryTracker:
    """Nhớ cỡ THƯỜNG của cửa sổ qua các sự kiện của pywebview.

    `resized` có thể bắn TRƯỚC `maximized`, nên lúc nhận `maximized` phải lùi
    về giá trị ngay trước đó — không thì cỡ phóng to bị ghi nhầm thành cỡ
    thường, và lần sau bỏ phóng to cửa sổ vẫn to bằng màn hình."""

    def __init__(self, window):
        self._w = window
        self.maximized = False
        self._normal = self._doc()
        self._prev = self._normal

    def _doc(self):
        w = self._w
        return {"x": int(w.x), "y": int(w.y), "width": int(w.width), "height": int(w.height)}

    def _ghi_nhan(self):
        if self.maximized:
            return
        self._prev = self._normal
        self._normal = self._doc()

    def on_resized(self, *_):
        self._ghi_nhan()

    def on_moved(self, *_):
        self._ghi_nhan()

    def on_maximized(self, *_):
        self._normal = self._prev
        self.maximized = True

    def on_restored(self, *_):
        self.maximized = False

    def snapshot(self):
        base = self._normal if self.maximized else self._doc()
        return base | {"maximized": self.maximized}


def on_closing(tracker, write):
    """Handler `closing`. Trả về None — trả False là HUỶ đóng, và lưu setting
    không bao giờ được quyền giữ cửa sổ lại."""
    try:
        write({ui_settings.WINDOW_KEY: tracker.snapshot()})
    except Exception as exc:                                  # noqa: BLE001
        print(f"Không lưu được vị trí cửa sổ: {exc}", file=sys.stderr)
    return None
```

- [x] **Step 4: Chạy, xác nhận xanh**

Run: `python3 -m unittest tests.test_desktop -v 2>&1 | tail -3`
Expected: `OK` (21 tests)

- [x] **Step 5: Commit**

```bash
git add app/desktop.py tests/test_desktop.py
git commit -m "desktop: hình học cửa sổ, theo dõi phóng to, handler closing"
```

---

### Task 7: `desktop.main()`, điểm vào, `requirements.txt`

**Files:**
- Modify: `app/desktop.py`, `ProductPlanner.pyw`, `chay.py`
- Create: `requirements.txt`
- Test: `tests/test_desktop.py` (thêm class), `tests/test_giao_dien.py` (thêm test)

**Interfaces:**
- Consumes: `server.build/run/stop/set_focus_hook/run_locked`, `probe`, `request_focus`, `notify`, `initial_geometry`, `GeometryTracker`, `on_closing`
- Produces: `main(debug=False) -> int` (mã thoát 0/2); `_open_window(url, geometry, debug) -> None` (phần duy nhất chạm pywebview, được mock trong test)

- [x] **Step 1: Test đỏ — thêm vào `tests/test_desktop.py`**

```python
class TestMain(unittest.TestCase):
    """main() với pywebview được mock: chỉ kiểm luồng quyết định."""

    def setUp(self):
        from unittest import mock
        self.mock = mock
        self.port = _cong_trong()
        self.tmp = Path(__import__("tempfile").mkdtemp())
        self.addCleanup(lambda: __import__("shutil").rmtree(self.tmp, ignore_errors=True))
        self.calls = []

    def _main(self, **over):
        m = self.mock
        opts = dict(port=self.port, db_path=self.tmp / "t.db",
                    open_window=lambda url, geo, debug: self.calls.append(("open", url, geo, debug)),
                    notify=lambda t, x: self.calls.append(("notify", t)),
                    import_webview=lambda: True)
        opts.update(over)
        return desktop.main(**opts)

    def test_cong_trong_thi_mo_cua_so_va_tat_server_khi_dong(self):
        code = self._main()
        self.assertEqual(code, 0)
        self.assertEqual(self.calls[0][:2], ("open", f"http://127.0.0.1:{self.port}/"))
        self.assertEqual(desktop.probe(self.port, timeout=0.5), "free")

    def test_dang_chay_thi_focus_roi_thoat(self):
        _GiaLap.kieu = "productplanner"; _GiaLap.focus_calls = []
        httpd = HTTPServer(("127.0.0.1", self.port), _GiaLap)
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        self.addCleanup(httpd.server_close); self.addCleanup(httpd.shutdown)
        self.assertEqual(self._main(), 0)
        self.assertEqual(_GiaLap.focus_calls, [1])
        self.assertEqual(self.calls, [])

    def test_chuong_trinh_la_thi_bao_va_thoat_2(self):
        _GiaLap.kieu = "html"
        httpd = HTTPServer(("127.0.0.1", self.port), _GiaLap)
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        self.addCleanup(httpd.server_close); self.addCleanup(httpd.shutdown)
        self.assertEqual(self._main(), 2)
        self.assertEqual(self.calls, [("notify", "Product Planner")])

    def test_thieu_pywebview_thi_bao_va_thoat_2(self):
        def thieu():
            raise ImportError("No module named 'webview'")
        self.assertEqual(self._main(import_webview=thieu), 2)
        self.assertEqual([c[0] for c in self.calls], ["notify"])
        self.assertEqual(desktop.probe(self.port, timeout=0.5), "free")

    def test_mo_cua_so_hong_thi_bao_tat_server_thoat_2(self):
        def hong(url, geo, debug):
            raise RuntimeError("WebView2 not found")
        self.assertEqual(self._main(open_window=hong), 2)
        self.assertEqual([c[0] for c in self.calls], ["notify"])
        self.assertEqual(desktop.probe(self.port, timeout=0.5), "free")

    def test_debug_di_toi_open_window(self):
        self._main(debug=True)
        self.assertTrue(self.calls[0][3])
```

Thêm vào `TestCuaSoRieng` trong `tests/test_giao_dien.py`:

```python
    def test_requirements_co_openpyxl_va_pywebview(self):
        req = read(ROOT / "requirements.txt")
        self.assertIn("openpyxl", req)
        self.assertRegex(req, r"pywebview>=6\.2")

    def test_hai_diem_vao_cung_goi_desktop_main(self):
        for name in ("ProductPlanner.pyw", "chay.py"):
            src = read(ROOT / name)
            self.assertIn("desktop.main(", src, name)
            self.assertNotIn("webbrowser", src, name)
        self.assertIn("debug=True", read(ROOT / "chay.py"))
```

- [x] **Step 2: Chạy, xác nhận đỏ**

Run: `python3 -m unittest tests.test_desktop.TestMain tests.test_giao_dien.TestCuaSoRieng 2>&1 | tail -3`
Expected: `TypeError: main() got an unexpected keyword argument 'port'` / `FileNotFoundError: requirements.txt`

- [x] **Step 3: Thêm `main()` và `_open_window()` vào cuối `app/desktop.py`**

```python
# ---------------------------------------------------------------------------
# Điểm vào
# ---------------------------------------------------------------------------

def _import_webview():
    import webview  # noqa: F401  — chỉ ở đây, chỉ trong main()
    return True


def _open_window(url, geometry, debug):
    """Tạo cửa sổ và chặn tới khi nó đóng. Chỉ hàm này chạm pywebview."""
    import webview

    saved = server.run_locked(lambda c: ui_settings.read_all(c).get(ui_settings.WINDOW_KEY))
    geo = initial_geometry(saved, webview.screens) if webview.screens else geometry

    window = webview.create_window(
        "Product Planner", url,
        x=geo["x"], y=geo["y"], width=geo["width"], height=geo["height"],
        maximized=geo["maximized"], min_size=(900, 600), text_select=True)

    tracker = GeometryTracker(window)
    if geo["maximized"]:
        tracker.on_maximized()
    window.events.resized += tracker.on_resized
    window.events.moved += tracker.on_moved
    window.events.maximized += tracker.on_maximized
    window.events.restored += tracker.on_restored
    window.events.closing += lambda *_: on_closing(
        tracker, lambda values: server.run_locked(
            lambda c: ui_settings.apply(c, values, allow_window=True)))

    def focus():
        window.restore()
        window.show()
        # Windows từ chối đưa cửa sổ của tiến trình khác lên trước; nháy
        # on_top là mẹo được chấp nhận rộng rãi để vượt qua hạn chế đó.
        window.on_top = True
        window.on_top = False
    server.set_focus_hook(focus)

    try:
        webview.start(debug=debug)
    finally:
        server.set_focus_hook(None)


def main(debug=False, *, port=server.PORT, db_path=None,
         open_window=_open_window, notify=notify, import_webview=_import_webview):
    """Mã thoát: 0 = xong hoặc đã chuyển sang cửa sổ đang mở; 2 = không mở được."""
    title = "Product Planner"

    state = probe(port)
    if state == "running":
        request_focus(port)
        return 0
    if state == "hung":
        notify(title, MSG_TREO)
        return 2
    if state == "foreign":
        notify(title, MSG_CONG_BAN)
        return 2

    try:
        import_webview()
    except ImportError:
        notify(title, MSG_THIEU_PYWEBVIEW)
        return 2

    try:
        httpd = server.build(port, db_path)
    except OSError:
        # Hai cú double-click gần nhau: cả hai thấy cổng trống, một bên bind
        # trước. Bên thua dò lại đúng một lần.
        if probe(port) == "running":
            request_focus(port)
            return 0
        notify(title, MSG_CONG_BAN)
        return 2

    thread = threading.Thread(target=server.run, args=(httpd,), daemon=True)
    thread.start()

    url = f"http://127.0.0.1:{port}/"
    w, h = DEFAULT_SIZE
    geometry = {"x": 160, "y": 90, "width": w, "height": h, "maximized": False}
    try:
        open_window(url, geometry, debug)
    except Exception as exc:                                  # noqa: BLE001
        notify(title, MSG_WEBVIEW2.format(err=exc))
        server.stop(httpd)
        return 2

    server.stop(httpd)
    return 0
```

- [x] **Step 4: Điểm vào và requirements**

`ProductPlanner.pyw`:

```python
"""Điểm khởi chạy Product Planner.

Đuôi .pyw để Windows chạy bằng pythonw.exe — không hiện cửa sổ console.
Double-click file này, hoặc một lối tắt trên Desktop trỏ tới nó.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from app import desktop  # noqa: E402

if __name__ == "__main__":
    sys.exit(desktop.main())
```

`chay.py`:

```python
"""Chạy Product Planner kèm cửa sổ console và DevTools (F12) — dùng khi cần xem lỗi.

Dùng hằng ngày thì double-click ProductPlanner.pyw, không có cửa sổ đen.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from app import desktop  # noqa: E402

if __name__ == "__main__":
    sys.exit(desktop.main(debug=True))
```

`requirements.txt`:

```
openpyxl
pywebview>=6.2
```

- [x] **Step 5: Chạy, xác nhận xanh — toàn bộ**

Run: `python3 -m unittest discover -s tests 2>&1 | grep -E "^(FAIL|ERROR):|^Ran|^OK|^FAILED"`
Expected: `OK`.

- [x] **Step 6: Commit**

```bash
git add app/desktop.py ProductPlanner.pyw chay.py requirements.txt tests/test_desktop.py tests/test_giao_dien.py
git commit -m "desktop.main: một app, cửa sổ riêng, tắt server khi đóng"
```

---

### Task 8: README, xác minh cuối, checklist Windows

**Files:**
- Modify: `README.md`

- [x] **Step 1: Sửa README**

Các mục cần đổi (tìm theo tiêu đề):

1. **"Cài một lần"**: thay `pip install openpyxl` bằng `pip install -r requirements.txt`; thêm câu: "Cần WebView2 Runtime — Windows 10/11 có sẵn; thiếu thì app hiện link tải."
2. **"Dùng hằng ngày"**: thay "Trình duyệt tự mở, không có cửa sổ đen." bằng:

```
Double-click **ProductPlanner.pyw**. App mở trong cửa sổ riêng, không dùng
Chrome hay Edge. **Đóng cửa sổ là tắt hẳn** — không còn server chạy ngầm.

Đang mở mà double-click lần nữa thì cửa sổ đang mở được đưa lên trước, không
có cửa sổ thứ hai.

Nếu cần xem lỗi, chạy bản có console: `python chay.py` — cùng cửa sổ đó, thêm
console và DevTools (F12).
```

3. Thêm mục mới **"## Cửa sổ và setting"** ngay trước "## Chạy kiểm thử":

```
## Cửa sổ và setting

App luôn chạy ở `http://127.0.0.1:8760` — cổng cố định, không dò. Nếu cổng bị
chương trình khác chiếm, app báo và thoát chứ không tự lên cổng khác. Bản
trước dò cổng trống, và mỗi lần lên cổng mới là trình duyệt coi đó là một site
khác: mọi setting biến mất. Đó là lý do duy nhất khiến setting "tự reset".

**Setting giao diện nằm trong `data/productplanner.db`**, bảng `settings`,
khoá `ui.*`: nền sáng/tối, bốn thanh hình học, trong suốt, làm mờ, nền
động/tĩnh, và kích thước · vị trí · trạng thái phóng to của cửa sổ. Không còn
gì trong trình duyệt. Sao lưu DB là sao lưu luôn setting.

Thanh trượt gửi giá trị **ngay khi thả chuột**; lúc đang kéo thì gom 250ms một
lần. Đóng cửa sổ ngay sau khi thả vẫn không mất gì — server chờ request đang
dở xong rồi mới tắt.

Setting cũ lưu trong Chrome/Edge **không mang sang được**: cửa sổ mới dùng
WebView2 với profile riêng. Chỉnh lại một lần là xong.

Trạng thái làm việc — khung đang mở, từ khoá, bộ lọc, danh sách mã đã dán —
**không** được nhớ. Mở lại là về Tổng quan.

Muốn chạy giao diện bằng `npm run dev` thì dựng riêng API: `python -m app.server`.
```

4. Trong "Phím tắt": bỏ câu "Lựa chọn được nhớ lại cho lần mở sau." nếu nó nhắc tới trình duyệt; giữ nguyên nếu chỉ nói "nhớ lại".
5. **"Cần gì để chạy"**: `Python 3.10 trở lên, cộng openpyxl và pywebview (pip install -r requirements.txt), và WebView2 Runtime.`
6. Bảng test: thêm `test_ui_settings.py` và `test_desktop.py` với số test thật (đếm bằng `grep -c "    def test_"`), cập nhật `test_server.py`, `test_phuc_vu_build.py`, `test_giao_dien.py`; cập nhật hai con số tổng ("**N test Python**", "**N test giao diện**") và hai dòng trong sơ đồ thư mục.
7. Sơ đồ thư mục: thêm `app/desktop.py ← điểm vào: cửa sổ, một app`, `app/ui_settings.py ← setting ui.*`, `requirements.txt`.

- [x] **Step 2: Xác minh cuối**

```bash
python3 -m unittest discover -s tests 2>&1 | tail -3
cd frontend && npx tsc -b && npx vitest run 2>&1 | grep "Tests " && npm run build 2>&1 | tail -2
git status --short
```

Expected: Python `OK`; Vitest `114 passed`; build xong; `git status` chỉ còn README (web/ đã commit ở Task 4 — nếu build lần này đổi hash asset thì `git add web` cùng README).

- [x] **Step 3: Commit**

```bash
git add README.md web
git commit -m "README: cửa sổ riêng, setting trong DB, cổng cố định"
```

- [x] **Step 4: Gửi người dùng checklist Windows** (không tự tick)

1. `pip install -r requirements.txt` trong thư mục `productplanner`.
2. Double-click `.pyw` → cửa sổ riêng, không mở tab trình duyệt.
3. Đổi nền tối, kéo Rộng, dời và đổi cỡ cửa sổ, đóng, mở lại → giữ nguyên.
4. Kéo Trong suốt rồi đóng ngay → mở lại vẫn đúng giá trị.
5. Phóng to, đóng, mở lại → vẫn phóng to; bỏ phóng to → về cỡ cũ.
6. Đang mở, double-click lần nữa → cửa sổ cũ lên trước, không có cửa sổ thứ hai.
7. Đóng → Task Manager không còn `pythonw.exe`.
8. `python chay.py` → cùng cửa sổ, có console, F12 mở DevTools.
