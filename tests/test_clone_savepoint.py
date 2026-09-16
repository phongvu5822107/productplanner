"""Clone hỏng giữa chừng: dữ liệu quay về như cũ, nhưng lần chạy vẫn được ghi.

Trước bản sửa, `rollback()` xoá luôn dòng sync_runs RUNNING, rồi `_finish_run`
gọi `dict(None)` và ném TypeError — người dùng thấy lỗi lạ, còn Lịch sử không
có dấu vết nào của lần chạy thất bại.
"""
import unittest
from unittest import mock

from tests.test_clone import CloneCase
from tests.helpers import make_workbook, sku
from app import clone


def _hong(*_a, **_k):
    raise ValueError("giả lập lỗi giữa chừng")


class TestSavepointKhiClone(CloneCase):
    def _hai_lan_lan_sau_hong(self):
        make_workbook(self.xlsx, [sku("ABC-100", **{"Giá List": 100})])
        self.run_clone()
        # Lần 2: sửa giá một SKU và thêm một SKU mới, rồi cho lỗi ở giữa.
        # NEW-1 đứng trước để nó ĐÃ được ghi vào DB khi lỗi xảy ra ở ABC-100.
        make_workbook(self.xlsx, [sku("NEW-1", **{"Giá List": 5}),
                                  sku("ABC-100", **{"Giá List": 200})])
        with mock.patch.object(clone, "_update", _hong):
            return self.run_clone()

    def test_loi_giua_chung_tra_ve_failed_voi_ly_do_that(self):
        r = self._hai_lan_lan_sau_hong()
        self.assertEqual(r["status"], "FAILED")
        self.assertIn("ValueError", r["error"])
        self.assertIn("giả lập lỗi giữa chừng", r["error"])

    def test_lan_chay_that_bai_van_con_trong_sync_runs(self):
        r = self._hai_lan_lan_sau_hong()
        row = self.conn.execute(
            "SELECT status, error FROM sync_runs WHERE run_id=?", (r["run_id"],)).fetchone()
        self.assertIsNotNone(row)
        self.assertEqual(row["status"], "FAILED")

    def test_du_lieu_san_pham_khong_bi_ghi_do(self):
        r = self._hai_lan_lan_sau_hong()
        self.assertEqual(self.product("ABC-100")["list_price"], 100)
        self.assertIsNone(self.product("NEW-1"))
        n = self.conn.execute("SELECT COUNT(*) c FROM cell_changes WHERE run_id=?",
                              (r["run_id"],)).fetchone()["c"]
        self.assertEqual(n, 0)

    def test_lan_clone_sau_do_chay_binh_thuong(self):
        self._hai_lan_lan_sau_hong()
        r3 = self.run_clone()
        self.assertEqual(r3["status"], "OK")
        self.assertEqual(self.product("ABC-100")["list_price"], 200)
        self.assertIsNotNone(self.product("NEW-1"))


if __name__ == "__main__":
    unittest.main()
