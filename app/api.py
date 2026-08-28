"""Định tuyến JSON. Mọi endpoint nhận POST, trả dict."""
from . import clone, columns as C, db as D, history, overview, search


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


def product(conn, p):
    item = search.get(conn, p["sku_id"])
    if not item:
        return {"error": "Không tìm thấy SKU"}
    return {"product": item, "history": history.sku_history(conn, p["sku_id"])}


def runs(conn, p):
    return {"items": history.runs(conn, p.get("limit", 50), p.get("offset", 0))}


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


ROUTES = {
    "meta": meta,
    "status": status,
    "search": do_search,
    "lookup_many": do_lookup_many,
    "facets": do_facets,
    "overview": do_overview,
    "missing_price": do_missing_price,
    "duplicates": do_duplicates,
    "product": product,
    "runs": runs,
    "run_detail": run_detail,
    "clone_now": clone_now,
    "set_source": set_source,
}


def handle(conn, name, payload):
    fn = ROUTES.get(name)
    if not fn:
        return {"error": f"Không có endpoint '{name}'"}, 404
    try:
        return fn(conn, payload or {}), 200
    except KeyError as exc:
        return {"error": f"Thiếu tham số {exc}"}, 400
    except Exception as exc:                                  # noqa: BLE001
        return {"error": f"{type(exc).__name__}: {exc}"}, 500
