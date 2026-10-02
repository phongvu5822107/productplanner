"""Kiểm thử app/todo.py: todo.db được ATTACH vào kết nối chính — việc, nhật ký,
gắn mã, phân loại nhắc, nhập TodoList.txt.

Mọi hàm ngày nhận `today` truyền vào nên test tất định; không test nào đọc
đồng hồ để so ngày.
"""
import hashlib
import shutil
import sqlite3
import sys
import tempfile
import unicodedata
import unittest
from datetime import date
from pathlib import Path
from unittest import mock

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

    def cham(self, task, iso):
        """Đặt touched_at về một thời điểm cố định — test không được dựa vào đồng hồ máy."""
        self.conn.execute("UPDATE todo.tasks SET touched_at = ? WHERE id = ?", (iso, task["id"]))
        self.conn.commit()

    def moi(self, **data):
        """Tạo việc rồi đặt touched_at = hôm qua: không rơi vào nhóm 'lâu không đụng'."""
        t = self.luu(**data)
        self.cham(t, "2026-10-07T09:00:00")
        return t["id"]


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

    def test_nam_ngoai_2000_2099_bi_tu_choi(self):
        """Chromium (WebView2) bắn change với "0002-10-08" khi đang gõ dở năm. Server
        là lớp chặn cuối: một ngày năm 0002 không bao giờ là ý người dùng."""
        for k in ("due_date", "remind_date"):
            for sai in ("0002-10-08", "1999-12-31", "2100-01-01"):
                res = todo.save_task(self.conn, {"title": "B", k: sai}, HOM_NAY)
                self.assertIn("error", res, (k, sai))
        t = self.luu(title="A", due_date="2000-01-01", remind_date="2099-12-31")
        self.assertEqual((t["due_date"], t["remind_date"]), ("2000-01-01", "2099-12-31"))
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


def _viec(**kw):
    return {"status": "todo", "due_date": None, "remind_date": None,
            "touched_at": "2026-10-07T09:00:00", **kw}


class TestPhanLoai(unittest.TestCase):
    def test_phan_loai_bien(self):
        cases = [
            (_viec(due_date="2026-10-07"), ("overdue", 1, None)),
            (_viec(due_date="2026-10-08"), ("due", 0, "due")),
            (_viec(remind_date="2026-10-08"), ("due", 0, "remind")),
            (_viec(remind_date="2026-10-01"), ("due", 7, "remind")),    # days = số ngày kể từ ngày nhắc
            (_viec(due_date="2026-10-11"), ("soon", 3, None)),
            (_viec(due_date="2026-10-12"), ("other", None, None)),
            (_viec(touched_at="2026-09-24T09:00:00"), ("stale", 14, None)),
            (_viec(touched_at="2026-09-25T09:00:00"), ("other", None, None)),
            (_viec(due_date="2026-10-07", remind_date="2026-10-08"), ("overdue", 1, None)),
            (_viec(due_date="2026-10-08", remind_date="2026-10-01"), ("due", 0, "due")),
            (_viec(due_date="2026-10-11", remind_date="2026-10-01"), ("due", 7, "remind")),   # nhắc thắng "sắp hạn"
            (_viec(remind_date="2026-10-20", touched_at="2026-09-01T09:00:00"), ("other", None, None)),
            (_viec(status="done", due_date="2026-10-01"), ("done", None, None)),
        ]
        for task, ket_qua in cases:
            with self.subTest(task=task):
                self.assertEqual(todo.classify(task, HOM_NAY), ket_qua)


