"""Định tuyến JSON. Mọi endpoint nhận POST, trả dict."""
from . import clone, columns as C, db as D, export, history, overview, search, stock, ui_settings


def meta(conn, _):
    return {
        "columns": [{"key": c.key, "label": c.label,
                     "full_label": C.FULL_LABELS[c.key], "kind": c.kind}
                    for c in C.CORE],
        "groups": [{"title": t, "keys": ks} for t, ks in C.GROUPS],
        "numeric_kinds": sorted(C.NUMERIC_KINDS),
        "source_path": D.get_setting(conn, "source_path", ""),
        "fts": D.has_fts5(conn),
    }


def status(conn, _):
    return history.stats(conn)


def do_search(conn, p):
    return search.search(conn,
                         query=p.get("query", ""),
                         filters=p.get("filters") or {},
                         limit=p.get("limit", 100),
                         offset=p.get("offset", 0),
                         order=p.get("order", "model"),
                         direction=p.get("direction", "asc"))


def do_lookup_many(conn, p):
    return search.lookup_many(conn, p.get("models") or [])


def do_facets(conn, _):
    return search.facets(conn)


def do_overview(conn, _):
    return overview.build(conn)


def do_missing_price(conn, p):
    return overview.missing_price_items(conn, p.get("limit", 40), p.get("offset", 0))


def do_duplicates(conn, _):
    return overview.duplicates(conn)


def do_stock(conn, p):
    return stock.list_stock(conn, p.get("q"), p.get("order", "total"),
                            p.get("direction", "desc"), p.get("limit", 40),
                            p.get("offset", 0), p.get("filters") or {})


def product(conn, p):
    item = search.get(conn, p["sku_id"])
    if not item:
        return {"error": "Không tìm thấy SKU"}
    return {"product": item,
            "history": history.sku_history(conn, p["sku_id"]),
            "stock_history": stock.sku_stock_history(conn, p["sku_id"])}


def runs(conn, p):
    return {"items": history.runs(conn, p.get("limit"), p.get("offset", 0))}


def run_detail(conn, p):
    detail = history.run_detail(conn, p["run_id"])
    return detail or {"error": "Không tìm thấy lần chạy"}


def clone_now(conn, p):
    result = clone.run(conn,
                       source_path=p.get("source_path"),
                       trigger="manual",
                       force=bool(p.get("force")))
    return {"run": result}


def set_source(conn, p):
    D.set_setting(conn, "source_path", p.get("source_path", ""))
    conn.commit()
    return {"source_path": D.get_setting(conn, "source_path")}


def do_export(conn, p):
    # ValueError ở đây là dữ liệu người dùng gửi sai (chưa chọn nhóm, tên nhóm
    # lạ), không phải sự cố máy chủ. Trả về {"error": ...} để handle() đổi
    # thành HTTP 400 kèm câu đọc được, thay vì 500 "ValueError: ...".
    try:
        return _do_export(conn, p)
    except ValueError as exc:
        return {"error": str(exc)}


def _do_export(conn, p):
    return export.build(
        conn,
        sku_ids=p.get("sku_ids"),
        query=p.get("query"),
        filters=p.get("filters"),
        order=p.get("order"),
        direction=p.get("direction"),
        models=p.get("models"),
        groups=p.get("groups"),
    )


def do_open_export(conn, p):
    # ValueError bắt riêng để ra HTTP 400 kèm thông báo đọc được, thay vì rơi
    # xuống handler chung và thành 500 "ValueError: ...".
    try:
        export.open_in_explorer(p.get("file"))
    except ValueError as exc:
        return {"error": str(exc)}
    return {"ok": True}


def do_ui_settings(conn, _):
    return {"values": ui_settings.read_all(conn)}


def do_ui_settings_set(conn, p):
    # Một khoá sai là cả lần gọi bị từ chối, không ghi gì. ValueError mang lý
    # do đọc được, trả 400 để client hiện đúng câu đó thay vì "Lỗi HTTP 500".
    try:
        return {"values": ui_settings.apply(conn, p.get("values"))}
    except ValueError as exc:
        return {"error": str(exc)}


ROUTES = {
    "meta": meta,
    "status": status,
    "search": do_search,
    "lookup_many": do_lookup_many,
    "facets": do_facets,
    "overview": do_overview,
    "missing_price": do_missing_price,
    "duplicates": do_duplicates,
    "stock": do_stock,
    "product": product,
    "runs": runs,
    "run_detail": run_detail,
    "clone_now": clone_now,
    "set_source": set_source,
    "export": do_export,
    "open_export": do_open_export,
    "ui_settings": do_ui_settings,
    "ui_settings_set": do_ui_settings_set,
}


def handle(conn, name, payload):
    fn = ROUTES.get(name)
    if not fn:
        return {"error": f"Không có endpoint '{name}'"}, 404
    try:
        ket_qua = fn(conn, payload or {})
        # Hàm trả về {"error": ...} là lỗi do người dùng gửi sai, không phải
        # sự cố máy chủ. Trả 200 kèm error thì client phải đoán, và mọi thứ
        # nhìn như thành công trong tab Network.
        if isinstance(ket_qua, dict) and ket_qua.get("error"):
            return ket_qua, 400
        return ket_qua, 200
    except KeyError as exc:
        return {"error": f"Thiếu tham số {exc}"}, 400
    except Exception as exc:                                  # noqa: BLE001
        return {"error": f"{type(exc).__name__}: {exc}"}, 500
