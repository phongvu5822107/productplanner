/** Trạng thái của một lần xuất file.
 *
 *  Ba trạng thái, không có phần trăm. 2.490 dòng × 4 cột ghi xong dưới 200ms —
 *  một thanh tiến trình chạy được một frame rồi biến mất, trông như hỏng.
 */
import { useCallback, useState } from 'react'
import { api, ApiError } from '@/services/api'
import { load, save } from '@/services/storage'
import type { ExportResult, SearchFilters, SortDir } from '@/services/types'

/** `pick` là bước chọn cột, đứng TRƯỚC khi chạy. Bốn cột cố định của bản đầu
 *  không còn: file ra đúng những cột được bật. */
export type ExportState = 'idle' | 'pick' | 'busy' | 'done' | 'error'

export interface ExportInput {
  sku_ids?: number[]
  query?: string
  filters?: SearchFilters
  order?: string
  direction?: SortDir
  models?: string[]
}

export function useExport() {
  const [state, setState] = useState<ExportState>('idle')
  // Cột đã chọn lần trước. Mặc định rỗng — lần đầu mở là tắt hết.
  const [cols, setCols] = useState<string[]>(() => load('exportCols', []))
  const [result, setResult] = useState<ExportResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  // Lỗi mở thư mục để RIÊNG. Nó không được phép đẩy hộp thoại về trạng thái
  // lỗi: file đã tạo xong và đang nằm trên đĩa. Tạo file và mở thư mục là hai
  // việc khác nhau, một cái hỏng không kéo cái kia theo.
  const [openError, setOpenError] = useState<string | null>(null)
  const [last, setLast] = useState<ExportInput | null>(null)

  // Bấm Xuất ở panel chỉ MỞ bảng chọn. Việc chạy thật do `confirm` làm, sau
  // khi người dùng đã bật những cột họ cần.
  const ask = useCallback((p: ExportInput) => {
    setLast(p); setError(null); setOpenError(null); setState('pick')
  }, [])

  const toggle = useCallback((key: string) => {
    setCols((c) => (c.includes(key) ? c.filter((k) => k !== key) : [...c, key]))
  }, [])

  /** Bật/tắt cả một nhóm. Nhóm đã bật ĐỦ thì bấm là tắt hết; còn thiếu dù
   *  một cột thì bấm là bật nốt — người dùng bấm tiêu đề nhóm là muốn "cho
   *  tôi cả nhóm này", không phải "đảo từng ô". */
  const toggleMany = useCallback((keys: string[]) => {
    setCols((c) => {
      const du = keys.every((k) => c.includes(k))
      if (du) return c.filter((k) => !keys.includes(k))
      return [...c, ...keys.filter((k) => !c.includes(k))]
    })
  }, [])

  const run = useCallback(async (p: ExportInput, chon: string[]) => {
    setState('busy'); setError(null); setOpenError(null)
    try {
      setResult(await api.exportFile({ ...p, cols: chon }))
      setState('done')
    } catch (e: unknown) {
      setError(e instanceof ApiError ? e.message : String(e))
      setState('error')
    }
  }, [])

  // Lưu lựa chọn ở đây chứ không ở mỗi cú bấm: một request cho mỗi lần bật/tắt
  // là lãng phí cho một giá trị chỉ được đọc lúc mở bảng chọn.
  const confirm = useCallback(() => {
    if (!last || cols.length === 0) return
    save('exportCols', cols, { flush: true })
    void run(last, cols)
  }, [last, cols, run])

  const retry = useCallback(() => { if (last) void run(last, cols) }, [last, cols, run])

  const open = useCallback(async () => {
    if (!result) return
    setOpenError(null)
    try {
      await api.openExport(result.file)
    } catch (e: unknown) {
      setOpenError(e instanceof ApiError ? e.message : String(e))
    }
  }, [result])

  const close = useCallback(() => {
    setState('idle'); setResult(null); setError(null); setOpenError(null)
  }, [])

  return { state, result, error, openError, cols, ask, toggle, toggleMany,
           confirm, retry, open, close }
}
