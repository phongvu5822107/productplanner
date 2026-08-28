"""Kiểm thử tầng HTTP: phục vụ file tĩnh, gọi API qua nhiều luồng, chặn đường dẫn lạ."""
import json
import re
import shutil
import sys
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import clone, db, server  # noqa: E402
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


if __name__ == "__main__":
    unittest.main()
