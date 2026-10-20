"""20 cột từng nằm trong extra giờ là cột lõi; tiêu đề đổi tên vẫn nhận."""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import clone, columns as C, db, export  # noqa: E402
from tests.helpers import BASIC_HEADERS, make_workbook, sku  # noqa: E402

# Đúng 20 tiêu đề thật của Master_Data (tháng 9/2026) từng rơi vào extra.
MOI = {
    "Chi phí vận chuyển\n(từ kho đến khách hàng)": "cost_ship_vnd",
    "Chi phí lương nhân sự trực tiếp bán hàng": "cost_sales_staff_vnd",
    "Chi phí Marketing": "cost_marketing_vnd",
    "Chi phí khác (dịch vụ, commission...)": "cost_other_vnd",
    **{f"SO T{i}": f"so_m{i:02d}" for i in range(1, 13)},
    "SO 2026 (Updating)": "so_total",
    "Tần suất": "sale_freq",
    "Số tháng bán hàng": "sale_months",
    "Trạng thái": "sale_status",
}


def hang(*texts, start=80):
    """Hàng tiêu đề = BASIC_HEADERS + các tiêu đề cho thêm, từ cột `start`."""
    row = [None] * (start + len(texts))
    for i, t in BASIC_HEADERS:
        row[i - 1] = t
    for j, t in enumerate(texts):
        row[start - 1 + j] = t
    return row


class TestAnhXa(unittest.TestCase):
    def test_hai_muoi_tieu_de_that_deu_thanh_cot_loi(self):
        hm = C.map_headers(hang(*MOI))
        for text, key in MOI.items():
            self.assertIn(key, hm.resolved, text)
            self.assertEqual(C.norm_header(hm.headers[hm.resolved[key]]), C.norm_header(text))
        self.assertEqual(hm.extra, [])

    def test_tong_ton_kho_va_ten_cu_tong(self):
        for t in ("Tổng tồn kho", "Tổng", "tổng  TỒN kho"):
            hm = C.map_headers(hang(t))
            self.assertIn("stock_total", hm.resolved, t)

    def test_nhan_chinh_thang_alias(self):
        hm = C.map_headers(hang("Tổng", "Tổng tồn kho"))
        self.assertEqual(hm.headers[hm.resolved["stock_total"]], "Tổng tồn kho")
        self.assertIn("Tổng", [t for _, t in hm.extra])

    def test_mau_so_nam(self):
        for t in ("SO 2026 (Updating)", "SO 2027", "so 2030"):
            self.assertIn("so_total", C.map_headers(hang(t)).resolved, t)
        hm = C.map_headers(hang("SO T1"))
        self.assertNotIn("so_total", hm.resolved)
        self.assertIn("so_m01", hm.resolved)

    def test_hai_cot_cung_khop_mau_lay_nam_moi_nhat_cot_kia_vao_extra(self):
        """Excel giữ SO 2025 cạnh SO 2026: "SO cả năm" phải là năm MỚI NHẤT,
        dù cột đó nằm trái hay phải; cột năm cũ vào extra, không mất."""
        for thu_tu in (("SO 2025", "SO 2026 (Updating)"), ("SO 2026 (Updating)", "SO 2025")):
            hm = C.map_headers(hang(*thu_tu))
            self.assertEqual(hm.headers[hm.resolved["so_total"]], "SO 2026 (Updating)", thu_tu)
            self.assertIn("SO 2025", [t for _, t in hm.extra])
            self.assertEqual(hm.duplicates, [])

    def test_moi_cot_loi_nam_dung_mot_nhom(self):
        keys = [k for _, ks in C.GROUPS for k in ks]
        self.assertEqual(sorted(keys), sorted(C.CORE_KEYS))
        self.assertEqual(len(C.GROUPS), 11)
        self.assertEqual(len(C.CORE), 77)   # 76 + Hàng đang về (v6)

    def test_khong_cot_moi_nao_bat_buoc_hay_bi_theo_doi(self):
        for key in MOI.values():
            self.assertNotIn(key, C.REQUIRED_KEYS)
            self.assertNotIn(key, C.TRACKED_KEYS)


