"""Điểm khởi chạy Product Planner.

Đuôi .pyw để Windows chạy bằng pythonw.exe — không hiện cửa sổ console.
Double-click file này, hoặc lối tắt trên Desktop do tao_shortcut.py tạo ra.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from app.server import serve  # noqa: E402

if __name__ == "__main__":
    serve(open_browser=True)
