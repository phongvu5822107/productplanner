"""Golden cho bom::khop + bom::ung_vien của bản Rust (Task 22): app.bom.khop trên ~150 dòng BOM
dựng từ danh mục mẫu (tests/fixtures/bom/danh_muc_mau.json) + dòng viết tay.

  python3 rust/parity/gen/tao_golden_khop.py   (từ gốc repo)

Ghi rust/app/tests/fixtures/bom_khop/golden.json:
  {"chay": [{"ten", "bai_them": [...], "tat": [khoá dong_nghia tắt], "dong": [[ten, ma, sl|null, nhom]],
             "kq": [asdict(KetQua)], "nhom": [bool sau khớp], "tach": [r | "<lỗi>"], "ung_vien": [[sku] | "<lỗi>"]}],
   "tim_ma": [{"args", "kq": [...] | "<lỗi>"}]}
"""
import json
import pathlib
import shutil
import sys
import tempfile
from dataclasses import asdict

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))
sys.path.insert(0, str(GOC / "tests"))

from app.bom import doc, kho, khop, ung_vien  # noqa: E402
from bom_helpers import mo_db_danh_muc  # noqa: E402

RA = GOC / "rust" / "app" / "tests" / "fixtures" / "bom_khop" / "golden.json"


def loi(f, *a):
    try:
        return f(*a)
    except Exception as e:  # noqa: BLE001
        return f"{type(e).__name__}: {e}"


def dong_tu_danh_muc(dm):
    """Một dòng mô tả từ thông số cho mỗi mã (cách BOM thường ghi), vài cách viết khác nhau."""
    ra = []
    for i, p in enumerate(dm.ds):
        s, l = p.s, p.loai
        a = f"{p.a:g}A" if p.a else ""
        ka = f"{p.ka:g}kA" if p.ka else ""
        if l == "MCCB":
            ten = [f"MCCB {p.cuc} {a} {ka}", f"Aptomat khối {p.cuc.replace('P', ' pha')} {a} {ka}",
                   f"mccb {p.cuc.lower()} {a.lower()}"][i % 3]
        elif l == "MCB":
            ten = [f"MCB {p.cuc} {a} 6kA đặc tính {p.cong}", f"CB tép {p.cuc[0]} cực {p.cong}{a}",
                   f"MCB {p.cuc} {p.cong}{p.a:g}"][i % 3]
        elif l in ("RCBO", "RCCB"):
            ten = f"{l} {p.cuc} {a} {p.ma:g}mA" + (" 6kA" if l == "RCBO" else "")
        elif l == "Contactor":
            ten = f"Contactor 3P {a} {p.tiep} {p.v:g}V" if i % 2 else f"Khởi động từ {a}"
        elif l == "Capacitor":
            ten = f"Tụ bù {s.get('Dung lượng', '')} {s.get('Điện áp', '')}"
        elif l == "Controller":
            ten = f"Bộ điều khiển tụ bù {s.get('Số cấp', '')} cấp"
        elif l == "CT":
            ten = f"Biến dòng {s.get('Tỷ số', '')}"
        elif l == "SPD":
            ten = f"Chống sét {p.cuc} Imax {s.get('Imax', '')}"
        elif l == "Indicator":
            ten = f"Đèn báo {s.get('Màu', '')} 220VAC"
        else:
            ten = p.ten
        ra.append([" ".join(ten.split()), "", None, False])
    return ra


