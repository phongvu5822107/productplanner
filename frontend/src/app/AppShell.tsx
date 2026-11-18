import { useEffect, useRef } from 'react'
import {
  ArrowsClockwise, ListBullets, MagnifyingGlass, Moon, Sun, X,
} from '@phosphor-icons/react'
import { TailscaleSwitch } from '@/components/TailscaleSwitch'
import {AppSwitch} from '@/components/AppSwitch'
import {laTaiMay,luuCuon} from '@/services/trangThai'
import { count } from '@/services/format'
import { useApp } from './store'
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
  children: React.ReactNode
}

export function AppShell({
  multi, onMulti, codes, onCodes, codeCount, onRunLookup,
  query, onQuery, children,
}: Props) {
  const { status, theme, setTheme, cloning, cloneNow } = useApp()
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

  return (
    <div className="app">
      <header className="top">
        <div className="top__row">
          <div className="mark">
            <span className="mark__g" aria-hidden="true">花</span>
            <span className={laTaiMay() ? 'mark__n mark__n--app' : 'mark__n'}>
              {laTaiMay()?<AppSwitch hienTai="planner" truocKhiDi={luuCuon}/>:<>Product Planner</>} <span>/ {status ? count(status.total) : '…'} SKU</span>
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

          <TailscaleSwitch />

          <button
            type="button" className="btn btn--sq"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối'}
            title={theme === 'dark' ? 'Nền sáng' : 'Nền tối'}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          {/* aria-label giữ tên nút khi màn hẹp chỉ còn icon (chữ bị ẩn bằng CSS). */}
          <button type="button" className="btn btn--go btn--clone" onClick={() => void cloneNow()}
                  disabled={cloning} aria-label={cloning ? 'Đang clone…' : 'Clone'}>
            <ArrowsClockwise size={14} weight="bold" className={cloning ? 'spin' : ''} />
            <span className="btn__t">{cloning ? 'Đang clone…' : 'Clone'}</span>
          </button>
        </div>

      </header>

      <main className="stage">{children}</main>
    </div>
  )
}
