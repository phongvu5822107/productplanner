"""Việc cần làm (khung "Việc"): việc, nhật ký tiến độ, gắn mã, nhắc.

Dữ liệu nằm trong `data/todo.db` — một file riêng, nhưng được `ATTACH` vào
chính kết nối của `productplanner.db` dưới tên schema `todo`. Cách này giữ
nguyên ba điều: một kết nối, một `server._LOCK` cho mọi route, và handler vẫn
nhận `(conn, p)`; thêm vào đó có thể JOIN thẳng sang `main.products` để lấy
tên mã mà không phải ghép tay ở Python.

Luật của README vẫn đúng: `productplanner.db` xoá được và dựng lại từ Excel;
`todo.db` thì KHÔNG — đó là dữ liệu duy nhất của người dùng, phải sao lưu riêng.
`sku_id` trong `task_skus` là móc tới `products` nhưng không có khoá ngoại
xuyên file: DB dựng lại thì mã đã gắn hiện là "mã #id không còn" chứ không vỡ.

Mọi hàm ngày nhận `today` truyền vào; module này không gọi `date.today()` để
test tất định. Thời điểm lưu (`created_at`, `updated_at`, `touched_at`) là ISO
giờ máy, đến giây — xem `_tick` vì sao chúng luôn tăng ngặt.
"""
import re
import sqlite3
from datetime import datetime, timedelta
from pathlib import Path

from .db import DATA_DIR, ROOT

TODO_PATH = DATA_DIR / "todo.db"
TODOLIST_PATH = ROOT.parent / "TodoList.txt"
TODO_SCHEMA_VERSION = 1
SAP_HAN = 3
LAU_KHONG_DUNG = 14

STATUSES = ("todo", "doing", "done")
PRIORITIES = ("high", "normal", "low")

_SCHEMA = """
CREATE TABLE IF NOT EXISTS todo.tasks (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT NOT NULL CHECK (length(trim(title)) > 0),
  description TEXT,
  status      TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'doing', 'done')),
  priority    TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('high', 'normal', 'low')),
  due_date    TEXT,
  remind_date TEXT,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  touched_at  TEXT NOT NULL,
  done_at     TEXT
);
CREATE TABLE IF NOT EXISTS todo.task_logs (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id    INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  text       TEXT NOT NULL,
  created_at TEXT NOT NULL,
  edited_at  TEXT
);
CREATE INDEX IF NOT EXISTS todo.idx_task_logs_task ON task_logs(task_id, id);
CREATE TABLE IF NOT EXISTS todo.task_skus (
  task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  sku_id  INTEGER NOT NULL,
  PRIMARY KEY (task_id, sku_id)
);
CREATE INDEX IF NOT EXISTS todo.idx_task_skus_sku ON task_skus(sku_id);
CREATE TABLE IF NOT EXISTS todo.meta (
  key   TEXT PRIMARY KEY,
  value TEXT
);
"""

_last_path = None   # đường dẫn của lần attach gần nhất, để báo lỗi cho người dùng


class _Loi(Exception):
    """Lỗi do người dùng gửi sai: thông điệp tiếng Việt, trả về dạng {"error"}."""


# ---------------------------------------------------------------------------
# Thời gian
# ---------------------------------------------------------------------------

def _now():
    return datetime.now().replace(microsecond=0)


def _tick(prev=None):
    """Thời điểm mới dạng ISO đến giây, LUÔN lớn hơn `prev`.

    `updated_at` là phiên bản để chống ghi đè (máy tính + điện thoại): nếu hai
    lần sửa rơi cùng một giây mà cùng cho ra một chuỗi, bản sửa thứ hai mang
    `updated_at` cũ vẫn khớp và ghi đè im lặng. Nên khi đồng hồ chưa đi qua giây
    kế tiếp thì lấy `prev + 1 giây`. Người dùng sửa tay không bao giờ làm nó trôi
    đáng kể."""
    now = _now()
    if prev:
        try:
            truoc = datetime.fromisoformat(prev)
        except ValueError:
            truoc = None
        if truoc is not None and now <= truoc:
            now = truoc + timedelta(seconds=1)
    return now.isoformat(timespec="seconds")


