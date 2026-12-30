/** Skeleton của từng app: đo từ giao diện thật, chuẩn hoá 20 khối, mặc định theo mẫu duyệt, lưu để app khác
 *  biến dạng tới (spec mục 3, mục 9). */
import type {AppId, BanLuu, CuaSoVfx, Khoi, Mau} from './kieu'
import {SO_KHOI} from './nhip'

export const KHOA_SKELETON = 'pp.chuyenApp.skeleton.'
/** Sáu vai trò khối ngoài: thanh trên, vùng trái, vùng giữa, vùng phải, vùng dưới, khối tiêu đề. */
const SO_VAI_TRO = 6

const dem = (cx: number, cy: number): Khoi => ({x: cx, y: cy, w: 0, h: 0, r: 8, trong: true, o: 0})
/** Tâm khối 2 (vùng giữa); thiếu thì tâm cửa sổ. Khối đệm co về đây khi biến dạng. */
function tam(ds: (Khoi | null | undefined)[]): [number, number] {
  const g = ds[2]
  return g && g.o ? [g.x + g.w / 2, g.y + g.h / 2] : [50, 50]
}

/** Đúng 20 khối: cắt bớt, hoặc đệm khối cỡ 0, độ mờ 0 ở tâm khối 2. */
export function chuanHoa(ds: Khoi[]): Khoi[] {
  const [cx, cy] = tam(ds)
  const ra = ds.slice(0, SO_KHOI).map(k => ({...k}))
  while (ra.length < SO_KHOI) ra.push(dem(cx, cy))
  return ra
}

/** Bo góc px của khối; 999 khi tròn (có data-vfx-tron, hoặc bo ≥ nửa cạnh ngắn). */
function boGoc(e: Element, w: number, h: number): number {
  if (e.hasAttribute('data-vfx-tron')) return 999
  const cs = getComputedStyle(e)
  // Trình duyệt luôn có longhand; jsdom chỉ giữ shorthand nên lấy phần đầu của border-radius.
  const br = cs.borderTopLeftRadius || (cs.borderRadius || '').trim().split(/[\s/]+/)[0] || '0'
  const so = parseFloat(br) || 0
  const px = br.trim().endsWith('%') ? (so >= 50 ? Infinity : so / 100 * Math.min(w, h)) : so
  return px >= Math.min(w, h) / 2 ? 999 : px
}

/** Khối của một phần tử đang thấy trong cửa sổ vw × vh; không thấy thì null. */
function doKhoi(e: Element, vw: number, vh: number, trong: boolean): Khoi | null {
  const r = e.getBoundingClientRect()
  if (!(r.width > 0 && r.height > 0)) return null
  if (r.left >= vw || r.top >= vh || r.left + r.width <= 0 || r.top + r.height <= 0) return null
  return {x: r.left / vw * 100, y: r.top / vh * 100, w: r.width / vw * 100, h: r.height / vh * 100,
    r: boGoc(e, r.width, r.height), trong, o: 1}
}

/** Đo skeleton từ các phần tử đánh dấu `data-vfx-khoi` ("0"–"5", "trong") và `data-vfx-khoi-con="n"`
 *  (khối trong không lấy trong vùng `data-vfx-khoi-bo`). */
export function doSkeleton(goc: ParentNode, vw: number, vh: number): Khoi[] {
  const ngoai: (Khoi | null)[] = []
  for (let vt = 0; vt < SO_VAI_TRO; vt++) {
    const e = goc.querySelector(`[data-vfx-khoi="${vt}"]`)
    ngoai.push(e ? doKhoi(e, vw, vh, false) : null)
  }
  const toiDa = SO_KHOI - SO_VAI_TRO, trong: Khoi[] = []
  for (const e of Array.from(goc.querySelectorAll('[data-vfx-khoi="trong"],[data-vfx-khoi-con]'))) {
    if (trong.length >= toiDa) break
    // Vùng `data-vfx-khoi-bo` (vd các mặt không ở trước của trống) không góp khối trong: khối trong lấy từ phần đang xem.
    if (e.closest('[data-vfx-khoi-bo]')) continue
    if (e.getAttribute('data-vfx-khoi') === 'trong') {
      const k = doKhoi(e, vw, vh, true)
      if (k) trong.push(k)
    }
    const n = parseInt(e.getAttribute('data-vfx-khoi-con') ?? '', 10)
    if (!(n > 0)) continue
    let lay = 0
    for (const c of Array.from(e.children)) {
      if (lay >= n || trong.length >= toiDa) break
      if (c.getAttribute('aria-hidden') === 'true') continue
      const k = doKhoi(c, vw, vh, true)
      if (k) { trong.push(k); lay++ }
    }
  }
  const [cx, cy] = tam(ngoai)
  return chuanHoa([...ngoai.map(k => k ?? {...dem(cx, cy), trong: false}), ...trong])
}

