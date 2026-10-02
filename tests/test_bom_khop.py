"""Bộ khớp mã khung BOM trên danh mục MOCKUP."""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from app.bom import doc, kho, khop  # noqa: E402
from bom_helpers import dong, mo_db_danh_muc  # noqa: E402


class KhopCase(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp, True)
        self.conn = mo_db_danh_muc(self.tmp)
        self.addCleanup(self.conn.close)
        self.dm = khop.DanhMuc.tu_db(self.conn)

    def bh(self):
        return khop.BaiHoc.tu_ds(kho.danh_sach(self.conn, "da_duyet"))

    def chay(self, *items):
        return khop.khop_bom(dong(*items), self.dm, self.bh())

    def model(self, kq):
        return self.dm.theo_id(kq.sku_id).model if kq.sku_id else None


class TestTach(KhopCase):
    def test_tach_thong_so(self):
        bh = self.bh()
        ts = khop.tach("RCBO 3P+N 63A 30mA 6kA", "NXBLE 3P+N C63 30mA 6kA", bh)
        for k, v in {"loai": "RCBO", "cuc": "3P+N", "a": 63, "ma": 30, "ka": 6, "cong": "C"}.items():
            self.assertEqual(ts.get(k), v, k)
        self.assertEqual(khop.tach("MCB 3P 63A 6kA đặc tính D", "", bh)["cong"], "D")
        self.assertEqual(khop.tach("Aptomat khối 3P 100A 25kA", "", bh)["loai"], "MCCB")
        self.assertEqual(khop.tach("CB tép 1 cực 16A", "", bh)["cuc"], "1P")
        self.assertEqual(khop.tach("Shunt trip", "SHT-M3", bh)["khung_hang"], [250])
        self.assertEqual(khop.tach("MCCB 3P 40A", "NXM-125S/3300 40A", bh)["khung_hang"], [125])
        self.assertEqual(khop.tach("Cầu dao chống giật 2P 40A 30mA", "", bh)["loai"], "RCCB")


class TestThietBiDongCat(KhopCase):
    def test_mcb_dac_tinh_D_khong_co_thi_khong_chon_C(self):
        (k,) = self.chay("MCB 3P 32A 6kA đặc tính D")
        self.assertIsNone(k.sku_id)
        self.assertEqual(k.trang_thai, "Không có mã")
        self.assertEqual(k.muc, "khong")

    def test_mccb_dong_le_chon_chinh_dong(self):
        a, b, c = self.chay("MCCB 3P 175A 30kA", "MCCB 3P 500A 65kA", "MCCB 3P 300A 42kA")
        self.assertEqual(self.model(a), "MK1E-250M 3P 250A [100-250]")
        self.assertIn("đặt 175A", " ".join(a.ghi_chu))
        self.assertEqual(a.muc, "kiem")
        self.assertEqual(self.model(b), "MK1E-630M 3P 630A [250-630]")   # 500A cố định chỉ 50kA
        self.assertEqual(self.model(c), "MK1E-400M 3P 400A [160-400]")   # 300A cố định chỉ 35kA

    def test_cuon_cat_theo_mccb_phia_tren(self):
        _, k = self.chay(("MCCB 3P 40A 25kA", "NXM-125S/3300 40A"), ("Shunt trip", "SHT-M3"))
        self.assertEqual(self.model(k), "MS-63RA1")
        self.assertIn("khung 250 theo catalogue Chint", " ".join(k.ghi_chu))
        self.assertEqual(k.muc, "kiem")

    def test_cuon_cat_uu_tien_ben_trai_co_ton(self):
        _, k = self.chay(("MCCB 3P 630A 50kA", "NXM-630S/3300 630A"), ("Shunt trip", "SHT-M4"))
        self.assertEqual(self.model(k), "MS-630LA1")

    def test_contactor_mac_dinh_1NO1NC(self):
        (k,) = self.chay("Contactor 3P 25A")
        self.assertEqual(self.model(k), "MC1-2511 1NO+1NC AC220V")
        self.assertIn("1NO+1NC", " ".join(k.ghi_chu))
        self.assertIn("AC220V", " ".join(k.ghi_chu))           # cuộn hút không ghi → 220V
        self.assertNotIn("ngang nhau", " ".join(k.ghi_chu))

    def test_muc_chac_chi_khi_khong_gia_dinh(self):
        a, b = self.chay("MCB 3P 20A 6kA", "MCCB 3P 1000A 50kA")
        self.assertEqual((self.model(a), a.muc), ("MB1-63 3P C20", "chac"))
        self.assertEqual((self.model(b), b.muc, b.trang_thai), ("MK1-1250M 3P 1000A", "kiem", "Khớp – nâng cấp"))

    def test_khong_ka_thi_uu_tien_ton(self):
        (k,) = self.chay("CB tép 1 cực 16A")
        self.assertEqual(self.model(k), "MB1-63 1P C16")

    def test_khong_de_xuat_ma_khong_con_hoac_hang_khac(self):
        (k,) = self.chay("MCB 1P 20A 6kA")
        self.assertEqual(self.model(k), "MB1-63 1P C20")
        self.assertTrue(all(p.model not in ("SZ-63 1P C20", "MB0-63 1P C20") for p in self.dm.ds))

    def test_dong_nhom(self):
        ds = [doc.DongVao(stt=1, ten="TỦ ĐIỆN MSB", nhom=True)]
        (k,) = khop.khop_bom(ds, self.dm, self.bh())
        self.assertEqual((k.sku_id, k.trang_thai, k.muc), (None, "Nhóm", "chac"))


