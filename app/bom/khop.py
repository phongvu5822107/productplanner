"""Bộ khớp mã khung BOM: dòng BOM → mã Tengen, bằng luật + bài học đã duyệt.

Thứ tự cho một dòng (spec mục *Bài học*):
  1. bài `ghi_nho` trúng mã gốc/tên → xong, mức `chac`;
  2. `dong_nghia` (loại) + `giai_ma` (thông số từ mã hãng khác) + đọc thông số từ chữ;
  3. luật trong code (file này);
  4. `mac_dinh` cho thông số BOM không ghi — mỗi lần áp là một giả định, mức `kiem`.

Chỉ đề xuất mã Tengen còn trong danh mục (`brand='Tengen' AND is_present`).
"""
import json
import re
import unicodedata
from dataclasses import dataclass, field
from . import doc

# Loại thiết bị đóng cắt khớp theo cực/In/kA; thiết bị phụ ở `_phu`.
DONG_CAT = {"MCCB", "MCB", "RCBO", "RCCB", "ELCB", "ACB", "Contactor"}
PHU = {"Controller", "Capacitor", "CT", "Indicator", "SPD", "Ampe kế", "Vôn kế",
       "Chuyển mạch vôn", "Công tơ"}
_TEN_TS = {"tiep": "tiếp điểm phụ", "cuc": "số cực", "v": "điện áp", "ka": "dòng cắt",
           "imax": "Imax", "cong": "đặc tính cắt", "a": "dòng định mức"}
_VO_CUC = 9e12


def so(s):
    m = re.search(r"(\d+(?:[.,]\d+)?)", str(s) if s is not None else "")
    return float(m.group(1).replace(",", ".")) if m else None


def chuan(s):
    """Khoá so khớp: NFC, chữ hoa, gộp khoảng trắng."""
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", str(s or ""))).strip().upper()


def thong_so(specs):
    out = {}
    for kv in (specs or "").split("|"):
        if ":" in kv:
            k, v = kv.split(":", 1)
            out[k.strip()] = v.strip()
    return out


@dataclass
class SP:
    sku_id: int
    model: str
    ten: str
    loai: str
    series: str
    cuc: str
    a: float
    ka: float
    ma: float
    cong: str
    dien: str
    v: float
    khung: float
    tiep: str
    ton_mb: float
    ton_mn: float
    ton: float
    gia: float
    gia_dl: float
    s: dict


class DanhMuc:
    def __init__(self, ds):
        self.ds = ds
        self._id = {p.sku_id: p for p in ds}

    @classmethod
    def tu_db(cls, conn):
        rows = conn.execute(
            "SELECT sku_id, model, product_name, category, series, specs, stock_mb, stock_mn, "
            "stock_total, list_price, price_dealer FROM main.products "
            "WHERE brand = 'Tengen' AND is_present = 1 ORDER BY sku_id").fetchall()
        ds = []
        for r in rows:
            s = thong_so(r["specs"])
            ds.append(SP(
                sku_id=r["sku_id"], model=r["model"], ten=r["product_name"] or r["model"],
                loai=r["category"] or "", series=r["series"] or "",
                cuc=s.get("Số cực", "").replace(" ", ""),
                a=so(s.get("Dòng định mức In") or s.get("Dòng định mức Ie (AC3)")),
                ka=so(s.get("Icu (400V)") or s.get("Icn") or s.get("Icu") or s.get("Inc")),
                ma=so(s.get("Dòng rò IΔn") or s.get("Dòng rò")),
                cong=s.get("Đặc tính cắt"), dien=s.get("Điện", "AC"),
                v=so(s.get("Điện áp cuộn hút") or s.get("Điện áp")),
                khung=so(s.get("Khung") or s.get("Frame")),
                tiep=s.get("Tiếp điểm phụ", "").replace(" ", ""),
                ton_mb=r["stock_mb"] or 0, ton_mn=r["stock_mn"] or 0, ton=r["stock_total"] or 0,
                gia=r["list_price"], gia_dl=r["price_dealer"], s=s))
        return cls(ds)

    def theo_id(self, sku_id):
        return self._id.get(sku_id)