// Skeleton mặc định theo mẫu duyệt (cửa sổ 1280 × 800), dùng khi app đến chưa lưu bản đo nào.
type Dong = [number, number, number, number, number, 0 | 1]
const MAC_DINH: Record<AppId, Dong[]> = {
  planner: [[0, 0, 100, 8, 0, 0], [3, 15, 15, 66, 14, 0], [21, 11, 58, 74, 16, 0], [82, 15, 15, 66, 14, 0], [8, 88, 84, 9, 14, 0],
    [6, 1.8, 28, 4.4, 10, 1], [23.5, 14.5, 20, 4.2, 6, 1], [23.5, 21, 17, 13.5, 10, 1], [41.4, 21, 17, 13.5, 10, 1],
    [59.3, 21, 17.2, 13.5, 10, 1], [23.5, 37.5, 53, 26, 10, 1], [23.5, 67, 53, 4, 6, 1], [23.5, 73, 53, 4, 6, 1], [23.5, 79, 36, 4, 6, 1]],
  flowdeck: [[0, 0, 100, 8, 0, 0], [1, 10, 15, 72, 12, 0], [17, 10, 63, 72, 12, 0], [81, 10, 18, 72, 12, 0], [1, 84, 98, 14, 12, 0],
    [6, 1.8, 22, 4.4, 10, 1], [2.5, 15, 12, 4.6, 7, 1], [2.5, 21, 12, 4.6, 7, 1], [2.5, 27, 12, 4.6, 7, 1],
    [19, 41, 9.5, 9, 8, 1], [31, 41, 10, 9, 8, 1], [43.5, 41, 10, 9, 8, 1], [57, 26, 11.5, 9, 8, 1], [57, 56, 11.5, 9, 8, 1],
    [70.5, 41, 8.5, 9, 8, 1], [82.5, 15, 15, 4.6, 7, 1], [82.5, 22, 15, 10, 8, 1]],
  autozalo: [[0, 0, 100, 8, 0, 0], [2, 10, 30, 20, 16, 0], [34, 10, 32, 48, 16, 0], [68, 10, 30, 25, 16, 0], [2, 60, 96, 38, 16, 0],
    [6, 1.8, 18, 4.4, 10, 1], [2, 32, 30, 26, 16, 0], [68, 37, 30, 21, 16, 0], [43, 15.5, 14, 22.4, 999, 1],
    [4, 66.5, 92, 4, 6, 1], [4, 72.5, 92, 4, 6, 1], [4, 78.5, 92, 4, 6, 1], [4, 84.5, 70, 4, 6, 1],
    [4, 15, 12, 8, 10, 1], [17.5, 15, 12, 8, 10, 1], [70, 15.5, 26, 15, 10, 1]],
}

export function macDinh(app: AppId): Khoi[] {
  return chuanHoa(MAC_DINH[app].map(([x, y, w, h, r, t]) => ({x, y, w, h, r, trong: t === 1, o: 1})))
}

const MAU_TOI: Mau = {nen: '#14161a', khoi: '#262b33', khoiTrong: '#333a44'}
const MAU_SANG: Mau = {nen: '#eceef2', khoi: '#dfe3e8', khoiTrong: '#cbd1d9'}

/** Nền sáng/tối kể cả trước khi app đặt data-theme (lúc script trước khi tải chạy). */
export function nenHienTai(app?: AppId): 'dark' | 'light' {
  const dt = document.documentElement.getAttribute('data-theme')
  if (dt === 'dark' || dt === 'light') return dt
  if (app === 'flowdeck') {
    try { const t = localStorage.getItem('fd_theme'); if (t === 'dark' || t === 'light') return t } catch { /* bỏ qua */ }
    return 'dark' // DEFAULT_THEME của FlowDeck
  }
  const s = (window as CuaSoVfx).__ppSettings?.['ui.theme']
  if (s === 'dark' || s === 'light') return s
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/** Màu mặc định theo nền đã chọn. Trước khi app chạy chỉ dùng được màu này: data-theme chưa đặt nên biến CSS còn là bản
 *  nền sáng, đọc nó thì nền đen mở ra bằng một màn sáng. */
export const mauTheoNen = (app?: AppId): Mau => nenHienTai(app) === 'dark' ? MAU_TOI : MAU_SANG

/** Màu đọc từ biến CSS của app; biến nào thiếu thì lấy màu mặc định theo nền. */
export function docMau(el: Element, app?: AppId): Mau {
  const cs = getComputedStyle(el), m = mauTheoNen(app)
  const v = (ten: string) => cs.getPropertyValue(ten).trim()
  return {nen: v('--vfx-nen') || m.nen, khoi: v('--vfx-khoi') || m.khoi, khoiTrong: v('--vfx-khoi-trong') || m.khoiTrong}
}

export function luuSkeleton(app: AppId, b: BanLuu): void {
  try { localStorage.setItem(KHOA_SKELETON + app, JSON.stringify(b)) } catch { /* đầy hoặc bị chặn: dùng mặc định */ }
}

export function docSkeleton(app: AppId): BanLuu | null {
  try {
    const tho = localStorage.getItem(KHOA_SKELETON + app)
    if (!tho) return null
    const b = JSON.parse(tho) as Partial<BanLuu>
    const m = b.mau
    if (!Array.isArray(b.khoi) || !m || typeof m.nen !== 'string' || typeof m.khoi !== 'string' || typeof m.khoiTrong !== 'string') return null
    return {khoi: chuanHoa(b.khoi), mau: m}
  } catch { return null }
}
