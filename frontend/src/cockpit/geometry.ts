/** Số học của trống xoay. Không React, không DOM — chỉ hàm thuần.
 *
 *  NGUỒN SỰ THẬT DUY NHẤT về hình học. `SizeDial` gọi nó lúc chạy,
 *  `hinh-hoc.test.ts` gọi nó lúc kiểm thử. Hai đường đi không thể lệch nhau.
 *
 *  ## Bốn biến, ba bất đẳng thức
 *
 *  Người dùng chỉnh được cả bốn: W (rộng), H (cao), P (khoảng cách giữa các
 *  panel), ANG (góc giữa hai mặt kề nhau). Ba bất đẳng thức phải luôn đúng:
 *
 *      chiếm  = 2·atan(W / 2P)  <  ANG      panel không đè nhau
 *      khe    >= 20px                        còn nhìn thấy vạch phân cách
 *      méo    = P / (P·cosθ − (W/2)·sinθ) < 1,45   chữ không nhoè
 *
 *  Cách giữ ba bất đẳng thức KHÔNG phải là cho kéo rồi cảnh báo. Mỗi thanh
 *  trượt lấy min/max từ ba giá trị còn lại, nên nó không kéo tới chỗ hỏng
 *  được. Người dùng không cần hiểu lượng giác; khoảng kéo tự nói.
 *
 *  ## Vì sao mặc định giữ P = W × RATIO
 *
 *  Mặt trước luôn vẽ 1:1 vì `translateZ(P) · rotateY(0) · translateZ(-P)` —
 *  hai bước dịch triệt tiêu. P không quyết định panel trước to hay nhỏ, nó
 *  chỉ quyết định hai mặt bên dạt ra bao xa.
 *
 *  Nên khi P bám theo W với tỉ lệ cố định, cả ba đại lượng trên thành BẤT
 *  BIẾN: chiếm luôn 22,94°, méo luôn 1,270×, khe hở nở ra theo W. Đó là
 *  đường đi không có trần, và là chỗ nút **Mặc định** đưa người dùng về.
 */

/** P mặc định = W × RATIO. Lấy từ cấu hình gốc 1700/690 của tokens.css. */
export const RATIO = 2.4638
export const ANG_DEFAULT = 28

/** Dưới ngưỡng này panel hẹp tới mức danh sách kết quả không đọc được nữa. */
export const W_MIN = 420
export const H_MIN = 300

/** Chừa hai bên panel trước để nó không dán vào mép cửa sổ. */
export const W_PAD = 48

/** Header một hàng (14 + 40 + 10 = 64px) cộng thanh điều hướng đáy
 *  (12 + 30 + 16 = 58px).
 *
 *  Hàng lọc từng nằm trong header và ăn 39px nữa; giờ nó là hàng đầu của
 *  panel Kết quả và panel Tồn kho, nên chỗ đó trả về cho trống xoay.
 *
 *  Con số này chép cứng từ CSS. `H_CHROME khớp shell.css và drum.css` trong
 *  hinh-hoc.test.ts đọc thẳng hai file đó và cộng lại — cùng kiểu với bài
 *  `RATIO khớp tokens.css`, và cùng lý do: sửa padding trong CSS mà quên con
 *  số ở đây thì panel cao quá chỗ có thật, không có gì báo. */
export const H_CHROME = 122

/** Trần của P là thực dụng, không phải hình học: P càng lớn càng an toàn về
 *  mặt toán, nhưng quá 5×W thì hai panel bên dạt hẳn khỏi màn hình và thanh
 *  trượt không còn làm gì nhìn thấy được. */
export const P_MAX_MUL = 5

const GAP_MIN = 20
const WARP_MAX = 1.45

export interface Geo { W: number; H: number; P: number; ANG: number }

const rad = (d: number) => (d * Math.PI) / 180

/** Góc nhìn mà một panel chiếm, tính bằng độ. */
export function occupied(W: number, P: number): number {
  return (2 * Math.atan(W / 2 / P) * 180) / Math.PI
}

/** Toạ độ màn hình của điểm cách tâm panel `u` px, panel đặt ở góc `ang`. */
function screenX(u: number, ang: number, P: number): number {
  const t = rad(ang)
  const x = u * Math.cos(t) - P * Math.sin(t)
  const depth = P * Math.cos(t) + u * Math.sin(t)
  return (x * P) / depth
}

