"""Quick search và lọc trên bảng products.

Dùng FTS5 nếu SQLite có, không thì hạ xuống LIKE. Ở 1.600 dòng khác biệt không
cảm nhận được; FTS5 chỉ đáng kể khi danh mục lên hàng chục nghìn.
"""
import json

from . import columns as C
from . import db as D

MAX_LIMIT = 500

# Tra nhiều mã một lần. Chặn ở 500 vì một danh sách dài hơn thế gần như chắc
# chắn là dán nhầm cả cột Excel chứ không phải một yêu cầu báo giá thật.
MAX_LOOKUP = 500

# SQLite mặc định chỉ nhận 999 tham số cho một câu lệnh. Chia nhỏ để một danh
# sách 500 mã không làm vỡ truy vấn.
_CHUNK = 400


def _fts_query(text):
    """Chuyển chuỗi người dùng gõ thành truy vấn FTS5 an toàn.

    Mỗi từ người dùng gõ thành một CỤM có ngoặc kép, kết bằng `*` để gõ tới
    đâu lọc tới đó. Ký tự đặc biệt của FTS5 không được escape mà thành dấu
    cách — người dùng không gõ cú pháp FTS, và một cụm trong ngoặc kép vẫn
    được FTS5 tách token rồi đòi chúng đứng LIỀN NHAU, nên nghĩa không đổi.

    **Ký tự lạ thành DẤU CÁCH, không bị xoá.** Đây là chỗ đã sai một lần.
    Index dùng tokenizer `unicode61`: nó cắt ở MỌI ký tự không phải chữ hay
    số, nên `TGM1N-1250M/3300 1000A(small volumn)` nằm trong index thành sáu
    token rời — tgm1n · 1250m · 3300 · 1000a · small · volumn.

    Bản cũ giữ lại `-_/.` và XOÁ mọi ký tự khác. Hai dấu đầu vô hại vì FTS5
    tự cắt chúng trong cụm; nhưng dấu ngoặc bị xoá làm `1000A(small` dính
    thành `1000Asmall`, một token không tồn tại ở đâu cả. Hệ quả: copy nguyên
    tên mã từ catalogue dán vào là không ra gì, trong khi thêm một dấu cách
    trước dấu ngoặc lại ra — khác biệt không ai đoán được.

    Luật đúng chỉ có một: cắt ở ĐÚNG những chỗ tokenizer cắt.
    """
    tokens = []
    for raw in text.split():
        chu = "".join(ch if ch.isalnum() else " " for ch in raw)
        # Nhiều dấu câu liên tiếp cho nhiều dấu cách; split/join dọn lại.
        cum = " ".join(chu.split())
        if cum:
            tokens.append(f'"{cum}"*')
    return " AND ".join(tokens)


def _filters(f):
    where, args = [], []
    if f.get("brand"):
        where.append("p.brand = ?")
        args.append(f["brand"])
    if f.get("category"):
        where.append("p.category = ?")
        args.append(f["category"])
    if f.get("series"):
        where.append("p.series = ?")
        args.append(f["series"])
    if f.get("status"):
        where.append("p.sale_status = ?")
        args.append(f["status"])
    # "Có tổng tồn" = ô Tổng tồn kho CÓ giá trị, kể cả 0 — trống khác 0. Chỉ
    # nhận đúng chuỗi 'has'; giá trị lạ bị bỏ qua như mọi khoá lọc sai khác.
    if f.get("stock") == "has":
        where.append("p.stock_total IS NOT NULL")

    # SKU đã rời Excel bị loại khỏi MỌI tra cứu, không tuỳ chọn. Giá của nó là
    # giá cũ; để nó lọt ra kết quả là để nó lọt vào một báo giá gửi đi. Bảng
    # products vẫn giữ nó (is_present=0) cho change log, chỉ là không ai tra ra.
    # Tham số `presence` của client cũ bị bỏ qua.
    where.append("p.is_present = 1")

    if f.get("has"):
        key = f["has"]
        if key in C.CORE_BY_KEY:
            where.append(f'p."{key}" IS NOT NULL')
    if f.get("missing"):
        key = f["missing"]
        if key in C.CORE_BY_KEY:
            where.append(f'p."{key}" IS NULL')
    return where, args


TIEBREAK = "p.model COLLATE NOCASE ASC"


def _order_sql(order, direction, has_fts):
    """Dựng mệnh đề ORDER BY từ khoá do người dùng chọn.

    Ba việc xảy ra ở đây, không việc nào bỏ được:

    1. **Whitelist.** Khoá sắp xếp bị nội suy thẳng vào SQL vì SQLite không cho
       tham số hoá tên cột. Chỉ khoá có trong CORE_BY_KEY mới đi tiếp; mọi thứ
       khác rơi về mặc định. Chiều chỉ nhận đúng hai chuỗi.

    2. **Ô trống xuống cuối.** Khoảng hai phần ba trong 55 cột trống ở mỗi SKU.
       Theo mặc định SQL, sắp xếp fob_usd tăng dần đổ đầy trang đầu bằng dòng
       trống — đúng SQL nhưng vô dụng. Khoá phụ `IS NULL OR = ''` đứng trước
       đẩy chúng xuống cuối ở cả hai chiều.

    3. **Khoá phá hoà.** Luôn kết thúc bằng p.model. Thiếu nó, hai dòng cùng giá
       trị có thể đổi chỗ giữa các lần LIMIT/OFFSET, sinh dòng lặp khi Tải thêm.
    """
    dirn = "DESC" if str(direction).lower() == "desc" else "ASC"

    if order == "relevance" and has_fts:
        return f"bm25(products_fts) {dirn}, {TIEBREAK}"
    if order == "recent":
        return f"p.updated_at {dirn}, {TIEBREAK}"

    col = C.CORE_BY_KEY.get(order)
    if col is None:
        return TIEBREAK

    quoted = f'p."{col.key}"'
    empty_last = f"({quoted} IS NULL OR {quoted} = '') ASC"
    value = quoted if col.kind in C.NUMERIC_KINDS else f"{quoted} COLLATE NOCASE"
    if col.key == "model":
        return f"{quoted} COLLATE NOCASE {dirn}"
    return f"{empty_last}, {value} {dirn}, {TIEBREAK}"


