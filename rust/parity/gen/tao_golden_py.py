"""Golden cho rust/app/src/py.rs: hành vi Python mà bản Rust phải bắt chước.

Số thực ghi dạng bit (u64) để giữ đúng từng bit (kể cả -0.0). Bảng ký tự ghi dạng
dải [đầu, cuối] các mã cho kết quả True, trên MỌI mã Unicode (trừ surrogate).

Chạy từ gốc repo:  python3 rust/parity/gen/tao_golden_py.py
"""
import difflib
import json
import pathlib
import random
import struct
import sys
import unicodedata

GOC = pathlib.Path(__file__).resolve().parents[3]
RA = GOC / "rust" / "app" / "tests" / "fixtures" / "py_golden.json"


def bits(x):
    return str(struct.unpack("<Q", struct.pack("<d", x))[0])


def tu_bits(rnd):
    while True:
        x = struct.unpack("<d", struct.pack("<Q", rnd.getrandbits(64)))[0]
        if x == x and abs(x) != float("inf"):
            return x


def so_thuc():
    rnd = random.Random(5)
    ds = [0.0, -0.0, 0.1 + 0.2, 1e16, 9999999999999998.0, 1e-5, 0.0001, 1.5e-7,
          123456789.123456789, 2.0 ** 53 + 1, 1e22, 5e-324, 1.7976931348623157e308,
          1.0, 0.1, 1e20, 100.0, 1e15, 1e17, 12345678901234567.0, 0.001, 0.00012345,
          2.5, 1234.5678, 26500.0, 59500.0, 0.08, 476000.00000000006, 1e-4, 9.999999999999999e15]
    for e in range(-325, 309):               # trải mọi số mũ thập phân
        ds.append(rnd.uniform(1, 10) * 10.0 ** e if e > -308 else rnd.uniform(1, 10) * 1e-308 * 10.0 ** (e + 308))
    ds += [tu_bits(rnd) for _ in range(200)]
    ds += [-x for x in ds[:120]]
    return [x for x in ds if x == x and abs(x) != float("inf")]


def so_lam_tron():
    rnd = random.Random(7)
    ds = [0.5, 1.5, 2.5, -0.5, -1.5, 2.675, 1.0000005, 1234.5678905, 0.1234565, 1e-7,
          0.125, 0.375, -2.5, 3.5, 1e16, 2.0 ** 52 + 0.5, 0.0, -0.0, 4.35, 1.005, 0.045,
          26500.123456789, 99.995, 1e-6, 5e-7, -5e-7, 123456.0000005]
    ds += [rnd.uniform(-1e6, 1e6) for _ in range(120)]
    ds += [round(rnd.uniform(-1000, 1000), 3) + 0.0005 for _ in range(60)]
    ds += [rnd.randint(-10 ** 6, 10 ** 6) / 8 for _ in range(40)]
    return ds


CHU = ["Thiết bị đóng cắt", "THIẾT BỊ ĐÓNG CẮT", unicodedata.normalize("NFD", "Thiết bị đóng cắt"),
       "ĐđĐ", "ẞß", "İ", "ΣΑΣ", "ΣΑΣ ΑΣ", "ﬁ", "ＡＢＣ１２３ａｂｃ", "Ǆǅǆ", "ŉ", "ǰ", "Ωω", "ﬀﬃ",
       "TGB1N-63 2P C63", "mcb 1600a", "Chưa có", "chưa có", unicodedata.normalize("NFD", "Chưa Có"),
       "Ἀι", "ᾈ", "ΐ", "Ⅻ", "ⓐⒶ", "ꭰ", "ͅ", "Ⓜ", "á", "ẞ", "KK", "ÅÅ"]


def bang(ham):
    """Dải [đầu, cuối] các mã c (không surrogate) mà ham(chr(c)) đúng."""
    ra, dau = [], None
    for c in range(0x110000):
        dung = not (0xD800 <= c <= 0xDFFF) and ham(chr(c))
        if dung and dau is None:
            dau = c
        elif not dung and dau is not None:
            ra.append([dau, c - 1])
            dau = None
    if dau is not None:
        ra.append([dau, 0x10FFFF])
    return ra


def doi_ky_tu(ham):
    """{mã: chuỗi} cho mọi c mà ham(chr(c)) != chr(c)."""
    ra = {}
    for c in range(0x110000):
        if 0xD800 <= c <= 0xDFFF:
            continue
        v = ham(chr(c))
        if v != chr(c):
            ra[str(c)] = v
    return ra


KHOANG_TRANG = ["  a  b  ", "\x1c a \x1f", " x y ", "　z　", "\ta\tb\t",
                "\r\nm\r\n", "\x0bv\x0c", "", "   ", "a", "  l​", "\x85k\x85",
                "TGB1N-63 2P\tC63\r\n", "     "]


def cap_ratio():
    rnd = random.Random(11)
    ma = ["TGB1N-63 2P C63", "TGB1N-63 3P C63", "TGM1N-1250M/3300 1000A", "TGR1-18 12-18A",
          "SZB0-10", "MK1-250L 3P 200A", "TGB1NLE-63Y/3P C16 30mA", "x-moi", "X-MOI"]
    ds = [("", ""), ("a", ""), ("", "b"), ("abcd", "bcde"), ("abc", "abc"), ("ab", "ba")]
    for _ in range(150):
        a, b = rnd.choice(ma), rnd.choice(ma)
        ds.append((a.replace(" ", "").upper(), b.replace(" ", "").upper()))
    chu = "ABCDEFGHIJKLMNOP0123456789-/ "
    for _ in range(100):
        a = "".join(rnd.choice(chu) for _ in range(rnd.randint(0, 40)))
        b = "".join(rnd.choice(chu) for _ in range(rnd.randint(0, 40)))
        ds.append((a, b))
    for _ in range(60):                       # > 200 ký tự: chạm autojunk
        a = "".join(rnd.choice("ab c") for _ in range(rnd.randint(150, 320)))
        b = "".join(rnd.choice("abc d") for _ in range(rnd.randint(190, 400)))
        ds.append((a, b))
    ds.append(("x" * 250, "x" * 300))
    ds.append(("ab" * 150, "ba" * 150))
    return ds


