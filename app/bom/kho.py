"""`data/bom.db`: lịch sử các lần bốc BOM, từng dòng, và bài học.

File riêng, `ATTACH … AS bom` vào kết nối chính như `todo.db` — một kết nối,
một khoá cho các route. Lần chạy nền thì mở kết nối riêng (`ket_noi_rieng`)
để không giữ khoá của server trong vài phút Claude chạy.

Không dựng lại được từ Excel: bài học là thứ người dùng đã duyệt tay.

Bài học là DỮ LIỆU mà bộ khớp mã đọc vào — không phải code. Bốn khuôn:
  ghi_nho     mã gốc / tên chuẩn hoá  → sku_id
  dong_nghia  cụm từ (chữ hoa)        → loại thiết bị
  mac_dinh    "<loại>.<thông số>"     → giá trị khi BOM không ghi
  giai_ma     regex trên mã gốc       → {thông số: giá trị}  ("$1" = nhóm bắt 1)
"""
import json
import re
import sqlite3
from datetime import datetime
from pathlib import Path

from ..db import DATA_DIR

BOM_PATH = DATA_DIR / "bom.db"
BOM_SCHEMA_VERSION = 1
KINDS = ("ghi_nho", "dong_nghia", "mac_dinh", "giai_ma")
_last_path = None

_SCHEMA = """
CREATE TABLE IF NOT EXISTS bom.meta (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS bom.runs (
    id INTEGER PRIMARY KEY, created_at TEXT NOT NULL, finished_at TEXT,
    kind TEXT NOT NULL, input_name TEXT, input_sha256 TEXT,
    status TEXT NOT NULL DEFAULT 'running', cham_toan_bo INTEGER NOT NULL DEFAULT 0,
    model TEXT, effort TEXT, claude_status TEXT,
    n_dong INTEGER, n_chac INTEGER, n_gui INTEGER, n_sua INTEGER, n_them INTEGER,
    diem REAL, nhan_xet TEXT, out_file TEXT, cost_usd REAL, error TEXT);
CREATE TABLE IF NOT EXISTS bom.lines (
    id INTEGER PRIMARY KEY, run_id INTEGER NOT NULL, stt TEXT NOT NULL,
    ten TEXT, ma_goc TEXT, hang_goc TEXT, dvt TEXT, sl REAL,
    script_sku INTEGER, script_status TEXT, muc TEXT, ghi_chu TEXT,
    final_sku INTEGER, nguon TEXT, ly_do TEXT, them_sau_stt INTEGER);
CREATE INDEX IF NOT EXISTS bom.lines_run ON lines(run_id);
CREATE TABLE IF NOT EXISTS bom.lessons (
    id INTEGER PRIMARY KEY, kind TEXT NOT NULL, khoa TEXT NOT NULL, gia_tri TEXT NOT NULL,
    status TEXT NOT NULL, nguon TEXT NOT NULL, so_lan INTEGER NOT NULL DEFAULT 1,
    ly_do TEXT, bang_chung TEXT NOT NULL DEFAULT '[]', thay_cho INTEGER,
    created_at TEXT NOT NULL, decided_at TEXT);
CREATE INDEX IF NOT EXISTS bom.lessons_khoa ON lessons(kind, khoa);
"""

_COT_RUN = ("finished_at", "kind", "input_name", "input_sha256", "status", "cham_toan_bo",
            "model", "effort", "claude_status", "n_dong", "n_chac", "n_gui", "n_sua",
            "n_them", "diem", "nhan_xet", "out_file", "cost_usd", "error")
_COT_DONG = ("stt", "ten", "ma_goc", "hang_goc", "dvt", "sl", "script_sku", "script_status",
             "muc", "ghi_chu", "final_sku", "nguon", "ly_do", "them_sau_stt")

