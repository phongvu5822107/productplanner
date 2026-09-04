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

export function Row({ color, title, sub, value, tone, missing, ticked, onTick, onClick }: {
  color?: string
  title: string
  sub?: string | null
  value?: ReactNode
  tone?: 'warn' | 'err' | 'plain'
  /** Mã người dùng dán vào nhưng không có trong danh mục. */
  missing?: boolean
  ticked?: boolean
  onTick?: () => void
  onClick?: () => void
}) {
  const row = (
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

  if (!onTick) return row

  // Ô tick nằm NGOÀI thẻ <button>, không lồng vào trong. <button> trong
  // <button> là HTML không hợp lệ; trình duyệt tự gỡ cái bên trong ra và
  // layout vỡ theo cách không ai đoán được từ mã nguồn.
  return (
    <div className="lrow__wrap">
      <input type="checkbox" className="lrow__tick" checked={!!ticked}
             onChange={onTick} aria-label={`Chọn ${title}`} />
      {row}
    </div>
  )
}

/** Dòng điều khiển trên đầu danh sách: chọn tất cả, và số đã chọn. */
export function TickAll({ total, picked, onAll, onClear }: {
  total: number; picked: number; onAll: () => void; onClear: () => void
}) {
  return (
    <div className="lst__tick">
      <input type="checkbox" checked={picked > 0 && picked >= total}
             onChange={onAll} aria-label="Chọn tất cả" />
      <span>Chọn tất cả</span>
      {picked > 0 && (
        <>
          <b>Đã chọn {picked.toLocaleString('vi-VN')}</b>
          <button type="button" onClick={onClear}>Bỏ chọn</button>
        </>
      )}
    </div>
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
