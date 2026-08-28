import { useEffect, useRef } from 'react'
import {
  ArrowsClockwise, ListBullets, MagnifyingGlass, Moon, Sun, WarningCircle, X,
} from '@phosphor-icons/react'
import { useApp } from './store'
import { ago } from '@/services/format'
import type { SearchFilters, SortDir } from '@/services/types'
import './shell.css'

interface Props {
  multi: boolean
  onMulti: (on: boolean) => void
  codes: string
  onCodes: (v: string) => void
  codeCount: number
  onRunLookup: () => void
  query: string
  onQuery: (v: string) => void
  filters: SearchFilters
  onPatch: (p: Partial<SearchFilters>) => void
  order: string
  direction: SortDir
  onSort: (order: string, dir: SortDir) => void
  children: React.ReactNode
}

/** Cột đáng đưa vào bộ lọc "ô trống". Liệt kê cả 47 cột biến ô chọn thành một
 *  danh sách không ai đọc hết. */
const MISSING_KEYS = ['list_price', 'fob_usd', 'price_dealer', 'cost_vnd', 'specs', 'catalogue']
const SORT_KEYS = ['model', 'list_price', 'fob_usd', 'price_dealer', 'brand']

export function AppShell({
  multi, onMulti, codes, onCodes, codeCount, onRunLookup,
  query, onQuery, filters, onPatch, order, direction, onSort, children,
}: Props) {
  const { meta, facets, status, theme, setTheme, cloning, cloneNow } = useApp()
  const input = useRef<HTMLInputElement>(null)
  const area = useRef<HTMLTextAreaElement>(null)

  // Phím `/` nhảy vào ô tìm kiếm. Bỏ qua khi con trỏ đang trong một ô nhập
  // khác, nếu không sẽ không gõ được dấu gạch chéo.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement | null
      const typing = !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' ||
                              el.isContentEditable)
      if (e.key === '/' && !typing) {
        e.preventDefault()
        ;(multi ? area.current : input.current)?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [multi])

  const label = (k: string) =>
    meta?.columns.find((c) => c.key === k)?.full_label ?? k

  return (
    <div className="app">
      <header className="top">
        <div className="top__row">
          <div className="mark">
            <span className="mark__g" aria-hidden="true">花</span>
            <span className="mark__n">
              Product Planner <span>/ {status ? status.total.toLocaleString('vi-VN') : '…'} SKU</span>
            </span>
          </div>

          {multi ? (
            <div className="search search--multi">
              <ListBullets size={15} aria-hidden="true" />
              {/* Ctrl+Enter chạy tra cứu: Enter thường phải để xuống dòng vì
                  đây là chỗ dán danh sách nhiều dòng. */}
              <textarea
                ref={area} value={codes} onChange={(e) => onCodes(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault(); onRunLookup()
                  }
                }}
                placeholder={'Dán danh sách mã, mỗi mã một dòng…\nCtrl + Enter để tra'}
                aria-label="Danh sách mã cần tra" spellCheck={false} rows={1}
              />
              {codeCount > 0 && (
                <button type="button" className="search__go" onClick={onRunLookup}>
                  Tra {codeCount}
                </button>
              )}
              {codes && (
                <button type="button" className="search__x" onClick={() => onCodes('')}
                        aria-label="Xoá danh sách">
                  <X size={12} weight="bold" />
                </button>
              )}
            </div>
          ) : (
            <div className="search">
              <MagnifyingGlass size={15} aria-hidden="true" />
              <input
                ref={input} value={query} onChange={(e) => onQuery(e.target.value)}
                placeholder="Tra cứu mã, tên sản phẩm, mô tả, thông số…"
                aria-label="Tra cứu" autoComplete="off" spellCheck={false}
              />
              {query && (
                <button type="button" className="search__x" onClick={() => onQuery('')}
                        aria-label="Xoá từ khoá">
                  <X size={12} weight="bold" />
                </button>
              )}
              <kbd>/</kbd>
            </div>
          )}

          <button
            type="button" className={`btn btn--sq ${multi ? 'is-on' : ''}`}
            onClick={() => onMulti(!multi)}
            aria-pressed={multi}
            aria-label={multi ? 'Về tra cứu một mã' : 'Tra nhiều mã cùng lúc'}
            title={multi ? 'Tra cứu một mã' : 'Tra nhiều mã cùng lúc'}
          >
            {multi ? <MagnifyingGlass size={15} /> : <ListBullets size={15} />}
          </button>

          <button
            type="button" className="btn btn--sq"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối'}
            title={theme === 'dark' ? 'Nền sáng' : 'Nền tối'}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          <button type="button" className="btn btn--go" onClick={() => void cloneNow()}
                  disabled={cloning}>
            <ArrowsClockwise size={14} weight="bold" className={cloning ? 'spin' : ''} />
            {cloning ? 'Đang clone…' : 'Clone ngay'}
          </button>
        </div>

        <div className="filters" hidden={multi}>
          <select className="fsel" aria-label="Lọc theo hãng"
                  value={filters.brand ?? ''} onChange={(e) => onPatch({ brand: e.target.value })}>
            <option value="">Mọi hãng</option>
            {facets?.brand.map((f) => (
              <option key={f.value} value={f.value}>{f.value} ({f.count})</option>
            ))}
          </select>

          <select className="fsel" aria-label="Lọc theo nhóm"
                  value={filters.category ?? ''} onChange={(e) => onPatch({ category: e.target.value })}>
            <option value="">Mọi nhóm</option>
            {facets?.category.map((f) => (
              <option key={f.value} value={f.value}>{f.value} ({f.count})</option>
            ))}
          </select>

          <select className="fsel" aria-label="Lọc theo series"
                  value={filters.series ?? ''} onChange={(e) => onPatch({ series: e.target.value })}>
            <option value="">Mọi series</option>
            {facets?.series.map((f) => (
              <option key={f.value} value={f.value}>{f.value} ({f.count})</option>
            ))}
          </select>

          <select className="fsel" aria-label="Lọc theo trạng thái"
                  value={filters.presence ?? 'present'}
                  onChange={(e) => onPatch({ presence: e.target.value as SearchFilters['presence'] })}>
            <option value="present">Đang có</option>
            <option value="gone">Đã rời đi</option>
            <option value="all">Tất cả</option>
          </select>

          <select className="fsel" aria-label="Lọc theo ô trống"
                  value={filters.missing ?? ''} onChange={(e) => onPatch({ missing: e.target.value })}>
            <option value="">Ô trống: bỏ qua</option>
            {MISSING_KEYS.map((k) => <option key={k} value={k}>Ô trống: {label(k)}</option>)}
          </select>

          {/* Sắp xếp là một ô chọn chứ không phải bấm tiêu đề cột: kết quả giờ
              là danh sách card, không còn hàng tiêu đề nào để bấm. */}
          <select className="fsel" aria-label="Sắp xếp"
                  value={`${order}|${direction}`}
                  onChange={(e) => {
                    const [o, d] = e.target.value.split('|')
                    onSort(o, d as SortDir)
                  }}>
            {SORT_KEYS.flatMap((k) => [
              <option key={`${k}|asc`} value={`${k}|asc`}>Sắp: {label(k)} tăng</option>,
              <option key={`${k}|desc`} value={`${k}|desc`}>Sắp: {label(k)} giảm</option>,
            ])}
          </select>

          <span className="filters__sp" />
          {meta && !meta.source_path ? (
            <span className="filters__warn">
              <WarningCircle size={13} weight="fill" /> Chưa trỏ tới file Excel
            </span>
          ) : (
            <span className="filters__n" title={meta?.source_path}>
              Clone {ago(status?.last_run?.started_at)}
            </span>
          )}
        </div>
      </header>

      <main className="stage">{children}</main>
    </div>
  )
}
