"""Kiểm thử luồng clone: phát hiện thay đổi, ghi log, vòng đời SKU."""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import clone, db  # noqa: E402
from tests.helpers import make_workbook, perm_headers, sku  # noqa: E402


class CloneCase(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "master.xlsx"
        self.conn = db.open_db(":memory:")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def run_clone(self, **kwargs):
        return clone.run(self.conn, str(self.xlsx), trigger="test", **kwargs)

    def changes(self, run_id=None):
        q = "SELECT * FROM changes"
        args = ()
        if run_id is not None:
            q += " WHERE run_id = ?"
            args = (run_id,)
        return self.conn.execute(q + " ORDER BY id", args).fetchall()

    def product(self, model_norm):
        return self.conn.execute(
            "SELECT * FROM products WHERE model_norm = ?", (model_norm,)).fetchone()


class TestLanDauVaKhongDoi(CloneCase):
    def test_clone_lan_dau_ghi_du_san_pham(self):
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 12.5}), sku("XYZ-200")])
        r = self.run_clone()
        self.assertEqual(r["status"], "OK")
        self.assertEqual(r["rows_read"], 2)
        self.assertEqual(r["rows_new"], 2)
        self.assertEqual(self.product("ABC-100")["fob_usd"], 12.5)

    def test_file_khong_doi_thi_bo_qua(self):
        make_workbook(self.xlsx, [sku("ABC-100")])
        self.run_clone()
        r2 = self.run_clone()
        self.assertEqual(r2["status"], "SKIPPED")
        self.assertEqual(r2["cells_changed"], 0)

    def test_bo_qua_van_ghi_mot_dong_log(self):
        make_workbook(self.xlsx, [sku("ABC-100")])
        self.run_clone()
        self.run_clone()
        n = self.conn.execute("SELECT COUNT(*) c FROM sync_runs").fetchone()["c"]
        self.assertEqual(n, 2)

    def test_ghi_file_giong_het_van_bo_qua_du_mtime_doi(self):
        """Mở Excel rồi đóng không sửa gì vẫn đổi mtime. Hash mới là thứ quyết định."""
        make_workbook(self.xlsx, [sku("ABC-100")])
        self.run_clone()
        data = self.xlsx.read_bytes()
        self.xlsx.write_bytes(data)
        self.assertEqual(self.run_clone()["status"], "SKIPPED")


