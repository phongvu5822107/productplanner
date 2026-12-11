"""Sinh rust/src/autozalo/danh_muc.json từ mã nguồn zca-js tại commit mốc.

Dùng: python3 rust/cong-cu/autozalo/gen_danh_muc.py <repo zca-js @7d514b9> rust/src/autozalo/danh_muc.json

- Mỗi hàm: tên, chữ ký, dòng mô tả JSDoc sát trên hàm, endpoint (`zpwServiceMap.<khoá>[0]}<đường dẫn>` và
  `${api.zpwServiceMap.<khoá>}<đường dẫn>`), phương thức (không ghi → GET), có `encodeAES(` không, blob SHA.
- `nhom`, `khoa`: Phụ lục B của spec (docs/superpowers/specs/2026-12-04-autozalo-design.md), rồi ghi đè theo
  `ghi_de` trong nhan_vi.json (mỗi ghi đè có `ly_do`); `ghi_de` cũng ghi đè được `tham_so` (`custom`: chữ ký "gọi
  thô" của bản port, plan P3 R1); `nhan`: nhãn tiếng Việt trong nhan_vi.json.
- Bỏ các hàm trong `zalo_da_bo` của nhan_vi.json (Zalo Web đã bỏ endpoint, R10): 174 hàm zca-js → 171 hàm API.
  Manifest vẫn giữ blob của mọi file nguồn (mốc không đổi).
- Cộng 2 hàm listener `requestOldMessages`, `requestOldReactions` (`ham_listener` của nhan_vi.json, P5): không có file
  apis/ riêng (nằm trong `listen.ts`), nối sau các hàm API → 173 hàm. Phương thức `WS`, không endpoint HTTP.
- `manifest`: blob SHA của 213 file trong src/ trừ src/index.ts; `su_kien`: 17 sự kiện của ListenerEvents.
- `rust` (P4): module Rust của từng hàm, lấy từ bảng hàm `BANG` trong rust/src/autozalo/ham/mod.rs, hoặc từ
  `nguon_rust` của nhan_vi.json nếu file API có khoá ở đó; `nguon_rust` chép nguyên vào danh mục để kiểm cập nhật
  zca-js map file lõi (ngoài src/apis/) sang module Rust.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

MOC = "7d514b9c1b761521d5763a391858efe64b291430"
PHIEN_BAN = "2.4.0+7d514b9"
GOC = Path(__file__).resolve().parents[3]
SPEC = GOC / "docs" / "superpowers" / "specs" / "2026-12-04-autozalo-design.md"
NHAN_VI = Path(__file__).resolve().parent / "nhan_vi.json"
RUST_SRC = GOC / "rust" / "src"
NHAN_KHOA = {"Đọc (mở)": "doc", "Gửi tin/file": "gui", "Ghi riêng tư": "rieng", "Ghi công khai": "cong_khai",
             "Phá huỷ": "pha_huy", "Phiên": "phien", "Nâng cao": "nang_cao", "Chrome đảm nhiệm": "chrome"}


def git(repo: Path, *args: str) -> str:
    return subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=True, check=True).stdout


def phu_luc_b() -> dict:
    """{tên hàm: (nhóm, khoá)} từ bảng Phụ lục B."""
    s = SPEC.read_text(encoding="utf-8")
    phan = s[s.index("## Phụ lục B"):]
    kq = {}
    for m in re.finditer(r"^\| \d+ \| `([A-Za-z0-9]+)` \| ([^|]+) \| ([^|]+) \|", phan, re.M):
        kq[m.group(1)] = (m.group(2).strip(), NHAN_KHOA[m.group(3).strip()])
    return kq


def chu_ky(src: str, name: str) -> str:
    m = re.search(r"return (?:async )?function " + re.escape(name) + r"\s*(<[^>]*>)?\s*\(", src)
    if not m:
        return ""
    i, sau, d = m.end(), m.end(), 1
    while i < len(src) and d:
        c = src[i]
        if c == "(":
            d += 1
        elif c == ")":
            d -= 1
        i += 1
    return re.sub(r"\s+", " ", src[sau:i - 1]).strip()


def mo_ta(src: str, name: str) -> str:
    m = re.search(r"return (?:async )?function " + re.escape(name) + r"\b", src)
    if not m:
        return ""
    truoc = src[:m.start()]
    het = truoc.rfind("*/")
    if het < 0 or truoc[het + 2:].strip():  # khối JSDoc phải nằm sát ngay trên hàm
        return ""
    dau = truoc.rfind("/**", 0, het)
    if dau < 0:
        return ""
    for line in truoc[dau + 3:het].splitlines():
        t = line.strip().lstrip("*").strip()
        if t and not t.startswith("@"):
            return t
    return ""


def endpoints(src: str) -> list:
    eps = []
    for k, p in re.findall(r"zpwServiceMap\.([a-z_]+)(?:\[0\])?\}([^`\"'\s,)]*)", src):
        eps.append(f"{k}:{p}")
    for u in re.findall(r"https://[a-z0-9.-]+zalo\.me[^`\"'\s,)]*", src):
        eps.append(u)
    da, ra = set(), []
    for e in eps:
        if e not in da:
            da.add(e)
            ra.append(e)
    return ra


def bang_ham() -> dict:
    """{tên hàm: "autozalo/ham/<module>.rs"} từ bảng `BANG` của rust/src/autozalo/ham/mod.rs (các hàm đã port)."""
    s = (RUST_SRC / "autozalo" / "ham" / "mod.rs").read_text(encoding="utf-8")
    khoi = re.search(r"const BANG: &\[\(&str, FnHam\)\] = &\[(.*?)\n\];", s, re.S).group(1)
    return {ten: f"autozalo/ham/{mod}.rs" for ten, mod in re.findall(r'\("(\w+)",\s*(\w+)::\w+\)', khoi)}


def khop_nguon(khoa: str, duong: str) -> bool:
    """Khoá `nguon_rust` khớp đường dẫn: bằng nhau, hoặc khoá là tiền tố thư mục (kết thúc bằng /)."""
    return khoa == duong or (khoa.endswith("/") and duong.startswith(khoa))


def main(repo: Path, ra: Path) -> None:
    head = git(repo, "rev-parse", "HEAD").strip()
    if head != MOC:
        sys.exit(f"repo zca-js đang ở {head}, cần {MOC}")
    blob = {}
    for dong in git(repo, "ls-files", "-s", "src").splitlines():
        meta, duong = dong.split("\t", 1)
        blob[duong] = meta.split()[1]
    b = phu_luc_b()
    nv = json.loads(NHAN_VI.read_text(encoding="utf-8"))
    ham = []
    bo = set(nv["zalo_da_bo"])
    bang = bang_ham()
    nguon_rust = nv["nguon_rust"]
    for f in sorted((repo / "src" / "apis").glob("*.ts")):
        ten = f.stem
        if ten in bo:
            continue
        src = f.read_text(encoding="utf-8")
        nhom, khoa = b[ten]
        gd = nv["ghi_de"].get(ten, {})
        ham.append({
            "ten": ten,
            "nhan": nv["nhan"][ten],
            "nhom": gd.get("nhom", nhom),
            "khoa": gd.get("khoa", khoa),
            "mo_ta": mo_ta(src, ten),
            "tham_so": gd.get("tham_so", chu_ky(src, ten)),
            "endpoint": endpoints(src),
            "phuong_thuc": sorted(set(re.findall(r'method:\s*"(GET|POST)"', src))) or ["GET"],
            "ma_hoa_tham_so": "encodeAES(" in src,
            "nguon": f"src/apis/{f.name}",
            "blob": blob[f"src/apis/{f.name}"],
            "rust": nguon_rust.get(f"src/apis/{f.name}", [bang[ten]] if ten in bang else []),
        })
    listen = (repo / "src" / "apis" / "listen.ts").read_text(encoding="utf-8")
    n_api = len(ham)
    for ten, hl in nv["ham_listener"].items():
        assert ten in bang, f"{ten} chưa có trong BANG"
        assert f"{ten}(" in listen, f"listen.ts không có {ten}"
        ham.append({
            "ten": ten,
            "nhan": nv["nhan"][ten],
            "nhom": hl["nhom"],
            "khoa": hl["khoa"],
            "mo_ta": hl["mo_ta"],
            "tham_so": hl["tham_so"],
            "endpoint": [],
            "phuong_thuc": ["WS"],
            "ma_hoa_tham_so": False,
            "nguon": "src/apis/listen.ts",
            "blob": blob["src/apis/listen.ts"],
            "rust": [bang[ten]],
        })
    khoi = re.search(r"interface ListenerEvents \{(.*?)\n\}", listen, re.S).group(1)
    su_kien = [{"ten": e, "du_lieu": d} for e, d in re.findall(r"^\s+([a-z_]+): \[(.*?)\];", khoi, re.M)]
    manifest = {p: blob[p] for p in sorted(blob) if p != "src/index.ts"}
    assert bo <= set(b) and n_api == len(b) - len(bo) == 171, (n_api, bo - set(b))
    assert len(b) == 174, len(b)  # Phụ lục B vẫn đúng 174 dòng
    assert len(ham) == 173, len(ham)
    assert set(b) - bo == {h["ten"] for h in ham[:n_api]}, set(b) - bo ^ {h["ten"] for h in ham[:n_api]}
    assert len(su_kien) == 17 and len(manifest) == 213, (len(su_kien), len(manifest))
    assert set(nv["nhan"]) == {h["ten"] for h in ham}
    assert all(h["rust"] for h in ham), [h["ten"] for h in ham if not h["rust"]]
    assert set(bang) <= {h["ten"] for h in ham}, set(bang) - {h["ten"] for h in ham}
    mod = {m for h in ham for m in h["rust"]} | {m for ds in nguon_rust.values() for m in ds}
    thieu_mod = sorted(m for m in mod if m.endswith(".rs") and not (RUST_SRC / m).is_file())
    assert not thieu_mod, thieu_mod
    khoa_la = [k for k in nguon_rust if not any(khop_nguon(k, p) for p in manifest)]
    assert not khoa_la, khoa_la
    loi_thieu = [p for p in manifest if not p.startswith("src/apis/") and not any(khop_nguon(k, p) for k in nguon_rust)]
    assert not loi_thieu, loi_thieu
    out = {"commit": head, "phien_ban": PHIEN_BAN, "ham": ham, "su_kien": su_kien, "manifest": manifest,
           "zalo_da_bo": nv["zalo_da_bo"], "nguon_rust": nguon_rust}
    ra.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    from collections import Counter
    print("ham", len(ham), "su_kien", len(su_kien), "manifest", len(manifest))
    print("khoa:", dict(Counter(h["khoa"] for h in ham)))


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
