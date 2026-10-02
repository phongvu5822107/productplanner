"""Đọc đầu vào khung BOM: Excel, CSV, chữ dán. File tạm tự sinh — không dữ liệu thật."""
import csv
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

import openpyxl

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app.bom import doc  # noqa: E402


class DocCase(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp, True)

    def xlsx(self, rows, ten="a.xlsx", gop=None):
        wb = openpyxl.Workbook()
        ws = wb.active
        for r in rows:
            ws.append(r)
        if gop:
            ws.merge_cells(gop)
        p = self.tmp / ten
        wb.save(p)
        return p


class TestDocBang(DocCase):
    def test_khong_tieu_de(self):
        p = self.xlsx([["Biến dòng hạ thế 500/5A", None, None, None, None, None, None],
                       ["MCCB 3P 250A 50kA"], ["Đèn báo pha"]], gop="G1:G3")
        ds = doc.doc_bang(p)
        self.assertEqual([d.ten for d in ds], ["Biến dòng hạ thế 500/5A", "MCCB 3P 250A 50kA", "Đèn báo pha"])
        self.assertTrue(all(d.sl == 1 and d.co_sl is False for d in ds))
        self.assertEqual([d.stt for d in ds], [1, 2, 3])

    def test_csv_co_tieu_de(self):
        p = self.tmp / "b.csv"
        with open(p, "w", encoding="utf-8-sig", newline="") as f:
            w = csv.writer(f)
            w.writerow(["TÊN VÀ QUY CÁCH", "MÃ HÀNG", "XUẤT XỨ", "ĐƠN VỊ", "SL"])
            w.writerow(["MCB 1P 20A 6kA", "NXB-63 1P C20 6kA", "Chint", "Cái", "1,478"])
            w.writerow(["Shunt trip", "SHT-M6", "Chint", "Cái", "10 cái"])
        a, b = doc.doc_bang(p)
        self.assertEqual((a.ten, a.ma, a.hang, a.dvt, a.sl, a.co_sl),
                         ("MCB 1P 20A 6kA", "NXB-63 1P C20 6kA", "Chint", "Cái", 1478, True))
        self.assertEqual(b.sl, 10)

    def test_excel_co_tieu_de_o_dong_3(self):
        p = self.xlsx([["CÔNG TY ABC"], ["BẢNG BÁO GIÁ"],
                       ["STT", "Mô tả", "Model", "Hãng", "ĐVT", "Số lượng"],
                       [1, "Contactor 3P 25A", "NXC-25", "Chint", "Cái", 96]])
        (d,) = doc.doc_bang(p)
        self.assertEqual((d.ten, d.ma, d.hang, d.dvt, d.sl), ("Contactor 3P 25A", "NXC-25", "Chint", "Cái", 96))

    def test_dong_nhom_khong_di_khop(self):
        p = self.xlsx([["TÊN", "MÃ", "SL"], ["MCCB 3P 100A 25kA", "", 2],
                       ["TỦ ĐIỆN MSB", None, None], ["MCB 1P 20A 6kA", "", 5]])
        ds = doc.doc_bang(p)
        self.assertEqual([d.nhom for d in ds], [False, True, False])
        self.assertEqual(ds[1].ten, "TỦ ĐIỆN MSB")

    def test_thiet_bi_khong_so_khong_phai_nhom(self):
        # "Đèn báo pha", "Chống sét van hạ thế" không có chữ số nhưng là thiết bị thật.
        p = self.xlsx([["Đèn báo pha"], ["Chống sét van hạ thế"], ["PHẦN TỦ BÙ"], ["Tủ điện MSB"],
                       ["II. TỦ PHÂN PHỐI"]])
        self.assertEqual([d.nhom for d in doc.doc_bang(p)], [False, False, True, True, True])

    def test_bo_dong_trong(self):
        p = self.xlsx([["TÊN", "SL"], ["MCB 1P 20A", 3], [None, None], ["", ""], ["RCBO 1P+N 25A 30mA", 1]])
        self.assertEqual(len(doc.doc_bang(p)), 2)


class TestDocChu(unittest.TestCase):
    def test_doc_chu_co_tab_va_khong_tab(self):
        a, b = doc.doc_chu("MCCB 3P 100A 25kA\t104\nMCB 1P 20A 6kA\n\n")
        self.assertEqual((a.ten, a.sl, a.co_sl), ("MCCB 3P 100A 25kA", 104, True))
        self.assertEqual((b.ten, b.sl, b.co_sl), ("MCB 1P 20A 6kA", 1, False))

    def test_doc_chu_tab_nhieu_cot(self):
        (a,) = doc.doc_chu("MCCB 3P 160A 35kA\tNXM-250S/3300 160A\tChint\tCái\t159")
        self.assertEqual((a.ten, a.ma, a.sl), ("MCCB 3P 160A 35kA", "NXM-250S/3300 160A", 159))


    # Review #3: dán từ Excel thường kèm cột STT, ĐVT, hoặc cả hàng tiêu đề.
    def test_doc_chu_bo_cot_stt_va_nhan_dvt(self):
        (a,) = doc.doc_chu("1\tMCCB 3P 100A 25kA\tcái\t2")
        self.assertEqual((a.ten, a.ma, a.dvt, a.sl), ("MCCB 3P 100A 25kA", "", "cái", 2))

    def test_doc_chu_ten_dvt_sl(self):
        (a,) = doc.doc_chu("MCB 1P 20A 6kA\tCái\t16")
        self.assertEqual((a.ten, a.ma, a.dvt, a.sl), ("MCB 1P 20A 6kA", "", "Cái", 16))

    def test_doc_chu_co_hang_tieu_de(self):
        ds = doc.doc_chu("STT\tTên thiết bị\tMã hàng\tĐVT\tSố lượng\n"
                         "1\tMCCB 3P 160A 35kA\tNXM-250S/3300 160A\tcái\t2\n"
                         "2\tMCB 1P 20A 6kA\t\tcái\t16")
        self.assertEqual([(d.ten, d.ma, d.dvt, d.sl) for d in ds],
                         [("MCCB 3P 160A 35kA", "NXM-250S/3300 160A", "cái", 2),
                          ("MCB 1P 20A 6kA", "", "cái", 16)])

class TestTuJson(unittest.TestCase):
    def test_tu_json(self):
        a, b = doc.tu_json([{"ten": "MCB 1P 20A", "ma": "", "hang": "", "dvt": "Cái", "sl": 3},
                            {"ten": "Shunt trip", "ma": "SHT-M3", "sl": None}])
        self.assertEqual((a.stt, a.sl, a.co_sl), (1, 3, True))
        self.assertEqual((b.stt, b.sl, b.co_sl, b.hang), (2, 1, False, ""))


class TestLoai(unittest.TestCase):
    def test_loai_dau_vao(self):
        self.assertEqual(doc.loai_dau_vao("a.XLSX"), "excel")
        self.assertEqual(doc.loai_dau_vao("a.xlsm"), "excel")
        self.assertEqual(doc.loai_dau_vao("a.csv"), "csv")
        self.assertEqual(doc.loai_dau_vao("a.jpg"), "image")
        self.assertEqual(doc.loai_dau_vao("a.webp"), "image")
        self.assertEqual(doc.loai_dau_vao("a.pdf"), "pdf")
        with self.assertRaises(ValueError) as cm:
            doc.loai_dau_vao("a.doc")
        self.assertIn(".doc", str(cm.exception))


if __name__ == "__main__":
    unittest.main()
