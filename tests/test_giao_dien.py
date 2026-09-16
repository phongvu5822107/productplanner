"""Quét mã nguồn giao diện tìm lỗi cấu trúc.

Bộ này và bộ Vitest bắt hai loại lỗi khác nhau. Vitest bấm vào nút và xem
chuyện gì xảy ra — nó bắt lỗi hành vi. Bộ này đọc mã nguồn và tìm những mẫu
sai mà *chưa* gây lỗi hôm nay nhưng chắc chắn sẽ gây lỗi: một fetch gọi thẳng
ra internet, một mã màu viết cứng, một lời gọi `openpyxl` mở file Excel ở chế
độ ghi.
"""
import json
import math
import re
import subprocess
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

ROOT = Path(__file__).resolve().parent.parent
FE = ROOT / "frontend"
SRC = FE / "src"
CODE = [p for p in sorted(SRC.rglob("*.tsx")) + sorted(SRC.rglob("*.ts"))
        if "/test/" not in p.as_posix()]
CSS = sorted(SRC.rglob("*.css"))


def read(path):
    return path.read_text(encoding="utf-8")


def strip_comments(text):
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    return re.sub(r"^\s*//.*$", "", text, flags=re.M)


class TestChayHoanToanOffline(unittest.TestCase):
    """Không một byte nào được đi ra internet.

    Đây là lời hứa lớn nhất của tool: dữ liệu giá của cả danh mục nằm trên máy
    và ở nguyên đó. Một thẻ <link> tới Google Fonts là đủ để phá lời hứa đó, và
    không ai nhận ra cho tới khi mất mạng.
    """

    # Không gian tên XML: xuất hiện trong SVG nhúng dạng data: URI và không bao
    # giờ được tải về.
    XML_NS = ("http://www.w3.org/2000/svg", "http://www.w3.org/1999/xlink")

    def test_ma_nguon_khong_goi_ra_ngoai(self):
        for path in CODE + CSS:
            text = strip_comments(read(path))
            urls = [u for u in re.findall(r"""["'(](https?://[^"')\s]+)""", text)
                    if not u.startswith(self.XML_NS)]
            with self.subTest(file=path.name):
                self.assertEqual(urls, [], f"{path.name} trỏ ra ngoài: {urls}")

    def test_html_goc_khong_nhung_tai_nguyen_tu_mang(self):
        html = read(FE / "index.html")
        self.assertNotIn("http://", html)
        self.assertNotIn("https://", html)

    def test_phong_chu_nhung_cuc_bo_va_ton_tai(self):
        css = strip_comments(read(SRC / "styles" / "fonts.css"))
        self.assertNotIn("@import", css, "không được @import phông từ mạng")
        srcs = re.findall(r"url\('([^']+)'\)", css)
        self.assertGreaterEqual(len(srcs), 10, "thiếu khai báo @font-face")
        for s in srcs:
            with self.subTest(src=s):
                self.assertTrue(s.startswith("/fonts/"), f"phông không cục bộ: {s}")
                self.assertTrue((FE / "public" / s.lstrip("/")).is_file(),
                                f"thiếu file phông: {s}")

    def test_ban_build_khong_goi_mang(self):
        web = ROOT / "web"
        if not (web / "index.html").is_file():
            self.skipTest("chưa build")
        for path in (web / "assets").glob("*.js"):
            text = path.read_text(encoding="utf-8", errors="ignore")
            with self.subTest(file=path.name):
                self.assertNotRegex(text, r"""fetch\(\s*["']https?://""")
                self.assertNotRegex(text, r"""new\s+WebSocket\(\s*["']wss?://""")