class TestPhatHienThayDoi(CloneCase):
    def test_sua_cot_theo_doi_sinh_dung_mot_dong(self):
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 12})])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 15})])
        r = self.run_clone()

        rows = self.changes(r["run_id"])
        self.assertEqual(len(rows), 1)
        row = rows[0]
        self.assertEqual(row["kind"], "VALUE")
        self.assertEqual(row["field"], "fob_usd")
        self.assertEqual(row["label"], "FOB")
        self.assertEqual((row["old_value"], row["new_value"]), ("12.0", "15.0"))
        self.assertEqual(row["sku_id"], self.product("ABC-100")["sku_id"])
        self.assertEqual((r["rows_changed"], r["cells_changed"]), (1, 1))

    def test_sua_cot_khong_theo_doi_cap_nhat_nhung_khong_log(self):
        """Mô tả không nằm trong TRACKED_KEYS. Gương vẫn phải đúng, log thì không."""
        make_workbook(self.xlsx, [sku("ABC-100", **{"Mô tả": "Aptomat 100A"})])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"Mô tả": "Aptomat 125A"})])
        r = self.run_clone()
        self.assertEqual(self.product("ABC-100")["description"], "Aptomat 125A")
        self.assertEqual(self.changes(r["run_id"]), [])
        self.assertEqual((r["rows_changed"], r["cells_changed"]), (1, 0))

    def test_sua_cot_phan_quyen_khong_theo_doi_cap_nhat_nhung_khong_log(self):
        """TBP là số nhưng thuộc khối lợi nhuận phân quyền, không nằm trong
        TRACKED_KEYS — cùng một quy tắc như Mô tả, chỉ khác kiểu số."""
        make_workbook(self.xlsx, [sku("ABC-100", **{"TBP": 1000})],
                      extra_headers=perm_headers(41, 49))
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"TBP": 2000})],
                      extra_headers=perm_headers(41, 49))
        r = self.run_clone()
        # make_workbook ánh xạ nhãn -> cột bằng dict thường; "TBP" trùng tên ở
        # cả hai khối nên nhãn sau (khối Đại Lý, cột 49) thắng khi ghi giá trị.
        self.assertEqual(self.product("ABC-100")["profit_dealer_tbp"], 2000)
        self.assertEqual(self.changes(r["run_id"]), [])
        self.assertEqual((r["rows_changed"], r["cells_changed"]), (1, 0))

    def test_sua_extra_khong_log(self):
        make_workbook(self.xlsx, [sku("ABC-100", **{"Ghi chú lạ": "a"})],
                      extra_headers=[(50, "Ghi chú lạ")])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"Ghi chú lạ": "b"})],
                      extra_headers=[(50, "Ghi chú lạ")])
        r = self.run_clone()
        self.assertIn('"b"', self.product("ABC-100")["extra"])
        self.assertEqual(self.changes(r["run_id"]), [])

    def test_so_sanh_sau_khi_ep_kieu_khong_sinh_thay_doi_gia(self):
        """26.5 và 26.50 là một. So chuỗi thô sẽ có hàng nghìn thay đổi giả."""
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 26.5})])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 26.50})])
        r = self.run_clone(force=True)
        self.assertEqual(r["cells_changed"], 0)

    def test_khoang_trang_thua_trong_chuoi_khong_tinh_la_doi(self):
        make_workbook(self.xlsx, [sku("ABC-100", **{"Mô tả": "Aptomat 100A"})])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"Mô tả": "  Aptomat 100A "})])
        self.assertEqual(self.run_clone(force=True)["cells_changed"], 0)

    def test_trong_sang_co_gia_tri_va_nguoc_lai(self):
        make_workbook(self.xlsx, [sku("ABC-100")])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 12})])
        r2 = self.run_clone()
        row = self.changes(r2["run_id"])[0]
        self.assertEqual((row["kind"], row["old_value"], row["new_value"]), ("VALUE", None, "12.0"))
        make_workbook(self.xlsx, [sku("ABC-100")])
        r3 = self.run_clone()
        row = self.changes(r3["run_id"])[0]
        self.assertEqual((row["old_value"], row["new_value"]), ("12.0", None))

    def test_sku_moi_mot_dong_model_added_khong_kem_o(self):
        make_workbook(self.xlsx, [sku("ABC-100")])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100"), sku("NEW-1", **{"FOB": 5, "Giá List": 9})])
        r = self.run_clone()
        rows = self.changes(r["run_id"])
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["kind"], "MODEL_ADDED")
        self.assertEqual(rows[0]["sku_id"], self.product("NEW-1")["sku_id"])
        self.assertIsNone(rows[0]["field"])
        self.assertIsNone(rows[0]["old_value"])
        self.assertEqual((r["rows_new"], r["cells_changed"]), (1, 1))

    def test_cells_changed_dem_so_dong_log(self):
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 1}), sku("XYZ-200", **{"FOB": 1})])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 2, "Chi phí nhập khẩu": 0.04}),
                                  sku("XYZ-200", **{"FOB": 3})],
                      extra_headers=[(21, "Chi phí nhập khẩu")])
        r = self.run_clone()
        self.assertEqual(r["cells_changed"], 3)
        self.assertEqual(len(self.changes(r["run_id"])), 3)


