"""Sửa sau lần review cuối nhánh BOM (danh mục mockup). Mỗi lớp là một phát hiện."""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from app.bom import cham, doc, kho, khop  # noqa: E402
from bom_helpers import dong, mo_db_danh_muc  # noqa: E402


class Case(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp, True)
        self.conn = mo_db_danh_muc(self.tmp)
        self.addCleanup(self.conn.close)
        self.dm = khop.DanhMuc.tu_db(self.conn)
        self.ds = kho.danh_sach(self.conn, "da_duyet")
        self.bh = khop.BaiHoc.tu_ds(self.ds)

    def id_(self, model):
        return next(p.sku_id for p in self.dm.ds if p.model == model)

    def khop(self, *items, bh=None):
        return khop.khop_bom(dong(*items), self.dm, bh or self.bh)

    def bh_them(self, *bai):
        return khop.BaiHoc.tu_ds(self.ds + [dict(b, status="da_duyet") for b in bai])


class TestSoCucVaGiaDinh(Case):
    """#1: số cực ghi kiểu khác, thiếu cực/dòng, tiếp điểm không có → không được `chac`."""

    def test_so_cuc_viet_bang_pha_va_poles(self):
        for ten, cuc in (("MCCB 3 pha 100A 25kA", "3P"), ("MCCB 4 poles 100A", "4P"),
                         ("MCB 1 pole 20A", "1P"), ("MCB 3 Pha 20A 6kA", "3P")):
            with self.subTest(ten=ten):
                self.assertEqual(khop.tach(ten, "", self.bh).get("cuc"), cuc)

    def test_thieu_so_cuc_thi_kiem(self):
        (k,) = self.khop(("MCCB 100A 25kA", "", 2))
        self.assertEqual(k.muc, "kiem")
        self.assertTrue(any("số cực không ghi" in g for g in k.ghi_chu), k.ghi_chu)

    def test_thieu_dong_dinh_muc_thi_kiem(self):
        (k,) = self.khop(("MCB 3P 6kA", "", 2))
        self.assertEqual(k.muc, "kiem")
        self.assertTrue(any("dòng định mức không ghi" in g for g in k.ghi_chu), k.ghi_chu)

    def test_contactor_khong_ghi_cuc_van_chac(self):
        (k,) = self.khop(("Contactor 25A 220V 1NO+1NC", "", 2))
        self.assertEqual(k.muc, "chac", k.ghi_chu)

    def test_tiep_diem_ghi_ma_khong_co_thi_kiem(self):
        (k,) = self.khop(("Contactor 3P 25A 220V 2NO+2NC", "", 2))
        self.assertEqual(k.muc, "kiem")
        self.assertTrue(any("2NO+2NC" in g for g in k.ghi_chu), k.ghi_chu)


class TestDongVietHoaKhongSl(Case):
    """#2: thiết bị viết hoa, không SL bị đọc thành tiêu đề nhóm."""

    def test_thiet_bi_viet_hoa_khong_phai_nhom(self):
        ds = doc.doc_chu("TỦ ĐIỆN MSB\nĐÈN BÁO PHA\nCHỐNG SÉT VAN HẠ THẾ\nTỦ ĐIỆN ĐIỀU KHIỂN TỤ BÙ")
        self.assertEqual([d.nhom for d in ds], [True, True, True, True])   # đọc thô chưa biết loại
        kq = khop.khop_bom(ds, self.dm, self.bh)
        self.assertEqual([d.nhom for d in ds], [True, False, False, True])
        self.assertEqual(kq[0].trang_thai, "Nhóm")
        self.assertNotEqual(kq[1].trang_thai, "Nhóm")
        self.assertNotEqual(kq[2].trang_thai, "Nhóm")
        self.assertEqual(kq[3].trang_thai, "Nhóm")

    def test_dong_nhom_bi_doi_thi_vao_can_cham(self):
        ds = doc.doc_chu("ĐÈN BÁO PHA")
        kq = khop.khop_bom(ds, self.dm, self.bh)
        self.assertEqual(cham.can_cham(kq, True), [1])


