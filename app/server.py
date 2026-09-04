"""HTTP server chạy trên localhost. Không framework.

Một Lock bao quanh mọi lời gọi API vì SQLite không chịu được ghi đồng thời.
Chỉ bind 127.0.0.1 — không mở ra mạng.
"""
import json
import mimetypes
import threading
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from . import api, db as D

ROOT = Path(__file__).resolve().parent.parent
WEB_DIR = ROOT / "web"
FIRST_PORT = 8760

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


def free_port(start=FIRST_PORT, tries=40):
    import socket
    for port in range(start, start + tries):
        with socket.socket() as s:
            try:
                s.bind(("127.0.0.1", port))
                return port
            except OSError:
                continue
    raise RuntimeError("Không tìm được cổng trống")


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
        # nó là thứ trỏ tới các file đã băm, cache nó là tự khoá mình vào bản cũ.
        rel = target.relative_to(root).as_posix()
        cache = ("public, max-age=31536000, immutable"
                 if rel.startswith(("assets/", "fonts/")) else "no-store")
        self._send(200, target.read_bytes(), ctype, cache)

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

        with _LOCK:
            result, code = api.handle(_CONN, name, payload)
        self._send(code, json.dumps(result, ensure_ascii=False, default=str).encode())


def serve(open_browser=True, port=None):
    global _CONN
    _CONN = D.open_db(same_thread=False)
    port = port or free_port()
    httpd = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    url = f"http://127.0.0.1:{port}/"
    if open_browser:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    print(f"Product Planner đang chạy tại {url}   (Ctrl+C để dừng)")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        httpd.server_close()
        _CONN.close()