class TestApiClient(unittest.TestCase):
    def test_fetch_chi_goi_o_mot_cho(self):
        """Rải fetch khắp component nghĩa là mỗi chỗ xử lý lỗi một kiểu, và sớm
        muộn có chỗ nuốt lỗi im lặng."""
        bad = [p.name for p in CODE
               if p.name != "api.ts" and re.search(r"\bfetch\(", strip_comments(read(p)))]
        self.assertEqual(bad, [], f"gọi fetch ngoài api.ts: {bad}")

    def test_client_bat_ca_ba_loai_loi(self):
        src = read(SRC / "services" / "api.ts")
        self.assertIn("catch", src)
        self.assertIn("JSON.parse", src)
        self.assertIn("res.ok", src, "phải kiểm tra mã HTTP, không chỉ trường error")

    def test_client_va_backend_khop_danh_sach_endpoint(self):
        block = read(ROOT / "app" / "api.py").split("ROUTES = {")[1].split("}")[0]
        routes = set(re.findall(r'"(\w+)":', block))
        called = set(re.findall(r"""post<[^>]*>\(\s*['"](\w+)['"]""",
                                read(SRC / "services" / "api.ts")))
        self.assertEqual(routes - called, set(),
                         f"client chưa dùng endpoint: {sorted(routes - called)}")
        self.assertEqual(called - routes, set(),
                         f"client gọi endpoint không tồn tại: {sorted(called - routes)}")


class TestBaoVeFileExcel(unittest.TestCase):
    """products là gương của Excel, chỉ đọc.

    Một ô input gắn vào giá trị sản phẩm là bước đầu tiên trên con đường biến
    tool thành nơi nhập liệu thứ hai — đúng thứ bản v1 đã chết vì nó.
    """

    def test_client_khong_co_endpoint_ghi(self):
        client = read(SRC / "services" / "api.ts")
        for verb in ("write", "save_excel", "export_excel", "update_product", "delete_"):
            self.assertNotIn(verb, client, f"client có vẻ gọi endpoint ghi: {verb}")

    def test_khong_component_nao_sua_du_lieu_san_pham(self):
        for name in ("features/search/ProductCard.tsx",
                     "features/search/ResultsPanel.tsx",
                     "features/issues/MissingPricePanel.tsx"):
            src = read(SRC / name)
            with self.subTest(component=name):
                self.assertNotRegex(src, r"<input(?![^>]*type=[\"']checkbox)",
                                    f"{name} có ô nhập liệu trên dữ liệu sản phẩm")
                self.assertNotIn("contentEditable", src)

    def test_giao_dien_khong_cham_toi_file_xlsx(self):
        for path in CODE:
            text = read(path).lower()
            with self.subTest(file=path.name):
                self.assertNotIn("openpyxl", text)


