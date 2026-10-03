"""Chấm: gửi Claude các dòng script chưa chắc, kiểm kết quả trả về, chia lô, điểm.

Claude chỉ được đưa ra mã CÓ THẬT trong danh mục Tengen đang bán; mọi thứ khác
bị bỏ và ghi lại. Hàm gọi Claude được truyền vào (`chay_claude(prompt) -> dict`)
để test không cần Claude thật.
"""
import copy
import re
import json
from dataclasses import dataclass

from . import kho
from .khop import KetQua, gia_tri_hop_le, tach
from .ung_vien import _LOAI_DM, mo_ta, ung_vien

LO = 60


@dataclass
class KetQuaCham:
    kq: list
    them: list          # [(sau_stt, KetQua, sl)]
    bai_hoc: list       # [{kind, khoa, gia_tri, ly_do, bang_chung}]
    nhan_xet: str
    loi: list
    giu: int            # dòng script CÓ mã mà Claude giữ
    tong_cham: int      # dòng script CÓ mã đã gửi (trả lời hay không)
    lo_loi: int = 0     # số lô không chấm được


def can_cham(kq, toan_bo):
    return [k.stt for k in kq if k.trang_thai != "Nhóm" and (toan_bo or k.muc != "chac")]


def _model(dm, sku):
    p = dm.theo_id(sku) if sku else None
    return p.model if p else None


def loi_nhan(dong, kq, stt_lo, dm, bh):
    """JSON gửi Claude: BOM rút gọn (ngữ cảnh) + các dòng cần chấm kèm ứng viên."""
    theo = {d.stt: d for d in dong}
    can = []
    for k in kq:
        if k.stt not in stt_lo:
            continue
        d = theo[k.stt]
        ids = ([k.sku_id] if k.sku_id else []) + [i for i in ung_vien(tach(d.ten, d.ma, bh), dm) if i != k.sku_id]
        can.append({"stt": k.stt, "ten": d.ten, "ma_goc": d.ma, "hang": d.hang, "sl": d.sl,
                    "ma_script": _model(dm, k.sku_id), "trang_thai": k.trang_thai, "ghi_chu": k.ghi_chu,
                    "ung_vien": [mo_ta(dm.theo_id(i)) for i in ids[:20]]})
    bom = [{"stt": d.stt, "ten": d.ten, "ma_goc": d.ma,
            "ma_script": _model(dm, k.sku_id)} for d, k in zip(dong, kq)]
    return json.dumps({"bom": bom, "can_cham": can}, ensure_ascii=False)


def _bai_hoc_hop_le(b, dm):
    kind, khoa, gt = b.get("loai"), b.get("khoa"), b.get("gia_tri")
    if kind not in kho.KINDS or not isinstance(khoa, str) or not khoa.strip():
        return f"bài học sai khuôn ({kind!r})"
    if kind == "giai_ma":
        if not kho.kiem_regex(khoa) or not isinstance(gt, dict) or not gt:
            return f"bài giai_ma hỏng ({khoa!r})"
        nhom = re.compile(khoa).groups
        for k, v in gt.items():
            if isinstance(v, str) and v.startswith("$"):
                if not (v[1:].isdigit() and 1 <= int(v[1:]) <= nhom and k in ("a", "ka", "ma", "v", "khung",
                                                                             "khung_hang", "cuc", "tiep",
                                                                             "cong", "loai", "kvar")):
                    return f"bài giai_ma tham chiếu nhóm sai ({k}: {v!r})"
            elif not gia_tri_hop_le(k, v):
                return f"bài giai_ma giá trị sai kiểu ({k}: {v!r})"
    if kind == "ghi_nho" and not (isinstance(gt, int) and dm.theo_id(gt)):
        return f"bài ghi_nho trỏ mã không có ({gt!r})"
    if kind == "dong_nghia" and not isinstance(gt, str):
        return "bài dong_nghia phải là tên loại"
    if kind == "mac_dinh":
        _, _, ts = khoa.partition(".")
        if not ts:
            return f"bài mac_dinh cần khoá dạng <loại>.<thông số> ({khoa!r})"
        if not gia_tri_hop_le(ts, gt):
            return f"bài mac_dinh giá trị sai kiểu ({khoa}: {gt!r})"
    return None


def _cung_loai(loai_dong, loai_dm):
    if not loai_dong:
        return True
    return _LOAI_DM_THEM.get(loai_dong, _LOAI_DM.get(loai_dong, loai_dong)).lower() == (loai_dm or "").lower()


#: Tên loại của bộ khớp → tên nhóm trong danh mục, ngoài bảng của ung_vien.
_LOAI_DM_THEM = {"Shunt trip": "MCCB Accessory"}


def kiem_bai_hoc(b, dm):
    """None nếu bài học ({loai, khoa, gia_tri}) dùng được, ngược lại câu lý do."""
    return _bai_hoc_hop_le(b, dm)


