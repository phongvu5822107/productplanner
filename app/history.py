"""Truy vấn lịch sử clone và change log.

Không có snapshot đầy đủ theo ngày — trạng thái quá khứ được dựng lại bằng cách
tua ngược cell_changes từ hiện tại. Chính xác, và rẻ hơn nhiều so với chép cả
bảng mỗi ngày.
"""
import json

from . import columns as C


def expand_extra_change(row):
    """Bung một dòng đổi cột `extra` thành từng khoá thật sự đổi.

    `extra` là một ô duy nhất chứa cả khối cột chưa được map, dạng JSON. Đổi
    một khoá thì cell_changes ghi cả khối cũ lẫn cả khối mới — giao diện in ra
    hai chuỗi 900 ký tự để nói một chuyện: 1677 xuống 1667.

    Trả về danh sách dòng cùng hình dạng với dòng gốc, nên giao diện không cần
    biết gì về việc này. Dòng không phải `extra`, hoặc JSON hỏng, thì trả về
    nguyên dòng gốc trong một danh sách một phần tử.

    Việc bung diễn ra lúc ĐỌC, không đụng tới cách lưu. Dữ liệu cũ trong DB vì
    thế cũng hiển thị đúng ngay.
    """
    if row.get("column_key") != "extra":
        return [row]

    def doc(text):
        if text in (None, ""):
            return {}
        return json.loads(text)

    try:
        cu = doc(row.get("old_value"))
        moi = doc(row.get("new_value"))
    except (ValueError, TypeError):
        # Dữ liệu xấu không được làm sập cả trang lịch sử.
        return [row]
    if not isinstance(cu, dict) or not isinstance(moi, dict):
        return [row]

    def chuoi(v):
        return None if v is None else str(v)

    out = []
    for khoa in sorted(set(cu) | set(moi)):
        a, b = chuoi(cu.get(khoa)), chuoi(moi.get(khoa))
        if a == b:
            continue
        item = dict(row)
        item["column_key"] = f"extra:{khoa}"
        # Tiêu đề Excel có xuống dòng ngay trong tên cột, gộp lại cho dễ đọc.
        item["column_label"] = " ".join(str(khoa).split())
        item["old_value"] = a
        item["new_value"] = b
        out.append(item)

    # Khối đổi mà không khoá nào khác nhau — thứ tự khoá đổi, hoặc khoảng
    # trắng. Không có gì để khoe, nhưng cũng đừng nuốt mất dòng đó.
    return out or [row]


def expand_changes(rows):
    out = []
    for r in rows:
        out.extend(expand_extra_change(r))
    return out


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
        "SELECT c.*, p.model FROM cell_changes c "
        "JOIN products p ON p.sku_id = c.sku_id "
        "WHERE c.run_id=? ORDER BY c.id LIMIT 2000", (run_id,)).fetchall()
    warnings = conn.execute(
        "SELECT * FROM run_warnings WHERE run_id=? ORDER BY id", (run_id,)).fetchall()
    schema = conn.execute(
        "SELECT * FROM schema_log WHERE run_id=? ORDER BY position", (run_id,)).fetchall()
    return {
        "run": dict(run),
        "changes": expand_changes([dict(r) for r in changes]),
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
    return expand_changes(out)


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
    # `total` là số SKU ĐANG CÓ — con số hiện trên tiêu đề. SKU đã rời Excel
    # không còn tra cứu được nên cũng không được tính vào đó.
    return {
        "total": row["present"] or 0,
        "gone": (row["total"] or 0) - (row["present"] or 0),
        "last_run": dict(last) if last else None,
        "needs_review": review["c"],
    }
