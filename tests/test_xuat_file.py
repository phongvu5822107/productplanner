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


class TestSkuDaRoi(Nen):
    """SKU đã rời Excel mang giá cũ. Không đường xuất nào được ghi nó ra như
    một mặt hàng bình thường."""

    def setUp(self):
        super().setUp()
        self.sz_id = self.ids_theo_model("SZ-100")[0]
        make_workbook(self.tmp / "master.xlsx", [
            {"Hãng": "Tengen", "Nhóm sản phẩm": "MCB",
             "Model": "TG-001", "Giá List": 150000},
            {"Hãng": "Tengen", "Nhóm sản phẩm": "MCB",
             "Model": "TG-002", "Giá List": 90000},
        ])
        clone.run(self.conn, str(self.tmp / "master.xlsx"), trigger="test")

    def test_theo_models_sku_da_roi_ghi_N_A(self):
        r = export.build(self.conn, models=["SZ-100", "TG-001"])
        self.assertEqual((r["rows"], r["missing"]), (2, 1))
        _, ws = self.doc(r["file"])
        # Mã không tìm thấy nằm cuối bảng.
        self.assertEqual([ws.cell(3, c).value for c in range(1, 5)],
                         ["N/A", "N/A", "SZ-100", "N/A"])

    def test_theo_sku_ids_sku_da_roi_bi_loai(self):
        ids = [self.sz_id] + self.ids_theo_model("TG-001")
        r = export.build(self.conn, sku_ids=ids)
        self.assertEqual(r["rows"], 1)
        _, ws = self.doc(r["file"])
        self.assertEqual(ws.cell(2, 3).value, "TG-001")

    def test_theo_truy_van_khong_co_sku_da_roi(self):
        r = export.build(self.conn, query="", filters={"presence": "all"},
                         order="model", direction="asc")
        self.assertEqual(r["rows"], 2)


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


class TestLenhExplorer(unittest.TestCase):
    """Dòng lệnh gửi cho explorer.exe.

    Không chạy được explorer ở đây, nên bài này canh đúng thứ đã hỏng thật:
    CÁCH GHÉP chuỗi. Explorer là một trong số ít chương trình Windows tự phân
    tích dòng lệnh thô thay vì để CRT làm, và nó chỉ chấp nhận đúng một dạng.
    """

    DD = r"C:\Users\user\Desktop\Product Agentic\productplanner\outputs\ketqua-260905.xlsx"

    def test_ngoac_kep_chi_bao_duong_dan_khong_bao_ca_select(self):
        """Đây là lỗi đã xảy ra thật.

        `Popen([...])` ghép list bằng list2cmdline; thấy khoảng trắng trong
        "Product Agentic" nó bọc CẢ CỤM `/select,C:\\...` vào một cặp ngoặc.
        Explorer đọc không ra đường dẫn nào và mở Documents.
        """
        lenh = export._lenh_explorer(self.DD)
        self.assertIn(f'/select,"{self.DD}"', lenh)
        self.assertNotIn('"/select,', lenh)

    def test_la_mot_chuoi_khong_phai_list(self):
        """Truyền list là để Python ghép lại — mà chính phép ghép đó gây lỗi.
        Chuỗi thô đi thẳng vào CreateProcess, không qua list2cmdline."""
        self.assertIsInstance(export._lenh_explorer(self.DD), str)

    def test_duong_dan_khong_khoang_trang_van_duoc_boc_ngoac(self):
        """Bọc ngoặc vô điều kiện. Bọc có điều kiện nghĩa là có hai đường chạy,
        và đường ít gặp hơn là đường không ai thử."""
        dd = r"C:\pp\outputs\ketqua-260905.xlsx"
        self.assertIn(f'/select,"{dd}"', export._lenh_explorer(dd))

    def test_lenh_bat_dau_bang_explorer(self):
        self.assertTrue(export._lenh_explorer(self.DD).startswith("explorer "))


class TestThuMucXuat(unittest.TestCase):
    def test_OUT_DIR_nam_trong_thu_muc_du_an(self):
        """`outputs/` phải là thư mục cạnh `app/`, suy ra từ vị trí file mã
        nguồn — không phải thư mục làm việc hiện tại.

        Nếu dùng đường dẫn tương đối thì nó đổi theo chỗ người dùng khởi động
        tool: double-click từ Desktop ra một chỗ, chạy `python chay.py` từ
        thư mục dự án ra chỗ khác. Cùng một nút, hai nơi lưu.
        """
        goc = Path(__file__).resolve().parent.parent
        self.assertEqual(export.OUT_DIR, goc / "outputs")
        self.assertTrue(export.OUT_DIR.is_absolute())


