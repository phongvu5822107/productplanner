/** Khung BOM: đầu vào, tiến độ, kết quả, bài học, lịch sử (server giả). */
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { App } from '@/app/App'
import { AppProvider } from '@/app/store'
import { ToastRegion } from '@/components/Toasts'
import { BomPanel, DANG_NHAP } from '@/features/bom/BomPanel'
import * as fx from './fixtures'
import { installServer, type FakeServer } from './server'
import { mucChonKhung, nutChonKhung, setNarrow } from './narrow'
import type { BomStatus } from '@/services/types'
import { seedSettings } from '@/services/storage'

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
    expect(ten()).toEqual(['Tổng quan', 'Kết quả', 'Lịch sử', 'Tồn kho', 'Việc', 'BOM', 'Review'])
    await user.click(within(nav).getByRole('button', { name: 'BOM' }))
    expect(within(nav).getByRole('button', { name: 'BOM' })).toHaveAttribute('aria-current', 'true')
    act(() => setNarrow(true))
    // Màn hẹp: dãy tab thành một nút chọn khung; danh sách mở ra mới thấy các khung.
    expect(nutChonKhung().textContent).toMatch(/^Tổng quan/)
    await user.click(nutChonKhung())
    expect(mucChonKhung().map((b) => b.textContent?.replace(/\d+$/, ''))).toEqual(['Tổng quan', 'Kết quả', 'Lịch sử', 'Tồn kho', 'Việc', 'Review'])
    expect(mucChonKhung()[0]).toHaveAttribute('aria-current', 'true')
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
      dung_claude: true,
    }))
  })

  it('chọn file qua nút; bật công tắc Chấm toàn bộ thì gửi cham_toan_bo true', async () => {
    const { user } = await mo()
    await user.upload(screen.getByLabelText('Chọn file BOM'), excel([255], 'bom.csv'))
    await user.click(screen.getByRole('switch', { name: 'Chấm toàn bộ' }))
    await user.click(screen.getByRole('button', { name: 'Bốc BOM' }))
    await waitFor(() => expect(srv.last('bom_start')).toMatchObject({ ten_file: 'bom.csv', du_lieu_b64: '/w==',
                                                                          cham_toan_bo: true }))
  })

  it('dán chữ → bom_start nhận chu, không kèm file', async () => {
    const { user } = await mo()
    await danChu(user)
    await user.click(screen.getByRole('button', { name: 'Bốc BOM' }))
    await waitFor(() => expect(srv.last('bom_start')).toEqual({
      chu: 'MCB 3P 20A 6kA', cham_toan_bo: false, model: 'sonnet', effort: 'medium', dung_claude: true,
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

describe('BOM: đăng nhập Claude', () => {
  const CHUA = { trang_thai: 'chua_dang_nhap' as const, phien_ban: '2.1.300',
                 chi_tiet: 'Claude Code chưa đăng nhập. Mở terminal, chạy `claude auth login`.' }
  const goc = { ...DANG_NHAP }
  afterEach(() => { Object.assign(DANG_NHAP, goc) })

  it('chưa đăng nhập: nút mở cửa sổ đăng nhập, rồi tự kiểm tra lại tới khi sẵn sàng thì thôi', async () => {
    DANG_NHAP.pollMs = 30
    srv.bom.check = CHUA
    const user = userEvent.setup()
    render(<AppProvider><BomPanel active /></AppProvider>)
    await user.click(await screen.findByRole('button', { name: 'Đăng nhập Claude' }))
    expect(srv.names()).toContain('bom_claude_login')
    expect(await screen.findByText(/Đã mở cửa sổ đăng nhập/)).toBeInTheDocument()
    srv.bom.check = { trang_thai: 'san_sang', phien_ban: '2.1.300', chi_tiet: 'Claude Code 2.1.300' }
    expect(await screen.findByText(/Claude sẵn sàng/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Đăng nhập Claude' })).toBeNull()
    const n = srv.names().filter((x) => x === 'bom_check').length
    await act(async () => { await new Promise((r) => setTimeout(r, 150)) })
    expect(srv.names().filter((x) => x === 'bom_check')).toHaveLength(n)
  })

  it('lần Kiểm tra trước chưa xong thì vòng chờ không gọi chồng thêm', async () => {
    // bom_check chạy `claude --version` + `claude auth status`, có thể mất vài
    // giây. Gọi chồng mỗi nhịp là dồn tiến trình claude trên máy.
    DANG_NHAP.pollMs = 20
    srv.bom.check = CHUA
    const user = userEvent.setup()
    render(<AppProvider><BomPanel active /></AppProvider>)
    await user.click(await screen.findByRole('button', { name: 'Đăng nhập Claude' }))
    srv.slow('bom_check', 300)
    const n = srv.names().filter((x) => x === 'bom_check').length
    await act(async () => { await new Promise((r) => setTimeout(r, 200)) })
    expect(srv.names().filter((x) => x === 'bom_check').length - n).toBeLessThanOrEqual(1)
  })

  it('quá thời gian chờ thì thôi tự kiểm tra, vẫn bấm Kiểm tra tay được', async () => {
    Object.assign(DANG_NHAP, { pollMs: 20, toiDaMs: 60 })
    srv.bom.check = CHUA
    const user = userEvent.setup()
    render(<AppProvider><BomPanel active /></AppProvider>)
    await user.click(await screen.findByRole('button', { name: 'Đăng nhập Claude' }))
    await act(async () => { await new Promise((r) => setTimeout(r, 200)) })
    const n = srv.names().filter((x) => x === 'bom_check').length
    await act(async () => { await new Promise((r) => setTimeout(r, 120)) })
    expect(srv.names().filter((x) => x === 'bom_check')).toHaveLength(n)
    expect(screen.getByRole('button', { name: 'Kiểm tra' })).toBeEnabled()
  })

  it('không mở được cửa sổ thì báo ngay; sẵn sàng thì không có nút đăng nhập', async () => {
    srv.bom.check = CHUA
    srv.fail('bom_claude_login', 'Chỉ mở được cửa sổ đăng nhập trên Windows', 400)
    const user = userEvent.setup()
    render(<AppProvider><BomPanel active /></AppProvider>)
    await user.click(await screen.findByRole('button', { name: 'Đăng nhập Claude' }))
    expect(await screen.findByText('Chỉ mở được cửa sổ đăng nhập trên Windows')).toBeInTheDocument()
    cleanup()
    srv.bom.check = { trang_thai: 'san_sang', phien_ban: '2.1.300', chi_tiet: 'Claude Code 2.1.300' }
    await mo()
    expect(screen.queryByRole('button', { name: 'Đăng nhập Claude' })).toBeNull()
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
    await user.click(await screen.findByRole('button', { name: 'Bài học (3)' }))
    const da = screen.getByRole('region', { name: 'Bài học' })
    await user.click(within(da).getByRole('button', { name: 'Xem toàn bộ (3)' }))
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


describe('BOM: công tắc Dùng Claude', () => {
  it('tắt Claude: ẩn Chấm toàn bộ + Model + Effort, lưu setting, gửi dung_claude false', async () => {
    const { user } = await mo()
    const sw = screen.getByRole('switch', { name: 'Dùng Claude' })
    expect(sw).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('switch', { name: 'Chấm toàn bộ' })).toBeInTheDocument()
    await user.click(sw)
    expect(sw).toHaveAttribute('aria-checked', 'false')
    expect(screen.queryByRole('switch', { name: 'Chấm toàn bộ' })).toBeNull()
    expect(screen.queryByLabelText('Model')).toBeNull()
    expect(screen.queryByLabelText('Effort')).toBeNull()
    await waitFor(() => {
      const v = srv.calls.filter((c) => c.name === 'ui_settings_set')
        .reduce((a, c) => ({ ...a, ...(c.payload.values as object) }), {} as Record<string, unknown>)
      expect(v['ui.bomClaude']).toBe(false)
    })
    await danChu(user)
    await user.click(screen.getByRole('button', { name: 'Bốc BOM' }))
    await waitFor(() => expect(srv.last('bom_start')).toMatchObject({ dung_claude: false, cham_toan_bo: false }))
  })

  it('setting đã tắt Claude thì mở khung không kiểm tra Claude', async () => {
    seedSettings({ 'ui.bomClaude': false })
    render(<AppProvider><BomPanel active /></AppProvider>)
    expect(await screen.findByText('Claude tắt')).toBeInTheDocument()
    await act(async () => { await new Promise((r) => setTimeout(r, 40)) })
    expect(srv.names()).not.toContain('bom_check')
  })

  it('tắt Claude mà chọn ảnh → báo cần bật Claude, không bốc được', async () => {
    const { user } = await mo()
    await user.click(screen.getByRole('switch', { name: 'Dùng Claude' }))
    await user.upload(screen.getByLabelText('Chọn file BOM'), new File([new Uint8Array([1])], 'bom.png', { type: 'image/png' }))
    expect(await screen.findByText(/cần bật Claude/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bốc BOM' })).toBeDisabled()
  })

  it('công tắc có đèn: đèn sáng khi bật', async () => {
    await mo()
    const sw = screen.getByRole('switch', { name: 'Dùng Claude' })
    expect(sw.querySelector('.bsw__lamp')).not.toBeNull()
    expect(sw).toHaveClass('is-on')
  })
})

describe('BOM: xoá', () => {
  it('xoá một lần chạy: hỏi lại rồi gọi bom_history_delete {id}', async () => {
    srv.bom.history = [fx.bomRun({ id: 7, input_name: 'A.xlsx' }), fx.bomRun({ id: 6, input_name: 'B.xlsx' })]
    const { user } = await mo()
    const ls = await screen.findByRole('region', { name: 'Lịch sử BOM' })
    const dong = (await within(ls).findByText('A.xlsx')).closest('li') as HTMLElement
    await user.click(within(dong).getByRole('button', { name: 'Xoá' }))
    expect(srv.names()).not.toContain('bom_history_delete')
    await user.click(within(dong).getByRole('button', { name: 'Xác nhận xoá' }))
    await waitFor(() => expect(srv.last('bom_history_delete')).toEqual({ id: 7 }))
    await waitFor(() => expect(within(ls).queryByText('A.xlsx')).toBeNull())
    expect(within(ls).getByText('B.xlsx')).toBeInTheDocument()
  })

  it('xoá tất cả lịch sử', async () => {
    const { user } = await mo()
    const ls = await screen.findByRole('region', { name: 'Lịch sử BOM' })
    await within(ls).findByText('Báo giá A.xlsx')
    await user.click(within(ls).getByRole('button', { name: 'Xoá tất cả' }))
    await user.click(within(ls).getByRole('button', { name: 'Xác nhận xoá tất cả' }))
    await waitFor(() => expect(srv.last('bom_history_delete')).toEqual({ tat_ca: true }))
    expect(await within(ls).findByText('Chưa có lần bốc BOM nào.')).toBeInTheDocument()
  })

  it('xoá hẳn bài học (kể cả nạp sẵn); lọc thấy bài đã Bỏ', async () => {
    srv.bom.lessons.push(fx.bomLesson({ id: 20, kind: 'dong_nghia', khoa: 'CB LẠ', gia_tri: 'MCB', status: 'da_bo',
                                        ten_ma: undefined }))
    const { user } = await mo()
    await user.click(await screen.findByRole('button', { name: 'Bài học (4)' }))
    const da = screen.getByRole('region', { name: 'Bài học' })
    await user.click(within(da).getByRole('button', { name: 'Xem toàn bộ (4)' }))
    expect(within(da).queryByText('CB LẠ → MCB')).toBeNull()
    await user.selectOptions(within(da).getByLabelText('Trạng thái'), 'da_bo')
    expect(within(da).getByText('CB LẠ → MCB')).toBeInTheDocument()
    await user.selectOptions(within(da).getByLabelText('Trạng thái'), 'da_duyet')
    const bai = within(da).getByText('APTOMAT KHỐI → MCCB').closest('article') as HTMLElement
    await user.click(within(bai).getByRole('button', { name: 'Xoá' }))
    await user.click(within(bai).getByRole('button', { name: 'Xác nhận xoá' }))
    await waitFor(() => expect(srv.last('bom_lesson_delete')).toEqual({ id: 12 }))
    await waitFor(() => expect(within(da).queryByText('APTOMAT KHỐI → MCCB')).toBeNull())
  })
})

describe('BOM: tự thêm bài học', () => {
  async function moForm() {
    const r = await mo()
    await r.user.click(await screen.findByRole('button', { name: 'Bài học (3)' }))
    await r.user.click(screen.getByRole('button', { name: 'Thêm bài học' }))
    return { ...r, form: screen.getByRole('form', { name: 'Thêm bài học' }) }
  }

  it('ghi nhớ: tìm mã Tengen, chọn, lưu', async () => {
    const { user, form } = await moForm()
    await user.type(within(form).getByLabelText('Mã / tên gốc'), 'NXM-250S/3300 200A')
    await user.type(within(form).getByLabelText('Tìm mã Tengen'), 'MK1-250')
    await user.click(await within(form).findByRole('button', { name: /MK1-250L 3P 200A/ }))
    await user.click(within(form).getByRole('button', { name: 'Lưu bài học' }))
    await waitFor(() => expect(srv.last('bom_lesson_add')).toEqual({
      kind: 'ghi_nho', khoa: 'NXM-250S/3300 200A', gia_tri: 9006 }))
    expect(srv.last('bom_codes')).toEqual({ q: 'MK1-250' })
  })

  it('mặc định: loại + thông số + giá trị số', async () => {
    const { user, form } = await moForm()
    await user.selectOptions(within(form).getByLabelText('Loại bài học'), 'mac_dinh')
    await user.selectOptions(within(form).getByLabelText('Loại thiết bị'), 'Contactor')
    await user.selectOptions(within(form).getByLabelText('Thông số'), 'v')
    await user.type(within(form).getByLabelText('Giá trị'), '380')
    await user.click(within(form).getByRole('button', { name: 'Lưu bài học' }))
    await waitFor(() => expect(srv.last('bom_lesson_add')).toEqual({
      kind: 'mac_dinh', khoa: 'Contactor.v', gia_tri: 380 }))
  })

  it('đồng nghĩa và giải mã', async () => {
    const { user, form } = await moForm()
    await user.selectOptions(within(form).getByLabelText('Loại bài học'), 'dong_nghia')
    await user.type(within(form).getByLabelText('Cụm từ'), 'CB hộp')
    await user.selectOptions(within(form).getByLabelText('Loại thiết bị'), 'MCCB')
    await user.click(within(form).getByRole('button', { name: 'Lưu bài học' }))
    await waitFor(() => expect(srv.last('bom_lesson_add')).toEqual({ kind: 'dong_nghia', khoa: 'CB hộp', gia_tri: 'MCCB' }))

    await user.click(screen.getByRole('button', { name: 'Thêm bài học' }))
    const f2 = screen.getByRole('form', { name: 'Thêm bài học' })
    await user.selectOptions(within(f2).getByLabelText('Loại bài học'), 'giai_ma')
    await user.type(within(f2).getByLabelText('Regex trên mã gốc'), '^ABC-(\\d+)')
    await user.type(within(f2).getByLabelText('Thông số giải ra'), 'khung=$1{Enter}loai=MCCB{Enter}ka=50')
    await user.click(within(f2).getByRole('button', { name: 'Lưu bài học' }))
    await waitFor(() => expect(srv.last('bom_lesson_add')).toEqual({
      kind: 'giai_ma', khoa: '^ABC-(\\d+)', gia_tri: { khung: '$1', loai: 'MCCB', ka: 50 } }))
  })

  it('server từ chối → hiện câu lỗi nguyên văn, form còn nguyên', async () => {
    srv.fail('bom_lesson_add', 'Bài học không hợp lệ: bài mac_dinh giá trị sai kiểu', 400)
    const { user, form } = await moForm()
    await user.selectOptions(within(form).getByLabelText('Loại bài học'), 'mac_dinh')
    await user.type(within(form).getByLabelText('Giá trị'), 'x')
    await user.click(within(form).getByRole('button', { name: 'Lưu bài học' }))
    expect(await within(form).findByText('Bài học không hợp lệ: bài mac_dinh giá trị sai kiểu')).toBeInTheDocument()
  })

  it('nạp Excel đã sửa → bom_learn, báo số bài chờ duyệt và dòng lỗi, tải lại bài học', async () => {
    const { user } = await mo()
    const truoc = srv.names().filter((n) => n === 'bom_lessons').length
    await user.upload(screen.getByLabelText('Chọn Excel đã sửa'), excel([1, 2, 3], 'BOM_a_261003.xlsx'))
    await waitFor(() => expect(srv.last('bom_learn')).toEqual({ ten_file: 'BOM_a_261003.xlsx', du_lieu_b64: 'AQID' }))
    expect(await screen.findByText('Đã tạo 2 bài ghi nhớ chờ duyệt từ lần #7.')).toBeInTheDocument()
    expect(screen.getByText('Dòng 4: không thấy mã XYZ trong danh mục Tengen')).toBeInTheDocument()
    await waitFor(() => expect(srv.names().filter((n) => n === 'bom_lessons').length).toBe(truoc + 1))
  })
})


describe('BOM: danh sách bài học thu gọn', () => {
  it('mặc định thu gọn: chỉ tóm tắt số bài, bấm Xem toàn bộ mới hiện, Thu gọn thì ẩn lại', async () => {
    const { user } = await mo()
    await user.click(await screen.findByRole('button', { name: 'Bài học (3)' }))
    const da = screen.getByRole('region', { name: 'Bài học' })
    expect(within(da).queryAllByRole('article')).toHaveLength(0)
    expect(within(da).queryByLabelText('Trạng thái')).toBeNull()
    expect(within(da).getByText('2 đang dùng · 1 đã tắt · 0 đã bỏ')).toBeInTheDocument()
    expect(within(da).getByRole('button', { name: 'Thêm bài học' })).toBeInTheDocument()
    const nut = within(da).getByRole('button', { name: 'Xem toàn bộ (3)' })
    expect(nut).toHaveAttribute('aria-expanded', 'false')
    await user.click(nut)
    expect(within(da).getAllByRole('article')).toHaveLength(3)
    await user.click(within(da).getByRole('button', { name: 'Thu gọn' }))
    expect(within(da).queryAllByRole('article')).toHaveLength(0)
  })
})
