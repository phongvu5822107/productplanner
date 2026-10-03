"""Điều phối một lần bốc BOM chạy nền: đọc → khớp → chấm → ghi (spec *Luồng một lần chạy*).

Một lúc chỉ một lần chạy. Luồng nền dùng kết nối SQLite riêng
(`kho.ket_noi_rieng`) — không đụng `server._CONN`/`_LOCK`, nên tra cứu và
khung khác không bị treo trong lúc Claude chấm vài phút.
"""
import copy
import hashlib
import json
import shutil
import sys
import tempfile
import threading
import time
from datetime import date, datetime
from pathlib import Path

from . import cham as C, claude, doc, kho, khop, xuat
from .khuon import KHUON_CHAM, KHUON_DOC

ROOT = Path(__file__).resolve().parent.parent.parent
LOI_DAN = Path(__file__).resolve().parent / "loi_dan"
TOI_DA = 20 * 1024 * 1024
HET_GIO_DOC = 300
HET_GIO_CHAM = 600
_XONG = ("xong", "loi", "huy")


class DangChay(Exception):
    """Đang có một lần chạy khác."""


class _Huy(Exception):
    pass


class _Loi(Exception):
    """Lỗi đã viết sẵn thành câu cho người dùng."""


_khoa = threading.Lock()
_huy = threading.Event()
_luong = None
_tt = {"run_id": None, "buoc": "ranh", "chi_tiet": "", "ket_qua": None, "loi": None,
       "_bat_dau": None, "_ket_thuc": None}


def _dat(**kw):
    with _khoa:
        _tt.update(kw)


def trang_thai():
    with _khoa:
        d = dict(_tt)
    bd, kt = d.pop("_bat_dau"), d.pop("_ket_thuc")
    d["giay"] = round((kt or time.monotonic()) - bd, 1) if bd else 0.0
    return d


def huy():
    with _khoa:
        if _luong is None or not _luong.is_alive() or _tt["buoc"] in _XONG:
            return False
        _huy.set()
        return True


def dung_khi_thoat():
    """Thoát hẳn app: huỷ lần đang chạy (cả cây tiến trình Claude) và chờ ≤ 5 s."""
    huy()
    t = _luong
    if t is not None:
        t.join(5)


def _python():
    exe = Path(sys.executable)
    if exe.name.lower() == "pythonw.exe" and (exe.parent / "python.exe").exists():
        return str(exe.parent / "python.exe")
    return sys.executable


def bat_dau(*, db_path, bom_path, ten_file, du_lieu, chu, cham_toan_bo, model, effort, dung_claude=True):
    global _luong
    co_file, co_chu = du_lieu is not None, bool((chu or "").strip())
    if not co_file and not co_chu:
        raise ValueError("Chưa có đầu vào: chọn file hoặc dán danh sách.")
    if co_file and co_chu:
        raise ValueError("Chỉ chọn một: file hoặc chữ dán.")
    if co_file:
        if not ten_file:
            raise ValueError("Thiếu tên file")
        kind = doc.loai_dau_vao(ten_file)
        if len(du_lieu) > TOI_DA:
            raise ValueError("File quá 20 MB")
        if not du_lieu:
            raise ValueError("File rỗng")
        tho = du_lieu
    else:
        kind, tho = "text", chu.encode("utf-8")
    if not dung_claude and kind in ("image", "pdf"):
        raise ValueError("Đọc ảnh/PDF cần bật Claude.")
    if model not in claude.MODELS:
        raise ValueError(f"Model lạ: {model!r}")
    if effort not in claude.EFFORT_HOP_LE[model]:
        raise ValueError(f"Model {model} không nhận effort {effort!r}")
    vao = {"kind": kind, "ten_file": ten_file if co_file else None, "du_lieu": du_lieu, "chu": chu,
           "cham_toan_bo": bool(cham_toan_bo) and bool(dung_claude), "model": model, "effort": effort,
           "dung_claude": bool(dung_claude),
           "db_path": str(db_path), "bom_path": str(bom_path)}
    with _khoa:
        if _luong is not None and _luong.is_alive():
            raise DangChay()
        conn = kho.ket_noi_rieng(db_path, bom_path)
        try:
            run_id = kho.tao_run(conn, kind, ten_file if co_file else "Dán chữ",
                                 hashlib.sha256(tho).hexdigest(), cham_toan_bo, model, effort)
        except Exception:
            conn.close()
            raise
        _huy.clear()
        _tt.update(run_id=run_id, buoc="doc", chi_tiet="Đang đọc đầu vào", ket_qua=None, loi=None,
                   _bat_dau=time.monotonic(), _ket_thuc=None)
        _luong = threading.Thread(target=_chay, args=(conn, run_id, vao), daemon=True, name="bom")
        _luong.start()
    return run_id


