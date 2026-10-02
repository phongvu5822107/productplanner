"""Kiểm thử app/desktop.py: dò app đang chạy, hình học cửa sổ, đóng cửa sổ.

Không import pywebview. Cửa sổ và màn hình là object giả — phần logic cần
kiểm được ở mọi máy, kể cả máy không có WebView2.
"""
import contextlib
import io
import json
import socket
import sys
import threading
import time
import types
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import db, desktop, server, ui_settings  # noqa: E402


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
        elif self.kieu == "cu":
            # Product Planner trước bản cửa sổ riêng: api.handle trả 404 JSON
            # cho endpoint nó chưa có.
            body = json.dumps({"error": "Không có endpoint 'instance'"},
                              ensure_ascii=False).encode()
            code, ctype = 404, "application/json; charset=utf-8"
        elif self.kieu == "404json":
            body, code, ctype = b'{"error": "not found"}', 404, "application/json"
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

    def test_ban_cu_chua_co_endpoint_instance(self):
        self.assertEqual(desktop.probe(self._chay("cu")), "old")

    def test_404_json_khac_van_la_la(self):
        self.assertEqual(desktop.probe(self._chay("404json")), "foreign")

    def test_timeout_mac_dinh_du_rong_cho_may_cham(self):
        """Server bận ghi DB hay máy vừa thức dậy trả lời chậm hơn 1s; báo
        "treo" nhầm là chặn người dùng mở app."""
        import inspect
        self.assertEqual(inspect.signature(desktop.probe).parameters["timeout"].default, 3.0)

    def test_khong_phan_hoi_la_treo(self):
        self.assertEqual(desktop.probe(self._chay("treo"), timeout=0.3), "hung")

    def test_request_focus_goi_endpoint(self):
        port = self._chay("productplanner")
        self.assertTrue(desktop.request_focus(port))
        self.assertEqual(_GiaLap.focus_calls, [1])

    def test_request_focus_that_bai_tra_false(self):
        self.assertFalse(desktop.request_focus(_cong_trong(), timeout=0.3))

    def test_request_focus_tren_windows_cho_phep_nhuong_foreground(self):
        """Tiến trình đang ở foreground (bản vừa double-click) phải cho phép
        trước thì bản đang chạy mới được đưa cửa sổ lên."""
        import ctypes
        from unittest import mock
        port = self._chay("productplanner")
        thu_tu = []
        user32 = mock.Mock()
        user32.AllowSetForegroundWindow.side_effect = lambda n: thu_tu.append(("allow", n))
        goc = desktop._post

        def post(*a, **k):
            thu_tu.append(("post", a[1]))
            return goc(*a, **k)
        with mock.patch.object(sys, "platform", "win32"), \
                mock.patch.object(ctypes, "windll", mock.Mock(user32=user32), create=True), \
                mock.patch.object(desktop, "_post", post):
            self.assertTrue(desktop.request_focus(port))
        self.assertEqual(thu_tu, [("allow", -1), ("post", "focus")])

    def test_request_focus_allow_hong_van_goi_focus(self):
        import ctypes
        from unittest import mock
        port = self._chay("productplanner")
        user32 = mock.Mock()
        user32.AllowSetForegroundWindow.side_effect = OSError("không có user32")
        with mock.patch.object(sys, "platform", "win32"), \
                mock.patch.object(ctypes, "windll", mock.Mock(user32=user32), create=True):
            self.assertTrue(desktop.request_focus(port))
        self.assertEqual(_GiaLap.focus_calls, [1])


