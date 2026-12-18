/** Card chi tiết SKU, nổi đè lên toàn bộ trống xoay.
 *
 *  Mặc định chỉ hiện bốn thứ: hãng · series, mã, tên, và Giá List. Phần còn
 *  lại thu gọn sau mũi tên ở góc phải phía dưới. Lý do: phần lớn SKU chỉ có dữ
 *  liệu ở khoảng một phần ba trong số 47 trường, mở hết ra là một trang toàn
 *  chữ "chưa có".
 *
 *  Trong phần mở rộng, nhóm trong `NHOM_THU_GON` (Giá nhập: FOB, chi phí nhập,
 *  giá NK, các % chi phí, giá vốn — dài và ít khi cần) cũng thu gọn sẵn sau
 *  tiêu đề bấm được. Mở card khác là thu gọn lại.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { CaretDown, Plus, X } from '@phosphor-icons/react'
import { useApp } from '@/app/store'
import { api, ApiError } from '@/services/api'
import { ErrorState, Pill, Spinner } from '@/components/Bits'
import { brandVar } from '@/services/brands'
import { cellText, num, when } from '@/services/format'
import { changeLabel, changeTone } from '@/services/runStatus'
import type { Change, Meta, Product, StockChange, Task, TaskSku } from '@/services/types'
import { useBackClose } from '@/services/useBackClose'
import { useNarrow } from '@/services/useNarrow'
import { nhanNhac } from '@/features/todo/nhan'
import { TaskSheet } from '@/features/todo/TaskSheet'
import { CopyBtn } from '@/components/CopyBtn'
import { Ma } from '@/components/Vfx'
import './card.css'

const HIDDEN_IN_HEAD = new Set(['brand', 'series', 'model', 'product_name', 'list_price'])
/** Nhóm thu gọn sẵn trong phần mở rộng (tên nhóm như app/columns.py GROUPS). */
const NHOM_THU_GON = new Set(['Giá nhập'])

/** Một cặp cũ→mới trong khối "Lịch sử tồn kho". Cặp không đổi in mờ để mắt
 *  chỉ dừng lại ở những cặp thật sự thay đổi. */
function Pair({ label, a, b }: { label: string; a: number | null; b: number | null }) {
  const same = a === b
  const f = (v: number | null) => (v === null || v === undefined ? '—' : num(v))
  return (
    <span className={`shist__p mono ${same ? 'muted' : ''}`}>
      {label} {f(a)} → {f(b)}
    </span>
  )
}

