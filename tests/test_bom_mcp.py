"""Ứng viên + bộ công cụ tra cứu MCP chỉ-đọc cho Claude (danh mục mockup)."""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from app.bom import kho, khop, ung_vien  # noqa: E402
from bom_helpers import mo_db_danh_muc  # noqa: E402


class McpCase(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp, True)
        self.conn = mo_db_danh_muc(self.tmp)
        self.addCleanup(self.conn.close)
        self.dm = khop.DanhMuc.tu_db(self.conn)
        self.bh = khop.BaiHoc.tu_ds(kho.danh_sach(self.conn, "da_duyet"))


class TestUngVien(McpCase):
    def test_ung_vien_noi_dan(self):
        ids = ung_vien.ung_vien(khop.tach("MCCB 3P 175A 30kA", "", self.bh), self.dm)
        sps = [self.dm.theo_id(i) for i in ids]
        self.assertGreaterEqual(len(ids), 5)
        self.assertLessEqual(len(ids), 20)
        self.assertEqual(len(ids), len(set(ids)))
        self.assertTrue(all(p.loai == "MCCB" and p.cuc == "3P" for p in sps))

    def test_ung_vien_cuon_cat(self):
        ids = ung_vien.ung_vien(khop.tach("Shunt trip", "SHT-M3", self.bh), self.dm)
        self.assertTrue(ids)
        self.assertTrue(all("shunt" in self.dm.theo_id(i).s.get("Loại", "").lower() for i in ids))

    def test_tim_ma_ka_la_toi_thieu(self):
        kq = ung_vien.tim_ma(self.dm, loai="MCCB", thong_so={"cuc": "3P", "a": 400, "ka": 42})
        self.assertTrue(kq)
        self.assertTrue(all(khop.so(x["thong_so"]["Icu (400V)"]) >= 42 for x in kq))

    def test_tim_ma_tu_khoa_va_gioi_han(self):
        kq = ung_vien.tim_ma(self.dm, tu_khoa="mb1-63 3p")
        self.assertTrue(kq)
        self.assertTrue(all("MB1-63" in x["model"] and "3P" in x["model"] for x in kq))
        self.assertLessEqual(len(ung_vien.tim_ma(self.dm, n=50)), 20)

    def test_mo_ta(self):
        p = next(p for p in self.dm.ds if p.model == "MB1-63 1P C20")
        m = ung_vien.mo_ta(p)
        self.assertEqual(set(m), {"sku_id", "model", "ten", "loai", "thong_so", "ton_mb", "ton_mn", "gia_list"})
        self.assertEqual(m["gia_list"], 420)


class TestMcp(McpCase):
    def goi(self, *msgs):
        cmd = [sys.executable, "-m", "app.bom.mcp_tra", "--db", str(self.tmp / "p.db"),
               "--bom-db", str(self.tmp / "bom.db")]
        vao = "".join(json.dumps(m) + "\n" for m in msgs)
        r = subprocess.run(cmd, input=vao, capture_output=True, text=True, encoding="utf-8",
                           cwd=ROOT, timeout=30)
        self.assertEqual(r.returncode, 0, r.stderr)
        return [json.loads(x) for x in r.stdout.splitlines() if x.strip()]

    def test_mcp_giao_thuc(self):
        init, ds, tim, xem_la, bh = self.goi(
            {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2025-06-18"}},
            {"jsonrpc": "2.0", "method": "notifications/initialized"},
            {"jsonrpc": "2.0", "id": 2, "method": "tools/list"},
            {"jsonrpc": "2.0", "id": 3, "method": "tools/call",
             "params": {"name": "tim_ma", "arguments": {"loai": "MCB", "thong_so": {"cuc": "1P"}}}},
            {"jsonrpc": "2.0", "id": 4, "method": "tools/call",
             "params": {"name": "xem_ma", "arguments": {"model": "KHONG-CO"}}},
            {"jsonrpc": "2.0", "id": 5, "method": "tools/call", "params": {"name": "bai_hoc", "arguments": {}}},
        )
        self.assertEqual(init["result"]["serverInfo"]["name"], "pp")
        self.assertEqual(init["result"]["protocolVersion"], "2025-06-18")
        self.assertEqual(sorted(t["name"] for t in ds["result"]["tools"]), ["bai_hoc", "tim_ma", "xem_ma"])
        hang = json.loads(tim["result"]["content"][0]["text"])
        self.assertTrue(0 < len(hang) <= 20)
        self.assertTrue(all(h["loai"] == "MCB" for h in hang))
        self.assertTrue(xem_la["result"]["isError"])
        b = json.loads(bh["result"]["content"][0]["text"])
        self.assertIn("APTOMAT KHỐI", [x["khoa"] for x in b["da_duyet"]])
        self.assertEqual(b["da_bo"], [])

    def test_xem_ma_theo_id(self):
        p = next(p for p in self.dm.ds if p.model == "MS-63RA1")
        (_, r) = self.goi(
            {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}},
            {"jsonrpc": "2.0", "id": 2, "method": "tools/call",
             "params": {"name": "xem_ma", "arguments": {"sku_id": p.sku_id}}})
        self.assertEqual(json.loads(r["result"]["content"][0]["text"])["model"], "MS-63RA1")

    def test_mcp_chi_doc(self):
        self.conn.close()
        truoc = {f: os.stat(self.tmp / f).st_mtime_ns for f in ("p.db", "bom.db")}
        self.goi({"jsonrpc": "2.0", "id": 1, "method": "tools/call",
                  "params": {"name": "tim_ma", "arguments": {"loai": "MCCB"}}})
        self.assertEqual({f: os.stat(self.tmp / f).st_mtime_ns for f in truoc}, truoc)


if __name__ == "__main__":
    unittest.main()
