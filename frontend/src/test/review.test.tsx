/** Khung Review: một bảng nhập Model · SL · Giá cho ba nút Review / P&L / Đặt hàng (server giả).
 *  Gồm cả các test chuyển từ "Tra nhiều mã" cũ (nút ☰ trên thanh trên đã bỏ). */
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '@/app/App'
import * as trangThai from '@/services/trangThai'
import { chonKhung, mucChonKhung, nutChonKhung, setNarrow } from './narrow'
import { installServer, type FakeServer } from './server'

let srv: FakeServer
beforeEach(() => { srv = installServer() })

type User = ReturnType<typeof userEvent.setup>
const THANG_SAU = (new Date().getMonth() + 1) % 12 + 1
const NAV = 'Chuyển khung'
const lan = (ten: string) => srv.names().filter((n) => n === ten).length
const nhan = (b: HTMLElement) => b.textContent?.replace(/\d+$/, '')

async function boot() {
  const user = userEvent.setup()
  render(<App />)
  await screen.findByRole('navigation', { name: NAV })
  return user
}

/** Xoay tới khung Review: máy tính bấm tab, màn hẹp chọn trong danh sách. */
async function moReview(user: User) {
  const nav = screen.getByRole('navigation', { name: NAV })
  const tab = within(nav).queryByRole('button', { name: 'Review' })
  if (tab) await user.click(tab)
  else await chonKhung(user, /^Review/)
}

const khung = () => screen.getByRole('heading', { name: 'Review' }).closest('.panel') as HTMLElement
const nut = (ten: string) => within(khung()).getByRole('button', { name: ten })
const banKetQua = () => screen.findByRole('table', { name: 'Kết quả Review' })

/** Dán (nhiều dòng / nhiều cột) vào ô Model dòng 1 của bảng nhập Review. */
async function dan(user: User, chu: string) {
  await user.click(within(khung()).getByLabelText('Model báo giá dòng 1'))
  await user.paste(chu)
}

async function moVaDan(user: User, chu: string) {
  await moReview(user)
  await dan(user, chu)
}

