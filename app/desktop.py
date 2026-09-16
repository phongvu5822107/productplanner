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

    `resized` và `moved` có thể bắn TRƯỚC `maximized`, nên lúc nhận `maximized`
    phải lùi về giá trị ngay trước đó. Sự kiện không đổi hình học (moved rồi
    resized cùng một bộ bounds khi phóng to) không được đẩy `prev`, nhờ vậy
    lùi một bước ở `maximized` vẫn về đúng cỡ thường."""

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
        moi = self._doc()
        if moi == self._normal:
            return
        self._prev = self._normal
        self._normal = moi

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
