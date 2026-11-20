# Thiết kế giao diện chọn được (Sakura, Steampunk, Cơ bản), lăn chuột đổi tab, card hãng sang Tồn kho — thiết kế

Ngày 21/11/2026. Trang mẫu đã duyệt: `docs/superpowers/specs/2026-11-21-mau-giao-dien.html` (bản 3, cũng là artifact
"Mẫu giao diện Sakura" của chủ dự án). Mọi con số trong spec lấy từ trang mẫu đó; chỗ nào spec và trang mẫu lệch nhau thì
spec thắng.

## Yêu cầu (người dùng)

1. Panel theo phong cách sakura garden cho khớp ảnh nền; viền panel có chuyển động; mỗi panel có icon; nút chọn panel sáng
   nhẹ như đèn ngủ, chữ phải nổi rõ trên quầng đèn và trên nền.
2. Lăn chuột để đổi tab, nhanh, và người dùng **tự chỉnh được tốc độ**.
3. Bấm card một hãng ở Tổng quan thì nhảy sang Tồn kho và tự lọc theo hãng đó (đã thử trên mẫu: đúng ý).
4. Giữ hai thiết kế Sakura **Kính hoa** và **Hoàng hôn**, bỏ "Giấy và đèn lồng". Cài đặt có mục chọn thiết kế, kèm **Cơ bản**.
5. Thêm bản **Steampunk** dùng ảnh nền `frontend/public/bg/Steampunk.png` chủ dự án vừa thêm; duyệt cả hai thiết kế
   Steampunk **Đồng thau** và **Ánh trăng**.
6. Cách làm: **mỗi thiết kế một file CSS riêng, tải khi chọn**. Làm thẳng trên `main`, không tách nhánh theo đợt; phần kiểm
   thử cuối chia thật kỹ.

## Mục tiêu, không làm, không được

**Mục tiêu.** Năm thiết kế chọn được trong Cài đặt: Sakura (Kính hoa, Hoàng hôn), Steampunk (Đồng thau, Ánh trăng), Cơ bản.
Mỗi thiết kế có đủ bản nền sáng và nền tối. Lăn chuột đổi tab với 5 mức tốc độ. Card hãng mở Tồn kho đã lọc. Bảy panel có icon.

**Không làm.**
- Không cho người dùng chỉnh từng chi tiết của thiết kế (màu viền, độ sáng đèn…). Bảng "Chỉnh mẫu" chỉ có trong trang mẫu.
- Không đổi hình học trống xoay, công thức 3D, các thanh Rộng/Cao/Khoảng cách/Góc, chế độ bung.
- Thiết kế và tốc độ lăn là setting `ui.*` như các setting giao diện khác. (Bản đầu ghi "không đổi server Rust" — sai: server chỉ
  nhận khoá `ui.*` có trong danh sách của `rust/src/ui_settings.rs`, nên thêm `ui.design` (năm id) và `ui.wheelSpeed` (số nguyên
  1–5); phải chạy `build.bat`.)
- Không đổi logo 花, không đổi bộ màu hãng, màu trạng thái, màu card Việc.
- Không thêm "Giấy và đèn lồng", không giữ đèn "Vàng đèn lồng" và "Trắng ấm" của trang mẫu (không thiết kế nào dùng).
- Không đổi giao diện FlowDeck; chỉ ProductPlanner.

**Không được (chạy đúng vẫn là hỏng).**
- Đổi thiết kế mà màn hình nháy bản Cơ bản một nhịp, hoặc mở app thấy Cơ bản rồi mới nhảy sang thiết kế đã lưu.
- Lăn chuột trong danh sách của panel đang mở mà trống lại xoay.
- Chữ trên nút đang sáng hoặc trên panel không đạt tương phản 4.5:1.
- Chuyển động chạy ở các mặt bên, hoặc vẫn chạy khi máy bật giảm chuyển động.
- Panel mờ bằng `opacity` hay `backdrop-filter` trong trống 3D (chữ nhoè, đã có test chặn).
- Tải bất cứ thứ gì từ mạng (phông, ảnh, CSS).

## Ràng buộc

- App chạy trong WebView2 (Chromium hiện hành). Được dùng `@property`, `color-mix()`, `mask-composite`, `offset-path`.
- `web/` do Vite build từ `frontend/`; server đọc `web/` từ đĩa. File trong `frontend/public/` được chép nguyên vào `web/`.
- Setting giao diện lưu trên server, server nhúng sẵn vào `index.html` (`window.__ppSettings`), `load()` đọc đồng bộ.
- Guard đang có trong `rust/tests/giao_dien.rs` vẫn phải xanh: không gọi mạng, phông nhúng cục bộ, ảnh nền là ảnh tĩnh
  trong git và dưới trần dung lượng, không opacity/backdrop-filter trên panel, mọi biến CSS dùng tới đều được khai báo…
- Màu chỉ nằm trong `tokens.css` (giá trị Cơ bản) và trong các file thiết kế. CSS của component chỉ dùng token.
- Điện thoại: một điểm ngắt 700px (`useNarrow`), trống phẳng, chọn khung bằng `ChonKhung`.

## Các cách đã cân nhắc

1. **Token trong `tokens.css`**: mọi thiết kế nằm chung một file, đổi bằng `data-design` trên `<html>`. Gọn, không nháy,
   nhưng file token phình ra 10 bộ màu và mọi thiết kế luôn được tải.
2. **Bảng giá trị trong TypeScript**, JS gán biến CSS lên `<html>`. Dễ đọc một chỗ nhưng màu ra khỏi CSS, giá trị chỉ áp sau
   khi JS chạy.
3. **Mỗi thiết kế một file CSS riêng, tải khi chọn** — **chủ dự án chọn cách này.** Mỗi thiết kế tách bạch, sửa một thiết
   kế không đụng thiết kế khác, chỉ tải thứ đang dùng (phông Playfair chỉ tải khi chọn Steampunk). Cái giá là nguy cơ nháy
   khi đổi và lúc mở app; spec chặn bằng: chờ file tải xong rồi mới đổi `data-design`, và mở app thì chờ file thiết kế đã
   lưu tải xong rồi mới vẽ (xem "Tải file thiết kế").

## Thiết kế

### Kiến trúc

Ba phần, mỗi phần một việc:

| Phần | Nằm ở | Chứa |
|---|---|---|
| Token Cơ bản và cơ chế dùng chung | `frontend/src/styles/tokens.css`, CSS component (`drum.css`, `khung.css` mới…) | Mọi token với giá trị Cơ bản; cơ chế đèn, viền chạy, cánh hoa, bánh răng, khung kim loại, chỉ chạy theo token |
| File thiết kế | `frontend/public/designs/<id>.css` (ra `web/designs/<id>.css`) | Chỉ **định nghĩa lại** token cho bản sáng, bản tối và mặt đục; vài luật bật cơ chế riêng (nhịp thở, bánh răng quay); `@font-face` riêng |
| Danh mục thiết kế | `frontend/src/design/designs.ts` (mới) | Thông tin không phải màu: tên, nhóm, file CSS, ảnh nền, loại hoạ tiết, loại chuyển động, khung kim loại, kiểu icon |

