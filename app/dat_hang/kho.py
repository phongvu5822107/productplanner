"""`data/dat_hang.db`: các lần xuất phiếu của khung Đặt hàng.

File riêng, `ATTACH … AS dh` vào kết nối chính như `todo.db`/`bom.db`. Không
dựng lại được từ Excel. Chỉ ghi khi bấm Xuất — Review không lưu gì.

"Đặt lần trước" của một mã = SL đặt của dòng `trong_phieu = 1` ở lần xuất gần
nhất có mã đó. Chỉ để tham khảo, KHÔNG cộng vào hàng khả dụng (spec Q14).
"""
import sqlite3
from datetime import datetime
from pathlib import Path

from ..db import DATA_DIR

DH_PATH = DATA_DIR / "dat_hang.db"
DH_SCHEMA_VERSION = 1
_last_path = None

_SCHEMA = """
CREATE TABLE IF NOT EXISTS dh.meta (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS dh.lan (
    id INTEGER PRIMARY KEY, xuat_luc TEXT NOT NULL, ngay_phieu TEXT NOT NULL,
    thang_plan INTEGER NOT NULL, nguoi_de_nghi TEXT,
    so_dong INTEGER, so_du INTEGER, so_thieu INTEGER, so_moi INTEGER,
    file_trinh_chieu TEXT, file_trinh_ky TEXT, file_check_erp TEXT);
CREATE TABLE IF NOT EXISTS dh.dong (
    id INTEGER PRIMARY KEY, lan_id INTEGER NOT NULL, stt INTEGER, ma_nhap TEXT,
    sku_id INTEGER, plan REAL, ton REAL, dang_ve REAL, giu REAL, kha_dung REAL,
    ban_1 REAL, ban_2 REAL, ban_3 REAL, den TEXT, sl_dat REAL,
    trong_phieu INTEGER NOT NULL DEFAULT 0, ly_do TEXT);
CREATE INDEX IF NOT EXISTS dh.dong_sku ON dong(sku_id, lan_id);
"""
_FILES = ("trinh_chieu", "trinh_ky", "check_erp")


def _da_attach(conn):
    return any(r[1] == "dh" for r in conn.execute("PRAGMA database_list"))


def attach(conn, path=None):
    """ATTACH dat_hang.db và dựng bảng. Không ném: lỗi → {"error": …}."""
    global _last_path
    path = Path(path) if path else DH_PATH
    _last_path = path
    try:
        conn.commit()
        if _da_attach(conn):
            conn.execute("DETACH DATABASE dh")
        path.parent.mkdir(parents=True, exist_ok=True)
        conn.execute("ATTACH DATABASE ? AS dh", (str(path),))
        conn.executescript(_SCHEMA)
        conn.execute("INSERT INTO dh.meta(key, value) VALUES('schema_version', ?) "
                     "ON CONFLICT(key) DO UPDATE SET value = excluded.value", (str(DH_SCHEMA_VERSION),))
        conn.commit()
    except (sqlite3.Error, OSError) as exc:
        try:
            conn.rollback()
            if _da_attach(conn):
                conn.execute("DETACH DATABASE dh")
        except sqlite3.Error:
            pass
        return {"error": f"{type(exc).__name__}: {exc}"}
    return {"ok": True}


def duong_dan():
    return str(_last_path or DH_PATH)


def available(conn):
    try:
        return _da_attach(conn) and conn.execute("SELECT 1 FROM dh.lan LIMIT 1").fetchall() is not None
    except sqlite3.Error:
        return False


def luu_lan(conn, meta, dong):
    """Ghi một lần xuất + mọi dòng của nó. Trả id lần."""
    f = meta.get("files") or {}
    with conn:
        cur = conn.execute(
            "INSERT INTO dh.lan(xuat_luc, ngay_phieu, thang_plan, nguoi_de_nghi, so_dong, so_du, "
            "so_thieu, so_moi, file_trinh_chieu, file_trinh_ky, file_check_erp) "
            "VALUES(?,?,?,?,?,?,?,?,?,?,?)",
            (datetime.now().isoformat(timespec="seconds"), meta["ngay_phieu"], meta["thang_plan"],
             meta.get("nguoi_de_nghi"), meta.get("so_dong"), meta.get("so_du"), meta.get("so_thieu"),
             meta.get("so_moi"), *(f.get(k) for k in _FILES)))
        lan_id = cur.lastrowid
        conn.executemany(
            "INSERT INTO dh.dong(lan_id, stt, ma_nhap, sku_id, plan, ton, dang_ve, giu, kha_dung, "
            "ban_1, ban_2, ban_3, den, sl_dat, trong_phieu, ly_do) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            [(lan_id, d.get("stt"), d.get("ma_nhap"), d.get("sku_id"), d.get("plan"), d.get("ton"),
              d.get("dang_ve"), d.get("giu"), d.get("kha_dung"),
              *((list(d.get("ban") or []) + [None] * 3)[:3]),
              d.get("den"), d.get("sl_dat"), 1 if d.get("trong_phieu") else 0, d.get("ly_do"))
             for d in dong])
    return lan_id


def xoa_lan(conn, ids=None):
    """Xoá các lần xuất `ids` (None = tất cả) cùng mọi dòng của chúng. Trả số lần đã xoá."""
    with conn:
        if ids is None:
            conn.execute("DELETE FROM dh.dong")
            return conn.execute("DELETE FROM dh.lan").rowcount
        ids = [int(i) for i in ids]
        if not ids:
            return 0
        holes = ",".join("?" * len(ids))
        conn.execute(f"DELETE FROM dh.dong WHERE lan_id IN ({holes})", ids)
        return conn.execute(f"DELETE FROM dh.lan WHERE id IN ({holes})", ids).rowcount


def lich_su(conn, n=10):
    rows = conn.execute("SELECT * FROM dh.lan ORDER BY id DESC LIMIT ?", (n,)).fetchall()
    ra = []
    for r in rows:
        d = {k: r[k] for k in r.keys() if not k.startswith("file_")}
        d["files"] = {k: r[f"file_{k}"] for k in _FILES}
        ra.append(d)
    return ra


def dat_lan_truoc(conn, sku_ids):
    ids = [int(i) for i in sku_ids if i is not None]
    ra = {}
    for i in range(0, len(ids), 400):
        chunk = ids[i:i + 400]
        holes = ",".join("?" * len(chunk))
        for r in conn.execute(
                f"SELECT d.sku_id, d.sl_dat, l.ngay_phieu FROM dh.dong d JOIN dh.lan l ON l.id = d.lan_id "
                f"WHERE d.trong_phieu = 1 AND d.sku_id IN ({holes}) ORDER BY l.id", chunk):
            ra[r["sku_id"]] = {"sl": r["sl_dat"], "ngay": r["ngay_phieu"]}   # lần sau đè lần trước
    return ra
