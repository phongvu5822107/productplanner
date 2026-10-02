"""Chấm: chọn dòng gửi Claude, kiểm kết quả Claude trả, chia lô, điểm (danh mục mockup)."""
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from app.bom import cham, kho, khop  # noqa: E402
from bom_helpers import dong, mo_db_danh_muc  # noqa: E402

BOM = [("MCB 3P 20A 6kA", "", 16),                      # 1 chac
       ("MCCB 3P 175A 30kA", "", 2),                    # 2 kiem (chỉnh dòng)
       ("Contactor 3P 25A", "", 4),                     # 3 kiem (mặc định)
       ("Công tơ 3P", "", 1),                           # 4 khong
       ("MCCB 3P 100A 25kA", "NXM-125S/3300 100A", 3)]  # 5 chac


class ChamCase(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp, True)
        self.conn = mo_db_danh_muc(self.tmp)
        self.addCleanup(self.conn.close)
        self.dm = khop.DanhMuc.tu_db(self.conn)
        self.bh = khop.BaiHoc.tu_ds(kho.danh_sach(self.conn, "da_duyet"))
        self.dong = dong(*BOM)
        self.kq = khop.khop_bom(self.dong, self.dm, self.bh)

    def id_(self, model):
        return next(p.sku_id for p in self.dm.ds if p.model == model)

    def ap(self, tra, gui=(2, 3, 4)):
        return cham.ap_dung(self.kq, tra, set(gui), self.dm)


class TestChonDong(ChamCase):
    def test_can_cham_chi_dong_chua_chac(self):
        self.assertEqual(cham.can_cham(self.kq, False), [2, 3, 4])

    def test_can_cham_toan_bo_tru_dong_nhom(self):
        self.kq.append(khop.KetQua(stt=6, trang_thai="Nhóm", muc="chac"))
        self.assertEqual(cham.can_cham(self.kq, True), [1, 2, 3, 4, 5])

    def test_loi_nhan(self):
        j = json.loads(cham.loi_nhan(self.dong, self.kq, [2, 3], self.dm, self.bh))
        self.assertEqual([x["stt"] for x in j["bom"]], [1, 2, 3, 4, 5])
        self.assertEqual([x["stt"] for x in j["can_cham"]], [2, 3])
        c2 = j["can_cham"][0]
        self.assertEqual(c2["ma_script"], "MK1E-250M 3P 250A [100-250]")
        self.assertEqual(c2["ung_vien"][0]["model"], c2["ma_script"])     # mã script luôn đứng đầu
        self.assertLessEqual(len(c2["ung_vien"]), 20)
        self.assertTrue(c2["ghi_chu"])


