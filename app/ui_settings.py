"""Setting giao diện lưu trong bảng `settings`, khoá `ui.*`, giá trị JSON.

Một chỗ duy nhất biết khoá nào hợp lệ và giá trị nào chấp nhận được. API và
desktop.py đều đi qua đây — không ai ghi thẳng `ui.*` bằng set_setting.

Vì sao kiểm tra chặt: giá trị đi thẳng vào biến CSS và vào kích thước cửa sổ
lúc khởi động. Một `ui.window` có width=0 là một cửa sổ không nhìn thấy, và
người dùng không có cách nào sửa nó ngoài việc xoá DB.
"""
import json
import math

from . import columns as C
from . import db as D

PREFIX = "ui."
WINDOW_KEY = "ui.window"

_ENUM = {
    "ui.theme": ("light", "dark"),
    "ui.bgMode": ("video", "image"),
    # Khung BOM: model + mức effort gửi `claude -p` (khớp app/bom/claude.py).
    "ui.bomModel": ("haiku", "sonnet", "opus"),
    "ui.bomEffort": ("low", "medium", "high", "xhigh", "max"),
}
#: Công tắc bật/tắt (giá trị phải là bool thật).
_BOOL = {"ui.bomClaude"}
#: Chuỗi ngắn: khoá → số ký tự tối đa (sau khi cắt khoảng trắng hai đầu).
#: ui.dhNguoiDeNghi đi vào dòng tiêu đề phiếu đề nghị mua hàng (khung Đặt hàng).
_CHUOI = {"ui.dhNguoiDeNghi": 60}

_RANGE = {
    "ui.panelOp": (0, 100),
    "ui.bgBlur": (0, 30),
}
DRUM_FIELDS = ("W", "H", "P", "ANG")
WINDOW_FIELDS = {"x": int, "y": int, "width": int, "height": int, "maximized": bool}
MIN_WINDOW_SIDE = 200

EXPORT_COLS_KEY = "ui.exportCols"

FRONTEND_KEYS = frozenset(
    list(_ENUM) + list(_RANGE) + list(_BOOL) + list(_CHUOI) + ["ui.drum", EXPORT_COLS_KEY])
ALL_KEYS = FRONTEND_KEYS | {WINDOW_KEY}


def _so(value):
    """Số thực hữu hạn, không phải bool. Trả về None nếu không phải."""
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    if isinstance(value, float) and not math.isfinite(value):
        return None
    return value


def validate(key, value):
    """Trả về giá trị đã chuẩn hoá, hoặc ném ValueError với lý do đọc được."""
    if key not in ALL_KEYS:
        raise ValueError(f"Khoá setting không hợp lệ: {key!r}")

    if key in _ENUM:
        if value not in _ENUM[key]:
            raise ValueError(f"{key} phải là một trong {_ENUM[key]}, nhận {value!r}")
        return value

    if key in _BOOL:
        if not isinstance(value, bool):
            raise ValueError(f"{key} phải là true/false, nhận {value!r}")
        return value

    if key in _CHUOI:
        if not isinstance(value, str) or len(value.strip()) > _CHUOI[key]:
            raise ValueError(f"{key} phải là chuỗi tối đa {_CHUOI[key]} ký tự")
        return value.strip()

    if key in _RANGE:
        lo, hi = _RANGE[key]
        n = _so(value)
        if n is None or not lo <= n <= hi:
            raise ValueError(f"{key} phải là số trong [{lo}, {hi}], nhận {value!r}")
        return n

    if key == "ui.drum":
        if not isinstance(value, dict) or not value:
            raise ValueError("ui.drum phải là dict không rỗng")
        out = {}
        for k, v in value.items():
            n = _so(v)
            if k not in DRUM_FIELDS or n is None or n <= 0:
                raise ValueError(f"ui.drum.{k} không hợp lệ: {v!r}")
            out[k] = n
        return out

    if key == EXPORT_COLS_KEY:
        # Khoá cột đi thẳng vào chỗ dựng cột của file xuất. Nhận bừa thì lần
        # xuất sau ra file thiếu cột mà không ai báo — file trông vẫn đúng.
        # Danh sách RỖNG là hợp lệ: chưa chọn cột nào là một trạng thái thật.
        if not isinstance(value, list):
            raise ValueError(f"{key} phải là danh sách khoá cột, nhận {value!r}")
        ra = []
        for k in value:
            if not isinstance(k, str) or k not in C.CORE_BY_KEY:
                raise ValueError(f"Cột không có thật: {k!r}")
            if k not in ra:
                ra.append(k)
        return ra

    # ui.window
    if not isinstance(value, dict) or set(value) != set(WINDOW_FIELDS):
        raise ValueError(f"ui.window phải có đúng các trường {sorted(WINDOW_FIELDS)}")
    for k, kind in WINDOW_FIELDS.items():
        v = value[k]
        if kind is bool:
            if not isinstance(v, bool):
                raise ValueError(f"ui.window.{k} phải là bool")
        elif isinstance(v, bool) or not isinstance(v, int):
            raise ValueError(f"ui.window.{k} phải là số nguyên")
    if value["width"] < MIN_WINDOW_SIDE or value["height"] < MIN_WINDOW_SIDE:
        raise ValueError(f"ui.window phải rộng và cao ít nhất {MIN_WINDOW_SIDE}px")
    return dict(value)


def read_all(conn):
    """Mọi khoá ui.* hợp lệ đang có. Giá trị không đọc được (JSON hỏng) bị bỏ
    qua — một dòng hỏng không được làm mất cả bộ setting. Khoá `ui.*` lạ (bản
    cũ, sửa tay) cũng bị bỏ: thứ này đi thẳng vào index.html."""
    rows = conn.execute(
        "SELECT key, value FROM settings WHERE key LIKE ?", (PREFIX + "%",)).fetchall()
    out = {}
    for r in rows:
        if r["key"] not in ALL_KEYS:
            continue
        try:
            out[r["key"]] = json.loads(r["value"])
        except (TypeError, ValueError):
            continue
    return out


def apply(conn, values, *, allow_window=False):
    """Ghi các khoá được gửi. None là xoá. Kiểm tra TẤT CẢ trước khi ghi bất kỳ
    khoá nào — một khoá sai thì lần gọi đó không để lại dấu vết."""
    if not isinstance(values, dict):
        raise ValueError("values phải là dict")
    checked = {}
    for key, value in values.items():
        if key not in ALL_KEYS:
            raise ValueError(f"Khoá setting không hợp lệ: {key!r}")
        if key == WINDOW_KEY and not allow_window:
            raise ValueError("ui.window chỉ do ứng dụng ghi")
        checked[key] = None if value is None else validate(key, value)

    for key, value in checked.items():
        if value is None:
            conn.execute("DELETE FROM settings WHERE key = ?", (key,))
        else:
            D.set_setting(conn, key, json.dumps(value, ensure_ascii=False))
    conn.commit()
    return read_all(conn)
