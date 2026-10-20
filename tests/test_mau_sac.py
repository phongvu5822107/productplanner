"""Kiểm tra hệ màu Sakura: tương phản WCAG AA và luật "màu chỉ mang nghĩa".

Bảng giá này được đọc hàng giờ mỗi ngày và sẽ được in đen trắng. Hai điều đó
làm cho tương phản và tính độc lập với màu trở thành yêu cầu kỹ thuật, không
phải sở thích.

Bộ này bắt được loại lỗi mà không test hành vi nào chạm tới: chữ trắng trên nút
chỉ đạt 2,9:1 vẫn render đúng, vẫn bấm được, vẫn qua mọi test jsdom — nó chỉ
đơn giản là không đọc được dưới ánh sáng ban ngày.

**Đo trên bề mặt nào.** Chữ trong app chỉ nằm trên bốn bề mặt: --panel-a,
--panel-b, --raise, --raise-2. Nền trang (--ink-0) không có chữ nào, ở đó chỉ
có lưới chân trời và cánh hoa. Đo với nền trang sẽ ép cả bảng màu đi theo một
ràng buộc không tồn tại.
"""
import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "frontend" / "src"
TOKENS = SRC / "styles" / "tokens.css"
CSS_FILES = sorted(SRC.rglob("*.css"))


# ---------------------------------------------------------------------------
# WCAG 2.1 và CIELAB
# ---------------------------------------------------------------------------

def luminance(hex_color):
    h = hex_color.lstrip("#")
    channels = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    linear = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
              for c in channels]
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]


def contrast(a, b):
    la, lb = luminance(a), luminance(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def to_lab(hex_color):
    """sRGB → CIELAB (D65).

    Dùng Lab chứ không dùng tỉ lệ tương phản để so hai màu mang nghĩa với nhau.
    Tương phản WCAG chỉ đo ĐỘ SÁNG: teal và hổ phách cho tỉ lệ 1,01:1 vì chúng
    sáng ngang nhau, trong khi mắt phân biệt chúng ngay lập tức. Đo bằng độ
    sáng ở đây sẽ ép bốn màu hãng xếp thành bốn bậc xám.
    """
    h = hex_color.lstrip("#")
    rgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    r, g, b = lin
    x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047
    y = (0.2126 * r + 0.7152 * g + 0.0722 * b)
    z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883

    def f(t):
        return t ** (1 / 3) if t > 0.008856 else (7.787 * t) + (16 / 116)

    fx, fy, fz = f(x), f(y), f(z)
    return (116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz))


def delta_e(a, b):
    """Khoảng cách CIE76. Dưới ~20 là hai màu dễ bị nhầm khi nhìn lướt."""
    return sum((x - y) ** 2 for x, y in zip(to_lab(a), to_lab(b))) ** 0.5


def palette(selector):
    """Bảng màu của một bản nền, đọc thẳng từ tokens.css.

    Nhận cả hai cách viết: `#rrggbb` và `rgb(r g b / <alpha>)`. Dạng thứ hai
    là của --panel-a/--panel-b, hai token đi qua --panel-op để thanh "Trong
    suốt" chỉnh được. Alpha bị BỎ QUA có chủ đích: tương phản đo ở mức đục
    hoàn toàn, tức mặc định của app. Người tự kéo nền loãng ra là đang đánh
    đổi có ý thức; ép cả bảng màu chịu ràng buộc của mức 35% sẽ làm hỏng bảng
    màu cho tất cả những người không kéo.
    """
    css = TOKENS.read_text(encoding="utf-8")
    start = css.index(selector)
    block = css[start:css.index("}", start)]

    pal = dict(re.findall(r"(--[\w-]+):\s*(#[0-9a-fA-F]{6})", block))
    for name, r, g, b in re.findall(
            r"(--[\w-]+):\s*rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*/", block):
        pal[name] = "#%02x%02x%02x" % (int(r), int(g), int(b))
    return pal


