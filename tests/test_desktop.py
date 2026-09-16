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

    def test_doi_cua_so_roi_phong_to_giu_vi_tri_moi(self):
        w = _CuaSo(10, 20, 1000, 700)
        t = desktop.GeometryTracker(w)
        w.x, w.y = 200, 250; t.on_moved(200, 250)
        w.x, w.y, w.width, w.height = 0, 0, 1920, 1040
        t.on_moved(0, 0); t.on_resized(1920, 1040); t.on_maximized()
        self.assertEqual(t.snapshot(), _win(x=200, y=250, width=1000, height=700, maximized=True))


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


if __name__ == "__main__":
    unittest.main()
