# Hết trắng màn khi đổi module, Cơ bản đen trắng, dropdown chọn thiết kế, nhóm thiết kế Thiên hà — thiết kế

Ngày 30/12/2026, bản 2. Nối tiếp `2026-11-21-thiet-ke-giao-dien-design.md` và `2026-12-18-chuyen-app-vfx-design.md`.
Ảnh mẫu: `2026-12-30-mau-giao-dien.webp` (chụp từ chính app với dữ liệu test). Ảnh và spec lệch nhau thì spec thắng.

**Trạng thái: chủ dự án duyệt ngày 30/12/2026.** Plan: `docs/superpowers/plans/2026-12-30-trang-man-va-thiet-ke.md`.

Bản 2 đổi hai điểm theo chủ dự án: Cơ bản dùng nền đen và trắng tuyệt đối; Thiên hà thành nhóm có hai phiên bản.

## Yêu cầu (chủ dự án)

1. Sửa bug: đổi module → morph sang module được chọn → màn hình trắng. Gộp cả ba bước đã đề xuất: chữa gốc, phòng hờ,
   lỗi phụ mất vị trí cuộn.
2. Thiết kế **Cơ bản**: màu nút và icon panel đồng bộ với màu chữ, icon tổng không đổi. Nền đen thì chữ trắng, nền trắng
   thì chữ đen. Nền là **đen và trắng tuyệt đối**.
3. Phần chọn thiết kế trong Cài đặt thành **một dòng dropdown**.
4. Thêm nhóm thiết kế theo ảnh nền chủ dự án gửi (thiên hà xoắn ốc và các hành tinh), có **hai phiên bản** như Sakura và
   Steampunk.

## Mục tiêu, không làm, không được

**Mục tiêu.** Đổi module không bao giờ ra trang trắng, kể cả khi trình duyệt không đọc được file JS/CSS. Cơ bản chỉ còn
đen và trắng. Cài đặt chọn được bảy thiết kế trên một dòng.

**Không làm.**
- Không đổi bốn thiết kế Sakura và Steampunk (đúng từng điểm ảnh, trừ hộp Cài đặt).
- Không đổi nhịp và hình dạng của morph khi trang tải bình thường.
- Không đổi màu có nghĩa: trạng thái, hãng, cảnh báo, card Việc, kể cả ở Cơ bản.
- Không đổi giao diện FlowDeck và AutoZalo; hai app này chỉ nhận phần tự chữa dùng chung.
- Không đổi thiết kế mặc định (vẫn Kính hoa), không đụng `data/`, không có migration.
- Không đụng trình dọn của Windows.

**Không được (chạy đúng vẫn là hỏng).**
- Lớp phủ gỡ ra trong lúc `#root` còn rỗng.
- Trang tự tải lại thành vòng lặp.
- App tự xoá thư mục hồ sơ cũ trong `%TEMP%`.
- Chọn Tinh vân hay Lam tinh mà không lưu được vì server chưa nhận id.
- Cơ bản nền đen mà nháy trắng một khung hình lúc mở hoặc đổi module.
- Chữ dưới tương phản 4,5:1; ảnh nền vượt 300 KB; file PNG gốc vào git.

## Hiện trạng (đã đọc mã và tái hiện)

**Trắng màn.** Bốn việc nối nhau:
1. `rust/src/desktop/win.rs:332` đặt hồ sơ WebView2, gồm cả cache HTTP, trong `%TEMP%\ProductPlanner.WebView2`.
2. Trình dọn của Windows xoá file trong `%TEMP%` sau 7 ngày không truy cập. File cache lớn (`f_*`, trên 16 KB) bị xoá;
   mục lục cache còn nguyên vì đang mở. Đọc cache không làm mới mốc truy cập, nên file dùng hằng ngày vẫn bị coi là bỏ không.
3. `rust/src/server.rs:414` cho `assets/` và `fonts/` cache một năm (`immutable`), nên WebView2 không hỏi lại server mà
   báo `ERR_CACHE_READ_FAILURE`. JS và CSS của module đích đều mất.
4. `frontend-chung/chuyen-app/truocKhiTai.ts:31` gỡ lớp phủ ở 3,5 s dù app chưa chạy: lộ `#root` rỗng, không có menu.

Bằng chứng: lịch sử WebView2 có ba lần khớp (29/12 09:03 AutoZalo, 29/12 09:15 Planner, 30/12 08:46 FlowDeck), cache của cả
ba tạo ngày 21/12. Xoá `f_*` khi trình duyệt đang chạy thì cả ba module trắng; không xoá thì bình thường. Chưa xác minh trình
dọn nào xoá (SilentCleanup hay Storage Sense); cách sửa không phụ thuộc điều này.

