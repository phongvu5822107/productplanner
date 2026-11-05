"""Dump mọi ô của một file .xlsx đúng như openpyxl đọc (read_only, values_only).

  python3 rust/parity/gen/dump_excel.py <file.xlsx> <out.json> [--chi-gia-tri]

Ghi {"sheetnames": [...], "data_only": {sheet: [[ô…]…]}, "formulas": {…}} — mỗi ô
{"t": kiểu Python, "s": str(giá trị) | null}. "data_only" = load_workbook(
read_only=True, data_only=True) (cách clone đọc Master); "formulas" = data_only=False.
"""
import datetime
import json
import sys

import openpyxl


def o(v):
    if v is None:
        return {"t": "none", "s": None}
    for kieu, ten in ((bool, "bool"), (int, "int"), (float, "float"), (str, "str"),
                      (datetime.datetime, "datetime"), (datetime.date, "date"),
                      (datetime.time, "time"), (datetime.timedelta, "timedelta")):
        if isinstance(v, kieu):
            return {"t": ten, "s": str(v)}
    # ArrayFormula / DataTableFormula (chỉ khi data_only=False): ghi chữ công thức.
    return {"t": "str", "s": str(getattr(v, "text", v))}


def dump(path, data_only):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=data_only)
    try:
        ra = {}
        for ten in wb.sheetnames:
            ws = wb[ten]
            if not hasattr(ws, "iter_rows"):
                continue
            ra[ten] = [[o(v) for v in hang] for hang in ws.iter_rows(values_only=True)]
        return wb.sheetnames, ra
    finally:
        wb.close()


def main():
    src, dst = sys.argv[1], sys.argv[2]
    ten, du_lieu = dump(src, True)
    ra = {"sheetnames": ten, "data_only": du_lieu}
    if "--chi-gia-tri" not in sys.argv[3:]:        # --chi-gia-tri: chỉ lượt clone dùng
        ra["formulas"] = dump(src, False)[1]
    with open(dst, "w", encoding="utf-8") as f:
        json.dump(ra, f, ensure_ascii=False, indent=0)
        f.write("\n")


if __name__ == "__main__":
    main()
