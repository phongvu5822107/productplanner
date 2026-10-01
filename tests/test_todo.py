"""Kiểm thử app/todo.py: todo.db được ATTACH vào kết nối chính — việc, nhật ký,
gắn mã, phân loại nhắc, nhập TodoList.txt.

Mọi hàm ngày nhận `today` truyền vào nên test tất định; không test nào đọc
đồng hồ để so ngày.
"""
import shutil
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import db, todo  # noqa: E402

HOM_NAY = date(2026, 10, 8)


class TodoCase(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp, True)
        self.conn = db.open_db(self.tmp / "t.db", same_thread=False)
        self.addCleanup(self.conn.close)
        self.todo_path = self.tmp / "todo.db"
        self.ket_attach = todo.attach(self.conn, self.todo_path)

    def luu(self, **data):
        res = todo.save_task(self.conn, data, HOM_NAY)
        self.assertNotIn("error", res, res)
        return res["task"]

    def sua(self, task, **data):
        data = {"id": task["id"], "updated_at": task["updated_at"], **data}
        res = todo.save_task(self.conn, data, HOM_NAY)
        self.assertNotIn("error", res, res)
        return res["task"]

    def them_ma(self, *models):
        ids = []
        for m in models:
            cur = self.conn.execute(
                "INSERT INTO products(model_norm, model, created_at, updated_at) "
                "VALUES (?, ?, '2026-01-01T00:00:00', '2026-01-01T00:00:00')",
                (db.normalize_model(m), m))
            ids.append(cur.lastrowid)
        self.conn.commit()
        return ids

    def dem(self, bang):
        return self.conn.execute(f"SELECT COUNT(*) FROM todo.{bang}").fetchone()[0]


class TestAttach(TodoCase):
    def test_attach_tao_bang_va_idempotent(self):
        self.assertTrue(self.ket_attach["ok"])
        self.assertTrue(todo.attach(self.conn, self.todo_path)["ok"])   # lần hai trên cùng kết nối
        self.assertTrue(todo.available(self.conn))
        self.assertTrue(self.todo_path.exists())
        bang = {r[0] for r in self.conn.execute(
            "SELECT name FROM todo.sqlite_master WHERE type='table'")}
        self.assertTrue({"tasks", "task_logs", "task_skus", "meta"} <= bang)
        ver = self.conn.execute(
            "SELECT value FROM todo.meta WHERE key = 'schema_version'").fetchone()[0]
        self.assertEqual(ver, str(todo.TODO_SCHEMA_VERSION))
        self.assertEqual(ver, "1")

    def test_attach_file_hong_khong_nem(self):
        rac = self.tmp / "rac.db"
        rac.write_bytes(b"khong phai sqlite " * 60)
        conn = db.open_db(self.tmp / "khac.db", same_thread=False)
        self.addCleanup(conn.close)
        res = todo.attach(conn, rac)
        self.assertIs(res["ok"], False)
        self.assertTrue(res["error"])
        self.assertFalse(todo.available(conn))
        # kết nối chính vẫn dùng được
        self.assertEqual(conn.execute("SELECT COUNT(*) FROM products").fetchone()[0], 0)

    def test_chua_attach_thi_available_false(self):
        conn = db.open_db(self.tmp / "khac.db", same_thread=False)
        self.addCleanup(conn.close)
        self.assertFalse(todo.available(conn))


