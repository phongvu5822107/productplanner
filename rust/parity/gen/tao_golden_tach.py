"""Golden cho `dat_hang::tinh::tach_dong` (test tach_dong_nbsp_crlf_nfd): 30 đoạn dán khó.

    python3 rust/parity/gen/tao_golden_tach.py > rust/app/tests/fixtures/tach_golden.json

Mỗi ca: {"text", "dong": [{"stt", "ma", "sl"}], "loi": [...]} theo app.dat_hang.tinh.tach_dong.
Chạy từ gốc repo.
"""
import json
import pathlib
import sys
import unicodedata

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]))

from app.dat_hang.tinh import tach_dong  # noqa: E402

NBSP, NFD = " ", (lambda s: unicodedata.normalize("NFD", s))
CA = [
    "TGB1N-63 2P C63\t1475\nTGR1-18 12-18A 20\nX\t1,478\n\n",
    "A 1.478\nB 1,5\nC 12.5\nD 1.234.567\nE 1,234,567",
    "Y 0\nchỉ chữ\nSZB0-10\nZ\t5",
    "\t20\nA\t\n\t\nB\t5",
    f"A{NBSP}20\nB{NBSP}{NBSP}3\nC\t{NBSP}7{NBSP}",
    "A 20\r\nB 3\r\n\r\nC\t4\r\n",
    "A\t20\t\nB\t3\t\t\nC\t\t9\t",
    NFD("Bộ điều khiển ĐK-01 5\nCầu dao tự động 3P 63A\t2"),
    "A 10 cái\nB\t10 cái\nC\t7 bộ",
    "A\t1,478\t\nB\t1.478,5\nC\t1,47",
    "MCCB 3P 100A  25kA    15\n  MCB 1P 6A 3  \n",
    "A 2\nB　3\nC\x1c4",
    "A\t-5\nB -5\nC\t+5\nD 5-",
    "A 0,5\nB 0.0\nC\t0,0\nD 00012",
    "A\t١٢\nB ٣\nC\t١,٢٣٤",
    "A\tsl\t3\nB\t3\tghi chú\nC\tx\ty",
    "TGM1N-1250M/3300 1000A(small volumn)\t10\nTGM1N-1250M/3300 1000A (Small volumn)\t2",
    "A B 3\nC\x0b4\nD\x0c5",
    "x" * 80 + " abc\n" + "y" * 70,
    "\t\t\t\n   \n\t \t\nA\t1",
    "A\tB\tC\nD\t\t\nE\t \t2",
    "A 2\nA 3\na 4\n A  5 ",
    "TGB1N-63 2P C63 1475\nTGB1N-63 2P C63\t1475",
    "1 2\n3\t4\n5",
    "A\t1e3\nB 1e3\nC\tinf\nD nan",
    "A\t,5\nB .5\nC\t5.\nD 5,",
    "Ổ cắm\t3\nỔ CẮM 2\n" + NFD("ổ cắm") + "\t1",
    "A \t3\n B\t4",
    "",
    "A\tB 5\nC D\t6 cái\nE\t7\tF",
]
assert len(CA) == 30
ra = []
for text in CA:
    dong, loi = tach_dong(text)
    ra.append({"text": text, "dong": dong, "loi": loi})
json.dump(ra, sys.stdout, ensure_ascii=False, indent=1)
print()