**Mất vị trí cuộn.** `duong()` trong `frontend/src/services/trangThai.ts` ghi đường dẫn từ `body` bằng `nth-child`. Lúc trang
mới khôi phục, lớp phủ morph đứng trước `#root` nên mọi chỉ số lệch một. Đã tái hiện: có morph thì cuộn về 0, tắt morph thì đúng.

**Cơ bản.** Màu nhấn hồng (`--sakura`) nằm ở nút đang chọn, icon panel, nút Clone, công tắc, thanh trượt. Nút phụ dùng chữ mờ
`--tx-3`. Ở nền sáng, vệt sáng chéo (`.panel::before`, `--sheen` trắng 60%) phủ lên chữ nên tiêu đề và icon góc trái panel ngả xám.

**Chọn thiết kế.** `SizeDial.tsx` vẽ năm nút có ô màu, xếp theo nhóm, cao khoảng 200 px.

## Các cách đã cân nhắc

Người viết spec chọn cách in đậm; chủ dự án duyệt cùng spec.

| Việc | Cách | Đổi lại |
|---|---|---|
| Chữa gốc | **Dời hồ sơ WebView2 sang `%LOCALAPPDATA%`** | Vài dòng; FlowDeck về giao diện mặc định một lần |
| | Bỏ cache JS/CSS (`no-store`) | Mất cache biên dịch JS; mục hỏng sẵn vẫn được dùng thêm một lượt |
| | Tắt trình dọn của Windows | Ảnh hưởng cả máy; máy khác vẫn bị |
| Phòng hờ | **Canh lỗi tải ngay trong `<head>`, tự lấy lại file rồi tải lại trang một lần** | Thêm một script nhỏ ở ba app |
| | Chỉ hiện nút "Tải lại" | Đơn giản hơn, nhưng người dùng vẫn gặp lỗi và phải bấm |
| Cơ bản | **Khối token riêng `:root[data-design="coban"]` ngay trong `tokens.css`** | Thêm khoảng 80 dòng; bốn file thiết kế cũ không sửa dòng nào |
| | Đổi thẳng bảng token gốc | Mỗi thiết kế cũ phải khai lại khoảng tám token đang kế thừa (bóng, viền trong, skeleton), dễ sót |
| | Tách ra file `designs/coban.css` | File thiết kế khác lỗi thì không còn gì để rơi về |
| Dropdown | **`<select>` gốc, kiểu `.fsel` như mọi ô lọc** | Danh sách không có ô màu từng dòng |
| | Tự vẽ menu có ô màu | Phải tự lo bàn phím, Esc, điện thoại |

## Thiết kế

### A1. Hồ sơ WebView2 ra khỏi `%TEMP%`

- Thêm hàm thuần vào `rust/src/paths.rs`: `ho_so_webview2(local_app_data, tam)` trả `<LOCALAPPDATA>\ProductPlanner\WebView2`.
  Thiếu biến, chuỗi rỗng hoặc đường dẫn tương đối thì trả `<tam>\ProductPlanner.WebView2` như hiện nay.
- `win.rs` gọi hàm đó với biến môi trường `LOCALAPPDATA` và thư mục tạm, tạo thư mục (`create_dir_all`; lỗi thì để WebView2 tự báo như hiện nay) rồi đưa vào `WebContext::new`.
- Hồ sơ mới trống nên cache hỏng cũ không theo sang. Hồ sơ cũ để nguyên, app không đọc và không xoá.
- Hệ quả một lần: FlowDeck về mặc định ở nền sáng/tối, độ rộng và trạng thái thu gọn của hai panel, khung nhật ký (năm khoá
  `fd_*` và `fd_theme` trong localStorage). Setting của Product Planner và AutoZalo nằm trong database nên còn nguyên.
  Skeleton của morph được đo lại ở lần mở đầu.

### A2. Trang tự chữa khi không tải được JS/CSS

File mới `frontend-chung/chuyen-app/canhTai.ts`. Plugin Vite `chuyenAppHtml` nhúng nó vào `index.html` của cả ba app, ngay sau
`<meta charset>` và trước mọi `<script>`, `<link>` tài nguyên. `truocKhiTai` vẫn ở đầu `<body>`.

1. Nghe sự kiện `error` ở pha capture. Chỉ xét `<script src>` và `<link rel="stylesheet">` có đường dẫn chứa `/assets/`. File
   `designs/*.css` không tính, vì `design/loader.ts` đã tự rơi về Cơ bản.
2. Lần hỏng đầu: tải lại từ server (`fetch(url, {cache: 'reload'})`) mọi file `/assets/` khai trong `<head>`, kể cả
   `modulepreload`. Đủ hết thì đặt cờ `sessionStorage['pp.tuTaiLai.<app>']` rồi `location.reload()`.
