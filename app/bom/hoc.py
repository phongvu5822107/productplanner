"""Học từ file Excel kết quả đã sửa tay: dòng nào người dùng đổi cột "Mã Tengen"
thì thành một bài `ghi_nho` chờ duyệt (nguồn "tay")."""
import re
from pathlib import Path

import openpyxl

from . import kho, xuat
from .khop import DanhMuc

_COT_STT, _COT_MA = 0, 6


def _lan_chay(wb, conn, ten_file):
    tt = wb["Tóm tắt"]
    for a, b in tt.iter_rows(min_col=1, max_col=2, values_only=True):
        if a == "Lần chạy" and b:
            m = re.search(r"\d+", str(b))
            if m:
                return int(m.group(0))
    r = conn.execute("SELECT id FROM bom.runs WHERE out_file=? ORDER BY id DESC LIMIT 1",
                     (Path(ten_file or "").name,)).fetchone()
    return r[0] if r else None


def hoc_tu_file(conn, path, ten_file):
    try:
        wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    except Exception as exc:                                  # noqa: BLE001
        raise ValueError(f"Không đọc được file Excel: {exc}") from exc
    try:
        if "BOM" not in wb.sheetnames or "Tóm tắt" not in wb.sheetnames:
            raise ValueError("Không phải file kết quả BOM của tool (cần sheet BOM và Tóm tắt).")
        rows = list(wb["BOM"].iter_rows(values_only=True))
        if not rows or [str(c or "") for c in rows[0][:len(xuat.COT)]] != [c for c, _ in xuat.COT]:
            raise ValueError("Không phải file kết quả BOM của tool (tiêu đề cột sheet BOM đã đổi).")
        run_id = _lan_chay(wb, conn, ten_file)
    finally:
        wb.close()
    if run_id is None or not conn.execute("SELECT 1 FROM bom.runs WHERE id=?", (run_id,)).fetchone():
        raise ValueError("Không nhận ra lần chạy của file này (đã xoá khỏi lịch sử, hoặc file không do tool tạo).")
    dong = {r["stt"]: dict(r) for r in conn.execute("SELECT * FROM bom.lines WHERE run_id=?", (run_id,))}
    dm = DanhMuc.tu_db(conn)
    theo_model = {p.model.strip().upper(): p for p in dm.ds}
    n, loi = 0, []
    for r in rows[1:]:
        if len(r) <= _COT_MA or r[_COT_STT] is None:
            continue
        stt = r[_COT_STT]
        stt = str(int(stt)) if isinstance(stt, float) and stt.is_integer() else str(stt).strip()
        ma = str(r[_COT_MA] or "").strip()
        d = dong.get(stt)
        if not ma or d is None or d.get("them_sau_stt") is not None:
            continue
        p = theo_model.get(ma.upper())
        if p is None:
            loi.append(f"Dòng {stt}: không thấy mã {ma} trong danh mục Tengen")
            continue
        if p.sku_id == d["final_sku"]:
            continue
        cu = dm.theo_id(d["final_sku"]) if d["final_sku"] else None
        khoa = d["ma_goc"] or d["ten"]
        kq = kho.de_xuat(conn, "ghi_nho", khoa, p.sku_id,
                         f"Sửa tay trong Excel: {cu.model if cu else 'không có mã'} → {p.model}",
                         [{"run_id": run_id, "stt": int(stt) if stt.isdigit() else stt}], nguon="tay")
        if kq["ket_qua"] == "bi_bo":
            loi.append(f"Dòng {stt}: bài nhớ {khoa} → {p.model} đã bị Bỏ trước đây (xoá bài đó nếu muốn học lại)")
        elif kq["ket_qua"] != "da_co":
            n += 1
    return {"run_id": run_id, "n_de_xuat": n, "loi": loi}