Cơ bản **không có file**: giá trị trong `tokens.css` chính là Cơ bản. Nhờ vậy file thiết kế lỗi hay thiếu thì app tự rơi về
Cơ bản, không bao giờ trắng trang.

`<html>` mang `data-theme` (sáng/tối, như nay) và `data-design` (id thiết kế, mới). Mọi luật trong file thiết kế đều kẹp
dưới `:root[data-design="<id>"]`, nên lúc chuyển có hai file cùng nằm trong trang thì chỉ file khớp `data-design` có tác dụng.

### Năm thiết kế

| id | Tên | Nhóm | Ảnh nền | Hoạ tiết (mọi mặt) | Chuyển động (chỉ mặt trước) | Khung kim loại | Đèn nút | Nhịp thở | Icon | Tiêu đề panel |
|---|---|---|---|---|---|---|---|---|---|---|
| `kinh` | Kính hoa | Sakura | `bg/sakura.webp` | Cành hoa góc trên phải | Cánh hoa trôi dọc viền, 14 s | Không | Hồng anh đào 75% | Có | Đặc khi chọn | Be Vietnam Pro 13px/600 |
| `hoanghon` | Hoàng hôn | Sakura | `bg/sakura.webp` | Cánh hoa rải góc trên phải | Vệt sáng chạy quanh viền, 9 s/vòng, sáng 85% | Không | Hồng anh đào 70% | Không | Nét mảnh | Be Vietnam Pro 13px/600 |
| `dongthau` | Đồng thau | Steampunk | `bg/steampunk.webp` | Cụm 3 bánh răng góc trên phải | Bánh răng quay, bánh lớn 16 s/vòng | Có (đồng thau, đinh tán) | Đèn Edison 80% | Có | Hai tông | Playfair Display 15px/700 |
| `anhtrang` | Ánh trăng | Steampunk | `bg/steampunk.webp` | Vòng thiên văn góc trên phải | Vệt sáng bạc chạy quanh viền, 12 s/vòng, sáng 80% | Có (sắt, đinh tán) | Ánh trăng 75% | Không | Nét mảnh | Playfair Display 15px/700 |
| `coban` | Cơ bản | — | `bg/sakura.webp` | Không | Không | Không | Không đèn (như nay) | — | Nét mảnh | Be Vietnam Pro 12.5px/500 (như nay) |

Người dùng mới, và người đã có setting nhưng chưa từng chọn thiết kế, nhận **Kính hoa**.

### Token

**Token mới trong `tokens.css`** (khai báo với giá trị Cơ bản để guard "mọi biến dùng tới đều được khai báo" xanh):

| Token | Cơ bản sáng | Cơ bản tối | Dùng cho |
|---|---|---|---|
| `--panel-glow`, `--panel-sun` | `none` | `none` | hai lớp nền trên cùng của `.panel` |
| `--shadow-rgb`, `--shadow-a` | `45 20 45`, `.16` | `0 0 0`, `.62` | bóng panel (thay số cứng trong `drum.css`) |
| `--inset-rgb`, `--inset-a` | `255 255 255`, `.95` | `255 175 205`, `.09` | vệt sáng mép trên panel (thay số cứng trong `drum.css`); thiết kế không định nghĩa lại |
| `--scrim` | `transparent` | `rgb(7 5 12 / .58)` | lớp phủ nền (thay số cứng trong `backdrop.css`) |
| `--nav-tx` | `var(--tx-3)` | `var(--tx-3)` | chữ nút thanh chọn panel |
| `--orn`, `--orn-2` | `var(--sakura)`, `var(--sakura-dim)` | như sáng | nét và mảng hoạ tiết |
| `--rim-1`, `--rim-2`, `--rim-3` | `#ff8fb3`, `#ffd0a1`, `#ffffff` | như sáng | màu viền chạy, cánh hoa |
| `--rim-s`, `--rim-i` | `10s`, `.7` | như sáng | chu kỳ và độ sáng chuyển động |
| `--bezel-1…4`, `--rivet-1…3` | màu đồng thau của trang mẫu | như sáng | khung kim loại, đinh tán |
| `--lamp`, `--lamp-core`, `--lamp-ink` | `#ff8fb5`, `#ffe4ee`, `#2a0c1a` | như sáng | màu đèn, lõi đèn, chữ trên đèn |
| `--lamp-halo` | `0 0 1px rgba(255,255,255,.95), 0 0 6px rgba(255,255,255,.7)` | như sáng | viền sáng quanh chữ trên đèn |
| `--lamp-on` | `0` | `0` | 1 = có đèn; 0 = nút như bản hiện tại |
| `--lamp-i` | `.75` | như sáng | độ sáng đèn |
| `--lamp-boost` | `1.35` | `1` | nền sáng cần quầng đậm hơn |
| `--title-font`, `--title-size`, `--title-weight` | `var(--ui)`, `12.5px`, `500` | như sáng | tiêu đề panel |
| `--sw-<id>-a`, `--sw-<id>-b`, `--sw-<id>-line` | xem trang mẫu (`.swt--<id>`) | bản tối của trang mẫu | ô màu xem trước trong Cài đặt, cho cả 5 id |

**Token có sẵn mà file thiết kế định nghĩa lại:** `--panel-a`, `--panel-b`, `--line`, `--line-2`, `--line-3`, `--tx`,
`--tx-2`, `--tx-3`, `--sakura` (giữ tên, nghĩa là "màu nhấn"), `--sakura-dim`, `--sakura-btn`, `--sakura-ink`, `--raise`,
`--raise-2`, `--veil-1`, `--veil-2`, `--sheen`, `--glass`, `--ink-0`, cộng các token mới ở trên. Giá trị từng thiết kế:
Phụ lục A. Thêm vào đó, theo quyết định của người viết spec:
- `--line-3` (trang mẫu không có): Kính hoa `rgba(196,74,118,.48)` / `rgba(255,150,190,.42)`; Hoàng hôn
  `rgba(214,104,92,.48)` / `rgba(255,160,140,.42)`; Đồng thau `rgba(122,84,30,.62)` / `rgba(214,164,72,.58)`; Ánh trăng
  `rgba(70,82,100,.58)` / `rgba(160,185,215,.45)`.
- `--ink-1`, `--ink-2`, `--ink-3`: lấy bằng `--panel-b` đục, `--raise-2`, `--raise` của chính thiết kế đó. Người làm rà nơi
  dùng ba token này và kiểm lại trong phần thử Chrome.
- Mặt đục (`:is(.card, .dial__pop, .fsheet, .isheet)`): mỗi file định nghĩa lại `--panel-a`/`--panel-b` không có alpha, cùng
  số với bản trong suốt.

