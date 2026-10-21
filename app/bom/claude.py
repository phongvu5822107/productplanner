"""Gọi Claude Code CLI (`claude -p`) ẩn cho khung BOM.

Bộ cờ khoá chặt (spec mục *Lệnh gọi*): không đọc setting/hook/plugin của người
dùng (--restricted), chỉ có Read + bộ công cụ tra cứu của app, không bao giờ
chờ duyệt quyền, kết quả ép theo khuôn JSON. Dữ liệu đi qua stdin.
Đăng nhập: gói Claude của người dùng — không dùng --bare (cờ đó đòi API key).
"""
import json
import os
import re
import shutil
import signal
import subprocess
import sys
import threading
import time
from pathlib import Path

PHIEN_BAN_TOI_THIEU = (2, 1, 259)
MODELS = ("haiku", "sonnet", "opus")
EFFORTS = ("low", "medium", "high", "xhigh", "max")
#: Model → các mức effort Claude Code nhận. Cập nhật theo kết quả scripts/thu_claude_bom.py.
EFFORT_HOP_LE = {m: EFFORTS for m in MODELS}
MAX_TURNS = 30
TIEU_DE = "Làm theo lời dặn hệ thống với dữ liệu ở stdin."
_WIN = sys.platform == "win32"


class ClaudeLoi(Exception):
    """`ma`: chua_cai · ban_cu · chua_dang_nhap · het_gio · huy · sai_khuon · loi."""

    def __init__(self, ma, chu):
        super().__init__(chu)
        self.ma = ma


def tim_claude():
    if os.environ.get("PP_CLAUDE"):
        return json.loads(os.environ["PP_CLAUDE"])
    p = shutil.which("claude")
    if p:
        return [p]
    goc = Path(os.environ.get("USERPROFILE", str(Path.home()))) / ".local" / "bin" / "claude.exe"
    return [str(goc)] if goc.exists() else None


def _co():
    return {"creationflags": 0x08000000 | 0x00000200} if _WIN else {"start_new_session": True}


def _chay_ngan(cmd, timeout):
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace",
                           timeout=timeout, stdin=subprocess.DEVNULL, **_co())
    except (FileNotFoundError, PermissionError, OSError) as exc:
        raise ClaudeLoi("chua_cai", f"Không chạy được Claude Code: {exc}") from exc
    return r.returncode, r.stdout, r.stderr


def kiem_tra(timeout=20):
    cmd = tim_claude()
    if not cmd:
        return {"trang_thai": "chua_cai", "phien_ban": None,
                "chi_tiet": "Không tìm thấy lệnh claude. Cài Claude Code rồi chạy `claude auth login`."}
    try:
        _, out, err = _chay_ngan(cmd + ["--version"], timeout)
        m = re.search(r"(\d+)\.(\d+)\.(\d+)", out or err)
        if not m:
            return {"trang_thai": "chua_cai", "phien_ban": None, "chi_tiet": (out or err).strip()[:200]}
        pb = m.group(0)
        if tuple(int(x) for x in m.groups()) < PHIEN_BAN_TOI_THIEU:
            return {"trang_thai": "ban_cu", "phien_ban": pb,
                    "chi_tiet": f"Cần Claude Code ≥ {'.'.join(map(str, PHIEN_BAN_TOI_THIEU))}, máy đang có {pb}. "
                                "Chạy `claude update`."}
        ma, out, err = _chay_ngan(cmd + ["auth", "status"], timeout)
    except ClaudeLoi as exc:
        return {"trang_thai": "chua_cai", "phien_ban": None, "chi_tiet": str(exc)}
    except subprocess.TimeoutExpired:
        return {"trang_thai": "chua_cai", "phien_ban": None, "chi_tiet": "Claude Code không trả lời"}
    try:
        dang_nhap = ma == 0 and json.loads(out).get("loggedIn", True)
    except (json.JSONDecodeError, AttributeError):
        dang_nhap = ma == 0
    if not dang_nhap:
        return {"trang_thai": "chua_dang_nhap", "phien_ban": pb,
                "chi_tiet": "Claude Code chưa đăng nhập. Mở terminal, chạy `claude auth login`."}
    return {"trang_thai": "san_sang", "phien_ban": pb, "chi_tiet": f"Claude Code {pb}"}


#: Cửa sổ dòng lệnh MỚI, hiện ra (khác `_co()` vốn ẩn cửa sổ).
CREATE_NEW_CONSOLE = 0x00000010


def mo_dang_nhap():
    """Nút "Đăng nhập Claude" của khung BOM: mở một cửa sổ dòng lệnh mới chạy
    `claude auth login` — lệnh này cần terminal thật (in link, mở trình duyệt,
    chờ người dùng), không chạy ẩn được. `cmd /k` giữ cửa sổ lại sau khi xong
    để người dùng đọc kết quả. Lệnh cố định, không nhận gì từ request; không
    chờ tiến trình. Trả {"ok": True} hoặc {"error": …}."""
    cmd = tim_claude()
    if not cmd:
        return {"error": "Không tìm thấy lệnh claude. Cài Claude Code trước rồi đăng nhập."}
    if not _WIN:
        return {"error": "Chỉ mở được cửa sổ đăng nhập trên Windows — mở terminal, chạy `claude auth login`."}
    try:
        subprocess.Popen(["cmd.exe", "/k", *cmd, "auth", "login"], creationflags=CREATE_NEW_CONSOLE)
    except OSError as exc:
        return {"error": f"Không mở được cửa sổ đăng nhập: {exc}"}
    return {"ok": True}


