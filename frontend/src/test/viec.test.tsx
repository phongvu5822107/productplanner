/** Khung Việc: danh sách, card trống, sửa/xoá trong card, lọc. */
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '@/app/App'
import { AppProvider } from '@/app/store'
import { ToastRegion } from '@/components/Toasts'
import { TodoPanel, type TodoPreset } from '@/features/todo/TodoPanel'
import { NHIP } from '@/features/todo/TaskCard'
import * as fx from './fixtures'
import { installServer, type FakeServer } from './server'
import { setNarrow } from './narrow'
import type { TaskGroup, TaskLog, TaskSku } from '@/services/types'

let srv: FakeServer
beforeEach(() => { srv = installServer() })

async function mo(props: { preset?: TodoPreset; onPresetDone?: (n: number) => void } = {}) {
  const user = userEvent.setup()
  render(
    <AppProvider>
      <TodoPanel onOpenSku={() => {}} {...props} />
      <ToastRegion />
    </AppProvider>,
  )
  await screen.findByText(fx.tasks[0].title)
  return user
}

const blank = () => screen.getByRole('form', { name: 'Việc mới' })
const tenMoi = () => within(blank()).getByLabelText('Tên việc') as HTMLInputElement
const luuMoi = () => within(blank()).getByRole('button', { name: 'Lưu' })
/** Card trong danh sách (không phải card nhật ký, cũng có tiêu đề cùng chữ). */
const the = (title: string) =>
  screen.getAllByText(title).map((e) => e.closest('article')).find(Boolean) as HTMLElement
const tieuDeNhom = () => screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)

describe('Việc: tiêu đề và nhóm', () => {
  it('Việc N và "K cần xử lý" lấy từ summary, không đếm lại ở client', async () => {
    await mo()
    const hd = screen.getByRole('heading', { name: 'Việc' }).closest('.panel__top') as HTMLElement
    expect(hd).toHaveTextContent('Việc')
    expect(within(hd).getByText('5')).toBeInTheDocument()
    expect(within(hd).getByText('2 cần xử lý')).toBeInTheDocument()
  })

  it('tiêu đề nhóm theo đúng thứ tự: Quá hạn → Đến hạn → Sắp hạn → Lâu không đụng → Còn lại', async () => {
    await mo()
    expect(tieuDeNhom()).toEqual(['Quá hạn', 'Đến hạn', 'Sắp hạn', 'Lâu không đụng', 'Còn lại'])
  })

  it('nhãn nhắc bằng chữ: quá hạn · nhắc hôm nay · còn N ngày · N ngày chưa đụng · hạn dd/mm', async () => {
    await mo()
    expect(within(the(fx.tasks[0].title)).getByText('Quá hạn 2 ngày')).toBeInTheDocument()
    expect(within(the(fx.tasks[1].title)).getByText('Nhắc hôm nay')).toBeInTheDocument()
    expect(within(the(fx.tasks[2].title)).getByText('Còn 3 ngày')).toBeInTheDocument()
    expect(within(the(fx.tasks[3].title)).getByText('21 ngày chưa đụng')).toBeInTheDocument()
    expect(within(the(fx.tasks[4].title)).getByText('Hạn 01/12')).toBeInTheDocument()
  })

  it('nhắc đã cũ ghi "Nhắc từ dd/mm"; hạn hôm nay ghi "Hạn hôm nay"; nhắc sau hạn chót có chữ mờ', async () => {
    srv.setTasks([
      fx.task({ id: 1, title: 'Nhắc cũ', remind_date: '2026-10-05', group: 'due', days: 3, reason: 'remind' }),
      fx.task({ id: 2, title: 'Hạn nay', due_date: '2026-10-08', group: 'due', days: 0, reason: 'due' }),
      fx.task({ id: 3, title: 'Nhắc muộn', due_date: '2026-10-20', remind_date: '2026-10-25',
                remind_after_due: true }),
    ])
    render(<AppProvider><TodoPanel onOpenSku={() => {}} /></AppProvider>)
    await screen.findByText('Nhắc cũ')
    expect(within(the('Nhắc cũ')).getByText('Nhắc từ 05/10')).toBeInTheDocument()
    expect(within(the('Hạn nay')).getByText('Hạn hôm nay')).toBeInTheDocument()
    expect(within(the('Nhắc muộn')).getByText(/sau hạn chót/)).toBeInTheDocument()
  })

  it('mức ưu tiên luôn có chữ cho trình đọc màn hình, không chỉ chấm màu', async () => {
    await mo()
    expect(within(the(fx.tasks[0].title)).getByText('Ưu tiên cao')).toBeInTheDocument()
  })

  it('dòng nhật ký mới nhất in mờ ngay trên card', async () => {
    await mo()
    expect(within(the(fx.tasks[0].title)).getByText(/Chờ sau ngày 08\/10\/2026/)).toBeInTheDocument()
  })
})

describe('Việc: báo kết quả nhập TodoList.txt', () => {
  it('lần nạp đầu có import_note → toast đúng một lần, kể cả khi danh sách nạp lại', async () => {
    srv.setImportNote({ imported: 9, skipped: 1 })
    await mo()
    expect(await screen.findByText('Đã nhập 9 việc từ TodoList.txt (bỏ 1 dòng sai mẫu)')).toBeInTheDocument()
    const lan = srv.names().filter((n) => n === 'todo_list').length
    act(() => { window.dispatchEvent(new Event('focus')) })
    await waitFor(() => expect(srv.names().filter((n) => n === 'todo_list').length).toBe(lan + 1))
    expect(screen.getAllByText(/^Đã nhập 9 việc/)).toHaveLength(1)
  })

  it('không bỏ dòng nào thì không nhắc phần bỏ', async () => {
    srv.setImportNote({ imported: 9, skipped: 0 })
    await mo()
    expect(await screen.findByText('Đã nhập 9 việc từ TodoList.txt')).toBeInTheDocument()
  })
})

describe('Việc: card trống', () => {
  it('Lưu mờ khi tên rỗng; gõ tên thì sáng', async () => {
    const user = await mo()
    expect(luuMoi()).toBeDisabled()
    await user.type(tenMoi(), '   ')
    expect(luuMoi()).toBeDisabled()
    await user.type(tenMoi(), 'Gọi hãng ATS')
    expect(luuMoi()).toBeEnabled()
  })

  it('Enter ở ô tên = Lưu: gọi todo_save, ô về rỗng, focus ở ô tên, toast "Đã lưu"', async () => {
    const user = await mo()
    await user.type(tenMoi(), 'Gọi hãng ATS{Enter}')
    await waitFor(() => expect(srv.last('todo_save')).toBeDefined())
    expect(srv.last('todo_save')).toEqual({ task: expect.objectContaining({
      title: 'Gọi hãng ATS', priority: 'normal', due_date: null, remind_date: null,
    }) })
    expect(srv.last('todo_save')!.task).not.toHaveProperty('id')
    // Việc mới luôn "Chưa bắt đầu": form không còn ô Trạng thái, server tự đặt mặc định.
    expect(srv.last('todo_save')!.task).not.toHaveProperty('status')
    await waitFor(() => expect(tenMoi().value).toBe(''))
    await waitFor(() => expect(tenMoi()).toHaveFocus())
    expect(await screen.findByText('Đã lưu')).toBeInTheDocument()
    expect(await screen.findByText('Gọi hãng ATS')).toBeInTheDocument()   // danh sách đã nạp lại
  })

  it('tên được cắt khoảng trắng hai đầu trước khi gửi', async () => {
    const user = await mo()
    await user.type(tenMoi(), '  Gọi hãng ATS  {Enter}')
    await waitFor(() => expect(srv.last('todo_save')).toBeDefined())
    expect(srv.last('todo_save')!.task).toMatchObject({ title: 'Gọi hãng ATS' })
  })

  it('bấm nút Lưu cũng lưu, gửi đủ ưu tiên, hạn, nhắc và mô tả', async () => {
    const user = await mo()
    await user.type(tenMoi(), 'Việc đủ trường')
    await user.selectOptions(within(blank()).getByLabelText('Ưu tiên'), 'high')
    await user.type(within(blank()).getByLabelText('Hạn chót'), '2026-10-20')
    await user.type(within(blank()).getByLabelText('Ngày nhắc lại'), '2026-10-15')
    await user.type(within(blank()).getByLabelText('Mô tả'), 'Ghi chú dài')
    await user.click(luuMoi())
    await waitFor(() => expect(srv.last('todo_save')).toBeDefined())
    expect(srv.last('todo_save')!.task).toEqual({
      title: 'Việc đủ trường', priority: 'high',
      due_date: '2026-10-20', remind_date: '2026-10-15', description: 'Ghi chú dài', sku_ids: [],
    })
  })

  it('card trống và form sửa không còn ô Trạng thái', async () => {
    const user = await mo()
    expect(within(blank()).queryByRole('combobox', { name: 'Trạng thái' })).toBeNull()
    await user.click(within(the(fx.tasks[0].title)).getByRole('button', { name: 'Sửa việc' }))
    const sua = screen.getByRole('form', { name: 'Đang sửa việc' })
    expect(within(sua).queryByRole('combobox', { name: 'Trạng thái' })).toBeNull()
  })

  it('card trống không có Huỷ, ✎ hay 🗑', async () => {
    await mo()
    expect(within(blank()).queryByRole('button', { name: 'Huỷ' })).toBeNull()
    expect(within(blank()).queryByRole('button', { name: 'Sửa việc' })).toBeNull()
    expect(within(blank()).queryByRole('button', { name: 'Xoá việc' })).toBeNull()
  })

  it('lọc Trạng thái = Xong vẫn có card trống', async () => {
    const user = await mo()
    await user.selectOptions(screen.getByLabelText('Lọc trạng thái việc'), 'done')
    await waitFor(() => expect(srv.last('todo_list')).toMatchObject({ status: 'done' }))
    expect(blank()).toBeInTheDocument()
  })
})

