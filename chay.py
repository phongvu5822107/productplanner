"""Chạy Product Planner kèm cửa sổ console và DevTools (F12) — dùng khi cần xem lỗi.

Dùng hằng ngày thì double-click ProductPlanner.pyw, không có cửa sổ đen.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from app import desktop  # noqa: E402

if __name__ == "__main__":
    sys.exit(desktop.main(debug=True))
