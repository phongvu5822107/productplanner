"""Khung Đặt hàng — tách dòng dán, tháng, khớp mã, gộp, đèn (app/dat_hang/tinh.py)."""
import shutil
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import clone, db  # noqa: E402
from app.dat_hang import tinh as T  # noqa: E402
from tests.helpers import BASIC_HEADERS, make_workbook, sku  # noqa: E402

HDR = BASIC_HEADERS + [(56, "SO T7"), (57, "SO T8"), (58, "SO T9"),
                       (60, "Tổng tồn kho"), (61, "Hàng đang về")]
NGAY = date(2026, 10, 20)


class TestTachDong(unittest.TestCase):
    def test_tab_va_so_cuoi_dong(self):
        dong, loi = T.tach_dong("TGB1N-63 2P C63\t1475\nTGR1-18 12-18A 20\nX\t1,478\n\n")
        self.assertEqual(loi, [])
        self.assertEqual([(d["stt"], d["ma"], d["sl"]) for d in dong],
                         [(1, "TGB1N-63 2P C63", 1475), (2, "TGR1-18 12-18A", 20), (3, "X", 1478)])

    def test_sl_khong_hop_le_bao_loi_bo_dong(self):
        dong, loi = T.tach_dong("Y 0\nchỉ chữ\nSZB0-10\nZ\t5")
        self.assertEqual([d["ma"] for d in dong], ["Z"])
        self.assertEqual(len(loi), 3)
        self.assertTrue(loi[0].startswith("Dòng 1:"))
        self.assertTrue(loi[2].startswith("Dòng 3:"))


class TestTachDongBangHaiCot(unittest.TestCase):
    """Khung nhập là bảng Model · SL: mỗi dòng gửi lên đúng dạng "model\tsl"."""

    def test_thieu_model_bao_thieu_ma_khong_doc_sl_thanh_ma(self):
        dong, loi = T.tach_dong("\t20\nA\t\n\t\nB\t5")
        # "\t" một mình là dòng trống: bỏ qua, không tính số thứ tự.
        self.assertEqual([(d["stt"], d["ma"], d["sl"]) for d in dong], [(3, "B", 5)])
        self.assertEqual(len(loi), 2)
        self.assertTrue(loi[0].startswith("Dòng 1: thiếu mã"), loi[0])
        self.assertTrue(loi[1].startswith("Dòng 2: thiếu số lượng"), loi[1])


class TestThang(unittest.TestCase):
    def test_thang_ban_va_plan(self):
        self.assertEqual(T.thang_ban(NGAY), [9, 8, 7])
        self.assertEqual(T.thang_ban(date(2027, 2, 5)), [1, 12, 11])
        self.assertEqual(T.thang_plan_mac_dinh(NGAY), 11)
        self.assertEqual(T.thang_plan_mac_dinh(date(2026, 12, 3)), 1)


class TestReview(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.conn = db.open_db(self.tmp / "pp.db")
        self.xlsx = self.tmp / "m.xlsx"
        self.rows = [
            sku("A", **{"Tổng tồn kho": 10, "Hàng đang về": 5}),
            sku("B", **{"SO T7": 2, "SO T8": 3}),
            sku("C", **{"SO T7": 3, "SO T8": 3, "SO T9": 3}),
            sku("TGM1N-1250M/3300 1000A(small volumn)"),
            sku("TGR1-18 12-18"),
            sku("D", **{"Tổng tồn kho": 1}),
        ]
        make_workbook(self.xlsx, self.rows, headers=HDR, stock_rows=[("A", 3)])
        clone.run(self.conn, str(self.xlsx), trigger="test", force=True)

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def _review(self, text, chon=None, thang_plan=11):
        dong, loi = T.tach_dong(text)
        self.assertEqual(loi, [])
        return T.review(self.conn, dong, NGAY, thang_plan, chon)

    def _sku(self, model):
        return self.conn.execute("SELECT sku_id FROM products WHERE model=?", (model,)).fetchone()[0]

    def test_du_khi_kha_dung_bang_plan(self):
        r = self._review("A\t12")
        d = r["dong"][0]
        self.assertEqual((d["ton"], d["dang_ve"], d["giu"], d["kha_dung"]), (10, 5, 3, 12))
        self.assertEqual((d["den"], d["sl_dat"]), ("du", 0))
        self.assertEqual(r["thang_ban"], [9, 8, 7])
        self.assertTrue(r["co_dang_ve"])
        self.assertTrue(r["co_giu"])

    def test_thieu_sl_dat_la_phan_thieu_va_plan_cao(self):
        r = self._review("A\t20\nB\t20\nC\t9")
        a, b, c = r["dong"]
        self.assertEqual((a["den"], a["sl_dat"]), ("thieu", 8))
        self.assertEqual(b["ban"], [None, 3, 2])
        self.assertEqual(b["bq3"], 3)               # ROUNDUP(AVERAGE(3,2)) như mẫu
        self.assertTrue(b["plan_cao"])               # 20 > 3 × 3
        self.assertEqual(c["bq3"], 3)
        self.assertFalse(c["plan_cao"])              # 9 không > 9
        self.assertEqual(r["dem"], {"du": 0, "thieu": 3, "moi": 0, "gop": 0})

    def test_ma_viet_khac_khop_va_gop_dong_trung(self):
        r = self._review("TGM1N-1250M/3300 1000A (Small volumn)\t10\nA\t1\nA\t2")
        self.assertEqual(r["dong"][0]["model"], "TGM1N-1250M/3300 1000A(small volumn)")
        a = r["dong"][1]
        self.assertEqual((a["plan"], a["gop"], a["stt_nhap"]), (3, 2, [2, 3]))
        self.assertEqual(r["dem"]["gop"], 1)

    def test_ma_moi_co_goi_y_va_chon_thi_gop(self):
        r = self._review("TGR1-18 12-18A\t20\nTGR1-18 12-18\t5")
        moi = r["dong"][0]
        self.assertEqual((moi["den"], moi["sku_id"], moi["khoa"][:4]), ("moi", None, "moi:"))
        self.assertIn("TGR1-18 12-18", [g["model"] for g in moi["goi_y"]])
        r2 = self._review("TGR1-18 12-18A\t20\nTGR1-18 12-18\t5", chon={1: self._sku("TGR1-18 12-18")})
        self.assertEqual(len(r2["dong"]), 1)
        d = r2["dong"][0]
        self.assertEqual((d["plan"], d["ma_nhap"], d["gop"]), (25, "TGR1-18 12-18A / TGR1-18 12-18", 2))

    def test_ma_da_roi_master_la_moi(self):
        make_workbook(self.xlsx, self.rows[:-1], headers=HDR, stock_rows=[])
        clone.run(self.conn, str(self.xlsx), trigger="test", force=True)
        d = self._review("D\t4")["dong"][0]
        self.assertEqual((d["den"], d["roi_master"], d["sl_dat"]), ("moi", True, 4))

    def test_master_khong_co_cot_dang_ve(self):
        make_workbook(self.xlsx, [sku("A")], headers=BASIC_HEADERS, stock_rows=None)
        clone.run(self.conn, str(self.xlsx), trigger="test", force=True)
        r = self._review("A\t1")
        self.assertFalse(r["co_dang_ve"])
        self.assertFalse(r["co_giu"])
        self.assertEqual(r["dong"][0]["kha_dung"], 0)


if __name__ == "__main__":
    unittest.main()
