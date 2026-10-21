"""Khung Đặt hàng — data/dat_hang.db (app/dat_hang/kho.py)."""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import db, server  # noqa: E402
from app.dat_hang import kho  # noqa: E402


def _dong(sku_id, sl_dat, trong_phieu=1, den="thieu"):
    return {"stt": 1, "ma_nhap": f"M{sku_id}", "sku_id": sku_id, "plan": 10, "ton": 1, "dang_ve": 0,
            "giu": 0, "kha_dung": 1, "ban": [1, 2, None], "den": den, "sl_dat": sl_dat,
            "trong_phieu": trong_phieu, "ly_do": "Theo sale plan tháng 11"}


def _meta(ngay, files=("a.xlsx", "b.xlsx", None)):
    return {"ngay_phieu": ngay, "thang_plan": 11, "nguoi_de_nghi": "Phong", "so_dong": 2,
            "so_du": 0, "so_thieu": 2, "so_moi": 0,
            "files": dict(zip(("trinh_chieu", "trinh_ky", "check_erp"), files))}


class TestKho(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.conn = db.open_db(self.tmp / "pp.db")
        self.dh = self.tmp / "dat_hang.db"

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_attach_hai_lan_khong_mat_du_lieu(self):
        self.assertEqual(kho.attach(self.conn, self.dh), {"ok": True})
        self.assertTrue(kho.available(self.conn))
        kho.luu_lan(self.conn, _meta("2026-10-15"), [_dong(1, 5)])
        self.assertEqual(kho.attach(self.conn, self.dh), {"ok": True})
        self.assertEqual(len(kho.lich_su(self.conn)), 1)
        self.assertEqual(kho.duong_dan(), str(self.dh))

    def test_lich_su_moi_nhat_truoc_kem_file(self):
        kho.attach(self.conn, self.dh)
        a = kho.luu_lan(self.conn, _meta("2026-10-15"), [_dong(1, 5)])
        b = kho.luu_lan(self.conn, _meta("2026-10-20", ("x.xlsx", "y.xlsx", "c.xlsx")), [_dong(1, 7)])
        ls = kho.lich_su(self.conn)
        self.assertEqual([x["id"] for x in ls], [b, a])
        self.assertEqual(ls[0]["files"], {"trinh_chieu": "x.xlsx", "trinh_ky": "y.xlsx", "check_erp": "c.xlsx"})
        self.assertEqual(ls[0]["thang_plan"], 11)

    def test_dat_lan_truoc_lay_dong_trong_phieu_gan_nhat(self):
        kho.attach(self.conn, self.dh)
        kho.luu_lan(self.conn, _meta("2026-10-15"), [_dong(1, 5), _dong(2, 9)])
        kho.luu_lan(self.conn, _meta("2026-10-20"), [_dong(1, 0, trong_phieu=0, den="du")])
        self.assertEqual(kho.dat_lan_truoc(self.conn, [1, 2, 3]),
                         {1: {"sl": 5, "ngay": "2026-10-15"}, 2: {"sl": 9, "ngay": "2026-10-15"}})

    def test_xoa_lan_xoa_ca_dong_va_dat_lan_truoc(self):
        kho.attach(self.conn, self.dh)
        a = kho.luu_lan(self.conn, _meta("2026-10-15"), [_dong(1, 5), _dong(2, 9)])
        b = kho.luu_lan(self.conn, _meta("2026-10-20"), [_dong(1, 7)])
        self.assertEqual(kho.xoa_lan(self.conn, [b]), 1)
        self.assertEqual([x["id"] for x in kho.lich_su(self.conn)], [a])
        self.assertEqual(self.conn.execute("SELECT COUNT(*) FROM dh.dong WHERE lan_id = ?", (b,)).fetchone()[0], 0)
        self.assertEqual(kho.dat_lan_truoc(self.conn, [1]), {1: {"sl": 5, "ngay": "2026-10-15"}})
        self.assertEqual(kho.xoa_lan(self.conn, [b]), 0)
        self.assertEqual(kho.xoa_lan(self.conn, None), 1)
        self.assertEqual(kho.lich_su(self.conn), [])
        self.assertEqual(self.conn.execute("SELECT COUNT(*) FROM dh.dong").fetchone()[0], 0)

    def test_file_hong_bao_loi(self):
        self.dh.write_bytes(b"khong phai sqlite" * 100)
        kq = kho.attach(self.conn, self.dh)
        self.assertIn("error", kq)
        self.assertFalse(kho.available(self.conn))

    def test_server_build_attach_canh_db(self):
        import threading
        httpd = server.build(port=8792, db_path=self.tmp / "s.db")
        threading.Thread(target=server.run, args=(httpd,), daemon=True).start()
        try:
            self.assertTrue(server.run_locked(kho.available))
            self.assertTrue((self.tmp / "dat_hang.db").exists())
        finally:
            server.stop(httpd)


if __name__ == "__main__":
    unittest.main()
