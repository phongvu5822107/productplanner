"""Sinh rust/app/src/py/bang.rs: bảng ký tự lấy thẳng từ Python đang chạy.

Bản Rust phải cho cùng kết quả str.lower/upper/casefold/isalnum/isalpha/isspace/
isdigit/isdecimal/isprintable (+ unicodedata.decimal) và unicodedata.category == "Mn" như Python (Unicode của Python, không
phải của Rust). Final sigma của str.lower cần hai thuộc tính "cased" và
"case-ignorable" — Python không phơi chúng ra, nên dò qua chính str.lower:
  "aΣX".lower()[1] == "σ"   ⇔ X không bỏ-qua-được và có hoa/thường
  "aΣXb".lower()[1] == "σ"  ⇔ X bỏ-qua-được hoặc có hoa/thường
(thuộc tính hoa/thường của ký tự bỏ-qua-được không bao giờ ảnh hưởng kết quả).

Chạy từ gốc repo:  python3 rust/parity/gen/tao_bang_py.py
"""
import _sre
import pathlib
import sys
import unicodedata
from re import _casefix

GOC = pathlib.Path(__file__).resolve().parents[3]
RA = GOC / "rust" / "app" / "src" / "py" / "bang.rs"


def ma():
    return (c for c in range(0x110000) if not (0xD800 <= c <= 0xDFFF))


def dai(ham):
    ra, dau, truoc = [], None, None
    for c in ma():
        if ham(chr(c)):
            if dau is None or c != truoc + 1:
                if dau is not None:
                    ra.append((dau, truoc))
                dau = c
            truoc = c
    if dau is not None:
        ra.append((dau, truoc))
    return ra


def doi(ham):
    return [(c, ham(chr(c))) for c in ma() if ham(chr(c)) != chr(c)]


def rs_chu(s):
    return '"' + "".join(f"\\u{{{ord(ch):x}}}" for ch in s) + '"'


def ghi_dai(f, ten, ds):
    f.write(f"pub(super) static {ten}: &[(u32, u32)] = &[\n")
    for i in range(0, len(ds), 6):
        f.write("    " + " ".join(f"(0x{a:X}, 0x{b:X})," for a, b in ds[i:i + 6]) + "\n")
    f.write("];\n\n")


def ghi_cap(f, ten, ds):
    f.write(f"pub(super) static {ten}: &[(u32, u32)] = &[\n")
    for i in range(0, len(ds), 6):
        f.write("    " + " ".join(f"(0x{a:X}, 0x{b:X})," for a, b in ds[i:i + 6]) + "\n")
    f.write("];\n\n")


def ghi_doi(f, ten, ds):
    f.write(f"pub(super) static {ten}: &[(u32, &str)] = &[\n")
    for c, v in ds:
        f.write(f"    (0x{c:X}, {rs_chu(v)}),\n")
    f.write("];\n\n")


def main():
    cased_ni = dai(lambda x: ("aΣ" + x).lower()[1] == "σ")
    bo_qua = dai(lambda x: ("aΣ" + x).lower()[1] != "σ"
                 and ("aΣ" + x + "b").lower()[1] == "σ")
    thap_phan = dai(str.isdecimal)
    # Chữ số thập phân (Nd) luôn thành dải liền 0..9: giá trị = (mã - đầu dải) % 10.
    for a, b in thap_phan:
        for c in range(a, b + 1):
            assert unicodedata.decimal(chr(c)) == (c - a) % 10, hex(c)
    with RA.open("w", encoding="utf-8") as f:
        f.write("// @generated bởi rust/parity/gen/tao_bang_py.py — KHÔNG sửa tay.\n")
        f.write(f"// Unicode {unicodedata.unidata_version} (Python {sys.version.split()[0]}).\n\n")
        for ten, ham in (("ISALNUM", str.isalnum), ("ISALPHA", str.isalpha), ("ISSPACE", str.isspace),
                         ("ISDIGIT", str.isdigit), ("ISPRINTABLE", str.isprintable), ("ISUPPER", str.isupper),
                         ("MN", lambda x: unicodedata.category(x) == "Mn")):
            ghi_dai(f, ten, dai(ham))
        ghi_dai(f, "DECIMAL", thap_phan)
        ghi_dai(f, "CASED_KHONG_BO_QUA", cased_ni)
        ghi_dai(f, "BO_QUA_HOA_THUONG", bo_qua)
        # re (sre) với IGNORECASE: chữ thường ĐƠN (_sre.unicode_tolower), "có hoa/thường"
        # (_sre.unicode_iscased) và lớp tương đương thêm (re._casefix._EXTRA_CASES).
        ghi_cap(f, "SRE_LOWER", [(c, _sre.unicode_tolower(c)) for c in ma() if _sre.unicode_tolower(c) != c])
        ghi_dai(f, "SRE_CASED", dai(lambda x: _sre.unicode_iscased(ord(x))))
        ghi_cap(f, "SRE_EXTRA", sorted((k, v) for k, vs in _casefix._EXTRA_CASES.items() for v in vs))
        ghi_doi(f, "LOWER", doi(str.lower))
        ghi_doi(f, "UPPER", doi(str.upper))
        ghi_doi(f, "CASEFOLD", doi(str.casefold))
    print(f"ghi {RA.relative_to(GOC)}", file=sys.stderr)


if __name__ == "__main__":
    main()
