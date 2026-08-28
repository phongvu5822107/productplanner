# Chỉnh hình học trống xoay từ giao diện

Ngày 2026-08-28. Trạng thái: đã duyệt, đang dựng.

**Sửa đổi v2 (cùng ngày).** Bản v1 chỉ có hai thanh trượt `W` và `H`, khoá
`P = W × RATIO`, và cấm chỉnh `ANG`. v2 mở cả bốn biến cho người dùng và
chuyển điều khiển xuống đáy trang. Phần "Phát hiện quyết định thiết kế" bên
dưới vẫn đúng và vẫn là nền của nút **Mặc định**, nhưng nó không còn là ràng
buộc cứng lúc chạy. Xem mục **Sửa đổi v2** ở cuối tài liệu.

---

## Vấn đề

Kích thước trống xoay bị chốt cứng trong `frontend/src/styles/tokens.css`.
Muốn panel to hơn một chút, người dùng phải sửa CSS, cài Node, chạy
`npm run build`. Với một tool mà README nói rõ **"không cần cài Node"** thì
đây là một cánh cửa đóng.

Tệ hơn: sửa `--W` mà quên `--P` làm panel đè lên nhau. Lỗi này đã xảy ra một
lần trong lúc dựng dự án — thiếu 2,1 độ, hai panel chồng 40px — và UI vẫn
render bình thường, vẫn bấm được, vẫn 60fps. Không có gì cảnh báo.

---

## Phát hiện quyết định thiết kế

Ba ràng buộc hình học trong `hinh-hoc.test.ts` sinh ra một trần cứng: với
`P = 1700px` và `ANG = 28deg`, bề rộng `W` không được vượt **828px**.

Nhưng trần đó chỉ tồn tại khi `P` đứng yên.

Mặt trước của trống luôn vẽ ở tỉ lệ 1:1 vì phép biến đổi là
`translateZ(P) · rotateY(0) · translateZ(-P)` — hai bước dịch triệt tiêu nhau,
panel rơi đúng mặt phẳng màn hình bất kể `P` bằng bao nhiêu. `P` không quyết
định panel trước to hay nhỏ. Nó chỉ quyết định hai mặt bên xoè ra bao nhiêu.

Nên khi `P` bám theo `W` với một tỉ lệ cố định, cả ba đại lượng bị ràng buộc
trở thành **bất biến**:

| `W` | `P` dẫn xuất | Góc chiếm | Khe hở | Méo cạnh ngoài |
|---:|---:|---:|---:|---:|
| 690 | 1700 | 22,94° | 159px | 1,270× |
| 760 | 1872 | 22,94° | 176px | 1,270× |
| 1000 | 2464 | 22,94° | 231px | 1,270× |
| 1500 | 3696 | 22,94° | 347px | 1,270× |

Ngưỡng cần vượt lần lượt là `< 28°`, `>= 20px`, `< 1,45×`. Cả ba giữ nguyên ở
mọi `W`; khe hở còn nở ra.

**Hệ quả:** `--P` không còn là biến tự do. Nó là hàm dẫn xuất của `--W`. Trần
828px biến mất, và trần thật chuyển thành một thứ khác hẳn — panel trước phải
nằm lọt trong khung nhìn.

Tỉ lệ lấy từ cấu hình mặc định hiện tại:

```
RATIO = 1700 / 690 = 2,4638
```

Hai breakpoint còn lại cho 1550/630 = 2,4603 và 1350/540 = 2,5000. Lấy giá trị
của bản mặc định làm chuẩn; sai lệch dưới 1,5% không nhìn thấy được.

---

## Thiết kế

### Ba đơn vị

**`cockpit/geometry.ts`** — số học thuần, không phụ thuộc React hay DOM.
Đây là nguồn sự thật duy nhất; cả runtime lẫn test đều gọi vào đây.

```ts
export const RATIO = 2.4638
export const W_MIN = 420
export const H_MIN = 300
export const W_PAD = 48       // chừa hai bên panel trước
export const H_CHROME = 150   // header ~100px + thanh đáy ~58px

export function derivedP(W: number): number
export function maxW(viewportW: number): number
export function maxH(viewportH: number): number
export function clampW(W: number, viewportW: number): number
export function clampH(H: number, viewportH: number): number
```

