"""Định tuyến JSON. Mọi endpoint nhận POST, trả dict."""
import base64
import binascii
import json
import math
import re
import shlex
import sqlite3
import subprocess
import threading
from datetime import date
from pathlib import Path

from . import (clone, columns as C, db as D, export, history, overview, pl, search, stock,
               todo, ui_settings)
import tempfile

from .bom import (chay as bom_chay, cham as bom_cham, claude as bom_claude, hoc as bom_hoc,
                  kho as bom_kho, khop as bom_khop, ung_vien as bom_ung_vien)
from .dat_hang import kho as dh_kho, tinh as dh_tinh, xuat as dh_xuat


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


def _hom_nay():
    """Một chỗ duy nhất đọc đồng hồ cho khung Việc — test vá hàm này."""
    return date.today()


def _tom_tat_viec(conn):
    """Số liệu khung Việc cho Tổng quan, hoặc None. Việc hỏng không được làm
    hỏng cả Tổng quan: todo.db là phần phụ, products mới là phần chính."""
    if not todo.available(conn):
        return None
    try:
        return todo.summary(conn, _hom_nay())
    except sqlite3.Error:
        return None


def do_overview(conn, _):
    ket_qua = overview.build(conn)
    ket_qua["todo"] = _tom_tat_viec(conn)
    return ket_qua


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
    # Luôn clone từ đường dẫn đã lưu. KHÔNG nhận đường dẫn trong payload: route
    # này mở cho điện thoại qua Tailscale, và một đường dẫn tuỳ ý biến nó thành
    # công cụ dò file trên máy ("Không tìm thấy file: …" là câu trả lời). Đổi
    # đường dẫn đi qua set_source — chỉ tại máy.
    result = clone.run(conn, trigger="manual", force=bool(p.get("force")))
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
        cols=p.get("cols"),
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


# ---------------------------------------------------------------------------
# Tailscale — công tắc "Truy cập từ xa"
#
# Gọi đúng lệnh `tailscale` trong PATH, ẩn cửa sổ, luôn có timeout. KHÔNG tự
# tìm hay tự mở tailscale.exe: Tailscale chưa mở thì nói cho người dùng biết,
# việc mở app là của họ. Ba route này không đụng DB — server chạy chúng ngoài
# khoá (một lệnh có thể mất vài giây) và chặn khi request đi qua chính
# `tailscale serve` (tắt công tắc từ xa là tự cắt đường vào của mình).
# ---------------------------------------------------------------------------

#: Cổng được chia sẻ. Phải bằng server.PORT — test canh (không import server ở
#: đây vì server import api).
CONG = 8760

#: Route chỉ-máy-tính KHÔNG đụng DB: server chặn request qua `tailscale serve`
#: (403) và chạy ngoài _LOCK. open_export bật Explorer trên máy chủ — người xem
#: từ xa không thấy cửa sổ đó, chỉ người ngồi tại máy mới cần.
LOCAL_ONLY = {"tailscale_status", "tailscale_on", "tailscale_off", "bom_check", "bom_claude_login",
              "open_export"}

#: Route chỉ-máy-tính CÓ đụng DB: server chặn như LOCAL_ONLY rồi chạy dưới _LOCK.
#: set_source đổi file Excel mà clone đọc; export ghi file vào outputs/ của máy
#: chủ — điện thoại không lấy được file đó về. Khung BOM, khung Đặt hàng
#: (dat_hang_*) và khung P&L (pl_*) chỉ có trên máy tính.
LOCAL_DB = {"set_source", "export",
            "bom_start", "bom_status", "bom_cancel", "bom_lessons", "bom_lesson_decide",
            "bom_lesson_toggle", "bom_history", "bom_open", "bom_history_delete", "bom_lesson_delete",
            "bom_lesson_add", "bom_learn", "bom_codes",
            "dat_hang_review", "dat_hang_xuat", "dat_hang_lich_su", "dat_hang_mo", "dat_hang_xoa_lan",
            "pl_tinh", "pl_xuat", "pl_mo"}

