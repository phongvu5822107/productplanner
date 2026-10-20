"""Ghi phiếu đề nghị mua hàng từ mẫu: TRÌNH CHIẾU, TRÌNH KÝ, và check_ERP.

Mẫu nằm trong `mau/` (đã làm sạch bằng scripts/lam_sach_mau_dat_hang.py). Cột
được nhận theo TIÊU ĐỀ ở dòng tiêu đề của mẫu, không theo chữ cột — đổi mẫu
(thêm/bớt cột) không làm ghi lệch. Công thức của mẫu được giữ: mỗi dòng dữ
liệu nhận bản dịch công thức của dòng dữ liệu đầu, nên mở file là Excel tự tính.

Mẫu có số dòng dữ liệu cố định (TRÌNH CHIẾU 65, TRÌNH KÝ 4). Danh sách dài hơn
thì chèn dòng, ngắn hơn thì xoá dòng thừa; khối "B. Ý KIẾN VÀ PHÊ DUYỆT", chữ
ký và các ô gộp của nó đi theo, định dạng có điều kiện và vùng in cũng vậy.
"""
import copy
import re
from pathlib import Path

import openpyxl
from openpyxl.formatting.formatting import ConditionalFormattingList
from openpyxl.formula.translate import Translator
from openpyxl.styles import Font
from openpyxl.utils import get_column_letter as L

from .. import export

MAU_DIR = Path(__file__).resolve().parent / "mau"

#: hdr = dòng tiêu đề cột; dau = dòng dữ liệu đầu; so_mau = số dòng dữ liệu
#: của mẫu; tieu_de_phieu = dòng "Số phiếu / Ngày đề nghị / Người đề nghị".
BO_CUC = {
    "trinh_chieu": {"file": "trinh_chieu.xlsx", "hdr": 8, "dau": 9, "so_mau": 65,
                    "tieu_de_phieu": 4, "goc": "DNMH_TrinhChieu"},
    "trinh_ky": {"file": "trinh_ky.xlsx", "hdr": 6, "dau": 7, "so_mau": 4,
                 "tieu_de_phieu": 3, "goc": "DNMH_TrinhKy"},
}

#: khoá → tiền tố tiêu đề (đã chuẩn hoá). "ban" lấy mọi cột "Bán T…" theo thứ tự.
_TIEU_DE = [
    ("stt", "stt", True), ("ma", "mã hàng", True), ("ten", "tên hàng", False),
    ("sku", "sku/non sku", False), ("hang", "hãng", True), ("dvt", "đvt", True),
    ("sl_de_nghi", "sl đề nghị đặt", False), ("ton", "tồn kho hiện tại", False),
    ("dang_vc", "hàng đang vận chuyển", False), ("da_dat_sx", "hàng đã đặt", False),
    ("giu", "số lượng kd giữ", False), ("du_kien_ban", "dự kiến bán hàng", False),
    ("kd_de_xuat", "phòng kinh doanh đề xuất", False), ("ly_do_kd", "lý do (kinh doanh", False),
    ("stock_khach", "stock/", False),
]


def _chuan(v):
    return re.sub(r"\s+", " ", str(v or "")).strip().lower()


def cot_theo_tieu_de(ws, hdr):
    """{khoá: chỉ số cột} theo tiêu đề dòng `hdr`; "ban" là danh sách cột."""
    ra = {"ban": []}
    for c in range(1, ws.max_column + 1):
        t = _chuan(ws.cell(hdr, c).value)
        if not t:
            continue
        if t.startswith("bán t"):
            ra["ban"].append(c)
            continue
        for khoa, tien_to, dung in _TIEU_DE:
            if khoa not in ra and (t == tien_to if dung else t.startswith(tien_to)):
                ra[khoa] = c
                break
    return ra


def dong_tieu_de_phieu(ws, row, ngay, nguoi):
    """Ghi lại các ô "Số phiếu", "Ngày đề nghị", "Người đề nghị" của dòng `row`."""
    for c in range(1, ws.max_column + 1):
        t = _chuan(ws.cell(row, c).value)
        if t.startswith("số phiếu"):
            ws.cell(row, c).value = "Số phiếu : "
        elif t.startswith("ngày đề nghị"):
            ws.cell(row, c).value = "Ngày đề nghị : " + (f"{ngay:%d/%m/%Y}" if ngay else "")
        elif t.startswith("người đề nghị"):
            ws.cell(row, c).value = "Người đề nghị: " + (nguoi or "")


def _so(v):
    if isinstance(v, float) and v.is_integer():
        return int(v)
    return v


def _chu(o, v):
    """Ghi một giá trị vào ô. Chữ người dùng gõ mở đầu "=" ("=> dự phòng") giữ
    là CHỮ: openpyxl coi mọi chuỗi "=…" là công thức, và một công thức hỏng làm
    Excel báo "sửa chữa file" khi mở — như app/bom/xuat.py."""
    o.value = v
    if isinstance(v, str) and v.startswith("="):
        o.data_type = "s"


def _dich_vung(rng, delta):
    return re.sub(r"\d+", lambda m: str(int(m.group()) + delta), rng)


