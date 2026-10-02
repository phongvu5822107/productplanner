"""Điểm vào của app: cửa sổ riêng, một app duy nhất; đóng cửa sổ thu về khay,
chỉ "Thoát hẳn" từ khay mới tắt server.

Vòng đời:

    probe(8760) ──running──▶ request_focus ──▶ thoát 0
        │ foreign/hung/old ──▶ notify ──▶ thoát 2
        │ free
        ▼
    server.build() ──OSError──▶ probe lần nữa (hai lần mở cùng lúc)
        │
        ▼
    tạo cửa sổ ──▶ webview.start(func=bat_khay) ──▶ chờ `shown` ──▶ khay lên: icon + menu
        │
        ├─ bấm X ──▶ closing ─┬─ có khay, chưa Thoát hẳn, không tắt máy ──▶ ẨN
        │                     │    (server + Tailscale chạy tiếp; icon/.pyw mở lại qua focus())
        │                     └─ không khay / khay chết / Thoát hẳn / Windows tắt máy ──▶ đóng thật
        └─ khay ▸ Thoát hẳn ──▶ dang_thoat ──▶ destroy() ──▶ closing ──▶ đóng thật
        ▼
    webview.start() trả về ──▶ khay.stop() ──▶ ghi ui.window ──▶ huỷ lần bốc BOM ──▶ ngắt Tailscale ──▶ server.stop() ──▶ thoát 0

Nguyên tắc an toàn: không bao giờ có cửa sổ ẩn mà không có icon khay — đó là
một tiến trình ma, không mở lại được, không tắt được. Nên chỉ ẩn khi `khay`
đã lên và còn sống; thiếu pystray/Pillow, icon chưa lên, hay khay chết giữa
chừng thì bấm X là tắt hẳn như bản trước.

`closing` chạy ĐỒNG BỘ trên luồng giao diện WinForms (pywebview giữ
`should_lock`) nên chỉ CHỤP hình học cửa sổ vào bộ nhớ: không lấy _LOCK,
không chạm DB — một request đang giữ Lock sẽ làm đơ cửa sổ đúng lúc đóng.
Với cùng lý do, khi ẩn thì `hide()` và ghi ui.window đều đi qua `_nen()` (luồng
daemon): gọi hide() ngay giữa một FormClosing đang bị huỷ là rủi ro không cần
thiết — sang luồng phụ thì nó chạy sau khi handler đã trả về — còn ghi phải chờ
_LOCK. Khi đóng thật, ghi DB xảy ra sau khi webview.start() trả về.
Phần setting đang chờ của giao diện cũng KHÔNG được hỏi ngược ở đây:
evaluate_js đứng chờ kết quả cần chính luồng giao diện — kẹt. Frontend đã
gửi ngay khi thả chuột, server.stop() chờ request dở xong; thế là đủ.

Module này là nơi DUY NHẤT import pywebview, và chỉ import bên trong
_open_window()/_import_webview(). Trước webview.start() KHÔNG được đọc
window.x/y/width/height: pywebview 6.2.1 chờ `events.shown` 15 giây rồi hỏng
vì giao diện chưa dựng — cửa sổ không bao giờ mở.
"""
import json
import socket
import sys
import threading
import urllib.error
import urllib.request

from . import api, server, tray, ui_settings
from .bom import chay as bom_chay

DEFAULT_SIZE = (1600, 900)
#: Giây chờ cửa sổ bắn `shown` trước khi dựng khay. `webview.start(func=...)`
#: chạy `func` song song với việc dựng cửa sổ, không phải sau đó.
CHO_HIEN = 15
_HINH = ("x", "y", "width", "height")
MIN_OVERLAP = 100

MSG_THIEU_PYWEBVIEW = (
    "Thiếu thư viện pywebview.\n\n"
    "Mở Command Prompt trong thư mục productplanner và chạy:\n"
    "    pip install -r requirements.txt")
MSG_CONG_BAN = (
    f"Cổng {server.PORT} đang bị một chương trình khác dùng.\n\n"
    "Tắt chương trình đó hoặc đổi PORT trong app/server.py rồi mở lại.")
MSG_CU = (
    "Một Product Planner bản cũ đang chạy ngầm.\n\n"
    "Mở Task Manager, tắt pythonw.exe rồi mở lại.")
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


