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
import { useApp } from '@/app/store'
import type { SearchFilters, SortDir } from '@/services/types'
import './filterbar.css'

/** Cột đáng đưa vào bộ lọc "ô trống". Liệt kê cả 47 cột biến ô chọn thành một
 *  danh sách không ai đọc hết. */
export const MISSING_KEYS =
  ['list_price', 'fob_usd', 'price_dealer', 'cost_vnd', 'specs', 'catalogue', 'sale_status']

/** Khoá sắp xếp của khung Kết quả. */
export const SEARCH_SORT = ['model', 'list_price', 'fob_usd', 'price_dealer', 'brand']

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

export function FilterBar({
  filters, onPatch, order, direction, onSort, sortKeys,
}: Props) {
  const { meta, facets } = useApp()
  const label = (k: string) =>
    meta?.columns.find((c) => c.key === k)?.full_label ?? k
  const opts: SortOpt[] = sortKeys.map((k) =>
    typeof k === 'string' ? { key: k, label: label(k) } : k)

  return (
    <div className="filters">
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
    </div>
  )
}
