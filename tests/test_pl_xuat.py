"""Khung P&L — ghi Excel `PL_YYMMDD.xlsx` bằng công thức (app/pl.ghi_excel)."""
import shutil
import subprocess
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path
from unittest import mock

import openpyxl

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import export, pl  # noqa: E402
from tests.test_pl import d, dung_master  # noqa: E402

NGAY = date(2026, 10, 24)


class TestGhiExcel(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.out = Path(self.tmp) / "outputs"
        self.conn = dung_master(self.tmp)
        p = mock.patch.object(export, "OUT_DIR", self.out)
        p.start()
        self.addCleanup(p.stop)

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def ghi(self, *dong):
        kq = pl.tinh(self.conn, list(dong))
        return kq, pl.ghi_excel(kq, NGAY)

    def mo(self, ten, **kw):
        return openpyxl.load_workbook(self.out / ten, **kw)["P&L"]

    def test_ten_file_va_trung_ten(self):
        _, a = self.ghi(d("A", "1", "50000"))
        _, b = self.ghi(d("A", "1", "50000"))
        self.assertEqual((a, b), ("PL_261024.xlsx", "PL_261024-2.xlsx"))
        for t in (a, b):
            self.assertRegex(t, export.TEN_HOP_LE)
            self.assertTrue((self.out / t).is_file())

    def test_cong_thuc_dong_va_tong(self):
        _, ten = self.ghi(d("A", "100", "59,500"), d("B", "", "900"), d("XYZ", "2", "10000"))
        ws = self.mo(ten)
        self.assertEqual(ws["A1"].value, "P&L")
        self.assertEqual(ws["A2"].value, "Ngày: 24/10/2026")
        self.assertEqual([c.value for c in ws[4]][:8],
                         ["STT", "Model", "SL", "Giá đang báo", "Thành tiền",
                          "Giá vốn (VND)", "Thành tiền vốn", "Ghi chú"])
        self.assertEqual([ws[f"{c}5"].value for c in "ABCD"], [1, "A", 100, 59500])
        self.assertEqual(ws["E5"].value, "=C5*D5")
        self.assertEqual(ws["F5"].value, 40000)
        self.assertEqual(ws["G5"].value, "=C5*F5")
        self.assertIsNone(ws["H5"].value)
        self.assertEqual(ws["C6"].value, 1)          # SL trống → 1
        # dòng chưa tính: ô tiền trống, ghi chú
        self.assertEqual([ws[f"{c}7"].value for c in "ABCD"], [3, "XYZ", 2, 10000])
        for c in "EFG":
            self.assertIsNone(ws[f"{c}7"].value, c)
        self.assertEqual(ws["H7"].value, "Không có trong Master")
        # khối tổng
        self.assertEqual(ws["D9"].value, "Tổng (chưa VAT)")
        self.assertEqual(ws["E9"].value, "=SUM(E5:E7)")
        self.assertEqual(ws["G9"].value, "=SUM(G5:G7)")
        self.assertEqual(ws["C10"].value, "VAT")
        self.assertEqual(ws["D10"].value, 0.08)
        self.assertEqual(ws["E10"].value, "=E9*$D$10")
        self.assertEqual(ws["G10"].value, "=G9*$D$10")
        self.assertEqual(ws["D11"].value, "Tổng gồm VAT")
        self.assertEqual(ws["E11"].value, "=E9+E10")
        self.assertEqual(ws["G11"].value, "=G9+G10")
        self.assertEqual(ws["D12"].value, "Profit (chưa VAT)")
        self.assertEqual(ws["E12"].value, "=E9-G9")
        self.assertEqual(ws["D13"].value, "% profit")
        self.assertEqual(ws["E13"].value, "=IFERROR(E12/E9,0)")
        # định dạng
        self.assertEqual(ws["E5"].number_format, "#,##0")
        self.assertEqual(ws["D10"].number_format, "0%")
        self.assertEqual(ws["E13"].number_format, "0.0%")
        self.assertTrue(ws["E9"].font.bold)
        self.assertEqual(ws.freeze_panes, "A5")
        luat = [(str(cf.sqref), r.formula) for cf in ws.conditional_formatting
                for r in cf.rules]
        self.assertIn(("A5:H7", ["AND(ISNUMBER($D5),ISNUMBER($F5),$D5<$F5)"]), luat)

    def test_chu_dau_bang_giu_la_chu(self):
        _, ten = self.ghi(d("=X", "1", "10"))
        ws = self.mo(ten)
        self.assertEqual(ws["B5"].value, "=X")
        self.assertEqual(ws["B5"].data_type, "s")

    def test_loi_khi_luu_xoa_file_do(self):
        kq = pl.tinh(self.conn, [d("A", "1", "50000")])
        with mock.patch.object(openpyxl.Workbook, "save", side_effect=OSError("đầy đĩa")):
            with self.assertRaises(OSError):
                pl.ghi_excel(kq, NGAY)
        self.assertEqual(list(self.out.iterdir()), [])

    @unittest.skipUnless(shutil.which("soffice"), "không có LibreOffice")
    def test_libreoffice_tinh_ra_dung_so(self):
        kq, ten = self.ghi(d("A", "100", "59,500"), d("B", "3", "900"), d("C", "1", "1"))
        ra = Path(self.tmp) / "tinh"
        subprocess.run(["soffice", "--headless", "--convert-to", "xlsx", "--outdir", str(ra),
                        str(self.out / ten)], check=True, capture_output=True, timeout=120)
        ws = openpyxl.load_workbook(ra / ten, data_only=True)["P&L"]
        t = 4 + len(kq["dong"]) + 2
        self.assertAlmostEqual(ws[f"E{t}"].value, kq["tong"]["ban"])
        self.assertAlmostEqual(ws[f"G{t}"].value, kq["tong"]["von"])
        self.assertAlmostEqual(ws[f"E{t + 1}"].value, kq["tong"]["vat_ban"])
        self.assertAlmostEqual(ws[f"E{t + 3}"].value, kq["tong"]["profit"])
        self.assertAlmostEqual(ws[f"E{t + 4}"].value, kq["tong"]["pct"])


if __name__ == "__main__":
    unittest.main()