/** Khe hở giữa mép panel trước và mép trong của panel kề nó. */
export function gapPx(W: number, P: number, ANG: number): number {
  return Math.abs(screenX(W / 2, ANG, P)) - W / 2
}

/** Hệ số phóng của cạnh NGOÀI panel bên. Càng lớn chữ càng nhoè. */
export function warp(W: number, P: number, ANG: number): number {
  const t = rad(ANG)
  const den = P * Math.cos(t) - (W / 2) * Math.sin(t)
  // Mẫu <= 0 nghĩa là cạnh ngoài đã đi qua mắt — cấu hình vô nghĩa.
  return den > 0 ? P / den : Infinity
}

export function isValid(W: number, P: number, ANG: number): boolean {
  if (!Number.isFinite(W) || !Number.isFinite(P) || !Number.isFinite(ANG)) return false
  if (W < W_MIN || P <= 0 || ANG <= 0) return false
  return occupied(W, P) < ANG
    && gapPx(W, P, ANG) >= GAP_MIN
    && warp(W, P, ANG) < WARP_MAX
}

/** Chia đôi để tìm điểm chuyển giữa `bad` và `good`, rồi làm tròn về phía
 *  TRONG vùng hợp lệ theo lượng tử `q`.
 *
 *  Làm tròn ra ngoài sẽ sinh một biên mà chính nó không hợp lệ — thanh trượt
 *  kéo hết cỡ là rơi vào cấu hình hỏng. Vòng lặp cuối là lưới an toàn cho
 *  trường hợp làm tròn vẫn vượt biên do sai số. */
function refine(bad: number, good: number, q: number,
                ok: (v: number) => boolean): number {
  for (let i = 0; i < 40; i++) {
    const mid = (bad + good) / 2
    if (ok(mid)) good = mid; else bad = mid
  }
  // `good > bad` nghĩa là đang nắn BIÊN DƯỚI: vùng hợp lệ nằm phía trên, nên
  // làm tròn LÊN. Biên trên thì ngược lại. Lộn hướng ở đây sinh ra một biên
  // nằm ngay ngoài vùng hợp lệ, và thanh trượt kéo hết cỡ là hỏng.
  const lower = good > bad
  let v = (lower ? Math.ceil : Math.floor)(good / q) * q
  for (let i = 0; i < 4 && !ok(v); i++) v += lower ? q : -q
  return Math.round(v * 1e6) / 1e6
}

/** Biên của tập giá trị hợp lệ.
 *
 *  Hai bước: quét thô theo lưới để tìm vùng hợp lệ, rồi chia đôi để nắn hai
 *  biên về giá trị thật.
 *
 *  Bước nắn không phải trang trí. Thiếu nó, biên bị làm tròn theo lưới quét,
 *  và một giá trị hợp lệ nằm giữa hai mắt lưới sẽ bị đẩy đi khi người dùng
 *  kéo một thanh trượt khác — đúng lỗi đã xảy ra: `P=1872` hợp lệ ở `ANG=36`
 *  nhưng lưới bước 10 báo biên là 1880, nên chạm vào Góc là Khoảng cách nhảy.
 *
 *  Quét thay vì giải công thức đóng vì bài toán là GIAO của ba bất đẳng thức,
 *  trong đó `gap` không có nghiệm dạng đóng gọn.
 *
 *  Trả `null` khi không có giá trị nào hợp lệ; hàm gọi tự quyết định làm gì. */
function scan(lo: number, hi: number, step: number, q: number,
              ok: (v: number) => boolean): [number, number] | null {
  let first: number | null = null
  let last: number | null = null
  for (let v = lo; v <= hi + 1e-9; v += step) {
    const r = Math.round(v * 1e6) / 1e6
    if (ok(r)) { if (first === null) first = r; last = r }
  }
  if (first === null || last === null) return null

  return [
    first > lo ? refine(first - step, first, q, ok) : first,
    last < hi ? refine(last + step, last, q, ok) : last,
  ]
}

/** Khoảng góc hợp lệ. Cận dưới do 'panel đè nhau', cận trên do 'chữ nhoè'. */
export function angRange(W: number, P: number): [number, number] {
  return scan(10, 60, 0.5, 0.1, (a) => isValid(W, P, a)) ?? [ANG_DEFAULT, ANG_DEFAULT]
}

