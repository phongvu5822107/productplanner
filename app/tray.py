"""Icon khay hệ thống (pystray): Mở Product Planner · Thoát hẳn.

Đây là module DUY NHẤT import `pystray` và `PIL`, và chỉ bên trong hàm. Import
ở đầu module thì máy nào chưa cài hai gói này sẽ hỏng mọi test và cả app —
trong khi thiếu khay chỉ nên có nghĩa là quay về hành vi cũ (đóng cửa sổ là
tắt hẳn). `tests/test_giao_dien.py` canh luật này.

`create()` chờ `setup` báo icon đã lên rồi mới trả `Tray`. Không được trả sớm:
nơi gọi chỉ ẩn cửa sổ khi đã có khay, mà cửa sổ ẩn không có icon là một tiến
trình ma — không mở lại được, không tắt được. Lỗi, quá hạn `timeout` hay icon
chết ngay lúc dựng đều trả `None` để nơi gọi giữ hành vi cũ.

Callback của menu KHÔNG chạy trên luồng pystray: pystray gọi action ngay trong
vòng bơm thông điệp của cửa sổ ẩn top-level giữ icon. Callback gọi vào cửa sổ
app (show/destroy là `Invoke` sang luồng WinForms, đứng chờ) trong khi
Show/Activate gửi ĐỒNG BỘ WM_ACTIVATEAPP tới mọi cửa sổ top-level của tiến
trình — kể cả cửa sổ pystray đang đứng chờ — là deadlock: cửa sổ app "Not
Responding" ngay khi bấm Mở. Nên action chỉ khởi một luồng rồi trả về ngay.

`Tray.stop()` bật cờ `_stopping` TRƯỚC khi gọi `icon.stop()`. Luồng pystray kết
thúc mà không qua `stop()` nghĩa là khay chết ngoài ý muốn → `on_lost()`; nếu
cờ bật sau, chính lệnh `stop()` lúc thoát sẽ bị đọc thành khay chết và bật cửa
sổ lên giữa lúc app đang tắt.
"""
import sys
import threading

TITLE = "Product Planner"

_HOA_ANH_DAO = (244, 163, 190, 255)
_NHUY = (255, 232, 240, 255)


def make_image(size=64):
    """Icon tròn màu hoa anh đào, vẽ bằng Pillow — không thêm file ảnh."""
    from PIL import Image, ImageDraw
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ve = ImageDraw.Draw(img)
    le = max(1, size // 16)
    ve.ellipse((le, le, size - 1 - le, size - 1 - le), fill=_HOA_ANH_DAO)
    tam, r = size / 2, size / 6
    ve.ellipse((tam - r, tam - r, tam + r, tam + r), fill=_NHUY)
    return img


class Tray:
    """Tay cầm icon đang chạy. `thread` là luồng pystray (để test chờ nó xong)."""

    def __init__(self, icon):
        self._icon = icon
        self._stopping = False
        self.thread = None

    def stop(self):
        """Gỡ icon. Gọi mấy lần cũng được, nuốt mọi lỗi."""
        self._stopping = True   # TRƯỚC icon.stop(): xem docstring module
        try:
            self._icon.stop()
        except Exception:
            pass


def _rieng(fn):
    """Action cho pystray: chạy `fn` trên luồng daemon riêng, trả về ngay."""
    def chay():
        try:
            fn()
        except Exception as exc:
            print(f"Lỗi ở menu khay: {exc}", file=sys.stderr)

    return lambda icon, item: threading.Thread(
        target=chay, name="khay-menu", daemon=True).start()


def _bao_loi(exc):
    print(f"Không có icon khay: {exc}", file=sys.stderr)


def create(on_open, on_quit, on_lost, *, pystray=None, image=None, timeout=5.0):
    """Dựng icon khay trên luồng riêng. Trả `Tray`, hoặc `None` nếu không có khay.

    Mọi callback không tham số. `pystray` và `image` để test truyền bản giả.
    """
    try:
        if pystray is None:
            import pystray
        if image is None:
            image = make_image()
        menu = pystray.Menu(
            pystray.MenuItem("Mở Product Planner", _rieng(on_open), default=True),
            pystray.MenuItem("Thoát hẳn", _rieng(on_quit)),
        )
        icon = pystray.Icon("productplanner", image, TITLE, menu)
    except Exception as exc:
        _bao_loi(exc)
        return None

    tray = Tray(icon)
    bao = threading.Event()      # setup xong HOẶC luồng pystray đã kết thúc
    da_tra = threading.Event()   # create() đã trả xong — on_lost chỉ đến sau đó
    trang = {"san_sang": False, "loi": None}

    def setup(_icon):
        try:
            icon.visible = True
            trang["san_sang"] = True
        except Exception as exc:
            trang["loi"] = exc
        bao.set()

    def chay():
        try:
            icon.run(setup)
        except Exception as exc:
            if trang["loi"] is None:
                trang["loi"] = exc
        finally:
            bao.set()
        if trang["san_sang"] and not tray._stopping:
            da_tra.wait(timeout + 1)
            try:
                on_lost()
            except Exception as exc:
                print(f"Lỗi khi khay dừng: {exc}", file=sys.stderr)

    tray.thread = threading.Thread(target=chay, name="pystray", daemon=True)
    tray.thread.start()

    bao.wait(timeout)
    if not trang["san_sang"]:
        tray.stop()
        _bao_loi(trang["loi"] or f"icon chưa lên sau {timeout:g} giây")
        return None
    da_tra.set()
    return tray
