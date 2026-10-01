/** Hàng lọc, dùng chung cho khung Kết quả và khung Tồn kho.
 *
 *  Trước đây nó nằm cố định trong header, ngoài trống xoay. Giờ mỗi khung
 *  mang hàng lọc của riêng nó, với state riêng: đặt bộ lọc ở Kết quả không
 *  đụng tới Tồn kho và ngược lại.
 *
 *  Năm ô lọc giống hệt nhau ở hai khung vì chúng lọc trên CÙNG bảng
 *  `products` qua cùng một hàm `search._filters()`. Chỉ ô sắp xếp là khác:
 *  Kết quả sắp theo giá, Tồn kho sắp theo lượng tồn — nên khoá sắp xếp là
 *  tham số, không phải hằng số trong file này.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Funnel } from '@phosphor-icons/react'
import { useApp } from '@/app/store'
import { useBackClose } from '@/services/useBackClose'
import { useNarrow } from '@/services/useNarrow'
import type { SearchFilters, SortDir } from '@/services/types'
import './filterbar.css'

/** Cột đáng đưa vào bộ lọc "ô trống". Liệt kê cả 47 cột biến ô chọn thành một
 *  danh sách không ai đọc hết. */
export const MISSING_KEYS =
  ['list_price', 'fob_usd', 'price_dealer', 'cost_vnd', 'specs', 'catalogue', 'sale_status']

/** Khoá sắp xếp của khung Kết quả. */
export const SEARCH_SORT = ['model', 'list_price', 'fob_usd', 'price_dealer', 'brand']

/** Bộ lọc đang bật (không tính Sắp — sắp xếp không thu hẹp kết quả). */
export function activeCount(f: SearchFilters): number {
  return [f.brand, f.category, f.series, f.status, f.missing].filter(Boolean).length
}

export interface SortOpt { key: string; label: string }

interface Props {
  filters: SearchFilters
  onPatch: (p: Partial<SearchFilters>) => void
  order: string
  direction: SortDir
  onSort: (order: string, dir: SortDir) => void
  /** Khoá sắp xếp. Chuỗi thì lấy nhãn từ meta; object thì dùng nhãn cho sẵn
   *  (cột tồn kho không có trong meta.columns dưới tên người dùng hiểu). */
  sortKeys: (string | SortOpt)[]
}

export function FilterBar(props: Props) {
  return (
    <FilterShell count={activeCount(props.filters)}>
      <Fields {...props} />
    </FilterShell>
  )
}

/** Vỏ của hàng lọc. Màn hẹp: các ô chiếm ~¼ màn điện thoại, nên gom sau nút
 *  "Lọc · n" và mở thành tấm trượt từ dưới lên. Cùng một bộ ô, chỉ khác vỏ.
 *  Khung Việc dùng lại vỏ này với bộ ô của riêng nó (`cols` = số ô, để lưới
 *  chia đều). */
export function FilterShell({ count: n, cols, children }: {
  /** Số bộ lọc đang bật, hiện trên nút "Lọc · n". */
  count: number
  cols?: number
  children: ReactNode
}) {
  const narrow = useNarrow()
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const close = () => setOpen(false)
  useBackClose(open, close, narrow)

  // Đóng bằng cách nào cũng vậy (Xong, chạm nền, Esc, Back): trả focus về nút
  // Lọc — không để focus rơi về <body>.
  const daMo = useRef(false)
  useEffect(() => {
    if (open) { daMo.current = true; return }
    if (daMo.current) { daMo.current = false; btn.current?.focus() }
  }, [open])

  // Nới cửa sổ qua 700px khi tấm đang mở: tấm biến mất, hàng lọc hiện lại.
  useEffect(() => { if (!narrow) setOpen(false) }, [narrow])
  useEffect(() => {
    if (!open) return
    sheet.current?.focus()
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { e.stopPropagation(); setOpen(false) }
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [open])

  if (!narrow) return <div className={cols ? `filters filters--${cols}` : 'filters'}>{children}</div>
  return (
    <>
      <button ref={btn} type="button" className={`fbtn ${n ? 'is-on' : ''}`}
              onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open}>
        <Funnel size={14} aria-hidden="true" />
        {n ? `Lọc · ${n}` : 'Lọc'}
      </button>
      {open && createPortal(
        <div className="fsheet__scrim" role="presentation"
             onClick={(e) => { if (e.target === e.currentTarget) close() }}>
          <div ref={sheet} className="fsheet" role="dialog" aria-modal="true"
               aria-label="Bộ lọc" tabIndex={-1}>
            <div className="fsheet__hd">
              <span>Bộ lọc{n ? ` · ${n}` : ''}</span>
              <button type="button" className="fsheet__ok" onClick={close}>Xong</button>
            </div>
            <div className="filters filters--sheet">{children}</div>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}

function Fields({
  filters, onPatch, order, direction, onSort, sortKeys,
}: Props) {
  const { meta, facets } = useApp()
  const label = (k: string) =>
    meta?.columns.find((c) => c.key === k)?.full_label ?? k
  const opts: SortOpt[] = sortKeys.map((k) =>
    typeof k === 'string' ? { key: k, label: label(k) } : k)

  return (
    <>
      <select className="fsel" aria-label="Lọc theo hãng"
              value={filters.brand ?? ''} onChange={(e) => onPatch({ brand: e.target.value })}>
        <option value="">Mọi hãng</option>
        {facets?.brand.map((f) => (
          <option key={f.value} value={f.value}>{f.value} ({f.count})</option>
        ))}
      </select>

      <select className="fsel" aria-label="Lọc theo nhóm"
              value={filters.category ?? ''} onChange={(e) => onPatch({ category: e.target.value })}>
        <option value="">Mọi nhóm</option>
        {facets?.category.map((f) => (
          <option key={f.value} value={f.value}>{f.value} ({f.count})</option>
        ))}
      </select>

      <select className="fsel" aria-label="Lọc theo series"
              value={filters.series ?? ''} onChange={(e) => onPatch({ series: e.target.value })}>
        <option value="">Mọi series</option>
        {facets?.series.map((f) => (
          <option key={f.value} value={f.value}>{f.value} ({f.count})</option>
        ))}
      </select>

      <select className="fsel" aria-label="Lọc theo trạng thái"
              value={filters.status ?? ''} onChange={(e) => onPatch({ status: e.target.value })}>
        <option value="">Mọi trạng thái</option>
        {facets?.sale_status?.map((f) => (
          <option key={f.value} value={f.value}>{f.value} ({f.count})</option>
        ))}
      </select>

      <select className="fsel" aria-label="Lọc theo ô trống"
              value={filters.missing ?? ''} onChange={(e) => onPatch({ missing: e.target.value })}>
        <option value="">Ô trống: bỏ qua</option>
        {MISSING_KEYS.map((k) => <option key={k} value={k}>Ô trống: {label(k)}</option>)}
      </select>

      <select className="fsel" aria-label="Sắp xếp"
              value={`${order}|${direction}`}
              onChange={(e) => {
                const [o, d] = e.target.value.split('|')
                onSort(o, d as SortDir)
              }}>
        {opts.flatMap((o) => [
          <option key={`${o.key}|asc`} value={`${o.key}|asc`}>Sắp: {o.label} tăng</option>,
          <option key={`${o.key}|desc`} value={`${o.key}|desc`}>Sắp: {o.label} giảm</option>,
        ])}
      </select>
    </>
  )
}