export function ProductCard({ meta, skuId, onClose, onOpenSku, onAddTodo }: {
  meta: Meta; skuId: number; onClose: () => void
  /** Mở card của một mã khác (chip mã trong card nhật ký). */
  onOpenSku: (skuId: number) => void
  /** "Thêm việc cho mã này": App đóng card, xoay sang Việc, card trống gắn sẵn mã. */
  onAddTodo: (sku: TaskSku) => void
}) {
  const { overview, setTodoSummary } = useApp()
  // todo.db không mở được thì overview.todo là null: khối việc và nút thêm việc ẩn hẳn.
  const coViec = !!overview?.todo
  const [product, setProduct] = useState<Product | null>(null)
  const [history, setHistory] = useState<Change[]>([])
  const [stockHist, setStockHist] = useState<StockChange[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  /** Nhóm thu-gọn-sẵn mà người dùng đã bấm mở, trong card đang xem. */
  const [moNhom, setMoNhom] = useState<Set<string>>(() => new Set())
  const [viec, setViec] = useState<Task[]>([])
  const [sheetId, setSheetId] = useState<number | null>(null)
  const seqViec = useRef(0)
  const skuNay = useRef(skuId)
  // Điện thoại: nút Back đóng card thay vì rời trang.
  useBackClose(true, onClose, useNarrow())

  useEffect(() => {
    let alive = true
    setLoading(true); setError(null); setOpen(false); setMoNhom(new Set())
    api.product(skuId)
      .then((r) => {
        if (alive) { setProduct(r.product); setHistory(r.history); setStockHist(r.stock_history ?? []) }
      })
      .catch((e: unknown) => {
        if (alive) setError(e instanceof ApiError ? e.message : String(e))
      })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [skuId])

  // Việc chưa xong gắn mã này. Lỗi thì coi như không có: card SKU không được hỏng vì
  // phần phụ này.
  // `napViec` bị card nhật ký giữ lại trong closure: ghi một dòng xong mới gọi `onChanged`,
  // mà lúc đó người dùng có thể đã bấm chip sang mã khác. Hàm cũ phải tự biết mình cũ.
  const napViec = useCallback(() => {
    if (skuNay.current !== skuId) return
    const my = ++seqViec.current
    const con = () => my === seqViec.current
    api.todoForSku(skuId)
      .then((r) => { if (con()) setViec(r.items) })
      .catch(() => { if (con()) setViec([]) })
  }, [skuId])

  useEffect(() => {
    skuNay.current = skuId
    setViec([]); setSheetId(null)
    if (coViec) napViec()
    return () => { seqViec.current++ }
  }, [skuId, coViec, napViec])

  // Esc đóng card. Chặn lan lên trên để nó không đồng thời xoá ô tìm kiếm. Đứng im khi
  // card nhật ký đang nổi trên nó: hai listener cùng capture trên `document`, nên
  // stopPropagation của bên kia không chặn được bên này — một cú Esc sẽ đóng cả hai.
  useEffect(() => {
    if (sheetId !== null) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { e.stopPropagation(); onClose() }
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [onClose, sheetId])

  const onScrim = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose()
  }, [onClose])

  const byKey = new Map(meta.columns.map((c) => [c.key, c]))
  const groups = meta.groups.map((g) => {
    const rows = g.keys.flatMap((k) => {
      if (HIDDEN_IN_HEAD.has(k)) return []
      const col = byKey.get(k)
      if (!col || !product) return []
      const text = cellText(product[k], col.kind)
      if (!text) return []
      return [{ key: k, label: col.label, kind: col.kind, text }]
    })
    return { title: g.title, rows }
  }).filter((g) => g.rows.length > 0)

  const price = product?.list_price as number | null | undefined

  return (
    <div className="scrim is-on" onClick={onScrim} role="presentation">
      <div className={`card ${open ? 'is-open' : ''}`} role="dialog" aria-modal="true"
           aria-label={product ? `Chi tiết ${product.model}` : 'Chi tiết SKU'}>
        <button type="button" className="card__x" onClick={onClose} aria-label="Đóng">
          <X size={13} weight="bold" />
        </button>

        {loading && <div className="card__hd"><Spinner /></div>}
        {!loading && error && <div className="card__hd"><ErrorState message={error} /></div>}

        {!loading && !error && product && (
          <>
            <div className="card__hd">
              <span className="card__brand"
                    style={{ ['--bc' as string]: `var(${brandVar(product.brand as string)})` }}>
                <i aria-hidden="true" />
                {(product.brand as string) || 'Chưa phân loại'}
                {product.brand ? <CopyBtn text={product.brand as string} label="Hãng" /> : null}
                {product.series ? ` · ${product.series as string}` : ''}
                {product.series ? <CopyBtn text={product.series as string} label="Series" /> : null}
              </span>

              <p className="card__m mono"><Ma>{product.model}</Ma><CopyBtn text={product.model} label="Model" /></p>
              {product.product_name ? (
                <p className="card__n">
                  {product.product_name as string}
                  <CopyBtn text={product.product_name as string} label="Tên sản phẩm" />
                </p>
              ) : null}

              <div className="card__price">
                <span className="card__pl">Giá List</span>
                {price ? (
                  <>
                    <span className="card__pv mono" data-vfx="so">{num(price)}</span>
                    <span className="card__pu">VNĐ</span>
                    <CopyBtn text={num(price)} label="Giá List" />
                  </>
                ) : (
                  <span className="card__pv card__pv--none">chưa có</span>
                )}
              </div>
            </div>

            {coViec && (
              <div className="card__todo">
                {viec.length > 0 && (
                  <>
                    <p className="card__gt">Việc liên quan</p>
                    <ul className="ctodo">
                      {viec.map((t) => {
                        const nhan = nhanNhac(t)
                        return (
                          <li key={t.id}>
                            <button type="button" className="ctodo__row" onClick={() => setSheetId(t.id)}>
                              <span className="ctodo__t">{t.title}</span>
                              {nhan && <span className={`todo__chip todo__chip--${t.group}`}>{nhan}</span>}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </>
                )}
                <button type="button" className="ctodo__add"
                        onClick={() => onAddTodo({
                          sku_id: product.sku_id as number, model: product.model as string,
                          present: product.is_present !== 0, missing: false,
                        })}>
                  <Plus size={12} weight="bold" aria-hidden="true" />
                  Thêm việc cho mã này
                </button>
              </div>
            )}

            <div className="card__more">
              {groups.map((g) => {
                const thuGon = NHOM_THU_GON.has(g.title)
                const mo = !thuGon || moNhom.has(g.title)
                return (
                <section className="card__grp" key={g.title}>
                  {thuGon ? (
                    <button type="button" className="card__gt card__gt--btn" aria-expanded={mo}
                            onClick={() => setMoNhom((s) => {
                              const n = new Set(s)
                              if (n.has(g.title)) n.delete(g.title)
                              else n.add(g.title)
                              return n
                            })}>
                      <span>{g.title}</span>
                      <CaretDown size={11} weight="bold" aria-hidden="true" />
                    </button>
                  ) : <p className="card__gt">{g.title}</p>}
                  {mo && <dl>
                    {g.rows.map((r) => (
                      <div className="kv" key={r.key}>
                        <dt>{r.label}</dt>
                        <dd className={r.kind === 'text' ? '' : 'n'}>
                          {r.text}<CopyBtn text={r.text} label={r.label} />
                        </dd>
                      </div>
                    ))}
                  </dl>}
                </section>
                )
              })}

              <section className={`card__grp ${stockHist.length ? '' : 'card__grp--last'}`}>
                <p className="card__gt">Lịch sử thay đổi</p>
                {history.length === 0 ? (
                  <p className="card__none">Chưa có thay đổi nào được ghi lại.</p>
                ) : (
                  <ul className="chist">
                    {history.slice(0, 20).map((h, i) => (
                      <li key={h.id ?? i}>
                        <span className="chist__t mono" data-vfx="ngay">
                          {when(h.started_at ?? h.changed_at, true)}
                        </span>
                        <Pill tone={changeTone(h.change_type)}>
                          {changeLabel(h.change_type)}
                        </Pill>
                        {h.change_type === 'VALUE' && (
                          <span className="chist__d mono">
                            {h.column_label ?? h.column_key}:{' '}
                            <span className="old">{h.old_value || 'trống'}</span>
                            {' → '}
                            <span className="new">{h.new_value || 'trống'}</span>
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {stockHist.length > 0 && (
                <section className="card__grp card__grp--last">
                  <p className="card__gt">Lịch sử tồn kho</p>
                  <ul className="chist">
                    {stockHist.slice(0, 20).map((h) => (
                      <li key={h.id}>
                        <span className="chist__t mono" data-vfx="ngay">{when(h.started_at ?? h.changed_at, true)}</span>
                        <span className="chist__d shist">
                          <Pair label="MB" a={h.old_mb} b={h.new_mb} />
                          <Pair label="MN" a={h.old_mn} b={h.new_mn} />
                          <Pair label="Tổng" a={h.old_total} b={h.new_total} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <div className="card__ft">
              <button type="button" className="card__exp" onClick={() => setOpen((o) => !o)}
                      aria-expanded={open}>
                {open ? 'Thu gọn' : 'Mở rộng'}
                <CaretDown size={12} weight="bold" />
              </button>
            </div>
          </>
        )}
      </div>
      {sheetId !== null && (
        <TaskSheet taskId={sheetId} above onClose={() => setSheetId(null)}
                   onOpenSku={(id) => { setSheetId(null); onOpenSku(id) }}
                   onChanged={() => {
                     napViec()
                     // Khung Việc nằm sau card này không biết vừa có gì đổi: kéo số
                     // "cần xử lý" mới về cho thanh đáy và ô Tổng quan ngay.
                     api.todoSummary().then(setTodoSummary).catch(() => {})
                   }} />
      )}
    </div>
  )
}