class TestThongBao(unittest.TestCase):
    def test_ngoai_windows_ghi_ra_stderr(self):
        import io
        from unittest import mock
        buf = io.StringIO()
        with mock.patch.object(sys, "platform", "linux"), mock.patch.object(sys, "stderr", buf):
            desktop.notify("Tiêu đề", "Nội dung")
        self.assertIn("Tiêu đề", buf.getvalue())
        self.assertIn("Nội dung", buf.getvalue())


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

    def test_initial_geometry_man_nho_thi_kep_vua_man(self):
        """Laptop 1366×768: 1600×900 tràn cả hai chiều, thanh tiêu đề nằm ngoài
        màn và không kéo cửa sổ về được."""
        g = desktop.initial_geometry(None, [_Man(0, 0, 1366, 768)])
        self.assertEqual(g, _win(x=20, y=30, width=1326, height=708))

    def test_initial_geometry_can_giua_man_chinh_khong_phai_man_dau(self):
        """screens[0] có thể là màn phụ nằm bên trái (x âm); màn chính là màn
        chứa điểm (0, 0)."""
        g = desktop.initial_geometry(None, [_Man(-1920, 0, 1920, 1080), _Man(0, 0, 2560, 1440)])
        self.assertEqual(g, _win(x=480, y=270, width=1600, height=900))

    def test_initial_geometry_khong_man_nao_chua_goc_thi_dung_man_dau(self):
        g = desktop.initial_geometry(None, [_Man(100, 50, 1920, 1080)])
        self.assertEqual(g, _win(x=260, y=140, width=1600, height=900))

    def test_initial_geometry_ngoai_man_nhung_maximized_giu_co(self):
        g = desktop.initial_geometry(_win(x=5000, y=5000, maximized=True), MAN_CHINH)
        self.assertTrue(g["maximized"])
        self.assertEqual((g["x"], g["y"]), (160, 90))


class _CuaSoChuaHien:
    """Như Window của pywebview 6.2.1: đọc x/y/width/height trước khi cửa sổ
    hiện là chờ `events.shown` 15s rồi hỏng vì `gui` còn None."""

    def __init__(self, x=160, y=90, width=1600, height=900):
        self.hien = False
        self._g = {"x": x, "y": y, "width": width, "height": height}

    def _doc(self, k):
        if not self.hien:
            raise RuntimeError("chưa start")
        return self._g[k]

    x = property(lambda self: self._doc("x"))
    y = property(lambda self: self._doc("y"))
    width = property(lambda self: self._doc("width"))
    height = property(lambda self: self._doc("height"))


class TestTheoDoiHinhHoc(unittest.TestCase):
    def test_initial_khong_cham_cua_so(self):
        w = _CuaSoChuaHien()
        t = desktop.GeometryTracker(w, initial={"x": 160, "y": 90, "width": 1600, "height": 900})
        t.on_maximized()
        self.assertEqual(t.snapshot(), _win(x=160, y=90, width=1600, height=900, maximized=True))

    def test_resized_dang_doc_do_thi_maximized_chen_vao_khong_ghi_nham(self):
        """pywebview chạy mỗi handler trên một luồng mới. Luồng `resized` đọc
        bounds (đã là cỡ phóng to) trong khi luồng `maximized` chạy xong trước
        — kết quả đọc đó không được thành cỡ thường."""
        dang_doc, cho_doc = threading.Event(), threading.Event()

        class Cham(_CuaSo):
            @property
            def x(self):
                dang_doc.set()
                cho_doc.wait(5)
                return self._x

            @x.setter
            def x(self, v):
                self._x = v

        w = Cham(10, 20, 1000, 700)
        t = desktop.GeometryTracker(w, initial={"x": 10, "y": 20, "width": 1000, "height": 700})
        w.x, w.y, w.width, w.height = 0, 0, 1920, 1040        # Windows đã phóng to
        luong = threading.Thread(target=t.on_resized, args=(1920, 1040))
        luong.start()
        self.assertTrue(dang_doc.wait(5))
        t.on_maximized()
        cho_doc.set()
        luong.join(5)
        self.assertEqual(t.snapshot(), _win(x=10, y=20, width=1000, height=700, maximized=True))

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

    def test_doi_cua_so_roi_phong_to_giu_vi_tri_moi(self):
        w = _CuaSo(10, 20, 1000, 700)
        t = desktop.GeometryTracker(w)
        w.x, w.y = 200, 250; t.on_moved(200, 250)
        w.x, w.y, w.width, w.height = 0, 0, 1920, 1040
        t.on_moved(0, 0); t.on_resized(1920, 1040); t.on_maximized()
        self.assertEqual(t.snapshot(), _win(x=200, y=250, width=1000, height=700, maximized=True))


class _TrangThai:
    """Giả enum .NET qua pythonnet: str() ra tên thành viên."""

    def __init__(self, ten):
        self.ten = ten

    def __str__(self):
        return self.ten


class _Rect:
    def __init__(self, x, y, w, h):
        self.X, self.Y, self.Width, self.Height = x, y, w, h


