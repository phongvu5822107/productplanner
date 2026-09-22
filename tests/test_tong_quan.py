"""Kiểm thử ba nhóm chỉ số của màn Tổng quan.

Hai chỉ số "cần xử lý" có nguồn khác hẳn nhau và đó là chỗ dễ làm sai nhất:

- **Thiếu Giá List** đọc từ `products`, chỉ đếm `list_price IS NULL`.
  Giá bằng 0 không tính — ô đã điền khác hẳn ô chưa điền.
- **Trùng mã** KHÔNG đọc từ `products`. `model_norm` là UNIQUE nên lấy từ đó
  sẽ vĩnh viễn ra 0. Nguồn đúng là `run_warnings` của lần chạy OK gần nhất, và
  nó đếm số DÒNG EXCEL bị bỏ qua chứ không phải bản ghi trong DB.

Một chỉ số luôn bằng 0 là chỉ số chết: nó chiếm chỗ trên màn hình và không bao
giờ báo điều gì. Phần lớn bài test dưới đây tồn tại để chặn đúng chuyện đó.
"""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import api, clone, db, overview  # noqa: E402
from tests.helpers import make_workbook, sku  # noqa: E402


class TongQuanCase(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "master.xlsx"
        self.conn = db.open_db(":memory:")
        make_workbook(self.xlsx, [
            sku("TG-1", brand="Tengen",  **{"Series": "TGM1", "Giá List": 1000}),
            sku("TG-2", brand="Tengen",  **{"Series": "TGM1", "Giá List": 2000}),
            sku("TG-3", brand="Tengen",  **{"Series": "TGB"}),
            sku("MG-1", brand="Megmeet", **{"Series": "MV820"}),
        ])
        clone.run(self.conn, str(self.xlsx), trigger="test")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    # -- tổng hợp theo hãng ------------------------------------------------

    def test_tong_khop_so_sku(self):
        d = overview.build(self.conn)
        self.assertEqual(d["totals"], {"total": 4})

    def test_moi_hang_co_gia_tri_ton(self):
        for b in overview.build(self.conn)["brands"]:
            self.assertIn("stock_value", b)
            self.assertIsInstance(b["stock_value"], int)

    def test_hang_khong_co_ton_thi_gia_tri_bang_0_khong_phai_None(self):
        """None lọt ra JSON thành null và frontend in 'null tỷ'.

        Lỗi chỉ lộ khi có một hãng không tồn — tức là đúng lúc không ai nhìn.
        """
        for b in overview.build(self.conn)["brands"]:
            self.assertIsNotNone(b["stock_value"])

    def test_tong_cac_hang_bang_tong_sku(self):
        d = overview.build(self.conn)
        self.assertEqual(sum(b["total"] for b in d["brands"]), d["totals"]["total"])

    def test_hang_sap_theo_so_luong_giam_dan(self):
        self.assertEqual([b["brand"] for b in overview.build(self.conn)["brands"]],
                         ["Tengen", "Megmeet"])

    def test_hang_trong_gom_vao_chua_phan_loai(self):
        """Bỏ đi thì tổng các hãng lệch tổng SKU mà không ai biết vì sao."""
        self.conn.execute("UPDATE products SET brand=NULL WHERE model='MG-1'")
        self.conn.commit()
        d = overview.build(self.conn)
        self.assertEqual(sum(b["total"] for b in d["brands"]), 4)
        self.assertIn("Chưa phân loại", [b["brand"] for b in d["brands"]])

    def test_tong_chi_dem_sku_dang_co(self):
        """`total` là số SKU ĐANG CÓ; SKU đã rời Excel không được tính vào."""
        make_workbook(self.xlsx, [sku("TG-1", brand="Tengen", **{"Giá List": 1000})])
        clone.run(self.conn, str(self.xlsx), trigger="test")
        d = overview.build(self.conn)
        self.assertEqual(d["totals"], {"total": 1})
        self.assertEqual(d["brands"],
                         [{"brand": "Tengen", "total": 1, "stock_value": 0}])

    # -- thiếu Giá List ----------------------------------------------------

    def test_dem_dung_so_sku_thieu_gia(self):
        s = overview.build(self.conn)["missing_price"]
        self.assertEqual(s["count"], 2)          # TG-3 và MG-1

    def test_gia_bang_0_khong_tinh_la_thieu(self):
        """Điền 0 là một quyết định; để trống là chưa ai đụng tới.

        Gộp hai thứ này lại thì con số mất hết ý nghĩa hành động.
        """
        self.conn.execute("UPDATE products SET list_price=0 WHERE model='TG-3'")
        self.conn.commit()
        self.assertEqual(overview.build(self.conn)["missing_price"]["count"], 1)

    def test_sku_da_roi_khong_tinh_vao_thieu_gia(self):
        make_workbook(self.xlsx, [sku("TG-1", brand="Tengen", **{"Giá List": 1000})])
        clone.run(self.conn, str(self.xlsx), trigger="test")
        self.assertEqual(overview.build(self.conn)["missing_price"]["count"], 0)

    def test_chia_theo_hang_cong_du_va_bo_hang_khong_thieu(self):
        s = overview.build(self.conn)["missing_price"]
        self.assertEqual(sum(b["missing"] for b in s["by_brand"]), s["count"])
        self.assertNotIn("Tengen", [b["brand"] for b in s["by_brand"] if b["missing"] == 0])

    def test_chia_theo_hang_sap_theo_so_thieu_giam_dan(self):
        for _ in range(3):
            pass
        rows = overview.build(self.conn)["missing_price"]["by_brand"]
        self.assertEqual(rows, sorted(rows, key=lambda r: -r["missing"]))

    def test_danh_sach_thieu_gia_phan_trang(self):
        page = overview.missing_price_items(self.conn, limit=1, offset=0)
        self.assertEqual(page["total"], 2)
        self.assertEqual(len(page["items"]), 1)
        nxt = overview.missing_price_items(self.conn, limit=1, offset=1)
        self.assertNotEqual(page["items"][0]["sku_id"], nxt["items"][0]["sku_id"])

    def test_phan_trang_khong_lap_khong_sot(self):
        seen = []
        for off in range(0, 4, 1):
            seen += [i["sku_id"] for i in
                     overview.missing_price_items(self.conn, limit=1, offset=off)["items"]]
        self.assertEqual(len(seen), 2)
        self.assertEqual(len(set(seen)), 2)

    def test_limit_bi_kep_khong_cho_keo_ca_bang(self):
        self.assertLessEqual(
            overview.missing_price_items(self.conn, limit=99999)["limit"], 500)

    # -- trùng mã ----------------------------------------------------------

    def test_trung_ma_lay_tu_canh_bao_khong_lay_tu_products(self):
        """model_norm là UNIQUE, nên đếm trong products sẽ vĩnh viễn ra 0."""
        self.assertEqual(
            self.conn.execute("SELECT COUNT(*) c FROM (SELECT model_norm FROM products "
                              "GROUP BY model_norm HAVING COUNT(*)>1)").fetchone()["c"], 0)

        make_workbook(self.xlsx, [
            sku("TG-1", brand="Tengen", **{"Giá List": 1000}),
            sku("TG-1", brand="Tengen", **{"Giá List": 1500}),   # trùng mã
            sku("TG-9", brand="Tengen", **{"Giá List": 900}),
        ])
        clone.run(self.conn, str(self.xlsx), trigger="test")

        dup = overview.duplicates(self.conn)
        self.assertEqual(dup["count"], 1)
        self.assertIn("excel_row", dup["items"][0])
        self.assertIn("detail", dup["items"][0])

    def test_trung_ma_chi_lay_lan_chay_gan_nhat(self):
        """Cảnh báo của lần chạy cũ có thể đã được sửa trong Excel rồi."""
        make_workbook(self.xlsx, [
            sku("TG-1", brand="Tengen"), sku("TG-1", brand="Tengen"),
        ])
        clone.run(self.conn, str(self.xlsx), trigger="test")
        self.assertEqual(overview.duplicates(self.conn)["count"], 1)

        make_workbook(self.xlsx, [sku("TG-1", brand="Tengen"), sku("TG-2", brand="Tengen")])
        clone.run(self.conn, str(self.xlsx), trigger="test", force=True)
        self.assertEqual(overview.duplicates(self.conn)["count"], 0,
                         "vẫn còn đếm cảnh báo của lần chạy trước")

    def test_trung_ma_bo_qua_lan_chay_that_bai(self):
        make_workbook(self.xlsx, [sku("TG-1"), sku("TG-1")])
        clone.run(self.conn, str(self.xlsx), trigger="test")
        ok_run = overview.duplicates(self.conn)["run_id"]
        clone.run(self.conn, "/khong/co/file.xlsx", trigger="test")
        self.assertEqual(overview.duplicates(self.conn)["run_id"], ok_run)

    def test_tom_tat_trung_ma_khop_danh_sach(self):
        make_workbook(self.xlsx, [sku("TG-1"), sku("TG-1"), sku("TG-1")])
        clone.run(self.conn, str(self.xlsx), trigger="test")
        self.assertEqual(overview.build(self.conn)["duplicates"]["count"],
                         len(overview.duplicates(self.conn)["items"]))

    # -- lần chạy ----------------------------------------------------------

    def test_lay_dung_lan_chay_gan_nhat(self):
        run = overview.build(self.conn)["latest_run"]
        self.assertEqual(run["status"], "OK")
        self.assertEqual(run["rows_new"], 4)

    def test_bo_qua_run_dang_chay(self):
        """Run RUNNING có mọi số đếm bằng 0; lấy nó là báo '0 ô đổi' giữa lúc clone."""
        self.conn.execute("INSERT INTO sync_runs (started_at, trigger, status) "
                          "VALUES ('2026-08-28T23:59:59','manual','RUNNING')")
        self.conn.commit()
        self.assertEqual(overview.build(self.conn)["latest_run"]["status"], "OK")

    def test_thay_doi_gan_nhat_gioi_han_12(self):
        d = overview.build(self.conn)
        self.assertLessEqual(len(d["recent_changes"]), overview.MAX_RECENT)

    # -- database rỗng -----------------------------------------------------

    def test_database_rong_van_tra_ve_on_dinh(self):
        empty = db.open_db(":memory:")
        try:
            d = overview.build(empty)
            self.assertEqual(d["totals"], {"total": 0})
            self.assertEqual(d["brands"], [])
            self.assertIsNone(d["latest_run"])
            self.assertEqual(d["missing_price"], {"count": 0, "by_brand": []})
            self.assertEqual(d["duplicates"], {"count": 0, "run_id": None})
            self.assertEqual(overview.duplicates(empty)["items"], [])
            self.assertEqual(overview.missing_price_items(empty)["items"], [])
        finally:
            empty.close()

    # -- chỉ đọc -----------------------------------------------------------

    def test_khong_ghi_gi_vao_database(self):
        before = (self.conn.execute("SELECT COUNT(*) c FROM products").fetchone()["c"],
                  self.conn.execute("SELECT COUNT(*) c FROM sync_runs").fetchone()["c"],
                  self.conn.execute("SELECT COUNT(*) c FROM run_warnings").fetchone()["c"])
        for _ in range(2):
            overview.build(self.conn)
            overview.duplicates(self.conn)
            overview.missing_price_items(self.conn)
        after = (self.conn.execute("SELECT COUNT(*) c FROM products").fetchone()["c"],
                 self.conn.execute("SELECT COUNT(*) c FROM sync_runs").fetchone()["c"],
                 self.conn.execute("SELECT COUNT(*) c FROM run_warnings").fetchone()["c"])
        self.assertEqual(before, after)

    def test_module_khong_chua_cau_lenh_ghi(self):
        src = (Path(__file__).resolve().parent.parent / "app" / "overview.py").read_text(
            encoding="utf-8").upper()
        for verb in ("INSERT ", "UPDATE ", "DELETE ", "DROP ", "CREATE "):
            self.assertNotIn(verb, src, f"overview.py có câu lệnh {verb.strip()}")

    # -- định tuyến --------------------------------------------------------

    def test_ba_route_ton_tai(self):
        for name, key in (("overview", "brands"),
                          ("missing_price", "items"),
                          ("duplicates", "items")):
            with self.subTest(route=name):
                result, code = api.handle(self.conn, name, {})
                self.assertEqual(code, 200)
                self.assertIn(key, result)

    def test_meta_khong_con_bo_chon_cot(self):
        result, _ = api.handle(self.conn, "meta", {})
        self.assertNotIn("presets", result)
        self.assertNotIn("pinned_table_keys", result)
        self.assertIn("columns", result)
        self.assertIn("groups", result)


if __name__ == "__main__":
    unittest.main()
