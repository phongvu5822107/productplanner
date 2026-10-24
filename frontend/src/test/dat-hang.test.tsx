/** Khung Đặt hàng: dán → Review → chọn gợi ý → sửa SL / tick → Xuất (server giả). */
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '@/app/App'
import { AppProvider } from '@/app/store'
import { ToastRegion } from '@/components/Toasts'
import { DatHangPanel } from '@/features/dathang/DatHangPanel'
import { seedSettings } from '@/services/storage'
import * as fx from './fixtures'
import { installServer, type FakeServer } from './server'
import { setNarrow } from './narrow'

let srv: FakeServer
beforeEach(() => { srv = installServer() })

/** Dán 2 cột từ Excel vào ô Model dòng 1. Dòng cuối không có SL. */
const DAN = 'TGB1N-63 2P C63\t20\nSZB0-10\t1\nTGR1-18 12-18A\t20\nSZB0-10\t0\nchỉ chữ\r\n'
/** Chữ khung gửi lên: mỗi dòng của bảng là "model\tsl". */
const TEXT = 'TGB1N-63 2P C63\t20\nSZB0-10\t1\nTGR1-18 12-18A\t20\nSZB0-10\t0\nchỉ chữ\t'
const THANG_SAU = (new Date().getMonth() + 1) % 12 + 1

async function mo() {
  seedSettings({ 'ui.dhNguoiDeNghi': 'Phong' })
  const user = userEvent.setup()
  render(
    <AppProvider>
      <DatHangPanel active />
      <ToastRegion />
    </AppProvider>,
  )
  await screen.findByText(/15\/10 · plan T11 · 35 dòng/)
  return user
}

async function dan(user: ReturnType<typeof userEvent.setup>, o: HTMLElement, chu: string) {
  await user.click(o)
  await user.paste(chu)
}

async function review(user: ReturnType<typeof userEvent.setup>, chu = DAN) {
  await dan(user, screen.getByLabelText('Model dòng 1'), chu)
  await user.click(screen.getByRole('button', { name: 'Review' }))
  await screen.findByRole('table', { name: 'Kết quả review' })
}

const giaTri = (cot: 'Model' | 'SL') =>
  within(screen.getByRole('group', { name: 'Danh sách mã + SL' }))
    .getAllByLabelText(new RegExp(`^${cot} dòng \\d+$`)).map((o) => (o as HTMLInputElement).value)

const dong = (ma: string) => screen.getByRole('row', { name: new RegExp(ma.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) })

describe('Đặt hàng: chỉ trên máy tính', () => {
  it('mặt "Đặt hàng" đứng sau BOM, trước P&L; màn hẹp thì không có', async () => {
    render(<App />)
    const nav = await screen.findByRole('navigation', { name: 'Chuyển khung' })
    const ten = () => within(nav).getAllByRole('button').map((b) => b.textContent?.replace(/\d+$/, ''))
    expect(ten()).toEqual(['Tổng quan', 'Kết quả', 'Lịch sử', 'Tồn kho', 'Việc', 'BOM', 'Đặt hàng', 'P&L'])
    act(() => setNarrow(true))
    expect(ten()).not.toContain('Đặt hàng')
  })

  it('clone xong thì review lại cùng danh sách, giữ gợi ý đã chọn', async () => {
    const user = userEvent.setup()
    render(<App />)
    const nav = await screen.findByRole('navigation', { name: 'Chuyển khung' })
    await user.click(within(nav).getByRole('button', { name: 'Đặt hàng' }))
    await review(user)
    await user.selectOptions(screen.getByLabelText('Gợi ý cho TGR1-18 12-18A'), 'TGR1-18 12-18')
    await waitFor(() => expect(srv.names().filter((n) => n === 'dat_hang_review')).toHaveLength(2))
    await user.click(screen.getByRole('button', { name: 'Clone' }))
    await waitFor(() => expect(srv.names().filter((n) => n === 'dat_hang_review')).toHaveLength(3))
    expect(srv.last('dat_hang_review')).toEqual({ text: TEXT, thang_plan: THANG_SAU, chon: { 3: 3 } })
  })

  it('mở app không gọi route đặt hàng nào khi chưa tới khung', async () => {
    render(<App />)
    await screen.findByRole('navigation', { name: 'Chuyển khung' })
    await act(async () => { await new Promise((r) => setTimeout(r, 40)) })
    expect(srv.names().filter((n) => n.startsWith('dat_hang_'))).toEqual([])
  })
})

