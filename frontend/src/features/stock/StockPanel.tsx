/** Khung Tồn kho: tồn hiện tại theo model, hai miền và Tổng.
 *
 *  Chỉ hiện trạng thái hiện tại. Lịch sử đổi tồn kho nằm trong card từng SKU
 *  — người dùng hỏi "mã này còn bao nhiêu" nhiều hơn "hôm qua mã nào đổi".
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { X } from '@phosphor-icons/react'
import { api, ApiError } from '@/services/api'
import { useApp } from '@/app/store'
import { ErrorState, Spinner } from '@/components/Bits'
import { Empty, LoadMore } from '@/components/List'
import { FilterBar } from '@/components/FilterBar'
import { brandVar } from '@/services/brands'
import { count, num } from '@/services/format'
import type { SearchFilters, SortDir, StockItem, StockOrder } from '@/services/types'
import './stock.css'
import { Panel } from '@/components/Panel'
import { IconKhung } from '@/design/icons'

const PAGE = 40
const DEBOUNCE = 250

const COLS: { key: StockOrder; label: string }[] = [
  { key: 'brand', label: 'Hãng' },
  { key: 'model', label: 'Model' },
  { key: 'mb', label: 'MB' },
  { key: 'mn', label: 'MN' },
  { key: 'total', label: 'Tổng' },
]

/** Cùng danh sách, cùng thứ tự với COLS: ô chọn "Sắp" và việc bấm tiêu đề cột
 *  là hai đường vào MỘT trạng thái, không phải hai cơ chế. Tách ra hai danh
 *  sách là để chúng lệch nhau lúc nào không biết. */
const SORT_OPTS = COLS.map((c) => ({ key: c.key, label: c.label }))

function cell(v: number | null): string {
  return v === null || v === undefined ? '—' : num(v)
}

/** Lệnh "mở Tồn kho với bộ lọc này" từ nơi khác (biểu đồ Trạng thái). `n`
 *  tăng mỗi lần bấm, để bấm lại cùng một dòng vẫn là một lệnh mới. */
export interface StockPreset { filters: SearchFilters; n: number }