describe('Việc: sửa trong card', () => {
  it('✎ đổi card sang form có Lưu · Huỷ; Esc trả lại nguyên, không gọi todo_save', async () => {
    const user = await mo()
    const t = fx.tasks[2]
    await user.click(within(the(t.title)).getByRole('button', { name: 'Sửa việc' }))
    const form = screen.getByRole('form', { name: 'Đang sửa việc' })
    expect(within(form).getByLabelText('Tên việc')).toHaveValue(t.title)
    expect(within(form).getByLabelText('Hạn chót')).toHaveValue('2026-10-11')
    expect(within(form).getByRole('button', { name: 'Lưu' })).toBeInTheDocument()
    expect(within(form).getByRole('button', { name: 'Huỷ' })).toBeInTheDocument()
    await user.type(within(form).getByLabelText('Tên việc'), ' (sửa dở)')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('form', { name: 'Đang sửa việc' })).toBeNull()
    expect(screen.getByText(t.title)).toBeInTheDocument()
    expect(screen.queryByText(/sửa dở/)).toBeNull()
    expect(srv.names()).not.toContain('todo_save')
  })

  it('Huỷ cũng thoát chế độ sửa', async () => {
    const user = await mo()
    await user.click(within(the(fx.tasks[2].title)).getByRole('button', { name: 'Sửa việc' }))
    await user.click(screen.getByRole('button', { name: 'Huỷ' }))
    expect(screen.queryByRole('form', { name: 'Đang sửa việc' })).toBeNull()
  })

  it('Lưu gửi id + updated_at đã đọc và các trường đã sửa, rồi thoát chế độ sửa', async () => {
    const user = await mo()
    const t = fx.tasks[2]
    await user.click(within(the(t.title)).getByRole('button', { name: 'Sửa việc' }))
    const form = screen.getByRole('form', { name: 'Đang sửa việc' })
    const ten = within(form).getByLabelText('Tên việc')
    await user.clear(ten)
    await user.type(ten, 'Chụp ảnh ECOHOME đợt 2')
    await user.click(within(form).getByRole('button', { name: 'Lưu' }))
    await waitFor(() => expect(srv.last('todo_save')).toBeDefined())
    expect(srv.last('todo_save')!.task).toMatchObject({
      id: t.id, updated_at: t.updated_at, title: 'Chụp ảnh ECOHOME đợt 2',
      due_date: '2026-10-11',
    })
    // Form sửa không gửi trạng thái: đổi trạng thái chỉ bằng ba nút trên card.
    expect(srv.last('todo_save')!.task).not.toHaveProperty('status')
    await waitFor(() => expect(screen.queryByRole('form', { name: 'Đang sửa việc' })).toBeNull())
    expect(await screen.findByText('Chụp ảnh ECOHOME đợt 2')).toBeInTheDocument()
  })

  it('chỉ một card ở chế độ sửa tại một lúc', async () => {
    const user = await mo()
    await user.click(within(the(fx.tasks[2].title)).getByRole('button', { name: 'Sửa việc' }))
    await user.click(within(the(fx.tasks[3].title)).getByRole('button', { name: 'Sửa việc' }))
    expect(screen.getAllByRole('form', { name: 'Đang sửa việc' })).toHaveLength(1)
    expect(within(screen.getByRole('form', { name: 'Đang sửa việc' })).getByLabelText('Tên việc'))
      .toHaveValue(fx.tasks[3].title)
  })

  it('lưu lệch updated_at: toast thông điệp server, card nạp bản mới và giữ chế độ sửa', async () => {
    const user = await mo()
    const t = fx.tasks[2]
    await user.click(within(the(t.title)).getByRole('button', { name: 'Sửa việc' }))
    // Thiết bị khác vừa sửa việc này: server giờ giữ bản khác.
    srv.setTasks(fx.tasks.map((x) => x.id === t.id
      ? { ...x, title: 'Bản của điện thoại', updated_at: '2026-10-08T09:30:00' } : x))
    const form = screen.getByRole('form', { name: 'Đang sửa việc' })
    await user.type(within(form).getByLabelText('Tên việc'), ' + của máy tính')
    await user.click(within(form).getByRole('button', { name: 'Lưu' }))
    expect(await screen.findByText('Việc vừa được sửa ở nơi khác')).toBeInTheDocument()
    await waitFor(() => expect(within(screen.getByRole('form', { name: 'Đang sửa việc' }))
      .getByLabelText('Tên việc')).toHaveValue('Bản của điện thoại'))
    // Bấm Lưu lần nữa với bản mới thì thành công.
    await user.click(within(screen.getByRole('form', { name: 'Đang sửa việc' })).getByRole('button', { name: 'Lưu' }))
    await waitFor(() => expect(screen.queryByRole('form', { name: 'Đang sửa việc' })).toBeNull())
  })
})

describe('Việc: nút trạng thái kiểu nhiệm vụ', () => {
  // Nhịp hiệu ứng thật (~2 giây) rút ngắn cho test; thứ tự các bước giữ nguyên.
  const goc = { ...NHIP }
  beforeEach(() => { NHIP.roi = 30; NHIP.xong = 60 })
  afterEach(() => { Object.assign(NHIP, goc); vi.restoreAllMocks() })

  const nhomNut = (title: string) => within(the(title)).getByRole('group', { name: 'Trạng thái' })
  const nut = (title: string, ten: string) => within(nhomNut(title)).getByRole('button', { name: ten })
  const T3 = fx.tasks[2].title   // việc 3: Chưa bắt đầu

  it('card không còn chữ trạng thái: ba nút chỉ icon, có tên, nút đang chọn aria-pressed', async () => {
    srv.setTasks([fx.task({ id: 1, title: 'Đang làm dở', status: 'doing', group: 'other' })])
    render(<AppProvider><TodoPanel onOpenSku={() => {}} /></AppProvider>)
    await screen.findByText('Đang làm dở')
    const cac = within(nhomNut('Đang làm dở')).getAllByRole('button')
    expect(cac.map((b) => b.getAttribute('aria-label'))).toEqual(['Chưa bắt đầu', 'Đang làm', 'Xong'])
    expect(cac.map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false'])
    for (const b of cac) expect(b).toHaveTextContent('')          // chỉ có icon
    expect(the('Đang làm dở')).toHaveAttribute('data-status', 'doing')
    expect(within(the('Đang làm dở')).queryByText('Đang làm')).toBeNull()
  })

  it('bấm Đang làm: gửi đúng {id, updated_at, status}, card đổi sang Đang làm', async () => {
    const user = await mo()
    await user.click(nut(T3, 'Đang làm'))
    await waitFor(() => expect(srv.last('todo_save')).toEqual({
      task: { id: 3, updated_at: fx.tasks[2].updated_at, status: 'doing' } }))
    await waitFor(() => expect(the(T3)).toHaveAttribute('data-status', 'doing'))
    expect(nut(T3, 'Đang làm')).toHaveAttribute('aria-pressed', 'true')
  })

  it('bấm nút đang chọn thì không gọi gì', async () => {
    const user = await mo()
    await user.click(nut(T3, 'Chưa bắt đầu'))
    await doiMotNhip()
    expect(srv.names()).not.toContain('todo_save')
  })

  it('bấm Xong: sóng điện + dấu HOÀN THÀNH, card rời danh sách, toast Hoàn tác trả trạng thái cũ', async () => {
    const user = await mo()
    await user.click(nut(T3, 'Xong'))
    expect(within(the(T3)).getByText('HOÀN THÀNH')).toBeInTheDocument()
    expect(the(T3).querySelector('.qc__song')).not.toBeNull()
    await waitFor(() => expect(srv.last('todo_save')!.task).toMatchObject({ id: 3, status: 'done' }))
    await waitFor(() => expect(screen.queryByText(T3)).toBeNull())
    expect(await screen.findByText(`Hoàn thành: ${T3}`)).toBeInTheDocument()
    const moi = srv.last('todo_save')!.task as { id: number }
    expect(moi.id).toBe(3)
    await user.click(screen.getByRole('button', { name: 'Hoàn tác' }))
    await waitFor(() => expect(srv.last('todo_save')!.task).toMatchObject({ id: 3, status: 'todo' }))
    // Hoàn tác gửi updated_at MỚI (của lần lưu Xong), không phải bản cũ — không thì xung đột.
    expect(srv.last('todo_save')!.task).not.toMatchObject({ updated_at: fx.tasks[2].updated_at })
    expect(await screen.findByText(T3)).toBeInTheDocument()
  })

  it('đang chạy hiệu ứng Xong thì ba nút khoá: không bấm chồng lên được', async () => {
    NHIP.roi = 400; NHIP.xong = 600
    const user = await mo()
    await user.click(nut(T3, 'Xong'))
    await waitFor(() => expect(srv.names().filter((n) => n === 'todo_save')).toHaveLength(1))
    expect(nut(T3, 'Đang làm')).toBeDisabled()
  })

  it('lưu lỗi: card về trạng thái cũ, không dấu, báo lỗi', async () => {
    srv.fail('todo_save', 'Mất kết nối tới tool')
    const user = await mo()
    await user.click(nut(T3, 'Xong'))
    expect(await screen.findByText('Mất kết nối tới tool')).toBeInTheDocument()
    await waitFor(() => expect(nut(T3, 'Chưa bắt đầu')).toHaveAttribute('aria-pressed', 'true'))
    expect(the(T3)).toHaveAttribute('data-status', 'todo')
    expect(within(the(T3)).queryByText('HOÀN THÀNH')).toBeNull()
  })

  it('việc đã Xong mang dấu; đang hỏi xoá thì cất dấu để không đè lên Xoá · Huỷ', async () => {
    srv.setTasks([fx.task({ id: 1, title: 'Đã xong rồi', status: 'done', group: 'done' })])
    const user = userEvent.setup()
    render(<AppProvider><TodoPanel onOpenSku={() => {}} /></AppProvider>)
    await user.selectOptions(await screen.findByLabelText('Lọc trạng thái việc'), 'all')
    await screen.findByText('Đã xong rồi')
    expect(within(the('Đã xong rồi')).getByText('HOÀN THÀNH')).toBeInTheDocument()
    await user.click(within(the('Đã xong rồi')).getByRole('button', { name: 'Xoá việc' }))
    expect(within(the('Đã xong rồi')).queryByText('HOÀN THÀNH')).toBeNull()
    expect(within(the('Đã xong rồi')).getByRole('button', { name: 'Xoá' })).toBeInTheDocument()
  })

  it('Reduce motion: không có sóng điện', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(((q: string) => ({
      matches: q.includes('prefers-reduced-motion'), media: q, onchange: null,
      addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {},
      dispatchEvent() { return false },
    })) as unknown as typeof window.matchMedia)
    const user = await mo()
    await user.click(nut(T3, 'Xong'))
    expect(the(T3).querySelector('.qc__song')).toBeNull()
    await waitFor(() => expect(screen.queryByText(T3)).toBeNull())
  })
})

