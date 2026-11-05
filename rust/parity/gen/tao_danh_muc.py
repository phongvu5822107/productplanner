"""Danh mục mã Python phải clone sang Rust: hàm, lớp, test, route.

Sinh bằng AST (cùng cách sinh phụ lục spec 2026-11-05): duyệt mọi nút con, kể
cả hàm lồng — tên hàm lồng / phương thức dạng `cha.con`. Test ghi kèm lớp vì
hai lớp trong cùng file có thể trùng tên test (test_db_migrate, test_tailscale).

Chạy từ gốc repo:  python3 rust/parity/gen/tao_danh_muc.py > rust/parity/danh_muc_python.json
"""
import ast
import json
import pathlib
import re
import sys

GOC = pathlib.Path(__file__).resolve().parents[3]


def _nguon():
    ds = [*(GOC / "app").rglob("*.py"), *(GOC / "scripts").glob("*.py"),
          GOC / "ProductPlanner.pyw", GOC / "chay.py"]
    return sorted(p for p in ds if p.is_file())


def _ham(path):
    ra = []
    cay = ast.parse(path.read_text(encoding="utf-8"))

    def di(nut, tien_to):
        for con in ast.iter_child_nodes(nut):
            if isinstance(con, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
                ten = tien_to + con.name
                loai = "class" if isinstance(con, ast.ClassDef) else "def"
                ra.append({"module": path.relative_to(GOC).as_posix(), "ten": ten,
                           "loai": loai, "dong": con.lineno})
                di(con, ten + ".")
            else:
                di(con, tien_to)

    di(cay, "")
    return sorted(ra, key=lambda x: x["dong"])


def _test(path):
    ra = []
    cay = ast.parse(path.read_text(encoding="utf-8"))

    def di(nut, lop):
        for con in ast.iter_child_nodes(nut):
            if isinstance(con, ast.ClassDef):
                di(con, con.name)
            elif isinstance(con, (ast.FunctionDef, ast.AsyncFunctionDef)):
                if con.name.startswith("test"):
                    ra.append({"file": path.relative_to(GOC).as_posix(), "lop": lop,
                               "ten": con.name, "dong": con.lineno})
            else:
                di(con, lop)

    di(cay, "")
    return sorted(ra, key=lambda x: x["dong"])


def _route():
    src = (GOC / "app" / "api.py").read_text(encoding="utf-8")
    khoi = src.split("ROUTES = {")[1].split("}")[0]
    ra = re.findall(r'"(\w+)":', khoi)
    srv = (GOC / "app" / "server.py").read_text(encoding="utf-8")
    vd = re.findall(r'"(\w+)":', srv.split("LIFECYCLE = {")[1].split("}")[0])
    return ra, vd


def main():
    ham = [h for p in _nguon() for h in _ham(p)]
    test = [t for p in sorted((GOC / "tests").glob("*.py")) for t in _test(p)]
    route, vong_doi = _route()
    json.dump({"ham": ham, "test": test, "route": route, "vong_doi": vong_doi},
              sys.stdout, ensure_ascii=False, indent=1)
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()