class TestGitignore(unittest.TestCase):
    def test_outputs_khong_vao_git(self):
        """outputs/ là kết quả sinh ra, .xlsx binary, đổi mỗi lần chạy — cùng
        lý do với data/."""
        goc = Path(__file__).resolve().parent.parent
        self.assertIn("outputs/", (goc / ".gitignore").read_text(encoding="utf-8"))


class TestChonNhomThongTin(Nen):
    """Cột trong file do nhóm người dùng chọn quyết định, không còn cố định."""

    def tieu_de(self, ten):
        _, ws = self.doc(ten)
        return [c.value for c in ws[1]]

    def test_mot_nhom_ra_dung_cot_cua_nhom_do(self):
        r = export.build(self.conn, query="", filters={}, groups=["Tồn kho"])
        self.assertEqual(self.tieu_de(r["file"]), ["Miền bắc", "Miền Nam", "Tổng"])

    def test_nhieu_nhom_giu_thu_tu_khai_bao_trong_GROUPS(self):
        """Bấm Tồn kho trước rồi Định danh, file vẫn theo thứ tự GROUPS — thứ
        tự bấm không được quyết định bố cục file."""
        r = export.build(self.conn, query="", filters={},
                         groups=["Tồn kho", "Định danh"])
        tieu_de = self.tieu_de(r["file"])
        self.assertEqual(tieu_de[0], "Hãng")
        self.assertEqual(tieu_de[-1], "Tổng")

    def test_cot_trung_giua_hai_nhom_chi_xuat_mot_lan(self):
        r = export.build(self.conn, query="", filters={},
                         groups=["Định danh", "Giá bán", "Giá nhập"])
        tieu_de = self.tieu_de(r["file"])
        self.assertEqual(len(tieu_de), len(set(tieu_de)))

    def test_o_so_van_la_kieu_so_va_mang_dinh_dang(self):
        # Xuất đúng một SKU CÓ giá: sắp theo model thì dòng 2 là SZ-100, mà
        # SKU đó không có Giá List — ô trống, đúng như nó phải thế.
        r = export.build(self.conn, models=["TG-001"], groups=["Giá bán"])
        _, ws = self.doc(r["file"])
        cot = self.tieu_de(r["file"]).index("Giá List") + 1
        o = ws.cell(2, cot)
        self.assertIsInstance(o.value, (int, float))
        self.assertEqual(o.number_format, "#,##0")

    def test_o_chu_khong_mang_dinh_dang_so(self):
        r = export.build(self.conn, query="", filters={}, groups=["Định danh"],
                         order="model", direction="asc")
        _, ws = self.doc(r["file"])
        cot = self.tieu_de(r["file"]).index("Model") + 1
        self.assertEqual(ws.cell(2, cot).number_format, "General")

    def test_ma_khong_tim_thay_ghi_N_A_o_moi_cot_tru_model(self):
        r = export.build(self.conn, models=["TG-001", "KHONG-CO"],
                         groups=["Định danh", "Tồn kho"])
        _, ws = self.doc(r["file"])
        tieu_de = self.tieu_de(r["file"])
        cot_model = tieu_de.index("Model") + 1
        self.assertEqual(ws.cell(3, cot_model).value, "KHONG-CO")
        khac = [ws.cell(3, i).value for i in range(1, len(tieu_de) + 1)
                if i != cot_model]
        self.assertTrue(all(v == export.NOT_FOUND for v in khac), khac)

    def test_khong_chon_nhom_nao_thi_tu_choi(self):
        """File không cột không phải là file. Backend từ chối thay vì ghi ra
        một thứ mở lên không có gì."""
        with self.assertRaises(ValueError):
            export.build(self.conn, query="", filters={}, groups=[])

    def test_nhom_la_bi_tu_choi(self):
        with self.assertRaises(ValueError):
            export.build(self.conn, query="", filters={}, groups=["Nhóm ma"])

    def test_endpoint_tra_400_chu_khong_phai_500_khi_chua_chon_nhom(self):
        """Người dùng gửi sai là 400. Rơi xuống 500 thì hộp thoại hiện
        "ValueError: ..." thay vì câu tiếng Việt."""
        from app import api
        res, code = api.handle(self.conn, "export", {"query": "", "groups": []})
        self.assertEqual(code, 400)
        self.assertIn("nhóm", res["error"].lower())

    def test_khong_truyen_groups_thi_giu_bon_cot_cu(self):
        """Đường gọi cũ không được vỡ."""
        r = export.build(self.conn, query="", filters={})
        self.assertEqual(self.tieu_de(r["file"]),
                         ["Hãng", "Nhóm sản phẩm", "Model", "Giá List"])


if __name__ == "__main__":
    unittest.main()

