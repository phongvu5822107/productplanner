"""Canh việc ánh xạ cột không rơi mất dữ liệu.

Excel dùng lặp đúng bốn tiêu đề TBP/BUH/GDKD/TGD cho hai khối khác nhau. Trước
đây tool phân biệt chúng bằng chữ cột ghi cứng, và khi Excel chèn thêm hai cột
thì mười sáu cột phân quyền rỗng suốt mà không ai biết. Bộ này canh đúng chỗ đó.
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import columns as C  # noqa: E402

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
