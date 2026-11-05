"""Golden cho `bom::cham` của bản Rust (Task 25).

  python3 rust/parity/gen/tao_golden_cham.py   (từ gốc repo)

Ghi rust/app/tests/fixtures/bom_cham/golden.json. Dòng BOM dựng bằng doc.doc_chu (bản Rust
giống hệt — golden Task 21) trên danh mục mẫu (tests/bom_helpers.mo_db_danh_muc) + bài học
thêm từng ca; kết quả khớp script (khop_bom) hai bản giống nhau (golden Task 22).
  loi_nhan  5 lô (+ 1 ca lỗi) — chuỗi gửi Claude, so từng byte
  ap_dung   câu trả lời của Claude: đúng, sai kiểu, sai mã, sai khuôn bài học… → KetQuaCham
            dạng JSON, hoặc "Kiểu: câu" khi Python ném
  cham      kịch bản nhiều lô (trả lời / lỗi / huỷ) — sha256 lời nhắn từng lô + KetQuaCham
  kiem      kiem_bai_hoc
  diem      [giu, tong_cham, lo_loi, điểm]
Không có ca stt / sau_stt / sku_id là float nguyên hay bool được NHẬN (Python giữ nguyên kiểu
đó trong kết quả, bản Rust giữ int — khuôn + JSON.stringify của Claude CLI không tạo ra).
"""
import hashlib
import json
import pathlib
import shutil
import sys
import tempfile
from dataclasses import asdict

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))
sys.path.insert(0, str(GOC / "tests"))

from app.bom import cham, claude, doc, kho, khop  # noqa: E402
from bom_helpers import mo_db_danh_muc  # noqa: E402

FX = GOC / "rust" / "app" / "tests" / "fixtures" / "bom_cham"

BOM = {
    "A": "MCB 3P 20A 6kA\t\t16\nMCCB 3P 175A 30kA\t\t2\nContactor 3P 25A\t\t4\nCông tơ 3P\t\t1\n"
         "MCCB 3P 100A 25kA\tNXM-125S/3300 100A\t3",
    "B": "TỦ ĐIỆN MSB\nMCCB 3P 250A 36kA\tNXM-250S/3300\t1\nShunt trip\tSHT-M3\t1\nĐÈN BÁO PHA\t\t3\n"
         "Chống sét van hạ thế\t\t1\nAmpe kế 0-500A\t\t3\nVôn kế 0-500V\t\t1\nChuyển mạch vôn\t\t1\n"
         "RCBO 2P 32A 30mA\t\t4\nTụ bù 3P 30kVAr\t\t2\nContactor 3P 50A 220V\tCJX2-5011\t2\n"
         "TỦ ĐIỆN ĐIỀU KHIỂN TỤ BÙ\nBộ điều khiển tụ bù 6 cấp\t\t1\nBiến dòng 500/5A\t\t3",
    "C": "STT\tTên\tMã\tHãng\tĐVT\tSL\n"
         "1\tAptomat 3P 63A 10kA \"đặc biệt\"\tMB1-63 3P C63\tTengen\tcái\t2\n"
         "2\tMCB 2P 32A\t\tSchneider\tcái\t1,5\n3\tCB khối 4P 400A 50kA\tNXM-400H/4300\tChint\tbộ\t1\n"
         "4\tĐèn báo xanh/đỏ/vàng\t\t\tbộ\t3\n5\tRCCB 4P 63A 30mA\t\t\tcái\t\n"
         "6\tMCB 1P 20A\tSZ-63 1P C20\tShizuma\tcái\t10",
    "D": "\n".join(["MCCB 3P 175A 30kA\t\t1", "MCB 3P 20A 6kA\t\t2", "Contactor 3P 25A\t\t1", "Công tơ 3P\t\t1",
                    "MCCB 3P 100A 25kA\tNXM-125S/3300 100A\t3"] * 13),
    "E": "MCCB 3P 25kA\t\t1\nMCB 3P 20A 6kA\t\t1\nMCB 1P 20A\tZZ12\t1\nCông tơ 3P\t\t1",
}

HONG = [{"kind": "mac_dinh", "khoa": "MCCB.a", "gia_tri": "abc"},
        {"kind": "giai_ma", "khoa": r"^ZZ(\d+)", "gia_tri": {"loai": "$x"}}]


