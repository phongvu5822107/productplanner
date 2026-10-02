/** Khung BOM: đầu vào, tiến độ, kết quả, bài học, lịch sử (server giả). */
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '@/app/App'
import { AppProvider } from '@/app/store'
import { ToastRegion } from '@/components/Toasts'
import { BomPanel } from '@/features/bom/BomPanel'
import * as fx from './fixtures'
import { installServer, type FakeServer } from './server'
import { setNarrow } from './narrow'
import type { BomStatus } from '@/services/types'

let srv: FakeServer
beforeEach(() => { srv = installServer() })

async function mo(active = true) {
  const user = userEvent.setup()
  const r = render(
    <AppProvider>
      <BomPanel active={active} />
      <ToastRegion />
    </AppProvider>,
  )
  if (active) await screen.findByText(/Claude sẵn sàng/)
  return { user, ...r }
}

const excel = (bytes = [1, 2, 3], ten = 'Báo giá A.xlsx') =>
  new File([new Uint8Array(bytes)], ten, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
const dangChay = (over: Partial<BomStatus> = {}): BomStatus =>
  ({ run_id: 8, buoc: 'cham', chi_tiet: 'Claude chấm 7 dòng', giay: 12, ket_qua: null, loi: null, ...over })

async function danChu(user: ReturnType<typeof userEvent.setup>, chu = 'MCB 3P 20A 6kA') {
  await user.click(screen.getByRole('button', { name: 'Dán chữ' }))
  await user.type(screen.getByLabelText('Danh sách BOM'), chu)
}

describe('BOM: chỉ trên máy tính', () => {
  it('khung có trên máy tính, không có trên màn hẹp; đang ở BOM mà hẹp lại thì về mặt đầu', async () => {
    const user = userEvent.setup()
    render(<App />)
    const nav = await screen.findByRole('navigation', { name: 'Chuyển khung' })
    const ten = () => within(nav).getAllByRole('button').map((b) => b.textContent?.replace(/\d+$/, ''))
    expect(ten()).toEqual(['Tổng quan', 'Kết quả', 'Lịch sử', 'Tồn kho', 'Việc', 'BOM'])
    await user.click(within(nav).getByRole('button', { name: 'BOM' }))
    expect(within(nav).getByRole('button', { name: 'BOM' })).toHaveAttribute('aria-current', 'true')
    act(() => setNarrow(true))
    expect(ten()).toEqual(['Tổng quan', 'Kết quả', 'Lịch sử', 'Tồn kho', 'Việc'])
    expect(within(nav).getByRole('button', { name: /^Tổng quan/ })).toHaveAttribute('aria-current', 'true')
  })

  it('mở app không gọi route BOM nào khi chưa tới khung BOM', async () => {
    render(<App />)
    await screen.findByRole('navigation', { name: 'Chuyển khung' })
    await act(async () => { await new Promise((r) => setTimeout(r, 40)) })
    expect(srv.names().filter((n) => n.startsWith('bom_'))).toEqual([])
  })
})

describe('BOM: đầu vào', () => {
  it('thả file Excel → bom_start nhận ten_file + du_lieu_b64, mặc định sonnet / medium, không chấm toàn bộ', async () => {
    const { user } = await mo()
    fireEvent.drop(screen.getByRole('group', { name: 'Thả file BOM' }), { dataTransfer: { files: [excel()] } })
    await screen.findByText('Báo giá A.xlsx')
    await user.click(screen.getByRole('button', { name: 'Bốc BOM' }))
    await waitFor(() => expect(srv.last('bom_start')).toEqual({
      ten_file: 'Báo giá A.xlsx', du_lieu_b64: 'AQID', cham_toan_bo: false, model: 'sonnet', effort: 'medium',
    }))
  })

  it('chọn file qua nút; tick Chấm toàn bộ thì gửi cham_toan_bo true', async () => {
    const { user } = await mo()
    await user.upload(screen.getByLabelText('Chọn file BOM'), excel([255], 'bom.csv'))
    await user.click(screen.getByRole('checkbox', { name: 'Chấm toàn bộ' }))
    await user.click(screen.getByRole('button', { name: 'Bốc BOM' }))
    await waitFor(() => expect(srv.last('bom_start')).toMatchObject({ ten_file: 'bom.csv', du_lieu_b64: '/w==',
                                                                          cham_toan_bo: true }))
  })

  it('dán chữ → bom_start nhận chu, không kèm file', async () => {
    const { user } = await mo()
    await danChu(user)
    await user.click(screen.getByRole('button', { name: 'Bốc BOM' }))
    await waitFor(() => expect(srv.last('bom_start')).toEqual({
      chu: 'MCB 3P 20A 6kA', cham_toan_bo: false, model: 'sonnet', effort: 'medium',
    }))
  })

  it('chưa có đầu vào thì nút Bốc BOM tắt', async () => {
    await mo()
    expect(screen.getByRole('button', { name: 'Bốc BOM' })).toBeDisabled()
  })

  it('file 25 MB → báo lỗi ngay, không gọi bom_start', async () => {
    const { user } = await mo()
    const f = excel()
    Object.defineProperty(f, 'size', { value: 25 * 1024 * 1024 })
    await user.upload(screen.getByLabelText('Chọn file BOM'), f)
    expect(await screen.findByText(/File quá 20 MB/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bốc BOM' })).toBeDisabled()
    expect(srv.names()).not.toContain('bom_start')
  })

  it('chọn model opus + effort high → lưu setting và gửi đúng ở lần chạy sau', async () => {
    const { user } = await mo()
    await user.selectOptions(screen.getByLabelText('Model'), 'opus')
    await user.selectOptions(screen.getByLabelText('Effort'), 'high')
    await waitFor(() => {
      const v = srv.calls.filter((c) => c.name === 'ui_settings_set')
        .reduce((a, c) => ({ ...a, ...(c.payload.values as object) }), {} as Record<string, unknown>)
      expect(v).toMatchObject({ 'ui.bomModel': 'opus', 'ui.bomEffort': 'high' })
    })
    await danChu(user)
    await user.click(screen.getByRole('button', { name: 'Bốc BOM' }))
    await waitFor(() => expect(srv.last('bom_start')).toMatchObject({ model: 'opus', effort: 'high' }))
  })

  it('dòng chữ nhỏ nói rõ dữ liệu nào gửi lên Claude', async () => {
    await mo()
    expect(screen.getByText(/gửi lên Claude/)).toHaveTextContent(/ứng viên/)
  })
})

describe('BOM: Claude', () => {
  it('Kiểm tra tự chạy lần đầu khung active, không chạy khi khung chưa mở', async () => {
    const { rerender } = await mo(false)
    await act(async () => { await new Promise((r) => setTimeout(r, 40)) })
    expect(srv.names()).not.toContain('bom_check')
    rerender(<AppProvider><BomPanel active /></AppProvider>)
    expect(await screen.findByText(/Claude sẵn sàng/)).toHaveTextContent('2.1.300')
    expect(srv.names().filter((n) => n === 'bom_check')).toHaveLength(1)
  })

  it('chua_dang_nhap hiện hướng dẫn "claude auth login"; bấm Kiểm tra gọi lại', async () => {
    srv.bom.check = { trang_thai: 'chua_dang_nhap', phien_ban: '2.1.300',
                      chi_tiet: 'Claude Code chưa đăng nhập. Mở terminal, chạy `claude auth login`.' }
    const user = userEvent.setup()
    render(<AppProvider><BomPanel active /></AppProvider>)
    expect(await screen.findByText(/claude auth login/)).toBeInTheDocument()
    srv.bom.check = { trang_thai: 'san_sang', phien_ban: '2.1.300', chi_tiet: 'Claude Code 2.1.300' }
    await user.click(screen.getByRole('button', { name: 'Kiểm tra' }))
    expect(await screen.findByText(/Claude sẵn sàng/)).toBeInTheDocument()
  })
})

describe('BOM: tiến độ và kết quả', () => {
  it('đang chấm hiện "Claude chấm 7 dòng" và các bước; Huỷ gọi bom_cancel', async () => {
    srv.bom.status = dangChay()
    const { user } = await mo()
    await danChu(user)
    await user.click(screen.getByRole('button', { name: 'Bốc BOM' }))
    const tien = await screen.findByRole('region', { name: 'Tiến độ' })
    expect(within(tien).getByText('Claude chấm 7 dòng')).toBeInTheDocument()
    expect(within(tien).getByText('Đọc đầu vào')).toBeInTheDocument()
    expect(within(tien).getByText('Ghi Excel')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bốc BOM' })).toBeDisabled()
    await user.click(within(tien).getByRole('button', { name: 'Huỷ' }))
    await waitFor(() => expect(srv.names()).toContain('bom_cancel'))
    expect(await screen.findByText('Đã huỷ')).toBeInTheDocument()
  })

  it('mở lại khung khi đang chạy dở thì nối lại tiến độ', async () => {
    srv.bom.status = dangChay({ buoc: 'khop', chi_tiet: 'Khớp 40 dòng' })
    await mo()
    expect(await screen.findByText('Khớp 40 dòng')).toBeInTheDocument()
  })

  it('xong: tên file, "Claude sửa 3, thêm 2", Mở file gọi bom_open kiểu file', async () => {
    srv.bom.status = dangChay({ buoc: 'xong', chi_tiet: 'Xong', ket_qua: {
      out_file: 'BOM_x_261003.xlsx', n_dong: 40, n_chac: 31, n_gui: 9, n_sua: 3, n_them: 2,
      diem: null, nhan_xet: 'Hai dòng thiếu shunt trip.', claude_status: 'da_cham' } })
    const { user } = await mo()
    await danChu(user)
    await user.click(screen.getByRole('button', { name: 'Bốc BOM' }))
    const kq = await screen.findByRole('region', { name: 'Kết quả' })
    expect(within(kq).getByText('BOM_x_261003.xlsx')).toBeInTheDocument()
    expect(within(kq).getByText('Claude sửa 3, thêm 2')).toBeInTheDocument()
    expect(within(kq).getByText('31/40 dòng script tự chắc')).toBeInTheDocument()
    expect(within(kq).getByText('Hai dòng thiếu shunt trip.')).toBeInTheDocument()
    await user.click(within(kq).getByRole('button', { name: 'Mở file' }))
    await waitFor(() => expect(srv.last('bom_open')).toEqual({ file: 'BOM_x_261003.xlsx', kieu: 'file' }))
    await user.click(within(kq).getByRole('button', { name: 'Mở thư mục' }))
    await waitFor(() => expect(srv.last('bom_open')).toEqual({ file: 'BOM_x_261003.xlsx', kieu: 'thu_muc' }))
  })

  it('xong chấm toàn bộ thì hiện điểm; Claude lỗi thì nói rõ', async () => {
    srv.bom.status = dangChay({ buoc: 'xong', ket_qua: {
      out_file: 'BOM_y_261003.xlsx', n_dong: 5, n_chac: 5, n_gui: 5, n_sua: 0, n_them: 0,
      diem: 80, nhan_xet: '', claude_status: 'loi: Lô 1 (5 dòng) không chấm được: Hết hạn mức Claude' } })
    const { user } = await mo()
    await danChu(user)
    await user.click(screen.getByRole('button', { name: 'Bốc BOM' }))
    const kq = await screen.findByRole('region', { name: 'Kết quả' })
    expect(within(kq).getByText('Điểm 80')).toBeInTheDocument()
    expect(within(kq).getByText(/Hết hạn mức Claude/)).toBeInTheDocument()
  })

  it('lỗi: hiện câu lỗi nguyên văn', async () => {
    srv.bom.status = dangChay({ buoc: 'loi', loi: 'Đọc ảnh/PDF cần Claude Code — Không tìm thấy lệnh claude.' })
    const { user } = await mo()
    await danChu(user)
    await user.click(screen.getByRole('button', { name: 'Bốc BOM' }))
    expect(await screen.findByText('Đọc ảnh/PDF cần Claude Code — Không tìm thấy lệnh claude.')).toBeInTheDocument()
  })

  it('server từ chối bắt đầu → hiện câu lỗi nguyên văn', async () => {
    srv.fail('bom_start', 'Đang bốc BOM khác — chờ xong hoặc bấm Huỷ.', 400)
    const { user } = await mo()
    await danChu(user)
    await user.click(screen.getByRole('button', { name: 'Bốc BOM' }))
    expect(await screen.findByText('Đang bốc BOM khác — chờ xong hoặc bấm Huỷ.')).toBeInTheDocument()
  })
})

describe('BOM: bài học', () => {
  it('chờ duyệt: Duyệt gọi bom_lesson_decide {duyet:true}, bài biến khỏi danh sách chờ', async () => {
    const { user } = await mo()
    const cho = await screen.findByRole('region', { name: 'Bài học chờ duyệt (2)' })
    const bai = within(cho).getByText('MCCB 3P 175A 30kA → MK1-250L 3P 200A').closest('article') as HTMLElement
    expect(within(bai).getByText('Khách hay ghi 175A')).toBeInTheDocument()
    expect(within(bai).getByText(/dòng 2/)).toBeInTheDocument()
    await user.click(within(bai).getByRole('button', { name: 'Duyệt' }))
    await waitFor(() => expect(srv.last('bom_lesson_decide')).toEqual({ id: 1, duyet: true }))
    await screen.findByRole('region', { name: 'Bài học chờ duyệt (1)' })
    expect(screen.queryByText('MCCB 3P 175A 30kA → MK1-250L 3P 200A')).toBeNull()
  })

  it('"Sửa bài cũ" hiện cũ → mới; Bỏ gọi duyet:false', async () => {
    const { user } = await mo()
    const cho = await screen.findByRole('region', { name: 'Bài học chờ duyệt (2)' })
    const bai = within(cho).getByText('Sửa bài cũ').closest('article') as HTMLElement
    expect(within(bai).getByText('Contactor.v: 220 → 380')).toBeInTheDocument()
    await user.click(within(bai).getByRole('button', { name: 'Bỏ' }))
    await waitFor(() => expect(srv.last('bom_lesson_decide')).toEqual({ id: 2, duyet: false }))
  })

  it('đã duyệt: lọc theo loại, Tắt gọi bom_lesson_toggle {bat:false}', async () => {
    const { user } = await mo()
    await user.click(await screen.findByRole('button', { name: 'Bài học đã duyệt (3)' }))
    const da = screen.getByRole('region', { name: 'Bài học đã duyệt' })
    expect(within(da).getAllByRole('article')).toHaveLength(3)
    await user.selectOptions(within(da).getByLabelText('Lọc loại'), 'dong_nghia')
    expect(within(da).getAllByRole('article')).toHaveLength(2)
    const bai = within(da).getByText('APTOMAT KHỐI → MCCB').closest('article') as HTMLElement
    await user.click(within(bai).getByRole('button', { name: 'Tắt' }))
    await waitFor(() => expect(srv.last('bom_lesson_toggle')).toEqual({ id: 12, bat: false }))
    expect(await within(bai).findByRole('button', { name: 'Bật' })).toBeInTheDocument()
  })
})

describe('BOM: lịch sử', () => {
  it('10 lần gần nhất, hiện điểm khi có, Mở file gọi bom_open', async () => {
    srv.bom.history = Array.from({ length: 10 }, (_, i) => fx.bomRun({
      id: 20 - i, input_name: `BOM số ${i + 1}.xlsx`, out_file: `BOM_so-${i + 1}_261003.xlsx`,
      diem: i === 0 ? 92 : null, cham_toan_bo: i === 0 ? 1 : 0 }))
    const { user } = await mo()
    const ls = await screen.findByRole('region', { name: 'Lịch sử BOM' })
    await within(ls).findByText('BOM số 1.xlsx')
    expect(within(ls).getAllByRole('listitem')).toHaveLength(10)
    expect(within(ls).getByText('Điểm 92')).toBeInTheDocument()
    expect(within(ls).getAllByText('31/40 chắc')).toHaveLength(9)
    await user.click(within(ls).getAllByRole('button', { name: 'Mở file' })[0])
    await waitFor(() => expect(srv.last('bom_open')).toEqual({ file: 'BOM_so-1_261003.xlsx', kieu: 'file' }))
  })

  it('chạy xong thì tải lại lịch sử và bài học', async () => {
    srv.bom.status = dangChay({ buoc: 'xong', ket_qua: {
      out_file: 'BOM_x_261003.xlsx', n_dong: 1, n_chac: 1, n_gui: 0, n_sua: 0, n_them: 0,
      diem: null, nhan_xet: '', claude_status: 'bo_qua' } })
    const { user } = await mo()
    const truoc = srv.names().filter((n) => n === 'bom_history').length
    await danChu(user)
    await user.click(screen.getByRole('button', { name: 'Bốc BOM' }))
    await screen.findByRole('region', { name: 'Kết quả' })
    await waitFor(() => expect(srv.names().filter((n) => n === 'bom_history').length).toBe(truoc + 1))
  })
})
