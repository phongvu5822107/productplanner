"""Bộ công cụ tra cứu cho Claude khi chấm BOM — server MCP qua stdio, CHỈ ĐỌC.

    python -m app.bom.mcp_tra --db <productplanner.db> --bom-db <bom.db>

JSON-RPC 2.0, mỗi dòng một thông điệp. Ba công cụ: tim_ma, xem_ma, bai_hoc.
Hai DB mở bằng URI `mode=ro`: Claude không ghi được gì dù cố.
"""
import argparse
import json
import sqlite3
import sys

from . import kho, khop, ung_vien

_THONG_SO = {"type": "object", "description": "cuc (vd 3P, 1P+N), a (A), ka (kA, là mức TỐI THIỂU), "
             "ma (mA), cong (B/C/D), v (V), khung (A), tiep (vd 1NO+1NC)",
             "properties": {k: {"type": ["string", "number"]} for k in
                            ("cuc", "a", "ka", "ma", "cong", "v", "khung", "tiep")}}
TOOLS = [
    {"name": "tim_ma", "description": "Tìm mã Tengen còn trong danh mục theo loại, từ khoá, thông số. "
     "Trả tối đa 20 mã kèm thông số, tồn MB/MN, giá List.",
     "inputSchema": {"type": "object", "properties": {
         "loai": {"type": "string", "description": "MCCB, MCB, RCBO, RCCB, ELCB, ACB, Contactor, Shunt trip, "
                  "CT, Capacitor, Controller, Indicator, SPD, Ampe kế, Vôn kế, Chuyển mạch vôn"},
         "tu_khoa": {"type": "string"}, "thong_so": _THONG_SO,
         "chi_con_ton": {"type": "boolean"}}}},
    {"name": "xem_ma", "description": "Xem đủ thông tin một mã theo sku_id hoặc model.",
     "inputSchema": {"type": "object", "properties": {"sku_id": {"type": "integer"},
                                                      "model": {"type": "string"}}}},
    {"name": "bai_hoc", "description": "Các bài học đã duyệt và đã bị bỏ — đừng đề xuất lại bài đã bỏ.",
     "inputSchema": {"type": "object", "properties": {}}},
]


def _mo(db, bom_db):
    conn = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
    conn.row_factory = sqlite3.Row
    conn.execute("ATTACH DATABASE ? AS bom", (f"file:{bom_db}?mode=ro",))
    return conn


def _goi(conn, dm, ten, args):
    if ten == "tim_ma":
        return ung_vien.tim_ma(dm, loai=args.get("loai"), tu_khoa=args.get("tu_khoa"),
                               thong_so=args.get("thong_so"), chi_con_ton=bool(args.get("chi_con_ton")))
    if ten == "xem_ma":
        p = dm.theo_id(args.get("sku_id")) if args.get("sku_id") is not None else \
            next((x for x in dm.ds if khop.chuan(x.model) == khop.chuan(args.get("model"))), None)
        if p is None:
            raise LookupError("Không có mã này trong danh mục Tengen đang bán")
        return ung_vien.mo_ta(p)
    if ten == "bai_hoc":
        rut = lambda b: {"kind": b["kind"], "khoa": b["khoa"], "gia_tri": b["gia_tri"]}  # noqa: E731
        return {"da_duyet": [rut(b) for b in kho.danh_sach(conn, "da_duyet")],
                "da_bo": [rut(b) for b in kho.danh_sach(conn, "da_bo")]}
    raise LookupError(f"Không có công cụ {ten}")


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--db", required=True)
    ap.add_argument("--bom-db", required=True)
    a = ap.parse_args(argv)
    for s in (sys.stdin, sys.stdout):
        try:
            s.reconfigure(encoding="utf-8")
        except (AttributeError, ValueError):
            pass
    conn = _mo(a.db, a.bom_db)
    dm = khop.DanhMuc.tu_db(conn)

    def gui(obj):
        sys.stdout.write(json.dumps(obj, ensure_ascii=False) + "\n")
        sys.stdout.flush()

    for dong in sys.stdin:
        if not dong.strip():
            continue
        try:
            msg = json.loads(dong)
        except json.JSONDecodeError:
            gui({"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "JSON hỏng"}})
            continue
        mid, method, p = msg.get("id"), msg.get("method"), msg.get("params") or {}
        if mid is None:                       # thông báo (notifications/…): không trả lời
            continue
        if method == "initialize":
            gui({"jsonrpc": "2.0", "id": mid, "result": {
                "protocolVersion": p.get("protocolVersion", "2025-06-18"),
                "capabilities": {"tools": {}}, "serverInfo": {"name": "pp", "version": "1"}}})
        elif method == "tools/list":
            gui({"jsonrpc": "2.0", "id": mid, "result": {"tools": TOOLS}})
        elif method == "tools/call":
            try:
                kq = _goi(conn, dm, p.get("name"), p.get("arguments") or {})
                gui({"jsonrpc": "2.0", "id": mid, "result": {
                    "content": [{"type": "text", "text": json.dumps(kq, ensure_ascii=False)}]}})
            except Exception as exc:          # noqa: BLE001 — lỗi công cụ trả cho Claude đọc
                gui({"jsonrpc": "2.0", "id": mid, "result": {
                    "content": [{"type": "text", "text": str(exc)}], "isError": True}})
        else:
            gui({"jsonrpc": "2.0", "id": mid, "result": {}})
    return 0


if __name__ == "__main__":
    sys.exit(main())