Màu chữ nhạt nhất (`--tx-3`) và màu nhấn của mỗi thiết kế đã đo trên `--panel-b` và `--raise`: đạt 4.5:1. Test A1 kiểm đủ mọi cặp.

### Tải file thiết kế

`frontend/src/design/loader.ts` (mới):

- `apDungThietKe(id, { luc: 'mo-app' | 'doi' }): Promise<boolean>`
  - `coban`: gỡ thẻ `<link id="pp-design">` nếu có, đặt `data-design="coban"`, trả `true`.
  - Còn lại: tạo `<link rel="stylesheet" href="designs/<id>.css">` (đường dẫn tương đối), chèn vào `<head>`, chờ sự kiện
    `load`. Được thì đặt `data-design=<id>`, rồi mới gỡ thẻ link cũ, trả `true`. Lỗi (`error`) hoặc quá **1500 ms** thì gỡ
    thẻ mới, giữ nguyên thiết kế đang có, trả `false`.
- `main.tsx`: `services/storage.ts` đã nạp setting từ `window.__ppSettings` ngay khi được import, nên `main.tsx` đọc được
  `load('design', 'kinh')` đồng bộ; id lạ thì dùng `kinh`; gọi `apDungThietKe(id, { luc: 'mo-app' })` rồi mới `render`. Lỗi
  lúc mở app thì vẽ bằng Cơ bản, không báo lỗi chặn màn hình (chỉ `console.warn`).
- Đường setting đến muộn (`store.tsx` tự tải setting khi `index.html` không có sẵn rồi `seedSettings` lại): sau khi seed lại,
  áp lại thiết kế theo setting mới.
- Đổi trong Cài đặt: gọi `apDungThietKe(id, { luc: 'doi' })`. Được thì `save('design', id, { flush: true })`; không được thì
  toast lỗi "Không tải được thiết kế <tên>", setting giữ nguyên.

`AppProvider` thêm `design`, `setDesign`, `wheelSpeed`, `setWheelSpeed` (giống `theme`). `Backdrop` lấy ảnh nền theo
`DESIGNS[design].bg`; đổi nhóm thì đổi `src` của thẻ `<img>` đang có (giữ nguyên cách bù mép blur).

Server không cần đổi: nó phục vụ mọi file trong `web/` với kiểu MIME ghi cứng (`.css` là `text/css`), và chỉ cache vĩnh viễn `assets/` và `fonts/`. `designs/` không có tên băm nên **không** được thêm vào danh sách cache vĩnh viễn.

### Khung panel và hoạ tiết

- Component mới `components/Panel.tsx` vẽ `<section className="panel">` cộng `KhungTrangTri` (hoạ tiết SVG theo
  `DESIGNS[design].hoaTiet`, và khung kim loại với 4 đinh tán nếu `khung === 'kim-loai'`), rồi tới `children`. Bảy panel
  (Tổng quan, Kết quả, Lịch sử, Tồn kho, Việc, BOM, Review) đổi `<section className="panel">` sang `<Panel>`.
- Mọi lớp trang trí: `aria-hidden`, `pointer-events: none`, nằm dưới chữ (z-index 0, chữ ở 1), trừ khung kim loại và đinh tán
  (z-index 2, chỉ ở mép). Tất cả tan theo `--panel-op` bằng `opacity` **trên chính lớp trang trí** (không bao giờ trên
  `.panel`).
- Hình học SVG (cành hoa, cánh hoa, ba bánh răng 14/9/6 răng, vòng thiên văn) lấy nguyên từ hàm `ORN`, `gearPath`,
  `starPath` trong trang mẫu. Kích thước: cành hoa 150×50, cánh rải 120×44, bánh răng và thiên văn 120×60, neo góc trên phải.
- Khung kim loại: vành 2.5px, dải màu 135° qua `--bezel-3, -2, -1, -2, -3, -4, -1, -2`, cắt thành vành bằng mask như
  `.bezel` của trang mẫu. Đinh tán: 4 chấm tròn bán kính 3.5px, tâm cách mép 9px.
- Nền `.panel` thêm hai lớp trên cùng: `var(--panel-sun), var(--panel-glow), linear-gradient(168deg, var(--panel-a), var(--panel-b))`.
- Tiêu đề `.panel__t`: `font-family: var(--title-font)`, `font-size: var(--title-size)`, `font-weight: var(--title-weight)`.

### Chuyển động ở mặt trước

Chỉ `Drum` biết mặt nào ở trước, nên `Drum` vẽ lớp chuyển động **chỉ trong `.face.is-front`**, theo
`DESIGNS[design].chuyenDong`:

| Loại | Phần tử | Luật |
|---|---|---|
| `canh-hoa-troi` | Viền tĩnh mờ (vành 1.5px, dải `--rim-1`→`--rim-2`, độ sáng `--rim-i` × .55) và 4 cánh hoa 11/9/11/8px | Cánh đi dọc `offset-path: inset(0 round var(--r-lg))`, một vòng = `--rim-s` × 1.5, lệch pha 1/4 vòng; mỗi cánh lắc ±26° trong 2.2 s / 1.7 s / 2.6 s |
| `vet-sang` | Vành 1.5px và bản sao làm mờ 7px trong lớp bọc (quầng) | Dải `conic-gradient` (màu như `.rim` dongsang của trang mẫu) vẽ một lần trên hình vuông giữa mặt, cạnh 1.42 × cạnh dài, xoay bằng `rotate`, một vòng = `--rim-s` (bản đầu xoay `@property --a`; đổi cùng lý do với nhịp thở) |
| `co-khi` | Không phần tử mới | File thiết kế bật animation `rotate` cho các nhóm `.orn__quay` trong hoạ tiết của mặt trước (không dùng tên `.spin`: đã có luật toàn cục của nút Clone); bánh lớn `--rim-s`, bánh vừa × .64 quay ngược, bánh nhỏ × .43 |

Lớp chuyển động không có ở điện thoại (trống phẳng) — quyết định của người viết spec, để tiết kiệm pin. Mọi animation và
`transition` của lớp này tắt khi `prefers-reduced-motion: reduce`.

### Đèn nút chọn panel

Cơ chế ở `drum.css`, chạy theo token, với `--L = --lv × --lamp-i × --lamp-on` (Cơ bản có `--lamp-on: 0` nên không có quầng nào, kể cả khi rê chuột):

- `.dnav`: `--lv: 0`. Nút đang chọn: `--lv: 1`. Rê chuột lên nút khác: `--lv: .62`.
- Bóng: `0 0 calc(24px·L·boost) calc(2px·L) lamp(L·80%)`, `0 0 calc(56px·L·boost) calc(6px·L) lamp(L·38%)`.
- Viền: trộn `--lamp` theo `--lv × --lamp-on × 80%` vào màu viền thường.
- Nút đang chọn khi `--lamp-on: 1`: nền là lõi đèn trộn 90% với kính, thêm quầng `--lamp` 85% từ đáy; chữ `--lamp-ink` đậm
  600 với `--lamp-halo`. Khi `--lamp-on: 0`: giữ đúng kiểu hiện nay (chữ và viền `--sakura`, nền `--sakura-dim`). Viết bằng
  `color-mix(… calc(var(--lamp-on) * N%) …)`, không cần luật riêng cho Cơ bản.