3. Cờ đã có, `sessionStorage` không dùng được, thiếu file nào, hoặc quá 5 s: hiện thông báo, không tự tải lại nữa.
4. Không có lỗi tải nhưng sau 10 s `#root` vẫn rỗng (JS lỗi lúc khởi động, mạng chậm khi xem từ xa): hiện thông báo.
5. `#root` có phần tử con và không có file nào đang hỏng: gỡ thông báo nếu đang hiện, xoá cờ, thôi canh. Chỉ mất CSS mà JS còn
   chạy thì `#root` vẫn có con, nên phải xử lý xong mục 2 hoặc 3 trước.

Thông báo dùng style inline (CSS của app có thể đã mất), màu theo nền sáng/tối (`nenHienTai`), `role="alert"`, gỡ lớp phủ morph
trước khi hiện:

| Trường hợp | Tiêu đề | Dòng phụ | Nút |
|---|---|---|---|
| Mục 3 | Không tải được `<tên app>` | Bấm Tải lại. Nếu vẫn lỗi, thoát hẳn app rồi mở lại. | Tải lại |
| Mục 4 | `<tên app>` tải lâu hơn bình thường | như trên | Tải lại |

**Lớp phủ morph không bao giờ gỡ khi `#root` còn rỗng.** Áp cho cả ba mốc tự gỡ hiện có: 3,5 s trong `truocKhiTai.ts`, 3,5 s và
mốc bỏ cảnh in (2,38 s) trong `canhIn.ts`. Tới mốc mà `#root` rỗng thì chờ `#root` có con, thêm hai khung hình cho app đặt nền
sáng/tối, rồi mới gỡ; thông báo hiện thì gỡ ngay. `#root` đã có con thì gỡ đúng mốc như hiện nay. Luật này thay phần "chốt chặn"
của spec 18/12, và phải hết cả nháy trắng khoảng 0,7 s đã thấy khi thử mạng chậm (700 ms mỗi file).

Đã thử bản nháp trên đúng lỗi tái hiện, cả ba module: phát hiện hỏng sau khoảng 45 ms, lấy lại đủ file trước 80 ms, trang tải
lại một lần, app hiện bình thường, không có khung hình trắng. Giới hạn chấp nhận: phông chữ mất cache thì lượt đó hiện bằng phông
hệ thống, lượt mở sau tự đúng.

### A3. Giữ vị trí cuộn qua morph

`duong()` dừng ở `#root` và trả `'#root'` thay cho `body > div:nth-child(n)`. Đường dẫn không còn phụ thuộc số phần tử đứng cạnh
`#root`. Đã thử: có và không có morph đều giữ đúng vị trí.

### B1. Cơ bản đen và trắng tuyệt đối

Bảng gốc `:root` và `[data-theme='dark']` giữ nguyên giá trị; từ nay nó chỉ là phần mọi thiết kế kế thừa. Cơ bản có khối riêng
ngay trong `tokens.css`: `:root[data-design="coban"]`, bản `[data-theme="dark"]` và hai khối mặt đục, cùng khuôn với file thiết kế.
`tokens.css` nằm trong CSS chính nên không thể tải hỏng riêng: thiết kế khác lỗi thì vẫn rơi về đây.

| Token | Nền trắng | Nền đen |
|---|---|---|
| `--ink-0` (nền trang) · `--panel-a` · `--panel-b` · `--raise` | `#ffffff` | `#000000` |
| `--raise-2` (rê chuột, ô phụ) | `#f0f0f0` | `#1c1c1c` |
| `--ink-1` · `--ink-2` · `--ink-3` | `#f2f2f2` · `#f7f7f7` · `#ffffff` | `#0a0a0a` · `#141414` · `#1f1f1f` |
| `--glass` | trắng .92 | đen .88 |
| `--tx` · `--nav-tx` · `--nut-tx` · `--sakura` · `--sakura-btn` | `#000000` | `#ffffff` |
| `--sakura-ink` | `#ffffff` | `#000000` |
| `--sakura-dim` | đen .09 | trắng .16 |
| `--tx-2` · `--tx-3` (chữ phụ, giữ ba bậc đậm nhạt) | `#333333` · `#5c5c5c` | `#d0d0d0` · `#a3a3a3` |
| `--line` · `--line-2` · `--line-3` | đen .16 · .32 · .52 | trắng .2 · .36 · .56 |
| `--grid-1` · `--grid-2` (nền lưới) | đen .05 · .1 | trắng .055 · .11 |
| `--veil-1` · `--veil-2` (mặt bên) | trắng .5 · .74 | đen .42 · .66 |
| `--scrim` · `--sheen` | `transparent` | `transparent` |
| `--shadow-rgb` · `--shadow-a` · `--shadow` | `0 0 0` · .14 · `0 18px 46px` đen .18 | `0 0 0` · .6 · `0 22px 64px` đen .7 |
| `--float-shadow` | như gốc, đổi sang đen .18 và .14 | không bóng |
| `--inset-rgb` · `--inset` | như gốc | `255 255 255` · `inset 0 1px 0` trắng .09 |
| `--vfx-khoi` · `--vfx-khoi-trong` (skeleton của morph) | `#efefef` · `#dadada` | `#161616` · `#2c2c2c` |
| `--hover-fx` | `opacity(.8)` | như sáng |

