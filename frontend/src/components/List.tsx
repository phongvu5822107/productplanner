/** Danh sách dùng chung cho ba panel: Thiếu giá, Trùng mã, Kết quả.
 *
 *  Ba panel đó hiện ba loại dữ liệu khác nhau nhưng cùng một hình dạng: một
 *  dòng có mã ở trên, mô tả ở dưới, và một giá trị bên phải. Tách ra đây để
 *  ba chỗ không trôi mỗi nơi một kiểu.
 */
import type { ReactNode } from 'react'
import { count } from '@/services/format'
import { Ma } from './Vfx'
import type { SortDir } from '@/services/types'
import './list.css'

/** Sắp nhanh bằng tiêu đề cột: khoá của cột trái / phải và trạng thái sắp hiện tại. */
export interface HeadSort {
  left: string
  right: string
  order: string
  direction: SortDir
  onSort: (order: string, dir: SortDir) => void
}

function NutSap({ ten, khoa, s }: { ten: string; khoa: string; s: HeadSort }) {
  const dang = s.order === khoa
  return (
    <button type="button" className={`lst__sort ${dang ? 'is-on' : ''}`}
            data-dir={dang ? s.direction : undefined}
            title={`Sắp theo ${ten}`}
            // Bấm cột đang sắp là đảo chiều; cột khác thì bắt đầu tăng dần.
            onClick={() => s.onSort(khoa, dang && s.direction === 'asc' ? 'desc' : 'asc')}>
      {ten}{dang && <b aria-hidden="true">{s.direction === 'asc' ? ' ▲' : ' ▼'}</b>}
    </button>
  )
}

export function ListHead({ left, right, mid, sort }: {
  left: string; right: string
  /** Nhãn cột giữa (nếu dòng có cột giữa). */
  mid?: string
  sort?: HeadSort
}) {
  return (
    <div className={`lst__hd ${mid ? 'has-mid' : ''}`}>
      {sort ? <NutSap ten={left} khoa={sort.left} s={sort} /> : <span>{left}</span>}
      {mid && <span>{mid}</span>}
      {sort ? <NutSap ten={right} khoa={sort.right} s={sort} /> : <span>{right}</span>}
    </div>
  )
}

export function Row({ color, title, ma, sub, mid, value, tone, missing, ticked, onTick, onClick }: {
  color?: string
  title: string
  /** `title` là mã model: đánh dấu cho hiệu ứng chuyển app (đảo ký tự). */
  ma?: boolean
  sub?: string | null
  /** Cột giữa (thông số). `undefined` = dòng không có cột giữa; '' = cột giữa trống. */
  mid?: string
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
      className={`lrow ${missing ? 'is-missing' : ''} ${mid !== undefined ? 'has-mid' : ''}`}
      style={color ? { ['--bc' as string]: color } : undefined}
      onClick={onClick}
      // Không có SKU nào để mở, nên không mở gì cả. Để nút bấm được rồi mở
      // một card rỗng là hứa một thứ không tồn tại.
      disabled={missing}
    >
      <span className="lrow__l">
        <span className="lrow__m">
          {color && <i aria-hidden="true" />}
          {ma ? <Ma>{title}</Ma> : title}
        </span>
        {sub ? <span className="lrow__s">{sub}</span> : null}
      </span>
      {mid !== undefined && <span className="lrow__mid" title={mid || undefined}>{mid}</span>}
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
          <b>Đã chọn {count(picked)}</b>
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
      {busy ? 'Đang tải…' : `Còn ${count(left)} dòng nữa`}
    </button>
  )
}

export function Note({ tone, children }: { tone: 'warn' | 'err'; children: ReactNode }) {
  return <p className={`lst__note lst__note--${tone}`}>{children}</p>
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="lst__empty">{children}</p>
}