class TestTrongXoay(unittest.TestCase):
    """Trống xoay là CSS 3D thuần, không thư viện nào."""

    def test_khong_con_thu_vien_3d(self):
        pkg = json.loads(read(FE / "package.json"))
        deps = {**pkg.get("dependencies", {}), **pkg.get("devDependencies", {})}
        for gone in ("three", "@react-three/fiber", "@types/three", "animejs"):
            self.assertNotIn(gone, deps, f"{gone} vẫn còn trong package.json")

    def test_chi_ba_thu_vien_chay_that(self):
        deps = json.loads(read(FE / "package.json"))["dependencies"]
        self.assertEqual(sorted(deps), ["@phosphor-icons/react", "react", "react-dom"])

    def test_phep_bien_hinh_dung_cong_thuc(self):
        """R = P là điều kiện để mặt trước vẽ ở tỉ lệ 1:1."""
        css = read(SRC / "cockpit" / "drum.css")
        # Neo vào ĐẦU DÒNG. Không có neo này, quy tắc
        # `.drum__rig.is-sizing .face {` đứng trên nó cũng chứa chuỗi
        # ".face {" và bị bắt nhầm, bài này đọc phải một khối rỗng rồi đổ.
        start = css.index("\n.face {") + 1
        face = css[start:css.index("}", start)]
        self.assertIn("translateZ(var(--P))", face)
        self.assertIn("rotateY(", face)
        self.assertIn("translateZ(calc(-1 * var(--P)))", face)

    def test_moi_bien_hinh_hoc_deu_duoc_khai_bao(self):
        tokens = read(SRC / "styles" / "tokens.css")
        for v in ("--W:", "--H:", "--P:", "--ANG:", "--spin:"):
            self.assertIn(v, tokens, f"thiếu biến hình học {v}")

    def test_ca_nam_panel_cung_mot_be_rong(self):
        """Một biến --W duy nhất.

        Trước đây mặt giữa rộng hơn hai mặt bên, nên .face phải bù trừ `left`
        cho chênh lệch đó. Thêm lại --Wc hay --Ws mà quên gỡ phép bù là cách
        làm lệch cả năm panel mà không ai nhận ra ngay.
        """
        tokens = read(SRC / "styles" / "tokens.css")
        self.assertNotIn("--Wc", tokens)
        self.assertNotIn("--Ws", tokens)
        self.assertNotIn(".face--c", read(SRC / "cockpit" / "drum.css"))

    def test_nut_xoa_ket_qua_ton_tai_o_ca_hai_khung(self):
        for name in ("features/search/ResultsPanel.tsx",
                     "features/search/LookupPanel.tsx"):
            with self.subTest(panel=name):
                src = read(SRC / name)
                self.assertIn("onClear", src)
                self.assertIn("panel__clear", src)

    def test_khong_dung_opacity_lam_mo_panel(self):
        """opacity tạo composited layer riêng; trong ngữ cảnh 3D trình duyệt
        rasterize layer đó ở độ phân giải thấp rồi phóng to, chữ nhoè."""
        css = read(SRC / "cockpit" / "drum.css")
        block = css[css.index(".panel::after"):css.index(".panel__hd")]
        self.assertIn("--veil-2", block)
        self.assertNotRegex(block, r"^\s*opacity\s*:", "dùng opacity làm mờ panel")

    def test_khong_backdrop_filter_trong_ngu_canh_3d(self):
        self.assertNotIn("backdrop-filter", read(SRC / "cockpit" / "drum.css"))

    def test_trong_suot_di_qua_nen_panel_chu_khong_qua_opacity(self):
        """Thanh Trong suốt chỉ được làm loãng NỀN panel.

        Đặt opacity lên .panel sẽ dính đúng cái bẫy mà .panel::after đã tránh:
        composited layer bị rasterize ở độ phân giải thấp trong ngữ cảnh 3D,
        chữ nhoè. Loãng màu nền thì chữ vẫn vẽ đặc và sắc.
        """
        tokens = read(SRC / "styles" / "tokens.css")
        self.assertIn("--panel-op:", tokens, "thiếu mặc định --panel-op")
        for var in ("--panel-a:", "--panel-b:"):
            for line in tokens.splitlines():
                if line.strip().startswith(var):
                    self.assertIn("var(--panel-op)", line,
                                  f"{var} không đi qua --panel-op")

    def test_popover_chinh_hinh_hoc_khong_bi_loang_theo(self):
        """Kéo thanh Trong suốt xuống 35% mà chính popover cũng mờ theo thì
        không còn đọc được số để kéo tiếp. Nó tự ghim --panel-op về 1."""
        css = read(SRC / "cockpit" / "sizedial.css")
        block = css[css.index(".dial__pop {"):css.index("}", css.index(".dial__pop {"))]
        self.assertIn("--panel-op: 1", block)

    def test_asset_nen_nam_trong_git_va_khong_phinh(self):
        """Trần dung lượng cho hai file nền.

        Đây là loại lỗi im lặng mà repo này đã có tiền lệ với `data/`: thả file
        gốc vào `public/bg/` thì mọi thứ vẫn chạy đúng, chỉ là repo phình lên
        và không ai biết cho tới lúc clone về máy khác. Bản gốc là GIF 23MB và
        MP4 1,6MB; bản dùng thật là 336KB và 194KB.

        Trần đặt rộng rãi để còn chỗ đổi file, nhưng đủ chặt để chặn bản gốc.
        """
        BG = FE / "public" / "bg"
        tran = {"sakura.mp4": 600_000, "sakura.webp": 300_000}

        tracked = subprocess.run(
            ["git", "ls-files", "frontend/public/bg"],
            cwd=ROOT, capture_output=True, text=True, check=True).stdout.split()

        for ten, gioi_han in tran.items():
            with self.subTest(file=ten):
                f = BG / ten
                self.assertTrue(f.is_file(), f"thiếu {ten}")
                co = f.stat().st_size
                self.assertLessEqual(
                    co, gioi_han,
                    f"{ten} nặng {co / 1000:.0f}KB, trần {gioi_han / 1000:.0f}KB "
                    f"— nén lại trước khi commit")
                self.assertIn(f"frontend/public/bg/{ten}", tracked,
                              f"{ten} chưa được git theo dõi")

    def test_video_nen_khong_mang_theo_tieng(self):
        """Nền là hình, không phải phim. Track âm thanh chỉ tổ nặng thêm file
        và chờ một cú `muted` không bao giờ được phép quên."""
        out = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "stream=codec_type",
             "-of", "csv=p=0", str(FE / "public" / "bg" / "sakura.mp4")],
            capture_output=True, text=True)
        if out.returncode != 0:
            self.skipTest("máy này không có ffprobe")
        self.assertEqual(out.stdout.split(), ["video"], "video nền còn track tiếng")

    def test_lam_mo_dat_tren_nen_chu_khong_tren_panel(self):
        """`backdrop-filter` trên .panel KHÔNG chạy: `.drum__rig` có
        `transform-style: preserve-3d` nên nó là một backdrop root, panel sẽ
        lấy mẫu một vùng rỗng. Cách đúng là làm mờ chính lớp nền."""
        bg = read(SRC / "components" / "backdrop.css")
        self.assertRegex(bg, r"\.bg__media[^}]*filter:\s*blur\(", "lớp nền chưa được làm mờ")
        self.assertNotIn("backdrop-filter", bg)

    def test_lop_nen_phu_kin_khung_nhin(self):
        """`<video>` và `<img>` là replaced element: với `width: auto` chúng lấy
        KÍCH THƯỚC NỘI TẠI, không giãn theo `inset` như một `<div>`.

        Lỗi thật đã xảy ra: `.bg__media` chỉ có `inset` mà không có width/height,
        nên video 1280×720 vẽ đúng 1280px và để hở một dải trống bên phải trên
        mọi màn rộng hơn thế. Ảnh không lộ lỗi vì nó tình cờ rộng 1600px — trùng
        hợp, không phải phép sửa. Bài này canh cả hai chiều phải khai báo tường
        minh và phải bám vào 100% của khung nhìn.
        """
        bg = read(SRC / "components" / "backdrop.css")
        i = bg.index(".bg__media {")
        block = bg[i:bg.index("}", i)]
        for chieu in ("width", "height"):
            self.assertRegex(block, rf"{chieu}:\s*calc\(100%",
                             f"{chieu} của lớp nền không bám vào khung nhìn")

    def test_bu_mep_blur_tinh_tu_chinh_ban_kinh_blur(self):
        """blur lấy trung bình cả pixel ngoài mép, mà ngoài mép là trong suốt —
        không nới ra thì bốn cạnh màn hình có viền xám nhạt.

        Phép bù phải suy ra từ `--bg-blur`, không được là một hệ số `scale()`
        ghi cứng: `scale` nới theo TỈ LỆ bề rộng cửa sổ, nên cùng một hệ số vừa
        đủ trên màn lớn lại thiếu trên màn nhỏ, và khi kéo blur về 0 thì nó vẫn
        cắt cụt ảnh vô cớ.
        """
        bg = read(SRC / "components" / "backdrop.css")
        self.assertRegex(bg, r"--bg-bleed:\s*calc\([^)]*var\(--bg-blur\)",
                         "phần bù mép không suy ra từ --bg-blur")
        i = bg.index(".bg__media {")
        block = bg[i:bg.index("}", i)]
        self.assertIn("var(--bg-bleed)", block, "lớp nền không dùng phần bù mép")
        self.assertNotIn("scale(", block, "còn dùng scale ghi cứng để bù mép")

    def test_lam_mo_nen_chinh_duoc_va_co_mac_dinh(self):
        """16px trên một video đã bị hạ xuống 960×540 cho ra một mảng hồng
        không đọc ra gì — con số đúng phải nhìn mới biết, nên nó là thanh
        trượt chứ không phải hằng số trong mã nguồn."""
        # Mặc định 0: nền hiện nguyên vẹn, ai muốn mờ thì tự kéo.
        self.assertRegex(read(SRC / "styles" / "tokens.css"), r"--bg-blur:\s*0px")
        dial = read(SRC / "cockpit" / "SizeDial.tsx")
        self.assertIn("--bg-blur", dial, "SizeDial không ghi được --bg-blur")
        self.assertIn('label="Làm mờ"', dial, "thiếu thanh Làm mờ")

    def test_bien_lift_la_nghich_dao_cua_panel_op(self):
        """Panel càng trong thì card càng nổi. Một biến dẫn xuất, hai chiều —
        không có hai con số nào phải đồng bộ bằng tay."""
        tokens = read(SRC / "styles" / "tokens.css")
        self.assertRegex(tokens, r"--lift:\s*calc\(1\s*-\s*var\(--panel-op\)\)")

    def test_vong_cung_bon_the_khong_de_nhau(self):
        """Bốn thẻ hãng ở Tổng quan xoay quanh trục Y, nên cạnh thẻ bị đẩy ra
        ngoài ô mà layout cấp cho nó — lượng đẩy tỉ lệ với bề rộng thẻ, còn
        `gap` thì đứng yên. Thẻ nở tự do là hai cạnh chạm nhau.

        Bài này chạy lại đúng phép chiếu phối cảnh của trình duyệt, ở cả bề
        rộng hẹp nhất lẫn trần `max-width`. Nó đã bắt được lỗi thật: `gap: 5px`
        với thẻ không có trần cho khe ÂM 11,8px ở khung bung full-bleed.
        """
        css = read(SRC / "features" / "overview" / "overview.css")

        gap = float(re.search(r"\.oarc\s*\{[^}]*?gap:\s*([\d.]+)px", css, re.S).group(1))
        wmax = float(re.search(r"\.oarc__i\s*\{[^}]*?max-width:\s*([\d.]+)px",
                               css, re.S).group(1))
        persp = float(re.search(r"perspective:\s*([\d.]+)px", css).group(1))
        angles = [float(a) for a in
                  re.findall(r"nth-child\(\d\)\s*\{\s*transform:\s*rotateY\(([-\d.]+)deg\)", css)]
        dzs = []
        for m in re.finditer(r"nth-child\(\d\)\s*\{\s*transform:\s*rotateY\([-\d.]+deg\)"
                             r"(?:\s*translateZ\(([-\d.]+)px\))?", css):
            dzs.append(float(m.group(1)) if m.group(1) else 0.0)

        self.assertEqual(len(angles), 4, "phải có đúng bốn thẻ trong vòng cung")

        def khe_that(w):
            """Khe hở NHỎ NHẤT giữa hai thẻ kề nhau, sau phép chiếu."""
            total = 4 * w + 3 * gap
            canh = []
            for i in range(4):
                t = math.radians(angles[i])
                cx = -total / 2 + i * (w + gap) + w / 2
                pts = []
                for u in (-w / 2, w / 2):
                    x = u * math.cos(t) + dzs[i] * math.sin(t)
                    z = -u * math.sin(t) + dzs[i] * math.cos(t)
                    pts.append((cx + x) * persp / (persp - z))
                canh.append(pts)
            return min(canh[i + 1][0] - canh[i][1] for i in range(3))

        # Hẹp nhất: panel 540px của breakpoint 1180 trừ đệm hai bên.
        for w in ((540 - 28 - 3 * gap) / 4, wmax):
            with self.subTest(be_rong_the=round(w, 1)):
                self.assertGreater(
                    khe_that(w), 4,
                    f"thẻ rộng {w:.1f}px chỉ còn khe {khe_that(w):.2f}px — "
                    f"giảm gap hoặc max-width")

    def test_bung_full_bleed_khong_dung_lai_bien_hinh_hoc(self):
        """Chế độ bung phải độc lập với W/H/P/ANG — bốn thanh kia chỉ chi phối
        chế độ 3D. Nhét var(--W) vào quy tắc is-blown là trói hai thứ lại."""
        css = read(SRC / "cockpit" / "drum.css")
        start = css.index(".drum__rig.is-blown")
        block = css[start:css.index("/* ---", start)]
        for v in ("var(--W)", "var(--H)", "var(--P)", "var(--ANG)"):
            self.assertNotIn(v, block, f"chế độ bung còn phụ thuộc {v}")