describe('Việc: xoá trong card', () => {
  it('🗑 hiện câu xác nhận ngay trong card, đúng chữ; Huỷ không gọi API', async () => {
    const user = await mo()
    const t = fx.tasks[0]     // có 1 dòng nhật ký
    await user.click(within(the(t.title)).getByRole('button', { name: 'Xoá việc' }))
    expect(within(the(t.title)).getByText('Xoá hẳn việc này và 1 dòng nhật ký?')).toBeInTheDocument()
    await user.click(within(the(t.title)).getByRole('button', { name: 'Huỷ' }))
    expect(screen.queryByText(/Xoá hẳn việc này/)).toBeNull()
    expect(srv.names()).not.toContain('todo_delete')
  })

  it('Xoá gọi todo_delete, báo "Đã xoá" và việc biến khỏi danh sách', async () => {
    const user = await mo()
    const t = fx.tasks[2]
    await user.click(within(the(t.title)).getByRole('button', { name: 'Xoá việc' }))
    await user.click(within(the(t.title)).getByRole('button', { name: 'Xoá' }))
    await waitFor(() => expect(srv.last('todo_delete')).toEqual({ id: t.id }))
    expect(await screen.findByText('Đã xoá')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText(t.title)).toBeNull())
  })

  it('xoá lỗi thì báo lỗi và việc vẫn còn', async () => {
    const user = await mo()
    srv.fail('todo_delete', 'Không xoá được')
    const t = fx.tasks[2]
    await user.click(within(the(t.title)).getByRole('button', { name: 'Xoá việc' }))
    await user.click(within(the(t.title)).getByRole('button', { name: 'Xoá' }))
    expect(await screen.findByText('Không xoá được')).toBeInTheDocument()
    expect(screen.getByText(t.title)).toBeInTheDocument()
    expect(screen.queryByText(/Xoá hẳn việc này/)).toBeNull()   // hàng xác nhận đã đóng
  })
})

describe('Việc: lọc', () => {
  it('ô "Lọc việc" gửi q (không dấu vẫn tìm ra) và chỉ còn việc khớp', async () => {
    const user = await mo()
    await user.type(screen.getByLabelText('Lọc việc'), 'dam phan')
    await waitFor(() => expect(srv.last('todo_list')).toMatchObject({ q: 'dam phan' }))
    await waitFor(() => expect(screen.queryByText(fx.tasks[1].title)).toBeNull())
    expect(screen.getByText(fx.tasks[0].title)).toBeInTheDocument()
    // Số "K cần xử lý" không nhảy theo ô lọc.
    expect(screen.getByText('2 cần xử lý')).toBeInTheDocument()
  })

  it('bốn ô lọc gửi đúng khoá: trạng thái · ưu tiên · nhắc · sắp', async () => {
    const user = await mo()
    expect(srv.last('todo_list')).toEqual({ status: 'open', order: 'default' })
    await user.selectOptions(screen.getByLabelText('Lọc ưu tiên việc'), 'high')
    await waitFor(() => expect(srv.last('todo_list')).toMatchObject({ priority: 'high' }))
    await user.selectOptions(screen.getByLabelText('Lọc nhóm nhắc'), 'need')
    await waitFor(() => expect(srv.last('todo_list')).toMatchObject({ group: 'need', priority: 'high' }))
    await user.selectOptions(screen.getByLabelText('Lọc trạng thái việc'), 'all')
    await waitFor(() => expect(srv.last('todo_list')).toMatchObject({ status: 'all' }))
    await user.selectOptions(screen.getByLabelText('Sắp xếp việc'), 'due')
    await waitFor(() => expect(srv.last('todo_list')).toMatchObject({ order: 'due' }))
    // Bỏ lọc ưu tiên: khoá biến mất chứ không gửi chuỗi rỗng.
    await user.selectOptions(screen.getByLabelText('Lọc ưu tiên việc'), '')
    await waitFor(() => expect(srv.last('todo_list')).not.toHaveProperty('priority'))
  })

  it('chỉ sắp mặc định mới có tiêu đề nhóm', async () => {
    const user = await mo()
    await user.selectOptions(screen.getByLabelText('Sắp xếp việc'), 'created')
    await waitFor(() => expect(screen.queryAllByRole('heading', { level: 3 })).toHaveLength(0))
  })

  it('không có việc khớp: báo rõ, card trống vẫn còn', async () => {
    const user = await mo()
    await user.type(screen.getByLabelText('Lọc việc'), 'khong co gi het')
    expect(await screen.findByText('Không có việc nào khớp bộ lọc.')).toBeInTheDocument()
    expect(blank()).toBeInTheDocument()
  })

  it('preset đến sau khi đã gõ ô lọc: ô lọc chữ bị xoá, không còn q', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<AppProvider><TodoPanel onOpenSku={() => {}} /></AppProvider>)
    await screen.findByText(fx.tasks[0].title)
    await user.type(screen.getByLabelText('Lọc việc'), 'dam phan')
    await waitFor(() => expect(srv.last('todo_list')).toMatchObject({ q: 'dam phan' }))
    rerender(<AppProvider><TodoPanel onOpenSku={() => {}} preset={{ group: 'due', n: 1 }} /></AppProvider>)
    await waitFor(() => expect(srv.last('todo_list')).toEqual({ status: 'open', order: 'default', group: 'due' }))
    expect(screen.getByLabelText('Lọc việc')).toHaveValue('')
  })

  it('lệnh preset đặt nhóm Nhắc, xoá ô lọc và báo App đã áp', async () => {
    const done = vi.fn()
    srv.setTasks(fx.tasks)
    render(<AppProvider><TodoPanel onOpenSku={() => {}} preset={{ group: 'need', n: 4 }} onPresetDone={done} /></AppProvider>)
    await waitFor(() => expect(done).toHaveBeenCalledWith(4))
    await waitFor(() => expect(srv.last('todo_list')).toMatchObject({ group: 'need' }))
    expect(screen.getByLabelText('Lọc nhóm nhắc')).toHaveValue('need')
    expect(done).toHaveBeenCalledTimes(1)
  })
})