- Rê chuột khi có đèn: nền trộn `--lamp-core` 55% (nền sáng) hoặc `--lamp` 16% (nền tối), chữ `--tx`. Không có đèn: giữ kiểu rê chuột hiện nay.
- Nhịp thở: quầng (hai lớp bóng trên) nằm ở lớp `::after` của nút; file Kính hoa và Đồng thau bật animation 4.6 s đổi
  opacity của lớp đó `1 → .55 → 1`. (Bản đầu của spec dùng `@property --breath`; đổi vì `rust/tests/mau_sac.rs` chỉ cho
  keyframes đổi transform/opacity — vẽ lại bóng mỗi khung hình suốt lúc app mở là tốn.)
- Điện thoại: nút `ChonKhung` mang kiểu "đang chọn" (luôn sáng vì nó chính là panel đang mở).
- Màu đèn (ghi trong file thiết kế): Hồng anh đào `#ff8fb5` / lõi `#ffe4ee` / chữ `#2a0c1a`; Edison `#ff9b3d` / `#ffe0ad`
  / `#2a1404`; Ánh trăng `#a9c8f0` / `#f4f8ff` / `#0e1a2a`.

### Icon

| Panel | Icon Phosphor |
|---|---|
| Tổng quan | `SquaresFour` |
| Kết quả | `ListMagnifyingGlass` |
| Lịch sử | `ClockCounterClockwise` |
| Tồn kho | `Warehouse` |
| Việc | `ListChecks` |
| BOM | `TreeStructure` |
| Review | `ClipboardText` |

- `Face` thêm trường `icon`. Icon hiện ở nút thanh chọn (15px), trong danh sách `ChonKhung` (16px) và trước tiêu đề panel
  (16px, màu `--sakura`). Icon luôn `aria-hidden`; nhãn chữ giữ nguyên.
- Kiểu theo `DESIGNS[design].icon`: `dac-khi-chon` = nút đang chọn và tiêu đề panel dùng `fill`, nút khác `regular`;
  `regular`; `duotone`.

### Cài đặt

Popover của `SizeDial` đổi tên thành **Cài đặt** (cả máy tính và điện thoại); nút mở có `aria-label="Cài đặt"`. Thứ tự:

1. **Thiết kế**: nhóm "Sakura" (Kính hoa, Hoàng hôn), nhóm "Steampunk" (Đồng thau, Ánh trăng), rồi Cơ bản. Mỗi lựa chọn là
   nút có ô màu xem trước (token `--sw-*`) và tên, `aria-pressed`.
2. **Lăn chuột đổi tab**: thanh trượt 1–5, bên phải ghi tên mức. Ẩn ở điện thoại.
3. Rộng, Cao, Khoảng cách, Góc (như nay; ẩn ở điện thoại như nay).
4. Trong suốt, Làm mờ (như nay).
5. Chân: dòng gợi ý và nút **Mặc định**. Mặc định đưa về: Kính hoa, lăn mức 4, đục, không mờ, hình học mặc định (điện thoại
   vẫn không đụng hình học, như nay).

Khoá setting: `design` (chuỗi id), `wheelSpeed` (số 1–5). Giá trị lạ thì dùng mặc định.

### Lăn chuột đổi tab

Xử lý trong `Drum.tsx`, nghe `wheel` trên `window` (`passive: false`):

- **Bỏ qua** (để trình duyệt cuộn bình thường): con trỏ trong mặt trước; trong popover Cài đặt, card SKU, tấm lọc, tấm cảnh
  báo hay bất kỳ lớp nổi nào đang mở; khi đang mở card SKU hay lớp nổi; ở điện thoại. `Drum` không giữ trạng thái các lớp
  nổi, nên nhận biết qua DOM (ví dụ có phần tử `[aria-modal="true"]` hay `.dial__pop` đang hiện); người làm chọn cách cụ thể.
- Còn lại (thanh chọn panel, hai mặt bên, khoảng nền, thanh trên cùng): `preventDefault`, cộng dồn độ lăn theo trục trội
  (`deltaMode` 1 nhân 40, `deltaMode` 2 nhân 400). Đủ ngưỡng thì xoay ±1 mặt, xoá cộng dồn, khoá trong thời gian nghỉ; lăn
  trong lúc khoá thì bỏ và xoá cộng dồn. Tới mặt đầu hay cuối thì dừng, không vòng lại.
- Xoay bằng lăn dùng thời gian xoay của mức; bấm nút, bấm mặt bên, phím ←/→ giữ 0.6 s.
- Chế độ bung: mặt trước phủ kín sân khấu nên chỉ còn thanh chọn panel và thanh trên cùng nhận lăn.

| Mức | Tên | Ngưỡng (px) | Nghỉ (ms) | Xoay (s) |
|---|---|---|---|---|
| 1 | Chậm | 100 | 600 | 0.6 |
| 2 | Vừa | 80 | 380 | 0.5 |
| 3 | Nhanh | 60 | 220 | 0.4 |
| **4** | **Rất nhanh (mặc định)** | 45 | 120 | 0.32 |
| 5 | Tức thì | 30 | 40 | 0.26 |

Phần tính (ngưỡng, khoá, đổi `deltaMode`) tách thành hàm thuần `buocLan(trangThai, suKien, muc, bayGio)` để test không cần DOM.

### Card hãng sang Tồn kho

- `OverviewPanel`: mỗi card hãng thành `<button>` (trừ "Chưa phân loại"), có `aria-label` "<Hãng>, <n> mã, <giá trị>. Mở Tồn
  kho lọc theo hãng này". Rê chuột hay focus thì nổi lên 1px, viền màu hãng, chữ "Tồn kho →" ở góc dưới phải đậm lên.
- "Chưa phân loại" giữ là `<div>`, viền nét đứt, ghi "không lọc được" (hãng trống nên không lọc được).
- Bấm: `App` gọi cơ chế preset sẵn có của Tồn kho (đổi tên `openStatus` thành `openStock(filters)`, biểu đồ Trạng thái dùng
  chung) với `{ brand }`. Preset vẫn **thay toàn bộ** chữ lọc, từ khoá, bộ lọc cũ.
- Tiêu đề Tồn kho: khi có bộ lọc hoặc chữ lọc, ô số hiện `total` của danh sách đã lọc; dòng phụ: chỉ lọc hãng thì
  "<Hãng>: <total> mã có ô tồn", lọc kiểu khác thì "<total> mã khớp bộ lọc". Không lọc thì giữ như nay.

### Ảnh nền và phông

