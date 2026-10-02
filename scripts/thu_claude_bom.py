"""Thử `claude -p` trên máy thật với đúng bộ cờ mà khung BOM sẽ dùng.

Chạy:  python scripts\\thu_claude_bom.py          (đủ: 3 model × 5 effort)
       python scripts\\thu_claude_bom.py --nhanh  (chỉ sonnet/medium)

Không đụng tới app/, database hay file Excel nào. Kết quả in ra màn hình và
ghi thêm vào outputs/thu_claude_bom-<thời điểm>.txt để dán lại.

Mỗi lần thử: một thư mục tạm, một server MCP giả (chính file này với cờ
--mcp-gia) có đúng một công cụ `ping`. Đạt nghĩa là cả bốn điều đúng:
thoát 0, có structured_output đúng khuôn, Claude đã gọi được ping (server giả
ghi dấu vào file), không lỗi đăng nhập.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

MODELS = ("haiku", "sonnet", "opus")
EFFORTS = ("low", "medium", "high", "xhigh", "max")
KHUON = {"type": "object", "properties": {"pong": {"type": "boolean"}},
         "required": ["pong"], "additionalProperties": False}
LOI_DAN = ("Bạn là bộ kiểm tra. Gọi đúng một lần công cụ mcp__pp__ping rồi trả về "
           "kết quả theo khuôn JSON được yêu cầu. Không làm gì khác.")
# Lời yêu cầu ngắn đi trên dòng lệnh, dữ liệu dài đi qua stdin — đúng cách
# app sẽ gọi (`cat data | claude -p "yêu cầu"`), tránh giới hạn độ dài lệnh Windows.
PROMPT = "Làm theo yêu cầu trong dữ liệu stdin."
STDIN = "Yêu cầu: gọi công cụ ping rồi trả về {\"pong\": true} nếu nó trả lời pong."
GIO = 180


# --------------------------------------------------------------- server MCP giả
def mcp_gia(dau):
    """JSON-RPC 2.0 theo dòng trên stdio — đủ cho initialize/list/call."""
    def gui(obj):
        sys.stdout.write(json.dumps(obj) + "\n")
        sys.stdout.flush()

    for dong in sys.stdin:
        dong = dong.strip()
        if not dong:
            continue
        msg = json.loads(dong)
        mid, method = msg.get("id"), msg.get("method")
        if method == "initialize":
            gui({"jsonrpc": "2.0", "id": mid, "result": {
                "protocolVersion": msg.get("params", {}).get("protocolVersion", "2025-06-18"),
                "capabilities": {"tools": {}},
                "serverInfo": {"name": "pp", "version": "0"}}})
        elif method == "tools/list":
            gui({"jsonrpc": "2.0", "id": mid, "result": {"tools": [{
                "name": "ping", "description": "Trả về pong.",
                "inputSchema": {"type": "object", "properties": {}}}]}})
        elif method == "tools/call":
            Path(dau).write_text("ping", encoding="utf-8")
            gui({"jsonrpc": "2.0", "id": mid, "result": {
                "content": [{"type": "text", "text": "{\"pong\": true}"}]}})
        elif mid is not None:               # ping, resources/list… : trả rỗng
            gui({"jsonrpc": "2.0", "id": mid, "result": {}})


# --------------------------------------------------------------- chạy thử
def tim_claude():
    p = shutil.which("claude")
    if p:
        return p
    goc = Path(os.environ.get("USERPROFILE", str(Path.home()))) / ".local" / "bin" / "claude.exe"
    return str(goc) if goc.exists() else None


def chay(cmd, stdin=None, timeout=GIO, cwd=None):
    co = 0x08000000 if sys.platform == "win32" else 0      # CREATE_NO_WINDOW
    t = time.time()
    try:
        r = subprocess.run(cmd, input=stdin, capture_output=True, text=True,
                           encoding="utf-8", errors="replace", timeout=timeout,
                           cwd=cwd, creationflags=co)
        return r.returncode, r.stdout, r.stderr, time.time() - t
    except subprocess.TimeoutExpired:
        return None, "", f"quá {timeout}s", time.time() - t


def mot_lan(claude, model, effort, restricted=True):
    with tempfile.TemporaryDirectory(prefix="thu_bom_") as tmp:
        tmp = Path(tmp)
        dau = tmp / "da_goi_ping.txt"
        (tmp / "mcp.json").write_text(json.dumps({"mcpServers": {"pp": {
            "command": sys.executable,
            "args": [str(Path(__file__).resolve()), "--mcp-gia", str(dau)]}}}), encoding="utf-8")
        (tmp / "loi_dan.md").write_text(LOI_DAN, encoding="utf-8")
        cmd = [claude, "-p", PROMPT, "--output-format", "json", "--json-schema", json.dumps(KHUON)]
        if restricted:
            cmd.append("--restricted")
        cmd += ["--tools", "Read",
                "--strict-mcp-config", "--mcp-config", str(tmp / "mcp.json"),
                "--allowedTools", "Read(./**),mcp__pp__*",
                "--permission-mode", "dontAsk", "--permission-prompts", "none",
                "--system-prompt-file", str(tmp / "loi_dan.md"),
                "--model", model, "--effort", effort,
                "--max-turns", "6", "--no-session-persistence", "--disable-slash-commands"]
        ma, out, err, giay = chay(cmd, stdin=STDIN, cwd=tmp)
        kq = {"model": model, "effort": effort, "restricted": restricted,
              "thoat": ma, "giay": round(giay, 1), "goi_ping": dau.exists()}
        try:
            j = json.loads(out)
            kq["structured_output"] = j.get("structured_output")
            kq["is_error"] = j.get("is_error")
            kq["cost_usd"] = j.get("total_cost_usd")
            if j.get("is_error") or ma:
                kq["loi"] = str(j.get("result") or j.get("error") or "")[:300]
        except (json.JSONDecodeError, TypeError):
            kq["loi"] = (out or err or "").strip()[:300]
        if err.strip() and "loi" not in kq:
            kq["stderr"] = err.strip()[:200]
        kq["dat"] = (ma == 0 and kq.get("structured_output") == {"pong": True}
                     and kq["goi_ping"] and not kq.get("is_error"))
        return kq


def main():
    if len(sys.argv) >= 3 and sys.argv[1] == "--mcp-gia":
        mcp_gia(sys.argv[2])
        return 0
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:                       # noqa: BLE001
        pass
    nhanh = "--nhanh" in sys.argv
    dong = []

    def in_ra(s=""):
        print(s, flush=True)
        dong.append(s)

    claude = tim_claude()
    in_ra(f"Python: {sys.version.split()[0]}  ({sys.executable})")
    if not claude:
        in_ra("KHÔNG TÌM THẤY lệnh `claude` (PATH lẫn %USERPROFILE%\\.local\\bin). Dừng.")
        return 1
    in_ra(f"claude: {claude}")
    ma, out, err, _ = chay([claude, "--version"], timeout=30)
    in_ra(f"--version: thoát {ma} · {(out or err).strip()}")
    ma, out, err, _ = chay([claude, "auth", "status"], timeout=30)
    in_ra(f"auth status: thoát {ma} · {(out or err).strip()[:300]}")
    in_ra()

    lan = [("sonnet", "medium")] if nhanh else [(m, e) for m in MODELS for e in EFFORTS]
    ket = []
    for m, e in lan:
        kq = mot_lan(claude, m, e)
        ket.append(kq)
        in_ra(f"{'ĐẠT ' if kq['dat'] else 'HỎNG'} {m:<7} {e:<7} thoát={kq['thoat']} "
              f"{kq['giay']:>5}s ping={'có' if kq['goi_ping'] else 'không'} "
              f"out={json.dumps(kq.get('structured_output'), ensure_ascii=False)}"
              + (f"  LỖI: {kq['loi']}" if kq.get("loi") else ""))
    goc = ket[0]
    if not goc["dat"]:
        in_ra()
        in_ra("Lần đầu hỏng — thử lại sonnet/medium KHÔNG có --restricted để khoanh lỗi:")
        kq = mot_lan(claude, "sonnet", "medium", restricted=False)
        in_ra(f"{'ĐẠT ' if kq['dat'] else 'HỎNG'} sonnet  medium  (không restricted) thoát={kq['thoat']} "
              f"ping={'có' if kq['goi_ping'] else 'không'}"
              + (f"  LỖI: {kq['loi']}" if kq.get("loi") else ""))
        ket.append(kq)

    in_ra()
    in_ra("JSON (dán lại toàn bộ khối này):")
    in_ra(json.dumps(ket, ensure_ascii=False))
    ra = Path(__file__).resolve().parent.parent / "outputs"
    ra.mkdir(exist_ok=True)
    f = ra / f"thu_claude_bom-{time.strftime('%Y%m%d-%H%M%S')}.txt"
    f.write_text("\n".join(dong), encoding="utf-8")
    print(f"\nĐã ghi: {f}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