# Washi ở :root vì nền sáng là mặc định: khoảnh khắc trước khi React gắn thuộc
# tính data-theme, trang đã phải hiển thị đúng nền sáng chứ không nháy tối.
WASHI = palette(":root {")
SUMI = palette("[data-theme='dark'] {")
THEMES = (("Washi", WASHI), ("Sumi", SUMI))

# Bốn bề mặt thật sự có chữ.
SURFACES = ["--panel-a", "--panel-b", "--raise", "--raise-2"]

TEXT_TOKENS = [
    ("tx", "chữ chính"),
    ("tx-2", "chữ phụ"),
    ("tx-3", 'chữ mờ và "chưa có"'),
    ("sakura", "chữ nhấn"),
    ("ok", "chữ xanh lá"),
    ("warn", "chữ hổ phách"),
    ("err", "chữ đỏ"),
    ("kin", "chữ vàng kim"),
    ("b-tengen", "nhãn Tengen"),
    ("b-megmeet", "nhãn Megmeet"),
    ("b-shizuma", "nhãn Shizuma"),
    ("b-hao", "nhãn Hao Phuong"),
    ("b-other", "nhãn hãng khác"),
]


class TestTuongPhan(unittest.TestCase):
    def _check(self, pal, mode):
        for token, label in TEXT_TOKENS:
            fg = pal.get(f"--{token}")
            self.assertIsNotNone(fg, f"bản {mode} thiếu token --{token}")
            for bg_name in SURFACES:
                bg = pal[bg_name]
                with self.subTest(mode=mode, text=label, on=bg_name):
                    ratio = contrast(fg, bg)
                    self.assertGreaterEqual(
                        round(ratio, 2), 4.5,
                        f"bản {mode}: {label} trên {bg_name} chỉ {ratio:.2f}:1")

    def test_chu_dat_aa_ban_sang(self):
        self._check(WASHI, "Washi")

    def test_chu_dat_aa_ban_toi(self):
        self._check(SUMI, "Sumi")

    def test_nen_sang_la_mac_dinh(self):
        """Không có data-theme nào thì trang phải ra nền sáng.

        Nếu Sumi nằm ở :root, khoảnh khắc trước khi React chạy sẽ là nền tối
        rồi nháy sang sáng. Đưa Washi lên :root là cách duy nhất khử cú nháy đó
        mà không cần một đoạn script chặn render trong <head>.
        """
        css = TOKENS.read_text(encoding="utf-8")
        self.assertLess(css.index(":root {"), css.index("[data-theme='dark'] {"))
        root = css[css.index(":root {"):css.index("[data-theme='dark'] {")]
        self.assertIn("color-scheme: light", root)
        self.assertIn("--ink-0: #d5cee0", root, ":root phải mang bảng màu Washi")

    def test_chu_tren_nut_chinh_doc_duoc(self):
        """Nút Clone là nút được bấm nhiều nhất trong app."""
        for mode, pal in THEMES:
            with self.subTest(mode=mode):
                ratio = contrast(pal["--sakura-ink"], pal["--sakura-btn"])
                self.assertGreaterEqual(round(ratio, 2), 4.5,
                                        f"bản {mode}: chữ nút chỉ {ratio:.2f}:1")

    def test_nen_nut_va_mau_chu_nhan_la_hai_token(self):
        """Một màu không thể vừa đủ sáng để làm chữ trên nền tối, vừa đủ tối để
        chữ trắng đứng trên nó đạt AA. Gộp lại là chắc chắn hỏng một trong hai."""
        for mode, pal in THEMES:
            with self.subTest(mode=mode):
                self.assertIn("--sakura-btn", pal)
                self.assertIn("--sakura-ink", pal)

    def test_ba_bac_chu_phan_tang_ro_rang(self):
        for mode, pal in THEMES:
            bg = pal["--panel-a"]
            r1, r2, r3 = (contrast(pal[f"--tx{s}"], bg) for s in ("", "-2", "-3"))
            with self.subTest(mode=mode):
                self.assertGreater(r1, r2, f"bản {mode}: tx không đậm hơn tx-2")
                self.assertGreater(r2, r3, f"bản {mode}: tx-2 không đậm hơn tx-3")