**`cockpit/SizeDial.tsx` + `sizedial.css`** — điều khiển. Nút tròn nổi ở góc
phải dưới; bấm bung một popover nhỏ:

```
Kích thước khung
Rộng   ├────●──────┤   760 px
Cao    ├──●────────┤   540 px
                       Mặc định
```

Hai `<input type="range">`, số px cập nhật ngay bên phải mỗi thanh. Nút
**Mặc định** xoá override và trả quyền lại cho media query.

**`cockpit/Drum.tsx`** — chỉ thêm một dòng render `<SizeDial />` và cờ
`is-sizing`. Hình học của Drum không đổi.

### Ghi giá trị

```ts
const el = document.documentElement.style
el.setProperty('--W', `${W}px`)
el.setProperty('--P', `${derivedP(W)}px`)
el.setProperty('--H', `${H}px`)
```

Inline style trên `<html>` thắng mọi khai báo trong stylesheet, kể cả trong
media query. Nên khi người dùng chạm slider lần đầu, ba breakpoint hiện có tự
động ngừng có hiệu lực. Đó là hành vi mong muốn: người đã tự chọn kích thước
thì không muốn bị viết đè.

Người chưa bao giờ chạm slider không có inline style nào, và `tokens.css` chạy
y như trước. Tính năng này không đổi hành vi mặc định của ai.

### Lưu và khôi phục

Khoá `pp.drum` trong `localStorage`, qua `services/storage.ts` sẵn có (đã bọc
try/catch cho trình duyệt chặn site data):

```json
{ "W": 760, "H": 560 }
```

Ghi sau khi kéo dừng 250ms, không ghi từng pixel. Kéo một lượt sinh một lần
ghi, không phải hai trăm lần.

**Lúc mở app và mỗi lần cửa sổ đổi kích thước:** đọc giá trị đã lưu, clamp
theo khung nhìn hiện tại, rồi áp. **Không ghi đè giá trị đã lưu bằng giá trị
đã clamp.** Đây là điểm dễ làm sai và hậu quả khó chịu: cắm laptop vào màn
ngoài rồi rút ra, nếu ghi đè thì kích thước cũ mất vĩnh viễn. Giữ nguyên bản
lưu thì cắm lại là nó tự trở về.

### Chống giật khi kéo

`.face` có `transition: transform .6s var(--ease)`. Trong lúc kéo slider,
transition đó làm panel bò theo chuột chậm nửa giây.

Thêm class `is-sizing` lên `.drum__rig` khi `pointerdown` trên slider, gỡ khi
`pointerup`:

```css
.drum__rig.is-sizing .face { transition: none; }
```

Chỉ tắt trong lúc kéo. Xoay trống vẫn giữ nguyên chuyển động 0,6s.

### Khả năng tiếp cận

- Mỗi slider có `<label>` gắn với `id`, đọc được bằng trình đọc màn hình.
- Số px nằm trong `aria-live="polite"` để người dùng bàn phím nghe được giá trị
  khi chỉnh bằng phím mũi tên.
- Nút bung popover có `aria-expanded` và `aria-label`.
- `Esc` đóng popover; bấm ra ngoài cũng đóng.
- Popover không bẫy focus — nó là tiện ích phụ, không phải hộp thoại.

### Reduce motion

Popover mở không có hiệu ứng khi bật `prefers-reduced-motion`, theo đúng quy
ước sẵn có của dự án. Việc chỉnh kích thước bản thân nó không phải chuyển động
trang trí nên vẫn hoạt động bình thường.

---

## Điều KHÔNG làm

**Không cho chỉnh `--ANG`.** Góc 28° là thứ giữ cảm giác cockpit. Mở nó ra là
mở một biến không có ràng buộc nào chặn — người dùng kéo xuống 15° thì panel đè
nhau, kéo lên 50° thì hai mặt bên biến mất khỏi khung hình. Lợi ích không đáng.

**Không xoá ba media query hiện có.** Chúng vẫn là mặc định hợp lý cho người
chưa chạm slider, và là chỗ dựa khi bấm **Mặc định**.