class BaiHoc:
    """Bài học `da_duyet` đã dựng sẵn để tra nhanh."""

    def __init__(self):
        self.ghi_nho, self.dong_nghia, self.mac_dinh, self.giai_ma = {}, [], {}, []

    @classmethod
    def tu_ds(cls, lessons):
        bh = cls()
        for b in lessons:
            if b.get("status", "da_duyet") != "da_duyet":
                continue
            k, v = b["kind"], b["gia_tri"]
            if k == "ghi_nho":
                bh.ghi_nho[chuan(b["khoa"])] = int(v)
            elif k == "dong_nghia":
                bh.dong_nghia.append((chuan(b["khoa"]), v))
            elif k == "mac_dinh":
                bh.mac_dinh[b["khoa"]] = v
            elif k == "giai_ma":
                try:
                    bh.giai_ma.append((re.compile(b["khoa"], re.I), v))
                except re.error:
                    continue
        bh.dong_nghia.sort(key=lambda x: -len(x[0]))       # cụm dài thắng: "ĐIỀU KHIỂN TỤ BÙ" > "TỤ BÙ"
        return bh


#: Kiểu giá trị hợp lệ của từng thông số trong bài học (`mac_dinh`, `giai_ma`).
_KIEU_TS = {"a": "so", "ka": "so", "ma": "so", "v": "so", "kvar": "so", "khung": "so", "ty_so": "so",
            "cap": "so", "vi_tri": "so", "cuc": "chu", "tiep": "chu", "cong": "chu", "loai": "chu",
            "khung_hang": "ds_so"}


def gia_tri_hop_le(ts, v):
    """Giá trị `v` dùng được cho thông số `ts` không — bài học sai kiểu bị loại từ lúc đề xuất."""
    k = _KIEU_TS.get(ts)
    la_so = lambda x: isinstance(x, (int, float)) and not isinstance(x, bool) and x > 0   # noqa: E731
    if k == "so":
        return la_so(v)
    if k == "chu":
        return isinstance(v, str) and v.strip() != ""
    if k == "ds_so":
        vs = v if isinstance(v, list) else [v]
        return bool(vs) and all(la_so(x) for x in vs)
    return False


def _giai(v, m):
    """Giá trị bài `giai_ma`: "$1" = nhóm bắt 1 (số → int); khung_hang luôn là list.
    "$x", "$9" khi regex không có nhóm đó → bỏ qua thông số, không ném."""
    out = {}
    for k, x in (v or {}).items():
        if isinstance(x, str) and x.startswith("$"):
            n = int(x[1:]) if x[1:].isdigit() else 0
            g = m.group(n) if 1 <= n <= m.re.groups else None
            x = int(g) if g and g.isdigit() else g
            if x is None:
                continue
        if k == "khung_hang" and x is not None and not isinstance(x, list):
            x = [x]
        out[k] = x
    return out


