import { useCallback, useEffect, useState } from 'react'
import { api, ApiError } from '@/services/api'
import { useApp } from '@/app/store'
import { ErrorState, Spinner, StatusPill } from '@/components/Bits'
import { Empty } from '@/components/List'
import { count, when } from '@/services/format'
import { changeLabel, runSummary } from '@/services/runStatus'
import type { Run, RunDetail } from '@/services/types'
import './history.css'
import { Panel } from '@/components/Panel'
import { IconKhung } from '@/design/icons'

export function HistoryPanel() {
  const { dataVersion } = useApp()
  const [runs, setRuns] = useState<Run[]>([])
  const [open, setOpen] = useState<number | null>(null)
  const [detail, setDetail] = useState<RunDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try { setRuns((await api.runs()).items); setError(null) }
    catch (e: unknown) { setError(e instanceof ApiError ? e.message : String(e)) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { void load() }, [load, dataVersion])

  useEffect(() => {
    if (open === null) { setDetail(null); return }
    let alive = true
    api.runDetail(open).then((d) => { if (alive) setDetail(d) }).catch(() => {})
    return () => { alive = false }
  }, [open])

  return (
    <Panel>
      <div className="panel__hd">
        <div className="panel__top">
          <IconKhung id="history" />
          <h2 className="panel__t">Lịch sử clone</h2>
          <span className="panel__n" data-vfx="so">{count(runs.length)}</span>
        </div>
      </div>

      <div className="panel__bd">
        {loading && <Spinner />}
        {!loading && error && <ErrorState message={error} onRetry={() => void load()} />}
        {!loading && !error && runs.length === 0 && (
          <Empty>Chưa có lần clone nào.<br />Bấm Clone ở thanh trên.</Empty>
        )}

        {!loading && !error && runs.map((r) => {
          const on = open === r.run_id
          return (
            <div key={r.run_id} className={`hrun ${on ? 'is-open' : ''}`}>
              <button
                type="button" className="hrun__hd"
                onClick={() => setOpen(on ? null : r.run_id)}
                aria-expanded={on}
              >
                <span className="hrun__w mono" data-vfx="ngay">{when(r.started_at, true)}</span>
                <StatusPill status={r.status} />
                <span className="hrun__s">{runSummary(r)}</span>
              </button>

              {on && detail && detail.run.run_id === r.run_id && (
                <div className="hrun__bd">
                  {detail.run.error && <p className="hrun__err mono">{detail.run.error}</p>}
                  {detail.run.note && <p className="hrun__note">{detail.run.note}</p>}

                  {detail.warnings.length > 0 && (
                    <p className="hrun__note">
                      {detail.warnings.length} cảnh báo, xem khung Trùng mã
                    </p>
                  )}

                  {detail.changes.length === 0 ? (
                    <p className="hrun__note">Không có sự kiện nào trong lần chạy này.</p>
                  ) : (
                    <ul className="hchg">
                      {detail.changes.slice(0, 40).map((c, i) => (
                        <li key={c.id ?? i}>
                          {c.change_type === 'PARAM'
                            ? <span className="hchg__m">Tham số</span>
                            : <span className="mono hchg__m">{c.model ?? c.model_norm}</span>}
                          {c.change_type === 'VALUE' || c.change_type === 'PARAM' ? (
                            <>
                              <span className="hchg__c">{c.column_label ?? c.column_key ?? '—'}</span>
                              <span className="hchg__d">
                                <span className="old">{c.old_value || 'trống'}</span>
                                {' → '}
                                <span className="new">{c.new_value || 'trống'}</span>
                              </span>
                            </>
                          ) : (
                            <span className="hchg__c">{changeLabel(c.change_type)}</span>
                          )}
                        </li>
                      ))}
                      {detail.changes.length > 40 && (
                        <li className="hchg__rest">
                          còn {count(detail.changes.length - 40)} sự kiện nữa
                        </li>
                      )}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </Panel>
  )
}
