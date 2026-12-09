"""Zalo giả cho bộ thử Chrome thật của AutoZalo (rust/tests/autozalo_chrome_that.rs). CHỈ DÙNG CHO TEST.

Chạy: python zalo_gia.py <thư_mục_cert>   (thư mục có cert.pem, key.pem tự ký do test sinh)
Dòng đầu stdout: {"https": <cổng>, "dieu_khien": <cổng>} khi cả hai đã nghe trên 127.0.0.1.

HTTPS (Chrome headless trỏ *.zalo.me, *.zalo.test về đây bằng --host-resolver-rules):
- GET https://chat.zalo.me/ → trang HTML tối thiểu (tab Zalo của test). Đường dẫn khác của chat.zalo.me → 404, không ghi.
- OPTIONS → 204 kèm CORS, không ghi.
- Mọi yêu cầu khác: ghi {"url", "method", "body" | "multipart"}, trả phần tử kế tiếp của hàng chờ
  ({"status", "text", "headers"?}); hàng rỗng → 599 {"loi": "ngoai_du_kien"}.
- Mọi phản hồi có Access-Control-Allow-Origin: https://chat.zalo.me và Access-Control-Allow-Credentials: true, trừ các
  đường trong KHONG_CORS: như Zalo thật (cổng đọc 09/12/2026), app phải tự vượt CORS (R10).
Điều khiển (HTTP thường): POST /hang [phản hồi…] thay hàng chờ; GET /da_nhan → yêu cầu đã ghi, rồi xoá.
Chỉ dùng thư viện chuẩn.
"""
import base64
import json
import ssl
import sys
import threading
from email.parser import BytesParser
from email.policy import HTTP
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

KHOA = threading.Lock()
HANG = []
DA_NHAN = []
ORIGIN = "https://chat.zalo.me"
TRANG = b"<!doctype html><meta charset=utf-8><title>Zalo gi\xe1\xba\xa3</title><p>AutoZalo test"


def giai_multipart(loai, than):
    """Thân multipart/form-data → [{"ten", "gia_tri"} | {"ten", "ten_tep", "mime", "base64"}] theo thứ tự."""
    tin = BytesParser(policy=HTTP).parsebytes(b"Content-Type: " + loai.encode() + b"\r\n\r\n" + than)
    ra = []
    for phan in tin.iter_parts():
        ten = phan.get_param("name", header="content-disposition")
        ten_tep = phan.get_param("filename", header="content-disposition")
        du_lieu = phan.get_payload(decode=True) or b""
        if ten_tep is None:
            ra.append({"ten": ten, "gia_tri": du_lieu.decode("utf-8")})
        else:
            ra.append({"ten": ten, "ten_tep": ten_tep, "mime": phan.get_content_type(),
                       "base64": base64.b64encode(du_lieu).decode()})
    return ra


KHONG_CORS = ("/api/social/friend/getclosedfriends", "/api/social/friend/onlines", "/api/group/history")


class XuLyZalo(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *args):
        pass

    def _tra(self, status, than=b"", loai="application/json; charset=utf-8", them=None, co_than=True):
        self.send_response(status)
        if not self.path.split("?")[0].endswith(KHONG_CORS):
            self.send_header("Access-Control-Allow-Origin", ORIGIN)
            self.send_header("Access-Control-Allow-Credentials", "true")
        self.send_header("Content-Type", loai)
        for k, v in (them or {}).items():
            self.send_header(k, str(v))
        if not any(k.lower() == "content-length" for k in (them or {})):
            self.send_header("Content-Length", str(len(than)))
        self.end_headers()
        if co_than and than:
            self.wfile.write(than)

    def _than(self):
        n = int(self.headers.get("Content-Length") or 0)
        return self.rfile.read(n) if n else None

    def _xu_ly(self):
        host = (self.headers.get("Host") or "").split(":")[0]
        than = self._than()
        if self.command == "OPTIONS":
            return self._tra(204, them={"Access-Control-Allow-Methods": "GET, POST, HEAD",
                                        "Access-Control-Allow-Headers": "content-type"})
        if host == "chat.zalo.me":
            if self.command == "GET" and self.path == "/":
                return self._tra(200, TRANG, "text/html; charset=utf-8")
            return self._tra(404)
        muc = {"url": f"https://{host}{self.path}", "method": self.command}
        loai = self.headers.get("Content-Type") or ""
        if than is not None and loai.startswith("multipart/form-data"):
            muc["multipart"] = giai_multipart(loai, than)
        else:
            muc["body"] = None if than is None else than.decode("utf-8")
        with KHOA:
            DA_NHAN.append(muc)
            tl = HANG.pop(0) if HANG else {"status": 599, "text": '{"loi":"ngoai_du_kien"}'}
        than_ra = (tl.get("text") or "").encode("utf-8")
        self._tra(tl["status"], than_ra, them=tl.get("headers"), co_than=self.command != "HEAD")

    do_GET = do_POST = do_HEAD = do_OPTIONS = _xu_ly


class DieuKhien(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *args):
        pass

    def _json(self, v):
        than = json.dumps(v, ensure_ascii=False).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(than)))
        self.send_header("Connection", "close")
        self.end_headers()
        self.wfile.write(than)

    def do_POST(self):
        n = int(self.headers.get("Content-Length") or 0)
        moi = json.loads(self.rfile.read(n) or b"[]")
        with KHOA:
            HANG[:] = moi
        self._json({"ok": True})

    def do_GET(self):
        with KHOA:
            ra = list(DA_NHAN)
            DA_NHAN.clear()
        self._json(ra)


class MayChu(ThreadingHTTPServer):
    """Trình duyệt cắt ngang kết nối (cuối bộ thử Chrome bị tắt; trên Windows là RST) không phải lỗi của Zalo giả:
    bỏ qua. Lỗi khác vẫn in như ThreadingHTTPServer."""

    def handle_error(self, request, client_address):
        if isinstance(sys.exc_info()[1], (ConnectionError, ssl.SSLError)):
            return
        super().handle_error(request, client_address)


def main():
    thu_muc = Path(sys.argv[1])
    ngu_canh = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ngu_canh.load_cert_chain(thu_muc / "cert.pem", thu_muc / "key.pem")
    https = MayChu(("127.0.0.1", 0), XuLyZalo)
    https.socket = ngu_canh.wrap_socket(https.socket, server_side=True)
    dk = MayChu(("127.0.0.1", 0), DieuKhien)
    for s in (https, dk):
        threading.Thread(target=s.serve_forever, daemon=True).start()
    print(json.dumps({"https": https.server_address[1], "dieu_khien": dk.server_address[1]}), flush=True)
    threading.Event().wait()


if __name__ == "__main__":
    main()
