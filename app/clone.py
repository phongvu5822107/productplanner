"""Clone sheet Master Data từ Excel sang SQLite.

Nguyên tắc:

1. File .xlsx CHỈ ĐƯỢC ĐỌC. Mọi lần mở đều read_only=True.
2. Thiếu cột bắt buộc thì dừng hẳn, không ghi một phần.
3. Không bao giờ xoá dòng — SKU rời khỏi Excel chỉ bị tắt cờ is_present.
4. Toàn bộ một lần clone nằm trong một transaction; phần ghi dữ liệu nằm trong
   savepoint, hỏng thì chỉ phần đó quay về, dòng sync_runs vẫn thành FAILED.
5. Log chỉ ghi khoá trong columns.TRACKED_KEYS, sự kiện model, tham số dòng 2.
   Tồn kho (columns.STOCK_KEYS) ghi vào bảng riêng stock_changes, một dòng đủ
   ba cặp. Cột khác chỉ được cập nhật.
"""
import hashlib
import json
import shutil
import tempfile
from datetime import datetime
from pathlib import Path

from . import columns as C
from . import db as D

CHUNK = 1 << 20
NUM_PRECISION = 6   # làm tròn trước khi so, tránh nhiễu dấu phẩy động của Excel
coerce = C.coerce   # import từ columns.py để tránh vòng lặp import (clone import db)


def now():
    return datetime.now().isoformat(timespec="seconds")


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while True:
            block = f.read(CHUNK)
            if not block:
                break
            h.update(block)
    return h.hexdigest()


# ---------------------------------------------------------------------------
# Ép kiểu và so sánh
# ---------------------------------------------------------------------------

def to_text(value, kind):
    """Chuỗi dùng để so sánh và lưu vào change log."""
    if value is None:
        return None
    if kind in C.NUMERIC_KINDS:
        rounded = round(float(value), NUM_PRECISION)
        return str(int(rounded)) if kind == "int" else str(rounded)
    return str(value)


def row_hash(values):
    joined = "\x1f".join("" if v is None else v for v in values)
    return hashlib.sha1(joined.encode("utf-8")).hexdigest()


# ---------------------------------------------------------------------------
# Đọc Excel
# ---------------------------------------------------------------------------

class ExcelUnavailable(RuntimeError):
    pass


def _open_readonly(path):
    try:
        import openpyxl
    except ImportError:
        raise ExcelUnavailable(
            "Thiếu thư viện openpyxl. Cài bằng lệnh:  pip install openpyxl")

    # Excel khoá file khi đang mở. Copy ra chỗ tạm rồi đọc bản copy.
    try:
        return openpyxl.load_workbook(str(path), read_only=True, data_only=True), None
    except (PermissionError, OSError):
        tmp = Path(tempfile.mkdtemp()) / Path(path).name
        shutil.copy2(str(path), str(tmp))
        return openpyxl.load_workbook(str(tmp), read_only=True, data_only=True), tmp


def read_sheet(path):
    """Đọc Master Data. Trả về (header_map, danh sách dòng, tham số dòng 2).

    Không bao giờ ghi vào file nguồn.
    """
    return read_workbook(path)[:3]


#: Sheet tồn kho ERP xuất, cùng file Master. Chỉ đọc cột "Số lượng đã giữ".
STOCK_SHEET = "Stockuptodate"


def _doc_giu(wb):
    """{model_norm: tổng "Số lượng đã giữ" mọi kho}, hoặc None khi thiếu sheet/cột.

    Nhận cột theo TIÊU ĐỀ dòng 1, không theo vị trí. Gom theo "Model chuẩn"
    (công thức Alias_map của Excel), thiếu cột đó thì theo "Model".
    """
    if STOCK_SHEET not in wb.sheetnames:
        return None
    rows = wb[STOCK_SHEET].iter_rows(values_only=True)
    try:
        hdr = [C.norm_header(v) for v in next(rows)]
    except StopIteration:
        return None
    i_giu = hdr.index("số lượng đã giữ") if "số lượng đã giữ" in hdr else None
    i_ma = (hdr.index("model chuẩn") if "model chuẩn" in hdr
            else hdr.index("model") if "model" in hdr else None)
    if i_giu is None or i_ma is None:
        return None
    giu = {}
    for r in rows:
        ma = r[i_ma] if i_ma < len(r) else None
        if ma is None or not str(ma).strip():
            continue
        n = coerce(r[i_giu] if i_giu < len(r) else None, "num") or 0
        k = D.normalize_model(ma)
        giu[k] = giu.get(k, 0) + n
    return giu


