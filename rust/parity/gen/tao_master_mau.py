"""Master giả cho so khớp (spec §8.2 "Mockup"): mã, giá, tồn BỊA, đủ cột thật.

  python3 rust/parity/gen/tao_master_mau.py   (từ gốc repo)

Ghi rust/parity/fixtures/master_mau.xlsx bằng tests/helpers.make_workbook: 80 SKU
(Tengen 40, Megmeet 15, Shizuma 15, Chint 10; MCCB/MCB/ACB/Contactor/Relay), cột
Thông số dạng thật, 8 mã thiếu Giá List (6 Shizuma), 2 dòng trùng mã, 1 dòng trống
Model, tồn có ô trống và ô 0, Hàng đang về, SO T1–T12, nhiều Trạng thái, tham số
dòng 2, sheet Stockuptodate có KD giữ. Ngẫu nhiên có hạt giống cố định.
"""
import pathlib
import random
import sys

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))

from app import columns as C  # noqa: E402
from tests.helpers import make_workbook, perm_headers  # noqa: E402

RA = GOC / "rust" / "parity" / "fixtures" / "master_mau.xlsx"


def headers():
    """Mọi cột lõi theo thứ tự CORE (trừ 16 cột phân quyền), rồi hai khối phân quyền."""
    ds = [c.label for c in C.CORE if not c.by_position]
    ra = [(i, t) for i, t in enumerate(ds, start=1)]
    n = len(ds)
    ra += perm_headers(n + 2, n + 11)
    ra.append((n + 20, "Cột lạ thêm vào"))          # cột không có trong CORE → extra
    return ra, {n + 2: "Lợi nhuận phân quyền theo kênh Tủ Bảng",
                n + 11: "Lợi nhuận phân quyền theo kênh Đại Lý"}


def thong_so(loai, rnd):
    dong = rnd.choice([6, 10, 16, 20, 25, 32, 40, 63, 100, 125, 160, 250, 400, 630, 800, 1000, 1250, 1600])
    cuc = rnd.choice(["1P", "2P", "3P", "4P"])
    if loai == "ACB":
        return f"Dòng định mức In: {dong}A | Khung: 1600A | Số cực: {cuc}", dong, cuc
    if loai == "Contactor":
        return f"Dòng định mức: {dong}A | Cuộn hút: 220VAC | Tiếp điểm phụ: 1NO+1NC", dong, cuc
    if loai == "Relay":
        return f"Dải chỉnh: {max(dong // 10, 1)}-{dong // 5 + 2}A", dong, cuc
    return f"Dòng định mức In: {dong}A | Dòng cắt Icu: {rnd.choice([6, 10, 25, 36, 50])}kA | Số cực: {cuc}", dong, cuc


