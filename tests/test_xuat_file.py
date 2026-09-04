"""Xuất kết quả ra .xlsx.

Bộ này canh ba thứ mà mắt không thấy khi mở file: KIỂU của từng ô, phân biệt
giữa ô trống và "N/A", và việc không bao giờ ghi đè file cũ.

Mở file lên thì `150000` và `"150000"` trông y hệt nhau. Cái thứ hai không cộng
được, không sắp xếp được, và người nhận phải tự sửa cả cột — nên nó phải bị
bắt ở đây chứ không phải ở bàn của người nhận.
"""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import openpyxl

from app import clone, db, export
from tests.helpers import make_workbook


class Nen(unittest.TestCase):
    """Dựng một DB thật từ Excel giả lập, và chuyển OUT_DIR sang thư mục tạm."""

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        xlsx = self.tmp / "master.xlsx"
        make_workbook(xlsx, [
            {"Hãng": "Tengen", "Nhóm sản phẩm": "MCB",
             "Model": "TG-001", "Giá List": 150000},
            {"Hãng": "Tengen", "Nhóm sản phẩm": "MCB",
             "Model": "TG-002", "Giá List": 90000},
            # Không có Giá List và không có Nhóm: hai ô TRỐNG, không phải 0
            # và không phải chuỗi rỗng giả.
            {"Hãng": "Shizuma", "Model": "SZ-100"},
        ])
        self.conn = db.open_db(self.tmp / "test.db")
        clone.run(self.conn, str(xlsx), trigger="test")

        self._out_goc = export.OUT_DIR
        export.OUT_DIR = self.tmp / "outputs"

    def tearDown(self):
        export.OUT_DIR = self._out_goc
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def doc(self, ten):
        wb = openpyxl.load_workbook(export.OUT_DIR / ten)
        return wb, wb.active

    def ids_theo_model(self, *models):
        holes = ",".join("?" * len(models))
        rows = self.conn.execute(
            f"SELECT sku_id, model FROM products WHERE model IN ({holes})",
            list(models)).fetchall()
        theo_model = {r["model"]: r["sku_id"] for r in rows}
        return [theo_model[m] for m in models]


class TestBaDuongVao(Nen):
    def test_theo_truy_van_lay_toan_bo_khong_phai_mot_trang(self):
        """Panel chỉ tải 60 dòng mỗi lượt. Xuất 60 dòng rồi gọi nó là "kết quả"
        là cái bẫy im lặng: file trông đúng, không báo lỗi, và thiếu phần còn
        lại."""
        r = export.build(self.conn, query="", filters={}, order="model",
                         direction="asc")
        self.assertEqual(r["rows"], 3)
        self.assertEqual(r["missing"], 0)

    def test_theo_sku_ids_chi_lay_dong_da_tick(self):
        r = export.build(self.conn, sku_ids=self.ids_theo_model("TG-001", "SZ-100"))
        self.assertEqual(r["rows"], 2)

    def test_theo_sku_ids_giu_dung_thu_tu_da_gui(self):
        """Thứ tự người dùng thấy trên màn hình, không phải thứ tự SQL trả về."""
        r = export.build(self.conn, sku_ids=self.ids_theo_model("SZ-100", "TG-001"))
        _, ws = self.doc(r["file"])
        self.assertEqual([ws.cell(2, 3).value, ws.cell(3, 3).value],
                         ["SZ-100", "TG-001"])

    def test_theo_models_giu_nguyen_thu_tu_da_dan(self):
        r = export.build(self.conn, models=["SZ-100", "TG-001"])
        _, ws = self.doc(r["file"])
        self.assertEqual([ws.cell(2, 3).value, ws.cell(3, 3).value],
                         ["SZ-100", "TG-001"])


