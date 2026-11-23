/** Kết quả nút Review: bảng tra nhiều mã có tồn MB / MN / Tổng và SL đã nhập (server giả). */
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProvider, useApp } from '@/app/store'
import { TraKetQua } from '@/features/review/TraKetQua'
import { setNarrow } from './narrow'
import { installServer, type FakeServer } from './server'

let srv: FakeServer
beforeEach(() => { srv = installServer() })

type Nhap = { models: string[]; sl: string[] }
const TRONG: Nhap = { models: [], sl: [] }
/** Hai mã có trong fixture (tồn MB 6 · MN 2 · Tổng 8). */
const HAI: Nhap = { models: ['MV520G1-4T0.75B', 'TGM1NE-160L/3300 160A'], sl: ['1', '2'] }

function NutClone() {
  const { cloneNow } = useApp()
  return <button type="button" onClick={() => void cloneNow()}>Clone giả</button>
}

/** Dựng kết quả với `lenh` = 0; `chay(lenh, nhap)` rerender như khung Review bấm nút. */
function mo() {
  const onExport = vi.fn()
  const onOpen = vi.fn()
  const ve = (lenh: number, nhap: Nhap) => (
    <AppProvider>
      <NutClone />
      <TraKetQua lenh={lenh} nhap={nhap} onOpen={onOpen} onExport={onExport} />
    </AppProvider>
  )
  const r = render(ve(0, TRONG))
  return { onExport, onOpen, user: userEvent.setup(), chay: (lenh: number, nhap: Nhap) => r.rerender(ve(lenh, nhap)) }
}

const bang = () => screen.findByRole('table', { name: 'Kết quả Review' })
const dong = (t: HTMLElement) => within(t).getAllByRole('row').slice(1)
/** Ô của dòng `d` dưới cột tên `ten` (theo vị trí tiêu đề cột). */
function o(t: HTMLElement, d: HTMLElement, ten: string) {
  const i = within(t).getAllByRole('columnheader').findIndex((h) => h.textContent === ten)
  expect(i, `không có cột ${ten}`).toBeGreaterThan(-1)
  return within(d).getAllByRole('cell')[i]
}
const soLanTra = () => srv.names().filter((n) => n === 'lookup_many').length

