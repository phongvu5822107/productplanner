"""Tài nguyên + golden cho lệnh `mcp-tra` của bản Rust (Task 24).

  python3 rust/parity/gen/tao_golden_mcp.py   (từ gốc repo)

Ghi:
  rust/app/src/bom/mcp_tools.json            TOOLS của app.bom.mcp_tra (không chép tay)
  rust/app/tests/fixtures/bom_mcp/phien.json {"vao": [dòng stdin], "ra": [dòng stdout]}
DB: danh mục mẫu (tests/bom_helpers.mo_db_danh_muc) + một bài đề xuất rồi bỏ (id 49) + một bài
chờ duyệt (id 50) — test Rust dựng lại đúng như vậy.
"""
import json
import pathlib
import shutil
import subprocess
import sys
import tempfile

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))
sys.path.insert(0, str(GOC / "tests"))

from app.bom import kho, mcp_tra  # noqa: E402
from bom_helpers import mo_db_danh_muc  # noqa: E402

SRC = GOC / "rust" / "app" / "src" / "bom" / "mcp_tools.json"
FX = GOC / "rust" / "app" / "tests" / "fixtures" / "bom_mcp"


def goi(ten, args, mid):
    return {"jsonrpc": "2.0", "id": mid, "method": "tools/call", "params": {"name": ten, "arguments": args}}


PHIEN = [
    {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2025-06-18"}},
    {"jsonrpc": "2.0", "method": "notifications/initialized"},
    {"jsonrpc": "2.0", "id": 2, "method": "tools/list"},
    goi("tim_ma", {"loai": "MCB", "thong_so": {"cuc": "1P"}}, 3),
    goi("tim_ma", {"tu_khoa": "mk1 250", "chi_con_ton": 1}, 4),
    goi("tim_ma", {"loai": "MCCB", "thong_so": {"ka": "abc"}}, 5),
    goi("tim_ma", {"loai": "Shunt trip", "thong_so": {"khung": "250A"}}, 6),
    goi("xem_ma", {"sku_id": 9037}, 7),
    goi("xem_ma", {"model": "mb1-63  1p c20"}, 8),
    goi("xem_ma", {"model": "KHONG-CO"}, 9),
    goi("xem_ma", {"sku_id": [1]}, 10),
    goi("xem_ma", {"sku_id": 9001.0}, 11),
    goi("xem_ma", {"sku_id": "9001"}, 12),
    goi("xem_ma", {}, 13),
    goi("bai_hoc", {}, 14),
    goi("khong_co", {}, 15),
    {"jsonrpc": "2.0", "id": 16, "method": "tools/call", "params": {"name": "tim_ma", "arguments": [1]}},
    {"jsonrpc": "2.0", "id": 17, "method": "tools/call"},
    {"jsonrpc": "2.0", "id": 18, "method": "ping"},
    "{x",
    "",
    "   ",
    {"jsonrpc": "2.0", "id": 19, "method": "initialize"},
    {"jsonrpc": "2.0", "id": "chuỗi", "method": "tools/list"},
    {"jsonrpc": "2.0", "id": None, "method": "tools/list"},
    goi("tim_ma", {"loai": "Chuyển mạch vôn", "tu_khoa": "yh3"}, 20),
]


def main():
    SRC.write_text(json.dumps(mcp_tra.TOOLS, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    tmp = pathlib.Path(tempfile.mkdtemp())
    try:
        conn = mo_db_danh_muc(tmp)
        a = kho.de_xuat(conn, "mac_dinh", "SPD.imax", 80, "x", [])
        kho.quyet(conn, a["id"], False)
        kho.de_xuat(conn, "ghi_nho", "NXM-250S/3300", 9006, "y", [{"run_id": 1, "stt": 2}])
        conn.close()
        vao = [m if isinstance(m, str) else json.dumps(m, ensure_ascii=False) for m in PHIEN]
        r = subprocess.run([sys.executable, "-m", "app.bom.mcp_tra", "--db", str(tmp / "p.db"), "--bom-db",
                            str(tmp / "bom.db")], input="".join(x + "\n" for x in vao), capture_output=True,
                           text=True, encoding="utf-8", cwd=GOC, timeout=60)
        assert r.returncode == 0, r.stderr
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    FX.mkdir(parents=True, exist_ok=True)
    ra = r.stdout.splitlines()
    (FX / "phien.json").write_text(json.dumps({"vao": vao, "ra": ra}, ensure_ascii=False, indent=1) + "\n",
                                   encoding="utf-8")
    print(len(vao), "dòng vào,", len(ra), "dòng ra")


if __name__ == "__main__":
    main()
