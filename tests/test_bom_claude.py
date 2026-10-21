"""Gọi `claude -p` ẩn — dùng claude GIẢ (tests/fixtures/bom/claude_gia.py), không gọi Claude thật."""
import json
import os
import shutil
import sys
import tempfile
import threading
import time
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app.bom import claude, khuon  # noqa: E402

GIA = Path(__file__).resolve().parent / "fixtures" / "bom" / "claude_gia.py"


def song(pid):
    try:
        os.kill(pid, 0)
    except OSError:
        return False
    try:                                   # tiến trình zombie (đã chết, chưa được thu) coi như chết
        with open(f"/proc/{pid}/stat") as f:
            return f.read().split(")")[-1].split()[0] != "Z"
    except OSError:
        return True


class ClaudeCase(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp, True)
        self.env = {k: os.environ.get(k) for k in ("PP_CLAUDE", "CLAUDE_GIA", "CLAUDE_GIA_ARGV", "CLAUDE_GIA_PID")}
        self.addCleanup(self._tra_env)
        os.environ["PP_CLAUDE"] = json.dumps([sys.executable, str(GIA)])
        os.environ["CLAUDE_GIA_ARGV"] = str(self.tmp / "argv.json")
        self.loi_dan = self.tmp / "loi_dan.md"
        self.loi_dan.write_text("lời dặn", encoding="utf-8")

    def _tra_env(self):
        for k, v in self.env.items():
            if v is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = v

    def kich_ban(self, **cfg):
        os.environ["CLAUDE_GIA"] = json.dumps(cfg)

    def chay(self, timeout=20, huy=None, **kw):
        return claude.chay("dữ liệu dài", thu_muc=self.tmp / "lam", khuon=khuon.KHUON_CHAM,
                           loi_dan=self.loi_dan, mcp_cmd=["python", "-m", "app.bom.mcp_tra"],
                           model=kw.get("model", "sonnet"), effort=kw.get("effort", "medium"),
                           timeout=timeout, huy=huy or threading.Event())


class TestMoDangNhap(unittest.TestCase):
    """Nút "Đăng nhập Claude": `claude auth login` cần một terminal thật (in
    link, mở trình duyệt, chờ người dùng) nên mở hẳn một cửa sổ dòng lệnh MỚI
    trên máy, giữ lại sau khi xong để người dùng đọc kết quả. Lệnh cố định —
    không nhận gì từ request."""

    def setUp(self):
        from unittest import mock
        self.mock = mock
        for p in (mock.patch.object(claude, "_WIN", True),
                  mock.patch.object(claude, "tim_claude", lambda: [r"C:\Users\A B\.local\bin\claude.exe"])):
            p.start()
            self.addCleanup(p.stop)

    def test_mo_cua_so_moi_chay_auth_login_va_giu_cua_so(self):
        with self.mock.patch.object(claude.subprocess, "Popen") as popen:
            self.assertEqual(claude.mo_dang_nhap(), {"ok": True})
        args, kw = popen.call_args
        self.assertEqual(args[0], ["cmd.exe", "/k", r"C:\Users\A B\.local\bin\claude.exe", "auth", "login"])
        self.assertEqual(kw["creationflags"], 0x00000010)      # CREATE_NEW_CONSOLE, không ẩn
        self.assertFalse(kw.get("shell"))

    def test_khong_co_claude_hoac_khong_phai_windows_thi_bao_loi(self):
        with self.mock.patch.object(claude.subprocess, "Popen") as popen:
            with self.mock.patch.object(claude, "tim_claude", lambda: None):
                self.assertIn("error", claude.mo_dang_nhap())
            with self.mock.patch.object(claude, "_WIN", False):
                self.assertIn("claude auth login", claude.mo_dang_nhap()["error"])
        popen.assert_not_called()

    def test_khong_mo_duoc_cua_so_thi_bao_loi(self):
        with self.mock.patch.object(claude.subprocess, "Popen", side_effect=OSError("bị chặn")):
            self.assertIn("bị chặn", claude.mo_dang_nhap()["error"])


class TestKiemTra(ClaudeCase):
    def test_kiem_tra_san_sang(self):
        self.kich_ban()
        kt = claude.kiem_tra()
        self.assertEqual((kt["trang_thai"], kt["phien_ban"]), ("san_sang", "2.1.300"))

    def test_kiem_tra_chua_cai(self):
        os.environ["PP_CLAUDE"] = json.dumps([str(self.tmp / "khong-co-claude")])
        self.assertEqual(claude.kiem_tra()["trang_thai"], "chua_cai")

    def test_kiem_tra_ban_cu(self):
        self.kich_ban(phien_ban="2.1.100")
        kt = claude.kiem_tra()
        self.assertEqual(kt["trang_thai"], "ban_cu")
        self.assertIn("2.1.259", kt["chi_tiet"])

    def test_kiem_tra_chua_dang_nhap(self):
        self.kich_ban(dang_nhap=False)
        self.assertEqual(claude.kiem_tra()["trang_thai"], "chua_dang_nhap")


