import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { App } from '@/app/App'
import { useNarrow } from '@/services/useNarrow'
import { useBackClose } from '@/services/useBackClose'
import { setNarrow } from './narrow'
import { installServer } from './server'

function Hep() {
  return <p>{useNarrow() ? 'hẹp' : 'rộng'}</p>
}

describe('useNarrow', () => {
  it('theo matchMedia và đổi khi bề ngang đổi', () => {
    render(<Hep />)
    expect(screen.getByText('rộng')).toBeInTheDocument()
    act(() => setNarrow(true))
    expect(screen.getByText('hẹp')).toBeInTheDocument()
    act(() => setNarrow(false))
    expect(screen.getByText('rộng')).toBeInTheDocument()
  })
})

function Tam({ enabled = true }: { enabled?: boolean }) {
  const [open, setOpen] = useState(false)
  useBackClose(open, () => setOpen(false), enabled)
  return (
    <>
      <button onClick={() => setOpen(true)}>Mở</button>
      {open && <div role="dialog" aria-label="Tấm"><button onClick={() => setOpen(false)}>Đóng</button></div>}
    </>
  )
}

const pop = (ppSheet?: number) => act(() => {
  window.dispatchEvent(new PopStateEvent('popstate', { state: ppSheet ? { ppSheet } : null }))
})
const dau = () => (history.state as { ppSheet?: number } | null)?.ppSheet

function Hai() {
  const [a, setA] = useState(false)
  const [b, setB] = useState(false)
  useBackClose(a, () => setA(false))
  useBackClose(b, () => setB(false))
  return (
    <>
      <button onClick={() => setA(true)}>Mở A</button>
      <button onClick={() => setB(true)}>Mở B</button>
      <button onClick={() => { setA(false); setB(false) }}>Đóng cả hai</button>
      {a && <div role="dialog" aria-label="A" />}
      {b && <div role="dialog" aria-label="B" />}
    </>
  )
}