class TestBaiHocHong(Case):
    """#5: bài học sai kiểu / regex treo không được làm hỏng cả lần chạy."""

    def test_regex_long_luong_tu_bi_tu_choi(self):
        for rx in (r"^(\w+)+$", r"(a*)*b", r"^(\d+|\w+)*X", r"(.+)+"):
            with self.subTest(rx=rx):
                self.assertFalse(kho.kiem_regex(rx))
        self.assertTrue(kho.kiem_regex(r"^NXM-?(\d+)"))
        self.assertTrue(kho.kiem_regex(r"^SHT-?M3\b"))

    def test_gia_tri_sai_kieu_bi_loai_khi_claude_de_xuat(self):
        kq = self.khop(("MCB 3P 20A 6kA", "", 1))
        kc = cham.ap_dung(kq, {"dong": [], "bai_hoc": [
            {"loai": "giai_ma", "khoa": r"^X(\d+)", "gia_tri": {"loai": "$x"}, "ly_do": "", "bang_chung": []},
            {"loai": "giai_ma", "khoa": r"^X(\d+)", "gia_tri": {"a": "$2"}, "ly_do": "", "bang_chung": []},
            {"loai": "giai_ma", "khoa": r"^X(\d+)", "gia_tri": {"la": 1}, "ly_do": "", "bang_chung": []},
            {"loai": "mac_dinh", "khoa": "MCCB.a", "gia_tri": "abc", "ly_do": "", "bang_chung": []},
            {"loai": "mac_dinh", "khoa": "MCCB.cuc", "gia_tri": 3, "ly_do": "", "bang_chung": []},
            {"loai": "mac_dinh", "khoa": "SPD.cuc", "gia_tri": "3P+N", "ly_do": "", "bang_chung": []},
            {"loai": "giai_ma", "khoa": r"^X(\d+)", "gia_tri": {"a": "$1", "loai": "MCB"},
             "ly_do": "", "bang_chung": []},
        ]}, set(), self.dm)
        self.assertEqual([b["khoa"] for b in kc.bai_hoc], ["SPD.cuc", r"^X(\d+)"])
        self.assertEqual(len(kc.loi), 5)

    def test_bai_hoc_hong_da_duyet_khong_lam_hong_ca_bom(self):
        bh = self.bh_them({"kind": "mac_dinh", "khoa": "MCCB.a", "gia_tri": "abc"},
                          {"kind": "giai_ma", "khoa": r"^ZZ(\d+)", "gia_tri": {"loai": "$x"}})
        kq = self.khop(("MCCB 3P 25kA", "", 1), ("MCB 3P 20A 6kA", "", 1), ("MCB 1P 20A", "ZZ12", 1), bh=bh)
        self.assertEqual(kq[0].muc, "khong")
        self.assertTrue(any("lỗi khi khớp" in g for g in kq[0].ghi_chu), kq[0].ghi_chu)
        self.assertEqual(kq[1].muc, "chac")
        self.assertIsNotNone(kq[2].sku_id)


class TestGhiNhoTheoMa(Case):
    """#6: bài ghi nhớ theo mã gốc mà dòng ghi thông số khác → `kiem`."""

    def test_ghi_nho_theo_ma_khac_dong_dinh_muc(self):
        bh = self.bh_them({"kind": "ghi_nho", "khoa": "NXM-250S/3300", "gia_tri": self.id_("MK1-250L 3P 200A")})
        a, b = self.khop(("MCCB 3P 250A 35kA", "NXM-250S/3300", 1), ("MCCB 3P 200A 35kA", "NXM-250S/3300", 1),
                         bh=bh)
        self.assertEqual(a.muc, "kiem")
        self.assertTrue(any("bài học ghi nhớ" in g for g in a.ghi_chu), a.ghi_chu)
        self.assertEqual((b.muc, b.nguon), ("chac", "bai_hoc"))

    def test_ghi_nho_theo_ten_van_tin(self):
        bh = self.bh_them({"kind": "ghi_nho", "khoa": "MCCB 3P 175A 30kA", "gia_tri": self.id_("MK1-250L 3P 200A")})
        (k,) = self.khop(("MCCB 3P 175A 30kA", "", 1), bh=bh)
        self.assertEqual((k.muc, k.sku_id), ("chac", self.id_("MK1-250L 3P 200A")))