class Ca:
    def __init__(self, conn):
        self.conn = conn
        self.dm = khop.DanhMuc.tu_db(conn)
        self.ds = kho.danh_sach(conn, "da_duyet")

    def bh(self, bai):
        return khop.BaiHoc.tu_ds(self.ds + [dict(b, status="da_duyet") for b in bai])

    def dung(self, bom, bai=()):
        """(dòng, kq, bh) — dòng đọc bằng doc_chu, kq của khop_bom."""
        bh = self.bh(list(bai))
        d = doc.doc_chu(BOM[bom])
        return d, khop.khop_bom(d, self.dm, bh), bh

    def id_(self, model):
        return next(p.sku_id for p in self.dm.ds if p.model == model)


def kc_json(kc):
    return json.dumps({"kq": [asdict(k) for k in kc.kq], "them": [[s, asdict(k), sl] for s, k, sl in kc.them],
                       "bai_hoc": kc.bai_hoc, "nhan_xet": kc.nhan_xet, "loi": kc.loi, "giu": kc.giu,
                       "tong_cham": kc.tong_cham, "lo_loi": kc.lo_loi}, ensure_ascii=False)


def ten_loi(e):
    if isinstance(e, claude.ClaudeLoi):
        return f"ClaudeLoi({e.ma}): {e}"
    return f"{type(e).__name__}: {e}"


def loi_nhan(ca):
    out = []
    for bom, bai, lo in [("A", [], [2, 3]), ("A", [], [1, 2, 3, 4, 5]), ("B", [], None),
                         ("B", [{"kind": "ghi_nho", "khoa": "NXM-250S/3300", "gia_tri": ca.id_("MK1-250L 3P 200A")},
                                {"kind": "dong_nghia", "khoa": "CHỐNG SÉT VAN", "gia_tri": "SPD"},
                                {"kind": "mac_dinh", "khoa": "SPD.cuc", "gia_tri": "4P"}], "chua_chac"),
                         ("C", [], None), ("A", HONG, [1, 2]), ("E", HONG, [1, 2, 3])]:
        d, kq, bh = ca.dung(bom, bai)
        stt = (cham.can_cham(kq, True) if lo is None else cham.can_cham(kq, False) if lo == "chua_chac" else lo)
        c = {"bom": bom, "bai": bai, "stt_lo": stt}
        try:
            c["ra"] = cham.loi_nhan(d, kq, stt, ca.dm, bh)
        except Exception as e:  # noqa: BLE001
            c["loi"] = ten_loi(e)
        out.append(c)
    return out


