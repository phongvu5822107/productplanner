"""Zalo giả cho bộ thử Chrome thật của AutoZalo (rust/tests/autozalo_chrome_that.rs). CHỈ DÙNG CHO TEST.

Chạy: python zalo_gia.py <thư_mục_cert>   (thư mục có cert.pem, key.pem tự ký do test sinh)
Dòng đầu stdout: {"https": <cổng>, "dieu_khien": <cổng>} khi cả hai đã nghe trên 127.0.0.1.

HTTPS (Chrome headless trỏ *.zalo.me, *.zalo.test về đây bằng --host-resolver-rules):
- GET https://chat.zalo.me/ → trang HTML tối thiểu (tab Zalo của test) mở một WebSocket tới wss://ws1-msg.chat.zalo.me/ như
  Zalo Web. Đường dẫn khác của chat.zalo.me → 404, không ghi.
- WebSocket của ws1-msg.chat.zalo.me (P5, cùng cổng HTTPS): bắt tay RFC 6455, bỏ mặt nạ khung client, ghi mọi khung nhị phân
  nhận được (base64). Khung `[1][cmd u16 LE][sub]` + JSON có cmd 510/511/590 → trả khung cùng đầu + JSON
  `{"error_code": 0, "error_message": "", "data": {"reqId": <id của khung>, "more": 0}, "encrypt": 0}` (id lấy từ `req_id`
  hay `reqId`).
- OPTIONS → 204 kèm CORS, không ghi.
- Mọi yêu cầu khác: ghi {"url", "method", "body" | "multipart"}, trả phần tử kế tiếp của hàng chờ
  ({"status", "text", "headers"?}); hàng rỗng → 599 {"loi": "ngoai_du_kien"}.
- Mọi phản hồi có Access-Control-Allow-Origin: https://chat.zalo.me và Access-Control-Allow-Credentials: true.
Điều khiển (HTTP thường): POST /hang [phản hồi…] thay hàng chờ; GET /da_nhan → yêu cầu đã ghi, rồi xoá; GET /ws_da_nhan →
khung WebSocket đã nhận (base64), rồi xoá.
Chỉ dùng thư viện chuẩn.
"""
import base64
import hashlib
import json
import ssl
import struct
import sys
import threading
from email.parser import BytesParser
from email.policy import HTTP
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

KHOA = threading.Lock()
HANG = []
DA_NHAN = []
WS_DA_NHAN = []
ORIGIN = "https://chat.zalo.me"
TRANG = (b"<!doctype html><meta charset=utf-8><title>Zalo gi\xe1\xba\xa3</title><p>AutoZalo test"
         b"<script>window.__zaloWs = new WebSocket(\"wss://ws1-msg.chat.zalo.me/\")</script>")
HOST_WS = "ws1-msg.chat.zalo.me"
GUID_WS = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"
CMD_TRA_LOI = (510, 511, 590)


def doc_du(tep, n):
    """Đọc đúng n byte; kết nối đóng giữa chừng → None."""
    b = b""
    while len(b) < n:
        phan = tep.read(n - len(b))
        if not phan:
            return None
        b += phan
    return b


def doc_khung_ws(tep):
    """Một khung client (FIN, không phân mảnh): (opcode, dữ liệu đã bỏ mặt nạ); kết nối đóng → (None, None)."""
    dau = doc_du(tep, 2)
    if dau is None:
        return None, None
    opcode, do_dai = dau[0] & 0x0F, dau[1] & 0x7F
    if do_dai == 126:
        do_dai = struct.unpack(">H", doc_du(tep, 2) or b"\0\0")[0]
    elif do_dai == 127:
        do_dai = struct.unpack(">Q", doc_du(tep, 8) or b"\0" * 8)[0]
    mat_na = doc_du(tep, 4) if dau[1] & 0x80 else b"\0\0\0\0"
    du_lieu = doc_du(tep, do_dai) if do_dai else b""
    if mat_na is None or du_lieu is None:
        return None, None
    return opcode, bytes(b ^ mat_na[i % 4] for i, b in enumerate(du_lieu))


def khung_ws(opcode, du_lieu):
    """Khung server → client (không mặt nạ)."""
    n = len(du_lieu)
    if n < 126:
        dau = struct.pack(">BB", 0x80 | opcode, n)
    elif n < 65536:
        dau = struct.pack(">BBH", 0x80 | opcode, 126, n)
    else:
        dau = struct.pack(">BBQ", 0x80 | opcode, 127, n)
    return dau + du_lieu


def tra_loi_khung(du_lieu):
    """Câu trả lời cho khung 510/511/590 của AutoZalo (cùng đầu khung, id lấy từ thân), hoặc None."""
    if len(du_lieu) < 4 or du_lieu[0] != 1:
        return None
    cmd = struct.unpack("<H", du_lieu[1:3])[0]
    if cmd not in CMD_TRA_LOI:
        return None
    try:
        than = json.loads(du_lieu[4:].decode("utf-8"))
    except ValueError:
        return None
    goi = {"error_code": 0, "error_message": "", "data": {"reqId": than.get("req_id", than.get("reqId")), "more": 0},
           "encrypt": 0}
    return du_lieu[:4] + json.dumps(goi, separators=(",", ":")).encode("utf-8")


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


class XuLyZalo(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *args):
        pass

    def _tra(self, status, than=b"", loai="application/json; charset=utf-8", them=None, co_than=True):
        self.send_response(status)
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

    def _websocket(self):
        """Bắt tay rồi nhận khung tới khi client đóng; khung 510/511/590 được trả lời ngay."""
        khoa = self.headers.get("Sec-WebSocket-Key") or ""
        chap_nhan = base64.b64encode(hashlib.sha1((khoa + GUID_WS).encode()).digest()).decode()
        self.send_response(101)
        self.send_header("Upgrade", "websocket")
        self.send_header("Connection", "Upgrade")
        self.send_header("Sec-WebSocket-Accept", chap_nhan)
        self.end_headers()
        self.wfile.flush()
        self.close_connection = True
        while True:
            opcode, du_lieu = doc_khung_ws(self.rfile)
            if opcode is None or opcode == 8:
                if opcode == 8:
                    self.wfile.write(khung_ws(8, du_lieu[:2]))
                return
            if opcode == 9:
                self.wfile.write(khung_ws(10, du_lieu))
            elif opcode == 2:
                with KHOA:
                    WS_DA_NHAN.append(base64.b64encode(du_lieu).decode())
                tl = tra_loi_khung(du_lieu)
                if tl is not None:
                    self.wfile.write(khung_ws(2, tl))
            self.wfile.flush()

    def _xu_ly(self):
        host = (self.headers.get("Host") or "").split(":")[0]
        if host == HOST_WS and (self.headers.get("Upgrade") or "").lower() == "websocket":
            return self._websocket()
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
        ds = WS_DA_NHAN if self.path == "/ws_da_nhan" else DA_NHAN
        with KHOA:
            ra = list(ds)
            ds.clear()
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