describe('Review: khung và nút', () => {
  it('bay_mat_tren_may_tinh_review_cuoi', async () => {
    await boot()
    const nav = within(screen.getByRole('navigation', { name: NAV }))
    expect(nav.getAllByRole('button').map(nhan))
      .toEqual(['Tổng quan', 'Kết quả', 'Lịch sử', 'Tồn kho', 'Việc', 'BOM', 'Review'])
  })

  it('khong_con_tra_nhieu_ma_tren_thanh_tren', async () => {
    const user = await boot()
    expect(screen.queryByRole('button', { name: /Tra nhiều mã/ })).toBeNull()
    expect(screen.queryByLabelText('Danh sách mã cần tra')).toBeNull()
    document.body.focus()
    await user.keyboard('/')
    expect(screen.getByLabelText('Tra cứu')).toHaveFocus()
  })

  it('ba_nut_khoa_khi_chua_co_ma', async () => {
    const user = await boot()
    await moReview(user)
    const ba = ['Review', 'P&L', 'Đặt hàng']
    for (const t of ba) expect(nut(t)).toBeDisabled()
    await user.type(within(khung()).getByLabelText('Giá báo dòng 1'), '5000')   // chỉ có Giá
    for (const t of ba) expect(nut(t)).toBeDisabled()
    await user.type(within(khung()).getByLabelText('Model báo giá dòng 1'), 'A')
    for (const t of ba) expect(nut(t)).toBeEnabled()
  })

  it('ba_nut_nam_cung_hang_dem_dong', async () => {
    const user = await boot()
    await moReview(user)
    const ba = ['Review', 'P&L', 'Đặt hàng']
    // Bảng trống: hàng dưới bảng nhập là câu hướng dẫn dán; ba nút nằm bên phải hàng đó.
    let hang = within(khung()).getByText(/^Dán 3 cột/).closest('.bn__row') as HTMLElement
    for (const t of ba) expect(within(hang).getByRole('button', { name: t })).toBeInTheDocument()
    await user.type(within(khung()).getByLabelText('Model báo giá dòng 1'), 'A')
    hang = within(khung()).getByText('1 dòng').closest('.bn__row') as HTMLElement
    expect(within(hang).getByRole('button', { name: 'Xoá hết' })).toBeInTheDocument()
    for (const t of ba) expect(within(hang).getByRole('button', { name: t })).toBeEnabled()
  })

  it('review_gui_models_va_sl', async () => {
    const user = await boot()
    await moVaDan(user, 'A\t10\nB\t\n')
    await user.click(nut('Review'))
    await waitFor(() => expect(srv.last('lookup_many')).toEqual({ models: ['A', 'B'], sl: ['10', ''] }))
    expect(await banKetQua()).toBeInTheDocument()
  })

  it('pl_gui_dong_gia_trong', async () => {
    const user = await boot()
    await moVaDan(user, 'A\t10\nB\t\t5000\n')
    await user.click(nut('P&L'))
    await waitFor(() => expect(srv.last('pl_tinh')).toEqual({
      dong: [{ ma: 'A', sl: '10', gia: '' }, { ma: 'B', sl: '', gia: '5000' }] }))
  })

  it('dat_hang_gui_text_va_thang_nguoi', async () => {
    const user = await boot()
    await moVaDan(user, 'A\t10\nB\t\n')
    expect(within(khung()).getByLabelText('Tháng plan')).toHaveValue(String(THANG_SAU))
    await user.type(within(khung()).getByLabelText('Người đề nghị'), 'Lan')
    await user.click(nut('Đặt hàng'))
    await waitFor(() => expect(srv.last('dat_hang_review')).toEqual({ text: 'A\t10\nB\t', thang_plan: THANG_SAU, chon: {} }))
    await screen.findByRole('table', { name: 'Kết quả review' })
    await user.click(within(khung()).getByRole('button', { name: /^Xuất/ }))
    await waitFor(() => expect(srv.last('dat_hang_xuat')).toMatchObject({ text: 'A\t10\nB\t', nguoi_de_nghi: 'Lan' }))
  })

  it('bam_nut_don_dong_trong_o_giua', async () => {
    const user = await boot()
    await moVaDan(user, 'A\t1\n\t\t\nB\t3\n')
    await user.click(nut('Review'))
    await waitFor(() => expect(srv.last('lookup_many')).toEqual({ models: ['A', 'B'], sl: ['1', '3'] }))
    expect(within(khung()).getByLabelText('Model báo giá dòng 2')).toHaveValue('B')
  })

  it('doi_nut_doi_vung_ket_qua', async () => {
    const user = await boot()
    await moVaDan(user, 'MV520G1-4T0.75B\t2\n')
    await user.click(nut('Review'))
    await banKetQua()
    expect(nut('Review')).toHaveAttribute('aria-current', 'true')
    await user.click(nut('P&L'))
    await screen.findByRole('table', { name: 'Kết quả P&L' })
    expect(screen.queryByRole('table', { name: 'Kết quả Review' })).toBeNull()
    expect(nut('P&L')).toHaveAttribute('aria-current', 'true')
    expect(nut('Review')).not.toHaveAttribute('aria-current')
    await user.click(nut('Review'))
    await banKetQua()
    expect(screen.queryByRole('table', { name: 'Kết quả P&L' })).toBeNull()
  })

  it('tu_xa_chi_co_nut_review', async () => {
    vi.spyOn(trangThai, 'laTaiMay').mockReturnValue(false)
    const user = await boot()
    await moReview(user)
    expect(nut('Review')).toBeInTheDocument()
    for (const t of ['P&L', 'Đặt hàng']) expect(within(khung()).queryByRole('button', { name: t })).toBeNull()
    expect(within(khung()).queryByLabelText('Tháng plan')).toBeNull()
    expect(within(khung()).queryByLabelText('Người đề nghị')).toBeNull()
  })

  it('hep_chi_co_nut_review_va_co_trong_danh_sach_chon_khung', async () => {
    act(() => setNarrow(true))
    const user = await boot()
    await user.click(nutChonKhung())
    expect(mucChonKhung().map(nhan)).toEqual(['Tổng quan', 'Kết quả', 'Lịch sử', 'Tồn kho', 'Việc', 'Review'])
    await user.click(mucChonKhung()[5])
    expect(nut('Review')).toBeInTheDocument()
    for (const t of ['P&L', 'Đặt hàng']) expect(within(khung()).queryByRole('button', { name: t })).toBeNull()
    expect(within(khung()).queryByLabelText('Tháng plan')).toBeNull()
  })

  it('khoi_phuc_bang_nhap_va_chay_lai_nut_dang_hien', async () => {
    sessionStorage.setItem(trangThai.KHOA, JSON.stringify({
      v: 1, khung: 'review', bung: false, tuKhoa: '', loc: {}, cuon: {}, cardSku: null, bom: '',
      review: 'A\t2\t', reviewNut: 'pl' }))
    await boot()
    await waitFor(() => expect(lan('pl_tinh')).toBe(1))
    expect(srv.last('pl_tinh')).toEqual({ dong: [{ ma: 'A', sl: '2', gia: '' }] })
    expect(within(khung()).getByLabelText('Model báo giá dòng 1')).toHaveValue('A')
    await act(async () => { await new Promise((r) => setTimeout(r, 40)) })
    expect(lan('pl_tinh')).toBe(1)
    expect([lan('lookup_many'), lan('dat_hang_review')]).toEqual([0, 0])
  })

  it('mo_app_khong_goi_route_review_khi_chua_toi_khung', async () => {
    // Phiên trước để sẵn bảng nhập và nút P&L, nhưng đang đứng ở Tổng quan.
    sessionStorage.setItem(trangThai.KHOA, JSON.stringify({
      v: 1, khung: 'overview', bung: false, tuKhoa: '', loc: {}, cuon: {}, cardSku: null, bom: '',
      review: 'A\t2\t', reviewNut: 'pl' }))
    const user = await boot()
    await act(async () => { await new Promise((r) => setTimeout(r, 40)) })
    expect(srv.names().filter((n) => n === 'lookup_many' || n.startsWith('pl_') || n.startsWith('dat_hang_')))
      .toEqual([])
    await moReview(user)                                   // tới khung lần đầu → chạy lại nút đang hiện
    await waitFor(() => expect(lan('pl_tinh')).toBe(1))
  })

  it('xoa_het_bo_ca_ba_ket_qua', async () => {
    const user = await boot()
    await moVaDan(user, 'MV520G1-4T0.75B\t2\n')
    await user.click(nut('Review'))
    await banKetQua()
    await user.click(nut('P&L'))
    await screen.findByRole('table', { name: 'Kết quả P&L' })
    await user.click(within(khung()).getByRole('button', { name: 'Xoá hết' }))
    expect(khung().querySelectorAll('table')).toHaveLength(0)
    expect(within(khung()).getByLabelText('Model báo giá dòng 1')).toHaveValue('')
    for (const t of ['Review', 'P&L', 'Đặt hàng']) expect(nut(t)).toBeDisabled()
  })
})

