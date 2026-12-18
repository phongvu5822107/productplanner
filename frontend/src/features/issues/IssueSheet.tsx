/** Hai danh sách cần xử lý, nổi đè lên trống xoay.
 *
 *  Trước đây chúng là hai mặt của trống. Việc thường ngày giờ là tồn kho và
 *  hai danh sách dọn dữ liệu này không đáng chiếm hai mặt — nhưng cũng không
 *  xoá được: cảnh báo trùng mã là kênh DUY NHẤT báo rằng Excel có dòng bị
 *  clone bỏ qua. `model_norm` là UNIQUE nên trong DB vĩnh viễn không có dòng
 *  trùng nào; con số thật chỉ nằm trong `run_warnings`.
 */
import { useCallback, useEffect, useState } from 'react'
import { X } from '@phosphor-icons/react'
import { api, ApiError } from '@/services/api'
import { useApp } from '@/app/store'
import { ErrorState, Spinner } from '@/components/Bits'
import { Empty, ListHead, LoadMore, Note, Row } from '@/components/List'
import { brandVar } from '@/services/brands'
import { count, pct, when } from '@/services/format'
import { Ngay, So } from '@/components/Vfx'
import type { Duplicates, MissingItem } from '@/services/types'
import { useBackClose } from '@/services/useBackClose'
import { useNarrow } from '@/services/useNarrow'
import './issues.css'

export type IssueKind = 'price' | 'dup'

const PAGE = 40
const TITLE: Record<IssueKind, string> = { price: 'Thiếu Giá List', dup: 'Trùng mã' }

/** Lấy số dòng đã thắng ra khỏi câu cảnh báo "Trùng với dòng 1198, ...". */
function winner(detail: string | null): string {
  const m = detail?.match(/dòng\s+(\d+)/i)
  return m ? m[1] : '—'
}

export function IssueSheet({ kind, onOpen, onClose, escLocked = false }: {
  kind: IssueKind
  onOpen: (sku: number) => void
  onClose: () => void
  /** Card SKU đang mở đè lên: nhường phím Esc cho nó. */
  escLocked?: boolean
}) {
  const { overview, dataVersion } = useApp()
  const narrow = useNarrow()
  const [items, setItems] = useState<MissingItem[]>([])
  const [total, setTotal] = useState(0)
  const [dup, setDup] = useState<Duplicates | null>(null)
  const [loading, setLoading] = useState(true)
  const [more, setMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async (offset: number) => {
    try {
      if (kind === 'price') {
        const r = await api.missingPrice(PAGE, offset)
        setTotal(r.total)
        setItems((prev) => (offset === 0 ? r.items : [...prev, ...r.items]))
      } else {
        const r = await api.duplicates()
        setDup(r); setTotal(r.count)
      }
      setError(null)
    } catch (e: unknown) {
      setError(e instanceof ApiError ? e.message : String(e))
    } finally { setLoading(false); setMore(false) }
  }, [kind])

  useEffect(() => { setLoading(true); void load(0) }, [load, dataVersion])

  // Esc đóng. Chặn lan lên trên để nó không đồng thời xoá ô tìm kiếm.
  //
  // Đứng im khi card SKU đang mở đè lên. Hai handler cùng gắn capture-phase
  // trên `document`, và `stopPropagation` KHÔNG chặn listener khác trên cùng
  // một node — nên không thể nhường bằng cách chặn sự kiện, phải nhường bằng
  // cách không nghe.
  useEffect(() => {
    if (escLocked) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { e.stopPropagation(); onClose() }
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [onClose, escLocked])

  // Điện thoại: nút Back đóng lớp nổi. Card mở đè lên thì Back đóng card
  // trước (mục history của card nằm trên), lần Back sau mới tới lớp này.
  useBackClose(true, onClose, narrow)

  const onScrim = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose()
  }, [onClose])

  const sum = overview?.missing_price
  const top = sum?.by_brand[0]
  const worst = sum?.by_brand.find((b) => b.missing === b.total)

  return (
    <div className="scrim is-on" onClick={onScrim} role="presentation">
      <div className="isheet" role="dialog" aria-modal="true" aria-label={TITLE[kind]}>
        <button type="button" className="isheet__x" onClick={onClose} aria-label="Đóng">
          <X size={13} weight="bold" />
        </button>

        <section className="panel">
          <div className="panel__hd">
            <div className="panel__top">
              <h2 className="panel__t">{TITLE[kind]}</h2>
              <span className={`panel__n panel__n--${kind === 'price' ? 'warn' : 'err'}`} data-vfx="so">
                {count(total)}
              </span>
              <span className="panel__sub">
                {kind === 'price'
                  ? (overview ? <><So>{pct(total, overview.totals.total)}</So> danh mục</> : '')
                  : (dup?.started_at ? <Ngay>{when(dup.started_at)}</Ngay> : 'lần clone gần nhất')}
              </span>
            </div>
          </div>

          <div className="panel__bd">
            {loading && <Spinner />}
            {!loading && error && <ErrorState message={error} onRetry={() => void load(0)} />}

            {!loading && !error && kind === 'price' && items.length === 0 && (
              <Empty>Mọi SKU đang có đều đã có Giá List.</Empty>
            )}

            {!loading && !error && kind === 'price' && items.length > 0 && (
              <>
                <ListHead left="SKU" right="Hãng" />
                <div className="lst">
                  {items.map((it) => (
                    <Row
                      key={it.sku_id}
                      color={`var(${brandVar(it.brand)})`}
                      title={it.model}
                      ma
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

            {!loading && !error && kind === 'dup' && dup && dup.items.length === 0 && (
              <Empty>
                Không dòng nào bị bỏ qua ở lần clone gần nhất.<br />
                Mọi mã trong Excel đều là duy nhất.
              </Empty>
            )}

            {!loading && !error && kind === 'dup' && dup && dup.items.length > 0 && (
              <>
                <ListHead left="Dòng bị bỏ qua" right="Trùng với" />
                <div className="lst">
                  {dup.items.map((d) => (
                    <Row
                      key={d.id}
                      title={`dòng ${d.excel_row ?? '—'}`}
                      sub={d.model}
                      value={`dòng ${winner(d.detail)}`}
                      tone="err"
                    />
                  ))}
                </div>
                {/* Đây là loại lỗi tool không tự chữa được, nên phải nói rõ ai chữa. */}
                <Note tone="err">
                  Dòng trên thắng, dòng dưới bị bỏ qua. {count(dup.items.length)} dòng
                  này cần sửa trong Excel, tool chỉ đọc nên không tự xử lý được.
                </Note>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