class TestTruyCapDuoc(unittest.TestCase):
    def test_thanh_dieu_huong_bao_khung_dang_mo(self):
        src = read(SRC / "cockpit" / "Drum.tsx")
        self.assertIn("aria-current", src)
        self.assertIn("aria-label", src)

    def test_card_la_dialog_va_bao_trang_thai_mo_rong(self):
        src = read(SRC / "features" / "search" / "ProductCard.tsx")
        self.assertIn('role="dialog"', src)
        self.assertIn("aria-modal", src)
        self.assertIn("aria-expanded", src)

    def test_moi_o_loc_deu_co_nhan(self):
        src = read(SRC / "app" / "AppShell.tsx")
        selects = len(re.findall(r"<select", src))
        labels = len(re.findall(r'aria-label="[^"]+"[^>]*>?\s*$|aria-label="', src))
        self.assertGreaterEqual(labels, selects, "có ô chọn thiếu aria-label")

    def test_toast_dung_dung_muc_do(self):
        src = read(SRC / "components" / "Toasts.tsx")
        self.assertIn("aria-live", src)
        self.assertIn("'alert'", src)
        self.assertIn("'status'", src)

    def test_focus_visible_duoc_dinh_nghia(self):
        css = read(SRC / "styles" / "global.css")
        self.assertIn(":focus-visible", css)
        self.assertIn("outline", css)

    def test_moi_nut_chi_co_icon_deu_co_nhan(self):
        bad = []
        for path in CODE:
            for m in re.finditer(
                    r"<button\b([^>]*)>\s*\{?\s*<[A-Z]\w+\s[^>]*/>\s*\}?\s*</button>",
                    read(path), re.S):
                if "aria-label" not in m.group(1):
                    bad.append(f"{path.name}: {m.group(0)[:60]}")
        self.assertEqual(bad, [], f"nút chỉ có icon mà thiếu nhãn: {bad}")