def _la_ban_cu(exc):
    """404 JSON của api.handle bản trước (chưa có endpoint instance):
    `{"error": "Không có endpoint 'instance'"}`."""
    try:
        error = json.loads(exc.read()).get("error")
    except Exception:                                         # noqa: BLE001
        return False
    return isinstance(error, str) and "instance" in error


def probe(port=server.PORT, timeout=3.0):
    """Có gì đang nghe ở cổng này?

    running  Product Planner — trả đúng chữ ký
    old      Product Planner bản cũ, chưa có endpoint instance (thường là
             server ngầm từ trước bản cửa sổ riêng, không tự tắt)
    free     không ai nghe (kết nối bị từ chối)
    foreign  có gì đó nhưng không phải Product Planner
    hung     có nghe nhưng không trả lời trong `timeout`
    """
    try:
        status, body = _post(port, "instance", timeout)
    except urllib.error.HTTPError as exc:
        return "old" if _la_ban_cu(exc) else "foreign"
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
    if sys.platform == "win32":
        # Windows chỉ cho đưa cửa sổ lên trước khi tiến trình đang ở
        # foreground — chính bản vừa double-click này — nhường quyền đó.
        # ASFW_ANY = -1: nhường cho bất kỳ tiến trình nào (bản đang chạy).
        try:
            import ctypes
            ctypes.windll.user32.AllowSetForegroundWindow(-1)
        except Exception:                                     # noqa: BLE001
            pass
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


def _man_chinh(screens):
    """Màn chính là màn chứa điểm (0, 0); screens[0] có thể là màn phụ."""
    for s in screens:
        if s.x <= 0 < s.x + s.width and s.y <= 0 < s.y + s.height:
            return s
    return screens[0]


def initial_geometry(saved, screens):
    """Hình học lúc mở: bản đã lưu nếu còn hợp lệ, không thì mặc định căn giữa
    màn hình chính, thu lại cho vừa màn nhỏ (laptop 1366×768 — 1600×900 tràn
    và thanh tiêu đề nằm ngoài màn). Cờ maximized giữ nguyên kể cả khi vị trí
    phải về mặc định."""
    maximized = bool(saved and saved.get("maximized"))
    if saved and fits_screen(saved, screens):
        return {k: saved[k] for k in _HINH} | {"maximized": maximized}
    s = _man_chinh(screens)
    w = min(DEFAULT_SIZE[0], s.width - 40)
    h = min(DEFAULT_SIZE[1], s.height - 60)
    return {"x": s.x + (s.width - w) // 2, "y": max(s.y, s.y + (s.height - h) // 2),
            "width": w, "height": h, "maximized": maximized}


class GeometryTracker:
    """Nhớ cỡ THƯỜNG của cửa sổ qua các sự kiện của pywebview — đường lùi khi
    không đọc được trạng thái gốc của Form lúc đóng (native_geometry).

    `resized` và `moved` có thể bắn TRƯỚC `maximized`, nên lúc nhận `maximized`
    phải lùi về giá trị ngay trước đó. Sự kiện không đổi hình học (moved rồi
    resized cùng một bộ bounds khi phóng to) không được đẩy `prev`, nhờ vậy
    lùi một bước ở `maximized` vẫn về đúng cỡ thường.

    pywebview chạy mỗi handler trên một luồng mới, nên mọi thay đổi trạng thái
    đi qua một Lock; đọc cửa sổ nằm NGOÀI Lock và cờ `maximized` được xét lại
    sau khi đọc — một `maximized` chen vào lúc đang đọc thì bỏ kết quả đọc.

    `initial` (x, y, width, height) là hình học vừa truyền cho create_window:
    trước webview.start() không được đọc cửa sổ (xem docstring module)."""

    def __init__(self, window, initial=None):
        self._w = window
        self._lock = threading.Lock()
        self.maximized = False
        self._normal = ({k: int(initial[k]) for k in _HINH}
                        if initial is not None else self._doc())
        self._prev = self._normal

    def _doc(self):
        w = self._w
        return {"x": int(w.x), "y": int(w.y), "width": int(w.width), "height": int(w.height)}

    def _ghi_nhan(self):
        if self.maximized:
            return
        moi = self._doc()
        with self._lock:
            if self.maximized or moi == self._normal:
                return
            self._prev = self._normal
            self._normal = moi

    def on_resized(self, *_):
        self._ghi_nhan()

    def on_moved(self, *_):
        self._ghi_nhan()

    def on_maximized(self, *_):
        with self._lock:
            if not self.maximized:
                self._normal = self._prev
            self.maximized = True

    def on_restored(self, *_):
        with self._lock:
            self.maximized = False

    def snapshot(self):
        with self._lock:
            maximized, normal = self.maximized, self._normal
        base = normal if maximized else self._doc()
        return base | {"maximized": maximized}