# Luật-dữ-liệu có sẵn từ đợt thử nghiệm 02/10 (spec mục "Nạp sẵn").
_DN = {
    "MCCB": "MCCB", "APTOMAT KHỐI": "MCCB", "ÁPTÔMÁT KHỐI": "MCCB", "CB KHỐI": "MCCB",
    "MCB": "MCB", "CB TÉP": "MCB", "APTOMAT TÉP": "MCB", "ÁPTÔMÁT TÉP": "MCB",
    "RCBO": "RCBO", "RCCB": "RCCB", "ELCB": "ELCB",
    "CHỐNG GIẬT": "RCBO/RCCB", "CHỐNG RÒ": "RCBO/RCCB",
    "ACB": "ACB", "MÁY CẮT KHÔNG KHÍ": "ACB",
    "CONTACTOR": "Contactor", "KHỞI ĐỘNG TỪ": "Contactor",
    "SHUNT TRIP": "Shunt trip", "CUỘN CẮT": "Shunt trip",
    "BIẾN DÒNG": "CT", "TỤ BÙ": "Capacitor", "ĐIỀU KHIỂN TỤ BÙ": "Controller",
    "ĐÈN BÁO": "Indicator", "CHỐNG SÉT": "SPD",
    "ĐỒNG HỒ AMPE": "Ampe kế", "AMPE KẾ": "Ampe kế",
    "ĐỒNG HỒ VOLT": "Vôn kế", "ĐỒNG HỒ VÔN": "Vôn kế", "VÔN KẾ": "Vôn kế",
    "CHUYỂN MẠCH VOLT": "Chuyển mạch vôn", "CHUYỂN MẠCH VÔN": "Chuyển mạch vôn",
    "CÔNG TƠ": "Công tơ",
}
_MD = {"Contactor.tiep": "1NO+1NC", "Contactor.v": 220, "SPD.cuc": "3P+N", "Shunt trip.v": 220}
_GM = {  # Chint: catalogue NXM (bảng "Frame size code" của SHT), bảng giá NXC 2026
    r"^NXM-?(\d+)": {"loai": "MCCB", "khung_hang": "$1"},
    r"^NXBLE": {"loai": "RCBO"},
    r"^NXB-?\d": {"loai": "MCB"},
    r"^NXC-?\d": {"loai": "Contactor", "tiep": "1NO+1NC"},
    r"^SHT": {"loai": "Shunt trip"},
    r"^SHT-?M1\b": {"khung_hang": [63, 125]}, r"^SHT-?M2\b": {"khung_hang": [160]},
    r"^SHT-?M3\b": {"khung_hang": [250]}, r"^SHT-?M4\b": {"khung_hang": [400, 630]},
    r"^SHT-?M5\b": {"khung_hang": [800]}, r"^SHT-?M6\b": {"khung_hang": [1000]},
    r"^SHT-?M7\b": {"khung_hang": [1250, 1600]},
}
_NAP_SAN = ([("dong_nghia", k, v) for k, v in _DN.items()]
            + [("mac_dinh", k, v) for k, v in _MD.items()]
            + [("giai_ma", k, v) for k, v in _GM.items()])


def _bay_gio():
    return datetime.now().isoformat(timespec="seconds")


def _da_attach(conn):
    return any(r[1] == "bom" for r in conn.execute("PRAGMA database_list"))


