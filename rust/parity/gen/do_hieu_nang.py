"""Số đo Python | Rust cho Task 30 (spec §11, cổng P5).

  python3 rust/parity/gen/do_hieu_nang.py --excel <master.xlsx> [--du-lieu <thư mục DB>]
                                          [--rs <ProductPlanner>] [--lan 100] [--lan-clone 3]

Chạy từ gốc repo, sau `cargo build --release -p productplanner`. Mọi thứ chạy trên BẢN SAO trong
một thư mục tạm (không chạm data/ thật, xoá khi xong):

  1. clone --force trên cùng file Excel: Python (rust/parity/gen/clone_py.py = clone.run như
     clone_daily) và Rust (`ProductPlanner --data <tạm> clone --nguon <xlsx> --force`), mỗi bên
     `--lan-clone` lần trên bản sao DB gốc, lấy trung vị.
  2. server: rust/parity/py_server.py và `ProductPlanner server` trên hai bản sao DB; gửi các ca
     chỉ đọc của corpus p1; RAM đỉnh của tiến trình (VmHWM — chỉ Linux); độ trễ trung bình
     `search "MCB"` qua `--lan` lần (sau 5 lần làm nóng), mỗi lần một kết nối mới.
  3. Dung lượng file chạy Rust.

DB gốc: chép `--du-lieu` (mọi *.db), không có thì clone Python từ `--excel`. In bảng Markdown.
"""
import argparse
import http.client
import json
import os
import pathlib
import shutil
import socket
import statistics
import subprocess
import sys
import tempfile
import time

GOC = pathlib.Path(__file__).resolve().parents[3]
CONG_PY, CONG_RS = 8771, 8772


def chep_db(nguon, dich):
    dich.mkdir(parents=True, exist_ok=True)
    for f in nguon.iterdir():
        if f.is_file() and f.name.endswith((".db", ".db-wal", ".db-shm")):
            shutil.copy2(f, dich / f.name)


def clone_py(xlsx, db, force):
    lenh = [sys.executable, str(GOC / "rust/parity/gen/clone_py.py"), str(xlsx), str(db)] + (["--force"] if force else [])
    r = subprocess.run(lenh, cwd=GOC, capture_output=True, text=True, env=dict(os.environ, PYTHONIOENCODING="utf-8"))
    if r.returncode != 0:
        sys.exit(f"clone Python lỗi:\n{r.stdout}{r.stderr}")


def clone_rs(rs, xlsx, data):
    r = subprocess.run([str(rs), "--data", str(data), "clone", "--nguon", str(xlsx), "--force"], cwd=GOC,
                       capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"clone Rust lỗi ({r.returncode}):\n{r.stdout}{r.stderr}")


def bam_gio(lam):
    bat = time.perf_counter()
    lam()
    return time.perf_counter() - bat


def cho_cong(cong, con, het=60):
    han = time.monotonic() + het
    while time.monotonic() < han:
        if con.poll() is not None:
            sys.exit(f"server cổng {cong} thoát sớm ({con.returncode})")
        try:
            socket.create_connection(("127.0.0.1", cong), timeout=0.2).close()
            return
        except OSError:
            time.sleep(0.1)
    sys.exit(f"server cổng {cong} không mở sau {het} s")


def goi(cong, route, payload):
    c = http.client.HTTPConnection("127.0.0.1", cong, timeout=60)
    than = json.dumps(payload).encode()
    c.request("POST", f"/api/{route}", body=than,
              headers={"Content-Type": "application/json", "Host": f"127.0.0.1:{cong}"})
    r = c.getresponse()
    r.read()
    c.close()
    return r.status


def ca_chi_doc():
    """Các ca POST đơn giản, chỉ đọc của corpus p1 (bỏ ca ghi, có bước trước, GET, header riêng, biến)."""
    ds = []
    for dong in (GOC / "rust/parity/corpus/p1.jsonl").read_text(encoding="utf-8").splitlines():
        if not dong.strip():
            continue
        ca = json.loads(dong)
        if ca.get("ghi") or ca.get("truoc") or ca.get("get") or ca.get("headers") or "{excel}" in dong or "{asset}" in dong:
            continue
        ds.append((ca["route"], ca.get("payload", {})))
    return ds


