/** Phần kết quả P&L và Đặt hàng tách khỏi bảng nhập: chỉ chạy khi `lenh` tăng (server giả). */
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppProvider } from '@/app/store'
import { DatHangKetQua } from '@/features/dathang/DatHangKetQua'
import { PlKetQua } from '@/features/pl/PlKetQua'
import type { PlDongVao } from '@/services/types'
import { installServer, type FakeServer } from './server'

let srv: FakeServer
beforeEach(() => { srv = installServer() })
const lan = (ten: string) => srv.names().filter((n) => n === ten).length
const cho = () => act(async () => { await new Promise((r) => setTimeout(r, 30)) })

describe('Kết quả P&L', () => {
  it('pl_ket_qua_chi_chay_khi_lenh_tang', async () => {
    const ve = (lenh: number, dong: PlDongVao[]) => <AppProvider><PlKetQua lenh={lenh} dong={dong} /></AppProvider>
    const A = [{ ma: 'TGB1N-63 2P C63', sl: '100', gia: '59,500' }]
    const r = render(ve(0, A))
    await cho()
    expect(lan('pl_tinh')).toBe(0)
    r.rerender(ve(1, A))
    await screen.findByRole('table', { name: 'Kết quả P&L' })
    expect(lan('pl_tinh')).toBe(1)
    expect(srv.last('pl_tinh')).toEqual({ dong: A })
    expect(screen.getByRole('button', { name: 'Xuất Excel' })).toBeEnabled()
    r.rerender(ve(1, [{ ...A[0], sl: '3' }]))   // sửa bảng nhập, chưa bấm Tính
    expect(screen.getByText('Đã sửa — bấm P&L để tính lại')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Xuất Excel' })).toBeDisabled()
    expect(lan('pl_tinh')).toBe(1)
  })
})

describe('Kết quả Đặt hàng', () => {
  it('dat_hang_ket_qua_chi_chay_khi_lenh_tang', async () => {
    const user = userEvent.setup()
    const ve = (lenh: number, text: string, nguoi = 'Phong') => (
      <AppProvider><DatHangKetQua lenh={lenh} text={text} thang={11} nguoi={nguoi} /></AppProvider>)
    const T = 'TGB1N-63 2P C63\t20\nSZB0-10\t1'
    const r = render(ve(0, T))
    await cho()
    expect(srv.names().filter((n) => n.startsWith('dat_hang_'))).toEqual([])
    r.rerender(ve(1, T))
    await screen.findByRole('table', { name: 'Kết quả review' })
    expect(srv.last('dat_hang_review')).toEqual({ text: T, thang_plan: 11, chon: {} })
    expect(lan('dat_hang_lich_su')).toBe(1)          // lần bấm đầu nạp Lịch sử xuất
    r.rerender(ve(1, T, '  Lan  '))                  // đổi người đề nghị, không chạy lại
    expect(lan('dat_hang_review')).toBe(1)
    await user.click(screen.getByRole('button', { name: /^Xuất/ }))
    await waitFor(() => expect(srv.last('dat_hang_xuat')).toMatchObject({ text: T, thang_plan: 11, nguoi_de_nghi: 'Lan' }))
    r.rerender(ve(1, `${T}\nX\t1`, 'Lan'))           // đổi danh sách, chưa bấm lại
    expect(screen.getByText(/Danh sách đã đổi/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Xuất/ })).toBeDisabled()
    expect(lan('dat_hang_review')).toBe(1)
  })
})
