"""Ghi kết quả bốc BOM ra Excel trong outputs/ (cùng chỗ, cùng quy tắc tên với nút Xuất)."""
import re
import unicodedata

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill

from .. import export

COT = [("STT", 6), ("Tên gốc", 30), ("Mã gốc", 24), ("Hãng gốc", 10), ("ĐVT", 6), ("SL", 7),
       ("Mã Tengen", 30), ("Tên", 32), ("Thông số", 50), ("Nguồn", 11), ("Trạng thái", 16),
       ("Ghi chú", 44), ("Mã script ban đầu", 26), ("Tồn MB", 8), ("Tồn MN", 8), ("Tổng tồn", 8),
       ("Thiếu", 7), ("Giá List", 12), ("Giá đại lý", 12), ("Thành tiền", 14), ("Phương án khác", 34)]
NGUON = {"script": "Script", "bai_hoc": "Bài học", "claude_sua": "Claude sửa", "claude_them": "Claude thêm"}
_MAU_MUC = {"chac": "E7F6ED", "kiem": "FFF4D6", "khong": "FBE3E4"}
_MAU_CLAUDE = "DDEBFF"


def slug(ten_dau_vao):
    if not ten_dau_vao:
        return "dan-chu"
    s = re.sub(r"\.[A-Za-z0-9]{1,5}$", "", str(ten_dau_vao))
    s = unicodedata.normalize("NFD", s.replace("đ", "d").replace("Đ", "D"))
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = re.sub(r"[^A-Za-z0-9]+", "-", s).strip("-")
    return s[:40].strip("-") or "bom"


def _o(ws, r, c, v, cong_thuc=False, **kw):
    """Ghi một ô. Chữ mở đầu "=" (của khách, của Claude) giữ là CHỮ — openpyxl sẽ
    coi nó là công thức, và một công thức lạ đặt cạnh cột giá đại lý là lỗ rò."""
    o = ws.cell(r, c, v)
    if isinstance(v, str) and v.startswith("=") and not cong_thuc:
        o.data_type = "s"
    if isinstance(v, (int, float)) and not isinstance(v, bool) and c > 6:
        o.number_format = "#,##0"
    for k, x in kw.items():
        setattr(o, k, x)
    return o


def _hang(ws, r, stt, d, k, sl, dm, script_sku):
    p = dm.theo_id(k.sku_id) if k.sku_id else None
    ghi = "; ".join(k.ghi_chu)
    if k.ly_do and k.nguon != "claude_them":
        ghi = f"{ghi} | Claude: {k.ly_do}" if ghi else f"Claude: {k.ly_do}"
    goc = dm.theo_id(script_sku) if (k.nguon == "claude_sua" and script_sku and script_sku != k.sku_id) else None
    gia = [stt, d.ten if d else None, d.ma if d else None, d.hang if d else None, d.dvt if d else None, sl,
           p.model if p else None, p.ten if p else None,
           " | ".join(f"{a}: {b}" for a, b in p.s.items() if a != "Tiêu chuẩn") if p else None,
           NGUON.get(k.nguon, k.nguon), k.trang_thai, ghi or None, goc.model if goc else None,
           p.ton_mb if p else None, p.ton_mn if p else None, p.ton if p else None,
           max(0, sl - (p.ton or 0)) if p else None, p.gia if p else None, p.gia_dl if p else None,
           f"=F{r}*R{r}" if p and p.gia is not None else None,
           " / ".join(dm.theo_id(i).model for i in k.phuong_an if dm.theo_id(i)) or None]
    for c, v in enumerate(gia, 1):
        _o(ws, r, c, v, cong_thuc=c == 20)
    ws.cell(r, 11).fill = PatternFill("solid", fgColor=_MAU_MUC.get(k.muc, "FFFFFF"))
    if k.nguon in ("claude_sua", "claude_them"):
        ws.cell(r, 10).fill = PatternFill("solid", fgColor=_MAU_CLAUDE)
    ws.cell(r, 12).alignment = Alignment(wrap_text=True, vertical="top")


def ghi(dong, kq, them, kq_script, dm, tom_tat, ten_dau_vao, hom_nay):
    ten = export._ten_trong(hom_nay, goc=f"BOM_{slug(ten_dau_vao)}_{hom_nay:%y%m%d}")
    duong_dan = export.OUT_DIR / ten
    try:
        wb = Workbook()
        ws = wb.active
        ws.title = "BOM"
        for c, (nhan, rong) in enumerate(COT, 1):
            o = ws.cell(1, c, nhan)
            o.font = Font(bold=True, color="FFFFFF")
            o.fill = PatternFill("solid", fgColor="9C1A4A")
            o.alignment = Alignment(wrap_text=True, vertical="center")
            ws.column_dimensions[o.column_letter].width = rong
        script = {k.stt: k.sku_id for k in kq_script}
        sau = {}
        for s, k, sl in them:
            sau.setdefault(s, []).append((k, sl))
        r = 2
        for d, k in zip(dong, kq):
            if d.nhom:
                _o(ws, r, 1, d.stt)
                _o(ws, r, 2, d.ten, font=Font(bold=True))
                r += 1
                continue
            _hang(ws, r, d.stt, d, k, d.sl, dm, script.get(d.stt))
            r += 1
            for j, (kt, sl) in enumerate(sau.get(d.stt, [])):
                _hang(ws, r, f"{d.stt}{chr(97 + j)}", None, kt, sl, dm, None)
                r += 1
        r += 1
        ws.cell(r, 2, "Tổng tiền (giá List)").font = Font(bold=True)
        _o(ws, r, 20, f"=SUM(T2:T{r - 2})", cong_thuc=True, font=Font(bold=True))
        ws.freeze_panes = "C2"
        tt = wb.create_sheet("Tóm tắt")
        tt.column_dimensions["A"].width = 26
        tt.column_dimensions["B"].width = 80
        for i, (a, b) in enumerate(tom_tat.items(), 1):
            _o(tt, i, 1, a, font=Font(bold=True))
            _o(tt, i, 2, b, alignment=Alignment(wrap_text=True, vertical="top"))
        wb.save(duong_dan)
    except Exception:
        duong_dan.unlink(missing_ok=True)
        raise
    return ten