Hai token mới, khai ở bảng gốc với đúng giá trị mọi thiết kế đang dùng:

| Token | Gốc | Dùng ở |
|---|---|---|
| `--nut-tx` | `var(--tx-3)` | chữ và icon nút phụ: `.dial__btn`, `.dial__x`, `.panel__clear`, `.todo__ib`, `.search__x`, `.toast__x`, `.isheet__x`, `.xp__x`, `.card__x` |
| `--hover-fx` | `brightness(1.08)` | rê chuột nút chính: `.btn--go`, `.todo__btn--pri` (làm sáng nút đen hay trắng thì không thấy gì, nên Cơ bản dùng `opacity`) |

- `drum.css`, ba chỗ chỉ có tác dụng khi `--lamp-on: 0`, tức riêng Cơ bản: chữ khi rê nút chọn panel `--tx-2` → `--tx`, nền khi rê
  `--glass` → `--raise-2`, chữ nút chọn khung trên điện thoại `--tx-2` → `--tx`.
- Ô màu trong Cài đặt (`--sw-coban-*`): trắng viền đen, đen viền trắng.
- **Khung hình đầu đúng nền:** script ngắn trong `<head>` của `index.html`, sau chỗ server nhúng setting, đặt `data-theme`, và đặt
  luôn `data-design` nếu là Cơ bản; `store.tsx` đổi chỗ đặt `data-theme` từ `useEffect` sang `useLayoutEffect`. Hiện `data-theme` chỉ có sau lần vẽ đầu, với nền đen
  tuyệt đối sẽ thành một nháy trắng.
- Giữ nguyên: icon Product Planner góc trái (nét hồng cố định trong `icon.ts`), icon ba app trong menu, mọi màu có nghĩa. Chấm mũi
  tên nhỏ ở góc icon là nút nên theo màu chữ.

### B2. Chọn thiết kế bằng dropdown

```
Thiết kế   [■] [ Tinh vân            ▾ ]
```

- Một dòng trong hộp Cài đặt: nhãn, ô màu 22 px của thiết kế đang dùng (token `--sw-*` sẵn có), `<select class="fsel">`.
- Danh sách theo `NHOM_CAI_DAT`: nhóm là `<optgroup>` (Sakura, Steampunk, Thiên hà), Cơ bản đứng riêng ở cuối.
- Chọn là đổi ngay. File thiết kế tải lỗi thì ô chọn giữ giá trị cũ và báo toast như hiện nay. Nhãn gắn với ô chọn bằng `htmlFor`.
- Bỏ CSS `.dial__tk`, `.dial__muc`, `.dial__grp`, `.dial__nhom`, `.dial__seg`. Điện thoại dùng cỡ 44 px, chữ 16 px có sẵn của `.fsel`.

### B3. Nhóm Thiên hà: Tinh vân và Lam tinh

Hai phiên bản dùng chung ảnh nền, khác màu, hoạ tiết, chuyển động và icon, như hai cặp Sakura và Steampunk.

| | Tinh vân | Lam tinh |
|---|---|---|
| id · file | `tinhvan` · `designs/tinhvan.css` | `lamtinh` · `designs/lamtinh.css` |
| Tông màu, lấy từ ảnh | tím và chàm của dải thiên hà, vệt sáng xanh lơ | xanh biển của hành tinh xanh, ánh ngọc |
| Hoạ tiết góc panel | `thien-ha`: thiên hà xoắn ốc quay chậm, hành tinh có vành | `lam-tinh`: hành tinh có mây, hai vệ tinh bay vòng quanh |
| Chuyển động quanh viền | `vet-sang` (có sẵn), 11 s/vòng, sáng 85% | `sao-troi` (mới): bốn ngôi sao trôi và nhấp nháy, sáng 90% |
| Đèn nút | tím, có nhịp thở | xanh lơ, không thở |
| Icon | `duotone` (hai tông) | `dac-khi-chon` (tô đặc nút đang chọn) |
| Khung kim loại · tiêu đề | không · Be Vietnam Pro 13px/600 | như bên |

