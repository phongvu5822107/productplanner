"""Khung Đặt hàng — mẫu phiếu sạch và ghi TRÌNH CHIẾU / TRÌNH KÝ / check_ERP."""
import re
import shutil
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path
from unittest import mock

import openpyxl

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import export  # noqa: E402
from app.dat_hang import xuat as X  # noqa: E402

NGAY = date(2026, 10, 20)


def _dong(i, **kw):
    d = {"stt": i, "ma_nhap": f"Nhập {i}", "model": f"MA-{i}", "hang": "Tengen", "plan": 20,
         "ton": 10, "dang_ve": 5, "giu": 3, "kha_dung": 12, "ban": [9, None, 7], "sl_dat": 8,
         "ly_do": "Theo sale plan tháng 11"}
    d.update(kw)
    return d


def _merged_duoi(ws, tu_dong):
    return sorted(str(m) for m in ws.merged_cells.ranges if m.min_row >= tu_dong)


def _doi(rng, delta):
    a, b = rng.split(":")
    f = lambda s: re.sub(r"\d+", lambda m: str(int(m.group()) + delta), s)  # noqa: E731
    return f"{f(a)}:{f(b)}"


class TestMauSach(unittest.TestCase):
    def test_trinh_chieu_sach(self):
        wb = openpyxl.load_workbook(X.MAU_DIR / "trinh_chieu.xlsx")
        self.assertEqual(wb._external_links, [])
        ws = wb.worksheets[0]
        for r in range(9, 74):
            self.assertIsNone(ws.cell(r, 2).value, r)
            self.assertIsNone(ws.cell(r, 3).value, r)
        self.assertEqual(ws["L9"].value, "=ROUNDUP(SUM(H9:J9),0)")
        self.assertTrue(ws["AD9"].value.startswith("=IF(OR(M9"))
        self.assertFalse(any(isinstance(o.value, str) and "[1]" in o.value
                             for row in ws.iter_rows() for o in row))
        self.assertEqual(ws["E4"].value, "Ngày đề nghị : ")

    def test_trinh_ky_sach(self):
        ws = openpyxl.load_workbook(X.MAU_DIR / "trinh_ky.xlsx").worksheets[0]
        for r in range(7, 11):
            self.assertIsNone(ws.cell(r, 2).value, r)
        self.assertEqual(ws["A3"].value, "Số phiếu : ")
        self.assertEqual(ws["I3"].value, "Người đề nghị: ")