/** Khoảng cách hợp lệ. Cận dưới do hình học, cận trên là trần thực dụng. */
export function pRange(W: number, ANG: number): [number, number] {
  const hi = Math.round(W * P_MAX_MUL)
  const found = scan(Math.max(200, W), hi, 10, 1, (p) => isValid(W, p, ANG))
  return found ? [found[0], hi] : [Math.round(W * RATIO), hi]
}

/** Bề rộng hợp lệ. Trần là chỗ khung nhìn còn lại HOẶC chỗ hình học cho phép,
 *  cái nào nhỏ hơn.
 *
 *  Hai panel bên tràn ra ngoài màn hình là chủ ý — đó là hình dạng của một
 *  trống xoay có mặt trước lớn. Chỉ mặt trước mới cần vừa. */
export function wRange(P: number, ANG: number, viewportW: number): [number, number] {
  const room = Math.max(W_MIN, Math.round(viewportW - W_PAD))
  // Trần khung nhìn phải nằm TRONG vị từ, không chỉ là cận của vòng quét.
  // Bước nắn biên chia đôi ra ngoài cận quét, và ở đó `isValid` vẫn đúng về
  // hình học — nó sẽ trả về một W rộng hơn chỗ màn hình có.
  const found = scan(W_MIN, room, 10, 1, (w) => w <= room && isValid(w, P, ANG))
  return found ?? [W_MIN, W_MIN]
}

export function hRange(viewportH: number): [number, number] {
  return [H_MIN, Math.max(H_MIN, Math.round(viewportH - H_CHROME))]
}

export function defaults(W: number): { P: number; ANG: number } {
  return { P: Math.round(W * RATIO), ANG: ANG_DEFAULT }
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(Math.round(v), hi))

/** Áp một cấu hình đã lưu vào khung nhìn hiện tại.
 *
 *  THỨ TỰ QUAN TRỌNG. W phải chốt trước vì khoảng hợp lệ của P và ANG đều
 *  phụ thuộc vào nó. Chốt ngược lại thì P được kẹp theo một W chưa chắc chắn
 *  rồi W đổi, và cặp giá trị cuối cùng có thể rơi ra ngoài vùng hợp lệ.
 *
 *  Đây là lưới an toàn cuối: setting đã lưu có thể chứa bất cứ thứ gì — người
 *  dùng sửa tay, dữ liệu phiên bản cũ, JSON hỏng. Hàm này luôn phải trả về
 *  một cấu hình mà `isValid` chấp nhận. */
export function fit(g: Partial<Geo>, viewportW: number, viewportH: number): Geo {
  const num = (v: unknown, fb: number) =>
    typeof v === 'number' && Number.isFinite(v) ? v : fb

  const [hLo, hHi] = hRange(viewportH)
  const H = clamp(num(g.H, 540), hLo, hHi)

  // W kẹp theo khung nhìn trước, chưa xét hình học — hình học được xử lý ở
  // hai bước sau bằng cách kéo P và ANG về vùng hợp lệ của chính W này.
  const room = Math.max(W_MIN, Math.round(viewportW - W_PAD))
  const W = clamp(num(g.W, 760), W_MIN, room)

  const wantP = num(g.P, defaults(W).P)
  const wantAng = num(g.ANG, ANG_DEFAULT)

  // Bộ ba đã hợp lệ thì TRẢ NGUYÊN, không kẹp lại.
  //
  // Đây là điều giữ lời hứa "bốn thanh trượt hoạt động riêng lẻ". Kẹp vô điều
  // kiện sẽ đẩy một giá trị đang hợp lệ về mắt lưới gần nhất mỗi lần người
  // dùng chạm vào một thanh khác — kéo Góc là Khoảng cách nhảy theo, dù
  // không có ràng buộc nào bị vi phạm.
  if (isValid(W, wantP, wantAng)) return { W, H, P: wantP, ANG: wantAng }

  const [pLo, pHi] = pRange(W, wantAng)
  const P = clamp(wantP, pLo, pHi)

  const [aLo, aHi] = angRange(W, P)
  const ANG = Math.max(aLo, Math.min(wantAng, aHi))

  return { W, H, P, ANG }
}
