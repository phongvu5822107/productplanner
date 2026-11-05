"""Golden cho history.rs / stock.rs / overview.rs: kết quả của bản Python trên DB clone hai
lần — master_mau.xlsx rồi master_mau_sua.xlsx (bản sửa bằng clone_py.py --sua: đổi giá,
tồn kho, tham số, bỏ/thêm dòng) — để test Rust clone đúng hai file đó rồi so từng kết quả
(bỏ cột giờ và đường dẫn / mtime file nguồn).

Ghi thêm rust/parity/fixtures/master_mau_sua.xlsx (test Rust dùng, không cần Python).

Chạy từ gốc repo:  python3 rust/parity/gen/tao_golden_tong_quan.py
"""
import json
import pathlib
import shutil
import sys
import tempfile

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))
sys.path.insert(0, str(GOC / "rust" / "parity" / "gen"))
from app import clone, db, history, overview, stock  # noqa: E402
import clone_py  # noqa: E402

FX = GOC / "rust" / "parity" / "fixtures"
RA = GOC / "rust" / "app" / "tests" / "fixtures" / "tong_quan_golden.json"


def main():
    sua = FX / "master_mau_sua.xlsx"
    shutil.copy(FX / "master_mau.xlsx", sua)
    clone_py.sua(str(sua))
    tmp = pathlib.Path(tempfile.mkdtemp())
    try:
        a, b = tmp / "a.xlsx", tmp / "b.xlsx"
        shutil.copy(FX / "master_mau.xlsx", a)
        shutil.copy(sua, b)
        conn = db.open_db(":memory:")
        for x in (a, b):
            r = clone.run(conn, str(x), trigger="test", force=True)
            assert r["status"] == "OK", r
        ids = [r[0] for r in conn.execute("SELECT sku_id FROM products ORDER BY sku_id")]
        co_ton = [r[0] for r in conn.execute("SELECT DISTINCT sku_id FROM stock_changes ORDER BY sku_id")]
        co_doi = [r[0] for r in conn.execute("SELECT DISTINCT sku_id FROM changes WHERE kind='VALUE' ORDER BY sku_id")]
        mau = [r[0] for r in conn.execute("SELECT model_norm FROM products ORDER BY sku_id LIMIT 12")]
        g = {
            "build": overview.build(conn),
            "duplicates": overview.duplicates(conn),
            "missing_price_items": [overview.missing_price_items(conn, lim, off)
                                    for lim, off in ((40, 0), (3, 2), (1, 0), (0, 0), (9999, 5), (10, -3))],
            "brands": overview.brands(conn),
            "statuses": overview.statuses(conn),
            "latest_run": [overview.latest_run(conn), overview.latest_run(conn, only_ok=True)],
            "recent_changes": [overview.recent_changes(conn, 2), overview.recent_changes(conn, 1, 5),
                               overview.recent_changes(conn, None)],
            "list_stock": [[a_, stock.list_stock(conn, *a_)] for a_ in (
                (None, "total", "desc", 40, 0, {}), ("tgm", "mb", "asc", 10, 0, {}),
                ("", "mn", "desc", 5, 5, {"brand": "Tengen"}), ("2P", "model", "asc", 40, 0, {}),
                ("", "brand", "asc", 40, 0, {"stock": "has"}), ("", "lạ", "lạ", 0, -1, {"missing": "price_nk_vnd"}),
                ("Ổ", "total", "asc", 40, 0, {}))],
            "summary": stock.summary(conn),
            "sku_stock_history": [[i, stock.sku_stock_history(conn, i)] for i in co_ton[:8]],
            "runs": [history.runs(conn), history.runs(conn, 1, 0), history.runs(conn, 1, 1)],
            "run_detail": [history.run_detail(conn, 1), history.run_detail(conn, 2), history.run_detail(conn, 99)],
            "sku_history": [[i, history.sku_history(conn, i)] for i in co_doi[:8] + ids[-2:]],
            "value_at": [[m, k, r, history.value_at(conn, m, k, r)] for m in mau
                         for k in ("fob_usd", "list_price", "brand", "khong_co") for r in (0, 1, 2)],
            "stats": history.stats(conn),
        }
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    RA.write_text(json.dumps(g, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"ghi {RA.relative_to(GOC)} ({RA.stat().st_size // 1024} KB), {sua.relative_to(GOC)}", file=sys.stderr)


if __name__ == "__main__":
    main()