#: FormWindowState của WinForms: Normal = 0, Minimized = 1, Maximized = 2.
_TRANG_THAI = ("Normal", "Minimized", "Maximized")


def window_state(window):
    """Tên FormWindowState của Form gốc, None nếu không đọc được (không phải
    WinForms, Form chưa dựng hay đã dispose). pythonnet trả enum mà str() ra
    tên thành viên; bản cũ trả số nguyên — nhận cả hai."""
    try:
        state = window.native.WindowState
        ten = str(state).rsplit(".", 1)[-1]
        if ten in _TRANG_THAI:
            return ten
        i = int(state)
        return _TRANG_THAI[i] if 0 <= i < len(_TRANG_THAI) else None
    except Exception:                                         # noqa: BLE001
        return None


def native_geometry(window):
    """Hình học lúc đóng đọc thẳng từ Form WinForms — nguồn đáng tin hơn thứ
    tự sự kiện (WinForms bắn `maximized` trước `resized`, mỗi handler một
    luồng). Đang phóng to hay thu nhỏ thì cỡ thường nằm ở RestoreBounds.

    Bounds là pixel VẬT LÝ; chia cho `form._scale` (DPI/96) y như
    winforms.get_position/get_size để ra pixel logic — đơn vị mà create_window
    nhận lúc mở lại. Lỗi gì cũng trả None để bên gọi lùi về GeometryTracker."""
    try:
        ten = window_state(window)
        if ten is None:
            return None
        form = window.native
        rect = form.Bounds if ten == "Normal" else form.RestoreBounds
        scale = form._scale
        return {"x": int(rect.X / scale), "y": int(rect.Y / scale),
                "width": int(rect.Width / scale), "height": int(rect.Height / scale),
                "maximized": ten == "Maximized"}
    except Exception:                                         # noqa: BLE001
        return None


def on_closing(tracker, stash, window=None):
    """Handler `closing`: chụp hình học rồi đưa cho `stash` (một chỗ chứa
    trong bộ nhớ). KHÔNG ghi DB — handler chạy trên luồng giao diện, còn ghi
    DB phải chờ _LOCK; bên gọi ghi sau khi webview.start() trả về.

    Luôn trả None, kể cả khi lỗi: trả False là HUỶ đóng, và lưu setting không
    bao giờ được quyền giữ cửa sổ lại."""
    try:
        snap = native_geometry(window) if window is not None else None
        stash(snap if snap is not None else tracker.snapshot())
    except Exception as exc:                                  # noqa: BLE001
        print(f"Không lưu được vị trí cửa sổ: {exc}", file=sys.stderr)
    return None


def _ghi_ui_window(snap):
    """Ghi hình học đã chụp lúc `closing`. Lỗi ghi ra stderr, không ném: cửa
    sổ đã đóng rồi, server vẫn phải được tắt."""
    if snap is None:
        return
    try:
        server.run_locked(lambda c: ui_settings.apply(
            c, {ui_settings.WINDOW_KEY: snap}, allow_window=True))
    except Exception as exc:                                  # noqa: BLE001
        print(f"Không lưu được vị trí cửa sổ: {exc}", file=sys.stderr)


# ---------------------------------------------------------------------------
# Thu về khay
# ---------------------------------------------------------------------------

def _nen(fn, *args):
    """Chạy `fn(*args)` trên một luồng daemon mới. Dùng cho mọi việc mà handler
    `closing` (luồng giao diện) không được tự làm: hide() và ghi DB."""
    threading.Thread(target=fn, args=args, daemon=True).start()