- **Ảnh nền** `frontend/public/bg/thienha.webp`: ảnh chủ dự án gửi (1672×941) thu về 1600×900, WebP chất lượng 82, 232 KB. PNG gốc
  không vào git.
- Mỗi phiên bản có đủ nền sáng và nền tối, giá trị ở Phụ lục A. Ảnh tối ở cả hai nền nên chữ thương hiệu dùng `--mark-tx` sáng,
  như Steampunk.
- **`sao-troi`** dùng lại đường chạy của cánh hoa Kính hoa (`cd-canh`), thêm lớp `cd-canh--sao`: hình sao bốn cánh, cỡ
  15/11/15/10 px, một vòng = `--rim-s` × 1.5 = 22,5 s. Nhấp nháy bằng keyframes `pp-nhay`, chỉ đổi `transform` và `opacity`.
- Chuyển động chỉ ở mặt trước; điện thoại và máy bật giảm chuyển động thì đứng yên, như các thiết kế khác.
- Kiểu `HoaTiet` thêm `thien-ha`, `lam-tinh`; `ChuyenDong` thêm `sao-troi`; `DinhNghiaSvg` thêm dải màu `pp-tinh`. Hình học ở Phụ
  lục B.
- **Server:** thêm `tinhvan`, `lamtinh` vào `ui.design` trong `rust/src/ui_settings.rs`. Thiếu bước này thì chọn không lưu được.
- Thứ tự trong danh mục: `kinh, hoanghon, dongthau, anhtrang, tinhvan, lamtinh, coban`.

## Đánh giá ảnh hưởng

| Thay đổi | Ảnh hưởng | Chặn rủi ro |
|---|---|---|
| Dời hồ sơ WebView2 | FlowDeck về giao diện mặc định một lần | Không đụng database, không xoá hồ sơ cũ; thiếu `LOCALAPPDATA` thì chạy như cũ |
| Script canh tải trong `<head>` | Cả ba app | Chỉ hoạt động khi có lỗi tải hoặc sau 10 s `#root` rỗng; tối đa một lần tự tải lại |
| Lớp phủ chờ `#root` | Lúc trang tải quá 3,5 s | Trang tải bình thường giữ nguyên hành vi cũ; thông báo ở 10 s nên không kẹt |
| Khối Cơ bản, hai token mới | Chỉ Cơ bản | Bảng gốc và bốn file thiết kế cũ giữ nguyên. Đã chụp so bản mẫu: 4 thiết kế × 2 nền × (7 khung, 2 trạng thái rê chuột, điện thoại) = 80 cặp ảnh, chỉ lệch nhiễu dựng hình |
| `data-theme` đặt sớm hơn | Khung hình đầu của Product Planner, mọi thiết kế | Cùng giá trị như trước, chỉ sớm hơn một nhịp vẽ |
| Dropdown | Hộp Cài đặt của mọi thiết kế | Setting, server và cách tải file thiết kế không đổi |
| Hai thiết kế mới | Thêm hai file CSS, một ảnh 232 KB | File lỗi thì rơi về Cơ bản như cơ chế sẵn có. Kho GitHub đang công khai: push là ảnh nền công khai |
| Clone, tồn kho, Việc, BOM, workflow, Zalo | Không đổi | — |

**Quay lui:** `git revert` rồi build lại. Exe cũ dùng lại hồ sơ trong `%TEMP%`. Setting `tinhvan`, `lamtinh` còn lại thì bản cũ tự về Kính hoa.

## Kiểm thử

**frontend-chung (vitest)**
- `canhTai.test.ts` (mới): lỗi script hoặc CSS trong `/assets/` → lấy lại file, đặt cờ, tải lại đúng một lần; lỗi lần hai → thông
  báo, không tải lại; server không trả file hoặc quá 5 s → thông báo; lỗi `designs/*.css`, ảnh, phông → không làm gì;
  `sessionStorage` bị chặn → thông báo, không lặp; 10 s `#root` rỗng → thông báo; `#root` có con → gỡ thông báo, xoá cờ; chỉ
  CSS hỏng mà app đã vẽ → vẫn tải lại một lần.
- `truocKhiTai.test.ts`: `chot_chan_go_lop_khi_app_khong_tai_duoc` đổi thành hai ca, `#root` có con thì gỡ ở 3,5 s, `#root` rỗng
  thì giữ tới khi có con. `canhIn.test.ts`: hai mốc tự gỡ theo cùng luật.
- `vite-plugin.test.ts`: script canh tải đứng sau `<meta charset>`, trước script và link đầu tiên.

