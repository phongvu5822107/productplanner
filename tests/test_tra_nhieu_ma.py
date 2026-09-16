"""Kiểm thử tra nhiều mã cùng lúc.

Tình huống có thật: một yêu cầu báo giá liệt kê hai chục mã, dán thẳng từ Excel
hoặc từ email. Thứ người dùng cần biết trước tiên **không phải** những mã tìm
thấy — mà là những mã KHÔNG có trong danh mục, vì đó là phần họ phải đi hỏi.

Nên phần lớn bài test ở đây xoay quanh `missing` và thứ tự trả về, chứ không
xoay quanh `items`.
"""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import api, clone, db, search  # noqa: E402
from tests.helpers import make_workbook, sku  # noqa: E402


class TraNhieuMaCase(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "master.xlsx"
        self.conn = db.open_db(":memory:")
        make_workbook(self.xlsx, [
            sku("TGM1NE-160L", brand="Tengen", **{"Giá List": 4186000}),
            sku("TGM1NE-250L", brand="Tengen", **{"Giá List": 6402000}),
            sku("MV520G1-4T0.75B", brand="Megmeet", **{"Giá List": 3163000}),
            sku("SZB022-UP1G220", brand="Shizuma"),
        ])
        clone.run(self.conn, str(self.xlsx), trigger="test")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def look(self, models):
        return search.lookup_many(self.conn, models)

    # -- cơ bản ------------------------------------------------------------

    def test_tra_duoc_nhieu_ma_mot_luot(self):
        r = self.look(["TGM1NE-160L", "MV520G1-4T0.75B"])
        self.assertEqual(len(r["items"]), 2)
        self.assertEqual(r["missing"], [])
        self.assertEqual(r["asked"], 2)

    def test_giu_nguyen_thu_tu_nguoi_dung_nhap(self):
        """Người dùng đối chiếu kết quả với danh sách gốc của họ dòng theo dòng.

        Sắp lại theo mã hay theo giá sẽ phá đúng việc đó.
        """
        asked = ["MV520G1-4T0.75B", "TGM1NE-250L", "TGM1NE-160L"]
        got = [i["product"]["model"] for i in self.look(asked)["items"]]
        self.assertEqual(got, asked)

    def test_giu_nguyen_van_nguoi_dung_go(self):
        """Trả lại đúng chuỗi đã nhập để họ dò được dòng nào trong danh sách."""
        r = self.look(["  tgm1ne-160l  "])
        self.assertEqual(r["items"][0]["input"], "tgm1ne-160l")
        self.assertEqual(r["items"][0]["product"]["model"], "TGM1NE-160L")

    # -- mã không có -------------------------------------------------------

    def test_ma_khong_co_duoc_bao_rieng(self):
        r = self.look(["TGM1NE-160L", "KHONG-TON-TAI", "XYZ-999"])
        self.assertEqual(len(r["items"]), 1)
        self.assertEqual(r["missing"], ["KHONG-TON-TAI", "XYZ-999"])

    def test_ma_khong_co_giu_nguyen_van_da_go(self):
        r = self.look(["  abc 123  "])
        self.assertEqual(r["missing"], ["abc 123"])

    def test_tat_ca_deu_khong_co(self):
        r = self.look(["A", "B", "C"])
        self.assertEqual(r["items"], [])
        self.assertEqual(len(r["missing"]), 3)

    # -- chuẩn hoá ---------------------------------------------------------

    def test_khop_bat_ke_hoa_thuong_va_khoang_trang(self):
        """Dán từ Excel hay từ email thường kèm khoảng trắng thừa."""
        for variant in ["tgm1ne-160l", "TGM1NE - 160L", "  TGM1NE-160L\t", "Tgm1Ne-160L"]:
            with self.subTest(variant=variant):
                self.assertEqual(len(self.look([variant])["items"]), 1)

    def test_bo_qua_dong_trong(self):
        """Dán danh sách hay dính dòng trắng ở đầu và cuối."""
        r = self.look(["", "  ", "TGM1NE-160L", "\t", None])
        self.assertEqual(r["asked"], 1)
        self.assertEqual(len(r["items"]), 1)

    # -- mã lặp trong danh sách nhập ---------------------------------------

    def test_ma_lap_chi_tra_mot_lan_va_duoc_bao(self):
        r = self.look(["TGM1NE-160L", "tgm1ne-160l", "TGM1NE-250L"])
        self.assertEqual(len(r["items"]), 2)
        self.assertEqual(r["duplicates"], ["tgm1ne-160l"])
        self.assertEqual(r["asked"], 2, "asked phải đếm sau khi bỏ trùng")

    def test_khong_co_ma_lap_thi_danh_sach_rong(self):
        self.assertEqual(self.look(["TGM1NE-160L"])["duplicates"], [])

    # -- giới hạn ----------------------------------------------------------

    def test_danh_sach_qua_dai_bi_cat_va_duoc_bao(self):
        """Dán nhầm cả một cột Excel là chuyện xảy ra thật."""
        r = self.look([f"MA-{i}" for i in range(search.MAX_LOOKUP + 30)])
        self.assertEqual(r["asked"], search.MAX_LOOKUP)
        self.assertEqual(r["overflow"], 30)

    def test_danh_sach_vua_gioi_han_khong_bao_tran(self):
        self.assertEqual(self.look(["TGM1NE-160L"])["overflow"], 0)

    def test_danh_sach_dai_khong_lam_vo_truy_van(self):
        """SQLite chỉ nhận 999 tham số một câu lệnh; phải chia nhỏ."""
        codes = [f"MA-{i}" for i in range(450)] + ["TGM1NE-160L"]
        r = self.look(codes)
        self.assertEqual(len(r["items"]), 1)
        self.assertEqual(len(r["missing"]), 450)

    # -- trường hợp biên ---------------------------------------------------

    def test_danh_sach_rong(self):
        for empty in ([], None):
            r = search.lookup_many(self.conn, empty)
            self.assertEqual(r["asked"], 0)
            self.assertEqual(r["items"], [])
            self.assertEqual(r["missing"], [])

    def test_tra_ve_du_truong_cua_san_pham(self):
        p = self.look(["TGM1NE-160L"])["items"][0]["product"]
        for key in ("sku_id", "model", "brand", "list_price", "extra"):
            self.assertIn(key, p)

    def test_sku_da_roi_khoi_excel_coi_nhu_khong_tim_thay(self):
        """Giá của SKU đã rời là giá cũ. Trả nó về là để một báo giá gửi đi
        mang giá của mặt hàng đã bỏ — nên nó rơi vào `missing` như mã gõ sai."""
        make_workbook(self.xlsx, [sku("TGM1NE-160L", brand="Tengen")])
        clone.run(self.conn, str(self.xlsx), trigger="test")
        r = self.look(["MV520G1-4T0.75B", "TGM1NE-160L"])
        self.assertEqual([i["input"] for i in r["items"]], ["TGM1NE-160L"])
        self.assertEqual(r["missing"], ["MV520G1-4T0.75B"])

    def test_ky_tu_dac_biet_khong_lam_vo_truy_van(self):
        for bad in ["'; DROP TABLE products; --", '"', "%", "_", "*", "\\"]:
            with self.subTest(bad=bad):
                search.lookup_many(self.conn, [bad])
        self.assertEqual(
            self.conn.execute("SELECT COUNT(*) c FROM products").fetchone()["c"], 4)

    def test_khong_ghi_gi_vao_database(self):
        before = self.conn.execute("SELECT COUNT(*) c FROM products").fetchone()["c"]
        self.look(["TGM1NE-160L", "KHONG-CO"])
        self.assertEqual(
            self.conn.execute("SELECT COUNT(*) c FROM products").fetchone()["c"], before)

    # -- định tuyến --------------------------------------------------------

    def test_route_ton_tai(self):
        result, code = api.handle(self.conn, "lookup_many", {"models": ["TGM1NE-160L"]})
        self.assertEqual(code, 200)
        self.assertEqual(len(result["items"]), 1)

    def test_route_thieu_tham_so_khong_no(self):
        result, code = api.handle(self.conn, "lookup_many", {})
        self.assertEqual(code, 200)
        self.assertEqual(result["asked"], 0)


if __name__ == "__main__":
    unittest.main()
