"""Kiểm thử app/tray.py bằng pystray giả — không cần pystray, không cần khay thật.

Pystray giả có bốn kiểu, quyết định `Icon.run` làm gì:
  "chay"  gọi setup rồi chờ stop() — khay sống bình thường
  "chet"  gọi setup rồi trả về ngay — luồng pystray chết ngoài ý muốn
  "loi"   ném lỗi trước khi gọi setup — khay không dựng được
  "treo"  không bao giờ gọi setup, chờ stop() — icon không lên
"""
import contextlib
import importlib.util
import io
import sys
import threading
import time
import types
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import tray  # noqa: E402


class _MenuItem:
    def __init__(self, text, action, default=False):
        self.text, self.action, self.default = text, action, default


class _Menu:
    def __init__(self, *items):
        self.items = items


def _gia(kieu="chay"):
    """Trả về module pystray giả; `.icons` giữ mọi Icon đã dựng."""
    ns = types.SimpleNamespace(icons=[])

    class Icon:
        def __init__(self, name, icon, title, menu):
            self.name, self.icon, self.title, self.menu = name, icon, title, menu
            self.visible = False
            self.stopped = threading.Event()
            self.ended = threading.Event()   # run() đã trả về
            ns.icons.append(self)

        def run(self, setup=None):
            try:
                if kieu == "loi":
                    raise RuntimeError("không dựng được khay")
                if kieu != "treo" and setup:
                    setup(self)
                if kieu == "chet":
                    return
                self.stopped.wait(5)   # "chay" và "treo": chờ stop()
            finally:
                self.ended.set()

        def stop(self):
            # Xấu nhất có thể xảy ra: luồng pystray kết thúc TRƯỚC khi stop()
            # trả về. Nếu Tray.stop() chưa bật cờ thì on_lost bị gọi oan.
            self.stopped.set()
            self.ended.wait(1)

    ns.Icon, ns.Menu, ns.MenuItem = Icon, _Menu, _MenuItem
    return ns


class _Goi:
    """Ba callback đếm số lần được gọi."""
    def __init__(self):
        self.mo = self.thoat = self.mat = 0

    def on_open(self):
        self.mo += 1

    def on_quit(self):
        self.thoat += 1

    def on_lost(self):
        self.mat += 1


