"""Chạy bản Python tham chiếu cho bộ so khớp HTTP (rust/parity/src/chay.rs).

    python3 rust/parity/py_server.py <cổng> <thư mục data> <thư mục outputs>

Gán export.OUT_DIR (mọi module ghi file xuất dùng chung nó) về <outputs>, rồi
server.build(port, db_path=<data>/productplanner.db) — todo.db / bom.db / dat_hang.db
nối cạnh DB như khi chạy thử — và server.run tới khi bị dừng. In "san sang" khi đã bind.

Chạy từ gốc repo.
"""
import pathlib
import sys

GOC = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(GOC))

from app import export, server  # noqa: E402


def main(argv):
    port, data, out = int(argv[0]), pathlib.Path(argv[1]), pathlib.Path(argv[2])
    export.OUT_DIR = out
    httpd = server.build(port=port, db_path=data / "productplanner.db")
    print("san sang", flush=True)
    try:
        server.run(httpd)
    except KeyboardInterrupt:   # bộ so khớp dừng bằng SIGINT
        pass
    finally:
        server.stop(httpd)


if __name__ == "__main__":
    main(sys.argv[1:])
