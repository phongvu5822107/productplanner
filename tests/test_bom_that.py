"""Khung BOM trên DỮ LIỆU THẬT — chỉ chạy trên máy có data/ (bị .gitignore).

data/productplanner.db (danh mục thật) và data/bom_mau/ (BOM khách + đáp án
người dùng chọn tay) không bao giờ lên git. Thiếu thì bỏ qua, không báo lỗi.
"""
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from app.bom import doc  # noqa: E402

MAU = ROOT / "data" / "bom_mau"


def can(*ten):
    thieu = [t for t in ten if not (ROOT / t).exists()]
    if thieu:
        raise unittest.SkipTest(f"thiếu dữ liệu thật: {thieu}")


class TestDocThat(unittest.TestCase):
    def test_doc_testbaogia_that(self):
        can("data/bom_mau/testbaogia.xlsx")
        ds = doc.doc_bang(MAU / "testbaogia.xlsx")
        self.assertEqual(len(ds), 31)
        self.assertTrue(all(d.co_sl is False for d in ds))
        self.assertFalse(any(d.nhom for d in ds), [d.ten for d in ds if d.nhom])

    def test_doc_chint_that(self):
        can("data/bom_mau/chint.csv")
        ds = doc.doc_bang(MAU / "chint.csv")
        self.assertEqual(len(ds), 23)
        self.assertEqual(ds[19].sl, 1478)


if __name__ == "__main__":
    unittest.main()
