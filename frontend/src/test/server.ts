/** Giả lập tầng API bằng cách chặn fetch.
 *
 *  Chặn ở fetch chứ không mock module `api`: như vậy bộ test đi qua đúng đoạn
 *  mã chuẩn hoá lỗi và phân tích JSON mà bản thật dùng. Mock ở tầng cao hơn sẽ
 *  bỏ sót đúng những lỗi hay xảy ra nhất.
 */
import { vi } from 'vitest'
import * as fx from './fixtures'
import type {
  BomCheck, BomLesson, BomRun, BomStatus, DhLan, DhReview, PlDong, PlDongVao, PlKetQua,
  Overview, Product, SortDir, StockChange, StockItem, Task, TaskGroup, TaskInput, TaskLog, TodoSummary,
} from '@/services/types'

export interface FakeServer {
  calls: { name: string; payload: Record<string, unknown> }[]
  last: (name: string) => Record<string, unknown> | undefined
  names: () => string[]
  fail: (name: string, message: string, status?: number) => void
  /** Trạng thái Tailscale giả: `on` hiện tại và link. */
  tailscale: { on: boolean; url: string; problem: string | null }
  setProducts: (list: Product[]) => void
  cloneResult: (status: string, extra?: Record<string, unknown>) => void
  source: { path: string; pick: { path: string | null; ok?: boolean; error?: string } }
  setUiSettings: (v: Record<string, unknown>) => void
  setRunDetailChanges: (list: unknown[]) => void
  setStock: (items: StockItem[]) => void
  setStockHistory: (list: StockChange[]) => void
  setDuplicates: (d: typeof fx.duplicates) => void
  /** Thay kho việc giả (nhóm đã tính sẵn trong từng Task) và, nếu cần, nhật ký theo id việc
   *  (mới nhất trước). Mặc định: `fx.tasks`, chưa có nhật ký. */
  setTasks: (list: Task[], logs?: Record<number, TaskLog[]>) => void
  /** Ép `overview.todo` (null = todo.db không mở được). Mặc định: tính từ kho việc giả,
   *  như server tính từ todo.db — nên đổi việc là đổi cả số đếm của Tổng quan. */
  setOverviewTodo: (t: TodoSummary | null | undefined) => void
  /** Đè vài trường của `overview` (ví dụ `brands`) cho các lời gọi sau. */
  setOverview: (p: Partial<Overview>) => void
  /** Kết quả nhập TodoList.txt mà `todo_list` trả về ĐÚNG MỘT LẦN (như server). */
  setImportNote: (n: { imported: number; skipped: number } | null) => void
  /** Trả lời chậm `ms` cho mọi lời gọi `name` thoả `when` — để dựng cảnh
   *  response cũ về SAU response mới. */
  slow: (name: string, ms: number, when?: (p: Record<string, unknown>) => boolean) => void
  /** Khung BOM giả: test đổi thẳng các trường. `status` là thứ `bom_status` trả về. */
  bom: { check: BomCheck; status: BomStatus; lessons: BomLesson[]; history: BomRun[] }
  /** Khung Đặt hàng giả. `review` dựng kết quả từ payload (mặc định: `fx.dhReview`). */
  dh: { lichSu: DhLan[]; review: (p: Record<string, unknown>) => DhReview }
}

/** Master giả của khung P&L: mã chuẩn hoá → (model, giá vốn). */
const PL_MASTER: Record<string, { model: string; von: number }> = {
  'TGB1N-632PC63': { model: 'TGB1N-63 2P C63', von: 59600 },
}

/** Tính P&L giả — đủ để kiểm khung: khớp mã, SL trống = 1, tổng chỉ dòng tính được. */
function plTinh(p: Record<string, unknown>): PlKetQua {
  const so = (s: string) => (s.trim() === '' ? null : Number(s.replace(/[.,]/g, '')) || null)
  const dong: PlDong[] = (p.dong as PlDongVao[]).map((d, i) => {
    const m = PL_MASTER[d.ma.replace(/\s+/g, '').toUpperCase()]
    const sl = so(d.sl) ?? 1
    const gia = so(d.gia)
    const x: PlDong = { stt: i + 1, ma: d.ma, model: m?.model ?? null, hang: m ? 'Tengen' : null, sl, gia,
                        thanh_tien: null, gia_von: null, thanh_tien_von: null, trang_thai: 'tinh',
                        ghi_chu: null, lo: false }
    if (!m) return { ...x, trang_thai: 'khong_master', ghi_chu: 'Không có trong Master' }
    if (gia === null) return { ...x, trang_thai: 'chua_gia', ghi_chu: 'Chưa có giá báo' }
    return { ...x, thanh_tien: gia * sl, gia_von: m.von, thanh_tien_von: m.von * sl, lo: gia < m.von }
  })
  const ok = dong.filter((x) => x.trang_thai === 'tinh')
  const ban = ok.reduce((a, x) => a + x.thanh_tien!, 0)
  const von = ok.reduce((a, x) => a + x.thanh_tien_von!, 0)
  return {
    dong, chua_tinh: dong.length - ok.length, vat: 0.08,
    tong: { ban, von, vat_ban: ban * 0.08, vat_von: von * 0.08, ban_gom_vat: ban * 1.08,
            von_gom_vat: von * 1.08, profit: ban - von, pct: ban ? (ban - von) / ban : 0 },
  }
}

