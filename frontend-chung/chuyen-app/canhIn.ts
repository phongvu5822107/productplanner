/** Cảnh in ở trang mới (spec mục 4, 6, 7): chờ app sẵn sàng (khối và khung tròn nhấp nháy), nét icon mới vẽ ra trên
 *  khung tròn, icon bay về góc, skeleton tan thành nội dung thật, số/ngày/mã/thanh chạy. Lo cả việc lưu skeleton. */
import type {AppId, CuaSoVfx, TrangThaiCho} from './kieu'
import {CAP, CHOT_CHAN, CHU_KY_CHO, EASE, IN, MOC_IN, NGUONG_BO, YEN_DOM, cheDoIn, conLai} from './nhip'
import {NARROW} from './dieuKien'
import {docMau, doSkeleton, luuSkeleton} from './skeleton'
import {CO_GIUA, ID_LOP, hienGoc, hopBay, taoLopPhu, type LopPhu} from './lopPhu'
import {veNet} from './icon'
import {KIEU_SO, chayChu} from './chu'
import {chayThanh} from './thanh'
import {khiRootCoNoiDung} from './choRoot'

let app: AppId | null = null
let tt: TrangThaiCho | null = null
let lop: LopPhu | null = null
let daSanSang = false, daBatDau = false
let quanSat: MutationObserver | null = null
let gioYen = 0, gioEp = 0, gioBo = 0, gioChot = 0, gioXong = 0, gioCo = 0
let nhapNhay: Animation[] = [], dangChay: Animation[] = []
let chu: {huy(): void} | null = null
let choRoot: (() => void) | null = null

const root = () => document.getElementById('root')
const hep = () => typeof matchMedia === 'function' && matchMedia(NARROW).matches
const doMo = (e: HTMLElement) => parseFloat(e.style.opacity) || 0

/** Lưu skeleton của app này để app khác biến dạng tới. Không lưu khi đang có hiệu ứng hay cửa sổ hẹp. */
function luu(): void {
  if (!app || lop || hep()) return
  try {
    luuSkeleton(app, {khoi: doSkeleton(document, innerWidth, innerHeight), mau: docMau(document.documentElement, app)})
  } catch { /* đo lỗi: giữ bản cũ */ }
}

/** Gỡ hết dấu vết hiệu ứng; app hiện bình thường. */
function goHet(): void {
  for (const id of [gioYen, gioEp, gioBo, gioChot, gioXong]) clearTimeout(id)
  quanSat?.disconnect()
  quanSat = null
  choRoot?.()
  choRoot = null
  for (const a of [...nhapNhay, ...dangChay]) try { a.cancel() } catch { /* bỏ qua */ }
  nhapNhay = []
  dangChay = []
  try { chu?.huy() } catch { /* bỏ qua */ }
  chu = null
  lop?.go()
  lop = null
  hienGoc()
  const r = root()
  r?.removeAttribute('inert')
  r?.removeAttribute('aria-busy')
}

/** Tới mốc tự gỡ. #root còn rỗng (mạng chậm, app chưa vẽ) thì giữ lớp phủ, khối vẫn nhấp nháy, tới khi app có nội dung:
 *  gỡ ngay chỉ còn trang trắng (spec 30/12, A2). */
function goKhiCoNoiDung(): void {
  choRoot?.()
  // App báo sẵn sàng trước khi lớp phủ kịp gỡ: goHet huỷ luôn lượt chờ DOM yên, đặt lại để vẫn lưu skeleton.
  choRoot = khiRootCoNoiDung(() => { goHet(); if (daSanSang) khiDomYen() })
}

function batDau(): void {
  if (daBatDau || !lop || !tt) return
  daBatDau = true
  clearTimeout(gioYen)
  clearTimeout(gioEp)
  clearTimeout(gioBo)
  quanSat?.disconnect()
  quanSat = null
  const che = cheDoIn(conLai(tt.t0, Date.now()))
  if (che.loai === 'bo') { goHet(); return }
  try { chayCanhIn(che.k) } catch (e) { console.debug('pp-vfx lỗi cảnh in:', e); goHet() }
}

