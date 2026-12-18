/** Hiệu ứng chữ của cảnh in/out: số chạy từ 0, ngày giờ lăn số, mã model đảo ký tự (spec mục 5).
 *  Chỉ phần tử đánh dấu `data-vfx`, đang thấy, có đúng một nút chữ; đổi `nodeValue` của nút có sẵn (an toàn với React). */

import type {AppId} from './kieu'

export const BANG_MA = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789'

/** Kiểu viết số: vi-VN (chấm nghìn, phẩy thập phân) hay en-US (phẩy nghìn, chấm thập phân). */
export type KieuSo = 'vi' | 'en'
/** Product Planner viết số theo Master Data (en-US: 1,598 · 88.2); FlowDeck, AutoZalo viết vi-VN. */
export const KIEU_SO: Record<AppId, KieuSo> = {planner: 'en', flowdeck: 'vi', autozalo: 'vi'}
const DAU: Record<KieuSo, {nghin: string; le: string; locale: string}> = {
  vi: {nghin: '.', le: ',', locale: 'vi-VN'},
  en: {nghin: ',', le: '.', locale: 'en-US'},
}
const MAU_SO: Record<KieuSo, RegExp> = {
  vi: /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?$/,
  en: /^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?$/,
}

/** Tách số (theo kiểu viết) khỏi tiền tố/hậu tố; không phải một số thì null. */
export function tachSo(s: string, kieu: KieuSo = 'vi'): {truoc: string; so: number; thapPhan: number; sau: string} | null {
  const dau = s.search(/\d/)
  if (dau < 0) return null
  let cuoi = s.length - 1
  while (cuoi > dau && !/\d/.test(s[cuoi]!)) cuoi--
  const loi = s.slice(dau, cuoi + 1), m = MAU_SO[kieu].exec(loi)
  if (!m) return null
  const thapPhan = m[2]?.length ?? 0
  const nguyen = m[1]!.split(DAU[kieu].nghin).join('')
  return {truoc: s.slice(0, dau), so: parseFloat(nguyen + (thapPhan ? '.' + m[2] : '')), thapPhan, sau: s.slice(cuoi + 1)}
}

export function viSo(v: number, thapPhan: number, nhom = true, kieu: KieuSo = 'vi'): string {
  return v.toLocaleString(DAU[kieu].locale, {minimumFractionDigits: thapPhan, maximumFractionDigits: thapPhan, useGrouping: nhom})
}

/** Chữ của số ở tiến độ e ∈ [0, 1]; e = 1 trả đúng chữ gốc. */
export function soTai(s: string, e: number, kieu: KieuSo = 'vi'): string {
  const t = tachSo(s, kieu)
  if (!t || e >= 1) return s
  const {nghin, le} = DAU[kieu]
  const nguyen = s.slice(t.truoc.length).split(le)[0] ?? ''
  // Chữ gốc không có dấu ngăn nghìn (vd "1234") thì số đang chạy cũng không có.
  return t.truoc + viSo(t.so * e, t.thapPhan, nguyen.includes(nghin) || nguyen.length <= 3, kieu) + t.sau
}

/** Mỗi chữ số lăn từ 0 tới chữ số thật; ký tự khác giữ nguyên. */
export function ngayTai(s: string, e: number): string {
  return e >= 1 ? s : s.replace(/\d/g, c => String(Math.floor(e * +c)))
}

const dao = (s: string, r: () => number) =>
  s.replace(/[A-Za-z0-9]/g, () => BANG_MA[Math.min(BANG_MA.length - 1, Math.floor(r() * BANG_MA.length))]!)

/** Cảnh in: chốt dần từ trái sang phải, phần chưa chốt đảo ngẫu nhiên. */
export function maVaoTai(s: string, e: number, r: () => number): string {
  if (e >= 1) return s
  const k = Math.floor(e * s.length)
  return s.slice(0, k) + dao(s.slice(k), r)
}

/** Cảnh out: đảo dần từ phải sang trái. */
export function maRaTai(s: string, e: number, r: () => number): string {
  const k = Math.min(s.length, Math.ceil(e * s.length))
  return s.slice(0, s.length - k) + dao(s.slice(s.length - k), r)
}

/** Có kích thước và giao với khung nhìn vw × vh. */
export function hienDuoc(el: Element, vw: number, vh: number): boolean {
  const r = el.getBoundingClientRect()
  return r.width > 0 && r.height > 0 && r.left < vw && r.top < vh && r.left + r.width > 0 && r.top + r.height > 0
}

type Loai = 'so' | 'ngay' | 'ma'
interface Viec { nut: Text; goc: string; loai: Loai; ghi: string }

export function chayChu(goc: ParentNode, huong: 'vao' | 'ra', batDau: number, thoiGian: number,
  opt: {bayGio?: () => number; khung?: (f: FrameRequestCallback) => number; r?: () => number; kieu?: KieuSo} = {}): {huy(): void} {
  const bayGio = opt.bayGio ?? (() => performance.now())
  const khung = opt.khung ?? ((f: FrameRequestCallback) => requestAnimationFrame(f))
  const r = opt.r ?? Math.random
  const kieu = opt.kieu ?? 'vi'
  const vw = window.innerWidth, vh = window.innerHeight
  const viec: Viec[] = []
  for (const el of Array.from(goc.querySelectorAll('[data-vfx="so"],[data-vfx="ngay"],[data-vfx="ma"]'))) {
    const loai = el.getAttribute('data-vfx') as Loai
    if (huong === 'ra' && loai !== 'ma') continue
    if (el.closest('[data-vfx-tinh],input,textarea,[contenteditable]')) continue
    const nut = el.firstChild
    if (el.childNodes.length !== 1 || !nut || nut.nodeType !== Node.TEXT_NODE) continue
    if (!hienDuoc(el, vw, vh)) continue
    const chu = nut.nodeValue ?? ''
    if (loai === 'so' && !tachSo(chu, kieu)) continue
    viec.push({nut: nut as Text, goc: chu, loai, ghi: chu})
  }
  const tai = (v: Viec, e: number) => v.loai === 'so' ? soTai(v.goc, e, kieu) : v.loai === 'ngay' ? ngayTai(v.goc, e)
    : huong === 'vao' ? maVaoTai(v.goc, e, r) : maRaTai(v.goc, e, r)
  const ghi = (v: Viec, chu: string) => { v.nut.nodeValue = chu; v.ghi = chu }
  if (huong === 'vao') for (const v of viec) ghi(v, tai(v, 0))
  const tatCa = [...viec]
  let dung = false
  const buoc = () => {
    if (dung) return
    const t = bayGio(), p = Math.min(1, Math.max(0, (t - batDau) / thoiGian)), e = 1 - (1 - p) ** 3
    for (let i = viec.length - 1; i >= 0; i--) {
      const v = viec[i]!
      // React vừa đổi chữ: dừng ở phần tử này, giữ chữ của React.
      if (v.nut.nodeValue !== v.ghi) { viec.splice(i, 1); continue }
      if (t < batDau) continue
      ghi(v, p >= 1 && huong === 'vao' ? v.goc : tai(v, p >= 1 ? 1 : e))
    }
    if (p >= 1) { viec.length = 0; return }
    if (viec.length) khung(buoc)
  }
  if (viec.length) khung(buoc)
  return {
    /** Dừng và trả chữ gốc cho mọi phần tử còn giữ chữ hiệu ứng viết (kể cả hướng ra đã chạy xong). */
    huy() {
      dung = true
      for (const v of tatCa) if (v.nut.nodeValue === v.ghi) ghi(v, v.goc)
      viec.length = 0
    },
  }
}