def _quy_tac(css):
    """[(selector, {thuộc tính: giá trị}, vị trí, trong_reduced_transparency)] —
    đủ cho CSS của repo (không lồng quá một tầng @media)."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    vung_rt = [(m.start(), m.end()) for m in re.finditer(
        r"@media[^{]*prefers-reduced-transparency[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}", css)]
    ra = []
    for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", css):
        sel = " ".join(m.group(1).split())
        if sel.startswith("@"):
            continue
        decl = {}
        for d in m.group(2).split(";"):
            if ":" in d:
                k, v = d.split(":", 1)
                decl[k.strip()] = " ".join(v.split())
        rt = any(a <= m.start() < b for a, b in vung_rt)
        ra.append((sel, decl, m.start(), rt))
    return ra


class TestNutChinh(unittest.TestCase):
    """Nút chính (nền --sakura-btn, chữ --sakura-ink) phải giữ đúng hai màu đó
    ở MỌI trạng thái.

    Lớp nút gốc thường có luật :hover đổi nền/chữ (`.btn:hover:not(:disabled)`
    đặt nền --raise-2), và luật đó nặng hơn `.btn--go` một bậc pseudo-class.
    Không có luật :hover riêng cho nút chính thì rê chuột lên Clone là chữ
    trắng trên nền trắng (1,1:1) — render vẫn đúng, test DOM vẫn qua. Tương tự
    luật nền đặc khi tắt hiệu ứng trong suốt: chọn `.btn` trần là nhuộm luôn
    nút chính thành nền đặc của kính.
    """

    def _nut_chinh(self):
        """{(file, lớp chính): lớp gốc} — lớp gốc là phần trước "--" (`.btn--go` → `.btn`)."""
        ra = {}
        for path in CSS_FILES:
            for sel, decl, _, _ in _quy_tac(path.read_text(encoding="utf-8")):
                if (re.fullmatch(r"\.[\w-]+--[\w-]+", sel)
                        and decl.get("background", decl.get("background-color")) == "var(--sakura-btn)"):
                    ra[(path, sel)] = sel.split("--")[0]
        return ra

    def test_co_tim_thay_nut_chinh(self):
        self.assertIn(".btn--go", {s for _, s in self._nut_chinh()})
        self.assertIn(".todo__btn--pri", {s for _, s in self._nut_chinh()})

    def test_re_chuot_khong_doi_mau_nut_chinh(self):
        for (path, chinh), goc in self._nut_chinh().items():
            quy_tac = _quy_tac(path.read_text(encoding="utf-8"))
            for sel, decl, vt, _ in quy_tac:
                if not sel.startswith(goc + ":hover"):
                    continue
                duoi = sel[len(goc):]
                doi = {k for k in decl if k in ("background", "background-color", "color")}
                if not doi:
                    continue
                with self.subTest(file=path.name, rule=sel):
                    rieng = [(d, v) for s, d, v, _ in quy_tac if s == chinh + duoi and v > vt]
                    self.assertTrue(rieng, f"{sel} đổi {sorted(doi)} mà {chinh + duoi} không đặt lại")
                    gop = {}
                    for d, _ in rieng:
                        gop.update(d)
                    for k in doi:
                        mong = "var(--sakura-ink)" if k == "color" else "var(--sakura-btn)"
                        if k == "background-color" and "background" in gop:
                            k = "background"
                        self.assertEqual(gop.get(k), mong, f"{chinh + duoi}: {k}")

    def test_nen_dac_khi_tat_trong_suot_khong_nhuom_nut_chinh(self):
        goc_cua = {}
        for (path, chinh), goc in self._nut_chinh().items():
            goc_cua.setdefault(goc, set()).add(chinh)
        for path in CSS_FILES:
            for sel, decl, _, rt in _quy_tac(path.read_text(encoding="utf-8")):
                if not rt or not ({"background", "background-color"} & set(decl)):
                    continue
                for phan in (x.strip() for x in sel.split(",")):
                    for goc, chinhs in goc_cua.items():
                        if phan == goc or phan.startswith(goc + ":"):
                            with self.subTest(file=path.name, sel=phan):
                                for chinh in chinhs:
                                    self.assertIn(f":not({chinh})", phan,
                                                  f"{phan} nhuộm cả {chinh} khi tắt trong suốt")


class TestMauMangNghia(unittest.TestCase):
    """Ràng buộc đặt theo từng HỌ, không đặt chéo giữa các họ.

    - **Màu hãng** là chấm nhỏ đứng cạnh mã SKU. Bốn hãng phải phân biệt được
      với nhau, nếu không chấm màu mất hết tác dụng.
    - **Màu trạng thái** luôn đi kèm chữ ("Xong", "Cần xem lại"). Chúng vẫn
      phải khác nhau để liếc là thấy, nhưng chữ mới là kênh chính.
    - **Chéo giữa hai họ thì không ràng buộc.** Chấm hãng và pill trạng thái
      không bao giờ là hai lựa chọn của cùng một câu hỏi, và cả hai đều có chữ
      bên cạnh. Ép chúng khác nhau sẽ đẩy màu hãng ra khỏi màu nhận diện thật.
    """

    BRANDS = ["b-tengen", "b-megmeet", "b-shizuma", "b-hao", "b-other"]
    STATUSES = ["ok", "warn", "err"]

    def _pairs(self, keys, floor, family):
        for mode, pal in THEMES:
            for i, a in enumerate(keys):
                for b in keys[i + 1:]:
                    with self.subTest(mode=mode, pair=f"{a}/{b}"):
                        d = delta_e(pal[f"--{a}"], pal[f"--{b}"])
                        self.assertGreaterEqual(
                            d, floor,
                            f"bản {mode}: {family} {a} và {b} quá gần "
                            f"(ΔE {d:.1f}, cần ≥ {floor})")

    def test_nam_mau_hang_phan_biet_duoc(self):
        self._pairs(self.BRANDS, 25, "màu hãng")

    def test_mau_trang_thai_phan_biet_duoc(self):
        self._pairs(self.STATUSES, 20, "màu trạng thái")

    def test_moi_trang_thai_deu_co_nhan_chu(self):
        """Điều kiện để phần chéo-họ ở trên được phép nới lỏng.

        Nếu một ngày pill bỏ chữ đi và chỉ còn chấm màu, bài này đổ, và lúc đó
        ràng buộc chéo-họ mới thật sự cần thiết.
        """
        src = (SRC / "services" / "runStatus.ts").read_text(encoding="utf-8")
        for label in ("Xong", "Không đổi", "Cần xem lại", "Lỗi", "Đang chạy",
                      "Thêm", "Xoá", "Đổi giá trị", "Tham số"):
            with self.subTest(label=label):
                self.assertRegex(src, rf"""['"]{re.escape(label)}['"]""",
                                 f"thiếu nhãn chữ cho trạng thái: {label}")

    def test_thieu_gia_bao_bang_chu_khong_chi_bang_mau(self):
        src = (SRC / "features" / "search" / "ResultsPanel.tsx").read_text(encoding="utf-8")
        self.assertIn("chưa có giá", src,
                      "SKU thiếu giá phải nói bằng chữ, không chỉ đổi màu")


