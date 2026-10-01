/** Khung Việc: danh sách, card trống, sửa/xoá trong card, lọc. */
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProvider } from '@/app/store'
import { ToastRegion } from '@/components/Toasts'
import { TodoPanel, type TodoPreset } from '@/features/todo/TodoPanel'
import * as fx from './fixtures'
import { installServer, type FakeServer } from './server'
import { setNarrow } from './narrow'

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
const the = (title: string) => screen.getByText(title).closest('article') as HTMLElement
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
      title: 'Gọi hãng ATS', priority: 'normal', status: 'todo', due_date: null, remind_date: null,
    }) })
    expect(srv.last('todo_save')!.task).not.toHaveProperty('id')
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

  it('bấm nút Lưu cũng lưu, gửi đủ ưu tiên, trạng thái, hạn, nhắc và mô tả', async () => {
    const user = await mo()
    await user.type(tenMoi(), 'Việc đủ trường')
    await user.selectOptions(within(blank()).getByLabelText('Ưu tiên'), 'high')
    await user.selectOptions(within(blank()).getByLabelText('Trạng thái'), 'doing')
    await user.type(within(blank()).getByLabelText('Hạn chót'), '2026-10-20')
    await user.type(within(blank()).getByLabelText('Ngày nhắc lại'), '2026-10-15')
    await user.type(within(blank()).getByLabelText('Mô tả'), 'Ghi chú dài')
    await user.click(luuMoi())
    await waitFor(() => expect(srv.last('todo_save')).toBeDefined())
    expect(srv.last('todo_save')!.task).toEqual({
      title: 'Việc đủ trường', priority: 'high', status: 'doing',
      due_date: '2026-10-20', remind_date: '2026-10-15', description: 'Ghi chú dài',
    })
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
      due_date: '2026-10-11', status: 'todo',
    })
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