def vmhwm(pid):
    try:
        for d in pathlib.Path(f"/proc/{pid}/status").read_text().splitlines():
            if d.startswith("VmHWM:"):
                return int(d.split()[1]) / 1024
    except OSError:
        pass
    return None


def do_server(ten, lenh, cong, cac_ca, lan):
    con = subprocess.Popen(lenh, cwd=GOC, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                           env=dict(os.environ, PYTHONIOENCODING="utf-8"))
    try:
        cho_cong(cong, con)
        for route, payload in cac_ca:
            goi(cong, route, payload)
        ram = vmhwm(con.pid)
        for _ in range(5):
            assert goi(cong, "search", {"query": "MCB"}) == 200
        tg = [bam_gio(lambda: goi(cong, "search", {"query": "MCB"})) for _ in range(lan)]
        ram = vmhwm(con.pid) or ram
        return ram, statistics.mean(tg) * 1000
    finally:
        con.terminate()
        try:
            con.wait(15)
        except subprocess.TimeoutExpired:
            con.kill()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--excel", required=True, type=pathlib.Path)
    ap.add_argument("--du-lieu", type=pathlib.Path)
    ap.add_argument("--rs", type=pathlib.Path)
    ap.add_argument("--lan", type=int, default=100)
    ap.add_argument("--lan-clone", type=int, default=3)
    a = ap.parse_args()
    rs = a.rs or GOC / "rust/target/release" / ("ProductPlanner.exe" if os.name == "nt" else "ProductPlanner")
    if not rs.is_file():
        sys.exit(f"không có {rs} — cargo build --release -p productplanner")
    xlsx = a.excel.resolve()
    tam = pathlib.Path(tempfile.mkdtemp(prefix="pp-do-"))
    try:
        goc = tam / "goc"
        if a.du_lieu:
            chep_db(a.du_lieu, goc)
        else:
            goc.mkdir()
            clone_py(xlsx, goc / "productplanner.db", False)

        def ban_sao(ten):
            d = tam / ten
            shutil.rmtree(d, ignore_errors=True)
            chep_db(goc, d)
            return d

        t_py, t_rs = [], []
        for i in range(a.lan_clone):
            d = ban_sao(f"cpy{i}")
            t_py.append(bam_gio(lambda: clone_py(xlsx, d / "productplanner.db", True)))
            d = ban_sao(f"crs{i}")
            t_rs.append(bam_gio(lambda: clone_rs(rs, xlsx, d)))

        cac_ca = ca_chi_doc()
        dpy, drs = ban_sao("spy"), ban_sao("srs")
        (tam / "out-py").mkdir()
        (tam / "out-rs").mkdir()
        ram_py, tre_py = do_server("Python", [sys.executable, str(GOC / "rust/parity/py_server.py"), str(CONG_PY), str(dpy),
                                              str(tam / "out-py")], CONG_PY, cac_ca, a.lan)
        ram_rs, tre_rs = do_server("Rust", [str(rs), "--data", str(drs), "--out", str(tam / "out-rs"), "--port", str(CONG_RS),
                                            "server"], CONG_RS, cac_ca, a.lan)
        so = lambda x, f: "—" if x is None else f.format(x)  # noqa: E731
        print(f"Excel: {xlsx.name}; DB gốc: {'chép ' + str(a.du_lieu) if a.du_lieu else 'clone Python'}; "
              f"{len(cac_ca)} ca chỉ đọc của p1; {a.lan} lần search; {a.lan_clone} lần clone")
        print()
        print("| Số đo | Python | Rust |")
        print("|---|---|---|")
        print(f"| clone --force (trung vị) | {statistics.median(t_py):.2f} s | {statistics.median(t_rs):.2f} s |")
        print(f"| search \"MCB\" trung bình | {tre_py:.2f} ms | {tre_rs:.2f} ms |")
        print(f"| RAM đỉnh server (VmHWM) | {so(ram_py, '{:.1f} MB')} | {so(ram_rs, '{:.1f} MB')} |")
        print(f"| Dung lượng file chạy | — | {rs.stat().st_size / 1024 / 1024:.1f} MB |")
    finally:
        shutil.rmtree(tam, ignore_errors=True)


if __name__ == "__main__":
    main()
