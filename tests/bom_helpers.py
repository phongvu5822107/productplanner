"""Tiện ích test khung BOM: DB danh mục MOCKUP (mã, giá, tồn bịa)."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app import db  # noqa: E402
from app.bom import doc, kho  # noqa: E402

MAU = Path(__file__).resolve().parent / "fixtures" / "bom" / "danh_muc_mau.json"
_COT = ("sku_id", "model", "brand", "category", "series", "product_name", "specs", "stock_mb",
        "stock_mn", "stock_total", "list_price", "price_dealer", "is_present")


def mo_db_danh_muc(tmp, nguon=None):
    """productplanner.db tạm chứa danh mục mockup + bom.db attach (bài học nạp sẵn)."""
    conn = db.open_db(Path(tmp) / "p.db", same_thread=False)
    for r in json.loads(Path(nguon or MAU).read_text(encoding="utf-8")):
        conn.execute(
            f"INSERT INTO products(model_norm, created_at, updated_at, {', '.join(_COT)}) "
            f"VALUES(?, '2026-10-03', '2026-10-03', {', '.join('?' * len(_COT))})",
            (db.normalize_model(r["model"]), *(r[k] for k in _COT)))
    conn.commit()
    kq = kho.attach(conn, Path(tmp) / "bom.db")
    assert kq == {"ok": True}, kq
    return conn


def dong(*items):
    """dong(("MCB 1P 20A 6kA", "", 5), "Shunt trip") → list[DongVao]."""
    out = []
    for i, it in enumerate(items, 1):
        ten, ma, sl = (it, "", None) if isinstance(it, str) else (list(it) + ["", None])[:3]
        out.append(doc.DongVao(stt=i, ten=ten, ma=ma or "", sl=sl or 1, co_sl=sl is not None))
    return out