def read_workbook(path):
    """read_sheet + KD giữ hàng: (header_map, dòng, tham số, giu | None).

    Một lần mở file cho cả hai sheet — file Master vài MB, mở hai lần là gấp
    đôi thời gian clone.
    """
    wb, tmp = _open_readonly(path)
    try:
        if C.SHEET_NAME not in wb.sheetnames:
            raise RuntimeError(f"File không có sheet '{C.SHEET_NAME}'")
        ws = wb[C.SHEET_NAME]

        header_row = []
        block_title_row = []
        params = {}
        data_rows = []

        for idx, row in enumerate(ws.iter_rows(values_only=True), start=1):
            if idx == C.ROW_BLOCK_TITLE:
                block_title_row = list(row)
            elif idx == C.ROW_PARAMS:
                params = {i: v for i, v in enumerate(row, start=1) if v is not None}
            elif idx == C.ROW_HEADER:
                header_row = list(row)
            elif idx >= C.ROW_DATA_START:
                if any(v is not None and str(v).strip() for v in row):
                    data_rows.append((idx, list(row)))

        return C.map_headers(header_row, block_title_row), data_rows, params, _doc_giu(wb)
    finally:
        wb.close()
        if tmp:
            shutil.rmtree(tmp.parent, ignore_errors=True)


# ---------------------------------------------------------------------------
# Ghi log
# ---------------------------------------------------------------------------

def _start_run(conn, path, trigger, stat=None, digest=None):
    cur = conn.execute(
        "INSERT INTO sync_runs(started_at, trigger, source_path, source_mtime, "
        "source_size, source_sha256, status) VALUES(?,?,?,?,?,?,'RUNNING')",
        (now(), trigger, str(path),
         stat.st_mtime if stat else None,
         stat.st_size if stat else None,
         digest))
    return cur.lastrowid


def _finish_run(conn, run_id, status, counts=None, note=None, error=None):
    counts = counts or {}
    conn.execute(
        "UPDATE sync_runs SET finished_at=?, status=?, rows_read=?, rows_new=?, "
        "rows_changed=?, rows_gone=?, rows_returned=?, cells_changed=?, "
        "stock_changed=?, note=?, error=? WHERE run_id=?",
        (now(), status,
         counts.get("rows_read", 0), counts.get("rows_new", 0),
         counts.get("rows_changed", 0), counts.get("rows_gone", 0),
         counts.get("rows_returned", 0), counts.get("cells_changed", 0),
         counts.get("stock_changed", 0),
         note, error, run_id))
    conn.commit()
    return dict(conn.execute("SELECT * FROM sync_runs WHERE run_id=?",
                             (run_id,)).fetchone())


def _log_schema(conn, run_id, header_map):
    rows = []
    for key, idx in header_map.resolved.items():
        rows.append((run_id, idx, header_map.headers.get(idx), key, "MAPPED"))
    for idx, text in header_map.extra:
        rows.append((run_id, idx, text, None, "EXTRA"))
    for key in header_map.missing:
        rows.append((run_id, None, C.CORE_BY_KEY[key].label, key, "MISSING_CORE"))
    for idx, text in header_map.duplicates:
        rows.append((run_id, idx, text, None, "DUPLICATE_HEADER"))
    conn.executemany(
        "INSERT INTO schema_log(run_id, position, header_text, mapped_to, status) "
        "VALUES(?,?,?,?,?)", rows)


