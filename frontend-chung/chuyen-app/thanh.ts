/** Thanh ngang và cột mọc lên ở cảnh in (spec mục 5). */
import {hienDuoc} from './chu'
import {EASE} from './nhip'

export function chayThanh(goc: ParentNode, tre: number, thoiGian: number, vw: number, vh: number): Animation[] {
  const ds = Array.from(goc.querySelectorAll<HTMLElement>('[data-vfx-thanh="x"],[data-vfx-thanh="y"]'))
    .filter(e => !e.closest('[data-vfx-tinh]') && hienDuoc(e, vw, vh))
  const lech = ds.length > 1 ? Math.min(100, 0.2 * thoiGian) / (ds.length - 1) : 0
  return ds.map((e, i) => {
    const y = e.getAttribute('data-vfx-thanh') === 'y'
    e.style.transformOrigin = y ? '50% 100%' : '0 50%'
    return e.animate([{transform: y ? 'scaleY(0)' : 'scaleX(0)'}, {transform: 'none'}],
      {delay: tre + i * lech, duration: 0.8 * thoiGian, easing: EASE.thanh, fill: 'backwards'})
  })
}