def ap_dung(kq, tra_loi, stt_da_gui, dm, loai_dong=None):
    """`loai_dong`: {stt: loại bộ khớp đọc từ dòng BOM} — để biết Claude có đổi sang
    loại khác không cả khi script không chọn được mã nào."""
    out = copy.deepcopy(kq)
    theo = {k.stt: k for k in out}
    loi, giu, tra = [], 0, set()
    co_ma = {s for s in stt_da_gui if s in theo and theo[s].sku_id}
    for x in (tra_loi or {}).get("dong") or []:
        stt = x.get("stt")
        if stt not in stt_da_gui or stt in tra:
            loi.append(f"Claude trả dòng {stt} không có trong lô gửi")
            continue
        tra.add(stt)
        k, kl, ly = theo[stt], x.get("ket_luan"), str(x.get("ly_do") or "")
        sku = x.get("sku_id")
        if kl == "giu" or (kl == "doi" and sku == k.sku_id):
            k.ly_do = ly
            if k.sku_id:
                giu += 1
                # Giả định về thứ BOM không ghi thì Claude cũng không xác nhận được.
                if not any("không ghi" in g for g in k.ghi_chu):
                    k.muc = "chac"
        elif kl == "doi":
            sp = dm.theo_id(sku) if isinstance(sku, int) else None
            if sp is None:
                k.ghi_chu.append(f"Claude đề xuất mã không có ({sku})")
                continue
            cu = dm.theo_id(k.sku_id) if k.sku_id else None
            k.sku_id, k.nguon, k.ly_do, k.muc, k.trang_thai = sku, "claude_sua", ly, "chac", "Claude đổi"
            if (cu.loai != sp.loai) if cu else not _cung_loai((loai_dong or {}).get(stt), sp.loai):
                k.ghi_chu.append(f"Claude đổi sang loại khác ({sp.loai})")
                k.muc = "kiem"
        elif kl == "khong_co":
            if k.sku_id:
                k.phuong_an = [k.sku_id] + [i for i in k.phuong_an if i != k.sku_id]
            k.sku_id, k.trang_thai, k.muc, k.nguon, k.ly_do = None, "Không có mã", "khong", "claude_sua", ly
        else:
            loi.append(f"Kết luận lạ ở dòng {stt}: {kl!r}")
    for stt in stt_da_gui - tra:
        theo[stt].ghi_chu.append("Claude không chấm")
    them = []
    for x in (tra_loi or {}).get("them") or []:
        sau, sku, sl = x.get("sau_stt"), x.get("sku_id"), x.get("sl")
        if sau not in theo:
            loi.append(f"Claude thêm dòng sau stt {sau} không có")
        elif not (isinstance(sku, int) and dm.theo_id(sku)):
            loi.append(f"Claude thêm mã không có ({sku})")
        elif not isinstance(sl, (int, float)) or sl <= 0:
            loi.append(f"Claude thêm dòng SL {sl!r}")
        else:
            ly = str(x.get("ly_do") or "")
            them.append((sau, KetQua(stt=sau, sku_id=sku, trang_thai="Claude thêm", muc="chac",
                                     ghi_chu=[ly] if ly else [], nguon="claude_them", ly_do=ly), sl))
    bai = []
    for b in (tra_loi or {}).get("bai_hoc") or []:
        sai = _bai_hoc_hop_le(b, dm)
        if sai:
            loi.append(sai)
            continue
        bai.append({"kind": b["loai"], "khoa": b["khoa"].strip(), "gia_tri": b["gia_tri"],
                    "ly_do": str(b.get("ly_do") or ""),
                    "bang_chung": [s for s in b.get("bang_chung") or [] if isinstance(s, int)]})
    return KetQuaCham(out, them, bai, str((tra_loi or {}).get("nhan_xet") or ""), loi, giu, len(co_ma))


def cham(dong, kq, dm, bh, *, toan_bo, chay_claude):
    """Chia lô LO dòng, gọi tuần tự, gộp. Lô lỗi: dòng giữ nguyên, ghi vào `loi`.
    Lỗi có `ma == "huy"` (người dùng bấm Huỷ) thì ném tiếp, không nuốt."""
    stts = can_cham(kq, toan_bo)
    cur = copy.deepcopy(kq)
    them, bai, nx, loi, giu, tong, lo_loi = [], [], [], [], 0, 0, 0
    loai_dong = {}
    for d in dong:
        try:
            loai_dong[d.stt] = tach(d.ten, d.ma, bh).get("loai")
        except Exception:                     # noqa: BLE001 — bài học hỏng: không biết loại
            loai_dong[d.stt] = None
    for i in range(0, len(stts), LO):
        lo = stts[i:i + LO]
        try:
            tra = chay_claude(loi_nhan(dong, cur, lo, dm, bh))
        except Exception as exc:              # noqa: BLE001
            if getattr(exc, "ma", None) == "huy":
                raise
            loi.append(f"Lô {i // LO + 1} ({len(lo)} dòng) không chấm được: {exc}")
            lo_loi += 1
            continue
        kc = ap_dung(cur, tra, set(lo), dm, loai_dong)
        cur = kc.kq
        them += kc.them
        bai += kc.bai_hoc
        loi += kc.loi
        giu += kc.giu
        tong += kc.tong_cham
        if kc.nhan_xet:
            nx.append(kc.nhan_xet)
    return KetQuaCham(cur, them, bai, "\n".join(nx), loi, giu, tong, lo_loi)


def diem(kc):
    """% dòng script có mã mà Claude giữ nguyên. Có lô lỗi → không có điểm (thiếu dữ liệu)."""
    if kc.lo_loi or not kc.tong_cham:
        return None
    return round(kc.giu / kc.tong_cham * 100)