def _header_changed(conn, run_id, header_map):
    """Header lần này có khác lần chạy OK gần nhất không."""
    prev = conn.execute(
        "SELECT run_id FROM sync_runs WHERE status='OK' AND run_id < ? "
        "ORDER BY run_id DESC LIMIT 1", (run_id,)).fetchone()
    if not prev:
        return True
    old = conn.execute(
        "SELECT position, header_text FROM schema_log WHERE run_id=? ORDER BY position",
        (prev["run_id"],)).fetchall()
    if not old:
        return True
    old_set = {(r["position"], r["header_text"]) for r in old}
    new_set = set(header_map.headers.items())
    return old_set != new_set


def _warn(conn, run_id, kind, model, excel_row, detail):
    conn.execute(
        "INSERT INTO run_warnings(run_id, kind, model, excel_row, detail) "
        "VALUES(?,?,?,?,?)", (run_id, kind, model, excel_row, detail))


KIND_ADDED, KIND_REMOVED, KIND_VALUE, KIND_PARAM = (
    "MODEL_ADDED", "MODEL_REMOVED", "VALUE", "PARAM")


def _log(conn, run_id, kind, *, sku_id=None, model_norm=None,
         field=None, label=None, old=None, new=None):
    conn.execute(
        "INSERT INTO changes(run_id, kind, sku_id, model_norm, field, label, "
        "old_value, new_value, changed_at) VALUES(?,?,?,?,?,?,?,?,?)",
        (run_id, kind, sku_id, model_norm, field, label, old, new, now()))


def _so_stock(value):
    """Chuỗi to_text của một ô tồn kho → số để lưu vào cột REAL. None giữ None."""
    return None if value is None else float(value)


def _stock_doi(old_row, current):
    """Ba cột tồn kho có ô nào khác giữa DB và Excel không.

    So bằng to_text như cột giá: trống ≠ 0 (quy tắc D4 của spec) — ô bị xoá
    trắng là một sự kiện, không phải "về 0".
    """
    return any(to_text(old_row[k], "num") != current[k] for k in C.STOCK_KEYS)


def _log_stock(conn, run_id, sku_id, model_norm, old, new):
    """Một dòng stock_changes chứa đủ ba cặp cũ→mới.

    old/new: dict khoá STOCK_KEYS → chuỗi to_text hoặc None (old có thể là
    None hoàn toàn khi model mới/quay lại — khi đó ba ô cũ đều NULL).
    """
    old = old or {}
    conn.execute(
        "INSERT INTO stock_changes(run_id, sku_id, model_norm, old_mb, new_mb, "
        "old_mn, new_mn, old_total, new_total, changed_at) VALUES(?,?,?,?,?,?,?,?,?,?)",
        (run_id, sku_id, model_norm,
         _so_stock(old.get("stock_mb")), _so_stock(new["stock_mb"]),
         _so_stock(old.get("stock_mn")), _so_stock(new["stock_mn"]),
         _so_stock(old.get("stock_total")), _so_stock(new["stock_total"]),
         now()))


def _co_ton(current):
    return any(current[k] is not None for k in C.STOCK_KEYS)


# ---------------------------------------------------------------------------
# Luồng chính
# ---------------------------------------------------------------------------

