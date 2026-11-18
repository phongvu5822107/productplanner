/** Phần logic thuần của biểu đồ Trạng thái — tên riêng để Windows không nhầm với StatusChart.tsx. */
import {
  BatteryLow, Briefcase, CheckCircle, Hourglass, Minus, Moon, Question,
  ShoppingCart, Skull, Stack,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import type { SearchFilters, StatusSlice } from '@/services/types'

/** Tông màu theo NGHĨA, không theo thứ hạng — năm tông, đủ tách nhau với
 *  người mù màu (đã chạy bộ kiểm dataviz cho cả hai bản nền):
 *  ok = ổn · warn = chậm/dư (tiền đang nằm lâu) · crit = tồn chết ·
 *  order = sắp hết/đặt ngay (cần nhập) · idle = còn lại, trung tính. */
export type Tone = 'ok' | 'warn' | 'crit' | 'order' | 'idle'

/** Icon + tông theo NGHĨA của trạng thái. Màu không bao giờ đứng một mình:
 *  icon và chữ luôn đi kèm, nên in đen trắng hay mù màu vẫn đọc được. Trạng
 *  thái Excel thêm sau này ra dấu hỏi, tông trung tính — biểu đồ vẫn chạy. */
const ICONS: Record<string, { name: string; C: Icon; tone: Tone }> = {
  'TỒN CHẾT': { name: 'skull', C: Skull, tone: 'crit' },
  'DƯ': { name: 'stack', C: Stack, tone: 'warn' },
  'CHẬM': { name: 'hourglass', C: Hourglass, tone: 'warn' },
  'ỔN': { name: 'check-circle', C: CheckCircle, tone: 'ok' },
  'SẮP HẾT': { name: 'battery-low', C: BatteryLow, tone: 'order' },
  'ĐẶT NGAY': { name: 'shopping-cart', C: ShoppingCart, tone: 'order' },
  'NGỦ': { name: 'moon', C: Moon, tone: 'idle' },
  'DỰ ÁN': { name: 'briefcase', C: Briefcase, tone: 'idle' },
}
const LA = { name: 'question', C: Question, tone: 'idle' as Tone }
const TRONG = { name: 'minus', C: Minus, tone: 'idle' as Tone }

export const NHAN_TRONG = 'Chưa có trạng thái'

/** Đoạn thanh chiếm từ tỷ lệ này trở lên mới đủ chỗ cho icon. */
export const MIN_ICON = 0.06

export function chuanTen(s: string): string {
  return s.trim().replace(/\s+/g, ' ').toLocaleUpperCase('vi')
}

export function iconOf(status: string | null) {
  if (status === null) return TRONG
  return ICONS[chuanTen(status)] ?? LA
}

export function phanTram(v: number, tong: number): string {
  if (tong <= 0 || v <= 0) return '0%'
  const p = (v / tong) * 100
  return p < 0.5 ? '<1%' : `${Math.round(p)}%`
}

/** Bộ lọc gửi sang panel Tồn kho — cùng tập SKU với dòng vừa bấm: có ô
 *  Tổng tồn kho (kể cả 0), đúng trạng thái. */
export function locCua(status: string | null): SearchFilters {
  return status === null
    ? { missing: 'sale_status', stock: 'has' }
    : { status, stock: 'has' }
}

/** Trạng thái không vẽ lên biểu đồ. Backend trả đủ mọi trạng thái; ẩn là
 *  quyết định trình bày, nên nằm ở đây. NGỦ gần như toàn tồn 0 và đông hơn
 *  mọi trạng thái khác cộng lại — để nó thì bảng chi tiết bị nó chiếm. */
export const AN = ['NGỦ']

export function tachAn(rows: StatusSlice[]) {
  const an = { total: 0, stock_value: 0 }
  const hien = rows.filter((r) => {
    if (r.status === null || !AN.includes(chuanTen(r.status))) return true
    an.total += r.total
    an.stock_value += r.stock_value
    return false
  })
  return { hien, an }
}