class TestHieuNang(unittest.TestCase):
    """Ba luật, cả ba đều rút ra từ lỗi thật ở các bản trước."""

    @staticmethod
    def rules(text):
        text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
        return re.findall(r"([^{}]+)\{([^{}]*)\}", text)

    @staticmethod
    def keyframe_bodies(text):
        """Cắt đúng thân mỗi @keyframes bằng cách đếm ngoặc.

        Regex ngây thơ hỏng với keyframes viết gọn trên một dòng: nó chạy tiếp
        tới dấu } xuống dòng ở tận quy tắc sau và nuốt cả quy tắc không phải
        animation.
        """
        bodies = []
        for match in re.finditer(r"@keyframes[^{]*\{", text):
            i, depth = match.end() - 1, 0
            while i < len(text):
                if text[i] == "{":
                    depth += 1
                elif text[i] == "}":
                    depth -= 1
                    if depth == 0:
                        break
                i += 1
            bodies.append(text[match.end():i])
        return bodies

    def test_chi_animate_transform_va_opacity(self):
        """Animate width/height/top/left buộc tính lại layout mỗi khung hình."""
        found = False
        allowed = {"transform", "opacity", "translate", "scale", "rotate"}
        for path in CSS_FILES:
            text = re.sub(r"/\*.*?\*/", "", path.read_text(encoding="utf-8"), flags=re.S)
            for block in self.keyframe_bodies(text):
                found = True
                for prop in re.findall(r"(?:^|[;{\s])([a-z-]+)\s*:", block):
                    with self.subTest(file=path.name, prop=prop):
                        self.assertIn(prop, allowed,
                                      f"{path.name}: keyframes animate '{prop}'")
        self.assertTrue(found, "không tìm thấy @keyframes nào để kiểm tra")

    def test_moi_file_co_animation_deu_ton_trong_reduced_motion(self):
        for path in CSS_FILES:
            text = path.read_text(encoding="utf-8")
            if not re.search(r"^\s*animation\s*:", text, re.M):
                continue
            with self.subTest(file=path.name):
                self.assertIn("prefers-reduced-motion", text,
                              f"{path.name} có animation nhưng không có đường lui")

    def test_lop_kinh_co_duong_lui_khi_tat_hieu_ung_trong_suot(self):
        blob = "\n".join(p.read_text(encoding="utf-8") for p in CSS_FILES)
        self.assertIn("prefers-reduced-transparency", blob,
                      "phải có nền đặc dự phòng khi người dùng tắt hiệu ứng trong suốt")


