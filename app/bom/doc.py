"""Đầu vào khung BOM → danh sách dòng.

Excel/CSV: tìm dòng tiêu đề trong 15 dòng đầu; không có tiêu đề thì cột nhiều
ô chữ nhất là tên. Chữ dán: mỗi dòng một mục, tab tách cột (copy từ Excel).
Ảnh/PDF không đọc ở đây — Claude đọc ra JSON rồi qua `tu_json`.
"""
import csv
import re
import unicodedata
from dataclasses import dataclass
from pathlib import Path

import openpyxl

DUOI = {".xlsx": "excel", ".xlsm": "excel", ".csv": "csv", ".png": "image", ".jpg": "image",
        ".jpeg": "image", ".webp": "image", ".pdf": "pdf"}

# So trên chữ đã bỏ dấu, viết hoa, "_" thành cách: "Mã hàng" → "MA HANG".
_COT = (
    ("ten", r"\bTEN\b|QUY CACH|MO TA|DIEN GIAI|DESCRIPTION|NOI DUNG|VAT TU"),
    ("ma", r"\bMA\b|MODEL|\bCODE\b|KY HIEU|PART NO"),
    ("hang", r"XUAT XU|\bHANG\b|NHAN HIEU|BRAND|ORIGIN|MAKER"),
    ("dvt", r"^DVT$|DON VI|\bUNIT\b"),
    ("sl", r"^SL$|SO LUONG|Q'?TY|QUANTITY"),
)


@dataclass
class DongVao:
    stt: int
    ten: str
    ma: str = ""
    hang: str = ""
    dvt: str = ""
    sl: float = 1
    co_sl: bool = False
    nhom: bool = False


def loai_dau_vao(ten_file):
    duoi = Path(ten_file or "").suffix.lower()
    if duoi not in DUOI:
        raise ValueError(f"Không đọc được loại file {duoi or '(không đuôi)'}")
    return DUOI[duoi]


def _phang(v):
    s = unicodedata.normalize("NFD", str(v)).replace("đ", "d").replace("Đ", "D")
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"\s+", " ", s.replace("_", " ")).strip().upper()


def _chu(v):
    return "" if v is None else re.sub(r"\s+", " ", str(v)).strip()


def _so_luong(v):
    """Số từ ô SL: 104, 104.0, "1,478", "10 cái". Không có số → None."""
    if isinstance(v, bool) or v is None:
        return None
    if isinstance(v, (int, float)):
        return float(v) if v > 0 else None
    m = re.search(r"\d[\d.,]*", str(v))
    if not m:
        return None
    s = m.group(0)
    if re.fullmatch(r"\d{1,3}([.,]\d{3})+", s):        # nhóm nghìn: 1,478 / 1.478
        s = re.sub(r"[.,]", "", s)
    else:
        s = s.replace(",", ".")
    try:
        n = float(s)
    except ValueError:
        return None
    return n if n > 0 else None


_DAU_NHOM = re.compile(r"^(TU|PHAN|HANG MUC|NHOM|KHU|TANG|PHONG)\b|^([IVX]+|[A-Z])[.)]\s")


def dau_nhom(ten):
    """Mở đầu như tiêu đề nhóm (Tủ/Phần/Hạng mục/…/số La Mã) — khác "chỉ viết hoa"."""
    return bool(_DAU_NHOM.search(_phang(ten)))


def _la_nhom(ten, ma, sl):
    """Tiêu đề nhóm giữa BOM ("TỦ ĐIỆN MSB", "II. TỦ PHÂN PHỐI").

    Không mã, không SL, không chữ số — VÀ trông như tiêu đề: viết hoa toàn bộ,
    hoặc mở đầu bằng Tủ/Phần/Hạng mục/…/số La Mã. Chỉ "không chữ số" là chưa đủ:
    "Đèn báo pha", "Chống sét van hạ thế" là thiết bị thật.
    """
    if ma or sl is not None or re.search(r"\d", ten):
        return False
    chu = [c for c in ten if c.isalpha()]
    return (bool(chu) and all(c.isupper() for c in chu)) or bool(_DAU_NHOM.search(_phang(ten)))


