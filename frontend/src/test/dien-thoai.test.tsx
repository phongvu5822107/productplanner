import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode, useState } from 'react'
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
