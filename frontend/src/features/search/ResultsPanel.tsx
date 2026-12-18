import { Broom, DownloadSimple } from '@phosphor-icons/react'
import { ErrorState, Spinner } from '@/components/Bits'
import { Empty, ListHead, LoadMore, Row, TickAll } from '@/components/List'
import { FilterBar, SEARCH_SORT } from '@/components/FilterBar'
import { useNarrow } from '@/services/useNarrow'
import { brandVar } from '@/services/brands'
import { count, num } from '@/services/format'
import { So } from '@/components/Vfx'
import type { Product, SearchFilters, SortDir } from '@/services/types'
import type { useTick } from './useTick'
import { Panel } from '@/components/Panel'
import { IconKhung } from '@/design/icons'

/** Thông số gọn cho cột giữa: các cặp "khoá: giá trị" nối bằng " · ", bỏ phần
 *  Tiêu chuẩn (dài và gần như mã nào cũng giống nhau). */
export function thongSoGon(specs: unknown): string {
  if (typeof specs !== 'string' || !specs.trim()) return ''
  return specs.split('|').map((x) => x.trim())
    .filter((x) => x && !/^tiêu chuẩn\b/i.test(x)).join(' · ')
}

interface Props {
  query: string
  active: boolean
  items: Product[]
  total: number
  loading: boolean
  more: boolean
  error: string | null
  onMore: () => void
  onOpen: (sku: number) => void
  onClear: () => void
  onExport: () => void
  tick: ReturnType<typeof useTick>
  filters: SearchFilters
  onPatch: (p: Partial<SearchFilters>) => void
  order: string
  direction: SortDir
  onSort: (order: string, dir: SortDir) => void
}

export function ResultsPanel({
  query, active, items, total, loading, more, error, onMore, onOpen, onClear, onExport, tick,
  filters, onPatch, order, direction, onSort,
}: Props) {
  // Điện thoại không xuất file — và tick chỉ phục vụ xuất, nên cũng bỏ.
  const narrow = useNarrow()
  return (
    <Panel>
      <div className="panel__hd">
        {/* Hàng trên: tiêu đề và nút. Hàng dưới: NĂM ô lọc, không gì khác.
            Để tiêu đề chung lưới với ô lọc thì nó ăn mất hai cột và năm ô bị
            cắt thành 3 + 2 — đúng chỗ bố cục lệch ở mọi bề rộng ≥ 710px. */}
        <div className="panel__top">
          <IconKhung id="results" />
          <h2 className="panel__t">Kết quả</h2>
          <span className="panel__n" data-vfx="so">{count(total)}</span>
          <span className="panel__sub">{query ? `khớp “${query}”` : 'chưa tìm'}</span>
          {/* Xoá cả từ khoá lẫn bộ lọc, không chỉ xoá danh sách đang hiện. Xoá
              mỗi danh sách mà để bộ lọc nguyên thì lần gõ sau vẫn bị nó thu
              hẹp, và người dùng không hiểu vì sao kết quả thiếu. */}
          {items.length > 0 && !narrow && (
            <button type="button" className="panel__clear" onClick={onExport}
                    title="Xuất ra file Excel trong outputs/">
              <DownloadSimple size={13} aria-hidden="true" />
              Xuất <So>{tick.count > 0 ? count(tick.count) : count(total)}</So>
            </button>
          )}
          {active && (
            <button type="button" className="panel__clear" onClick={onClear}
                    title="Xoá từ khoá và mọi bộ lọc">
              <Broom size={13} aria-hidden="true" />
              Xoá
            </button>
          )}
        </div>
        <FilterBar filters={filters} onPatch={onPatch} order={order}
                   direction={direction} onSort={onSort} sortKeys={SEARCH_SORT} />
      </div>

      <div className="panel__bd">

        {loading && items.length === 0 && <Spinner label="Đang tra cứu" />}
        {error && <ErrorState message={error} />}

        {!error && !loading && items.length === 0 && !active && (
          <Empty>
            Gõ vào ô tìm kiếm phía trên.<br />
            Bấm một dòng để mở card chi tiết.
          </Empty>
        )}

        {!error && !loading && items.length === 0 && active && (
          <Empty>
            Không có SKU nào khớp{query ? ` “${query}”` : ''}.<br />
            Thử bớt ký tự hoặc nới bộ lọc.
          </Empty>
        )}

        {!error && items.length > 0 && (
          <>
            {!narrow && <TickAll
              total={items.length}
              picked={tick.count}
              onAll={() => tick.setAll(items.map((p) => p.sku_id))}
              onClear={tick.clear}
            />}
            <ListHead left="Mã" right="Giá List" mid={narrow ? undefined : 'Thông số'}
                      sort={{ left: 'model', right: 'list_price', order, direction, onSort }} />
            <div className="lst">
              {items.map((p) => {
                const price = p.list_price as number | null
                return (
                  <Row
                    key={p.sku_id}
                    color={`var(${brandVar(p.brand as string)})`}
                    title={p.model}
                    ma
                    sub={(p.product_name as string) || (p.series as string)}
                    mid={narrow ? undefined : thongSoGon(p.specs)}
                    value={price ? <So>{num(price)}</So> : 'chưa có giá'}
                    tone={price ? 'plain' : 'warn'}
                    ticked={!narrow && tick.picked.has(p.sku_id)}
                    onTick={narrow ? undefined : () => tick.toggle(p.sku_id)}
                    onClick={() => onOpen(p.sku_id)}
                  />
                )
              })}
            </div>
            <LoadMore left={total - items.length} busy={more} onClick={onMore} />
          </>
        )}
      </div>
    </Panel>
  )
}
