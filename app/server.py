"""HTTP server chạy trên localhost. Không framework.

Một Lock bao quanh mọi lời gọi API vì SQLite không chịu được ghi đồng thời —
trừ các route api.LOCAL_ONLY (Tailscale, bom_check, open_export), không đụng DB.
Chỉ bind 127.0.0.1 — không mở ra mạng. Và chỉ trả lời request đến từ chính app
(xem Handler._tu_app): bind 127.0.0.1 không chặn được một trang web lạ đang mở
trong trình duyệt trên cùng máy.

Cổng CỐ ĐỊNH 8760. Bản trước dò cổng trống từ 8760 trở lên; khi server cũ còn
chạy ngầm, server mới lên 8761 và localStorage của trình duyệt — gắn với
origin gồm cả cổng — coi đó là một site khác: mọi setting biến mất. Cổng đổi
là lý do duy nhất khiến setting "tự reset". desktop.py bảo đảm chỉ một app
chạy; server này không cần né ai cả.
"""
import json
import mimetypes
import re
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from . import api, db as D, todo, ui_settings
from .bom import kho as bom_kho
from .dat_hang import kho as dh_kho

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

#: Đuôi tên máy mà `tailscale serve` giữ trong Host/Origin khi chuyển tiếp từ
#: điện thoại. Tên dưới ts.net do Tailscale cấp — trang lạ không trỏ được tên đó
#: về 127.0.0.1 để làm DNS rebinding.
DUOI_TAILSCALE = ".ts.net"

KHONG_PHAI_APP = "Chỉ nhận request từ chính Product Planner."


def _la_ten_tailscale(ten):
    return bool(ten) and ten.endswith(DUOI_TAILSCALE)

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
    # Hook chạm cửa sổ thật: cửa sổ đang đóng dở hay pywebview ném lỗi thì bên
    # gọi (bản thứ hai vừa mở) nhận lỗi đọc được, không phải một kết nối đứt.
    if _FOCUS_HOOK:
        try:
            _FOCUS_HOOK()
        except Exception as exc:                              # noqa: BLE001
            return {"ok": False, "error": str(exc)}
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
    # Mọi `<` → `\u003c` (JSON.parse vẫn ra đúng ký tự) để giá trị không bao
    # giờ đóng được thẻ <script> hay mở `<!--`, dù validate đã chặn chuỗi lạ —
    # hai lớp rẻ hơn một lỗi XSS cục bộ.
    payload = json.dumps(values, ensure_ascii=False, sort_keys=True).replace("<", "\\u003c")
    tag = f"<script>window.__ppSettings = {payload}</script>"
    # Thay bằng hàm chứ không bằng chuỗi: re.sub đọc `\` trong chuỗi thay thế
    # như escape của regex, và `\u003c` ở trên là "bad escape".
    return SETTINGS_MARKER.sub(lambda _: tag, html, count=1)


