"""Kiểm thử tầng API và bảo vệ file gốc."""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import api, clone, db  # noqa: E402
from tests.helpers import make_workbook, sku  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
APP_DIR = ROOT / "app"

# Đúng một module được phép mở file .xlsx, và chỉ ở chế độ chỉ đọc.
ALLOWED_READERS = {"clone.py"}

#: Module được phép GHI một workbook. Chỉ export.py, và chỉ ra file mới trong
#: outputs/ — ba bài trong TestBaoVeFileGoc chốt điều kiện đó.
ALLOWED_WRITERS = {"export.py"}


def _load_workbook_calls(text):
    """Trích trọn vẹn từng lời gọi load_workbook, đếm ngoặc để không cắt sớm.

    Regex ngây thơ [^)]* sẽ dừng ở dấu ) của str(path) và bỏ sót read_only.
    Hàng rào an toàn thì không được có điểm mù.
    """
    calls = []
    marker = "load_workbook("
    start = text.find(marker)
    while start != -1:
        depth, i = 0, start + len(marker) - 1
        while i < len(text):
            if text[i] == "(":
                depth += 1
            elif text[i] == ")":
                depth -= 1
                if depth == 0:
                    break
            i += 1
        calls.append(text[start:i + 1])
        start = text.find(marker, i)
    return calls


class TestApi(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "master.xlsx"
        self.conn = db.open_db(":memory:")
        make_workbook(self.xlsx, [sku("ABC-100", **{"Giá List": 1000}),
                                  sku("XYZ-200", brand="Shizuma")])
        clone.run(self.conn, str(self.xlsx), trigger="test")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def call(self, name, payload=None):
        result, code = api.handle(self.conn, name, payload or {})
        self.assertEqual(code, 200, result)
        return result

    def test_meta_tra_ve_cot_va_nhom(self):
        meta = self.call("meta")
        self.assertGreater(len(meta["columns"]), 40)
        self.assertTrue(meta["groups"])

    def test_search_va_product(self):
        res = self.call("search", {"query": "ABC"})
        self.assertEqual(res["total"], 1)
        sku_id = res["items"][0]["sku_id"]
        detail = self.call("product", {"sku_id": sku_id})
        self.assertEqual(detail["product"]["model"], "ABC-100")
        self.assertTrue(detail["history"])

    def test_runs_va_run_detail(self):
        runs = self.call("runs")
        self.assertEqual(len(runs["items"]), 1)
        detail = self.call("run_detail", {"run_id": runs["items"][0]["run_id"]})
        self.assertEqual(detail["run"]["status"], "OK")

    def test_endpoint_khong_ton_tai_tra_404(self):
        _, code = api.handle(self.conn, "khong-co-dau", {})
        self.assertEqual(code, 404)

    def test_thieu_tham_so_tra_400(self):
        _, code = api.handle(self.conn, "product", {})
        self.assertEqual(code, 400)

    def test_status_dem_dung(self):
        s = self.call("status")
        self.assertEqual(s["total"], 2)
        self.assertNotIn("present", s)
        self.assertNotIn("gone", s)

    def test_status_total_khong_tinh_sku_da_roi(self):
        make_workbook(self.xlsx, [sku("ABC-100", **{"Giá List": 1000})])
        clone.run(self.conn, str(self.xlsx), trigger="test")
        s = self.call("status")
        self.assertEqual(s["total"], 1)
        self.assertNotIn("gone", s)

    def test_product_cua_sku_da_roi_tra_400(self):
        gone_id = self.conn.execute(
            "SELECT sku_id FROM products WHERE model='XYZ-200'").fetchone()["sku_id"]
        make_workbook(self.xlsx, [sku("ABC-100", **{"Giá List": 1000})])
        clone.run(self.conn, str(self.xlsx), trigger="test")
        res, code = api.handle(self.conn, "product", {"sku_id": gone_id})
        self.assertEqual(code, 400)
        self.assertIn("Không tìm thấy", res["error"])


class TestDinhTuyenXuat(unittest.TestCase):
    def test_co_endpoint_xuat_va_mo_thu_muc(self):
        from app import api
        self.assertIn("export", api.ROUTES)
        self.assertIn("open_export", api.ROUTES)

    def test_mo_thu_muc_bao_loi_ro_rang_thay_vi_no(self):
        """Tên xấu phải ra thông báo đọc được kèm mã 400, không phải một
        traceback 500 — người dùng cuối là người đọc chuỗi này."""
        from app import api
        body, code = api.handle(None, "open_export", {"file": "../x"})
        self.assertEqual(code, 400)
        self.assertIn("không hợp lệ", body["error"])


class TestBaoVeFileGoc(unittest.TestCase):
    """Quét mã nguồn: file .xlsx của người dùng không bao giờ bị ghi."""

    def modules(self):
        return sorted(APP_DIR.glob("*.py")) + sorted((ROOT / "scripts").glob("*.py"))

    def test_chi_mot_module_doc_excel(self):
        readers = {p.name for p in self.modules()
                   if "load_workbook" in p.read_text(encoding="utf-8")}
        self.assertEqual(readers, ALLOWED_READERS)

    def test_moi_lan_mo_deu_read_only(self):
        for path in self.modules():
            for call in _load_workbook_calls(path.read_text(encoding="utf-8")):
                self.assertIn("read_only=True", call, f"{path.name}: {call}")

    def test_khong_co_lenh_ghi_workbook(self):
        """Chỉ export.py được ghi workbook, và nó ghi ra file MỚI trong outputs/.

        Bất biến cần giữ không phải là "không module nào ghi .xlsx" — mà là
        "file .xlsx của người dùng không bao giờ bị ghi". Hai bài dưới đây
        chốt lý do export.py an toàn, nên chỗ miễn trừ này không phải một lỗ
        hổng mà là một ngoại lệ có điều kiện.
        """
        for path in self.modules():
            if path.name in ALLOWED_WRITERS:
                continue
            text = path.read_text(encoding="utf-8")
            self.assertNotIn("wb.save", text, path.name)
            self.assertNotIn("workbook.save", text, path.name)

    def test_module_ghi_workbook_khong_biet_duong_dan_nguon(self):
        """export.py không thể ghi đè file gốc vì nó không biết file gốc ở đâu.

        Nó không đọc `source_path` từ settings, không nhận đường dẫn nào từ
        ngoài, và `test_chi_mot_module_doc_excel` đã chốt nó không đọc Excel.
        Ba điều đó cộng lại: nó không có cách nào chạm tới file của người dùng.
        """
        for ten in ALLOWED_WRITERS:
            text = (APP_DIR / ten).read_text(encoding="utf-8")
            with self.subTest(module=ten):
                self.assertNotIn("source_path", text)
                self.assertNotIn("get_setting", text)

    def test_module_ghi_workbook_chi_ghi_trong_outputs(self):
        """Mọi đường ghi đều bắt đầu từ OUT_DIR. Nhận một đường dẫn tuỳ ý rồi
        ghi vào đó là cách bất biến này chết mà không ai nhận ra."""
        text = (APP_DIR / "export.py").read_text(encoding="utf-8")
        self.assertRegex(text, r"OUT_DIR\s*=\s*Path\(__file__\)")
        for dong in text.splitlines():
            if "wb.save" in dong:
                self.assertIn("duong_dan", dong,
                              "wb.save phải ghi vào đường dẫn dựng từ OUT_DIR")


if __name__ == "__main__":
    unittest.main()