export function installServer(): FakeServer {
  const calls: FakeServer['calls'] = []
  const failures = new Map<string, { message: string; status: number }>()
  const tailscale = { on: false, url: 'https://may-nha.tail1234.ts.net', problem: null as string | null }
  let items = [...fx.products]
  let clone: Record<string, unknown> = { status: 'OK', run_id: 5 }
  const source: FakeServer['source'] = { path: fx.meta.source_path, pick: { path: null } }
  let ui: Record<string, unknown> = {}
  let dups = fx.duplicates
  let runChanges: unknown[] | null = null
  let stockItems = [...fx.stockPage.items]
  let stockHist = [...fx.stockHistory]
  const bom: FakeServer['bom'] = {
    check: { trang_thai: 'san_sang', phien_ban: '2.1.300', chi_tiet: 'Claude Code 2.1.300' },
    status: { ...fx.bomRanh },
    lessons: fx.bomLessons.map((b) => ({ ...b })),
    history: [fx.bomRun()],
  }
  const dh: FakeServer['dh'] = {
    lichSu: [fx.dhLan()],
    review: (p) => fx.dhReview((p.chon ?? {}) as Record<string, number>, Number(p.thang_plan ?? 11)),
  }
  let nextLan = 50
  const slows: { name: string; ms: number; when: (p: Record<string, unknown>) => boolean }[] = []

  // --- Kho việc giả: giữ đúng hình dạng Task của server, nhóm không tự tính lại ---
  let tasks: Task[] = fx.tasks.map((t) => ({ ...t }))
  let logs = new Map<number, TaskLog[]>()
  let nextTask = 100
  let nextLog = 1000
  let tick = 0
  /** updated_at / created_at mới, luôn tăng — đủ để test xung đột `updated_at`. */
  const stamp = () => {
    tick += 1
    return `2026-10-08T10:${String(Math.floor(tick / 60)).padStart(2, '0')}:${String(tick % 60).padStart(2, '0')}`
  }
  const THU_TU_NHOM: TaskGroup[] = ['overdue', 'due', 'soon', 'stale', 'other', 'done']
  const UU_TIEN = { high: 0, normal: 1, low: 2 }
  const khongDau = (x: string) =>
    x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
  /** Làm tươi log_count/last_log từ kho nhật ký khi việc có nhật ký trong kho. */
  const tuoi = (t: Task): Task => {
    const l = logs.get(t.id)
    if (!l) return t
    return { ...t, log_count: l.length,
             last_log: l[0] ? { text: l[0].text, created_at: l[0].created_at } : null }
  }
  const sapMacDinh = (list: Task[]) => [...list].sort((a, b) =>
    THU_TU_NHOM.indexOf(a.group) - THU_TU_NHOM.indexOf(b.group)
    || UU_TIEN[a.priority] - UU_TIEN[b.priority]
    || (a.due_date === null ? 1 : 0) - (b.due_date === null ? 1 : 0)
    || String(a.due_date ?? '').localeCompare(String(b.due_date ?? ''))
    || a.created_at.localeCompare(b.created_at) || a.id - b.id)
  const tomTat = (): TodoSummary => {
    const dem = { overdue: 0, due: 0, soon: 0, stale: 0 }
    let mo = 0
    for (const t of tasks) {
      if (t.status === 'done') continue
      mo += 1
      if (t.group in dem) dem[t.group as keyof typeof dem] += 1
    }
    return { ...dem, need: dem.overdue + dem.due, open: mo }
  }
  const chuaCo = { error: 'Không tìm thấy việc' }
  let todoOverview: TodoSummary | null | undefined
  let overviewPatch: Partial<Overview> = {}
  let importNote: { imported: number; skipped: number } | null = null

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
    meta: () => ({ ...fx.meta, source_path: source.path }),
    status: () => fx.status,
    facets: () => fx.facets,
    overview: () => ({ ...fx.overview, ...overviewPatch, todo: todoOverview === undefined ? tomTat() : todoOverview }),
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
      const khoa = (m: string) => m.toUpperCase().replace(/\s+/g, '')
      const raw = ((p.models as unknown[]) ?? []).map((m) => String(m ?? '').trim())
      const asked = raw.filter(Boolean)
      // `sl` (khung Review), như lookup_many_sl của server thật: KHÔNG gộp — mỗi dòng có mã là
      // một kết quả, đúng thứ tự, SL của chính dòng; trống → 1, "1,478" → 1478; không đọc được
      // hoặc ≤ 0 → sl_loi.
      const sl = Array.isArray(p.sl) ? (p.sl as unknown[]) : null
      if (sl) {
        const rows: unknown[] = []; const found: unknown[] = []; const missing: string[] = []
        raw.forEach((m, i) => {
          if (!m) return
          const s = sl[i]
          const x = s === null || s === undefined || String(s).trim() === '' ? 1
            : typeof s === 'number' ? s : Number(String(s).replace(/,/g, ''))
          const ok = Number.isFinite(x) && x > 0
          const hit = items.find((d) => khoa(String(d.model)) === khoa(m))
          rows.push({ input: m, product: hit ?? null, sl: ok ? x : 0, gop: 1, sl_loi: !ok })
          if (hit) found.push({ input: m, product: hit }); else missing.push(m)
        })
        return { asked: rows.length, rows, items: found, missing, duplicates: [], overflow: 0 }
      }
      const seen = new Set<string>(); const dupes: string[] = []; const uniq: string[] = []
      for (const m of asked) {
        const k = khoa(m)
        if (seen.has(k)) { dupes.push(m); continue }
        seen.add(k); uniq.push(m)
      }
      const rows: unknown[] = []; const found: unknown[] = []; const missing: string[] = []
      for (const m of uniq) {
        const k = khoa(m)
        const hit = items.find((d) => khoa(String(d.model)) === k)
        // `rows` giữ ĐÚNG thứ tự đã dán, kể cả mã không tìm thấy.
        rows.push({ input: m, product: hit ?? null })
        if (hit) found.push({ input: m, product: hit }); else missing.push(m)
      }
      return { asked: uniq.length, rows, items: found, missing, duplicates: dupes, overflow: 0 }
    },
    todo_list: (p) => {
      const status = (p.status as string) ?? 'open'
      const words = khongDau(String(p.q ?? '')).split(/\s+/).filter(Boolean)
      let list = tasks.filter((t) => {
        if (status === 'open' ? t.status === 'done' : status !== 'all' && t.status !== status) return false
        if (p.priority && t.priority !== p.priority) return false
        if (p.group === 'need' ? t.group !== 'overdue' && t.group !== 'due'
          : p.group && t.group !== p.group) return false
        const hay = khongDau(`${t.title} ${t.description ?? ''}`)
        return words.every((w) => hay.includes(w))
      })
      const order = (p.order as string) ?? 'default'
      if (order === 'due') {
        list = [...list].sort((a, b) => (a.due_date === null ? 1 : 0) - (b.due_date === null ? 1 : 0)
          || String(a.due_date ?? '').localeCompare(String(b.due_date ?? '')) || a.id - b.id)
      } else if (order === 'created') {
        list = [...list].sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id)
      } else if (order === 'touched') {
        list = [...list].sort((a, b) => b.touched_at.localeCompare(a.touched_at) || b.id - a.id)
      } else list = sapMacDinh(list)
      const note = importNote
      importNote = null
      return { items: list.map(tuoi), total: list.length, summary: tomTat(), import_note: note }
    },
    todo_get: (p) => {
      const t = tasks.find((x) => x.id === p.id)
      return t ? { task: tuoi(t), logs: logs.get(t.id) ?? [] } : chuaCo
    },
    todo_save: (p) => {
      const d = p.task as TaskInput
      if (d.id === undefined) {
        const title = String(d.title ?? '').trim()
        if (!title) return { error: 'Tên việc không được để trống' }
        const now = stamp()
        const t: Task = fx.task({
          id: nextTask++, title, description: d.description ?? null, status: d.status ?? 'todo',
          priority: d.priority ?? 'normal', due_date: d.due_date ?? null,
          remind_date: d.remind_date ?? null, created_at: now, updated_at: now, touched_at: now,
          done_at: d.status === 'done' ? now : null,
          group: d.status === 'done' ? 'done' : 'other',
          skus: (d.sku_ids ?? []).map((id) => ({ sku_id: id, model: `MÃ#${id}`, present: true, missing: false })),
        })
        tasks.push(t)
        return { task: t }
      }
      const i = tasks.findIndex((x) => x.id === d.id)
      if (i < 0) return chuaCo
      if (tasks[i].updated_at !== d.updated_at) {
        return { error: 'Việc vừa được sửa ở nơi khác', task: tuoi(tasks[i]) }
      }
      const { id: _id, updated_at: _u, sku_ids, ...rest } = d
      const now = stamp()
      const t: Task = { ...tasks[i], ...rest, updated_at: now, touched_at: now }
      if (rest.status) {
        t.done_at = rest.status === 'done' ? now : null
        if (rest.status === 'done') t.group = 'done'
        else if (tasks[i].group === 'done') t.group = 'other'
      }
      if (sku_ids) {
        t.skus = sku_ids.map((sid) => tasks[i].skus.find((s) => s.sku_id === sid)
          ?? { sku_id: sid, model: `MÃ#${sid}`, present: true, missing: false })
      }
      tasks[i] = t
      return { task: tuoi(t) }
    },
    todo_delete: (p) => {
      if (!tasks.some((x) => x.id === p.id)) return chuaCo
      tasks = tasks.filter((x) => x.id !== p.id)
      logs.delete(p.id as number)
      return { ok: true }
    },
    todo_log_add: (p) => {
      const text = String(p.text ?? '').trim()
      if (!text) return { error: 'Dòng nhật ký không được để trống' }
      if (!tasks.some((x) => x.id === p.task_id)) return chuaCo
      const log: TaskLog = { id: nextLog++, task_id: p.task_id as number, text,
                             created_at: stamp(), edited_at: null }
      logs.set(log.task_id, [log, ...(logs.get(log.task_id) ?? [])])
      return { log, task: tuoi(tasks.find((x) => x.id === log.task_id)!) }
    },
    todo_log_edit: (p) => {
      const text = String(p.text ?? '').trim()
      if (!text) return { error: 'Dòng nhật ký không được để trống' }
      for (const [tid, list] of logs) {
        const i = list.findIndex((l) => l.id === p.id)
        if (i < 0) continue
        const log = { ...list[i], text, edited_at: stamp() }
        list[i] = log
        return { log, task: tuoi(tasks.find((x) => x.id === tid)!) }
      }
      return { error: 'Không tìm thấy dòng nhật ký' }
    },
    todo_log_delete: (p) => {
      for (const [tid, list] of logs) {
        if (!list.some((l) => l.id === p.id)) continue
        logs.set(tid, list.filter((l) => l.id !== p.id))
        return { task: tuoi(tasks.find((x) => x.id === tid)!) }
      }
      return { error: 'Không tìm thấy dòng nhật ký' }
    },
    todo_for_sku: (p) => ({
      items: sapMacDinh(tasks.filter((t) => t.status !== 'done' && t.skus.some((s) => s.sku_id === p.sku_id)))
        .map(tuoi),
    }),
    todo_summary: () => tomTat(),
    runs: () => ({ items: [fx.run] }),
    run_detail: () => ({
      run: fx.run,
      changes: runChanges ?? [{ id: 1, model: 'MV520G1-4T0.75B', model_norm: 'MV520G14T075B',
                  change_type: 'VALUE', column_key: 'fob_usd', column_label: 'FOB',
                  old_value: '86,00', new_value: '88,20' }],
      warnings: [], schema: [],
    }),
    clone_now: () => ({ run: clone }),
    source_pick: () => source.pick,
    set_source: (p) => {
      source.path = String(p.source_path)
      return { source_path: source.path }
    },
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
    bom_check: () => bom.check,
    bom_claude_login: () => ({ ok: true }),
    bom_start: () => ({ run_id: 8 }),
    bom_status: () => bom.status,
    bom_cancel: () => {
      const ok = ['doc', 'khop', 'cham', 'ghi'].includes(bom.status.buoc)
      if (ok) bom.status = { ...bom.status, buoc: 'huy', chi_tiet: 'Đã huỷ' }
      return { ok }
    },
    bom_lessons: (p) => ({ items: bom.lessons.filter((b) => !p.status || b.status === p.status) }),
    bom_lesson_decide: (p) => {
      const b = bom.lessons.find((x) => x.id === p.id)
      if (!b || b.status !== 'cho_duyet') return { error: 'Bài học không còn chờ duyệt' }
      b.status = p.duyet ? 'da_duyet' : 'da_bo'
      return { ...b }
    },
    bom_lesson_toggle: (p) => {
      const b = bom.lessons.find((x) => x.id === p.id)
      if (!b || !['da_duyet', 'tat'].includes(b.status)) return { error: 'Chỉ bật/tắt được bài học đã duyệt' }
      b.status = p.bat ? 'da_duyet' : 'tat'
      return { ...b }
    },
    bom_history: () => ({ items: bom.history }),
    bom_open: () => ({ ok: true }),
    bom_history_delete: (p) => {
      const n = p.tat_ca ? bom.history.length : bom.history.filter((r) => r.id === p.id).length
      bom.history = p.tat_ca ? [] : bom.history.filter((r) => r.id !== p.id)
      return { ok: true, xoa: n }
    },
    bom_lesson_delete: (p) => {
      if (!bom.lessons.some((b) => b.id === p.id)) return { error: 'Không còn bài học này' }
      bom.lessons = bom.lessons.filter((b) => b.id !== p.id)
      return { ok: true }
    },
    bom_lesson_add: (p) => {
      const b = fx.bomLesson({ id: 900 + bom.lessons.length, kind: p.kind as BomLesson['kind'],
                               khoa: String(p.khoa), gia_tri: p.gia_tri, status: 'da_duyet', nguon: 'tay',
                               ly_do: 'Nhập tay', bang_chung: [], ten_ma: undefined })
      bom.lessons.push(b)
      return { ...b }
    },
    bom_learn: () => ({ run_id: 7, n_de_xuat: 2, loi: ['Dòng 4: không thấy mã XYZ trong danh mục Tengen'] }),
    bom_codes: (p) => ({ items: String(p.q).startsWith('MK1') ? [
      { sku_id: 9006, model: 'MK1-250L 3P 200A', ten: 'MCCB 3P 200A', loai: 'MCCB', thong_so: {},
        ton_mb: 4, ton_mn: 0, gia_list: 3200000 },
      { sku_id: 9007, model: 'MK1-250L 3P 250A', ten: 'MCCB 3P 250A', loai: 'MCCB', thong_so: {},
        ton_mb: 0, ton_mn: 2, gia_list: 3600000 }] : [] }),
    dat_hang_review: (p) => dh.review(p),
    dat_hang_xuat: (p) => {
      nextLan += 1
      const kq = dh.review(p)
      const files = { trinh_chieu: 'DNMH_TrinhChieu_261020.xlsx', trinh_ky: 'DNMH_TrinhKy_261020.xlsx',
                      check_erp: kq.dem.moi > 0 ? 'check_ERP_261020.xlsx' : null }
      dh.lichSu = [fx.dhLan({ id: nextLan, files, thang_plan: Number(p.thang_plan) }), ...dh.lichSu]
      return { files, lan_id: nextLan }
    },
    dat_hang_lich_su: () => ({ items: dh.lichSu }),
    dat_hang_mo: () => ({ ok: true }),
    dat_hang_xoa_lan: (p) => {
      const truoc = dh.lichSu.length
      dh.lichSu = p.tat_ca ? [] : dh.lichSu.filter((l) => l.id !== p.id)
      return { ok: true, xoa: truoc - dh.lichSu.length }
    },
    pl_tinh: (p) => plTinh(p),
    pl_xuat: (p) => (plTinh(p).dong.some((x) => x.trang_thai === 'tinh')
      ? { file: 'PL_261024.xlsx' } : { error: 'Không có dòng nào tính được để xuất' }),
    pl_mo: () => ({ ok: true }),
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
    const out = fn(payload)
    // Như api.handle: {"error": ...} là lỗi người dùng → HTTP 400.
    const status = name !== 'source_pick' && (out as { error?: string } | null)?.error ? 400 : 200
    const body = JSON.stringify(out)
    const cham = slows.find((s) => s.name === name && s.when(payload))
    if (cham) await new Promise((r) => setTimeout(r, cham.ms))
    return new Response(body, { status })
  }))

  return {
    source,
    bom,
    dh,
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
    setTasks: (list, l = {}) => {
      tasks = list.map((t) => ({ ...t }))
      logs = new Map(Object.entries(l).map(([id, rows]) => [Number(id), [...rows]]))
    },
    setOverviewTodo: (t) => { todoOverview = t },
    setOverview: (p) => { overviewPatch = p },
    setImportNote: (n) => { importNote = n },
  }
}