class TestThietBiPhu(KhopCase):
    def test_den_bao_pha_bo_3_mau(self):
        (k,) = self.chay("Đèn báo pha")
        mau = {self.dm.theo_id(i).s["Màu"] for i in [k.sku_id] + k.phuong_an}
        self.assertEqual(mau, {"đỏ", "vàng", "xanh dương"})
        self.assertIn("SL ×3", " ".join(k.ghi_chu))
        self.assertEqual(k.muc, "kiem")

    def test_den_bao_co_mau(self):
        (k,) = self.chay("Đèn báo xanh lá 220VAC")
        self.assertEqual(self.model(k), "MD-22 AC220V Green")

    def test_chuyen_mach_7_vi_tri(self):
        (k,) = self.chay("Chuyển mạch Volt 7 vị trí")
        self.assertIn("YH3/3", self.model(k))

    def test_cong_to_khong_co(self):
        (k,) = self.chay("Công tơ 3P vô công + hữu công")
        self.assertIsNone(k.sku_id)
        self.assertIn("danh mục không có công tơ", " ".join(k.ghi_chu))

    def test_bien_dong_theo_ty_so(self):
        (k,) = self.chay("Biến dòng hạ thế 500/5A - đo đếm tổn thất")
        self.assertIn("500/5", self.model(k))
        self.assertIn("cỡ lỗ", " ".join(k.ghi_chu))
        self.assertEqual(k.muc, "kiem")

    def test_tu_bu_va_bo_dieu_khien(self):
        a, b = self.chay("Tụ bù khô 3P 25kVAr 440V", "Bộ điều khiển tụ bù 6 cấp 380~415VAC")
        self.assertEqual((self.model(a), a.muc), ("MQ-0.44-25-3", "chac"))
        self.assertEqual(self.model(b), "MKC-6 380V")          # ưu tiên 380V dù hết tồn

    def test_chong_set_mac_dinh_3P_N(self):
        (k,) = self.chay("Chống sét van hạ thế")
        self.assertEqual(self.model(k), "MU-C40 385V 3P+N")
        self.assertIn("số cực không ghi → 3P+N", " ".join(k.ghi_chu))

    def test_dong_ho(self):
        a, b = self.chay("Đồng hồ Ampe 0-250A", "Đồng hồ Volt 0-500VAC")
        self.assertEqual((self.model(a), self.model(b)), ("MA-A", "MA-V"))
        self.assertIn("thang đo", " ".join(a.ghi_chu))


class TestBaiHoc(KhopCase):
    def test_ghi_nho_dong_thang_moi_luat(self):
        x = next(p for p in self.dm.ds if p.model == "MK1E-250M 3P 250A [100-250]")
        a = kho.de_xuat(self.conn, "ghi_nho", "NXM-250S/3300 160A", x.sku_id, "khách quen dùng chỉnh dòng", [])
        kho.quyet(self.conn, a["id"], True)
        (k,) = self.chay(("MCCB 3P 160A 35kA", "NXM-250S/3300 160A"))
        self.assertEqual((k.sku_id, k.nguon, k.muc), (x.sku_id, "bai_hoc", "chac"))

    def test_tat_bai_dong_nghia_thi_khong_nhan_loai(self):
        b = next(x for x in kho.danh_sach(self.conn, "da_duyet") if x["khoa"] == "APTOMAT KHỐI")
        kho.bat_tat(self.conn, b["id"], False)
        (k,) = self.chay("Aptomat khối 3P 100A 25kA")
        self.assertEqual(k.trang_thai, "Không nhận ra loại")
        self.assertEqual(k.muc, "khong")


if __name__ == "__main__":
    unittest.main()
