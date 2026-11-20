import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { App } from '@/app/App'
import { useNarrow } from '@/services/useNarrow'
import { useBackClose } from '@/services/useBackClose'
import { chonKhung, setNarrow } from './narrow'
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


describe('Điện thoại: nút chọn khung', () => {
  const NAV = 'Chuyển khung'
  const DRUM_CSS = readFileSync(join(process.cwd(), 'src', 'cockpit', 'drum.css'), 'utf-8')
  /** Khối `@media (max-width: 700px) { … }` đầu tiên — cùng điểm ngắt với useNarrow(). */
  const khoiHep = () => {
    const i = DRUM_CSS.indexOf('@media (max-width: 700px) {')
    expect(i, 'không thấy khối @media (max-width: 700px)').toBeGreaterThan(-1)
    return DRUM_CSS.slice(i)
  }

  async function moApp() {
    installServer()
    act(() => setNarrow(true))
    const user = userEvent.setup()
    render(<App />)
    await screen.findByRole('button', { name: /^Clone$/i })
    const nav = within(screen.getByRole('navigation', { name: NAV }))
    const nut = nav.getByRole('button')
    /** Các dòng của danh sách (mọi nút trong nav trừ nút mở). */
    const muc = () => nav.getAllByRole('button').filter((b) => b !== nut)
    return { user, nav, nut, muc }
  }
  const nhan = (b: HTMLElement) => b.textContent?.replace(/\d+$/, '')

  it('nut_chon_khung_mo_danh_sach_cac_khung', async () => {
    const { user, nav, nut, muc } = await moApp()
    expect(nav.getAllByRole('button')).toHaveLength(1)
    expect(nut.textContent).toMatch(/^Tổng quan/)
    expect(nut).toHaveAttribute('aria-expanded', 'false')
    await user.click(nut)
    expect(nut).toHaveAttribute('aria-expanded', 'true')
    expect(muc().map(nhan)).toEqual(['Tổng quan', 'Kết quả', 'Lịch sử', 'Tồn kho', 'Việc', 'Review'])
    expect(muc()[0]).toHaveAttribute('aria-current', 'true')
    await user.click(muc()[4])
    expect(muc()).toHaveLength(0)
    expect(nut).toHaveAttribute('aria-expanded', 'false')
    expect(nut.textContent).toMatch(/^Việc/)
    await user.click(nut)
    expect(muc()[4]).toHaveAttribute('aria-current', 'true')
    expect(muc()[0]).not.toHaveAttribute('aria-current')
  })

  it('esc_va_bam_ngoai_dong_danh_sach', async () => {
    const { user, nut, muc } = await moApp()
    await user.click(nut)
    expect(muc().length).toBeGreaterThan(0)
    await user.keyboard('{Escape}')
    expect(muc()).toHaveLength(0)
    expect(nut).toHaveAttribute('aria-expanded', 'false')
    expect(nut).toHaveFocus()
    await user.click(nut)
    expect(muc().length).toBeGreaterThan(0)
    await user.click(document.body)
    expect(muc()).toHaveLength(0)
    expect(nut.textContent).toMatch(/^Tổng quan/)
  })

  it('back_dong_danh_sach', async () => {
    const { user, nut, muc } = await moApp()
    await user.click(nut)
    expect(muc().length).toBeGreaterThan(0)
    pop()
    expect(muc()).toHaveLength(0)
    expect(nut).toHaveAttribute('aria-expanded', 'false')
    expect(nut.textContent).toMatch(/^Tổng quan/)
  })

  it('cham_canh_bao_khi_khung_khac_co_canh_bao', async () => {
    // Server giả mặc định có 2 việc cần xử lý → khung Việc mang cảnh báo.
    const { user, nut, muc } = await moApp()
    await waitFor(() => expect(nut).toHaveAccessibleName(/có cảnh báo/))
    await user.click(nut)
    await user.click(muc().find((b) => nhan(b) === 'Việc')!)
    expect(nut.textContent).toMatch(/^Việc/)
    expect(nut).not.toHaveAccessibleName(/có cảnh báo/)
  })

  it('chon_du_cao_va_chiem_het_cho', () => {
    const khoi = khoiHep()
    const luat = (sel: string) => {
      const b = new RegExp(`${sel}\\s*\\{([^}]*)\\}`).exec(khoi)
      expect(b, `không thấy ${sel} trong khối màn hẹp`).not.toBeNull()
      return b![1]
    }
    const cao = (css: string) => +(/min-height:\s*([\d.]+)px/.exec(css)?.[1] ?? NaN)
    const nut = luat('\\.chon__nut')
    expect(nut).toMatch(/(^|[;\s])(flex:\s*1\b|width:\s*100%)/)
    expect(cao(nut)).toBeGreaterThanOrEqual(44)
    expect(cao(luat('\\.chon__muc'))).toBeGreaterThanOrEqual(44)
  })
})