export function StockPanel({ onOpen, preset, onPresetDone }: {
  onOpen: (sku: number) => void
  preset?: StockPreset
  /** Gọi sau khi đã áp `preset`, để App xoá nó. Không xoá thì panel dựng lại
   *  (Boundary reset, khởi động lại) áp lại lệnh cũ, đè bộ lọc đặt sau đó. */
  onPresetDone?: (n: number) => void
}) {
  const { overview, dataVersion } = useApp()
  const [items, setItems] = useState<StockItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [more, setMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [text, setText] = useState('')
  const [q, setQ] = useState('')
  const [order, setOrder] = useState<StockOrder>('total')
  const [direction, setDirection] = useState<SortDir>('desc')
  const [filters, setFilters] = useState<SearchFilters>({})
  const timer = useRef<number | null>(null)

  // Giá trị rỗng nghĩa là BỎ khoá đó, không phải lọc theo chuỗi rỗng.
  const patch = useCallback((pch: Partial<SearchFilters>) => {
    setFilters((f) => {
      const next = { ...f, ...pch }
      for (const k of Object.keys(next) as (keyof SearchFilters)[]) {
        if (!next[k]) delete next[k]
      }
      return next
    })
  }, [])

  // Chỉ response của lời gọi MỚI NHẤT được ghi. Gõ "abc" rồi bấm biểu đồ
  // khi request "abc" còn đang chạy: nếu nó về sau, nó sẽ đè danh sách vừa
  // lọc bằng kết quả của một từ khoá đã bị xoá.
  const seq = useRef(0)
  const load = useCallback(async (offset: number) => {
    const my = ++seq.current
    try {
      const r = await api.stock({ q: q || undefined, order, direction,
                                  filters, limit: PAGE, offset })
      if (my !== seq.current) return
      setTotal(r.total)
      setItems((prev) => (offset === 0 ? r.items : [...prev, ...r.items]))
      setError(null)
    } catch (e: unknown) {
      if (my !== seq.current) return
      setError(e instanceof ApiError ? e.message : String(e))
    } finally {
      if (my === seq.current) { setLoading(false); setMore(false) }
    }
  }, [q, order, direction, filters])

  useEffect(() => { setLoading(true); void load(0) }, [load, dataVersion])

  // Lệnh từ biểu đồ THAY toàn bộ trạng thái lọc: từ khoá, timer gõ dở, bộ
  // lọc cũ. Giữ lại cái nào thì số dòng hiện ra lệch với số trên biểu đồ.
  useEffect(() => {
    if (!preset) return
    if (timer.current) window.clearTimeout(timer.current)
    setText('')
    setQ('')
    setFilters(preset.filters)
    onPresetDone?.(preset.n)
  }, [preset, onPresetDone])

  // Debounce ô lọc: gõ từng chữ không bắn từng request.
  const onText = (v: string) => {
    setText(v)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setQ(v.trim()), DEBOUNCE)
  }
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current) }, [])

  const sortBy = (key: StockOrder) => {
    if (key === order) setDirection((d) => (d === 'desc' ? 'asc' : 'desc'))
    else { setOrder(key); setDirection(key === 'model' || key === 'brand' ? 'asc' : 'desc') }
  }

  const s = overview?.stock
  const empty = !loading && !error && items.length === 0
  // Đang lọc (chữ hoặc ô lọc): ô số và dòng phụ nói về danh sách ĐÃ lọc, không phải cả kho.
  const loc = q !== '' || Object.keys(filters).length > 0
  const chiHang = q === '' && Object.keys(filters).length === 1 && !!filters.brand

  return (
    <Panel>
      <div className="panel__hd">
        {/* Cùng cấu trúc với khung Kết quả: hàng trên là tiêu đề cộng điều
            khiển phụ, hàng dưới đúng năm ô lọc. Ô lọc chữ đứng ở chỗ hai nút
            Xuất/Xoá đứng bên Kết quả. */}
        <div className="panel__top">
          <IconKhung id="stock" />
          <h2 className="panel__t">Tồn kho</h2>
          <span className="panel__n" data-vfx="so">{count(loc ? total : s?.skus ?? 0)}</span>
          {/* Câu một số (đang lọc) chạy số cả câu; câu tóm tắt ba số giữ nguyên (một nút chữ chỉ chạy được một số). */}
          <span className="panel__sub" data-vfx={loc ? 'so' : undefined}>
            {loc
              ? chiHang ? `${filters.brand}: ${count(total)} mã có ô tồn` : `${count(total)} mã khớp bộ lọc`
              : s ? `${count(s.skus)} SKU có hàng · Miền Bắc ${num(s.total_mb)} · Miền Nam ${num(s.total_mn)}` : ''}
          </span>
          {filters.stock === 'has' && (
            <button type="button" className="stk__chip"
                    onClick={() => patch({ stock: undefined })}
                    aria-label="Bỏ lọc có tổng tồn">
              Có tổng tồn <X size={11} weight="bold" aria-hidden="true" />
            </button>
          )}
          <input
            className="stk__q"
            type="search"
            value={text}
            onChange={(e) => onText(e.target.value)}
            placeholder="Lọc theo model hoặc tên"
            aria-label="Lọc tồn kho"
          />
        </div>
        <FilterBar filters={filters} onPatch={patch} order={order}
                   direction={direction}
                   onSort={(o, d) => { setOrder(o as StockOrder); setDirection(d) }}
                   sortKeys={SORT_OPTS} />
      </div>

      <div className="panel__bd">

        {loading && <Spinner />}
        {!loading && error && <ErrorState message={error} onRetry={() => void load(0)} />}

        {empty && (
          <Empty>
            {q
              ? 'Không có model khớp.'
              : Object.keys(filters).length > 0
                ? 'Không có SKU nào khớp bộ lọc.'
                : 'Chưa có dữ liệu tồn kho — ba cột Miền Bắc / Miền Nam / Tổng tồn kho trong Excel đang trống.'}
          </Empty>
        )}

        {!loading && !error && items.length > 0 && (
          <>
            <table className="stk">
              <thead>
                <tr>
                  {COLS.map((c) => (
                    <th key={c.key}
                        className={c.key === 'model' || c.key === 'brand' ? '' : 'n'}
                        aria-sort={order === c.key ? (direction === 'asc' ? 'ascending' : 'descending') : undefined}>
                      <button
                        type="button"
                        className={`stk__sort ${order === c.key ? 'is-on' : ''}`}
                        onClick={() => sortBy(c.key)}
                      >
                        {c.label}{order === c.key ? (direction === 'asc' ? ' ↑' : ' ↓') : ''}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.sku_id} className="stk__row" onClick={() => onOpen(it.sku_id)}
                      tabIndex={0}
                      onKeyDown={(e) => { if (e.key === 'Enter') onOpen(it.sku_id) }}>
                    <td className="stk__b">
                      <i aria-hidden="true" style={{ ['--bc' as string]: `var(${brandVar(it.brand)})` }} />
                      <span className="stk__bn">{it.brand ?? '—'}</span>
                    </td>
                    <td><span className="stk__m" data-vfx="ma">{it.model}</span></td>
                    <td className="n mono" data-vfx="so">{cell(it.stock_mb)}</td>
                    <td className="n mono" data-vfx="so">{cell(it.stock_mn)}</td>
                    <td className="n mono stk__t" data-vfx="so">{cell(it.stock_total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <LoadMore
              left={total - items.length}
              busy={more}
              onClick={() => { setMore(true); void load(items.length) }}
            />
          </>
        )}
      </div>
    </Panel>
  )
}