# float(chuỗi) của Python: gạch dưới giữa chữ số, chữ số Unicode, khoảng trắng Unicode,
# inf/nan, tràn số — coerce của columns.py đi qua đúng hàm này.
CHUOI_SO = ["1", "1.5", " 1.5 ", "1_000", "1__0", "_1", "1_", "1_.5", "1._5", "1e5", "1E-5", "1e",
            ".5", "5.", ".", "", " ", "inf", "-inf", "+inf", "Infinity", "-INFINITY", "infinit", "nan",
            "-nan", "NaN", "1,5", "0x10", "1e500", "-1e500", "1e-500", "١٢٣", "１２３.５", "1\u00a0",
            "\u00a01", "1\u00a02", "\u20031.5\u2003", "1 2", "+1", "-0", "--1", "+-1", "1e+5", "1e1_0",
            "1_e5", "1.5_5", "١_٢", "\t5\n", "5\x00", "\x7f", "12345678901234567890", "0.1", "1e308",
            "1.7976931348623159e308", "2.2250738585072011e-308", "4.9e-324", "2.4703282292062327e-324",
            "2.4703282292062328e-324", "00012", "1.2.3", "e5", "1e5.5", "in f", "nan1", "infx", "1d5",
            "1f", "١.٥e٢", "²", "Ⅻ", "+.5", "-.5e-3", "1.e3", "1_0.0_1e1_0", "٣_", "\x1c5", "5\x1f",
            "\u30005\u3000", "3.14159265358979323846264338327950288", "0.30000000000000004",
            "9007199254740993", "1e-7", "-0.0", "+nan", "iNfInItY", "1e0001", "1E+", "1e-"]


# repr(chuỗi): chọn dấu nháy, \\, \n…, \xNN / \uNNNN / \UNNNNNNNN cho ký tự không in được.
CHUOI_REPR = ["", "abc", "a'b", 'a"b', "a'b\"c", "C:\\Users\\x y\\Bảng giá.xlsx", "\n\r\t\x00\x1f\x7f",
              "\x85\xa0\xad", "\u2028\u2029\u200b\ufeff", "Ổn định ΣΑΣ 日本", "\U0001F600\U000E0001",
              "\ud7ff\ue000\uffff", "\U0010FFFF", " ", "\u3000", "'", '"', "\\"]
# str.splitlines(): \n \r \r\n \v \f \x1c-\x1e \x85 \u2028 \u2029.
CHUOI_DONG = ["", "a", "a\n", "a\nb", "a\r\nb\rc", "\n\n", "a\x0bb\x0cc", "a\x1cb\x1dc\x1ed",
              "a\x85b\u2028c\u2029d", "a\r", "\r\n", "x\n\ny\n", "a\x1fb"]


def float_hoac_none(x):
    try:
        return bits(float(x))
    except ValueError:
        return None


def main():
    ds = so_thuc()
    lt = so_lam_tron()
    g = {
        "float_repr": [[bits(x), repr(x)] for x in ds],
        # "%.16g" % x — openpyxl ghi số vào ô bằng đúng định dạng này (compat/strings.safe_string)
        "g16": [[bits(x), "%.16g" % x] for x in ds + lt],
        "round_n": [[bits(x), n, bits(round(x, n))] for x in lt + ds[:150] for n in (0, 2, 6)],
        "round_i": [[bits(x), str(round(x))] for x in lt if abs(x) < 2 ** 62],
        "chu": [{"s": s, "lower": s.lower(), "upper": s.upper(), "casefold": s.casefold(),
                 "nfc": unicodedata.normalize("NFC", s), "nfd": unicodedata.normalize("NFD", s),
                 "bo_mn": "".join(c for c in s if unicodedata.category(c) != "Mn")} for s in CHU],
        "lower_1": doi_ky_tu(str.lower),
        "upper_1": doi_ky_tu(str.upper),
        "casefold_1": doi_ky_tu(str.casefold),
        "isalnum": bang(str.isalnum),
        "isalpha": bang(str.isalpha),
        "isspace": bang(str.isspace),
        "isdigit": bang(str.isdigit),
        "mn": bang(lambda c: unicodedata.category(c) == "Mn"),
        "isdecimal": bang(str.isdecimal),
        "decimal": [[c, unicodedata.decimal(chr(c))] for c in range(0x110000)
                    if not (0xD800 <= c <= 0xDFFF) and chr(c).isdecimal()],
        "float_str": [[x, float_hoac_none(x)] for x in CHUOI_SO],
        "isprintable": bang(str.isprintable),
        "repr": [[x, repr(x)] for x in CHUOI_REPR],
        "splitlines": [[x, x.splitlines()] for x in CHUOI_DONG],
        "split_strip": [{"s": s, "split": s.split(), "strip": s.strip()} for s in KHOANG_TRANG],
        "ratio": [[a, b, bits(difflib.SequenceMatcher(None, a, b).ratio())] for a, b in cap_ratio()],
        "unicode": unicodedata.unidata_version,
    }
    RA.write_text(json.dumps(g, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"ghi {RA.relative_to(GOC)}: {len(g['float_repr'])} số, {len(g['ratio'])} cặp ratio", file=sys.stderr)


if __name__ == "__main__":
    main()
