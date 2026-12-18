/** Bản ghi nối: app cũ ghi trước khi chuyển trang, app mới đọc một lần rồi xoá (spec mục 2). */
import type {BanGhiNoi} from './kieu'
import {HAN_NOI} from './nhip'

export const KHOA_NOI = 'pp.chuyenApp.noi'

export function ghiNoi(b: BanGhiNoi): void {
  try { sessionStorage.setItem(KHOA_NOI, JSON.stringify(b)) } catch { /* đầy hoặc bị chặn: trang mới coi như tải thường */ }
}

const laApp = (v: unknown) => v === 'planner' || v === 'flowdeck' || v === 'autozalo'

/** Đọc rồi xoá ngay (tải lại sau đó không bị coi là chuyển app); thiếu, hỏng hay quá hạn thì null. */
export function docNoi(bayGio: number): BanGhiNoi | null {
  let tho: string | null = null
  try { tho = sessionStorage.getItem(KHOA_NOI); sessionStorage.removeItem(KHOA_NOI) } catch { return null }
  if (!tho) return null
  try {
    const b = JSON.parse(tho) as Partial<BanGhiNoi>
    if (!laApp(b.tu) || !laApp(b.den) || typeof b.t0 !== 'number' || !Array.isArray(b.khoi) || !b.mau) return null
    if (bayGio - b.t0 > HAN_NOI) return null
    return b as BanGhiNoi
  } catch { return null }
}
