"""Canh việc ánh xạ cột không rơi mất dữ liệu.

Excel dùng lặp đúng bốn tiêu đề TBP/BUH/GDKD/TGD cho hai khối khác nhau. Trước
đây tool phân biệt chúng bằng chữ cột ghi cứng, và khi Excel chèn thêm hai cột
thì mười sáu cột phân quyền rỗng suốt mà không ai biết. Bộ này canh đúng chỗ đó.
"""
import shutil
import sqlite3
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import openpyxl  # noqa: E402

from app import clone, columns as C, db  # noqa: E402
from tests.helpers import BASIC_HEADERS, make_workbook, perm_headers, sku  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent

PERM_NAMES = ["TBP", "BUH", "GDKD", "TGD", "% TBP", "% BUH", "% GDKD", "% TGD"]


def dung_hang_tieu_de(panel_start, dealer_start, tong_cot=60):
    """Dựng một hàng tiêu đề có hai khối phân quyền ở vị trí cho trước."""
    row = [None] * tong_cot
    row[0] = "Hãng"
    row[4] = "Model"
    for i, name in enumerate(PERM_NAMES):
        row[panel_start - 1 + i] = name
        row[dealer_start - 1 + i] = name
    return row


def dung_hang_tieu_de_khoi(panel_title_at=None, dealer_title_at=None, tong_cot=60):
    """Dựng hàng 1 — tiêu đề khối, đặt ở vị trí cho trước."""
    row = [None] * tong_cot
    if panel_title_at:
        row[panel_title_at - 1] = "Lợi nhuận phân quyền theo kênh Tủ Bảng"
    if dealer_title_at:
        row[dealer_title_at - 1] = "Lợi nhuận phân quyền theo kênh Đại Lý"
    return row


class TestDoKhoiPhanQuyen(unittest.TestCase):
    def test_layout_hom_nay_59_cot(self):
        """Excel ngày 28/08/2026: panel ở AP(42), dealer ở AX(50)."""
        header = dung_hang_tieu_de(42, 50)
        title = dung_hang_tieu_de_khoi(panel_title_at=45, dealer_title_at=52)
        self.assertEqual(C.find_permission_blocks(header, title),
                         {"panel": 42, "dealer": 50})

    def test_layout_cu_55_cot_van_dung(self):
        """Chứng minh không còn phụ thuộc vị trí tuyệt đối.

        Layout tháng 7: panel ở AN(40), dealer ở AV(48). Chính hai vị trí này
        đang bị ghi cứng trong bản cũ.
        """
        header = dung_hang_tieu_de(40, 48)
        title = dung_hang_tieu_de_khoi(panel_title_at=43, dealer_title_at=50)
        self.assertEqual(C.find_permission_blocks(header, title),
                         {"panel": 40, "dealer": 48})

    def test_chen_ba_cot_bat_ky_van_dung(self):
        header = dung_hang_tieu_de(45, 53)
        title = dung_hang_tieu_de_khoi(panel_title_at=48, dealer_title_at=55)
        self.assertEqual(C.find_permission_blocks(header, title),
                         {"panel": 45, "dealer": 53})

    def test_chi_mot_khoi_thi_tra_rong(self):
        """Một khối là cấu trúc đã khác giả định. Không đoán."""
        row = [None] * 60
        for i, name in enumerate(PERM_NAMES):
            row[41 + i] = name
        self.assertEqual(C.find_permission_blocks(row), {})

    def test_ba_khoi_thi_tra_rong(self):
        """Mơ hồ thì dừng, không chọn bừa hai trong ba."""
        header = dung_hang_tieu_de(42, 50, tong_cot=70)
        for i, name in enumerate(PERM_NAMES):
            header[57 + i] = name
        self.assertEqual(C.find_permission_blocks(header), {})

    def test_dao_thu_tu_hai_khoi_van_phan_biet_dung(self):
        """Đại Lý đứng trước Tủ Bảng. Tiêu đề hàng 1 phải thắng thứ tự."""
        header = dung_hang_tieu_de(42, 50)
        title = dung_hang_tieu_de_khoi(dealer_title_at=45, panel_title_at=52)
        self.assertEqual(C.find_permission_blocks(header, title),
                         {"dealer": 42, "panel": 50})

    def test_khong_co_tieu_de_khoi_thi_dung_thu_tu(self):
        header = dung_hang_tieu_de(42, 50)
        self.assertEqual(C.find_permission_blocks(header),
                         {"panel": 42, "dealer": 50})


class TestMapHeadersDungKhoi(unittest.TestCase):
    def test_map_du_16_cot_phan_quyen_layout_hom_nay(self):
        header = dung_hang_tieu_de(42, 50)
        title = dung_hang_tieu_de_khoi(panel_title_at=45, dealer_title_at=52)
        hm = C.map_headers(header, title)

        self.assertEqual(hm.resolved["profit_panel_tbp"], 42)
        self.assertEqual(hm.resolved["pct_profit_panel_tgd"], 49)
        self.assertEqual(hm.resolved["profit_dealer_tbp"], 50)
        self.assertEqual(hm.resolved["pct_profit_dealer_tgd"], 57)

        for key in ("profit_panel_buh", "profit_dealer_gdkd",
                    "pct_profit_panel_tbp", "pct_profit_dealer_buh"):
            self.assertNotIn(key, hm.missing, f"{key} phải được map")

    def test_khong_do_duoc_khoi_thi_16_cot_vao_missing(self):
        """Giữ nguyên tính phòng thủ: không map được thì rỗng, không ghi bừa."""
        header = [None] * 60
        header[0] = "Hãng"
        header[4] = "Model"
        hm = C.map_headers(header)
        for key in ("profit_panel_tbp", "profit_dealer_tgd"):
            self.assertIn(key, hm.missing)