def attach(conn, path=None):
    """ATTACH bom.db và dựng bảng. Không ném: lỗi → {"error": …} và gỡ schema."""
    global _last_path
    path = Path(path) if path else BOM_PATH
    _last_path = path
    try:
        conn.commit()
        if _da_attach(conn):
            conn.execute("DETACH DATABASE bom")
        path.parent.mkdir(parents=True, exist_ok=True)
        conn.execute("ATTACH DATABASE ? AS bom", (str(path),))
        conn.executescript(_SCHEMA)
        moi = conn.execute("SELECT value FROM bom.meta WHERE key='schema_version'").fetchone() is None
        conn.execute("INSERT INTO bom.meta(key, value) VALUES('schema_version', ?) "
                     "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                     (str(BOM_SCHEMA_VERSION),))
        if moi:
            for kind, khoa, gia_tri in _NAP_SAN:
                conn.execute(
                    "INSERT INTO bom.lessons(kind, khoa, gia_tri, status, nguon, created_at, decided_at) "
                    "VALUES(?,?,?,'da_duyet','co_san',?,?)",
                    (kind, khoa, json.dumps(gia_tri, ensure_ascii=False), _bay_gio(), _bay_gio()))
        # Lần chạy đang dở lúc app tắt: không ai hoàn tất nó nữa.
        conn.execute("UPDATE bom.runs SET status='failed', error='App tắt giữa chừng', "
                     "finished_at=? WHERE status='running'", (_bay_gio(),))
        conn.commit()
    except (sqlite3.Error, OSError) as exc:
        try:
            conn.rollback()
            if _da_attach(conn):
                conn.execute("DETACH DATABASE bom")
        except sqlite3.Error:
            pass
        return {"error": f"{type(exc).__name__}: {exc}"}
    return {"ok": True}


def duong_dan():
    return str(_last_path or BOM_PATH)


def available(conn):
    try:
        return _da_attach(conn) and conn.execute("SELECT 1 FROM bom.runs LIMIT 1").fetchall() is not None
    except sqlite3.Error:
        return False


def ket_noi_rieng(db_path, bom_path):
    """Kết nối mới cho luồng nền: productplanner.db + bom.db attach."""
    conn = sqlite3.connect(str(db_path), check_same_thread=False, timeout=30)
    conn.row_factory = sqlite3.Row
    conn.execute("ATTACH DATABASE ? AS bom", (str(bom_path),))
    return conn


# --------------------------------------------------------------------- bài học
def _dict(r):
    d = dict(r)
    d["gia_tri"] = json.loads(d["gia_tri"])
    d["bang_chung"] = json.loads(d["bang_chung"] or "[]")
    return d


def danh_sach(conn, status=None):
    sql = "SELECT * FROM bom.lessons"
    rows = conn.execute(sql + (" WHERE status=? ORDER BY id" if status else " ORDER BY id"),
                        (status,) if status else ()).fetchall()
    return [_dict(r) for r in rows]


def _mot(conn, id_):
    r = conn.execute("SELECT * FROM bom.lessons WHERE id=?", (id_,)).fetchone()
    return _dict(r) if r else None


def de_xuat(conn, kind, khoa, gia_tri, ly_do, bang_chung, nguon="claude"):
    """Đề xuất một bài học chờ duyệt (Claude, hoặc "tay" khi học từ Excel đã sửa).
    Xem vòng đời ở spec mục *Bài học*."""
    if kind not in KINDS:
        raise ValueError(f"Loại bài học lạ: {kind!r}")
    gt = json.dumps(gia_tri, ensure_ascii=False)
    cung = conn.execute("SELECT * FROM bom.lessons WHERE kind=? AND khoa=? ORDER BY id",
                        (kind, khoa)).fetchall()
    for r in cung:
        if r["gia_tri"] == gt:
            if r["status"] == "da_bo":
                return {"id": r["id"], "ket_qua": "bi_bo"}
            if r["status"] == "cho_duyet":
                bc = json.loads(r["bang_chung"] or "[]") + list(bang_chung)
                conn.execute("UPDATE bom.lessons SET so_lan=so_lan+1, bang_chung=? WHERE id=?",
                             (json.dumps(bc), r["id"]))
                conn.commit()
                return {"id": r["id"], "ket_qua": "tang_so_lan"}
            return {"id": r["id"], "ket_qua": "da_co"}
    cu = next((r["id"] for r in cung if r["status"] == "da_duyet"), None)
    cur = conn.execute(
        "INSERT INTO bom.lessons(kind, khoa, gia_tri, status, nguon, ly_do, bang_chung, thay_cho, created_at) "
        "VALUES(?,?,?,'cho_duyet',?,?,?,?,?)",
        (kind, khoa, gt, nguon, ly_do, json.dumps(list(bang_chung)), cu, _bay_gio()))
    conn.commit()
    return {"id": cur.lastrowid, "ket_qua": "sua_bai_cu" if cu else "moi"}


def quyet(conn, id_, duyet):
    b = _mot(conn, id_)
    if not b or b["status"] != "cho_duyet":
        return {"error": "Bài học không còn chờ duyệt"}
    conn.execute("UPDATE bom.lessons SET status=?, decided_at=? WHERE id=?",
                 ("da_duyet" if duyet else "da_bo", _bay_gio(), id_))
    if duyet and b["thay_cho"]:
        conn.execute("UPDATE bom.lessons SET status='tat', decided_at=? WHERE id=? AND status='da_duyet'",
                     (_bay_gio(), b["thay_cho"]))
    conn.commit()
    return _mot(conn, id_)


def them_tay(conn, kind, khoa, gia_tri):
    """Bài học người dùng tự nhập (đã kiểm hợp lệ ở tầng trên): duyệt luôn. Trùng khoá
    với bài đang dùng mà khác giá trị → bài cũ tắt. Trùng cả giá trị → bật lại bài đó."""
    if kind not in KINDS:
        raise ValueError(f"Loại bài học lạ: {kind!r}")
    gt, now = json.dumps(gia_tri, ensure_ascii=False), _bay_gio()
    cung = conn.execute("SELECT * FROM bom.lessons WHERE kind=? AND khoa=? ORDER BY id", (kind, khoa)).fetchall()
    trung = next((r for r in cung if r["gia_tri"] == gt), None)
    dang = [r["id"] for r in cung if r["status"] == "da_duyet" and (trung is None or r["id"] != trung["id"])]
    for i in dang:
        conn.execute("UPDATE bom.lessons SET status='tat', decided_at=? WHERE id=?", (now, i))
    if trung is not None:
        conn.execute("UPDATE bom.lessons SET status='da_duyet', decided_at=? WHERE id=?", (now, trung["id"]))
        id_ = trung["id"]
    else:
        id_ = conn.execute(
            "INSERT INTO bom.lessons(kind, khoa, gia_tri, status, nguon, ly_do, thay_cho, created_at, decided_at) "
            "VALUES(?,?,?,'da_duyet','tay','Nhập tay',?,?,?)",
            (kind, khoa, gt, dang[0] if dang else None, now, now)).lastrowid
    conn.commit()
    return _mot(conn, id_)


def xoa_bai_hoc(conn, id_):
    """Xoá hẳn một bài học (mọi trạng thái, kể cả nạp sẵn)."""
    if not _mot(conn, id_):
        return {"error": "Không còn bài học này"}
    conn.execute("UPDATE bom.lessons SET thay_cho=NULL WHERE thay_cho=?", (id_,))
    conn.execute("DELETE FROM bom.lessons WHERE id=?", (id_,))
    conn.commit()
    return {"ok": True}


def bat_tat(conn, id_, bat):
    b = _mot(conn, id_)
    if not b or b["status"] not in ("da_duyet", "tat"):
        return {"error": "Chỉ bật/tắt được bài học đã duyệt"}
    conn.execute("UPDATE bom.lessons SET status=?, decided_at=? WHERE id=?",
                 ("da_duyet" if bat else "tat", _bay_gio(), id_))
    conn.commit()
    return _mot(conn, id_)


# --------------------------------------------------------------------- lần chạy
def tao_run(conn, kind, input_name, input_sha256, cham_toan_bo, model, effort):
    cur = conn.execute(
        "INSERT INTO bom.runs(created_at, kind, input_name, input_sha256, cham_toan_bo, model, effort) "
        "VALUES(?,?,?,?,?,?,?)",
        (_bay_gio(), kind, input_name, input_sha256, int(bool(cham_toan_bo)), model, effort))
    conn.commit()
    return cur.lastrowid


def cap_nhat_run(conn, run_id, **cot):
    la = set(cot) - set(_COT_RUN)
    if la:
        raise ValueError(f"Cột lạ: {sorted(la)}")
    if not cot:
        return
    conn.execute(f"UPDATE bom.runs SET {', '.join(f'{k}=?' for k in cot)} WHERE id=?",
                 (*cot.values(), run_id))
    conn.commit()


def luu_dong(conn, run_id, dong):
    for d in dong:
        la = set(d) - set(_COT_DONG)
        if la:
            raise ValueError(f"Cột lạ: {sorted(la)}")
        conn.execute(f"INSERT INTO bom.lines(run_id, {', '.join(d)}) VALUES(?{', ?' * len(d)})",
                     (run_id, *(str(v) if k == "stt" else v for k, v in d.items())))
    conn.commit()


def xoa_run(conn, ids=None):
    """Xoá lần chạy (và dòng của nó). ids=None: xoá tất cả. → số lần đã xoá.
    File Excel trong outputs/ không đụng tới."""
    if ids is None:
        conn.execute("DELETE FROM bom.lines")
        n = conn.execute("DELETE FROM bom.runs").rowcount
    else:
        ids = [int(i) for i in ids]
        dau = ",".join("?" * len(ids))
        conn.execute(f"DELETE FROM bom.lines WHERE run_id IN ({dau})", ids)
        n = conn.execute(f"DELETE FROM bom.runs WHERE id IN ({dau})", ids).rowcount
    conn.commit()
    return n


def lich_su(conn, n=10):
    return [dict(r) for r in conn.execute("SELECT * FROM bom.runs ORDER BY id DESC LIMIT ?", (n,))]


def _luong_tu_long(rx):
    """Có nhóm bị lặp mà bên trong cũng có phép lặp — `(\\w+)+`, `(a*)*`: dạng gây
    quay lui hàm mũ (ReDoS) làm treo luồng bốc BOM."""
    mo, i = [], 0
    while i < len(rx):
        c = rx[i]
        if c == "\\":
            i += 2
            continue
        if c == "[":
            j = rx.find("]", i + 2)
            i = j + 1 if j > 0 else len(rx)
            continue
        if c == "(":
            mo.append(i)
        elif c == ")" and mo:
            s = mo.pop()
            if i + 1 < len(rx) and rx[i + 1] in "+*{":
                if re.search(r"[+*{]", re.sub(r"\\.", "", rx[s + 1:i])):
                    return True
        i += 1
    return False


def kiem_regex(khoa):
    """Regex của bài `giai_ma` dùng được không: biên dịch được, ≤ 200 ký tự, không
    lặp lồng lặp (chạy trên ≤ 60 ký tự đầu của mã gốc)."""
    if not isinstance(khoa, str) or len(khoa) > 200:
        return False
    try:
        re.compile(khoa)
    except re.error:
        return False
    return not _luong_tu_long(khoa)
