import { useCallback, useEffect, useState } from 'react'
import { api, ApiError } from '@/services/api'
import { useApp } from '@/app/store'
import { ErrorState, Spinner } from '@/components/Bits'
import { Empty, ListHead, Note, Row } from '@/components/List'
import { count, when } from '@/services/format'
import type { Duplicates } from '@/services/types'

/** Lấy số dòng đã thắng ra khỏi câu cảnh báo "Trùng với dòng 1198, ...". */
function winner(detail: string | null): string {
  const m = detail?.match(/dòng\s+(\d+)/i)
  return m ? m[1] : '—'
}

export function DuplicatesPanel() {
  const { dataVersion } = useApp()
  const [data, setData] = useState<Duplicates | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setData(await api.duplicates()); setError(null)
    } catch (e: unknown) {
      setError(e instanceof ApiError ? e.message : String(e))
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { void load() }, [load, dataVersion])

  return (
    <section className="panel">
      <div className="panel__hd">
        <h2 className="panel__t">Trùng mã</h2>
        <span className="panel__n panel__n--err">{count(data?.count ?? 0)}</span>
        <span className="panel__sub">
          {data?.started_at ? when(data.started_at) : 'lần clone gần nhất'}
        </span>
      </div>

      <div className="panel__bd">
        {loading && <Spinner />}
        {!loading && error && <ErrorState message={error} onRetry={() => void load()} />}

        {!loading && !error && data && data.items.length === 0 && (
          <Empty>
            Không dòng nào bị bỏ qua ở lần clone gần nhất.<br />
            Mọi mã trong Excel đều là duy nhất.
          </Empty>
        )}

        {!loading && !error && data && data.items.length > 0 && (
          <>
            <ListHead left="Dòng bị bỏ qua" right="Trùng với" />
            <div className="lst">
              {data.items.map((d) => (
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
              Dòng trên thắng, dòng dưới bị bỏ qua. {count(data.items.length)} dòng
              này cần sửa trong Excel, tool chỉ đọc nên không tự xử lý được.
            </Note>
          </>
        )}
      </div>
    </section>
  )
}