def bo_lan(ids=None):
    """Trước khi xoá lần chạy `ids` (None = tất cả): đang chạy thì huỷ và chờ luồng
    dừng hẳn (≤ 10 s); kết quả đang hiện của lần bị xoá cũng quên đi."""
    t = _luong
    with _khoa:
        dinh = ids is None or _tt["run_id"] in ids
    if dinh and t is not None and t.is_alive():
        _huy.set()
        t.join(10)
    with _khoa:
        if dinh and not (t is not None and t.is_alive()):
            _tt.update(run_id=None, buoc="ranh", chi_tiet="", ket_qua=None, loi=None,
                       _bat_dau=None, _ket_thuc=None)


def _kiem_huy():
    if _huy.is_set():
        raise _Huy()


def _chay(conn, run_id, vao):
    tam = Path(tempfile.mkdtemp(prefix="pp-bom-"))
    try:
        _cac_buoc(conn, run_id, vao, tam)
    except _Huy:
        _ket_thuc(conn, run_id, "cancelled", "Đã huỷ", buoc="huy", chi_tiet="Đã huỷ")
    except claude.ClaudeLoi as exc:
        if exc.ma == "huy":
            _ket_thuc(conn, run_id, "cancelled", "Đã huỷ", buoc="huy", chi_tiet="Đã huỷ")
        else:
            _ket_thuc(conn, run_id, "failed", str(exc), buoc="loi", loi=str(exc))
    except Exception as exc:                                  # noqa: BLE001
        msg = str(exc) if isinstance(exc, _Loi) else f"{type(exc).__name__}: {exc}"
        _ket_thuc(conn, run_id, "failed", msg, buoc="loi", loi=msg)
    finally:
        conn.close()
        shutil.rmtree(tam, ignore_errors=True)


def _ket_thuc(conn, run_id, status, error, **tt):
    try:
        kho.cap_nhat_run(conn, run_id, status=status, error=error, finished_at=kho._bay_gio())
    except Exception as exc:                                  # noqa: BLE001
        print(f"Không ghi được trạng thái lần chạy BOM {run_id}: {exc}", file=sys.stderr)
    _dat(_ket_thuc=time.monotonic(), **tt)


def _goi_claude(vao, tam, prompt, khuon, loi_dan, timeout, chi_phi):
    mcp = [_python(), "-m", "app.bom.mcp_tra", "--db", vao["db_path"], "--bom-db", vao["bom_path"]]
    r = claude.chay(prompt, thu_muc=tam, khuon=khuon, loi_dan=LOI_DAN / loi_dan, mcp_cmd=mcp,
                    model=vao["model"], effort=vao["effort"], timeout=timeout, huy=_huy,
                    mcp_env={"PYTHONPATH": str(ROOT)})
    chi_phi.append(r.get("cost_usd") or 0)
    return r["ket_qua"]


def _doc(vao, tam, chi_phi):
    """→ (dòng, {stt: [cảnh báo đọc]})."""
    kind = vao["kind"]
    if kind == "text":
        return doc.doc_chu(vao["chu"]), {}
    ten = "vao" + Path(vao["ten_file"]).suffix.lower()
    if kind in ("excel", "csv"):
        f = tam / ten
        f.write_bytes(vao["du_lieu"])
        try:
            return doc.doc_bang(f), {}
        except Exception as exc:                              # noqa: BLE001
            raise _Loi(f"Không đọc được file {vao['ten_file']}: {exc}") from exc
    kt = claude.kiem_tra()
    if kt["trang_thai"] != "san_sang":
        raise _Loi(f"Đọc ảnh/PDF cần Claude Code — {kt['chi_tiet']}")
    _kiem_huy()
    _dat(chi_tiet="Claude đang đọc " + ("PDF" if kind == "pdf" else "ảnh"))
    # File nằm ngay trong thư mục làm việc của Claude (lời dặn doc.md nói vậy).
    (tam / "doc" / ten).write_bytes(vao["du_lieu"])
    tra = _goi_claude(vao, tam / "doc", json.dumps({"file": ten}), KHUON_DOC, "doc.md",
                      HET_GIO_DOC, chi_phi)
    canh = {}
    for c in tra.get("canh_bao") or []:
        if isinstance(c, dict) and isinstance(c.get("stt"), int):
            canh.setdefault(c["stt"], []).append(str(c.get("noi_dung") or ""))
    return doc.tu_json(tra.get("dong")), canh


