/** Nút P&L của khung Review: dán Model · SL · Giá → P&L → bảng + tổng → sửa → bấm lại → Xuất (server giả). */
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '@/app/App'
import { AppProvider } from '@/app/store'
import { ToastRegion } from '@/components/Toasts'
import { ReviewPanel } from '@/features/review/ReviewPanel'
import { installServer, type FakeServer } from './server'
import { setNarrow } from './narrow'

let srv: FakeServer
beforeEach(() => { srv = installServer() })

/** Ba cột từ Excel; dòng 2 trùng mã dòng 1, dòng 3 không có trong Master. */
const DAN = 'TGB1N-63 2P C63\t100\t59,500\nTGB1N-63 2P C63\t2\t60000\nXYZ-123\t2\t10000\n'
const GUI = [
  { ma: 'TGB1N-63 2P C63', sl: '100', gia: '59,500' },
  { ma: 'TGB1N-63 2P C63', sl: '2', gia: '60000' },
  { ma: 'XYZ-123', sl: '2', gia: '10000' },
]

async function mo() {
  const user = userEvent.setup()
  render(
    <AppProvider>
      <ReviewPanel active onOpen={() => {}} onExport={() => {}} />
      <ToastRegion />
    </AppProvider>,
  )
  return user
}

async function tinh(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByLabelText('Model báo giá dòng 1'))
  await user.paste(DAN)
  await user.click(screen.getByRole('button', { name: 'P&L' }))
  return screen.findByRole('table', { name: 'Kết quả P&L' })
}

describe('P&L: Tính', () => {
  it('gửi đúng thứ tự, không gộp mã trùng; bảng hiện tổng, profit, dòng chưa tính', async () => {
    const user = await mo()
    const bang = await tinh(user)
    expect(srv.last('pl_tinh')).toEqual({ dong: GUI })
    const rows = within(bang).getAllByRole('row')
    expect(within(bang).getAllByText('TGB1N-63 2P C63')).toHaveLength(2)
    expect(within(bang).getByText('Không có trong Master')).toBeInTheDocument()
    expect(within(bang).getByText('5,950,000')).toBeInTheDocument()
    expect(within(bang).getByText('Profit (chưa VAT)')).toBeInTheDocument()
    expect(within(bang).getByText('VAT 8%')).toBeInTheDocument()
    expect(screen.getByText('1 dòng chưa tính')).toBeInTheDocument()
    expect(rows.some((r) => r.classList.contains('is-lo'))).toBe(true)
    expect(screen.getByRole('button', { name: 'Xuất Excel' })).toBeEnabled()
  })

  it('dồn dòng trống ở giữa trước khi gửi', async () => {
    const user = await mo()
    await user.click(screen.getByLabelText('Model báo giá dòng 1'))
    await user.paste('A\t1\t2\n\t\t\nB\t3\t4')
    await user.click(screen.getByRole('button', { name: 'P&L' }))
    await waitFor(() => expect(srv.last('pl_tinh')).toEqual({
      dong: [{ ma: 'A', sl: '1', gia: '2' }, { ma: 'B', sl: '3', gia: '4' }] }))
    expect((screen.getByLabelText('Model báo giá dòng 2') as HTMLInputElement).value).toBe('B')
  })

  it('sửa một ô sau khi Tính: kết quả mờ, báo Tính lại, Xuất khoá', async () => {
    const user = await mo()
    const bang = await tinh(user)
    await user.type(screen.getByLabelText('SL báo giá dòng 1'), '0')
    expect(screen.getByText('Đã sửa — bấm P&L để tính lại')).toBeInTheDocument()
    expect(bang.closest('.pl__kq')).toHaveClass('is-cu')
    expect(screen.getByRole('button', { name: 'Xuất Excel' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'P&L' }))
    await waitFor(() => expect(screen.queryByText('Đã sửa — bấm P&L để tính lại')).toBeNull())
    expect(screen.getByRole('button', { name: 'Xuất Excel' })).toBeEnabled()
  })
})