class TestCauHinhBuild(unittest.TestCase):
    def test_build_ra_dung_thu_muc_server_phuc_vu(self):
        self.assertIn("outDir: '../web'", read(FE / "vite.config.ts"))

    def test_duong_dan_asset_la_tuong_doi(self):
        """Asset tương đối thì bản build chạy được dưới bất kỳ gốc URL nào —
        server Python, `vite preview`, hay mở từ thư mục khác."""
        self.assertIn("base: './'", read(FE / "vite.config.ts"))

    def test_index_khong_tro_hut_file(self):
        web = ROOT / "web"
        if not (web / "index.html").is_file():
            self.skipTest("chưa build")
        html = read(web / "index.html")
        for ref in re.findall(r'(?:src|href)="([^"]+)"', html):
            if ref.startswith(("http", "data:")):
                continue
            with self.subTest(ref=ref):
                self.assertTrue((web / ref.lstrip("./")).is_file(),
                                f"index.html trỏ tới file không tồn tại: {ref}")

    def test_bundle_du_nho(self):
        """Bỏ three.js phải thấy được bằng con số, không chỉ bằng lời."""
        web = ROOT / "web"
        if not (web / "assets").is_dir():
            self.skipTest("chưa build")
        total = sum(p.stat().st_size for p in (web / "assets").glob("*.js"))
        self.assertLess(total, 400 * 1024,
                        f"bundle JS {total // 1024}KB, vượt ngưỡng 400KB")

    def test_duong_lui_nam_trong_git(self):
        """Đường lùi là lịch sử git, không còn là hai thư mục UI cũ.

        `web-spatial/` và `web-legacy/` từng giữ vai này. Chúng đã bị xoá, và
        thay chỗ là git. Ba điều kiện dưới đây là thứ giữ cho đường lùi đó
        thật sự dùng được — thiếu một là mất khả năng khôi phục.
        """
        if not (ROOT / ".git").is_dir():
            self.skipTest("chưa có repo git")
        tracked = subprocess.run(
            ["git", "ls-files"], cwd=ROOT, capture_output=True,
            text=True, encoding="utf-8", check=True).stdout.splitlines()

        # 1. web/ phải được track: đây là thứ duy nhất cho phép chạy tool trên
        #    máy không cài Node. Quên commit nó là mất khả năng đó.
        self.assertIn("web/index.html", tracked,
                      "web/index.html chưa được git track — mất bản chạy sẵn")

        # 2. Không một file nào trong data/ được track. DB 37MB cộng WAL là
        #    binary đổi mỗi lần clone; lỡ commit là repo phình không cứu được.
        self.assertEqual([], [p for p in tracked if p.startswith("data/")],
                         "có file trong data/ bị git track")

        # 3. Không có .pyc hay node_modules lọt vào.
        self.assertEqual([], [p for p in tracked
                              if p.endswith(".pyc") or "node_modules" in p],
                         "có file sinh tự động bị git track")