def tach(ten, ma, bh):
    """Thông số của một dòng BOM. Lấy từ cột tên trước, thiếu mới lấy từ mã gốc."""
    d, t = chuan(ten), chuan(f"{ten} {ma}")
    r = {}
    for cum, loai in bh.dong_nghia:
        if re.search(rf"(?<!\w){re.escape(cum)}(?!\w)", t):
            r["loai"] = loai
            break
    for rx, v in bh.giai_ma:
        m = rx.search(chuan(ma)[:60])
        if m:
            for k, x in _giai(v, m).items():
                if k == "loai" and "loai" in r:
                    continue
                r.setdefault(k, x)
    m = (re.search(r"\b([1-4])P(\s*\+\s*N)?\b", d) or re.search(r"\b([1-4])P(\s*\+\s*N)?\b", t)
         or re.search(r"\b([1-4])\s*(?:CỰC|PHA|POLES?)\b()", d)
         or re.search(r"\b([1-4])\s*(?:CỰC|PHA|POLES?)\b()", t))
    if m:
        r["cuc"] = m.group(1) + "P" + ("+N" if m.group(2) else "")
    for src in (d, t):
        x = re.search(r"(\d+(?:[.,]\d+)?)\s*KA\b", src)
        if x:
            r["ka"] = so(x.group(1))
            break
    x = re.search(r"(?<![\dK.,/])(\d+(?:[.,]\d+)?)\s*A\b", d) or re.search(r"\b[BCD](\d+)A?\b", t)
    if x:
        r["a"] = so(x.group(1))
    x = (re.search(r"(?:ĐẶC TÍNH|ĐƯỜNG CONG|CURVE|TYPE)\s*([BCD])\b", t)
         or re.search(r"\b([BCD])\d+", t))
    if x:
        r["cong"] = x.group(1)
    x = re.search(r"(\d+)\s*MA\b", t)
    if x:
        r["ma"] = so(x.group(1))
    x = re.search(r"(\d+)\s*V(AC|DC)?\b", t)
    if x:
        r["v"] = so(x.group(1))
    x = re.search(r"(\d)\s*NO\s*\+\s*(\d)\s*NC", t) or re.search(r"\b(\d)\s*(NO|NC)\b", t)
    if x:
        r["tiep"] = (f"{x.group(1)}NO+{x.group(2)}NC" if x.group(2).isdigit()
                     else f"{x.group(1)}{x.group(2)}")
    for k, rx, f in (("ty_so", r"(\d+)\s*/\s*5\s*A?\b", int), ("kvar", r"(\d+(?:[.,]\d+)?)\s*KVAR", so),
                     ("cap", r"(\d+)\s*CẤP", int), ("vi_tri", r"(\d+)\s*VỊ TRÍ", int)):
        x = re.search(rx, t)
        if x:
            r[k] = f(x.group(1))
    if r.get("loai") == "RCBO/RCCB":                 # "chống giật": có dòng cắt mới là RCBO
        r["loai"] = "RCBO" if "ka" in r else "RCCB"
    r["_t"] = t
    r["_gia_dinh"] = []
    r["_md"] = set()
    for khoa, v in bh.mac_dinh.items():
        loai, _, ts = khoa.partition(".")
        if r.get("loai") == loai and ts and ts not in r:
            r[ts] = v
            r["_md"].add(ts)
            r["_gia_dinh"].append(f"{_TEN_TS.get(ts, ts)} không ghi → {v if ts != 'v' else f'AC{v:g}V'}"
                                  if isinstance(v, (int, float)) else f"{_TEN_TS.get(ts, ts)} không ghi → {v}")
    return r


@dataclass
class KetQua:
    stt: int
    sku_id: int = None
    trang_thai: str = ""
    muc: str = "khong"
    ghi_chu: list = field(default_factory=list)
    phuong_an: list = field(default_factory=list)
    nguon: str = "script"
    ly_do: str = ""


def _dai(p):
    m = re.match(r"([\d.]+)\s*-\s*([\d.]+)", p.s.get("Dải chỉnh", ""))
    return (float(m.group(1)), float(m.group(2))) if m else None


