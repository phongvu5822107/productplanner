"""`claude` GIẢ cho test khung BOM. Hành vi theo env CLAUDE_GIA (JSON):
  {"kieu": "dung"|"sai_khuon"|"ngu"|"chua_dang_nhap"|"thoat_loi"|"loi_effort",
   "ket_qua": {...}, "giay": n, "phien_ban": "2.1.300", "dang_nhap": true}
CLAUDE_GIA_ARGV: nếu có, ghi argv + stdin (JSON) vào file đó (để test kiểm lệnh).
CLAUDE_GIA_PID: nếu có, ghi pid của chính nó và của tiến trình cháu vào file.
"""
import json
import os
import subprocess
import sys
import time

cfg = json.loads(os.environ.get("CLAUDE_GIA") or "{}")
args = sys.argv[1:]
if args[:1] == ["--version"]:
    print(f"{cfg.get('phien_ban', '2.1.300')} (Claude Code)")
    sys.exit(0)
if args[:2] == ["auth", "status"]:
    ok = cfg.get("dang_nhap", True)
    print(json.dumps({"loggedIn": ok, "authMethod": "claude.ai" if ok else "none"}))
    sys.exit(0 if ok else 1)

stdin = sys.stdin.read()
if os.environ.get("CLAUDE_GIA_ARGV"):
    with open(os.environ["CLAUDE_GIA_ARGV"], "w", encoding="utf-8") as f:
        json.dump({"argv": args, "stdin": stdin}, f, ensure_ascii=False)
kieu = cfg.get("kieu", "dung")
if kieu == "ngu":
    chau = subprocess.Popen([sys.executable, "-c", "import time; time.sleep(60)"])
    if os.environ.get("CLAUDE_GIA_PID"):
        with open(os.environ["CLAUDE_GIA_PID"], "w") as f:
            json.dump([os.getpid(), chau.pid], f)
    time.sleep(cfg.get("giay", 60))
if kieu == "chua_dang_nhap":
    print(json.dumps({"type": "result", "is_error": True, "result": "Invalid API key · Please run /login"}))
    sys.exit(1)
if kieu == "thoat_loi":
    print("lỗi lạ gì đó", file=sys.stderr)
    sys.exit(3)
if kieu == "loi_effort":
    print(json.dumps({"type": "result", "is_error": True, "result": "effort 'max' is not supported for this model"}))
    sys.exit(1)
out = {"type": "result", "is_error": False, "total_cost_usd": 0.0123, "result": "xong"}
if kieu != "sai_khuon":
    out["structured_output"] = cfg.get("ket_qua", {"dong": []})
print(json.dumps(out, ensure_ascii=False))