class TestCuaSoRieng(unittest.TestCase):
    """Cổng cố định và không còn đường mở trình duyệt."""

    def test_server_khong_con_webbrowser_va_free_port(self):
        src = read(ROOT / "app" / "server.py")
        self.assertNotIn("webbrowser", src)
        self.assertNotIn("free_port", src)

    def test_cong_khop_proxy_vite(self):
        src = read(ROOT / "app" / "server.py")
        port = re.search(r"^PORT\s*=\s*(\d+)", src, re.M).group(1)
        vite = read(FE / "vite.config.ts")
        self.assertIn(f"http://127.0.0.1:{port}", vite)

    def test_frontend_khong_con_localstorage(self):
        # strip_comments: geometry.ts và storage.ts nhắc tới localStorage trong
        # chú thích để giải thích vì sao KHÔNG dùng nó nữa.
        bad = [str(p) for p in SRC.rglob("*.ts*")
               if "test" not in p.parts and "localStorage" in strip_comments(read(p))]
        self.assertEqual(bad, [])

    def test_index_html_co_marker_setting(self):
        self.assertIn('name="pp-settings"', read(FE / "index.html"))
        self.assertIn('name="pp-settings"', read(ROOT / "web" / "index.html"))

    def test_requirements_co_openpyxl_va_pywebview(self):
        req = read(ROOT / "requirements.txt")
        self.assertIn("openpyxl", req)
        self.assertRegex(req, r"pywebview>=6\.2")

    def test_hai_diem_vao_cung_goi_desktop_main(self):
        for name in ("ProductPlanner.pyw", "chay.py"):
            src = read(ROOT / name)
            self.assertIn("desktop.main(", src, name)
            self.assertNotIn("webbrowser", src, name)
        self.assertIn("debug=True", read(ROOT / "chay.py"))

    def test_app_khong_con_cell_changes(self):
        for p in (ROOT / "app").glob("*.py"):
            if p.name == "db.py":
                continue   # migration nhắc tới để xoá nó
            self.assertNotIn("cell_changes", read(p), p.name)

if __name__ == "__main__":
    unittest.main()