class TestViec(TodoCase):
    def test_tao_viec_mac_dinh(self):
        t = self.luu(title="  Chụp ảnh  ")
        self.assertEqual(t["title"], "Chụp ảnh")
        self.assertEqual(t["status"], "todo")
        self.assertEqual(t["priority"], "normal")
        self.assertIsNone(t["due_date"])
        self.assertIsNone(t["remind_date"])
        self.assertIsNone(t["done_at"])
        self.assertEqual(t["created_at"], t["updated_at"])
        self.assertEqual(t["created_at"], t["touched_at"])
        self.assertEqual((t["log_count"], t["last_log"], t["skus"]), (0, None, []))

    def test_ten_rong_bi_tu_choi(self):
        self.assertIn("error", todo.save_task(self.conn, {"title": "  "}, HOM_NAY))
        self.assertEqual(self.dem("tasks"), 0)

    def test_ngay_rong_la_none_ngay_sai_bi_tu_choi(self):
        t = self.luu(title="A", due_date="", remind_date="")
        self.assertIsNone(t["due_date"])
        self.assertIsNone(t["remind_date"])
        for sai in ({"due_date": "08/10/2026"}, {"remind_date": "2026-13-40"},
                    {"status": "xong"}, {"priority": "gấp"}):
            res = todo.save_task(self.conn, {"title": "B", **sai}, HOM_NAY)
            self.assertIn("error", res, sai)
        self.assertEqual(self.dem("tasks"), 1)

    def test_luu_lech_updated_at_bi_tu_choi(self):
        t0 = self.luu(title="A")
        t1 = self.sua(t0, title="B")
        # Cùng một giây vẫn phải là hai phiên bản khác nhau.
        self.assertNotEqual(t1["updated_at"], t0["updated_at"])
        res = todo.save_task(
            self.conn, {"id": t0["id"], "title": "C", "updated_at": t0["updated_at"]}, HOM_NAY)
        self.assertEqual(res["error"], "Việc vừa được sửa ở nơi khác")
        self.assertEqual(res["task"]["title"], "B")
        self.assertEqual(todo.get_task(self.conn, t0["id"], HOM_NAY)["task"]["title"], "B")

    def test_thieu_updated_at_khi_sua_bi_tu_choi(self):
        t = self.luu(title="A")
        res = todo.save_task(self.conn, {"id": t["id"], "title": "B"}, HOM_NAY)
        self.assertIn("error", res)
        self.assertEqual(todo.get_task(self.conn, t["id"], HOM_NAY)["task"]["title"], "A")

    def test_sua_mot_phan_giu_truong_con_lai(self):
        t = self.luu(title="A", priority="high", remind_date="2026-10-08", description="mô tả")
        t2 = self.sua(t, remind_date=None)
        self.assertIsNone(t2["remind_date"])
        self.assertEqual((t2["title"], t2["priority"], t2["description"]), ("A", "high", "mô tả"))

    def test_done_at_theo_trang_thai(self):
        t = self.luu(title="A")
        t = self.sua(t, status="done")
        self.assertIsNotNone(t["done_at"])
        t = self.sua(t, status="doing")
        self.assertIsNone(t["done_at"])

    def test_khong_tim_thay_viec(self):
        loi = "Không tìm thấy việc"
        self.assertEqual(todo.delete_task(self.conn, 999)["error"], loi)
        self.assertEqual(todo.get_task(self.conn, 999, HOM_NAY)["error"], loi)
        self.assertEqual(todo.add_log(self.conn, 999, "x", HOM_NAY)["error"], loi)
        res = todo.save_task(self.conn, {"id": 999, "title": "A", "updated_at": "x"}, HOM_NAY)
        self.assertEqual(res["error"], loi)

    def test_xoa_viec_xoa_ca_nhat_ky_va_ma(self):
        a, b = self.them_ma("AAA-1", "BBB-2")
        t = self.luu(title="A", sku_ids=[a, b])
        todo.add_log(self.conn, t["id"], "một", HOM_NAY)
        todo.add_log(self.conn, t["id"], "hai", HOM_NAY)
        self.assertEqual((self.dem("task_logs"), self.dem("task_skus")), (2, 2))
        self.assertEqual(todo.delete_task(self.conn, t["id"]), {"ok": True})
        self.assertEqual((self.dem("tasks"), self.dem("task_logs"), self.dem("task_skus")), (0, 0, 0))