class TestVongDoiSku(CloneCase):
    def test_sku_bien_mat_khong_bi_xoa(self):
        make_workbook(self.xlsx, [sku("ABC-100"), sku("XYZ-200")])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100")])
        r = self.run_clone()

        row = self.product("XYZ-200")
        self.assertIsNotNone(row, "SKU biến mất khỏi Excel không được xoá khỏi DB")
        self.assertEqual(row["is_present"], 0)
        self.assertEqual(r["rows_gone"], 1)
        logs = self.changes(r["run_id"])
        self.assertEqual([x["kind"] for x in logs], ["MODEL_REMOVED"])
        self.assertEqual(logs[0]["sku_id"], row["sku_id"])

    def test_sku_quay_lai_la_model_added_cung_sku_id(self):
        make_workbook(self.xlsx, [sku("ABC-100"), sku("XYZ-200")])
        self.run_clone()
        truoc = self.product("XYZ-200")["sku_id"]
        make_workbook(self.xlsx, [sku("ABC-100")])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100"), sku("XYZ-200")])
        r = self.run_clone()

        self.assertEqual(self.product("XYZ-200")["is_present"], 1)
        self.assertEqual(self.product("XYZ-200")["sku_id"], truoc)
        self.assertEqual((r["rows_new"], r["rows_returned"]), (1, 0))
        self.assertEqual(r["rows_changed"], 0,
                         "SKU quay lại được ghi qua nhánh rows_new, không được "
                         "đếm thêm vào rows_changed")
        logs = self.changes(r["run_id"])
        self.assertEqual([x["kind"] for x in logs], ["MODEL_ADDED"])

    def test_sku_quay_lai_khong_ghi_value_du_gia_doi(self):
        """Quay lại = ghi như thêm mới. Không chạy vòng so cột theo dõi cho
        dòng này, dù FOB đã đổi trong lúc SKU vắng mặt."""
        make_workbook(self.xlsx, [sku("ABC-100"), sku("XYZ-200", **{"FOB": 1})])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100")])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100"), sku("XYZ-200", **{"FOB": 9})])
        r = self.run_clone()

        logs = self.changes(r["run_id"])
        self.assertEqual([x["kind"] for x in logs], ["MODEL_ADDED"])
        self.assertEqual(self.product("XYZ-200")["fob_usd"], 9)
        self.assertEqual(r["cells_changed"], 1)

    def test_sku_id_khong_doi_qua_cac_lan_clone(self):
        make_workbook(self.xlsx, [sku("ABC-100")])
        self.run_clone()
        first = self.product("ABC-100")["sku_id"]
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 99})])
        self.run_clone()
        self.assertEqual(self.product("ABC-100")["sku_id"], first)

    def test_ma_chuan_hoa_bo_khoang_trang_va_dau(self):
        make_workbook(self.xlsx, [sku("TGB1NLE-63Y/3P C16 30mA")])
        self.run_clone()
        self.assertIsNotNone(self.product("TGB1NLE-63Y/3PC1630MA"))