**Product Planner (vitest)**
- `thiet-ke.test.tsx`, `thiet-ke-css.test.ts`, `thiet-ke-ui.test.tsx`: thêm `tinhvan`, `lamtinh` (danh mục, đủ khối CSS, ảnh nền, hoạ
  tiết, chuyển động, kiểu icon). Tương phản của Cơ bản, Tinh vân, Lam tinh đo trên cả bốn bề mặt (`--panel-a`, `--panel-b`, `--raise`,
  `--raise-2`), gồm cả nhãn trạng thái và hãng; Cơ bản đọc từ khối `coban`, không từ bảng gốc. Chữ thương hiệu trên ảnh thiên hà đo
  với `#2c1e4a` (phân vị 90 vùng chữ, cửa sổ sáng nhất trong sáu cỡ đã đo), tối thiểu 4,5:1.
- `lan-chuot.test.tsx`: ba ca Cài đặt đổi từ nút sang ô chọn: đúng bảy mục, đúng nhóm và thứ tự, chọn thì gọi `onDesign`, Mặc
  định đưa về Kính hoa, điện thoại vẫn có ô chọn.
- Ca mới: Cơ bản có nền trang, panel, card đúng `#ffffff` và `#000000`, `--sakura` bằng `--tx`; `data-theme` có trước lần vẽ đầu;
  quay về từ module khác giữ vị trí cuộn khi lớp phủ còn trong trang.

**Rust (`cargo test`)**
- `ho_so_webview2`: có `LOCALAPPDATA`; thiếu, rỗng, tương đối thì về thư mục tạm. Quét nguồn: `win.rs` lấy hồ sơ từ hàm này.
- `ui_settings.rs`: nhận `tinhvan`, `lamtinh`, danh mục có bảy id. `giao_dien.rs`: thêm `("thienha.webp", 300_000)`.
- Kiểm biên dịch cho Windows trước khi giao `build.bat`.

**Chrome thật, cache kiểu Windows (blockfile)**
- Mở cả ba module, xoá `f_*` khi trình duyệt đang chạy, đổi module theo sáu chiều: không khung hình trắng, app hiện đủ.
- Chặn hẳn JS: thấy thông báo và nút Tải lại, không vòng lặp.
- Trễ 700 ms mỗi file: không khung hình trắng.
- Không xoá gì: morph giữ nhịp cũ. So lại 80 cặp ảnh của bốn thiết kế cũ.

**Chủ dự án thử trên máy** (sau `build.bat`)
1. Đổi qua lại ba module vài lượt; có thư mục `%LOCALAPPDATA%\ProductPlanner\WebView2`.
2. Cuộn một panel, sang FlowDeck, quay về: vị trí còn nguyên.
3. Cơ bản, Tinh vân, Lam tinh ở cả hai nền; thoát hẳn, mở lại: thiết kế còn giữ, nền đen không nháy trắng.
4. Mở trên điện thoại qua Tailscale, đổi thiết kế bằng ô chọn.
5. Sau 7 ngày trở lên không build lại: đổi module vẫn bình thường.

## Triển khai

1. Làm và test trên bản sao, xong mới ghi về project. Mỗi phần A1, A2, A3, B1, B2, B3 một commit trên `main`; không push. File thừa
   chuyển vào `to_delete/`.
2. Build lại ba giao diện: `web/`, `web-flowdeck/`, `web-autozalo/`.
3. Chủ dự án làm một lần cho cả spec: chuột phải icon khay → **Thoát hẳn** → chạy `build.bat` → mở lại app. Chưa chạy
   `build.bat` thì chưa có A1, và chọn Tinh vân hay Lam tinh chưa lưu được.

## Tài liệu

README: mục "Thiết kế giao diện" (bảy thiết kế, dropdown, Cơ bản nằm ở khối riêng trong `tokens.css`, hướng dẫn "Thêm một thiết kế"), mục
"Chuyển app" (tự chữa, thông báo), chỗ đặt hồ sơ WebView2. Sửa chú thích còn ghi "năm thiết kế", "bốn thiết kế".

## Quyết định

Của chủ dự án (30/12/2026): gộp cả ba bước sửa lỗi; Cơ bản đồng bộ nút và icon panel với màu chữ, icon tổng giữ nguyên, nền đen và
trắng tuyệt đối; dropdown một dòng; nhóm Thiên hà theo ảnh đã gửi, có hai phiên bản.

Của người viết spec (chủ dự án xem lại):
- Card và panel Cơ bản cũng đen/trắng tuyệt đối, tách nhau bằng viền; chỉ nền khi rê chuột và chữ phụ là xám.
- Chấm mũi tên cạnh icon tổng theo màu chữ.
- Tên hai phiên bản: "Tinh vân" (tím) và "Lam tinh" (xanh biển). Mặc định vẫn là Kính hoa.
- Không chép giao diện FlowDeck từ hồ sơ cũ sang (chỉ vài lựa chọn hiển thị, đặt lại một lần).
- Mốc 5 s và 10 s, chữ trong thông báo.

