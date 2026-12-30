/** Canh trang không tải được JS/CSS của app (spec 2026-12-30, A2). Plugin Vite nhúng file này vào <head>, trước mọi thẻ
 *  tải file, nên vẫn chạy khi cả JS lẫn CSS hỏng.
 *
 *  File trong assets/ cache một năm (`immutable`), trình duyệt lấy thẳng từ ổ đĩa. File cache mất hay hỏng (công cụ dọn đĩa
 *  xoá nhầm) thì trình duyệt báo lỗi chứ không hỏi lại server: #root rỗng, trang trắng. Ở đây lấy lại file từ server rồi
 *  tải lại trang đúng một lần; không được thì hiện thông báo thay cho trang trắng. */
import type {AppId} from './kieu'
import {khiRootCoNoiDung, rootCoNoiDung} from './choRoot'
import {ID_LOP, hienGoc} from './lopPhu'
import {mauTheoNen, nenHienTai} from './skeleton'

/** Cờ "đã tự tải lại một lần" trong sessionStorage, kèm tên app. */
export const KHOA_TAI_LAI = 'pp.tuTaiLai.'
export const ID_BAO = 'pp-canh-tai'
/** Quá mức này mà chưa lấy lại đủ file thì báo. */
export const CHO_LAY_LAI = 5000
/** Không có lỗi tải nhưng quá mức này #root vẫn rỗng thì báo. */
export const CHO_APP = 10_000

const TEN_APP: Record<AppId, string> = {planner: 'Product Planner', flowdeck: 'FlowDeck', autozalo: 'AutoZalo'}
/** Chữ của thông báo. Nền lấy đúng nền skeleton mặc định, để thông báo thay lớp phủ mà không đổi nền. */
const CHU_BAO = {dark: {chu: '#f0f2f5', phu: '#b3bac4'}, light: {chu: '#14161a', phu: '#4a525d'}} as const

const laFileApp = (u: string) => /\/assets\//.test(u)

/** Đường dẫn của thẻ `<script src>` hay `<link rel=stylesheet>` trỏ tới file của app; thẻ khác thì rỗng. File thiết kế
 *  (`designs/*.css`) không tính: `design/loader.ts` tự rơi về Cơ bản. */
function fileCuaThe(t: EventTarget | null): string {
  const e = t as Partial<HTMLScriptElement & HTMLLinkElement> | null
  const u = e?.tagName === 'SCRIPT' ? e.src : e?.tagName === 'LINK' && e.rel === 'stylesheet' ? e.href : ''
  return u && laFileApp(u) ? u : ''
}

