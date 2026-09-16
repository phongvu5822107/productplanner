"""Clone tự động, chạy bằng Task Scheduler.

Không tham số. Đọc đường dẫn Excel từ settings, chạy một lần clone, ghi kết quả
vào data/clone.log rồi thoát. Chạy bằng pythonw.exe nên không có cửa sổ nào.

Mã thoát: 0 = OK hoặc không đổi, 1 = cần xem lại, 2 = lỗi.
"""
import sys
import traceback
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import clone, db as D  # noqa: E402

MAX_LOG_BYTES = 512 * 1024


def log(message):
    D.DATA_DIR.mkdir(parents=True, exist_ok=True)
    path = D.LOG_PATH
    if path.exists() and path.stat().st_size > MAX_LOG_BYTES:
        keep = path.read_text(encoding="utf-8", errors="replace").splitlines()[-500:]
        path.write_text("\n".join(keep) + "\n", encoding="utf-8")
    stamp = datetime.now().isoformat(timespec="seconds")
    with open(path, "a", encoding="utf-8") as f:
        f.write(f"{stamp}  {message}\n")


def main():
    conn = D.open_db()
    try:
        source = D.get_setting(conn, "source_path")
        if not source:
            log("BỎ QUA — chưa cấu hình đường dẫn file Excel")
            return 2

        run = clone.run(conn, source, trigger="scheduled")
        status = run["status"]

        if status == "OK":
            log(f"OK — {run['rows_read']} dòng · {run['rows_new']} mới · "
                f"{run['rows_changed']} sửa · {run['rows_gone']} mất · "
                f"{run['cells_changed']} sự kiện"
                + (f" · {run['note']}" if run.get("note") else ""))
            return 0
        if status == "SKIPPED":
            log("KHÔNG ĐỔI — file Excel giống lần trước")
            return 0
        if status == "NEEDS_REVIEW":
            log(f"CẦN XEM LẠI — {run.get('note')}")
            return 1
        log(f"LỖI — {run.get('error')}")
        return 2
    except Exception:                                          # noqa: BLE001
        log("LỖI KHÔNG BẮT ĐƯỢC\n" + traceback.format_exc())
        return 2
    finally:
        conn.close()


if __name__ == "__main__":
    sys.exit(main())