def main():
    rnd = random.Random(20261105)
    hdr, titles = headers()
    rows = []
    hang = [("Tengen", 40, "TG"), ("Megmeet", 15, "MG"), ("Shizuma", 15, "SZ"), ("Chint", 10, "CH")]
    loai_ds = ["MCCB", "MCB", "ACB", "Contactor", "Relay"]
    trang_thai = ["NGỦ", "TỒN CHẾT", "DƯ", "BÌNH THƯỜNG", None, "BÁN CHẠY"]
    da_co = set()
    for ten_hang, so, tien_to in hang:
        for i in range(so):
            loai = loai_ds[i % len(loai_ds)]
            ts, dong, cuc = thong_so(loai, rnd)
            if loai == "MCCB":
                model = f"{tien_to}M1N-{dong}M/{cuc} {dong}A"
            elif loai == "MCB":
                model = f"{tien_to}B1N-63 {cuc} C{min(dong, 63)}"
            else:
                model = f"{tien_to}{loai[:2].upper()}{i:02d}-{dong}A"
            while model in da_co:                 # mã bịa phải khác nhau (trùng mã là cố ý, ở dưới)
                model += "X"
            da_co.add(model)
            fob = round(rnd.uniform(1.5, 400), 2)
            nk = round(fob * 26500 * 1.08)
            r = {
                "Hãng": ten_hang, "Nhóm sản phẩm": loai, "Series": f"{tien_to}{loai[:1]}{i % 4}",
                "Sản phẩm": f"{loai} {ten_hang} {dong}A", "Model": model,
                "Mô tả": f"{loai} {cuc} {dong}A" + (" (small volumn)" if i % 9 == 0 else ""),
                "Thông số": ts, "Ghi chú": None if i % 3 else "Hàng mẫu",
                "Quy cách hộp (pcs/box)": rnd.choice([1, 2, 6, 12]),
                "Trọng lượng bao gồm hộp (kg)": round(rnd.uniform(0.1, 12), 3),
                "FOB": fob, "Chi phí nhập khẩu": 0.08,
                "% Chi phí vận chuyển (từ kho đến khách hàng)": 0.02,
                "% Chi phí lương nhân sự trực tiếp bán hàng": 0.03,
                "% Chi phí Marketing": 0.01, "% Chi phí khác (dịch vụ, commission...)": 0.005,
                "Hệ số giá list": 1.6,
                "Giá NK": round(fob * 1.08, 4), "Giá NK (VND)": nk,
                "Giá vốn (VND) (Giá cost + chi phí bán hàng)": round(nk * 1.065) if i % 11 else None,
                "Giá List": round(nk * 1.6, -3),
                "Bán Lẻ": round(nk * 1.5, -3), "OEM": round(nk * 1.3, -3),
                "Đại lý": round(nk * 1.25, -3), "Tủ Bảng": round(nk * 1.35, -3),
                "Miền Bắc": None if i % 7 == 3 else rnd.choice([0, 0, 1, 5, 12, 40, 150]),
                "Miền Nam": None if i % 5 == 4 else rnd.choice([0, 2, 8, 20, 64]),
                "Hàng đang về": rnd.choice([None, 0, 10, 50]),
                "Trạng thái": trang_thai[i % len(trang_thai)],
                "Tần suất": rnd.randint(0, 12), "Số tháng bán hàng": rnd.randint(0, 12),
                "Catalogue": f"https://ví-dụ.vn/{tien_to.lower()}/{i}.pdf" if i % 4 == 0 else None,
            }
            mb, mn = r["Miền Bắc"], r["Miền Nam"]
            r["Tổng tồn kho"] = None if mb is None and mn is None else (mb or 0) + (mn or 0)
            for t in range(1, 13):
                r[f"SO T{t}"] = rnd.choice([None, 0, 1, 3, 7, 20])
            r["SO cả năm"] = sum(r[f"SO T{t}"] or 0 for t in range(1, 13))
            if ten_hang == "Shizuma" and i < 6 or (ten_hang == "Chint" and i in (2, 7)):
                r["Giá List"] = None
            r["Cột lạ thêm vào"] = f"lạ {i}" if i % 6 == 0 else None
            rows.append(r)
    # Hai dòng trùng mã (dòng sau bị bỏ, có cảnh báo) và một dòng trống Model.
    rows.insert(20, dict(rows[5], **{"Giá List": 999999}))
    rows.insert(60, dict(rows[45]))
    rows.append({"Hãng": "Tengen", "Nhóm sản phẩm": "MCB", "Model": None, "Sản phẩm": "Dòng thiếu model"})
    giu = [(rows[i]["Model"], rnd.choice([1, 2, 5])) for i in range(0, 60, 7)]
    giu += [(rows[0]["Model"], 3), ("KHÔNG CÓ TRONG MASTER", 9)]
    RA.parent.mkdir(parents=True, exist_ok=True)
    make_workbook(RA, rows, headers=hdr, block_titles=titles,
                  params={"W": 26500, "X": 0.08, "Y": 1.6}, stock_rows=giu)
    print(f"ghi {RA.relative_to(GOC)}: {len(rows)} dòng dữ liệu, {len(hdr)} cột", file=sys.stderr)


if __name__ == "__main__":
    main()