## Điều chỉnh lúc làm (30/12/2026)

Đo từng khung hình trên Chrome thật cho thấy bản duyệt còn hở vài chỗ nháy sáng trên nền đen. Đã sửa thêm:
- **Đặt nền trong `<head>`, không phải trong `main.tsx`** như bản duyệt ghi: trình duyệt vẽ ngay khi CSS về, trước khi JS chạy, nên đặt ở
  `main.tsx` vẫn còn một, hai khung sáng. AutoZalo bị cùng lỗi, sửa cùng cách.
- **Cửa sổ exe:** WebView2 tô trắng cho tới khung hình đầu của trang. Đang dùng nền tối thì `win.rs` đổi màu đó sang đen
  (`desktop::nen_toi`); nền sáng không đổi gì.
- **Khung khởi động khi chưa lưu skeleton** lấy màu theo nền đã chọn, không đọc biến CSS (lúc đó còn là bản sáng). Hồ sơ WebView2 mới
  chưa có skeleton nên máy nào cũng gặp ca này một lần.
- **`canhTai`:** file hỏng thì đặt ngay màu nền trang. Cờ chỉ xoá khi trang nạp xong (`load`), không xoá ngay lúc app lên, để CSS báo
  hỏng muộn cũng không gây lặp. Bấm **Tải lại** thì xoá cờ, lượt sau được tự chữa lại từ đầu.
- **App lên sau khi lớp phủ quá hạn** vẫn lưu skeleton.

## Để lại cho người làm

Tên hàm và lớp bên trong `canhTai.ts`; cách bố trí thông báo; thứ tự task; tên test.

## Phụ lục A — token nhóm Thiên hà

Ô màu xem trước trong `tokens.css`, theo thứ tự `-a` · `-b` · `-line`:

| | Sáng | Tối |
|---|---|---|
| `--sw-tinhvan-*` | `#f7f5ff` · `#dcd6f8` · `#8f7dff` | `#2a2466` · `#0c0d22` · `#8f7dff` |
| `--sw-lamtinh-*` | `#f0fafd` · `#c9e8f2` · `#22a9cf` | `#0d4660` · `#05101e` · `#36c6ee` |

Trong file thiết kế. Bộ ba số là `rgb`, số lẻ sau nó là độ đục; `--panel-*` nhân thêm `--panel-op`, mặt đục dùng cùng số, bỏ độ đục.

| Token | Tinh vân sáng | Tinh vân tối | Lam tinh sáng | Lam tinh tối |
|---|---|---|---|---|
| `--panel-a` | `247 245 255` | `25 23 58` | `241 251 254` | `8 36 53` |
| `--panel-b` · `--ink-1` | `230 226 250` | `11 12 32` | `214 237 245` | `4 15 28` |
| `--panel-glow` (trên xuống, tan ở) | trắng .5, 90px | `137 119 226` .14, 100px | trắng .55, 90px | `90 214 244` .12, 100px |
| `--panel-sun` (góc trên phải, tan ở 56%) | `206 150 240` .38 | `190 110 226` .26 | `84 200 226` .36 | `44 184 222` .24 |
| `--line` · `-2` · `-3` | `88 72 176` .19 · .38 · .55 | `166 154 245` .15 · .32 · .47 | `12 98 128` .19 · .38 · .55 | `112 208 236` .15 · .32 · .47 |
| `--tx` | `#15122c` | `#f3f0ff` | `#04202c` | `#ecfaff` |
| `--tx-2` · `--nav-tx` | `#3e3866` | `#c8c2ea` | `#234a59` | `#b4d7e4` |
| `--tx-3` | `#5a5383` | `#9d97c8` | `#40616f` | `#88b0c0` |
| `--mark-tx` · `-2` | `#f3f0ff` · `#b8b2dc` | như sáng | `#ecfaff` · `#a9cbd8` | như sáng |
| `--sakura` | `#5a41c0` | `#b9a8ff` | `#0a617e` | `#62dcf7` |
| `--sakura-dim` | `90 65 192` .12 | `185 168 255` .16 | `10 97 126` .12 | `98 220 247` .15 |
| `--sakura-btn` · `-ink` | `#4d36ad` · `#ffffff` | `#a996ff` · `#120c2e` | `#0a5871` · `#ffffff` | `#4fd0ef` · `#04222d` |
| `--raise` · `--ink-3` | `#fdfcff` | `#1d1c44` | `#fbfeff` | `#092638` |
| `--raise-2` · `--ink-2` | `#f0edfc` | `#24224e` | `#e6f5fa` | `#0c2b3d` |
| `--veil-1` · `-2` | `12 10 34` .30 · .56 | `4 5 16` .38 · .66 | `4 16 26` .30 · .56 | `1 7 13` .38 · .66 |
| `--sheen` | `transparent` | `190 180 255` .06 | `transparent` | `170 236 255` .05 |
| `--shadow-rgb` · `-a` | `4 4 22` · .55 | `0 0 0` · .7 | `0 12 20` · .55 | `0 0 0` · .7 |
| `--orn` | `88 72 176` .75 | `196 184 255` .8 | `10 97 126` .75 | `156 232 250` .8 |
| `--orn-2` | `196 140 232` .65 | `226 150 230` .6 | `60 176 208` .65 | `84 190 220` .6 |
| `--rim-1` · `-2` · `-3` | `#8f7dff` · `#6fd6ff` · `#ffffff` | như sáng | `#2bbce4` · `#7df0d8` · `#ffffff` | như sáng |
| `--rim-s` · `--rim-i` | 11s · .85 | như sáng | 15s · .9 | như sáng |
| `--glass` | `247 245 255` .9 | `15 15 41` .82 | `241 251 254` .9 | `5 23 36` .82 |
| `--ink-0` | `#060718` | `#04051a` | `#04101a` | `#01060d` |
| `--scrim` | gốc | `4 5 18` .24 | gốc | `1 8 16` .24 |
| `--lamp` · `-core` · `-ink` | `#a48bff` · `#efeaff` · `#150d38` | như sáng | `#4fd0ef` · `#dff8ff` · `#04222d` | như sáng |