def _doi_so_dong(ws, dau, so_mau, so_can):
    """Đổi vùng dữ liệu từ `so_mau` dòng thành `so_can` dòng (≥ 1)."""
    delta = so_can - so_mau
    if delta == 0:
        return
    cuoi_cu = dau + so_mau - 1
    duoi = [str(m) for m in ws.merged_cells.ranges if m.min_row > cuoi_cu]
    for m in duoi:
        ws.unmerge_cells(m)
    cao = {r: d.height for r, d in ws.row_dimensions.items() if r > cuoi_cu and d.height is not None}
    for r in cao:
        ws.row_dimensions[r].height = None
    if delta > 0:
        ws.insert_rows(cuoi_cu + 1, delta)
        for r in range(cuoi_cu + 1, cuoi_cu + 1 + delta):
            for c in range(1, ws.max_column + 1):
                ws.cell(r, c)._style = copy.copy(ws.cell(dau, c)._style)
            ws.row_dimensions[r].height = ws.row_dimensions[dau].height
    else:
        ws.delete_rows(dau + so_can, -delta)
    for r, h in cao.items():
        ws.row_dimensions[r + delta].height = h
    for m in duoi:
        ws.merge_cells(_dich_vung(m, delta))

    moi = ConditionalFormattingList()
    for cf in ws.conditional_formatting:
        for rng in str(cf.sqref).split():
            a = openpyxl.worksheet.cell_range.CellRange(rng)
            if a.min_row == dau:
                dich = f"{L(a.min_col)}{dau}:{L(a.max_col)}{dau + so_can - 1}"
                dt = 0
            elif a.min_row > cuoi_cu:
                dich, dt = _dich_vung(rng, delta), delta
            else:
                dich, dt = rng, 0
            for rule in cf.rules:
                r2 = copy.copy(rule)
                if dt and rule.formula:
                    goc = f"{L(a.min_col)}{a.min_row}"
                    r2.formula = [Translator("=" + f, origin=goc).translate_formula(
                        f"{L(a.min_col)}{a.min_row + dt}")[1:] for f in rule.formula]
                moi.add(dich, r2)
    ws.conditional_formatting = moi
    if ws.print_area:
        pa = ws.print_area.split("!")[-1].replace("$", "")
        a, b = pa.split(":")
        b = re.sub(r"\d+", lambda m: str(int(m.group()) + delta), b)
        ws.print_area = f"{a}:{b}"


def _ghi_phieu(loai, dong, ngay, thang_plan, thang_ban, nguoi):
    bc = BO_CUC[loai]
    wb = openpyxl.load_workbook(MAU_DIR / bc["file"])
    ws = wb.worksheets[0]
    dau, hdr = bc["dau"], bc["hdr"]
    cot = cot_theo_tieu_de(ws, hdr)
    cong_thuc = {c: ws.cell(dau, c).value for c in range(1, ws.max_column + 1)
                 if isinstance(ws.cell(dau, c).value, str) and ws.cell(dau, c).value.startswith("=")}
    _doi_so_dong(ws, dau, bc["so_mau"], len(dong))
    ws.freeze_panes = f"C{dau}"

    for c, m in zip(cot["ban"], thang_ban):
        ws.cell(hdr, c).value = f"Bán T{m}"
    if "du_kien_ban" in cot:
        ws.cell(hdr, cot["du_kien_ban"]).value = f"Dự kiến bán hàng tháng {thang_plan}"
    dong_tieu_de_phieu(ws, bc["tieu_de_phieu"], ngay, nguoi)

    for i, d in enumerate(dong):
        r = dau + i
        for c, f in cong_thuc.items():
            ws.cell(r, c).value = Translator(f, origin=f"{L(c)}{dau}").translate_formula(f"{L(c)}{r}")
        gia_tri = {
            "stt": i + 1, "ma": d.get("model"), "ten": d.get("ma_nhap"), "sku": "SKU",
            "hang": (d.get("hang") or "").upper() or None, "dvt": "Cái",
            "sl_de_nghi": _so(d.get("sl_dat")), "ton": _so(d.get("ton")),
            "dang_vc": _so(d.get("dang_ve")), "da_dat_sx": None, "giu": _so(d.get("giu")),
            "du_kien_ban": _so(d.get("plan")), "kd_de_xuat": _so(d.get("sl_dat")),
            "ly_do_kd": d.get("ly_do") or None, "stock_khach": "Stock",
        }
        for khoa, v in gia_tri.items():
            if khoa in cot and cot[khoa] not in cong_thuc:
                _chu(ws.cell(r, cot[khoa]), v)
        for c, v in zip(cot["ban"], d.get("ban") or []):
            ws.cell(r, c).value = _so(v)

    ten = export._ten_trong(ngay, goc=f"{bc['goc']}_{ngay:%y%m%d}")
    try:
        wb.save(export.OUT_DIR / ten)
    except BaseException:
        (export.OUT_DIR / ten).unlink(missing_ok=True)
        raise
    return ten


def _ghi_check_erp(ma_moi, ngay):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "check_ERP"
    ws.append(["Mã", "SL"])
    for o in ws[1]:
        o.font = Font(bold=True)
    for i, m in enumerate(ma_moi, start=2):
        _chu(ws.cell(i, 1), m["ma"])
        ws.cell(i, 2).value = _so(m["sl"])
    ws.column_dimensions["A"].width = 42
    ws.column_dimensions["B"].width = 10
    ten = export._ten_trong(ngay, goc=f"check_ERP_{ngay:%y%m%d}")
    try:
        wb.save(export.OUT_DIR / ten)
    except BaseException:
        (export.OUT_DIR / ten).unlink(missing_ok=True)
        raise
    return ten


def ghi(phieu, ma_moi, *, ngay, thang_plan, thang_ban, nguoi_de_nghi):
    """phieu: dòng vào hai phiếu (Dong của tinh.review + "ly_do"); ma_moi:
    [{"ma", "sl"}]. Trả tên file trong outputs/ (None khi không có gì để ghi)."""
    ra = {"trinh_chieu": None, "trinh_ky": None, "check_erp": None}
    if phieu:
        for loai in ("trinh_chieu", "trinh_ky"):
            ra[loai] = _ghi_phieu(loai, phieu, ngay, thang_plan, thang_ban, nguoi_de_nghi)
    if ma_moi:
        ra["check_erp"] = _ghi_check_erp(ma_moi, ngay)
    return ra
