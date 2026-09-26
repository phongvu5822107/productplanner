/** Giả lập tầng API bằng cách chặn fetch.
 *
 *  Chặn ở fetch chứ không mock module `api`: như vậy bộ test đi qua đúng đoạn
 *  mã chuẩn hoá lỗi và phân tích JSON mà bản thật dùng. Mock ở tầng cao hơn sẽ
 *  bỏ sót đúng những lỗi hay xảy ra nhất.
 */
import { vi } from 'vitest'
import * as fx from './fixtures'
import type { Product, SortDir, StockChange, StockItem } from '@/services/types'

export interface FakeServer {
  calls: { name: string; payload: Record<string, unknown> }[]
  last: (name: string) => Record<string, unknown> | undefined
  names: () => string[]
  fail: (name: string, message: string, status?: number) => void
  /** Trạng thái Tailscale giả: `on` hiện tại và link. */
  tailscale: { on: boolean; url: string; problem: string | null }
  setProducts: (list: Product[]) => void
  cloneResult: (status: string, extra?: Record<string, unknown>) => void
  setUiSettings: (v: Record<string, unknown>) => void
  setRunDetailChanges: (list: unknown[]) => void
  setStock: (items: StockItem[]) => void
  setStockHistory: (list: StockChange[]) => void
  setDuplicates: (d: typeof fx.duplicates) => void
  /** Trả lời chậm `ms` cho mọi lời gọi `name` thoả `when` — để dựng cảnh
   *  response cũ về SAU response mới. */
  slow: (name: string, ms: number, when?: (p: Record<string, unknown>) => boolean) => void
}

