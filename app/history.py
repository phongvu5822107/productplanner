"""Truy vấn lịch sử clone và change log.

Không có snapshot đầy đủ theo ngày — trạng thái quá khứ được dựng lại bằng cách
tua ngược `changes` từ hiện tại. Chính xác, và rẻ hơn nhiều so với chép cả
bảng mỗi ngày.
"""

from . import columns as C

SELECT_CHANGE = """
    SELECT c.id, c.run_id, c.sku_id, c.model_norm, c.kind AS change_type,
           c.field AS column_key, c.label AS column_label,
           c.old_value, c.new_value, c.changed_at, p.model, p.brand, p.series
    FROM changes c LEFT JOIN products p ON p.sku_id = c.sku_id
"""

# PARAM lên đầu (ảnh hưởng cả danh mục), rồi model thêm/xoá, rồi từng ô.
ORDER_KIND = ("CASE c.kind WHEN 'PARAM' THEN 0 WHEN 'MODEL_ADDED' THEN 1 "
              "WHEN 'MODEL_REMOVED' THEN 1 ELSE 2 END")


def runs(conn, limit=None, offset=0):
    """Lịch sử clone, mới nhất trước. `limit=None` trả về TẤT CẢ.

    Mặc định không cắt. Bản trước cắt ở 60 và giao diện đếm số phần tử trả về
    làm số lần chạy — nên con số đó sẽ đứng im ở 60 mãi mãi khi lịch sử vượt
    ngưỡng, và nói dối mà không ai biết. Một lần clone mỗi ngày thì bảng này
    tăng 365 dòng một năm; cắt để tiết kiệm là tối ưu cho một vấn đề không có.
    """
    if limit is None:
        rows = conn.execute(
            "SELECT * FROM sync_runs ORDER BY run_id DESC").fetchall()
    else:
        rows = conn.execute(
            "SELECT * FROM sync_runs ORDER BY run_id DESC LIMIT ? OFFSET ?",
            (limit, offset)).fetchall()
    return [dict(r) for r in rows]


def run_detail(conn, run_id):
    run = conn.execute("SELECT * FROM sync_runs WHERE run_id=?", (run_id,)).fetchone()
    if not run:
        return None
    changes = conn.execute(
        SELECT_CHANGE + f"WHERE c.run_id=? ORDER BY {ORDER_KIND}, c.id",
        (run_id,)).fetchall()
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
    rows = conn.execute("""
        SELECT c.id, c.run_id, c.sku_id, c.model_norm, c.kind AS change_type,
               c.field AS column_key, c.label AS column_label,
               c.old_value, c.new_value, c.changed_at, r.started_at
        FROM changes c JOIN sync_runs r ON r.run_id = c.run_id
        WHERE c.sku_id = ? ORDER BY c.id DESC LIMIT ?""", (sku_id, limit)).fetchall()
    return [dict(r) for r in rows]


def value_at(conn, model_norm, column_key, run_id):
    """Giá trị của một ô tại thời điểm kết thúc run_id, tua ngược từ hiện tại.

    Tìm thay đổi đầu tiên của ô đó SAU run_id; giá trị cũ của nó chính là giá
    trị đang có tại run_id. Không có thay đổi nào sau đó nghĩa là giá trị hiện
    tại vẫn đúng.

    Một SKU từng rời khỏi Excel rồi quay lại là một trường hợp KHÔNG dựng lại
    được: lúc quay lại, clone.py chỉ ghi một dòng MODEL_ADDED (xem "Quay lại =
    ghi như thêm mới" trong _apply), không ghi VALUE cho từng cột dù giá trị
    đã đổi trong lúc SKU vắng mặt — nên hàm này không có dấu vết nào để tua
    ngược qua khoảng đó. Với một run_id nằm TRƯỚC lần quay lại, hàm vẫn trả về
    giá trị SAU khi quay lại (giá trị hiện tại, nếu không còn thay đổi nào kể
    từ đó), chứ không phải giá trị thật sự có tại thời điểm run_id.
    """
    row = conn.execute("SELECT sku_id FROM products WHERE model_norm=?",
                       (model_norm,)).fetchone()
    if not row:
        return None
    sku_id = row["sku_id"]

    later = conn.execute(
        "SELECT old_value FROM changes WHERE sku_id=? AND field=? "
        "AND kind='VALUE' AND run_id > ? ORDER BY run_id ASC, id ASC LIMIT 1",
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
    # `total` là số SKU ĐANG CÓ — con số hiện trên tiêu đề. SKU đã rời Excel
    # không còn tra cứu được nên cũng không được tính vào đó.
    return {
        "total": row["present"] or 0,
        "gone": (row["total"] or 0) - (row["present"] or 0),
        "last_run": dict(last) if last else None,
        "needs_review": review["c"],
    }
