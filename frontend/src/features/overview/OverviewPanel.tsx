/** Màn Tổng quan: lưới bento.
 *
 *  Ô lớn nhất là tiền vốn đang nằm trong kho — việc thường ngày. Hai thẻ cảnh
 *  báo dọn dữ liệu vẫn ở đây nhưng bấm ra lớp nổi, không còn chiếm mặt trống.
 */
import { useApp } from '@/app/store'
import { Spinner } from '@/components/Bits'
import { brandVar } from '@/services/brands'
import { count, money, num, when } from '@/services/format'
import { runSummary } from '@/services/runStatus'
import type { SearchFilters } from '@/services/types'
import { StatusChart } from './StatusChart'
import './overview.css'
import { Panel } from '@/components/Panel'
import { IconKhung } from '@/design/icons'

export function OverviewPanel({ onOpenIssue, onStatus, onOpenTodo }: {
  onOpenIssue: (kind: 'price' | 'dup') => void
  /** Bấm một dòng biểu đồ Trạng thái: mở Tồn kho với bộ lọc này. */
  onStatus: (f: SearchFilters) => void
  /** Bấm ô Việc: mở khung Việc, lọc nhóm Nhắc đáng nhìn nhất (không nhóm = mặc định). */
  onOpenTodo: (group?: 'need' | 'stale') => void
}) {
  const { overview } = useApp()

  if (!overview) {
    return (
      <Panel>
        <div className="panel__hd">
          <div className="panel__top"><IconKhung id="overview" /><h2 className="panel__t">Tổng quan</h2></div>
        </div>
        <div className="panel__bd"><Spinner /></div>
      </Panel>
    )
  }

  const { brands, latest_run: run, missing_price: miss,
          duplicates: dup, stock, todo } = overview
  const top = miss.by_brand[0]

  return (
    <Panel>
      <div className="panel__hd">
        <div className="panel__top"><IconKhung id="overview" /><h2 className="panel__t">Tổng quan</h2></div>
        <span className="panel__sub">
          {run ? `cập nhật ${when(run.started_at)}` : 'chưa clone lần nào'}
        </span>
      </div>

      <div className="panel__bd">
        <div className="bento">
          <div className="btile btile--sum">
            <p className="btile__k">Tổng giá trị tồn kho</p>
            <p className="btile__big mono" title={`${num(stock?.value_total ?? 0)} VNĐ`}>
              {money(stock?.value_total)}
            </p>
            <p className="btile__sub">
              {count(stock?.skus ?? 0)} SKU ·{' '}
              {count((stock?.total_mb ?? 0) + (stock?.total_mn ?? 0))} sản phẩm
            </p>
          </div>

          {brands.map((b) => (
            <div className="btile btile--brand" key={b.brand}
                 style={{ ['--bc' as string]: `var(${brandVar(b.brand)})` }}>
              <p className="btile__k"><i aria-hidden="true" />{b.brand}</p>
              <p className="btile__v mono">{count(b.total)} mã</p>
              {/* Hãng không có ô tồn nào hiện '—', không phải '0 tỷ': ô trống
                  và không đồng là hai thứ khác nhau. */}
              <p className="btile__m mono" title={`${num(b.stock_value)} VNĐ`}>
                {b.stock_value ? money(b.stock_value) : '—'}
              </p>
            </div>
          ))}

          {/* Ẩn khi todo.db không mở được (overview.todo = null): Tổng quan vẫn chạy. */}
          {todo && (
            <button
              type="button" className="btile btile--alert btile--todo"
              style={{ ['--ac' as string]: todo.need > 0 ? 'var(--warn)' : 'var(--tx-3)' }}
              onClick={() => onOpenTodo(todo.need > 0 ? 'need' : todo.stale > 0 ? 'stale' : undefined)}
            >
              {/* Số to = quá hạn + đến hạn, đúng bằng hai số đầu ở dòng dưới. */}
              <span className="btile__n mono">{count(todo.need)}</span>
              <span className="btile__b">
                <span className="btile__t">Việc</span>
                <span className="btile__d">
                  {count(todo.overdue)} quá hạn · {count(todo.due)} đến hạn ·{' '}
                  {count(todo.stale)} lâu không đụng
                </span>
              </span>
            </button>
          )}

          <button
            type="button" className="btile btile--alert"
            style={{ ['--ac' as string]: 'var(--warn)' }}
            onClick={() => onOpenIssue('price')}
          >
            <span className="btile__n mono">{count(miss.count)}</span>
            <span className="btile__b">
              <span className="btile__t">Chưa có Giá List</span>
              <span className="btile__d">
                {top
                  ? `${count(top.missing)} dòng là ${top.brand}${
                      top.missing / top.total > .4 ? ', gần một nửa hãng này' : ''}`
                  : 'mọi SKU đều đã có giá'}
              </span>
            </span>
          </button>

          <button
            type="button" className="btile btile--alert"
            style={{ ['--ac' as string]: 'var(--err)' }}
            onClick={() => onOpenIssue('dup')}
          >
            <span className="btile__n mono">{count(dup.count)}</span>
            <span className="btile__b">
              <span className="btile__t">Dòng Excel trùng mã</span>
              <span className="btile__d">
                {dup.count ? 'bị bỏ qua ở lần clone gần nhất' : 'không có dòng nào bị bỏ qua'}
              </span>
            </span>
          </button>

          <StatusChart rows={overview.statuses ?? []} onPick={onStatus} />

          <div className="btile btile--strip">
            <span className="ostrip__dot" aria-hidden="true" />
            <span>Clone <b>{run ? when(run.started_at) : '—'}</b></span>
            <span>{run ? runSummary(run) : 'chưa có lần chạy nào'}</span>
          </div>
        </div>
      </div>
    </Panel>
  )
}