def ap_dung(ca):
    I = ca.id_  # noqa: E741
    sz = ca.conn.execute("SELECT sku_id FROM products WHERE brand='Shizuma'").fetchone()[0]
    mk = I("MK1-250L 3P 200A")

    def dong(*xs):
        return {"dong": list(xs)}

    def bai(*bs):
        return {"dong": [], "bai_hoc": list(bs)}

    def b(loai, khoa, gt, **k):
        return {"loai": loai, "khoa": khoa, "gia_tri": gt, "ly_do": k.get("ly_do", "x"),
                "bang_chung": k.get("bang_chung", [])}

    _, kq_a, _ = ca.dung("A")
    ma2 = kq_a[1].sku_id
    ca_ds = [
        # (bom, tra_loi, gui, loai_dong)
        ("A", dong({"stt": 2, "ket_luan": "doi", "sku_id": mk, "ly_do": "khách muốn cố định"},
                   {"stt": 3, "ket_luan": "giu", "ly_do": "ok"},
                   {"stt": 4, "ket_luan": "khong_co", "ly_do": "không bán công tơ"}), [2, 3, 4], None),
        ("A", dong({"stt": 2, "ket_luan": "giu", "ly_do": {"a": [1, 2.5, None, True]}},
                   {"stt": 3, "ket_luan": "giu", "ly_do": [1, "x"]},
                   {"stt": 4, "ket_luan": "giu", "ly_do": 0}), [2, 3, 4], None),
        ("A", dong({"stt": 4, "ket_luan": "doi", "sku_id": None, "ly_do": "không mã vẫn không mã"},
                   {"stt": 2, "ket_luan": "doi", "sku_id": float(ma2), "ly_do": "trùng mã cũ dạng float"}),
         [2, 3, 4], None),
        ("A", dong({"stt": 2, "ket_luan": "doi", "sku_id": 9001.5, "ly_do": "x"},
                   {"stt": 3, "ket_luan": "doi", "sku_id": str(mk), "ly_do": "x"},
                   {"stt": 4, "ket_luan": "doi", "sku_id": True, "ly_do": "x"}), [2, 3, 4], None),
        ("A", dong({"stt": 2, "ket_luan": "doi", "sku_id": [mk], "ly_do": "x"},
                   {"stt": 3, "ket_luan": "doi", "sku_id": 18446744073709551615, "ly_do": "x"},
                   {"stt": 4, "ket_luan": "doi", "sku_id": sz, "ly_do": "Shizuma"}), [2, 3, 4], None),
        ("A", dong({"stt": "2", "ket_luan": "giu"}, {"stt": 2.5, "ket_luan": "giu"}, {"stt": None, "ket_luan": "giu"},
                   {"stt": True, "ket_luan": "giu"}, {"stt": 2.0, "ket_luan": "giu", "ly_do": "stt float"},
                   {"stt": 2, "ket_luan": "giu", "ly_do": "trùng"}, {"stt": 1, "ket_luan": "giu"}), [2, 3, 4], None),
        ("A", dong({"stt": True, "ket_luan": "giu", "ly_do": "stt bool"}, {"stt": 1.0, "ket_luan": "giu"},
                   {"stt": False, "ket_luan": "giu"}), [1], None),
        ("A", dong({"stt": [2], "ket_luan": "giu"}), [2, 3, 4], None),
        ("A", dong({"stt": {"a": 1}, "ket_luan": "giu"}), [2, 3, 4], None),
        ("A", dong({"stt": 2, "ket_luan": "GIU"}, {"stt": 3, "ket_luan": None}, {"stt": 4, "ket_luan": ["giu"]},
                   {"stt": 5, "ket_luan": 5}), [2, 3, 4, 5], None),
        ("A", dong({"stt": 2, "ket_luan": "khong_co", "ly_do": "hết hàng"},
                   {"stt": 5, "ket_luan": "khong_co", "ly_do": ""}), [2, 5], None),
        ("A", dong({"stt": 2, "ket_luan": "doi", "sku_id": I("MB1-125H 3P C100"), "ly_do": "x"}), [2], None),
        ("A", dong({"stt": 4, "ket_luan": "doi", "sku_id": I("MB1-63 3P C20"), "ly_do": "x"}), [4], {"4": "Công tơ"}),
        ("A", dong({"stt": 4, "ket_luan": "doi", "sku_id": I("MB1-63 3P C20"), "ly_do": "x"}), [4], {"4": "MCB"}),
        ("A", dong({"stt": 4, "ket_luan": "doi", "sku_id": I("MB1-63 3P C20"), "ly_do": "x"}), [4], {"4": ""}),
        ("A", dong({"stt": 4, "ket_luan": "doi", "sku_id": I("MB1-63 3P C20"), "ly_do": "x"}), [4], None),
        ("A", dong({"stt": 4, "ket_luan": "doi", "sku_id": I("MB1-63 3P C20"), "ly_do": "x"}), [4], {"4": 5}),
        ("A", dong({"stt": 4, "ket_luan": "doi", "sku_id": I("MB1-63 3P C20"), "ly_do": "x"}), [4], {"4": [1]}),
        ("B", dong({"stt": 3, "ket_luan": "doi", "sku_id": I("MB1-63 3P C20"), "ly_do": "x"}), [3], {"3": "Shunt trip"}),
        ("A", None, [2, 3, 4], None),
        ("A", [], [2, 3], None),
        ("A", [1], [2, 3], None),
        ("A", "abc", [2, 3], None),
        ("A", 5, [2, 3], None),
        ("A", {"dong": {"x": 1}}, [2, 3], None),
        ("A", {"dong": 5}, [2, 3], None),
        ("A", {"dong": "ab"}, [2, 3], None),
        ("A", {"dong": [None]}, [2, 3], None),
        ("A", {"dong": [], "nhan_xet": {"a": [1, 2.5, None, True]}}, [2, 3], None),
        ("A", {"dong": [], "nhan_xet": "Tốt\nnhưng thiếu đèn"}, [], None),
        ("A", {"dong": [{"stt": 99, "ket_luan": "giu"}]}, [2, 99], None),
        ("A", {"dong": []}, [99], None),
        ("A", {"dong": [], "them": [
            {"sau_stt": 3, "sku_id": I("MD-22 AC220V Yellow"), "sl": 2, "ly_do": "thiếu đèn"},
            {"sau_stt": 3, "sku_id": I("MD-22 AC220V Yellow"), "sl": 0, "ly_do": "sl 0"},
            {"sau_stt": 77, "sku_id": I("MD-22 AC220V Yellow"), "sl": 1, "ly_do": "stt lạ"},
            {"sau_stt": 1, "sku_id": I("MD-22 AC220V Yellow"), "sl": 2.5},
            {"sau_stt": 1, "sku_id": I("MD-22 AC220V Yellow"), "sl": True, "ly_do": ["a"]},
            {"sau_stt": 1, "sku_id": I("MD-22 AC220V Yellow"), "sl": False},
            {"sau_stt": 1, "sku_id": I("MD-22 AC220V Yellow"), "sl": -1},
            {"sau_stt": 1, "sku_id": I("MD-22 AC220V Yellow"), "sl": "2"},
            {"sau_stt": 1, "sku_id": I("MD-22 AC220V Yellow"), "sl": None},
            {"sau_stt": 1, "sku_id": I("MD-22 AC220V Yellow"), "sl": 1e308},
            {"sau_stt": "3", "sku_id": I("MD-22 AC220V Yellow"), "sl": 1},
            {"sau_stt": 2.5, "sku_id": I("MD-22 AC220V Yellow"), "sl": 1},
            {"sau_stt": 1, "sku_id": True, "sl": 1},
            {"sau_stt": 1, "sku_id": str(mk), "sl": 1},
            {"sau_stt": 1, "sku_id": float(mk), "sl": 1},
            {"sau_stt": 1, "sku_id": sz, "sl": 1},
            {"sau_stt": 5, "sku_id": mk, "sl": 3, "ly_do": 0}]}, [], None),
        ("A", {"dong": [], "them": [{"sau_stt": [3], "sku_id": mk, "sl": 1}]}, [], None),
        ("A", {"dong": [], "them": [5]}, [], None),
        ("A", {"dong": [], "them": "x"}, [], None),
        ("A", bai(b("giai_ma", "^NXM-(", {"loai": "MCCB"}, bang_chung=[2]),
                  b("mac_dinh", "SPD.cuc", "4P", ly_do="tủ 4 dây", bang_chung=[4]),
                  b("phep_mau", "x", 1)), [], None),
        ("A", bai(b("giai_ma", r"^X(\d+)", {"loai": "$x"}), b("giai_ma", r"^X(\d+)", {"a": "$2"}),
                  b("giai_ma", r"^X(\d+)", {"la": 1}), b("mac_dinh", "MCCB.a", "abc"), b("mac_dinh", "MCCB.cuc", 3),
                  b("mac_dinh", "SPD.cuc", "3P+N"), b("giai_ma", r"^X(\d+)", {"a": "$1", "loai": "MCB"})), [], None),
        ("A", bai(b("giai_ma", r"^X(\d+)-(\d+)", {"a": "$2", "khung_hang": "$01", "kvar": "$1"}),
                  b("giai_ma", r"^X(\d+)", {"xyz": "$1"}), b("giai_ma", r"^X(\d+)", {"a": "$0"}),
                  b("giai_ma", r"^X(\d+)", {"a": "$"}), b("giai_ma", r"^X(\d+)", {"a": "$1a"}),
                  b("giai_ma", r"^X(\d+)", {"a": "$١"}), b("giai_ma", r"^X(\d+)", {}), b("giai_ma", r"^X(\d+)", [1]),
                  b("giai_ma", r"(a*)*b", {"a": "$1"}), b("giai_ma", "a" * 201, {"a": 1}),
                  b("giai_ma", 5, {"a": 1}), b("giai_ma", "   ", {"a": 1})), [], None),
        ("A", bai(b("giai_ma", r"^X(\d+)", {"a": "$²"})), [], None),
        ("A", bai(b("giai_ma", r"^X(\d+)", {"a": "$" + "1" * 4301})), [], None),
        ("A", bai(b("giai_ma", r"a{99999999999}", {"a": 1})), [], None),
        ("A", bai(b("ghi_nho", "NXM-250S/3300", mk, ly_do={"vì": "khách"}, bang_chung=[1, "2", 3.0, True, None]),
                  b("ghi_nho", "X", float(mk)), b("ghi_nho", "X", True), b("ghi_nho", "X", str(mk)),
                  b("ghi_nho", "X", sz), b("ghi_nho", "X", 18446744073709551615),
                  b("dong_nghia", "  CB TÉP  ", "MCB", bang_chung="abc"), b("dong_nghia", "X", 5),
                  b("mac_dinh", "SPD", "4P"), b("mac_dinh", "SPD.", "4P"), b("mac_dinh", "MCCB.a.b", 100),
                  b("mac_dinh", "MCCB.ka", [25, 36], bang_chung={"a": 1}), b("mac_dinh", "MCCB.ka", True),
                  {"loai": None, "khoa": "x"}, {"loai": ["giai_ma"], "khoa": "x"}, {"loai": "GIAI_MA", "khoa": "x"},
                  {"loai": "mac_dinh", "khoa": 5, "gia_tri": 1}), [], None),
        ("A", bai(b("dong_nghia", "X", "MCB", bang_chung=5)), [], None),
        ("A", bai(5), [], None),
        ("A", bai("x"), [], None),
        ("A", {"dong": [], "bai_hoc": {"loai": 1}}, [], None),
    ]
    out = []
    for bom, tra, gui, loai_dong in ca_ds:
        _, kq, _ = ca.dung(bom)
        c = {"bom": bom, "tra_loi": tra, "gui": gui, "loai_dong": loai_dong}
        ld = None if loai_dong is None else {int(k): v for k, v in loai_dong.items()}
        try:
            c["ra"] = kc_json(cham.ap_dung(kq, tra, set(gui), ca.dm, ld))
        except Exception as e:  # noqa: BLE001
            c["loi"] = ten_loi(e)
        out.append(c)
    return out