class _Form:
    """Giả BrowserView (WinForms Form) của pywebview: Bounds/RestoreBounds là
    pixel VẬT LÝ, `_scale` là DPI/96 — winforms.get_position/get_size chia cho
    nó để ra pixel logic."""

    def __init__(self, state="Normal", bounds=(0, 0, 0, 0), restore=(0, 0, 0, 0), scale=1.0):
        self.WindowState = _TrangThai(state)
        self.Bounds = _Rect(*bounds)
        self.RestoreBounds = _Rect(*restore)
        self._scale = scale


class TestHinhHocGoc(unittest.TestCase):
    def test_binh_thuong_doc_bounds_chia_scale(self):
        w = types.SimpleNamespace(native=_Form("Normal", (300, 150, 2400, 1350), (0, 0, 1, 1), 1.5))
        self.assertEqual(desktop.native_geometry(w),
                         _win(x=200, y=100, width=1600, height=900))

    def test_phong_to_doc_restore_bounds(self):
        w = types.SimpleNamespace(native=_Form("Maximized", (-12, -12, 3864, 2184),
                                               (300, 150, 2400, 1350), 1.5))
        self.assertEqual(desktop.native_geometry(w),
                         _win(x=200, y=100, width=1600, height=900, maximized=True))

    def test_thu_nho_doc_restore_bounds_va_khong_phong_to(self):
        w = types.SimpleNamespace(native=_Form("Minimized", (-32000, -32000, 160, 28),
                                               (100, 50, 1200, 800), 1.0))
        self.assertEqual(desktop.native_geometry(w),
                         _win(x=100, y=50, width=1200, height=800))

    def test_khong_co_native_tra_none(self):
        self.assertIsNone(desktop.native_geometry(None))
        self.assertIsNone(desktop.native_geometry(types.SimpleNamespace(native=None)))

    def test_native_hong_tra_none(self):
        class Hong:
            @property
            def WindowState(self):
                raise RuntimeError("form đã dispose")
        self.assertIsNone(desktop.native_geometry(types.SimpleNamespace(native=Hong())))


class TestDongCuaSo(unittest.TestCase):
    def test_luu_snapshot_vao_cho_chua_khong_ghi_db(self):
        cat = []
        t = desktop.GeometryTracker(_CuaSo(1, 2, 800, 600))
        self.assertIsNone(desktop.on_closing(t, cat.append))
        self.assertEqual(cat, [_win(x=1, y=2, width=800, height=600)])

    def test_uu_tien_hinh_hoc_goc(self):
        """Thứ tự sự kiện không đáng tin (WinForms bắn maximized trước resized,
        mỗi handler một luồng); trạng thái của Form lúc đóng thì đáng tin."""
        cat = []
        t = desktop.GeometryTracker(_CuaSo(1, 2, 800, 600))
        w = types.SimpleNamespace(native=_Form("Maximized", (0, 0, 1920, 1040),
                                               (40, 50, 1000, 700), 1.0))
        desktop.on_closing(t, cat.append, w)
        self.assertEqual(cat, [_win(x=40, y=50, width=1000, height=700, maximized=True)])

    def test_native_hong_thi_lui_ve_bo_theo_doi(self):
        class Hong:
            @property
            def WindowState(self):
                raise RuntimeError("form đã dispose")
        cat = []
        t = desktop.GeometryTracker(_CuaSo(1, 2, 800, 600))
        desktop.on_closing(t, cat.append, types.SimpleNamespace(native=Hong()))
        self.assertEqual(cat, [_win(x=1, y=2, width=800, height=600)])

    def test_loi_van_dong_va_khong_tra_false(self):
        import io
        from unittest import mock

        def hong(_):
            raise RuntimeError("không đọc được cửa sổ")
        buf = io.StringIO()
        with mock.patch.object(sys, "stderr", buf):
            ret = desktop.on_closing(desktop.GeometryTracker(_CuaSo()), hong)
        self.assertIsNone(ret)
        self.assertIn("không đọc được cửa sổ", buf.getvalue())


class _SuKien:
    """Như webview.event.Event, nhưng chạy handler đồng bộ để test tất định."""

    def __init__(self):
        self.items = []
        self._da = threading.Event()

    def __iadd__(self, fn):
        self.items.append(fn)
        return self

    def set(self, *args):
        self._da.set()
        return any(fn(*args) is False for fn in self.items)

    def wait(self, timeout=None):
        return self._da.wait(timeout)