def run(conn, source_path=None, trigger="manual", force=False):
    """Chạy một lần clone. Trả về dict của dòng sync_runs.

    force=True bỏ qua kiểm tra hash — dùng khi cần clone lại dù file không đổi.
    """
    source_path = source_path or D.get_setting(conn, "source_path")
    if not source_path:
        run_id = _start_run(conn, "", trigger)
        return _finish_run(conn, run_id, "FAILED",
                           error="Chưa cấu hình đường dẫn file Excel")

    path = Path(source_path)
    if not path.exists():
        run_id = _start_run(conn, path, trigger)
        return _finish_run(conn, run_id, "FAILED",
                           error=f"Không tìm thấy file: {path}")

    stat = path.stat()
    digest = sha256_file(path)
    run_id = _start_run(conn, path, trigger, stat, digest)

    if not force:
        prev = conn.execute(
            "SELECT source_sha256 FROM sync_runs WHERE status='OK' AND run_id<? "
            "ORDER BY run_id DESC LIMIT 1", (run_id,)).fetchone()
        if prev and prev["source_sha256"] == digest:
            return _finish_run(conn, run_id, "SKIPPED", note="File không đổi")

    try:
        header_map, data_rows, params, giu = read_workbook(path)
    except ExcelUnavailable as exc:
        return _finish_run(conn, run_id, "FAILED", error=str(exc))
    except Exception as exc:                                  # noqa: BLE001
        return _finish_run(conn, run_id, "FAILED", error=f"{type(exc).__name__}: {exc}")

    if _header_changed(conn, run_id, header_map):
        _log_schema(conn, run_id, header_map)

    if header_map.blocking:
        note = ("Thiếu cột bắt buộc: " + ", ".join(header_map.blocking)
                + ". Không ghi gì để tránh mất dữ liệu.")
        return _finish_run(conn, run_id, "NEEDS_REVIEW", note=note)

    # Savepoint chứ không rollback cả transaction: dòng sync_runs RUNNING được
    # ghi TRƯỚC điểm này và phải sống sót để thành FAILED kèm lý do thật.
    # rollback() toàn phần từng xoá luôn dòng đó, rồi _finish_run gọi dict(None)
    # và người dùng chỉ thấy một TypeError vô nghĩa.
    conn.execute("SAVEPOINT clone_apply")
    try:
        counts = _apply(conn, run_id, header_map, data_rows)
        _ghi_giu(conn, run_id, giu)
    except Exception as exc:                                  # noqa: BLE001
        conn.execute("ROLLBACK TO SAVEPOINT clone_apply")
        conn.execute("RELEASE SAVEPOINT clone_apply")
        return _finish_run(conn, run_id, "FAILED", error=f"{type(exc).__name__}: {exc}")
    conn.execute("RELEASE SAVEPOINT clone_apply")

    _save_params(conn, run_id, params, header_map, counts)
    D.set_setting(conn, "source_path", str(path))
    D.set_setting(conn, "last_clone_at", now())

    note = header_map.summary()
    if header_map.missing:
        note = "Thiếu cột: " + ", ".join(header_map.missing) + ". " + note
    return _finish_run(conn, run_id, "OK", counts, note=note)