- `Steampunk.png` (1672×941, 2.3 MB, chưa vào git) chuyển thành `frontend/public/bg/steampunk.webp`: 1600×900, WebP chất lượng
  82, khoảng 130 KB. File PNG không vào git; sau khi chuyển, đưa vào `to_delete/` (theo quy ước của chủ dự án).
- Guard `test_asset_nen_nam_trong_git_va_khong_phinh`: thêm `("steampunk.webp", 300_000)`.
- Playfair Display (OFL-1.1) lấy từ `@fontsource/playfair-display`: hai cỡ 600 và 700, mỗi cỡ hai tập `vietnamese` và `latin`,
  chép vào `frontend/public/fonts/`, kèm `OFL.txt`. `@font-face` nằm trong `dongthau.css` và `anhtrang.css` (phông chỉ tải
  khi chọn Steampunk), cùng dạng `fonts.css`. `--title-font: 'Playfair Display', Georgia, 'Times New Roman', serif`.

### Điện thoại

Có Thiết kế trong Cài đặt; không có thanh tốc độ lăn; không có lớp chuyển động; hoạ tiết, khung kim loại, đèn ở nút
`ChonKhung`, icon đều có.

### Hiệu năng và giảm chuyển động

- Animation chỉ ở mặt trước và ở nút thanh chọn (nhịp thở). Không animate thuộc tính gây reflow.
- `prefers-reduced-motion: reduce`: tắt mọi animation mới (viền, cánh hoa, bánh răng, nhịp thở) và transition xoay (đã có).

## Làm trên `main`

- Mỗi task một commit thẳng lên `main` của máy (cách ghi về máy như các đợt trước: bundle, fast-forward, `to_delete/` cho
  file rác git). Chủ dự án push khi phần Kiểm thử cuối đạt.
- `web/` build lại ở commit cuối của mỗi task có đổi frontend.

## Kiểm thử cuối

### A. Test tự động frontend (vitest)

**A1. Danh mục và file thiết kế** (`design.test.ts` mới)
- Danh mục có đúng 5 id, đúng nhóm, đúng ảnh nền, đúng kiểu icon, hoạ tiết, chuyển động, khung như bảng "Năm thiết kế".
- Mỗi id có `css` thì file `public/designs/<id>.css` tồn tại; có khối sáng `:root[data-design="<id>"]`, khối tối
  `…[data-theme="dark"]` và khối mặt đục.
- File thiết kế chỉ định nghĩa lại token đã khai báo trong `tokens.css` (không đặt tên token mới).
- Không có `http://`, `https://`, `@import`; mọi `url()` phông trỏ tới file có thật.
- Tương phản: `--tx`, `--tx-2`, `--tx-3`, `--sakura` trên `--panel-b` đục và `--raise`, cả sáng lẫn tối, mọi thiết kế ≥ 4.5;
  `--lamp-ink` trên `--lamp-core` ≥ 4.5.

**A2. Tải thiết kế** (`loader.test.ts` mới; jsdom không tải CSS nên giả sự kiện `load`/`error` trên thẻ link)
- Mở app với setting `dongthau`: chưa `render` trước khi thẻ link phát `load`; sau đó `data-design="dongthau"`.
- Setting lạ thì dùng `kinh`; setting `coban` thì không có thẻ link.
- Đổi thiết kế: trước `load`, `data-design` vẫn là cũ và thẻ cũ còn; sau `load`, `data-design` mới và chỉ còn một thẻ.
- `error` hoặc quá 1500 ms: thẻ mới bị gỡ, thiết kế cũ giữ nguyên, có toast, setting không đổi.
- Lỗi lúc mở app: vẽ bằng Cơ bản, không chặn màn hình.

**A3. Cài đặt** (`size-dial.test.tsx` hoặc file đang test `SizeDial`)
- Tiêu đề "Cài đặt"; ba nhóm đúng thứ tự; 5 nút có `aria-pressed` đúng thiết kế đang dùng.
- Bấm một thiết kế: gọi loader, lưu `design` có `flush`.
- Thanh lăn: 1–5, hiện tên mức, lưu `wheelSpeed`; ẩn ở điện thoại.
- Mặc định: về Kính hoa, mức 4, đục, không mờ, hình học mặc định; ở điện thoại không đụng hình học.

**A4. Lăn chuột** (`lan-chuot.test.ts` cho hàm thuần, `drum.test.tsx` cho tích hợp)
- Hàm thuần: đủ ngưỡng mỗi mức thì xoay; trong lúc khoá thì bỏ; `deltaMode` 1 và 2 quy đổi đúng; trục ngang trội thì dùng
  `deltaX`; dấu âm lùi một mặt.
- Tích hợp: lăn trên thanh chọn panel đổi mặt; lăn trên mặt bên đổi mặt; lăn trong mặt trước không đổi; đang mở card SKU, tấm
  lọc, popover thì không đổi; mặt đầu lăn lùi, mặt cuối lăn tới thì đứng yên; điện thoại không đổi.
- Xoay bằng lăn đặt thời gian xoay của mức; bấm nút và phím ←/→ vẫn 0.6 s.

**A5. Icon**: 7 nút, 7 mục `ChonKhung`, 7 tiêu đề panel có icon đúng tên; icon `aria-hidden`; nhãn chữ và `aria-current`
không đổi; Kính hoa: nút đang chọn và tiêu đề dùng `fill`, nút khác `regular`; Đồng thau: `duotone`.

**A6. Đèn**: `drum.css` không chứa mã màu; Cơ bản (`--lamp-on: 0`) cho nút đang chọn đúng kiểu hiện nay (giữ test cũ).

**A7. Khung panel và chuyển động**
- Cả 7 panel dùng `<Panel>`; hoạ tiết đúng loại theo thiết kế; khung kim loại và đinh tán chỉ ở Steampunk.
- Lớp chuyển động chỉ trong mặt trước, đổi mặt thì đi theo; Cơ bản không có; điện thoại không có.
- CSS: không có `opacity` trên `.panel`, không có `backdrop-filter` (guard cũ vẫn xanh); có luật
  `prefers-reduced-motion` tắt các animation mới.

**A8. Card hãng → Tồn kho** (mở rộng `app.test.tsx`)
- Bấm card Tengen: trống quay sang Tồn kho, API `stock` nhận `filters.brand = 'Tengen'`, ô lọc Hãng hiện Tengen.
- Đang có chữ lọc và bộ lọc khác: bấm card hãng thay sạch.
- Tiêu đề: ô số bằng `total` đã lọc; dòng phụ "Tengen: <total> mã có ô tồn"; bỏ lọc thì về như cũ.
- "Chưa phân loại" không phải nút, không bấm được.
- Biểu đồ Trạng thái vẫn mở Tồn kho đúng như trước (test cũ xanh).

**A9. Toàn bộ**: `npx tsc -b` sạch; `npm test` xanh, không thêm cảnh báo `act(...)` mới.

### B. Test tự động Rust (`cargo test`)

