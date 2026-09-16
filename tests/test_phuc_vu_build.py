"""Kiểm thử tầng phục vụ file tĩnh cho bản build của Vite.

Bản vanilla cũ chỉ có ba loại file phẳng trong `web/`. Bản React thêm ba thứ
mà server cũ chưa xử lý, và cả ba đều hỏng theo kiểu im lặng:

- **Kiểu MIME của `.js`.** `mimetypes` đọc registry Windows; ở một số máy nó
  trả `text/plain` cho `.js`. Trình duyệt từ chối ES module sai kiểu và chỉ
  hiện màn hình trắng.
- **Đường dẫn sâu.** Refresh ở một view không phải gốc phải ra lại app, không
  phải 404 — nhưng một file `.js` gọi sai thì phải 404 thật, đừng trả HTML.
- **Hàng rào thư mục.** So tiền tố chuỗi cho `web-legacy` lọt qua vì nó bắt đầu
  bằng đúng chữ `web`.

Bộ test dựng một `WEB_DIR` giả để không phụ thuộc vào việc đã build hay chưa.
"""
import json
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

PORT = 8793
BASE = f"http://127.0.0.1:{PORT}"


class PhucVuBuildCase(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = Path(tempfile.mkdtemp())

        # Cây thư mục giống hệt output của `vite build`
        cls.web = cls.tmp / "web"
        (cls.web / "assets").mkdir(parents=True)
        (cls.web / "fonts").mkdir()
        (cls.web / "index.html").write_text(
            "<!doctype html><title>PP</title>", encoding="utf-8")
        (cls.web / "assets" / "index-a1b2c3.js").write_text(
            "export const x=1", encoding="utf-8")
        (cls.web / "assets" / "index-d4e5f6.css").write_text(
            ":root{--x:1}", encoding="utf-8")
        (cls.web / "fonts" / "f.woff2").write_bytes(b"\x00wOF2")
        (cls.web / "bg").mkdir()
        (cls.web / "bg" / "sakura.mp4").write_bytes(b"\x00\x00\x00\x18ftypmp42")
        (cls.web / "bg" / "sakura.webp").write_bytes(b"RIFF\x00\x00\x00\x00WEBP")

        # Thư mục anh em có tiền tố trùng — bẫy của phép so startswith
        (cls.tmp / "web-legacy").mkdir()
        (cls.tmp / "web-legacy" / "cu.html").write_text("cu", encoding="utf-8")

        cls.dbfile = cls.tmp / "test.db"
        xlsx = cls.tmp / "master.xlsx"
        make_workbook(xlsx, [sku("ABC-100"), sku("XYZ-200")])
        conn = db.open_db(cls.dbfile)
        clone.run(conn, str(xlsx), trigger="test")
        conn.close()

        cls._web_goc = server.WEB_DIR
        server.WEB_DIR = cls.web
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
        server.WEB_DIR = cls._web_goc
        shutil.rmtree(cls.tmp, ignore_errors=True)

    def get(self, path):
        return urllib.request.urlopen(BASE + path, timeout=5)

    # -- MIME --------------------------------------------------------------

    def test_js_luon_co_kieu_javascript(self):
        """Sai kiểu ở đây = màn hình trắng, không có lỗi nào hiện ra."""
        ctype = self.get("/assets/index-a1b2c3.js").headers["Content-Type"]
        self.assertIn("javascript", ctype)
        self.assertIn("utf-8", ctype)

    def test_css_va_font_dung_kieu(self):
        self.assertIn("text/css", self.get("/assets/index-d4e5f6.css").headers["Content-Type"])
        self.assertEqual("font/woff2", self.get("/fonts/f.woff2").headers["Content-Type"])

    def test_nen_vuon_hoa_dung_kieu(self):
        """mimetypes đọc registry Windows, và ở đó .mp4 hay bị gán sai. Trình
        duyệt nhận sai kiểu thì <video> im lặng không phát, không báo gì."""
        self.assertEqual("video/mp4", self.get("/bg/sakura.mp4").headers["Content-Type"])
        self.assertEqual("image/webp", self.get("/bg/sakura.webp").headers["Content-Type"])

    # -- SPA fallback ------------------------------------------------------

    def test_duong_dan_sau_tra_ve_app(self):
        for path in ["/tong-quan", "/tra-cuu/TGM1NE-160L", "/lich-su"]:
            body = self.get(path).read().decode()
            self.assertIn("<!doctype html>", body.lower(), path)

    def test_file_thieu_van_404_chu_khong_tra_html(self):
        """Một bundle gọi sai tên file mà nhận HTML sẽ hỏng ở chỗ khác, khó lần."""
        for path in ["/assets/khong-co.js", "/fonts/thieu.woff2", "/a/b/c.css"]:
            with self.assertRaises(urllib.error.HTTPError, msg=path) as ctx:
                self.get(path)
            self.assertEqual(ctx.exception.code, 404, path)

    def test_get_vao_api_khong_tra_html(self):
        with self.assertRaises(urllib.error.HTTPError) as ctx:
            self.get("/api/meta")
        self.assertEqual(ctx.exception.code, 404)

    # -- hàng rào thư mục --------------------------------------------------

    def test_khong_voi_sang_duoc_web_legacy(self):
        """Bẫy tiền tố: 'web-legacy' bắt đầu bằng đúng chữ 'web'."""
        for path in ["/../web-legacy/cu.html", "/..%2fweb-legacy%2fcu.html"]:
            try:
                body = self.get(path).read().decode()
            except urllib.error.HTTPError as exc:
                self.assertEqual(exc.code, 404, path)
                continue
            self.assertNotIn("cu", body.strip().split(">")[-1], path)

    def test_chan_duong_dan_ra_ngoai_web(self):
        for path in ["/../../etc/passwd", "/../test.db"]:
            with self.assertRaises(urllib.error.HTTPError, msg=path) as ctx:
                self.get(path)
            self.assertEqual(ctx.exception.code, 404, path)

    # -- cache -------------------------------------------------------------

    def test_asset_da_bam_ten_duoc_cache_index_thi_khong(self):
        """index.html trỏ tới các file đã băm; cache nó là tự khoá vào bản cũ."""
        self.assertIn("immutable",
                      self.get("/assets/index-a1b2c3.js").headers["Cache-Control"])
        self.assertIn("no-store", self.get("/").headers["Cache-Control"])

    # -- API vẫn sống ------------------------------------------------------

    def test_api_van_hoat_dong_khi_da_doi_web_dir(self):
        req = urllib.request.Request(
            f"{BASE}/api/overview", data=b"{}",
            headers={"Content-Type": "application/json"})
        data = json.loads(urllib.request.urlopen(req, timeout=5).read())
        self.assertEqual(data["totals"]["total"], 2)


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

    def test_moi_dau_nho_hon_deu_bi_thoat(self):
        """Hai lớp: validate chặn chuỗi lạ, và mọi `<` trong JSON nhúng thành
        `\\u003c` — không chuỗi nào đóng được thẻ <script> hay mở thẻ mới."""
        from unittest import mock
        from app import ui_settings
        with mock.patch.object(ui_settings, "read_all",
                               return_value={"ui.theme": "</script><img src=x>"}):
            html = server._nhung_setting('<meta name="pp-settings">')
        self.assertEqual(
            html,
            '<script>window.__ppSettings = {"ui.theme": "\\u003c/script>\\u003cimg src=x>"}</script>')

    def test_index_rong_van_co_object(self):
        server.run_locked(lambda c: ui_settings_xoa(c))
        self.assertIn("window.__ppSettings = {}", self.get("/index.html"))

    def test_file_khac_khong_bi_dung(self):
        self.assertIn('<meta name="pp-settings">', self.get("/assets/a.js"))
        self.assertEqual(self.get("/trong.html"), "<p>khong marker</p>")


def ui_settings_xoa(conn):
    conn.execute("DELETE FROM settings WHERE key LIKE 'ui.%'")
    conn.commit()


if __name__ == "__main__":
    unittest.main()