describe('Điện thoại: bảng nhập của khung Review', () => {
  const REVIEW_CSS = readFileSync(join(process.cwd(), 'src', 'features', 'review', 'review.css'), 'utf-8')

  async function moReview() {
    installServer()
    act(() => setNarrow(true))
    const user = userEvent.setup()
    render(<App />)
    await screen.findByRole('navigation', { name: 'Chuyển khung' })
    await chonKhung(user, /^Review/)
    return user
  }

  it('bang_nhap_review_dung_duoc_tren_dien_thoai', async () => {
    const user = await moReview()
    await user.click(screen.getByLabelText('Model báo giá dòng 1'))
    await user.paste('MV520G1-4T0.75B\t2\n')
    await user.click(screen.getByRole('button', { name: 'Review' }))
    const bang = await screen.findByRole('table', { name: 'Kết quả Review' })
    expect(within(bang).getByText('MV520G1-4T0.75B')).toBeInTheDocument()
  })

  it('ket_qua_review_thanh_the_khong_tran_ngang', async () => {
    // jsdom không dàn trang: kiểm hợp đồng bố cục thẻ (như bảng Tồn kho trên điện thoại) —
    // khối hẹp của review.css ẩn đầu cột, mỗi dòng là lưới 4 cột chia đều, và MỌI ô của dòng
    // tìm thấy lẫn dòng không tìm thấy mang một lớp có vùng lưới riêng (hoặc ẩn) trong khối đó.
    const user = await moReview()
    await user.click(screen.getByLabelText('Model báo giá dòng 1'))
    await user.paste('MV520G1-4T0.75B\t2\nKHONG\t1\n')
    await user.click(screen.getByRole('button', { name: 'Review' }))
    const bang = await screen.findByRole('table', { name: 'Kết quả Review' })
    const hep = REVIEW_CSS.slice(REVIEW_CSS.indexOf('@media (max-width: 700px) {'))
    const luat = (sel: string) => {
      const m = new RegExp(`${sel.replace(/[.()]/g, (c) => `\\${c}`)}\\s*\\{([^}]*)\\}`).exec(hep)
      return m?.[1] ?? ''
    }
    expect(luat('.rv__t thead')).toMatch(/display:\s*none/)
    const hang = luat('.rv__t tr.rv__row')
    expect(hang).toMatch(/display:\s*grid/)
    expect(hang).toMatch(/grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/)
    const [tim, khong, ...con] = within(bang).getAllByRole('row').slice(1)
    expect(con).toHaveLength(0)
    for (const d of [tim, khong]) {
      for (const o of within(d).getAllByRole('cell')) {
        const lop = [...o.classList].find((c) => /^rv__(ma|g|mb|mn|tong|sl|kt)$/.test(c))
        expect(lop, o.outerHTML).toBeDefined()
        expect(luat(`.rv__t td.${lop}`), lop).toMatch(/grid-area:\s*\w+|display:\s*none/)
      }
    }
  })

  it('cot_model_con_du_cho_o_360px', async () => {
    // jsdom không dàn trang: lấy lưới cột của bảng nhập (style inline) rồi thay các biến
    // --bn-* bằng giá trị trong khối hẹp của review.css; phần còn lại là cột Model.
    await moReview()
    const luoi = (document.querySelector('.rvp .bn__dong') as HTMLElement).style.gridTemplateColumns
    const hep = REVIEW_CSS.slice(REVIEW_CSS.indexOf('@media (max-width: 700px) {'))
    const bien = (ten: string) => {
      const m = new RegExp(`${ten}:\\s*([\\d.]+)px`).exec(hep)
      return m ? +m[1] : null
    }
    let codinh = 0
    for (const cot of luoi.split(/\s+(?![^(]*\))/)) {
      const v = /^var\((--[\w-]+),\s*([\d.]+)px\)$/.exec(cot)
      const px = /^([\d.]+)px$/.exec(cot)
      if (v) codinh += bien(v[1]) ?? +v[2]
      else if (px) codinh += +px[1]
      else expect(cot).toBe('minmax(0, 1fr)')
    }
    // 360px trừ lề trống (2 × 8), lề panel (2 × 12), viền panel và bảng (2 × 2).
    expect(360 - 16 - 24 - 4 - codinh).toBeGreaterThanOrEqual(100)
  })
})
