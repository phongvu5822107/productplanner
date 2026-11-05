"""Schema v6 lấy nguyên từ DB do bản Python tạo + golden chuẩn hoá mã (Task 6).

  python3 rust/parity/gen/tao_schema.py   (từ gốc repo)

Ghi:
  rust/app/src/sql/schema_v6.sql      câu CREATE (thêm IF NOT EXISTS — SQLite bỏ cụm này
                                      khi lưu nên sqlite_master giống hệt) theo rowid;
                                      phần FTS5 sau dòng "-- FTS5"
  rust/app/tests/fixtures/db_golden.json   {"master": [[type, name, tbl_name, sql]…],
                                            "normalize": [[s, model, label]…]}
"""
import json
import pathlib
import random
import re
import sys
import tempfile
import unicodedata

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))

from app import db  # noqa: E402

SQL = GOC / "rust" / "app" / "src" / "sql" / "schema_v6.sql"
GOLDEN = GOC / "rust" / "app" / "tests" / "fixtures" / "db_golden.json"
FTS = {"products_fts", "products_ai", "products_ad", "products_au"}


def if_not_exists(sql):
    return re.sub(r"^CREATE (VIRTUAL TABLE|TABLE|INDEX|TRIGGER) ", r"CREATE \1 IF NOT EXISTS ", sql)


def chuoi():
    rnd = random.Random(6)
    ds = ["TGB1NLE-63Y/3P C16 30mA", "tgb1n-63  2p c63", unicodedata.normalize("NFD", "Đèn báo Đỏ"),
          "MCB 1P　C16", "  khoảng   trắng  ", "\tTab\tvà\nxuống dòng\r\n", "", " ", "ß", "İstanbul",
          "MK1-250L 3P 200A", "Ⅻ ①", "ＡＢＣ", "x​y", "TGM1N-1250M/3300 1000A(small volumn)",
          "Bộ chuyển đổi nguồn ATS", "đ", "Đ", "ǅ", "\x1c\x1d\x1e\x1f", "á", "Ω"]
    chu = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-/()+. đĐăâêôơưáàảãạ \t"
    while len(ds) < 300:
        ds.append("".join(rnd.choice(chu) for _ in range(rnd.randint(0, 30))))
    return ds


def main():
    tmp = pathlib.Path(tempfile.mkdtemp())
    conn = db.open_db(tmp / "pp.db")
    rows = conn.execute("SELECT type, name, tbl_name, sql FROM sqlite_master "
                        "WHERE name NOT LIKE 'sqlite_%' AND name NOT LIKE 'products_fts_%' ORDER BY rowid").fetchall()
    chinh = [r for r in rows if r["name"] not in FTS]
    fts = [r for r in rows if r["name"] in FTS]
    with SQL.open("w", encoding="utf-8") as f:
        f.write("-- @generated bởi rust/parity/gen/tao_schema.py từ DB do app/db.py (Python) tạo. KHÔNG sửa tay.\n")
        for r in chinh:
            f.write(if_not_exists(r["sql"]) + ";\n")
        f.write("-- FTS5\n")
        for r in fts:
            f.write(if_not_exists(r["sql"]) + ";\n")
    master = [[r["type"], r["name"], r["tbl_name"], r["sql"]] for r in rows]
    norm = [[s, db.normalize_model(s), db.normalize_label(s)] for s in chuoi()]
    GOLDEN.write_text(json.dumps({"master": master, "normalize": norm,
                                  "settings": [list(x) for x in conn.execute("SELECT key, value FROM settings ORDER BY key")]},
                                 ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
    print(f"ghi {SQL.relative_to(GOC)} ({len(chinh)} + {len(fts)} câu), {GOLDEN.relative_to(GOC)}", file=sys.stderr)


if __name__ == "__main__":
    main()
