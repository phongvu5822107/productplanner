/** Lăn chuột để đổi khung: mức tốc độ người dùng chọn trong Cài đặt. */
import { load } from '@/services/storage'

export type MucLan = 1 | 2 | 3 | 4 | 5

export const MUC_LAN_MAC_DINH: MucLan = 4

export function laMucLan(v: unknown): v is MucLan {
  return v === 1 || v === 2 || v === 3 || v === 4 || v === 5
}

/** Mức đã lưu; giá trị lạ thì dùng mặc định. */
export function docMucLan(): MucLan {
  const v = load<unknown>('wheelSpeed', MUC_LAN_MAC_DINH)
  return laMucLan(v) ? v : MUC_LAN_MAC_DINH
}

/** Năm mức (spec, bảng "Lăn chuột đổi tab"): ngưỡng cộng dồn (px) để đổi một mặt, thời
 *  gian nghỉ (ms) sau mỗi lần đổi, thời gian xoay của trống (s) khi đổi bằng lăn. */
export const MUC_LAN: Record<MucLan, { ten: string; nguong: number; nghi: number; xoay: number }> = {
  1: { ten: 'Chậm', nguong: 100, nghi: 600, xoay: 0.6 },
  2: { ten: 'Vừa', nguong: 80, nghi: 380, xoay: 0.5 },
  3: { ten: 'Nhanh', nguong: 60, nghi: 220, xoay: 0.4 },
  4: { ten: 'Rất nhanh', nguong: 45, nghi: 120, xoay: 0.32 },
  5: { ten: 'Tức thì', nguong: 30, nghi: 40, xoay: 0.26 },
}

/** Độ lăn đã cộng dồn (px, có dấu) và mốc hết nghỉ (ms, cùng đồng hồ với `bayGio`). */
export interface TrangThaiLan { don: number; khoaDen: number }
export const LAN_DAU: TrangThaiLan = { don: 0, khoaDen: 0 }

/** Một sự kiện wheel → bước xoay (-1, 0, 1) và trạng thái mới. Hàm thuần.
 *
 *  Trục trội thắng (touchpad vuốt ngang dùng deltaX); deltaMode 1 (dòng) nhân 40, 2 (trang)
 *  nhân 400. Đủ ngưỡng thì một bước, xoá cộng dồn, nghỉ `nghi` ms — một cú lăn mạnh không
 *  quét qua ba mặt. Lăn trong lúc nghỉ thì bỏ và xoá cộng dồn, để đuôi quán tính của
 *  touchpad không cộng thành bước kế. */
export function buocLan(
  s: TrangThaiLan,
  e: { deltaX: number; deltaY: number; deltaMode: number },
  muc: MucLan,
  bayGio: number,
): { s: TrangThaiLan; buoc: -1 | 0 | 1 } {
  if (bayGio < s.khoaDen) return { s: { don: 0, khoaDen: s.khoaDen }, buoc: 0 }
  const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
  const px = e.deltaMode === 1 ? d * 40 : e.deltaMode === 2 ? d * 400 : d
  const don = s.don + px
  const m = MUC_LAN[muc]
  if (Math.abs(don) >= m.nguong) return { s: { don: 0, khoaDen: bayGio + m.nghi }, buoc: don > 0 ? 1 : -1 }
  return { s: { don, khoaDen: s.khoaDen }, buoc: 0 }
}