class TestKieuO(Nen):
    def test_gia_la_kieu_so_khong_phai_chuoi(self):
        """Ghi giá bằng chuỗi thì Excel không cộng được, không sắp xếp được,
        và người nhận phải tự sửa cả cột."""
        r = export.build(self.conn, models=["TG-001"])
        _, ws = self.doc(r["file"])
        self.assertIsInstance(ws.cell(2, 4).value, (int, float))
        self.assertEqual(ws.cell(2, 4).number_format, "#,##0")

    def test_model_la_kieu_chuoi(self):
        r = export.build(self.conn, models=["TG-001"])
        _, ws = self.doc(r["file"])
        self.assertIsInstance(ws.cell(2, 3).value, str)

    def test_o_trong_de_TRONG_khong_phai_so_khong(self):
        """SZ-100 có trong danh mục nhưng chưa có giá và chưa có nhóm. Ghi 0
        vào cột giá là bịa ra một cái giá bằng không."""
        r = export.build(self.conn, models=["SZ-100"])
        _, ws = self.doc(r["file"])
        self.assertIsNone(ws.cell(2, 4).value)
        self.assertIsNone(ws.cell(2, 2).value)

    def test_ma_khong_co_ghi_N_A_o_ba_cot_va_giu_nguyen_van(self):
        r = export.build(self.conn, models=["KHONG-CO-MA-NAY"])
        _, ws = self.doc(r["file"])
        self.assertEqual(ws.cell(2, 1).value, "N/A")
        self.assertEqual(ws.cell(2, 2).value, "N/A")
        self.assertEqual(ws.cell(2, 3).value, "KHONG-CO-MA-NAY")
        self.assertEqual(ws.cell(2, 4).value, "N/A")

    def test_o_N_A_khong_mang_dinh_dang_so(self):
        """Đặt '#,##0' lên một ô chuỗi là vô hại về hiển thị nhưng gây hiểu
        nhầm khi người nhận mở hộp Format Cells."""
        r = export.build(self.conn, models=["KHONG-CO-MA-NAY"])
        _, ws = self.doc(r["file"])
        self.assertNotEqual(ws.cell(2, 4).number_format, "#,##0")

    def test_ma_khong_co_nam_CUOI_bang(self):
        r = export.build(self.conn, models=["ZZZ-KHONG-CO", "TG-001"])
        _, ws = self.doc(r["file"])
        self.assertEqual(ws.cell(2, 3).value, "TG-001")
        self.assertEqual(ws.cell(3, 3).value, "ZZZ-KHONG-CO")
        self.assertEqual(r["missing"], 1)
        self.assertEqual(r["rows"], 2)

    def test_chi_mot_sheet(self):
        r = export.build(self.conn, models=["TG-001", "KHONG-CO"])
        wb, _ = self.doc(r["file"])
        self.assertEqual(wb.sheetnames, ["Ket qua"])

    def test_tieu_de_dung_bon_cot_dung_thu_tu(self):
        r = export.build(self.conn, models=["TG-001"])
        _, ws = self.doc(r["file"])
        self.assertEqual([ws.cell(1, i).value for i in range(1, 5)],
                         ["Hãng", "Nhóm sản phẩm", "Model", "Giá List"])
        self.assertTrue(ws.cell(1, 1).font.bold)
        self.assertEqual(ws.freeze_panes, "A2")


class TestDatTen(Nen):
    def test_lan_dau_trong_ngay_khong_co_so_thu_tu(self):
        r = export.build(self.conn, models=["TG-001"])
        self.assertRegex(r["file"], r"^ketqua-\d{6}\.xlsx$")

    def test_ba_lan_trong_ngay_ra_ba_file_khong_de_nhau(self):
        """Không bao giờ ghi đè. Số thứ tự chỉ xuất hiện khi cần."""
        tens = [export.build(self.conn, models=["TG-001"])["file"]
                for _ in range(3)]
        self.assertEqual(len(set(tens)), 3)
        for t in tens:
            self.assertTrue((export.OUT_DIR / t).is_file())
        self.assertRegex(tens[1], r"-2\.xlsx$")
        self.assertRegex(tens[2], r"-3\.xlsx$")

    def test_thu_muc_duoc_tao_khi_can(self):
        self.assertFalse(export.OUT_DIR.exists())
        export.build(self.conn, models=["TG-001"])
        self.assertTrue(export.OUT_DIR.is_dir())

    def test_ghi_hong_thi_khong_de_lai_file_rong(self):
        """_ten_trong tạo một file 0 byte để giữ chỗ — đó là cái làm nó nguyên
        tử. Ghi hỏng giữa chừng mà để nó lại thì outputs/ đầy file rỗng không
        ai biết là gì."""
        import unittest.mock as mock
        with mock.patch("app.export.Workbook", side_effect=OSError("đĩa đầy")):
            with self.assertRaises(OSError):
                export.build(self.conn, models=["TG-001"])
        self.assertEqual(list(export.OUT_DIR.glob("*.xlsx")), [])


class TestChanDuongDan(Nen):
    """Đây là chỗ DUY NHẤT trong dự án mà một request HTTP sinh ra một tiến
    trình. Nó phải được canh chặt hơn mọi endpoint khác."""

    def test_tu_choi_vuot_thu_muc(self):
        for xau in ("../data/productplanner.db",
                    "..\\data\\productplanner.db",
                    "/etc/passwd",
                    "C:\\Windows\\System32\\calc.exe",
                    "ketqua-260904.xlsx/../../x",
                    "outputs/ketqua-260904.xlsx"):
            with self.subTest(ten=xau):
                with self.assertRaises(ValueError):
                    export.open_in_explorer(xau)

    def test_tu_choi_ten_khong_khop_mau(self):
        for xau in ("bao-cao.xlsx", "ketqua.xlsx", "ketqua-26090.xlsx",
                    "ketqua-260904.exe", "ketqua-260904-1234.xlsx", "",
                    None, 42):
            with self.subTest(ten=xau):
                with self.assertRaises(ValueError):
                    export.open_in_explorer(xau)

    def test_ten_dung_mau_nhung_file_khong_co(self):
        export.OUT_DIR.mkdir(parents=True, exist_ok=True)
        with self.assertRaises(FileNotFoundError):
            export.open_in_explorer("ketqua-260904.xlsx")


class TestGitignore(unittest.TestCase):
    def test_outputs_khong_vao_git(self):
        """outputs/ là kết quả sinh ra, .xlsx binary, đổi mỗi lần chạy — cùng
        lý do với data/."""
        goc = Path(__file__).resolve().parent.parent
        self.assertIn("outputs/", (goc / ".gitignore").read_text(encoding="utf-8"))