#: Gỡ ĐÚNG handler tool đặt (`serve --bg` mặc định lên HTTPS 443) — không
#: `serve reset`, vì reset xoá cả mọi chia sẻ khác người dùng tự đặt.
_GO_CHIA_SE = ("serve", "--https=443", "off")

#: Cửa sổ đang đóng: lệnh bật đang chạy dở phải dừng trước khi chia sẻ.
_DANG_DONG = threading.Event()

TS_CHUA_CAI = "Chưa cài Tailscale, hoặc lệnh `tailscale` không có trong PATH."
TS_CHUA_MO = "Tailscale chưa mở — hãy mở app Tailscale rồi bật lại."
TS_CHUA_DANG_NHAP = "Tailscale chưa đăng nhập — mở app Tailscale để đăng nhập."
TS_DANG_NGAT = "Tailscale đang ngắt kết nối."
TS_QUA_GIO = "Tailscale không phản hồi kịp — mở app Tailscale kiểm tra."

_CHUA_CHAY = re.compile(r"failed to connect to local tailscale|doesn't appear to be running"
                        r"|is tailscale running", re.I)


class _TsLoi(Exception):
    """Lỗi đã dịch sẵn ra câu cho người dùng."""


def _chu(b):
    if b is None:
        return ""
    return b.decode("utf-8", "replace") if isinstance(b, bytes) else str(b)