class TestNguonSuThatDuyNhat(unittest.TestCase):
    """Màu chỉ được khai báo trong tokens.css.

    Một mã màu viết cứng là một góc app không đổi theo nền. Loại lỗi này không
    bao giờ hiện ra ở bản tối — nó chỉ hiện khi ai đó bật bản sáng, thường là
    sau khi đã bàn giao.
    """

    def test_khong_co_ma_mau_cung_ngoai_tokens_css(self):
        for path in CSS_FILES:
            if path.name == "tokens.css":
                continue
            text = re.sub(r"/\*.*?\*/", "",
                          path.read_text(encoding="utf-8"), flags=re.S)
            # Bỏ qua data: URI (icon SVG nhúng) và mask-image: cả hai chỉ dùng
            # kênh alpha, giá trị màu trong đó không hiện ra màn hình.
            text = re.sub(r"url\(\"data:[^\"]*\"\)", "", text)
            text = re.sub(r"mask-image:[^;]*;", "", text)
            hits = re.findall(r"#[0-9a-fA-F]{3,8}\b", text)
            with self.subTest(file=path.name):
                self.assertEqual(hits, [], f"{path.name} viết cứng mã màu {hits}")

    def test_mau_hang_doc_tu_token_khong_chep_lai(self):
        src = (SRC / "services" / "brands.ts").read_text(encoding="utf-8")
        self.assertNotRegex(src, r"#[0-9a-fA-F]{6}",
                            "brands.ts viết cứng mã màu thay vì trỏ tới token")
        self.assertIn("--brand", src.replace("--b-", "--brand"))


if __name__ == "__main__":
    unittest.main()