describe('useBackClose', () => {
  it('nút Back (popstate) đóng tấm thay vì rời trang', async () => {
    const user = userEvent.setup()
    render(<Tam />)
    const truoc = history.length
    await user.click(screen.getByText('Mở'))
    expect(history.length).toBe(truoc + 1)
    pop()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('đóng bằng nút thì tự lùi đúng một mục', async () => {
    const go = vi.spyOn(history, 'go').mockImplementation(() => {})
    const user = userEvent.setup()
    render(<Tam />)
    await user.click(screen.getByText('Mở'))
    await user.click(screen.getByText('Đóng'))
    expect(go).toHaveBeenCalledTimes(1)
    expect(go).toHaveBeenCalledWith(-1)
  })

  it('popstate do chính ta lùi (đóng rồi mở lại) không đóng oan tấm mới', async () => {
    vi.spyOn(history, 'go').mockImplementation(() => {})
    const user = userEvent.setup()
    render(<Tam />)
    await user.click(screen.getByText('Mở'))
    await user.click(screen.getByText('Đóng'))
    await user.click(screen.getByText('Mở'))
    pop()                     // popstate của lần lùi ở trên về muộn
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    pop()                     // Back thật kế tiếp thì đóng
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('StrictMode (effect chạy đôi): dùng lại mục, không lùi, không mục mồ côi', async () => {
    const go = vi.spyOn(history, 'go').mockImplementation(() => {})
    const user = userEvent.setup()
    render(<StrictMode><Tam /></StrictMode>)
    const truoc = history.length
    await user.click(screen.getByText('Mở'))
    expect(history.length).toBe(truoc + 1)
    expect(go).not.toHaveBeenCalled()
    pop()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('hai tấm chồng: Back đóng tấm trên; Forward không đóng oan tấm dưới', async () => {
    const user = userEvent.setup()
    render(<Hai />)
    await user.click(screen.getByText('Mở A'))
    const a = dau()
    await user.click(screen.getByText('Mở B'))
    const b = dau()
    pop(a)                    // Back: về mục của A
    expect(screen.queryByRole('dialog', { name: 'B' })).toBeNull()
    expect(screen.getByRole('dialog', { name: 'A' })).toBeInTheDocument()
    pop(b)                    // Forward: về mục (mồ côi) của B
    expect(screen.getByRole('dialog', { name: 'A' })).toBeInTheDocument()
  })

  it('hai tấm đóng trong cùng một lần: gom thành MỘT history.go(-2)', async () => {
    const go = vi.spyOn(history, 'go').mockImplementation(() => {})
    const user = userEvent.setup()
    render(<Hai />)
    await user.click(screen.getByText('Mở A'))
    await user.click(screen.getByText('Mở B'))
    await user.click(screen.getByText('Đóng cả hai'))
    expect(go).toHaveBeenCalledTimes(1)
    expect(go).toHaveBeenCalledWith(-2)
  })

  it('tắt (màn rộng) thì không đụng history', async () => {
    const push = vi.spyOn(history, 'pushState')
    const user = userEvent.setup()
    render(<Tam enabled={false} />)
    await user.click(screen.getByText('Mở'))
    expect(push).not.toHaveBeenCalled()
  })
})


describe('Điện thoại: tab đáy năm khung', () => {
  const NAV = 'Chuyển khung'
  const DRUM_CSS = readFileSync(join(process.cwd(), 'src', 'cockpit', 'drum.css'), 'utf-8')
  /** Khối `@media (max-width: 700px) { … }` đầu tiên — cùng điểm ngắt với useNarrow(). */
  const khoiHep = () => {
    const i = DRUM_CSS.indexOf('@media (max-width: 700px) {')
    expect(i, 'không thấy khối @media (max-width: 700px)').toBeGreaterThan(-1)
    return DRUM_CSS.slice(i)
  }

  it('năm nút, mỗi nút một khung, bấm Việc thì sang Việc', async () => {
    installServer()
    act(() => setNarrow(true))
    const user = userEvent.setup()
    render(<App />)
    await screen.findByRole('button', { name: /Clone ngay/i })
    const nav = within(screen.getByRole('navigation', { name: NAV }))
    const nut = nav.getAllByRole('button')
    expect(nut.map((b) => b.textContent?.replace(/\d+$/, ''))).toEqual(
      ['Tổng quan', 'Kết quả', 'Lịch sử', 'Tồn kho', 'Việc'])
    await user.click(nut[4])
    expect(nut[4]).toHaveAttribute('aria-current', 'true')
    // Màn hẹp đã phẳng sẵn: không nút nào có nghĩa "bung/thu".
    expect(nut[4]).not.toHaveAttribute('aria-expanded')
  })

  it('tab chia đều (flex 1 1 0, min-width 0, không width cố định), cao ≥ 44px', () => {
    const khoi = /\.dnav\s*\{([^}]*)\}/.exec(khoiHep())
    expect(khoi, 'không thấy .dnav trong khối màn hẹp').not.toBeNull()
    const css = khoi![1]
    expect(css).toMatch(/flex:\s*1\s+1\s+0\b/)
    expect(css).toMatch(/min-width:\s*0\b/)
    expect(css).not.toMatch(/(^|[;\s])width\s*:/)
    const h = /height:\s*([\d.]+)px/.exec(css)
    expect(h, 'không thấy height của .dnav').not.toBeNull()
    expect(+h![1]).toBeGreaterThanOrEqual(44)
  })

  it('đủ chỗ cho nhãn dài nhất ở bề ngang 360px: năm tab không tràn chữ sang tab bên', () => {
    // jsdom không đo được bề ngang, nên canh bằng số học trên chính CSS. Hằng số
    // duy nhất đo ngoài đời: "Tổng quan" (nhãn dài nhất) rộng 57,0px ở cỡ chữ 11px
    // — đo bằng Chromium với Be Vietnam Pro 400 nhúng cục bộ — tức 57/11 px mỗi px cỡ chữ.
    const PX_MOI_CO = 57.0 / 11
    const khoi = khoiHep()
    const lay = (sel: string, prop: RegExp) => {
      const b = new RegExp(`${sel}\\s*\\{([^}]*)\\}`).exec(khoi)
      expect(b, `không thấy ${sel} trong khối màn hẹp`).not.toBeNull()
      const m = prop.exec(b![1])
      expect(m, `không thấy ${prop} trong ${sel}`).not.toBeNull()
      return +m![1]
    }
    const man = 360
    const dem = lay('\\.drum__foot', /padding:\s*[\d.]+px\s+([\d.]+)px/) * 2
    const khe = lay('\\.drum__foot', /(?:^|[;\s])gap:\s*([\d.]+)px/)
    const dial = lay('\\.dial__btn', /width:\s*([\d.]+)px/)
    const gapTab = lay('\\.drum__nav', /gap:\s*([\d.]+)px/)
    const co = lay('\\.dnav', /font-size:\s*([\d.]+)px/)
    const dnav = /\.dnav\s*\{([^}]*)\}/.exec(khoi)![1]
    const viền = /border:\s*0\s*;/.test(dnav) ? 0 : 2
    const đệm = +(/padding:\s*0\s+([\d.]+)px/.exec(dnav)?.[1] ?? (/padding:\s*0\s*;/.test(dnav) ? 0 : NaN)) * 2
    expect(Number.isNaN(đệm), 'không đọc được padding ngang của .dnav').toBe(false)

    const rongNav = man - dem - dial - khe
    const rongTab = (rongNav - 4 * gapTab) / 5
    const chua = rongTab - viền - đệm
    expect(PX_MOI_CO * co, `tab ${rongTab.toFixed(1)}px, chứa chữ ${chua.toFixed(1)}px`)
      .toBeLessThanOrEqual(chua + 1)   // 1px: bên lề chữ của "T" và "n"
  })
})