# Khối Đóng gói / Tài liệu của Master_Data sau lần sửa 23/9 chiều (cột M–T),
# kèm khoá lõi phải nhận. Tên cũ vẫn phải nhận — xem test ngay dưới.
DONG_GOI_MOI = {
    "Quy cách hộp (pcs/box)": "pack_qty",
    "Trọng lượng thùng (kg)": "weight_carton_kg",
    "Chiều dài thùng (cm)": "carton_l_cm",
    "Chiều rộng thùng (cm)": "carton_w_cm",
    "Chiều cao thùng (cm)": "carton_h_cm",
    "Quy cách thùng (pcs/carton)": "carton_qty",
    "Catalogue": "catalogue",
    "Image": "image",
}
DONG_GOI_CU = {
    "Quy cách đóng gói (pcs)": "pack_qty",
    "Trọng lượng kiện hàng (kg)": "weight_carton_kg",
    "Chiều dài kiện hàng (cm)": "carton_l_cm",
    "Chiều rộng kiện hàng (cm)": "carton_w_cm",
    "Chiều cao kiện hàng (cm)": "carton_h_cm",
    "Hình ảnh": "image",
}


class TestDongGoiDoiTen(unittest.TestCase):
    def test_ten_moi_deu_thanh_cot_loi(self):
        hm = C.map_headers(hang(*DONG_GOI_MOI))
        for text, key in DONG_GOI_MOI.items():
            self.assertIn(key, hm.resolved, text)
            self.assertEqual(hm.headers[hm.resolved[key]], text)
        self.assertEqual(hm.extra, [])

    def test_ten_cu_van_nhan(self):
        hm = C.map_headers(hang(*DONG_GOI_CU))
        for text, key in DONG_GOI_CU.items():
            self.assertEqual(hm.headers.get(hm.resolved.get(key)), text, text)
        self.assertEqual(hm.extra, [])

    def test_quy_cach_thung_la_so_nguyen_nhom_dong_goi(self):
        self.assertEqual(C.CORE_BY_KEY["carton_qty"].kind, "int")
        dong_goi = dict(C.GROUPS)["Đóng gói"]
        self.assertEqual(dong_goi[-1], "carton_qty")
        self.assertEqual(len(C.CORE), 77)   # 76 + Hàng đang về (v6)


class TestCloneVaXuat(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "m.xlsx"
        self.conn = db.open_db(":memory:")
        hdr = [(80 + i, t) for i, t in enumerate(MOI)]
        make_workbook(self.xlsx, [sku("A-1", **{
            "Trạng thái": "TỒN CHẾT", "SO T4": 17, "SO 2026 (Updating)": 20,
            "Chi phí Marketing": 34174.4, "Tần suất": 3})], extra_headers=hdr)
        clone.run(self.conn, str(self.xlsx), trigger="test")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_clone_dung_kieu_va_extra_rong(self):
        r = self.conn.execute("SELECT * FROM products").fetchone()
        self.assertEqual(r["sale_status"], "TỒN CHẾT")
        self.assertEqual(r["so_m04"], 17.0)
        self.assertEqual(r["so_total"], 20.0)
        self.assertEqual(r["cost_marketing_vnd"], 34174.4)
        self.assertEqual(r["sale_freq"], 3.0)
        self.assertIsNone(r["extra"])

    def test_xuat_duoc_cot_moi_theo_thu_tu_nhom(self):
        cot = export._cot_tu_khoa(["sale_status", "so_total"])
        self.assertEqual([n for n, _ in cot], ["Model", "SO cả năm", "Trạng thái"])


if __name__ == "__main__":
    unittest.main()
