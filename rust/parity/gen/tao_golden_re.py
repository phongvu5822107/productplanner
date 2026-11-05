"""Golden cho bộ khớp regex kiểu sre của bản Rust (py::re_py::Re, Task 22).

  python3 rust/parity/gen/tao_golden_re.py   (từ gốc repo)

Ghi rust/app/tests/fixtures/re_golden.json:
  [{"mau", "co", "chu", "kieu": "search"|"match"|"fullmatch", "kq": null | [[đầu, cuối] | null, …]}]
"kq" = span từng nhóm (0..groups) theo chỉ số ký tự.
"""
import itertools
import json
import pathlib
import re

GOC = pathlib.Path(__file__).resolve().parents[3]
RA = GOC / "rust" / "app" / "tests" / "fixtures" / "re_golden.json"

# Mẫu cố định của app/bom/khop.py (tach, _dai, so, _phu).
TACH = [
    r"\b([1-4])P(\s*\+\s*N)?\b", r"\b([1-4])\s*(?:CỰC|PHA|POLES?)\b()", r"(\d+(?:[.,]\d+)?)\s*KA\b",
    r"(?<![\dK.,/])(\d+(?:[.,]\d+)?)\s*A\b", r"\b[BCD](\d+)A?\b", r"(?:ĐẶC TÍNH|ĐƯỜNG CONG|CURVE|TYPE)\s*([BCD])\b",
    r"\b([BCD])\d+", r"(\d+)\s*MA\b", r"(\d+)\s*V(AC|DC)?\b", r"(\d)\s*NO\s*\+\s*(\d)\s*NC", r"\b(\d)\s*(NO|NC)\b",
    r"(\d+)\s*/\s*5\s*A?\b", r"(\d+(?:[.,]\d+)?)\s*KVAR", r"(\d+)\s*CẤP", r"(\d+)\s*VỊ TRÍ", r"([\d.]+)\s*-\s*([\d.]+)",
    r"(\d+(?:[.,]\d+)?)", r"\bPHA\b", r"\s+",
]
CHU_TACH = [
    "RCBO 3P+N 63A 30MA 6KA NXBLE 3P+N C63 30MA 6KA", "MCB 3P 63A 6KA ĐẶC TÍNH D", "APTOMAT KHỐI 3P 100A 25KA",
    "CB TÉP 1 CỰC 16A", "SHUNT TRIP SHT-M3", "MCCB 3P 40A NXM-125S/3300 40A", "CẦU DAO CHỐNG GIẬT 2P 40A 30MA",
    "MCCB 3 PHA 100A 25KA", "MCCB 4 POLES 100A", "MCB 1 POLE 20A", "CONTACTOR 25A 220V 1NO+1NC",
    "CONTACTOR 3P 25A 220V 2NO+2NC", "BIẾN DÒNG HẠ THẾ 500/5A - ĐO ĐẾM TỔN THẤT", "TỤ BÙ KHÔ 3P 25KVAR 440V",
    "BỘ ĐIỀU KHIỂN TỤ BÙ 6 CẤP 380~415VAC", "CHUYỂN MẠCH VOLT 7 VỊ TRÍ", "ĐÈN BÁO PHA", "ĐỒNG HỒ AMPE 0-250A",
    "MCCB 3P 2,5A 10.5KA", "1/2A 3.5A K5A ,6A /7A 8 A", "C20 C20A D6 B10A BC20", "MCB 3P C 20 TYPE C CURVE D",
    "100-250", "12.5 - 25.0", "MCB 1P+N 20A", "MCB 1P + N", "3P+NX", "²3P ٣P 3P²", "16A\u00a020KA",
    "RCBO\x1c2P", "MCB_3P", "ĐÈN BÁO PHA ĐỎ", "A", "", "12", "MCCB 3P 175A 30KA", "10NO 2NC 1 NO",
]
# Mẫu bài học giai_ma (re.I) trên mã gốc.
BAI = [r"^NXM-?(\d+)", r"^NXBLE", r"^NXB-?\d", r"^NXC-?\d", r"^SHT", r"^SHT-?M1\b", r"^SHT-?M7\b",
       r"^(?:NXB|NB1)-?(\d+)\s*(\d+)A", r"(\d+)\s*[Aa]\b", r"^ABC(?=\d)", r"^[A-Z]{2,4}\d", r"^(?P<k>\d+)"]
CHU_BAI = ["NXM-250S/3300 160A", "nxm125", "NXBLE-32 1P+N C25", "NXB-63 1P C20", "NXC-25", "SHT-M3", "sht-m1",
           "SHT-M10", "NB1-63 20A", "ABC12", "abcd", "AB1", "1234", "ZZ12", ""]