def _dong_cat(r, dm, sl):
    """→ (trạng thái, ứng viên đã xếp, ghi chú, có giả định?)"""
    loai, ghi, gd = r["loai"], [], False
    ung = [p for p in dm.ds if p.loai == loai and p.dien != "DC"]
    if r.get("cuc"):
        ung = [p for p in ung if p.cuc == r["cuc"]]
    du_ka = lambda p: not r.get("ka") or (p.ka and p.ka >= r["ka"])   # noqa: E731
    if loai == "Contactor":
        if r.get("a"):
            ung = [p for p in ung if p.a and p.a >= r["a"]]
        if r.get("v"):
            ung = [p for p in ung if not p.v or p.v == r["v"]]
        if r.get("tiep"):
            co = [p for p in ung if p.tiep == r["tiep"]]
            if ung and not co:
                ghi.append(f"không có tiếp điểm phụ {r['tiep']} → lấy loại khác")
                gd = True
            ung = co or ung
    elif r.get("a"):
        dung = [p for p in ung if p.a == r["a"]]
        if loai in ("MCCB", "ELCB"):
            # kA xét ngay: có In đúng nhưng kA thấp thì vẫn phải sang phương án sau.
            ung, dung = [p for p in ung if du_ka(p)], [p for p in dung if du_ka(p)]
            if not dung:
                dai = [p for p in ung if _dai(p) and _dai(p)[0] <= r["a"] <= _dai(p)[1]]
                if dai:
                    dai.sort(key=lambda p: (p.ka or 0, p.ton < sl, p.gia or _VO_CUC))
                    kat = f" ≥ {r['ka']:g}kA" if r.get("ka") else ""
                    return (f"Chỉnh dòng {r['a']:g}A", dai,
                            [f"không có MCCB {r['a']:g}A cố định{kat} → MCCB chỉnh dòng, đặt {r['a']:g}A"], True)
                lon = sorted({p.a for p in ung if p.a and p.a > r["a"]})
                if lon:
                    dung = [p for p in ung if p.a == lon[0]]
                    ghi.append(f"không có {r['a']:g}A → lấy {lon[0]:g}A")
                    gd = True
        ung = dung
    if r.get("ma"):
        ung = [p for p in ung if p.ma == r["ma"]]
    if r.get("cong") and loai in ("MCB", "RCBO"):
        ung = [p for p in ung if not p.cong or p.cong == r["cong"]]
    ung = [p for p in ung if du_ka(p)]
    if not ung:
        return "Không có mã", [], ghi, gd
    key = lambda p: ((p.a or 0) if loai == "Contactor" else 0,           # noqa: E731
                     (p.ka or 0) if r.get("ka") else 0, p.ton < sl, p.gia or _VO_CUC)
    ung.sort(key=key)
    b = ung[0]
    nang = (r.get("ka") and b.ka and b.ka > r["ka"]) or (loai == "Contactor" and r.get("a") and b.a > r["a"])
    if len(ung) > 1 and key(ung[1]) == key(b):
        ghi.append(f"nhiều mã ngang nhau: {b.model} / {ung[1].model}")
        gd = True
    if gd and ghi and ghi[0].startswith("không có "):
        return "Gần nhất – cần kiểm", ung, ghi, True
    return ("Khớp – nâng cấp" if nang else "Khớp"), ung, ghi, gd or bool(nang)


def _cuon_cat(r, dm, sl, tren):
    """Cuộn cắt lắp cho MCCB ở dòng ngay phía trên → khung của mã Tengen đã chọn
    cho dòng đó. Không có MCCB phía trên thì lấy khung giải mã từ mã hãng."""
    ghi = []
    kh_hang = r.get("khung_hang") or []
    if tren:
        khung = [tren["khung"]]
        if kh_hang and tren.get("khung_hang") and not set(tren["khung_hang"]) & set(kh_hang):
            ghi.append(f"mã {r['_ma_goc']} là khung {'/'.join(f'{k:g}' for k in kh_hang)} theo catalogue Chint, "
                       f"nhưng dòng trên là MCCB khung {'/'.join(f'{k:g}' for k in tren['khung_hang'])} → theo dòng trên")
    elif kh_hang:
        khung = kh_hang
        ghi.append("không có MCCB phía trên → khung theo mã hãng")
    else:
        return "Cần chọn tay", [], ["không biết cuộn cắt lắp cho MCCB nào"]
    v = r.get("v")
    cuon = [p for p in dm.ds if "shunt" in p.s.get("Loại", "").lower() and p.khung
            and "DC" not in p.s.get("Điện áp", "") and (not v or p.v == v)]
    chon = []
    for k in khung:   # khung đúng bằng, không có thì khung nhỏ nhất lớn hơn
        hop = [p for p in cuon if p.khung == k] or \
            sorted([p for p in cuon if p.khung > k], key=lambda p: p.khung)[:2]
        hop.sort(key=lambda p: (p.ton < sl, "trái" not in p.s.get("Vị trí lắp", ""), p.gia or _VO_CUC))
        if hop:
            chon.append(hop[0])
    if not chon:
        return "Không có mã", [], ghi
    return ("Khớp – cần kiểm" if len(chon) == 1 else f"Cần chọn ({len(chon)} khung)"), chon, ghi


def _xep(ds, sl):
    return sorted(ds, key=lambda p: (p.ton < sl, p.gia or _VO_CUC))