def _apply(conn, run_id, header_map, data_rows):
    counts = dict(rows_read=0, rows_new=0, rows_changed=0, rows_gone=0,
                  rows_returned=0, cells_changed=0, stock_changed=0)

    existing = {r["model_norm"]: r for r in
                conn.execute("SELECT * FROM products").fetchall()}
    seen = {}

    for excel_row, values in data_rows:
        def cell(idx):
            return values[idx - 1] if 0 < idx <= len(values) else None

        model_idx = header_map.resolved.get("model")
        model_raw = cell(model_idx) if model_idx else None
        model = None if model_raw is None else str(model_raw).strip()
        if not model:
            _warn(conn, run_id, "EMPTY_MODEL", None, excel_row, "Dòng không có Model")
            continue

        model_norm = D.normalize_model(model)
        if model_norm in seen:
            _warn(conn, run_id, "DUP_MODEL", model, excel_row,
                  f"Trùng với dòng {seen[model_norm]}, dòng này bị bỏ qua")
            continue
        seen[model_norm] = excel_row
        counts["rows_read"] += 1

        # Giá trị các cột lõi, dạng chuỗi đã chuẩn hoá để so sánh
        current = {}
        for col in C.CORE:
            idx = header_map.resolved.get(col.key)
            current[col.key] = to_text(coerce(cell(idx), col.kind), col.kind) if idx else None
        current["model"] = model

        extra = {}
        for idx, label in header_map.extra:
            value = coerce(cell(idx), "text")
            if value is not None:
                extra[label] = value
        extra_text = json.dumps(extra, ensure_ascii=False, sort_keys=True) if extra else None

        digest = row_hash([current[k] for k in C.CORE_KEYS] + [extra_text or ""])
        old = existing.get(model_norm)

        if old is None:
            sku_id = _insert(conn, run_id, model_norm, current, extra_text,
                             digest, excel_row)
            counts["rows_new"] += 1
            _log(conn, run_id, KIND_ADDED, sku_id=sku_id, model_norm=model_norm)
            counts["cells_changed"] += 1
            if _co_ton(current):
                _log_stock(conn, run_id, sku_id, model_norm, None, current)
                counts["stock_changed"] += 1
            continue

        sku_id = old["sku_id"]
        returned = not old["is_present"]
        if returned:
            counts["rows_new"] += 1
            counts["cells_changed"] += 1
            _log(conn, run_id, KIND_ADDED, sku_id=sku_id, model_norm=model_norm)
            if _co_ton(current):
                _log_stock(conn, run_id, sku_id, model_norm, None, current)
                counts["stock_changed"] += 1

        if old["row_hash"] == digest and not returned:
            conn.execute("UPDATE products SET last_seen_run=? WHERE sku_id=?",
                         (run_id, sku_id))
            continue

        if not returned:
            # Quay lại = ghi như thêm mới: một dòng MODEL_ADDED đã đủ nói hết
            # chuyện, không chạy vòng so cột theo dõi nữa dù giá trị đã đổi
            # trong lúc SKU vắng mặt.
            for col in C.CORE:
                if col.key not in C.TRACKED_KEYS:
                    continue
                before = to_text(old[col.key], col.kind)
                after = current[col.key]
                if before != after:
                    _log(conn, run_id, KIND_VALUE, sku_id=sku_id, model_norm=model_norm,
                         field=col.key, label=col.label, old=before, new=after)
                    counts["cells_changed"] += 1
            if _stock_doi(old, current):
                cu = {k: to_text(old[k], "num") for k in C.STOCK_KEYS}
                _log_stock(conn, run_id, sku_id, model_norm, cu, current)
                counts["stock_changed"] += 1
        if not returned:
            # SKU quay lại đã được đếm vào rows_new ở trên (đúng khối "Quay lại
            # = ghi như thêm mới") — đếm thêm vào rows_changed ở đây sẽ đếm nó
            # hai lần trong cùng một lần chạy.
            counts["rows_changed"] += 1
        _update(conn, run_id, sku_id, current, extra_text, digest, excel_row)

    gone = [r for norm, r in existing.items()
            if norm not in seen and r["is_present"]]
    for row in gone:
        conn.execute(
            "UPDATE products SET is_present=0, updated_at=? WHERE sku_id=?",
            (now(), row["sku_id"]))
        _log(conn, run_id, KIND_REMOVED, sku_id=row["sku_id"], model_norm=row["model_norm"])
    counts["rows_gone"] = len(gone)
    counts["cells_changed"] += len(gone)

    # Không commit ở đây: commit sẽ đóng savepoint của run(). _finish_run commit.
    return counts


def _ghi_giu(conn, run_id, giu):
    """products.reserved_qty từ sheet Stockuptodate. Không đụng row_hash /
    updated_at: KD giữ hàng đổi hằng ngày, không phải "sửa" một SKU.

    giu = None (thiếu sheet/cột) → NULL cho mọi SKU + một cảnh báo; lần clone
    vẫn OK — đây là dữ liệu phụ của khung Đặt hàng, không phải của danh mục.
    """
    if giu is None:
        conn.execute("UPDATE products SET reserved_qty = NULL")
        _warn(conn, run_id, "NO_STOCK_SHEET", None, None,
              f"Không đọc được cột \"Số lượng đã giữ\" của sheet {STOCK_SHEET}")
        return
    rows = conn.execute("SELECT sku_id, model_norm FROM products").fetchall()
    conn.executemany("UPDATE products SET reserved_qty = ? WHERE sku_id = ?",
                     [(giu.get(r["model_norm"], 0), r["sku_id"]) for r in rows])