class TestCloneGhiDuCotPhanQuyen(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.xlsx = self.tmp / "master.xlsx"
        self.conn = db.open_db(":memory:")

    def tearDown(self):
        self.conn.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_gia_tri_16_cot_vao_dung_cot_rieng(self):
        header = list(BASIC_HEADERS) + perm_headers(42, 50)
        make_workbook(self.xlsx, [sku("ABC-100")], headers=header,
                      block_titles={45: "Lợi nhuận phân quyền theo kênh Tủ Bảng",
                                    52: "Lợi nhuận phân quyền theo kênh Đại Lý"})

        # Hai khối cùng tên cột nên phải ghi theo chỉ số, không theo nhãn.
        wb = openpyxl.load_workbook(str(self.xlsx))
        ws = wb[C.SHEET_NAME]
        for i in range(8):
            ws.cell(row=C.ROW_DATA_START, column=42 + i, value=100 + i)
            ws.cell(row=C.ROW_DATA_START, column=50 + i, value=200 + i)
        wb.save(str(self.xlsx))

        clone.run(self.conn, str(self.xlsx), trigger="test")
        p = self.conn.execute(
            "SELECT * FROM products WHERE model_norm = ?", ("ABC-100",)).fetchone()

        self.assertEqual(p["profit_panel_tbp"], 100)
        self.assertEqual(p["pct_profit_panel_tgd"], 107)
        self.assertEqual(p["profit_dealer_tbp"], 200)
        self.assertEqual(p["pct_profit_dealer_tgd"], 207)


class TestExtraKhongDeNhau(unittest.TestCase):
    def test_hai_cot_trung_ten_khong_de_len_nhau(self):
        """Đây là lỗi đã làm mất tám cột lợi nhuận Tủ Bảng.

        extra là dict khoá theo tên. Hai cột cùng tên thì cột sau ghi đè cột
        trước, và không có gì báo.
        """
        header = [None] * 60
        header[0] = "Hãng"
        header[4] = "Model"
        header[19] = "Ghi chú riêng"
        header[24] = "Ghi chú riêng"
        hm = C.map_headers(header)

        nhan = [label for _, label in hm.extra]
        self.assertEqual(len(nhan), len(set(nhan)),
                         f"nhãn extra bị trùng: {nhan}")
        self.assertIn("Ghi chú riêng", nhan)
        self.assertIn("Ghi chú riêng (Y)", nhan)

    def test_ten_khong_trung_thi_giu_nguyen(self):
        header = [None] * 60
        header[0] = "Hãng"
        header[4] = "Model"
        header[19] = "Cột lạ"
        hm = C.map_headers(header)
        self.assertEqual([label for _, label in hm.extra], ["Cột lạ"])


class TestBatBienKhongMatCot(unittest.TestCase):
    """Mọi cột có tiêu đề phải tới được đúng một chỗ. Không cột nào đè cột nào.

    Đây là loại lỗi không test hành vi nào bắt được: clone vẫn chạy, vẫn báo
    'Xong', tra cứu vẫn ra kết quả, giao diện vẫn bình thường. Chỉ là mười sáu
    cột rỗng và tám cột không tồn tại. Phải đếm mới thấy.
    """

    def _duong_dan_excel(self):
        """Đọc đường dẫn Excel từ DB thật, chỉ đọc, không đụng gì tới nó.

        Không dùng db.open_db vì hàm đó chạy executescript(SCHEMA) — một thao
        tác ghi. Một bài test không được ghi vào cơ sở dữ liệu đang chạy thật.
        """
        db_path = ROOT / "data" / "productplanner.db"
        if not db_path.is_file():
            self.skipTest("chưa có data/productplanner.db")

        path = None
        # immutable=1 là đường lùi cho môi trường không khoá được file (mount
        # mạng, thư mục chia sẻ). Nó bỏ qua WAL nên có thể đọc ra giá trị của
        # lần checkpoint gần nhất — chấp nhận được với một setting hiếm khi đổi.
        for uri in (f"file:{db_path}?mode=ro",
                    f"file:{db_path}?mode=ro&immutable=1"):
            try:
                conn = sqlite3.connect(uri, uri=True)
                try:
                    row = conn.execute(
                        "SELECT value FROM settings WHERE key = 'source_path'"
                    ).fetchone()
                    path = row[0] if row else None
                finally:
                    conn.close()
                break
            except sqlite3.Error:
                continue

        if not path or not Path(path).is_file():
            self.skipTest("chưa cấu hình đường dẫn Excel, hoặc file không có")
        return path

    def test_khong_cot_nao_roi_mat(self):
        path = self._duong_dan_excel()
        header_map, _, _ = clone.read_sheet(path)

        so_tieu_de = len(header_map.headers)
        so_mapped = len(header_map.resolved)
        nhan_extra = [label for _, label in header_map.extra]
        so_dup = len(header_map.duplicates)

        self.assertEqual(len(nhan_extra), len(set(nhan_extra)),
                         "có nhãn extra trùng nhau, dữ liệu sẽ bị đè")
        self.assertEqual(
            so_tieu_de, so_mapped + len(nhan_extra) + so_dup,
            f"cột rơi mất: {so_tieu_de} tiêu đề nhưng chỉ tới được "
            f"{so_mapped} cột riêng + {len(nhan_extra)} extra + {so_dup} trùng")

    def test_16_cot_phan_quyen_deu_duoc_map(self):
        path = self._duong_dan_excel()
        header_map, _, _ = clone.read_sheet(path)
        thieu = [c.key for c in C.CORE
                 if c.by_position and c.key in header_map.missing]
        self.assertEqual(thieu, [], f"cột phân quyền không map được: {thieu}")
