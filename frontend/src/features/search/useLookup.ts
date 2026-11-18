/** Tra nhiều mã cùng lúc.
 *
 *  Tách khỏi useSearch vì hai việc khác hẳn nhau: tìm kiếm là mò theo từ khoá
 *  và trả về bao nhiêu cũng được; tra nhiều mã là đối chiếu một danh sách đã
 *  biết trước, và câu trả lời quan trọng nhất là "mã nào KHÔNG có".
 */
import { useCallback, useState, useEffect } from 'react'
import {docTrangThai,capNhatTrangThai} from '@/services/trangThai'
import { api, ApiError } from '@/services/api'
import type { LookupResult } from '@/services/types'

/** Tách chuỗi dán vào thành danh sách mã.
 *
 *  Chấp nhận xuống dòng, dấu phẩy, chấm phẩy và tab — dán từ Excel ra tab,
 *  dán từ email hay ra dấu phẩy, gõ tay thì ra xuống dòng. Không tách theo
 *  khoảng trắng: mã thật có khoảng trắng bên trong ("TGM1NE-160L/3300 160A").
 */
export function splitCodes(raw: string): string[] {
  return raw
    .split(/[\r\n,;\t]+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

export function useLookup() {
  const [text, setText] = useState(()=>docTrangThai()?.traNhieuMa??'')
  useEffect(()=>{capNhatTrangThai({traNhieuMa:text})},[text])
  const [result, setResult] = useState<LookupResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const codes = splitCodes(text)

  const run = useCallback(async () => {
    const list = splitCodes(text)
    if (!list.length) return
    setLoading(true); setError(null)
    try {
      setResult(await api.lookupMany(list))
    } catch (e: unknown) {
      setError(e instanceof ApiError ? e.message : String(e))
      setResult(null)
    } finally {
      setLoading(false)
    }
  }, [text])

  const clear = useCallback(() => {
    setText(''); setResult(null); setError(null)
  }, [])

  return { text, setText, codes, result, loading, error, run, clear }
}