class TestTongHopVaDanhSach(TodoCase):
    def test_remind_sau_han_chot_co_co(self):
        self.assertTrue(self.luu(title="A", due_date="2026-10-10", remind_date="2026-10-12")["remind_after_due"])
        self.assertFalse(self.luu(title="B", due_date="2026-10-10", remind_date="2026-10-10")["remind_after_due"])
        self.assertFalse(self.luu(title="C", remind_date="2026-10-12")["remind_after_due"])
        self.assertFalse(self.luu(title="D")["remind_after_due"])

    def test_task_dict_co_nhom_nhan(self):
        t = self.luu(title="A", due_date="2026-10-06")
        self.assertEqual((t["group"], t["days"], t["reason"]), ("overdue", 2, None))

    def _dung_mot_viec_moi_nhom(self):
        self.moi(title="quá hạn", due_date="2026-10-01")
        self.moi(title="đến hạn", due_date="2026-10-08")
        self.moi(title="sắp hạn", due_date="2026-10-10")
        stale = self.luu(title="lâu")
        self.cham(stale, "2026-09-01T09:00:00")
        self.moi(title="còn lại")
        self.moi(title="xong", status="done", due_date="2026-10-01")

    def test_summary_dem_dung(self):
        self._dung_mot_viec_moi_nhom()
        self.assertEqual(todo.summary(self.conn, HOM_NAY),
                         {"overdue": 1, "due": 1, "soon": 1, "stale": 1, "need": 2, "open": 5})

    def test_sap_mac_dinh(self):
        ids = {}
        ids["A"] = self.moi(title="A", due_date="2026-10-01", priority="low")        # quá hạn, thấp
        ids["B"] = self.moi(title="B", due_date="2026-10-05", priority="high")       # quá hạn, cao
        ids["C"] = self.moi(title="C", due_date="2026-10-08")                        # đến hạn
        ids["D"] = self.moi(title="D", due_date="2026-10-10", priority="high")       # sắp, cao, hạn xa
        ids["E"] = self.moi(title="E", due_date="2026-10-09", priority="high")       # sắp, cao, hạn gần
        ids["J"] = self.moi(title="J", due_date="2026-10-09")                        # sắp, thường
        stale = self.luu(title="I")
        self.cham(stale, "2026-09-01T09:00:00")
        ids["I"] = stale["id"]                                                       # lâu không đụng
        ids["F"] = self.moi(title="F", priority="high")                              # còn lại, cao
        ids["H"] = self.moi(title="H", due_date="2026-10-30")                        # còn lại, có hạn xa
        ids["G"] = self.moi(title="G")                                               # còn lại, không hạn
        ten = [t["title"] for t in todo.list_tasks(self.conn, HOM_NAY)["items"]]
        self.assertEqual(ten, ["B", "A", "C", "E", "D", "J", "I", "F", "H", "G"])

    def test_sap_theo_hach_chot_moi_tao_moi_dung(self):
        a = self.moi(title="A", due_date="2026-10-20")
        b = self.moi(title="B")                         # không hạn → cuối
        c = self.moi(title="C", due_date="2026-10-15")
        self.cham({"id": a}, "2026-10-07T12:00:00")
        self.cham({"id": c}, "2026-10-07T10:00:00")
        self.conn.execute("UPDATE todo.tasks SET created_at = '2026-10-01T09:00:00' WHERE id = ?", (c,))
        self.conn.execute("UPDATE todo.tasks SET created_at = '2026-10-03T09:00:00' WHERE id = ?", (a,))
        self.conn.execute("UPDATE todo.tasks SET created_at = '2026-10-02T09:00:00' WHERE id = ?", (b,))
        self.conn.commit()
        ten = lambda order: [t["title"] for t in todo.list_tasks(self.conn, HOM_NAY, order=order)["items"]]
        self.assertEqual(ten("due"), ["C", "A", "B"])
        self.assertEqual(ten("created"), ["A", "B", "C"])
        self.assertEqual(ten("touched"), ["A", "C", "B"])    # 12:00 · 10:00 · 09:00

    def test_loc_trang_thai_nhom_va_q_khong_dau(self):
        self.moi(title="Cập nhật đàm phán giá MCCB", due_date="2026-10-01")
        self.moi(title="Chụp ảnh", description="Đàm phán lại với hãng", status="doing")
        self.moi(title="Làm quick manual", due_date="2026-10-08", priority="high")
        self.moi(title="Việc đã xong", status="done")
        ten = lambda **kw: sorted(t["title"] for t in todo.list_tasks(self.conn, HOM_NAY, **kw)["items"])
        self.assertEqual(len(ten()), 3)                                  # mặc định: chưa xong
        self.assertEqual(ten(status="done"), ["Việc đã xong"])
        self.assertEqual(ten(status="doing"), ["Chụp ảnh"])
        self.assertEqual(ten(status="todo"), ["Cập nhật đàm phán giá MCCB", "Làm quick manual"])
        self.assertEqual(len(ten(status="all")), 4)
        self.assertEqual(ten(q="dam phan"), sorted(["Cập nhật đàm phán giá MCCB", "Chụp ảnh"]))   # tên + mô tả
        self.assertEqual(ten(q="ĐÀM PHÁN mccb"), ["Cập nhật đàm phán giá MCCB"])         # hoa/thường, nhiều từ
        self.assertEqual(ten(q="khong co"), [])
        self.assertEqual(ten(group="need"), ["Cập nhật đàm phán giá MCCB", "Làm quick manual"])
        self.assertEqual(ten(group="overdue"), ["Cập nhật đàm phán giá MCCB"])
        self.assertEqual(ten(priority="high"), ["Làm quick manual"])

    def test_danh_sach_tra_total_va_summary(self):
        self.moi(title="Alpha", due_date="2026-10-01")
        self.moi(title="Beta", due_date="2026-10-02")
        self.moi(title="Gamma")
        res = todo.list_tasks(self.conn, HOM_NAY, q="alpha")
        self.assertEqual((res["total"], len(res["items"])), (1, 1))
        # Tổng không chạy theo bộ lọc: tiêu đề "K cần xử lý" không được nhảy khi gõ ô lọc.
        self.assertEqual(res["summary"], todo.summary(self.conn, HOM_NAY))
        self.assertEqual((res["summary"]["need"], res["summary"]["open"]), (2, 3))

    def test_loc_sai_bi_tu_choi(self):
        for kw in ({"status": "xong"}, {"priority": "gấp"}, {"group": "abc"}, {"order": "ngẫu nhiên"}):
            self.assertIn("error", todo.list_tasks(self.conn, HOM_NAY, **kw), kw)

    def test_viec_cua_ma(self):
        a, b = self.them_ma("AAA-1", "BBB-2")
        x = self.moi(title="việc chưa xong", sku_ids=[a])
        self.moi(title="việc đã xong", sku_ids=[a], status="done")
        self.moi(title="mã khác", sku_ids=[b])
        got = todo.tasks_for_sku(self.conn, a, HOM_NAY)
        self.assertEqual([t["id"] for t in got], [x])
        self.assertEqual(todo.tasks_for_sku(self.conn, 424242, HOM_NAY), [])


