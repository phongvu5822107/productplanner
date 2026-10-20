"""Tách danh sách dán, khớp mã với Master, gộp dòng trùng, tính đèn Đủ / Thiếu.

Chỉ đọc DB. Số liệu lấy từ `products` (clone từ Master): tồn `stock_total`,
hàng đang về `incoming_qty`, KD giữ `reserved_qty`, bán `so_m01..so_m12`.
Xem spec docs/superpowers/specs/2026-10-20-dat-hang-design.md.
"""
import math
import re
from difflib import SequenceMatcher

from .. import db as D
from ..bom.doc import _so_luong

#: Số lượng đứng riêng: 1475 · 1,478 · 1.478 · 12.5
_SO = re.compile(r"^\d[\d.,]*$")


def _sl(text):
    s = (text or "").strip()
    return _so_luong(s) if _SO.match(s) else None


def tach_dong(text):
    """Danh sách dán → ([{"stt", "ma", "sl"}], [lỗi]).

    Mỗi dòng một mã. Có tab (bảng Model · SL của khung gửi "model\tsl", hoặc
    copy cột từ Excel): ô ĐẦU là mã — trống là thiếu mã, không lấy ô sau thế
    vào (số SL sẽ thành mã) — ô cuối có số là SL. Không tab: chữ cuối dòng phải
    là số và là SL. Dòng trống bỏ qua, không tính số thứ tự; dòng thiếu mã,
    thiếu SL hoặc SL ≤ 0 bị bỏ kèm lỗi "Dòng n: …".
    """
    dong, loi, n = [], [], 0
    for tho in (text or "").splitlines():
        if not tho.strip():
            continue
        n += 1
        if "\t" in tho:
            o = [x.strip() for x in tho.split("\t")]
            ma = o[0]
            sl = next((_sl(x) for x in reversed(o[1:]) if _sl(x) is not None), None)
        else:
            phan = tho.strip().rsplit(None, 1)
            ma, sl = (phan[0], _sl(phan[1])) if len(phan) == 2 else (phan[0], None)
        if not ma:
            loi.append(f"Dòng {n}: thiếu mã — \"{tho.strip()[:60]}\"")
            continue
        if sl is None:
            loi.append(f"Dòng {n}: thiếu số lượng hợp lệ (> 0) — \"{tho.strip()[:60]}\"")
            continue
        dong.append({"stt": n, "ma": re.sub(r"\s+", " ", ma).strip(), "sl": sl})
    return dong, loi


def thang_ban(ngay):
    """Ba tháng trọn trước tháng của `ngay`, mới nhất trước: 20/10 → [9, 8, 7]."""
    return [(ngay.month - i - 1) % 12 + 1 for i in range(1, 4)]


def thang_plan_mac_dinh(ngay):
    return ngay.month % 12 + 1


def _tien_to(norm):
    return norm.split("-", 1)[0]


def goi_y(conn, ma, n=5):
    """Tối đa n mã Master đang có, gần `ma` nhất: cùng tiền tố series rồi độ giống."""
    norm = D.normalize_model(ma)
    if not norm:
        return []
    rows = conn.execute(
        "SELECT sku_id, model, model_norm FROM products WHERE is_present = 1 "
        "AND model_norm LIKE ? || '%'", (_tien_to(norm),)).fetchall()
    if not rows:
        rows = conn.execute(
            "SELECT sku_id, model, model_norm FROM products WHERE is_present = 1").fetchall()
    cham = sorted(((SequenceMatcher(None, norm, r["model_norm"]).ratio(), r) for r in rows),
                  key=lambda x: -x[0])
    return [{"sku_id": r["sku_id"], "model": r["model"]} for s, r in cham[:n] if s >= 0.5]


def _so(v):
    return v if isinstance(v, (int, float)) else 0


def review(conn, dong, ngay, thang_plan, chon=None):
    """Review danh sách (kết quả `tach_dong`). `chon` = {stt nhập: sku_id} người
    dùng chọn cho dòng chưa khớp. Trả dict theo Interfaces của plan (Task 2)."""
    chon = {int(k): int(v) for k, v in (chon or {}).items()}
    thang = thang_ban(ngay)
    nhom, thu_tu = {}, []
    for d in dong:
        p = None
        if d["stt"] in chon:
            p = conn.execute("SELECT * FROM products WHERE sku_id = ? AND is_present = 1",
                             (chon[d["stt"]],)).fetchone()
        norm = D.normalize_model(d["ma"])
        if p is None:
            p = conn.execute("SELECT * FROM products WHERE model_norm = ?", (norm,)).fetchone()
        roi = p is not None and not p["is_present"]
        khoa = f"sku:{p['sku_id']}" if p is not None and not roi else f"moi:{norm}"
        if khoa not in nhom:
            nhom[khoa] = {"khoa": khoa, "p": None if roi else p, "roi_master": roi,
                          "ma_nhap": [], "stt_nhap": [], "plan": 0}
            thu_tu.append(khoa)
        g = nhom[khoa]
        if d["ma"] not in g["ma_nhap"]:
            g["ma_nhap"].append(d["ma"])
        g["stt_nhap"].append(d["stt"])
        g["plan"] += d["sl"]

    ra, dem = [], {"du": 0, "thieu": 0, "moi": 0, "gop": len(dong) - len(thu_tu)}
    for i, khoa in enumerate(thu_tu, start=1):
        g, p = nhom[khoa], nhom[khoa]["p"]
        x = {"khoa": khoa, "stt": i, "ma_nhap": " / ".join(g["ma_nhap"]),
             "stt_nhap": g["stt_nhap"], "plan": g["plan"], "gop": len(g["stt_nhap"]),
             "roi_master": g["roi_master"], "goi_y": []}
        if p is None:
            x.update(sku_id=None, model=None, hang=None, ton=0, dang_ve=0, giu=0, kha_dung=0,
                     ban=[None] * 3, bq3=0, den="moi", plan_cao=False, sl_dat=g["plan"],
                     goi_y=goi_y(conn, g["ma_nhap"][0]))
        else:
            ban = [p[f"so_m{m:02d}"] for m in thang]
            co = [v for v in ban if isinstance(v, (int, float))]
            bq3 = math.ceil(sum(co) / len(co)) if co else 0
            ton, ve, giu = _so(p["stock_total"]), _so(p["incoming_qty"]), _so(p["reserved_qty"])
            kd = ton + ve - giu
            den = "du" if kd >= g["plan"] else "thieu"
            x.update(sku_id=p["sku_id"], model=p["model"], hang=p["brand"], ton=ton, dang_ve=ve,
                     giu=giu, kha_dung=kd, ban=ban, bq3=bq3, den=den,
                     plan_cao=bq3 > 0 and g["plan"] > 3 * bq3,
                     sl_dat=0 if den == "du" else g["plan"] - kd)
        dem[x["den"]] += 1
        ra.append(x)

    def co_so(cot):
        return conn.execute(f"SELECT 1 FROM products WHERE is_present = 1 AND {cot} IS NOT NULL "
                            "LIMIT 1").fetchone() is not None
    return {"thang_ban": thang, "thang_plan": int(thang_plan), "co_dang_ve": co_so("incoming_qty"),
            "co_giu": co_so("reserved_qty"), "dem": dem, "dong": ra}