class TestChay(ClaudeCase):
    def test_lenh_dung_bo_co(self):
        self.kich_ban(ket_qua={"dong": [], "nhan_xet": "ok"})
        self.chay()
        g = json.loads((self.tmp / "argv.json").read_text(encoding="utf-8"))
        a = g["argv"]
        for co in ("-p", "--restricted", "--strict-mcp-config", "--no-session-persistence",
                   "--disable-slash-commands", "--json-schema", "--system-prompt-file", "--mcp-config"):
            self.assertIn(co, a)
        for co, gt in (("--tools", "Read"), ("--permission-mode", "dontAsk"), ("--permission-prompts", "none"),
                       ("--model", "sonnet"), ("--effort", "medium"), ("--output-format", "json"),
                       ("--allowedTools", "Read(./**),mcp__pp__*")):
            self.assertEqual(a[a.index(co) + 1], gt, co)
        self.assertNotIn("--bare", a)
        self.assertNotIn("dữ liệu dài", " ".join(a))           # dữ liệu đi stdin, không lên dòng lệnh
        self.assertEqual(g["stdin"], "dữ liệu dài")
        mcp = json.loads((self.tmp / "lam" / "mcp.json").read_text(encoding="utf-8"))
        self.assertEqual(mcp["mcpServers"]["pp"]["args"], ["-m", "app.bom.mcp_tra"])

    def test_ket_qua_dung_khuon(self):
        self.kich_ban(ket_qua={"dong": [{"stt": 1, "ket_luan": "giu", "ly_do": "ok"}]})
        kq = self.chay()
        self.assertEqual(kq["ket_qua"]["dong"][0]["stt"], 1)
        self.assertAlmostEqual(kq["cost_usd"], 0.0123)

    def test_sai_khuon_nem_sai_khuon(self):
        self.kich_ban(kieu="sai_khuon")
        with self.assertRaises(claude.ClaudeLoi) as cm:
            self.chay()
        self.assertEqual(cm.exception.ma, "sai_khuon")

    def test_chua_dang_nhap(self):
        self.kich_ban(kieu="chua_dang_nhap")
        with self.assertRaises(claude.ClaudeLoi) as cm:
            self.chay()
        self.assertEqual(cm.exception.ma, "chua_dang_nhap")

    def test_thoat_loi_kem_chu(self):
        self.kich_ban(kieu="thoat_loi")
        with self.assertRaises(claude.ClaudeLoi) as cm:
            self.chay()
        self.assertEqual(cm.exception.ma, "loi")
        self.assertIn("lỗi lạ", str(cm.exception))

    def test_model_effort_la_bi_chan_truoc(self):
        with self.assertRaises(claude.ClaudeLoi):
            self.chay(model="gpt")
        self.assertFalse((self.tmp / "argv.json").exists())

    def test_het_gio_giet_ca_cay(self):
        os.environ["CLAUDE_GIA_PID"] = str(self.tmp / "pid.json")
        self.kich_ban(kieu="ngu", giay=30)
        t = time.time()
        with self.assertRaises(claude.ClaudeLoi) as cm:
            self.chay(timeout=1.5)
        self.assertEqual(cm.exception.ma, "het_gio")
        self.assertLess(time.time() - t, 6)
        cha, chau = json.loads((self.tmp / "pid.json").read_text())
        time.sleep(0.3)
        self.assertFalse(song(cha), "tiến trình claude còn sống")
        self.assertFalse(song(chau), "tiến trình cháu còn sống")

    def test_huy_giua_chung(self):
        self.kich_ban(kieu="ngu", giay=30)
        huy = threading.Event()
        threading.Timer(0.5, huy.set).start()
        with self.assertRaises(claude.ClaudeLoi) as cm:
            self.chay(timeout=20, huy=huy)
        self.assertEqual(cm.exception.ma, "huy")


class TestKhuon(unittest.TestCase):
    def test_khuon_la_json_schema(self):
        for k in (khuon.KHUON_CHAM, khuon.KHUON_DOC):
            self.assertEqual(k["type"], "object")
            json.dumps(k)
        self.assertEqual(set(khuon.KHUON_CHAM["properties"]), {"dong", "them", "bai_hoc", "nhan_xet"})
        self.assertEqual(set(khuon.KHUON_DOC["properties"]), {"dong", "canh_bao"})


if __name__ == "__main__":
    unittest.main()
