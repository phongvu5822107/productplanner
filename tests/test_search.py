"""Kiểm thử tìm kiếm và lọc."""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import clone, db, search  # noqa: E402
from tests.helpers import make_workbook, sku  # noqa: E402


class SearchCase(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "master.xlsx"
        self.conn = db.open_db(":memory:")
        make_workbook(self.xlsx, [
            sku("TGM1NE-160L", brand="Tengen", **{"Mô tả": "Aptomat khối 160A",
                                                  "Giá List": 1000}),
            sku("MV820G1-2S0.4B", brand="Megmeet", **{"Mô tả": "Biến tần 220V"}),
            sku("SZB022-UP1G220", brand="Shizuma", **{"Mô tả": "Đèn báo xanh"}),
        ])
        clone.run(self.conn, str(self.xlsx), trigger="test")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def models(self, result):
        return sorted(i["model"] for i in result["items"])

    def test_khong_co_tu_khoa_thi_tra_het(self):
        self.assertEqual(search.search(self.conn)["total"], 3)

    def test_tim_theo_tien_to_ma(self):
        r = search.search(self.conn, "TGM")
        self.assertEqual(self.models(r), ["TGM1NE-160L"])

    def test_tim_theo_mo_ta(self):
        r = search.search(self.conn, "biến")
        self.assertEqual(self.models(r), ["MV820G1-2S0.4B"])

    def test_loc_theo_hang(self):
        r = search.search(self.conn, filters={"brand": "Shizuma"})
        self.assertEqual(self.models(r), ["SZB022-UP1G220"])

    def test_loc_thieu_gia_list(self):
        r = search.search(self.conn, filters={"missing": "list_price"})
        self.assertEqual(len(r["items"]), 2)

    def test_sku_da_roi_khong_bao_gio_hien(self):
        """SKU đã rời Excel bị loại khỏi MỌI đường tra cứu, kể cả khi client
        còn gửi bộ lọc presence cũ."""
        make_workbook(self.xlsx, [sku("TGM1NE-160L", brand="Tengen")])
        clone.run(self.conn, str(self.xlsx), trigger="test")
        self.assertEqual(search.search(self.conn)["total"], 1)
        self.assertEqual(search.search(self.conn, filters={"presence": "gone"})["total"], 1)
        self.assertEqual(search.search(self.conn, filters={"presence": "all"})["total"], 1)
        self.assertEqual(search.search(self.conn, "biến")["total"], 0)

    def test_facets_chi_dem_sku_dang_co(self):
        make_workbook(self.xlsx, [sku("TGM1NE-160L", brand="Tengen")])
        clone.run(self.conn, str(self.xlsx), trigger="test")
        f = search.facets(self.conn)
        self.assertEqual([b["value"] for b in f["brand"]], ["Tengen"])

    def test_get_sku_da_roi_tra_none(self):
        make_workbook(self.xlsx, [sku("TGM1NE-160L", brand="Tengen")])
        clone.run(self.conn, str(self.xlsx), trigger="test")
        gone = self.conn.execute(
            "SELECT sku_id FROM products WHERE is_present=0").fetchone()["sku_id"]
        self.assertIsNone(search.get(self.conn, gone))
        self.assertIsNone(search.get_by_model(self.conn, "MV820G1-2S0.4B"))

    def test_facets_dem_dung(self):
        f = search.facets(self.conn)
        self.assertEqual(len(f["brand"]), 3)

    def test_ky_tu_dac_biet_khong_lam_vo_truy_van(self):
        for q in ['"', "*", "AND OR", "^%$#", "MV820G1-2S0.4B"]:
            search.search(self.conn, q)

    def test_lay_theo_ma_bo_qua_khoang_trang(self):
        self.assertIsNotNone(search.get_by_model(self.conn, " tgm1ne-160l "))


if __name__ == "__main__":
    unittest.main()