**Không đụng backend.** Kích thước là lựa chọn của từng máy, từng trình duyệt.
Đưa vào bảng `settings` trong SQLite là biến một tuỳ chọn hiển thị thành dữ
liệu dùng chung — sai tầng.

**Không làm drag handle kéo chéo ở góc.** Góc phải dưới của khung hình là chỗ
panel Kết quả cuộn. Một vùng kéo đè lên đó sẽ cướp thao tác cuộn.

---

## Kiểm thử

Bổ sung vào `frontend/src/test/hinh-hoc.test.ts`:

| Bài | Nội dung |
|---|---|
| Bất biến hình học | Với `W` = 420 · 690 · 1000 · 1500 và `P = derivedP(W)`, cả ba bất đẳng thức đều đạt |
| `RATIO` khớp `tokens.css` | `--P / --W` của bản mặc định lệch `RATIO` dưới 1% — chống trôi khi ai đó sửa tay một trong hai |
| Clamp chạm biên trên | `clampW(9999, 1920)` trả đúng `maxW(1920)` |
| Clamp chạm biên dưới | `clampW(50, 1920)` trả `W_MIN` |
| Clamp chiều cao | `clampH(9999, 900)` trả `900 - H_CHROME` |
| Khung nhìn nhỏ | `maxH(400)` không trả số âm |

Bài thứ hai là bài quan trọng nhất. Nó là thứ giữ cho test và runtime không
lệch nhau: nếu ai đó sửa `--W` trong `tokens.css` mà quên `--P`, bài này đổ
ngay, đúng loại lỗi mà bộ test hình học sinh ra để bắt.

Ba bộ test hiện có phải tiếp tục xanh: 155 test Python, 50 test Vitest, và
`npm run build` phải chạy lọt `tsc -b`.

---

## Phạm vi thay đổi

| File | Việc |
|---|---|
| `frontend/src/cockpit/geometry.ts` | **mới** |
| `frontend/src/cockpit/SizeDial.tsx` | **mới** |
| `frontend/src/cockpit/sizedial.css` | **mới** |
| `frontend/src/cockpit/Drum.tsx` | render `<SizeDial />`, nhận cờ `is-sizing` |
| `frontend/src/cockpit/drum.css` | một quy tắc `.is-sizing .face` |
| `frontend/src/test/hinh-hoc.test.ts` | sáu bài mới |
| `frontend/src/styles/tokens.css` | một dòng chú thích trỏ sang `geometry.ts` |
| `README.md` | một mục ngắn ở phần Phím tắt |

Không đụng `app/`, không đụng schema, không đụng `web-spatial/` và
`web-legacy/`. Đường lùi giữ nguyên.

---
---

# Sửa đổi v2

Hai yêu cầu mới:

1. Đưa nút chỉnh xuống dưới cùng trang.
2. Cho chỉnh **góc** giữa các mặt và **khoảng cách** giữa các panel.

Yêu cầu thứ hai lật hai quyết định của v1. Tài liệu này giữ lại phần bị lật
thay vì xoá, vì lý do dẫn tới chúng vẫn còn giá trị — chúng chỉ không còn là
ràng buộc cứng nữa.

## "Khoảng cách giữa các panel" là `--P`

Với `W` giữ nguyên, tăng `P` làm hai panel bên dạt ra xa nhau và bớt méo:

| `W` | `P` | Khe hở | Méo cạnh ngoài |
|---:|---:|---:|---:|
| 760 | 1872 | 176px | 1,270× |
| 760 | 3000 | 758px | 1,214× |

Mặt trước không đổi kích thước — nó luôn vẽ 1:1. Nên với người dùng, `P` đúng
là "khoảng cách giữa các panel", dù về mặt kỹ thuật nó là `perspective`.

## Điều v1 đúng, và điều v2 phải xây thêm

v1 khoá `P = W × RATIO`, và chính vì thế trần 828px biến mất: giữ tỉ lệ cố
định thì cả ba bất đẳng thức thành bất biến.

Mở `P` ra là bỏ khoá đó. Ba bất đẳng thức có hiệu lực trở lại, và `ANG` — thứ
v1 từ chối phơi ra vì "không có ràng buộc nào chặn" — giờ bắt buộc phải có cái
chặn.

