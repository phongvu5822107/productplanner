"""Công tắc Tailscale: gọi lệnh `tailscale` và dịch kết quả ra tiếng Việt.

Không chạy Tailscale thật. `api._ts_run` bị thay bằng một bảng lệnh giả: mỗi
lệnh (tuple args) trả (mã thoát, stdout, stderr) hoặc ném lỗi — đúng những gì
subprocess.run làm ngoài đời.
"""
import json
import subprocess
import sys
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import api  # noqa: E402

DNS = "may-nha.tail1234.ts.net."
URL = "https://may-nha.tail1234.ts.net"


def st(state, dns=DNS):
    return json.dumps({"BackendState": state, "Self": {"DNSName": dns}})


SERVE_ON = json.dumps({"TCP": {"443": {"HTTPS": True}},
                       "Web": {"may-nha.tail1234.ts.net:443": {
                           "Handlers": {"/": {"Proxy": "http://127.0.0.1:8760"}}}}})
SERVE_OFF = "{}"


class Gia:
    """Bảng lệnh giả. `bang` map tuple(args) -> kết quả hoặc hàm/ngoại lệ.
    Kết quả là list thì trả lần lượt (lần gọi thứ n lấy phần tử n)."""

    def __init__(self, bang):
        self.bang = bang
        self.goi = []

    def __call__(self, args, timeout):
        args = tuple(args)
        self.goi.append(args)
        if args not in self.bang:
            raise AssertionError(f"lệnh không mong đợi: {args}")
        kq = self.bang[args]
        if isinstance(kq, list):
            kq = kq.pop(0) if len(kq) > 1 else kq[0]
        if isinstance(kq, BaseException):
            raise kq
        return kq


STATUS = ("status", "--json")
SERVE_ST = ("serve", "status", "--json")
SERVE_BG = ("serve", "--bg", "8760")
UP = ("up",)
DOWN = ("down",)
SERVE_OFF_CMD = ("serve", "--https=443", "off")
RESET = SERVE_OFF_CMD
KHONG_CHAY = (1, "", "failed to connect to local tailscaled; it doesn't appear to be running")


class TestTrangThai(unittest.TestCase):
    def chay(self, bang):
        g = Gia(bang)
        with mock.patch.object(api, "_ts_run", g):
            return api.tailscale_status(None, {}), g

    def test_dang_chia_se_cong_la_bat(self):
        kq, _ = self.chay({STATUS: (0, st("Running"), ""), SERVE_ST: (0, SERVE_ON, "")})
        self.assertEqual(kq, {"on": True, "url": URL, "problem": None})

    def test_ket_noi_nhung_chua_chia_se_la_tat(self):
        kq, _ = self.chay({STATUS: (0, st("Running"), ""), SERVE_ST: (0, SERVE_OFF, "")})
        self.assertFalse(kq["on"])
        self.assertIsNone(kq["url"])

    def test_chia_se_cong_khac_khong_tinh(self):
        khac = SERVE_ON.replace("8760", "3000")
        kq, _ = self.chay({STATUS: (0, st("Running"), ""), SERVE_ST: (0, khac, "")})
        self.assertFalse(kq["on"])

    def test_tailscale_chua_mo(self):
        kq, _ = self.chay({STATUS: KHONG_CHAY})
        self.assertFalse(kq["on"])
        self.assertIn("Tailscale chưa mở", kq["problem"])

    def test_chua_cai(self):
        kq, _ = self.chay({STATUS: FileNotFoundError("tailscale")})
        self.assertIn("chưa cài", kq["problem"].lower())

    def test_chua_dang_nhap(self):
        kq, _ = self.chay({STATUS: (0, st("NeedsLogin"), "")})
        self.assertIn("đăng nhập", kq["problem"])

    def test_dang_ngat(self):
        kq, _ = self.chay({STATUS: (0, st("Stopped"), "")})
        self.assertFalse(kq["on"])
        self.assertIn("ngắt", kq["problem"])


