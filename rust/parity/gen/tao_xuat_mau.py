"""File xuất mẫu của bản Python cho test so khớp export (rust/app/tests/export.rs).

Clone rust/parity/fixtures/master_mau.xlsx vào DB tạm, chạy export.build với từng đầu vào
trong vao.json, chép file ra rust/app/tests/fixtures/xuat/py/<ca>.xlsx. Test Rust clone
cùng file, chạy cùng đầu vào rồi so_xlsx với file Python.

Chạy từ gốc repo:  python3 rust/parity/gen/tao_xuat_mau.py
"""
import json
import pathlib
import shutil
import sys
import tempfile

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))
from app import clone, db, export  # noqa: E402

FX = GOC / "rust" / "app" / "tests" / "fixtures" / "xuat"


def vao(conn):
    ids = [r[0] for r in conn.execute("SELECT sku_id FROM products ORDER BY sku_id DESC LIMIT 7")]
    ma = [r[0] for r in conn.execute("SELECT model FROM products ORDER BY sku_id LIMIT 6")]
    return {
        "theo_tick": {"sku_ids": ids + [ids[0], 99999]},
        "theo_tick_chon_cot": {"sku_ids": ids, "cols": ["stock_total", "brand", "model", "list_price", "sale_status",
                                                        "pack_qty", "specs"]},
        "theo_tu_khoa_loc": {"query": "MCCB", "filters": {"brand": "Tengen"}, "order": "fob_usd", "direction": "desc"},
        "theo_tu_khoa_loc_chon_cot": {"query": "", "filters": {"stock": "has"}, "order": "stock_total",
                                      "direction": "asc", "cols": ["category", "stock_mb", "stock_mn", "stock_total"]},
        "theo_danh_sach_ma": {"models": [ma[2], "KHONG-CO-MA", ma[0].lower(), "  " + ma[4] + " ", ma[2], "Ⅻ-sai"],
                              "cols": ["brand", "list_price", "price_nk_vnd"]},
        "theo_danh_sach_ma_bon_cot": {"models": [ma[1], "ZZZ"]},
        "rong": {"query": "khong-co-gi-ca", "filters": {}},
    }


def main():
    tmp = pathlib.Path(tempfile.mkdtemp())
    try:
        x = tmp / "m.xlsx"
        shutil.copy(GOC / "rust" / "parity" / "fixtures" / "master_mau.xlsx", x)
        conn = db.open_db(":memory:")
        r = clone.run(conn, str(x), trigger="test", force=True)
        assert r["status"] == "OK", r
        export.OUT_DIR = tmp / "out"
        ca = vao(conn)
        (FX / "py").mkdir(parents=True, exist_ok=True)
        ket_qua = {}
        for ten, a in ca.items():
            kq = export.build(conn, **a)
            shutil.copy(export.OUT_DIR / kq["file"], FX / "py" / f"{ten}.xlsx")
            ket_qua[ten] = {"rows": kq["rows"], "missing": kq["missing"]}
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    (FX / "vao.json").write_text(json.dumps({"vao": ca, "ra": ket_qua}, ensure_ascii=False, indent=1) + "\n",
                                 encoding="utf-8")
    print(f"ghi {len(ca)} ca vào {FX.relative_to(GOC)}", file=sys.stderr)


if __name__ == "__main__":
    main()
