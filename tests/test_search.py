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



class TestDauCauTrongTuKhoa(unittest.TestCase):
    """Dấu câu trong từ khoá phải TÁCH token, không được hàn hai từ vào nhau.

    FTS5 dùng tokenizer `unicode61`: nó cắt chuỗi ở MỌI ký tự không phải chữ
    hay số. Mã thật `TGM1N-1250M/3300 1000A(small volumn)` vào index thành sáu
    token rời: tgm1n · 1250m · 3300 · 1000a · small · volumn.

    Bộ dựng truy vấn phải cắt ở đúng những chỗ ấy. Xoá dấu câu đi thì
    `1000A(small` thành `1000Asmall` — một token không tồn tại ở đâu cả, và
    người dùng copy nguyên tên mã từ catalogue ra không tìm thấy gì.
    """

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "master.xlsx"
        self.conn = db.open_db(":memory:")
        make_workbook(self.xlsx, [
            sku("TGM1N-1250M/3300 1000A(small volumn)", brand="Tengen"),
            sku("BH(SDH)-0.66 100 1000/5 Class 0.5", brand="Tengen"),
            sku("MV820G1-2S0.4B", brand="Megmeet"),
        ])
        clone.run(self.conn, str(self.xlsx), trigger="test")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def tim(self, q):
        return sorted(i["model"] for i in search.search(self.conn, query=q)["items"])

    def test_dan_nguyen_ma_co_ngoac_khong_cach(self):
        self.assertEqual(self.tim("TGM1N-1250M/3300 1000A(small volumn)"),
                         ["TGM1N-1250M/3300 1000A(small volumn)"])

    def test_co_hay_khong_co_dau_cach_truoc_ngoac_deu_ra_nhu_nhau(self):
        """Một dấu cách thừa hay thiếu không được đổi kết quả."""
        self.assertEqual(self.tim("1000A(small volumn)"),
                         self.tim("1000A (small volumn)"))
        self.assertEqual(len(self.tim("1000A(small volumn)")), 1)

    def test_ma_nhieu_dau_cau_lien_tiep(self):
        self.assertEqual(self.tim("BH(SDH)-0.66"),
                         ["BH(SDH)-0.66 100 1000/5 Class 0.5"])

    def test_fts_query_khong_han_hai_tu_vao_nhau(self):
        """Kiểm thẳng bộ dựng truy vấn: `1000Asmall` là dấu hiệu của lỗi cũ."""
        expr = search._fts_query("1000A(small volumn)")
        self.assertNotIn("1000Asmall", expr)

    def test_dau_cau_van_tach_du_nam_giua_hai_chu_so(self):
        self.assertEqual(self.tim("1000/5"), ["BH(SDH)-0.66 100 1000/5 Class 0.5"])

    def test_tu_khoa_toan_dau_cau_khong_lam_vo_truy_van(self):
        """`search()` phải trả về kết quả, không ném lỗi cú pháp FTS."""
        for q in ("((", "---", "/ . -"):
            with self.subTest(tu_khoa=q):
                self.assertIsInstance(search.search(self.conn, query=q)["total"], int)


if __name__ == "__main__":
    unittest.main()