Chung cho cả hai: `--lamp-on: 1`, `--lamp-i: .8`, `--title-font: var(--ui)`, `--title-size: 13px`, `--title-weight: 600`. Tinh vân thêm
nhịp thở `pp-tho 4.6s` cho `:is(.dnav, .chon__nut)::after`. Cả hai bật `animation-play-state: running` cho `.orn__quay` ở mặt trước,
không tính điện thoại, như Vàng kim.

Tương phản thấp nhất đã đo trên bốn bề mặt (chữ giao diện / nhãn trạng thái và hãng): Cơ bản 5,9 / 5,3; Tinh vân 5,4 / 4,7; Lam tinh
5,5 / 4,6.

## Phụ lục B — hoạ tiết

Khung 120×60, neo như bánh răng (`right: 8px; top: 0`). Lớp mới `nen`, `xoan`, `than`, `vanh`, `may`, không trùng CSS nào khác. Thân hành
tinh tô `pp-tinh`: tâm sáng lệch 34%/30%, `--rim-3` → `--rim-1` ở 38% → `--ink-0`. Sao bốn cánh bán kính r:
`M0 -r Q0 0 r 0 Q0 0 0 r Q0 0 -r 0 Q0 0 0 -r Z`.

**`thien-ha` (Tinh vân)**
- Thiên hà: `translate(47 33) rotate(-20) scale(1 .52)`. Nhóm `orn__quay` (`--k: 3`) có đĩa r 17 tô `--orn-2` mờ .22 và hai nhánh
  xoắn nét 1.5 `--orn`; mỗi nhánh 27 điểm `a = a0 + 2.3π·t`, `r = 17·(.16 + .84·t)`, t từ 0 tới 1, a0 là 0 và π. Tâm r 3 đứng yên.
- Hành tinh: `translate(93 25) rotate(-18)`, thân r 10.5. Hai vành elip 20×5.6 và 16.4×4.3, nét 1.3 `--orn-2`; nửa trên vẽ trước
  thân, nửa dưới vẽ sau.
- Sao r 4.2 ở (68, 11), 2.8 ở (20, 17), 2.6 ở (112, 50). Chấm r .9 ở (79, 47), .8 ở (33, 9), .7 ở (10, 38).

**`lam-tinh` (Lam tinh)**, tâm `translate(88 29)`
- Thân r 12. Ba dải mây nét 1.5 `--rim-3`, mờ .5: `M-9.6-4.2C-6-6.6-2.4-3.4 1.6-5.4S7.6-7.4 8.6-6.6`,
  `M-11-.4C-7.4-2-4.2 1.4.4-.4S7.4-1.6 10.6-1.6`, `M-9.8 4.6C-6.2 3-3.4 6 1 4.4S6.2 3.4 9.6 4.4`.
- Vòng trong r 19 nét đứt (`hub tick`), vệ tinh r 2.6, `--k: 1.1`. Vòng ngoài r 25.5, vệ tinh r 1.6, `--k: 1.9`, quay ngược. Mỗi nhóm
  có một chấm trong suốt đối xứng để tâm quay không lệch.
- Sao r 4 ở (46, 14), 2.7 ở (54, 43), 2.3 ở (26, 32). Chấm r .8 ở (36, 49), .7 ở (14, 16).