def gia_tu(tra, prompts):
    tra = list(tra)

    def gia(prompt):
        prompts.append({"len": len(prompt), "sha256": hashlib.sha256(prompt.encode("utf-8")).hexdigest()})
        r = tra.pop(0)
        if "claude" in r:
            raise claude.ClaudeLoi(r["claude"], r["cau"])
        if "loi" in r:
            raise {"RuntimeError": RuntimeError, "OSError": OSError}[r["loi"]](r["cau"])
        return r["ok"]
    return gia


def cham_(ca):
    I = ca.id_  # noqa: E741
    mk, mcb = I("MK1-250L 3P 200A"), I("MB1-63 3P C20")
    ds = [
        ("A", [], False, [{"ok": {"dong": [{"stt": 2, "ket_luan": "doi", "sku_id": mk, "ly_do": "x"},
                                            {"stt": 3, "ket_luan": "giu", "ly_do": "ok"},
                                            {"stt": 4, "ket_luan": "khong_co", "ly_do": "không bán"}],
                                   "them": [], "bai_hoc": [], "nhan_xet": "Ổn"}}]),
        ("A", [], True, [{"ok": {"dong": [{"stt": 1, "ket_luan": "giu", "ly_do": ""},
                                           {"stt": 4, "ket_luan": "doi", "sku_id": mcb, "ly_do": "x"}],
                                  "them": [{"sau_stt": 3, "sku_id": I("MD-22 AC220V Yellow"), "sl": 2, "ly_do": "đèn"}],
                                  "bai_hoc": [{"loai": "mac_dinh", "khoa": "SPD.cuc", "gia_tri": "4P", "ly_do": "x",
                                               "bang_chung": [4]}], "nhan_xet": ""}}]),
        ("B", [], True, [{"loi": "RuntimeError", "cau": "hết hạn mức"}]),
        ("B", [], False, [{"loi": "OSError", "cau": "[Errno 2] No such file or directory: 'claude'"}]),
        ("D", [], True, [{"ok": {"dong": [{"stt": 1, "ket_luan": "doi", "sku_id": mk, "ly_do": "x"},
                                           {"stt": 2, "ket_luan": "giu", "ly_do": "ok"}],
                                  "them": [], "bai_hoc": [], "nhan_xet": "lô 1"}},
                          {"claude": "het_gio", "cau": "Claude chạy quá 10 phút — dừng."}]),
        ("D", [], True, [{"ok": {"dong": [{"stt": 1, "ket_luan": "doi", "sku_id": mk, "ly_do": "x"}],
                                  "nhan_xet": "lô 1"}},
                          {"ok": {"dong": [{"stt": 61, "ket_luan": "giu", "ly_do": "ok"}], "nhan_xet": "lô 2"}}]),
        ("D", [], False, [{"ok": {"dong": []}}, {"ok": {"dong": []}}]),
        ("A", [], True, [{"claude": "huy", "cau": "Đã huỷ."}]),
        ("A", [], True, [{"claude": "sai_khuon", "cau": "Claude trả sai khuôn"}]),
        ("A", HONG, True, [{"ok": {"dong": []}}]),
        ("E", HONG, True, [{"ok": {"dong": []}}]),
        ("E", HONG, False, [{"ok": {"dong": [{"stt": 4, "ket_luan": "doi", "sku_id": mcb, "ly_do": "x"}]}}]),
        ("A", [], True, [{"ok": {"dong": [{"stt": [1], "ket_luan": "giu"}]}}]),
        ("A", [], True, [{"ok": {"dong": [{"stt": 4, "ket_luan": "doi", "sku_id": mcb, "ly_do": "x"}]}}]),
    ]
    out = []
    for bom, bai, toan_bo, tra in ds:
        d, kq, bh = ca.dung(bom, bai)
        prompts = []
        c = {"bom": bom, "bai": bai, "toan_bo": toan_bo, "tra": tra}
        try:
            kc = cham.cham(d, kq, ca.dm, bh, toan_bo=toan_bo, chay_claude=gia_tu(tra, prompts))
            c["ra"], c["diem"] = kc_json(kc), cham.diem(kc)
        except Exception as e:  # noqa: BLE001
            c["loi"] = ten_loi(e)
        c["prompt"] = prompts
        out.append(c)
    return out


