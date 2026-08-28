import { useCallback, useEffect, useState } from 'react'
import { api, ApiError } from '@/services/api'
import { useApp } from '@/app/store'
import { ErrorState, Spinner } from '@/components/Bits'
import { Empty, ListHead, LoadMore, Note, Row } from '@/components/List'
import { brandVar } from '@/services/brands'
import { count, pct } from '@/services/format'
import type { MissingItem } from '@/services/types'

const PAGE = 40

export function MissingPricePanel({ onOpen }: { onOpen: (sku: number) => void }) {
  const { overview, dataVersion } = useApp()
  const [items, setItems] = useState<MissingItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [more, setMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async (offset: number) => {
    try {
      const r = await api.missingPrice(PAGE, offset)
      setTotal(r.total)
      setItems((prev) => (offset === 0 ? r.items : [...prev, ...r.items]))
      setError(null)
    } catch (e: unknown) {
      setError(e instanceof ApiError ? e.message : String(e))
    } finally {
      setLoading(false); setMore(false)
    }
  }, [])

  useEffect(() => { setLoading(true); void load(0) }, [load, dataVersion])

  const sum = overview?.missing_price
  const top = sum?.by_brand[0]
  const worst = sum?.by_brand.find((b) => b.missing === b.total)

  return (
    <section className="panel">
      <div className="panel__hd">
        <h2 className="panel__t">Thiếu Giá List</h2>
        <span className="panel__n panel__n--warn">{count(total)}</span>
        <span className="panel__sub">
          {overview ? pct(total, overview.totals.present) + ' danh mục' : ''}
        </span>
      </div>

      <div className="panel__bd">
        {loading && <Spinner />}
        {!loading && error && <ErrorState message={error} onRetry={() => void load(0)} />}

        {!loading && !error && items.length === 0 && (
          <Empty>Mọi SKU đang có đều đã có Giá List.</Empty>
        )}

        {!loading && !error && items.length > 0 && (
          <>
            <ListHead left="SKU" right="Hãng" />
            <div className="lst">
              {items.map((it) => (
                <Row
                  key={it.sku_id}
                  color={`var(${brandVar(it.brand)})`}
                  title={it.model}
                  sub={it.product_name || it.series}
                  value={it.brand ?? '—'}
                  onClick={() => onOpen(it.sku_id)}
                />
              ))}
            </div>
            <LoadMore
              left={total - items.length}
              busy={more}
              onClick={() => { setMore(true); void load(items.length) }}
            />
            {/* Con số 124 tự nó không nói gì. Biết nó dồn vào đâu mới biết làm gì. */}
            {top && (
              <Note tone="warn">
                {count(top.missing)} trong số {count(total)} là {top.brand}
                {top.missing / top.total > .4 && `, gần một nửa hãng này`}.
                {worst && worst.brand !== top.brand &&
                  ` ${worst.brand} thiếu cả ${worst.total} trên ${worst.total}.`}
              </Note>
            )}
          </>
        )}
      </div>
    </section>
  )
}
