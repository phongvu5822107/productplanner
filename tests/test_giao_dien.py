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
                     "features/issues/IssueSheet.tsx"):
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
        # Chỉ hai bảng màu gốc; khối "mặt đục" (card, popover…) cố ý bỏ qua
        # --panel-op — xem test_mat_duc_that_su_duc_va_cung_mau_panel.
        bang = "".join(tokens[tokens.index(k):tokens.index("}", tokens.index(k))]
                       for k in (":root {", "[data-theme='dark'] {"))
        for var in ("--panel-a:", "--panel-b:"):
            for line in bang.splitlines():
                if line.strip().startswith(var):
                    self.assertIn("var(--panel-op)", line,
                                  f"{var} không đi qua --panel-op")

    def test_popover_chinh_hinh_hoc_khong_bi_loang_theo(self):
        """Kéo thanh Trong suốt xuống 35% mà chính popover cũng mờ theo thì
        không còn đọc được số để kéo tiếp. Nó tự ghim --panel-op về 1."""
        css = read(SRC / "cockpit" / "sizedial.css")
        block = css[css.index(".dial__pop {"):css.index("}", css.index(".dial__pop {"))]
        self.assertIn("--panel-op: 1", block)

    def test_mat_duc_that_su_duc_va_cung_mau_panel(self):
        """Card/popover/tấm Lọc/lớp nổi phải đục ở mọi mức Trong suốt. Biến
        --panel-a/b được thay var ở <html> rồi mới kế thừa, nên ghim
        `--panel-op: 1` trên phần tử con không có tác dụng (đo thật: card vẫn
        alpha .3). tokens.css khai báo lại --panel-a/b cho các mặt này — số
        phải trùng với bảng màu của từng bản nền và không đi qua --panel-op."""
        t = re.sub(r"/\*.*?\*/", "", read(SRC / "styles" / "tokens.css"), flags=re.S)

        def rgb(block, name):
            m = re.search(name + r":\s*rgb\(\s*(\d+\s+\d+\s+\d+)", block)
            self.assertIsNotNone(m, name)
            return m.group(1).split()

        for goc, duc in ((":root {", ":is(.card, .dial__pop, .fsheet, .isheet) {"),
                         ("[data-theme='dark'] {",
                          "[data-theme='dark'] :is(.card, .dial__pop, .fsheet, .isheet) {")):
            g = t[t.index(goc):t.index("}", t.index(goc))]
            d = t[t.index(duc):t.index("}", t.index(duc))]
            self.assertNotIn("--panel-op", d)
            for name in ("--panel-a", "--panel-b"):
                self.assertEqual(rgb(d, name), rgb(g, name), f"{duc} {name}")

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

    def test_luoi_bento_khong_khoa_so_o(self):
        """Ô bento không được có max-width cố định hay nth-child.

        Vòng cung cũ chép cứng bốn góc `nth-child` và `max-width: 230px`. Hãng
        thứ năm xuất hiện trong Excel là bố cục hỏng mà không ai báo — thẻ thứ
        năm không có góc, nằm thẳng giữa bốn thẻ nghiêng. Lưới chỉ giữ được
        tính chất "số hãng không quan trọng" khi ô co giãn theo cột.
        """
        # Bỏ comment trước khi quét: tài liệu trong file NÓI về `nth-child` và
        # `max-width` để giải thích vì sao không dùng chúng. Quét cả comment
        # thì bài test cấm luôn việc ghi lại lý do.
        css = re.sub(r"/\*.*?\*/", "", read(SRC / "features" / "overview" / "overview.css"),
                     flags=re.S)
        self.assertNotIn(".oarc", css, "vòng cung cũ vẫn còn trong overview.css")
        self.assertNotIn("nth-child", css, "ô bento không được đánh số thứ tự")
        for block in re.findall(r"\.btile[^{]*\{([^}]*)\}", css):
            self.assertNotIn("max-width", block,
                             "ô bento có max-width cố định — lại khoá số ô")

    def test_dong_ket_qua_va_ton_kho_thanh_card_khi_panel_trong_suot(self):
        """Kéo Trong suốt về 0: card Lịch sử/Tổng quan còn nền đục, còn dòng
        Kết quả và Tồn kho thì chỉ còn chữ trôi trên ảnh — vì chúng không có
        nền riêng. Chúng phải hiện nền + viền + bóng THEO --lift: đục 100% thì
        y như cũ (danh sách gọn), trong suốt thì mỗi dòng là một card."""
        tok = re.sub(r"/\*.*?\*/", "", read(SRC / "styles" / "tokens.css"), flags=re.S)
        for t in ("--float-bg", "--float-line", "--float-shadow"):
            self.assertRegex(tok, t + r"\s*:[^;]*var\(--lift\)", f"{t} không đi theo --lift")
        lst = re.sub(r"/\*.*?\*/", "", read(SRC / "components" / "list.css"), flags=re.S)
        stk = re.sub(r"/\*.*?\*/", "", read(SRC / "features" / "stock" / "stock.css"), flags=re.S)
        for css, sel in ((lst, r"\.lrow"), (lst, r"\.lst__more"), (lst, r"\.lst__hd"),
                         (lst, r"\.lst__tick"), (stk, r"\.stk td"), (stk, r"\.stk th")):
            khoi = re.search(sel + r"\s*\{([^}]*)\}", css)
            self.assertIsNotNone(khoi, sel)
            self.assertIn("var(--float-bg)", khoi.group(1), f"{sel} chưa có nền nổi")
        self.assertRegex(lst, r"\.lrow\s*\{[^}]*var\(--float-shadow\)", "dòng Kết quả chưa có bóng nổi")
        self.assertRegex(stk, r"\.stk__row\s*\{[^}]*var\(--float-shadow\)", "dòng Tồn kho chưa có bóng nổi")
        self.assertRegex(stk, r"\.stk\s*\{[^}]*border-collapse:\s*separate",
                         "bảng collapse thì dòng không tách thành card được")

    def test_dien_thoai_mot_diem_ngat_700_va_viewport_fit(self):
        """Chế độ hẹp: một điểm ngắt duy nhất 700px, JS và CSS cùng một con số —
        lệch nhau là có dải bề ngang mà JS nói "phẳng" còn CSS vẽ 3D."""
        html = read(FE / "index.html")
        self.assertIn("viewport-fit=cover", html, "thiếu viewport-fit=cover — env(safe-area-*) luôn 0")
        hook = read(SRC / "services" / "useNarrow.ts")
        self.assertIn("'(max-width: 700px)'", hook)
        css = "".join(read(p) for p in SRC.rglob("*.css"))
        diem = set(re.findall(r"@media\s*\(max-width:\s*(\d+)px\)", css))
        self.assertIn("700", diem)
        # Ô nhập chữ 16px trong khối hẹp — dưới 16px iPhone tự phóng to khi gõ.
        shell = read(SRC / "app" / "shell.css")
        khoi = shell.split("@media (max-width: 700px)")[1]
        self.assertRegex(khoi, r"\.search input[^{]*\{[^}]*font-size:\s*16px")

    def test_moi_bien_css_dung_toi_deu_duoc_khai_bao(self):
        """`var(--x)` trỏ vào biến không tồn tại thì trình duyệt lặng lẽ bỏ cả
        khai báo: pill "Không đổi" mất nền (`--surface-hi`), nền lớp nổi cảnh
        báo trong suốt (`--surface`), toast mất viền và bóng. Biến gán inline từ TSX (--bc, --slot, --ac, --spin, --sc)
        được liệt kê rõ."""
        inline = {"--bc", "--slot", "--ac", "--spin", "--sc"}
        css = {p: read(p) for p in SRC.rglob("*.css")}
        khai = set()
        for s in css.values():
            khai |= set(re.findall(r"(--[\w-]+)\s*:", s))
        for p in SRC.rglob("*.tsx"):
            khai |= set(re.findall(r"'(--[\w-]+)'", read(p)))
        thieu = sorted({f"{v} ({p.name})" for p, s in css.items()
                        for v in re.findall(r"var\((--[\w-]+)", s)
                        if v not in khai and v not in inline})
        self.assertEqual(thieu, [])

    def test_icon_trang_thai_phat_sang_theo_mau_cua_no(self):
        """Icon biểu đồ Trạng thái có quầng sáng CÙNG màu với trạng thái
        (`var(--sc)`), không phải một màu sáng chung — quầng sáng là để nhấn
        nghĩa, không phải trang trí. Chỉ đặt `filter` lên chính <svg>: đặt lên
        cả dòng thì chữ bị rasterize và nhoè trong ngữ cảnh 3D của trống."""
        css = re.sub(r"/\*.*?\*/", "", read(SRC / "features" / "overview" / "overview.css"), flags=re.S)
        khoi = re.search(r"\.stc__ic\s+svg\s*\{([^}]*)\}", css)
        self.assertIsNotNone(khoi, "icon dòng chưa có quầng sáng")
        self.assertRegex(khoi.group(1), r"filter:\s*drop-shadow\([^;]*var\(--sc\)")
        self.assertRegex(css, r"\.stc__row\[data-hot\]\s+\.stc__ic\s+svg\s*\{[^}]*drop-shadow",
                         "rê chuột chưa làm quầng sáng mạnh lên")
        self.assertNotRegex(css, r"\.stc__row\s*\{[^}]*filter:", "filter đặt lên cả dòng — chữ sẽ nhoè")
        self.assertNotRegex(css, r"--glow\s*:", "đè token toàn cục --glow của tokens.css")

    def test_luoi_hang_tieu_de_khong_de_lai_lo_hong(self):
        """Hàng tiêu đề panel là lưới bento, ba luật giữ nó kín.

        Ba thứ dưới đây trông như chi tiết CSS vặt, nhưng thiếu bất kỳ cái nào
        thì lưới vỡ theo kiểu KHÔNG có triệu chứng nào ngoài hình dạng: vẫn
        render, vẫn bấm được, chỉ là lệch. Đúng loại lỗi mà bộ test này có mặt
        để bắt.
        """
        drum = read(SRC / "cockpit" / "drum.css")
        fbar = read(SRC / "components" / "filterbar.css")

        # 1. Hàng lọc là lưới SÁU cột riêng, không chung lưới với tiêu đề.
        #    Để chung thì tiêu đề ăn hai cột và năm ô bị cắt thành 3 + 2 — đúng
        #    chỗ bố cục lệch ở mọi bề rộng từ 710px trở lên.
        self.assertRegex(
            fbar, r"\.filters\s*\{[^}]*grid-template-columns:\s*repeat\(6,",
            "hàng lọc không còn là lưới sáu cột riêng")
        self.assertRegex(
            drum, r"\.panel__hd\s*\{[^}]*flex-direction:\s*column",
            "khung tiêu đề không còn xếp hai hàng — ô lọc lại chung lưới với tiêu đề")

        # 2. Ô lọc không được có max-width: bề ngang do lưới cấp. Đây chính là
        #    thứ làm hàng lọc cũ lệch.
        khoi_fsel = re.search(r"\.fsel\s*\{([^}]*)\}", fbar, re.S).group(1)
        self.assertNotIn("max-width", khoi_fsel,
                         "ô lọc có max-width cố định — lưới lại lệch")

        # 3. Ô cuối KHÔNG được kéo dài. Cho nó bịt chỗ trống ở hàng dở thì
        #    lưới kín nhưng ô đó rộng gấp đôi những ô kia — hết "chia đều",
        #    và mắt đọc ra ngay. Chỗ trống thật thà hơn một ô to bất thường.
        self.assertNotRegex(
            fbar, r"\.filters\s*>\s*:last-child\s*\{[^}]*grid-column",
            "ô cuối lại kéo dài — các ô không còn bằng nhau")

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
        self.assertIn("pystray", req)
        self.assertIn("Pillow", req)

    def test_chi_tray_import_pystray_va_pil(self):
        # Import ở đầu module làm hỏng mọi test khi máy chưa cài hai gói này;
        # tray.py import bên trong hàm, nơi khác không được import.
        bad = [p.name for p in (ROOT / "app").glob("*.py")
               if p.name != "tray.py"
               and re.search(r"^\s*(import|from)\s+(pystray|PIL)\b", read(p), re.M)]
        self.assertEqual(bad, [])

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