class _CuaSoWebview(_CuaSoChuaHien):
    def __init__(self, **kw):
        super().__init__(kw["x"], kw["y"], kw["width"], kw["height"])
        self.tao = kw
        self.events = types.SimpleNamespace(**{k: _SuKien() for k in (
            "resized", "moved", "maximized", "restored", "closing", "shown")})
        self.native = None
        self.goi = []
        self.huy_luc_destroy = None
        self.luong_hide = None

    def restore(self):
        self.goi.append("restore")

    def hide(self):
        self.luong_hide = threading.get_ident()
        self.goi.append("hide")

    def destroy(self):
        # Như pywebview: destroy() làm bắn `closing`; kết quả (True = bị huỷ)
        # được giữ lại để test biết cửa sổ có đóng thật không.
        self.goi.append("destroy")
        self.huy_luc_destroy = self.events.closing.set()

    def show(self):
        self.goi.append("show")

    on_top = property(lambda self: False, lambda self, v: self.goi.append(("on_top", v)))


class _KhayGia:
    """Vừa là `make_tray` (`tao`) vừa là Tray trả về (`stop`). `tao` lưu các
    callback và ghi lại cửa sổ đã hiện chưa lúc nó được gọi."""

    def __init__(self, test):
        self.test = test
        self.cb, self.dung, self.hien_luc_tao = None, False, None

    def tao(self, **cb):
        self.cb = cb
        self.hien_luc_tao = self.test.window.hien
        return self

    def stop(self):
        self.dung = True