class TestTray(unittest.TestCase):
    def _tao(self, kieu="chay", timeout=2.0):
        gia, goi = _gia(kieu), _Goi()
        t = tray.create(goi.on_open, goi.on_quit, goi.on_lost,
                        pystray=gia, image=object(), timeout=timeout)
        if t is not None:
            self.addCleanup(t.stop)
        return t, gia, goi

    @staticmethod
    def _cho(dieu_kien, giay=1.0):
        han = time.monotonic() + giay
        while not dieu_kien() and time.monotonic() < han:
            time.sleep(0.01)

    def test_menu_hai_muc_mo_la_mac_dinh(self):
        _, gia, _ = self._tao()
        icon = gia.icons[0]
        items = icon.menu.items
        self.assertEqual([i.text for i in items], ["Mở Product Planner", "Thoát hẳn"])
        self.assertIs(items[0].default, True)
        self.assertFalse(items[1].default)
        self.assertEqual(icon.title, "Product Planner")

    def test_bam_mo_va_thoat_goi_dung_callback(self):
        _, gia, goi = self._tao()
        icon = gia.icons[0]
        mo, thoat = icon.menu.items
        mo.action(icon, mo)
        self._cho(lambda: goi.mo == 1)
        self.assertEqual((goi.mo, goi.thoat), (1, 0))
        thoat.action(icon, thoat)
        self._cho(lambda: goi.thoat == 1)
        self.assertEqual((goi.mo, goi.thoat), (1, 1))

    def test_callback_khong_chay_tren_luong_cua_pystray(self):
        """Luồng pystray là luồng bơm thông điệp của cửa sổ ẩn (top-level) giữ
        icon. Callback chạy trên đó mà gọi vào cửa sổ app (show/destroy là
        Invoke sang luồng WinForms) thì deadlock: Show/Activate gửi đồng bộ
        WM_ACTIVATEAPP tới MỌI cửa sổ top-level của tiến trình, kể cả cửa sổ
        của pystray đang đứng chờ Invoke. Action phải trả về ngay."""
        cho = threading.Event()
        luong = []

        def mo():
            luong.append(threading.get_ident())
            cho.wait(2)

        gia = _gia()
        t = tray.create(mo, lambda: cho.wait(2), lambda: None,
                        pystray=gia, image=object(), timeout=2)
        self.addCleanup(t.stop)
        self.addCleanup(cho.set)
        icon = gia.icons[0]
        for item in icon.menu.items:
            bat = time.monotonic()
            item.action(icon, item)     # như pystray: gọi trên luồng bơm thông điệp
            self.assertLess(time.monotonic() - bat, 0.5, item.text)
        cho.set()
        han = time.monotonic() + 1
        while not luong and time.monotonic() < han:
            time.sleep(0.01)
        self.assertEqual(len(luong), 1)
        self.assertNotEqual(luong[0], threading.get_ident())

    def test_icon_hien_sau_setup(self):
        _, gia, _ = self._tao()
        self.assertIs(gia.icons[0].visible, True)

    def test_stop_go_icon_va_idempotent(self):
        t, gia, _ = self._tao()
        t.stop()
        t.stop()
        self.assertTrue(gia.icons[0].stopped.is_set())

    def test_stop_khong_goi_on_lost(self):
        t, _, goi = self._tao()
        t.stop()
        t.thread.join(1)
        self.assertFalse(t.thread.is_alive())
        self.assertEqual(goi.mat, 0)

    def test_luong_chet_ngoai_y_muon_goi_on_lost(self):
        t, _, goi = self._tao("chet")
        self.assertIsNotNone(t)
        t.thread.join(1)
        self.assertEqual(goi.mat, 1)

    def test_run_nem_loi_thi_none_ngay(self):
        bat = time.monotonic()
        with contextlib.redirect_stderr(io.StringIO()) as err:
            t, _, goi = self._tao("loi", timeout=5)
        self.assertIsNone(t)
        self.assertLess(time.monotonic() - bat, 1)
        self.assertIn("Không có icon khay", err.getvalue())
        self.assertEqual(goi.mat, 0)

    def test_icon_khong_len_trong_han_thi_none(self):
        with contextlib.redirect_stderr(io.StringIO()):
            t, gia, goi = self._tao("treo", timeout=0.2)
        self.assertIsNone(t)
        self.assertTrue(gia.icons[0].stopped.is_set())
        time.sleep(0.1)   # luồng pystray kết thúc sau stop(): không được đọc thành khay chết
        self.assertEqual(goi.mat, 0)

    def test_thieu_pystray_thi_none(self):
        goi = _Goi()
        with mock.patch.dict(sys.modules, {"pystray": None}), \
                contextlib.redirect_stderr(io.StringIO()):
            t = tray.create(goi.on_open, goi.on_quit, goi.on_lost, image=object())
        self.assertIsNone(t)

    def test_anh_loi_thi_none(self):
        goi = _Goi()
        with mock.patch.object(tray, "make_image", side_effect=RuntimeError("hỏng ảnh")), \
                contextlib.redirect_stderr(io.StringIO()):
            t = tray.create(goi.on_open, goi.on_quit, goi.on_lost, pystray=_gia())
        self.assertIsNone(t)

    @unittest.skipUnless(importlib.util.find_spec("PIL"), "chưa cài Pillow")
    def test_make_image_64_rgba(self):
        img = tray.make_image()
        self.assertEqual(img.size, (64, 64))
        self.assertEqual(img.mode, "RGBA")


if __name__ == "__main__":
    unittest.main()
