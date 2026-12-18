/** Lớp phủ hiệu ứng: nền, 20 khối skeleton, icon bay kèm khung tròn (spec mục 2–4). Style đặt inline vì lớp phủ
 *  phải đúng ngay cả khi CSS của app chưa tải (script trước khi tải). */
import type {AppId, Khoi, Mau} from './kieu'
import {SO_KHOI, TO} from './nhip'
import {ICON_SVG, anNet, hienNet} from './icon'

export const ID_LOP = 'pp-chuyen-app'
/** Icon góc khi chưa đo được (trước khi app tải): icon 27px của Product Planner. */
const ICON_GOC = {left: 12, top: 10, width: 27, height: 27}
/** Cỡ icon ở giữa, chung cho cả ba app (icon góc 27–28px) để trang cũ và trang mới gặp nhau đúng một cỡ. */
export const CO_GIUA = ICON_GOC.width * TO
const ID_AN = 'pp-chuyen-app-an'

export interface LopPhu {
  goc: HTMLElement
  khoi: HTMLElement[]
  bay: HTMLElement
  khungTron: HTMLElement
  icon: HTMLElement
  ve(ds: Khoi[], mau: Mau): void
  datIcon(app: AppId, net: 'hien' | 'an'): void
  datHop(h: {trai: number; tren: number; co: number}): void
  go(): void
}

const tao = (doc: Document, vai: string, css: Partial<CSSStyleDeclaration>) => {
  const e = doc.createElement('div')
  e.setAttribute('data-vfx-lop', vai)
  Object.assign(e.style, css)
  return e
}

export function taoLopPhu(doc: Document = document): LopPhu {
  let goc = doc.getElementById(ID_LOP)
  if (!goc) {
    goc = tao(doc, 'goc', {position: 'fixed', inset: '0', zIndex: '2147483647', pointerEvents: 'none', overflow: 'hidden'})
    goc.id = ID_LOP
    goc.setAttribute('aria-hidden', 'true')
    for (let i = 0; i < SO_KHOI; i++) goc.append(tao(doc, 'khoi', {position: 'absolute', opacity: '0'}))
    const bay = tao(doc, 'bay', {position: 'absolute', transformOrigin: '50% 50%'})
    bay.append(tao(doc, 'khung-tron', {position: 'absolute', inset: '-16%', borderRadius: '50%', opacity: '0'}),
      tao(doc, 'icon', {position: 'absolute', inset: '0'}))
    goc.append(bay)
    ;(doc.body ?? doc.documentElement).append(goc)
  }
  const g = goc
  const q = (vai: string) => g.querySelector<HTMLElement>(`[data-vfx-lop="${vai}"]`)!
  const lop: LopPhu = {
    goc: g,
    khoi: Array.from(g.querySelectorAll<HTMLElement>('[data-vfx-lop="khoi"]')),
    bay: q('bay'), khungTron: q('khung-tron'), icon: q('icon'),
    ve(ds, mau) {
      g.style.backgroundColor = mau.nen
      lop.khungTron.style.backgroundColor = mau.khoiTrong
      lop.khoi.forEach((e, i) => {
        const k = ds[i]
        if (!k) { e.style.opacity = '0'; return }
        Object.assign(e.style, {left: `${k.x}%`, top: `${k.y}%`, width: `${k.w}%`, height: `${k.h}%`,
          borderRadius: `${k.r}px`, opacity: String(k.o), backgroundColor: k.trong ? mau.khoiTrong : mau.khoi})
      })
    },
    datIcon(app, net) {
      lop.icon.innerHTML = ICON_SVG[app]
      const svg = lop.icon.querySelector('svg')
      if (!svg) return
      Object.assign(svg.style, {width: '100%', height: '100%', display: 'block', overflow: 'visible'})
      if (net === 'an') anNet(svg)
      else hienNet(svg)
    },
    datHop(h) {
      Object.assign(lop.bay.style, {left: `${h.trai}px`, top: `${h.tren}px`, width: `${h.co}px`, height: `${h.co}px`})
    },
    go() { g.remove() },
  }
  return lop
}

/** Hộp của icon bay ở giữa cửa sổ, và transform đưa nó về đúng chỗ, đúng cỡ icon góc. */
export function hopBay(iconGoc: DOMRect | null, vw: number, vh: number, co?: number):
  {trai: number; tren: number; co: number; bienGoc: string} {
  const r = iconGoc ?? ICON_GOC
  const c = co ?? r.width * TO
  const dx = r.left + r.width / 2 - vw / 2, dy = r.top + r.height / 2 - vh / 2
  return {trai: (vw - c) / 2, tren: (vh - c) / 2, co: c, bienGoc: `translate(${dx}px, ${dy}px) scale(${r.width / c})`}
}

/** Ẩn gốc app (#root) dưới lớp phủ tới khi cảnh in hiện nó; icon góc ẩn tới khi icon bay đáp xuống đúng chỗ nó. */
export function anGoc(doc: Document = document): void {
  doc.documentElement.setAttribute('data-vfx', 'cho')
  if (doc.getElementById(ID_AN)) return
  const s = doc.createElement('style')
  s.id = ID_AN
  s.textContent = 'html[data-vfx=cho] #root{opacity:0}html[data-vfx=cho] [data-vfx-icon-goc]{visibility:hidden}'
  ;(doc.head ?? doc.documentElement).append(s)
}

export function hienGoc(doc: Document = document): void {
  doc.documentElement.removeAttribute('data-vfx')
  doc.getElementById(ID_AN)?.remove()
}
