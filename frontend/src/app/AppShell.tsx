import { useEffect, useRef } from 'react'
import { ArrowsClockwise, MagnifyingGlass, Moon, Sun, X } from '@phosphor-icons/react'
import { TailscaleSwitch } from '@/components/TailscaleSwitch'
import {AppSwitch} from '@/components/AppSwitch'
import {laTaiMay,luuCuon} from '@/services/trangThai'
import { count } from '@/services/format'
import { useApp } from './store'
import './shell.css'

interface Props {
  query: string
  onQuery: (v: string) => void
  children: React.ReactNode
}

export function AppShell({ query, onQuery, children }: Props) {
  const { status, theme, setTheme, cloning, cloneNow } = useApp()
  const input = useRef<HTMLInputElement>(null)

  // Phím `/` nhảy vào ô tìm kiếm. Bỏ qua khi con trỏ đang trong một ô nhập
  // khác, nếu không sẽ không gõ được dấu gạch chéo.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement | null
      const typing = !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' ||
                              el.isContentEditable)
      if (e.key === '/' && !typing) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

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
