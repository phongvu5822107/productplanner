"""Tài nguyên + golden cho bom::kho / bom::khuon của bản Rust (Task 20) — xuất từ Python,
không chép tay.

  python3 rust/parity/gen/tao_tai_nguyen_bom.py   (từ gốc repo)

Ghi:
  rust/app/src/bom/bai_hoc_san.json   [[kind, khoa, gia_tri], …] = app.bom.kho._NAP_SAN
  rust/app/src/bom/khuon.json         {"doc": KHUON_DOC, "cham": KHUON_CHAM}
  rust/app/src/bom/loi_dan/*.md       chép nguyên app/bom/loi_dan/*.md (lời dặn Claude)
  rust/app/tests/fixtures/bom_kho/nap_san_golden.json
      {"lessons": các dòng bom.lessons sau kho.attach (trừ giờ), "khuon_doc"/"khuon_cham":
       json.dumps(…, ensure_ascii=False) như claude.py đưa vào --json-schema}
  rust/app/tests/fixtures/bom_kho/regex_golden.json
      [{"mau", "re": "ok" | str(re.error) | "<Kiểu>: <câu>", "kiem": kho.kiem_regex(mau) | null,
        "ngoai_le": null | "<Kiểu>: <câu>"}]
"""
import json
import pathlib
import re
import shutil
import sqlite3
import sys
import tempfile
import warnings

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))

from app import db  # noqa: E402
from app.bom import kho  # noqa: E402
from app.bom.khuon import KHUON_CHAM, KHUON_DOC  # noqa: E402

SRC = GOC / "rust" / "app" / "src" / "bom"
FX = GOC / "rust" / "app" / "tests" / "fixtures" / "bom_kho"

MAU = [
    # bài nạp sẵn + kiểu Claude hay viết
    *kho._GM.keys(), r"^NXM-?(\d+)", r"^(?:NXB|NB1)-?(\d+)\s*(\d+)A", r"(\d+)\s*[Aa]\b", r"^ABC(?=\d)",
    r"^SHT-?M1\b", r"(?i)^nxc-?(\d{2,3})", r"^[A-Z]{2,4}\d", r"\bNXM\b", r"^(?P<khung>\d+)",
    # lặp lồng lặp (_luong_tu_long)
    r"(a+)+", r"(\w+)*", r"(a*)*", r"(a|b)+", r"(a{2})+", r"([+*])+", r"(a\+)+", r"(?:a+)+", r"((a)+)",
    r"(a+){2}", r"(a+)?", r"[(]a+[)]+", r"\(a+\)+", r"(a[+])+", r"(a\\+)+", "(a\\\n+)+",
    # lookaround, tham chiếu nhóm
    r"(?=abc)", r"(?!abc)x", r"(?<=a)b", r"(?<=a+)b", r"(?<=ab|c)d", r"(?<=a|b)c", r"(?<=a{2})b",
    r"(?<=a{2,3})b", r"(?<=(?:ab){2})c", r"(?<=a*)b", r"(?<=a{4294967294}a{4294967294})b", r"(?<=\b)a",
    r"(?<!x)y", r"(?<!)", r"(?=)", r"(?!)", r"(?=a)*", r"(a)(?<=\1)", r"(?<=(a)\1)", r"(?<=(?<=a)b)c",
    r"(?<=(?<=a+)b)c", r"(a)\1", r"\2(a)", r"(a)\2", r"(?P<x>a)(?P=x)", r"(?<x>a)", r"(?P<a>x)(?P<a>y)",
    r"(?P<>x)", r"(?P<a", r"(?P=a)", r"(?P<a>(?P=a))", r"(?P<é>x)", r"(?P<a b>x)", r"(?P<1>x)",
    r"(?P<a1_>x)", r"(?P>n)", r"(?P", r"(?Px)", r"(a)(b)(c)(d)(e)(f)(g)(h)(i)(j)(k)\11", r"(a)\12",
    r"(a)?(?(1)b|c)", r"(?(1)a|b)", r"(?(1)x)(y)", r"(?(2)x)(y)", r"(?(0)x)", r"(?(a)x)", r"(?P<a>b)(?(a)x|y)",
    r"(?(1)a|b|c)(x)", r"(?(1)a", r"(?(", r"(?(99999999999)a)", r"(?<=(?(1)a|b))(c)",
    # cờ
    r"(?i)abc", r"abc(?i)", r"(?i:abc)", r"(?i)(?m)x", r"(?im)x", r"x(?i:y)z", r"(?-i:a)", r"(?i-s:a)",
    r"(?i-i:a)", r"(?a-u:x)", r"(?-a:x)", r"(?ia)x", r"(?au)x", r"(?a)(?u)x", r"(?a)(?u)x)", r"(?u)\w",
    r"(?L)a", r"(?a)\w", r"(?s).", r"(?x) a b # c", "(?x) a # comment\n b", r"(?x)[ ]", r"(?x)\ a",
    r"(?:", r"(?", r"(?<", r"(?<a", r"(?i", r"(?i-", r"(?i-m", r"(?i-x)", r"(?iQ)", r"(?i#)", r"(?-)",
    r"(?-Q)", r"(?é)", r"(?i)(?x)  a  b", r"a|(?i)b", r"(?x)(?i)a", r"((?i)a)", r"(?#c)abc", r"(?#c",
    r"(?#a)(?#b)", r"(?x)#chỉ chú thích",
    # escape
    r"\d+\s*\w", r"\q", r"\Z", r"\z", r"\A", r"\G", r"\K", r"\h", r"\p{L}", r"\cA", r"\e", r"\g<n>",
    r"\x41", r"\x4", r"\x4g", r"A", r"\u12", r"\U0010FFFF", r"\U00110000", r"\N", r"\N{", r"\N{X",
    r"\N{}", r"\0", r"\08", r"\012", r"\400", r"\777", r"\1", r"\8", r"\é", r"\-", r"\ ", "a\\", "\\",
    r"a\\",
    # tập ký tự
    "[", r"[a-", r"[z-a]", r"[]a]", r"[^]a]", r"[]", r"[]]", r"[^]]", r"[a-]", r"[-a]", r"[a-z-0]",
    r"[\w-z]", r"[a-\w]", r"[\d-z]", r"[a-\d]", r"[\]]", r"[^", r"[a", r"[[]", r"[[:alpha:]]", r"[a&&b]",
    r"[\b]", r"[\A]", r"[\1]", r"[\0]", r"[\08]", r"[\400]", r"[\x41-\x5a]", r"[\d]", r"[à-ỹ]", r"[\N{X}]",
    r"[à-ỹ]", r"[a--b]", r"[^\W\d_]",
    # lặp
    "*a", r"a**", r"a*?", r"a*+", r"(?>a+)", r"a{2,1}", r"a{,3}", r"x{", r"{}", r"a{3}b{2,}", r"a{1,2}{3}",
    r"a{1,2}?", r"a{1,2}+", r"a{2,}?", r"a{,}", r"a{x}", r"a{1", r"a{1,x}", r"a{ 1}", r"^*", r"$+", r"\b?",
    r"\A*", r"(?:)*", r"()*", r"a|*", r"(*)", r"[a]*", r".{2}", r"x*+*", r"x??", r"x???", r"x+?+",
    r"a{4294967294}", r"a{4294967295}", r"a{0,4294967295}", r"a{99999999999999999999999}", r"a{3,2}",
    # ngoặc, chung
    "(", ")", "a)", "(a", "((a)", "a|", "|", "|a|", "$^", "(?:)", "()", r"\b\B", r"\s\S\d\D\w\W", "ấ+",
    r"(?i)Đ", "a" * 200, "a" * 201, "(" * 50 + ")" * 50, "a\nb(", "a\n[",
    # thêm: verbose, nhóm tên trong lookbehind, tham chiếu trước khi định nghĩa
    r"(?x)[#]a", r"(?x)\#", "(?x)a{2 }", "(?x)a #c\n(", r"(?i)(?P<n>a)(?P=n)", r"[\s-a]", r"[a-\x7f]",
    r"(?<=\d{3})x", r"(?<=(?P<x>a))(?P=x)", r"(?<=(?P=x))(?P<x>a)", r"(a)|\1", r"(a|\1)", r"(?(1)(a)|b)",
    r"\b{", r"a{2}{3}", r"a{,}?", r"(?s:.)", r"(?m:^)", r"(?x: a )", r"(?-x: a )", r"(?a:\w)", r"(?u:\w)",
    r"(?L:a)", r"(?a-i:x)", r"[\777]", r"(?P<a>x)|(?P<b>y)(?(b)z)", r"(?<=x(?=y))", r"(?<=x(?!y)z)",
    r"(?<=(a)(?(1)b|cd))", r"(?<=\bab)", "(?x)(?#c) a", r"(?=(a+))", r"(?>(a+))+", r"(a)(?>\1+)",
]