def _phu(r, dm, sl):
    """Thiết bị phụ trong tủ: lọc theo một hai thông số chính, còn lại xếp tồn → giá.
    Ghi chú = giả định (khung BOM gửi Claude những dòng có ghi chú)."""
    loai, ghi, t = r["loai"], [], r.get("_t", "")
    ten = lambda p: p.ten.lower()                                         # noqa: E731
    if loai == "Công tơ":
        return "Không có mã", [], ["danh mục không có công tơ"]
    if loai == "CT":
        ds = [p for p in dm.ds if p.loai == "CT" and p.s.get("Tỷ số", "").startswith(f"{r.get('ty_so')}/5")]
        ghi.append("cỡ lỗ CT không ghi → chọn theo tồn/giá; kiểm cỡ thanh cái/cáp")
    elif loai == "Capacitor":
        ds = [p for p in dm.ds if p.loai == "Capacitor" and so(p.s.get("Dung lượng")) == r.get("kvar")
              and (not r.get("v") or so(p.s.get("Điện áp")) == r["v"])]
    elif loai == "Controller":
        ds = [p for p in dm.ds if p.loai == "Controller" and so(p.s.get("Số cấp")) == r.get("cap")]
        ds = sorted(ds, key=lambda p: ("380" not in p.s.get("Điện áp", ""), p.ton < sl, p.gia or _VO_CUC))
        return ("Khớp" if ds else "Không có mã"), ds, ghi
    elif loai == "Indicator":
        ds = [p for p in dm.ds if p.loai == "Indicator" and p.s.get("Điện áp", "").startswith("220VAC")]
        mau = [m for m in ("đỏ", "vàng", "xanh lá", "xanh dương", "trắng") if m.upper() in t]
        if mau:
            ds = [p for p in ds if p.s.get("Màu") in mau]
        elif re.search(r"\bPHA\b", t):   # đèn báo pha: mỗi pha một màu
            ds = [_xep([p for p in ds if p.s.get("Màu") == m], sl)[0] for m in ("đỏ", "vàng", "xanh dương")
                  if any(p.s.get("Màu") == m for p in ds)]
            return "Cần kiểm (bộ 3 màu)", ds, ["đèn báo pha = 3 đèn đỏ/vàng/xanh → SL ×3"]
        else:
            ghi.append("màu không ghi → chọn theo tồn/giá")
    elif loai == "SPD":
        ds = [p for p in dm.ds if p.loai == "SPD" and "VDC" not in p.s.get("Uc", "")
              and (not r.get("cuc") or p.cuc == r["cuc"])]
        if r.get("ka"):
            ds = [p for p in ds if (so(p.s.get("Imax")) or 0) >= r["ka"]]
        else:
            ghi.append("Imax không ghi → nhỏ nhất")
        ds.sort(key=lambda p: (so(p.s.get("Imax")) or 0, p.ton < sl, p.gia or _VO_CUC))
        return ("Khớp – cần kiểm" if ds else "Không có mã"), ds, ghi
    elif loai in ("Ampe kế", "Vôn kế"):
        ds = [p for p in dm.ds if loai.lower() in ten(p)]
        ghi.append("thang đo không có trong danh mục → kiểm khi đặt hàng")
    elif loai == "Chuyển mạch vôn":
        ds = [p for p in dm.ds if "chuyển mạch vôn" in ten(p)]
        so_do = {7: "YH3/3", 4: "YH2/2"}.get(r.get("vi_tri"))   # 7 vị trí: 0 + 3 dây–dây + 3 pha–trung tính
        if so_do:
            ds = [p for p in ds if so_do in p.model]
        ghi.append(f"{r.get('vi_tri')} vị trí → sơ đồ {so_do}" if so_do else "số vị trí không rõ")
    else:
        return "Không có mã", [], [f"chưa có luật cho loại {loai}"]
    ds = _xep(ds, sl)
    return (("Khớp – cần kiểm" if ghi else "Khớp") if ds else "Không có mã"), ds, ghi


def _lech(r, p):
    """Thông số dòng BOM ghi (không tính giá trị mặc định) mà mã `p` không đáp ứng."""
    md, out = r.get("_md", set()), []
    if r.get("a") and "a" not in md and p.a and p.a != r["a"]:
        dai = _dai(p)
        if not (dai and dai[0] <= r["a"] <= dai[1]):
            out.append(f"{r['a']:g}A")
    if r.get("cuc") and "cuc" not in md and p.cuc and p.cuc != r["cuc"]:
        out.append(r["cuc"])
    if r.get("ka") and "ka" not in md and p.ka and p.ka < r["ka"]:
        out.append(f"{r['ka']:g}kA")
    return out


