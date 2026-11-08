"""Golden cho bom::doc của bản Rust (Task 21): app.bom.doc chạy trên file / chữ / JSON dựng sẵn.

  python3 rust/parity/gen/tao_golden_doc_bom.py   (từ gốc repo)

Ghi rust/app/tests/fixtures/bom_doc/: các file vào (xlsx, csv) + golden.json
  {"bang": [{"file", "kq"}], "chu": [{"vao", "kq"}], "json": [{"vao", "kq"}], "loai": [{"vao", "kq"}]}
"kq" = danh sách dòng (asdict, giữ int/float của sl) hoặc "<Kiểu>: <câu>" khi ném lỗi.
"""
import csv
import dataclasses
import datetime
import json
import pathlib
import shutil
import sys

import openpyxl

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))

from app.bom import doc  # noqa: E402

FX = GOC / "rust" / "app" / "tests" / "fixtures" / "bom_doc"


def kq(f, *a):
    try:
        return [dataclasses.asdict(d) for d in f(*a)]
    except Exception as e:  # noqa: BLE001
        return f"{type(e).__name__}: {e}"


def xlsx(ten, rows, gop=(), them=None):
    wb = openpyxl.Workbook()
    ws = wb.active
    for r in rows:
        ws.append(r)
    for g in gop:
        ws.merge_cells(g)
    if them:
        them(wb)
    wb.save(FX / ten)
    return ten


def csv_viet(ten, rows, **kw):
    with open(FX / ten, "w", encoding=kw.pop("encoding", "utf-8"), newline="") as f:
        csv.writer(f, **kw).writerows(rows)
    return ten


def tho(ten, b):
    (FX / ten).write_bytes(b)
    return ten