def ket_qua(mau):
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        try:
            re.compile(mau)
            r = "ok"
        except re.error as e:
            r = str(e)
        except Exception as e:  # noqa: BLE001 — OverflowError, ValueError
            r = f"{type(e).__name__}: {e}"
        try:
            kiem, ngoai_le = kho.kiem_regex(mau), None
        except Exception as e:  # noqa: BLE001
            kiem, ngoai_le = None, f"{type(e).__name__}: {e}"
    return {"mau": mau, "re": r, "kiem": kiem, "ngoai_le": ngoai_le}


def main():
    ghi = lambda p, x: p.write_text(json.dumps(x, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")  # noqa: E731
    ghi(SRC / "bai_hoc_san.json", [list(x) for x in kho._NAP_SAN])
    ghi(SRC / "khuon.json", {"doc": KHUON_DOC, "cham": KHUON_CHAM})
    # Lời dặn Claude (--system-prompt-file): bản Rust nhúng vào exe, ghi ra thư mục tạm lần chạy.
    (SRC / "loi_dan").mkdir(exist_ok=True)
    for f in sorted((GOC / "app" / "bom" / "loi_dan").glob("*.md")):
        (SRC / "loi_dan" / f.name).write_bytes(f.read_bytes())

    tmp = pathlib.Path(tempfile.mkdtemp())
    try:
        conn = db.open_db(tmp / "p.db")
        assert kho.attach(conn, tmp / "bom.db") == {"ok": True}
        hang = [list(r) for r in conn.execute(
            "SELECT kind, khoa, gia_tri, status, nguon, so_lan, ly_do, bang_chung, thay_cho FROM bom.lessons "
            "ORDER BY id")]
        conn.close()
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    FX.mkdir(parents=True, exist_ok=True)
    ghi(FX / "nap_san_golden.json", {"lessons": hang, "khuon_doc": json.dumps(KHUON_DOC, ensure_ascii=False),
                                     "khuon_cham": json.dumps(KHUON_CHAM, ensure_ascii=False)})
    ds = [ket_qua(m) for m in dict.fromkeys(MAU)]
    ghi(FX / "regex_golden.json", ds)
    print(len(hang), "bài nạp sẵn;", len(ds), "mẫu regex;",
          sum(1 for d in ds if d["re"] == "ok"), "biên dịch được;",
          sum(1 for d in ds if d["ngoai_le"]), "ném ngoại lệ khác re.error")


if __name__ == "__main__":
    sqlite3.connect(":memory:").close()
    main()
