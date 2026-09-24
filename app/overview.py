"""Số liệu tổng hợp và hai danh sách cần xử lý.

Chỉ đọc. Không ghi một dòng nào vào database.

Toàn bộ số liệu tính bằng SQL aggregation. Màn Tổng quan không bao giờ tải
1.598 dòng sản phẩm về chỉ để đếm.

Hai chỉ số "cần xử lý" có nguồn khác hẳn nhau, và đây là chỗ dễ làm sai nhất:

- **Thiếu Giá List** đọc từ bảng `products`. Chỉ đếm `list_price IS NULL`.
  Giá bằng 0 KHÔNG tính: đó là ô đã điền, khác hẳn ô chưa điền.

- **Trùng mã** KHÔNG đọc từ `products`. `model_norm` là UNIQUE nên trong DB
  vĩnh viễn không có dòng trùng nào — clone đã loại trùng ngay lúc ghi. Con số
  thật nằm ở `run_warnings` kind='DUP_MODEL' của lần chạy OK gần nhất, và nó
  đếm số DÒNG EXCEL bị bỏ qua, không phải số bản ghi trong DB.
"""

from . import stock

MAX_RECENT = 12
MISSING_PRICE_COL = "list_price"


def _rows(conn, sql, args=()):
    return [dict(r) for r in conn.execute(sql, args).fetchall()]


# ---------------------------------------------------------------------------
# Hãng và series
# ---------------------------------------------------------------------------

def brands(conn):
    """Số SKU ĐANG CÓ và tiền vốn tồn kho theo hãng. SKU đã rời Excel không đếm.

    Hãng trống trong Excel gom vào "Chưa phân loại" thay vì bị bỏ đi — nếu bỏ,
    tổng các hãng sẽ không khớp tổng SKU và không ai tìm ra phần chênh ở đâu.

    `stock_value` dùng CÙNG công thức với `stock.summary()`: ROUND từng dòng
    rồi SUM. Hai chỗ lệch nhau thì tổng trên màn hình không bằng tổng các hãng
    cộng lại, và đó là loại sai không ai tra ra được.
    """
    return _rows(conn, """
        SELECT COALESCE(NULLIF(TRIM(brand), ''), 'Chưa phân loại') AS brand,
               COUNT(*)                                            AS total,
               CAST(SUM(ROUND(COALESCE(price_nk_vnd, 0)
                              * COALESCE(stock_total, 0))) AS INTEGER)
                                                                   AS stock_value
        FROM products
        WHERE is_present = 1
        GROUP BY 1
        ORDER BY total DESC, brand
    """)


def statuses(conn):
    """SKU CÓ Ô TỔNG TỒN KHO (kể cả 0) theo cột Trạng thái của Excel, kèm tiền vốn.

    Trống khác 0: ô Tổng trống là "không biết", không đếm; tồn 0 là "đã biết
    là hết" — vẫn đếm, giá trị 0 (ví dụ ĐẶT NGAY). Cùng tập với bộ lọc
    `stock: 'has'`, nên bấm một dòng sang Tồn kho ra đúng số SKU trên dòng.
    Trả về MỌI trạng thái kể cả NGỦ; ẩn trạng thái nào là việc của giao diện.

    Trạng thái trống gom thành `None` ("Chưa có trạng thái"). `stock_value`
    cùng công thức với `brands()` và `stock.summary()`: tổng các dòng ở đây
    bằng đúng tile Tổng giá trị tồn kho.
    """
    return _rows(conn, """
        SELECT NULLIF(TRIM(sale_status), '')                       AS status,
               COUNT(*)                                            AS total,
               CAST(SUM(ROUND(COALESCE(price_nk_vnd, 0) * stock_total))
                    AS INTEGER)                                    AS stock_value
        FROM products
        WHERE is_present = 1 AND stock_total IS NOT NULL
        GROUP BY 1
        ORDER BY stock_value DESC, total DESC, status
    """)


# ---------------------------------------------------------------------------
# Lần chạy
# ---------------------------------------------------------------------------

def latest_run(conn, only_ok=False):
    """Lần chạy gần nhất đã kết thúc.

    Bỏ qua RUNNING: một run đang chạy có mọi số đếm bằng 0 và sẽ làm màn Tổng
    quan báo "0 ô đổi" ngay giữa lúc clone.
    """
    where = "status = 'OK'" if only_ok else "status <> 'RUNNING'"
    row = conn.execute(f"""
        SELECT run_id, status, started_at, finished_at, trigger,
               rows_read, rows_new, rows_changed, rows_gone, rows_returned,
               cells_changed, note, error
        FROM sync_runs WHERE {where}
        ORDER BY run_id DESC LIMIT 1
    """).fetchone()
    return dict(row) if row else None