def files():
    ds = []
    ds.append(xlsx("khong_tieu_de.xlsx", [["Biến dòng hạ thế 500/5A", None, None, None, None, None, None],
                                           ["MCCB 3P 250A 50kA"], ["Đèn báo pha"]], gop=["G1:G3"]))
    ds.append(xlsx("tieu_de_dong_3.xlsx", [["CÔNG TY ABC"], ["BẢNG BÁO GIÁ"],
                                           ["STT", "Mô tả", "Model", "Hãng", "ĐVT", "Số lượng"],
                                           [1, "Contactor 3P 25A", "NXC-25", "Chint", "Cái", 96],
                                           [2, "MCB 1P 20A 6kA", "NXB-63 1P C20", "Chint", "Cái", "1,478"],
                                           [3, "Shunt trip", "SHT-M6", None, "Bộ", "10 cái"],
                                           [4, "Đèn báo", None, None, None, 0],
                                           [5, "Tủ điện", None, None, None, -3],
                                           [6, "Cầu chì", "RT18", "Chint", "Cái", 2.5]]))
    ds.append(xlsx("tieu_de_dong_12.xlsx", [[f"Dòng giới thiệu {i}"] for i in range(11)]
                   + [["Stt", "Tên vật tư", "Ký hiệu", "Xuất xứ", "Đơn vị", "Q'ty"],
                      ["1", "MCCB 3P 100A 25kA", "NXM-125S/3300 100A", "Chint", "cái", 4],
                      ["", "TỦ ĐIỆN MSB", None, None, None, None],
                      ["2", "RCBO 1P+N 25A 30mA", "NXBLE-32 1P+N C25", "Chint", "cái", "3"]]))
    ds.append(xlsx("tieu_de_dong_16.xlsx", [[f"Ghi chú {i}", None] for i in range(15)]
                   + [["TÊN", "SL"], ["MCB 1P 20A", 3], ["RCCB 2P 40A", 1]]))
    ds.append(xlsx("dong_nhom.xlsx", [["TÊN", "MÃ", "SL"], ["MCCB 3P 100A 25kA", "", 2], ["TỦ ĐIỆN MSB", None, None],
                                      ["MCB 1P 20A 6kA", "", 5], ["II. TỦ PHÂN PHỐI", None, None],
                                      ["PHẦN TỦ BÙ", None, None], ["Đèn báo pha", None, None],
                                      ["Chống sét van hạ thế", None, None], ["A) Thiết bị", None, None],
                                      ["IV. Hạng mục", None, None], ["Tủ điện DB-1", None, None],
                                      ["HẠNG MỤC CHUNG", None, None], ["Hàng mục", "X1", None],
                                      ["TỦ 1", None, None], ["ΑΒΓ", None, None], ["中文", None, None],
                                      ["Ǆ hoa đầu", None, None], ["   ", None, None], [None, "M", 3]]))
    ds.append(xlsx("kieu_o.xlsx", [["Tên hàng", "Mã hàng", "Số lượng", "ĐVT"],
                                   ["Contactor", 12345, datetime.datetime(2026, 1, 5, 8, 30), "Cái"],
                                   [datetime.date(2026, 2, 3), "X", True, None],
                                   [3.5, "Y", 7, 1],
                                   ["  nhiều   khoảng\ttrắng  ", " M  1 ", "  12  ", " cái "],
                                   ["Công thức", "=A1", "=1+1", None],
                                   ["Ngày giờ", None, datetime.time(10, 5), None]]))
    ds.append(xlsx("trung_cot.xlsx", [["TÊN", "TÊN THIẾT BỊ", "MODEL", "MÃ", "BRAND", "XUẤT XỨ", "UNIT", "ĐƠN VỊ",
                                       "SL", "SỐ LƯỢNG"],
                                      ["A1", "B1", "C1", "D1", "E1", "F1", "G1", "H1", 1, 2]]))
    ds.append(xlsx("mot_cot_tieu_de.xlsx", [["TÊN"], ["MCB 1P 20A"], ["RCCB"]]))
    ds.append(xlsx("dem_cot.xlsx", [[1, "a", "b"], [2, "c", "1.5"], [3, None, "d"], ["4", "e", " "]]))
    ds.append(xlsx("rong.xlsx", []))
    ds.append(xlsx("hai_sheet.xlsx", [["TÊN", "SL"], ["Sheet đầu", 1]],
                   them=lambda wb: wb.create_sheet("Sau").append(["TÊN", "SL"])))
    # CSV
    ds.append(csv_viet("co_bom.csv", [["TÊN VÀ QUY CÁCH", "MÃ HÀNG", "XUẤT XỨ", "ĐƠN VỊ", "SL"],
                                      ["MCB 1P 20A 6kA", "NXB-63 1P C20 6kA", "Chint", "Cái", "1,478"],
                                      ["Shunt trip", "SHT-M6", "Chint", "Cái", "10 cái"]], encoding="utf-8-sig"))
    ds.append(csv_viet("khong_bom.csv", [["Tên", "Mã", "SL"], ["MCB, 1P \"20A\"", "X\nY", "2"], ["", "", ""],
                                         ["RCBO", "", ""]]))
    ds.append(csv_viet("cham_phay.csv", [["TÊN", "MÃ", "SL"], ["MCB 1P 20A", "NXB-63", "3"]], delimiter=";"))
    ds.append(tho("crlf_cr.csv", "TÊN,SL\r\nMCB 1P,2\rRCBO,3\n\nMCCB,\"4\"\r\n\"Đa\r\ndòng\",5".encode()))
    ds.append(tho("ngoac_hong.csv", b'TEN,SL\n"MCB 1P" x,2\nRCBO,"3\n'))
    ds.append(tho("ngoac_giua.csv", 'TÊN,SL\nMC"B,2\n"a""b",3\n"c"",4\n'.encode()))
    ds.append(tho("ansi.csv", "TÊN,SL\nCâu dao,2\n".encode("cp1252")))
    ds.append(tho("cat_cuoi.csv", "TÊN,SL\nMCB,2\nỐ".encode()[:-2]))
    ds.append(tho("bom_rieng.csv", b"\xef\xbb"))
    ds.append(tho("bom_hong.csv", b"\xef\xbb\xbfTEN,SL\n\xff,1\n"))
    ds.append(tho("hong_sau_8192.csv", b"TEN,SL\n" + b"a,1\n" * 2300 + b"\xe1\x41,2\n"))
    ds.append(tho("tach_khuc.csv", b"TEN,SL\n" + b"x" * (8192 - 8) + "Ố,1\n".encode() + b"b,\xff\n"))
    ds.append(tho("byte_nul.csv", b"TEN,SL\nA\x00B,1\n"))
    ds.append(tho("chi_xuong_dong.csv", b"\n\n\r\n"))
    ds.append(tho("rong.csv", b""))
    ds.append(tho("khong_phai_xlsx.xlsx", b"day khong phai zip"))
    ds.append(tho("doan.txt", b"TEN\nMCB\n"))
    return ds