def dang_tat_may():
    """Windows đang tắt máy/đăng xuất? Khi đó `closing` phải cho đóng — chặn
    lại là làm Windows hiện "chương trình đang ngăn tắt máy". Nơi khác, hoặc
    không hỏi được thì False."""
    if sys.platform != "win32":
        return False
    try:
        import ctypes
        return bool(ctypes.windll.user32.GetSystemMetrics(0x2000))   # SM_SHUTTINGDOWN
    except Exception:                                         # noqa: BLE001
        return False


def _tren_luong_giao_dien(window, fn):
    """Chạy `fn()` trên luồng giao diện WinForms (form.Invoke), chờ nó xong.

    pywebview 6.2.1 gán `on_top` (Form.TopMost) ngay trên luồng gọi, không
    Invoke (issue #1823). Gọi từ luồng khác đúng lúc luồng giao diện đang kích
    hoạt lại một WebView2 vừa ẩn là hai luồng chờ nhau mãi: cửa sổ Not
    Responding khi mở lại từ khay. Chưa có form (test, cửa sổ chưa dựng) hoặc
    đã ở luồng giao diện thì chạy thẳng."""
    form = getattr(window, "native", None)
    if form is None or not getattr(form, "InvokeRequired", False):
        return fn()
    from System import Func, Type   # pythonnet — pywebview đã nạp sẵn
    form.Invoke(Func[Type](fn))
    return None


def nen_an(co_khay, dang_thoat, tat_may):
    """Bấm X thì ẩn (True) hay đóng thật (False)? Chỉ ẩn khi CÓ khay và đó
    không phải đường thoát thật."""
    return bool(co_khay and not dang_thoat and not tat_may)


# ---------------------------------------------------------------------------
# Điểm vào
# ---------------------------------------------------------------------------

def _import_webview():
    import webview  # noqa: F401  — chỉ ở đây, chỉ trong main()
    return True


def _doc_ui_window():
    """ui.window đã lưu, đã qua validate. Hỏng hay thiếu thì None — một dòng
    width=0 trong DB không được thành một cửa sổ không nhìn thấy."""
    try:
        saved = server.run_locked(lambda c: ui_settings.read_all(c).get(ui_settings.WINDOW_KEY))
        return ui_settings.validate(ui_settings.WINDOW_KEY, saved)
    except Exception:                                         # noqa: BLE001
        return None