class _Server(ThreadingHTTPServer):
    """ThreadingHTTPServer bật SO_REUSEADDR. Trên Windows cờ đó KHÔNG giống
    Unix: nó cho tiến trình thứ hai bind đè lên cổng đang có người nghe — hai
    Product Planner cùng chạy 8760, build() không bao giờ ném OSError, và cơ
    chế "một app duy nhất" mất hẳn. Nơi khác giữ cờ để bind lại được ngay sau
    khi tắt (TIME_WAIT)."""
    allow_reuse_address = sys.platform != "win32"


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    # Kết nối keep-alive rảnh (không có request nào đang bay) phải tự thoát
    # trong 1 giây: StreamRequestHandler.setup() dùng timeout này để giới hạn
    # rfile.readline() lúc chờ request tiếp theo, và handle_one_request() bắt
    # TimeoutError rồi đóng kết nối. Không có nó, luồng xử lý đứng chờ mãi ở
    # đó, _Threads.join() trong server_close() không bao giờ trả về, và
    # stop() treo vô thời hạn — trong khi webview luôn giữ ít nhất một kết
    # nối keep-alive mở. 1 giây là vô hại trên localhost: không request thật
    # nào mất hơn 1s giữa lúc đọc xong dòng trước và dòng kế tiếp.
    timeout = 1.0

    def log_message(self, *_):
        pass  # không đổ log ra console

    def _send(self, code, body, ctype="application/json; charset=utf-8", cache=None):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", cache or "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _host_hop_le(self):
        """Host là một trong các tên của chính app.

        DNS rebinding: trang lạ cho tên miền của nó trỏ về 127.0.0.1, trình duyệt
        coi là cùng origin và ĐỌC được mọi câu trả lời — dấu vết duy nhất là Host
        mang tên lạ. Nhận: 127.0.0.1/localhost đúng cổng (cửa sổ app,
        desktop.py, Vite dev proxy changeOrigin) và tên *.ts.net (`tailscale
        serve`, HTTPS nên không có cổng hoặc :443).
        """
        host = (self.headers.get("Host") or "").strip().lower()
        port = self.server.server_address[1]
        if host in (f"127.0.0.1:{port}", f"localhost:{port}"):
            return True
        ten, _, cong = host.partition(":")
        return _la_ten_tailscale(ten) and cong in ("", "443")

    def _tu_app(self):
        """POST /api/* đến từ chính app? Áp cho MỌI route, trước khi chạy.

        - Host hợp lệ (_host_hop_le) — chặn DNS rebinding;
        - Content-Type JSON — POST "simple" (text/plain, form) là thứ trang lạ gửi
          được mà không qua preflight; JSON cross-origin buộc preflight, và server
          không trả lời OPTIONS nên trình duyệt chặn luôn — chặn CSRF;
        - Origin (nếu có) là localhost/127.0.0.1 (cửa sổ app, Vite dev ở cổng
          khác) hoặc *.ts.net (điện thoại). "null" (iframe sandbox, file://)
          không qua.
        """
        from urllib.parse import urlsplit
        if not self._host_hop_le():
            return False
        if not (self.headers.get("Content-Type") or "").lower().startswith("application/json"):
            return False
        origin = self.headers.get("Origin")
        if origin is None:
            return True                       # desktop.py, urllib — không phải trình duyệt
        try:
            ten = urlsplit(origin).hostname
        except ValueError:
            return False
        return ten in ("127.0.0.1", "localhost") or _la_ten_tailscale(ten)

    def do_GET(self):
        if not self._host_hop_le():
            self._send(403, KHONG_PHAI_APP.encode("utf-8"), "text/plain; charset=utf-8")
            return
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

    def _tai_may(self):
        """Request đến từ chính cửa sổ app trên máy này?

        Bốn lớp, lớp nào hỏng cũng chặn:
        - Host phải là 127.0.0.1/localhost:<cổng> — `tailscale serve` giữ Host
          ts.net của người gọi;
        - không có header mà `tailscale serve` gắn (danh tính, X-Forwarded-*);
        - Content-Type JSON — POST "simple" (text/plain, không preflight) từ một
          trang web lạ trong trình duyệt thường không qua được;
        - Origin (nếu có) phải là localhost/127.0.0.1 — Vite dev ở :5173 vẫn qua.
        """
        from urllib.parse import urlsplit
        h = self.headers
        port = self.server.server_address[1]
        if (h.get("Host") or "").lower() not in (f"127.0.0.1:{port}", f"localhost:{port}"):
            return False
        if any(h.get(k) for k in ("Tailscale-User-Login", "X-Forwarded-For",
                                  "X-Forwarded-Host", "X-Forwarded-Proto")):
            return False
        if not (h.get("Content-Type") or "").lower().startswith("application/json"):
            return False
        origin = h.get("Origin")
        if origin and urlsplit(origin).hostname not in ("127.0.0.1", "localhost"):
            return False
        return True

    def do_POST(self):
        if not self.path.startswith("/api/"):
            self._send(404, b'{"error":"khong co"}')
            return
        name = self.path[len("/api/"):].strip("/")

        length = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(length) if length else b"{}"
        # Đọc hết body TRƯỚC khi từ chối: kết nối keep-alive còn sót body thì
        # request kế tiếp trên cùng kết nối bị đọc lệch.
        if not self._tu_app():
            self._send(403, json.dumps({"error": KHONG_PHAI_APP}, ensure_ascii=False).encode())
            return
        try:
            payload = json.loads(raw or b"{}")
        except json.JSONDecodeError:
            self._send(400, b'{"error":"JSON khong hop le"}')
            return

        if name in LIFECYCLE:
            result, code = LIFECYCLE[name](payload), 200
        elif name in api.LOCAL_ONLY:
            # Công tắc Tailscale, mở Explorer: chỉ người ngồi tại máy. `tailscale serve` gắn
            # header danh tính / X-Forwarded-For vào mọi request nó chuyển tiếp,
            # nên thấy chúng là biết request đến từ xa — tắt công tắc từ xa là
            # tự cắt đường vào của mình. Chạy NGOÀI _LOCK: không đụng DB, và một
            # lệnh Tailscale vài giây không được làm treo tra cứu.
            if not self._tai_may():
                result, code = {"error": "Chỉ dùng được trên máy chạy tool."}, 403
            else:
                result, code = api.handle(None, name, payload)
        elif name in api.LOCAL_DB:
            # Khung BOM (dữ liệu khách + gọi Claude bằng gói của chủ máy), đổi
            # đường dẫn Excel, ghi file xuất ra đĩa máy chủ — chỉ người ngồi tại
            # máy. Có đụng DB nên chạy dưới _LOCK như route thường.
            if not self._tai_may():
                result, code = {"error": "Chỉ dùng được trên máy chạy tool."}, 403
            else:
                with _LOCK:
                    result, code = api.handle(_CONN, name, payload)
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
        httpd = _Server(("127.0.0.1", port), Handler)
    except OSError:
        conn.close()
        raise
    # Nối todo.db SAU khi bind thành công: một instance thua cuộc (cổng bận) không
    # được đụng todo.db/TodoList.txt, nếu không hai instance chạy đua có thể nhập đôi.
    # Lỗi nối không chặn app — chỉ khung Việc báo lỗi (todo.available() là False).
    if db_path is None:
        duong, nguon = todo.TODO_PATH, todo.TODOLIST_PATH
    else:   # DB tuỳ chọn (test, thử nghiệm): todo.db nằm cạnh, không đọc TodoList.txt thật
        duong, nguon = Path(db_path).with_name("todo.db"), None
    kq = todo.attach(conn, duong, import_from=nguon)
    if not kq["ok"]:
        print(f"Không mở được todo.db ({duong}): {kq['error']}", file=sys.stderr)
    elif kq.get("import_error"):
        print(f"Không nhập được TodoList.txt vào todo.db: {kq['import_error']}", file=sys.stderr)
    # bom.db (khung BOM): cùng cách — lỗi chỉ in ra, khung BOM tự báo.
    duong_bom = bom_kho.BOM_PATH if db_path is None else Path(db_path).with_name("bom.db")
    kq = bom_kho.attach(conn, duong_bom)
    if not kq.get("ok"):
        print(f"Không mở được bom.db ({duong_bom}): {kq['error']}", file=sys.stderr)
    # dat_hang.db (khung Đặt hàng): cùng cách.
    duong_dh = dh_kho.DH_PATH if db_path is None else Path(db_path).with_name("dat_hang.db")
    kq = dh_kho.attach(conn, duong_dh)
    if not kq.get("ok"):
        print(f"Không mở được dat_hang.db ({duong_dh}): {kq['error']}", file=sys.stderr)
    # ThreadingHTTPServer đặt daemon_threads=True, và _Threads.append() của
    # socketserver bỏ qua hẳn luồng daemon — nghĩa là block_on_close (mặc định
    # True) không có luồng nào để join, và server_close() trả về ngay dù
    # request vẫn đang chạy dở. Tắt daemon_threads để mỗi luồng xử lý request
    # được đăng ký, và stop() thật sự chờ nó xong trước khi đóng _CONN.
    httpd.daemon_threads = False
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
