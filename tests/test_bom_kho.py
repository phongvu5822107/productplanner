"""bom.db: lần chạy, dòng, bài học chờ duyệt (khung BOM)."""
import shutil
import sqlite3
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app import db  # noqa: E402
from app.bom import kho  # noqa: E402


class KhoCase(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp, True)
        self.conn = db.open_db(self.tmp / "p.db", same_thread=False)
        self.addCleanup(self.conn.close)
        self.bom_path = self.tmp / "bom.db"
        self.assertEqual(kho.attach(self.conn, self.bom_path), {"ok": True})

    def bai(self, status=None):
        return kho.danh_sach(self.conn, status)

    def tim(self, kind, khoa, status="da_duyet"):
        return [b for b in self.bai(status) if b["kind"] == kind and b["khoa"] == khoa]


class TestNapSan(KhoCase):
    def test_attach_tao_bang_va_nap_san(self):
        self.assertTrue(kho.available(self.conn))
        b = self.tim("dong_nghia", "APTOMAT KHỐI")
        self.assertEqual(len(b), 1)
        self.assertEqual(b[0]["gia_tri"], "MCCB")
        self.assertEqual(b[0]["nguon"], "co_san")
        self.assertEqual(self.tim("mac_dinh", "Contactor.tiep")[0]["gia_tri"], "1NO+1NC")
        self.assertEqual(self.tim("mac_dinh", "SPD.cuc")[0]["gia_tri"], "3P+N")
        self.assertEqual(self.tim("giai_ma", r"^SHT-?M3\b")[0]["gia_tri"], {"khung_hang": [250]})
        n = len(self.bai())
        kho.attach(self.conn, self.bom_path)
        self.assertEqual(len(self.bai()), n, "attach lần hai không được nạp trùng")


class TestBaiHoc(KhoCase):
    def test_de_xuat_trung_tang_so_lan(self):
        a = kho.de_xuat(self.conn, "ghi_nho", "NXM-250S/3300 160A", 101, "lý do", [{"run_id": 1, "stt": 4}])
        self.assertEqual(a["ket_qua"], "moi")
        b = kho.de_xuat(self.conn, "ghi_nho", "NXM-250S/3300 160A", 101, "lý do", [{"run_id": 2, "stt": 9}])
        self.assertEqual(b, {"id": a["id"], "ket_qua": "tang_so_lan"})
        bh = self.tim("ghi_nho", "NXM-250S/3300 160A", "cho_duyet")[0]
        self.assertEqual(bh["so_lan"], 2)
        self.assertEqual(len(bh["bang_chung"]), 2)

    def test_de_xuat_trung_bai_da_bo_thi_bi_loai(self):
        a = kho.de_xuat(self.conn, "mac_dinh", "SPD.imax", 80, "x", [])
        kho.quyet(self.conn, a["id"], False)
        n = len(self.bai())
        b = kho.de_xuat(self.conn, "mac_dinh", "SPD.imax", 80, "x", [])
        self.assertEqual(b["ket_qua"], "bi_bo")
        self.assertEqual(len(self.bai()), n)

    def test_trung_bai_da_duyet_cung_gia_tri(self):
        b = kho.de_xuat(self.conn, "dong_nghia", "APTOMAT KHỐI", "MCCB", "x", [])
        self.assertEqual(b["ket_qua"], "da_co")

    def test_sua_bai_cu(self):
        cu = self.tim("mac_dinh", "SPD.cuc")[0]
        moi = kho.de_xuat(self.conn, "mac_dinh", "SPD.cuc", "4P", "tủ 3 pha 4 dây", [{"run_id": 3, "stt": 8}])
        self.assertEqual(moi["ket_qua"], "sua_bai_cu")
        bh = [b for b in self.bai("cho_duyet") if b["id"] == moi["id"]][0]
        self.assertEqual(bh["thay_cho"], cu["id"])
        kho.quyet(self.conn, moi["id"], True)
        trang = {b["id"]: b["status"] for b in self.bai()}
        self.assertEqual(trang[cu["id"]], "tat")
        self.assertEqual(trang[moi["id"]], "da_duyet")

    def test_bat_tat_chi_cho_bai_da_duyet(self):
        a = kho.de_xuat(self.conn, "ghi_nho", "X1", 5, "x", [])
        self.assertIn("error", kho.bat_tat(self.conn, a["id"], False))
        cu = self.tim("mac_dinh", "SPD.cuc")[0]
        self.assertEqual(kho.bat_tat(self.conn, cu["id"], False)["status"], "tat")
        self.assertEqual(kho.bat_tat(self.conn, cu["id"], True)["status"], "da_duyet")

    def test_quyet_bai_da_quyet_bao_loi(self):
        a = kho.de_xuat(self.conn, "ghi_nho", "X2", 5, "x", [])
        kho.quyet(self.conn, a["id"], True)
        self.assertIn("error", kho.quyet(self.conn, a["id"], False))


class TestLanChay(KhoCase):
    def test_run_dang_chay_khi_mo_lai_thanh_failed(self):
        rid = kho.tao_run(self.conn, "excel", "a.xlsx", "abc", False, "sonnet", "medium")
        self.conn.close()
        conn = db.open_db(self.tmp / "p.db", same_thread=False)
        self.addCleanup(conn.close)
        kho.attach(conn, self.bom_path)
        r = [x for x in kho.lich_su(conn) if x["id"] == rid][0]
        self.assertEqual(r["status"], "failed")
        self.assertEqual(r["error"], "App tắt giữa chừng")

    def test_lich_su_moi_nhat_truoc(self):
        a = kho.tao_run(self.conn, "excel", "a.xlsx", "1", False, "sonnet", "medium")
        b = kho.tao_run(self.conn, "text", None, "2", True, "opus", "high")
        kho.cap_nhat_run(self.conn, b, status="done", diem=87.0, out_file="BOM_dan-chu_261003.xlsx")
        ls = kho.lich_su(self.conn)
        self.assertEqual([r["id"] for r in ls[:2]], [b, a])
        self.assertEqual(ls[0]["diem"], 87.0)
        self.assertEqual(ls[0]["cham_toan_bo"], 1)

    def test_cap_nhat_run_tu_choi_cot_la(self):
        a = kho.tao_run(self.conn, "excel", "a.xlsx", "1", False, "sonnet", "medium")
        with self.assertRaises(ValueError):
            kho.cap_nhat_run(self.conn, a, khong_co=1)

    def test_luu_dong(self):
        rid = kho.tao_run(self.conn, "excel", "a.xlsx", "1", False, "sonnet", "medium")
        kho.luu_dong(self.conn, rid, [{"stt": 1, "ten": "MCB 1P 20A", "sl": 3, "script_sku": 7,
                                        "final_sku": 7, "nguon": "script", "muc": "chac"}])
        r = self.conn.execute("SELECT ten, sl, nguon FROM bom.lines WHERE run_id=?", (rid,)).fetchone()
        self.assertEqual(tuple(r), ("MCB 1P 20A", 3, "script"))

    def test_ket_noi_rieng(self):
        c = kho.ket_noi_rieng(self.tmp / "p.db", self.bom_path)
        self.addCleanup(c.close)
        self.assertTrue(kho.available(c))
        self.assertIsInstance(c, sqlite3.Connection)


if __name__ == "__main__":
    unittest.main()
