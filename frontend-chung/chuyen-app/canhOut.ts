/** Cảnh out ở trang cũ (spec mục 3, 6): nội dung thu về skeleton, icon bay ra giữa, nét thu về còn khung tròn,
 *  skeleton biến dạng sang app mới; ở OUT ms ghi bản ghi nối rồi chuyển trang. */
import type {AppId, Khoi, Mau} from './kieu'
import {CHOT_CHAN, EASE, MOC_OUT, OUT} from './nhip'
import {duocChay} from './dieuKien'
import {docMau, docSkeleton, doSkeleton, macDinh} from './skeleton'
import {CO_GIUA, hopBay, taoLopPhu, type LopPhu} from './lopPhu'
import {thuNet} from './icon'
import {chayChu} from './chu'
import {ghiNoi} from './noi'

let dangChay = false

const tu0 = (a: readonly [number, number]) => ({delay: a[0], duration: a[1] - a[0]})
const kieuKhoi = (k: Khoi, m: Mau): Keyframe => ({left: `${k.x}%`, top: `${k.y}%`, width: `${k.w}%`, height: `${k.h}%`,
  borderRadius: `${k.r}px`, opacity: k.o, backgroundColor: k.trong ? m.khoiTrong : m.khoi})

/** Chuyển từ app `tu` sang app `den`. Không chạy được hiệu ứng thì gọi `diChuyen(url)` ngay, đồng bộ. */
export function di(tu: AppId, den: AppId, url: string, diChuyen: (url: string) => void): Promise<void> {
  if (!duocChay()) { diChuyen(url); return Promise.resolve() }
  if (dangChay) return Promise.resolve()
  dangChay = true
  const doc = document, html = doc.documentElement, root = doc.getElementById('root')
  const iconGoc = doc.querySelector<HTMLElement>('[data-vfx-icon-goc]')
  let lop: LopPhu | null = null, moRoot: Animation | null = null, chu: {huy(): void} | null = null
  let gioChot = 0
  const quayLai = (e: Event) => { if ((e as PageTransitionEvent).persisted) thoi() }
  /** Gỡ hết dấu vết của cảnh out: lớp phủ, inert, độ mờ của gốc app, chữ mã đang đảo. */
  function thoi() {
    clearTimeout(gioChot)
    removeEventListener('pageshow', quayLai)
    try { chu?.huy() } catch { /* bỏ qua */ }
    try { moRoot?.cancel() } catch { /* bỏ qua */ }
    lop?.go()
    root?.removeAttribute('inert')
    root?.removeAttribute('aria-busy')
    iconGoc?.style.removeProperty('visibility')
    dangChay = false
  }
  return new Promise<void>(xong => {
    try {
      const t0 = Date.now(), vw = innerWidth, vh = innerHeight
      const A = doSkeleton(doc, vw, vh), mauA = docMau(html, tu)
      const luu = docSkeleton(den), B = luu?.khoi ?? macDinh(den), mauB = luu?.mau ?? mauA
      const h = hopBay(iconGoc?.getBoundingClientRect() ?? null, vw, vh, CO_GIUA)
      gioChot = window.setTimeout(thoi, CHOT_CHAN)
      root?.setAttribute('inert', '')
      root?.setAttribute('aria-busy', 'true')
      const l = lop = taoLopPhu(doc)
      l.ve(A, mauA)
      l.goc.style.backgroundColor = 'transparent'
      for (const k of l.khoi) k.style.opacity = '0'
      l.datIcon(tu, 'hien')
      l.datHop(h)
      l.khungTron.style.opacity = '0'
      l.bay.style.transform = h.bienGoc
      // Icon bay nằm đúng chỗ icon góc: ẩn icon góc để không thấy hai icon.
      iconGoc?.style.setProperty('visibility', 'hidden')

      const [nd0, nd1] = MOC_OUT.noiDung
      moRoot = root?.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'scale(.97)'}],
        {duration: nd1 - nd0, easing: EASE.noiDungRa, fill: 'forwards'}) ?? null
      l.goc.animate([{backgroundColor: 'transparent'}, {backgroundColor: mauA.nen}],
        {duration: nd1 - nd0, easing: EASE.noiDungRa, fill: 'forwards'})
      l.khoi.forEach((e, i) => e.animate([{opacity: 0, transform: 'scale(1.03)'}, {opacity: A[i]?.o ?? 0, transform: 'none'}],
        {delay: MOC_OUT.khoiHien.lech * i, duration: MOC_OUT.khoiHien.dai, easing: EASE.khoiHien, fill: 'both'}))
      chu = chayChu(doc, 'ra', performance.now(), MOC_OUT.ma[1] - MOC_OUT.ma[0])

      l.bay.animate([{transform: h.bienGoc}, {transform: 'none'}], {...tu0(MOC_OUT.iconBay), easing: EASE.iconRa, fill: 'both'})
      const svg = l.icon.querySelector('svg')
      if (svg) { const [a, b] = MOC_OUT.thuNet; thuNet(svg, a, b - a) }
      l.khungTron.animate([{opacity: 0}, {opacity: 1}], {...tu0(MOC_OUT.khungTron), easing: EASE.net, fill: 'both'})

      const bd = {...tu0(MOC_OUT.bienDang), easing: EASE.bienDang, fill: 'forwards' as const}
      l.khoi.forEach((e, i) => {
        const a = A[i], b = B[i]
        if (a && b) e.animate([kieuKhoi(a, mauA), kieuKhoi(b, mauB)], bd)
      })
      l.goc.animate([{backgroundColor: mauA.nen}, {backgroundColor: mauB.nen}], bd)
      l.khungTron.animate([{backgroundColor: mauA.khoiTrong}, {backgroundColor: mauB.khoiTrong}], bd)

      window.setTimeout(() => {
        try {
          ghiNoi({tu, den, t0, khoi: B, mau: mauB})
          addEventListener('pageshow', quayLai)
          diChuyen(url)
        } catch (e) {
          console.error('pp-vfx:', e)
          thoi()
        }
        xong()
      }, OUT)
    } catch (e) {
      console.debug('pp-vfx lỗi cảnh out:', e)
      thoi()
      diChuyen(url)
      xong()
    }
  })
}