# ---------------------------------------------------------------------------
# Nối todo.db
# ---------------------------------------------------------------------------

def _da_attach(conn):
    return any(r[1] == "todo" for r in conn.execute("PRAGMA database_list"))


def attach(conn, path=None, import_from=None):
    """ATTACH `todo.db` vào `conn` và dựng bảng. Không bao giờ ném: lỗi thì trả
    `{"ok": False, "error": ...}` và gỡ schema `todo` để `available()` là False —
    app vẫn chạy, chỉ khung Việc báo lỗi.

    `import_from`: file TodoList.txt để nhập một lần (xem import_todolist)."""
    global _last_path
    path = Path(path) if path else TODO_PATH
    _last_path = path
    try:
        conn.commit()   # ATTACH/DETACH không chạy được giữa một giao dịch
        if _da_attach(conn):
            conn.execute("DETACH DATABASE todo")
        path.parent.mkdir(parents=True, exist_ok=True)
        conn.execute("ATTACH DATABASE ? AS todo", (str(path),))
        conn.execute("PRAGMA foreign_keys = ON")   # ON DELETE CASCADE cần cờ này
        conn.executescript(_SCHEMA)
        conn.execute(
            "INSERT INTO todo.meta(key, value) VALUES('schema_version', ?) "
            "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
            (str(TODO_SCHEMA_VERSION),))
        conn.commit()
    except (sqlite3.Error, OSError) as exc:
        try:
            conn.rollback()
            if _da_attach(conn):
                conn.execute("DETACH DATABASE todo")
        except sqlite3.Error:
            pass
        return {"ok": False, "error": f"{type(exc).__name__}: {exc}"}
    return {"ok": True}


def available(conn):
    """Có schema `todo` và bảng `todo.tasks` đọc được?"""
    try:
        if not _da_attach(conn):
            return False
        conn.execute("SELECT 1 FROM todo.tasks LIMIT 1").fetchall()
        return True
    except sqlite3.Error:
        return False


# ---------------------------------------------------------------------------
# Kiểm tra dữ liệu gửi lên
# ---------------------------------------------------------------------------

_RE_NGAY = re.compile(r"\d{4}-\d{2}-\d{2}")


def _ngay(value, ten):
    """'' và None là không có ngày; còn lại phải đúng YYYY-MM-DD."""
    if value is None:
        return None
    s = str(value).strip()
    if not s:
        return None
    try:
        if not _RE_NGAY.fullmatch(s):
            raise ValueError(s)
        datetime.strptime(s, "%Y-%m-%d")
    except ValueError:
        raise _Loi(f"{ten} phải có dạng YYYY-MM-DD") from None
    return s


def _ma(value):
    if not isinstance(value, (list, tuple)):
        raise _Loi("Danh sách mã gắn phải là một mảng số")
    ids = []
    for x in value:
        if isinstance(x, bool) or not isinstance(x, int):
            raise _Loi("Mã gắn phải là số sku_id")
        if x not in ids:
            ids.append(x)
    return ids


def _chuan_hoa(data):
    """Chỉ giữ và kiểm các khoá CÓ MẶT trong `data` — khoá vắng nghĩa là "giữ
    nguyên", khác với None ("xoá")."""
    out = {}
    if "title" in data:
        title = str(data["title"] or "").strip()
        if not title:
            raise _Loi("Tên việc không được để trống")
        out["title"] = title
    if "description" in data:
        mo_ta = str(data["description"] or "").strip()
        out["description"] = mo_ta or None
    if "status" in data:
        if data["status"] not in STATUSES:
            raise _Loi("Trạng thái phải là todo, doing hoặc done")
        out["status"] = data["status"]
    if "priority" in data:
        if data["priority"] not in PRIORITIES:
            raise _Loi("Ưu tiên phải là high, normal hoặc low")
        out["priority"] = data["priority"]
    if "due_date" in data:
        out["due_date"] = _ngay(data["due_date"], "Hạn chót")
    if "remind_date" in data:
        out["remind_date"] = _ngay(data["remind_date"], "Ngày nhắc lại")
    if "sku_ids" in data:
        out["sku_ids"] = _ma(data["sku_ids"])
    return out