class TestBat(unittest.TestCase):
    def setUp(self):
        api._DANG_DONG.clear()

    def chay(self, bang):
        g = Gia(bang)
        with mock.patch.object(api, "_ts_run", g):
            return api.tailscale_on(None, {}), g

    def test_dang_ngat_thi_up_roi_serve(self):
        kq, g = self.chay({
            STATUS: [(0, st("Stopped"), ""), (0, st("Running"), "")],
            UP: (0, "", ""), SERVE_BG: (0, "Available within your tailnet", ""),
            SERVE_ST: (0, SERVE_ON, "")})
        self.assertEqual(kq, {"on": True, "url": URL})
        self.assertLess(g.goi.index(UP), g.goi.index(SERVE_BG))

    def test_dang_ket_noi_thi_khong_goi_up(self):
        kq, g = self.chay({STATUS: (0, st("Running"), ""), SERVE_BG: (0, "", ""),
                           SERVE_ST: (0, SERVE_ON, "")})
        self.assertTrue(kq["on"])
        self.assertNotIn(UP, g.goi)

    def test_chua_dang_nhap_khong_goi_up(self):
        """`tailscale up` khi chưa đăng nhập sẽ TREO chờ login — không được gọi."""
        kq, g = self.chay({STATUS: (0, st("NeedsLogin"), "")})
        self.assertIn("error", kq)
        self.assertIn("đăng nhập", kq["error"])
        self.assertNotIn(UP, g.goi)

    def test_tailscale_chua_mo(self):
        kq, _ = self.chay({STATUS: KHONG_CHAY})
        self.assertIn("Tailscale chưa mở", kq["error"])

    def test_up_doi_nhac_co_thi_chay_lai_dung_dong_goi_y(self):
        loi = ("Error: changing settings via 'tailscale up' requires mentioning all\n"
               "non-default flags. To proceed, either re-run your command with --reset or\n"
               "use the command below to explicitly mention the current value of\n"
               "all non-default settings:\n\n\ttailscale up --unattended\n")
        kq, g = self.chay({
            STATUS: [(0, st("Stopped"), ""), (0, st("Running"), "")],
            UP: (1, "", loi), ("up", "--unattended"): (0, "", ""),
            SERVE_BG: (0, "", ""), SERVE_ST: (0, SERVE_ON, "")})
        self.assertTrue(kq["on"])
        self.assertIn(("up", "--unattended"), g.goi)

    def test_up_that_bai_bao_loi(self):
        kq, _ = self.chay({STATUS: (0, st("Stopped"), ""), UP: (1, "", "backend error: xyz")})
        self.assertIn("xyz", kq["error"])

    def test_serve_treo_cho_bat_https_tra_link(self):
        het = subprocess.TimeoutExpired(
            ["tailscale", "serve"], 15,
            output=b"Serve is not enabled on your tailnet.\nTo enable, visit:\n\n"
                   b"         https://login.tailscale.com/f/serve?node=abc\n")
        kq, _ = self.chay({STATUS: (0, st("Running"), ""), SERVE_ST: (0, SERVE_OFF, ""),
                           SERVE_BG: het})
        self.assertIn("HTTPS", kq["error"])
        self.assertIn("https://login.tailscale.com/f/serve?node=abc", kq["error"])

    def test_bat_xong_ma_kiem_lai_van_tat_thi_bao_loi(self):
        kq, _ = self.chay({STATUS: (0, st("Running"), ""), SERVE_BG: (0, "", ""),
                           SERVE_ST: (0, SERVE_OFF, "")})
        self.assertIn("error", kq)


