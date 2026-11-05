"""Golden cho rust/app/src/columns.rs: hằng số, CORE, và kết quả map_headers / coerce /
norm_header / header_rank / header_year / chữ cột của app/columns.py trên nhiều đầu vào.

Ô ghi dạng {"t": kiểu Python, "v": giá trị}; số thực kèm "bits" (u64) để giữ từng bit.

Chạy từ gốc repo:  python3 rust/parity/gen/tao_golden_columns.py
"""
import datetime
import json
import pathlib
import random
import struct
import sys

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))
from app import columns as C  # noqa: E402

RA = GOC / "rust" / "app" / "tests" / "fixtures" / "columns_golden.json"


def bits(x):
    return str(struct.unpack("<Q", struct.pack("<d", x))[0])


def o(v):
    """Giá trị ô Python → JSON có kiểu."""
    if v is None:
        return {"t": "none"}
    if isinstance(v, bool):
        return {"t": "bool", "v": v}
    if isinstance(v, int):
        return {"t": "int", "v": v}
    if isinstance(v, float):
        return {"t": "float", "bits": bits(v)}
    if isinstance(v, datetime.datetime):
        return {"t": "datetime", "v": v.isoformat()}
    if isinstance(v, datetime.date):
        return {"t": "date", "v": v.isoformat()}
    return {"t": "str", "v": v}


def ket_qua(v):
    if v is None:
        return {"t": "none"}
    if isinstance(v, float):
        return {"t": "float", "bits": bits(v), "s": str(v)}
    if isinstance(v, int):
        return {"t": "int", "s": str(v)}
    return {"t": "str", "s": v}


def coerce_an_toan(v, kind):
    try:
        return ket_qua(C.coerce(v, kind))
    except Exception as exc:                                       # noqa: BLE001
        return {"loi": f"{type(exc).__name__}: {exc}"}


def bien_the(rnd, t):
    """Viết khác đi một tiêu đề mà norm_header vẫn coi là một."""
    k = rnd.randint(0, 5)
    if k == 0:
        return t.upper()
    if k == 1:
        return "  " + t.replace(" ", "\n", 1) + " "
    if k == 2:
        return t.replace(" ", "  ")
    if k == 3:
        return " " + t + "\t"
    return t


RAC = ["Cột lạ", "Ghi chú riêng", "Mã ERP", "Người phụ trách", "SO 2025", "SO 2026 (Updating)",
       "so 2030", "SO 20261", "SO 2026x", "SO ２０２６", "SO ٢٠٢٦ (x)", "SO", "Tổng", "Tổng tồn kho",
       "Hình ảnh", "Quy cách đóng gói (pcs)", "TBP", "% TBP", 2026, 1.5, True, "  ", "#REF!",
       "Lợi nhuận", "Đại lý", "Tủ Bảng", "Model", "Hãng"]
PERM = ["TBP", "BUH", "GDKD", "TGD", "% TBP", "% BUH", "% GDKD", "% TGD"]
TIEU_DE_KHOI = ["Lợi nhuận phân quyền theo kênh Tủ Bảng", "Lợi nhuận phân quyền theo kênh Đại Lý",
                "Các kênh phân phối", "Dữ liệu tồn kho", "LỢI NHUẬN TỦ BẢNG", "kênh đại lý"]


def hang_day_du():
    """Hàng tiêu đề kiểu file thật: mọi cột lõi theo thứ tự, hai khối phân quyền."""
    row = [c.label for c in C.CORE if not c.by_position]
    panel = len(row) + 1
    row += PERM
    dealer = len(row) + 1
    row += PERM
    return row, panel, dealer


def ca_map(rnd):
    ra = []
    goc, panel, dealer = hang_day_du()
    # Các ca cố định.
    ra.append((list(goc), None))
    tieu = [None] * len(goc)
    tieu[panel + 2] = TIEU_DE_KHOI[0]
    tieu[dealer + 1] = TIEU_DE_KHOI[1]
    ra.append((list(goc), tieu))
    dao = [None] * len(goc)
    dao[panel] = TIEU_DE_KHOI[1]
    dao[dealer] = TIEU_DE_KHOI[0]
    ra.append((list(goc), dao))
    ra.append(([], None))
    ra.append(([None, "  ", None], [None]))
    ra.append((["Hãng", "Model", "Hãng", "Model", "Model"], None))
    ra.append((["Tổng", "Tổng tồn kho", "Tổng"], None))
    ra.append((["SO 2025", "SO 2026 (Updating)", "SO 2026", "SO 2024"], None))
    ra.append((["Ghi chú riêng", "Ghi chú riêng", "ghi  chú riêng", "Ghi chú riêng"], None))
    # Ngẫu nhiên: bỏ, lặp, chèn rác, viết khác, xáo đoạn, thêm/bớt khối.
    for _ in range(160):
        row = [bien_the(rnd, t) if isinstance(t, str) and rnd.random() < 0.15 else t for t in goc]
        for _ in range(rnd.randint(0, 6)):
            k = rnd.randint(0, 5)
            if k == 0 and row:
                del row[rnd.randrange(len(row))]
            elif k == 1 and row:
                row.insert(rnd.randrange(len(row) + 1), rnd.choice(goc))
            elif k == 2:
                row.insert(rnd.randrange(len(row) + 1), rnd.choice(RAC))
            elif k == 3:
                row.insert(rnd.randrange(len(row) + 1), None)
            elif k == 4 and len(row) > 10:
                a = rnd.randrange(len(row) - 5)
                b = rnd.randrange(len(row) - 5)
                row[a:a + 5], row[b:b + 5] = row[b:b + 5], row[a:a + 5]
            elif k == 5:
                row += PERM
        if rnd.random() < 0.2:
            row = row[:rnd.randrange(len(row) + 1)]
        tieu = None
        if rnd.random() < 0.7:
            tieu = [None] * rnd.randint(0, len(row) + 3)
            for _ in range(rnd.randint(0, 3)):
                if tieu:
                    tieu[rnd.randrange(len(tieu))] = rnd.choice(TIEU_DE_KHOI + [5, None])
        ra.append((row, tieu))
    return ra