def kiem(ca):
    mk = ca.id_("MK1-250L 3P 200A")
    ds = [{"loai": "ghi_nho", "khoa": "X", "gia_tri": mk}, {"loai": "ghi_nho", "khoa": "X", "gia_tri": 1},
          {"loai": "dong_nghia", "khoa": "CB", "gia_tri": "MCB"}, {"loai": "mac_dinh", "khoa": "SPD.imax", "gia_tri": 80},
          {"loai": "mac_dinh", "khoa": "SPD.imax", "gia_tri": -80}, {"loai": "mac_dinh", "khoa": "MCB.cuc", "gia_tri": ""},
          {"loai": "giai_ma", "khoa": r"^NXM-?(\d+)", "gia_tri": {"khung": "$1", "loai": "MCCB"}},
          {"loai": "giai_ma", "khoa": r"^(\w+)+$", "gia_tri": {"loai": "MCCB"}}, {"loai": "x", "khoa": "X"},
          {"loai": "mac_dinh", "khoa": None, "gia_tri": 1}, {}, "abc", None]
    out = []
    for b in ds:
        try:
            out.append({"b": b, "ra": cham.kiem_bai_hoc(b, ca.dm)})
        except Exception as e:  # noqa: BLE001
            out.append({"b": b, "loi": ten_loi(e)})
    return out


