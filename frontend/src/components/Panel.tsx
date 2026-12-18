/** Vỏ chung của bảy panel trong trống xoay: <section class="panel"> cộng trang trí theo
 *  thiết kế đang dùng. Nội dung (tiêu đề, thân) do từng panel tự vẽ. */
import type { ReactNode } from 'react'
import { KhungTrangTri } from './KhungTrangTri'

export function Panel({ className, label, children }: {
  className?: string
  label?: string
  children: ReactNode
}) {
  return (
    <section className={className ? `panel ${className}` : 'panel'} aria-label={label} data-vfx-khoi-con="8">
      <KhungTrangTri />
      {children}
    </section>
  )
}
