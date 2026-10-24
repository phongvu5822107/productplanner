"""Kiểm thử tầng API và bảo vệ file gốc."""
import shutil
import sqlite3
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import api, clone, db, todo  # noqa: E402
from tests.helpers import make_workbook, sku  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
APP_DIR = ROOT / "app"

# Đúng một module được phép mở file .xlsx, và chỉ ở chế độ chỉ đọc.
ALLOWED_READERS = {"clone.py"}

#: Module được phép GHI một workbook: export.py và pl.py (khung P&L), chỉ ra
#: file mới trong outputs/ — ba bài trong TestBaoVeFileGoc chốt điều kiện đó.
ALLOWED_WRITERS = {"export.py", "pl.py"}

#: Script làm sạch mẫu phiếu của khung Đặt hàng: mở mẫu của phòng ban (không
#: read_only — phải sửa trong bộ nhớ rồi lưu bản SẠCH) và chỉ ghi vào
#: app/dat_hang/mau/. Miễn trừ có điều kiện, chốt bởi
#: test_lam_sach_mau_chi_ghi_vao_mau_dir.
MAU_CLEANER = "lam_sach_mau_dat_hang.py"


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


class TestApiViec(unittest.TestCase):
    """Chín route todo_* và khoá `todo` của overview, chạy qua api.handle như HTTP thật."""

    # Cố tình xa đồng hồ thật: route nào quên dùng _hom_nay() sẽ tính nhóm sai.
    HOM_NAY = date(2031, 3, 15)

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp, True)
        self.conn = db.open_db(self.tmp / "t.db", same_thread=False)
        self.addCleanup(self.conn.close)
        self.assertTrue(todo.attach(self.conn, self.tmp / "todo.db")["ok"])
        patcher = mock.patch.object(api, "_hom_nay", lambda: self.HOM_NAY)
        patcher.start()
        self.addCleanup(patcher.stop)

    def call(self, name, payload=None, code=200):
        res, got = api.handle(self.conn, name, payload if payload is not None else {})
        self.assertEqual(got, code, res)
        return res

    def tao(self, **data):
        return self.call("todo_save", {"task": data})["task"]

    def test_chin_route_deu_co_trong_bang(self):
        for name in ("todo_list", "todo_get", "todo_save", "todo_delete", "todo_log_add",
                     "todo_log_edit", "todo_log_delete", "todo_for_sku", "todo_summary"):
            self.assertIn(name, api.ROUTES)

    def test_vong_doi_mot_viec_qua_api(self):
        t = self.tao(title="Chụp ảnh ATS", due_date="2031-03-14")
        self.assertEqual((t["group"], t["days"]), ("overdue", 1))   # `today` do api truyền vào
        res = self.call("todo_get", {"id": t["id"]})
        self.assertEqual(set(res), {"task", "logs"})
        self.assertEqual((res["task"]["group"], res["task"]["days"]), ("overdue", 1))
        self.assertEqual(res["logs"], [])
        log = self.call("todo_log_add", {"task_id": t["id"], "text": "Đã gọi hãng"})
        self.assertEqual(set(log), {"log", "task"})
        self.assertEqual(log["task"]["log_count"], 1)
        self.assertEqual(log["task"]["group"], "overdue")
        sua = self.call("todo_log_edit", {"id": log["log"]["id"], "text": "Đã gọi hãng lần 2"})
        self.assertEqual(sua["log"]["text"], "Đã gọi hãng lần 2")
        self.assertTrue(sua["log"]["edited_at"])
        self.assertEqual(sua["task"]["group"], "overdue")
        xoa = self.call("todo_log_delete", {"id": log["log"]["id"]})
        self.assertEqual(xoa["task"]["log_count"], 0)
        self.assertEqual(xoa["task"]["group"], "overdue")
        self.assertEqual(self.call("todo_delete", {"id": t["id"]}), {"ok": True})
        self.call("todo_get", {"id": t["id"]}, code=400)

    def test_list_bao_ket_qua_nhap_mot_lan(self):
        f = self.tmp / "TodoList.txt"
        f.write_text("-A | Tiến độ: chưa có\ndòng lạc\n", encoding="utf-8")
        self.assertTrue(todo.attach(self.conn, self.tmp / "todo.db", import_from=f)["ok"])
        self.assertEqual(self.call("todo_list")["import_note"], {"imported": 1, "skipped": 1})
        self.assertIsNone(self.call("todo_list")["import_note"])

    def test_list_loc_va_tong(self):
        a = self.tao(title="Alpha đàm phán", due_date="2031-03-01", priority="high")
        self.tao(title="Beta")
        self.tao(title="Gamma xong", status="done")
        res = self.call("todo_list", {"status": "open", "order": "default"})
        self.assertEqual(set(res), {"items", "total", "summary", "import_note"})
        self.assertEqual([x["title"] for x in res["items"]], ["Alpha đàm phán", "Beta"])
        self.assertEqual(res["items"][0]["group"], "overdue")
        self.assertEqual(self.call("todo_list", {"status": "all"})["total"], 3)
        self.assertEqual(self.call("todo_list", {"status": "done"})["total"], 1)
        self.assertEqual([x["id"] for x in self.call("todo_list", {"q": "dam phan"})["items"]], [a["id"]])
        self.assertEqual(self.call("todo_list", {"group": "need"})["total"], 1)
        # Bộ lọc rỗng/None từ client không được thành lỗi.
        self.assertEqual(self.call("todo_list", {"priority": None, "group": "", "q": ""})["total"], 2)
        self.assertEqual(self.call("todo_list")["total"], 2)

    def test_list_loc_sai_tra_400(self):
        self.call("todo_list", {"status": "xong"}, code=400)
        self.call("todo_list", {"order": "ngẫu nhiên"}, code=400)

    def test_save_ten_rong_tra_400(self):
        res = self.call("todo_save", {"task": {"title": "  "}}, code=400)
        self.assertIn("Tên", res["error"])

    def test_save_thieu_task_tra_400(self):
        self.call("todo_save", {}, code=400)

    def test_save_xung_dot_tra_400_kem_ban_hien_tai(self):
        t = self.tao(title="Bản đầu")
        moi = self.call("todo_save", {"task": {"id": t["id"], "updated_at": t["updated_at"],
                                               "title": "Bản hai"}})["task"]
        res = self.call("todo_save", {"task": {"id": t["id"], "updated_at": t["updated_at"],
                                                "title": "Bản ba"}}, code=400)
        self.assertEqual(res["error"], "Việc vừa được sửa ở nơi khác")
        self.assertEqual(res["task"]["title"], "Bản hai")
        self.assertEqual(res["task"]["updated_at"], moi["updated_at"])

    def test_log_rong_va_thieu_id_tra_400(self):
        t = self.tao(title="A")
        self.call("todo_log_add", {"task_id": t["id"], "text": "  "}, code=400)
        thieu = self.call("todo_log_add", {"task_id": t["id"]}, code=400)
        self.assertIn("Dòng nhật ký", thieu["error"])   # không phải "Thiếu tham số 'text'"
        self.call("todo_log_add", {"text": "x"}, code=400)
        self.call("todo_log_edit", {"id": 424242, "text": "x"}, code=400)
        self.call("todo_log_delete", {"id": 424242}, code=400)

    def test_for_sku_va_summary(self):
        a = self.conn.execute(
            "INSERT INTO products(model_norm, model, created_at, updated_at) "
            "VALUES ('AAA1', 'AAA-1', '2026-01-01T00:00:00', '2026-01-01T00:00:00')").lastrowid
        self.conn.commit()
        x = self.tao(title="Có mã", sku_ids=[a], due_date="2031-03-15")
        self.tao(title="Mã đã xong", sku_ids=[a], status="done")
        self.tao(title="Không mã")
        res = self.call("todo_for_sku", {"sku_id": a})
        self.assertEqual(set(res), {"items"})
        self.assertEqual([t["id"] for t in res["items"]], [x["id"]])
        self.assertEqual(res["items"][0]["skus"][0]["model"], "AAA-1")
        self.assertEqual(res["items"][0]["group"], "due")
        self.call("todo_for_sku", {}, code=400)
        tom = self.call("todo_summary")
        # Việc không ngày có touched_at theo đồng hồ thật, cách "hôm nay" giả 2031 cả năm → stale.
        self.assertEqual(tom, {"overdue": 0, "due": 1, "soon": 0, "stale": 1, "need": 1, "open": 2})

    def test_chua_attach_thi_moi_route_tra_400_noi_ten_todo_db(self):
        conn = db.open_db(":memory:")
        self.addCleanup(conn.close)
        with mock.patch.object(todo, "_last_path", self.tmp / "todo-loi.db"):
            for name, payload in (
                    ("todo_list", {}), ("todo_get", {"id": 1}), ("todo_save", {"task": {"title": "x"}}),
                    ("todo_delete", {"id": 1}), ("todo_log_add", {"task_id": 1, "text": "x"}),
                    ("todo_log_edit", {"id": 1, "text": "x"}), ("todo_log_delete", {"id": 1}),
                    ("todo_for_sku", {"sku_id": 1}), ("todo_summary", {})):
                with self.subTest(route=name):
                    res, code = api.handle(conn, name, payload)
                    self.assertEqual(code, 400, res)
                    self.assertIn("todo.db", res["error"])
                    self.assertIn("todo-loi.db", res["error"])

    def test_overview_co_khoa_todo(self):
        self.tao(title="A", due_date="2031-03-01")
        self.tao(title="B")
        res = self.call("overview")
        self.assertEqual(res["todo"], {"overdue": 1, "due": 0, "soon": 0, "stale": 1, "need": 1, "open": 2})
        # Phần còn lại của Tổng quan vẫn nguyên.
        for k in ("totals", "brands", "stock", "statuses", "duplicates"):
            self.assertIn(k, res)

    def test_overview_todo_none_khi_khong_attach(self):
        conn = db.open_db(":memory:")
        self.addCleanup(conn.close)
        res, code = api.handle(conn, "overview", {})
        self.assertEqual(code, 200, res)
        self.assertIsNone(res["todo"])
        self.assertIn("totals", res)

    def test_overview_khong_vo_khi_tom_tat_viec_loi(self):
        with mock.patch.object(todo, "summary", side_effect=sqlite3.DatabaseError("hỏng")):
            res = self.call("overview")
        self.assertIsNone(res["todo"])
        self.assertIn("totals", res)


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
        self.assertEqual(readers - {MAU_CLEANER}, ALLOWED_READERS)

    def test_moi_lan_mo_deu_read_only(self):
        for path in self.modules():
            if path.name == MAU_CLEANER:
                continue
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
            if path.name in ALLOWED_WRITERS or path.name == MAU_CLEANER:
                continue
            text = path.read_text(encoding="utf-8")
            self.assertNotIn("wb.save", text, path.name)
            self.assertNotIn("workbook.save", text, path.name)

    def test_lam_sach_mau_chi_ghi_vao_mau_dir(self):
        """Script làm sạch mẫu ghi đúng MỘT chỗ: app/dat_hang/mau/<tên cố định>.
        Không đọc settings, không biết file Master ở đâu."""
        text = (ROOT / "scripts" / MAU_CLEANER).read_text(encoding="utf-8")
        self.assertEqual(text.count("wb.save("), 1)
        self.assertIn("wb.save(dich)", text)
        self.assertIn('dich = MAU_DIR / bc["file"]', text)
        self.assertNotIn("source_path", text)
        self.assertNotIn("get_setting", text)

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
        # pl.py dựng tên bằng export._ten_trong và ghi thẳng vào export.OUT_DIR.
        text = (APP_DIR / "pl.py").read_text(encoding="utf-8")
        luu = [d for d in text.splitlines() if "wb.save" in d]
        self.assertEqual(len(luu), 1)
        self.assertIn("wb.save(export.OUT_DIR / ten)", luu[0])


if __name__ == "__main__":
    unittest.main()
