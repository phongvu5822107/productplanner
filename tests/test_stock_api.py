"""API tồn kho: danh sách, lịch sử một SKU, tổng hợp."""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import api, clone, db, overview, stock  # noqa: E402
from tests.helpers import PRICE_NK_HEADERS, STOCK_HEADERS, make_workbook, sku  # noqa: E402


def ton(mb=None, mn=None, tong=None):
    d = {}
    if mb is not None: d["Miền bắc"] = mb
    if mn is not None: d["Miền Nam"] = mn
    if tong is not None: d["Tổng"] = tong
    return d


class StockCase(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "master.xlsx"
        self.conn = db.open_db(":memory:")
        self.rows = [
            sku("AAA-1", brand="Tengen",  **ton(5, 2, 7)),
            sku("BBB-2", brand="Megmeet", **ton(0, 9, 9), **{"Sản phẩm": "Biến tần lớn"}),
            sku("CCC-3", brand="Tengen",  **ton(mn=1)),          # Tổng trống
            sku("DDD-4", brand="Tengen"),                         # không có tồn
            sku("EEE-5", brand="Tengen",  **ton(1, 3, 4), **{"Sản phẩm": "Ổ CẮM ĐIỆN"}),
        ]
        make_workbook(self.xlsx, self.rows, extra_headers=STOCK_HEADERS)
        clone.run(self.conn, str(self.xlsx), trigger="test")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def call(self, name, payload=None):
        result, code = api.handle(self.conn, name, payload or {})
        self.assertEqual(code, 200, result)
        return result

    def models(self, res):
        return [it["model"] for it in res["items"]]


class TestDanhSach(StockCase):
    def test_chi_sku_co_it_nhat_mot_o(self):
        res = stock.list_stock(self.conn)
        self.assertEqual(res["total"], 4)
        self.assertNotIn("DDD-4", self.models(res))

    def test_mac_dinh_tong_giam_dan_null_cuoi(self):
        self.assertEqual(self.models(stock.list_stock(self.conn)), ["BBB-2", "AAA-1", "EEE-5", "CCC-3"])

    def test_tang_dan_null_van_cuoi(self):
        res = stock.list_stock(self.conn, direction="asc")
        self.assertEqual(self.models(res), ["EEE-5", "AAA-1", "BBB-2", "CCC-3"])

    def test_sap_theo_mb_mn_model(self):
        self.assertEqual(self.models(stock.list_stock(self.conn, order="mb")),
                         ["AAA-1", "EEE-5", "BBB-2", "CCC-3"])
        self.assertEqual(self.models(stock.list_stock(self.conn, order="mn")),
                         ["BBB-2", "EEE-5", "AAA-1", "CCC-3"])
        self.assertEqual(self.models(stock.list_stock(self.conn, order="model", direction="asc")),
                         ["AAA-1", "BBB-2", "CCC-3", "EEE-5"])

    def test_order_la_thi_ve_total(self):
        res = stock.list_stock(self.conn, order="DROP TABLE", direction="sideways")
        self.assertEqual(self.models(res), ["BBB-2", "AAA-1", "EEE-5", "CCC-3"])

    def test_loc_theo_model_va_ten(self):
        self.assertEqual(self.models(stock.list_stock(self.conn, q="bbb")), ["BBB-2"])
        self.assertEqual(self.models(stock.list_stock(self.conn, q="biến tần")), ["BBB-2"])
        self.assertEqual(stock.list_stock(self.conn, q="zzz")["total"], 0)

    def test_loc_khong_phan_biet_hoa_thuong_tieng_viet(self):
        # LIKE của SQLite chỉ gập ASCII: "ổ cắm" không khớp "Ổ CẮM ĐIỆN".
        self.assertEqual(self.models(stock.list_stock(self.conn, q="ổ cắm")), ["EEE-5"])
        self.assertEqual(self.models(stock.list_stock(self.conn, q="Ổ CẮM")), ["EEE-5"])

    def test_loc_chi_khoang_trang_la_khong_loc(self):
        res = stock.list_stock(self.conn, q="   ")
        self.assertEqual(res["total"], stock.list_stock(self.conn)["total"])

    def test_phan_trang_va_kep_limit(self):
        res = stock.list_stock(self.conn, limit=2, offset=0)
        self.assertEqual(len(res["items"]), 2)
        self.assertEqual(res["total"], 4)
        res2 = stock.list_stock(self.conn, limit=2, offset=2)
        self.assertEqual(self.models(res2), ["EEE-5", "CCC-3"])
        self.assertEqual(stock.list_stock(self.conn, limit=0)["limit"], 1)
        self.assertEqual(stock.list_stock(self.conn, limit=9999)["limit"], 500)

    def test_hinh_dang_item(self):
        it = stock.list_stock(self.conn, q="AAA")["items"][0]
        self.assertEqual(set(it), {"sku_id", "brand", "model", "product_name",
                                   "stock_mb", "stock_mn", "stock_total"})

    def test_sku_da_roi_khong_hien(self):
        make_workbook(self.xlsx, self.rows[1:], extra_headers=STOCK_HEADERS)
        clone.run(self.conn, str(self.xlsx), trigger="test")
        self.assertNotIn("AAA-1", self.models(stock.list_stock(self.conn)))

    def test_route_stock(self):
        res = self.call("stock", {"q": "aaa", "order": "mb", "direction": "asc", "limit": 10})
        self.assertEqual(self.models(res), ["AAA-1"])


class TestLichSuVaTongHop(StockCase):
    def test_product_co_stock_history_moi_nhat_truoc(self):
        sku_id = self.conn.execute("SELECT sku_id FROM products WHERE model='AAA-1'").fetchone()["sku_id"]
        rows = list(self.rows)
        rows[0] = sku("AAA-1", brand="Tengen", **ton(6, 2, 8))
        make_workbook(self.xlsx, rows, extra_headers=STOCK_HEADERS)
        clone.run(self.conn, str(self.xlsx), trigger="test")
        detail = self.call("product", {"sku_id": sku_id})
        h = detail["stock_history"]
        self.assertEqual(len(h), 2)
        self.assertEqual((h[0]["old_mb"], h[0]["new_mb"]), (5.0, 6.0))
        self.assertIsNone(h[1]["old_mb"])
        self.assertIn("started_at", h[0])
        self.assertIn("history", detail)      # khoá cũ vẫn còn

    def test_overview_stock(self):
        d = overview.build(self.conn)
        self.assertEqual(d["stock"], {"skus": 3, "total_mb": 6.0, "total_mn": 15.0,
                                      "value_total": 0})

    def test_overview_stock_khong_co_gi(self):
        conn = db.open_db(":memory:")
        try:
            self.assertEqual(overview.build(conn)["stock"],
                             {"skus": 0, "total_mb": 0, "total_mn": 0, "value_total": 0})
        finally:
            conn.close()

    def test_runs_co_stock_changed(self):
        res = self.call("runs")
        self.assertEqual(res["items"][0]["stock_changed"], 4)


class TestGiaTriTonKho(unittest.TestCase):
    """Tiền vốn đang nằm trong kho: Giá NK (VND) × Tổng SL tồn."""

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "master.xlsx"
        self.conn = db.open_db(":memory:")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def dung(self, rows):
        make_workbook(self.xlsx, rows,
                      extra_headers=STOCK_HEADERS + PRICE_NK_HEADERS)
        clone.run(self.conn, str(self.xlsx), trigger="test")

    def test_value_total_bang_tong_gia_nhan_ton(self):
        self.dung([
            sku("A-1", brand="Tengen", **ton(2, 3, 5), **{"Giá NK (VND)": 1000}),
            sku("B-2", brand="Tengen", **ton(0, 4, 4), **{"Giá NK (VND)": 250}),
        ])
        self.assertEqual(stock.summary(self.conn)["value_total"], 5 * 1000 + 4 * 250)

    def test_ton_bang_0_khong_cong_gi(self):
        """Tồn 0 là ô đã điền, khác ô trống — nhưng giá trị vẫn là 0 đồng."""
        self.dung([sku("A-1", brand="Tengen", **ton(0, 0, 0), **{"Giá NK (VND)": 9999})])
        self.assertEqual(stock.summary(self.conn)["value_total"], 0)

    def test_o_trong_khong_lam_vo_tong(self):
        """SKU thiếu tồn hoặc thiếu giá đều đóng góp 0, không phải None."""
        self.dung([
            sku("A-1", brand="Tengen", **ton(1, 1, 2), **{"Giá NK (VND)": 500}),
            sku("B-2", brand="Tengen"),
            sku("C-3", brand="Tengen", **ton(9, 9, 18)),
            sku("D-4", brand="Tengen", **{"Giá NK (VND)": 700}),
        ])
        self.assertEqual(stock.summary(self.conn)["value_total"], 2 * 500)

    def test_sku_da_roi_excel_khong_duoc_tinh(self):
        self.dung([
            sku("A-1", brand="Tengen", **ton(1, 1, 2), **{"Giá NK (VND)": 500}),
            sku("B-2", brand="Tengen", **ton(5, 5, 10), **{"Giá NK (VND)": 100}),
        ])
        self.dung([sku("A-1", brand="Tengen", **ton(1, 1, 2), **{"Giá NK (VND)": 500})])
        self.assertEqual(stock.summary(self.conn)["value_total"], 2 * 500)

    def test_database_rong_tra_ve_0(self):
        empty = db.open_db(":memory:")
        try:
            self.assertEqual(stock.summary(empty)["value_total"], 0)
        finally:
            empty.close()
