import { ArrowRight, Broom, DownloadSimple, Warning } from '@phosphor-icons/react'
import { ErrorState, Spinner } from '@/components/Bits'
import { Empty, ListHead, Note, Row, TickAll } from '@/components/List'
import { brandVar } from '@/services/brands'
import { count, num } from '@/services/format'
import type { LookupResult } from '@/services/types'
import { useNarrow } from '@/services/useNarrow'
import type { useTick } from './useTick'
import './lookup.css'

interface Props {
  codes: string[]
  result: LookupResult | null
  loading: boolean
  error: string | null
  onRun: () => void
  onOpen: (sku: number) => void
  onClear: () => void
  onExport: () => void
  tick: ReturnType<typeof useTick>
}

export function LookupPanel({
  codes, result, loading, error, onRun, onOpen, onClear, onExport, tick,
}: Props) {
  // Điện thoại không xuất file — và tick chỉ phục vụ xuất, nên cũng bỏ.
  const narrow = useNarrow()
  return (
    <section className="panel">
      <div className="panel__hd">
        <div className="panel__top">
          <h2 className="panel__t">Tra nhiều mã</h2>
          {result && (
            <span className="panel__n">
              {count(result.items.length + result.missing.length)}
            </span>
          )}
          <span className="panel__sub">
            {result ? `trên ${count(result.asked)} mã đã hỏi` : `${count(codes.length)} mã đang chờ`}
          </span>
          {result && result.items.length + result.missing.length > 0 && !narrow && (
            <button type="button" className="panel__clear" onClick={onExport}
                    title="Xuất ra file Excel trong outputs/">
              <DownloadSimple size={13} aria-hidden="true" />
              Xuất {tick.count > 0
                ? count(tick.count)
                : count(result.items.length + result.missing.length)}
            </button>
          )}
          {(result || codes.length > 0) && (
            <button type="button" className="panel__clear" onClick={onClear}
                    title="Xoá danh sách và kết quả">
              <Broom size={13} aria-hidden="true" />
              Xoá
            </button>
          )}
        </div>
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
            {/* Tóm tắt ở đầu, chi tiết ở cuối.

                Mã không tìm thấy trước đây là một khối riêng ĐỨNG ĐẦU panel.
                Giờ chúng là dòng thường nằm cuối cùng một bảng, vì panel này
                là bản xem trước của file sắp xuất và một bảng chỉ có một thứ
                tự. Con số vẫn đập vào mắt ngay ở đây; bấm vào là nhảy xuống. */}
            {result.missing.length > 0 && (
              <button type="button" className="lk__jump"
                      onClick={() => {
                        document.querySelector('.lrow.is-missing')
                          ?.scrollIntoView({ block: 'center' })
                      }}>
                <Warning size={13} weight="fill" aria-hidden="true" />
                {count(result.missing.length)} mã không tìm thấy
                <span className="lk__jhint">bấm để xem</span>
              </button>
            )}

            {result.items.length === 0 && result.missing.length === 0 ? (
              <Empty>Không mã nào trong danh sách khớp danh mục.</Empty>
            ) : (
              <>
                {/* Chỉ dòng tìm thấy mới tick được: dòng không tìm thấy không
                    có sku_id để gửi lên endpoint xuất. */}
                {!narrow && <TickAll
                  total={result.items.length}
                  picked={tick.count}
                  onAll={() => tick.setAll(result.items.map((h) => h.product.sku_id))}
                  onClear={tick.clear}
                />}
                <ListHead left="Mã" right="Giá List" />
                {/* Duyệt `rows` — MỌI mã theo đúng thứ tự đã dán, kể cả mã
                    không tìm thấy. Panel này là bản xem trước của file sắp
                    xuất; dựng nó từ hai danh sách rời (tìm thấy trước, không
                    tìm thấy sau) là để bảng trên màn và bảng trong file mang
                    hai thứ tự khác nhau dưới cùng một cái tên. */}
                <div className="lst">
                  {result.rows.map((hit, i) => {
                    const p = hit.product
                    if (!p) {
                      return (
                        <Row key={`miss-${i}`} title={hit.input} sub="không tìm thấy"
                             value="không tìm thấy" tone="warn" missing />
                      )
                    }
                    const price = p.list_price as number | null
                    return (
                      <Row
                        key={p.sku_id}
                        color={`var(${brandVar(p.brand as string)})`}
                        title={p.model}
                        sub={(p.product_name as string) || (p.series as string)}
                        value={price ? num(price) : 'chưa có giá'}
                        tone={price ? 'plain' : 'warn'}
                        ticked={!narrow && tick.picked.has(p.sku_id)}
                        onTick={narrow ? undefined : () => tick.toggle(p.sku_id)}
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