VIET_TAY = [
    ["TỦ ĐIỆN MSB", "", None, True], ["MCCB 3P 175A 30kA", "", 1, False], ["Shunt trip", "SHT-M3", 1, False],
    ["MCCB 3P 500A 65kA", "", 1, False], ["MCCB 3P 300A 42kA", "", 2, False], ["Shunt trip", "", 1, False],
    ["MCCB 3P 40A 25kA", "NXM-125S/3300 40A", 1, False], ["Shunt trip", "SHT-M3", 1, False],
    ["MCCB 3P 630A 50kA", "NXM-630S/3300 630A", 1, False], ["Shunt trip", "SHT-M4", 1, False],
    ["Cuộn cắt", "SHT-M7", 1, False], ["II. TỦ PHÂN PHỐI", "", None, True], ["MCB 3P 32A 6kA đặc tính D", "", 3, False],
    ["MCB 1P 20A 6kA", "", 5, False], ["CB tép 1 cực 16A", "", 10, False], ["MCB 2P C32", "", 2, False],
    ["MCB 4P 63A", "", 1, False], ["Aptomat tép 3 Pha 20A 6kA", "", 1, False], ["RCBO 3P+N 63A 30mA 6kA", "NXBLE 3P+N C63 30mA 6kA", 1, False],
    ["Cầu dao chống giật 2P 40A 30mA", "", 1, False], ["Chống giật 1P+N 25A 30mA 6kA", "", 1, False],
    ["RCCB 4P 63A 100mA", "", 1, False], ["ELCB 3P 100A", "", 1, False], ["ACB 3P 1600A 65kA", "", 1, False],
    ["Máy cắt không khí 4P 2000A", "", 1, False], ["Contactor 3P 25A", "", 2, False], ["Contactor 25A 220V 1NO+1NC", "", 2, False],
    ["Contactor 3P 25A 220V 2NO+2NC", "", 1, False], ["Contactor 3P 40A 380VAC", "", 1, False], ["Khởi động từ 18A 1NO", "", 1, False],
    ["Contactor", "NXC-25", 1, False], ["Contactor 50A", "NXC-50 220V", 1, False], ["Đèn báo pha", "", 3, False],
    ["ĐÈN BÁO PHA", "", None, True], ["Đèn báo xanh lá 220VAC", "", 1, False], ["Đèn báo đỏ, vàng", "", 2, False],
    ["Đèn báo trắng", "", 1, False], ["Đèn báo", "", 1, False], ["Chống sét van hạ thế", "", 1, False],
    ["CHỐNG SÉT VAN HẠ THẾ", "", None, True], ["Chống sét 3P+N 80kA", "", 1, False], ["Chống sét 2P 100kA", "", 1, False],
    ["Biến dòng hạ thế 500/5A - đo đếm tổn thất", "", 3, False], ["Biến dòng 250/5", "", 3, False],
    ["Biến dòng 300 / 5A", "", 3, False], ["Tụ bù khô 3P 25kVAr 440V", "", 1, False], ["Tụ bù 30 kvar", "", 2, False],
    ["Tụ bù 20kVAr 415V", "", 1, False], ["Bộ điều khiển tụ bù 6 cấp 380~415VAC", "", 1, False],
    ["Điều khiển tụ bù 12 cấp", "", 1, False], ["Đồng hồ Ampe 0-250A", "", 3, False], ["Đồng hồ Volt 0-500VAC", "", 1, False],
    ["Ampe kế 96x96", "", 1, False], ["Chuyển mạch Volt 7 vị trí", "", 1, False], ["Chuyển mạch vôn 4 vị trí", "", 1, False],
    ["Chuyển mạch Volt", "", 1, False], ["Công tơ 3P vô công + hữu công", "", 1, False], ["Vỏ tủ điện 800x600x250", "", 1, False],
    ["Cáp CXV 4x25mm² 0.6/1kV", "", 50, False], ["Thanh cái đồng 40x5", "", 6, False], ["TỦ ĐIỆN ĐIỀU KHIỂN TỤ BÙ", "", None, True],
    ["A) Thiết bị đóng cắt", "", None, True], ["mcb 1p 20a", "", 4, False], ["MCB 1P+N 20A", "", 1, False],
    ["MCB 3 poles 63A 10kA", "", 1, False], ["MCB 1 pole C6", "", 1, False], ["MCCB 4 poles 100A", "", 1, False],
    ["MCCB 3 pha 100A 25kA", "", 1, False], ["MCCB 100A 25kA", "", 2, False], ["MCB 3P 6kA", "", 2, False],
    ["MCCB 3P 1000A 50kA", "", 1, False], ["MCCB 3P 80A", "", 1, False], ["MCCB 3P 63A 36kA", "", 1, False],
    ["MCCB 3P 2,5A", "", 1, False], ["MCB 1P B10", "", 1, False], ["RCBO 1P+N C25 30mA", "", 1, False],
    ["Aptomat 3P 100A", "", 1, False], ["CB khối 3P 250A 35kA", "", 1, False], ["Shunt trip AC220V", "", 1, False],
    ["Shunt trip 24VDC", "", 1, False], ["MCB", "NXB-63 1P C20", 1, False], ["RCBO", "NXBLE-32 1P+N C25", 1, False],
    ["MCCB", "NXM-250S/3300 160A", 1, False], ["Shunt trip", "SHT-M2", 1, False], ["", "", None, False],
    ["MCB 1P 20A", "ZZ12", 1, False], ["Tủ điện DB-1", "", None, True], ["HẠNG MỤC CHUNG", "", None, True],
]

BAI_THEM = [
    {"kind": "ghi_nho", "khoa": "NXM-250S/3300", "gia_tri": 9006}, {"kind": "ghi_nho", "khoa": "MCCB 3P 175A 30KA", "gia_tri": 9006},
    {"kind": "ghi_nho", "khoa": "nxb-63 1p c20", "gia_tri": 9017}, {"kind": "ghi_nho", "khoa": "Vỏ tủ điện 800x600x250", "gia_tri": 1},
    {"kind": "dong_nghia", "khoa": "MÁY CẮT", "gia_tri": "ACB"}, {"kind": "dong_nghia", "khoa": "ĐIỀU KHIỂN", "gia_tri": "Controller"},
    {"kind": "mac_dinh", "khoa": "MCCB.ka", "gia_tri": 25}, {"kind": "mac_dinh", "khoa": "MCB.cong", "gia_tri": "C"},
    {"kind": "mac_dinh", "khoa": "Contactor.v", "gia_tri": 380}, {"kind": "mac_dinh", "khoa": "MCCB.cuc", "gia_tri": "3P"},
    {"kind": "giai_ma", "khoa": r"^NXB-?63\s*(\d)P\s*C(\d+)", "gia_tri": {"loai": "MCB", "a": "$2", "cong": "C"}},
    {"kind": "giai_ma", "khoa": r"^ZZ(\d+)", "gia_tri": {"loai": "MCB", "a": "$1", "x": "$5"}},
    {"kind": "giai_ma", "khoa": r"^SHT-?M(\d)", "gia_tri": {"khung_hang": "$1"}},
]