def search(conn, query="", filters=None, limit=100, offset=0,
           order="model", direction="asc"):
    filters = filters or {}
    limit = max(1, min(int(limit), MAX_LIMIT))
    where, args = _filters(filters)

    query = (query or "").strip()
    join = ""
    has_fts = False

    if query:
        if D.has_fts5(conn):
            expr = _fts_query(query)
            if expr:
                join = "JOIN products_fts f ON f.rowid = p.sku_id"
                where.append("products_fts MATCH ?")
                args.append(expr)
                has_fts = True
        else:
            like = f"%{query}%"
            cols = " OR ".join(f'p."{k}" LIKE ?' for k in C.SEARCH_KEYS)
            where.append(f"({cols})")
            args.extend([like] * len(C.SEARCH_KEYS))

    order_sql = _order_sql(order, direction, has_fts)

    clause = ("WHERE " + " AND ".join(where)) if where else ""
    total = conn.execute(
        f"SELECT COUNT(*) c FROM products p {join} {clause}", args).fetchone()["c"]
    rows = conn.execute(
        f"SELECT p.* FROM products p {join} {clause} "
        f"ORDER BY {order_sql} LIMIT ? OFFSET ?", args + [limit, offset]).fetchall()

    return {"total": total, "limit": limit, "offset": offset,
            "order": order, "direction": "desc" if str(direction).lower() == "desc" else "asc",
            "items": [_shape(r) for r in rows]}


def _shape(row):
    item = {k: row[k] for k in row.keys() if k != "extra"}
    item["extra"] = json.loads(row["extra"]) if row["extra"] else {}
    return item


def get(conn, sku_id):
    row = conn.execute("SELECT * FROM products WHERE sku_id = ? AND is_present = 1",
                       (sku_id,)).fetchone()
    return _shape(row) if row else None


def get_by_model(conn, model):
    row = conn.execute("SELECT * FROM products WHERE model_norm = ? AND is_present = 1",
                       (D.normalize_model(model),)).fetchone()
    return _shape(row) if row else None


def lookup_many(conn, models):
    """Tra nhiều mã cùng lúc, giữ nguyên thứ tự người dùng nhập.

    Thiết kế xoay quanh một điều: người dùng dán danh sách này từ một yêu cầu
    báo giá, và thứ họ cần biết trước tiên là **mã nào KHÔNG có**. Nên hàm trả
    về cả ba nhóm chứ không chỉ nhóm tìm thấy:

    - `rows`    MỌI mã theo đúng thứ tự đã nhập, mỗi phần tử `{input, product}`
      với `product = None` khi không tìm thấy. Đây là thứ tự của file xuất và
      của bảng xem trước — dòng thứ 47 là mã thứ 47 bạn dán, dù có hay không.
    - `items`   chỉ những mã tìm thấy, giữ thứ tự nhập
    - `missing` không có trong danh mục (kể cả SKU đã rời Excel), kèm nguyên
      văn người dùng gõ
    - `duplicates` mã lặp trong chính danh sách nhập

    Đối chiếu bằng `model_norm` nên dán từ Excel với thừa khoảng trắng, sai hoa
    thường, hay có dấu tiếng Việt đều khớp.
    """
    seen, cleaned, dupes = set(), [], []
    for raw in (models or []):
        # Bỏ None trước khi str(): str(None) ra chuỗi "None" và nó sẽ được tra
        # như một mã thật, rồi báo "không tìm thấy None" cho người dùng.
        if raw is None:
            continue
        original = str(raw).strip()
        norm = D.normalize_model(original)
        if not norm:
            continue
        if norm in seen:
            dupes.append(original)
            continue
        seen.add(norm)
        cleaned.append((original, norm))

    overflow = max(0, len(cleaned) - MAX_LOOKUP)
    cleaned = cleaned[:MAX_LOOKUP]

    found = {}
    keys = [n for _, n in cleaned]
    for i in range(0, len(keys), _CHUNK):
        chunk = keys[i:i + _CHUNK]
        holes = ",".join("?" * len(chunk))
        for row in conn.execute(
                f"SELECT * FROM products WHERE model_norm IN ({holes}) "
                "AND is_present = 1", chunk):
            found[row["model_norm"]] = _shape(row)

    rows, items, missing = [], [], []
    for original, norm in cleaned:
        hit = found.get(norm)
        rows.append({"input": original, "product": hit})
        if hit:
            items.append({"input": original, "product": hit})
        else:
            missing.append(original)

    return {
        "asked": len(cleaned),
        "rows": rows,
        "items": items,
        "missing": missing,
        "duplicates": dupes,
        "overflow": overflow,
    }


def facets(conn):
    """Giá trị có thật trong dữ liệu, để dựng các ô lọc."""
    def distinct(col):
        rows = conn.execute(
            f'SELECT "{col}" v, COUNT(*) n FROM products '
            f'WHERE is_present = 1 AND "{col}" IS NOT NULL '
            f'GROUP BY "{col}" ORDER BY n DESC', ()).fetchall()
        return [{"value": r["v"], "count": r["n"]} for r in rows]

    return {"brand": distinct("brand"),
            "category": distinct("category"),
            "series": distinct("series"),
            "sale_status": distinct("sale_status")}
