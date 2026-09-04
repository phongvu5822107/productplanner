/** Trạng thái của một lần xuất file.
 *
 *  Ba trạng thái, không có phần trăm. 2.490 dòng × 4 cột ghi xong dưới 200ms —
 *  một thanh tiến trình chạy được một frame rồi biến mất, trông như hỏng.
 */
import { useCallback, useState } from 'react'
import { api, ApiError } from '@/services/api'
import type { ExportResult, SearchFilters, SortDir } from '@/services/types'

export type ExportState = 'idle' | 'busy' | 'done' | 'error'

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
  const [result, setResult] = useState<ExportResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  // Lỗi mở thư mục để RIÊNG. Nó không được phép đẩy hộp thoại về trạng thái
  // lỗi: file đã tạo xong và đang nằm trên đĩa. Tạo file và mở thư mục là hai
  // việc khác nhau, một cái hỏng không kéo cái kia theo.
  const [openError, setOpenError] = useState<string | null>(null)
  const [last, setLast] = useState<ExportInput | null>(null)

  const run = useCallback(async (p: ExportInput) => {
    setLast(p); setState('busy'); setError(null); setOpenError(null)
    try {
      setResult(await api.exportFile(p))
      setState('done')
    } catch (e: unknown) {
      setError(e instanceof ApiError ? e.message : String(e))
      setState('error')
    }
  }, [])

  const retry = useCallback(() => { if (last) void run(last) }, [last, run])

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

  return { state, result, error, openError, run, retry, open, close }
}
