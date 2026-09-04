/** Danh sách dùng chung cho ba panel: Thiếu giá, Trùng mã, Kết quả.
 *
 *  Ba panel đó hiện ba loại dữ liệu khác nhau nhưng cùng một hình dạng: một
 *  dòng có mã ở trên, mô tả ở dưới, và một giá trị bên phải. Tách ra đây để
 *  ba chỗ không trôi mỗi nơi một kiểu.
 */
import type { ReactNode } from 'react'
import './list.css'

export function ListHead({ left, right }: { left: string; right: string }) {
  return (
    <div className="lst__hd">
      <span>{left}</span>
      <span>{right}</span>
    </div>
  )
}

export function Row({ color, title, sub, value, tone, missing, onClick }: {
  color?: string
  title: string
  sub?: string | null
  value?: ReactNode
  tone?: 'warn' | 'err' | 'plain'
  /** Mã người dùng dán vào nhưng không có trong danh mục. */
  missing?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      className={`lrow ${missing ? 'is-missing' : ''}`}
      style={color ? { ['--bc' as string]: color } : undefined}
      onClick={onClick}
      // Không có SKU nào để mở, nên không mở gì cả. Để nút bấm được rồi mở
      // một card rỗng là hứa một thứ không tồn tại.
      disabled={missing}
    >
      <span className="lrow__l">
        <span className="lrow__m">
          {color && <i aria-hidden="true" />}
          {title}
        </span>
        {sub ? <span className="lrow__s">{sub}</span> : null}
      </span>
      {value !== undefined && (
        <span className={`lrow__v ${tone ? `is-${tone}` : ''}`}>{value}</span>
      )}
    </button>
  )
}

export function LoadMore({ left, busy, onClick }: {
  left: number; busy: boolean; onClick: () => void
}) {
  if (left <= 0) return null
  return (
    <button type="button" className="lst__more" onClick={onClick} disabled={busy}>
      {busy ? 'Đang tải…' : `Còn ${left.toLocaleString('vi-VN')} dòng nữa`}
    </button>
  )
}

export function Note({ tone, children }: { tone: 'warn' | 'err'; children: ReactNode }) {
  return <p className={`lst__note lst__note--${tone}`}>{children}</p>
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="lst__empty">{children}</p>
}