def _typed(current):
    """Chuyển chuỗi so sánh về đúng kiểu để lưu vào cột SQLite."""
    out = {}
    for col in C.CORE:
        value = current[col.key]
        if value is None:
            out[col.key] = None
        elif col.kind == "int":
            out[col.key] = int(float(value))
        elif col.kind == "num":
            out[col.key] = float(value)
        else:
            out[col.key] = value
    return out


def _insert(conn, run_id, model_norm, current, extra_text, digest, excel_row):
    typed = _typed(current)
    keys = list(typed.keys())
    sql = (f"INSERT INTO products(model_norm, {', '.join(keys)}, extra, row_hash, "
           "excel_row, first_seen_run, last_seen_run, is_present, created_at, updated_at) "
           f"VALUES(?, {', '.join('?' * len(keys))}, ?, ?, ?, ?, ?, 1, ?, ?)")
    stamp = now()
    cur = conn.execute(sql, [model_norm] + [typed[k] for k in keys]
                       + [extra_text, digest, excel_row, run_id, run_id, stamp, stamp])
    return cur.lastrowid


def _update(conn, run_id, sku_id, current, extra_text, digest, excel_row):
    typed = _typed(current)
    keys = list(typed.keys())
    sql = (f"UPDATE products SET {', '.join(k + ' = ?' for k in keys)}, "
           "extra=?, row_hash=?, excel_row=?, last_seen_run=?, is_present=1, "
           "updated_at=? WHERE sku_id=?")
    conn.execute(sql, [typed[k] for k in keys]
                 + [extra_text, digest, excel_row, run_id, now(), sku_id])


def _save_params(conn, run_id, params, header_map, counts):
    """Dòng 2 chứa tỷ giá và các mức % chiết khấu. Lưu riêng, không vào
    products. Ô nào khác lần trước thì ghi một dòng PARAM cấp lần chạy —
    một dòng, không phải 2.400 dòng theo SKU như log cũ."""
    prefix = "excel_param.col"
    cu = {int(r["key"][len(prefix):]): r["value"] for r in conn.execute(
        "SELECT key, value FROM settings WHERE key LIKE ?", (prefix + "%",))}
    da_co_tham_so = bool(cu)

    def _chuan(v):
        """Chuẩn hoá một giá trị dòng 2 về chuỗi để so hai lần clone.

        bool phải xử lý TRƯỚC coerce: bool là subclass của int nên
        coerce(True, "num") ép thành 1.0, trong khi settings lưu lại đúng
        chuỗi "True" (set_setting luôn str() giá trị) — so lệch nhau sinh một
        dòng PARAM giả mỗi lần clone dù ô không hề đổi. Gặp lại chuỗi
        "True"/"False" (đọc từ settings ở lần trước) thì giữ nguyên, không cho
        coerce hiểu nhầm thành số.
        """
        if v is None:
            return None
        if isinstance(v, bool):
            return str(v)
        if isinstance(v, str) and v in ("True", "False"):
            return v
        n = C.coerce(v, "num")
        return to_text(n, "num") if n is not None else str(v)

    for idx in sorted(set(cu) | set(params)):
        truoc = _chuan(cu.get(idx))
        sau = _chuan(params.get(idx))
        if da_co_tham_so and truoc != sau:
            _log(conn, run_id, KIND_PARAM, field=str(idx),
                 label=header_map.headers.get(idx), old=truoc, new=sau)
            counts["cells_changed"] += 1
        if idx in params:
            D.set_setting(conn, f"{prefix}{idx}", params[idx])
        else:
            conn.execute("DELETE FROM settings WHERE key = ?", (f"{prefix}{idx}",))
    # Không commit ở đây: _finish_run là điểm commit duy nhất của một lần chạy
    # (nguyên tắc 4). Commit riêng ở đây sẽ ghi cứng products/changes/settings
    # ra đĩa trong khi dòng sync_runs vẫn còn RUNNING.