describe('Đặt hàng: nhập mã (bảng Model · SL)', () => {
  it('mặc định một dòng, hai ô trống; chưa có mã thì không Review được', async () => {
    await mo()
    expect(giaTri('Model')).toEqual([''])
    expect(giaTri('SL')).toEqual([''])
    expect(screen.getByRole('button', { name: 'Review' })).toBeDisabled()
  })

  it('dán cột Model → đủ số dòng + một dòng trống; dán cột SL điền đúng các dòng đó', async () => {
    const user = await mo()
    await dan(user, screen.getByLabelText('Model dòng 1'), 'A\r\nB\r\nC\r\n')
    expect(giaTri('Model')).toEqual(['A', 'B', 'C', ''])
    expect(giaTri('SL')).toEqual(['', '', '', ''])
    await dan(user, screen.getByLabelText('SL dòng 1'), '20\n1,000\n5')
    expect(giaTri('Model')).toEqual(['A', 'B', 'C', ''])
    expect(giaTri('SL')).toEqual(['20', '1,000', '5', ''])
  })

  it('dán SL trước cũng tạo dòng; dán từ dòng giữa ghi đè từ dòng đó xuống', async () => {
    const user = await mo()
    await dan(user, screen.getByLabelText('SL dòng 1'), '7\n8')
    expect(giaTri('SL')).toEqual(['7', '8', ''])
    await dan(user, screen.getByLabelText('Model dòng 2'), 'X\nY\nZ')
    expect(giaTri('Model')).toEqual(['', 'X', 'Y', 'Z', ''])
    expect(giaTri('SL')).toEqual(['7', '8', '', '', ''])
  })

  it('dán 2 cột (có tab) vào ô Model điền luôn cột SL', async () => {
    const user = await mo()
    await dan(user, screen.getByLabelText('Model dòng 1'), 'A\t20\nB\t5\n')
    expect(giaTri('Model')).toEqual(['A', 'B', ''])
    expect(giaTri('SL')).toEqual(['20', '5', ''])
  })

  it('gõ vào dòng trống cuối thì có thêm một dòng trống; Enter xuống ô cùng cột', async () => {
    const user = await mo()
    await user.type(screen.getByLabelText('Model dòng 1'), 'A')
    expect(giaTri('Model')).toEqual(['A', ''])
    await user.type(screen.getByLabelText('SL dòng 1'), '3{Enter}')
    expect(screen.getByLabelText('SL dòng 2')).toHaveFocus()
    await user.keyboard('{ArrowUp}')
    expect(screen.getByLabelText('SL dòng 1')).toHaveFocus()
  })

  it('xoá một dòng; Xoá hết về một dòng trống', async () => {
    const user = await mo()
    await dan(user, screen.getByLabelText('Model dòng 1'), 'A\t1\nB\t2\nC\t3')
    await user.click(screen.getByRole('button', { name: 'Xoá dòng 2' }))
    expect(giaTri('Model')).toEqual(['A', 'C', ''])
    await user.click(screen.getByRole('button', { name: 'Xoá hết' }))
    expect(giaTri('Model')).toEqual([''])
    expect(giaTri('SL')).toEqual([''])
  })

  it('SL không phải số dương thì ô SL báo sai', async () => {
    const user = await mo()
    await dan(user, screen.getByLabelText('Model dòng 1'), 'A\tabc\nB\t0\nC\t1,478')
    expect(screen.getByLabelText('SL dòng 1')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('SL dòng 2')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('SL dòng 3')).not.toHaveAttribute('aria-invalid', 'true')
  })

  it('Review gửi "model\\tsl" từng dòng, dồn dòng trống ở giữa để số dòng khớp lỗi', async () => {
    const user = await mo()
    await dan(user, screen.getByLabelText('Model dòng 1'), 'A\t1\nB\t2\nC\t3')
    await user.clear(screen.getByLabelText('Model dòng 2'))
    await user.clear(screen.getByLabelText('SL dòng 2'))
    await user.click(screen.getByRole('button', { name: 'Review' }))
    await waitFor(() => expect(srv.last('dat_hang_review')).toMatchObject({ text: 'A\t1\nC\t3' }))
    expect(giaTri('Model')).toEqual(['A', 'C', ''])
  })
})

