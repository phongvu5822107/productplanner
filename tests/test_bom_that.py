"""Khung BOM trên DỮ LIỆU THẬT — chỉ chạy trên máy có data/ (bị .gitignore).

data/productplanner.db (danh mục thật) và data/bom_mau/ (BOM khách + đáp án
người dùng chọn tay) không bao giờ lên git. Thiếu thì bỏ qua, không báo lỗi.
"""
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from app import db  # noqa: E402
from app.bom import doc, kho, khop  # noqa: E402
import csv, shutil, tempfile  # noqa: E402,E401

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


class TestKhopThat(unittest.TestCase):
    """Danh mục thật (đọc chỉ-đọc) + bài học nạp sẵn trong bom.db tạm."""

    def setUp(self):
        can("data/productplanner.db")
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp, True)
        src = db.DB_PATH
        self.conn = db.sqlite3.connect(f"file:{src}?immutable=1", uri=True, check_same_thread=False)
        self.conn.row_factory = db.sqlite3.Row
        self.addCleanup(self.conn.close)
        kho.attach(self.conn, self.tmp / "bom.db")
        self.dm = khop.DanhMuc.tu_db(self.conn)
        self.bh = khop.BaiHoc.tu_ds(kho.danh_sach(self.conn, "da_duyet"))

    def test_chint_khop_23_tren_23(self):
        can("data/bom_mau/chint.csv")
        with open(MAU / "chint.csv", encoding="utf-8") as f:
            dap = [r["dap_an"] for r in csv.DictReader(f)]
        kq = khop.khop_bom(doc.doc_bang(MAU / "chint.csv"), self.dm, self.bh)
        sai = [(i + 1, self.dm.theo_id(k.sku_id).model if k.sku_id else None, d)
               for i, (k, d) in enumerate(zip(kq, dap))
               if (self.dm.theo_id(k.sku_id).model if k.sku_id else None) != d]
        self.assertEqual(sai, [])

    def test_testbaogia_bang_moc(self):
        can("data/bom_mau/testbaogia.xlsx", "data/bom_mau/testbaogia_moc.json")
        import json
        moc = json.loads((MAU / "testbaogia_moc.json").read_text(encoding="utf-8"))
        kq = khop.khop_bom(doc.doc_bang(MAU / "testbaogia.xlsx"), self.dm, self.bh)
        ra = [self.dm.theo_id(k.sku_id).model if k.sku_id else None for k in kq]
        self.assertEqual([(i + 1, a, b) for i, (a, b) in enumerate(zip(ra, moc)) if a != b], [])


if __name__ == "__main__":
    unittest.main()
