"""Trạng thái tồn kho: lọc, facets, và dữ liệu biểu đồ Tổng quan."""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import clone, db, overview, search, stock  # noqa: E402
from tests.helpers import PRICE_NK_HEADERS, STOCK_HEADERS, make_workbook, sku  # noqa: E402

HDR = STOCK_HEADERS + PRICE_NK_HEADERS + [(72, "Trạng thái")]


def dong(model, tt, ton, gia=100):
    d = {"Giá NK (VND)": gia}
    if tt is not None:
        d["Trạng thái"] = tt
    if ton is not None:
        d["Tổng"] = ton
        d["Miền bắc"] = ton
    return sku(model, **d)


class TrangThaiCase(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "m.xlsx"
        self.conn = db.open_db(":memory:")
        rows = [
            dong("A-1", "TỒN CHẾT", 10),         # 1000
            dong("B-2", "TỒN CHẾT", 5),          # 500
            dong("C-3", "DƯ", 20, gia=200),      # 4000
            dong("D-4", "NGỦ", 0),               # tồn 0 → ngoài biểu đồ
            dong("E-5", None, 1, gia=50),        # không trạng thái → 50
            dong("F-6", "DƯ", None),             # không có ô tồn
        ]
        make_workbook(self.xlsx, rows + [dong("G-7", "TỒN CHẾT", 3)], extra_headers=HDR)
        clone.run(self.conn, str(self.xlsx), trigger="test")
        make_workbook(self.xlsx, rows, extra_headers=HDR)      # G-7 rời Excel
        clone.run(self.conn, str(self.xlsx), trigger="test", force=True)

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def n(self, f):
        return stock.list_stock(self.conn, filters=f)["total"]

    def test_loc_trang_thai_va_ton_duong(self):
        self.assertEqual(self.n({"status": "TỒN CHẾT"}), 2)                  # G-7 đã rời
        self.assertEqual(self.n({"status": "NGỦ"}), 1)
        self.assertEqual(self.n({"status": "NGỦ", "stock": "pos"}), 0)
        self.assertEqual(self.n({"missing": "sale_status", "stock": "pos"}), 1)

    def test_loc_trang_thai_o_khung_ket_qua(self):
        r = search.search(self.conn, query="", filters={"status": "DƯ"})
        self.assertEqual(sorted(i["model"] for i in r["items"]), ["C-3", "F-6"])

    def test_stock_la_gia_tri_la_bi_bo_qua(self):
        base = stock.list_stock(self.conn)["total"]
        self.assertEqual(self.n({"stock": "x"}), base)

    def test_facets_co_trang_thai(self):
        f = {d["value"]: d["count"] for d in search.facets(self.conn)["sale_status"]}
        self.assertEqual(f, {"TỒN CHẾT": 2, "DƯ": 2, "NGỦ": 1})


    def test_bieu_do_chi_dem_ton_duong_sap_theo_gia_tri(self):
        self.assertEqual(overview.statuses(self.conn), [
            {"status": "DƯ", "total": 1, "stock_value": 4000},
            {"status": "TỒN CHẾT", "total": 2, "stock_value": 1500},
            {"status": None, "total": 1, "stock_value": 50},
        ])

    def test_tong_bieu_do_bang_tile_tong_gia_tri(self):
        tong = sum(r["stock_value"] for r in overview.statuses(self.conn))
        self.assertEqual(tong, stock.summary(self.conn)["value_total"])

    def test_so_sku_moi_dong_bang_so_dong_khi_bam(self):
        """Bấm một dòng mở Tồn kho với locCua() — hai con số phải bằng nhau."""
        for r in overview.statuses(self.conn):
            f = ({"missing": "sale_status", "stock": "pos"} if r["status"] is None
                 else {"status": r["status"], "stock": "pos"})
            self.assertEqual(self.n(f), r["total"], r["status"])

    def test_build_co_statuses(self):
        self.assertIn("statuses", overview.build(self.conn))

    def test_chua_clone_thi_rong(self):
        c = db.open_db(":memory:")
        try:
            self.assertEqual(overview.statuses(c), [])
        finally:
            c.close()

if __name__ == "__main__":
    unittest.main()