class TestTatVaDong(unittest.TestCase):
    def setUp(self):
        api._DANG_DONG.clear()
        self.addCleanup(api._DANG_DONG.clear)

    def test_tat_go_dung_handler_cua_tool_roi_ngat(self):
        """Gỡ đúng `--https=443 off` — KHÔNG `serve reset`, vì reset xoá cả
        mọi chia sẻ khác (cổng khác, Funnel) người dùng tự đặt."""
        g = Gia({STATUS: (0, st("Running"), ""), SERVE_ST: (0, SERVE_ON, ""),
                 RESET: (0, "", ""), DOWN: (0, "", "")})
        with mock.patch.object(api, "_ts_run", g):
            self.assertEqual(api.tailscale_off(None, {}), {"on": False})
        self.assertEqual(g.goi[-2:], [RESET, DOWN])
        self.assertNotIn(("serve", "reset"), g.goi)

    def test_tat_khi_khong_chia_se_thi_chi_ngat(self):
        g = Gia({STATUS: (0, st("Running"), ""), SERVE_ST: (0, SERVE_OFF, ""), DOWN: (0, "", "")})
        with mock.patch.object(api, "_ts_run", g):
            self.assertEqual(api.tailscale_off(None, {}), {"on": False})
        self.assertNotIn(RESET, g.goi)

    def test_go_chia_se_hong_thi_bao_loi_khong_ngat(self):
        g = Gia({STATUS: (0, st("Running"), ""), SERVE_ST: (0, SERVE_ON, ""),
                 RESET: (1, "", "permission denied")})
        with mock.patch.object(api, "_ts_run", g):
            self.assertIn("permission denied", api.tailscale_off(None, {})["error"])
        self.assertNotIn(DOWN, g.goi)

    def test_tat_khi_tailscale_chua_mo_bao_loi(self):
        g = Gia({STATUS: KHONG_CHAY})
        with mock.patch.object(api, "_ts_run", g):
            self.assertIn("Tailscale chưa mở", api.tailscale_off(None, {})["error"])

    def test_dang_dong_thi_bat_bi_huy(self):
        """Đóng cửa sổ giữa lúc đang bật: lệnh bật đang chạy phải dừng trước
        khi chia sẻ, không để lại cổng mở trỏ vào server đã tắt."""
        api._DANG_DONG.set()
        g = Gia({STATUS: (0, st("Stopped"), "")})
        with mock.patch.object(api, "_ts_run", g):
            self.assertIn("error", api.tailscale_on(None, {}))
        self.assertNotIn(UP, g.goi)
        self.assertNotIn(SERVE_BG, g.goi)

    def test_dong_cua_so_chi_ngat_khi_dang_chia_se(self):
        g = Gia({STATUS: (0, st("Running"), ""), SERVE_ST: (0, SERVE_OFF, "")})
        with mock.patch.object(api, "_ts_run", g):
            api.tailscale_close()
        self.assertNotIn(DOWN, g.goi)

    def test_dong_cua_so_dang_chia_se_thi_ngat(self):
        g = Gia({STATUS: (0, st("Running"), ""), SERVE_ST: (0, SERVE_ON, ""),
                 RESET: (0, "", ""), DOWN: (0, "", "")})
        with mock.patch.object(api, "_ts_run", g):
            api.tailscale_close()
        self.assertEqual(g.goi[-2:], [RESET, DOWN])

    def test_dong_cua_so_khong_bao_gio_nem_loi(self):
        for loi in (FileNotFoundError("tailscale"), RuntimeError("boom"),
                    subprocess.TimeoutExpired(["tailscale"], 5)):
            g = Gia({STATUS: loi})
            with mock.patch.object(api, "_ts_run", g):
                api.tailscale_close()


class TestHopDong(unittest.TestCase):
    def test_cong_chia_se_bang_cong_server(self):
        from app import server
        self.assertEqual(api.CONG, server.PORT)

    def test_ba_route_chi_dung_tai_may(self):
        # Ngoài ba route Tailscale: bom_check (khung BOM) và open_export (mở
        # Explorer trên máy chủ) — cả hai không đụng DB.
        self.assertEqual(api.LOCAL_ONLY, {"tailscale_status", "tailscale_on", "tailscale_off",
                                          "bom_check", "bom_claude_login", "open_export"})
        # Đổi đường dẫn Excel và ghi file xuất ra đĩa máy chủ: chỉ tại máy.
        self.assertLessEqual({"set_source", "export"}, api.LOCAL_DB)
        self.assertFalse(api.LOCAL_ONLY & api.LOCAL_DB)
        for r in api.LOCAL_ONLY | api.LOCAL_DB:
            self.assertIn(r, api.ROUTES)

    def test_chay_lenh_an_cua_so_va_co_timeout(self):
        with mock.patch.object(api.subprocess, "run") as run:
            run.return_value = subprocess.CompletedProcess([], 0, b"ok", b"")
            api._ts_run(["status", "--json"], 5)
        kw = run.call_args.kwargs
        self.assertEqual(run.call_args.args[0][:3], ["tailscale", "status", "--json"])
        self.assertEqual(kw["timeout"], 5)
        self.assertEqual(kw["creationflags"], getattr(subprocess, "CREATE_NO_WINDOW", 0))


if __name__ == "__main__":
    unittest.main()