class TestApDung(ChamCase):
    def test_doi_ma_hop_le(self):
        moi = self.id_("MK1-250L 3P 200A")
        kc = self.ap({"dong": [{"stt": 2, "ket_luan": "doi", "sku_id": moi, "ly_do": "khách muốn cố định"},
                               {"stt": 3, "ket_luan": "giu", "ly_do": "ok"},
                               {"stt": 4, "ket_luan": "khong_co", "ly_do": "không bán công tơ"}]})
        k2 = kc.kq[1]
        self.assertEqual((k2.sku_id, k2.nguon, k2.ly_do), (moi, "claude_sua", "khách muốn cố định"))
        # Điểm tính trên dòng script CÓ mã đã gửi (2, 3); dòng 4 (công tơ) không có mã.
        self.assertEqual((kc.giu, kc.tong_cham), (1, 2))

    def test_ma_khong_co_bi_bo(self):
        cu = self.kq[1].sku_id
        kc = self.ap({"dong": [{"stt": 2, "ket_luan": "doi", "sku_id": 999999, "ly_do": "x"}]})
        self.assertEqual(kc.kq[1].sku_id, cu)
        self.assertIn("Claude đề xuất mã không có (999999)", kc.kq[1].ghi_chu)

    def test_ma_khong_phai_tengen_bi_bo(self):
        sz = self.conn.execute("SELECT sku_id FROM products WHERE brand='Shizuma'").fetchone()[0]
        cu = self.kq[1].sku_id
        kc = self.ap({"dong": [{"stt": 2, "ket_luan": "doi", "sku_id": sz, "ly_do": "x"}]})
        self.assertEqual(kc.kq[1].sku_id, cu)
        self.assertIn(f"Claude đề xuất mã không có ({sz})", kc.kq[1].ghi_chu)

    def test_dong_khong_tra_loi(self):
        kc = self.ap({"dong": [{"stt": 2, "ket_luan": "giu", "ly_do": "ok"}]})
        self.assertIn("Claude không chấm", kc.kq[2].ghi_chu)
        # Dòng có mã không được trả lời vẫn nằm trong mẫu số (2 và 3) — bỏ qua không làm điểm đẹp lên.
        self.assertEqual(kc.tong_cham, 2)

    def test_stt_la_bi_bo_qua(self):
        kc = self.ap({"dong": [{"stt": 1, "ket_luan": "doi", "sku_id": self.id_("MB1-63 1P C20"), "ly_do": "x"}]})
        self.assertEqual(kc.kq[0].sku_id, self.kq[0].sku_id)
        self.assertTrue(kc.loi)

    def test_doi_sang_loai_khac_thi_ghi_chu_va_kiem(self):
        mcb = self.id_("MB1-125H 3P C100")
        kc = self.ap({"dong": [{"stt": 2, "ket_luan": "doi", "sku_id": mcb, "ly_do": "x"}]})
        self.assertEqual(kc.kq[1].sku_id, mcb)
        self.assertIn("Claude đổi sang loại khác (MCB)", kc.kq[1].ghi_chu)
        self.assertEqual(kc.kq[1].muc, "kiem")

    def test_them_dong_sau_stt(self):
        den = self.id_("MD-22 AC220V Yellow")
        kc = self.ap({"dong": [], "them": [{"sau_stt": 3, "sku_id": den, "sl": 2, "ly_do": "thiếu đèn"},
                                           {"sau_stt": 3, "sku_id": den, "sl": 0, "ly_do": "sl 0"},
                                           {"sau_stt": 77, "sku_id": den, "sl": 1, "ly_do": "stt lạ"}]})
        self.assertEqual(len(kc.them), 1)
        sau, k, sl = kc.them[0]
        self.assertEqual((sau, k.sku_id, k.nguon, sl), (3, den, "claude_them", 2))
        self.assertEqual(len(kc.loi), 2)

    def test_bai_hoc_regex_hong_bi_loai(self):
        kc = self.ap({"dong": [], "bai_hoc": [
            {"loai": "giai_ma", "khoa": "^NXM-(", "gia_tri": {"loai": "MCCB"}, "ly_do": "x", "bang_chung": [2]},
            {"loai": "mac_dinh", "khoa": "SPD.cuc", "gia_tri": "4P", "ly_do": "tủ 4 dây", "bang_chung": [4]},
            {"loai": "phep_mau", "khoa": "x", "gia_tri": 1, "ly_do": "x", "bang_chung": []}]})
        self.assertEqual([(b["kind"], b["khoa"], b["gia_tri"]) for b in kc.bai_hoc], [("mac_dinh", "SPD.cuc", "4P")])
        self.assertEqual(len(kc.loi), 2)


class TestLo(ChamCase):
    def test_bom_dai_chia_lo(self):
        ds = dong(*[("MCCB 3P 175A 30kA", "", 1)] * 130)
        kq = khop.khop_bom(ds, self.dm, self.bh)
        moi = self.id_("MK1-250L 3P 200A")
        goi = []

        def gia(prompt):
            j = json.loads(prompt)
            goi.append(len(j["can_cham"]))
            if len(goi) == 2:
                raise RuntimeError("quá giờ")
            return {"dong": [{"stt": c["stt"], "ket_luan": "doi", "sku_id": moi, "ly_do": "x"} for c in j["can_cham"]]}

        kc = cham.cham(ds, kq, self.dm, self.bh, toan_bo=False, chay_claude=gia)
        self.assertEqual(goi, [60, 60, 10])
        self.assertEqual(sum(k.sku_id == moi for k in kc.kq), 70)
        self.assertTrue(all(k.sku_id == kq[0].sku_id for k in kc.kq[60:120]))
        self.assertEqual(len(kc.loi), 1)
        self.assertIn("quá giờ", kc.loi[0])

    def test_huy_khong_bi_nuot(self):
        class Huy(Exception):
            ma = "huy"

        def gia(_):
            raise Huy("đã huỷ")
        with self.assertRaises(Huy):
            cham.cham(self.dong, self.kq, self.dm, self.bh, toan_bo=True, chay_claude=gia)

    def test_diem(self):
        kc = cham.KetQuaCham(kq=[], them=[], bai_hoc=[], nhan_xet="", loi=[], giu=8, tong_cham=10)
        self.assertEqual(cham.diem(kc), 80)
        self.assertIsNone(cham.diem(cham.KetQuaCham([], [], [], "", [], 0, 0)))


if __name__ == "__main__":
    unittest.main()