export function canhTai(app: AppId, w: Window = window, taiLai: () => void = () => w.location.reload()): void {
  const doc = w.document, khoa = KHOA_TAI_LAI + app, ten = TEN_APP[app]
  /** Có file hỏng chưa chữa xong. Chỉ mất CSS thì app vẫn vẽ (trần trụi), nên #root có nội dung chưa phải là trang lành. */
  let dangHong = false
  let appDaLen = false

  const xoaCo = () => { try { w.sessionStorage.removeItem(khoa) } catch { /* bị chặn: không có cờ để xoá */ } }
  const goBao = () => { doc.getElementById(ID_BAO)?.remove() }

  /** Thông báo che cả trang. Style inline vì CSS của app có thể chính là file hỏng. */
  const bao = (tieuDe: string) => {
    goBao()
    doc.getElementById(ID_LOP)?.remove()
    hienGoc(doc)
    const m = {nen: mauTheoNen(app).nen, ...CHU_BAO[nenHienTai(app)]}
    const the = (ten: string, chu: string, css: Partial<CSSStyleDeclaration>) => {
      const e = doc.createElement(ten)
      e.textContent = chu
      Object.assign(e.style, css)
      return e
    }
    const nen = the('div', '', {position: 'fixed', inset: '0', zIndex: '2147483647', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '24px', boxSizing: 'border-box', textAlign: 'center',
      backgroundColor: m.nen, color: m.chu, font: '400 14px/1.5 "Segoe UI", system-ui, sans-serif'})
    nen.id = ID_BAO
    nen.setAttribute('role', 'alert')
    const nut = the('button', 'Tải lại', {marginTop: '12px', minHeight: '40px', padding: '0 22px', border: '0', borderRadius: '10px',
      backgroundColor: m.chu, color: m.nen, font: '600 14px/1 "Segoe UI", system-ui, sans-serif', cursor: 'pointer'})
    nut.setAttribute('type', 'button')
    // Bấm tay thì lượt sau được tự chữa lại từ đầu.
    nut.addEventListener('click', () => { xoaCo(); taiLai() })
    nen.append(the('div', tieuDe, {fontSize: '18px', fontWeight: '600'}),
      the('div', 'Bấm Tải lại. Nếu vẫn lỗi, thoát hẳn app rồi mở lại.', {color: m.phu}), nut)
    ;(doc.body ?? doc.documentElement).append(nen)
  }

  /** Lấy lại từ server mọi file khai trong <head>, bỏ qua và ghi đè cache. */
  const layLai = async (): Promise<boolean> => {
    const ds = Array.from(doc.querySelectorAll<HTMLScriptElement | HTMLLinkElement>(
      'head script[src],head link[rel="stylesheet"],head link[rel="modulepreload"]'), e => 'src' in e ? e.src : e.href).filter(laFileApp)
    const het = Promise.all(ds.map(async u => {
      const r = await w.fetch(u, {cache: 'reload'})
      if (!r.ok) throw new Error(u)
      await r.arrayBuffer()
    }))
    const quaHan = new Promise<never>((_, tuChoi) => { w.setTimeout(tuChoi, CHO_LAY_LAI) })
    try { await Promise.race([het, quaHan]); return true } catch { return false }
  }

  /** true khi lượt này được tự tải lại: chưa tự tải lại lần nào và ghi được cờ. */
  const chuaTuTaiLai = () => { try { return !w.sessionStorage.getItem(khoa) } catch { return false } }
  const ghiCo = () => { try { w.sessionStorage.setItem(khoa, '1'); return true } catch { return false } }
  const chua = async () => {
    if (chuaTuTaiLai() && await layLai() && ghiCo()) taiLai()
    else bao(`Không tải được ${ten}`)
  }

  const khiLoi = (e: Event) => {
    if (dangHong || !fileCuaThe(e.target)) return
    dangHong = true
    // CSS vừa hỏng là trình duyệt vẽ ngay, trước cả lớp phủ ở đầu <body>: không đặt nền thì chớp một khung trắng.
    doc.documentElement.style.backgroundColor = mauTheoNen(app).nen
    // Lỗi báo khi trình duyệt chưa đọc hết <head> thì danh sách file còn thiếu: chờ đọc xong trang.
    if (doc.body) void chua()
    else doc.addEventListener('DOMContentLoaded', () => { void chua() }, {once: true})
  }

  const thoi = () => {
    w.removeEventListener('error', khiLoi, true)
    w.removeEventListener('load', soat)
    w.clearTimeout(gioLau)
  }
  /** App đã lên và không file nào hỏng: gỡ thông báo. Cờ chỉ xoá khi trang nạp xong (`load`), vì trước đó CSS còn có thể
   *  báo hỏng; xoá sớm thì trang tự tải lại mãi. */
  function soat(): void {
    if (!appDaLen || dangHong) return
    goBao()
    if (doc.readyState !== 'complete') return
    xoaCo()
    thoi()
  }

  w.addEventListener('error', khiLoi, true)
  w.addEventListener('load', soat)
  const gioLau = w.setTimeout(() => { if (!dangHong && !rootCoNoiDung(doc)) bao(`${ten} tải lâu hơn bình thường`) }, CHO_APP)
  khiRootCoNoiDung(() => { appDaLen = true; soat() }, w)
}