**Cách chặn: `min`/`max` của mỗi thanh trượt được tính động từ ba giá trị còn
lại.** Không có thông báo lỗi, không có trạng thái sai để phục hồi. Thanh
trượt đơn giản là không kéo tới chỗ hỏng được.

Đây là điểm khác biệt then chốt so với việc "cho kéo rồi cảnh báo". Cảnh báo
đặt gánh nặng lên người dùng để hiểu một bất đẳng thức lượng giác. Thu hẹp
khoảng kéo thì không cần giải thích gì cả.

Khoảng hợp lệ thật, tính từ ba bất đẳng thức:

| Cấu hình | Khoảng còn lại |
|---|---|
| `W=760, P=1872` | `ANG` ∈ [24°, 36°] |
| `W=760, P=3000` | `ANG` ∈ [15°, 39,5°] |
| `W=1000, P=2464` | `ANG` ∈ [23,5°, 36°] |
| `W=760, ANG=28°` | `P` ≥ 1570 |
| `W=1200, ANG=28°` | `P` ≥ 2450 |

`P` không có trần hình học — càng xa càng an toàn. Trần là thực dụng:
`P ≤ W × 5`. Quá đó hai panel bên dạt hẳn ra ngoài màn hình và thanh trượt
không còn làm gì nhìn thấy được.

## `geometry.ts` v2

Thay ba hàm kẹp một chiều bằng một bộ giải nhỏ.

```ts
export const RATIO = 2.4638          // chỉ còn dùng cho nút Mặc định
export const ANG_DEFAULT = 28
export const P_MAX_MUL = 5

export interface Geo { W: number; H: number; P: number; ANG: number }

export function occupied(W: number, P: number): number
export function gapPx(W: number, P: number, ANG: number): number
export function warp(W: number, P: number, ANG: number): number
export function isValid(W: number, P: number, ANG: number): boolean

export function angRange(W: number, P: number): [number, number]
export function pRange(W: number, ANG: number): [number, number]
export function wRange(P: number, ANG: number, viewportW: number): [number, number]
export function hRange(viewportH: number): [number, number]

export function fit(g: Geo, vw: number, vh: number): Geo
export function defaults(W: number): Pick<Geo, 'P' | 'ANG'>
```

Ba hàm `*Range` quét theo bước nhỏ rồi lấy biên của tập hợp lệ. Quét thay vì
giải bằng công thức đóng vì bài toán là giao của ba bất đẳng thức, trong đó
`gap` không có nghiệm dạng đóng gọn. Miền quét nhỏ (`ANG` 10–60° bước 0,5°;
`P` vài trăm bước), chạy trong micro giây, và code đọc được — quan trọng hơn
tốc độ ở quy mô này.

`fit()` là hàm áp giá trị đã lưu vào khung nhìn hiện tại: kẹp `H` theo chiều
cao, kẹp `W` theo chiều rộng, rồi kẹp `P` và `ANG` vào khoảng hợp lệ tương
ứng. **Thứ tự quan trọng** — `W` phải chốt trước vì hai khoảng kia phụ thuộc
vào nó.

## Vị trí điều khiển

Chuyển từ nổi trong khung 3D xuống **hàng dưới cùng trang**, cùng hàng với
thanh điều hướng năm khung, sát mép phải. Popover bung **lên trên**.

Ba lý do:

- Trong `.drum__stage` nó nằm đè lên cảnh 3D, và ở kích thước panel lớn thì
  panel bên phải trườn ra dưới nó.
- Đáy trang là nơi đã có sẵn chức năng điều khiển toàn cục (thanh xoay trống),
  nên nó về đúng nhóm.
- Popover bung lên trên không bị mép dưới cửa sổ cắt.

`.drum__nav` đổi từ `justify-content: center` sang lưới ba cột
`1fr auto 1fr` để thanh điều hướng vẫn nằm chính giữa trang dù có thêm nút
bên phải. Căn giữa bằng flex với một phần tử lệch một bên sẽ đẩy thanh điều
hướng sang trái — lỗi nhỏ nhưng thấy ngay.

## Popover v2