# Đúng 9 dòng của Product Agentic/TodoList.txt người dùng đang giữ.
TODOLIST_THAT = (
    "-Chụp ảnh thiết bị làm mẫu cho dự án ECOHOME | Tiến độ: chưa có\n"
    "-Cập nhật tiến độ cho ATS mẫu mới | Tiến độ: Đang chờ hãng gửi về cùng đơn hàng cuối tháng 11\n"
    "-Cập nhật tiến độ đàm phán giá MCCB 4P 1250A | Tiến độ: chờ sau ngày 08/10/2026\n"
    "-Lấy dữ liệu quy cách đóng gói sản phẩm cho các mã đã tồn kho | Tiến độ: chưa có\n"
    "-Tìm kiếm phương án thiết chống côn trùng cho biến tần | Tiến độ: chưa có\n"
    "-Tìm kiếm phương án đưa hàng trực tiếp từ hãng về kho MB | Tiến độ: chưa có\n"
    "-Giúp Aftersale Service làm quick manual | Tiến độ: chưa có\n"
    "-Tìm kiếm phương án sửa chữa, bảo trì và bảo hành từ xa | Tiến độ: chưa có\n"
    "-Tìm hiểu phương án điều khiển biến tần bằng HMI qua cổng RS485 "
    "(tham khảo từ INVT: HMI Wintek + Biến tần INVT) | Tiến độ: chưa có"
)


