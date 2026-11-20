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