def _open_window(url, geometry, debug, make_tray=tray.create, tat_may=dang_tat_may):
    """Tạo cửa sổ và chặn tới khi nó đóng, rồi ghi ui.window. Chỉ hàm này
    chạm pywebview.

    Khay được dựng sau khi cửa sổ bắn `shown`: `webview.start(func=...)` chạy
    `func` song song với việc dựng cửa sổ, nên `bat_khay` tự chờ. `make_tray` nhận `on_open=`, `on_quit=`,
    `on_lost=` và trả Tray hoặc None; `tat_may` cho test thay."""
    import webview

    screens = webview.screens
    geo = initial_geometry(_doc_ui_window(), screens) if screens else geometry

    window = webview.create_window(
        "Product Planner", url,
        x=geo["x"], y=geo["y"], width=geo["width"], height=geo["height"],
        maximized=geo["maximized"], min_size=(900, 600), text_select=True)

    tracker = GeometryTracker(window, initial={k: geo[k] for k in _HINH})
    if geo["maximized"]:
        tracker.on_maximized()
    window.events.resized += tracker.on_resized
    window.events.moved += tracker.on_moved
    window.events.maximized += tracker.on_maximized
    window.events.restored += tracker.on_restored
    chup = []
    an = False           # cửa sổ đang ẩn về khay
    dang_thoat = False   # đã chọn Thoát hẳn: mọi lần `closing` sau đó là đóng thật
    khay = None          # Tray | None — chỉ có sau khi giao diện chạy
    khay_chet = False    # on_lost đã bắn (kể cả trước khi `khay` kịp được gán)

    def closing(*_):
        nonlocal an
        if not an:   # đang ẩn thì dùng bản đã chụp lúc ẩn, không đọc lại
            on_closing(tracker, chup.append, window)
        if nen_an(khay is not None and not khay_chet, dang_thoat, tat_may()):
            an = True
            _nen(_ghi_ui_window, chup[-1] if chup else None)
            _nen(an_neu_con_an)
            return False
        return None
    window.events.closing += closing

    def focus():
        nonlocal an
        an = False
        _tren_luong_giao_dien(window, dua_len_truoc)

    def dua_len_truoc():
        # Chạy trên luồng giao diện (xem _tren_luong_giao_dien). Chỉ restore
        # khi đang thu nhỏ: restore() đưa về Normal, tức là bỏ phóng to. Không
        # đọc được trạng thái thì cũng không restore.
        if window_state(window) == "Minimized":
            window.restore()
        window.show()
        # Windows từ chối đưa cửa sổ của tiến trình khác lên trước; nháy
        # on_top là mẹo được chấp nhận rộng rãi để vượt qua hạn chế đó.
        window.on_top = True
        window.on_top = False
    server.set_focus_hook(focus)

    def on_quit():
        nonlocal dang_thoat
        if dang_thoat:   # bấm lần hai lúc chuỗi tắt còn đang chạy
            return
        dang_thoat = True
        try:
            window.destroy()
        except Exception as exc:                              # noqa: BLE001
            dang_thoat = False   # chưa đóng được: để bấm lại, đừng kẹt ở khay
            print(f"Không thoát được: {exc}", file=sys.stderr)

    def on_lost():
        nonlocal khay, khay_chet
        khay_chet = True
        khay = None
        try:
            focus()
        except Exception as exc:                              # noqa: BLE001
            print(f"Không hiện được cửa sổ: {exc}", file=sys.stderr)

    def an_neu_con_an():
        # Bấm Mở (hoặc double-click .pyw) có thể lọt vào giữa lúc bấm X và lúc
        # luồng phụ này chạy: khi đó việc ẩn đã lỗi thời.
        if an:
            window.hide()

    def bat_khay():
        nonlocal khay
        # pywebview chạy hàm này trên một luồng khởi động TRƯỚC khi dựng cửa sổ
        # (webview/__init__.py). Icon lên sớm thì bấm Mở/Thoát hẳn sẽ gọi
        # show()/destroy() vào cửa sổ chưa có. Cửa sổ không bao giờ hiện thì
        # không có khay — bấm X là tắt, như bản trước.
        if not window.events.shown.wait(CHO_HIEN):
            print("Cửa sổ chưa hiện, không dựng icon khay", file=sys.stderr)
            return
        try:
            khay = make_tray(on_open=focus, on_quit=on_quit, on_lost=on_lost)
        except Exception as exc:                              # noqa: BLE001
            print(f"Không có icon khay: {exc}", file=sys.stderr)

    try:
        webview.start(func=bat_khay, debug=debug)
    finally:
        server.set_focus_hook(None)
        if khay is not None:
            khay.stop()
    _ghi_ui_window(chup[-1] if chup else None)


def main(debug=False, *, port=server.PORT, db_path=None,
         open_window=_open_window, notify=notify, import_webview=_import_webview,
         tailscale_close=api.tailscale_close, bom_dung=bom_chay.dung_khi_thoat):
    """Mã thoát: 0 = xong hoặc đã chuyển sang cửa sổ đang mở; 2 = không mở được."""
    title = "Product Planner"

    state = probe(port)
    if state == "running":
        request_focus(port)
        return 0
    if state == "hung":
        notify(title, MSG_TREO)
        return 2
    if state == "old":
        notify(title, MSG_CU)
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

    # Đang bốc BOM: huỷ (giết cả cây tiến trình Claude) — không để `claude -p`
    # chạy mồ côi sau khi app đã thoát. Lỗi ở đây không được chặn việc thoát.
    try:
        bom_dung()
    except Exception:                                         # noqa: BLE001
        pass
    # Đóng cửa sổ là ngắt truy cập từ xa (công tắc Tailscale). Làm TRƯỚC khi
    # tắt server, và không bao giờ để nó làm hỏng việc thoát.
    try:
        tailscale_close()
    except Exception:                                         # noqa: BLE001
        pass
    server.stop(httpd)
    # Lần hai: một lệnh bật đang chạy dở lúc đóng có thể đã kịp chia sẻ —
    # server.stop() chờ nó xong, giờ gỡ nốt.
    try:
        tailscale_close()
    except Exception:                                         # noqa: BLE001
        pass
    return 0
