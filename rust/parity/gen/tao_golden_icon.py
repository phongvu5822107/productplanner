"""Golden cho `desktop::tray::make_image` của bản Rust (Task 29).

  python3 rust/parity/gen/tao_golden_icon.py   (từ gốc repo, cần Pillow)

Ghi RGBA từng dòng của `app.tray.make_image(64)` (Pillow) vào rust/app/tests/fixtures/icon64.rgba.
"""
import pathlib
import sys

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))

from app import tray  # noqa: E402


def main():
    img = tray.make_image(64)
    assert img.size == (64, 64) and img.mode == "RGBA", (img.size, img.mode)
    ra = GOC / "rust" / "app" / "tests" / "fixtures" / "icon64.rgba"
    ra.write_bytes(img.tobytes())
    print(ra, len(img.tobytes()))


if __name__ == "__main__":
    main()