describe('Việc: lỗi tải', () => {
  it('todo.db không mở được: báo lỗi kèm đường dẫn, có Thử lại, không hiện card trống', async () => {
    srv.fail('todo_list', 'Không mở được todo.db (C:/PP/data/todo.db)', 400)
    render(<AppProvider><TodoPanel onOpenSku={() => {}} /></AppProvider>)
    expect(await screen.findByRole('alert')).toHaveTextContent('Không mở được todo.db (C:/PP/data/todo.db)')
    expect(screen.queryByRole('form', { name: 'Việc mới' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Thử lại' })).toBeInTheDocument()
  })
})

describe('Việc: màn hẹp', () => {
  it('bốn ô lọc gom sau nút "Lọc · n"; n đếm bộ lọc khác mặc định', async () => {
    const user = userEvent.setup()
    act(() => setNarrow(true))
    render(<AppProvider><TodoPanel onOpenSku={() => {}} /></AppProvider>)
    await screen.findByText(fx.tasks[0].title)
    expect(screen.queryByLabelText('Lọc ưu tiên việc')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Lọc' }))
    const hop = screen.getByRole('dialog', { name: 'Bộ lọc' })
    await user.selectOptions(within(hop).getByLabelText('Lọc ưu tiên việc'), 'high')
    await user.selectOptions(within(hop).getByLabelText('Lọc trạng thái việc'), 'all')
    await user.click(within(hop).getByRole('button', { name: 'Xong' }))
    expect(screen.getByRole('button', { name: 'Lọc · 2' })).toBeInTheDocument()
    await waitFor(() => expect(srv.last('todo_list')).toMatchObject({ status: 'all', priority: 'high' }))
  })
})

// ---------------------------------------------------------------------------
// Task 6: card nhật ký, nhắc lại, gắn mã
// ---------------------------------------------------------------------------

const log = (id: number, task_id: number, text: string, created_at: string, edited_at: string | null = null): TaskLog =>
  ({ id, task_id, text, created_at, edited_at })

/** Việc 1 có hai dòng nhật ký (mới nhất trước, như server trả). */
function vaiLog() {
  srv.setTasks(fx.tasks, {
    1: [log(12, 1, 'Hãng hẹn trả lời thứ Sáu', '2026-10-05T14:30:00'),
        log(11, 1, 'Đã gửi email cho hãng', '2026-10-01T09:00:00')],
  })
}

async function moSheet(user: ReturnType<typeof userEvent.setup>, title = fx.tasks[0].title) {
  await user.click(screen.getByText(title))
  return screen.findByRole('dialog', { name: title })
}
const dong = (sheet: HTMLElement) => within(sheet).getAllByRole('listitem')

describe('Việc: card nhật ký', () => {
  it('bấm thân card mở card với dòng thời gian mới nhất ở trên', async () => {
    vaiLog()
    const user = await mo()
    const sheet = await moSheet(user)
    await waitFor(() => expect(dong(sheet)).toHaveLength(2))
    expect(dong(sheet)[0]).toHaveTextContent('Hãng hẹn trả lời thứ Sáu')
    expect(dong(sheet)[1]).toHaveTextContent('Đã gửi email cho hãng')
    expect(dong(sheet)[0]).toHaveTextContent('05/10')
    expect(srv.last('todo_get')).toEqual({ id: 1 })
  })

  it('mở card thì focus ở ô "Ghi tiến độ"; bấm bên trong card không đóng nó', async () => {
    const user = await mo()
    const sheet = await moSheet(user)
    await waitFor(() => expect(within(sheet).getByLabelText('Ghi tiến độ')).toHaveFocus())
    await user.click(within(sheet).getByRole('heading', { name: fx.tasks[0].title }))
    expect(screen.getByRole('dialog', { name: fx.tasks[0].title })).toBeInTheDocument()
  })

  it('điện thoại: nút Back (popstate) đóng card nhật ký', async () => {
    act(() => setNarrow(true))
    const user = await mo()
    await moSheet(user)
    act(() => { window.dispatchEvent(new PopStateEvent('popstate', { state: null })) })
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('Esc khi đang hỏi "Xoá dòng này?" chỉ đóng câu hỏi, card còn nguyên', async () => {
    vaiLog()
    const user = await mo()
    const sheet = await moSheet(user)
    await waitFor(() => expect(dong(sheet)).toHaveLength(2))
    await user.click(within(dong(sheet)[1]).getByRole('button', { name: 'Xoá dòng' }))
    await user.keyboard('{Escape}')
    expect(within(sheet).queryByText('Xoá dòng này?')).toBeNull()
    expect(screen.getByRole('dialog', { name: fx.tasks[0].title })).toBeInTheDocument()
    expect(srv.names()).not.toContain('todo_log_delete')
  })

  it('sửa/xoá dòng mới nhất thì dòng mờ trên card phía sau đổi theo', async () => {
    vaiLog()
    const user = await mo()
    const sheet = await moSheet(user)
    await waitFor(() => expect(dong(sheet)).toHaveLength(2))
    await user.click(within(dong(sheet)[0]).getByRole('button', { name: 'Sửa dòng' }))
    const o = within(sheet).getByLabelText('Sửa dòng nhật ký')
    await user.clear(o)
    await user.type(o, 'Hãng đã trả lời{Enter}')
    await waitFor(() => expect(within(the(fx.tasks[0].title)).getByText(/Hãng đã trả lời/)).toBeInTheDocument())
    await user.click(within(dong(sheet)[0]).getByRole('button', { name: 'Xoá dòng' }))
    await user.click(within(sheet).getByRole('button', { name: 'Xoá' }))
    await waitFor(() => expect(within(the(fx.tasks[0].title)).getByText(/Đã gửi email cho hãng/)).toBeInTheDocument())
  })

  it('hai nút ✎ 🗑 của card không mở card nhật ký', async () => {
    const user = await mo()
    await user.click(within(the(fx.tasks[2].title)).getByRole('button', { name: 'Sửa việc' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('Enter ở ô "Ghi tiến độ" gửi todo_log_add, dòng mới lên đầu, ô rỗng, card nền cập nhật', async () => {
    vaiLog()
    const user = await mo()
    const sheet = await moSheet(user)
    await waitFor(() => expect(dong(sheet)).toHaveLength(2))
    const o = within(sheet).getByLabelText('Ghi tiến độ')
    await user.type(o, 'Đã nhận báo giá mới{Enter}')
    await waitFor(() => expect(srv.last('todo_log_add')).toEqual({ task_id: 1, text: 'Đã nhận báo giá mới' }))
    await waitFor(() => expect(dong(sheet)).toHaveLength(3))
    expect(dong(sheet)[0]).toHaveTextContent('Đã nhận báo giá mới')
    expect(o).toHaveValue('')
    expect(o).toHaveFocus()
    // Danh sách phía sau nạp lại: dòng mờ trên card là dòng mới nhất.
    await waitFor(() => expect(within(the(fx.tasks[0].title)).getByText(/Đã nhận báo giá mới/)).toBeInTheDocument())
  })

  it('dòng ghi trống không gửi', async () => {
    const user = await mo()
    const sheet = await moSheet(user)
    await user.type(within(sheet).getByLabelText('Ghi tiến độ'), '   {Enter}')
    expect(srv.names()).not.toContain('todo_log_add')
  })

  it('sửa dòng tại chỗ: Enter lưu và hiện "đã sửa"; Esc huỷ sửa mà KHÔNG đóng card', async () => {
    vaiLog()
    const user = await mo()
    const sheet = await moSheet(user)
    await waitFor(() => expect(dong(sheet)).toHaveLength(2))
    await user.click(within(dong(sheet)[0]).getByRole('button', { name: 'Sửa dòng' }))
    const o = within(sheet).getByLabelText('Sửa dòng nhật ký')
    expect(o).toHaveValue('Hãng hẹn trả lời thứ Sáu')
    await user.type(o, ' (đã gọi lại){Escape}')
    expect(within(sheet).queryByLabelText('Sửa dòng nhật ký')).toBeNull()
    expect(screen.getByRole('dialog', { name: fx.tasks[0].title })).toBeInTheDocument()
    expect(dong(sheet)[0]).toHaveTextContent('Hãng hẹn trả lời thứ Sáu')
    expect(dong(sheet)[0]).not.toHaveTextContent('đã gọi lại')

    await user.click(within(dong(sheet)[0]).getByRole('button', { name: 'Sửa dòng' }))
    const o2 = within(sheet).getByLabelText('Sửa dòng nhật ký')
    await user.clear(o2)
    await user.type(o2, 'Hãng đã trả lời{Enter}')
    await waitFor(() => expect(srv.last('todo_log_edit')).toEqual({ id: 12, text: 'Hãng đã trả lời' }))
    await waitFor(() => expect(dong(sheet)[0]).toHaveTextContent('Hãng đã trả lời'))
    expect(dong(sheet)[0]).toHaveTextContent(/đã sửa \d{2}\/\d{2}/)
  })

  it('xoá dòng có xác nhận ngay tại dòng; Huỷ không gọi API', async () => {
    vaiLog()
    const user = await mo()
    const sheet = await moSheet(user)
    await waitFor(() => expect(dong(sheet)).toHaveLength(2))
    await user.click(within(dong(sheet)[1]).getByRole('button', { name: 'Xoá dòng' }))
    expect(within(sheet).getByText('Xoá dòng này?')).toBeInTheDocument()
    await user.click(within(sheet).getByRole('button', { name: 'Huỷ' }))
    expect(srv.names()).not.toContain('todo_log_delete')
    await user.click(within(dong(sheet)[1]).getByRole('button', { name: 'Xoá dòng' }))
    await user.click(within(sheet).getByRole('button', { name: 'Xoá' }))
    await waitFor(() => expect(srv.last('todo_log_delete')).toEqual({ id: 11 }))
    await waitFor(() => expect(dong(sheet)).toHaveLength(1))
  })

  it('đóng bằng ✕, Esc và bấm nền', async () => {
    const user = await mo()
    let sheet = await moSheet(user)
    await user.click(within(sheet).getByRole('button', { name: 'Đóng' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    sheet = await moSheet(user)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    sheet = await moSheet(user)
    await user.click(sheet.parentElement!)          // nền .scrim
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('escLocked (card SKU đang mở đè lên): Esc không đóng card nhật ký', async () => {
    const user = userEvent.setup()
    render(<AppProvider><TodoPanel onOpenSku={() => {}} escLocked /></AppProvider>)
    await screen.findByText(fx.tasks[0].title)
    await user.click(screen.getByText(fx.tasks[0].title))
    await screen.findByRole('dialog')
    await user.keyboard('{Escape}')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('màn hẹp: vẫn là card (tấm trượt), đóng được bằng ✕', async () => {
    act(() => setNarrow(true))
    const user = await mo()
    const sheet = await moSheet(user)
    expect(sheet.closest('.scrim')).not.toBeNull()
    await user.click(within(sheet).getByRole('button', { name: 'Đóng' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('việc đã bị xoá ở thiết bị khác: mở card thì đóng lại + toast, danh sách nạp lại', async () => {
    const user = await mo()
    srv.setTasks(fx.tasks.filter((t) => t.id !== 1))     // máy khác xoá việc 1
    await user.click(screen.getByText(fx.tasks[0].title))
    expect(await screen.findByText('Việc này đã bị xoá')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).toBeNull()
    await waitFor(() => expect(screen.queryByText(fx.tasks[0].title)).toBeNull())
  })

  it('việc bị xoá khi card đang mở: ghi nhật ký báo lỗi → đóng card + toast', async () => {
    const user = await mo()
    const sheet = await moSheet(user)
    await waitFor(() => expect(srv.names()).toContain('todo_get'))
    srv.setTasks(fx.tasks.filter((t) => t.id !== 1))
    await user.type(within(sheet).getByLabelText('Ghi tiến độ'), 'dòng mồ côi{Enter}')
    expect(await screen.findByText('Việc này đã bị xoá')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('lỗi tải card (không phải "không tìm thấy") thì hiện lỗi trong card, có Thử lại', async () => {
    const user = await mo()
    srv.fail('todo_get', 'Đĩa đầy')
    await user.click(screen.getByText(fx.tasks[0].title))
    const sheet = await screen.findByRole('dialog')
    expect(await within(sheet).findByRole('alert')).toHaveTextContent('Đĩa đầy')
    expect(within(sheet).getByRole('button', { name: 'Thử lại' })).toBeInTheDocument()
  })

  it('card hiện mô tả đầy đủ và chip mã; bấm chip mở card SKU', async () => {
    const onOpenSku = vi.fn()
    srv.setTasks([fx.task({
      id: 7, title: 'Việc có mã', description: 'Mô tả rất dài của việc',
      skus: [{ sku_id: 3, model: 'TGM1NE-160L/3300 160A', present: true, missing: false },
             { sku_id: 8, model: 'CŨ-1', present: false, missing: false },
             { sku_id: 424242, model: null, present: false, missing: true }],
    })])
    const user = userEvent.setup()
    render(<AppProvider><TodoPanel onOpenSku={onOpenSku} /></AppProvider>)
    await user.click(await screen.findByText('Việc có mã'))
    const sheet = await screen.findByRole('dialog', { name: 'Việc có mã' })
    expect(within(sheet).getByText('Mô tả rất dài của việc')).toBeInTheDocument()
    await user.click(within(sheet).getByRole('button', { name: /TGM1NE-160L\/3300 160A/ }))
    expect(onOpenSku).toHaveBeenCalledWith(3)
    expect(within(sheet).getByText(/CŨ-1/)).toHaveTextContent('đã rời')
    expect(within(sheet).getByText('mã #424242 không còn')).toBeInTheDocument()
    expect(within(sheet).queryByRole('button', { name: /424242/ })).toBeNull()   // không còn gì để mở
  })
})

describe('Việc: nhắc lại', () => {
  afterEach(() => { vi.useRealTimers() })
  const NHAC = ['+3 ngày', '+7 ngày', 'Chọn ngày', 'Bỏ nhắc']

  async function moViecNhac() {
    // Chỉ giả Date: timer thật vẫn chạy nên user-event/debounce không bị treo.
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 9, 8, 10, 0, 0))
    const user = await mo()
    const sheet = await moSheet(user, fx.tasks[1].title)    // việc 2: đến hạn do ngày nhắc
    await user.type(within(sheet).getByLabelText('Ghi tiến độ'), 'Chưa có tin{Enter}')
    await waitFor(() => expect(srv.last('todo_log_add')).toBeDefined())
    return { user, sheet }
  }

  it('việc "nhắc hôm nay" sau khi ghi thì hiện bốn nút nhắc lại; trước khi ghi thì chưa', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    const user = await mo()
    const sheet = await moSheet(user, fx.tasks[1].title)
    for (const n of NHAC) expect(within(sheet).queryByRole('button', { name: n })).toBeNull()
    await user.type(within(sheet).getByLabelText('Ghi tiến độ'), 'Chưa có tin{Enter}')
    for (const n of NHAC) expect(await within(sheet).findByRole('button', { name: n })).toBeInTheDocument()
  })

  it('việc không nhắc (quá hạn) ghi nhật ký xong không có nút nhắc lại', async () => {
    const user = await mo()
    const sheet = await moSheet(user)
    await user.type(within(sheet).getByLabelText('Ghi tiến độ'), 'Đã gọi{Enter}')
    await waitFor(() => expect(srv.last('todo_log_add')).toBeDefined())
    expect(within(sheet).queryByRole('button', { name: '+3 ngày' })).toBeNull()
  })

  it('việc đến hạn vì HẠN hôm nay (không phải ngày nhắc) thì không có nút nhắc lại', async () => {
    srv.setTasks([fx.task({ id: 9, title: 'Gửi mẫu cho khách', due_date: '2026-10-08', group: 'due', days: 0, reason: 'due' })])
    const user = userEvent.setup()
    render(<AppProvider><TodoPanel onOpenSku={() => {}} /></AppProvider>)
    await user.click(await screen.findByText('Gửi mẫu cho khách'))
    const sheet = await screen.findByRole('dialog', { name: 'Gửi mẫu cho khách' })
    await user.type(within(sheet).getByLabelText('Ghi tiến độ'), 'Đã gọi{Enter}')
    await waitFor(() => expect(srv.last('todo_log_add')).toBeDefined())
    expect(within(sheet).queryByRole('button', { name: '+3 ngày' })).toBeNull()
  })

  it('"+7 ngày" đặt remind_date = hôm nay + 7, kèm id và updated_at', async () => {
    const { user, sheet } = await moViecNhac()
    await user.click(await within(sheet).findByRole('button', { name: '+7 ngày' }))
    await waitFor(() => expect(srv.last('todo_save')).toEqual({ task: {
      id: 2, updated_at: fx.tasks[1].updated_at, remind_date: '2026-10-15' } }))
    await waitFor(() => expect(within(sheet).queryByRole('button', { name: '+7 ngày' })).toBeNull())
    expect(await screen.findByText('Đã dời nhắc đến 15/10')).toBeInTheDocument()
  })

  it('"+3 ngày" đặt hôm nay + 3', async () => {
    const { user, sheet } = await moViecNhac()
    await user.click(await within(sheet).findByRole('button', { name: '+3 ngày' }))
    await waitFor(() => expect(srv.last('todo_save')!.task).toMatchObject({ remind_date: '2026-10-11' }))
  })

  it('"Bỏ nhắc" đặt remind_date = null', async () => {
    const { user, sheet } = await moViecNhac()
    await user.click(await within(sheet).findByRole('button', { name: 'Bỏ nhắc' }))
    await waitFor(() => expect(srv.last('todo_save')!.task).toMatchObject({ id: 2, remind_date: null }))
    expect(await screen.findByText('Đã bỏ nhắc')).toBeInTheDocument()
  })

  it('"Chọn ngày" mở ô ngày; chọn xong rồi bấm Đặt thì lưu đúng ngày đó', async () => {
    const { user, sheet } = await moViecNhac()
    await user.click(await within(sheet).findByRole('button', { name: 'Chọn ngày' }))
    const dat = within(sheet).getByRole('button', { name: 'Đặt' })
    expect(dat).toBeDisabled()
    fireEvent.change(within(sheet).getByLabelText('Ngày nhắc mới'), { target: { value: '2026-11-02' } })
    await user.click(dat)
    await waitFor(() => expect(srv.last('todo_save')!.task).toMatchObject({ id: 2, remind_date: '2026-11-02' }))
  })

  it('gõ dở năm trong ô ngày không lưu gì (Chromium bắn change với "0002-…" khi gõ năm)', async () => {
    const { user, sheet } = await moViecNhac()
    await user.click(await within(sheet).findByRole('button', { name: 'Chọn ngày' }))
    const o = within(sheet).getByLabelText('Ngày nhắc mới')
    for (const v of ['0002-11-02', '0020-11-02', '0202-11-02', '2026-11-02']) {
      fireEvent.change(o, { target: { value: v } })
    }
    await doiMotNhip()
    expect(srv.names()).not.toContain('todo_save')
  })

  it('không chọn gì thì ngày nhắc giữ nguyên: không có todo_save', async () => {
    const { user, sheet } = await moViecNhac()
    await within(sheet).findByRole('button', { name: '+7 ngày' })
    await user.click(within(sheet).getByRole('button', { name: 'Đóng' }))
    expect(srv.names()).not.toContain('todo_save')
  })

  it('đặt nhắc lại bị xung đột updated_at: toast, nạp bản mới, nút vẫn còn để thử lại', async () => {
    const { user, sheet } = await moViecNhac()
    srv.setTasks(fx.tasks.map((t) => t.id === 2 ? { ...t, updated_at: '2026-10-08T09:55:00' } : t))
    await user.click(await within(sheet).findByRole('button', { name: '+7 ngày' }))
    expect(await screen.findByText('Việc vừa được sửa ở nơi khác')).toBeInTheDocument()
    await user.click(await within(sheet).findByRole('button', { name: '+7 ngày' }))
    await waitFor(() => expect(srv.last('todo_save')!.task).toMatchObject({
      id: 2, updated_at: '2026-10-08T09:55:00', remind_date: '2026-10-15' }))
  })
})

describe('Việc: gắn mã', () => {
  const picker = (form: HTMLElement) => within(form).getByLabelText('Gắn mã')

  it('gợi ý từ danh mục (6 kết quả): chọn → chip → Lưu gửi sku_ids', async () => {
    const user = await mo()
    await user.type(tenMoi(), 'Việc có mã')
    await user.type(picker(blank()), 'MV520')
    await waitFor(() => expect(srv.last('search')).toMatchObject({ query: 'MV520', limit: 6 }))
    await user.click(await within(blank()).findByRole('option', { name: /MV520G1-4T0.75B/ }))
    expect(within(blank()).getByRole('button', { name: /Gỡ MV520G1-4T0.75B/ })).toBeInTheDocument()
    expect(picker(blank())).toHaveValue('')
    // Gợi ý lại cùng từ khoá: mã đã gắn không còn nằm trong gợi ý.
    await user.type(picker(blank()), 'MV520')
    await within(blank()).findByRole('option', { name: /MV520G1-2S0.4B/ })
    expect(within(blank()).queryByRole('option', { name: /MV520G1-4T0.75B/ })).toBeNull()
    await user.clear(picker(blank()))
    await user.click(luuMoi())
    await waitFor(() => expect(srv.last('todo_save')!.task).toMatchObject({ title: 'Việc có mã', sku_ids: [1] }))
  })

  it('Enter trong ô gắn mã không lưu cả việc', async () => {
    const user = await mo()
    await user.type(tenMoi(), 'Chưa lưu')
    await user.type(picker(blank()), 'khong-co-ma{Enter}')
    expect(srv.names()).not.toContain('todo_save')
  })

  it('dán nhiều mã: tách như Tra nhiều mã, gắn mã tìm thấy, báo mã không thấy', async () => {
    const user = await mo()
    await user.click(picker(blank()))
    await user.paste('MV520G1-4T0.75B\nKHONG-CO-1, TGM1NE-160L/3300 160A')
    await waitFor(() => expect(srv.last('lookup_many')).toEqual({
      models: ['MV520G1-4T0.75B', 'KHONG-CO-1', 'TGM1NE-160L/3300 160A'] }))
    expect(await within(blank()).findByRole('button', { name: /Gỡ MV520G1-4T0.75B/ })).toBeInTheDocument()
    expect(within(blank()).getByRole('button', { name: /Gỡ TGM1NE-160L\/3300 160A/ })).toBeInTheDocument()
    expect(within(blank()).getByRole('status')).toHaveTextContent('Không thấy: KHONG-CO-1')
  })

  it('mã gắn hai lần chỉ có một chip (cùng lượt dán và dán thêm lượt sau)', async () => {
    const user = await mo()
    await user.click(picker(blank()))
    await user.paste('MV520G1-4T0.75B\nMV520G1-4T0.75B')
    await within(blank()).findByRole('button', { name: /Gỡ MV520G1-4T0.75B/ })
    expect(within(blank()).getAllByRole('button', { name: /Gỡ MV520G1-4T0.75B/ })).toHaveLength(1)
    await user.click(picker(blank()))
    await user.paste('MV520G1-4T0.75B\nTGM1NE-160L/3300 160A')
    await within(blank()).findByRole('button', { name: /Gỡ TGM1NE-160L\/3300 160A/ })
    expect(within(blank()).getAllByRole('button', { name: /Gỡ MV520G1-4T0.75B/ })).toHaveLength(1)
  })

  it('sửa việc: chip mã đã rời ghi "đã rời", mã không còn ghi "mã #id không còn"; ✕ gỡ rồi Lưu gửi danh sách mới', async () => {
    srv.setTasks([fx.task({
      id: 7, title: 'Việc có mã',
      skus: [{ sku_id: 3, model: 'TGM1NE-160L/3300 160A', present: true, missing: false },
             { sku_id: 8, model: 'CŨ-1', present: false, missing: false },
             { sku_id: 424242, model: null, present: false, missing: true }],
    })])
    const user = userEvent.setup()
    render(<AppProvider><TodoPanel onOpenSku={() => {}} /></AppProvider>)
    await user.click(await within(await screen.findByText('Việc có mã').then((e) => e.closest('article') as HTMLElement))
      .findByRole('button', { name: 'Sửa việc' }))
    const form = screen.getByRole('form', { name: 'Đang sửa việc' })
    expect(within(form).getByText(/CŨ-1/)).toHaveTextContent('đã rời')
    expect(within(form).getByText('mã #424242 không còn')).toBeInTheDocument()
    await user.click(within(form).getByRole('button', { name: 'Gỡ mã #424242 không còn' }))
    await user.click(within(form).getByRole('button', { name: 'Lưu' }))
    await waitFor(() => expect(srv.last('todo_save')!.task).toMatchObject({ id: 7, sku_ids: [3, 8] }))
  })

  it('bấm chip trong form mở card SKU', async () => {
    srv.setTasks([fx.task({ id: 7, title: 'Việc có mã',
      skus: [{ sku_id: 3, model: 'TGM1NE-160L/3300 160A', present: true, missing: false }] })])
    const onOpenSku = vi.fn()
    const user = userEvent.setup()
    render(<AppProvider><TodoPanel onOpenSku={onOpenSku} /></AppProvider>)
    await user.click(await screen.findByRole('button', { name: 'Sửa việc' }))
    await user.click(screen.getByRole('button', { name: /^TGM1NE-160L\/3300 160A$/ }))
    expect(onOpenSku).toHaveBeenCalledWith(3)
  })
})

// ---------------------------------------------------------------------------
// Task 7: nối vào trống, Tổng quan, card SKU, làm tươi
// ---------------------------------------------------------------------------

async function moApp() {
  const user = userEvent.setup()
  render(<App />)
  await screen.findByRole('button', { name: /^Clone$/i })
  await screen.findByText(fx.tasks[0].title)       // TodoPanel đã nạp xong lần đầu
  return user
}
const thanhNav = () => within(screen.getByRole('navigation', { name: 'Chuyển khung' }))
const navViec = () => thanhNav().getByRole('button', { name: /^Việc/ })
const panelTong = () => screen.getByRole('heading', { name: /^Tổng quan$/ }).closest('.panel') as HTMLElement
const panelViec = () => screen.getByRole('heading', { name: /^Việc$/ }).closest('.panel') as HTMLElement
const oViec = () => within(panelTong()).getByRole('button', { name: /lâu không đụng/ })
const nhom = (group: TaskGroup, n: number, from: number) =>
  Array.from({ length: n }, (_, i) => fx.task({ id: from + i, title: `${group} số ${i + 1}`, group, days: 1 }))
/** Chờ một nhịp để response đã bay trên đường (dùng khi cần khẳng định "không có gì xảy ra"). */
const doiMotNhip = () => act(async () => { await new Promise((r) => setTimeout(r, 40)) })

describe('Việc: mặt thứ năm của trống', () => {
  it('Việc là nút và là khung thứ năm, sau Tồn kho', async () => {
    await moApp()
    const ten = thanhNav().getAllByRole('button').map((b) => b.textContent)
    // Máy tính: tám mặt — BOM, Đặt hàng rồi P&L đứng sau Việc (màn hẹp vẫn năm, xem bom.test).
    expect(ten).toHaveLength(8)
    expect(ten[3]).toMatch(/^Tồn kho/)
    expect(ten[4]).toMatch(/^Việc/)
    expect(ten[5]).toBe('BOM')
    expect(ten[6]).toBe('Đặt hàng')
    expect(ten[7]).toBe('P&L')
    expect(panelViec().closest('.face')).toHaveAttribute('data-slot', '4')
  })

  it('nút Việc mang số việc cần xử lý, màu cảnh báo', async () => {
    await moApp()
    expect(within(navViec()).getByText('2')).toHaveClass('dnav__n--warn')
  })

  it('số đó là need (quá hạn + đến hạn), không phải số việc đang mở', async () => {
    srv.setTasks([...nhom('overdue', 3, 10), ...nhom('due', 1, 20), ...nhom('other', 4, 30)])
    await act(async () => { render(<App />) })
    await screen.findByText('overdue số 1')
    expect(within(navViec()).getByText('4')).toBeInTheDocument()
  })

  it('không còn việc cần xử lý thì nút Việc không hiện số (spec: 0 thì không hiện)', async () => {
    srv.setTasks([fx.task({ id: 1, title: 'Chỉ là việc còn lại' })])
    const user = userEvent.setup()
    render(<App />)
    await screen.findByRole('button', { name: /^Clone$/i })
    await user.click(navViec())
    await screen.findByText('Chỉ là việc còn lại')
    expect(navViec().querySelector('b')).toBeNull()
    expect(navViec()).toHaveTextContent(/^Việc$/)
  })

  it('bấm nút Việc xoay sang khung Việc', async () => {
    const user = await moApp()
    await user.click(navViec())
    expect(navViec()).toHaveAttribute('aria-current', 'true')
    expect(thanhNav().getByRole('button', { name: /^Tổng quan/ })).not.toHaveAttribute('aria-current')
  })

  it('todo.db không mở được (overview.todo null): nút Việc không số, ô Tổng quan ẩn, trống vẫn xoay', async () => {
    srv.setOverviewTodo(null)
    srv.fail('todo_list', 'todo.db không mở được')
    const user = userEvent.setup()
    render(<App />)
    await screen.findByRole('button', { name: /^Clone$/i })
    expect(navViec()).toHaveTextContent(/^Việc$/)
    expect(within(panelTong()).queryByRole('button', { name: /lâu không đụng/ })).toBeNull()
    await user.click(navViec())
    expect(navViec()).toHaveAttribute('aria-current', 'true')
    expect(await within(panelViec()).findByText(/todo\.db không mở được/)).toBeInTheDocument()
  })
})

describe('Việc: ô trên Tổng quan', () => {
  it('ghi quá hạn · đến hạn · lâu không đụng theo số việc thật', async () => {
    srv.setTasks([...nhom('overdue', 3, 10), ...nhom('due', 2, 20), ...nhom('stale', 4, 30), ...nhom('soon', 1, 40)])
    await act(async () => { render(<App />) })
    await screen.findByText('overdue số 1')
    expect(oViec()).toHaveTextContent('Việc')
    expect(oViec()).toHaveTextContent('3 quá hạn · 2 đến hạn · 4 lâu không đụng')
    // Số to = quá hạn + đến hạn (= nút Việc ở thanh đáy), không phải số việc đang mở (10).
    expect(within(oViec()).getByText('5')).toHaveClass('btile__n')
  })

  it('bấm ô → xoay sang Việc, đặt "Nhắc: cần xử lý" và chỉ còn việc quá hạn + đến hạn', async () => {
    const user = await moApp()
    await user.click(oViec())
    expect(navViec()).toHaveAttribute('aria-current', 'true')
    await waitFor(() => expect(within(panelViec()).getByLabelText('Lọc nhóm nhắc')).toHaveValue('need'))
    await waitFor(() => expect(srv.last('todo_list')).toMatchObject({ status: 'open', group: 'need' }))
    await waitFor(() => expect(within(panelViec()).queryByText(fx.tasks[3].title)).toBeNull())
    expect(within(panelViec()).getByText(fx.tasks[0].title)).toBeInTheDocument()
    expect(within(panelViec()).getByText(fx.tasks[1].title)).toBeInTheDocument()
  })

  it('chỉ có việc lâu không đụng (không việc cần xử lý) thì đặt "Nhắc: lâu không đụng"', async () => {
    srv.setTasks([...nhom('stale', 2, 10), ...nhom('other', 1, 20)])
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('stale số 1')
    await user.click(oViec())
    await waitFor(() => expect(within(panelViec()).getByLabelText('Lọc nhóm nhắc')).toHaveValue('stale'))
  })

  it('không có việc nào cần nhắc thì mở Việc với bộ lọc mặc định', async () => {
    srv.setTasks(nhom('other', 2, 10))
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('other số 1')
    await user.click(oViec())
    expect(navViec()).toHaveAttribute('aria-current', 'true')
    await waitFor(() => expect(srv.last('todo_list')).toEqual({ status: 'open', order: 'default' }))
    expect(within(panelViec()).getByLabelText('Lọc nhóm nhắc')).toHaveValue('')
  })

  it('bấm lại ô lần nữa vẫn là một lệnh mới: bộ lọc đã đổi tay bị đặt lại', async () => {
    const user = await moApp()
    await user.click(oViec())
    await waitFor(() => expect(within(panelViec()).getByLabelText('Lọc nhóm nhắc')).toHaveValue('need'))
    await user.selectOptions(within(panelViec()).getByLabelText('Lọc nhóm nhắc'), 'soon')
    await user.click(thanhNav().getByRole('button', { name: /^Tổng quan/ }))
    await user.click(oViec())
    await waitFor(() => expect(within(panelViec()).getByLabelText('Lọc nhóm nhắc')).toHaveValue('need'))
  })
})

describe('Việc: làm tươi', () => {
  afterEach(() => { vi.useRealTimers() })

  it('lúc khởi động nạp đúng một lần, kể cả khi mặt Việc chưa mở', async () => {
    await moApp()
    await doiMotNhip()
    expect(srv.names().filter((n) => n === 'todo_list')).toHaveLength(1)
  })

  it('mở khung Việc nạp lại danh sách; sang khung khác thì không', async () => {
    const user = await moApp()
    await user.click(thanhNav().getByRole('button', { name: /^Lịch sử/ }))
    await doiMotNhip()
    expect(srv.names().filter((n) => n === 'todo_list')).toHaveLength(1)
    await user.click(navViec())
    await waitFor(() => expect(srv.names().filter((n) => n === 'todo_list')).toHaveLength(2))
    // Bấm lại nút của khung ĐANG mở là bung/thu, không phải "mở": không nạp thêm.
    await user.click(navViec())
    await doiMotNhip()
    expect(srv.names().filter((n) => n === 'todo_list')).toHaveLength(2)
  })

  it('cửa sổ lấy lại focus: nạp lại, số trên nút Việc và ô Tổng quan theo dữ liệu mới', async () => {
    await moApp()
    expect(oViec()).toHaveTextContent('1 quá hạn · 1 đến hạn · 1 lâu không đụng')
    srv.setTasks([...nhom('overdue', 3, 10), ...nhom('stale', 2, 20)])
    act(() => { window.dispatchEvent(new Event('focus')) })
    await waitFor(() => expect(within(navViec()).getByText('3')).toHaveClass('dnav__n--warn'))
    expect(oViec()).toHaveTextContent('3 quá hạn · 0 đến hạn · 2 lâu không đụng')
  })

  it('mỗi 60 phút nạp lại — không sớm hơn', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    await moApp()
    const dem = () => srv.names().filter((n) => n === 'todo_list').length
    expect(dem()).toBe(1)
    await act(async () => { await vi.advanceTimersByTimeAsync(59 * 60 * 1000) })
    expect(dem()).toBe(1)
    await act(async () => { await vi.advanceTimersByTimeAsync(61 * 1000) })
    await waitFor(() => expect(dem()).toBe(2))
    await act(async () => { await vi.advanceTimersByTimeAsync(60 * 60 * 1000) })
    await waitFor(() => expect(dem()).toBe(3))
  })

  it('qua nửa đêm: lần nạp 60 phút kéo số đếm mới về', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    await moApp()
    srv.setTasks([...nhom('overdue', 2, 10), ...nhom('due', 1, 20)])
    await act(async () => { await vi.advanceTimersByTimeAsync(60 * 60 * 1000) })
    await waitFor(() => expect(within(navViec()).getByText('3')).toBeInTheDocument())
  })

  it('xoá việc quá hạn trong danh sách → số trên nút Việc giảm ngay, không đợi lần làm tươi sau', async () => {
    const user = await moApp()
    await user.click(navViec())
    await user.click(within(the(fx.tasks[0].title)).getByRole('button', { name: 'Xoá việc' }))
    await user.click(within(the(fx.tasks[0].title)).getByRole('button', { name: 'Xoá' }))
    await waitFor(() => expect(within(navViec()).getByText('1')).toBeInTheDocument())
    expect(oViec()).toHaveTextContent('0 quá hạn · 1 đến hạn')
  })

  it('rời khỏi app: mọi bộ nghe focus đã gắn đều được gỡ và đồng hồ 60 phút bị tắt (không để rò)', async () => {
    const them = vi.spyOn(window, 'addEventListener')
    const go = vi.spyOn(window, 'removeEventListener')
    const hen = vi.spyOn(window, 'setInterval')
    const tat = vi.spyOn(window, 'clearInterval')
    const { unmount } = render(<App />)
    await screen.findByText(fx.tasks[0].title)
    const nghe = them.mock.calls.filter((c) => c[0] === 'focus').map((c) => c[1])
    expect(nghe.length).toBeGreaterThanOrEqual(2)   // khung Việc + công tắc Tailscale
    const k = hen.mock.calls.findIndex((c) => c[1] === 60 * 60 * 1000)
    expect(k, 'không thấy setInterval 60 phút').toBeGreaterThanOrEqual(0)
    const id = hen.mock.results[k].value
    unmount()
    for (const f of nghe) expect(go).toHaveBeenCalledWith('focus', f)   // bộ nghe nào gắn thì gỡ đúng bộ đó
    expect(tat).toHaveBeenCalledWith(id)
  })
})

const maSku1: TaskSku = { sku_id: 1, model: 'MV520G1-4T0.75B', present: true, missing: false }
const maSku3: TaskSku = { sku_id: 3, model: 'TGM1NE-160L/3300 160A', present: true, missing: false }

describe('Việc: trong card SKU', () => {
  beforeEach(() => {
    srv.setTasks([
      ...fx.tasks,
      fx.task({ id: 6, title: 'Hỏi hãng về lô MV520', priority: 'high', due_date: '2026-10-12',
                group: 'soon', days: 4, skus: [maSku1, maSku3] }),
      fx.task({ id: 7, title: 'Việc cũ đã xong của MV520', status: 'done', group: 'done', skus: [maSku1] }),
    ])
  })

  async function moCard(user: ReturnType<typeof userEvent.setup>, query = 'MV520G1-4T', model = 'MV520G1-4T0.75B') {
    await user.type(screen.getByLabelText('Tra cứu'), query)
    await user.click(await within(screen.getByRole('heading', { name: /^Kết quả$/ }).closest('.panel') as HTMLElement).findByText(model))
    return screen.findByRole('dialog', { name: `Chi tiết ${model}` })
  }

  it('khối "Việc liên quan": việc chưa xong gắn mã này, gọi todo_for_sku đúng mã', async () => {
    const user = await moApp()
    const card = await moCard(user)
    expect(await within(card).findByText('Việc liên quan')).toBeInTheDocument()
    expect(srv.last('todo_for_sku')).toEqual({ sku_id: 1 })
    expect(within(card).getByRole('button', { name: /Hỏi hãng về lô MV520/ })).toBeInTheDocument()
    expect(within(card).getByText('Còn 4 ngày')).toBeInTheDocument()
    // Việc đã xong không phải việc "liên quan" cần nhìn.
    expect(within(card).queryByText('Việc cũ đã xong của MV520')).toBeNull()
  })

  it('mã không có việc nào: ẩn khối, nhưng nút "Thêm việc cho mã này" vẫn còn', async () => {
    const user = await moApp()
    const card = await moCard(user, 'MV520G1-2S', 'MV520G1-2S0.4B')
    await within(card).findByRole('button', { name: 'Thêm việc cho mã này' })
    await waitFor(() => expect(srv.names()).toContain('todo_for_sku'))
    await doiMotNhip()
    expect(within(card).queryByText('Việc liên quan')).toBeNull()
  })

  it('todo.db không mở được thì card SKU không có khối việc lẫn nút thêm việc', async () => {
    srv.setOverviewTodo(null)
    srv.fail('todo_list', 'todo.db không mở được')
    srv.fail('todo_for_sku', 'todo.db không mở được')
    const user = userEvent.setup()
    render(<App />)
    await screen.findByRole('button', { name: /^Clone$/i })
    const card = await moCard(user)
    await within(card).findByText('Giá List')
    await doiMotNhip()
    expect(within(card).queryByText('Việc liên quan')).toBeNull()
    expect(within(card).queryByRole('button', { name: 'Thêm việc cho mã này' })).toBeNull()
  })

  it('bấm một việc → card nhật ký nổi ĐÈ trên card SKU; Esc đóng card nhật ký trước, card SKU sau', async () => {
    const user = await moApp()
    const card = await moCard(user)
    await user.click(await within(card).findByRole('button', { name: /Hỏi hãng về lô MV520/ }))
    const sheet = await screen.findByRole('dialog', { name: 'Hỏi hãng về lô MV520' })
    expect(sheet.closest('.scrim')).toHaveClass('tsheet__scrim--above')
    expect(screen.getByRole('dialog', { name: 'Chi tiết MV520G1-4T0.75B' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Hỏi hãng về lô MV520' })).toBeNull())
    expect(screen.getByRole('dialog', { name: 'Chi tiết MV520G1-4T0.75B' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('ghi tiến độ trong card nhật ký → khối "Việc liên quan" nạp lại', async () => {
    const user = await moApp()
    const card = await moCard(user)
    await user.click(await within(card).findByRole('button', { name: /Hỏi hãng về lô MV520/ }))
    const sheet = await screen.findByRole('dialog', { name: 'Hỏi hãng về lô MV520' })
    const truoc = srv.names().filter((n) => n === 'todo_for_sku').length
    await user.type(within(sheet).getByLabelText('Ghi tiến độ'), 'Đã gọi hãng{Enter}')
    await waitFor(() => expect(srv.names().filter((n) => n === 'todo_for_sku')).toHaveLength(truoc + 1))
  })

  it('ghi tiến độ trong card nhật ký (mở từ card SKU) → số "cần xử lý" ở thanh đáy cập nhật ngay', async () => {
    const user = await moApp()
    const card = await moCard(user)
    await user.click(await within(card).findByRole('button', { name: /Hỏi hãng về lô MV520/ }))
    const sheet = await screen.findByRole('dialog', { name: 'Hỏi hãng về lô MV520' })
    // Trong lúc đó server có thêm việc quá hạn (vd. vừa qua nửa đêm): số mới phải tới thanh đáy.
    const them = Array.from({ length: 6 }, (_, i) =>
      fx.task({ id: 50 + i, title: `Quá hạn mới ${i}`, group: 'overdue', days: 1 }))
    srv.setTasks([...fx.tasks,
      fx.task({ id: 6, title: 'Hỏi hãng về lô MV520', priority: 'high', due_date: '2026-10-12',
                group: 'soon', days: 4, skus: [maSku1, maSku3] }), ...them])
    const can = [...fx.tasks, ...them].filter((t) => t.status !== 'done'
      && (t.group === 'overdue' || t.group === 'due')).length
    await user.type(within(sheet).getByLabelText('Ghi tiến độ'), 'Đã gọi hãng{Enter}')
    await waitFor(() => expect(srv.names()).toContain('todo_summary'))
    await waitFor(() => expect(within(navViec()).getByText(String(can))).toBeInTheDocument())
  })

  it('chip mã khác trong card nhật ký → card SKU chuyển sang mã đó, card nhật ký đóng', async () => {
    const user = await moApp()
    const card = await moCard(user)
    await user.click(await within(card).findByRole('button', { name: /Hỏi hãng về lô MV520/ }))
    const sheet = await screen.findByRole('dialog', { name: 'Hỏi hãng về lô MV520' })
    await user.click(within(sheet).getByRole('button', { name: /^TGM1NE-160L\/3300 160A$/ }))
    expect(await screen.findByRole('dialog', { name: 'Chi tiết TGM1NE-160L/3300 160A' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog', { name: 'Hỏi hãng về lô MV520' })).toBeNull()
    expect(srv.last('todo_for_sku')).toEqual({ sku_id: 3 })
  })

  it('chip của CHÍNH mã đang mở: card nhật ký đóng, card SKU ở nguyên đó', async () => {
    const user = await moApp()
    const card = await moCard(user)
    await user.click(await within(card).findByRole('button', { name: /Hỏi hãng về lô MV520/ }))
    const sheet = await screen.findByRole('dialog', { name: 'Hỏi hãng về lô MV520' })
    await user.click(within(sheet).getByRole('button', { name: /^MV520G1-4T0.75B$/ }))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Hỏi hãng về lô MV520' })).toBeNull())
    expect(screen.getByRole('dialog', { name: 'Chi tiết MV520G1-4T0.75B' })).toBeInTheDocument()
  })

  it('"Thêm việc cho mã này" → đóng card, xoay sang Việc, card trống gắn sẵn mã, focus ô tên', async () => {
    const user = await moApp()
    const card = await moCard(user)
    await user.click(await within(card).findByRole('button', { name: 'Thêm việc cho mã này' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(navViec()).toHaveAttribute('aria-current', 'true')
    expect(within(blank()).getByRole('button', { name: /Gỡ MV520G1-4T0.75B/ })).toBeInTheDocument()
    await waitFor(() => expect(tenMoi()).toHaveFocus())
    await user.type(tenMoi(), 'Đặt thêm 20 cái{Enter}')
    await waitFor(() => expect(srv.last('todo_save')!.task).toMatchObject({ title: 'Đặt thêm 20 cái', sku_ids: [1] }))
    // Lưu xong thì card trống về RỖNG — mã gắn sẵn chỉ dành cho một lần.
    await waitFor(() => expect(tenMoi()).toHaveValue(''))
    expect(within(blank()).queryByRole('button', { name: /Gỡ MV520G1-4T0.75B/ })).toBeNull()
  })

  it('mở card từ lớp nổi cảnh báo rồi "Thêm việc cho mã này": đóng cả lớp nổi, không bỏ lại tấm nào', async () => {
    const user = await moApp()
    await user.click(within(panelTong()).getByRole('button', { name: /Chưa có Giá List/ }))
    const lop = await screen.findByRole('dialog', { name: 'Thiếu Giá List' })
    await user.click(await within(lop).findByText('SOLARPACK1P7.5KW'))
    const card = await screen.findByRole('dialog', { name: /^Chi tiết/ })
    await user.click(await within(card).findByRole('button', { name: 'Thêm việc cho mã này' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(navViec()).toHaveAttribute('aria-current', 'true')
  })

  it('response cũ của mã trước về muộn (ghi tiến độ rồi bấm chip sang mã khác) không đè khối việc của mã đang mở', async () => {
    srv.setTasks([
      ...fx.tasks,
      fx.task({ id: 6, title: 'Hỏi hãng về lô MV520', due_date: '2026-10-12', group: 'soon', days: 4, skus: [maSku1, maSku3] }),
      fx.task({ id: 8, title: 'Chỉ của MV520G1', skus: [maSku1] }),
    ])
    const user = await moApp()
    const card = await moCard(user)
    await user.click(await within(card).findByRole('button', { name: /Hỏi hãng về lô MV520/ }))
    const sheet = await screen.findByRole('dialog', { name: 'Hỏi hãng về lô MV520' })
    srv.slow('todo_log_add', 300)
    await user.type(within(sheet).getByLabelText('Ghi tiến độ'), 'Đã gọi{Enter}')
    await user.click(within(sheet).getByRole('button', { name: /^TGM1NE-160L\/3300 160A$/ }))
    const card3 = await screen.findByRole('dialog', { name: 'Chi tiết TGM1NE-160L/3300 160A' })
    await within(card3).findByText('Việc liên quan')
    // Dòng nhật ký về sau 300ms → card nhật ký (đã đóng) gọi onChanged của MÃ CŨ.
    await waitFor(() => expect(srv.names()).toContain('todo_log_add'))
    await act(async () => { await new Promise((r) => setTimeout(r, 600)) })
    expect(srv.calls.filter((c) => c.name === 'todo_for_sku').map((c) => c.payload.sku_id).slice(-1)).toEqual([3])
    expect(within(card3).queryByText('Chỉ của MV520G1')).toBeNull()
    expect(within(card3).getByText(/Hỏi hãng về lô MV520/)).toBeInTheDocument()
  })

  it('hai lần nạp chồng nhau: response cũ về sau không đè response mới', async () => {
    const user = await moApp()
    const card = await moCard(user)
    await user.click(await within(card).findByRole('button', { name: /Hỏi hãng về lô MV520/ }))
    const sheet = await screen.findByRole('dialog', { name: 'Hỏi hãng về lô MV520' })
    let n = 0
    srv.slow('todo_for_sku', 400, () => ++n === 1)          // lần nạp đầu sau khi mở card nhật ký chậm
    await user.type(within(sheet).getByLabelText('Ghi tiến độ'), 'Dòng một{Enter}')
    await waitFor(() => expect(n).toBe(1))
    srv.setTasks([
      ...fx.tasks,
      fx.task({ id: 6, title: 'Hỏi hãng về lô MV520', due_date: '2026-10-12', group: 'soon', days: 4, skus: [maSku1, maSku3] }),
      fx.task({ id: 9, title: 'Việc mới nhất B', skus: [maSku1] }),
    ])
    await user.type(within(sheet).getByLabelText('Ghi tiến độ'), 'Dòng hai{Enter}')
    expect(await within(card).findByText('Việc mới nhất B')).toBeInTheDocument()
    await act(async () => { await new Promise((r) => setTimeout(r, 600)) })   // response cũ (không có B) về muộn
    expect(within(card).getByText('Việc mới nhất B')).toBeInTheDocument()
  })

  it('mã đã rời Excel: chip gắn sẵn ghi "đã rời"', async () => {
    srv.setProducts([fx.product({ is_present: 0 }), ...fx.products.slice(1)])
    const user = await moApp()
    const card = await moCard(user)
    await user.click(await within(card).findByRole('button', { name: 'Thêm việc cho mã này' }))
    expect(await within(blank()).findByText(/MV520G1-4T0.75B/)).toHaveTextContent('đã rời')
  })

  it('chip mã trong form sửa (khung Việc) mở card SKU qua App', async () => {
    srv.setTasks([fx.task({ id: 9, title: 'Việc có mã', skus: [maSku1] })])
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Việc có mã')
    await user.click(navViec())
    await user.click(within(the('Việc có mã')).getByRole('button', { name: 'Sửa việc' }))
    await user.click(within(screen.getByRole('form', { name: 'Đang sửa việc' })).getByRole('button', { name: /^MV520G1-4T0.75B$/ }))
    expect(await screen.findByRole('dialog', { name: 'Chi tiết MV520G1-4T0.75B' })).toBeInTheDocument()
  })

  it('bấm chip trong card nhật ký mở từ KHUNG Việc: card SKU nổi lên, Esc đóng card SKU trước', async () => {
    srv.setTasks([fx.task({ id: 9, title: 'Việc có mã', skus: [maSku1] })])
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Việc có mã')
    await user.click(navViec())
    await user.click(screen.getByText('Việc có mã'))
    const sheet = await screen.findByRole('dialog', { name: 'Việc có mã' })
    expect(sheet.closest('.scrim')).not.toHaveClass('tsheet__scrim--above')
    await user.click(within(sheet).getByRole('button', { name: /^MV520G1-4T0.75B$/ }))
    await screen.findByRole('dialog', { name: 'Chi tiết MV520G1-4T0.75B' })
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Chi tiết MV520G1-4T0.75B' })).toBeNull())
    expect(screen.getByRole('dialog', { name: 'Việc có mã' })).toBeInTheDocument()
  })
})

describe('Việc: lệnh mở kèm mã (preset.skus)', () => {
  const dung = (preset?: TodoPreset) =>
    <AppProvider><TodoPanel onOpenSku={() => {}} preset={preset} /></AppProvider>

  it('card trống gắn sẵn mã và focus ô tên; bộ lọc đang đặt KHÔNG bị đụng', async () => {
    const user = userEvent.setup()
    const { rerender } = render(dung())
    await screen.findByText(fx.tasks[0].title)
    await user.selectOptions(screen.getByLabelText('Lọc ưu tiên việc'), 'high')
    await user.type(screen.getByLabelText('Lọc việc'), 'dam')
    rerender(dung({ n: 1, skus: [maSku1] }))
    expect(await within(blank()).findByRole('button', { name: /Gỡ MV520G1-4T0.75B/ })).toBeInTheDocument()
    await waitFor(() => expect(tenMoi()).toHaveFocus())
    expect(screen.getByLabelText('Lọc ưu tiên việc')).toHaveValue('high')
    expect(screen.getByLabelText('Lọc việc')).toHaveValue('dam')
  })

  it('focus ô tên không kéo trống cuộn (preventScroll)', async () => {
    const focus = vi.spyOn(HTMLElement.prototype, 'focus')
    const { rerender } = render(dung())
    await screen.findByText(fx.tasks[0].title)
    focus.mockClear()
    rerender(dung({ n: 1, skus: [maSku1] }))
    await waitFor(() => expect(tenMoi()).toHaveFocus())
    expect(focus).toHaveBeenCalledWith({ preventScroll: true })
  })

  it('lệnh thứ hai (n tăng) thay mã cũ bằng mã mới; lệnh có mã không đặt lại nhóm Nhắc', async () => {
    const { rerender } = render(dung())
    await screen.findByText(fx.tasks[0].title)
    rerender(dung({ n: 1, skus: [maSku1] }))
    await within(blank()).findByRole('button', { name: /Gỡ MV520G1-4T0.75B/ })
    rerender(dung({ n: 2, skus: [maSku3] }))
    expect(await within(blank()).findByRole('button', { name: /Gỡ TGM1NE-160L\/3300 160A/ })).toBeInTheDocument()
    expect(within(blank()).queryByRole('button', { name: /Gỡ MV520G1-4T0.75B/ })).toBeNull()
  })

  it('đưa danh sách về đầu để thấy card trống', async () => {
    const { rerender, container } = render(dung())
    await screen.findByText(fx.tasks[0].title)
    const bd = container.querySelector('.panel__bd') as HTMLElement
    bd.scrollTop = 150
    rerender(dung({ n: 1, skus: [maSku1] }))
    await waitFor(() => expect(bd.scrollTop).toBe(0))
  })

  it('lệnh vừa có mã vừa có nhóm thì áp cả hai', async () => {
    const { rerender } = render(dung())
    await screen.findByText(fx.tasks[0].title)
    rerender(dung({ n: 1, group: 'stale', skus: [maSku1] }))
    expect(await within(blank()).findByRole('button', { name: /Gỡ MV520G1-4T0.75B/ })).toBeInTheDocument()
    await waitFor(() => expect(screen.getByLabelText('Lọc nhóm nhắc')).toHaveValue('stale'))
  })

  it('mount khi đã là mặt trước (active) vẫn chỉ nạp một lần', async () => {
    render(<AppProvider><TodoPanel onOpenSku={() => {}} active /></AppProvider>)
    await screen.findByText(fx.tasks[0].title)
    await doiMotNhip()
    expect(srv.names().filter((n) => n === 'todo_list')).toHaveLength(1)
  })

  it('báo App đã áp lệnh', async () => {
    const done = vi.fn()
    render(<AppProvider><TodoPanel onOpenSku={() => {}} preset={{ n: 3, skus: [maSku1] }} onPresetDone={done} /></AppProvider>)
    await waitFor(() => expect(done).toHaveBeenCalledWith(3))
    expect(done).toHaveBeenCalledTimes(1)
  })
})
