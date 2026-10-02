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
import unicodedata
from datetime import date, datetime, timedelta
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

    `import_from`: file TodoList.txt để nhập một lần (xem import_todolist). Dict
    trả về luôn có `imported`/`skipped` (0 khi không thử nhập), và `import_error`
    khi lần nhập hỏng — todo.db vẫn dùng được, `ok` vẫn True."""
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
    kq = {"ok": True, "imported": 0, "skipped": 0}
    if import_from is not None:
        kq.update(_nhap_neu_can(conn, import_from))
    return kq


def duong_dan():
    """Đường dẫn todo.db của lần attach gần nhất (hoặc mặc định) — cho thông báo lỗi."""
    return _last_path or TODO_PATH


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
#: Năm hợp lệ của mọi mốc ngày. Chromium (WebView2) bắn change với "0002-10-08"
#: khi người dùng đang gõ dở năm trong ô ngày — server là lớp chặn cuối.
NAM_TU, NAM_DEN = 2000, 2099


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
    if not NAM_TU <= int(s[:4]) <= NAM_DEN:
        raise _Loi(f"{ten} phải nằm trong các năm {NAM_TU}–{NAM_DEN}")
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
    t["group"], t["days"], t["reason"] = classify(t, today)
    # Nhắc nằm sau hạn chót: cho phép, card hiện chữ mờ "sau hạn chót".
    t["remind_after_due"] = bool(t["remind_date"] and t["due_date"]
                                 and t["remind_date"] > t["due_date"])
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
# Phân loại nhắc, tổng hợp, danh sách
# ---------------------------------------------------------------------------

def _ngay_cua(iso):
    return date.fromisoformat(iso[:10]) if iso else None


def classify(task, today):
    """(nhóm, số ngày, lý do) của một việc, tính theo `today`.

    Chỉ cho việc chưa `done`; một việc thuộc NHÓM ĐẦU TIÊN khớp:
      overdue  due_date < hôm nay                        days = số ngày trễ
      due      due_date = hôm nay, hoặc remind_date ≤ hôm nay    days = 0 (hạn hôm nay)
                                                           hoặc số ngày kể từ ngày nhắc
      soon     hôm nay < due_date ≤ hôm nay + SAP_HAN     days = số ngày còn lại
      stale    không có cả hai mốc và touched_at ≤ hôm nay − LAU_KHONG_DUNG
                                                           days = số ngày chưa đụng
      other    còn lại
    `reason` chỉ có ở nhóm due: "due" (hạn hôm nay) hoặc "remind" (do ngày nhắc)."""
    if task["status"] == "done":
        return "done", None, None
    due, remind = _ngay_cua(task["due_date"]), _ngay_cua(task["remind_date"])
    if due and due < today:
        return "overdue", (today - due).days, None
    if due and due == today:
        return "due", 0, "due"
    if remind and remind <= today:
        return "due", (today - remind).days, "remind"
    if due and due <= today + timedelta(days=SAP_HAN):
        return "soon", (due - today).days, None
    if not due and not remind:
        cham = _ngay_cua(task["touched_at"])
        if cham <= today - timedelta(days=LAU_KHONG_DUNG):
            return "stale", (today - cham).days, None
    return "other", None, None


def summary(conn, today):
    """Đếm theo nhóm trên mọi việc chưa xong. `need` = quá hạn + đến hạn."""
    dem = {"overdue": 0, "due": 0, "soon": 0, "stale": 0}
    mo = 0
    for r in conn.execute(
            "SELECT status, due_date, remind_date, touched_at FROM todo.tasks "
            "WHERE status != 'done'"):
        mo += 1
        nhom = classify(r, today)[0]
        if nhom in dem:
            dem[nhom] += 1
    return {**dem, "need": dem["overdue"] + dem["due"], "open": mo}


_LOC_TRANG_THAI = {"open": ("todo", "doing"), "todo": ("todo",),
                   "doing": ("doing",), "done": ("done",), "all": None}
_NHOM_LOC = ("overdue", "due", "soon", "stale", "other", "done")
_THU_TU_NHOM = {n: i for i, n in enumerate(_NHOM_LOC)}
_THU_TU_UU_TIEN = {"high": 0, "normal": 1, "low": 2}


def _khong_dau(s):
    s = unicodedata.normalize("NFD", str(s or "")).replace("đ", "d").replace("Đ", "D")
    return "".join(ch for ch in s if unicodedata.category(ch) != "Mn").casefold()


def _khoa_mac_dinh(t):
    """Nhóm → ưu tiên (high trước) → hạn chót (trống cuối) → tạo trước."""
    return (_THU_TU_NHOM[t["group"]], _THU_TU_UU_TIEN[t["priority"]],
            t["due_date"] is None, t["due_date"] or "", t["created_at"], t["id"])


def _sap_xep(items, order):
    if order == "due":
        items.sort(key=lambda t: (t["due_date"] is None, t["due_date"] or "",
                                  t["created_at"], t["id"]))
    elif order == "created":
        items.sort(key=lambda t: (t["created_at"], t["id"]), reverse=True)
    elif order == "touched":
        items.sort(key=lambda t: (t["touched_at"], t["id"]), reverse=True)
    else:
        items.sort(key=_khoa_mac_dinh)


def list_tasks(conn, today, *, status="open", priority=None, group=None, q=None,
               order="default"):
    """Danh sách việc đã lọc và sắp, kèm `summary` TOÀN BỘ (không theo bộ lọc —
    số "cần xử lý" trên tiêu đề không được nhảy theo ô lọc).

    status: open (todo+doing) | todo | doing | done | all
    group:  need (quá hạn + đến hạn) | overdue | due | soon | stale | other
    q:      khớp tên hoặc mô tả, không dấu, không phân biệt hoa thường; mọi từ
            trong q phải xuất hiện.
    order:  default | due | created (mới trước) | touched (mới trước)"""
    if status not in _LOC_TRANG_THAI:
        return {"error": "Bộ lọc trạng thái không hợp lệ"}
    if priority not in (None, "") and priority not in PRIORITIES:
        return {"error": "Bộ lọc ưu tiên không hợp lệ"}
    if group not in (None, "", "need") and group not in _NHOM_LOC:
        return {"error": "Bộ lọc nhóm nhắc không hợp lệ"}
    if order not in ("default", "due", "created", "touched"):
        return {"error": "Cách sắp không hợp lệ"}

    sql, where, params = "SELECT * FROM todo.tasks", [], []
    cac_trang_thai = _LOC_TRANG_THAI[status]
    if cac_trang_thai:
        where.append("status IN (%s)" % ",".join("?" * len(cac_trang_thai)))
        params += cac_trang_thai
    if priority:
        where.append("priority = ?")
        params.append(priority)
    if where:
        sql += " WHERE " + " AND ".join(where)
    tu = _khong_dau(q).split() if q else []

    items = []
    for row in conn.execute(sql, params).fetchall():
        nhom = classify(row, today)[0]
        if group == "need" and nhom not in ("overdue", "due"):
            continue
        if group and group != "need" and nhom != group:
            continue
        if tu:
            co = _khong_dau(f"{row['title']} {row['description'] or ''}")
            if not all(w in co for w in tu):
                continue
        items.append(_task_dict(conn, row, today))
    _sap_xep(items, order)
    return {"items": items, "total": len(items), "summary": summary(conn, today)}


def tasks_for_sku(conn, sku_id, today):
    """Việc CHƯA xong gắn mã này, sắp mặc định."""
    rows = conn.execute(
        "SELECT t.* FROM todo.tasks t JOIN todo.task_skus ts ON ts.task_id = t.id "
        "WHERE ts.sku_id = ? AND t.status != 'done'", (sku_id,)).fetchall()
    items = [_task_dict(conn, r, today) for r in rows]
    _sap_xep(items, "default")
    return items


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


def _chen(conn, patch):
    """INSERT một việc mới từ `patch` đã chuẩn hoá; trả `id`. Không commit — người
    gọi giữ giao dịch (save_task một việc, import_todolist cả file một lần)."""
    if "title" not in patch:
        raise _Loi("Tên việc không được để trống")
    status = patch.get("status", "todo")
    now = _tick()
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
    return task_id


def _tao(conn, patch, today):
    with conn:
        task_id = _chen(conn, patch)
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


# ---------------------------------------------------------------------------
# Nhập TodoList.txt (một lần)
# ---------------------------------------------------------------------------

_KHOA_NHAP = "imported_todolist"
#: Kết quả lần nhập ("nhập|bỏ") chờ giao diện đọc một lần — app chạy bằng pythonw
#: không có console, nên stderr không tới được người dùng.
_KHOA_BAO = "import_report"
_RE_DONG = re.compile(r"^-\s*(?P<ten>.+?)\s*\|\s*Tiến độ:\s*(?P<td>.*)$")


def _doc_todolist(path):
    """Nội dung file dạng chuỗi, hoặc None khi không có file. Notepad lưu BOM
    UTF-8 + CRLF: `utf-8-sig` bỏ BOM, `splitlines()` (người gọi) bỏ \\r. Byte hỏng
    thành U+FFFD thay vì làm hỏng cả lần nhập."""
    try:
        raw = Path(path).read_bytes()
    except FileNotFoundError:
        return None
    return unicodedata.normalize("NFC", raw.decode("utf-8-sig", errors="replace"))


def import_todolist(conn, path):
    """Nhập `TodoList.txt` thành việc: mỗi dòng `-<tên> | Tiến độ: <ghi chú>`.

    Ghi chú khác "chưa có" thành dòng nhật ký đầu của việc. Việc mới: todo,
    normal, không ngày. Dòng trống bị bỏ qua; dòng khác mẫu đếm vào `skipped`.
    Một giao dịch duy nhất, và `meta.imported_todolist` được ghi ngay trong đó —
    kể cả khi không có file — nên không bao giờ nhập lần hai. File gốc không bị sửa.

    Trả `{"imported", "skipped"}`; lỗi đọc/ghi → thêm `"import_error"`, không nhập
    gì và không ghi dấu (lần mở sau thử lại)."""
    try:
        text = _doc_todolist(path)
    except OSError as exc:
        return {"imported": 0, "skipped": 0, "import_error": f"{type(exc).__name__}: {exc}"}
    viec, bo = [], 0
    for dong in (text or "").splitlines():
        dong = dong.strip()
        if not dong:
            continue
        m = _RE_DONG.match(dong)
        if m is None:
            bo += 1
            continue
        td = " ".join(m.group("td").split())
        viec.append((m.group("ten"), None if not td or td.casefold() == "chưa có" else td))
    try:
        with conn:
            for ten, ghi_chu in viec:
                task_id = _chen(conn, {"title": ten})
                if ghi_chu:
                    conn.execute(
                        "INSERT INTO todo.task_logs(task_id, text, created_at) VALUES (?, ?, ?)",
                        (task_id, ghi_chu, _now().isoformat(timespec="seconds")))
            conn.execute(
                "INSERT INTO todo.meta(key, value) VALUES(?, ?) "
                "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                (_KHOA_NHAP, _now().isoformat(timespec="seconds")))
            if viec or bo:
                conn.execute(
                    "INSERT INTO todo.meta(key, value) VALUES(?, ?) "
                    "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                    (_KHOA_BAO, f"{len(viec)}|{bo}"))
    except sqlite3.Error as exc:
        return {"imported": 0, "skipped": 0, "import_error": f"{type(exc).__name__}: {exc}"}
    return {"imported": len(viec), "skipped": bo}


def pop_import_note(conn):
    """Kết quả lần nhập TodoList.txt `{"imported", "skipped"}` — trả đúng MỘT lần rồi
    xoá; không có gì để báo thì None."""
    row = conn.execute("SELECT value FROM todo.meta WHERE key = ?", (_KHOA_BAO,)).fetchone()
    if row is None:
        return None
    with conn:
        conn.execute("DELETE FROM todo.meta WHERE key = ?", (_KHOA_BAO,))
    try:
        nhap, bo = (int(x) for x in str(row[0]).split("|"))
    except ValueError:
        return None
    return {"imported": nhap, "skipped": bo}


def _nhap_neu_can(conn, path):
    """Chỉ nhập khi todo.db còn trống VÀ chưa từng thử nhập."""
    try:
        da_thu = conn.execute(
            "SELECT 1 FROM todo.meta WHERE key = ?", (_KHOA_NHAP,)).fetchone()
        co_viec = conn.execute("SELECT 1 FROM todo.tasks LIMIT 1").fetchone()
    except sqlite3.Error as exc:
        return {"import_error": f"{type(exc).__name__}: {exc}"}
    if da_thu or co_viec:
        return {}
    return import_todolist(conn, path)
