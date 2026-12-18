/** Icon nét của ba app (một nguồn cho nút góc, menu và hiệu ứng) và thu nét / vẽ nét (spec mục 4). */
import type {AppId} from './kieu'
import {EASE} from './nhip'

const MO = '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"'

export const ICON_SVG: Record<AppId, string> = {
  // Thùng hàng mở nắp, vẽ lại từ frontend/public/logo.png: hai nắp, miệng thùng, mặt trước có hai ô và hai dòng, mặt bên.
  planner: `${MO} stroke="#E48AA9" stroke-width="1.6">` +
    '<path d="M3.6 9.3L.6 4.8 5.4 2.2 8.9 6.1"/><path d="M6.6 3.3H18.4"/><path d="M6.6 3.3L8.9 6.1H16.2L18.4 3.3"/>' +
    '<path d="M20.6 8L23.4 4.8 18.6 2.2 16.2 6.1"/><rect x="3.6" y="9.3" width="15.2" height="12.3" rx="1.1"/>' +
    '<path d="M18.8 9.3L21.2 7.7V18.6L18.8 21.6"/><rect x="5.4" y="11.6" width="3" height="2.6" rx=".6"/>' +
    '<rect x="5.4" y="16" width="3" height="2.6" rx=".6"/><path d="M10.2 12.9H16.4"/><path d="M10.2 17.3H16.4"/></svg>',
  flowdeck: `${MO} stroke="#6366F1" stroke-width="2">` +
    '<rect x="2.5" y="3.5" width="7" height="6" rx="1.8"/><rect x="14.5" y="3.5" width="7" height="6" rx="1.8"/>' +
    '<rect x="14.5" y="14.5" width="7" height="6" rx="1.8"/><path d="M9.5 6.5h5"/><path d="M6 9.5v4a4 4 0 0 0 4 4h4.5"/></svg>',
  autozalo: `${MO} stroke="#0068FF" stroke-width="2">` +
    '<path d="M3.5 7a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H12l-4.5 3.5V17h-1a3 3 0 0 1-3-3z"/>' +
    '<path d="M13 7.2l-2.6 3.6h3.4l-2.6 3.6"/></svg>',
}

/** Nét ẩn hẳn, kể cả đầu nét tròn: lệch thêm quá nửa bề dày nét. */
const THEM = 3
/** Tổng lệch giữa nét đầu và nét cuối, tính theo thời gian pha. */
const LECH = 0.35

const net = (svg: SVGSVGElement) =>
  Array.from(svg.querySelectorAll<SVGGeometryElement>('path,rect,line,circle,polyline'))

function chay(svg: SVGSVGElement, tre: number, thoiGian: number, thu: boolean): Animation[] {
  const ds = net(svg), n = ds.length
  const lech = n > 1 ? LECH * thoiGian / (n - 1) : 0, dai = thoiGian - lech * (n - 1)
  return ds.map((e, i) => {
    const L = e.getTotalLength()
    e.style.strokeDasharray = `${L} ${L + 6}`
    const ra = [{strokeDashoffset: 0}, {strokeDashoffset: L + THEM}]
    return e.animate(thu ? ra : [...ra].reverse(),
      {delay: tre + (thu ? n - 1 - i : i) * lech, duration: dai, easing: EASE.net, fill: 'both'})
  })
}

/** Nét thu về: nét vẽ sau thu trước. */
export const thuNet = (svg: SVGSVGElement, tre: number, thoiGian: number) => chay(svg, tre, thoiGian, true)
/** Nét mới được vẽ ra: nét đầu vẽ trước. */
export const veNet = (svg: SVGSVGElement, tre: number, thoiGian: number) => chay(svg, tre, thoiGian, false)

export function anNet(svg: SVGSVGElement): void {
  for (const e of net(svg)) { const L = e.getTotalLength(); e.style.strokeDasharray = `${L} ${L + 6}`; e.style.strokeDashoffset = String(L + THEM) }
}

export function hienNet(svg: SVGSVGElement): void {
  for (const e of net(svg)) { e.style.strokeDasharray = ''; e.style.strokeDashoffset = '' }
}