```
Hình học khung
Rộng        ├────●──────┤   760 px
Cao         ├──●────────┤   540 px
Khoảng cách ├───●───────┤  1872 px
Góc         ├────●──────┤    28°
                          Mặc định
```

Mỗi hàng hiện `min`–`max` hiện hành dưới dạng thuộc tính `min`/`max` của
`<input type="range">`, nên bàn phím và chuột đều không vượt được.

## Kiểm thử bổ sung

| Bài | Nội dung |
|---|---|
| Biên của `angRange` hợp lệ | Cả hai đầu khoảng đều thoả ba bất đẳng thức |
| Ngoài `angRange` là sai | `min − 1` và `max + 1` đều vi phạm ít nhất một bất đẳng thức |
| `pRange`, `wRange` tương tự | Biên hợp lệ, ngoài biên sai |
| `fit()` luôn cho cấu hình hợp lệ | Ném vào giá trị rác (`W=9999, P=100, ANG=90`) vẫn ra cấu hình `isValid` |
| Mặc định của `tokens.css` hợp lệ | `isValid(--W, --P, --ANG)` đúng ở cả ba breakpoint |
| `defaults()` khớp `RATIO` | Nút Mặc định trả về đúng tỉ lệ v1 |

Bài "`fit()` luôn cho cấu hình hợp lệ" là lưới an toàn cuối cùng: dù
`localStorage` chứa gì — người dùng sửa tay, phiên bản cũ, dữ liệu hỏng —
trống vẫn không bao giờ render ở trạng thái panel đè nhau.

## Bốn thanh trượt hoạt động riêng lẻ

Đây là lời hứa của giao diện, và nó cần hai thứ để giữ được.

**Thứ nhất, biên phải là biên thật.** Bản đầu quét theo lưới rồi lấy luôn mắt
lưới làm biên. Hệ quả: `P = 1872` hợp lệ ở `ANG = 36`, nhưng lưới bước 10px
báo biên dưới là 1880, nên chạm vào thanh Góc là Khoảng cách nhảy 1872 → 1880
dù không có ràng buộc nào bị vi phạm.

`scan()` giờ chạy hai bước: quét thô tìm vùng hợp lệ, rồi **chia đôi** để nắn
hai biên về giá trị thật, làm tròn về phía trong vùng hợp lệ. Hướng làm tròn
phải theo biên — lên ở biên dưới, xuống ở biên trên. Lộn hướng sinh ra một
biên mà chính nó không hợp lệ, và thanh trượt kéo hết cỡ là hỏng.

Với `wRange`, trần khung nhìn phải nằm **trong vị từ**, không chỉ là cận của
vòng quét: bước nắn chia đôi ra ngoài cận quét, và ở đó `isValid` vẫn đúng về
hình học nên nó trả về một `W` rộng hơn chỗ màn hình có.

**Thứ hai, `fit()` không đụng vào cấu hình đã hợp lệ.** Kẹp vô điều kiện sẽ
đẩy giá trị về mắt lưới gần nhất mỗi lần người dùng chạm một thanh khác. Một
câu `if (isValid(...)) return` ở đầu hàm là đủ.

Kết quả đo được, xuất phát từ `W=760 · H=540 · P=1872 · ANG=28` trên khung
nhìn 1920×1080:

| Kéo | Khoảng của nó | Ba giá trị kia |
|---|---|---|
| Rộng | 420 – 913 | không đổi |
| Cao | 300 – 930 | không đổi |
| Khoảng cách | 1565 – 3800 | không đổi |
| Góc | 23,6° – 36° | không đổi |

Cái đổi là **khoảng kéo của các thanh khác**, không phải giá trị của chúng.
Kéo Rộng lên 913 thì khoảng của Góc co từ 23,6–36° còn 28–34,2°, và giá trị
28° đang dùng vẫn nguyên.

`H` độc lập tuyệt đối — nó không nằm trong bất đẳng thức nào, chỉ bị chặn bởi
chiều cao khung nhìn.

Bài test `kéo một thanh KHÔNG làm đổi giá trị của thanh khác` quét ba điểm
(min, giữa, max) trên từng thanh và kiểm ba giá trị còn lại đứng yên.
