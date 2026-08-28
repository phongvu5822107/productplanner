import { ArrowRight, Broom, Warning } from '@phosphor-icons/react'
import { ErrorState, Spinner } from '@/components/Bits'
import { Empty, ListHead, Note, Row } from '@/components/List'
import { brandVar } from '@/services/brands'
import { count, num } from '@/services/format'
import type { LookupResult } from '@/services/types'
import './lookup.css'

interface Props {
  codes: string[]
  result: LookupResult | null
  loading: boolean
  error: string | null
  onRun: () => void
  onOpen: (sku: number) => void
  onClear: () => void
}

export function LookupPanel({ codes, result, loading, error, onRun, onOpen, onClear }: Props) {
  return (
    <section className="panel">
      <div className="panel__hd">
        <h2 className="panel__t">Tra nhiều mã</h2>
        {result && <span className="panel__n">{count(result.items.length)}</span>}
        <span className="panel__sub">
          {result ? `trên ${count(result.asked)} mã đã hỏi` : `${count(codes.length)} mã đang chờ`}
        </span>
        {(result || codes.length > 0) && (
          <button type="button" className="panel__clear" onClick={onClear}
                  title="Xoá danh sách và kết quả">
            <Broom size={13} aria-hidden="true" />
            Xoá
          </button>
        )}
      </div>

      <div className="panel__bd">
        {loading && <Spinner label="Đang tra" />}
        {!loading && error && <ErrorState message={error} onRetry={onRun} />}

        {!loading && !error && !result && (
          <Empty>
            Dán danh sách mã vào ô phía trên, mỗi mã một dòng.<br />
            Dán thẳng từ Excel hoặc từ email đều được.
          </Empty>
        )}

        {!loading && !error && result && (
          <>
            {/* Mã không có lên TRƯỚC. Đó là phần người dùng phải đi xử lý;
                phần tìm thấy thì họ đã có sẵn trong danh sách của mình rồi. */}
            {result.missing.length > 0 && (
              <section className="lk__miss">
                <p className="lk__mt">
                  <Warning size={13} weight="fill" aria-hidden="true" />
                  {count(result.missing.length)} mã không có trong danh mục
                </p>
                <ul className="lk__codes">
                  {result.missing.map((m, i) => <li key={i} className="mono">{m}</li>)}
                </ul>
              </section>
            )}

            {result.items.length === 0 ? (
              <Empty>Không mã nào trong danh sách khớp danh mục.</Empty>
            ) : (
              <>
                <ListHead left="Mã" right="Giá List" />
                <div className="lst">
                  {result.items.map((hit) => {
                    const p = hit.product
                    const price = p.list_price as number | null
                    const gone = p.is_present === 0
                    return (
                      <Row
                        key={p.sku_id}
                        color={`var(${brandVar(p.brand as string)})`}
                        title={p.model}
                        sub={gone
                          ? 'đã rời khỏi Excel'
                          : (p.product_name as string) || (p.series as string)}
                        value={price ? num(price) : 'chưa có giá'}
                        tone={price ? 'plain' : 'warn'}
                        onClick={() => onOpen(p.sku_id)}
                      />
                    )
                  })}
                </div>
              </>
            )}

            {result.duplicates.length > 0 && (
              <Note tone="warn">
                {count(result.duplicates.length)} mã bị lặp trong danh sách bạn dán,
                mỗi mã chỉ tra một lần: {result.duplicates.slice(0, 5).join(', ')}
                {result.duplicates.length > 5 && '…'}
              </Note>
            )}

            {result.overflow > 0 && (
              <Note tone="err">
                Danh sách vượt 500 mã. {count(result.overflow)} mã cuối bị bỏ qua.
                Chia nhỏ ra rồi tra lại.
              </Note>
            )}
          </>
        )}

        {!loading && codes.length > 0 && !result && (
          <button type="button" className="lk__run" onClick={onRun}>
            Tra {count(codes.length)} mã <ArrowRight size={13} weight="bold" />
          </button>
        )}
      </div>
    </section>
  )
}
