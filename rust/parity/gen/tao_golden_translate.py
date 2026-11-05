"""Golden cho excel::translate: openpyxl Translator trên công thức của hai mẫu phiếu
(ô + định dạng có điều kiện) và 40+ công thức tự dựng, × 6 cặp origin/dest.

  python3 rust/parity/gen/tao_golden_translate.py   (từ gốc repo)
"""
import json
import pathlib
import sys

import openpyxl
from openpyxl.formula.tokenizer import Tokenizer
from openpyxl.formula.translate import Translator

GOC = pathlib.Path(__file__).resolve().parents[3]
RA = GOC / "rust" / "app" / "tests" / "fixtures" / "translate_golden.json"

TU_DUNG = [
    "=$A$1", "=A$1", "=$A1", "=A1:B9", "=SUM(A:A)", "=SUM(1:1)", "=Sheet2!B3", "='Tên có dấu'!C4",
    "=SUM(OFFSET(A1,1,0))", '="A1"&B2', "=A1+B2*C3-D4/E5^F6", "=-A1", "=+A1", "=A1%", "=1E+5+A1",
    "=1.5e-3*B2", "=IF(A1>=0,\"dương\",\"âm\")", "=A1<>B1", "=A1  +  B1", "=A1\n+B1",
    "={1,2;3,4}", "=SUM(A1,B2)", "=MyName*2", "=Sheet1!MyName", "=#REF!+A1", "=Sheet1!#REF!",
    "=Table1[Col]", "=Table1[[#Headers],[Col]]", "=SUM($A$1:A1)", "=AD9=\"ĐẶT\"",
    '=OR(AD74="CHƯA CÓ BÁN",AD74="CHƯA ĐỦ DỮ LIỆU")', "=ROUNDUP(SUM(H9:J9),0)", "=TRUE", "=FALSE+A1",
    "=XFD1", "=ZZZ1+A1", "=A1048576", "=[1]Bán!A1", "='a''b'!A1", "=(A1)", "chữ thường",
    "", "=", "=A1:A1:B2", "=$1:$2", "=A:$B", "=SUM(A1 B2)", "=1_0+A1", "=inf+A1",
]
CAP = [("A1", "A2"), ("A1", "A1"), ("B5", "B2"), ("A1", "C1"), ("C3", "A3"), ("L9", "L128")]


def cong_thuc_mau():
    ds = []
    for f in sorted((GOC / "app" / "dat_hang" / "mau").glob("*.xlsx")):
        ws = openpyxl.load_workbook(f).worksheets[0]
        for row in ws.iter_rows():
            for o in row:
                if isinstance(o.value, str) and o.value.startswith("="):
                    ds.append(o.value)
        for cf in ws.conditional_formatting:
            for r in cf.rules:
                ds += ["=" + x for x in (r.formula or [])]
    return sorted(set(ds))


def main():
    ds = cong_thuc_mau() + TU_DUNG
    ra = []
    for f in ds:
        for o, d in CAP:
            try:
                kq = {"ra": Translator(f, origin=o).translate_formula(d)}
            except Exception as e:  # noqa: BLE001 — ghi lại lỗi để bản Rust cũng phải lỗi
                kq = {"loi": f"{type(e).__name__}: {e}"}
            ra.append({"f": f, "origin": o, "dest": d, **kq})
        try:
            ra.append({"f": f, "tokens": [[t.value, t.type, t.subtype] for t in Tokenizer(f).items]})
        except Exception as e:  # noqa: BLE001
            ra.append({"f": f, "tokens_loi": f"{type(e).__name__}: {e}"})
    RA.write_text(json.dumps(ra, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
    print(f"ghi {RA.relative_to(GOC)}: {len(ds)} công thức", file=sys.stderr)


if __name__ == "__main__":
    main()