def _cac_buoc(conn, run_id, vao, tam):
    chi_phi, bat_dau = [], time.monotonic()
    (tam / "doc").mkdir()
    dong, canh = _doc(vao, tam, chi_phi)
    if not any(not d.nhom for d in dong):
        raise _Loi("Không đọc được BOM trong file — không thấy dòng thiết bị nào.")

    _kiem_huy()
    _dat(buoc="khop", chi_tiet=f"Khớp {len(dong)} dòng")
    dm = khop.DanhMuc.tu_db(conn)
    bh = khop.BaiHoc.tu_ds(kho.danh_sach(conn, "da_duyet"))
    kq_script = khop.khop_bom(dong, dm, bh)
    for d, k in zip(dong, kq_script):
        if d.nhom:
            continue
        if not d.co_sl:
            k.ghi_chu.append("BOM không ghi SL → 1")
        k.ghi_chu += [f"Đọc: {c}" for c in canh.get(d.stt, [])]

    kq, them, nhan_xet, loi_cham, diem = copy.deepcopy(kq_script), [], "", [], None
    gui = C.can_cham(kq_script, vao["cham_toan_bo"]) if vao["dung_claude"] else []
    if not vao["dung_claude"]:
        cs = "khong_dung"
    elif not gui:
        cs = "bo_qua"
    else:
        _kiem_huy()
        kt = claude.kiem_tra()
        if kt["trang_thai"] != "san_sang":
            cs = "khong_co_claude"
        else:
            _dat(buoc="cham", chi_tiet=f"Claude chấm {len(gui)} dòng")
            (tam / "cham").mkdir()
            kc = C.cham(dong, kq_script, dm, bh, toan_bo=vao["cham_toan_bo"],
                        chay_claude=lambda p: _goi_claude(vao, tam / "cham", p, KHUON_CHAM, "cham.md",
                                                          HET_GIO_CHAM, chi_phi))
            kq, them, nhan_xet, loi_cham = kc.kq, kc.them, kc.nhan_xet, kc.loi
            hong = [x for x in kc.loi if x.startswith("Lô ")]
            so_lo = -(-len(gui) // C.LO)
            cs = f"loi: {hong[0]}" if len(hong) == so_lo else "da_cham"
            if vao["cham_toan_bo"] and cs == "da_cham":
                diem = C.diem(kc)
            for b in kc.bai_hoc:
                kho.de_xuat(conn, b["kind"], b["khoa"], b["gia_tri"], b["ly_do"],
                            [{"run_id": run_id, "stt": s} for s in b["bang_chung"]])

    _kiem_huy()
    _dat(buoc="ghi", chi_tiet="Ghi Excel")
    thiet_bi = [(d, k) for d, k in zip(dong, kq_script) if not d.nhom]
    so = {"n_dong": len(thiet_bi), "n_chac": sum(k.muc == "chac" for _, k in thiet_bi),
          "n_gui": len(gui), "n_sua": sum(k.nguon == "claude_sua" for k in kq), "n_them": len(them)}
    cost = round(sum(chi_phi), 4) if chi_phi else None
    tom_tat = {
        "Lần chạy": f"#{run_id}",
        "Đầu vào": vao["ten_file"] or "Dán chữ",
        "Thời điểm": datetime.now().strftime("%d/%m/%Y %H:%M"),
        "Thời gian chạy": f"{time.monotonic() - bat_dau:.0f} giây",
        "Model + effort": f"{vao['model']} / {vao['effort']}" if vao["dung_claude"] else "Không dùng Claude",
        "Trạng thái Claude": cs,
        "Chấm toàn bộ": "Có" if vao["cham_toan_bo"] else "Không",
        "Số dòng": so["n_dong"], "Script tự chắc": so["n_chac"], "Gửi Claude": so["n_gui"],
        "Claude sửa": so["n_sua"], "Claude thêm": so["n_them"],
        "Điểm": diem if diem is not None else "—",
        "Nhận xét của Claude": nhan_xet or "—",
        "Chi phí ước tính": f"{cost} USD" if cost else "—",
    }
    if loi_cham:
        tom_tat["Lỗi khi chấm"] = "\n".join(loi_cham)
    out = xuat.ghi(dong, kq, them, kq_script, dm, tom_tat, vao["ten_file"], date.today())

    script = {k.stt: k for k in kq_script}
    hang = []
    for d, k in zip(dong, kq):
        s = script[d.stt]
        hang.append({"stt": d.stt, "ten": d.ten, "ma_goc": d.ma, "hang_goc": d.hang, "dvt": d.dvt,
                     "sl": d.sl, "script_sku": s.sku_id, "script_status": s.trang_thai, "muc": k.muc,
                     "ghi_chu": "; ".join(k.ghi_chu), "final_sku": k.sku_id, "nguon": k.nguon,
                     "ly_do": k.ly_do})
    dem = {}
    for sau, k, sl in them:
        dem[sau] = dem.get(sau, 0) + 1
        hang.append({"stt": f"{sau}{chr(96 + dem[sau])}", "sl": sl, "muc": k.muc, "final_sku": k.sku_id,
                     "nguon": k.nguon, "ly_do": k.ly_do, "ghi_chu": "; ".join(k.ghi_chu),
                     "them_sau_stt": sau})
    kho.luu_dong(conn, run_id, hang)
    kho.cap_nhat_run(conn, run_id, status="done", finished_at=kho._bay_gio(), claude_status=cs,
                     diem=diem, nhan_xet=nhan_xet, out_file=out, cost_usd=cost, **so)
    _dat(buoc="xong", chi_tiet="Xong", _ket_thuc=time.monotonic(),
         ket_qua={"out_file": out, **so, "diem": diem, "nhan_xet": nhan_xet, "claude_status": cs})