- `test_asset_nen_nam_trong_git_va_khong_phinh`: thêm `steampunk.webp`; `Steampunk.png` không được git theo dõi.
- `test_ma_nguon_khong_goi_ra_ngoai`: quét cả `frontend/public/designs/*.css`.
- Guard phông: phông Playfair được khai báo trong file thiết kế và tồn tại; có `OFL.txt`.
- Guard mới: mỗi file thiết kế kẹp mọi luật dưới `:root[data-design="<id>"]`.
- Các guard đổi chữ theo popover mới ("Cài đặt") và theo `<Panel>`.
- Toàn bộ `cargo test` xanh.

### C. Chạy thử tự động trên Chrome headless (server tạm với dữ liệu mẫu, cổng riêng)

1. Với từng thiết kế × sáng/tối (10 lần): chụp màn hình 1440×900 ở Tổng quan; đọc kiểu tính toán: nền `.panel`, màu chữ
   tiêu đề, phông tiêu đề (Playfair ở Steampunk), ảnh nền (`sakura.webp`/`steampunk.webp`), có hoặc không có hoạ tiết, khung,
   lớp chuyển động. Không lỗi console.
2. Đổi thiết kế liên tục 10 lần: không có khung hình nào mang `data-design` lẫn màu của thiết kế khác (chụp theo khung hình).
3. Mở app lại với từng thiết kế đã lưu: khung hình đầu tiên đã đúng thiết kế.
4. Lăn: phát sự kiện `wheel` trên thanh chọn panel ở mỗi mức, đo số mặt đổi và thời gian xoay; lăn trong danh sách Tồn kho
   thì danh sách cuộn, trống đứng yên.
5. Card hãng: bấm từng card hãng, kiểm số dòng và ô số tiêu đề.
6. Điện thoại 360×780: không tràn ngang; Cài đặt có Thiết kế, không có thanh lăn; không có lớp chuyển động.
7. Giảm chuyển động (giả lập `prefers-reduced-motion`): không còn animation nào chạy (đọc `getAnimations()`).

### D. Chủ dự án thử tay trên máy (sau `.\build.bat` nếu có đổi Rust, nếu không chỉ cần mở lại app)

Ma trận: 5 thiết kế × nền sáng/tối × {cửa sổ rộng ≥ 1400, khoảng 1280, khoảng 1180, bung full}, cộng điện thoại.

| Mục | Cần thấy |
|---|---|
| Màu và chữ | Panel, card, bảng đọc rõ; không chỗ nào còn màu tím của Cơ bản lạc vào thiết kế khác (card SKU, tấm lọc, toast, ô nhập) |
| Hoạ tiết | Đúng loại, không che chữ; ở Trong suốt 0% thì biến mất cùng panel |
| Chuyển động | Chỉ panel giữa; Kính hoa cánh hoa trôi đều; Hoàng hôn và Ánh trăng vệt sáng chạy; Đồng thau bánh răng quay, ăn khớp chiều |
| Đèn | Nút đang chọn sáng như đèn ngủ, chữ rõ; rê chuột nút khác sáng nhẹ; Kính hoa và Đồng thau "thở" chậm |
| Icon | Đủ 7, đúng kiểu từng thiết kế, cả trên điện thoại |
| Lăn chuột | Chuột thường và touchpad, mức 1 tới 5: đúng cảm giác nhanh chậm; lăn trong danh sách vẫn cuộn |
| Card hãng | Từng hãng mở đúng Tồn kho đã lọc; "Chưa phân loại" không bấm được |
| Lưu setting | Tắt mở app giữ thiết kế và mức lăn; máy khác (qua Tailscale) cũng thấy cùng thiết kế |
| Giảm chuyển động | Bật "Show animations: Off" của Windows: không còn gì chuyển động |
| Máy chạy | Để yên 1 phút ở mỗi thiết kế: không giật khi xoay, quạt không rú, CPU của WebView2 không tăng rõ so với Cơ bản |

### E. Tiêu chí đạt

A và B xanh toàn bộ; C chạy hết không lỗi; bảng D không còn ô nào hỏng. Khi đó chủ dự án push `main`.

## Tài liệu

- README: mục "Thiết kế giao diện": danh sách thiết kế, nơi đặt file, cách thêm một thiết kế (file CSS + một dòng danh mục +
  ô màu xem trước + test A1 tự kiểm).
- Ghi chú đầu `tokens.css`: token là giá trị Cơ bản; file thiết kế chỉ định nghĩa lại.

## Quyết định khi duyệt (21/11/2026)

- Duyệt Sakura: Kính hoa, Hoàng hôn; bỏ Giấy và đèn lồng. Duyệt Steampunk: Đồng thau, Ánh trăng. Thêm Cơ bản.
- Giá trị lấy theo mặc định của trang mẫu: chủ dự án chưa gửi bảng "Chép lựa chọn". Nếu gửi, bảng đó thay các con số tương
  ứng ở đây.
- Lăn chuột phải nhanh hơn bản mẫu đầu (nghỉ 650 ms) và chỉnh được: 5 mức, mặc định mức 4.
- Card hãng sang Tồn kho: đúng như trang mẫu.
- Cách 3; làm thẳng trên `main`; kiểm thử cuối chia kỹ.

Quyết định của người viết spec (chủ dự án xem lại khi duyệt):
- Cơ bản = giao diện hiện nay, thêm icon nét mảnh, dùng nền sakura.
- Người dùng mới, và người chưa từng chọn, nhận Kính hoa.
- Popover đổi tên "Cài đặt"; nút Mặc định đưa cả thiết kế và mức lăn về mặc định.
- Điện thoại không có viền chuyển động.
- Phông tiêu đề Steampunk: Playfair Display, đóng gói cục bộ.
- Giá trị `--line-3`, cách lấy `--ink-1…3`, ô màu xem trước và câu chữ dòng phụ Tồn kho như ghi ở trên.

## Để lại cho người làm

- Cách viết cụ thể `Panel`, `KhungTrangTri`, lớp chuyển động, miễn đúng các luật trên.
- Đường SVG chi tiết lấy từ trang mẫu; được làm gọn nếu hình không đổi.
- Tên file test, tên test; cách giả `load`/`error` trong jsdom.
- Thứ tự task trong plan.

## Phụ lục A. Giá trị token từng thiết kế

Lấy nguyên từ trang mẫu, đổi tên token mẫu sang tên của app. "(như Cơ bản)" nghĩa là file thiết kế không định nghĩa lại.

#### `kinh.css`