describe('Review: bảng kết quả tra mã', () => {
  it('bang_co_ton_va_ma_trung_khong_gop_giu_thu_tu', async () => {
    const { chay } = mo()
    expect(soLanTra()).toBe(0)                 // lenh 0: không tự tra
    const nhap = { models: ['MV520G1-4T0.75B', 'mv520g1-4t0.75b', 'KHONG'], sl: ['10', '5', ''] }
    chay(1, nhap)
    const t = await bang()
    expect(srv.last('lookup_many')).toEqual(nhap)
    const [a, b, k, ...con] = dong(t)
    expect(con).toHaveLength(0)
    expect(['Tồn MB', 'Tồn MN', 'Tồn tổng', 'SL'].map((c) => o(t, a, c).textContent)).toEqual(['6', '2', '8', '10'])
    expect(o(t, b, 'SL').textContent).toBe('5')
    expect(o(t, a, 'Giá List')).toHaveTextContent('3,163,000')
    expect(k).toHaveTextContent('KHONG')
    expect(k).toHaveTextContent('không tìm thấy')
    expect(within(k).getAllByRole('cell').at(-1)?.textContent).toBe('1')   // ô SL là ô cuối (dòng thiếu có colSpan)
    expect(screen.queryByText(/bị lặp trong danh sách/)).toBeNull()
  })

  it('xuat_nam_cung_hang_xoa_review_dem_ma_khac_nhau', async () => {
    const { chay } = mo()
    chay(1, { models: ['MV520G1-4T0.75B', 'mv520g1-4t0.75b', 'KHONG'], sl: ['1', '2', ''] })
    await bang()
    const xoa = screen.getByRole('button', { name: 'Xoá review' })
    const xuat = screen.getByRole('button', { name: /^Xuất/ })
    expect(xuat.parentElement).toBe(xoa.parentElement)
    expect(xuat).toHaveClass('btn', 'kq__btn')
    expect(xuat).not.toHaveClass('btn--go')
    expect(xuat).toHaveTextContent('Xuất 2')
  })

  it('sl_sai_to_loi', async () => {
    const { chay } = mo()
    chay(1, { models: ['MV520G1-4T0.75B', 'TGM1NE-160L/3300 160A'], sl: ['abc', '3'] })
    const t = await bang()
    const [a, b] = dong(t)
    expect(o(t, a, 'SL')).toHaveClass('is-loi')
    expect(o(t, b, 'SL')).not.toHaveClass('is-loi')
    expect(o(t, b, 'SL')).toHaveTextContent('3')
  })

  it('xuat_khong_tick_gui_models_cua_ket_qua_dang_hien', async () => {
    const { chay, user, onExport } = mo()
    chay(1, { models: ['A', 'B'], sl: ['', ''] })
    await bang()
    chay(1, { models: ['C'], sl: ['2'] })      // sửa bảng nhập nhưng chưa bấm lại
    await user.click(screen.getByRole('button', { name: /^Xuất/ }))
    expect(onExport).toHaveBeenCalledWith({ models: ['A', 'B'] })
    expect(soLanTra()).toBe(1)
  })

  it('xuat_co_tick_gui_sku_ids', async () => {
    const { chay, user, onExport, onOpen } = mo()
    chay(1, HAI)
    const t = await bang()
    await user.click(screen.getByRole('checkbox', { name: 'Chọn TGM1NE-160L/3300 160A' }))
    expect(onOpen).not.toHaveBeenCalled()      // tick không mở card
    await user.click(screen.getByRole('button', { name: /^Xuất 1$/ }))
    expect(onExport).toHaveBeenCalledWith({ sku_ids: [3] })
    await user.click(within(dong(t)[0]).getByText('MV520G1-4T0.75B'))
    expect(onOpen).toHaveBeenCalledWith(1)
  })

  it('chon_tat_ca_o_dau_cot', async () => {
    const { chay, user } = mo()
    chay(1, HAI)
    const t = await bang()
    // Ô "Chọn tất cả" nằm ngay đầu cột tick của bảng (như bảng Đặt hàng), không còn hàng riêng.
    const tatCa = within(within(t).getAllByRole('columnheader')[0]).getByRole('checkbox', { name: 'Chọn tất cả' })
    const dong = ['Chọn MV520G1-4T0.75B', 'Chọn TGM1NE-160L/3300 160A']
    await user.click(tatCa)
    for (const ten of dong) expect(screen.getByRole('checkbox', { name: ten })).toBeChecked()
    expect(tatCa).toBeChecked()
    await user.click(tatCa)
    for (const ten of dong) expect(screen.getByRole('checkbox', { name: ten })).not.toBeChecked()
  })

  it('hep_khong_tick_khong_xuat', async () => {
    act(() => setNarrow(true))
    const { chay } = mo()
    chay(1, HAI)
    await bang()
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0)
    expect(screen.queryByRole('button', { name: /^Xuất/ })).toBeNull()
  })

  it('clone_xong_chay_lai_va_bo_tick', async () => {
    const { chay, user } = mo()
    chay(1, HAI)
    await bang()
    await user.click(screen.getByRole('checkbox', { name: 'Chọn MV520G1-4T0.75B' }))
    expect(screen.getByRole('button', { name: /^Xuất 1$/ })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clone giả' }))
    await waitFor(() => expect(soLanTra()).toBe(2))
    expect(srv.last('lookup_many')).toEqual(HAI)
    await waitFor(() => expect(screen.getByRole('checkbox', { name: 'Chọn MV520G1-4T0.75B' })).not.toBeChecked())
    expect(screen.getByRole('button', { name: /^Xuất 2$/ })).toBeInTheDocument()
  })

  it('xoa_bo_ket_qua', async () => {
    const { chay, user } = mo()
    chay(1, HAI)
    await bang()
    await user.click(screen.getByRole('button', { name: 'Xoá review' }))
    expect(screen.queryByRole('table', { name: 'Kết quả Review' })).toBeNull()
    expect(soLanTra()).toBe(1)
  })
})
