/** Khi nào hiệu ứng chuyển app được chạy (spec mục 7). */
import type {CuaSoVfx} from './kieu'

/** Cùng điểm ngắt với `frontend/src/services/useNarrow.ts` (test quét nguồn rust/tests/giao_dien.rs canh hai bên). */
export const NARROW = '(max-width: 700px)'
export const GIAM = '(prefers-reduced-motion: reduce)'

export type LyDoKhongChay = 'khong-animate' | 'hep' | 'giam-chuyen-dong' | 'an' | 'vfxAn'

const khop = (w: Window, q: string) => typeof w.matchMedia === 'function' && w.matchMedia(q).matches

/** Lý do không chạy hiệu ứng, theo thứ tự kiểm; null là được chạy. */
export function lyDoKhongChay(w: Window = window): LyDoKhongChay | null {
  const El = (w as Window & {Element?: {prototype: {animate?: unknown}}}).Element
  if (typeof El?.prototype.animate !== 'function') return 'khong-animate'
  if (khop(w, NARROW)) return 'hep'
  if (khop(w, GIAM)) return 'giam-chuyen-dong'
  if (w.document.visibilityState === 'hidden') return 'an'
  if ((w as CuaSoVfx).__ppSettings?.['__vfxAn'] === true) return 'vfxAn'
  return null
}

export function duocChay(w: Window = window): boolean {
  return lyDoKhongChay(w) === null
}
