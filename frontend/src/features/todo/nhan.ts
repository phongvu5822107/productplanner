/** Chữ hiển thị của khung Việc: nhãn nhóm, nhãn nhắc, tên trạng thái/ưu tiên. */
import type { Task, TaskGroup, TaskPriority, TaskStatus } from '@/services/types'

export const TEN_NHOM: Record<TaskGroup, string> = {
  overdue: 'Quá hạn', due: 'Đến hạn', soon: 'Sắp hạn',
  stale: 'Lâu không đụng', other: 'Còn lại', done: 'Xong',
}

export const TEN_TRANG_THAI: Record<TaskStatus, string> = {
  todo: 'Chưa bắt đầu', doing: 'Đang làm', done: 'Xong',
}

export const TEN_UU_TIEN: Record<TaskPriority, string> = {
  high: 'Cao', normal: 'Bình thường', low: 'Thấp',
}

/** Thông điệp server khi `updated_at` gửi lên đã cũ (app/todo.py). */
export const XUNG_DOT = 'Việc vừa được sửa ở nơi khác'

/** Thông điệp server khi việc không còn (đã xoá ở thiết bị khác). */
export const KHONG_THAY = 'Không tìm thấy việc'

/** `2026-10-08` hoặc `2026-10-08T09:00:00` → `08/10`. */
export function ddmm(iso: string): string {
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}`
}

/** Nhãn nhắc của card, bằng chữ (không chỉ màu). `days` do server tính theo
 *  "hôm nay" của máy chạy tool — client không tự đọc đồng hồ. */
export function nhanNhac(t: Task): string | null {
  switch (t.group) {
    case 'overdue': return `Quá hạn ${t.days} ngày`
    case 'due':
      if (t.reason === 'due') return 'Hạn hôm nay'
      if (t.days === 0 || !t.remind_date) return 'Nhắc hôm nay'
      return `Nhắc từ ${ddmm(t.remind_date)}`
    case 'soon': return `Còn ${t.days} ngày`
    case 'stale': return `${t.days} ngày chưa đụng`
    case 'other': return t.due_date ? `Hạn ${ddmm(t.due_date)}` : null
    default: return null
  }
}