export function installServer(): FakeServer {
  const calls: FakeServer['calls'] = []
  const failures = new Map<string, { message: string; status: number }>()
  const tailscale = { on: false, url: 'https://may-nha.tail1234.ts.net', problem: null as string | null }
  let items = [...fx.products]
  let clone: Record<string, unknown> = { status: 'OK', run_id: 5 }
  let ui: Record<string, unknown> = {}
  let dups = fx.duplicates
  let runChanges: unknown[] | null = null
  let stockItems = [...fx.stockPage.items]
  let stockHist = [...fx.stockHistory]
  const slows: { name: string; ms: number; when: (p: Record<string, unknown>) => boolean }[] = []

  function sorted(order: string, dir: SortDir) {
    const out = [...items]
    out.sort((a, b) => {
      const av = a[order] as string | number | null
      const bv = b[order] as string | number | null
      const ae = av === null || av === undefined || av === ''
      const be = bv === null || bv === undefined || bv === ''
      if (ae !== be) return ae ? 1 : -1                 // ô trống luôn xuống cuối
      if (ae && be) return String(a.model).localeCompare(String(b.model))
      const cmp = typeof av === 'number' && typeof bv === 'number'
        ? av - bv : String(av).localeCompare(String(bv))
      return dir === 'desc' ? -cmp : cmp
    })
    return out
  }

  const H: Record<string, (p: Record<string, unknown>) => unknown> = {
    meta: () => fx.meta,
    status: () => fx.status,
    facets: () => fx.facets,
    overview: () => fx.overview,
    missing_price: (p) => {
      const off = (p.offset as number) ?? 0
      const lim = (p.limit as number) ?? 40
      return { ...fx.missingPage, limit: lim, offset: off,
               items: fx.missingPage.items.slice(off, off + lim) }
    },
    duplicates: () => dups,
    stock: (p) => {
      const q = String(p.q ?? '').toLowerCase()
      const f = (p.filters ?? {}) as Record<string, string>
      const order = (p.order as string) ?? 'total'
      const dir = (p.direction as SortDir) ?? 'desc'
      const key = ({ total: 'stock_total', mb: 'stock_mb', mn: 'stock_mn',
                     model: 'model', brand: 'brand' } as
        Record<string, keyof StockItem>)[order] ?? 'stock_total'
      let list = [...stockItems]
      if (q) list = list.filter((d) => `${d.model} ${d.product_name ?? ''}`.toLowerCase().includes(q))
      if (f.brand) list = list.filter((d) => d.brand === f.brand)
      list.sort((a, b) => {
        const av = a[key], bv = b[key]
        if ((av === null) !== (bv === null)) return av === null ? 1 : -1
        if (av === null || bv === null) return a.model.localeCompare(b.model)
        const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv))
        return dir === 'desc' ? -cmp : cmp
      })
      const off = (p.offset as number) ?? 0
      const lim = (p.limit as number) ?? 40
      return { total: list.length, limit: lim, offset: off, order, direction: dir,
               items: list.slice(off, off + lim) }
    },
    search: (p) => {
      const q = String(p.query ?? '').toLowerCase()
      const f = (p.filters ?? {}) as Record<string, string>
      let list = sorted((p.order as string) ?? 'model', (p.direction as SortDir) ?? 'asc')
      if (q) list = list.filter((d) =>
        `${d.model} ${d.product_name ?? ''}`.toLowerCase().includes(q))
      if (f.brand) list = list.filter((d) => d.brand === f.brand)
      if (f.missing) list = list.filter((d) => d[f.missing] === null)
      const off = (p.offset as number) ?? 0
      const lim = (p.limit as number) ?? 60
      return { total: list.length, limit: lim, offset: off,
               order: p.order ?? 'model', direction: p.direction ?? 'asc',
               items: list.slice(off, off + lim) }
    },
    product: (p) => ({
      product: items.find((x) => x.sku_id === p.sku_id) ?? items[0],
      history: [{
        id: 1, model_norm: 'MV520G14T075B', change_type: 'VALUE',
        column_key: 'fob_usd', column_label: 'FOB',
        old_value: '86,00', new_value: '88,20', started_at: '2026-08-27T14:01:55',
      }],
      stock_history: stockHist,
    }),
    lookup_many: (p) => {
      const asked = ((p.models as string[]) ?? []).map((m) => String(m).trim()).filter(Boolean)
      const seen = new Set<string>(); const dupes: string[] = []; const uniq: string[] = []
      for (const m of asked) {
        const k = m.toUpperCase().replace(/\s+/g, '')
        if (seen.has(k)) { dupes.push(m); continue }
        seen.add(k); uniq.push(m)
      }
      const rows: unknown[] = []; const found: unknown[] = []; const missing: string[] = []
      for (const m of uniq) {
        const k = m.toUpperCase().replace(/\s+/g, '')
        const hit = items.find((d) => String(d.model).toUpperCase().replace(/\s+/g, '') === k)
        // `rows` giữ ĐÚNG thứ tự đã dán, kể cả mã không tìm thấy.
        rows.push({ input: m, product: hit ?? null })
        if (hit) found.push({ input: m, product: hit }); else missing.push(m)
      }
      return { asked: uniq.length, rows, items: found, missing, duplicates: dupes, overflow: 0 }
    },
    runs: () => ({ items: [fx.run] }),
    run_detail: () => ({
      run: fx.run,
      changes: runChanges ?? [{ id: 1, model: 'MV520G1-4T0.75B', model_norm: 'MV520G14T075B',
                  change_type: 'VALUE', column_key: 'fob_usd', column_label: 'FOB',
                  old_value: '86,00', new_value: '88,20' }],
      warnings: [], schema: [],
    }),
    clone_now: () => ({ run: clone }),
    set_source: (p) => ({ source_path: p.source_path }),
    // Đếm dòng ở đây để test khẳng định được "xuất TOÀN BỘ khớp" chứ không
    // phải 60 dòng đang hiện — bản thật cũng chạy lại truy vấn không giới hạn.
    export: (p) => {
      const ids = p.sku_ids as number[] | undefined
      const models = p.models as string[] | undefined
      let rows = items.length
      let missing = 0
      if (ids) rows = ids.length
      else if (models) {
        const co = models.filter((m) => items.some((d) =>
          String(d.model).toUpperCase().replace(/\s+/g, '') ===
          m.toUpperCase().replace(/\s+/g, '')))
        rows = models.length
        missing = models.length - co.length
      }
      return { file: 'ketqua-260904.xlsx', rows, missing }
    },
    open_export: () => ({ ok: true }),
    ui_settings: () => ({ values: ui }),
    tailscale_status: () => ({ on: tailscale.on, url: tailscale.on ? tailscale.url : null,
                               problem: tailscale.on ? null : tailscale.problem }),
    tailscale_on: () => { tailscale.on = true; return { on: true, url: tailscale.url } },
    tailscale_off: () => { tailscale.on = false; return { on: false } },
    ui_settings_set: (p) => ({ values: (p.values as Record<string, unknown>) ?? {} }),
  }

  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const name = String(url).replace(/^api\//, '')
    const payload = init?.body ? JSON.parse(String(init.body)) : {}
    calls.push({ name, payload })
    const fail = failures.get(name)
    if (fail) return new Response(JSON.stringify({ error: fail.message }), { status: fail.status })
    const fn = H[name]
    if (!fn) return new Response(JSON.stringify({ error: 'không có' }), { status: 404 })
    // Tính kết quả TRƯỚC rồi mới trễ: đúng như ngoài đời — server đã trả lời,
    // chỉ là câu trả lời về muộn, và có thể đã cũ khi tới nơi.
    const body = JSON.stringify(fn(payload))
    const cham = slows.find((s) => s.name === name && s.when(payload))
    if (cham) await new Promise((r) => setTimeout(r, cham.ms))
    return new Response(body, { status: 200 })
  }))

  return {
    calls,
    last: (n) => [...calls].reverse().find((c) => c.name === n)?.payload,
    names: () => calls.map((c) => c.name),
    fail: (n, m, status = 500) => { failures.set(n, { message: m, status }) },
    tailscale,
    setProducts: (l) => { items = [...l] },
    cloneResult: (s, extra) => { clone = { status: s, ...extra } },
    setUiSettings: (v) => { ui = { ...v } },
    setRunDetailChanges: (l) => { runChanges = l },
    setStock: (l) => { stockItems = [...l] },
    slow: (name, ms, when = () => true) => { slows.push({ name, ms, when }) },
    setStockHistory: (l) => { stockHist = [...l] },
    setDuplicates: (d) => { dups = d },
  }
}