KHO = [
    # chữ hoa/thường đặc biệt của sre
    (r"i", re.I, ["I", "İ", "ı", "i"]), (r"ı", re.I, ["I", "i", "ı"]), (r"s", re.I, ["S", "ſ"]), (r"k", re.I, ["K", "\u212a"]),
    (r"ß", re.I, ["ẞ", "SS"]), (r"µ", re.I, ["μ", "Μ"]), (r"[a-z]+", re.I, ["ABCſK", "İ"]), (r"[^a-z]", re.I, ["A", "1"]),
    (r"[İ]", re.I, ["i", "İ"]), (r"[\u0100-\u017f]+", re.I, ["Ā ā ſ s"]), (r"Ǆ", re.I, ["ǅ", "ǆ"]),
    (r"(a)\1", re.I, ["aA"]), (r"(?i:ab)c", 0, ["ABc", "ABC"]), (r"(?i)x(?-i:y)", 0, ["XY", "Xy"]),
    # neo, ranh giới
    (r"$", 0, ["ab\n", "ab", "a\nb\n"]), (r"a$", 0, ["a\n", "a\n\n"]), (r"^b", re.M, ["a\nb"]), (r"a$", re.M, ["a\nb"]),
    (r"\b", 0, ["", "a", " "]), (r"\B", 0, ["", "a", "ab", " "]), (r"\Z", 0, ["a\n"]), (r"\Aa", 0, ["ba"]),
    (r".+", 0, ["a\nb"]), (r".+", re.S, ["a\nb"]), (r"\w+", re.A, ["é1_x"]), (r"\d+", 0, ["٣٤5"]),
    (r"\d+", re.A, ["٣٤5"]), (r"\s+", 0, ["a\u00a0\x1c\u2028b"]), (r"\s+", re.A, ["a\u00a0\x1c b"]),
    (r"\bx", 0, ["²x", "_x", " x"]),
    # lặp, rỗng, nhóm
    (r"(a?)*", 0, ["aa", ""]), (r"(a|)*b", 0, ["aab"]), (r"(?:(a)|b)*", 0, ["ab", "ba"]), (r"(a*)+", 0, ["b"]),
    (r"(a*)*", 0, ["aaa"]), (r"(a|ab)(c|bcd)(d*)", 0, ["abcd"]), (r"(a+?)(a*)", 0, ["aaa"]), (r"a{2,3}?", 0, ["aaaa"]),
    (r"a*+a", 0, ["aaa"]), (r"(?>a+)a", 0, ["aaa"]), (r"(?>a|ab)c", 0, ["abc"]), (r"(a){2}", 0, ["aa"]),
    (r"(a)|(b)", 0, ["b"]), (r"(?:x(a)|y)+", 0, ["xay"]), (r"((a)|b)+", 0, ["ab"]), (r"(a)(?(1)b|c)", 0, ["ab", "c"]),
    (r"(a)?(?(1)b|c)", 0, ["c", "ab", "b"]), (r"(?P<n>a)(?P=n)", 0, ["aa", "ab"]), (r"(?<=a)b", 0, ["ab", "cb"]),
    (r"(?<!a)b", 0, ["ab", "cb"]), (r"(?<=(a))b", 0, ["ab"]), (r"(?=(a))a", 0, ["a"]), (r"(?!a)\w", 0, ["ab"]),
    (r"a(?=b)|ac", 0, ["ac", "ab"]), (r"x*", 0, ["", "y"]), (r"(?:)", 0, ["a"]), (r"a|b|", 0, ["c"]),
    (r"(?:a|b)*?c", 0, ["ababc"]), (r"(\w+)\s+\1", re.I, ["Hello HELLO"]), (r"[\d-]+", 0, ["12-3"]),
    (r"[\b]", 0, ["\b"]), (r"\x41\u0042\101", 0, ["ABA"]), (r"(?x) a  b # c", 0, ["ab"]), (r"a{,2}", 0, ["aaa"]),
    (r"x{2", 0, ["x{2"]), (r"(?s:.)\n", 0, ["\n\n"]), (r"(?a:\w)+", 0, ["éa"]), (r"[\W]", re.I, ["É"]),
]

KIEU = ("search", "match", "fullmatch")


def kq(rx, chu, kieu):
    m = getattr(rx, kieu)(chu)
    return None if m is None else [list(m.span(i)) if m.group(i) is not None else None
                                   for i in range(rx.groups + 1)]


def main():
    ds = []
    for mau, chu in itertools.product(TACH, CHU_TACH):
        ds.append((mau, 0, chu, "search"))
    for mau, chu in itertools.product(BAI, CHU_BAI):
        ds.append((mau, re.I, chu, "search"))
    for mau, co, cac in KHO:
        for chu, kieu in itertools.product(cac, KIEU):
            ds.append((mau, int(co), chu, kieu))
    ra = [{"mau": m, "co": int(c), "chu": t, "kieu": k, "kq": kq(re.compile(m, c), t, k)} for m, c, t, k in ds]
    RA.write_text(json.dumps(ra, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
    print(len(ra), "ca;", sum(1 for x in ra if x["kq"] is not None), "khớp")


if __name__ == "__main__":
    main()