class TestMoCuaSo(unittest.TestCase):
    """_open_window với module `webview` giả trong sys.modules."""

    def setUp(self):
        from unittest import mock
        self.mock = mock
        self.tmp = Path(__import__("tempfile").mkdtemp())
        self.addCleanup(lambda: __import__("shutil").rmtree(self.tmp, ignore_errors=True))
        goc = server._CONN
        server._CONN = db.open_db(self.tmp / "t.db", same_thread=False)

        def dong():
            server._CONN.close()
            server._CONN = goc
        self.addCleanup(dong)
        self.addCleanup(server.set_focus_hook, None)
        self.window = None
        self.ghi_nhan = {}

    def _webview(self, trong_start, hien=True):
        def create_window(title, url, **kw):
            self.window = _CuaSoWebview(**kw)
            return self.window

        def start(func=None, **_):
            # Đúng thứ tự của pywebview thật (webview/__init__.py): `func` chạy
            # trên một luồng khởi động TRƯỚC guilib.create_window — song song
            # với việc dựng cửa sổ, không phải sau khi cửa sổ đã hiện.
            luong = None
            if func:
                luong = threading.Thread(target=func, daemon=True)
                luong.start()
                luong.join(0.1)   # func không chờ `shown` thì đã chạy xong ở đây
            if hien:
                self.window.hien = True
                self.window.events.shown.set()
            if luong:
                luong.join(2)
            trong_start(self.window)
        return types.SimpleNamespace(screens=[_Man(0, 0, 1920, 1080)],
                                     create_window=create_window, start=start)

    def _mo(self, trong_start, make_tray=None, tat_may=lambda: False, dong_bo=True,
            nen=None, hien=True):
        """`make_tray=None` là không có khay. `dong_bo` chạy `_nen` ngay trên
        luồng gọi để test tất định; False thì để luồng daemon thật. `nen` thay
        hẳn `_nen` (test tự quyết lúc nào việc nền chạy). `hien=False`: cửa sổ
        không bao giờ bắn `shown`."""
        khay = make_tray if make_tray is not None else (lambda **kw: None)
        if nen is not None:
            nen = self.mock.patch.object(desktop, "_nen", nen)
        elif dong_bo:
            nen = self.mock.patch.object(desktop, "_nen", lambda fn, *a: fn(*a))
        else:
            nen = contextlib.nullcontext()
        webview = self._webview(trong_start, hien)
        with self.mock.patch.dict(sys.modules, {"webview": webview}), nen:
            desktop._open_window("http://127.0.0.1:1/", None, False,
                                 make_tray=khay, tat_may=tat_may)

    def _ui_window(self):
        return server.run_locked(lambda c: ui_settings.read_all(c).get("ui.window"))

    def test_khong_doc_hinh_hoc_truoc_khi_start_va_ghi_ui_window_luc_dong(self):
        def trong_start(w):
            self.ghi_nhan["huy"] = w.events.closing.set()
        self._mo(trong_start)
        self.assertFalse(self.ghi_nhan["huy"])
        self.assertEqual(self._ui_window(), _win(x=160, y=90, width=1600, height=900))

    def test_closing_khong_cho_lock_cua_server(self):
        """`closing` chạy trên luồng giao diện. Một request đang giữ _LOCK
        không được làm đơ cửa sổ lúc đóng — ghi DB để sau webview.start()."""
        def trong_start(w):
            with server._LOCK:
                luong = threading.Thread(target=w.events.closing.set, daemon=True)
                luong.start()
                luong.join(2)
                self.ghi_nhan["xong_khi_lock_bi_giu"] = not luong.is_alive()
            self.ghi_nhan["db_luc_closing"] = self._ui_window()
        self._mo(trong_start)
        self.assertTrue(self.ghi_nhan["xong_khi_lock_bi_giu"])
        self.assertIsNone(self.ghi_nhan["db_luc_closing"])
        self.assertEqual(self._ui_window(), _win(x=160, y=90, width=1600, height=900))

    def test_ui_window_hong_trong_db_thi_ve_mac_dinh(self):
        server.run_locked(lambda c: (db.set_setting(
            c, "ui.window", json.dumps({"x": 5, "y": 5, "width": 0, "height": 0})), c.commit()))
        self._mo(lambda w: None)
        self.assertEqual({k: self.window.tao[k] for k in ("x", "y", "width", "height")},
                         {"x": 160, "y": 90, "width": 1600, "height": 900})

    def test_ghi_db_loi_khong_nem(self):
        import io
        buf = io.StringIO()
        with self.mock.patch.object(ui_settings, "apply", side_effect=RuntimeError("database is locked")), \
                self.mock.patch.object(sys, "stderr", buf):
            self._mo(lambda w: w.events.closing.set())
        self.assertIn("database is locked", buf.getvalue())

    def _focus_khi(self, trang_thai):
        def trong_start(w):
            w.native = None if trang_thai is None else _Form(trang_thai)
            server._FOCUS_HOOK()
        self._mo(trong_start)
        return self.window.goi

    def test_focus_chay_tron_tren_luong_giao_dien(self):
        """pywebview 6.2.1 (issue #1823): `on_top` gán Form.TopMost ngay trên
        luồng gọi, không Invoke. Gọi từ luồng khác lúc luồng giao diện đang
        kích hoạt lại WebView2 vừa ẩn là deadlock — cửa sổ Not Responding khi
        mở lại từ khay. Cả chuỗi restore/show/on_top phải chạy bên trong
        form.Invoke."""
        class _FormInvoke(_Form):
            InvokeRequired = True

            def __init__(self, goi):
                super().__init__("Normal")
                self.goi, self.trong_invoke = goi, False

            def Invoke(self, uy_thac):
                self.goi.append("invoke")
                self.trong_invoke = True
                try:
                    uy_thac()
                finally:
                    self.trong_invoke = False

        he_thong = types.SimpleNamespace(
            Func={object: lambda fn: fn}, Type=object)   # Func[Type](fn) → fn

        def trong_start(w):
            w.native = _FormInvoke(w.goi)
            ghi = []
            w.__class__ = type("_CoGhi", (w.__class__,), {
                "on_top": property(lambda s: False,
                                   lambda s, v: ghi.append(s.native.trong_invoke))})
            server._FOCUS_HOOK()
            self.ghi_nhan["on_top_trong_invoke"] = ghi
        with self.mock.patch.dict(sys.modules, {"System": he_thong}):
            self._mo(trong_start)
        self.assertEqual(self.window.goi, ["invoke", "show"])
        self.assertEqual(self.ghi_nhan["on_top_trong_invoke"], [True, True])

    def test_focus_khi_phong_to_khong_restore(self):
        self.assertEqual(self._focus_khi("Maximized"), ["show", ("on_top", True), ("on_top", False)])

    def test_focus_khi_thu_nho_thi_restore(self):
        self.assertEqual(self._focus_khi("Minimized"),
                         ["restore", "show", ("on_top", True), ("on_top", False)])

    def test_focus_khong_biet_trang_thai_khong_restore(self):
        self.assertEqual(self._focus_khi(None), ["show", ("on_top", True), ("on_top", False)])

    # --- thu về khay -------------------------------------------------------

    def test_bam_x_co_khay_thi_huy_dong_an_va_ghi_ui_window(self):
        khay = _KhayGia(self)

        def trong_start(w):
            self.ghi_nhan["huy"] = w.events.closing.set()
            self.ghi_nhan["db_luc_an"] = self._ui_window()
        self._mo(trong_start, make_tray=khay.tao)
        self.assertIs(self.ghi_nhan["huy"], True)
        self.assertIn("hide", self.window.goi)
        self.assertEqual(self.ghi_nhan["db_luc_an"], _win(x=160, y=90, width=1600, height=900))

    def test_bam_x_khi_lock_bi_giu_khong_do(self):
        """`closing` chạy trên luồng giao diện. Request đang giữ _LOCK không được
        làm đơ nó: cả ẩn cửa sổ lẫn ghi ui.window đều đi qua luồng phụ."""
        khay = _KhayGia(self)

        def cho(dieu_kien, giay=2.0):
            han = time.monotonic() + giay
            while time.monotonic() < han and not dieu_kien():
                time.sleep(0.01)
            return dieu_kien()

        def trong_start(w):
            with server._LOCK:
                ket = []
                luong = threading.Thread(
                    target=lambda: ket.append(w.events.closing.set()), daemon=True)
                luong.start()
                luong.join(2)
                self.ghi_nhan["xong_khi_lock_bi_giu"] = not luong.is_alive()
                self.ghi_nhan["huy"] = ket[0] if ket else None
                self.ghi_nhan["an_khi_lock_bi_giu"] = cho(lambda: "hide" in w.goi)
                self.ghi_nhan["hide_ngoai_handler"] = w.luong_hide != luong.ident
            self.ghi_nhan["ghi_sau_khi_nha"] = cho(lambda: self._ui_window() is not None)
        self._mo(trong_start, make_tray=khay.tao, dong_bo=False)
        self.assertTrue(self.ghi_nhan["xong_khi_lock_bi_giu"])
        self.assertIs(self.ghi_nhan["huy"], True)
        self.assertTrue(self.ghi_nhan["an_khi_lock_bi_giu"])
        self.assertTrue(self.ghi_nhan["hide_ngoai_handler"])   # hide() không chạy trong handler
        self.assertTrue(self.ghi_nhan["ghi_sau_khi_nha"])

    def test_thoat_han_khi_dang_an_thi_dong_va_go_icon(self):
        khay = _KhayGia(self)

        def trong_start(w):
            w.events.closing.set()          # bấm X → ẩn
            khay.cb["on_quit"]()            # Thoát hẳn từ khay
        with self.mock.patch.object(desktop, "on_closing", wraps=desktop.on_closing) as chup:
            self._mo(trong_start, make_tray=khay.tao)
        self.assertIn("destroy", self.window.goi)
        self.assertIs(self.window.huy_luc_destroy, False)
        self.assertEqual(chup.call_count, 1)    # cửa sổ ẩn: không đọc lại hình học
        self.assertTrue(khay.dung)

    def test_thoat_han_hai_lan_chi_destroy_mot_lan(self):
        khay = _KhayGia(self)

        def trong_start(w):
            khay.cb["on_quit"]()
            khay.cb["on_quit"]()
        self._mo(trong_start, make_tray=khay.tao)
        self.assertEqual(self.window.goi.count("destroy"), 1)

    def test_thoat_han_loi_thi_cho_bam_lai(self):
        """destroy() ném lỗi thì cửa sổ chưa đóng: cờ Thoát hẳn không được kẹt,
        nếu không app ở khay không còn cách nào tắt."""
        khay = _KhayGia(self)

        def trong_start(w):
            lan = []

            def destroy():
                lan.append(1)
                if len(lan) == 1:
                    raise RuntimeError("destroy hỏng")
                w.goi.append("destroy")
            w.destroy = destroy
            khay.cb["on_quit"]()
            khay.cb["on_quit"]()
        with contextlib.redirect_stderr(io.StringIO()) as err:
            self._mo(trong_start, make_tray=khay.tao)
        self.assertIn("destroy hỏng", err.getvalue())
        self.assertEqual(self.window.goi.count("destroy"), 1)

    def test_tat_may_thi_dong_that(self):
        khay = _KhayGia(self)

        def trong_start(w):
            self.ghi_nhan["huy"] = w.events.closing.set()
        self._mo(trong_start, make_tray=khay.tao, tat_may=lambda: True)
        self.assertIs(self.ghi_nhan["huy"], False)
        self.assertNotIn("hide", self.window.goi)

    def test_khong_co_khay_thi_dong_nhu_cu(self):
        """Khay chưa lên (hoặc không có): bấm X phải đóng thật. Cửa sổ ẩn mà
        không có icon là tiến trình ma."""
        def trong_start(w):
            self.ghi_nhan["huy"] = w.events.closing.set()
        self._mo(trong_start)
        self.assertIs(self.ghi_nhan["huy"], False)
        self.assertNotIn("hide", self.window.goi)

    def test_khay_chet_thi_hien_cua_so_va_dong_la_tat(self):
        khay = _KhayGia(self)

        def trong_start(w):
            khay.cb["on_lost"]()
            self.ghi_nhan["goi"] = list(w.goi)
            self.ghi_nhan["huy"] = w.events.closing.set()
        self._mo(trong_start, make_tray=khay.tao)
        self.assertIn("show", self.ghi_nhan["goi"])
        self.assertIs(self.ghi_nhan["huy"], False)
        self.assertNotIn("hide", self.window.goi)

    def test_khay_chet_ngay_luc_dung_thi_khong_an(self):
        """on_lost có thể đến trước khi make_tray kịp trả Tray về: Tray chết
        được gán vào SAU đó không được làm cửa sổ ẩn."""
        khay = _KhayGia(self)

        def tao_roi_chet(**cb):
            cb["on_lost"]()
            return khay

        def trong_start(w):
            self.ghi_nhan["huy"] = w.events.closing.set()
        self._mo(trong_start, make_tray=tao_roi_chet)
        self.assertIs(self.ghi_nhan["huy"], False)
        self.assertNotIn("hide", self.window.goi)
        self.assertIn("show", self.window.goi)

    def test_mo_tu_khay_thi_hien_va_lan_sau_chup_lai_hinh_hoc(self):
        khay = _KhayGia(self)

        def trong_start(w):
            w.events.closing.set()
            khay.cb["on_open"]()
            w.events.closing.set()
        with self.mock.patch.object(desktop, "on_closing", wraps=desktop.on_closing) as chup:
            self._mo(trong_start, make_tray=khay.tao)
        goi = self.window.goi
        self.assertGreater(goi.index("show"), goi.index("hide"))
        self.assertEqual(goi.count("hide"), 2)
        self.assertEqual(chup.call_count, 2)    # hiện lại rồi thì hình học đọc lại

    def test_khay_tao_sau_khi_giao_dien_chay(self):
        khay = _KhayGia(self)
        self._mo(lambda w: None, make_tray=khay.tao)
        self.assertIs(khay.hien_luc_tao, True)

    def test_cua_so_khong_hien_thi_khong_tao_khay(self):
        """`shown` không đến (cửa sổ dựng hỏng): không có khay, bấm X là đóng."""
        khay = _KhayGia(self)

        def trong_start(w):
            self.ghi_nhan["huy"] = w.events.closing.set()
        with self.mock.patch.object(desktop, "CHO_HIEN", 0.1), \
                contextlib.redirect_stderr(io.StringIO()) as err:
            self._mo(trong_start, make_tray=khay.tao, hien=False)
        self.assertIn("Cửa sổ chưa hiện", err.getvalue())
        self.assertIsNone(khay.cb)
        self.assertIs(self.ghi_nhan["huy"], False)
        self.assertNotIn("hide", self.window.goi)

    def test_mo_ngay_sau_bam_x_thi_khong_an_lai(self):
        """hide() chạy ở luồng phụ. Bấm Mở lọt vào trước khi nó chạy thì việc
        ẩn đã lỗi thời: cửa sổ phải còn hiện."""
        khay = _KhayGia(self)
        hang_doi = []

        def trong_start(w):
            w.events.closing.set()           # bấm X: ẩn được xếp hàng, chưa chạy
            khay.cb["on_open"]()             # bấm Mở ngay
            for fn, a in hang_doi:           # giờ việc nền mới chạy
                fn(*a)
        self._mo(trong_start, make_tray=khay.tao,
                 nen=lambda fn, *a: hang_doi.append((fn, a)))
        goi = self.window.goi
        self.assertIn("show", goi)
        self.assertNotIn("hide", goi)

    def test_ket_thuc_start_thi_go_khay(self):
        khay = _KhayGia(self)
        self._mo(lambda w: w.events.closing.set(), make_tray=khay.tao)
        self.assertTrue(khay.dung)

    def test_nen_an_bang_chan_tri(self):
        self.assertIs(desktop.nen_an(True, False, False), True)
        self.assertIs(desktop.nen_an(False, False, False), False)   # không khay
        self.assertIs(desktop.nen_an(True, True, False), False)     # Thoát hẳn
        self.assertIs(desktop.nen_an(True, False, True), False)     # tắt máy

    def test_dang_tat_may_la_bool_va_false_luc_binh_thuong(self):
        self.assertIs(desktop.dang_tat_may(), False)

    def test_nen_chay_tren_luong_daemon_khac(self):
        xong, ket = threading.Event(), {}

        def viec(x):
            luong = threading.current_thread()
            ket.update(ident=luong.ident, daemon=luong.daemon, x=x)
            xong.set()
        desktop._nen(viec, 7)
        self.assertTrue(xong.wait(2))
        self.assertNotEqual(ket["ident"], threading.get_ident())
        self.assertTrue(ket["daemon"])
        self.assertEqual(ket["x"], 7)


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
                    notify=lambda t, x: (self.calls.append(("notify", t)), setattr(self, "text", x)),
                    import_webview=lambda: True,
                    tailscale_close=lambda: self.calls.append(("ts_close",)))
        opts.update(over)
        return desktop.main(**opts)

    def test_dong_cua_so_thi_ngat_tailscale_truoc_khi_tat_server(self):
        """Đóng cửa sổ là ngắt truy cập từ xa. Ngắt TRƯỚC khi tắt server: tắt
        server trước thì trong khoảnh khắc đó link vẫn mở mà trỏ vào hư không."""
        thu_tu = []
        that = desktop.server.stop
        def stop(h):
            thu_tu.append("stop"); that(h)
        with self.mock.patch.object(desktop.server, "stop", stop):
            self.assertEqual(self._main(tailscale_close=lambda: thu_tu.append("ts")), 0)
        # Lần hai sau stop(): lệnh bật đang chạy dở có thể đã kịp chia sẻ.
        self.assertEqual(thu_tu, ["ts", "stop", "ts"])

    def test_ngat_tailscale_hong_van_thoat_binh_thuong(self):
        def hong():
            raise RuntimeError("tailscale boom")
        self.assertEqual(self._main(tailscale_close=hong), 0)
        self.assertEqual(desktop.probe(self.port, timeout=0.5), "free")

    def test_thoat_thi_dung_lan_boc_bom_truoc_khi_tat_server(self):
        """Thoát hẳn khi đang bốc BOM: huỷ cả cây tiến trình Claude, rồi mới tắt server."""
        thu_tu = []
        that = desktop.server.stop
        def stop(h):
            thu_tu.append("stop"); that(h)
        def hong():
            thu_tu.append("bom"); raise RuntimeError("bom boom")
        with self.mock.patch.object(desktop.server, "stop", stop):
            self.assertEqual(self._main(bom_dung=hong), 0)
        self.assertEqual(thu_tu[:2], ["bom", "stop"])

    def test_mac_dinh_dung_lan_boc_bom_cua_chay(self):
        import inspect
        from app.bom import chay
        self.assertIs(inspect.signature(desktop.main).parameters["bom_dung"].default,
                      chay.dung_khi_thoat)

    def test_mac_dinh_dung_ham_cua_api(self):
        import inspect
        from app import api
        self.assertIs(inspect.signature(desktop.main).parameters["tailscale_close"].default,
                      api.tailscale_close)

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

    def test_ban_cu_thi_bao_tat_pythonw_va_thoat_2(self):
        _GiaLap.kieu = "cu"
        httpd = HTTPServer(("127.0.0.1", self.port), _GiaLap)
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        self.addCleanup(httpd.server_close); self.addCleanup(httpd.shutdown)
        self.assertEqual(self._main(), 2)
        self.assertEqual(self.calls, [("notify", "Product Planner")])
        self.assertEqual(self.text, desktop.MSG_CU)

    def test_treo_thi_bao_treo_va_thoat_2(self):
        with self.mock.patch.object(desktop, "probe", return_value="hung"):
            self.assertEqual(self._main(), 2)
        self.assertEqual(self.calls, [("notify", "Product Planner")])
        self.assertEqual(self.text, desktop.MSG_TREO)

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


if __name__ == "__main__":
    unittest.main()
