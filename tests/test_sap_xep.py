"""Kiểm thử sắp xếp theo cột.

Ba nhóm rủi ro, mỗi nhóm là lý do riêng để bộ test này tồn tại:

1. **Ô trống.** Khoảng hai phần ba trong 55 cột trống ở mỗi SKU. Sắp xếp đúng
   về SQL nhưng đổ dòng trống lên đầu là sắp xếp vô dụng.
2. **Phân trang.** ORDER BY không xác định + LIMIT/OFFSET = dòng lặp và dòng bị
   bỏ sót khi Tải thêm. Đây là loại lỗi chỉ hiện ra khi có dữ liệu thật.
3. **Nội suy SQL.** Tên cột không tham số hoá được, nên khoá sắp xếp bị ghép
   thẳng vào câu lệnh. Whitelist là thứ duy nhất chặn giữa người dùng và SQL.
"""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import clone, db, search  # noqa: E402
from tests.helpers import make_workbook, sku  # noqa: E402


class SapXepCase(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "master.xlsx"
        self.conn = db.open_db(":memory:")
        # Ba SKU có FOB, hai SKU không — đủ để phân biệt "trống xuống cuối" với
        # "trống coi như 0".
        make_workbook(self.xlsx, [
            sku("BBB-200", brand="Tengen", **{"FOB": 50}),
            sku("AAA-100", brand="Tengen", **{"FOB": 300}),
            sku("DDD-400", brand="Megmeet"),
            sku("CCC-300", brand="Megmeet", **{"FOB": 120}),
            sku("EEE-500", brand="Shizuma"),
        ])
        clone.run(self.conn, str(self.xlsx), trigger="test")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def order(self, **kw):
        return [i["model"] for i in search.search(self.conn, **kw)["items"]]

    # -- mặc định ----------------------------------------------------------

    def test_mac_dinh_sap_theo_model(self):
        self.assertEqual(self.order(),
                         ["AAA-100", "BBB-200", "CCC-300", "DDD-400", "EEE-500"])

    def test_model_giam_dan(self):
        self.assertEqual(self.order(order="model", direction="desc"),
                         ["EEE-500", "DDD-400", "CCC-300", "BBB-200", "AAA-100"])

    # -- ô trống xuống cuối ------------------------------------------------

    def test_o_trong_xuong_cuoi_khi_tang_dan(self):
        got = self.order(order="fob_usd", direction="asc")
        self.assertEqual(got[:3], ["BBB-200", "CCC-300", "AAA-100"])
        self.assertEqual(sorted(got[3:]), ["DDD-400", "EEE-500"])

    def test_o_trong_van_xuong_cuoi_khi_giam_dan(self):
        """Điểm mấu chốt: đảo chiều KHÔNG được kéo ô trống lên đầu."""
        got = self.order(order="fob_usd", direction="desc")
        self.assertEqual(got[:3], ["AAA-100", "CCC-300", "BBB-200"])
        self.assertEqual(sorted(got[3:]), ["DDD-400", "EEE-500"])

    def test_chuoi_rong_tinh_la_o_trong(self):
        """Excel sinh ra cả NULL lẫn chuỗi rỗng; hai thứ phải cùng xuống cuối."""
        self.conn.execute("UPDATE products SET note='' WHERE model='AAA-100'")
        self.conn.execute("UPDATE products SET note='xyz' WHERE model='EEE-500'")
        self.conn.commit()
        self.assertEqual(self.order(order="note", direction="asc")[0], "EEE-500")

    # -- sắp xếp số vs chuỗi -----------------------------------------------

    def test_cot_so_sap_theo_gia_tri_khong_theo_chuoi(self):
        """Sắp theo chuỗi thì 300 < 50. Đây là lỗi kinh điển khi cột số bị ép text."""
        got = self.order(order="fob_usd", direction="asc")[:3]
        self.assertEqual(got, ["BBB-200", "CCC-300", "AAA-100"])

    def test_cot_chu_khong_phan_biet_hoa_thuong(self):
        self.conn.execute("UPDATE products SET product_name='zebra' WHERE model='AAA-100'")
        self.conn.execute("UPDATE products SET product_name='Apple' WHERE model='BBB-200'")
        self.conn.commit()
        got = self.order(order="product_name", direction="asc")
        self.assertEqual(got[0], "BBB-200")
        self.assertEqual(got[-1], "AAA-100")

    # -- phân trang ổn định ------------------------------------------------

    def test_phan_trang_khong_lap_khong_sot(self):
        seen = []
        for off in range(0, 5, 2):
            seen += self.order(order="brand", direction="asc", limit=2, offset=off)
        self.assertEqual(len(seen), 5)
        self.assertEqual(len(set(seen)), 5, "có dòng bị lặp giữa các trang")

    def test_gia_tri_bang_nhau_van_co_thu_tu_xac_dinh(self):
        """Ba SKU cùng hãng Tengen phải luôn ra cùng một thứ tự."""
        a = self.order(order="brand", direction="asc")
        b = self.order(order="brand", direction="asc")
        self.assertEqual(a, b)

    # -- an toàn -----------------------------------------------------------

    def test_khoa_sap_xep_la_khong_cham_duoc_vao_sql(self):
        doc = ["'; DROP TABLE products; --",
               "model; DELETE FROM products",
               'p."model" UNION SELECT 1',
               "khong_ton_tai",
               "",
               None,
               "extra"]
        for bad in doc:
            got = search.search(self.conn, order=bad)
            self.assertEqual(got["total"], 5)
        self.assertEqual(
            self.conn.execute("SELECT COUNT(*) c FROM products").fetchone()["c"], 5)

    def test_chieu_la_roi_ve_tang_dan(self):
        for bad in ["DESC; DROP TABLE products", "ascending", "", None, 1]:
            got = search.search(self.conn, order="model", direction=bad)
            self.assertEqual(got["direction"], "asc")
            self.assertEqual([i["model"] for i in got["items"]][0], "AAA-100")

    def test_ket_qua_bao_lai_khoa_dang_dung(self):
        got = search.search(self.conn, order="fob_usd", direction="desc")
        self.assertEqual(got["order"], "fob_usd")
        self.assertEqual(got["direction"], "desc")

    # -- kết hợp với lọc và tìm kiếm ---------------------------------------

    def test_sap_xep_giu_nguyen_khi_co_bo_loc(self):
        got = self.order(order="fob_usd", direction="desc",
                         filters={"brand": "Tengen"})
        self.assertEqual(got, ["AAA-100", "BBB-200"])

    def test_sap_xep_hoat_dong_cung_tu_khoa_tim_kiem(self):
        got = self.order(query="thiết bị", order="fob_usd", direction="asc")
        self.assertEqual(got[0], "BBB-200")


if __name__ == "__main__":
    unittest.main()
