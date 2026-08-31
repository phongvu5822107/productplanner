"""Lịch sử phải chỉ ra ô nào đổi, không in cả khối JSON.

`extra` là một ô duy nhất chứa cả khối 12 cột dạng JSON. Đổi một khoá thì
cell_changes ghi cả khối cũ lẫn cả khối mới, và giao diện in nguyên văn hai
chuỗi 900 ký tự để nói một chuyện: 1677 xuống 1667.

Bộ này canh việc bung khối đó ra thành từng khoá thật sự đổi.
"""
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import clone, db, history  # noqa: E402
from tests.helpers import make_workbook, sku  # noqa: E402


class TestBungExtra(unittest.TestCase):
    def bung(self, cu, moi):
        row = {"column_key": "extra", "column_label": None,
               "old_value": json.dumps(cu, ensure_ascii=False) if cu is not None else None,
               "new_value": json.dumps(moi, ensure_ascii=False) if moi is not None else None,
               "model": "ABC-100", "model_norm": "abc-100",
               "change_type": "UPDATE", "id": 7}
        return history.expand_extra_change(row)

    def test_doi_gia_tri_chi_hien_khoa_do(self):
        out = self.bung(
            {"SL bán được MN": "1677", "SL tồn kho MB": "613", "% Chi phí Marketing": "0.02"},
            {"SL bán được MN": "1667", "SL tồn kho MB": "613", "% Chi phí Marketing": "0.02"})
        self.assertEqual(len(out), 1)
        self.assertEqual(out[0]["column_label"], "SL bán được MN")
        self.assertEqual(out[0]["column_key"], "extra:SL bán được MN")
        self.assertEqual(out[0]["old_value"], "1677")
        self.assertEqual(out[0]["new_value"], "1667")

    def test_khoa_moi_xuat_hien(self):
        out = self.bung({"A": "1"}, {"A": "1", "B": "9"})
        self.assertEqual(len(out), 1)
        self.assertEqual(out[0]["column_label"], "B")
        self.assertIsNone(out[0]["old_value"])
        self.assertEqual(out[0]["new_value"], "9")

    def test_khoa_bien_mat(self):
        out = self.bung({"A": "1", "B": "9"}, {"A": "1"})
        self.assertEqual(len(out), 1)
        self.assertEqual(out[0]["column_label"], "B")
        self.assertEqual(out[0]["old_value"], "9")
        self.assertIsNone(out[0]["new_value"])

    def test_nhieu_khoa_doi_thi_ra_nhieu_dong(self):
        out = self.bung({"A": "1", "B": "2", "C": "3"}, {"A": "9", "B": "2", "C": "8"})
        self.assertEqual([o["column_label"] for o in out], ["A", "C"])

    def test_json_hong_thi_giu_nguyen_dong_goc(self):
        """Không được làm sập trang chỉ vì một dòng dữ liệu xấu."""
        row = {"column_key": "extra", "column_label": None,
               "old_value": "{hỏng", "new_value": '{"A": "1"}',
               "model": "ABC-100", "model_norm": "abc-100",
               "change_type": "UPDATE", "id": 7}
        out = history.expand_extra_change(row)
        self.assertEqual(out, [row])

    def test_cot_thuong_khong_bi_dung_toi(self):
        row = {"column_key": "list_price", "column_label": "Giá List",
               "old_value": "100", "new_value": "120",
               "model": "ABC-100", "model_norm": "abc-100",
               "change_type": "UPDATE", "id": 7}
        self.assertEqual(history.expand_extra_change(row), [row])

    def test_khoa_nhieu_khoang_trang_duoc_gon_lai(self):
        """Tiêu đề Excel có xuống dòng ngay trong tên cột."""
        out = self.bung({"Chi phí vận chuyển\n(từ kho)": "1"},
                        {"Chi phí vận chuyển\n(từ kho)": "2"})
        self.assertEqual(out[0]["column_label"], "Chi phí vận chuyển (từ kho)")


class TestQuaRunDetail(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "master.xlsx"
        self.conn = db.open_db(":memory:")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_run_detail_bung_extra(self):
        la = [(40, "Cột lạ A"), (41, "Cột lạ B")]
        make_workbook(self.xlsx, [sku("ABC-100", **{"Cột lạ A": 1, "Cột lạ B": 5})],
                      extra_headers=la, block_titles={})
        clone.run(self.conn, str(self.xlsx), trigger="test")

        make_workbook(self.xlsx, [sku("ABC-100", **{"Cột lạ A": 2, "Cột lạ B": 5})],
                      extra_headers=la, block_titles={})
        r = clone.run(self.conn, str(self.xlsx), trigger="test")

        detail = history.run_detail(self.conn, r["run_id"])
        thay = [c for c in detail["changes"] if (c["column_key"] or "").startswith("extra")]
        self.assertEqual(len(thay), 1, f"phải đúng một dòng, có {thay}")
        self.assertEqual(thay[0]["column_label"], "Cột lạ A")
        self.assertEqual(thay[0]["old_value"], "1")
        self.assertEqual(thay[0]["new_value"], "2")
        # Cột lạ B không đổi nên không được xuất hiện
        self.assertNotIn("Cột lạ B", json.dumps(thay, ensure_ascii=False))


if __name__ == "__main__":
    unittest.main()