// --- Chuyển từ "Tra nhiều mã" (app.test.tsx) -------------------------------------------------

describe('Review: kết quả tra mã', () => {
  it('ma_khong_tim_thay_giu_dung_vi_tri_va_khong_mo_card', async () => {
    const user = await boot()
    await moVaDan(user, 'KHONG-TON-TAI\nMV520G1-4T0.75B\nTGM1NE-160L/3300 160A\n')
    await user.click(nut('Review'))
    const t = await banKetQua()
    // Panel là bản xem trước của file sắp xuất: dòng thứ n là mã thứ n đã nhập.
    const rows = within(t).getAllByRole('row').slice(1)
    expect(rows[0]).toHaveTextContent('KHONG-TON-TAI')
    expect(rows[0]).toHaveTextContent(/không tìm thấy/)
    expect(rows[0]).toHaveClass('is-missing')
    expect(rows[1]).toHaveTextContent('MV520G1-4T0.75B')
    expect(within(khung()).getByRole('button', { name: /1 mã không tìm thấy/ })).toBeInTheDocument()
    await user.click(within(rows[0]).getByText('KHONG-TON-TAI'))
    expect(screen.queryByRole('dialog')).toBeNull()       // không có SKU nào để mở
  })

  it('bam_dong_ket_qua_mo_card', async () => {
    const user = await boot()
    await moVaDan(user, 'MV520G1-4T0.75B\n')
    await user.click(nut('Review'))
    await user.click(within(await banKetQua()).getByText('MV520G1-4T0.75B'))
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
  })

  it('ma_lap_giu_hai_dong_khong_bao_gop', async () => {
    const user = await boot()
    await moVaDan(user, 'MV520G1-4T0.75B\nmv520g1-4t0.75b\n')
    await user.click(nut('Review'))
    const t = await banKetQua()
    expect(within(t).getAllByRole('row').slice(1)).toHaveLength(2)
    expect(within(khung()).queryByText(/bị lặp trong danh sách/)).toBeNull()
  })

  it('dong_khong_tim_thay_khong_co_o_tick', async () => {
    const user = await boot()
    await moVaDan(user, 'KHONG-TON-TAI\nMV520G1-4T0.75B\n')
    await user.click(nut('Review'))
    await banKetQua()
    // Không có sku_id để gửi lên endpoint xuất, nên không tick được.
    expect(within(khung()).getAllByRole('checkbox')).toHaveLength(2)   // "Chọn tất cả" + một dòng tìm thấy
  })

  it('xuat_model_van_khoa_bat', async () => {
    const user = await boot()
    await moVaDan(user, 'MV520G1-4T0.75B\n')
    await user.click(nut('Review'))
    await banKetQua()
    await user.click(within(khung()).getByRole('button', { name: /^Xuất/ }))
    const hop = await screen.findByRole('dialog', { name: 'Xuất file' })
    await user.click(within(hop).getByRole('button', { name: /Tồn kho/ }))
    // Chỉ bật Tồn kho, nhưng Model vẫn bật và khoá: file luôn có chỗ ghi mã đã nhập.
    const o = within(hop).getByRole('button', { name: /^Model/ })
    expect(o).toHaveAttribute('aria-pressed', 'true')
    expect(o).toBeDisabled()
    await user.click(within(hop).getByRole('button', { name: /^Xuất 4 cột/ }))
    await waitFor(() => expect(srv.last('export')).toMatchObject({
      models: ['MV520G1-4T0.75B'], cols: ['model', 'stock_mb', 'stock_mn', 'stock_total'] }))
  })

  it('xoa_ket_qua_review_giu_bang_nhap', async () => {
    const user = await boot()
    await moVaDan(user, 'MV520G1-4T0.75B\n')
    await user.click(nut('Review'))
    await banKetQua()
    await user.click(within(khung()).getByRole('button', { name: 'Xoá review' }))
    expect(screen.queryByRole('table', { name: 'Kết quả Review' })).toBeNull()
    expect(within(khung()).getByLabelText('Model báo giá dòng 1')).toHaveValue('MV520G1-4T0.75B')
  })

  it('hep_khong_xuat_khong_tick', async () => {
    act(() => setNarrow(true))
    const user = await boot()
    await moVaDan(user, 'MV520G1-4T0.75B\n')
    await user.click(nut('Review'))
    await banKetQua()
    expect(within(khung()).queryByRole('button', { name: /^Xuất/ })).toBeNull()
    expect(within(khung()).queryAllByRole('checkbox')).toHaveLength(0)
  })
})
