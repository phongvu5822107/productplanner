"""Chạy Product Planner kèm cửa sổ console — dùng khi cần xem lỗi.

Dùng hằng ngày thì double-click ProductPlanner.pyw, không có cửa sổ đen.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from app.server import serve  # noqa: E402

if __name__ == "__main__":
    serve(open_browser=True)