class TestThamSoDong2(CloneCase):
    HDR = [(23, "Giá NK (VND)"), (35, "Bán Lẻ")]

    def _wb(self, rows, params):
        make_workbook(self.xlsx, rows, extra_headers=self.HDR, params=params)

    def test_lan_dau_khong_sinh_param(self):
        self._wb([sku("ABC-100")], {"W": 26500, "AI": 0.3})
        r = self.run_clone()
        self.assertEqual([x["kind"] for x in self.changes(r["run_id"])], ["MODEL_ADDED"])

    def test_doi_ty_gia_sinh_mot_dong_param(self):
        self._wb([sku("ABC-100")], {"W": 26500, "AI": 0.3})
        self.run_clone()
        self._wb([sku("ABC-100")], {"W": 26800, "AI": 0.3})
        r = self.run_clone()
        rows = self.changes(r["run_id"])
        self.assertEqual(len(rows), 1)
        row = rows[0]
        self.assertEqual(row["kind"], "PARAM")
        self.assertIsNone(row["sku_id"])
        self.assertEqual((row["field"], row["label"]), ("23", "Giá NK (VND)"))
        self.assertEqual((row["old_value"], row["new_value"]), ("26500.0", "26800.0"))
        self.assertEqual(r["cells_changed"], 1)

    def test_tham_so_mat_va_moi(self):
        self._wb([sku("ABC-100")], {"W": 26500})
        self.run_clone()
        self._wb([sku("ABC-100")], {"AI": 0.3})
        r = self.run_clone()
        rows = {x["field"]: x for x in self.changes(r["run_id"])}
        self.assertEqual((rows["23"]["old_value"], rows["23"]["new_value"]), ("26500.0", None))
        self.assertEqual((rows["35"]["old_value"], rows["35"]["new_value"]), (None, "0.3"))
        self.assertEqual(rows["35"]["label"], "Bán Lẻ")

    def test_tham_so_khong_doi_khong_log(self):
        self._wb([sku("ABC-100")], {"W": 26500})
        self.run_clone()
        self._wb([sku("ABC-100", **{"FOB": 1})], {"W": 26500.0})
        r = self.run_clone()
        self.assertEqual([x["kind"] for x in self.changes(r["run_id"])], ["VALUE"])

    def test_tham_so_bool_khong_sinh_param_gia(self):
        """Ô dòng 2 có thể là boolean (checkbox). coerce(True, "num") ép
        thành 1.0 trong khi settings lưu lại đúng chuỗi "True" — so hai bên
        lệch nhau và sinh một dòng PARAM giả mỗi lần clone dù giá trị không
        hề đổi."""
        self._wb([sku("ABC-100")], {"W": True})
        self.run_clone()
        self._wb([sku("ABC-100")], {"W": True})
        r = self.run_clone(force=True)
        self.assertEqual([x["kind"] for x in self.changes(r["run_id"])], [])

    def test_save_params_khong_commit_rieng(self):
        """_finish_run là điểm commit duy nhất (nguyên tắc 4). _save_params đổi
        tham số không được tự commit riêng — nếu có, sync_runs vẫn RUNNING mà
        products/changes/settings đã ghi cứng ra đĩa trước đó."""
        self._wb([sku("ABC-100")], {"W": 26500, "AI": 0.3})
        self.run_clone()
        self._wb([sku("ABC-100")], {"W": 26800, "AI": 0.3})

        log = []
        self.conn.set_trace_callback(log.append)
        try:
            r = self.run_clone()
        finally:
            self.conn.set_trace_callback(None)

        self.assertEqual(r["status"], "OK")
        self.assertEqual(log.count("COMMIT"), 1,
                          "phải đúng một COMMIT cho cả lần chạy, không phải một ở "
                          "_save_params và một ở _finish_run")


class TestSchemaDrift(CloneCase):
    def test_cot_la_vao_extra_khong_lam_vo_clone(self):
        make_workbook(self.xlsx, [{"Hãng": "Tengen", "Model": "ABC-100",
                                   "Xuất xứ": "Trung Quốc"}],
                      extra_headers=[(56, "Xuất xứ")])
        r = self.run_clone()
        self.assertEqual(r["status"], "OK")

        import json
        extra = json.loads(self.product("ABC-100")["extra"])
        self.assertEqual(extra["Xuất xứ"], "Trung Quốc")

    def test_cot_la_duoc_ghi_vao_schema_log(self):
        make_workbook(self.xlsx, [sku("ABC-100")], extra_headers=[(56, "Xuất xứ")])
        r = self.run_clone()
        rows = self.conn.execute(
            "SELECT * FROM schema_log WHERE run_id = ? AND status = 'EXTRA'",
            (r["run_id"],)).fetchall()
        self.assertIn("Xuất xứ", [x["header_text"] for x in rows])

    def test_thieu_cot_bat_buoc_thi_dung_han(self):
        """Đổi tên cột Model là mất khoá đối chiếu. Ghi vào là hỏng toàn bộ DB."""
        make_workbook(self.xlsx, [sku("ABC-100")])
        self.run_clone()
        make_workbook(self.xlsx, [{"Hãng": "Tengen", "Mã hàng": "ABC-100"}],
                      drop_headers={"Model"}, extra_headers=[(56, "Mã hàng")])
        r = self.run_clone()

        self.assertEqual(r["status"], "NEEDS_REVIEW")
        self.assertIn("model", r["note"])
        self.assertEqual(len(self.changes(r["run_id"])), 0,
                         "NEEDS_REVIEW không được ghi một ô nào")
        self.assertEqual(self.product("ABC-100")["is_present"], 1,
                         "dữ liệu cũ phải nguyên vẹn")

    def test_thieu_cot_gia_khong_chan_clone_nhung_co_ghi_nhan(self):
        make_workbook(self.xlsx, [sku("ABC-100")], drop_headers={"Giá List"})
        r = self.run_clone()
        self.assertEqual(r["status"], "OK")
        self.assertIn("list_price", r["note"])