class TestGhi(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.p = mock.patch.object(export, "OUT_DIR", self.tmp)
        self.p.start()
        self.mau_tc = openpyxl.load_workbook(X.MAU_DIR / "trinh_chieu.xlsx").worksheets[0]
        self.mau_tk = openpyxl.load_workbook(X.MAU_DIR / "trinh_ky.xlsx").worksheets[0]

    def tearDown(self):
        self.p.stop()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def _ghi(self, n, ma_moi=()):
        return X.ghi([_dong(i) for i in range(1, n + 1)], list(ma_moi), ngay=NGAY, thang_plan=11,
                     thang_ban=[9, 8, 7], nguoi_de_nghi="Phong")

    def _mo(self, ten):
        return openpyxl.load_workbook(self.tmp / ten).worksheets[0]

    def test_ten_file_va_hop_le(self):
        f = self._ghi(3, [{"ma": "X1", "sl": 5}])
        self.assertEqual(f, {"trinh_chieu": "DNMH_TrinhChieu_261020.xlsx",
                             "trinh_ky": "DNMH_TrinhKy_261020.xlsx", "check_erp": "check_ERP_261020.xlsx"})
        f2 = self._ghi(3, [{"ma": "X1", "sl": 5}])
        self.assertEqual(f2["trinh_chieu"], "DNMH_TrinhChieu_261020-2.xlsx")
        for ten in list(f.values()) + list(f2.values()):
            self.assertTrue(export.TEN_HOP_LE.match(ten), ten)

    def test_trinh_chieu_3_dong_gia_tri_cong_thuc_tieu_de(self):
        ws = self._mo(self._ghi(3)["trinh_chieu"])
        self.assertEqual([ws.cell(9, c).value for c in range(1, 12)],
                         [1, "MA-1", "Nhập 1", "SKU", "TENGEN", "Cái", 8, 10, 5, None, 3])
        self.assertEqual((ws["N9"].value, ws["O9"].value, ws["P9"].value), (9, None, 7))
        self.assertEqual((ws["X9"].value, ws["AF9"].value, ws["AG9"].value), (20, 8, "Theo sale plan tháng 11"))
        self.assertIsNone(ws["R9"].value)
        self.assertEqual(ws["L11"].value, "=ROUNDUP(SUM(H11:J11),0)")
        self.assertEqual(ws["Q11"].value, "=ROUNDUP(IFERROR(AVERAGE(N11:P11),0),0)")
        self.assertTrue(ws["AD11"].value.startswith("=IF(OR(M11=\"\",Q11=\"\")"))
        self.assertEqual((ws["N8"].value, ws["O8"].value, ws["P8"].value), ("Bán T9", "Bán T8", "Bán T7"))
        self.assertEqual(ws["X8"].value, "Dự kiến bán hàng tháng 11")
        self.assertEqual((ws["E4"].value, ws["I4"].value), ("Ngày đề nghị : 20/10/2026", "Người đề nghị: Phong"))
        self.assertIsNone(ws["B12"].value)
        self.assertEqual(ws["A13"].value, "B. Ý KIẾN VÀ PHÊ DUYỆT")
        self.assertEqual(_merged_duoi(ws, 12), sorted(_doi(r, 3 - 65) for r in _merged_duoi(self.mau_tc, 74)))
        self.assertIn("AD9:AD11", [str(c.sqref) for c in ws.conditional_formatting])

    def test_trinh_chieu_65_va_120_dong(self):
        ws = self._mo(self._ghi(65)["trinh_chieu"])
        self.assertEqual(ws["A75"].value, "B. Ý KIẾN VÀ PHÊ DUYỆT")
        self.assertEqual(ws["B73"].value, "MA-65")
        ws = self._mo(self._ghi(120)["trinh_chieu"])
        self.assertEqual((ws["A128"].value, ws["B128"].value), (120, "MA-120"))
        self.assertEqual(ws["L128"].value, "=ROUNDUP(SUM(H128:J128),0)")
        self.assertEqual(ws["H128"].fill.fgColor.rgb, ws["H9"].fill.fgColor.rgb)
        self.assertEqual(ws.row_dimensions[128].height, ws.row_dimensions[9].height)
        self.assertEqual(ws["A130"].value, "B. Ý KIẾN VÀ PHÊ DUYỆT")
        self.assertEqual(_merged_duoi(ws, 129), sorted(_doi(r, 55) for r in _merged_duoi(self.mau_tc, 74)))
        self.assertIn("AD9:AD128", [str(c.sqref) for c in ws.conditional_formatting])
        self.assertTrue(ws.print_area.endswith("$AI$143"))

    def test_trinh_ky_30_dong(self):
        ws = self._mo(self._ghi(30)["trinh_ky"])
        self.assertEqual([ws.cell(36, c).value for c in range(1, 8)],
                         [30, "MA-30", "Nhập 30", "SKU", "TENGEN", "Cái", 8])
        self.assertEqual((ws["J36"].value, ws["M36"].value, ws["N36"].value), ("Stock", 8, "Theo sale plan tháng 11"))
        self.assertIsNone(ws["P36"].value)
        self.assertEqual(ws["A38"].value, "B. Ý KIẾN VÀ PHÊ DUYỆT")
        self.assertEqual(_merged_duoi(ws, 37), sorted(_doi(r, 26) for r in _merged_duoi(self.mau_tk, 11)))
        self.assertEqual((ws["E3"].value, ws["I3"].value), ("Ngày đề nghị : 20/10/2026", "Người đề nghị: Phong"))

    def test_chu_mo_dau_dau_bang_giu_la_chu(self):
        """Lý do / mã người dùng gõ mở đầu "=" mà ghi thành công thức thì Excel
        báo "sửa chữa file" — hỏng đúng yêu cầu "mở là tính"."""
        f = X.ghi([_dong(1, ma_nhap="=X1", ly_do="=> dự phòng")], [{"ma": "=MOI", "sl": 2}],
                  ngay=NGAY, thang_plan=11, thang_ban=[9, 8, 7], nguoi_de_nghi="Phong")
        tc, tk, erp = self._mo(f["trinh_chieu"]), self._mo(f["trinh_ky"]), self._mo(f["check_erp"])
        for o, v in ((tc["C9"], "=X1"), (tc["AG9"], "=> dự phòng"), (tk["C7"], "=X1"),
                     (tk["N7"], "=> dự phòng"), (erp["A2"], "=MOI")):
            with self.subTest(o=o.coordinate):
                self.assertEqual((o.data_type, o.value), ("s", v))
        self.assertEqual(tc["L9"].data_type, "f")

    def test_check_erp_va_danh_sach_rong(self):
        f = X.ghi([], [{"ma": "TGD1-32 24-32A", "sl": 30}, {"ma": "MV820G1-4T15(SP2)", "sl": 20}],
                  ngay=NGAY, thang_plan=11, thang_ban=[9, 8, 7], nguoi_de_nghi="")
        self.assertEqual((f["trinh_chieu"], f["trinh_ky"]), (None, None))
        ws = self._mo(f["check_erp"])
        self.assertEqual([[c.value for c in r] for r in ws.iter_rows()],
                         [["Mã", "SL"], ["TGD1-32 24-32A", 30], ["MV820G1-4T15(SP2)", 20]])
        self.assertIsNone(self._ghi(2)["check_erp"])


if __name__ == "__main__":
    unittest.main()