def _giet(p):
    """Dừng cả cây tiến trình (claude + server MCP + mọi thứ nó gọi)."""
    if p.poll() is not None:
        return
    try:
        if _WIN:
            subprocess.run(["taskkill", "/T", "/F", "/PID", str(p.pid)], capture_output=True,
                           creationflags=0x08000000, timeout=10)
        else:
            os.killpg(p.pid, signal.SIGKILL)
    except (OSError, subprocess.SubprocessError):
        p.kill()
    try:
        p.wait(5)
    except subprocess.TimeoutExpired:
        pass


def _dich(chu):
    t = (chu or "").strip()
    th = t.lower()
    if any(x in th for x in ("login", "log in", "api key", "authenticat", "not logged")):
        return ClaudeLoi("chua_dang_nhap", "Claude Code chưa đăng nhập hoặc phiên đã hết: chạy `claude auth login`.")
    if "effort" in th:
        return ClaudeLoi("loi", f"Model không nhận mức effort đã chọn — hãy hạ effort. ({t[:200]})")
    if any(x in th for x in ("rate limit", "usage limit", "limit reached", "quota")):
        return ClaudeLoi("loi", f"Hết hạn mức Claude: {t[:200]}")
    return ClaudeLoi("loi", f"Claude báo lỗi: {t[:300] or 'không rõ'}")


def chay(prompt, *, thu_muc, khuon, loi_dan, mcp_cmd, model, effort, timeout, huy, mcp_env=None):
    if model not in EFFORT_HOP_LE or effort not in EFFORT_HOP_LE[model]:
        raise ClaudeLoi("loi", f"Model {model!r} không nhận effort {effort!r}")
    cmd = tim_claude()
    if not cmd:
        raise ClaudeLoi("chua_cai", "Không tìm thấy lệnh claude")
    thu_muc = Path(thu_muc)
    thu_muc.mkdir(parents=True, exist_ok=True)
    pp = {"command": mcp_cmd[0], "args": list(mcp_cmd[1:])}
    if mcp_env:
        pp["env"] = mcp_env
    (thu_muc / "mcp.json").write_text(json.dumps({"mcpServers": {"pp": pp}}), encoding="utf-8")
    cmd = cmd + [
        "-p", TIEU_DE, "--output-format", "json", "--json-schema", json.dumps(khuon, ensure_ascii=False),
        "--restricted", "--tools", "Read",
        "--strict-mcp-config", "--mcp-config", str(thu_muc / "mcp.json"),
        "--allowedTools", "Read(./**),mcp__pp__*",
        "--permission-mode", "dontAsk", "--permission-prompts", "none",
        "--system-prompt-file", str(loi_dan),
        "--model", model, "--effort", effort, "--max-turns", str(MAX_TURNS),
        "--no-session-persistence", "--disable-slash-commands"]
    try:
        p = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                             cwd=thu_muc, **_co())
    except OSError as exc:
        raise ClaudeLoi("chua_cai", f"Không chạy được Claude Code: {exc}") from exc
    ra = {"out": b"", "err": b""}

    def doc(ten, f):
        ra[ten] = f.read()
    luong = [threading.Thread(target=doc, args=(k, f), daemon=True) for k, f in (("out", p.stdout), ("err", p.stderr))]
    for t in luong:
        t.start()
    try:
        p.stdin.write(prompt.encode("utf-8"))
        p.stdin.close()
    except OSError:
        pass
    han = time.monotonic() + timeout
    try:
        while p.poll() is None:
            if huy.is_set():
                _giet(p)
                raise ClaudeLoi("huy", "Đã huỷ")
            if time.monotonic() > han:
                _giet(p)
                raise ClaudeLoi("het_gio", f"Claude chạy quá {timeout:g} giây")
            time.sleep(0.2)
    finally:
        for t in luong:
            t.join(5)
        for f in (p.stdout, p.stderr):
            try:
                f.close()
            except OSError:
                pass
    out, err = ra["out"].decode("utf-8", "replace"), ra["err"].decode("utf-8", "replace")
    try:
        j = json.loads(out)
    except json.JSONDecodeError:
        if p.returncode:
            raise _dich(err or out) from None
        raise ClaudeLoi("sai_khuon", "Claude trả về không phải JSON") from None
    if p.returncode or j.get("is_error"):
        raise _dich(str(j.get("result") or err or out))
    if "structured_output" not in j or not isinstance(j["structured_output"], dict):
        raise ClaudeLoi("sai_khuon", "Claude không trả đúng khuôn")
    return {"ket_qua": j["structured_output"], "cost_usd": j.get("total_cost_usd")}