function chayCanhIn(k: number): void {
  const l = lop!, r = root(), vw = innerWidth, vh = innerHeight
  const t = (ms: number) => ms * k
  const doan = (a: readonly [number, number]) => ({delay: t(a[0]), duration: t(a[1] - a[0])})
  for (const a of nhapNhay) a.cancel()
  nhapNhay = []

  const svg = l.icon.querySelector('svg')
  if (svg) dangChay.push(...veNet(svg, 0, t(MOC_IN.veNet[1] - MOC_IN.veNet[0])))
  l.khungTron.animate([{opacity: 1}, {opacity: 0}], {...doan(MOC_IN.khungMo), easing: EASE.net, fill: 'both'})

  const iconGoc = document.querySelector('[data-vfx-icon-goc]')
  const ve = {...doan(MOC_IN.iconVe), easing: EASE.iconVe, fill: 'both' as const}
  if (iconGoc) {
    const h = hopBay(iconGoc.getBoundingClientRect(), vw, vh, CO_GIUA)
    l.datHop(h)
    l.bay.animate([{transform: 'none'}, {transform: h.bienGoc}], ve)
  } else {
    l.bay.animate([{opacity: 1}, {opacity: 0}], ve)
  }

  const {tu, lech, dai} = MOC_IN.khoiTan
  l.khoi.forEach((e, i) => e.animate([{opacity: doMo(e)}, {opacity: 0}],
    {delay: t(tu + lech * i), duration: t(dai), easing: EASE.khoiTan, fill: 'both'}))
  const hien = {...doan(MOC_IN.noiDungHien), easing: EASE.noiDungHien, fill: 'both' as const}
  l.goc.animate([{backgroundColor: l.goc.style.backgroundColor || 'transparent'}, {backgroundColor: 'transparent'}], hien)
  if (r) {
    dangChay.push(r.animate([{opacity: 0, transform: 'scale(.985)'}, {opacity: 1, transform: 'none'}], hien))
    const [c0, c1] = MOC_IN.chu
    chu = chayChu(r, 'vao', performance.now() + t(c0), t(c1 - c0), {kieu: app ? KIEU_SO[app] : 'vi'})
    dangChay.push(...chayThanh(r, t(c0), t(c1 - c0), vw, vh))
  }
  gioXong = window.setTimeout(ketThuc, t(IN))
}

function ketThuc(): void {
  const t0 = tt?.t0 ?? Date.now()
  goHet()
  luu()
  try { performance.mark('pp-vfx-xong') } catch { /* bỏ qua */ }
  console.debug('pp-vfx xong sau', Date.now() - t0, 'ms')
}

/** Gọi một lần trong main.tsx, trước createRoot. */
export function khoiDong(a: AppId): void {
  if (app) return
  app = a
  addEventListener('resize', () => { clearTimeout(gioCo); gioCo = window.setTimeout(luu, 300) })
  const v = (window as CuaSoVfx).__ppVfx
  if (!v || v.app !== a || !document.getElementById(ID_LOP)) { if (v) hienGoc(); return }
  tt = v
  try {
    const l = lop = taoLopPhu(document)
    const r = root()
    r?.setAttribute('inert', '')
    r?.setAttribute('aria-busy', 'true')
    const nhip = {duration: CHU_KY_CHO, iterations: Infinity, easing: 'ease-in-out'}
    nhapNhay = [
      ...l.khoi.map(e => { const o = doMo(e); return e.animate([{opacity: o}, {opacity: o * .62}, {opacity: o}], nhip) }),
      l.khungTron.animate([{opacity: 1}, {opacity: .62}, {opacity: 1}], nhip),
    ]
    const bayGio = Date.now()
    gioBo = window.setTimeout(() => { if (!daBatDau) { daBatDau = true; goKhiCoNoiDung() } }, v.t0 + CAP - NGUONG_BO - bayGio)
    gioChot = window.setTimeout(goKhiCoNoiDung, v.t0 + CHOT_CHAN - bayGio)
  } catch (e) {
    console.debug('pp-vfx lỗi khi chờ:', e)
    goKhiCoNoiDung()
  }
}

/** App đã có dữ liệu đầu và vẽ xong khung chính. Gọi nhiều lần được, chỉ lần đầu có tác dụng. */
export function sanSang(): void {
  if (daSanSang) return
  daSanSang = true
  if (lop && tt && !daBatDau) {
    const R = conLai(tt.t0, Date.now())
    if (R <= IN) {
      batDau()
      if (lop) return // cảnh in đang chạy: lưu skeleton khi xong
    } else {
      gioEp = window.setTimeout(batDau, R - IN)
    }
  }
  khiDomYen()
}

/** DOM của app yên YEN_DOM: chạy cảnh in nếu còn chờ, không thì lưu skeleton. */
function khiDomYen(): void {
  const yen = () => {
    quanSat?.disconnect()
    quanSat = null
    if (lop && !daBatDau) batDau()
    else luu()
  }
  const choYen = () => { clearTimeout(gioYen); gioYen = window.setTimeout(yen, YEN_DOM) }
  const r = root()
  if (r && typeof MutationObserver === 'function') {
    quanSat = new MutationObserver(choYen)
    quanSat.observe(r, {childList: true, subtree: true, characterData: true})
  }
  choYen()
}
