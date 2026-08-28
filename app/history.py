"""Truy vấn lịch sử clone và change log.

Không có snapshot đầy đủ theo ngày — trạng thái quá khứ được dựng lại bằng cách
tua ngược cell_changes từ hiện tại. Chính xác, và rẻ hơn nhiều so với chép cả
bảng mỗi ngày.
"""
from . import columns as C


def runs(conn, limit=50, offset=0):
    rows = conn.execute(
        "SELECT * FROM sync_runs ORDER BY run_id DESC LIMIT ? OFFSET ?",
        (limit, offset)).fetchall()
    return [dict(r) for r in rows]


def run_detail(conn, run_id):
    run = conn.execute("SELECT * FROM sync_runs WHERE run_id=?", (run_id,)).fetchone()
    if not run:
        return None
    changes = conn.execute(
        "SELECT c.*, p.model FROM cell_changes c "
        "JOIN products p ON p.sku_id = c.sku_id "
        "WHERE c.run_id=? ORDER BY c.id LIMIT 2000", (run_id,)).fetchall()
    warnings = conn.execute(
        "SELECT * FROM run_warnings WHERE run_id=? ORDER BY id", (run_id,)).fetchall()
    schema = conn.execute(
        "SELECT * FROM schema_log WHERE run_id=? ORDER BY position", (run_id,)).fetchall()
    return {
        "run": dict(run),
        "changes": [dict(r) for r in changes],
        "warnings": [dict(r) for r in warnings],
        "schema": [dict(r) for r in schema],
    }


def sku_history(conn, sku_id, limit=200):
    rows = conn.execute(
        "SELECT c.*, r.started_at FROM cell_changes c "
        "JOIN sync_runs r ON r.run_id = c.run_id "
        "WHERE c.sku_id=? ORDER BY c.id DESC LIMIT ?", (sku_id, limit)).fetchall()
    out = []
    for r in rows:
        item = dict(r)
        col = C.CORE_BY_KEY.get(r["column_key"])
        item["column_label"] = r["column_label"] or (col.label if col else None)
        out.append(item)
    return out


def value_at(conn, model_norm, column_key, run_id):
    """Giá trị của một ô tại thời điểm kết thúc run_id, tua ngược từ hiện tại.

    Tìm thay đổi đầu tiên của ô đó SAU run_id; giá trị cũ của nó chính là giá
    trị đang có tại run_id. Không có thay đổi nào sau đó nghĩa là giá trị hiện
    tại vẫn đúng.
    """
    row = conn.execute("SELECT sku_id FROM products WHERE model_norm=?",
                       (model_norm,)).fetchone()
    if not row:
        return None
    sku_id = row["sku_id"]

    later = conn.execute(
        "SELECT old_value FROM cell_changes WHERE sku_id=? AND column_key=? "
        "AND run_id > ? ORDER BY run_id ASC, id ASC LIMIT 1",
        (sku_id, column_key, run_id)).fetchone()
    if later:
        return later["old_value"]

    col = C.CORE_BY_KEY.get(column_key)
    if not col:
        return None
    current = conn.execute(
        f'SELECT "{column_key}" AS v FROM products WHERE sku_id=?', (sku_id,)).fetchone()
    from .clone import to_text
    return to_text(current["v"], col.kind)


def stats(conn):
    row = conn.execute(
        "SELECT COUNT(*) total, SUM(is_present) present FROM products").fetchone()
    last = conn.execute(
        "SELECT * FROM sync_runs WHERE status IN ('OK','SKIPPED') "
        "ORDER BY run_id DESC LIMIT 1").fetchone()
    review = conn.execute(
        "SELECT COUNT(*) c FROM sync_runs WHERE status='NEEDS_REVIEW'").fetchone()
    return {
        "total": row["total"] or 0,
        "present": row["present"] or 0,
        "gone": (row["total"] or 0) - (row["present"] or 0),
        "last_run": dict(last) if last else None,
        "needs_review": review["c"],
    }