class TestClaudeDoi(Case):
    """#7: đổi khi script không có mã cũng phải so loại; `doi` đổi trạng thái; giữ giả định thì vẫn kiểm."""

    def setUp(self):
        super().setUp()
        self.d = dong(("Công tơ 3P", "", 1), ("Contactor 3P 25A", "", 4), ("MCCB 3P 175A 30kA", "", 2))
        self.kq = khop.khop_bom(self.d, self.dm, self.bh)

    def test_doi_khi_khong_co_ma_ma_khac_loai(self):
        mcb = self.id_("MB1-63 3P C20")
        kc = cham.ap_dung(self.kq, {"dong": [{"stt": 1, "ket_luan": "doi", "sku_id": mcb, "ly_do": "x"}]},
                          {1}, self.dm, loai_dong={1: "Công tơ"})
        k = kc.kq[0]
        self.assertEqual((k.sku_id, k.muc, k.trang_thai), (mcb, "kiem", "Claude đổi"))
        self.assertIn("Claude đổi sang loại khác (MCB)", k.ghi_chu)

    def test_doi_cung_loai_thi_trang_thai_claude_doi(self):
        moi = self.id_("MK1-250L 3P 200A")
        kc = cham.ap_dung(self.kq, {"dong": [{"stt": 3, "ket_luan": "doi", "sku_id": moi, "ly_do": "x"}]},
                          {3}, self.dm, loai_dong={3: "MCCB"})
        self.assertEqual((kc.kq[2].muc, kc.kq[2].trang_thai), ("chac", "Claude đổi"))

    def test_giu_dong_co_gia_dinh_khong_ghi_van_kiem(self):
        self.assertTrue(any("không ghi" in g for g in self.kq[1].ghi_chu))
        kc = cham.ap_dung(self.kq, {"dong": [{"stt": 2, "ket_luan": "giu", "ly_do": "ok"}]}, {2}, self.dm)
        self.assertEqual(kc.kq[1].muc, "kiem")

    def test_cham_tinh_loai_dong_cho_ap_dung(self):
        mcb = self.id_("MB1-63 3P C20")
        kc = cham.cham(self.d, self.kq, self.dm, self.bh, toan_bo=False, chay_claude=lambda p: {
            "dong": [{"stt": 1, "ket_luan": "doi", "sku_id": mcb, "ly_do": "x"}], "them": [], "bai_hoc": []})
        self.assertEqual(kc.kq[0].muc, "kiem")


class TestDiem(Case):
    """#8: điểm = % dòng script CÓ MÃ được giữ, trên mọi dòng có mã đã gửi; lô lỗi → không điểm."""

    def setUp(self):
        super().setUp()
        self.d = dong(("MCB 3P 20A 6kA", "", 1), ("Contactor 3P 25A", "", 4), ("Công tơ 3P", "", 1))
        self.kq = khop.khop_bom(self.d, self.dm, self.bh)

    def test_giu_dong_khong_ma_khong_tinh_va_dong_khong_tra_loi_van_tinh(self):
        kc = cham.ap_dung(self.kq, {"dong": [{"stt": 1, "ket_luan": "giu", "ly_do": ""},
                                             {"stt": 3, "ket_luan": "giu", "ly_do": ""}]}, {1, 2, 3}, self.dm)
        self.assertEqual((kc.giu, kc.tong_cham), (1, 2))
        self.assertEqual(cham.diem(kc), 50)

    def test_lo_loi_thi_khong_co_diem(self):
        def hong(_):
            raise RuntimeError("hết hạn mức")
        kc = cham.cham(self.d, self.kq, self.dm, self.bh, toan_bo=True, chay_claude=hong)
        self.assertEqual(kc.lo_loi, 1)
        self.assertIsNone(cham.diem(kc))


if __name__ == "__main__":
    unittest.main()
