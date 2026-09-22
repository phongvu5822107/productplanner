/** Trạng thái của một lần xuất file.
 *
 *  Ba trạng thái, không có phần trăm. 2.490 dòng × 4 cột ghi xong dưới 200ms —
 *  một thanh tiến trình chạy được một frame rồi biến mất, trông như hỏng.
 */
import { useCallback, useState } from 'react'
import { api, ApiError } from '@/services/api'
import { load, save } from '@/services/storage'
import type { ExportResult, SearchFilters, SortDir } from '@/services/types'

/** `pick` là bước chọn nhóm thông tin, đứng TRƯỚC khi chạy. Bốn cột cố định
 *  của bản đầu không còn: file ra đúng những nhóm được bật. */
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
  // Nhóm đã chọn lần trước. Mặc định rỗng — lần đầu mở là tắt hết.
  const [groups, setGroups] = useState<string[]>(() => load('exportGroups', []))
  const [result, setResult] = useState<ExportResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  // Lỗi mở thư mục để RIÊNG. Nó không được phép đẩy hộp thoại về trạng thái
  // lỗi: file đã tạo xong và đang nằm trên đĩa. Tạo file và mở thư mục là hai
  // việc khác nhau, một cái hỏng không kéo cái kia theo.
  const [openError, setOpenError] = useState<string | null>(null)
  const [last, setLast] = useState<ExportInput | null>(null)

  // Bấm Xuất ở panel chỉ MỞ bảng chọn. Việc chạy thật do `confirm` làm, sau
  // khi người dùng đã bật những nhóm họ cần.
  const ask = useCallback((p: ExportInput) => {
    setLast(p); setError(null); setOpenError(null); setState('pick')
  }, [])

  const toggle = useCallback((title: string) => {
    setGroups((g) => (g.includes(title) ? g.filter((t) => t !== title) : [...g, title]))
  }, [])

  const run = useCallback(async (p: ExportInput, chon: string[]) => {
    setState('busy'); setError(null); setOpenError(null)
    try {
      setResult(await api.exportFile({ ...p, groups: chon }))
      setState('done')
    } catch (e: unknown) {
      setError(e instanceof ApiError ? e.message : String(e))
      setState('error')
    }
  }, [])

  // Lưu lựa chọn ở đây chứ không ở mỗi cú bấm: một request cho mỗi lần bật/tắt
  // là lãng phí cho một giá trị chỉ được đọc lúc mở bảng chọn.
  const confirm = useCallback(() => {
    if (!last || groups.length === 0) return
    save('exportGroups', groups, { flush: true })
    void run(last, groups)
  }, [last, groups, run])

  const retry = useCallback(() => { if (last) void run(last, groups) }, [last, groups, run])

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

  return { state, result, error, openError, groups, ask, toggle, confirm,
           retry, open, close }
}
