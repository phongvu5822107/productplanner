"""Golden cho khung P&L (rust/app/tests/pl.rs::pl_khop_python).

    python3 rust/parity/gen/tao_golden_pl.py

Ghi vào rust/app/tests/fixtures/pl/: master.xlsx (A giá vốn 40000, B 1000, C chưa có, D giá
vốn lẻ 12345.6, E trùng mã theo cách viết), pl_golden.json ({"ca": [{"dong", "kq"}]} —
`pl.tinh` của bản Python trên DB clone từ master.xlsx), py/<tên>.xlsx (pl.ghi_excel của ca
có xuất, ngày 24/10/2026). Chạy từ gốc repo.
"""
import json
import pathlib
import sys
import tempfile
from datetime import date
from unittest import mock

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))

from app import clone, db, export, pl  # noqa: E402
from tests.helpers import BASIC_HEADERS, COST_HEADERS, make_workbook, sku  # noqa: E402

OUT = GOC / "rust" / "app" / "tests" / "fixtures" / "pl"
VON = COST_HEADERS[0][1]


def d(ma, sl="", gia=""):
    return {"ma": ma, "sl": sl, "gia": gia}


CA = [
    [d("A", "100", "59,500"), d("XYZ", "1", "5")],
    [d("A", "", "50000"), d("A", "3", "")],
    [d("Model", "SL", "Giá"), d("A", "1", "1.500.000 ₫"), d("B", "2,5", "VND 300000"), d("C", "1", "10000")],
    [d("A", "1", "59.500 VNĐ"), d("A", "2", "₫59,500"), d("A", "3", " 59500 vnd "), d("A", "1", "2.957.000"),
     d("A", "1", "59.500 đ"), d("A", "1", "59500 VND")],
    [d("A", "-5", "50000"), d("A", "1", "0"), d("A", "0", "50000"), d("A", "1", "-100"), d("A", "abc", "1"),
     d("A", "1", "Giá"), d("A", "1", "1e3"), d("A", "١٢", "٣٤٥")],
    [d("", "", ""), d("", "2", "10"), d("  ", "", ""), d("A", "1", "50000"), d("a ", "1", "50000")],
    [{"ma": "A", "sl": 2, "gia": 50000}, {"ma": "B", "sl": 2.5, "gia": 900.5}, {"ma": 5, "sl": None, "gia": None},
     {"ma": "D", "sl": 3, "gia": 20000}, {"ma": "D", "sl": "1,478", "gia": "12.345,6"}],
    [d("B", "1", "900"), d("A", "1", "50000"), d("E-1", "1", "100"), d("e 1", "2", "100")],
    [d("=X", "1", "10"), d("#N/A", "1", "10"), d("XYZ", "2", "10000")],
    [d("C", "1", "10000"), d("XYZ", "1", "1")],
    [],
]
XUAT = [0, 2, 3, 6, 7, 8]


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "py").mkdir(exist_ok=True)
    for f in (OUT / "py").glob("*.xlsx"):
        f.unlink()
    master = OUT / "master.xlsx"
    make_workbook(master, [sku("A", **{VON: 40000}), sku("B", **{VON: 1000}), sku("C"), sku("D", **{VON: 12345.6}),
                           sku("E-1", **{VON: 50}), sku("E 1", **{VON: 70})],
                  headers=BASIC_HEADERS + COST_HEADERS)
    with tempfile.TemporaryDirectory() as tmp:
        conn = db.open_db(pathlib.Path(tmp) / "pp.db")
        r = clone.run(conn, str(master), trigger="test", force=True)
        assert r["status"] == "OK", r
        ra = []
        with mock.patch.object(export, "OUT_DIR", OUT / "py"):
            for i, dong in enumerate(CA):
                kq = pl.tinh(conn, dong)
                ten = pl.ghi_excel(kq, date(2026, 10, 24)) if i in XUAT else None
                ra.append({"dong": dong, "kq": kq, "file": ten})
        conn.close()
    (OUT / "pl_golden.json").write_text(json.dumps({"ca": ra}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(len(ra), "ca,", len(XUAT), "file")


if __name__ == "__main__":
    main()
