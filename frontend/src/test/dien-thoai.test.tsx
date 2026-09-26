import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { useNarrow } from '@/services/useNarrow'
import { useBackClose } from '@/services/useBackClose'
import { setNarrow } from './narrow'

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

describe('useBackClose', () => {
  it('nút Back (popstate) đóng tấm thay vì rời trang', async () => {
    const user = userEvent.setup()
    render(<Tam />)
    const truoc = history.length
    await user.click(screen.getByText('Mở'))
    expect(history.length).toBe(truoc + 1)
    act(() => { window.dispatchEvent(new PopStateEvent('popstate', { state: null })) })
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('đóng bằng nút thì tự lùi mục history đã đẩy', async () => {
    const back = vi.spyOn(history, 'back').mockImplementation(() => {})
    const user = userEvent.setup()
    render(<Tam />)
    await user.click(screen.getByText('Mở'))
    await user.click(screen.getByText('Đóng'))
    expect(back).toHaveBeenCalledTimes(1)
  })

  it('popstate do chính ta lùi (đóng rồi mở lại nhanh) không đóng oan tấm mới', async () => {
    vi.spyOn(history, 'back').mockImplementation(() => {})
    const user = userEvent.setup()
    render(<Tam />)
    await user.click(screen.getByText('Mở'))
    await user.click(screen.getByText('Đóng'))
    await user.click(screen.getByText('Mở'))
    // popstate của lần lùi ở trên về muộn — không phải người dùng bấm Back.
    act(() => { window.dispatchEvent(new PopStateEvent('popstate', { state: null })) })
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    // Back thật kế tiếp thì đóng.
    act(() => { window.dispatchEvent(new PopStateEvent('popstate', { state: null })) })
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('tắt (màn rộng) thì không đụng history', async () => {
    const push = vi.spyOn(history, 'pushState')
    const user = userEvent.setup()
    render(<Tam enabled={false} />)
    await user.click(screen.getByText('Mở'))
    expect(push).not.toHaveBeenCalled()
  })
})
