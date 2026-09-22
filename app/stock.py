"""Tồn kho: danh sách tồn hiện tại, lịch sử một SKU, tổng hợp.

Chỉ đọc. Nguồn là ba cột lõi stock_mb/stock_mn/stock_total của `products`
(đọc từ Master_Data, Excel tính Tổng) và bảng `stock_changes` do clone ghi.
"""
from . import columns as C
from . import search

ORDERS = {"total": "stock_total", "mb": "stock_mb", "mn": "stock_mn",
          "model": "model", "brand": "brand"}
MAX_LIMIT = 500

_CO_TON_P = " OR ".join(f'p."{k}" IS NOT NULL' for k in C.STOCK_KEYS)


def _rows(conn, sql, args=()):
    return [dict(r) for r in conn.execute(sql, args).fetchall()]


def list_stock(conn, q=None, order="total", direction="desc", limit=40, offset=0,
               filters=None):
    """SKU đang có, có ít nhất một ô tồn không NULL.

    NULL xếp cuối ở mọi chiều: một ô trống không phải "nhỏ nhất", nó là
    "không biết", và đứng đầu bảng khi sắp giảm dần sẽ đánh lừa người xem.

    `filters` đi qua ĐÚNG hàm `search._filters()` mà khung Kết quả dùng — hãng,
    nhóm, series, ô trống. Viết bộ dựng WHERE thứ hai ở đây là tạo ra chỗ hai
    khung lệch nhau: lọc "Shizuma" ra hai tập SKU khác nhau, và cả hai đều
    trông hợp lý. Hàm đó đặt tiền tố `p.` nên bảng phải mang alias `p`.
    """
    if order not in ORDERS:
        order = "total"
    col = ORDERS[order]
    direction = "asc" if direction == "asc" else "desc"
    limit = max(1, min(int(limit), MAX_LIMIT))
    offset = max(0, int(offset))

    # `_filters` đã thêm `p.is_present = 1`; ở đây chỉ cần thêm "có ít nhất
    # một ô tồn".
    conds, args = search._filters(filters or {})
    conds.append(f"({_CO_TON_P})")

    q = (q or "").strip()
    if q:
        # py_lower (db.connect) thay COLLATE NOCASE: LIKE chỉ gập ASCII.
        conds.append("(py_lower(p.model) LIKE ? OR py_lower(p.product_name) LIKE ?)")
        like = f"%{q.lower()}%"
        args += [like, like]

    where = " AND ".join(conds)
    items = _rows(conn, f"""
        SELECT p.sku_id, p.brand, p.model, p.product_name,
               p.stock_mb, p.stock_mn, p.stock_total
        FROM products p WHERE {where}
        ORDER BY (p."{col}" IS NULL), p."{col}" {direction.upper()},
                 p.model COLLATE NOCASE
        LIMIT ? OFFSET ?
    """, [*args, limit, offset])
    total = conn.execute(
        f"SELECT COUNT(*) n FROM products p WHERE {where}", args).fetchone()["n"]
    return {"total": total, "limit": limit, "offset": offset,
            "order": order, "direction": direction, "items": items}


def sku_stock_history(conn, sku_id, limit=200):
    """Dòng stock_changes của một SKU, mới nhất trước, kèm giờ bắt đầu lần chạy."""
    return _rows(conn, """
        SELECT s.id, s.run_id, r.started_at, s.old_mb, s.new_mb, s.old_mn, s.new_mn,
               s.old_total, s.new_total, s.changed_at
        FROM stock_changes s JOIN sync_runs r ON r.run_id = s.run_id
        WHERE s.sku_id = ? ORDER BY s.id DESC LIMIT ?
    """, (sku_id, limit))


def summary(conn):
    """skus = SKU có Tổng > 0; total_mb/total_mn = tổng theo miền; value_total
    = tiền vốn đang nằm trong kho.

    ROUND áp cho TỪNG DÒNG rồi mới SUM. `price_nk_vnd` là REAL: cộng vài trăm
    số dấu phẩy động rồi làm tròn ở cuối sẽ trôi vài đồng lẻ, và hai lần chạy
    cùng một dữ liệu có thể ra hai con số khác nhau ở hàng đơn vị. Tiền không
    phải đại lượng đo được — nó phải lặp lại y hệt.
    """
    row = conn.execute("""
        SELECT SUM(CASE WHEN stock_total > 0 THEN 1 ELSE 0 END) AS skus,
               SUM(stock_mb) AS total_mb, SUM(stock_mn) AS total_mn,
               SUM(ROUND(COALESCE(price_nk_vnd, 0) * COALESCE(stock_total, 0)))
                   AS value_total
        FROM products WHERE is_present = 1
    """).fetchone()
    return {"skus": row["skus"] or 0,
            "total_mb": row["total_mb"] or 0,
            "total_mn": row["total_mn"] or 0,
            "value_total": int(row["value_total"] or 0)}
