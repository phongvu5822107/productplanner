"""Làm sạch hai file mẫu phiếu đề nghị mua hàng cho khung Đặt hàng.

    python scripts/lam_sach_mau_dat_hang.py "<mẫu TRINH CHIEU>.xlsx" "<mẫu TRINH KY>.xlsx"

Ghi ra app/dat_hang/mau/trinh_chieu.xlsx và trinh_ky.xlsx. Chạy lại mỗi khi
phòng ban đổi mẫu. Làm sạch nghĩa là:

- xoá giá trị mọi dòng dữ liệu mẫu (giữ định dạng, giữ công thức) — trừ cột
  "Tên hàng / Quy cách": công thức VLOOKUP sang file ngoài bị bỏ hẳn, tool ghi
  mã người dùng nhập vào đó;
- bỏ liên kết ngoài `[1]Bán hàng 2026` khỏi workbook (mở không còn hỏi cập nhật);
- trả dòng tiêu đề phiếu (số phiếu / ngày / người đề nghị) về ô trống.

File Excel gốc không bị đụng tới.
"""
import sys
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from app.dat_hang.xuat import BO_CUC, MAU_DIR, cot_theo_tieu_de, dong_tieu_de_phieu  # noqa: E402


def lam_sach(nguon, loai):
    bc = BO_CUC[loai]
    wb = openpyxl.load_workbook(nguon)
    wb._external_links = []
    ws = wb.worksheets[0]
    cot_ten = cot_theo_tieu_de(ws, bc["hdr"])["ten"]
    for r in range(bc["dau"], bc["dau"] + bc["so_mau"]):
        for c in range(1, ws.max_column + 1):
            o = ws.cell(r, c)
            la_cong_thuc = isinstance(o.value, str) and o.value.startswith("=")
            if not la_cong_thuc or c == cot_ten:
                o.value = None
    dong_tieu_de_phieu(ws, bc["tieu_de_phieu"], ngay=None, nguoi=None)
    for row in ws.iter_rows():
        for o in row:
            if isinstance(o.value, str) and "[1]" in o.value:
                raise SystemExit(f"Còn tham chiếu file ngoài ở {o.coordinate}: {o.value[:60]}")
    MAU_DIR.mkdir(parents=True, exist_ok=True)
    dich = MAU_DIR / bc["file"]
    wb.save(dich)
    return dich


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    for nguon, loai in zip(sys.argv[1:], ("trinh_chieu", "trinh_ky")):
        print(lam_sach(nguon, loai))
