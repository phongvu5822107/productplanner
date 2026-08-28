"""Tạo lối tắt Product Planner trên Desktop. Chạy một lần.

    python tao_shortcut.py

Chỉ dùng thư viện chuẩn. Trên Windows tạo file .lnk qua PowerShell;
nếu không được thì tạo .bat gọi pythonw.
"""
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TARGET = ROOT / "ProductPlanner.pyw"


def desktop():
    for p in (Path.home() / "Desktop", Path.home() / "OneDrive" / "Desktop",
              Path(os.environ.get("USERPROFILE", "")) / "Desktop"):
        if p.is_dir():
            return p
    return Path.home()


def main():
    if not TARGET.exists():
        sys.exit(f"Không thấy {TARGET}")
    d = desktop()

    if os.name == "nt":
        pythonw = Path(sys.executable).with_name("pythonw.exe")
        exe = str(pythonw if pythonw.exists() else sys.executable)
        lnk = d / "Product Planner.lnk"
        ps = (
            f"$s=(New-Object -COM WScript.Shell).CreateShortcut('{lnk}');"
            f"$s.TargetPath='{exe}';"
            f"$s.Arguments='\"{TARGET}\"';"
            f"$s.WorkingDirectory='{ROOT}';"
            f"$s.Description='Product Planner';"
            f"$s.Save()"
        )
        try:
            subprocess.run(["powershell", "-NoProfile", "-Command", ps],
                           check=True, capture_output=True)
            print(f"Đã tạo lối tắt: {lnk}")
            return
        except Exception as e:
            print(f"Không tạo được .lnk ({e}), chuyển sang .bat")
        bat = d / "Product Planner.bat"
        bat.write_text(f'@echo off\r\nstart "" "{exe}" "{TARGET}"\r\n', encoding="utf-8")
        print(f"Đã tạo: {bat}")
    else:
        link = d / "ProductPlanner.pyw"
        try:
            if link.exists():
                link.unlink()
            link.symlink_to(TARGET)
            print(f"Đã tạo liên kết: {link}")
        except OSError as e:
            print(f"Không tạo được liên kết: {e}")


if __name__ == "__main__":
    main()
