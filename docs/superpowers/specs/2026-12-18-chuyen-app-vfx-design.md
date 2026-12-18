# Hiệu ứng chuyển app (Product Planner · FlowDeck · AutoZalo) — thiết kế

Ngày: 2026-12-18. Mẫu duyệt: artifact "Mẫu chuyển app" (<https://claude.ai/artifact/EXM1NRauqLBEh9VwL3jBjx>), bản 4
(tổng 3 s, icon thu nét về khung tròn rồi vẽ nét mới, icon ở giữa to gấp 5,2 lần icon góc, nút icon góc tròn). Mọi con
số trong spec lấy từ mẫu đó; chỗ nào spec và mẫu lệch nhau thì spec thắng. Mẫu chỉ là trang mô phỏng (bố cục rút gọn,
dữ liệu mẫu), không phải mã để chép.

## Vì sao

Ba app chuyển cho nhau bằng icon góc trái, mỗi lần chuyển là tải lại cả trang nên màn hình giật sang app mới. Anh
muốn lúc chuyển có một cảnh chuyển có chủ đích: app cũ thu về dạng khung xương (skeleton), icon app bay ra giữa và đổi
sang icon app mới, rồi app mới hiện ra với số chạy và thanh mọc lên. Mục đích (Claude hiểu, anh không phản đối): ba app
liền mạch như một sản phẩm, có cảm giác sống động, nhưng không làm chậm việc hằng ngày quá 3 giây.

Bên trong từng app (xoay trống, bung khung, chế độ Review, đổi thiết kế, sáng/tối, hộp thoại) **tạm chưa** thêm hiệu ứng.

## Mục tiêu

1. Mỗi app có **một cảnh out và một cảnh in**. Chuyển app = cảnh out của app cũ + tải trang + cảnh in của app mới,
   tổng **≤ 3 s** tính từ lúc chọn app trong menu.
2. Khởi động exe và tải lại trang: chỉ có **cảnh in**.
3. Cảnh out: nội dung thu về skeleton, mã model đảo ký tự rồi tan, icon bay từ góc ra giữa và to dần, nét icon thu về
   còn lại **khung icon skeleton hình tròn**, skeleton biến dạng sang bố cục app mới.
4. Cảnh in: nét icon app mới được vẽ ra trên khung tròn, icon bay về góc và nhỏ dần, skeleton tan thành nội dung thật;
   số chạy từ 0, ngày giờ lăn số, mã model đảo ký tự rồi chốt, thanh và đồ thị mọc lên.
5. Không có hiệu ứng khi: mở từ khay, mở exe lần nữa (cửa sổ cũ hiện lại), khởi động ẩn, cửa sổ ≤ 700px, máy bật
   giảm chuyển động.
6. Hết hiệu ứng, mọi chữ và số trên màn **đúng y như app vẽ**.

## Không làm

- Hiệu ứng bên trong từng app (để đợt sau).
- Làm lại UI FlowDeck dạng 3D (đã huỷ ngày 18/12).
- Đổi cách chuyển app: vẫn tải lại trang (`location.assign`), FlowDeck vẫn lưu workflow trước khi đi, vẫn ghi `ui.app`.
- Gộp 3 app vào một trang vỏ (đã loại, xem Các cách đã cân nhắc).
- Thư viện mới (three.js, GSAP…): hiệu ứng dùng Web Animations và CSS có sẵn của trình duyệt.
- Đổi dữ liệu, API, DB. Server Rust chỉ đổi nếu cần cờ "khởi động ẩn" (mục 7).

## Phản mục tiêu

- Chuyển app lâu hơn 3 s vì chờ hiệu ứng.
- Sau hiệu ứng số, ngày giờ hay mã khác dữ liệu thật; hoặc hiệu ứng ghi đè số mà app vừa cập nhật giữa chừng.
- Mất thay đổi chưa lưu của FlowDeck.
- Thấy chớp trắng, chớp nền hay "chỗ nối" giữa trang cũ và trang mới.
- Bấm hay gõ lọt vào app trong lúc đang chuyển.
- Hiệu ứng lỗi làm app không dùng được: lỗi thì gỡ lớp hiệu ứng, app hiện bình thường.
- Đụng vào ô nhập liệu (input, textarea) hay chữ người dùng đang gõ.

## Hiện trạng liên quan

- Nút chuyển app nằm ở `AppSwitch.tsx`, mỗi app một bản (cùng mảng app): chọn app → `truocKhiDi()` (FlowDeck lưu
  workflow; lỗi thì báo và đứng lại) → lưu `ui.app` → `dieuHuong.assign(url)`. Từ xa (không phải tại máy) nút chỉ là
  icon, không bấm được; FlowDeck và AutoZalo chỉ mở tại máy.
- Cả ba `index.html` có thẻ `<meta name="pp-settings">`; server thay bằng `window.__ppSettings = {…}` lúc gửi trang
  (`rust/src/server.rs`, `nhung_setting_voi`). Ba app cùng một origin (`127.0.0.1:8760`), nên dùng chung
  `sessionStorage`/`localStorage`.
- Icon góc: Product Planner 27px, FlowDeck và AutoZalo 28px. Icon Product Planner là ảnh `frontend/public/logo.png`
  (FlowDeck, AutoZalo dùng bản sao `logo-planner.png`); FlowDeck và AutoZalo là SVG nét.
- Product Planner: bố cục điện thoại theo `NARROW_QUERY = '(max-width: 700px)'` (`services/useNarrow.ts`); dữ liệu
  đầu tải bằng `Promise.all([meta, status, facets, overview])` trong `app/store.tsx`; số và ngày giờ định dạng qua
  `services/format.ts` (`num`, `count`, `money`, `pct`, `when`, `ago`, `cellText`).
- AutoZalo: các ô `OSoLieu`, `OSuKienDaGhi`, `OTinTheoNgay` (gồm Top 3 nhóm), `OKetNoi`, `SuKien`; số liệu từ route
  `autozalo_thong_ke`.
- Ba app đã tôn trọng `prefers-reduced-motion` ở chỗ có chuyển động.

## Các cách đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **A. Tiếp sức bằng lớp hiệu ứng chung** (anh chọn) | Toàn quyền nhịp, dễ giữ ≤ 3 s; không phụ thuộc phiên bản WebView2; phần tính toán test được | Skeleton phải khớp bố cục thật (giải bằng cách đo từ giao diện, mục 3) |
| B. View Transitions giữa hai trang của trình duyệt | Ít mã cho đoạn nối | Đoạn nối là ảnh chụp kéo giãn (khối méo); trình duyệt chờ trang mới vẽ xong mới chạy nên khó giữ nhịp; khó điều khiển, khó test; cần WebView2 đủ mới |
| C. Gộp 3 app vào một trang vỏ (iframe), nạp trước app đích | Liền mạch nhất | Đổi kiến trúc: đường dẫn, khoá tại máy, Tailscale, khay; rủi ro quá lớn cho một hiệu ứng |

## Phần anh đã quyết (18/12)

- Chỉ làm hiệu ứng chuyển app; mỗi app một cảnh in, một cảnh out.
- Diễn biến: icon hiện tại bay ra giữa → đổi sang icon app được chọn; nền thu về skeleton → biến dạng thành skeleton
  app được chọn → icon về góc; số chạy từ 0, thanh và đồ thị mọc lên.
- Tổng thời gian **3 s** (bản đầu 1,5 s, anh tăng lên).
- Icon đổi: icon hiện tại → khung icon dạng skeleton giống nền → icon app được chọn; cơ chế: nét icon cũ thu về, nét
  icon mới được vẽ ra. Khung icon **hình tròn**. Icon ở giữa to **gấp đôi** bản mẫu đầu (5,2 lần icon góc), to dần khi
  đi từ góc ra giữa.
- Skeleton biến dạng: đúng ý.
- Khởi động exe và tải lại trang: có (chỉ cảnh in). Mở từ khay: không.
- Cửa sổ ≤ 700px hoặc máy bật giảm chuyển động: chuyển ngay, không hiệu ứng.
- Product Planner: **mọi khung**. Chạy số: số trong các dòng đang thấy trên màn (Giá List, MB / MN / Tổng, SL…), ô
  thống kê, số đếm ở tiêu đề, ngày giờ. Mã model: morph ở **cả cảnh out và cảnh in**. Hiện sẵn, không chạy: các dòng
  chưa cuộn tới và hai mặt bên của trống.
- AutoZalo: Tin hôm nay, Hội thoại có tin, Sự kiện đã ghi, Tin theo ngày, Top 3 nhóm.
- FlowDeck: không có số, chỉ skeleton tan thành canvas.
- FlowDeck lưu workflow xong mới bắt đầu cảnh out; lưu lỗi thì đứng lại và báo lỗi như hiện nay.
- Dữ liệu app mới về chậm: cảnh in rút ngắn để vẫn ≤ 3 s; không còn đủ thời gian thì nội dung hiện bình thường,
  không chạy số.
- Cách làm: A.

## Thiết kế

### 1. Nhịp

Mốc tính bằng ms. `t0` = lúc chọn app trong menu (đã lưu xong FlowDeck). Easing lấy theo mẫu.

**Cảnh out (app cũ), 1.300 ms:**

| Mốc | Diễn biến | Easing |
|---|---|---|
| 0 | menu đóng; chặn thao tác (mục 6) | — |
| 0–800 | nội dung mờ dần và thu nhỏ 3%; khối skeleton (đo từ chính giao diện) hiện dần, mỗi khối lệch 12 ms, mỗi khối 500 ms | `cubic-bezier(.4,0,.2,1)` / `ease-out` |
| 0–600 | mã model đang thấy đảo ký tự dần từ phải sang trái (mục 5) | ease-out cubic |
| 200–1.000 | icon bay từ góc ra giữa cửa sổ, to dần từ 1 lên 5,2 lần | `cubic-bezier(.3,0,.2,1)` |
| 750–1.100 | nét icon thu về (nét vẽ sau thu trước); khung tròn skeleton hiện dần 750–1.050 | `cubic-bezier(.45,0,.25,1)` |
| 800–1.300 | skeleton biến dạng sang skeleton app mới (vị trí, cỡ, bo góc, độ mờ, màu); màu nền cửa sổ đổi dần sang nền app mới | `cubic-bezier(.65,0,.35,1)` |
| 1.300 | **khung nối**: toàn màn là skeleton app mới + khung tròn ở giữa, không còn nét icon nào → ghi dữ liệu nối (mục 2) rồi `location.assign` | — |

**Tải trang:** trình duyệt giữ khung nối trên màn tới khi trang mới vẽ lần đầu; trang mới vẽ lần đầu chính khung nối
đó (mục 2). Chờ dữ liệu thì skeleton và khung tròn nhấp nháy nhẹ (độ mờ 1 → 0,62 → 1, chu kỳ 900 ms).

**Cảnh in (app mới), 1.550 ms danh định:** bắt đầu khi app báo đã vẽ xong dữ liệu đầu (`sanSang`, mục 8). Gọi
`R = 3.000 − (bây giờ − t0)`:
- `R ≥ 1.550`: chạy đủ nhịp.
- `620 ≤ R < 1.550`: mọi mốc nhân `k = R / 1.550`.
- `R < 620`: bỏ cảnh in: gỡ lớp hiệu ứng, icon về góc ngay, nội dung hiện bình thường, không chạy số.
- Hết `t0 + 3.000` mà app chưa báo sẵn sàng: gỡ lớp hiệu ứng, để app tự hiện như bình thường (trạng thái đang tải của
  chính app).

| Mốc (× k) | Diễn biến | Easing |
|---|---|---|
| 0–550 | nét icon mới được vẽ ra lần lượt trên khung tròn; khung tròn mờ dần 250–550 | `cubic-bezier(.45,0,.25,1)` |
| 450–1.050 | icon bay về góc, nhỏ dần về cỡ icon góc | `cubic-bezier(.5,0,.2,1)` |
| 350–1.000 | khối skeleton mờ dần (lệch 10 ms/khối, mỗi khối 450 ms); nội dung hiện dần từ 98,5% lên 100% | `ease-out` / `cubic-bezier(.2,.7,.2,1)` |
| 550–1.550 | số chạy, ngày giờ lăn số, mã chốt dần (1.000 ms); thanh và cột mọc lên (mục 5) | ease-out cubic / `cubic-bezier(.2,.8,.2,1)` |

Ví dụ với tải trang 150 ms: 1.300 + 150 + 1.550 = 3.000 ms.

**Khởi động exe, tải lại trang:** `t0` = lúc bắt đầu tải trang (`performance.timeOrigin`). Khung đầu tiên là skeleton
của chính app + khung tròn ở giữa (mục 2), rồi cảnh in theo cùng luật `R`.

### 2. Khung nối giữa hai trang

- Trước khi `location.assign`, app cũ ghi `sessionStorage` một bản ghi nối: app đi, app đến, `t0` (giờ tuyệt đối),
  skeleton đích đã chuẩn hoá (mục 3), màu nền và màu khối của app đến.
- Mỗi `index.html` có một đoạn script nhỏ chạy **trước khi app tải** (đặt đầu `<body>`, trước `#root` và bundle). Đoạn
  này đọc bản ghi rồi **xoá ngay** (tải lại sau đó không bị coi là chuyển app), và nếu được chạy (mục 7) thì vẽ khung
  nối bằng DOM thuần: nền cửa sổ, các khối skeleton, khung tròn ở giữa. Vì vậy lần vẽ đầu tiên của trang mới trùng
  khung cuối của trang cũ.
- Từ lúc vẽ khung nối tới khi cảnh in bắt đầu, gốc app (`#root`) ẩn (độ mờ 0) dưới lớp hiệu ứng, để React dựng nội
  dung mà người dùng không thấy giao diện chưa xong. Cảnh in bị bỏ (`R < 620` hoặc quá hạn) thì hiện gốc app ngay.
- Bản ghi quá cũ (`bây giờ − t0 > 5.000`) hoặc hỏng: bỏ qua, coi như tải trang thường.
- Không có bản ghi (khởi động, tải lại): vẽ skeleton của chính app từ bản lưu gần nhất (mục 3), chưa có thì skeleton
  mặc định.
- Đoạn script này sinh từ cùng mã nguồn chung với phần còn lại (mục 8), không viết tay ba lần.

### 3. Skeleton của từng app

- Skeleton là danh sách khối: `x, y, w, h` theo % cửa sổ, bo góc, loại (khối ngoài / khối trong). Tối đa **20 khối**.
- **Đo từ giao diện thật:** app đánh dấu vùng làm khối bằng thuộc tính `data-vfx-khoi` (khối ngoài) và
  `data-vfx-khoi="trong"`; module đo `getBoundingClientRect` của các vùng đang thấy. Cảnh out dùng skeleton đo ngay
  lúc đó.
- **Lưu để app khác biến dạng tới:** mỗi app lưu skeleton hiện tại (kèm màu, mục 9) vào `localStorage` khi báo sẵn
  sàng và khi đổi cỡ cửa sổ (debounce 300 ms). App cũ đọc bản lưu của app đến làm skeleton đích; chưa có thì dùng
  skeleton mặc định khai báo sẵn trong module (theo bố cục cửa sổ 1280 × 800, như mẫu).
- **Thứ tự vai trò** để biến dạng gọn (khối cùng vị trí trong danh sách biến thành nhau): 0 thanh trên, 1 vùng trái,
  2 vùng giữa, 3 vùng phải, 4 vùng dưới, 5 khối tiêu đề trên thanh trên, rồi các khối trong. Danh sách ngắn hơn 20 thì
  đệm khối cỡ 0, độ mờ 0, đặt ở tâm khối 2.
- Vùng của từng app:

| App | Khối ngoài (0–5) | Khối trong |
|---|---|---|
| Product Planner | thanh trên, mặt trái trống, mặt trước, mặt phải, thanh đáy, ô tìm kiếm | trong mặt trước: tiêu đề khung và tối đa 8 khối theo nội dung khung (ô số, bảng, vài dòng đầu) |
| FlowDeck | thanh trên, Palette, canvas, Inspector, Log (nếu mở), tên workflow | 3 mục Palette đầu, các node đang thấy (tối đa 8), 2 trường đầu Inspector; bảng đang thu gọn thì không có khối |
| AutoZalo | thanh trên, ô hai số, ô Kết nối, Tin theo ngày, Sự kiện trực tiếp, tiêu đề | Sự kiện đã ghi, Top 3 nhóm, nút tròn Kết nối, 4 dòng sự kiện đầu, hai số, khối cột |

- Hai mặt bên trống của Product Planner đang xoay 3D: dùng hộp bao (bounding box) như đo được.

### 4. Icon

- Icon góc là icon của `AppSwitch`. Ở giữa cửa sổ icon to **5,2 lần** icon góc (≈ 140px với icon 27px).
- Icon bay vẽ sẵn ở cỡ lớn nhất (giữa cửa sổ) rồi thu nhỏ bằng `transform` khi ở góc, để nét luôn sắc.
- **Khung icon skeleton:** hình tròn, đường kính bằng 1,32 lần cỡ icon (lề −16%), màu khối trong.
- **Thu nét / vẽ nét:** mỗi `path`/`rect`/`line` của SVG icon dùng `stroke-dasharray = độ dài nét`; thu nét: lệch nét
  từ 0 tới `độ dài + 3` (giấu cả đầu nét tròn); vẽ nét: ngược lại. Các nét lệch nhau, tổng lệch bằng 35% thời gian
  pha; thu nét: nét vẽ sau thu trước; vẽ nét: nét đầu vẽ trước.
- **Icon Product Planner vẽ lại bằng SVG nét** cùng hình thùng hàng của `logo.png`, màu `#E48AA9`, nét 1,6 trên khung
  24 (bản trong mẫu là bản phác, người build vẽ lại khớp logo). Bản SVG thay ảnh PNG trong `AppIcon` của cả 3 app (nút
  góc, menu, hiệu ứng), để icon bay và icon góc là một. `logo.png` và hai bản `logo-planner.png` không còn dùng thì
  chuyển vào `to_delete/` (luật project), không xoá.
- **Nút icon góc hình tròn** ở cả 3 app: nền khi rê chuột, khi mở menu và viền focus là hình tròn thay hình vuông bo
  góc.

### 5. Số, ngày giờ, mã model, thanh

**Đánh dấu:** chỉ phần tử có thuộc tính mới chạy hiệu ứng, không đoán bằng mẫu chữ.

| Thuộc tính | Nội dung phần tử | Hiệu ứng |
|---|---|---|
| `data-vfx="so"` | đúng một giá trị số đã định dạng, có thể kèm tiền tố/hậu tố (`₫`, `%`, `+`, `−`, `x`) | chạy từ 0 lên giá trị, giữ dấu chấm hàng nghìn, số chữ số thập phân, tiền tố, hậu tố (vi-VN) |
| `data-vfx="ngay"` | ngày/giờ đã định dạng (`17/12/2026 08:31`, `08:31`, `3 phút trước`…) | từng chữ số lăn từ 0 tới chữ số thật; ký tự khác giữ nguyên |
| `data-vfx="ma"` | mã model | in: chữ và số đảo ngẫu nhiên rồi chốt dần trái → phải; out: đảo dần từ phải sang trái (0–600 ms). Khoảng trắng, gạch, dấu câu giữ nguyên. Bảng ký tự A–Z bỏ I, O, cộng 0–9 |
| `data-vfx-thanh="x"` / `"y"` | thanh ngang / cột đứng | mọc từ 0 (gốc trái / đáy); lệch nhau tổng ≤ 100 ms, mỗi thanh 80% thời gian pha |

**Chỉ phần đang thấy:** phần tử phải giao với khung nhìn và không nằm trong vùng `data-vfx-tinh`. Phần còn lại giữ
nguyên. Không bao giờ đụng `input`, `textarea`, phần tử `contenteditable`.

**An toàn với React:** hiệu ứng đổi `nodeValue` của nút chữ có sẵn, không thay nút. Mỗi khung hình kiểm nút vẫn giữ
đúng giá trị vừa ghi; khác (React vừa cập nhật) thì dừng hiệu ứng ở phần tử đó và để nguyên giá trị của React. Xong
hiệu ứng ghi lại đúng chữ gốc đã chụp lúc bắt đầu. Trong cảnh in đặt `aria-busy="true"` trên gốc app để trình đọc màn
hình không đọc từng số đang chạy.

**Phạm vi:**

| App | Có hiệu ứng | Hiện sẵn |
|---|---|---|
| Product Planner (mọi khung) | số trong các dòng đang thấy (Giá List, MB / MN / Tổng, SL, giá, profit…), ô thống kê, số đếm ở tiêu đề khung và thanh đáy, ngày giờ; mã model ở mọi chỗ hiện mã (dòng kết quả, Tồn kho, Review, card…); thanh và cột (Tổng quan) | dòng chưa cuộn tới, hai mặt bên trống (`data-vfx-tinh`), ô nhập |
| AutoZalo | Tin hôm nay, Hội thoại có tin, Sự kiện đã ghi (tổng và các loại), Tin theo ngày (cột), Top 3 nhóm (số và thanh) | ô Kết nối, Sự kiện trực tiếp, cỡ DB và giờ ghi |
| FlowDeck | không | toàn bộ |

Ở Product Planner, chỗ hiện giá trị từ `services/format.ts` và chỗ hiện mã là nơi gắn thuộc tính; người build rà đủ
các khung (7 khung, card, hộp thoại đang mở thì không tính).

### 6. Chặn thao tác

- Từ lúc chọn app tới hết cảnh in: lớp hiệu ứng phủ cửa sổ và gốc app được đặt `inert`; không huỷ được giữa chừng.
- Cảnh in xong (hoặc bị bỏ) thì gỡ `inert`, gỡ lớp hiệu ứng, trả focus về nút icon góc nếu focus đang ở trong lớp phủ.
- Có lỗi bất kỳ trong module hiệu ứng: bắt lỗi, gỡ lớp hiệu ứng ngay; ở trang cũ thì vẫn chuyển trang. Thêm chốt chặn:
  lớp hiệu ứng tự gỡ ở `t0 + 3.500 ms` dù chuyện gì xảy ra.

### 7. Khi nào chạy

| Tình huống | Hiệu ứng |
|---|---|
| Chuyển app bằng icon góc | out + in |
| Khởi động exe (cửa sổ hiện) | in |
| Tải lại trang | in |
| Mở từ khay, mở exe lần nữa (cửa sổ cũ hiện lại, không tải lại trang) | không |
| Khởi động ẩn ở khay (`--hidden`) | không: trang tải lúc cửa sổ ẩn; lần mở từ khay sau đó cũng không |
| Cửa sổ ≤ 700px (`NARROW_QUERY`) | không: chuyển ngay như hiện nay |
| Máy bật giảm chuyển động (`prefers-reduced-motion: reduce`) | không |
| Mở Product Planner từ xa bằng trình duyệt máy tính (> 700px) | in khi tải trang (nút chuyển app vẫn khoá như nay) |

- Điều kiện kiểm ở cả trang cũ (trước cảnh out) và trang mới (đoạn script trước khi app tải).
- **Khởi động ẩn:** người build kiểm WebView2 có báo `document.visibilityState === 'hidden'` khi cửa sổ đang ẩn. Có thì
  dùng nó. Không thì server thêm một khoá riêng vào `__ppSettings` của lần tải đầu khi khởi động ẩn (`Phien.an`), kèm
  test Rust cho `nhung_setting_voi`.

### 8. Mã nguồn dùng chung

- Thư mục mới `frontend-chung/chuyen-app/` (TypeScript + CSS, không phụ thuộc React vì FlowDeck dùng React 18, hai app
  kia React 19). Ba app import qua alias Vite (ví dụ `@chung`) và `paths` trong tsconfig.
- Đoạn script chạy trước khi app tải được nhúng vào `index.html` của từng app lúc build (plugin Vite nhỏ dùng chung).
- Giao diện cho app:
  - `di(den, { truocKhiDi })`: AppSwitch gọi thay `dieuHuong.assign` (vẫn lưu `ui.app` như nay); chạy `truocKhiDi`
    trước, lỗi thì trả lỗi để AppSwitch báo như hiện nay và không chạy hiệu ứng.
  - `sanSang()`: app gọi một lần khi đã vẽ xong dữ liệu đầu. Product Planner: sau `Promise.all` đầu tiên trong store và
    khung đang mở đã vẽ; AutoZalo: sau lần `autozalo_thong_ke` đầu tiên; FlowDeck: sau khi nạp xong workflow.
  - Tự lưu skeleton sau `sanSang` và khi đổi cỡ cửa sổ.
- Ba `AppSwitch.tsx` vẫn giữ cùng mảng app; `dieuHuong` giữ để test thay được.

### 9. Màu

- Mỗi app khai báo 3 biến CSS cho sáng và tối: `--vfx-nen` (nền cửa sổ khi nội dung đã tan), `--vfx-khoi`,
  `--vfx-khoi-trong`. Product Planner lấy từ token của thiết kế đang chọn (5 thiết kế); khối phải tách khỏi nền rõ như
  trong mẫu.
- Màu của app đến đọc từ bản lưu skeleton của app đó; chưa có thì dùng màu mặc định theo sáng/tối hiện tại. Trong pha
  biến dạng (800–1.300) màu nền và màu khối đổi dần từ app cũ sang app đến; khung nối dùng màu app đến.

## Kiểm thử

**Vitest, module chung** (jsdom không có `Element.animate`: thay bằng stub ghi lại keyframe và thời gian):
- Nhịp: `R` đủ, rút ngắn (`k`), dưới 620 bỏ cảnh in, quá `t0 + 3.000` chưa sẵn sàng thì gỡ lớp hiệu ứng.
- Skeleton: chuẩn hoá (đệm tới 20 khối, thứ tự vai trò), đo từ DOM giả, lưu/đọc `localStorage`, thiếu bản lưu thì
  dùng mặc định.
- Bản ghi nối: ghi đúng, đọc xong xoá, quá 5.000 ms hoặc hỏng thì bỏ qua.
- Số: định dạng vi-VN, thập phân, tiền tố/hậu tố, số âm; ngày giờ lăn số giữ ký tự khác; mã chốt trái → phải, out
  đảo phải → trái, giữ ký tự không phải chữ/số; kết thúc đúng chữ gốc.
- React cập nhật giữa chừng: dừng hiệu ứng ở phần tử đó, giữ giá trị mới.
- Không chạy khi ≤ 700px, giảm chuyển động, trang ẩn; không đụng `input`/`textarea`.
- Hằng 700px của module chung khớp `NARROW_QUERY`: mở rộng test quét nguồn `rust/tests/giao_dien.rs` (đang canh
  `useNarrow.ts` với CSS) để canh thêm module chung.

**Từng app:**
- AppSwitch gọi `di`; FlowDeck lưu lỗi thì không chuyển, không hiệu ứng (giữ test sẵn có trong `chuyen-app.test.tsx`).
- `sanSang` được gọi đúng lúc và chỉ một lần.
- Product Planner: test các khung có đánh dấu `data-vfx` ở số, ngày giờ, mã; hai mặt bên trống có `data-vfx-tinh`.
- `AppIcon` Product Planner là SVG (sửa test đang chờ `logo.png` trong `frontend/src/test/chuyen-app.test.tsx`).
- Nếu thêm cờ khởi động ẩn: test Rust cho `nhung_setting_voi`.

**Nghiệm thu tay trên máy (WebView2, `ProductPlanner.exe --debug`):**
- 6 chiều chuyển app × nền sáng/tối; Product Planner với từng khung đang mở và ít nhất 2 thiết kế.
- Đo tổng thời gian bằng `performance.mark` trên cả hai trang: ≤ 3 s; không thấy chớp ở chỗ nối.
- Khởi động exe; tải lại (F5); mở từ khay (không hiệu ứng); `--hidden` rồi mở từ khay (không); cửa sổ ≤ 700px; bật
  "Hiệu ứng hoạt hình" tắt trong Windows (giảm chuyển động).
- FlowDeck có thay đổi chưa lưu rồi chuyển app: workflow được lưu.
- Bấm Clone ngay trước khi chuyển sang Product Planner: số mới không bị hiệu ứng ghi đè.
- So số, ngày giờ, mã trên màn sau hiệu ứng với dữ liệu thật ở mọi khung.

## Tài liệu

- README: thêm mục ngắn "Chuyển app" (diễn biến, khi nào không chạy); sửa dòng 16/12 ở Hiện trạng; bảng "Muốn sửa →
  Mở" thêm `frontend-chung/chuyen-app/`; cấu trúc thư mục thêm `frontend-chung/`.

## Để người build tự quyết

- Cách nhúng đoạn script trước khi app tải vào `index.html` và cách chia sẻ mã giữa ba dự án Vite.
- Tên khoá `sessionStorage`/`localStorage` và cấu trúc bản ghi nối.
- Token màu cụ thể cho từng thiết kế Product Planner và cho FlowDeck, AutoZalo.
- Danh sách khối skeleton chi tiết của từng khung Product Planner (trong giới hạn 20 khối, đúng thứ tự vai trò).
- Vẽ lại SVG logo Product Planner cho khớp `logo.png`.
