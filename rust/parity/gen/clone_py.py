"""Clone bằng bản Python — một vế của so khớp clone (test clone_khop_python_tren_master_mau, S1b).

    python3 rust/parity/gen/clone_py.py <file.xlsx> <productplanner.db> [--force]
        mở/tạo DB bằng app.db.open_db rồi clone.run(conn, xlsx, trigger="scheduled") —
        như lệnh `ProductPlanner clone` (clone_daily); in dòng sync_runs dạng JSON.

    python3 rust/parity/gen/clone_py.py --sua <file.xlsx>
        sửa file tại chỗ bằng openpyxl cho lần clone thứ hai: đổi FOB (VALUE), mô tả
        (không log), tồn kho (stock_changes), tham số dòng 2 (PARAM), bỏ một dòng
        (MODEL_REMOVED), thêm một dòng (MODEL_ADDED), đổi KD giữ hàng.

Chạy từ gốc repo.
"""
import json
import pathlib
import sys

GOC = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(GOC))


def sua(path):
    import openpyxl
    wb = openpyxl.load_workbook(path)
    ws = wb["Master_Data"]
    tieu_de = {c.value: c.column for c in ws[3] if c.value is not None}
    fob, mo_ta, mb, model = (tieu_de["FOB"], tieu_de["Mô tả"], tieu_de["Miền Bắc"], tieu_de["Model"])
    for r in (4, 6, 9):
        v = ws.cell(row=r, column=fob).value
        ws.cell(row=r, column=fob, value=(v or 0) + 1.25)
    ws.cell(row=5, column=mo_ta, value="Mô tả đã sửa  ")
    ws.cell(row=7, column=mb, value=12345)
    ws.cell(row=8, column=mb, value=None)
    ws.cell(row=2, column=23, value=27100)
    ws.delete_rows(10)
    moi = ws.max_row + 1
    for c in range(1, ws.max_column + 1):
        ws.cell(row=moi, column=c, value=ws.cell(row=4, column=c).value)
    ws.cell(row=moi, column=model, value="MOI-THEM 2P 63A")
    st = wb["Stockuptodate"]
    st.cell(row=2, column=4, value=(st.cell(row=2, column=4).value or 0) + 7)
    wb.save(path)


def main(argv):
    if argv[:1] == ["--sua"]:
        sua(argv[1])
        return 0
    from app import clone, db
    xlsx, db_path = argv[0], argv[1]
    pathlib.Path(db_path).parent.mkdir(parents=True, exist_ok=True)
    conn = db.open_db(db_path)
    try:
        r = clone.run(conn, xlsx, trigger="scheduled", force="--force" in argv[2:])
    finally:
        conn.close()
    print(json.dumps(r, ensure_ascii=False))
    return 0 if r["status"] in ("OK", "SKIPPED") else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
