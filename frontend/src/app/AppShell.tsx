import { useEffect, useRef } from 'react'
import { MagnifyingGlass, Moon, Sun, X } from '@phosphor-icons/react'
import { NutClone } from '@/components/NutClone'
import { TailscaleSwitch } from '@/components/TailscaleSwitch'
import {AppSwitch} from '@/components/AppSwitch'
import {laTaiMay,luuCuon} from '@/services/trangThai'
import { count } from '@/services/format'
import { useApp } from './store'
import { sanSang } from '@chung/chuyen-app'
import { So } from '@/components/Vfx'
import './shell.css'

interface Props {
  query: string
  onQuery: (v: string) => void
  children: React.ReactNode
}

export function AppShell({ query, onQuery, children }: Props) {
  const { status, theme, setTheme, booting } = useApp()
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

  // Hiệu ứng chuyển app: dữ liệu đầu đã về, khung chính vẽ xong (cảnh in còn chờ DOM yên).
  useEffect(() => { if (!booting) sanSang() }, [booting])

  return (
    <div className="app">
      <header className="top" data-vfx-khoi="0">
        <div className="top__row">
          <div className="mark">
            <AppSwitch hienTai="planner" truocKhiDi={luuCuon}/>
            <span className="mark__n">Product Planner <span>/ {status ? <So>{count(status.total)}</So> : '…'} SKU</span></span>
          </div>

          <div className="search" data-vfx-khoi="5">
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

          {laTaiMay() && <NutClone />}
        </div>

      </header>

      <main className="stage">{children}</main>
    </div>
  )
}