| Token app | Sáng | Tối |
|---|---|---|
| `--panel-a` | `rgb(255 247 251 / var(--panel-op))` | `rgb(46 21 37 / var(--panel-op))` |
| `--panel-b` | `rgb(250 233 241 / var(--panel-op))` | `rgb(25 12 24 / var(--panel-op))` |
| `--panel-glow` | `linear-gradient(180deg, rgb(255 210 228 / calc(.6 * var(--panel-op))), transparent 96px)` | `linear-gradient(180deg, rgb(255 120 170 / calc(.12 * var(--panel-op))), transparent 96px)` |
| `--panel-sun` | `none` | `none` |
| `--line-2` | `rgba(204, 86, 128, .36)` | `rgba(255, 150, 190, .30)` |
| `--line` | `rgba(196, 74, 118, .18)` | `rgba(255, 150, 190, .14)` |
| `--tx` | `#2a1220` | `#fbeef4` |
| `--tx-2` | `#583848` | `#dcbccb` |
| `--tx-3` | `#7a5767` | `#b693a6` |
| `--sakura` | `#b8265a` | `#ff86ad` |
| `--sakura-dim` | `rgba(184, 38, 90, .10)` | `rgba(255, 134, 173, .15)` |
| `--sakura-btn` | `#a01f4f` | `#ff86ad` |
| `--sakura-ink` | `#ffffff` | `#2a0a17` |
| `--raise` | `#fffafd` | `#341a2c` |
| `--raise-2` | `#fdeef5` | `#40203a` |
| `--veil-1` | `rgba(255, 226, 238, .42)` | `rgba(12, 5, 10, .36)` |
| `--veil-2` | `rgba(255, 226, 238, .72)` | `rgba(12, 5, 10, .64)` |
| `--sheen` | `rgba(255, 255, 255, .7)` | `rgba(255, 170, 205, .07)` |
| `--shadow-rgb` | `120 30 70` | `0 0 0` |
| `--shadow-a` | `.2` | `.6` |
| `--orn` | `rgba(196, 64, 112, .5)` | `rgba(255, 150, 190, .55)` |
| `--orn-2` | `rgba(255, 183, 208, .95)` | `rgba(255, 190, 214, .85)` |
| `--rim-1` | `#ff8fb3` | `#ff7aa8` |
| `--rim-2` | `#ffc9a3` | `#ffc08a` |
| `--rim-3` | `#fff5f9` | `#ffe6f0` |
| `--glass` | `rgba(255, 248, 251, .86)` | `rgba(36, 16, 30, .80)` |
| `--nav-tx` | `#5a3a4a` | `#dcbccb` |
| `--ink-0` | `#e9d3dc` | `#0c060a` |
| `--scrim` | `(như Cơ bản)` | `rgb(14 5 12 / .56)` |

#### `hoanghon.css`

| Token app | Sáng | Tối |
|---|---|---|
| `--panel-a` | `rgb(255 244 236 / var(--panel-op))` | `rgb(50 26 38 / var(--panel-op))` |
| `--panel-b` | `rgb(251 230 238 / var(--panel-op))` | `rgb(22 15 34 / var(--panel-op))` |
| `--panel-glow` | `none` | `none` |
| `--panel-sun` | `radial-gradient(circle at 0% 0%, rgb(255 196 140 / calc(.4 * var(--panel-op))), transparent 58%)` | `radial-gradient(circle at 0% 0%, rgb(255 150 100 / calc(.18 * var(--panel-op))), transparent 60%)` |
| `--line-2` | `rgba(214, 104, 92, .36)` | `rgba(255, 160, 140, .30)` |
| `--line` | `rgba(214, 104, 92, .18)` | `rgba(255, 160, 140, .14)` |
| `--tx` | `#2b1418` | `#fff0ea` |
| `--tx-2` | `#5b393b` | `#dcc0bd` |
| `--tx-3` | `#7a5557` | `#b4999c` |
| `--sakura` | `#b93857` (mẫu `#bf3a5a` chỉ đạt 4.45:1 trên `--panel-b`, sẫm đi 3%) | `#ff8aa0` |
| `--sakura-dim` | `rgba(191, 58, 90, .10)` | `rgba(255, 138, 160, .15)` |
| `--sakura-btn` | `#b0334f` | `#ff8aa0` |
| `--sakura-ink` | `#ffffff` | `#2a0a14` |
| `--raise` | `#fffaf6` | `#2f1c2e` |
| `--raise-2` | `#fdeee8` | `#3a2338` |
| `--veil-1` | `rgba(255, 232, 222, .42)` | `rgba(10, 6, 14, .36)` |
| `--veil-2` | `rgba(255, 232, 222, .72)` | `rgba(10, 6, 14, .64)` |
| `--sheen` | `rgba(255, 255, 255, .6)` | `rgba(255, 190, 160, .05)` |
| `--shadow-rgb` | `130 50 40` | `0 0 0` |
| `--shadow-a` | `.2` | `.6` |
| `--orn` | `rgba(214, 96, 110, .55)` | `rgba(255, 150, 150, .55)` |
| `--orn-2` | `rgba(255, 178, 160, .95)` | `rgba(255, 200, 180, .75)` |
| `--rim-1` | `#ff9a7a` | `#ff9a7a` |
| `--rim-2` | `#ff9cc4` | `#ff7fb0` |
| `--rim-3` | `#ffe2b0` | `#ffd08a` |
| `--glass` | `rgba(255, 247, 242, .86)` | `rgba(34, 18, 32, .80)` |
| `--nav-tx` | `#5b393b` | `#dcc0bd` |
| `--ink-0` | `#f0d9d2` | `#0b0610` |
| `--scrim` | `(như Cơ bản)` | `rgb(12 6 16 / .56)` |

#### `dongthau.css`

| Token app | Sáng | Tối |
|---|---|---|
| `--panel-a` | `rgb(246 240 228 / var(--panel-op))` | `rgb(31 27 23 / var(--panel-op))` |
| `--panel-b` | `rgb(232 222 203 / var(--panel-op))` | `rgb(18 16 14 / var(--panel-op))` |
| `--panel-glow` | `linear-gradient(180deg, rgb(255 232 190 / calc(.35 * var(--panel-op))), transparent 90px)` | `linear-gradient(180deg, rgb(255 190 100 / calc(.08 * var(--panel-op))), transparent 90px)` |
| `--panel-sun` | `none` | `none` |
| `--line-2` | `rgba(122, 84, 30, .5)` | `rgba(214, 164, 72, .45)` |
| `--line` | `rgba(122, 84, 30, .22)` | `rgba(214, 164, 72, .16)` |
| `--tx` | `#221a10` | `#f1e7d4` |
| `--tx-2` | `#4f3f2a` | `#cdbb9c` |
| `--tx-3` | `#6b5840` | `#a8957a` |
| `--sakura` | `#8a5410` | `#e3ad52` |
| `--sakura-dim` | `rgba(138, 84, 16, .12)` | `rgba(227, 173, 82, .15)` |
| `--sakura-btn` | `#7a4a0e` | `#d9a441` |
| `--sakura-ink` | `#fff6e6` | `#1d1406` |
| `--raise` | `#fbf7ee` | `#26221d` |
| `--raise-2` | `#f3ead8` | `#302a23` |
| `--veil-1` | `rgba(30, 24, 16, .3)` | `rgba(8, 6, 4, .38)` |
| `--veil-2` | `rgba(30, 24, 16, .56)` | `rgba(8, 6, 4, .66)` |
| `--sheen` | `rgba(255, 250, 235, .5)` | `rgba(255, 220, 160, .05)` |
| `--shadow-rgb` | `15 10 4` | `0 0 0` |
| `--shadow-a` | `.5` | `.7` |
| `--orn` | `rgba(110, 76, 24, .85)` | `rgba(214, 164, 72, .8)` |
| `--orn-2` | `rgba(214, 170, 90, .95)` | `rgba(150, 110, 45, .9)` |
| `--rim-1` | `#c8902e` | `#d9a441` |
| `--rim-2` | `#ffd98a` | `#ffd98a` |
| `--rim-3` | `#fff6dc` | `#fff1c9` |
| `--glass` | `rgba(246, 240, 228, .9)` | `rgba(26, 23, 20, .84)` |
| `--nav-tx` | `#4f3f2a` | `#cdbb9c` |
| `--ink-0` | `#120f0f` | `#0c0a09` |
| `--scrim` | `(như Cơ bản)` | `rgb(6 5 4 / .3)` |
| `--bezel-1` | `#6b4a14` | `#5a3c0e` |
| `--bezel-2` | `#c9962f` | `#b8862e` |
| `--bezel-3` | `#f6dc8f` | `#f0d085` |
| `--bezel-4` | `#a87a2a` | `#8a6420` |
| `--rivet-1` | `#fff3c4` | `#ffe9a8` |
| `--rivet-2` | `#c9962f` | `#b8862e` |
| `--rivet-3` | `#5a3c0e` | `#3a2608` |