class TestNhapTodoList(TodoCase):
    def ghi(self, noi_dung=TODOLIST_THAT, **kw):
        """Ghi một TodoList.txt giả (utf-8 thuần, LF) và trả đường dẫn."""
        f = self.tmp / "TodoList.txt"
        if isinstance(noi_dung, str):
            noi_dung = noi_dung.encode(kw.get("encoding", "utf-8"))
        f.write_bytes(noi_dung)
        return f

    def nhap(self, f):
        return todo.attach(self.conn, self.todo_path, import_from=f)

    def tat_ca(self):
        return todo.list_tasks(self.conn, HOM_NAY, status="all")["items"]

    def test_nhap_file_that(self):
        f = self.ghi()
        truoc = hashlib.sha256(f.read_bytes()).hexdigest()
        res = self.nhap(f)
        self.assertEqual((res["ok"], res["imported"], res["skipped"]), (True, 9, 0))
        viec = self.tat_ca()
        self.assertEqual(len(viec), 9)
        # Thứ tự trong file được giữ (created_at bằng nhau → xếp theo id).
        self.assertEqual(viec[0]["title"], "Chụp ảnh thiết bị làm mẫu cho dự án ECOHOME")
        self.assertTrue(viec[-1]["title"].endswith("(tham khảo từ INVT: HMI Wintek + Biến tần INVT)"))
        for t in viec:
            self.assertEqual((t["status"], t["priority"], t["due_date"], t["remind_date"]),
                             ("todo", "normal", None, None))
        co_log = {t["title"]: todo.get_task(self.conn, t["id"], HOM_NAY)["logs"] for t in viec
                  if t["log_count"]}
        self.assertEqual(len(co_log), 2)
        self.assertEqual(
            sorted(l["text"] for logs in co_log.values() for l in logs),
            sorted(["Đang chờ hãng gửi về cùng đơn hàng cuối tháng 11", "chờ sau ngày 08/10/2026"]))
        # Nhập một chiều: file gốc không bị đụng tới.
        self.assertEqual(hashlib.sha256(f.read_bytes()).hexdigest(), truoc)

    def test_bao_ket_qua_nhap_dung_mot_lan(self):
        """pythonw không có console: kết quả nhập phải tới được giao diện, một lần."""
        self.nhap(self.ghi(TODOLIST_THAT + "\nghi chú lạc\n"))
        self.assertEqual(todo.pop_import_note(self.conn), {"imported": 9, "skipped": 1})
        self.assertIsNone(todo.pop_import_note(self.conn))

    def test_khong_co_file_thi_khong_co_bao(self):
        self.nhap(self.tmp / "khong-co.txt")
        self.assertIsNone(todo.pop_import_note(self.conn))

    def test_nhap_file_bom_crlf(self):
        # Notepad lưu BOM UTF-8 + CRLF: dòng đầu không được hỏng, tên không dính \r.
        f = self.ghi(TODOLIST_THAT.replace("\n", "\r\n"), encoding="utf-8-sig")
        self.assertTrue(f.read_bytes().startswith(b"\xef\xbb\xbf"))
        res = self.nhap(f)
        self.assertEqual((res["imported"], res["skipped"]), (9, 0))
        for t in self.tat_ca():
            self.assertNotIn("\r", t["title"])
            self.assertNotIn("\ufeff", t["title"])
        for l in self.conn.execute("SELECT text FROM todo.task_logs"):
            self.assertNotIn("\r", l[0])

    def test_nhap_file_unicode_phan_ra(self):
        # macOS/ứng dụng khác có thể lưu tiếng Việt dạng tổ hợp (NFD): "Tiến độ" vẫn phải khớp
        # và tên việc được lưu dạng dựng sẵn để tìm kiếm/so sánh về sau không lệch.
        f = self.ghi(unicodedata.normalize("NFD", TODOLIST_THAT))
        res = self.nhap(f)
        self.assertEqual((res["imported"], res["skipped"]), (9, 0))
        self.assertEqual(self.tat_ca()[0]["title"], "Chụp ảnh thiết bị làm mẫu cho dự án ECOHOME")

    def test_dong_sai_mau_bi_bo(self):
        f = self.ghi("ghi chú lạc\n\n" + TODOLIST_THAT + "\n   \n")
        res = self.nhap(f)
        self.assertEqual((res["imported"], res["skipped"]), (9, 1))

    def test_khong_nhap_lan_hai(self):
        f = self.ghi()
        self.assertEqual(self.nhap(f)["imported"], 9)
        with self.conn:
            self.conn.execute("DELETE FROM todo.tasks")
        res = self.nhap(f)
        self.assertEqual((res["ok"], res["imported"], res["skipped"]), (True, 0, 0))
        self.assertEqual(self.dem("tasks"), 0)

    def test_khong_nhap_khi_da_co_viec(self):
        self.luu(title="Việc có sẵn")
        res = self.nhap(self.ghi())
        self.assertEqual((res["ok"], res["imported"]), (True, 0))
        self.assertEqual(self.dem("tasks"), 1)

    def test_khong_co_file_khong_loi(self):
        res = self.nhap(self.tmp / "khong-co.txt")
        self.assertEqual((res["ok"], res["imported"], res["skipped"]), (True, 0, 0))
        # Đã thử một lần: file xuất hiện sau đó cũng không bị nhập.
        self.assertIsNotNone(self.conn.execute(
            "SELECT 1 FROM todo.meta WHERE key = 'imported_todolist'").fetchone())
        self.assertEqual(self.nhap(self.ghi())["imported"], 0)
        self.assertEqual(self.dem("tasks"), 0)

    def test_attach_khong_import_from_thi_khong_dung_file(self):
        self.ghi()
        res = todo.attach(self.conn, self.todo_path)
        self.assertEqual((res["ok"], res["imported"], res["skipped"]), (True, 0, 0))
        self.assertEqual(self.dem("tasks"), 0)
        self.assertIsNone(self.conn.execute(
            "SELECT 1 FROM todo.meta WHERE key = 'imported_todolist'").fetchone())

    def test_file_khong_doc_duoc_khong_danh_dau_da_nhap(self):
        # Thư mục thay cho file → OSError khác "không có file": không nhập, không ném,
        # và KHÔNG ghi dấu — sửa lại file xong lần mở sau còn nhập được.
        (self.tmp / "TodoList.txt").mkdir()
        res = self.nhap(self.tmp / "TodoList.txt")
        self.assertEqual((res["ok"], res["imported"]), (True, 0))
        self.assertTrue(res.get("import_error"))
        self.assertIsNone(self.conn.execute(
            "SELECT 1 FROM todo.meta WHERE key = 'imported_todolist'").fetchone())

    def test_nhap_la_mot_giao_dich(self):
        # Việc thứ hai gây lỗi giữa chừng → không còn nửa vời, và không có dấu "đã nhập".
        f = self.ghi()
        goc = todo._chen
        dem = {"n": 0}

        def hong(conn, patch):
            dem["n"] += 1
            if dem["n"] == 2:
                raise sqlite3.OperationalError("giả lập hỏng")
            return goc(conn, patch)

        with mock.patch.object(todo, "_chen", hong):
            res = self.nhap(f)
        self.assertIs(res["ok"], True)
        self.assertEqual(res["imported"], 0)
        self.assertTrue(res.get("import_error"))
        self.assertEqual(self.dem("tasks"), 0)
        self.assertIsNone(self.conn.execute(
            "SELECT 1 FROM todo.meta WHERE key = 'imported_todolist'").fetchone())
        # Lần sau (hết lỗi) nhập đủ.
        self.assertEqual(self.nhap(f)["imported"], 9)


if __name__ == "__main__":
    unittest.main()