def recent_changes(conn, run_id, limit=MAX_RECENT):
    if run_id is None:
        return []
    return _rows(conn, """
        SELECT c.model_norm, p.model, p.brand, p.series,
               c.kind AS change_type, c.field AS column_key, c.label AS column_label,
               c.old_value, c.new_value, c.changed_at
        FROM changes c
        LEFT JOIN products p ON p.sku_id = c.sku_id
        WHERE c.run_id = ?
        ORDER BY c.id DESC LIMIT ?
    """, (run_id, limit))


# ---------------------------------------------------------------------------
# Thiếu Giá List
# ---------------------------------------------------------------------------

def missing_price_summary(conn):
    """Đếm SKU chưa có Giá List, và chia theo hãng.

    Con số 124 tự nó không nói gì. Biết 118 trong số đó dồn vào một hãng thì
    mới biết phải làm gì, nên `by_brand` là phần bắt buộc chứ không phải thêm.
    """
    total = conn.execute(f"""
        SELECT COUNT(*) n FROM products
        WHERE is_present = 1 AND "{MISSING_PRICE_COL}" IS NULL
    """).fetchone()["n"]

    by_brand = _rows(conn, f"""
        SELECT COALESCE(NULLIF(TRIM(brand), ''), 'Chưa phân loại') AS brand,
               COUNT(*)                                             AS total,
               SUM(CASE WHEN "{MISSING_PRICE_COL}" IS NULL THEN 1 ELSE 0 END) AS missing
        FROM products WHERE is_present = 1
        GROUP BY 1 HAVING missing > 0
        ORDER BY missing DESC, brand
    """)
    return {"count": total, "by_brand": by_brand}


def missing_price_items(conn, limit=40, offset=0):
    limit = max(1, min(int(limit), 500))
    offset = max(0, int(offset))
    items = _rows(conn, f"""
        SELECT sku_id, model, product_name, brand, series
        FROM products
        WHERE is_present = 1 AND "{MISSING_PRICE_COL}" IS NULL
        ORDER BY brand, model COLLATE NOCASE
        LIMIT ? OFFSET ?
    """, (limit, offset))
    total = conn.execute(f"""
        SELECT COUNT(*) n FROM products
        WHERE is_present = 1 AND "{MISSING_PRICE_COL}" IS NULL
    """).fetchone()["n"]
    return {"total": total, "limit": limit, "offset": offset, "items": items}


# ---------------------------------------------------------------------------
# Trùng mã
# ---------------------------------------------------------------------------

def duplicates(conn):
    """Dòng Excel bị bỏ qua vì trùng mã, ở lần chạy OK gần nhất.

    Lấy theo run chứ không cộng dồn cả lịch sử: cảnh báo của những lần chạy cũ
    có thể đã được sửa trong Excel rồi. Chỉ lần chạy gần nhất mới phản ánh tình
    trạng file hiện tại.
    """
    run = latest_run(conn, only_ok=True)
    if not run:
        return {"count": 0, "run_id": None, "started_at": None, "items": []}

    items = _rows(conn, """
        SELECT id, model, excel_row, detail
        FROM run_warnings
        WHERE run_id = ? AND kind = 'DUP_MODEL'
        ORDER BY excel_row
    """, (run["run_id"],))
    return {
        "count": len(items),
        "run_id": run["run_id"],
        "started_at": run["started_at"],
        "items": items,
    }


# ---------------------------------------------------------------------------
# Gộp cho màn Tổng quan
# ---------------------------------------------------------------------------

def build(conn):
    run = latest_run(conn)
    totals = conn.execute("""
        SELECT SUM(CASE WHEN is_present=1 THEN 1 ELSE 0 END) AS total
        FROM products
    """).fetchone()

    dup = duplicates(conn)
    return {
        "totals": {
            "total": totals["total"] or 0,     # SKU đang có
        },
        "brands": brands(conn),
        "latest_run": run,
        "recent_changes": recent_changes(conn, run["run_id"] if run else None),
        "missing_price": missing_price_summary(conn),
        "duplicates": {"count": dup["count"], "run_id": dup["run_id"]},
        "stock": stock.summary(conn),
        "statuses": statuses(conn),
    }
