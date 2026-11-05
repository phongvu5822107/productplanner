"""Đầu vào + phiếu Python tham chiếu cho dat_hang::xuat của bản Rust (Task 4, S2).

  python3 rust/parity/gen/tao_phieu_mau.py   (từ gốc repo)

Clone Master giả bằng bản Python, review cả danh mục rồi ghi:
  rust/app/tests/fixtures/phieu/vao_<ca>.json   {phieu, ma_moi, ngay, thang_plan, thang_ban, nguoi_de_nghi}
  rust/app/tests/fixtures/phieu/py/<ca>/*.xlsx  do app.dat_hang.xuat.ghi (Python) ghi
Ca: tc1, tc3, tc65, tc120 (TRÌNH CHIẾU 1/3/65/120 dòng, cùng lúc TRÌNH KÝ), tk30, erp (4 mã mới).
"""
import datetime
import json
import pathlib
import shutil
import sys
import tempfile

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))

from app import clone, db, export  # noqa: E402
from app.dat_hang import tinh, xuat  # noqa: E402

FX = GOC / "rust" / "app" / "tests" / "fixtures" / "phieu"
MASTER = GOC / "rust" / "parity" / "fixtures" / "master_mau.xlsx"
NGAY = datetime.date(2026, 11, 5)
THANG_PLAN = 12


def dong_review():
    tmp = pathlib.Path(tempfile.mkdtemp())
    try:
        conn = db.open_db(tmp / "pp.db")
        clone.run(conn, str(MASTER), trigger="manual", force=True)
        ma = [r[0] for r in conn.execute("SELECT model FROM products WHERE is_present = 1 ORDER BY sku_id")]
        text = "\n".join(f"{m}\t{(i % 9) * 7 + 1}" for i, m in enumerate(ma))
        dong, _ = tinh.tach_dong(text)
        kq = tinh.review(conn, dong, NGAY, THANG_PLAN)
        conn.close()
        return kq
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def json_ok(x):
    return json.loads(json.dumps(x, ensure_ascii=False, default=str))


def main():
    kq = dong_review()
    co = [x for x in kq["dong"] if x["den"] != "moi"]
    phieu_goc = []
    for i, x in enumerate(co):
        y = dict(x)
        y["sl_dat"] = x["sl_dat"] if x["sl_dat"] > 0 else (i % 5) + 1
        y["ly_do"] = f"Theo sale plan tháng {THANG_PLAN}" if i % 4 else ("=> dự phòng" if i % 8 == 0 else None)
        phieu_goc.append(y)

    def lap(n):                      # 120 dòng: lặp danh mục, đổi SL để khác nhau
        ra = []
        for i in range(n):
            y = dict(phieu_goc[i % len(phieu_goc)])
            if i >= len(phieu_goc):
                y["sl_dat"] = y["sl_dat"] + i
            ra.append(y)
        return ra

    ca = {
        "tc1": (lap(1), []),
        "tc3": (lap(3), []),
        "tc65": (lap(65), []),
        "tc120": (lap(120), [{"ma": "MOI-001", "sl": 3}]),
        "tk30": (lap(30), []),
        "erp": ([], [{"ma": "MOI-001", "sl": 3}, {"ma": "=MOI công thức", "sl": 1.5},
                     {"ma": "Mã có dấu Đ", "sl": 2}, {"ma": "X" * 60, "sl": 1000}]),
    }
    for ten, (phieu, ma_moi) in ca.items():
        vao = {"phieu": json_ok(phieu), "ma_moi": ma_moi, "ngay": NGAY.isoformat(), "thang_plan": THANG_PLAN,
               "thang_ban": kq["thang_ban"], "nguoi_de_nghi": "Nguyễn Văn A"}
        (FX / f"vao_{ten}.json").write_text(json.dumps(vao, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        out = FX / "py" / ten
        shutil.rmtree(out, ignore_errors=True)
        out.mkdir(parents=True)
        export.OUT_DIR = out
        files = xuat.ghi(vao["phieu"], ma_moi, ngay=NGAY, thang_plan=THANG_PLAN, thang_ban=kq["thang_ban"],
                         nguoi_de_nghi=vao["nguoi_de_nghi"])
        print(ten, files, file=sys.stderr)


if __name__ == "__main__":
    main()