CHU = [
    "MCCB 3P 100A 25kA\t104\nMCB 1P 20A 6kA\n\n",
    "MCCB 3P 160A 35kA\tNXM-250S/3300 160A\tChint\tCái\t159",
    "1\tMCCB 3P 100A 25kA\tcái\t2",
    "MCB 1P 20A 6kA\tCái\t16",
    "STT\tTên thiết bị\tMã hàng\tĐVT\tSố lượng\n1\tMCCB 3P 160A 35kA\tNXM-250S/3300 160A\tcái\t2\n"
    "2\tMCB 1P 20A 6kA\t\tcái\t16",
    # NBSP, CRLF, dòng chỉ khoảng trắng
    "MCB\u00a01P 20A\t\u00a03\u00a0\r\nRCBO 1P+N\r\n\u00a0\r\n  \t  \r\nTỦ ĐIỆN MSB\r\n",
    "1.\tMCB\t2\nIV\tTỦ PHÂN PHỐI\na\tRCBO\tbộ\t3\n1.1\tCB\t0\t5\nA1\tX\t2",
    "Contactor\tNXC-25\tChint\t0\nShunt\t10 cái\tcái\nĐèn\t1 2\nCầu chì\t12abc\nX\t٣\n",
    "Chỉ một cột\nTÊN\tMÃ\nMCB\tNXB\n",
    "TÊN\tSL\nMCB\t2\nRCBO\n",
    "\u2028dòng\u2029khác\x1cnữa\x85cuối\x0bvt\x0cff",
    "STT\tTÊN\n1\tA\n",
    "12345\t2",
    "MCB 1P\tmét\t5\tCÁI\nMCB\tM\t3",
    "", "   ", "\t\t",
]

JSON = [
    [{"ten": "MCB 1P 20A", "ma": "", "hang": "", "dvt": "Cái", "sl": 3},
     {"ten": "Shunt trip", "ma": "SHT-M3", "sl": None}],
    [{"ten": "  A  ", "sl": "1,478"}, {"ten": "", "sl": 2}, {"ten": None}, {"ten": 5, "ma": 7.0, "sl": True},
     {"ten": "TỦ ĐIỆN", "sl": 0}, {"ten": "B", "sl": -1}, {"ten": "C", "sl": 2.5}, {"ten": "D", "sl": "10 cái"},
     {"ten": ["x"], "hang": {"a": 1}}, {"ten": "E", "sl": "abc"}],
    None, [], {"ten": "x"}, ["chuỗi"],
]

LOAI = ["a.XLSX", "a.xlsm", "a.csv", "a.jpg", "a.webp", "a.pdf", "a.doc", "", None, "thư mục/a.PNG", "a.tar.JPEG",
        ".xlsx", "a.", "noext", "a.xlsx ", "C:\\x\\b.csv"]


def main():
    shutil.rmtree(FX, ignore_errors=True)
    FX.mkdir(parents=True)
    g = {"bang": [{"file": f, "kq": kq(doc.doc_bang, FX / f)} for f in files()],
         "chu": [{"vao": t, "kq": kq(doc.doc_chu, t)} for t in CHU],
         "json": [{"vao": j, "kq": kq(doc.tu_json, j)} for j in JSON],
         "loai": []}
    for t in LOAI:
        try:
            r = doc.loai_dau_vao(t)
        except Exception as e:  # noqa: BLE001
            r = f"{type(e).__name__}: {e}"
        g["loai"].append({"vao": t, "kq": r})
    (FX / "golden.json").write_text(json.dumps(g, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    loi = [x["file"] for x in g["bang"] if isinstance(x["kq"], str)]
    print(len(g["bang"]), "file,", len(CHU), "chữ,", len(JSON), "json,", len(LOAI), "tên; file lỗi:", loi)


if __name__ == "__main__":
    main()
