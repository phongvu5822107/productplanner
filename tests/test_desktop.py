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