class TestCanhBao(CloneCase):
    def test_hai_dong_cung_model_thi_dong_dau_thang(self):
        make_workbook(self.xlsx, [
            sku("ABC-100", **{"Giá List": 111}),
            sku("ABC-100", **{"Giá List": 999}),
        ])
        r = self.run_clone()
        self.assertEqual(self.product("ABC-100")["list_price"], 111)

        warn = self.conn.execute(
            "SELECT * FROM run_warnings WHERE run_id = ? AND kind = 'DUP_MODEL'",
            (r["run_id"],)).fetchall()
        self.assertEqual(len(warn), 1)

    def test_dong_trong_model_bi_bo_qua(self):
        make_workbook(self.xlsx, [sku("ABC-100"), {"Hãng": "Tengen", "Mô tả": "rác"}])
        r = self.run_clone()
        self.assertEqual(r["rows_read"], 1)
        warn = self.conn.execute(
            "SELECT COUNT(*) c FROM run_warnings WHERE kind = 'EMPTY_MODEL'").fetchone()
        self.assertEqual(warn["c"], 1)


class TestTuaNguoc(CloneCase):
    def test_tua_nguoc_change_log_ve_trang_thai_cu(self):
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 10})])
        r1 = self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 12})])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 15})])
        self.run_clone()

        from app import history
        self.assertEqual(history.value_at(self.conn, "ABC-100", "fob_usd", r1["run_id"]), "10.0")

    def test_lich_su_sku_va_run_detail_dung_hinh_dang_cu(self):
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 10})])
        self.run_clone()
        make_workbook(self.xlsx, [sku("ABC-100", **{"FOB": 12})])
        r = self.run_clone()
        from app import history
        hist = history.sku_history(self.conn, self.product("ABC-100")["sku_id"])
        self.assertEqual(hist[0]["change_type"], "VALUE")
        self.assertEqual((hist[0]["column_key"], hist[0]["column_label"]), ("fob_usd", "FOB"))
        self.assertIn("started_at", hist[0])
        det = history.run_detail(self.conn, r["run_id"])
        self.assertEqual(det["changes"][0]["model"], "ABC-100")
        self.assertEqual(det["changes"][0]["change_type"], "VALUE")

    def test_run_detail_xep_param_truoc_model_truoc_value_va_khong_cat(self):
        make_workbook(self.xlsx, [sku(f"M-{i}", **{"FOB": 1}) for i in range(5)],
                      extra_headers=[(23, "Giá NK (VND)")], params={"W": 1})
        self.run_clone()
        make_workbook(self.xlsx, [sku(f"M-{i}", **{"FOB": 2}) for i in range(4)] + [sku("NEW-1")],
                      extra_headers=[(23, "Giá NK (VND)")], params={"W": 2})
        r = self.run_clone()
        from app import history
        kinds = [c["change_type"] for c in history.run_detail(self.conn, r["run_id"])["changes"]]
        self.assertEqual(kinds, ["PARAM", "MODEL_ADDED", "MODEL_REMOVED"] + ["VALUE"] * 4)


class TestBaoVeFileGoc(CloneCase):
    def test_file_xlsx_khong_bi_ghi(self):
        make_workbook(self.xlsx, [sku("ABC-100")])
        before = self.xlsx.read_bytes()
        self.run_clone()
        self.assertEqual(self.xlsx.read_bytes(), before)


if __name__ == "__main__":
    unittest.main()