def _khop_dong(d, dm, bh, tren):
    """→ (KetQua, MCCB dòng trên mới)."""
    if d.nhom and not doc.dau_nhom(d.ten) and tach(d.ten, d.ma, bh).get("loai"):
        d.nhom = False          # viết hoa, không SL nhưng là thiết bị ("ĐÈN BÁO PHA")
    if d.nhom:
        return KetQua(stt=d.stt, trang_thai="Nhóm", muc="chac"), tren
    r = tach(d.ten, d.ma, bh)
    r["_ma_goc"] = d.ma
    nho = bh.ghi_nho.get(chuan(d.ma) if d.ma else chuan(d.ten))
    p_nho = dm.theo_id(nho) if nho else None
    if p_nho:
        # Bài nhớ theo MÃ gốc không biết dòng định mức ghi ở cột tên: lệch thì để kiểm.
        lech = _lech(r, p_nho) if d.ma else []
        ghi = ["theo bài học ghi nhớ"]
        if lech:
            ghi.append(f"bài học ghi nhớ theo mã gốc trỏ {p_nho.model}, nhưng dòng ghi {', '.join(lech)}")
        k = KetQua(stt=d.stt, sku_id=nho, trang_thai="Khớp – bài học", muc="kiem" if lech else "chac",
                   ghi_chu=ghi, nguon="bai_hoc")
        if r.get("loai") == "MCCB":
            tren = {"khung": p_nho.khung, "khung_hang": r.get("khung_hang")}
        return k, tren
    loai, sl = r.get("loai"), d.sl
    if loai is None:
        return KetQua(stt=d.stt, trang_thai="Không nhận ra loại", muc="khong"), tren
    if loai == "Shunt trip":
        tt, ung, ghi = _cuon_cat(r, dm, sl, tren)
        gd = True
    elif loai in PHU:
        tt, ung, ghi = _phu(r, dm, sl)
        gd = bool(ghi)
    elif loai in DONG_CAT:
        tt, ung, ghi, gd = _dong_cat(r, dm, sl)
        if loai != "Contactor":
            # Thiếu số cực / dòng định mức là chọn theo giá — không bao giờ "chắc".
            for ts, ten_ts in (("cuc", "số cực"), ("a", "dòng định mức")):
                if not r.get(ts):
                    ghi.append(f"{ten_ts} không ghi")
                    gd = True
    else:
        tt, ung, ghi, gd = "Không có mã", [], [f"chưa có luật cho loại {loai}"], True
    ghi = r["_gia_dinh"] + ghi
    gd = gd or bool(r["_gia_dinh"])
    b = ung[0] if ung else None
    if loai == "MCCB":
        tren = {"khung": b.khung, "khung_hang": r.get("khung_hang")} if b else None
    muc = "khong" if b is None else ("kiem" if gd else "chac")
    return KetQua(stt=d.stt, sku_id=b.sku_id if b else None, trang_thai=tt, muc=muc,
                  ghi_chu=ghi, phuong_an=[p.sku_id for p in ung[1:3]]), tren


def khop_bom(dong, dm, bh):
    """Khớp cả BOM theo thứ tự (cuộn cắt cần biết MCCB ở dòng trên). Một dòng lỗi
    (bài học hỏng đã lỡ duyệt) chỉ làm hỏng dòng đó, không làm hỏng cả lần chạy."""
    kq, tren = [], None
    for d in dong:
        try:
            k, tren = _khop_dong(d, dm, bh, tren)
        except Exception as exc:                              # noqa: BLE001
            k = KetQua(stt=d.stt, trang_thai="Lỗi khi khớp", muc="khong",
                       ghi_chu=[f"lỗi khi khớp: {type(exc).__name__}: {exc} — kiểm bài học đã duyệt"])
        kq.append(k)
    return kq


def mo_ta_bai_hoc(b):
    """Một dòng chữ cho bài học (giao diện/ghi chú)."""
    return f"{b['kind']}: {b['khoa']} → {json.dumps(b['gia_tri'], ensure_ascii=False)}"
