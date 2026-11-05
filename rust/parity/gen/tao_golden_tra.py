"""Golden cho rust/app/src/search.rs: search / lookup_many / facets / get_by_model của bản
Python trên DB clone từ rust/parity/fixtures/master_mau.xlsx (test Rust dựng DB bằng clone
Rust trên cùng file rồi so từng kết quả, bỏ created_at/updated_at). Kết quả search /
lookup_many chỉ ghi sku_id theo thứ tự; đủ cột của từng SKU so một lần ở "san_pham" (get).

Chạy từ gốc repo:  python3 rust/parity/gen/tao_golden_tra.py
"""
import json
import pathlib
import shutil
import sys
import tempfile
import unicodedata

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))
from app import clone, db, search  # noqa: E402

MAU = GOC / "rust" / "parity" / "fixtures" / "master_mau.xlsx"
RA = GOC / "rust" / "app" / "tests" / "fixtures" / "tra_golden.json"

TU_KHOA = ["", "MCB", "1600A", "TGM1N-1250M/3300 1000A(small volumn)", "TGM1N-25M/2P 25A",
           unicodedata.normalize("NFD", "Thiết bị đóng cắt"), "' OR 1=1 --", "  ", "biến tần", "aptomat",
           "((", "MCCB 3P", "Tengen", "100A 3P", "x", "2P 25A", "TGM", "ĐÓNG CẮT", "small", "1000/5"]

LOC = [{}, {"brand": "Tengen"}, {"category": "MCCB"}, {"stock": "has"}, {"has": "fob_usd"},
       {"missing": "list_price"}, {"status": "TỒN CHẾT"}, {"brand": "Tengen", "has": "list_price"},
       {"has": "khong_co"}, {"presence": "gone"}, {"series": "TGM0"}]

SAP = [("model", "asc"), ("model", "desc"), ("fob_usd", "desc"), ("list_price", "asc"), ("brand", "asc"),
       ("note", "desc"), ("relevance", "desc"), ("relevance", "asc"), ("khong_co", "asc"), (None, None),
       ("stock_total", "desc"), ("sale_status", "asc"), ("so_total", "desc"), ("extra", "asc")]


def tra(conn):
    ca = []
    for q in TU_KHOA:
        ca.append({"query": q, "filters": {}, "limit": 100, "offset": 0, "order": "model", "direction": "asc"})
    for f in LOC:
        ca.append({"query": "", "filters": f, "limit": 100, "offset": 0, "order": "model", "direction": "asc"})
    for o, d in SAP:
        ca.append({"query": "", "filters": {}, "limit": 100, "offset": 0, "order": o, "direction": d})
        ca.append({"query": "MCCB", "filters": {}, "limit": 100, "offset": 0, "order": o, "direction": d})
    for lim, off in ((5, 0), (5, 5), (7, 70), (1, 0), (0, 0), (10000, 3), (-5, 0)):
        ca.append({"query": "", "filters": {}, "limit": lim, "offset": off, "order": "fob_usd", "direction": "desc"})
    ca.append({"query": "MCCB", "filters": {"brand": "Tengen"}, "limit": 3, "offset": 2, "order": "relevance",
               "direction": "desc"})
    ra = []
    for a in ca:
        r = search.search(conn, **a)
        r["items"] = [i["sku_id"] for i in r["items"]]   # đủ cột: so một lần ở "san_pham"
        ra.append({"vao": a, "ra": r})
    return ra


def tra_nhieu(conn):
    ma = [r[0] for r in conn.execute("SELECT model FROM products ORDER BY sku_id")]
    ds = [
        ma[:5],
        [m.lower() for m in ma[3:9]] + ["KHONG-CO", ma[3], None, "", "  "],
        [ma[0].replace(" ", " "), unicodedata.normalize("NFD", ma[1]), "  " + ma[2] + "\t"],
        [f"MA-{i}" for i in range(520)] + ma[:3],
        [12, 1.5, True, ma[10]],
        [],
    ]
    ra = []
    for d in ds:
        r = search.lookup_many(conn, d)
        for k in ("rows", "items"):
            r[k] = [{"input": x["input"], "product": x["product"] and x["product"]["sku_id"]} for x in r[k]]
        ra.append({"vao": d, "ra": r})
    return ra


def main():
    tmp = pathlib.Path(tempfile.mkdtemp())
    try:
        x = tmp / "m.xlsx"
        shutil.copy(MAU, x)
        conn = db.open_db(":memory:")
        r = clone.run(conn, str(x), trigger="test", force=True)
        assert r["status"] == "OK", r
        g = {
            "search": tra(conn),
            "lookup": tra_nhieu(conn),
            "facets": search.facets(conn),
            "san_pham": [search.get(conn, i) for (i,) in conn.execute("SELECT sku_id FROM products ORDER BY sku_id")]
                        + [search.get(conn, 99999)],
            "get_by_model": [[m, search.get_by_model(conn, m)] for m in ("tgm1n-25m/2p 25a", "KHONG", " TGM1N-25M/2P 25A ")],
            "fts_query": [[q, search._fts_query(q)] for q in TU_KHOA + ["a-b/c.d", "x y", "Ⅻ²", "日本"]],
        }
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    RA.write_text(json.dumps(g, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"ghi {RA.relative_to(GOC)}: {len(g['search'])} search, {len(g['lookup'])} lookup", file=sys.stderr)


if __name__ == "__main__":
    main()