describe('Đặt hàng: review', () => {
  it('dán → Review: gửi chữ + tháng plan, bảng có đèn, đếm, lỗi nhập, đặt lần trước', async () => {
    const user = await mo()
    expect(screen.getByLabelText('Người đề nghị')).toHaveValue('Phong')
    expect(screen.getByLabelText('Tháng plan')).toHaveValue(String(THANG_SAU))
    await review(user)
    expect(srv.last('dat_hang_review')).toEqual({ text: TEXT, thang_plan: THANG_SAU, chon: {} })
    expect(screen.getByText('Đủ 1 · Thiếu 1 · Mã mới 1 · gộp 1')).toBeInTheDocument()
    expect(screen.getByText(/Dòng 5: thiếu số lượng/)).toBeInTheDocument()
    const a = dong('TGB1N-63 2P C63')
    expect(within(a).getByText('Thiếu')).toBeInTheDocument()
    expect(within(a).getByText('plan cao')).toBeInTheDocument()
    expect(within(a).getByText('5 · 15/10')).toBeInTheDocument()
    expect(within(a).getByRole('checkbox', { name: 'Đưa TGB1N-63 2P C63 vào phiếu' })).toBeChecked()
    expect(within(a).getByLabelText('SL đặt TGB1N-63 2P C63')).toHaveValue('8')
    const d = dong('SZB0-10')
    expect(within(d).getByText('Đủ')).toBeInTheDocument()
    expect(within(d).getByText('gộp 2 dòng')).toBeInTheDocument()
    expect(within(d).getByRole('checkbox', { name: 'Đưa SZB0-10 vào phiếu' })).not.toBeChecked()
    expect(within(dong('TGR1-18 12-18A')).getByText('Mã mới')).toBeInTheDocument()
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(
      expect.arrayContaining(['Bán T9', 'Bán T8', 'Bán T7']))
  })

  it('lọc theo đèn', async () => {
    const user = await mo()
    await review(user)
    await user.click(screen.getByRole('button', { name: 'Thiếu' }))
    expect(screen.queryByRole('row', { name: /SZB0-10/ })).toBeNull()
    expect(dong('TGB1N-63 2P C63')).toBeInTheDocument()
  })

  it('chọn gợi ý cho mã mới → review lại với chon {stt: sku_id}', async () => {
    const user = await mo()
    await review(user)
    await user.selectOptions(screen.getByLabelText('Gợi ý cho TGR1-18 12-18A'), 'TGR1-18 12-18')
    await waitFor(() => expect(srv.last('dat_hang_review')).toMatchObject({ chon: { 3: 3 } }))
    await waitFor(() => expect(within(dong('TGR1-18 12-18A')).getByText('Thiếu')).toBeInTheDocument())
    expect(within(dong('TGR1-18 12-18A')).getByText('TGR1-18 12-18')).toBeInTheDocument()
  })

  it('báo khi Master chưa có cột Hàng đang về / chưa đọc được KD giữ', async () => {
    const base = srv.dh.review
    srv.dh.review = (p) => ({ ...base(p), co_dang_ve: false, co_giu: false })
    const user = await mo()
    await review(user)
    expect(screen.getByText(/Master chưa có cột "Hàng đang về"/)).toBeInTheDocument()
    expect(screen.getByText(/KD giữ/)).toBeInTheDocument()
  })
})

