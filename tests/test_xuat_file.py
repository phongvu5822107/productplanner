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
        # Không truyền `cols` nên dùng bộ bốn cột cũ: Hãng · Nhóm · Model ·
        # Giá List, Model ở cột 3.
        r = export.build(self.conn, models=["SZ-100", "TG-001"])
        self.assertEqual((r["rows"], r["missing"]), (2, 1))
        _, ws = self.doc(r["file"])
        # SZ-100 đã rời Excel: DÒNG ĐẦU vì nó được dán đầu tiên, Model giữ
        # nguyên văn, ba cột kia N/A.
        self.assertEqual([ws.cell(2, c).value for c in range(1, 5)],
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

    def test_ma_khong_co_giu_dung_vi_tri_da_dan(self):
        """Dán mã sai ở ĐẦU thì nó ở dòng đầu. Dồn xuống cuối cho dễ rà thì
        số dòng trong file không còn khớp số thứ tự trong danh sách đã dán."""
        r = export.build(self.conn, models=["ZZZ-KHONG-CO", "TG-001"])
        _, ws = self.doc(r["file"])
        # Bộ bốn cột cũ: Model ở cột 3.
        self.assertEqual(ws.cell(2, 3).value, "ZZZ-KHONG-CO")
        self.assertEqual(ws.cell(3, 3).value, "TG-001")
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


class TestChonCotThongTin(Nen):
    """Cột trong file do người dùng chọn TỪNG CỘT, không còn cố định."""

    def tieu_de(self, ten):
        _, ws = self.doc(ten)
        return [c.value for c in ws[1]]

    def test_mot_cot_ra_model_cong_cot_do(self):
        """Model luôn đứng đầu — xem TestModelLuonCoVaDungThuTu."""
        r = export.build(self.conn, query="", filters={}, cols=["stock_total"])
        self.assertEqual(self.tieu_de(r["file"]), ["Model", "Tổng tồn kho"])

    def test_thu_tu_theo_khai_bao_trong_GROUPS_khong_theo_thu_tu_bam(self):
        """Bấm Tổng trước rồi Hãng, file vẫn theo thứ tự GROUPS — thứ tự bấm
        không được quyết định bố cục file, nếu không thì hai lần xuất cùng một
        bộ cột ra hai file khác nhau."""
        r = export.build(self.conn, query="", filters={},
                         cols=["stock_total", "brand", "model"])
        self.assertEqual(self.tieu_de(r["file"]), ["Model", "Hãng", "Tổng tồn kho"])

    def test_cot_lap_trong_danh_sach_chi_xuat_mot_lan(self):
        r = export.build(self.conn, query="", filters={},
                         cols=["model", "model", "brand"])
        tieu_de = self.tieu_de(r["file"])
        self.assertEqual(tieu_de, ["Model", "Hãng"])

    def test_o_so_van_la_kieu_so_va_mang_dinh_dang(self):
        r = export.build(self.conn, models=["TG-001"], cols=["list_price"])
        _, ws = self.doc(r["file"])
        o = ws.cell(2, self.tieu_de(r["file"]).index("Giá List") + 1)
        self.assertIsInstance(o.value, (int, float))
        self.assertEqual(o.number_format, "#,##0")

    def test_o_chu_khong_mang_dinh_dang_so(self):
        r = export.build(self.conn, query="", filters={}, cols=["model"],
                         order="model", direction="asc")
        _, ws = self.doc(r["file"])
        self.assertEqual(ws.cell(2, 1).number_format, "General")

    def test_ma_khong_tim_thay_ghi_N_A_o_moi_cot_tru_model(self):
        r = export.build(self.conn, models=["TG-001", "KHONG-CO"],
                         cols=["brand", "model", "stock_total"])
        _, ws = self.doc(r["file"])
        tieu_de = self.tieu_de(r["file"])
        cot_model = tieu_de.index("Model") + 1
        self.assertEqual(ws.cell(3, cot_model).value, "KHONG-CO")
        khac = [ws.cell(3, i).value for i in range(1, len(tieu_de) + 1)
                if i != cot_model]
        self.assertTrue(all(v == export.NOT_FOUND for v in khac), khac)

    def test_khong_chon_cot_nao_van_ra_file_mot_cot_model(self):
        """Không còn từ chối: Model luôn có, nên file rỗng nhất vẫn là một danh
        sách mã theo đúng thứ tự — có ích thật."""
        r = export.build(self.conn, query="", filters={}, cols=[])
        self.assertEqual(self.tieu_de(r["file"]), ["Model"])

    def test_khoa_cot_la_bi_tu_choi(self):
        with self.assertRaises(ValueError):
            export.build(self.conn, query="", filters={}, cols=["khong_co_cot"])

    def test_endpoint_tra_400_chu_khong_phai_500_khi_khoa_cot_la(self):
        """Người dùng gửi sai là 400. Rơi xuống 500 thì hộp thoại hiện
        "ValueError: ..." thay vì câu tiếng Việt."""
        from app import api
        res, code = api.handle(self.conn, "export",
                               {"query": "", "cols": ["khong_co_cot_nay"]})
        self.assertEqual(code, 400)
        self.assertIn("cột", res["error"].lower())

    def test_khong_truyen_cols_thi_giu_bon_cot_cu(self):
        """Đường gọi cũ không được vỡ."""
        r = export.build(self.conn, query="", filters={})
        self.assertEqual(self.tieu_de(r["file"]),
                         ["Hãng", "Nhóm sản phẩm", "Model", "Giá List"])



class TestModelLuonCoVaDungThuTu(Nen):
    """Hai bất biến của file xuất, không phụ thuộc người dùng tick gì.

    1. Cột Model LUÔN có và đứng ĐẦU. Một file không có mã thì không dòng nào
       nhận dạng được — và với mã không tìm thấy, Model là ô duy nhất mang dữ
       liệu.
    2. Dòng giữ ĐÚNG thứ tự đã dán, kể cả mã không tìm thấy. Dán 200 mã thì
       dòng thứ 47 trong file là mã thứ 47 trong danh sách gốc; dồn mã sai
       xuống cuối là phá đúng phép dò ngược đó.
    """

    def tieu_de(self, ten):
        _, ws = self.doc(ten)
        return [c.value for c in ws[1]]

    def cot(self, ten, nhan):
        _, ws = self.doc(ten)
        i = self.tieu_de(ten).index(nhan) + 1
        return [ws.cell(r, i).value for r in range(2, ws.max_row + 1)]

    def test_model_dung_dau_du_khong_tick(self):
        r = export.build(self.conn, query="", filters={}, cols=["list_price"])
        self.assertEqual(self.tieu_de(r["file"]), ["Model", "Giá List"])

    def test_model_dung_dau_ke_ca_khi_tick_ca_nhom_dinh_danh(self):
        """Trong GROUPS, model là khoá THỨ NĂM của nhóm Định danh. Nó vẫn phải
        ra cột đầu tiên."""
        r = export.build(self.conn, query="", filters={},
                         cols=["brand", "category", "series", "product_name", "model"])
        self.assertEqual(self.tieu_de(r["file"])[0], "Model")

    def test_khong_sinh_hai_cot_model(self):
        r = export.build(self.conn, query="", filters={}, cols=["model", "brand"])
        tieu_de = self.tieu_de(r["file"])
        self.assertEqual(tieu_de.count("Model"), 1)

    def test_khong_tick_cot_nao_van_ra_file_mot_cot_model(self):
        """Danh sách mã theo đúng thứ tự đã dán là một file có ích thật."""
        r = export.build(self.conn, query="", filters={}, cols=[])
        self.assertEqual(self.tieu_de(r["file"]), ["Model"])

    def test_ma_khong_tim_thay_giu_dung_vi_tri_da_dan(self):
        r = export.build(self.conn, cols=["brand"],
                         models=["TG-002", "KHONG-CO", "TG-001"])
        self.assertEqual(self.cot(r["file"], "Model"),
                         ["TG-002", "KHONG-CO", "TG-001"])

    def test_ma_sai_o_dau_danh_sach_van_dung_cho(self):
        r = export.build(self.conn, cols=["brand"],
                         models=["KHONG-CO", "TG-001"])
        self.assertEqual(self.cot(r["file"], "Model"), ["KHONG-CO", "TG-001"])
        self.assertEqual(self.cot(r["file"], "Hãng"), [export.NOT_FOUND, "Tengen"])

    def test_dem_missing_van_dung_sau_khi_doi_thu_tu(self):
        r = export.build(self.conn, cols=["brand"],
                         models=["KHONG-CO", "TG-001", "CUNG-KHONG-CO"])
        self.assertEqual(r["rows"], 3)
        self.assertEqual(r["missing"], 2)


if __name__ == "__main__":
    unittest.main()

