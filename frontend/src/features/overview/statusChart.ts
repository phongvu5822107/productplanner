/** Phần logic thuần của biểu đồ Trạng thái — tách khỏi JSX để test trực tiếp. */
import {
  BatteryLow, Briefcase, CheckCircle, Hourglass, Minus, Moon, Question,
  ShoppingCart, Skull, Stack,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import type { SearchFilters } from '@/services/types'

/** Icon theo NGHĨA của trạng thái, thay cho màu: nhận ra được cả khi in đen
 *  trắng hay với người mù màu, và không đụng tới bảng màu hãng. Trạng thái
 *  Excel thêm sau này ra dấu hỏi — biểu đồ vẫn chạy, chỉ thiếu hình. */
const ICONS: Record<string, { name: string; C: Icon }> = {
  'TỒN CHẾT': { name: 'skull', C: Skull },
  'DƯ': { name: 'stack', C: Stack },
  'CHẬM': { name: 'hourglass', C: Hourglass },
  'ỔN': { name: 'check-circle', C: CheckCircle },
  'SẮP HẾT': { name: 'battery-low', C: BatteryLow },
  'ĐẶT NGAY': { name: 'shopping-cart', C: ShoppingCart },
  'NGỦ': { name: 'moon', C: Moon },
  'DỰ ÁN': { name: 'briefcase', C: Briefcase },
}
const LA = { name: 'question', C: Question }
const TRONG = { name: 'minus', C: Minus }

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

/** Bộ lọc gửi sang panel Tồn kho — cùng tập SKU với dòng vừa bấm. */
export function locCua(status: string | null): SearchFilters {
  return status === null
    ? { missing: 'sale_status', stock: 'pos' }
    : { status, stock: 'pos' }
}