def diem():
    out = []
    for giu, tong, lo in [(8, 10, 0), (0, 0, 0), (1, 8, 0), (3, 8, 0), (7, 200, 0), (1, 3, 0), (2, 3, 0), (5, 5, 1),
                          (0, 5, 0), (1, 200, 0), (3, 200, 0), (5, 200, 0), (29, 58, 0), (1, 6, 0), (5, 6, 0)]:
        out.append([giu, tong, lo, cham.diem(cham.KetQuaCham([], [], [], "", [], giu, tong, lo))])
    return out


def main():
    tmp = pathlib.Path(tempfile.mkdtemp())
    try:
        conn = mo_db_danh_muc(tmp)
        ca = Ca(conn)
        g = {"bom": BOM, "hong": HONG, "loi_nhan": loi_nhan(ca), "ap_dung": ap_dung(ca), "cham": cham_(ca),
             "kiem": kiem(ca), "diem": diem()}
        conn.close()
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    FX.mkdir(parents=True, exist_ok=True)
    (FX / "golden.json").write_text(json.dumps(g, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print({k: len(v) for k, v in g.items()})
    print("loi:", sum("loi" in c for k in ("loi_nhan", "ap_dung", "cham", "kiem") for c in g[k]))


if __name__ == "__main__":
    main()
