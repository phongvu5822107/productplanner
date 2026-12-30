/** Chạy đầu <body>, trước khi bundle của app tải: vẽ ngay khung nối (chuyển app) hoặc khung khởi động, để lần vẽ đầu
 *  tiên của trang đã là skeleton + khung icon tròn ở giữa (spec mục 2). Plugin Vite nhúng file này vào index.html. */
import type {AppId, CuaSoVfx, TrangThaiCho} from './kieu'
import {docNoi} from './noi'
import {lyDoKhongChay} from './dieuKien'
import {docSkeleton, macDinh, mauTheoNen} from './skeleton'
import {anGoc, hienGoc, hopBay, taoLopPhu} from './lopPhu'
import {CHOT_CHAN} from './nhip'
import {khiRootCoNoiDung} from './choRoot'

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
    khoi = luu?.khoi ?? macDinh(app); mau = luu?.mau ?? mauTheoNen(app)
  }
  const lop = taoLopPhu(doc)
  lop.ve(khoi, mau)
  lop.datIcon(app, 'an')
  lop.datHop(hopBay(null, w.innerWidth, w.innerHeight))
  lop.bay.style.transform = 'none'
  lop.khungTron.style.opacity = '1'
  anGoc(doc)
  // Chốt chặn đặt ngay ở đây, không trông vào bundle của app. App chưa vẽ gì thì giữ lớp phủ tới khi có nội dung: gỡ ra
  // chỉ còn trang trắng (spec 30/12, A2). App không bao giờ lên thì canhTai gỡ lớp phủ và hiện thông báo.
  const goc = lop.goc
  w.setTimeout(() => khiRootCoNoiDung(() => {
    if (!goc.isConnected) return
    goc.remove()
    hienGoc(doc)
    const r = doc.getElementById('root')
    r?.removeAttribute('inert')
    r?.removeAttribute('aria-busy')
  }, w), Math.max(0, tt.t0 + CHOT_CHAN - Date.now()))
  ;(w as CuaSoVfx).__ppVfx = tt
  return tt
}