def kq_map(row, tieu):
    hm = C.map_headers(row, tieu)
    return {
        "resolved": [[k, v] for k, v in hm.resolved.items()],
        "extra": [[i, t] for i, t in hm.extra],
        "missing": hm.missing,
        "duplicates": [[i, t] for i, t in hm.duplicates],
        "headers": [[i, t] for i, t in hm.headers.items()],
        "blocking": hm.blocking,
        "summary": hm.summary(),
        "blocks": C.find_permission_blocks(row, tieu),
    }


GIA_TRI_COERCE = [None, "", "  ", "abc", " 12 ", "1,5", "1 234,5", "#N/A", "#REF!", "  #DIV/0!", "1e3",
                  "inf", "-inf", "nan", "Infinity", "1_000", "١٢٣", "１２３", "12.7", "-12.7", "0.0", "-0",
                  "1 000", " 15 ", "1.5e400", "9" * 25, "1,234,567.89", "12abc", "(12)",
                  "TỒN CHẾT", "\n x \n", True, False, 0, 1, -7, 2 ** 40, 0.0, -0.0, 1.5, -1.5, 2.999999,
                  1e300, 26500.0, 476000.00000000006, float("inf"), float("-inf"),
                  datetime.datetime(2026, 1, 2, 3, 4, 5), datetime.date(2026, 11, 5)]


def main():
    rnd = random.Random(2026)
    g = {
        "core": [[c.key, c.label, c.kind, c.block, c.slot, list(c.aliases),
                  c.pattern.pattern if c.pattern else None] for c in C.CORE],
        "groups": [[t, ks] for t, ks in C.GROUPS],
        "full_labels": [[k, C.FULL_LABELS[k]] for k in C.CORE_KEYS],
        "presets": C.PRESETS,
        "required": C.REQUIRED_KEYS,
        "tracked": C.TRACKED_KEYS,
        "stock": C.STOCK_KEYS,
        "numeric_kinds": sorted(C.NUMERIC_KINDS),
        "search": C.SEARCH_KEYS,
        "default_table": C.DEFAULT_TABLE_KEYS,
        "pinned_table": C.PINNED_TABLE_KEYS,
        "perm_slots": C.PERM_SLOTS,
        "map_headers": [{"header": [o(v) for v in row], "title": None if t is None else [o(v) for v in t],
                         "ket_qua": kq_map(row, t)} for row, t in ca_map(rnd)],
        "coerce": [[o(v), kind, coerce_an_toan(v, kind)] for v in GIA_TRI_COERCE
                   for kind in ("text", "num", "int")],
        "norm_header": [[o(v), C.norm_header(v)] for v in GIA_TRI_COERCE + RAC + TIEU_DE_KHOI],
        "header_rank": [[c.key, t, C.header_rank(c, t)] for c in C.CORE
                        for t in [c.label, c.label.upper(), *c.aliases, "SO 2026 (Updating)", "so 2030",
                                  "SO 20261", "SO T1", "Tổng", "Model", "x"]],
        "header_year": [[t, C.header_year(t)] for t in ["SO 2026 (Updating)", "SO 2025", "SO", "12345",
                                                        "SO ٢٠٢٦", "SO ２０２６ x", "20 26", "Năm 1999/2000"]],
        "col_letter": [[s, C.col_letter_to_index(s)] for s in ["A", "Z", "AA", "AP", "az", "XFD", "", "ß"]],
        "col_index": [[i, C.col_index_to_letter(i)] for i in [0, -3, 1, 26, 27, 42, 52, 53, 702, 703, 16384]],
    }
    RA.write_text(json.dumps(g, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"ghi {RA.relative_to(GOC)}: {len(g['map_headers'])} hàng tiêu đề, {len(g['coerce'])} coerce",
          file=sys.stderr)


if __name__ == "__main__":
    main()