class TestNhatKy(TodoCase):
    def test_nhat_ky_them_sua_xoa(self):
        t = self.luu(title="A")
        l1 = todo.add_log(self.conn, t["id"], "  Dòng 1  ", HOM_NAY)["log"]
        l2 = todo.add_log(self.conn, t["id"], "Dòng 2", HOM_NAY)["log"]
        self.assertEqual(l1["text"], "Dòng 1")
        self.assertIsNone(l1["edited_at"])
        got = todo.get_task(self.conn, t["id"], HOM_NAY)
        self.assertEqual([x["text"] for x in got["logs"]], ["Dòng 2", "Dòng 1"])   # mới nhất trước
        self.assertEqual(got["task"]["log_count"], 2)
        self.assertEqual(got["task"]["last_log"]["text"], "Dòng 2")

        sua = todo.edit_log(self.conn, l1["id"], "Dòng 1 đã sửa", HOM_NAY)
        self.assertEqual(sua["log"]["text"], "Dòng 1 đã sửa")
        self.assertIsNotNone(sua["log"]["edited_at"])
        logs = {x["id"]: x for x in todo.get_task(self.conn, t["id"], HOM_NAY)["logs"]}
        self.assertIsNone(logs[l2["id"]]["edited_at"])

        xoa = todo.delete_log(self.conn, l2["id"], HOM_NAY)
        self.assertEqual(xoa["task"]["log_count"], 1)
        self.assertEqual(xoa["task"]["last_log"]["text"], "Dòng 1 đã sửa")

    def test_nhat_ky_rong_bi_tu_choi(self):
        t = self.luu(title="A")
        self.assertIn("error", todo.add_log(self.conn, t["id"], "   ", HOM_NAY))
        l1 = todo.add_log(self.conn, t["id"], "x", HOM_NAY)["log"]
        self.assertIn("error", todo.edit_log(self.conn, l1["id"], "", HOM_NAY))
        self.assertEqual(self.dem("task_logs"), 1)

    def test_touched_at_doi_khi_ghi_nhat_ky_updated_at_khong(self):
        t0 = self.luu(title="A")
        t1 = todo.add_log(self.conn, t0["id"], "một", HOM_NAY)["task"]
        self.assertGreater(t1["touched_at"], t0["touched_at"])
        self.assertEqual(t1["updated_at"], t0["updated_at"])
        l = todo.get_task(self.conn, t0["id"], HOM_NAY)["logs"][0]
        t2 = todo.edit_log(self.conn, l["id"], "sửa", HOM_NAY)["task"]
        self.assertGreater(t2["touched_at"], t1["touched_at"])
        t3 = todo.delete_log(self.conn, l["id"], HOM_NAY)["task"]
        self.assertGreater(t3["touched_at"], t2["touched_at"])
        self.assertEqual(t3["updated_at"], t0["updated_at"])


class TestMa(TodoCase):
    def test_gan_ma_thay_toan_bo_danh_sach(self):
        a, b = self.them_ma("AAA-1", "BBB-2")
        t = self.luu(title="A", sku_ids=[a, b])
        self.assertEqual([s["sku_id"] for s in t["skus"]], [a, b])
        t = self.sua(t, sku_ids=[b])
        self.assertEqual([s["sku_id"] for s in t["skus"]], [b])
        self.assertEqual(t["skus"][0]["model"], "BBB-2")        # lấy từ main.products
        self.assertEqual(self.dem("task_skus"), 1)
        t = self.sua(t, title="đổi tên")                        # không gửi sku_ids → giữ nguyên
        self.assertEqual([s["sku_id"] for s in t["skus"]], [b])

    def test_gan_ma_bo_trung_va_sai_kieu(self):
        a, = self.them_ma("AAA-1")
        t = self.luu(title="A", sku_ids=[a, a])
        self.assertEqual([s["sku_id"] for s in t["skus"]], [a])
        self.assertIn("error", todo.save_task(self.conn, {"title": "B", "sku_ids": ["x"]}, HOM_NAY))

    def test_ma_khong_con_trong_db(self):
        t = self.luu(title="A", sku_ids=[999999])
        self.assertEqual(t["skus"], [{"sku_id": 999999, "model": None, "present": False, "missing": True}])

    def test_ma_da_roi_excel(self):
        a, = self.them_ma("AAA-1")
        t = self.luu(title="A", sku_ids=[a])
        self.assertEqual(t["skus"], [{"sku_id": a, "model": "AAA-1", "present": True, "missing": False}])
        self.conn.execute("UPDATE products SET is_present = 0 WHERE sku_id = ?", (a,))
        self.conn.commit()
        s = todo.get_task(self.conn, t["id"], HOM_NAY)["task"]["skus"][0]
        self.assertEqual((s["present"], s["missing"]), (False, False))


if __name__ == "__main__":
    unittest.main()
