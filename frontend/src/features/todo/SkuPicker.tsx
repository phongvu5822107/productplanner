/** Gắn mã sản phẩm vào việc: gợi ý từ danh mục, hoặc dán nhiều mã một lúc.
 *
 *  Dán nhiều mã tách theo xuống dòng, phẩy, chấm phẩy, tab và đi qua `lookup_many`
 *  — mã nào không thấy được báo lại chứ không nuốt im lặng.
 */
import { useEffect, useRef, useState } from 'react'
import { X } from '@phosphor-icons/react'
import { api, ApiError } from '@/services/api'
import type { Product, TaskSku } from '@/services/types'

/** Tách chuỗi dán vào thành danh sách mã: xuống dòng, phẩy, chấm phẩy, tab — dán từ Excel
 *  ra tab, từ email hay ra phẩy, gõ tay ra xuống dòng. Không tách theo khoảng trắng: mã
 *  thật có khoảng trắng bên trong ("TGM1NE-160L/3300 160A"). */
function splitCodes(raw: string): string[] {
  return raw
    .split(/[\r\n,;\t]+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

const DEBOUNCE = 250

/** Chữ trên chip. Mã đã rời Excel vẫn gắn được; mã không còn trong DB (DB dựng lại) thì
 *  chỉ còn số — chip vẫn gỡ được. */
export function skuLabel(s: TaskSku): string {
  if (s.missing) return `mã #${s.sku_id} không còn`
  return s.present ? String(s.model) : `${s.model} · đã rời`
}

/** Chip mã: bấm mở card SKU (trừ mã không còn), ✕ gỡ khi có `onRemove`. */
export function SkuChip({ sku, onOpen, onRemove }: {
  sku: TaskSku
  onOpen?: (skuId: number) => void
  onRemove?: () => void
}) {
  const label = skuLabel(sku)
  return (
    <span className={`todo__sku ${sku.missing || !sku.present ? 'is-gone' : ''}`}>
      {sku.missing || !onOpen
        ? <span className="todo__sku-t">{label}</span>
        : <button type="button" className="todo__sku-t" onClick={() => onOpen(sku.sku_id)}>{label}</button>}
      {onRemove && (
        <button type="button" className="todo__sku-x" aria-label={`Gỡ ${label}`} onClick={onRemove}>
          <X size={10} weight="bold" aria-hidden="true" />
        </button>
      )}
    </span>
  )
}

const fromProduct = (p: Product): TaskSku =>
  ({ sku_id: p.sku_id, model: p.model, present: p.is_present !== 0, missing: false })

export function SkuPicker({ value, onChange, onOpenSku }: {
  value: TaskSku[]
  onChange: (next: TaskSku[]) => void
  onOpenSku?: (skuId: number) => void
}) {
  const [text, setText] = useState('')
  const [sug, setSug] = useState<Product[]>([])
  const [note, setNote] = useState<string | null>(null)
  const timer = useRef<number | null>(null)
  const seq = useRef(0)
  const have = new Set(value.map((s) => s.sku_id))

  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current) }, [])

  const add = (list: Product[]) => {
    const moi = list.filter((p) => !have.has(p.sku_id))
      .filter((p, i, a) => a.findIndex((x) => x.sku_id === p.sku_id) === i)
    if (moi.length) onChange([...value, ...moi.map(fromProduct)])
  }

  const onText = (v: string) => {
    setText(v)
    setNote(null)
    if (timer.current) window.clearTimeout(timer.current)
    const q = v.trim()
    if (q.length < 2) { seq.current++; setSug([]); return }
    timer.current = window.setTimeout(async () => {
      const my = ++seq.current
      try {
        const r = await api.search({ query: q, limit: 6 })
        if (my === seq.current) setSug(r.items)
      } catch { if (my === seq.current) setSug([]) }
    }, DEBOUNCE)
  }

  async function dan(raw: string) {
    const codes = splitCodes(raw)
    if (!codes.length) return
    if (timer.current) window.clearTimeout(timer.current)
    seq.current++
    setText(''); setSug([])
    try {
      const r = await api.lookupMany(codes)
      add(r.items.map((h) => h.product))
      setNote(r.missing.length ? `Không thấy: ${r.missing.join(', ')}` : null)
    } catch (e: unknown) {
      setNote(e instanceof ApiError ? e.message : String(e))
    }
  }

  const goi = sug.filter((p) => !have.has(p.sku_id))
  return (
    <div className="todo__skus">
      {value.length > 0 && (
        <div className="todo__chips">
          {value.map((s) => (
            <SkuChip key={s.sku_id} sku={s} onOpen={onOpenSku}
                     onRemove={() => onChange(value.filter((x) => x.sku_id !== s.sku_id))} />
          ))}
        </div>
      )}
      <input className="todo__in" type="text" value={text} autoComplete="off"
             aria-label="Gắn mã" placeholder="Gắn mã sản phẩm — gõ để tìm, hoặc dán nhiều mã"
             onChange={(e) => onText(e.target.value)}
             onPaste={(e) => {
               const t = e.clipboardData.getData('text')
               if (/[\r\n,;\t]/.test(t.trim())) { e.preventDefault(); void dan(t) }
             }}
             onKeyDown={(e) => {
               // Enter ở đây là "gắn mã", không phải "lưu cả việc".
               if (e.key === 'Enter') { e.preventDefault(); void dan(text) }
             }} />
      {goi.length > 0 && (
        <ul className="todo__sug" role="listbox" aria-label="Gợi ý mã">
          {goi.map((p) => (
            <li key={p.sku_id} role="option" aria-selected="false" className="todo__opt"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => { add([p]); setText(''); setSug([]); seq.current++ }}>
              <span className="mono">{p.model}</span>
              {p.product_name ? <span className="todo__dim"> {p.product_name as string}</span> : null}
            </li>
          ))}
        </ul>
      )}
      {note && <p className="todo__note" role="status">{note}</p>}
    </div>
  )
}
