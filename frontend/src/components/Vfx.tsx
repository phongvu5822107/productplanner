/** Đánh dấu chữ cho hiệu ứng chuyển app (frontend-chung/chuyen-app, spec 2026-12-18): số chạy từ 0, ngày giờ lăn số,
 *  mã model đảo ký tự khi cảnh in. Chỉ bọc đúng phần chữ đã định dạng; phần tử đã chứa đúng một giá trị thì gắn thẳng
 *  `data-vfx` lên nó thay vì bọc thêm. Chữ không có chữ số (vd '—') thì hiệu ứng bỏ qua. */
import type { ReactNode } from 'react'

export function So({ children }: { children: ReactNode }) {
  return <span data-vfx="so">{children}</span>
}
export function Ngay({ children }: { children: ReactNode }) {
  return <span data-vfx="ngay">{children}</span>
}
export function Ma({ children }: { children: ReactNode }) {
  return <span data-vfx="ma">{children}</span>
}
