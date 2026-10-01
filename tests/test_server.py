"""Kiểm thử tầng HTTP: phục vụ file tĩnh, gọi API qua nhiều luồng, chặn đường dẫn lạ."""
import io
import json
import re
import shutil
import socket
import sys
import tempfile
import threading
import time
import unittest
from unittest import mock
import urllib.error
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import api, clone, db, server, todo  # noqa: E402
from tests.helpers import make_workbook, sku  # noqa: E402

PORT = 8791
BASE = f"http://127.0.0.1:{PORT}"


class TestServer(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = Path(tempfile.mkdtemp())
        cls.dbfile = cls.tmp / "test.db"
        xlsx = cls.tmp / "master.xlsx"
        make_workbook(xlsx, [sku("ABC-100", **{"Giá List": 1000}), sku("XYZ-200")])

        conn = db.open_db(cls.dbfile)
        clone.run(conn, str(xlsx), trigger="test")
        conn.close()

        # Giống hệt cách serve() dựng connection, để bắt được lỗi chéo luồng.
        server._CONN = db.open_db(cls.dbfile, same_thread=False)
        cls.httpd = server.ThreadingHTTPServer(("127.0.0.1", PORT), server.Handler)
        cls.thread = threading.Thread(target=cls.httpd.serve_forever, daemon=True)
        cls.thread.start()
        time.sleep(0.3)

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()
        server._CONN.close()
        shutil.rmtree(cls.tmp, ignore_errors=True)

    def post(self, name, payload=None):
        req = urllib.request.Request(
            f"{BASE}/api/{name}",
            data=json.dumps(payload or {}).encode(),
            headers={"Content-Type": "application/json"})
        return json.loads(urllib.request.urlopen(req, timeout=5).read())

    def test_api_chay_duoc_tu_luong_khac(self):
        """ThreadingHTTPServer xử lý mỗi request trên một luồng riêng.

        Connection của SQLite mặc định chỉ dùng được trong luồng tạo ra nó — đây
        chính là lỗi 500 gặp lúc kiểm chứng lần đầu.
        """
        self.assertGreater(len(self.post("meta")["columns"]), 40)

    def test_nhieu_request_song_song(self):
        errors = []

        def hit():
            try:
                self.post("search", {"query": "ABC"})
            except Exception as exc:                          # noqa: BLE001
                errors.append(exc)

        threads = [threading.Thread(target=hit) for _ in range(12)]
        for t in threads:
            t.start()
        for t in threads:
            t.join()
        self.assertEqual(errors, [])

    def test_phuc_vu_file_tinh(self):
        """Phục vụ đúng những file mà bản build hiện tại thật sự có.

        Không chép cứng tên file: Vite băm tên theo nội dung, nên
        `assets/index-CNhey0Gd.js` đổi sau mỗi lần build. Đọc tên từ chính
        index.html là cách duy nhất không phải sửa test mỗi lần build lại.
        """
        with urllib.request.urlopen(BASE + "/", timeout=5) as res:
            self.assertEqual(res.status, 200)
            html = res.read().decode()
        self.assertGreater(len(html), 0)

        refs = re.findall(r'(?:src|href)="([^"]+)"', html)
        refs = [r for r in refs if not r.startswith(("http", "data:"))]
        self.assertTrue(refs, "index.html không tham chiếu asset nào")

        for ref in refs:
            path = "/" + ref.lstrip("./")
            with self.subTest(asset=path):
                with urllib.request.urlopen(BASE + path, timeout=5) as res:
                    self.assertEqual(res.status, 200, path)
                    self.assertGreater(len(res.read()), 0, path)

    def test_chan_duong_dan_ra_ngoai_thu_muc_web(self):
        for path in ["/../app/db.py", "/..%2fapp%2fdb.py", "/../../etc/passwd"]:
            with self.assertRaises(urllib.error.HTTPError, msg=path) as ctx:
                urllib.request.urlopen(BASE + path, timeout=5)
            self.assertEqual(ctx.exception.code, 404)

    def test_json_hong_tra_400(self):
        req = urllib.request.Request(f"{BASE}/api/meta", data=b"{khong-phai-json",
                                     headers={"Content-Type": "application/json"})
        with self.assertRaises(urllib.error.HTTPError) as ctx:
            urllib.request.urlopen(req, timeout=5)
        self.assertEqual(ctx.exception.code, 400)


class TestTailscaleChiTaiMay(unittest.TestCase):
    """Ba route Tailscale: chặn khi request đi qua `tailscale serve`, và chạy
    NGOÀI khoá DB — một lệnh Tailscale vài giây không được làm treo tra cứu."""

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.port = 8796
        self.httpd = server.build(port=self.port, db_path=self.tmp / "t.db")
        threading.Thread(target=server.run, args=(self.httpd,), daemon=True).start()
        self.base = f"http://127.0.0.1:{self.port}"
        self.gia = mock.patch.object(
            api, "tailscale_status", lambda c, p: {"on": False, "url": None, "problem": None})
        self.gia.start()
        # ROUTES giữ tham chiếu hàm cũ — vá luôn trong bảng.
        ok = lambda c, p: {"on": False}  # noqa: E731
        self.gia2 = mock.patch.dict(api.ROUTES, {"tailscale_status": api.tailscale_status,
                                                 "tailscale_on": ok, "tailscale_off": ok})
        self.gia2.start()

    def tearDown(self):
        self.gia2.stop()
        self.gia.stop()
        server.stop(self.httpd)
        shutil.rmtree(self.tmp, ignore_errors=True)

    def post(self, name, headers=None):
        h = {"Content-Type": "application/json", **(headers or {})}
        req = urllib.request.Request(f"{self.base}/api/{name}", data=b"{}", headers=h)
        return urllib.request.urlopen(req, timeout=5)

    def test_tai_may_thi_chay(self):
        r = self.post("tailscale_status")
        self.assertEqual(json.loads(r.read())["on"], False)

    def test_qua_tailscale_serve_thi_403(self):
        for h in ({"Tailscale-User-Login": "phong@example.com"},
                  {"X-Forwarded-For": "100.64.0.2"}):
            with self.assertRaises(urllib.error.HTTPError) as ctx:
                self.post("tailscale_status", h)
            self.assertEqual(ctx.exception.code, 403, h)

    def test_ca_ba_route_deu_chan(self):
        for r in ("tailscale_status", "tailscale_on", "tailscale_off"):
            with self.assertRaises(urllib.error.HTTPError) as ctx:
                self.post(r, {"X-Forwarded-For": "100.64.0.2"})
            self.assertEqual(ctx.exception.code, 403, r)

    def test_host_la_hoac_forwarded_host_thi_403(self):
        """`tailscale serve` giữ Host ts.net và gắn X-Forwarded-Host — chặn cả
        khi bản Tailscale cũ không gắn header danh tính hay XFF."""
        for h in ({"Host": "may-nha.tail1234.ts.net"},
                  {"X-Forwarded-Host": "may-nha.tail1234.ts.net"}):
            with self.assertRaises(urllib.error.HTTPError) as ctx:
                self.post("tailscale_on", h)
            self.assertEqual(ctx.exception.code, 403, h)

    def test_trang_web_la_khong_bat_duoc_tu_xa(self):
        """CSRF: một trang web bất kỳ trong trình duyệt thường gửi POST
        "simple" (text/plain, không preflight) tới 127.0.0.1 để bật chia sẻ."""
        for h in ({"Origin": "https://trang-la.example"},
                  {"Content-Type": "text/plain"}):
            with self.assertRaises(urllib.error.HTTPError) as ctx:
                self.post("tailscale_on", h)
            self.assertEqual(ctx.exception.code, 403, h)

    def test_cua_so_app_van_bat_duoc(self):
        for origin in (f"http://127.0.0.1:{self.port}", "http://localhost:5173"):
            r = self.post("tailscale_on", {"Origin": origin})
            self.assertEqual(r.status, 200, origin)

    def test_route_thuong_qua_serve_van_chay(self):
        r = self.post("meta", {"Tailscale-User-Login": "phong@example.com"})
        self.assertEqual(r.status, 200)

    def test_khong_cho_khoa_db(self):
        with server._LOCK:
            r = self.post("tailscale_status")
            self.assertEqual(r.status, 200)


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

    def test_focus_hook_loi_tra_ok_false_kem_loi(self):
        """Cửa sổ đang đóng dở hay pywebview ném lỗi: bên gọi nhận lỗi đọc
        được, server không trả 500 rỗng."""
        def hong():
            raise RuntimeError("cửa sổ đã đóng")
        server.set_focus_hook(hong)
        self.assertEqual(self.post("focus"), {"ok": False, "error": "cửa sổ đã đóng"})

    def test_khong_tai_su_dung_dia_chi_tren_windows(self):
        """SO_REUSEADDR trên Windows cho hai tiến trình cùng bind 8760 — mất
        hẳn cơ chế "một app duy nhất". Nơi khác giữ mặc định để bind lại
        nhanh sau khi tắt."""
        self.assertEqual(server._Server.allow_reuse_address, sys.platform != "win32")
        self.assertIsInstance(self.httpd, server._Server)
        self.assertFalse(self.httpd.daemon_threads)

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

    def test_stop_khong_treo_vi_keep_alive_ranh(self):
        """Webview luôn giữ kết nối keep-alive mở dù đã xong request; stop()
        không được chờ nó mãi."""
        sock = socket.create_connection(("127.0.0.1", self.port))
        try:
            sock.sendall(
                b"POST /api/instance HTTP/1.1\r\n"
                b"Host: 127.0.0.1\r\n"
                b"Content-Type: application/json\r\n"
                b"Content-Length: 2\r\n"
                b"\r\n"
                b"{}")
            sock.recv(4096)  # đọc phản hồi, KHÔNG đóng socket — giả lập keep-alive rảnh

            result = {}

            def goi_stop():
                result["bat_dau"] = time.time()
                server.stop(self.httpd)
                result["ket_thuc"] = time.time()

            t = threading.Thread(target=goi_stop, daemon=True)
            t.start()
            t.join(5)
            self.httpd = None
            self.assertFalse(t.is_alive(), "stop() vẫn treo sau 5s")
            self.assertLess(result["ket_thuc"] - result["bat_dau"], 3,
                            "stop() phải trả về dưới 3s dù còn kết nối keep-alive rảnh")
        finally:
            sock.close()


class TestBuildAttachTodo(unittest.TestCase):
    """build() nối todo.db cạnh DB chính; không đọc TodoList.txt thật khi test."""

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.httpd = None
        self.addCleanup(shutil.rmtree, self.tmp, True)

    def tearDown(self):
        if self.httpd is not None:
            server.stop(self.httpd)

    def chay(self, httpd):
        """stop() gọi shutdown() — chỉ trả về khi serve_forever đang chạy, nên phải chạy luồng."""
        self.httpd = httpd
        threading.Thread(target=server.run, args=(httpd,), daemon=True).start()

    def test_build_attach_todo_canh_db(self):
        # db_path có sẵn (test/tuỳ chọn) → KHÔNG nhập TodoList.txt, kể cả khi file thật tồn tại.
        thu = self.tmp / "TodoList.txt"
        thu.write_text("-Việc không được nhập | Tiến độ: chưa có\n", encoding="utf-8")
        with mock.patch.object(todo, "TODOLIST_PATH", thu):
            self.chay(server.build(port=8797, db_path=self.tmp / "t.db"))
        self.assertTrue(todo.available(server._CONN))
        self.assertTrue((self.tmp / "todo.db").exists())
        self.assertEqual(server._CONN.execute("SELECT COUNT(*) FROM todo.tasks").fetchone()[0], 0)

    def test_build_mac_dinh_nhap_todolist_mot_lan(self):
        # Không db_path (chạy thật) → todo.db ở TODO_PATH và nhập TodoList.txt đúng một lần.
        thu = self.tmp / "TodoList.txt"
        thu.write_text("-Việc một | Tiến độ: chưa có\n-Việc hai | Tiến độ: đã gọi\n", encoding="utf-8")
        goc = db.open_db
        with mock.patch.object(todo, "TODOLIST_PATH", thu), \
                mock.patch.object(todo, "TODO_PATH", self.tmp / "data" / "todo.db"), \
                mock.patch.object(db, "open_db",
                                  lambda path=None, same_thread=True: goc(self.tmp / "m.db", same_thread)):
            self.chay(server.build(port=8797))
        self.assertEqual(server._CONN.execute("SELECT COUNT(*) FROM todo.tasks").fetchone()[0], 2)
        self.assertEqual(server._CONN.execute("SELECT COUNT(*) FROM todo.task_logs").fetchone()[0], 1)

    def test_build_attach_hong_van_chay(self):
        rac = self.tmp / "todo.db"
        rac.write_bytes(b"khong phai sqlite " * 60)
        err = io.StringIO()
        with mock.patch("sys.stderr", err):
            self.chay(server.build(port=8797, db_path=self.tmp / "t.db"))
        self.assertFalse(todo.available(server._CONN))
        self.assertIn("todo.db", err.getvalue())
        self.assertEqual(server._CONN.execute("SELECT COUNT(*) FROM products").fetchone()[0], 0)

    def test_cong_ban_khong_attach_va_khong_nhap(self):
        # Cổng bận → OSError; một instance thua cuộc không được đụng todo.db/TodoList.txt
        # (nếu không hai instance chạy đua có thể nhập đôi).
        thu = self.tmp / "TodoList.txt"
        thu.write_text("-Việc | Tiến độ: chưa có\n", encoding="utf-8")
        chiem = socket.socket()
        chiem.bind(("127.0.0.1", 0))
        chiem.listen(1)
        self.addCleanup(chiem.close)
        with mock.patch.object(todo, "TODOLIST_PATH", thu), \
                mock.patch.object(todo, "TODO_PATH", self.tmp / "todo.db"):
            with self.assertRaises(OSError):
                server.build(port=chiem.getsockname()[1], db_path=self.tmp / "t.db")
        self.assertFalse((self.tmp / "todo.db").exists())


if __name__ == "__main__":
    unittest.main()
