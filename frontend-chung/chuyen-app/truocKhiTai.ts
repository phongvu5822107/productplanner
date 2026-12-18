/** Chạy đầu <body>, trước khi bundle của app tải: vẽ ngay khung nối (chuyển app) hoặc khung khởi động, để lần vẽ đầu
 *  tiên của trang đã là skeleton + khung icon tròn ở giữa (spec mục 2). Plugin Vite nhúng file này vào index.html. */
import type {AppId, CuaSoVfx, TrangThaiCho} from './kieu'
import {docNoi} from './noi'
import {lyDoKhongChay} from './dieuKien'
import {docMau, docSkeleton, macDinh} from './skeleton'
import {anGoc, hienGoc, hopBay, taoLopPhu} from './lopPhu'
import {CHOT_CHAN} from './nhip'

export function truocKhiTai(app: AppId, w: Window = window): TrangThaiCho | null {
  const noi = docNoi(Date.now())
  const lyDo = lyDoKhongChay(w)
  if (lyDo) { console.debug('pp-vfx bỏ qua:', lyDo); return null }
  const doc = w.document
  let tt: TrangThaiCho, khoi, mau
  if (noi && noi.den === app) {
    tt = {app, t0: noi.t0, nguon: 'noi'}
    khoi = noi.khoi; mau = noi.mau
  } else {
    const luu = docSkeleton(app)
    tt = {app, t0: Math.round(performance.timeOrigin), nguon: 'khoi-dong'}
    khoi = luu?.khoi ?? macDinh(app); mau = luu?.mau ?? docMau(doc.documentElement, app)
  }
  const lop = taoLopPhu(doc)
  lop.ve(khoi, mau)
  lop.datIcon(app, 'an')
  lop.datHop(hopBay(null, w.innerWidth, w.innerHeight))
  lop.bay.style.transform = 'none'
  lop.khungTron.style.opacity = '1'
  anGoc(doc)
  // Chốt chặn đặt ngay ở đây: bundle của app không tải được thì lớp phủ vẫn tự gỡ (spec mục 6).
  const goc = lop.goc
  w.setTimeout(() => {
    if (!goc.isConnected) return
    goc.remove()
    hienGoc(doc)
    const r = doc.getElementById('root')
    r?.removeAttribute('inert')
    r?.removeAttribute('aria-busy')
  }, Math.max(0, tt.t0 + CHOT_CHAN - Date.now()))
  ;(w as CuaSoVfx).__ppVfx = tt
  return tt
}
