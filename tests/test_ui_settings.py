"""Kiểm thử app/ui_settings.py: khoá hợp lệ, khoảng giá trị, đọc/ghi khứ hồi."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import db, ui_settings as U  # noqa: E402


class TestKiemTraHopLe(unittest.TestCase):
    def test_theme_chi_nhan_hai_gia_tri(self):
        self.assertEqual(U.validate("ui.theme", "dark"), "dark")
        with self.assertRaises(ValueError):
            U.validate("ui.theme", "blue")

    def test_ui_settings_bom(self):
        self.assertEqual(U.validate("ui.bomModel", "opus"), "opus")
        self.assertEqual(U.validate("ui.bomEffort", "xhigh"), "xhigh")
        for k, bad in (("ui.bomModel", "gpt"), ("ui.bomEffort", "ultra")):
            with self.subTest(k=k), self.assertRaises(ValueError):
                U.validate(k, bad)

    def test_khong_con_khoa_bg_mode(self):
        """Nền chỉ còn ảnh tĩnh (21/10): công tắc Động/Tĩnh bị bỏ. Giá trị cũ
        còn trong DB thì read_all bỏ qua như mọi khoá lạ, không gây lỗi."""
        self.assertNotIn("ui.bgMode", U.FRONTEND_KEYS)
        with self.assertRaises(ValueError):
            U.validate("ui.bgMode", "image")

    def test_panel_op_trong_khoang_0_100(self):
        self.assertEqual(U.validate("ui.panelOp", 55), 55)
        for bad in (-1, 101, "55", True, None):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                U.validate("ui.panelOp", bad)

    def test_bg_blur_trong_khoang_0_30(self):
        self.assertEqual(U.validate("ui.bgBlur", 12.5), 12.5)
        with self.assertRaises(ValueError):
            U.validate("ui.bgBlur", 31)

    def test_drum_la_dict_bon_so_duong_co_the_thieu(self):
        self.assertEqual(U.validate("ui.drum", {"W": 760, "ANG": 28}), {"W": 760, "ANG": 28})
        for bad in ({}, {"W": -1}, {"W": "760"}, {"X": 1}, [760], {"W": float("nan")}):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                U.validate("ui.drum", bad)

    def test_window_dung_hinh_dang(self):
        ok = {"x": -5, "y": 0, "width": 1600, "height": 900, "maximized": False}
        self.assertEqual(U.validate("ui.window", ok), ok)
        for bad in ({"x": 0}, {**ok, "width": 100}, {**ok, "maximized": 1}, {**ok, "extra": 1}):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                U.validate("ui.window", bad)

    def test_khoa_la_bi_tu_choi(self):
        with self.assertRaises(ValueError):
            U.validate("ui.font", "x")
        with self.assertRaises(ValueError):
            U.validate("source_path", "x")


class TestDocGhi(unittest.TestCase):
    def setUp(self):
        self.conn = db.open_db(":memory:")

    def tearDown(self):
        self.conn.close()

    def test_rong_thi_tra_dict_rong(self):
        self.assertEqual(U.read_all(self.conn), {})

    def test_khu_hoi(self):
        U.apply(self.conn, {"ui.theme": "dark", "ui.drum": {"W": 800}})
        self.assertEqual(U.read_all(self.conn), {"ui.theme": "dark", "ui.drum": {"W": 800}})

    def test_ghi_mot_phan_khong_mat_khoa_khac(self):
        U.apply(self.conn, {"ui.theme": "dark", "ui.panelOp": 40})
        U.apply(self.conn, {"ui.panelOp": 60})
        self.assertEqual(U.read_all(self.conn), {"ui.theme": "dark", "ui.panelOp": 60})

    def test_none_la_xoa_khoa(self):
        U.apply(self.conn, {"ui.panelOp": 40})
        U.apply(self.conn, {"ui.panelOp": None})
        self.assertEqual(U.read_all(self.conn), {})

    def test_mot_khoa_sai_thi_khong_ghi_khoa_nao(self):
        U.apply(self.conn, {"ui.theme": "light"})
        with self.assertRaises(ValueError):
            U.apply(self.conn, {"ui.theme": "dark", "ui.panelOp": 500})
        self.assertEqual(U.read_all(self.conn), {"ui.theme": "light"})

    def test_window_bi_tu_choi_khi_khong_cho_phep(self):
        win = {"x": 0, "y": 0, "width": 1600, "height": 900, "maximized": False}
        with self.assertRaises(ValueError):
            U.apply(self.conn, {"ui.window": win})
        self.assertEqual(U.apply(self.conn, {"ui.window": win}, allow_window=True),
                         {"ui.window": win})

    def test_khong_dung_toi_setting_khac(self):
        db.set_setting(self.conn, "source_path", "C:/x.xlsx")
        U.apply(self.conn, {"ui.theme": "dark"})
        self.assertEqual(db.get_setting(self.conn, "source_path"), "C:/x.xlsx")
        self.assertNotIn("source_path", U.read_all(self.conn))

    def test_khoa_ui_la_trong_db_khong_duoc_doc(self):
        """Khoá `ui.*` lạ (bản cũ, sửa tay) không được lọt ra index.html."""
        db.set_setting(self.conn, "ui.font", '"</script>"')
        U.apply(self.conn, {"ui.theme": "dark"})
        self.assertEqual(U.read_all(self.conn), {"ui.theme": "dark"})

    def test_gia_tri_hong_trong_db_bi_bo_qua(self):
        db.set_setting(self.conn, "ui.theme", "{khong-phai-json")
        self.conn.commit()
        self.assertEqual(U.read_all(self.conn), {})

    def test_xoa_khoa_la_bi_tu_choi_va_khong_dung_setting_khac(self):
        db.set_setting(self.conn, "source_path", "C:/x.xlsx")
        self.conn.commit()
        with self.assertRaises(ValueError):
            U.apply(self.conn, {"source_path": None})
        self.assertEqual(db.get_setting(self.conn, "source_path"), "C:/x.xlsx")

    def test_xoa_window_tu_api_bi_tu_choi(self):
        win = {"x": 0, "y": 0, "width": 1600, "height": 900, "maximized": False}
        U.apply(self.conn, {"ui.window": win}, allow_window=True)
        with self.assertRaises(ValueError):
            U.apply(self.conn, {"ui.window": None})
        self.assertEqual(U.apply(self.conn, {"ui.window": None}, allow_window=True), {})


class TestApi(unittest.TestCase):
    def setUp(self):
        from app import api
        self.api = api
        self.conn = db.open_db(":memory:")

    def tearDown(self):
        self.conn.close()

    def test_doc_rong(self):
        res, code = self.api.handle(self.conn, "ui_settings", {})
        self.assertEqual((code, res), (200, {"values": {}}))

    def test_ghi_roi_doc(self):
        res, code = self.api.handle(self.conn, "ui_settings_set",
                                    {"values": {"ui.theme": "dark"}})
        self.assertEqual(code, 200)
        self.assertEqual(res["values"], {"ui.theme": "dark"})
        res, _ = self.api.handle(self.conn, "ui_settings", {})
        self.assertEqual(res["values"], {"ui.theme": "dark"})

    def test_sai_tra_400_va_khong_ghi(self):
        res, code = self.api.handle(self.conn, "ui_settings_set",
                                    {"values": {"ui.theme": "dark", "ui.bgBlur": 99}})
        self.assertEqual(code, 400)
        self.assertIn("ui.bgBlur", res["error"])
        self.assertEqual(U.read_all(self.conn), {})

    def test_window_tu_api_bi_tu_choi(self):
        win = {"x": 0, "y": 0, "width": 1600, "height": 900, "maximized": False}
        res, code = self.api.handle(self.conn, "ui_settings_set", {"values": {"ui.window": win}})
        self.assertEqual(code, 400)
        self.assertEqual(U.read_all(self.conn), {})

    def test_thieu_values_tra_400(self):
        _, code = self.api.handle(self.conn, "ui_settings_set", {})
        self.assertEqual(code, 400)


class TestExportCols(unittest.TestCase):
    """Cột chọn để xuất, nhớ lại cho lần sau."""

    def setUp(self):
        self.conn = db.open_db(":memory:")

    def tearDown(self):
        self.conn.close()

    def test_nhan_danh_sach_khoa_cot_co_that(self):
        v = U.validate("ui.exportCols", ["model", "stock_total"])
        self.assertEqual(v, ["model", "stock_total"])

    def test_danh_sach_rong_la_hop_le(self):
        """Chưa chọn cột nào là một trạng thái thật, không phải lỗi."""
        self.assertEqual(U.validate("ui.exportCols", []), [])

    def test_khoa_cot_khong_co_that_bi_tu_choi(self):
        """Khoá cột đi thẳng vào chỗ dựng cột của file xuất. Nhận bừa thì lần
        xuất sau ra file thiếu cột mà không ai báo."""
        with self.assertRaises(ValueError):
            U.validate("ui.exportCols", ["khong_co_cot_nay"])

    def test_phai_la_danh_sach_chuoi(self):
        for xau in ("model", [1, 2], {"a": 1}, None):
            with self.subTest(gia_tri=xau):
                with self.assertRaises(ValueError):
                    U.validate("ui.exportCols", xau)

    def test_trung_khoa_bi_gop(self):
        self.assertEqual(U.validate("ui.exportCols", ["model", "model"]), ["model"])

    def test_ghi_va_doc_lai(self):
        U.apply(self.conn, {"ui.exportCols": ["list_price"]})
        self.assertEqual(U.read_all(self.conn)["ui.exportCols"], ["list_price"])

    def test_khoa_cu_exportGroups_khong_con_duoc_nhan(self):
        """Đổi từ chọn-theo-nhóm sang chọn-theo-cột. Giá trị cũ trong DB bị
        read_all bỏ qua như mọi khoá ui.* lạ; ghi lại thì bị từ chối."""
        with self.assertRaises(ValueError):
            U.validate("ui.exportGroups", ["Tồn kho"])


if __name__ == "__main__":
    unittest.main()