describe('Đặt hàng: xuất', () => {
  it('sửa SL, lý do, tick dòng Đủ rồi Xuất: chỉ gửi phần đã sửa; hiện file, nạp lại lịch sử', async () => {
    const user = await mo()
    await review(user)
    const sl = screen.getByLabelText('SL đặt TGB1N-63 2P C63')
    await user.clear(sl)
    await user.type(sl, '10')
    const ly = screen.getByLabelText('Lý do TGB1N-63 2P C63')
    expect(ly).toHaveValue(`Theo sale plan tháng ${THANG_SAU}`)
    await user.clear(ly)
    await user.type(ly, 'Dự phòng')
    await user.click(screen.getByRole('checkbox', { name: 'Đưa SZB0-10 vào phiếu' }))
    const sl2 = screen.getByLabelText('SL đặt SZB0-10')
    await user.clear(sl2)
    await user.type(sl2, '1,000')
    const truoc = srv.names().filter((n) => n === 'dat_hang_lich_su').length
    await user.click(screen.getByRole('button', { name: /^Xuất/ }))
    await waitFor(() => expect(srv.last('dat_hang_xuat')).toEqual({
      text: TEXT, thang_plan: THANG_SAU, chon: {}, nguoi_de_nghi: 'Phong',
      sua: { 'sku:1': { sl_dat: 10, ly_do: 'Dự phòng' }, 'sku:2': { tick: true, sl_dat: 1000 } },
    }))
    const kq = await screen.findByRole('region', { name: 'Kết quả xuất' })
    expect(within(kq).getByText('DNMH_TrinhChieu_261020.xlsx')).toBeInTheDocument()
    expect(within(kq).getByText('check_ERP_261020.xlsx')).toBeInTheDocument()
    await waitFor(() => expect(srv.names().filter((n) => n === 'dat_hang_lich_su').length).toBe(truoc + 1))
    await user.click(within(kq).getByRole('button', { name: 'Mở thư mục' }))
    await waitFor(() => expect(srv.last('dat_hang_mo')).toEqual({ file: 'DNMH_TrinhChieu_261020.xlsx',
                                                                  kieu: 'thu_muc' }))
  })

  it('chặn Xuất khi dòng tick có SL ≤ 0 hoặc không phải số', async () => {
    const user = await mo()
    await review(user)
    const nut = screen.getByRole('button', { name: /^Xuất/ })
    await user.click(screen.getByRole('checkbox', { name: 'Đưa SZB0-10 vào phiếu' }))
    expect(nut).toBeDisabled()
    expect(screen.getByText(/SZB0-10: SL đặt phải > 0/)).toBeInTheDocument()
    await user.click(screen.getByRole('checkbox', { name: 'Đưa SZB0-10 vào phiếu' }))
    expect(nut).toBeEnabled()
    const sl = screen.getByLabelText('SL đặt TGB1N-63 2P C63')
    await user.clear(sl)
    await user.type(sl, 'abc')
    expect(nut).toBeDisabled()
    await user.click(nut)
    expect(srv.names()).not.toContain('dat_hang_xuat')
  })

  it('SL gõ sai ở dòng đã bỏ tick không chặn Xuất và không gửi lên', async () => {
    const user = await mo()
    await review(user)
    const sl = screen.getByLabelText('SL đặt TGB1N-63 2P C63')
    await user.clear(sl)
    await user.type(sl, 'abc')
    await user.click(screen.getByRole('checkbox', { name: 'Đưa TGB1N-63 2P C63 vào phiếu' }))
    const nut = screen.getByRole('button', { name: /^Xuất/ })
    expect(nut).toBeEnabled()
    await user.click(nut)
    await waitFor(() => expect(srv.last('dat_hang_xuat')).toMatchObject({ sua: { 'sku:1': { tick: false } } }))
    expect(srv.last('dat_hang_xuat')!.sua).toEqual({ 'sku:1': { tick: false } })
  })

  it('đổi danh sách sau Review thì phải Review lại mới Xuất được', async () => {
    const user = await mo()
    await review(user)
    await user.type(screen.getByLabelText('Model dòng 6'), 'X')
    expect(screen.getByRole('button', { name: /^Xuất/ })).toBeDisabled()
    expect(screen.getByText(/Danh sách đã đổi/)).toBeInTheDocument()
  })

  it('xoá một lần xuất (hỏi lại trước), rồi xoá tất cả — gửi đúng id / tat_ca', async () => {
    srv.dh.lichSu = [fx.dhLan({ id: 8, ngay_phieu: '2026-10-20', so_dong: 12 }), fx.dhLan()]
    const user = await mo()
    const ls = screen.getByRole('region', { name: 'Lịch sử đặt hàng' })
    const lan8 = within(ls).getByText(/20\/10 · plan T11 · 12 dòng/).closest('li')!
    await user.click(within(lan8).getByRole('button', { name: 'Xoá' }))
    expect(within(lan8).getByText(/Xoá lần này\? File Excel vẫn giữ/)).toBeInTheDocument()
    expect(srv.names()).not.toContain('dat_hang_xoa_lan')
    await user.click(within(lan8).getByRole('button', { name: 'Xác nhận xoá' }))
    await waitFor(() => expect(srv.last('dat_hang_xoa_lan')).toEqual({ id: 8 }))
    await waitFor(() => expect(within(ls).queryByText(/12 dòng/)).toBeNull())
    await user.click(within(ls).getByRole('button', { name: 'Xoá tất cả' }))
    await user.click(within(ls).getByRole('button', { name: 'Xác nhận xoá tất cả' }))
    await waitFor(() => expect(srv.last('dat_hang_xoa_lan')).toEqual({ tat_ca: true }))
    expect(await within(ls).findByText('Chưa xuất lần nào.')).toBeInTheDocument()
  })

  it('Xoá review: bỏ bảng kết quả và chỉnh sửa, giữ bảng nhập Model · SL', async () => {
    const user = await mo()
    await review(user)
    await user.click(screen.getByRole('button', { name: 'Xoá review' }))
    expect(screen.queryByRole('table', { name: 'Kết quả review' })).toBeNull()
    expect(screen.queryByRole('button', { name: /^Xuất/ })).toBeNull()
    expect(giaTri('Model')[0]).toBe('TGB1N-63 2P C63')
    await user.click(screen.getByRole('button', { name: 'Review' }))
    await screen.findByRole('table', { name: 'Kết quả review' })
    expect(srv.last('dat_hang_review')).toMatchObject({ chon: {} })
  })

  it('Xoá kết quả xuất: ẩn hộp file vừa xuất, file và lịch sử giữ nguyên', async () => {
    const user = await mo()
    await review(user)
    await user.click(screen.getByRole('button', { name: /^Xuất/ }))
    const kq = await screen.findByRole('region', { name: 'Kết quả xuất' })
    await user.click(within(kq).getByRole('button', { name: 'Xoá kết quả xuất' }))
    expect(screen.queryByRole('region', { name: 'Kết quả xuất' })).toBeNull()
    expect(srv.names()).not.toContain('dat_hang_xoa_lan')
    expect(within(screen.getByRole('region', { name: 'Lịch sử đặt hàng' })).getAllByRole('listitem')).toHaveLength(2)
  })

  it('lịch sử: mở file của lần cũ', async () => {
    const user = await mo()
    const ls = screen.getByRole('region', { name: 'Lịch sử đặt hàng' })
    expect(within(ls).getByText(/15\/10 · plan T11 · 35 dòng/)).toBeInTheDocument()
    await user.click(within(ls).getByRole('button', { name: 'Trình ký' }))
    await waitFor(() => expect(srv.last('dat_hang_mo')).toEqual({ file: 'DNMH_TrinhKy_261015.xlsx', kieu: 'file' }))
  })

  it('lỗi server khi Xuất hiện ngay trong khung', async () => {
    srv.fail('dat_hang_xuat', 'Dòng 1 (A) được tick nhưng SL đặt ≤ 0', 400)
    const user = await mo()
    await review(user)
    await user.click(screen.getByRole('button', { name: /^Xuất/ }))
    expect(await screen.findByText('Dòng 1 (A) được tick nhưng SL đặt ≤ 0')).toBeInTheDocument()
  })
})