def _ts_run(args, timeout):
    """Chạy `tailscale <args>`. Trả (mã thoát, stdout, stderr). Ném
    FileNotFoundError (không có lệnh) hoặc subprocess.TimeoutExpired."""
    kq = subprocess.run(["tailscale", *args], capture_output=True, timeout=timeout,
                        creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
    return kq.returncode, _chu(kq.stdout), _chu(kq.stderr)


def _goi(args, timeout=10):
    """_ts_run nhưng dịch lỗi hạ tầng ra _TsLoi. Timeout để người gọi tự xử
    khi cần đọc output một phần (xem tailscale_on)."""
    try:
        code, out, err = _ts_run(list(args), timeout)
    except FileNotFoundError:
        raise _TsLoi(TS_CHUA_CAI) from None
    if code != 0 and _CHUA_CHAY.search(out + err):
        raise _TsLoi(TS_CHUA_MO)
    return code, out, err


def _co_proxy_toi_cong(node):
    """Tìm trong JSON của `serve status` một Proxy trỏ tới cổng của tool."""
    if isinstance(node, dict):
        for k, v in node.items():
            if k == "Proxy" and isinstance(v, str) and re.search(rf":{CONG}\b", v):
                return True
            if _co_proxy_toi_cong(v):
                return True
    elif isinstance(node, list):
        return any(_co_proxy_toi_cong(v) for v in node)
    return False


def _trang_thai(timeout=5):
    """(BackendState, url hoặc None, đang chia sẻ cổng?). Ném _TsLoi."""
    try:
        code, out, err = _goi(("status", "--json"), timeout)
    except subprocess.TimeoutExpired:
        raise _TsLoi(TS_QUA_GIO) from None
    if code != 0:
        raise _TsLoi((err or out).strip() or TS_CHUA_MO)
    try:
        d = json.loads(out)
    except ValueError:
        raise _TsLoi("Tailscale trả về trạng thái không đọc được.") from None
    state = d.get("BackendState") or ""
    dns = ((d.get("Self") or {}).get("DNSName") or "").rstrip(".")
    url = f"https://{dns}" if dns else None
    chia_se = False
    if state == "Running":
        try:
            c2, o2, _ = _goi(("serve", "status", "--json"), timeout)
            chia_se = c2 == 0 and _co_proxy_toi_cong(json.loads(o2 or "{}"))
        except (subprocess.TimeoutExpired, ValueError):
            chia_se = False
    return state, url, chia_se


def _ly_do(state):
    if state in ("NeedsLogin", "NeedsMachineAuth"):
        return TS_CHUA_DANG_NHAP
    if state == "Stopped":
        return TS_DANG_NGAT
    if state == "Running":
        return None
    return "Tailscale đang khởi động — đợi vài giây rồi thử lại."


def tailscale_status(conn, _p):
    try:
        state, url, chia_se = _trang_thai()
    except _TsLoi as e:
        return {"on": False, "url": None, "problem": str(e)}
    on = state == "Running" and chia_se
    return {"on": on, "url": url if on else None, "problem": None if on else _ly_do(state)}


def _up():
    """`tailscale up`. Tailscale đòi nhắc lại mọi cờ không mặc định (thường là
    --unattended bật từ app) thì chạy lại ĐÚNG dòng nó gợi ý, một lần."""
    try:
        code, out, err = _goi(("up",), 20)
        if code != 0 and "non-default flags" in out + err:
            dong = [l.strip() for l in (out + err).splitlines()
                    if l.strip().startswith("tailscale up")]
            if dong:
                code, out, err = _goi(shlex.split(dong[-1])[1:], 20)
    except subprocess.TimeoutExpired:
        raise _TsLoi(TS_QUA_GIO) from None
    if code != 0:
        raise _TsLoi(f"Tailscale không kết nối được: {(err or out).strip()}")


def tailscale_on(conn, _p):
    try:
        if _DANG_DONG.is_set():
            return {"error": "Product Planner đang đóng."}
        state, _, _ = _trang_thai()
        if state in ("NeedsLogin", "NeedsMachineAuth"):
            # `tailscale up` lúc này TREO chờ đăng nhập — không được gọi.
            return {"error": TS_CHUA_DANG_NHAP}
        if state != "Running":
            _up()
        if _DANG_DONG.is_set():
            return {"error": "Product Planner đang đóng."}
        try:
            code, out, err = _goi(("serve", "--bg", str(CONG)), 20)
        except subprocess.TimeoutExpired as e:
            # Mạng chưa bật HTTPS: Tailscale in link bật rồi đứng chờ.
            link = re.search(r"https://login\.tailscale\.com/\S+", _chu(e.output))
            if link:
                return {"error": "Mạng Tailscale chưa bật HTTPS cho Serve — mở link này "
                                 f"để bật rồi bật lại công tắc: {link.group(0)}"}
            raise _TsLoi(TS_QUA_GIO) from None
        if code != 0:
            link = re.search(r"https://login\.tailscale\.com/\S+", out + err)
            raise _TsLoi(f"Không chia sẻ được cổng {CONG}: "
                         + (link.group(0) if link else (err or out).strip()))
        state, url, chia_se = _trang_thai()
        if state == "Running" and chia_se:
            return {"on": True, "url": url}
        return {"error": _ly_do(state) or f"Tailscale chưa chia sẻ được cổng {CONG}."}
    except _TsLoi as e:
        return {"error": str(e)}


def tailscale_off(conn, _p):
    try:
        _, _, chia_se = _trang_thai()
        if chia_se:
            code, out, err = _goi(_GO_CHIA_SE, 10)
            if code != 0:
                # Gỡ hỏng mà vẫn ngắt thì lần sau bật Tailscale ở khay, tool tự
                # bị chia sẻ lại mà không ai bấm công tắc.
                return {"error": f"Không gỡ được chia sẻ: {(err or out).strip()}"}
        code, out, err = _goi(("down",), 10)
        if code != 0:
            return {"error": f"Không ngắt được Tailscale: {(err or out).strip()}"}
        return {"on": False}
    except subprocess.TimeoutExpired:
        return {"error": TS_QUA_GIO}
    except _TsLoi as e:
        return {"error": str(e)}


def tailscale_close():
    """Cho desktop.py gọi sau khi cửa sổ đóng: đang chia sẻ thì gỡ + ngắt.
    Đang thoát — mọi lỗi nuốt im, không được làm hỏng hay treo việc thoát.
    Bật cờ _DANG_DONG để một lệnh bật đang chạy dở dừng trước khi chia sẻ;
    desktop.py gọi hàm này cả trước lẫn sau server.stop() để bắt nốt trường
    hợp lệnh đó đã kịp chia sẻ."""
    _DANG_DONG.set()
    try:
        state, _, chia_se = _trang_thai(timeout=5)
        if state == "Running" and chia_se:
            _goi(_GO_CHIA_SE, 5)
            _goi(("down",), 5)
    except Exception:                                         # noqa: BLE001
        pass


# --- Khung Việc: mọi route đòi todo.db đang nối (xem todo.attach) ---------------

def _can_todo(fn):
    def route(conn, p):
        if not todo.available(conn):
            return {"error": f"Không mở được todo.db ({todo.duong_dan()})"}
        return fn(conn, p)
    route.__name__ = fn.__name__
    return route


_LOC_VIEC = ("status", "priority", "group", "q", "order")


@_can_todo
def do_todo_list(conn, p):
    # Client gửi null/"" cho bộ lọc đang tắt — bỏ đi để list_tasks dùng mặc định.
    loc = {k: p[k] for k in _LOC_VIEC if p.get(k) not in (None, "")}
    res = todo.list_tasks(conn, _hom_nay(), **loc)
    if "error" not in res:
        # Kết quả nhập TodoList.txt lần đầu: giao diện toast đúng một lần.
        res["import_note"] = todo.pop_import_note(conn)
    return res


@_can_todo
def do_todo_get(conn, p):
    return todo.get_task(conn, p["id"], _hom_nay())


@_can_todo
def do_todo_save(conn, p):
    return todo.save_task(conn, p["task"], _hom_nay())


@_can_todo
def do_todo_delete(conn, p):
    return todo.delete_task(conn, p["id"])


@_can_todo
def do_todo_log_add(conn, p):
    return todo.add_log(conn, p["task_id"], p.get("text"), _hom_nay())


@_can_todo
def do_todo_log_edit(conn, p):
    return todo.edit_log(conn, p["id"], p.get("text"), _hom_nay())


@_can_todo
def do_todo_log_delete(conn, p):
    return todo.delete_log(conn, p["id"], _hom_nay())


@_can_todo
def do_todo_for_sku(conn, p):
    return {"items": todo.tasks_for_sku(conn, p["sku_id"], _hom_nay())}


@_can_todo
def do_todo_summary(conn, _):
    return todo.summary(conn, _hom_nay())


# --- Khung BOM: chỉ dùng trên máy chạy tool (server chặn qua _tai_may) ---------

def _can_bom(fn):
    def route(conn, p):
        if not bom_kho.available(conn):
            return {"error": f"Không mở được bom.db ({bom_kho.duong_dan()})"}
        return fn(conn, p)
    route.__name__ = fn.__name__
    return route


def do_bom_check(conn, _p):
    return bom_claude.kiem_tra()


def do_bom_claude_login(conn, _p):
    # Mở cửa sổ `claude auth login` trên máy chạy tool — chỉ tại máy (LOCAL_ONLY).
    return bom_claude.mo_dang_nhap()


@_can_bom
def do_bom_start(conn, p):
    duong = {r[1]: r[2] for r in conn.execute("PRAGMA database_list")}
    du_lieu = None
    if p.get("du_lieu_b64") is not None:
        try:
            du_lieu = base64.b64decode(p["du_lieu_b64"], validate=True)
        except (binascii.Error, ValueError, TypeError):
            return {"error": "Dữ liệu file hỏng"}
    try:
        run_id = bom_chay.bat_dau(
            db_path=Path(duong["main"]), bom_path=Path(duong["bom"]), ten_file=p.get("ten_file"),
            du_lieu=du_lieu, chu=p.get("chu"), cham_toan_bo=bool(p.get("cham_toan_bo")),
            model=p.get("model", "sonnet"), effort=p.get("effort", "medium"),
            dung_claude=bool(p.get("dung_claude", True)))
    except bom_chay.DangChay:
        return {"error": "Đang bốc BOM khác — chờ xong hoặc bấm Huỷ."}
    except ValueError as exc:
        return {"error": str(exc)}
    return {"run_id": run_id}


def do_bom_status(conn, _p):
    return bom_chay.trang_thai()


def do_bom_cancel(conn, _p):
    return {"ok": bom_chay.huy()}


def _ten_ma(conn, sku):
    if not isinstance(sku, int):
        return None
    r = conn.execute("SELECT model FROM products WHERE sku_id=?", (sku,)).fetchone()
    return r[0] if r else None


def _bai_day_du(conn, b):
    """Thêm tên mã (bài ghi_nho) và bài cũ (khi là "sửa bài cũ") để khung hiện cũ → mới."""
    if b["kind"] == "ghi_nho":
        b["ten_ma"] = _ten_ma(conn, b["gia_tri"])
    if b.get("thay_cho"):
        cu = conn.execute("SELECT kind, gia_tri FROM bom.lessons WHERE id=?", (b["thay_cho"],)).fetchone()
        if cu:
            gt = json.loads(cu[1])
            b["cu"] = {"gia_tri": gt, "ten_ma": _ten_ma(conn, gt) if cu[0] == "ghi_nho" else None}
    return b


@_can_bom
def do_bom_lessons(conn, p):
    return {"items": [_bai_day_du(conn, b) for b in bom_kho.danh_sach(conn, p.get("status"))]}


@_can_bom
def do_bom_lesson_decide(conn, p):
    b = bom_kho.quyet(conn, p["id"], bool(p["duyet"]))
    return b if "error" in b else _bai_day_du(conn, b)


@_can_bom
def do_bom_lesson_toggle(conn, p):
    b = bom_kho.bat_tat(conn, p["id"], bool(p["bat"]))
    return b if "error" in b else _bai_day_du(conn, b)


@_can_bom
def do_bom_history(conn, _p):
    return {"items": bom_kho.lich_su(conn, 10)}


def _b64(p):
    try:
        return base64.b64decode(p["du_lieu_b64"], validate=True)
    except (binascii.Error, ValueError, TypeError):
        return None


@_can_bom
def do_bom_history_delete(conn, p):
    ids = None if p.get("tat_ca") else [int(p["id"])]
    bom_chay.bo_lan(ids)
    return {"ok": True, "xoa": bom_kho.xoa_run(conn, ids)}


@_can_bom
def do_bom_lesson_delete(conn, p):
    return bom_kho.xoa_bai_hoc(conn, int(p["id"]))


@_can_bom
def do_bom_lesson_add(conn, p):
    kind, khoa, gt = p.get("kind"), str(p.get("khoa") or "").strip(), p.get("gia_tri")
    if kind not in bom_kho.KINDS:
        return {"error": f"Loại bài học lạ: {kind!r}"}
    sai = bom_cham.kiem_bai_hoc({"loai": kind, "khoa": khoa, "gia_tri": gt}, bom_khop.DanhMuc.tu_db(conn))
    if sai:
        return {"error": f"Bài học không hợp lệ: {sai}"}
    return _bai_day_du(conn, bom_kho.them_tay(conn, kind, khoa, gt))


@_can_bom
def do_bom_learn(conn, p):
    du = _b64(p)
    if not du:
        return {"error": "Dữ liệu file hỏng"}
    if len(du) > bom_chay.TOI_DA:
        return {"error": "File quá 20 MB"}
    with tempfile.TemporaryDirectory(prefix="pp-bom-hoc-") as d:
        f = Path(d) / "da_sua.xlsx"
        f.write_bytes(du)
        try:
            return bom_hoc.hoc_tu_file(conn, f, p.get("ten_file"))
        except ValueError as exc:
            return {"error": str(exc)}


@_can_bom
def do_bom_codes(conn, p):
    q = str(p.get("q") or "").strip()
    if not q:
        return {"items": []}
    return {"items": bom_ung_vien.tim_ma(bom_khop.DanhMuc.tu_db(conn), tu_khoa=q, n=10)}


def do_bom_open(conn, p):
    kieu = p.get("kieu", "file")
    try:
        if kieu == "file":
            export.open_file(p.get("file"))
        elif kieu == "thu_muc":
            export.open_in_explorer(p.get("file"))
        else:
            return {"error": f"Kiểu mở lạ: {kieu!r}"}
    except (ValueError, RuntimeError) as exc:
        return {"error": str(exc)}
    return {"ok": True}


# --- Khung Đặt hàng: chỉ dùng trên máy chạy tool (server chặn qua _tai_may) -----
#
# Client chỉ gửi chữ đã dán + lựa chọn của người dùng (tháng plan, gợi ý đã
# chọn, SL đặt / lý do / tick). Mọi con số tồn / bán / đang về / giữ do server
# tính lại từ DB ở cả Review lẫn Xuất — phiếu không bao giờ mang số client gửi.

DH_NGUOI_KEY = "ui.dhNguoiDeNghi"
_DH_LY_DO_TOI_DA = 200


def _can_dh(fn):
    def route(conn, p):
        if not dh_kho.available(conn):
            return {"error": f"Không mở được dat_hang.db ({dh_kho.duong_dan()})"}
        return fn(conn, p)
    route.__name__ = fn.__name__
    return route


def _dh_review(conn, p):
    """(dòng đã tách, kết quả review, lỗi nhập) — hoặc ValueError khi tham số sai."""
    ngay = _hom_nay()
    t = p.get("thang_plan")
    if t is None:
        t = dh_tinh.thang_plan_mac_dinh(ngay)
    if isinstance(t, bool) or not isinstance(t, int) or not 1 <= t <= 12:
        raise ValueError(f"Tháng plan phải là số 1–12, nhận {t!r}")
    chon = p.get("chon") or {}
    if not isinstance(chon, dict):
        raise ValueError("chon phải là dict {stt: sku_id}")
    dong, loi = dh_tinh.tach_dong(str(p.get("text") or ""))
    return dong, dh_tinh.review(conn, dong, ngay, t, chon), loi


def do_dat_hang_review(conn, p):
    try:
        _dong, kq, loi = _dh_review(conn, p)
    except (ValueError, TypeError) as exc:
        return {"error": str(exc)}
    last = history.stats(conn)["last_run"]
    lan_truoc = (dh_kho.dat_lan_truoc(conn, [x["sku_id"] for x in kq["dong"]])
                 if dh_kho.available(conn) else {})
    return {**kq, "loi_nhap": loi, "cap_nhat_luc": last and last["finished_at"],
            "dat_lan_truoc": lan_truoc}


def _dh_ap_sua(x, s, thang_plan):
    """Áp chỉnh sửa của người dùng lên một dòng review (có trong Master).
    Chỉ ba khoá được nhận: tick, sl_dat, ly_do — mọi khoá khác bị bỏ qua."""
    if not isinstance(s, dict):
        raise ValueError(f"Chỉnh sửa dòng {x['stt']} không hợp lệ")
    tick = s.get("tick", x["den"] == "thieu" and x["sl_dat"] > 0)
    if not isinstance(tick, bool):
        raise ValueError(f"Dòng {x['stt']}: tick phải là true/false")
    sl = s.get("sl_dat", x["sl_dat"])
    if isinstance(sl, bool) or not isinstance(sl, (int, float)) or not math.isfinite(sl):
        raise ValueError(f"Dòng {x['stt']} ({x['ma_nhap']}): SL đặt không hợp lệ: {sl!r}")
    if isinstance(sl, float) and sl.is_integer():
        sl = int(sl)
    ly_do = s.get("ly_do", f"Theo sale plan tháng {thang_plan}")
    if ly_do is not None:
        if not isinstance(ly_do, str) or len(ly_do.strip()) > _DH_LY_DO_TOI_DA:
            raise ValueError(f"Dòng {x['stt']}: lý do phải là chuỗi tối đa {_DH_LY_DO_TOI_DA} ký tự")
        ly_do = ly_do.strip() or None
    if tick and sl <= 0:
        raise ValueError(f"Dòng {x['stt']} ({x['ma_nhap']}) được tick nhưng SL đặt ≤ 0")
    return {**x, "sl_dat": sl, "ly_do": ly_do, "trong_phieu": tick}


@_can_dh
def do_dat_hang_xuat(conn, p):
    try:
        nguoi = ui_settings.validate(DH_NGUOI_KEY, p.get("nguoi_de_nghi") or "")
        dong, kq, _loi = _dh_review(conn, p)
        sua = p.get("sua") or {}
        if not isinstance(sua, dict):
            raise ValueError("sua phải là dict {khoá dòng: chỉnh sửa}")
        ma_dau = {d["stt"]: d["ma"] for d in dong}
        ra, phieu, ma_moi = [], [], []
        for x in kq["dong"]:
            if x["den"] == "moi":
                # Mã chưa có trong Master: không vào phiếu, chỉ vào check_ERP với
                # SL plan và cách viết của dòng nhập đầu tiên.
                ma_moi.append({"ma": ma_dau[x["stt_nhap"][0]], "sl": x["plan"]})
                ra.append({**x, "trong_phieu": False, "ly_do": None})
                continue
            y = _dh_ap_sua(x, sua.get(x["khoa"], {}), kq["thang_plan"])
            ra.append(y)
            if y["trong_phieu"]:
                phieu.append(y)
    except (ValueError, TypeError) as exc:
        return {"error": str(exc)}
    if not phieu and not ma_moi:
        return {"error": "Không có gì để xuất: chưa tick dòng nào và không có mã mới"}

    ngay = _hom_nay()
    files = dh_xuat.ghi(phieu, ma_moi, ngay=ngay, thang_plan=kq["thang_plan"],
                        thang_ban=kq["thang_ban"], nguoi_de_nghi=nguoi)
    dem = kq["dem"]
    lan_id = dh_kho.luu_lan(conn, {
        "ngay_phieu": ngay.isoformat(), "thang_plan": kq["thang_plan"], "nguoi_de_nghi": nguoi,
        "so_dong": len(phieu), "so_du": dem["du"], "so_thieu": dem["thieu"], "so_moi": dem["moi"],
        "files": files}, ra)
    ui_settings.apply(conn, {DH_NGUOI_KEY: nguoi})
    return {"files": files, "lan_id": lan_id}


@_can_dh
def do_dat_hang_lich_su(conn, _p):
    return {"items": dh_kho.lich_su(conn, 10)}


@_can_dh
def do_dat_hang_xoa_lan(conn, p):
    """Xoá hẳn một lần xuất (`id`) hoặc tất cả (`tat_ca`) khỏi dat_hang.db —
    cả các dòng, nên "Đặt lần trước" cũng không còn số của lần đó. File Excel
    trong outputs/ giữ nguyên."""
    if p.get("tat_ca") is True:
        ids = None
    else:
        i = p.get("id")
        if isinstance(i, bool) or not isinstance(i, int):
            return {"error": f"id lần xuất không hợp lệ: {i!r}"}
        ids = [i]
    return {"ok": True, "xoa": dh_kho.xoa_lan(conn, ids)}


def do_dat_hang_mo(conn, p):
    # Cùng ba lớp chặn tên file của nút Xuất (export.open_file/open_in_explorer).
    return do_bom_open(conn, p)


# --- Khung P&L: chỉ dùng trên máy chạy tool (server chặn qua _tai_may) ----------
#
# Client chỉ gửi ba ô nhập của từng dòng (ma, sl, gia). Giá vốn, thành tiền,
# tổng do server tính lại từ DB ở cả Tính lẫn Xuất — file không mang số client gửi.

def _pl_dong(p):
    """[{ma, sl, gia}] từ payload, chỉ giữ ba khoá — hoặc ValueError khi sai kiểu."""
    dong = p.get("dong")
    if not isinstance(dong, list):
        raise ValueError("dong phải là danh sách [{ma, sl, gia}]")
    ra = []
    for i, x in enumerate(dong, start=1):
        if not isinstance(x, dict):
            raise ValueError(f"Dòng {i} không hợp lệ")
        y = {}
        for k in ("ma", "sl", "gia"):
            v = x.get(k)
            if v is not None and (isinstance(v, bool) or not isinstance(v, (str, int, float))
                                  or (isinstance(v, float) and not math.isfinite(v))):
                raise ValueError(f"Dòng {i}: {k} phải là chữ hoặc số")
            y[k] = v
        ra.append(y)
    return ra


def do_pl_tinh(conn, p):
    try:
        dong = _pl_dong(p)
    except ValueError as exc:
        return {"error": str(exc)}
    last = history.stats(conn)["last_run"]
    return {**pl.tinh(conn, dong), "cap_nhat_luc": last and last["finished_at"]}


def do_pl_xuat(conn, p):
    try:
        kq = pl.tinh(conn, _pl_dong(p))
    except ValueError as exc:
        return {"error": str(exc)}
    if kq["chua_tinh"] == len(kq["dong"]):
        return {"error": "Không có dòng nào tính được để xuất"}
    return {"file": pl.ghi_excel(kq, _hom_nay())}


def do_pl_mo(conn, p):
    # Cùng ba lớp chặn tên file của nút Xuất (export.open_file/open_in_explorer).
    return do_bom_open(conn, p)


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
    "tailscale_status": tailscale_status,
    "tailscale_on": tailscale_on,
    "tailscale_off": tailscale_off,
    "todo_list": do_todo_list,
    "todo_get": do_todo_get,
    "todo_save": do_todo_save,
    "todo_delete": do_todo_delete,
    "todo_log_add": do_todo_log_add,
    "todo_log_edit": do_todo_log_edit,
    "todo_log_delete": do_todo_log_delete,
    "todo_for_sku": do_todo_for_sku,
    "todo_summary": do_todo_summary,
    "bom_check": do_bom_check,
    "bom_claude_login": do_bom_claude_login,
    "bom_start": do_bom_start,
    "bom_status": do_bom_status,
    "bom_cancel": do_bom_cancel,
    "bom_lessons": do_bom_lessons,
    "bom_lesson_decide": do_bom_lesson_decide,
    "bom_lesson_toggle": do_bom_lesson_toggle,
    "bom_history": do_bom_history,
    "bom_open": do_bom_open,
    "bom_history_delete": do_bom_history_delete,
    "bom_lesson_delete": do_bom_lesson_delete,
    "bom_lesson_add": do_bom_lesson_add,
    "bom_learn": do_bom_learn,
    "bom_codes": do_bom_codes,
    "dat_hang_review": do_dat_hang_review,
    "dat_hang_xuat": do_dat_hang_xuat,
    "dat_hang_lich_su": do_dat_hang_lich_su,
    "dat_hang_mo": do_dat_hang_mo,
    "dat_hang_xoa_lan": do_dat_hang_xoa_lan,
    "pl_tinh": do_pl_tinh,
    "pl_xuat": do_pl_xuat,
    "pl_mo": do_pl_mo,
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