def _tieu_de(rows):
    """Hàng tiêu đề trong 15 hàng đầu → ({cột: chỉ số}, hàng dữ liệu đầu), hoặc None."""
    for i, r in enumerate(rows[:15]):
        m = {}
        for j, v in enumerate(r):
            t = _phang(v) if v not in (None, "") else ""
            if not t:
                continue
            for k, p in _COT:
                if k not in m and re.search(p, t):
                    m[k] = j
                    break
        if "ten" in m and len(m) >= 2:
            return m, i + 1
    return None


def _tim_cot(rows):
    td = _tieu_de(rows)
    if td:
        return td
    dem = {}
    for r in rows:
        for j, v in enumerate(r):
            if isinstance(v, str) and v.strip() and not re.fullmatch(r"[\d.,\s]+", v):
                dem[j] = dem.get(j, 0) + 1
    return ({"ten": max(dem, key=dem.get)} if dem else {"ten": 0}), 0


def _tu_hang(rows):
    cot, dau = _tim_cot(rows)
    out = []
    for r in rows[dau:]:
        def g(k):
            j = cot.get(k)
            return r[j] if j is not None and j < len(r) else None
        ten = _chu(g("ten"))
        if not ten:
            continue
        ma = _chu(g("ma"))
        sl = _so_luong(g("sl")) if "sl" in cot else None
        out.append(DongVao(stt=len(out) + 1, ten=ten, ma=ma, hang=_chu(g("hang")),
                           dvt=_chu(g("dvt")), sl=sl or 1, co_sl=sl is not None,
                           nhom=_la_nhom(ten, ma, sl)))
    return out


def doc_bang(path):
    path = Path(path)
    if path.suffix.lower() == ".csv":
        with open(path, encoding="utf-8-sig", newline="") as f:
            rows = [list(r) for r in csv.reader(f)]
    else:
        wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
        try:
            rows = [list(r) for r in wb.worksheets[0].iter_rows(values_only=True)]
        finally:
            wb.close()
    return _tu_hang(rows)


#: Đơn vị tính hay gặp (đã bỏ dấu, viết hoa) — ô dán chỉ chứa một từ này là ĐVT.
_DVT = {"CAI", "BO", "CHIEC", "M", "MET", "CUON", "HOP", "PCS", "PC", "SET", "EA", "CAY", "TAM",
        "THANH", "CON", "QUA", "DAY", "TU", "UNIT", "UNITS"}
_STT = re.compile(r"\d{1,4}([.,]\d{1,3})?|[IVXivx]{1,5}|[A-Za-z]")


def doc_chu(text):
    """Chữ dán (thường copy từ Excel: cột cách nhau bằng tab).

    Có hàng tiêu đề → đọc theo tiêu đề như file. Không có → ô đầu là STT thì bỏ;
    ô chỉ là đơn vị tính → ĐVT; ô số cuối → SL; còn lại theo thứ tự tên · mã · hãng.
    """
    rows = [[c.strip() for c in d.split("\t")] for d in (text or "").splitlines() if d.strip()]
    if any(len(r) > 1 for r in rows) and _tieu_de(rows):
        return _tu_hang(rows)
    out = []
    for o in rows:
        if len(o) > 1 and _STT.fullmatch(o[0]):
            o = o[1:]
        dvt = ""
        for i in range(1, len(o)):
            if _phang(o[i]) in _DVT:
                dvt = o.pop(i)
                break
        sl = None
        for i in range(len(o) - 1, 0, -1):
            if re.fullmatch(r"[\d.,]+(\s*\S+)?", o[i] or ""):
                sl = _so_luong(o[i])
                if sl is not None:
                    o.pop(i)
                    break
        ten = _chu(o[0]) if o else ""
        if not ten:
            continue
        ma = _chu(o[1]) if len(o) > 1 else ""
        hang = _chu(o[2]) if len(o) > 2 else ""
        out.append(DongVao(stt=len(out) + 1, ten=ten, ma=ma, hang=hang, dvt=dvt, sl=sl or 1,
                           co_sl=sl is not None, nhom=_la_nhom(ten, ma, sl)))
    return out


def tu_json(ds):
    out = []
    for d in ds or []:
        ten = _chu(d.get("ten"))
        if not ten:
            continue
        sl = _so_luong(d.get("sl"))
        ma = _chu(d.get("ma"))
        out.append(DongVao(stt=len(out) + 1, ten=ten, ma=ma, hang=_chu(d.get("hang")),
                           dvt=_chu(d.get("dvt")), sl=sl or 1, co_sl=sl is not None,
                           nhom=_la_nhom(ten, ma, sl)))
    return out