def _text(value, ten):
    s = str(value or "").strip()
    if not s:
        raise _Loi(f"{ten} không được để trống")
    return s


# ---------------------------------------------------------------------------
# Đọc
# ---------------------------------------------------------------------------

_COT_VIEC = ("id", "title", "description", "status", "priority", "due_date",
             "remind_date", "created_at", "updated_at", "touched_at", "done_at")


def _row_task(conn, task_id):
    return conn.execute("SELECT * FROM todo.tasks WHERE id = ?", (task_id,)).fetchone()


def _task_dict(conn, row, today):
    t = {k: row[k] for k in _COT_VIEC}
    # group/days/reason/remind_after_due do classify() điền (Task 2).
    t["group"], t["days"], t["reason"] = None, None, None
    t["remind_after_due"] = False
    tid = row["id"]
    t["log_count"] = conn.execute(
        "SELECT COUNT(*) FROM todo.task_logs WHERE task_id = ?", (tid,)).fetchone()[0]
    last = conn.execute(
        "SELECT text, created_at FROM todo.task_logs WHERE task_id = ? "
        "ORDER BY created_at DESC, id DESC LIMIT 1", (tid,)).fetchone()
    t["last_log"] = {"text": last["text"], "created_at": last["created_at"]} if last else None
    t["skus"] = [
        {"sku_id": r["sku_id"], "model": r["model"],
         "present": r["is_present"] == 1, "missing": r["pid"] is None}
        for r in conn.execute(
            "SELECT ts.sku_id AS sku_id, p.model AS model, p.is_present AS is_present, "
            "       p.sku_id AS pid "
            "FROM todo.task_skus ts LEFT JOIN main.products p ON p.sku_id = ts.sku_id "
            "WHERE ts.task_id = ? ORDER BY ts.rowid", (tid,))]
    return t


def _log_dict(row):
    return {k: row[k] for k in ("id", "task_id", "text", "created_at", "edited_at")}


def get_task(conn, task_id, today):
    row = _row_task(conn, task_id)
    if row is None:
        return {"error": "Không tìm thấy việc"}
    logs = conn.execute(
        "SELECT * FROM todo.task_logs WHERE task_id = ? ORDER BY created_at DESC, id DESC",
        (task_id,)).fetchall()
    return {"task": _task_dict(conn, row, today), "logs": [_log_dict(r) for r in logs]}


# ---------------------------------------------------------------------------
# Ghi: việc
# ---------------------------------------------------------------------------

def _ghi_ma(conn, task_id, sku_ids):
    conn.execute("DELETE FROM todo.task_skus WHERE task_id = ?", (task_id,))
    conn.executemany("INSERT INTO todo.task_skus(task_id, sku_id) VALUES(?, ?)",
                     [(task_id, s) for s in sku_ids])


def save_task(conn, data, today):
    """Không có `id` thì tạo; có `id` thì sửa và `data["updated_at"]` phải khớp
    DB (chống ghi đè). Khi sửa chỉ các khoá có mặt mới đổi."""
    try:
        patch = _chuan_hoa(data)
        task_id = data.get("id")
        if task_id in (None, ""):
            return _tao(conn, patch, today)
        return _sua(conn, task_id, data, patch, today)
    except _Loi as exc:
        return {"error": str(exc)}


def _tao(conn, patch, today):
    if "title" not in patch:
        raise _Loi("Tên việc không được để trống")
    status = patch.get("status", "todo")
    now = _tick()
    with conn:
        cur = conn.execute(
            "INSERT INTO todo.tasks(title, description, status, priority, due_date, "
            "remind_date, created_at, updated_at, touched_at, done_at) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (patch["title"], patch.get("description"), status,
             patch.get("priority", "normal"), patch.get("due_date"),
             patch.get("remind_date"), now, now, now,
             now if status == "done" else None))
        task_id = cur.lastrowid
        _ghi_ma(conn, task_id, patch.get("sku_ids", []))
    return {"task": _task_dict(conn, _row_task(conn, task_id), today)}


