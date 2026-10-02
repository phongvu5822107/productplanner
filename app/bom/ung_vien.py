"""Ứng viên gửi Claude cho dòng chưa chắc, và `tim_ma` dùng chung với bộ công cụ MCP."""
from .khop import so

GIOI_HAN = 20
# Loại trong BOM → điều kiện trên danh mục.
_LOAI_DM = {"Ampe kế": "Mechanical Meter", "Vôn kế": "Mechanical Meter", "Chuyển mạch vôn": "CAM Switch"}
_KHOA = ("cuc", "a", "ka", "ma", "cong", "v", "khung", "tiep")


def mo_ta(p):
    return {"sku_id": p.sku_id, "model": p.model, "ten": p.ten, "loai": p.loai, "thong_so": p.s,
            "ton_mb": p.ton_mb, "ton_mn": p.ton_mn, "gia_list": p.gia}


def _cung_loai(p, loai):
    if not loai:
        return True
    if loai == "Shunt trip":
        return "shunt" in p.s.get("Loại", "").lower()
    return p.loai.lower() == _LOAI_DM.get(loai, loai).lower()


def _hop(p, ts):
    for k in _KHOA:
        if ts.get(k) in (None, ""):
            continue
        v = getattr(p, k)
        if k == "ka":
            if not v or v < float(ts[k]):
                return False
        elif k in ("a", "ma", "v", "khung"):
            if v is None or float(v) != float(so(ts[k]) if isinstance(ts[k], str) else ts[k]):
                return False
        elif str(v or "").replace(" ", "").upper() != str(ts[k]).replace(" ", "").upper():
            return False
    return True


def _xep(ds):
    return sorted(ds, key=lambda p: (p.ton <= 0, p.gia if p.gia is not None else 9e12))


def tim_ma(dm, loai=None, tu_khoa=None, thong_so=None, chi_con_ton=False, n=GIOI_HAN):
    tu = [w for w in str(tu_khoa or "").upper().split() if w]
    kq = []
    for p in dm.ds:
        if not _cung_loai(p, loai) or not _hop(p, thong_so or {}):
            continue
        if chi_con_ton and p.ton <= 0:
            continue
        if tu:
            chu = f"{p.model} {p.ten} {' '.join(f'{k} {v}' for k, v in p.s.items())}".upper()
            if not all(w in chu for w in tu):
                continue
        kq.append(p)
    return [mo_ta(p) for p in _xep(kq)[:min(n, GIOI_HAN)]]


def ung_vien(ts, dm, n=GIOI_HAN):
    """Nới dần: đủ thông số → bỏ kA → bỏ In → chỉ cùng loại (+ cực). Không trùng."""
    loai = ts.get("loai")
    if not loai:
        return []
    day = {k: ts[k] for k in ("cuc", "a", "ka", "ma", "cong") if ts.get(k) not in (None, "")}
    buoc = [day, {k: v for k, v in day.items() if k != "ka"},
            {k: v for k, v in day.items() if k not in ("ka", "a")},
            {k: v for k, v in day.items() if k == "cuc"}, {}]
    ra = []
    for dk in buoc:
        for p in _xep([p for p in dm.ds if _cung_loai(p, loai) and p.dien != "DC" and _hop(p, dk)]):
            if p.sku_id not in ra:
                ra.append(p.sku_id)
            if len(ra) >= n:
                return ra
    return ra