#### `anhtrang.css`

| Token app | Sáng | Tối |
|---|---|---|
| `--panel-a` | `rgb(241 243 246 / var(--panel-op))` | `rgb(24 27 33 / var(--panel-op))` |
| `--panel-b` | `rgb(225 229 236 / var(--panel-op))` | `rgb(14 16 20 / var(--panel-op))` |
| `--panel-glow` | `linear-gradient(180deg, rgb(255 255 255 / calc(.5 * var(--panel-op))), transparent 90px)` | `linear-gradient(180deg, rgb(170 200 240 / calc(.08 * var(--panel-op))), transparent 90px)` |
| `--panel-sun` | `none` | `none` |
| `--line-2` | `rgba(70, 82, 100, .45)` | `rgba(160, 185, 215, .32)` |
| `--line` | `rgba(70, 82, 100, .2)` | `rgba(160, 185, 215, .14)` |
| `--tx` | `#161a22` | `#e9eef5` |
| `--tx-2` | `#3b4352` | `#b9c3d1` |
| `--tx-3` | `#566071` | `#8f9aab` |
| `--sakura` | `#2c5f86` | `#9cc4ec` |
| `--sakura-dim` | `rgba(44, 95, 134, .12)` | `rgba(156, 196, 236, .15)` |
| `--sakura-btn` | `#24506f` | `#9cc4ec` |
| `--sakura-ink` | `#f2f6fa` | `#0d1622` |
| `--raise` | `#f9fafc` | `#1d2129` |
| `--raise-2` | `#edf0f5` | `#252a34` |
| `--veil-1` | `rgba(16, 20, 28, .28)` | `rgba(5, 6, 9, .38)` |
| `--veil-2` | `rgba(16, 20, 28, .54)` | `rgba(5, 6, 9, .66)` |
| `--sheen` | `rgba(255, 255, 255, .55)` | `rgba(200, 220, 255, .05)` |
| `--shadow-rgb` | `8 12 20` | `0 0 0` |
| `--shadow-a` | `.5` | `.7` |
| `--orn` | `rgba(60, 80, 110, .7)` | `rgba(170, 195, 230, .65)` |
| `--orn-2` | `rgba(150, 175, 205, .45)` | `rgba(200, 220, 245, .3)` |
| `--rim-1` | `#9fb7d3` | `#8fb4dc` |
| `--rim-2` | `#e8eef6` | `#e6f0ff` |
| `--rim-3` | `#ffffff` | `#ffffff` |
| `--glass` | `rgba(241, 243, 246, .9)` | `rgba(20, 23, 29, .84)` |
| `--nav-tx` | `#3b4352` | `#b9c3d1` |
| `--ink-0` | `#101114` | `#08090b` |
| `--scrim` | `(như Cơ bản)` | `rgb(5 6 9 / .3)` |
| `--bezel-1` | `#3a4250` | `#2a303a` |
| `--bezel-2` | `#8c98aa` | `#7d8a9c` |
| `--bezel-3` | `#e8eef6` | `#d5dde8` |
| `--bezel-4` | `#66717f` | `#4c5563` |
| `--rivet-1` | `#ffffff` | `#f2f6fb` |
| `--rivet-2` | `#9aa6b8` | `#7d8a9c` |
| `--rivet-3` | `#2c333e` | `#1a1f27` |

#### Thông số đèn, chuyển động, tiêu đề (giống nhau ở nền sáng và tối, trừ `--lamp-boost` lấy theo `tokens.css`)

| id | `--lamp-on` | `--lamp` | `--lamp-core` | `--lamp-ink` | `--lamp-i` | Nhịp thở | `--rim-s` | `--rim-i` | `--title-font` | `--title-size` | `--title-weight` |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `kinh` | `1` | `#ff8fb5` | `#ffe4ee` | `#2a0c1a` | `.75` | có | `14s` | `.8` | `var(--ui)` | `13px` | `600` |
| `hoanghon` | `1` | `#ff8fb5` | `#ffe4ee` | `#2a0c1a` | `.7` | không | `9s` | `.85` | `var(--ui)` | `13px` | `600` |
| `dongthau` | `1` | `#ff9b3d` | `#ffe0ad` | `#2a1404` | `.8` | có | `16s` | `.8` | `'Playfair Display', Georgia, 'Times New Roman', serif` | `15px` | `700` |
| `anhtrang` | `1` | `#a9c8f0` | `#f4f8ff` | `#0e1a2a` | `.75` | không | `12s` | `.8` | `'Playfair Display', Georgia, 'Times New Roman', serif` | `15px` | `700` |
| `coban` | `0` | (như `tokens.css`) | | | | — | — | — | `var(--ui)` | `12.5px` | `500` |

## Phụ lục B. Trang mẫu

`docs/superpowers/specs/2026-11-21-mau-giao-dien.html` là bản đã duyệt (bản 3). Mở bằng trình duyệt cạnh hai ảnh nền
(`bg/sakura.webp`, `bg/steampunk.webp`) thì thấy đúng như chủ dự án đã xem; mở thẳng trong `docs/` thì thiếu ảnh nền nhưng
CSS và JS vẫn đọc được. Bảng "Chỉnh mẫu" và các lựa chọn đèn "Vàng đèn lồng", "Trắng ấm", "Dải màu xoay", "Viền thở" chỉ là
công cụ chọn mẫu, **không** đưa vào app. Trang mẫu dùng phông từ Google Fonts; app thì không (phông nhúng cục bộ).