describe('P&L: Xoá review', () => {
  it('bỏ bảng P&L và hộp file vừa xuất, giữ bảng nhập; bấm P&L lại thì tính lại', async () => {
    const user = await mo()
    await tinh(user)
    await user.click(screen.getByRole('button', { name: 'Xuất Excel' }))
    await screen.findByRole('region', { name: 'Kết quả xuất' })
    const truoc = srv.names().filter((n) => n === 'pl_tinh').length
    await user.click(screen.getByRole('button', { name: 'Xoá review' }))
    expect(screen.queryByRole('table', { name: 'Kết quả P&L' })).toBeNull()
    expect(screen.queryByRole('region', { name: 'Kết quả xuất' })).toBeNull()
    expect(screen.getByLabelText('Model báo giá dòng 1')).toHaveValue('TGB1N-63 2P C63')
    expect(srv.names().filter((n) => n === 'pl_tinh').length).toBe(truoc)
    await user.click(screen.getByRole('button', { name: 'P&L' }))
    await screen.findByRole('table', { name: 'Kết quả P&L' })
    expect(srv.names().filter((n) => n === 'pl_tinh').length).toBe(truoc + 1)
  })
})

describe('P&L: vị trí nút Xuất', () => {
  it('xuat_nam_cung_hang_xoa_review_kieu_giong_nhau', async () => {
    const user = await mo()
    await tinh(user)
    const xoa = screen.getByRole('button', { name: 'Xoá review' })
    const xuat = screen.getByRole('button', { name: 'Xuất Excel' })
    expect(xuat.parentElement).toBe(xoa.parentElement)
    expect(xuat).toHaveClass('btn', 'kq__btn')
    expect(xuat).not.toHaveClass('btn--go')
  })
})

describe('P&L: Xuất', () => {
  it('gửi đúng dòng đã tính, hiện tên file, Mở file / Mở thư mục', async () => {
    const user = await mo()
    await tinh(user)
    await user.click(screen.getByRole('button', { name: 'Xuất Excel' }))
    const kq = await screen.findByRole('region', { name: 'Kết quả xuất' })
    expect(srv.last('pl_xuat')).toEqual({ dong: GUI })
    expect(within(kq).getByText('PL_261024.xlsx')).toBeInTheDocument()
    await user.click(within(kq).getByRole('button', { name: 'Mở thư mục' }))
    expect(srv.last('pl_mo')).toEqual({ file: 'PL_261024.xlsx', kieu: 'thu_muc' })
    await user.click(within(kq).getByRole('button', { name: 'Mở file' }))
    expect(srv.last('pl_mo')).toEqual({ file: 'PL_261024.xlsx', kieu: 'file' })
  })

  it('không có dòng tính được thì Xuất khoá', async () => {
    const user = await mo()
    await user.click(screen.getByLabelText('Model báo giá dòng 1'))
    await user.paste('XYZ-123\t2\t10000\n')
    await user.click(screen.getByRole('button', { name: 'P&L' }))
    await screen.findByRole('table', { name: 'Kết quả P&L' })
    expect(screen.getByRole('button', { name: 'Xuất Excel' })).toBeDisabled()
  })

  it('Xoá hết: một dòng trống, bỏ kết quả và hộp file', async () => {
    const user = await mo()
    await tinh(user)
    await user.click(screen.getByRole('button', { name: 'Xuất Excel' }))
    await screen.findByRole('region', { name: 'Kết quả xuất' })
    await user.click(screen.getByRole('button', { name: 'Xoá hết' }))
    expect(screen.queryByRole('table', { name: 'Kết quả P&L' })).toBeNull()
    expect(screen.queryByRole('region', { name: 'Kết quả xuất' })).toBeNull()
    expect((screen.getByLabelText('Model báo giá dòng 1') as HTMLInputElement).value).toBe('')
    expect(screen.queryByLabelText('Model báo giá dòng 2')).toBeNull()
  })
})

describe('P&L: chỉ trên máy tính', () => {
  it('nút P&L nằm trong khung Review trên máy tính; màn hẹp thì không có; mở app không gọi pl_*', async () => {
    const user = userEvent.setup()
    render(<App />)
    const nav = await screen.findByRole('navigation', { name: 'Chuyển khung' })
    expect(within(nav).queryByRole('button', { name: 'P&L' })).toBeNull()   // không còn là một mặt riêng
    await user.click(within(nav).getByRole('button', { name: 'Review' }))
    const khung = screen.getByRole('heading', { name: 'Review' }).closest('.panel') as HTMLElement
    expect(within(khung).getByRole('button', { name: 'P&L' })).toBeInTheDocument()
    expect(srv.names().filter((n) => n.startsWith('pl_'))).toEqual([])
    act(() => setNarrow(true))
    await waitFor(() => expect(within(khung).queryByRole('button', { name: 'P&L' })).toBeNull())
  })
})
