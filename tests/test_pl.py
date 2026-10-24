"""Khung P&L — tính thành tiền, giá vốn, tổng, VAT, profit (app/pl.py).

Master mockup: A giá vốn 40000, B giá vốn 1000, C chưa có giá vốn.
Xem spec docs/superpowers/specs/2026-10-24-pl-design.md.
"""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import clone, db, pl  # noqa: E402
from tests.helpers import BASIC_HEADERS, COST_HEADERS, make_workbook, sku  # noqa: E402

VON = COST_HEADERS[0][1]


def dung_master(tmp):
    """DB đã clone Master mockup ba mã A / B / C."""
    xlsx = Path(tmp) / "master.xlsx"
    make_workbook(xlsx, [sku("A", **{VON: 40000}), sku("B", **{VON: 1000}), sku("C")],
                  headers=BASIC_HEADERS + COST_HEADERS)
    conn = db.open_db(Path(tmp) / "pp.db")
    r = clone.run(conn, str(xlsx), trigger="test", force=True)
    assert r["status"] == "OK", r
    return conn


def d(ma, sl="", gia=""):
    return {"ma": ma, "sl": sl, "gia": gia}


class TestTinh(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.conn = dung_master(self.tmp)

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def tinh(self, *dong):
        return pl.tinh(self.conn, list(dong))

    def test_tinh_dong_va_tong(self):
        kq = self.tinh(d("A", "100", "59,500"))
        x = kq["dong"][0]
        self.assertEqual(x["trang_thai"], "tinh")
        self.assertEqual(x["thanh_tien"], 5_950_000)
        self.assertEqual(x["gia_von"], 40000)
        self.assertEqual(x["thanh_tien_von"], 4_000_000)
        self.assertEqual(x["model"], "A")
        self.assertEqual(kq["vat"], 0.08)
        mong = {"ban": 5950000, "von": 4000000, "vat_ban": 476000, "vat_von": 320000,
                "ban_gom_vat": 6426000, "von_gom_vat": 4320000, "profit": 1950000,
                "pct": 1950000 / 5950000}
        self.assertEqual(set(kq["tong"]), set(mong))
        for k, v in mong.items():
            self.assertAlmostEqual(kq["tong"][k], v, places=6, msg=k)
        self.assertEqual(kq["chua_tinh"], 0)

    def test_sl_trong_la_1_co_sl_thieu_gia_khong_tinh(self):
        kq = self.tinh(d("A", "", "50000"), d("A", "3", ""))
        a, b = kq["dong"]
        self.assertEqual(a["sl"], 1)
        self.assertEqual(a["trang_thai"], "tinh")
        self.assertEqual(a["thanh_tien"], 50000)
        self.assertEqual(b["trang_thai"], "chua_gia")
        self.assertEqual(b["ghi_chu"], "Chưa có giá báo")
        self.assertEqual(b["sl"], 3)
        self.assertIsNone(b["thanh_tien"])
        self.assertIsNone(b["gia_von"])
        self.assertIsNone(b["thanh_tien_von"])
        self.assertEqual(kq["tong"]["ban"], 50000)
        self.assertEqual(kq["tong"]["von"], 40000)
        self.assertEqual(kq["chua_tinh"], 1)

    def test_khong_master_va_chua_von_khong_vao_tong_nao(self):
        kq = self.tinh(d("A", "2", "50000"), d("XYZ", "1", "10000"), d("C", "1", "10000"))
        _, x, c = kq["dong"]
        self.assertEqual(x["trang_thai"], "khong_master")
        self.assertEqual(x["ghi_chu"], "Không có trong Master")
        self.assertIsNone(x["model"])
        self.assertEqual(c["trang_thai"], "chua_von")
        self.assertEqual(c["ghi_chu"], "Chưa có giá vốn")
        for r in (x, c):
            self.assertIsNone(r["thanh_tien"])
            self.assertIsNone(r["gia_von"])
            self.assertIsNone(r["thanh_tien_von"])
        self.assertEqual(kq["chua_tinh"], 2)
        self.assertEqual(kq["tong"]["ban"], 100000)
        self.assertEqual(kq["tong"]["von"], 80000)
        self.assertAlmostEqual(kq["tong"]["profit"], 20000)

    def test_dong_tieu_de_excel(self):
        kq = self.tinh(d("Model", "SL", "Giá"), d("A", "1", "50000"))
        x = kq["dong"][0]
        self.assertEqual(x["trang_thai"], "loi")
        self.assertEqual(x["ghi_chu"], "SL không hợp lệ")
        self.assertIsNone(x["thanh_tien"])
        self.assertEqual(kq["tong"]["ban"], 50000)

    def test_gia_dinh_dang_tien(self):
        for s in ("59,500 ₫", "₫59,500", "59.500 đ", "59500 VND", "59.500 VNĐ", " 59500 vnd "):
            self.assertEqual(pl.doc_gia(s), 59500, s)
        self.assertEqual(pl.doc_gia("2.957.000"), 2957000)
        self.assertIsNone(pl.doc_gia("Giá"))
        self.assertIsNone(pl.doc_gia(""))

    def test_khop_khong_phan_biet_hoa_khoang_trang(self):
        kq = self.tinh(d("a ", "1", "50000"))
        x = kq["dong"][0]
        self.assertEqual(x["trang_thai"], "tinh")
        self.assertEqual(x["ma"], "a ")
        self.assertEqual(x["model"], "A")
        self.assertEqual(x["hang"], "Tengen")

    def test_ma_trung_giu_hai_dong(self):
        kq = self.tinh(d("A", "1", "50000"), d("A", "2", "60000"))
        self.assertEqual([x["stt"] for x in kq["dong"]], [1, 2])
        self.assertEqual([x["trang_thai"] for x in kq["dong"]], ["tinh", "tinh"])
        self.assertEqual(kq["tong"]["ban"], 170000)

    def test_so_am_hoac_0(self):
        kq = self.tinh(d("A", "-5", "50000"), d("A", "1", "0"), d("A", "0", "50000"),
                       d("A", "1", "-100"))
        self.assertEqual([x["trang_thai"] for x in kq["dong"]], ["loi"] * 4)
        self.assertEqual([x["ghi_chu"] for x in kq["dong"]],
                         ["SL không hợp lệ", "Giá báo không hợp lệ",
                          "SL không hợp lệ", "Giá báo không hợp lệ"])
        self.assertEqual(kq["tong"]["ban"], 0)
        self.assertEqual(kq["tong"]["pct"], 0)

    def test_lo_khi_gia_thap_hon_von(self):
        kq = self.tinh(d("B", "1", "900"), d("A", "1", "50000"))
        self.assertIs(kq["dong"][0]["lo"], True)
        self.assertIs(kq["dong"][1]["lo"], False)

    def test_thieu_model(self):
        kq = self.tinh(d("", "", ""), d("", "2", "10"), d("  ", "", ""), d("A", "1", "50000"))
        self.assertEqual(len(kq["dong"]), 2)
        x = kq["dong"][0]
        self.assertEqual(x["stt"], 1)
        self.assertEqual(x["trang_thai"], "loi")
        self.assertEqual(x["ghi_chu"], "Thiếu Model")
        self.assertEqual(kq["dong"][1]["stt"], 2)

    def test_so_dang_so_tu_api(self):
        kq = self.tinh({"ma": "A", "sl": 2, "gia": 50000})
        self.assertEqual(kq["dong"][0]["thanh_tien"], 100000)

    def test_ma_roi_master_la_khong_master(self):
        self.conn.execute("UPDATE products SET is_present = 0 WHERE model = 'B'")
        kq = self.tinh(d("B", "1", "900"))
        self.assertEqual(kq["dong"][0]["trang_thai"], "khong_master")


if __name__ == "__main__":
    unittest.main()
