/** State của việc tra cứu.
 *
 *  Mỗi lần đổi query/filter/sort là một "thế hệ" mới. Response của thế hệ cũ
 *  về muộn sẽ bị bỏ qua — không có bước này thì gõ nhanh sẽ thấy kết quả của
 *  ký tự áp chót ghi đè lên kết quả đúng.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { api, ApiError } from '@/services/api'
import {docTrangThai,capNhatTrangThai} from '@/services/trangThai'
import type { Product, SearchFilters, SortDir } from '@/services/types'

export const PAGE = 60

export function useSearch(dataVersion: number) {
  const [query, setQuery] = useState(()=>docTrangThai()?.tuKhoa??'')
  const [debQuery, setDebQuery] = useState(()=>docTrangThai()?.tuKhoa.trim()??'')
  const [filters, setFilters] = useState<SearchFilters>(()=>docTrangThai()?.loc??{})
  useEffect(()=>{capNhatTrangThai({tuKhoa:query,loc:{...filters}})},[query,filters])
  const [order, setOrder] = useState('model')
  const [direction, setDirection] = useState<SortDir>('asc')

  const [items, setItems] = useState<Product[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [more, setMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const gen = useRef(0)

  useEffect(() => {
    const t = setTimeout(() => setDebQuery(query.trim()), 180)
    return () => clearTimeout(t)
  }, [query])

  const fetchPage = useCallback(async (offset: number, myGen: number) => {
    try {
      const r = await api.search({
        query: debQuery, filters, limit: PAGE, offset, order, direction,
      })
      if (gen.current !== myGen) return
      setTotal(r.total)
      setItems((prev) => (offset === 0 ? r.items : [...prev, ...r.items]))
      setError(null)
    } catch (e: unknown) {
      if (gen.current !== myGen) return
      setError(e instanceof ApiError ? e.message : String(e))
      if (offset === 0) { setItems([]); setTotal(0) }
    } finally {
      if (gen.current === myGen) { setLoading(false); setMore(false) }
    }
  }, [debQuery, filters, order, direction])

  useEffect(() => {
    const myGen = ++gen.current
    if (!debQuery && !hasNarrowing(filters)) {
      setItems([]); setTotal(0); setLoading(false); setError(null)
      return
    }
    setLoading(true)
    void fetchPage(0, myGen)
  }, [fetchPage, debQuery, filters, dataVersion])

  const loadMore = useCallback(() => {
    if (more || items.length >= total) return
    setMore(true)
    void fetchPage(items.length, gen.current)
  }, [fetchPage, items.length, total, more])

  const patch = useCallback((p: Partial<SearchFilters>) => {
    setFilters((f) => {
      const next = { ...f, ...p }
      for (const k of Object.keys(next) as (keyof SearchFilters)[]) {
        if (next[k] === '' || next[k] === undefined) delete next[k]
      }
      return next
    })
  }, [])

  const reset = useCallback(() => {
    setQuery(''); setFilters({})
    setOrder('model'); setDirection('asc')
  }, [])

  const active = query !== '' || hasNarrowing(filters)

  return {
    query, setQuery, debQuery,
    filters, patch, order, setOrder, direction, setDirection,
    items, total, loading, more, error, loadMore, reset, active,
  }
}

/** Bộ lọc có thu hẹp gì không. SKU đã rời Excel bị server loại sẵn, nên
 *  không còn bộ lọc trạng thái nào để tính ở đây. */
function hasNarrowing(f: SearchFilters): boolean {
  return !!(f.brand || f.category || f.series || f.missing || f.has)
}
