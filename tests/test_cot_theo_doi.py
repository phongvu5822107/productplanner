"""Bảy cột theo dõi và năm cột lõi mới rời khỏi extra."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import columns as C  # noqa: E402

NAM_COT_MOI = {
    "pct_ship": "% Chi phí vận chuyển\n(từ kho đến khách hàng)",
    "pct_sales_staff": "% Chi phí lương nhân sự trực tiếp bán hàng",
    "pct_marketing": "% Chi phí Marketing",
    "pct_other": "% Chi phí khác (dịch vụ, commission...)",
    "list_factor": "Hệ số giá list",
}


class TestCotTheoDoi(unittest.TestCase):
    def test_tracked_keys_dung_bay_cot(self):
        self.assertEqual(C.TRACKED_KEYS, ["fob_usd", "pct_import", "pct_ship",
                                          "pct_sales_staff", "pct_marketing",
                                          "pct_other", "list_factor"])

    def test_tracked_la_tap_con_cua_core(self):
        self.assertTrue(set(C.TRACKED_KEYS) <= set(C.CORE_KEYS))

    def test_nam_cot_moi_la_cot_loi_kieu_so(self):
        for key in NAM_COT_MOI:
            with self.subTest(key=key):
                col = C.CORE_BY_KEY[key]
                self.assertEqual(col.kind, "num")
                self.assertFalse(col.by_position)

    def test_nam_cot_moi_map_theo_ten_ke_ca_xuong_dong(self):
        header = ["Hãng", "Model"] + list(NAM_COT_MOI.values())
        hm = C.map_headers(header)
        for i, key in enumerate(NAM_COT_MOI, start=3):
            self.assertEqual(hm.resolved.get(key), i, key)
        self.assertEqual(hm.extra, [])

    def test_nam_cot_moi_o_nhom_gia_nhap(self):
        nhom = dict(C.GROUPS)["Giá nhập"]
        for key in NAM_COT_MOI:
            self.assertIn(key, nhom)

    def test_coerce_nam_o_columns_va_clone_dung_lai(self):
        from app import clone
        self.assertIs(clone.coerce, C.coerce)
        self.assertEqual(C.coerce("1,5", "num"), 15.0)
        self.assertIsNone(C.coerce("#N/A", "num"))
        self.assertIsNone(C.coerce("", "text"))
        self.assertEqual(C.coerce(True, "int"), 1)


if __name__ == "__main__":
    unittest.main()