def _sua(conn, task_id, data, patch, today):
    row = _row_task(conn, task_id)
    if row is None:
        return {"error": "Không tìm thấy việc"}
    if "updated_at" not in data:
        return {"error": "Thiếu updated_at của việc đang sửa"}
    if data["updated_at"] != row["updated_at"]:
        return {"error": "Việc vừa được sửa ở nơi khác",
                "task": _task_dict(conn, row, today)}
    moi = {k: row[k] for k in ("title", "description", "status", "priority",
                               "due_date", "remind_date")}
    moi.update({k: v for k, v in patch.items() if k != "sku_ids"})
    done_at = row["done_at"]
    if moi["status"] != "done":
        done_at = None
    elif row["status"] != "done":
        done_at = _tick()
    with conn:
        cur = conn.execute(
            "UPDATE todo.tasks SET title = ?, description = ?, status = ?, priority = ?, "
            "due_date = ?, remind_date = ?, done_at = ?, updated_at = ?, touched_at = ? "
            "WHERE id = ? AND updated_at = ?",
            (moi["title"], moi["description"], moi["status"], moi["priority"],
             moi["due_date"], moi["remind_date"], done_at,
             _tick(row["updated_at"]), _tick(row["touched_at"]),
             task_id, row["updated_at"]))
        if cur.rowcount != 1:   # có ai chen vào giữa — không xảy ra dưới _LOCK, nhưng rẻ
            return {"error": "Việc vừa được sửa ở nơi khác",
                    "task": _task_dict(conn, _row_task(conn, task_id), today)}
        if "sku_ids" in patch:
            _ghi_ma(conn, task_id, patch["sku_ids"])
    return {"task": _task_dict(conn, _row_task(conn, task_id), today)}


def delete_task(conn, task_id):
    with conn:
        cur = conn.execute("DELETE FROM todo.tasks WHERE id = ?", (task_id,))
    if cur.rowcount == 0:
        return {"error": "Không tìm thấy việc"}
    return {"ok": True}


# ---------------------------------------------------------------------------
# Ghi: nhật ký
# ---------------------------------------------------------------------------

def _cham(conn, task_id):
    """Đánh dấu việc vừa được đụng tới — không đổi `updated_at`."""
    prev = conn.execute(
        "SELECT touched_at FROM todo.tasks WHERE id = ?", (task_id,)).fetchone()[0]
    conn.execute("UPDATE todo.tasks SET touched_at = ? WHERE id = ?",
                 (_tick(prev), task_id))


def add_log(conn, task_id, text, today):
    try:
        text = _text(text, "Dòng nhật ký")
    except _Loi as exc:
        return {"error": str(exc)}
    if _row_task(conn, task_id) is None:
        return {"error": "Không tìm thấy việc"}
    with conn:
        cur = conn.execute(
            "INSERT INTO todo.task_logs(task_id, text, created_at) VALUES (?, ?, ?)",
            (task_id, text, _now().isoformat(timespec="seconds")))
        _cham(conn, task_id)
    log = conn.execute("SELECT * FROM todo.task_logs WHERE id = ?", (cur.lastrowid,)).fetchone()
    return {"log": _log_dict(log), "task": _task_dict(conn, _row_task(conn, task_id), today)}


def _row_log(conn, log_id):
    return conn.execute("SELECT * FROM todo.task_logs WHERE id = ?", (log_id,)).fetchone()


def edit_log(conn, log_id, text, today):
    try:
        text = _text(text, "Dòng nhật ký")
    except _Loi as exc:
        return {"error": str(exc)}
    row = _row_log(conn, log_id)
    if row is None:
        return {"error": "Không tìm thấy dòng nhật ký"}
    with conn:
        conn.execute("UPDATE todo.task_logs SET text = ?, edited_at = ? WHERE id = ?",
                     (text, _now().isoformat(timespec="seconds"), log_id))
        _cham(conn, row["task_id"])
    return {"log": _log_dict(_row_log(conn, log_id)),
            "task": _task_dict(conn, _row_task(conn, row["task_id"]), today)}


def delete_log(conn, log_id, today):
    row = _row_log(conn, log_id)
    if row is None:
        return {"error": "Không tìm thấy dòng nhật ký"}
    with conn:
        conn.execute("DELETE FROM todo.task_logs WHERE id = ?", (log_id,))
        _cham(conn, row["task_id"])
    return {"task": _task_dict(conn, _row_task(conn, row["task_id"]), today)}
