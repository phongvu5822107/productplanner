import { ArrowLeft } from '@phosphor-icons/react'
import { useApp } from '@/app/store'
import { Spinner } from '@/components/Bits'
import { brandVar } from '@/services/brands'
import { count, pct, when } from '@/services/format'
import { runSummary } from '@/services/runStatus'
import './overview.css'

export function OverviewPanel({ onOpenIssue }: {
  onOpenIssue: (kind: 'price' | 'dup') => void
}) {
  const { overview } = useApp()

  if (!overview) {
    return (
      <section className="panel">
        <div className="panel__hd"><h2 className="panel__t">Tổng quan</h2></div>
        <div className="panel__bd"><Spinner /></div>
      </section>
    )
  }

  const { totals, brands, latest_run: run, missing_price: miss, duplicates: dup } = overview
  const top = miss.by_brand[0]

  return (
    <section className="panel">
      <div className="panel__hd">
        <h2 className="panel__t">Tổng quan</h2>
        <span className="panel__sub">
          {run ? `cập nhật ${when(run.started_at)}` : 'chưa clone lần nào'}
        </span>
      </div>

      <div className="panel__bd">
        <section className="ogrp">
          <p className="ogrp__t">Model theo hãng</p>
          {/* Bốn thẻ, mỗi thẻ là một mặt phẳng riêng xoay quanh trục Y. Cả hàng
              đọc thành vòng cung nhưng từng thẻ vẫn phẳng tuyệt đối, nên chữ
              không méo một pixel nào. Uốn cong cả tấm thì CSS không làm được,
              mà chia tấm thành dải thì chữ bị cắt ngang chỗ nối. */}
          <div className="oarc">
            {brands.slice(0, 4).map((b) => (
              <div className="oarc__i" key={b.brand}>
                <div className="bcard" style={{ ['--bc' as string]: `var(${brandVar(b.brand)})` }}>
                  <p className="bcard__n"><i aria-hidden="true" />{b.brand}</p>
                  <p className="bcard__v mono">{count(b.total)}</p>
                  <p className="bcard__p">{pct(b.total, totals.total)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="ogrp">
          <p className="ogrp__t">Cần xử lý</p>
          <div className="oalerts">
            <button
              type="button" className="acard" style={{ ['--ac' as string]: 'var(--warn)' }}
              onClick={() => onOpenIssue('price')}
            >
              <span className="acard__v mono">{count(miss.count)}</span>
              <span className="acard__b">
                <span className="acard__t">Chưa có Giá List</span>
                <span className="acard__d">
                  {top
                    ? `${count(top.missing)} dòng là ${top.brand}${
                        top.missing / top.total > .4 ? ', gần một nửa hãng này' : ''}`
                    : 'mọi SKU đều đã có giá'}
                </span>
              </span>
              <ArrowLeft size={16} className="acard__go" aria-hidden="true" />
            </button>

            <button
              type="button" className="acard" style={{ ['--ac' as string]: 'var(--err)' }}
              onClick={() => onOpenIssue('dup')}
            >
              <span className="acard__v mono">{count(dup.count)}</span>
              <span className="acard__b">
                <span className="acard__t">Dòng Excel trùng mã</span>
                <span className="acard__d">
                  {dup.count ? 'bị bỏ qua ở lần clone gần nhất' : 'không có dòng nào bị bỏ qua'}
                </span>
              </span>
              <ArrowLeft size={16} className="acard__go" aria-hidden="true" />
            </button>
          </div>
        </section>

        <div className="ostrip">
          <span className="ostrip__dot" aria-hidden="true" />
          <span>Clone <b>{run ? when(run.started_at) : '—'}</b></span>
          <span>{run ? runSummary(run) : 'chưa có lần chạy nào'}</span>
        </div>
      </div>
    </section>
  )
}