BAI_HONG = [
    {"kind": "mac_dinh", "khoa": "MCCB.a", "gia_tri": "abc"}, {"kind": "giai_ma", "khoa": r"^ZZ(\d+)", "gia_tri": {"loai": "$x"}},
    {"kind": "giai_ma", "khoa": r"^NXM", "gia_tri": {"ka": "lớn"}}, {"kind": "giai_ma", "khoa": "[", "gia_tri": {"a": 1}},
    {"kind": "mac_dinh", "khoa": "Shunt trip.khung_hang", "gia_tri": 250},
    {"kind": "giai_ma", "khoa": r"^SHT-?M3", "gia_tri": ["khung"]},
]

TIM_MA = [
    {}, {"loai": "MCCB"}, {"loai": "MCB", "thong_so": {"cuc": "1P", "a": 20}}, {"loai": "MCCB", "thong_so": {"ka": 30}},
    {"loai": "MCCB", "thong_so": {"a": "100A", "cuc": "3 P"}}, {"loai": "Shunt trip"}, {"loai": "Ampe kế"},
    {"loai": "Chuyển mạch vôn"}, {"tu_khoa": "mk1 250"}, {"tu_khoa": "xanh"}, {"tu_khoa": "500/5", "chi_con_ton": True},
    {"loai": "MCB", "n": 3}, {"loai": "MCB", "n": 50}, {"loai": "Contactor", "thong_so": {"tiep": "1no+1nc", "v": "220V"}},
    {"loai": "MCCB", "thong_so": {"ka": "abc"}}, {"loai": "MCCB", "thong_so": {"a": "khong"}}, {"loai": "RCBO", "thong_so": {"ma": 30, "cong": ""}},
    {"loai": "SPD", "thong_so": {"khung": 63}}, {"loai": "MCCB", "thong_so": {"khung": "250A", "a": None}},
]


def chay(conn, dm, ten, dong, bai_them=(), tat=()):
    ds = kho.danh_sach(conn, "da_duyet")
    for b in ds:
        if b["kind"] == "dong_nghia" and b["khoa"] in tat:
            b["status"] = "tat"
    bh = khop.BaiHoc.tu_ds(ds + [dict(b, status="da_duyet") for b in bai_them])
    dv = [doc.DongVao(stt=i, ten=t, ma=m, sl=sl or 1, co_sl=sl is not None, nhom=n) for i, (t, m, sl, n) in enumerate(dong, 1)]

    def ts(t, m):
        r = khop.tach(t, m, bh)
        return {k: (sorted(v) if k == "_md" else v) for k, v in r.items()}

    def uv(t, m):
        return ung_vien.ung_vien(khop.tach(t, m, bh), dm)

    tach = [loi(ts, t, m) for t, m, _, _ in dong]
    uvs = [loi(uv, t, m) for t, m, _, _ in dong]
    kq = khop.khop_bom(dv, dm, bh)
    return {"ten": ten, "bai_them": list(bai_them), "tat": list(tat), "dong": dong, "kq": [asdict(k) for k in kq],
            "nhom": [d.nhom for d in dv], "tach": tach, "ung_vien": uvs}


def main():
    tmp = pathlib.Path(tempfile.mkdtemp())
    try:
        conn = mo_db_danh_muc(tmp)
        dm = khop.DanhMuc.tu_db(conn)
        dong = dong_tu_danh_muc(dm) + VIET_TAY
        g = {"chay": [chay(conn, dm, "nạp sẵn", dong), chay(conn, dm, "thêm bài", dong, BAI_THEM),
                      chay(conn, dm, "bài hỏng", VIET_TAY, BAI_HONG),
                      chay(conn, dm, "tắt đồng nghĩa", VIET_TAY[:30], (), ("APTOMAT KHỐI", "CB TÉP", "MCCB"))],
             "tim_ma": [{"args": a, "kq": loi(lambda: ung_vien.tim_ma(dm, **a))} for a in TIM_MA]}
        conn.close()
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    RA.parent.mkdir(parents=True, exist_ok=True)
    RA.write_text(json.dumps(g, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
    n = sum(len(c["dong"]) for c in g["chay"])
    loi_kq = sum(1 for c in g["chay"] for k in c["kq"] if k["trang_thai"] == "Lỗi khi khớp")
    print(len(g["chay"]), "lượt,", n, "dòng,", loi_kq, "dòng lỗi khi khớp,", len(TIM_MA), "tim_ma")


if __name__ == "__main__":
    main()
