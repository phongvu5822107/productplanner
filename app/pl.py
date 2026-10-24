"""Khung P&L: tính lời lãi một báo giá — thành tiền, giá vốn, tổng, VAT, profit.

Chỉ đọc DB, không lưu gì. Giá vốn là `products.cost_vnd` (Master cột "Giá vốn
(VND)" = giá NK + chi phí bán hàng), nên profit ở đây là lời SAU chi phí bán
hàng. Mã trùng không gộp: mỗi dòng nhập là một dòng kết quả, đúng thứ tự.
Xem spec docs/superpowers/specs/2026-10-24-pl-design.md.
"""
import re

import openpyxl
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Font, PatternFill

from . import db as D, export
from .dat_hang.tinh import _sl
from .dat_hang.xuat import _chu as _ghi_chu, _so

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


#: Bố cục file xuất: hàng tiêu đề 4, dữ liệu từ hàng 5 (cột A–H).
_TIEU_DE = ["STT", "Model", "SL", "Giá đang báo", "Thành tiền",
            "Giá vốn (VND)", "Thành tiền vốn", "Ghi chú"]
_HDR, _DAU = 4, 5
_SO_FMT = "#,##0"
_RONG = {"A": 6, "B": 34, "C": 10, "D": 16, "E": 18, "F": 16, "G": 18, "H": 26}


def ghi_excel(kq, ngay):
    """Kết quả `tinh` → `outputs/PL_YYMMDD.xlsx`. Mọi số tính ra là CÔNG THỨC;
    giá vốn ghi thành số (lấy từ DB lúc xuất). Dòng chưa tính để trống ba ô
    tiền nên SUM tự bỏ qua (P5). Trả tên file."""
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "P&L"
    dam = Font(bold=True)
    ws["A1"] = "P&L"
    ws["A1"].font = Font(bold=True, size=14)
    ws["A2"] = f"Ngày: {ngay:%d/%m/%Y}"
    for c, t in enumerate(_TIEU_DE, start=1):
        ws.cell(_HDR, c, t).font = dam

    dong = kq["dong"]
    rn = _HDR + len(dong)
    for r, x in enumerate(dong, start=_DAU):
        ws.cell(r, 1, x["stt"])
        _ghi_chu(ws.cell(r, 2), x["ma"])
        if x["sl"] is not None:
            ws.cell(r, 3, _so(x["sl"]))
        if x["gia"] is not None:
            ws.cell(r, 4, _so(x["gia"]))
        if x["trang_thai"] == "tinh":
            ws.cell(r, 5, f"=C{r}*D{r}")
            ws.cell(r, 6, _so(x["gia_von"]))
            ws.cell(r, 7, f"=C{r}*F{r}")
        else:
            _ghi_chu(ws.cell(r, 8), x["ghi_chu"])
        for c in range(3, 8):
            ws.cell(r, c).number_format = _SO_FMT

    t = rn + 2
    cuoi = max(rn, _DAU)
    vung = lambda c: f"=SUM({c}{_DAU}:{c}{cuoi})"   # noqa: E731
    o = {
        f"D{t}": "Tổng (chưa VAT)", f"E{t}": vung("E"), f"G{t}": vung("G"),
        f"C{t + 1}": "VAT", f"D{t + 1}": VAT,
        f"E{t + 1}": f"=E{t}*$D${t + 1}", f"G{t + 1}": f"=G{t}*$D${t + 1}",
        f"D{t + 2}": "Tổng gồm VAT", f"E{t + 2}": f"=E{t}+E{t + 1}", f"G{t + 2}": f"=G{t}+G{t + 1}",
        f"D{t + 3}": "Profit (chưa VAT)", f"E{t + 3}": f"=E{t}-G{t}",
        f"D{t + 4}": "% profit", f"E{t + 4}": f"=IFERROR(E{t + 3}/E{t},0)",
    }
    for k, v in o.items():
        ws[k] = v
        ws[k].font = dam
        if k[0] in "EG":
            ws[k].number_format = _SO_FMT
    ws[f"D{t + 1}"].number_format = "0%"
    ws[f"E{t + 4}"].number_format = "0.0%"

    if dong:
        ws.conditional_formatting.add(
            f"A{_DAU}:H{rn}",
            FormulaRule(formula=[f"AND(ISNUMBER($D{_DAU}),ISNUMBER($F{_DAU}),$D{_DAU}<$F{_DAU})"],
                        font=Font(color="C00000"),
                        fill=PatternFill("solid", start_color="FDE2E2", end_color="FDE2E2")))
    ws.freeze_panes = f"A{_DAU}"
    for c, w in _RONG.items():
        ws.column_dimensions[c].width = w

    ten = export._ten_trong(ngay, goc=f"PL_{ngay:%y%m%d}")
    try:
        wb.save(export.OUT_DIR / ten)
    except BaseException:
        (export.OUT_DIR / ten).unlink(missing_ok=True)
        raise
    return ten
