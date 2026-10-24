"""Khung P&L: tính lời lãi một báo giá — thành tiền, giá vốn, tổng, VAT, profit.

Chỉ đọc DB, không lưu gì. Giá vốn là `products.cost_vnd` (Master cột "Giá vốn
(VND)" = giá NK + chi phí bán hàng), nên profit ở đây là lời SAU chi phí bán
hàng. Mã trùng không gộp: mỗi dòng nhập là một dòng kết quả, đúng thứ tự.
Xem spec docs/superpowers/specs/2026-10-24-pl-design.md.
"""
import re

from . import db as D
from .dat_hang.tinh import _sl

#: Thuế suất VAT (P3). Trong file Excel nằm ở một ô riêng, công thức trỏ vào đó.
VAT = 0.08

#: Ký hiệu tiền dán kèm từ ô định dạng tiền: 59,500 ₫ · ₫59,500 · 59.500 đ · 59500 VND
_TIEN = re.compile(r"₫|vnđ|vnd|đ", re.IGNORECASE)

GHI_CHU = {
    "khong_master": "Không có trong Master",
    "chua_von": "Chưa có giá vốn",
    "chua_gia": "Chưa có giá báo",
}


def _chu(v):
    return "" if v is None else str(v).strip()


def _doc(v, tien=False):
    """Số dương từ một ô nhập (chuỗi như Đặt hàng, hoặc số từ API). Không đọc ra → None."""
    if isinstance(v, bool):
        return None
    if isinstance(v, (int, float)):
        return float(v) if v > 0 else None
    s = _chu(v)
    if tien:
        s = _TIEN.sub("", s).strip()
    return _sl(s)


def doc_gia(text):
    """Giá đang báo: bỏ ký hiệu tiền (₫, đ, vnđ, vnd) rồi đọc như SL của Đặt hàng."""
    return _doc(text, tien=True)


def _master(conn, norms):
    """{model_norm: dòng products đang có}. Một truy vấn mỗi lô 400 mã."""
    ds = sorted({n for n in norms if n})
    ra = {}
    for i in range(0, len(ds), 400):
        chunk = ds[i:i + 400]
        holes = ",".join("?" * len(chunk))
        for r in conn.execute(
                f"SELECT model_norm, model, brand, cost_vnd FROM products "
                f"WHERE is_present = 1 AND model_norm IN ({holes}) ORDER BY sku_id DESC", chunk):
            ra[r["model_norm"]] = r              # trùng mã: SKU cũ nhất thắng
    return ra


def tinh(conn, dong):
    """`dong` = [{"ma", "sl", "gia"}] theo thứ tự nhập → kết quả từng dòng + tổng.

    Dòng cả ba ô trống bị bỏ (không có stt). Chỉ dòng "tinh" vào MỌI tổng (P5).
    """
    vao = [x for x in dong if _chu(x.get("ma")) or _chu(x.get("sl")) or _chu(x.get("gia"))]
    master = _master(conn, [D.normalize_model(_chu(x.get("ma"))) for x in vao])

    ra = []
    for stt, x in enumerate(vao, start=1):
        ma = "" if x.get("ma") is None else str(x.get("ma"))
        sl_chu, gia_chu = _chu(x.get("sl")), _chu(x.get("gia"))
        sl, gia = _doc(x.get("sl")), doc_gia(x.get("gia"))
        p = master.get(D.normalize_model(ma.strip()))
        r = {"stt": stt, "ma": ma, "model": None, "hang": None, "sl": sl, "gia": gia,
             "thanh_tien": None, "gia_von": None, "thanh_tien_von": None,
             "trang_thai": "tinh", "ghi_chu": None, "lo": False}
        if p is not None:
            r.update(model=p["model"], hang=p["brand"])
        von = p["cost_vnd"] if p is not None else None

        if not ma.strip():
            r.update(trang_thai="loi", ghi_chu="Thiếu Model")
        elif sl_chu and sl is None:
            r.update(trang_thai="loi", ghi_chu="SL không hợp lệ")
        elif gia_chu and gia is None:
            r.update(trang_thai="loi", ghi_chu="Giá báo không hợp lệ")
        elif p is None:
            r["trang_thai"] = "khong_master"
        elif not isinstance(von, (int, float)) or von <= 0:
            r["trang_thai"] = "chua_von"
        elif gia is None:
            r["trang_thai"] = "chua_gia"
        else:
            sl = sl if sl is not None else 1.0
            r.update(sl=sl, thanh_tien=gia * sl, gia_von=float(von),
                     thanh_tien_von=von * sl, lo=gia < von)
        if r["trang_thai"] in GHI_CHU:
            r["ghi_chu"] = GHI_CHU[r["trang_thai"]]
        ra.append(r)

    tinh_duoc = [r for r in ra if r["trang_thai"] == "tinh"]
    ban = sum(r["thanh_tien"] for r in tinh_duoc)
    von = sum(r["thanh_tien_von"] for r in tinh_duoc)
    profit = ban - von
    tong = {"ban": ban, "von": von, "vat_ban": ban * VAT, "vat_von": von * VAT,
            "ban_gom_vat": ban * (1 + VAT), "von_gom_vat": von * (1 + VAT),
            "profit": profit, "pct": profit / ban if ban else 0}
    return {"dong": ra, "tong": tong, "chua_tinh": len(ra) - len(tinh_duoc), "vat": VAT}
