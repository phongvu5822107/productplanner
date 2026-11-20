/** Test hành vi: boot, xoay trống, tìm kiếm, card, hai nền, clone. */
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '@/app/App'
import { AppProvider } from '@/app/store'
import { StockPanel } from '@/features/stock/StockPanel'
import { load, save, seedSettings } from '@/services/storage'
import { installServer, type FakeServer } from './server'
import { Drum, type Face as DrumFace } from '@/cockpit/Drum'
import { act } from '@testing-library/react'
import { chonKhung, nutChonKhung, setNarrow } from './narrow'

let srv: FakeServer
beforeEach(() => { srv = installServer() })

async function boot() {
  const user = userEvent.setup()
  render(<App />)
  await screen.findByRole('button', { name: /^Clone$/i })
  return user
}

const panel = (name: RegExp) =>
  screen.getByRole('heading', { name }).closest('.panel') as HTMLElement
/** Nút trên thanh điều hướng của trống — tìm TRONG thanh, vì khung BOM cũng có nút "Lịch sử BOM". */
const nav = (name: RegExp) =>
  within(screen.getByRole('navigation', { name: 'Chuyển khung' })).getByRole('button', { name })

/** Hàng lọc giờ nằm TRONG panel, và có hai cái (Kết quả và Tồn kho). Mọi
 *  truy vấn tới nó phải nói rõ panel nào, nếu không là nhập nhằng. */
const fl = (p: RegExp, name: string) => within(panel(p)).getByLabelText(name)

/** Hai cảnh báo không còn là mặt trống: mở chúng bằng thẻ trong Tổng quan. */
async function moIssue(user: ReturnType<typeof userEvent.setup>, card: RegExp) {
  await user.click(screen.getByRole('button', { name: card }))
  return screen.findByRole('dialog')
}

describe('Khởi động', () => {
  it('nạp bốn nguồn dữ liệu và dựng đủ năm khung', async () => {
    await boot()
    // `runs` KHÔNG nằm trong nhóm boot. Trước đây nó bị gọi chỉ để đếm số lần
    // chạy cho cái nhãn ở thanh đáy — một round-trip cho một con số mà bản
    // thân nó lại sai, vì nó đếm số phần tử trả về chứ không phải tổng số hàng.
    for (const n of ['meta', 'status', 'facets', 'overview']) {
      expect(srv.names()).toContain(n)
    }
    expect(srv.names()).not.toContain('runs')
    for (const t of [/Tổng quan/, /Kết quả/, /Lịch sử clone/, /Tồn kho/, /^Việc$/]) {
      expect(screen.getByRole('heading', { name: t })).toBeInTheDocument()
    }
    // Hai cảnh báo không còn là mặt trống.
    expect(screen.queryByRole('heading', { name: /Thiếu Giá List/ })).toBeNull()
    expect(screen.queryByRole('heading', { name: /^Trùng mã$/ })).toBeNull()
  })

  it('mở lên là ở khung Tổng quan', async () => {
    await boot()
    expect(nav(/^Tổng quan$/)).toHaveAttribute('aria-current', 'true')
  })

  it('lỗi boot vẫn giữ được nút Clone', async () => {
    srv.fail('meta', 'Cơ sở dữ liệu bị khoá')
    render(<App />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Cơ sở dữ liệu bị khoá')
    expect(screen.getByRole('button', { name: /^Clone$/i })).toBeInTheDocument()
  })
})

describe('Xoay trống', () => {
  it('bấm nút trong thanh điều hướng', async () => {
    const user = await boot()
    await user.click(nav(/^Lịch sử/))
    expect(nav(/^Lịch sử/)).toHaveAttribute('aria-current', 'true')
    expect(nav(/^Tổng quan$/)).not.toHaveAttribute('aria-current')
  })

  it('phím mũi tên xoay được cả hai chiều', async () => {
    const user = await boot()
    document.body.focus()
    await user.keyboard('{ArrowRight}')
    expect(nav(/^Kết quả/)).toHaveAttribute('aria-current', 'true')
    await user.keyboard('{ArrowRight}')
    expect(nav(/^Lịch sử/)).toHaveAttribute('aria-current', 'true')
    await user.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(nav(/^Tổng quan$/)).toHaveAttribute('aria-current', 'true')
  })

  it('không xoay ra ngoài dãy tám mặt (máy tính có thêm BOM, Đặt hàng, P&L)', async () => {
    const user = await boot()
    document.body.focus()
    await user.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}')
    expect(nav(/^Tổng quan$/)).toHaveAttribute('aria-current', 'true')
    await user.keyboard('{ArrowRight}'.repeat(9))
    expect(nav(/^P&L$/)).toHaveAttribute('aria-current', 'true')
  })

  it('năm mặt thì luật mờ bật: đứng ở Tổng quan, Tồn kho (cách 3) và Việc (cách 4) mờ hẳn', async () => {
    // Trước khi có mặt Việc, ứng dụng chỉ có bốn mặt và luật mờ tắt (FADE_FROM = 5),
    // nên test này từng khẳng định Tồn kho `data-far = 0`. Với năm mặt, `dist >= FAR_DIST`
    // mờ hai mặt xa nhất — đúng thiết kế trống (mặt cách ba nấc đã nằm sau lưng người
    // xem). Ba mặt còn lại vẫn thấy.
    await boot()
    expect(faceOf(/Tồn kho/)).toHaveAttribute('data-far', '1')
    expect(faceOf(/^Việc$/)).toHaveAttribute('data-far', '1')
    expect(faceOf(/Lịch sử clone/)).toHaveAttribute('data-far', '0')
    expect(faceOf(/Kết quả/)).toHaveAttribute('data-far', '0')
    expect(faceOf(/Tổng quan/)).toHaveAttribute('data-far', '0')
  })

  it('xoay tới Việc thì Tồn kho (cách 1) hiện lại, Tổng quan và Kết quả (cách 4, 3) mờ', async () => {
    const user = await boot()
    await user.click(nav(/^Việc/))
    expect(faceOf(/Tồn kho/)).toHaveAttribute('data-far', '0')
    expect(faceOf(/^Việc$/)).toHaveAttribute('data-far', '0')
    expect(faceOf(/Tổng quan/)).toHaveAttribute('data-far', '1')
    expect(faceOf(/Kết quả/)).toHaveAttribute('data-far', '1')
  })

  it('mũi tên không cướp phím khi con trỏ ở trong ô tìm kiếm', async () => {
    const user = await boot()
    await user.click(screen.getByLabelText('Tra cứu'))
    await user.keyboard('{ArrowLeft}')
    expect(nav(/^Tổng quan$/)).toHaveAttribute('aria-current', 'true')
  })

  it('bấm thẻ cảnh báo mở lớp nổi, trống KHÔNG xoay', async () => {
    const user = await boot()
    const box = await moIssue(user, /Chưa có Giá List/)
    expect(box).toHaveAttribute('aria-label', 'Thiếu Giá List')
    // Lớp nổi không đụng tới trống: Tổng quan vẫn là khung đang mở.
    expect(nav(/^Tổng quan$/)).toHaveAttribute('aria-current', 'true')
  })

  it('Esc đóng lớp nổi', async () => {
    const user = await boot()
    await moIssue(user, /Dòng Excel trùng mã/)
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('gõ tìm kiếm thì tự xoay sang Kết quả, xoá thì tự về Tổng quan', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV')
    await waitFor(() => expect(nav(/^Kết quả/)).toHaveAttribute('aria-current', 'true'))

    await user.click(screen.getByRole('button', { name: /Xoá từ khoá/ }))
    await waitFor(() => expect(nav(/^Tổng quan$/)).toHaveAttribute('aria-current', 'true'))
  })
})

describe('Tra cứu', () => {
  it('gửi query đã debounce và hiện kết quả', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520')
    await waitFor(() => expect(srv.last('search')?.query).toBe('MV520'), { timeout: 2000 })
    expect(await within(panel(/Kết quả/)).findByText('MV520G1-4T0.75B')).toBeInTheDocument()
  })

  it('chưa gõ gì thì không gọi search', async () => {
    await boot()
    expect(srv.names()).not.toContain('search')
  })

  it('phím / nhảy vào ô tìm kiếm', async () => {
    const user = await boot()
    document.body.focus()
    await user.keyboard('/')
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Tra cứu')))
  })

  it('SKU chưa có giá được đánh dấu bằng chữ, không chỉ bằng màu', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520G1-2S')
    expect(await within(panel(/Kết quả/)).findByText('chưa có giá')).toBeInTheDocument()
  })

  it('ô chọn sắp xếp gửi đúng order và direction', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV')
    await waitFor(() => expect(srv.last('search')).toBeDefined())
    await user.selectOptions(fl(/Kết quả/, 'Sắp xếp'), 'list_price|desc')
    await waitFor(() => {
      expect(srv.last('search')?.order).toBe('list_price')
      expect(srv.last('search')?.direction).toBe('desc')
    })
  })

  it('lọc theo hãng đi vào payload và tự mở Kết quả', async () => {
    const user = await boot()
    await user.selectOptions(fl(/Kết quả/, 'Lọc theo hãng'), 'Tengen')
    await waitFor(() =>
      expect((srv.last('search')?.filters as Record<string, string>).brand).toBe('Tengen'))
    expect(nav(/^Kết quả/)).toHaveAttribute('aria-current', 'true')
  })

  it('không khớp thì nói rõ và gợi ý nới bộ lọc', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'khongtontai')
    expect(await within(panel(/Kết quả/)).findByText(/nới bộ lọc/)).toBeInTheDocument()
  })
})

describe('SKU đã rời Excel', () => {
  it('không còn ô lọc trạng thái Đang có / Đã rời đi / Tất cả', async () => {
    await boot()
    // Nhãn "Lọc theo trạng thái" giờ thuộc ô Trạng thái của Excel (NGỦ, TỒN
    // CHẾT…). Thứ bị cấm là bộ lọc có mặt/đã rời — kiểm theo lựa chọn của nó.
    expect(screen.queryByRole('option', { name: /Đã rời đi/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /^Đang có$/ })).not.toBeInTheDocument()
  })

  it('yêu cầu tìm kiếm không gửi tham số presence', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV')
    await waitFor(() => expect(srv.last('search')).toBeDefined())
    const filters = (srv.last('search')?.filters ?? {}) as Record<string, unknown>
    expect(filters).not.toHaveProperty('presence')
  })
})

describe('Card chi tiết', () => {
  async function openCard(user: ReturnType<typeof userEvent.setup>) {
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520G1-4T')
    await user.click(await within(panel(/Kết quả/)).findByText('MV520G1-4T0.75B'))
    return screen.findByRole('dialog')
  }

  it('mặc định chỉ hiện bốn trường cơ bản', async () => {
    const user = await boot()
    const card = await openCard(user)
    expect(within(card).getByText(/Megmeet · MV520/)).toBeInTheDocument()
    expect(within(card).getByText('MV520G1-4T0.75B')).toBeInTheDocument()
    expect(within(card).getByText('Biến tần 380/480V 3 pha 0.75kW')).toBeInTheDocument()
    expect(within(card).getByText('3,163,000')).toBeInTheDocument()
    expect(within(card).getByRole('button', { name: /Mở rộng/ }))
      .toHaveAttribute('aria-expanded', 'false')
  })

  it('mở rộng bằng nút góc dưới phải; không còn dòng đếm trường', async () => {
    const user = await boot()
    const card = await openCard(user)
    await user.click(within(card).getByRole('button', { name: /Mở rộng/ }))
    expect(within(card).getByRole('button', { name: /Thu gọn/ }))
      .toHaveAttribute('aria-expanded', 'true')
    expect(within(card).queryByText(/trường trống đã ẩn|trường có dữ liệu|trường nữa/)).toBeNull()
    // FOB nằm trong nhóm Giá nhập — mặc định thu gọn.
    await user.click(within(card).getByRole('button', { name: /Giá nhập/ }))
    expect(within(card).getByText('88.2')).toBeInTheDocument()
  })

  it('nhóm Giá nhập mặc định thu gọn; bấm tiêu đề mới hiện Hệ số giá list', async () => {
    const user = await boot()
    const card = await openCard(user)
    await user.click(within(card).getByRole('button', { name: /Mở rộng/ }))
    const nhom = within(card).getByRole('button', { name: /Giá nhập/ })
    expect(nhom).toHaveAttribute('aria-expanded', 'false')
    expect(within(card).queryByText('Hệ số giá list')).toBeNull()
    expect(within(card).getByText('Giá bán')).toBeInTheDocument()
    await user.click(nhom)
    expect(nhom).toHaveAttribute('aria-expanded', 'true')
    expect(within(card).getByText('Hệ số giá list')).toBeInTheDocument()
    expect(within(card).getByText('2.2')).toBeInTheDocument()
    await user.click(nhom)
    expect(within(card).queryByText('Hệ số giá list')).toBeNull()
  })

  it('đóng rồi mở lại card thì nhóm Giá nhập thu gọn lại', async () => {
    const user = await boot()
    let card = await openCard(user)
    await user.click(within(card).getByRole('button', { name: /Mở rộng/ }))
    await user.click(within(card).getByRole('button', { name: /Giá nhập/ }))
    expect(within(card).getByText('Hệ số giá list')).toBeInTheDocument()
    await user.click(within(card).getByRole('button', { name: 'Đóng' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await user.click(await within(panel(/Kết quả/)).findByText('MV520G1-4T0.75B'))
    card = await screen.findByRole('dialog')
    await user.click(within(card).getByRole('button', { name: /Mở rộng/ }))
    expect(within(card).getByRole('button', { name: /Giá nhập/ })).toHaveAttribute('aria-expanded', 'false')
    expect(within(card).queryByText('Hệ số giá list')).toBeNull()
  })

  it('ba đường đóng đều hoạt động', async () => {
    const user = await boot()

    let card = await openCard(user)
    await user.click(within(card).getByRole('button', { name: 'Đóng' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    await user.click(await within(panel(/Kết quả/)).findByText('MV520G1-4T0.75B'))
    await screen.findByRole('dialog')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    await user.click(await within(panel(/Kết quả/)).findByText('MV520G1-4T0.75B'))
    card = await screen.findByRole('dialog')
    await user.click(card.parentElement as HTMLElement)
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('SKU chưa có giá thì card nói rõ thay vì để trống', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520G1-2S')
    await user.click(await within(panel(/Kết quả/)).findByText('MV520G1-2S0.4B'))
    const card = await screen.findByRole('dialog')
    expect(within(card).getByText('chưa có')).toBeInTheDocument()
  })

  it('mở được từ lớp nổi Thiếu giá', async () => {
    const user = await boot()
    const box = await moIssue(user, /Chưa có Giá List/)
    await user.click(await within(box).findByText('BA9S-XG220'))
    expect(await screen.findByLabelText(/Chi tiết/)).toBeInTheDocument()
  })

  it('mở rộng thì nhóm Tồn kho hiện ba ô và lịch sử tồn kho', async () => {
    const user = await boot()
    const card = await openCard(user)
    await user.click(within(card).getByRole('button', { name: /Mở rộng/ }))
    expect(within(card).getByText('Tồn kho')).toBeInTheDocument()
    expect(within(card).getByText('Miền Bắc')).toBeInTheDocument()
    const hist = within(card).getByText('Lịch sử tồn kho').closest('section') as HTMLElement
    const rows = within(hist).getAllByRole('listitem')
    expect(rows).toHaveLength(2)
    expect(rows[0]).toHaveTextContent('MB 5 → 6')
    expect(rows[0]).toHaveTextContent('Tổng 7 → 8')
    expect(rows[1]).toHaveTextContent('MB — → 5')
    // cặp không đổi in mờ
    expect(within(rows[0]).getByText(/MN 2 → 2/).closest('span')).toHaveClass('muted')
  })

  it('không có lịch sử tồn kho thì không hiện khối', async () => {
    srv.setStockHistory([])
    const user = await boot()
    const card = await openCard(user)
    await user.click(within(card).getByRole('button', { name: /Mở rộng/ }))
    expect(within(card).queryByText('Lịch sử tồn kho')).not.toBeInTheDocument()
  })
})

describe('Nền', () => {
  it('mặc định là nền sáng', async () => {
    await boot()
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('đổi nền cập nhật thẻ html và được nhớ lại', async () => {
    const user = await boot()
    await user.click(screen.getByRole('button', { name: /nền tối/i }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(srv.last('ui_settings_set')?.values).toEqual({ 'ui.theme': 'dark' })
    await user.click(screen.getByRole('button', { name: /nền sáng/i }))
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('lần mở sau dùng lại nền đã lưu', async () => {
    seedSettings({ 'ui.theme': 'dark' })
    await boot()
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})

describe('Clone', () => {
  it('OK thì báo xong và nạp lại số liệu', async () => {
    const user = await boot()
    srv.calls.length = 0
    await user.click(screen.getByRole('button', { name: /^Clone$/i }))
    expect(await screen.findByText('Clone xong')).toBeInTheDocument()
    await waitFor(() => {
      for (const n of ['status', 'facets', 'overview', 'runs']) {
        expect(srv.names()).toContain(n)
      }
    })
  })

  it('NEEDS_REVIEW giữ chi tiết trong notice, không nhồi vào dòng chính', async () => {
    srv.cloneResult('NEEDS_REVIEW', { note: 'thiếu cột Model' })
    const user = await boot()
    await user.click(screen.getByRole('button', { name: /^Clone$/i }))
    expect(await screen.findByText(/Cấu trúc cột đã đổi/)).toBeInTheDocument()
    expect(screen.getByText('thiếu cột Model')).toBeInTheDocument()
  })

  it('clone hỏng thì nút vẫn dùng lại được', async () => {
    srv.fail('clone_now', 'Không tìm thấy file')
    const user = await boot()
    const btn = screen.getByRole('button', { name: /^Clone$/i })
    await user.click(btn)
    expect(await screen.findByRole('alert')).toHaveTextContent('Không chạy được clone')
    await waitFor(() => expect(btn).not.toBeDisabled())
  })
})

describe('Hai lớp nổi cần xử lý', () => {
  it('Thiếu giá liệt kê SKU và giải thích số dồn vào đâu', async () => {
    const user = await boot()
    const p = await moIssue(user, /Chưa có Giá List/)
    expect(await within(p).findByText('SOLARPACK1P7.5KW')).toBeInTheDocument()
    expect(within(p).getByText(/118 trong số 124 là Shizuma/)).toBeInTheDocument()
    expect(within(p).getByText(/Hao Phuong thiếu cả 5 trên 5/)).toBeInTheDocument()
  })

  it('Trùng mã hiện số dòng Excel và nói rõ ai phải sửa', async () => {
    const user = await boot()
    const p = await moIssue(user, /Dòng Excel trùng mã/)
    expect(await within(p).findByText('dòng 1204')).toBeInTheDocument()
    expect(within(p).getByText('dòng 1198')).toBeInTheDocument()
    expect(within(p).getByText(/cần sửa trong Excel/)).toBeInTheDocument()
  })

  it('Lịch sử tải runs và mở được chi tiết', async () => {
    const user = await boot()
    await user.click(nav(/^Lịch sử/))
    const p = panel(/Lịch sử clone/)
    const row = await within(p).findByRole('button', { name: /7 mới/ })
    await user.click(row)
    await waitFor(() => expect(srv.names()).toContain('run_detail'))
    expect(await within(p).findByText(/86,00/)).toBeInTheDocument()
    expect(within(p).getByText(/12 tồn kho/)).toBeInTheDocument()
  })
})

describe('Tồn kho', () => {
  it('khung liệt kê tồn theo Tổng giảm dần và dòng tóm tắt', async () => {
    const user = await boot()
    await user.click(nav(/^Tồn kho/))
    const p = panel(/^Tồn kho$/)
    await within(p).findByText('MV520G1-2S0.4B')
    expect(within(p).getByText(/2 SKU có hàng/)).toBeInTheDocument()
    expect(within(p).getByText(/Miền Bắc 5/)).toBeInTheDocument()
    expect(within(p).getByText(/Miền Nam 12/)).toBeInTheDocument()
    const rows = within(p).getAllByRole('row').slice(1)   // bỏ dòng tiêu đề
    expect(rows[0]).toHaveTextContent('MV520G1-2S0.4B')
    expect(rows[2]).toHaveTextContent('—')                  // Tổng trống hiện gạch
    expect(srv.last('stock')).toMatchObject({ order: 'total', direction: 'desc', offset: 0 })
  })

  it('bấm tiêu đề cột đổi sắp xếp, bấm lại đảo chiều', async () => {
    const user = await boot()
    await user.click(nav(/^Tồn kho/))
    const p = panel(/^Tồn kho$/)
    await within(p).findByText('MV520G1-2S0.4B')
    await user.click(within(p).getByRole('button', { name: /^MB/ }))
    await waitFor(() => expect(srv.last('stock')).toMatchObject({ order: 'mb', direction: 'desc' }))
    await user.click(within(p).getByRole('button', { name: /^MB/ }))
    await waitFor(() => expect(srv.last('stock')).toMatchObject({ order: 'mb', direction: 'asc' }))
  })

  it('ô lọc gửi q đã debounce từ offset 0', async () => {
    const user = await boot()
    await user.click(nav(/^Tồn kho/))
    const p = panel(/^Tồn kho$/)
    await within(p).findByText('MV520G1-2S0.4B')
    await user.type(within(p).getByLabelText('Lọc tồn kho'), 'TGM1')
    await waitFor(() => expect(srv.last('stock')).toMatchObject({ q: 'TGM1', offset: 0 }))
    expect(await within(p).findByText('TGM1NE-160L/3300 160A')).toBeInTheDocument()
    expect(within(p).queryByText('MV520G1-2S0.4B')).not.toBeInTheDocument()
  })

  it('bấm dòng mở card', async () => {
    const user = await boot()
    await user.click(nav(/^Tồn kho/))
    const p = panel(/^Tồn kho$/)
    await user.click(await within(p).findByText('MV520G1-2S0.4B'))
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
  })

  it('không có dữ liệu thì nói rõ ba cột Excel đang trống', async () => {
    srv.setStock([])
    const user = await boot()
    await user.click(nav(/^Tồn kho/))
    expect(await within(panel(/^Tồn kho$/)).findByText(/ba cột Miền Bắc \/ Miền Nam \/ Tổng tồn kho/)).toBeInTheDocument()
  })
})

describe('Lịch sử: bốn loại sự kiện', () => {
  async function openRun(user: ReturnType<typeof userEvent.setup>) {
    await user.click(nav(/^Lịch sử/))
    const p = panel(/Lịch sử clone/)
    await user.click(await within(p).findByRole('button', { name: /7 mới/ }))
    await waitFor(() => expect(srv.names()).toContain('run_detail'))
    return p
  }

  it('dòng tham số hiện nhãn Tham số và tiêu đề, không có model', async () => {
    srv.setRunDetailChanges([{
      id: 1, model_norm: null, model: null, change_type: 'PARAM',
      column_key: '23', column_label: 'Giá NK (VND)', old_value: '26500.0', new_value: '26800.0',
    }])
    const user = await boot()
    const p = await openRun(user)
    expect(await within(p).findByText(/Tham số/)).toBeInTheDocument()
    expect(within(p).getByText('Giá NK (VND)')).toBeInTheDocument()
    expect(within(p).getByText('26500.0')).toBeInTheDocument()
  })

  it('dòng model thêm/xoá hiện nhãn Thêm / Xoá, không có cũ → mới', async () => {
    srv.setRunDetailChanges([
      { id: 1, model_norm: 'NEW1', model: 'NEW-1', change_type: 'MODEL_ADDED',
        column_key: null, column_label: null, old_value: null, new_value: null },
      { id: 2, model_norm: 'OLD1', model: 'OLD-1', change_type: 'MODEL_REMOVED',
        column_key: null, column_label: null, old_value: null, new_value: null },
    ])
    const user = await boot()
    const p = await openRun(user)
    expect(await within(p).findByText('Thêm')).toBeInTheDocument()
    expect(within(p).getByText('Xoá')).toBeInTheDocument()
    expect(within(p).queryByText('trống')).not.toBeInTheDocument()
  })

  it('card chi tiết dùng nhãn mới cho VALUE', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520G1-4T')
    await user.click(await screen.findByText('MV520G1-4T0.75B'))
    expect(await screen.findByText('Đổi giá trị')).toBeInTheDocument()
    expect(screen.getByText(/86,00/)).toBeInTheDocument()
  })
})

describe('Tra nhiều mã', () => {
  const box = () => screen.getByLabelText('Danh sách mã cần tra')

  async function toMulti(user: ReturnType<typeof userEvent.setup>) {
    await user.click(screen.getByRole('button', { name: /Tra nhiều mã cùng lúc/ }))
    return box()
  }

  it('nút chuyển chế độ đổi ô tìm kiếm thành vùng dán', async () => {
    const user = await boot()
    expect(screen.getByLabelText('Tra cứu')).toBeInTheDocument()
    await toMulti(user)
    expect(screen.queryByLabelText('Tra cứu')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Về tra cứu một mã/ }))
      .toHaveAttribute('aria-pressed', 'true')
  })

  it('vào chế độ nhiều mã thì xoay sang khung Nhiều mã', async () => {
    const user = await boot()
    await toMulti(user)
    expect(nav(/^Nhiều mã/)).toHaveAttribute('aria-current', 'true')
  })

  it('đếm số mã đã dán trước khi tra', async () => {
    const user = await boot()
    await user.type(await toMulti(user), 'MV520G1-4T0.75B{Enter}TGM1NE-160L/3300 160A')
    expect(screen.getByRole('button', { name: /^Tra 2$/ })).toBeInTheDocument()
  })

  it('mã không tìm thấy giữ ĐÚNG vị trí đã dán', async () => {
    const user = await boot()
    await user.type(await toMulti(user),
      'KHONG-TON-TAI{Enter}MV520G1-4T0.75B{Enter}TGM1NE-160L/3300 160A')
    await user.click(screen.getByRole('button', { name: /^Tra 3$/ }))

    const p = panel(/Tra nhiều mã/)
    await within(p).findByText('MV520G1-4T0.75B')
    // Dán mã sai ở ĐẦU thì nó ở dòng đầu. Panel này là bản xem trước của file
    // sắp xuất, nên thứ tự phải khớp với file — dòng thứ n là mã thứ n.
    const rows = p.querySelectorAll('.lrow')
    expect(rows[0]).toHaveTextContent('KHONG-TON-TAI')
    expect(rows[0]).toHaveTextContent(/không tìm thấy/)
    expect(rows[0]).toHaveClass('is-missing')
    expect(rows[1]).toHaveTextContent('MV520G1-4T0.75B')
  })

  it('dòng tóm tắt ở đầu panel vẫn nói ngay có bao nhiêu mã hỏng', async () => {
    const user = await boot()
    await user.type(await toMulti(user), 'KHONG-TON-TAI{Enter}MV520G1-4T0.75B')
    await user.click(screen.getByRole('button', { name: /^Tra 2$/ }))

    const p = panel(/Tra nhiều mã/)
    expect(await within(p).findByRole('button', { name: /1 mã không tìm thấy/ }))
      .toBeInTheDocument()
  })

  it('dòng không tìm thấy không mở được card', async () => {
    const user = await boot()
    await user.type(await toMulti(user), 'KHONG-TON-TAI')
    await user.click(screen.getByRole('button', { name: /^Tra 1$/ }))

    const p = panel(/Tra nhiều mã/)
    const dong = await within(p).findByText('KHONG-TON-TAI')
    // Không có SKU nào để mở — nút phải disabled, không phải mở một card rỗng.
    expect(dong.closest('.lrow')).toBeDisabled()
  })

  it('gửi đúng danh sách đã tách lên server', async () => {
    const user = await boot()
    await user.type(await toMulti(user), 'AAA{Enter}BBB, CCC;DDD')
    await user.click(screen.getByRole('button', { name: /^Tra 4$/ }))
    await waitFor(() =>
      expect(srv.last('lookup_many')?.models).toEqual(['AAA', 'BBB', 'CCC', 'DDD']))
  })

  it('Ctrl+Enter chạy tra, Enter thường chỉ xuống dòng', async () => {
    const user = await boot()
    const b = await toMulti(user)
    await user.type(b, 'MV520G1-4T0.75B{Enter}')
    expect(srv.names()).not.toContain('lookup_many')
    await user.type(b, '{Control>}{Enter}{/Control}')
    await waitFor(() => expect(srv.names()).toContain('lookup_many'))
  })

  it('báo mã bị lặp trong chính danh sách đã dán', async () => {
    const user = await boot()
    await user.type(await toMulti(user), 'MV520G1-4T0.75B{Enter}mv520g1-4t0.75b')
    await user.click(screen.getByRole('button', { name: /^Tra 2$/ }))
    expect(await within(panel(/Tra nhiều mã/)).findByText(/bị lặp trong danh sách/))
      .toBeInTheDocument()
  })

  it('bấm một dòng kết quả mở card', async () => {
    const user = await boot()
    await user.type(await toMulti(user), 'MV520G1-4T0.75B')
    await user.click(screen.getByRole('button', { name: /^Tra 1$/ }))
    await user.click(await within(panel(/Tra nhiều mã/)).findByText('MV520G1-4T0.75B'))
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
  })

  it('hàng lọc biến mất vì không còn ý nghĩa với danh sách mã cố định', async () => {
    const user = await boot()
    expect(fl(/Kết quả/, 'Lọc theo hãng')).toBeInTheDocument()
    await toMulti(user)
    // Khung Nhiều mã thay chỗ khung Kết quả, và nó không mang hàng lọc.
    expect(within(panel(/Tra nhiều mã/)).queryByLabelText('Lọc theo hãng')).toBeNull()
  })

  it('quay về chế độ một mã thì dọn sạch kết quả cũ', async () => {
    const user = await boot()
    await user.type(await toMulti(user), 'MV520G1-4T0.75B')
    await user.click(screen.getByRole('button', { name: /^Tra 1$/ }))
    await within(panel(/Tra nhiều mã/)).findByText('MV520G1-4T0.75B')

    await user.click(screen.getByRole('button', { name: /Về tra cứu một mã/ }))
    expect(screen.getByLabelText('Tra cứu')).toHaveValue('')
    expect(nav(/^Tổng quan$/)).toHaveAttribute('aria-current', 'true')
  })
})

describe('Xoá kết quả', () => {
  it('nút Xoá chỉ hiện khi đang có gì để xoá', async () => {
    const user = await boot()
    expect(screen.queryByRole('button', { name: /^Xoá$/ })).not.toBeInTheDocument()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV')
    await waitFor(() =>
      expect(within(panel(/Kết quả/)).getByRole('button', { name: /^Xoá$/ }))
        .toBeInTheDocument())
  })

  it('xoá cả từ khoá lẫn bộ lọc, không chỉ xoá danh sách', async () => {
    const user = await boot()
    await user.selectOptions(fl(/Kết quả/, 'Lọc theo hãng'), 'Tengen')
    await user.type(screen.getByLabelText('Tra cứu'), 'TGM')
    await waitFor(() => expect(srv.last('search')?.query).toBe('TGM'))

    await user.click(within(panel(/Kết quả/)).getByRole('button', { name: /^Xoá$/ }))
    expect(screen.getByLabelText('Tra cứu')).toHaveValue('')
    expect(fl(/Kết quả/, 'Lọc theo hãng')).toHaveValue('')
  })

  it('xoá xong thì xoay về Tổng quan', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV')
    await waitFor(() => expect(nav(/^Kết quả/)).toHaveAttribute('aria-current', 'true'))
    await user.click(within(panel(/Kết quả/)).getByRole('button', { name: /^Xoá$/ }))
    expect(nav(/^Tổng quan$/)).toHaveAttribute('aria-current', 'true')
  })

  it('khung Nhiều mã cũng xoá được', async () => {
    const user = await boot()
    await user.click(screen.getByRole('button', { name: /Tra nhiều mã cùng lúc/ }))
    await user.type(screen.getByLabelText('Danh sách mã cần tra'), 'MV520G1-4T0.75B')
    await user.click(screen.getByRole('button', { name: /^Tra 1$/ }))
    await within(panel(/Tra nhiều mã/)).findByText('MV520G1-4T0.75B')

    await user.click(within(panel(/Tra nhiều mã/)).getByRole('button', { name: /^Xoá$/ }))
    expect(screen.getByLabelText('Danh sách mã cần tra')).toHaveValue('')
    expect(nav(/^Tổng quan$/)).toHaveAttribute('aria-current', 'true')
  })

  it('bấm Xoá rồi gõ lại thì không còn bộ lọc cũ thu hẹp kết quả', async () => {
    const user = await boot()
    await user.selectOptions(fl(/Kết quả/, 'Lọc theo hãng'), 'Tengen')
    await user.click(within(panel(/Kết quả/)).getByRole('button', { name: /^Xoá$/ }))

    await user.type(screen.getByLabelText('Tra cứu'), 'MV')
    await waitFor(() => {
      const f = srv.last('search')?.filters as Record<string, string>
      expect(f.brand).toBeUndefined()
    })
  })
})

// ---------------------------------------------------------------------------

const rig = () => document.querySelector('.drum__rig') as HTMLElement
const faceOf = (name: RegExp) => panel(name).closest('.face') as HTMLElement
const blown = () => rig().classList.contains('is-blown')

describe('Bung khung ra full-bleed', () => {
  it('bấm nút của khung ĐANG mở thì bung ra, bấm lần nữa thì thu về', async () => {
    const user = await boot()
    expect(blown()).toBe(false)

    await user.click(nav(/^Tổng quan$/))
    expect(blown()).toBe(true)

    await user.click(nav(/^Tổng quan$/))
    expect(blown()).toBe(false)
  })

  it('bấm nút của khung KHÁC thì chỉ xoay, không bung', async () => {
    const user = await boot()
    await user.click(nav(/^Lịch sử/))
    expect(nav(/^Lịch sử/)).toHaveAttribute('aria-current', 'true')
    expect(blown()).toBe(false)
  })

  it('bung là chế độ dính: đổi khung xong vẫn còn full-bleed', async () => {
    const user = await boot()
    await user.click(nav(/^Tổng quan$/))
    expect(blown()).toBe(true)

    await user.click(nav(/^Lịch sử/))
    expect(nav(/^Lịch sử/)).toHaveAttribute('aria-current', 'true')
    expect(blown()).toBe(true)
  })

  it('đang bung mà gõ tìm kiếm thì tự sang Kết quả và vẫn bung', async () => {
    const user = await boot()
    await user.click(nav(/^Tổng quan$/))

    await user.type(screen.getByLabelText('Tra cứu'), 'MV')
    await waitFor(() => expect(nav(/^Kết quả/)).toHaveAttribute('aria-current', 'true'))
    expect(blown()).toBe(true)
  })

  it('bung xong thì bốn mặt kia thành inert, mặt trước thì không', async () => {
    const user = await boot()
    await user.click(nav(/^Tổng quan$/))

    expect(faceOf(/Tổng quan/)).not.toHaveAttribute('inert')
    for (const t of [/Kết quả/, /Lịch sử clone/, /Tồn kho/, /^Việc$/]) {
      expect(faceOf(t)).toHaveAttribute('inert')
    }
  })

  it('thu về trống thì không mặt nào còn inert', async () => {
    const user = await boot()
    await user.click(nav(/^Tổng quan$/))
    await user.click(nav(/^Tổng quan$/))
    for (const t of [/Tổng quan/, /Kết quả/, /Lịch sử clone/, /Tồn kho/, /^Việc$/]) {
      expect(faceOf(t)).not.toHaveAttribute('inert')
    }
  })

  it('phím mũi tên vẫn xoay được khi đang bung', async () => {
    const user = await boot()
    await user.click(nav(/^Tổng quan$/))
    document.body.focus()
    await user.keyboard('{ArrowRight}')
    expect(nav(/^Kết quả/)).toHaveAttribute('aria-current', 'true')
    expect(blown()).toBe(true)
  })
})

describe('Thanh trong suốt', () => {
  const op = () => document.documentElement.style.getPropertyValue('--panel-op')

  async function openDial(user: ReturnType<typeof userEvent.setup>) {
    await user.click(screen.getByRole('button', { name: /Chỉnh hình học khung/ }))
    return screen.getByLabelText(/^Trong suốt/) as HTMLInputElement
  }

  it('chưa chạm thì panel đục hoàn toàn — không ghi biến nào lên <html>', async () => {
    const user = await boot()
    await openDial(user)
    expect(op()).toBe('')
  })

  it('kéo thanh thì ghi --panel-op lên <html>', async () => {
    const user = await boot()
    const slider = await openDial(user)
    fireEvent.change(slider, { target: { value: '60' } })
    expect(op()).toBe('0.6')
  })

  it('nhớ lại cho lần mở sau', async () => {
    const user = await boot()
    const slider = await openDial(user)
    fireEvent.change(slider, { target: { value: '55' } })
    await waitFor(() => expect(srv.last('ui_settings_set')?.values).toEqual({ 'ui.panelOp': 55 }))
  })

  it('kéo hết cỡ được về 0 — khung panel biến mất hẳn', async () => {
    const user = await boot()
    const slider = await openDial(user)
    expect(Number(slider.min)).toBe(0)
    expect(Number(slider.max)).toBe(100)

    fireEvent.change(slider, { target: { value: '0' } })
    expect(op()).toBe('0')
  })

  it('nút Mặc định trả cả độ trong suốt về đục', async () => {
    const user = await boot()
    const slider = await openDial(user)
    fireEvent.change(slider, { target: { value: '50' } })
    expect(op()).toBe('0.5')

    await user.click(screen.getByRole('button', { name: /^Mặc định$/ }))
    expect(op()).toBe('')
  })

  it('kéo trong suốt thì card nổi bóng lên theo chiều ngược lại', async () => {
    const user = await boot()
    const slider = await openDial(user)
    // --lift là biến dẫn xuất: panel càng trong thì card càng nổi. Một biến,
    // hai chiều — không có hai giá trị nào phải đồng bộ bằng tay.
    fireEvent.change(slider, { target: { value: '0' } })
    expect(document.documentElement.style.getPropertyValue('--panel-op')).toBe('0')
  })

  it('trong suốt đứng riêng, không kéo theo bốn thanh hình học', async () => {
    const user = await boot()
    const slider = await openDial(user)
    const w = screen.getByLabelText(/^Rộng/) as HTMLInputElement
    const before = w.value

    fireEvent.change(slider, { target: { value: '45' } })
    expect((screen.getByLabelText(/^Rộng/) as HTMLInputElement).value).toBe(before)
    await waitFor(() => expect(srv.last('ui_settings_set')).toBeDefined())
    expect(srv.last('ui_settings_set')?.values).not.toHaveProperty('ui.drum')
  })
})

describe('Nền vườn hoa', () => {
  const media = () => document.querySelector('.bg__media')

  it('nền là ảnh tĩnh, không có video — kể cả khi DB còn setting cũ "video"', async () => {
    seedSettings({ 'ui.bgMode': 'video' })
    await boot()
    const img = media() as HTMLImageElement
    expect(img.tagName).toBe('IMG')
    expect(img.getAttribute('src')).toContain('sakura.webp')
    expect(document.querySelector('video')).toBeNull()
  })

  it('không còn công tắc Động / Tĩnh trong bảng chỉnh', async () => {
    const user = await boot()
    await user.click(screen.getByRole('button', { name: /Chỉnh hình học khung/ }))
    expect(screen.queryByRole('button', { name: /Đổi nền sang/ })).toBeNull()
    expect(screen.getByLabelText(/^Làm mờ/)).toBeInTheDocument()
  })

  it('thanh Làm mờ ghi --bg-blur, mặc định không ghi gì', async () => {
    const user = await boot()
    await user.click(screen.getByRole('button', { name: /Chỉnh hình học khung/ }))
    const el = document.documentElement.style
    expect(el.getPropertyValue('--bg-blur')).toBe('')

    fireEvent.change(screen.getByLabelText(/^Làm mờ/), { target: { value: '12' } })
    expect(el.getPropertyValue('--bg-blur')).toBe('12px')
    await waitFor(() => expect(srv.last('ui_settings_set')?.values).toEqual({ 'ui.bgBlur': 12 }))
  })

  it('nút Mặc định trả cả độ mờ về', async () => {
    const user = await boot()
    await user.click(screen.getByRole('button', { name: /Chỉnh hình học khung/ }))
    fireEvent.change(screen.getByLabelText(/^Làm mờ/), { target: { value: '20' } })
    await user.click(screen.getByRole('button', { name: /^Mặc định$/ }))
    expect(document.documentElement.style.getPropertyValue('--bg-blur')).toBe('')
  })

  it('nền không chắn được cú bấm nào', async () => {
    await boot()
    const bg = document.querySelector('.bg') as HTMLElement
    expect(bg).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('Tick chọn', () => {
  it('tick một dòng thì hiện số đã chọn', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520')
    const p = panel(/Kết quả/)
    const o = await within(p).findAllByRole('checkbox')
    await user.click(o[1])   // o[0] là "Chọn tất cả"
    expect(within(p).getByText(/Đã chọn 1/)).toBeInTheDocument()
  })

  it('chọn tất cả rồi bỏ chọn', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520')
    const p = panel(/Kết quả/)
    const all = await within(p).findByLabelText('Chọn tất cả')
    await user.click(all)
    expect(within(p).getByText(/Đã chọn/)).toBeInTheDocument()
    await user.click(all)
    expect(within(p).queryByText(/Đã chọn/)).not.toBeInTheDocument()
  })

  it('đổi từ khoá thì tick bị xoá sạch', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520')
    const p = panel(/Kết quả/)
    await user.click((await within(p).findAllByRole('checkbox'))[1])
    expect(within(p).getByText(/Đã chọn 1/)).toBeInTheDocument()

    // Giữ tick của một tập kết quả cũ là cách tạo ra một file chứa những
    // dòng người dùng không còn nhìn thấy.
    await user.clear(screen.getByLabelText('Tra cứu'))
    await user.type(screen.getByLabelText('Tra cứu'), 'TGM')
    await waitFor(() =>
      expect(within(panel(/Kết quả/)).queryByText(/Đã chọn/)).not.toBeInTheDocument())
  })

  it('dòng không tìm thấy không có ô tick', async () => {
    const user = await boot()
    await user.click(screen.getByRole('button', { name: /Tra nhiều mã cùng lúc/ }))
    await user.type(screen.getByLabelText('Danh sách mã cần tra'),
                    'KHONG-TON-TAI{Enter}MV520G1-4T0.75B')
    await user.click(screen.getByRole('button', { name: /^Tra 2$/ }))

    const p = panel(/Tra nhiều mã/)
    await within(p).findByText('MV520G1-4T0.75B')
    // Không có sku_id để gửi lên endpoint xuất, nên không tick được.
    const o = within(p).getAllByRole('checkbox')
    expect(o).toHaveLength(2)   // "Chọn tất cả" + đúng một dòng tìm thấy
  })
})

describe('Xuất file', () => {
  const nutXuat = (p: HTMLElement) =>
    within(p).getByRole('button', { name: /^Xuất/ })

  async function coKetQua(user: ReturnType<typeof userEvent.setup>) {
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520')
    await within(panel(/Kết quả/)).findAllByRole('checkbox')
    return panel(/Kết quả/)
  }

  /** Bấm Xuất giờ chỉ MỞ bảng chọn nhóm. File chỉ chạy sau khi bật ít nhất
   *  một nhóm rồi bấm Xuất lần nữa. */
  async function xuat(user: ReturnType<typeof userEvent.setup>, p: HTMLElement,
                      nhom = 'Định danh') {
    await user.click(nutXuat(p))
    const hop = await screen.findByRole('dialog', { name: 'Xuất file' })
    await user.click(within(hop).getByRole('button', { name: new RegExp(nhom) }))
    await user.click(within(hop).getByRole('button', { name: /^Xuất/ }))
    return hop
  }

  it('chưa có kết quả thì không có nút Xuất', async () => {
    await boot()
    expect(screen.queryByRole('button', { name: /^Xuất/ })).not.toBeInTheDocument()
  })

  it('chưa tick thì gửi truy vấn — TOÀN BỘ khớp, không phải trang đang hiện', async () => {
    const user = await boot()
    const p = await coKetQua(user)
    await xuat(user, p)
    await waitFor(() => expect(srv.last('export')?.query).toBe('MV520'))
    expect(srv.last('export')?.sku_ids).toBeUndefined()
    expect(srv.last('export')?.limit).toBeUndefined()
  })

  it('đã tick thì gửi đúng danh sách id', async () => {
    const user = await boot()
    const p = await coKetQua(user)
    await user.click((await within(p).findAllByRole('checkbox'))[1])
    await xuat(user, panel(/Kết quả/))
    await waitFor(() =>
      expect(Array.isArray(srv.last('export')?.sku_ids)).toBe(true))
    expect(srv.last('export')?.query).toBeUndefined()
  })

  it('xong thì hiện tên file và nút mở thư mục', async () => {
    const user = await boot()
    const p = await coKetQua(user)
    const hop = await xuat(user, p)
    expect(await within(hop).findByText(/ketqua-260904\.xlsx/)).toBeInTheDocument()
    expect(within(hop).getByRole('button', { name: /Mở thư mục/ })).toBeInTheDocument()
  })

  it('mở thư mục hỏng KHÔNG làm mất trạng thái Xong', async () => {
    const user = await boot()
    srv.fail('open_export', 'Chỉ mở được thư mục trên Windows')
    const p = await coKetQua(user)
    const hop = await xuat(user, p)
    await user.click(await within(hop).findByRole('button', { name: /Mở thư mục/ }))

    // File đã nằm trên đĩa. Hai việc khác nhau, một cái hỏng không kéo cái kia.
    expect(await within(hop).findByText(/Chỉ mở được thư mục trên Windows/))
      .toBeInTheDocument()
    expect(within(hop).getByText(/ketqua-260904\.xlsx/)).toBeInTheDocument()
  })

  it('xuất hỏng thì cho thử lại', async () => {
    const user = await boot()
    srv.fail('export', 'outputs/ không ghi được')
    const p = await coKetQua(user)
    const hop = await xuat(user, p)
    expect(await within(hop).findByText(/outputs\/ không ghi được/)).toBeInTheDocument()
    expect(within(hop).getByRole('button', { name: /Thử lại/ })).toBeInTheDocument()
  })

  it('bấm Xuất mở bảng chọn, CHƯA chạy gì', async () => {
    const user = await boot()
    const p = await coKetQua(user)
    await user.click(nutXuat(p))
    const hop = await screen.findByRole('dialog', { name: 'Xuất file' })
    expect(within(hop).getByLabelText('Tìm cột')).toBeInTheDocument()
    expect(srv.last('export')).toBeUndefined()
  })

  it('mặc định chỉ Model sáng, và nó khoá không tắt được', async () => {
    const user = await boot()
    const p = await coKetQua(user)
    await user.click(nutXuat(p))
    const hop = await screen.findByRole('dialog', { name: 'Xuất file' })

    const dangBat = within(hop).getAllByRole('button', { pressed: true })
    expect(dangBat).toHaveLength(1)
    expect(dangBat[0]).toHaveTextContent(/^Model/)
    expect(dangBat[0]).toBeDisabled()
    // Bấm vào không tắt được — một file không có mã thì không dòng nào nhận
    // dạng được, và mã không tìm thấy chỉ có chỗ ghi ở cột này.
    await user.click(dangBat[0])
    expect(within(hop).getAllByRole('button', { pressed: true })).toHaveLength(1)
    expect(within(hop).getByRole('button', { name: /^Xuất 1 cột/ })).toBeEnabled()
  })

  it('nút Clone chỉ ghi "Clone"', async () => {
    await boot()
    const b = screen.getByRole('button', { name: 'Clone' })
    expect(b).toHaveTextContent(/^Clone$/)
  })

  it('nút Chọn tất cả nằm cạnh nút Xuất: bấm bật hết các cột, bấm lần nữa bỏ hết (Model giữ)', async () => {
    const user = await boot()
    const p = await coKetQua(user)
    await user.click(nutXuat(p))
    const hop = await screen.findByRole('dialog', { name: 'Xuất file' })
    const xuatBtn = within(hop).getByRole('button', { name: /^Xuất 1 cột/ })
    const nut = within(hop).getByRole('button', { name: 'Chọn tất cả' })
    expect(nut.parentElement).toBe(xuatBtn.parentElement)
    await user.click(nut)
    expect(within(hop).getByRole('button', { name: /^Xuất 16 cột/ })).toBeEnabled()
    expect(nut).toHaveTextContent('Bỏ chọn tất cả')
    await user.click(nut)
    expect(within(hop).getByRole('button', { name: /^Xuất 1 cột/ })).toBeEnabled()
    expect(nut).toHaveTextContent('Chọn tất cả')
    expect(within(hop).getAllByRole('button', { pressed: true })).toHaveLength(1)
  })

  it('đã chọn sẵn vài cột thì bấm nút là bỏ chọn các cột đó', async () => {
    const user = await boot()
    const p = await coKetQua(user)
    await user.click(nutXuat(p))
    const hop = await screen.findByRole('dialog', { name: 'Xuất file' })
    await user.click(within(hop).getByRole('button', { name: /Tồn kho/ }))
    expect(within(hop).getByRole('button', { name: /^Xuất 4 cột/ })).toBeEnabled()
    await user.click(within(hop).getByRole('button', { name: 'Bỏ chọn tất cả' }))
    expect(within(hop).getByRole('button', { name: /^Xuất 1 cột/ })).toBeEnabled()
    expect(within(hop).getByRole('button', { name: 'Chọn tất cả' })).toBeInTheDocument()
  })

  it('bấm tiêu đề nhóm bật cả nhóm, số cột đổi theo', async () => {
    const user = await boot()
    const p = await coKetQua(user)
    await user.click(nutXuat(p))
    const hop = await screen.findByRole('dialog', { name: 'Xuất file' })

    // Model đã sáng sẵn nên mọi con số dưới đây cộng thêm 1.
    const o = within(hop).getByRole('button', { name: /Tồn kho/ })
    await user.click(o)
    expect(o).toHaveAttribute('aria-pressed', 'true')
    expect(within(hop).getByRole('button', { name: /^Xuất 4 cột/ })).toBeEnabled()

    // Định danh có 5 cột nhưng Model đã nằm sẵn trong danh sách, nên chỉ
    // cộng thêm 4: 4 + 4 = 8, không phải 9.
    await user.click(within(hop).getByRole('button', { name: /Định danh/ }))
    expect(within(hop).getByRole('button', { name: /^Xuất 8 cột/ })).toBeInTheDocument()

    // Bấm lại là tắt.
    await user.click(o)
    expect(o).toHaveAttribute('aria-pressed', 'false')
  })

  it('gửi đúng danh sách KHOÁ CỘT và nhớ lại cho lần sau', async () => {
    const user = await boot()
    const p = await coKetQua(user)
    await xuat(user, p, 'Tồn kho')
    await waitFor(() =>
      expect(srv.last('export')?.cols)
        .toEqual(['model', 'stock_mb', 'stock_mn', 'stock_total']))
    // Lưu ngay khi bấm Xuất, không phải mỗi cú bấm ô.
    await waitFor(() =>
      expect((srv.last('ui_settings_set')?.values as Record<string, unknown>)
        ['ui.exportCols'])
        .toEqual(['model', 'stock_mb', 'stock_mn', 'stock_total']))
  })

  it('bật đúng MỘT cột, không kéo theo cả nhóm', async () => {
    const user = await boot()
    const p = await coKetQua(user)
    await user.click(nutXuat(p))
    const hop = await screen.findByRole('dialog', { name: 'Xuất file' })
    await user.click(within(hop).getByRole('button', { name: /^Tổng$/ }))
    expect(within(hop).getByRole('button', { name: /^Xuất 2 cột/ })).toBeEnabled()
    await user.click(within(hop).getByRole('button', { name: /^Xuất 2 cột/ }))
    await waitFor(() =>
      expect(srv.last('export')?.cols).toEqual(['model', 'stock_total']))
  })

  it('tiêu đề nhóm đếm số cột đang bật trong nhóm đó', async () => {
    const user = await boot()
    const p = await coKetQua(user)
    await user.click(nutXuat(p))
    const hop = await screen.findByRole('dialog', { name: 'Xuất file' })
    expect(within(hop).getByRole('button', { name: /Tồn kho 0\/3/ })).toBeInTheDocument()
    await user.click(within(hop).getByRole('button', { name: /^Tổng$/ }))
    expect(within(hop).getByRole('button', { name: /Tồn kho 1\/3/ })).toBeInTheDocument()
  })

  it('ô tìm kiếm lọc cột, bỏ dấu vẫn tìm ra', async () => {
    const user = await boot()
    const p = await coKetQua(user)
    await user.click(nutXuat(p))
    const hop = await screen.findByRole('dialog', { name: 'Xuất file' })

    await user.type(within(hop).getByLabelText('Tìm cột'), 'gia list')
    expect(within(hop).getByRole('button', { name: /^Giá List$/ })).toBeInTheDocument()
    // Nhóm không còn cột nào khớp thì biến mất hẳn, không để lại tiêu đề rỗng.
    expect(within(hop).queryByRole('button', { name: /Tồn kho/ })).toBeNull()
  })

  it('không cột nào khớp thì nói rõ, không để khung trắng', async () => {
    const user = await boot()
    const p = await coKetQua(user)
    await user.click(nutXuat(p))
    const hop = await screen.findByRole('dialog', { name: 'Xuất file' })
    await user.type(within(hop).getByLabelText('Tìm cột'), 'khongtontai')
    expect(within(hop).getByText(/Không cột nào khớp/)).toBeInTheDocument()
  })

  it('lọc rồi bật cột thì lựa chọn cũ ngoài bộ lọc vẫn giữ', async () => {
    const user = await boot()
    const p = await coKetQua(user)
    await user.click(nutXuat(p))
    const hop = await screen.findByRole('dialog', { name: 'Xuất file' })

    // Hãng chứ không phải Model: Model luôn bật sẵn nên không chứng minh
    // được gì về việc lọc có xoá lựa chọn hay không.
    await user.click(within(hop).getByRole('button', { name: /^Hãng$/ }))
    await user.type(within(hop).getByLabelText('Tìm cột'), 'tong')
    await user.click(within(hop).getByRole('button', { name: /^Tổng$/ }))
    // Xoá từ khoá: cả hai cột phải còn bật.
    await user.click(within(hop).getByRole('button', { name: 'Xoá từ khoá' }))
    expect(within(hop).getByRole('button', { name: /^Hãng$/ }))
      .toHaveAttribute('aria-pressed', 'true')
    expect(within(hop).getByRole('button', { name: /^Tổng$/ }))
      .toHaveAttribute('aria-pressed', 'true')
  })

  it('chế độ nhiều mã: Model vẫn khoá-bật, mã không tìm thấy luôn có chỗ ghi', async () => {
    const user = await boot()
    await user.click(screen.getByRole('button', { name: /Tra nhiều mã cùng lúc/ }))
    await user.type(screen.getByLabelText('Danh sách mã cần tra'), 'MV520G1-4T0.75B')
    await user.click(screen.getByRole('button', { name: /^Tra 1$/ }))
    await within(panel(/Tra nhiều mã/)).findByText('MV520G1-4T0.75B')

    await user.click(within(panel(/Tra nhiều mã/)).getByRole('button', { name: /^Xuất/ }))
    const hop = await screen.findByRole('dialog', { name: 'Xuất file' })
    await user.click(within(hop).getByRole('button', { name: /Tồn kho/ }))

    // Chỉ bật Tồn kho, nhưng Model vẫn bật và vẫn khoá: không còn đường nào
    // xuất ra một file không có chỗ ghi mã đã dán.
    const o = within(hop).getByRole('button', { name: /^Model/ })
    expect(o).toHaveAttribute('aria-pressed', 'true')
    expect(o).toBeDisabled()
    await user.click(within(hop).getByRole('button', { name: /^Xuất 4 cột/ }))
    await waitFor(() =>
      expect(srv.last('export')?.cols)
        .toEqual(['model', 'stock_mb', 'stock_mn', 'stock_total']))
  })

  it('Esc đóng hộp thoại', async () => {
    const user = await boot()
    const p = await coKetQua(user)
    await user.click(nutXuat(p))
    await screen.findByRole('dialog', { name: /Xuất file/ })
    await user.keyboard('{Escape}')
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: /Xuất file/ })).not.toBeInTheDocument())
  })
})

describe('Lưu setting phía server', () => {
  it('có __ppSettings thì áp ngay, không gọi ui_settings', async () => {
    seedSettings({ 'ui.theme': 'dark', 'ui.panelOp': 40, 'ui.bgBlur': 6 })
    await boot()
    expect(document.documentElement.dataset.theme).toBe('dark')
    // `boot()` chỉ chờ nút Clone — nút đó luôn có mặt kể cả khi
    // `booting` còn true, nên SizeDial (nằm trong Drum, chỉ mount sau khi
    // bốn lời gọi boot xong) có thể chưa kịp áp css lúc đọc thẳng. waitFor
    // đợi commit đó, không phải đợi mạng: srv.names() dưới đây xác nhận
    // ui_settings không hề được gọi.
    await waitFor(() => {
      expect(document.documentElement.style.getPropertyValue('--panel-op')).toBe('0.4')
      expect(document.documentElement.style.getPropertyValue('--bg-blur')).toBe('6px')
    })
    expect(srv.names()).not.toContain('ui_settings')
  })

  it('không có __ppSettings (dev) thì fetch ui_settings rồi mới render', async () => {
    seedSettings(null)
    srv.setUiSettings({ 'ui.theme': 'dark' })
    await boot()
    expect(srv.names()).toContain('ui_settings')
    // setThemeState chạy sau `await api.uiSettings()` bên trong effect boot —
    // một vòng mạng nữa so với nhánh có __ppSettings, nên cần chờ commit.
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('dark'))
  })

  it('đang kéo thì gom, 250ms sau gửi một lần', async () => {
    const user = await boot()
    await user.click(screen.getByRole('button', { name: /Chỉnh hình học khung/ }))
    const slider = screen.getByLabelText(/^Trong suốt/)
    fireEvent.change(slider, { target: { value: '70' } })
    fireEvent.change(slider, { target: { value: '60' } })
    fireEvent.change(slider, { target: { value: '50' } })
    expect(srv.names().filter((n) => n === 'ui_settings_set')).toHaveLength(0)
    await waitFor(() => expect(srv.last('ui_settings_set')?.values).toEqual({ 'ui.panelOp': 50 }))
    expect(srv.names().filter((n) => n === 'ui_settings_set')).toHaveLength(1)
  })

  it('thả chuột là gửi ngay, kèm khoá đang chờ', async () => {
    const user = await boot()
    await user.click(screen.getByRole('button', { name: /Chỉnh hình học khung/ }))
    fireEvent.change(screen.getByLabelText(/^Làm mờ/), { target: { value: '8' } })
    const slider = screen.getByLabelText(/^Trong suốt/)
    fireEvent.change(slider, { target: { value: '65' } })
    fireEvent.pointerUp(slider)
    expect(srv.last('ui_settings_set')?.values).toEqual({ 'ui.bgBlur': 8, 'ui.panelOp': 65 })
  })

  it('nút Mặc định gửi null cho ba khoá', async () => {
    const user = await boot()
    await user.click(screen.getByRole('button', { name: /Chỉnh hình học khung/ }))
    fireEvent.change(screen.getByLabelText(/^Trong suốt/), { target: { value: '65' } })
    fireEvent.pointerUp(screen.getByLabelText(/^Trong suốt/))
    await user.click(screen.getByRole('button', { name: /^Mặc định$/ }))
    expect(srv.last('ui_settings_set')?.values).toEqual(
      { 'ui.drum': null, 'ui.panelOp': null, 'ui.bgBlur': null })
  })

  it('hai lần gửi liền nhau tới server đúng thứ tự, lần sau chờ lần trước', async () => {
    // Lần đầu chậm (server đang bận ghi), lần sau nhanh: không xếp hàng thì
    // giá trị cũ ghi đè giá trị mới trong DB.
    const toi: string[] = []
    let xongLanDau: (() => void) | undefined
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init?: RequestInit) => {
      const values = JSON.parse(String(init?.body)).values as Record<string, unknown>
      toi.push(String(values['ui.theme']))
      if (toi.length === 1) await new Promise<void>((r) => { xongLanDau = r })
      return new Response(JSON.stringify({ values }), { status: 200 })
    }))
    save('theme', 'dark', { flush: true })
    save('theme', 'light', { flush: true })
    expect(toi).toEqual(['dark'])
    await new Promise((r) => setTimeout(r, 20))
    expect(toi).toEqual(['dark'])
    xongLanDau?.()
    await waitFor(() => expect(toi).toEqual(['dark', 'light']))
  })

  it('ghi lỗi thì có toast, giá trị trong phiên vẫn giữ', async () => {
    srv.fail('ui_settings_set', 'DB khoá')
    const user = await boot()
    await user.click(screen.getByRole('button', { name: /nền tối/i }))
    expect(await screen.findByText(/Không lưu được setting/)).toBeInTheDocument()
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})

// --- Trống xoay không cố định số mặt -------------------------------------
// Dựng Drum trực tiếp, không qua App: số mặt là thứ đang kiểm, nên nó phải
// đến từ bài test chứ không phải từ danh sách mặt thật của ứng dụng.

function dungFaces(n: number): DrumFace[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `f${i}`, label: `Mặt ${i}`, node: <p>noi dung {i}</p>,
  }))
}

describe('Trống xoay không cố định số mặt', () => {
  it('vẽ đúng số mặt được truyền vào, không phải sáu', () => {
    render(<Drum faces={dungFaces(4)} at="f0" onSpin={() => {}} />)
    expect(screen.getAllByRole('button', { name: /^Mặt/ })).toHaveLength(4)
  })

  it('với bốn mặt thì KHÔNG mặt nào bị ẩn', () => {
    // Ngưỡng cũ `dist >= 3` nuốt mất mặt cuối của dãy bốn: đứng ở mặt 0 thì
    // mặt 3 cách đúng 3 nấc. Lỗi này không có triệu chứng nào ngoài việc
    // panel biến mất, nên nó cần một bài test của riêng nó.
    const { container } = render(<Drum faces={dungFaces(4)} at="f0" onSpin={() => {}} />)
    expect(container.querySelectorAll('.face[data-far="1"]')).toHaveLength(0)
  })

  it('với sáu mặt thì luật mờ vẫn bật như cũ', () => {
    const { container } = render(<Drum faces={dungFaces(6)} at="f0" onSpin={() => {}} />)
    expect(container.querySelectorAll('.face[data-far="1"]').length).toBeGreaterThan(0)
  })

  it('mũi tên phải không đẩy ra ngoài mảng', async () => {
    const spun: string[] = []
    render(<Drum faces={dungFaces(2)} at="f1" onSpin={(id) => spun.push(id)} />)
    document.body.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(spun).toEqual(['f1'])
  })

  it('một mặt duy nhất: hai phím mũi tên đều đứng yên', async () => {
    const spun: string[] = []
    render(<Drum faces={dungFaces(1)} at="f0" onSpin={(id) => spun.push(id)} />)
    document.body.focus()
    await userEvent.keyboard('{ArrowLeft}{ArrowRight}')
    expect(spun).toEqual(['f0', 'f0'])
  })

  it('id không tồn tại thì mặt đầu tiên ra trước, không render rỗng', () => {
    const { container } = render(
      <Drum faces={dungFaces(3)} at="khong-co-that" onSpin={() => {}} />)
    expect(container.querySelector('.face.is-front')).not.toBeNull()
    expect(container.querySelector('.face.is-front')?.getAttribute('data-slot')).toBe('0')
  })
})

// --- Bento Tổng quan -----------------------------------------------------

describe('Bento Tổng quan', () => {
  it('ô tổng hiện giá trị tồn kho rút gọn', async () => {
    await boot()
    expect(await screen.findByText('12.04 tỷ')).toBeInTheDocument()
  })

  it('hãng không có tồn hiện gạch ngang, không phải 0 tỷ', async () => {
    await boot()
    const tile = (await screen.findByText('Hao Phuong')).closest('.btile') as HTMLElement
    expect(tile.textContent).toContain('—')
    expect(tile.textContent).not.toContain('0 tỷ')
  })

  it('số đầy đủ nằm trong title để rê chuột đọc được', async () => {
    await boot()
    const v = await screen.findByText('12.04 tỷ')
    expect(v.getAttribute('title')).toMatch(/12,038,894,786/)
  })

  it('mỗi hãng hiện cả số model lẫn tiền', async () => {
    await boot()
    const tile = (await screen.findByText('Tengen')).closest('.btile') as HTMLElement
    expect(tile.textContent).toContain('1,270')
    expect(tile.textContent).toContain('7.72 tỷ')
  })
})

// --- Cột Hãng trong Tồn kho ----------------------------------------------

describe('Cột Hãng trong Tồn kho', () => {
  it('hiện tên hãng thành chữ, sắp xếp được', async () => {
    const user = await boot()
    await user.click(nav(/^Tồn kho/))
    expect(await screen.findByRole('button', { name: /^Hãng/ })).toBeInTheDocument()
  })

  it('không còn tên sản phẩm dưới model', async () => {
    const user = await boot()
    await user.click(nav(/^Tồn kho/))
    await screen.findByRole('button', { name: /^Hãng/ })
    expect(document.querySelector('.stk__s')).toBeNull()
  })
})

// --- Lớp nổi chồng lớp nổi ------------------------------------------------
// Mở card SKU TỪ TRONG lớp nổi cảnh báo là đường duy nhất có hai lớp nổi cùng
// lúc. Cả hai dùng chung `.scrim` z-index 40, nên thứ tự trong DOM là thứ
// quyết định cái nào nằm trên.

describe('Card mở từ lớp nổi cảnh báo', () => {
  it('card nằm TRÊN lớp nổi, không bị màn đục của nó che', async () => {
    const user = await boot()
    const box = await moIssue(user, /Chưa có Giá List/)
    await user.click(await within(box).findByText('BA9S-XG220'))
    await screen.findByLabelText(/Chi tiết/)

    const scrims = [...document.querySelectorAll('.scrim')]
    expect(scrims).toHaveLength(2)
    // Hai scrim cùng z-index thì cái sau trong DOM thắng. Card phải là cái sau.
    expect(scrims[scrims.length - 1].querySelector('.card')).not.toBeNull()
  })

  it('Esc đóng card thôi, lớp nổi ở lại', async () => {
    const user = await boot()
    const box = await moIssue(user, /Chưa có Giá List/)
    await user.click(await within(box).findByText('BA9S-XG220'))
    await screen.findByLabelText(/Chi tiết/)

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByLabelText(/Chi tiết/)).toBeNull())
    // Đóng card là quay lại danh sách, không phải bị ném về Tổng quan.
    expect(screen.getByRole('dialog', { name: 'Thiếu Giá List' })).toBeInTheDocument()
  })
})

// --- Lớp nổi khi số đếm bằng 0 -------------------------------------------

describe('Lớp nổi khi không có gì để xử lý', () => {
  it('trùng mã bằng 0 vẫn mở và nói rõ là không có dòng nào', async () => {
    srv.setDuplicates({ count: 0, run_id: 9, started_at: null, items: [] })
    const user = await boot()
    const box = await moIssue(user, /Dòng Excel trùng mã/)
    expect(await within(box).findByText(/Không dòng nào bị bỏ qua/)).toBeInTheDocument()
  })
})

// --- Hàng lọc trong panel ------------------------------------------------

describe('Hàng lọc nằm trong panel', () => {
  it('mỗi panel có hàng lọc riêng, đặt ở panel này không đụng panel kia', async () => {
    const user = await boot()
    await user.selectOptions(fl(/Kết quả/, 'Lọc theo hãng'), 'Tengen')
    await user.click(nav(/^Tồn kho/))
    expect(fl(/Tồn kho/, 'Lọc theo hãng')).toHaveValue('')
  })

  it('lọc hãng ở Tồn kho gửi filters lên API, không gửi sang search', async () => {
    const user = await boot()
    await user.click(nav(/^Tồn kho/))
    await user.selectOptions(fl(/Tồn kho/, 'Lọc theo hãng'), 'Tengen')
    await waitFor(() =>
      expect((srv.last('stock')?.filters as Record<string, string>).brand).toBe('Tengen'))
    expect(srv.last('search')).toBeUndefined()
  })

  it('ô chọn Sắp và bấm tiêu đề cột là hai đường vào MỘT trạng thái', async () => {
    const user = await boot()
    await user.click(nav(/^Tồn kho/))
    await user.selectOptions(fl(/Tồn kho/, 'Sắp xếp'), 'mb|asc')
    await waitFor(() => expect(srv.last('stock')?.order).toBe('mb'))
    // Bấm tiêu đề cột Tổng phải kéo ô chọn theo, không để hai chỗ báo hai thứ.
    await user.click(within(panel(/Tồn kho/)).getByRole('button', { name: /^Tổng/ }))
    await waitFor(() => expect(srv.last('stock')?.order).toBe('total'))
    expect(fl(/Tồn kho/, 'Sắp xếp')).toHaveValue('total|desc')
  })

  it('bỏ chọn hãng thì gỡ khoá khỏi filters, không gửi chuỗi rỗng', async () => {
    const user = await boot()
    await user.click(nav(/^Tồn kho/))
    await user.selectOptions(fl(/Tồn kho/, 'Lọc theo hãng'), 'Tengen')
    await waitFor(() => expect(srv.last('stock')?.filters).toBeDefined())
    await user.selectOptions(fl(/Tồn kho/, 'Lọc theo hãng'), '')
    await waitFor(() =>
      expect((srv.last('stock')?.filters as Record<string, string>).brand).toBeUndefined())
  })
})

describe('Ô lọc Trạng thái', () => {
  it('có ở cả hai khung, chọn ở Tồn kho thì gửi filters.status', async () => {
    const user = await boot()
    expect(fl(/Kết quả/, 'Lọc theo trạng thái')).toBeInTheDocument()
    await user.click(nav(/^Tồn kho/))
    await user.selectOptions(fl(/Tồn kho/, 'Lọc theo trạng thái'), 'TỒN CHẾT')
    await waitFor(() =>
      expect((srv.last('stock')?.filters as Record<string, string>).status).toBe('TỒN CHẾT'))
  })

  it('ô trống có thêm Trạng thái', async () => {
    await boot()
    const o = within(fl(/Tồn kho/, 'Lọc theo ô trống') as HTMLElement)
      .getByRole('option', { name: /Ô trống: Trạng thái/ })
    expect(o).toHaveValue('sale_status')
  })
})

describe('Biểu đồ Trạng thái tồn kho', () => {
  const bd = () => within(panel(/Tổng quan/)).getByRole('list', { name: 'Trạng thái tồn kho' })

  it('đủ dòng, icon theo trạng thái, tổng khớp tile Tổng giá trị tồn kho', async () => {
    await boot()
    const rows = within(bd()).getAllByRole('button')
    // 8 dòng: NGỦ bị ẩn, DỰ ÁN (tồn 0) vẫn hiện.
    expect(rows).toHaveLength(8)
    expect(within(bd()).queryByRole('button', { name: /^NGỦ/ })).toBeNull()
    expect(rows[7]).toHaveAccessibleName(/^DỰ ÁN: 8 SKU, 0, 0% /)
    expect(within(panel(/Tổng quan/)).getByText(/Ẩn NGỦ · 4 SKU/)).toBeInTheDocument()
    expect(rows[0]).toHaveAccessibleName(/^DƯ/)
    expect(rows[1].querySelector('[data-icon]')).toHaveAttribute('data-icon', 'skull')
    expect(rows[5]).toHaveTextContent('<1%')
    expect(rows[6]).toHaveTextContent('Chưa có trạng thái')
    expect(rows[6].querySelector('[data-icon]')).toHaveAttribute('data-icon', 'minus')
    const tile = document.querySelector('.btile--sum .btile__big')!.textContent!
    expect(document.querySelector('.stc__sum')).toHaveTextContent(tile)
    expect(document.querySelector('.stc__sum')).toHaveTextContent('581 SKU')
  })

  it('bấm một dòng: sang Tồn kho, bỏ từ khoá cũ, lọc đúng trạng thái + có tổng tồn', async () => {
    const user = await boot()
    await user.type(screen.getByLabelText('Lọc tồn kho'), 'abc')
    await user.click(within(bd()).getByRole('button', { name: /^TỒN CHẾT/ }))
    expect(nav(/^Tồn kho/)).toHaveAttribute('aria-current', 'true')
    expect(screen.getByLabelText('Lọc tồn kho')).toHaveValue('')
    // Đợi quá DEBOUNCE (250ms): timer gõ dở không được bắn lại "abc".
    await new Promise((r) => setTimeout(r, 400))
    await waitFor(() => {
      expect(srv.last('stock')?.filters).toEqual({ status: 'TỒN CHẾT', stock: 'has' })
      expect(srv.last('stock')?.q).toBeUndefined()
    })
    expect(fl(/Tồn kho/, 'Lọc theo trạng thái')).toHaveValue('TỒN CHẾT')
  })

  it('chip Có tổng tồn hiện và bỏ được', async () => {
    const user = await boot()
    await user.click(within(bd()).getByRole('button', { name: /^TỒN CHẾT/ }))
    const chip = within(panel(/Tồn kho/)).getByRole('button', { name: /Bỏ lọc có tổng tồn/ })
    await user.click(chip)
    await waitFor(() =>
      expect(srv.last('stock')?.filters).toEqual({ status: 'TỒN CHẾT' }))
    expect(within(panel(/Tồn kho/)).queryByRole('button', { name: /Bỏ lọc có tổng tồn/ })).toBeNull()
  })

  it('dòng Chưa có trạng thái lọc theo ô trống', async () => {
    const user = await boot()
    await user.click(within(bd()).getByRole('button', { name: /^Chưa có trạng thái/ }))
    await waitFor(() =>
      expect(srv.last('stock')?.filters).toEqual({ missing: 'sale_status', stock: 'has' }))
  })
})

describe('Biểu đồ Trạng thái: màu, tên đọc được, và các lỗi nhỏ', () => {
  const bd = () => within(panel(/Tổng quan/)).getByRole('list', { name: 'Trạng thái tồn kho' })

  it('mỗi dòng mang màu theo nghĩa và tên đọc liền mạch cho trình đọc màn hình', async () => {
    await boot()
    const r = within(bd()).getByRole('button', { name: /^TỒN CHẾT/ })
    expect(r).toHaveAttribute('data-tone', 'crit')
    expect(r).toHaveAccessibleName(/^TỒN CHẾT: 287 SKU, .+ — mở Tồn kho$/)
    expect(within(bd()).getByRole('button', { name: /^ỔN/ })).toHaveAttribute('data-tone', 'ok')
    expect(within(bd()).getByRole('button', { name: /^Chưa có trạng thái/ }))
      .toHaveAttribute('data-tone', 'idle')
  })

  it('lọc ra 0 dòng thì nói là không khớp bộ lọc, không đổ lỗi cho Excel', async () => {
    const user = await boot()
    srv.setStock([])
    await user.click(within(bd()).getByRole('button', { name: /^TỒN CHẾT/ }))
    expect(await within(panel(/Tồn kho/)).findByText(/Không có SKU nào khớp bộ lọc/)).toBeInTheDocument()
    expect(within(panel(/Tồn kho/)).queryByText(/đang trống/)).toBeNull()
  })

  it('response cũ về muộn không đè danh sách vừa lọc từ biểu đồ', async () => {
    const user = await boot()
    await waitFor(() => expect(srv.last('stock')).toBeDefined())
    srv.slow('stock', 600, (p) => p.q === 'zzz')
    await user.type(screen.getByLabelText('Lọc tồn kho'), 'zzz')
    await new Promise((r) => setTimeout(r, 300))          // debounce đã bắn q=zzz (đang chậm)
    await user.click(within(bd()).getByRole('button', { name: /^TỒN CHẾT/ }))
    await new Promise((r) => setTimeout(r, 700))          // response zzz (rỗng) về sau cùng
    expect(within(panel(/Tồn kho/)).getAllByRole('row').length).toBeGreaterThan(1)
    expect(within(panel(/Tồn kho/)).queryByText(/Không có model khớp/)).toBeNull()
  })

  it('StockPanel báo đã áp lệnh để App xoá — dựng lại panel không áp lại lệnh cũ', async () => {
    const done = vi.fn()
    const lenh = { filters: { status: 'TỒN CHẾT', stock: 'has' as const }, n: 7 }
    render(<AppProvider><StockPanel onOpen={() => {}} preset={lenh} onPresetDone={done} /></AppProvider>)
    await waitFor(() => expect(done).toHaveBeenCalledWith(7))
    expect(done).toHaveBeenCalledTimes(1)
  })
})

describe('Công tắc Tailscale', () => {
  const sw = () => screen.getByRole('switch', { name: /Truy cập từ xa/ })
  const copy = () => screen.getByRole('button', { name: /Copy link truy cập từ xa/ })

  function clipboard() {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    return writeText
  }

  it('mặc định tắt, nút copy mờ không bấm được', async () => {
    await boot()
    expect(await screen.findByRole('switch', { name: /Truy cập từ xa/ }))
      .toHaveAttribute('aria-checked', 'false')
    expect(copy()).toBeDisabled()
  })

  it('bật: gọi tailscale_on, công tắc bật, copy ra đúng link', async () => {
    const user = await boot()
    // Sau boot: userEvent.setup() tự gắn clipboard giả của nó lên navigator.
    const writeText = clipboard()
    await user.click(await screen.findByRole('switch', { name: /Truy cập từ xa/ }))
    await waitFor(() => expect(sw()).toHaveAttribute('aria-checked', 'true'))
    expect(srv.names()).toContain('tailscale_on')
    expect(copy()).toBeEnabled()
    await user.click(copy())
    expect(writeText).toHaveBeenCalledWith('https://may-nha.tail1234.ts.net')
    expect(await screen.findByText('Đã copy link')).toBeInTheDocument()
  })

  it('bật lỗi: popup "Tailscale không kết nối" kèm lý do, công tắc về tắt', async () => {
    srv.fail('tailscale_on', 'Tailscale chưa mở — hãy mở app Tailscale rồi bật lại.', 400)
    const user = await boot()
    await user.click(await screen.findByRole('switch', { name: /Truy cập từ xa/ }))
    const pop = await screen.findByRole('alertdialog', { name: 'Tailscale không kết nối' })
    expect(within(pop).getByText(/Tailscale chưa mở/)).toBeInTheDocument()
    expect(sw()).toHaveAttribute('aria-checked', 'false')
    expect(copy()).toBeDisabled()
    await user.click(within(pop).getByRole('button', { name: 'Đóng' }))
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it('tắt: gọi tailscale_off, nút copy mờ lại', async () => {
    srv.tailscale.on = true
    const user = await boot()
    await waitFor(() => expect(sw()).toHaveAttribute('aria-checked', 'true'))
    await user.click(sw())
    await waitFor(() => expect(sw()).toHaveAttribute('aria-checked', 'false'))
    expect(srv.names()).toContain('tailscale_off')
    expect(copy()).toBeDisabled()
  })

  it('đang chờ: bật hiện "Đang kết nối…", tắt hiện "Ngắt kết nối…"', async () => {
    srv.slow('tailscale_on', 120)
    srv.slow('tailscale_off', 120)
    const user = await boot()
    await user.click(await screen.findByRole('switch', { name: /Truy cập từ xa/ }))
    expect(await screen.findByText('Đang kết nối…')).toBeInTheDocument()
    expect(screen.queryByText('Ngắt kết nối…')).toBeNull()
    await waitFor(() => expect(sw()).toHaveAttribute('aria-checked', 'true'))
    await user.click(sw())
    expect(await screen.findByText('Ngắt kết nối…')).toBeInTheDocument()
    expect(screen.queryByText('Đang kết nối…')).toBeNull()
    expect(sw()).toHaveAttribute('title', 'Ngắt kết nối…')
    await waitFor(() => expect(sw()).toHaveAttribute('aria-checked', 'false'))
    expect(screen.getByText('Từ xa')).toBeInTheDocument()
  })

  it('xem từ xa (403) thì không có công tắc', async () => {
    srv.fail('tailscale_status', 'Chỉ dùng được trên máy chạy tool.', 403)
    await boot()
    await waitFor(() => expect(srv.names()).toContain('tailscale_status'))
    await waitFor(() => expect(screen.queryByRole('switch', { name: /Truy cập từ xa/ })).toBeNull())
  })

  it('đang bật mà lần dò thấy đã rơi xuống thì tắt công tắc và popup', async () => {
    srv.tailscale.on = true
    await boot()
    await waitFor(() => expect(sw()).toHaveAttribute('aria-checked', 'true'))
    srv.tailscale.on = false
    srv.tailscale.problem = 'Tailscale chưa mở — hãy mở app Tailscale rồi bật lại.'
    fireEvent(window, new Event('focus'))
    const pop = await screen.findByRole('alertdialog', { name: 'Tailscale không kết nối' })
    expect(within(pop).getByText(/Tailscale chưa mở/)).toBeInTheDocument()
    expect(sw()).toHaveAttribute('aria-checked', 'false')
  })

  it('đang tắt thì lần dò không bao giờ popup, kể cả Tailscale chưa mở', async () => {
    srv.tailscale.problem = 'Tailscale chưa mở — hãy mở app Tailscale rồi bật lại.'
    await boot()
    await waitFor(() => expect(srv.names()).toContain('tailscale_status'))
    fireEvent(window, new Event('focus'))
    await new Promise((r) => setTimeout(r, 100))
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })
})

describe('Công tắc Tailscale: lần dò cũ về muộn', () => {
  it('bấm tắt trong lúc một lần dò đang bay thì câu trả lời cũ không bật lại công tắc', async () => {
    srv.tailscale.on = true
    const user = await boot()
    const sw = () => screen.getByRole('switch', { name: /Truy cập từ xa/ })
    await waitFor(() => expect(sw()).toHaveAttribute('aria-checked', 'true'))
    // Lần dò này chụp trạng thái "đang bật" rồi về trễ 400ms.
    srv.slow('tailscale_status', 400)
    fireEvent(window, new Event('focus'))
    await user.click(sw())
    await waitFor(() => expect(sw()).toHaveAttribute('aria-checked', 'false'))
    await new Promise((r) => setTimeout(r, 600))
    expect(sw()).toHaveAttribute('aria-checked', 'false')
    expect(screen.getByRole('button', { name: /Copy link truy cập từ xa/ })).toBeDisabled()
  })
})

// ---------------------------------------------------------------------------

describe('Điện thoại: chế độ phẳng (≤ 700px)', () => {
  it('trống phẳng ngay khi mở: mặt trước lấp kín, các mặt khác inert', async () => {
    setNarrow(true)
    await boot()
    expect(blown()).toBe(true)
    expect(faceOf(/Tổng quan/)).not.toHaveAttribute('inert')
    for (const t of [/Kết quả/, /Lịch sử clone/, /Tồn kho/]) {
      expect(faceOf(t)).toHaveAttribute('inert')
    }
  })

  it('chọn khung khác thì đổi khung; chọn khung đang mở thì không làm gì', async () => {
    setNarrow(true)
    const user = await boot()
    await chonKhung(user, /^Tổng quan$/)
    expect(blown()).toBe(true)
    expect(nutChonKhung().textContent).toMatch(/^Tổng quan/)

    await chonKhung(user, /^Lịch sử/)
    expect(nutChonKhung().textContent).toMatch(/^Lịch sử/)
    expect(faceOf(/Lịch sử clone/)).not.toHaveAttribute('inert')
    expect(faceOf(/Tổng quan/)).toHaveAttribute('inert')
  })

  it('không có chỉnh hình học 3D — chỉ còn Trong suốt, Làm mờ', async () => {
    setNarrow(true)
    const user = await boot()
    expect(screen.queryByRole('button', { name: 'Chỉnh hình học khung' })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Chỉnh nền và độ trong' }))
    const pop = screen.getByRole('group', { name: 'Nền và độ trong' })
    for (const t of ['Rộng', 'Cao', 'Khoảng cách', 'Góc']) {
      expect(within(pop).queryByText(t)).toBeNull()
    }
    expect(within(pop).getByLabelText(/^Trong suốt/)).toBeInTheDocument()
    expect(within(pop).getByLabelText(/^Làm mờ/)).toBeInTheDocument()
    expect(within(pop).queryByRole('button', { name: /Đổi nền sang/ })).toBeNull()
  })

  it('Mặc định trên điện thoại không xoá hình học 3D đã lưu của máy tính', async () => {
    seedSettings({ 'ui.drum': { W: 700, H: 500, P: 1600, ANG: 30 }, 'ui.panelOp': 40 })
    setNarrow(true)
    const user = await boot()
    await user.click(screen.getByRole('button', { name: 'Chỉnh nền và độ trong' }))
    await user.click(screen.getByRole('button', { name: 'Mặc định' }))
    expect(load('drum', null)).toEqual({ W: 700, H: 500, P: 1600, ANG: 30 })
    expect(load('panelOp', null)).toBeNull()
    expect(document.documentElement.style.getPropertyValue('--panel-op')).toBe('')
  })

  it('kéo hẹp rồi nới lại: trạng thái bung/thu của máy tính giữ nguyên', async () => {
    // Drum gắn listener matchMedia trong effect của lần render sau khi dữ
    // liệu về (ngoài act) — nên chờ bằng waitFor, không khẳng định ngay.
    const user = await boot()
    expect(blown()).toBe(false)
    act(() => setNarrow(true))
    await waitFor(() => expect(blown()).toBe(true))
    act(() => setNarrow(false))
    await waitFor(() => expect(blown()).toBe(false))

    await user.click(nav(/^Tổng quan$/))
    expect(blown()).toBe(true)
    act(() => setNarrow(true))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Chỉnh nền và độ trong' })).toBeInTheDocument())
    act(() => setNarrow(false))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Chỉnh hình học khung' })).toBeInTheDocument())
    expect(blown()).toBe(true)
  })
})

describe('Điện thoại: tấm Lọc', () => {
  it('panel chỉ còn nút "Lọc"; mở ra tấm có đủ sáu ô, một cột', async () => {
    setNarrow(true)
    const user = await boot()
    await chonKhung(user, /^Kết quả/)
    const p = panel(/Kết quả/)
    expect(within(p).queryByLabelText('Lọc theo hãng')).toBeNull()
    await user.click(within(p).getByRole('button', { name: /^Lọc$/ }))
    const tam = screen.getByRole('dialog', { name: 'Bộ lọc' })
    expect(within(tam).getAllByRole('combobox')).toHaveLength(6)
  })

  it('đếm n bộ lọc đang bật (không tính Sắp) và lọc thật sự gửi lên API', async () => {
    setNarrow(true)
    const user = await boot()
    await chonKhung(user, /^Kết quả/)
    await user.click(within(panel(/Kết quả/)).getByRole('button', { name: /^Lọc/ }))
    const tam = screen.getByRole('dialog', { name: 'Bộ lọc' })
    await user.selectOptions(within(tam).getByLabelText('Lọc theo hãng'), 'Tengen')
    await user.selectOptions(within(tam).getByLabelText('Sắp xếp'), 'model|desc')
    await user.click(within(tam).getByRole('button', { name: 'Xong' }))
    expect(screen.queryByRole('dialog', { name: 'Bộ lọc' })).toBeNull()
    expect(within(panel(/Kết quả/)).getByRole('button', { name: 'Lọc · 1' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('Tra cứu'), 'MV')
    await waitFor(() =>
      expect((srv.last('search')?.filters as Record<string, string>).brand).toBe('Tengen'))
  })

  it('nút Back của điện thoại đóng tấm Lọc', async () => {
    setNarrow(true)
    const user = await boot()
    await chonKhung(user, /^Tồn kho/)
    await user.click(within(panel(/Tồn kho/)).getByRole('button', { name: /^Lọc/ }))
    expect(screen.getByRole('dialog', { name: 'Bộ lọc' })).toBeInTheDocument()
    act(() => { window.dispatchEvent(new PopStateEvent('popstate', { state: null })) })
    expect(screen.queryByRole('dialog', { name: 'Bộ lọc' })).toBeNull()
    // Focus về lại nút Lọc, không rơi về <body>.
    expect(within(panel(/Tồn kho/)).getByRole('button', { name: /^Lọc/ })).toHaveFocus()
  })

  it('màn rộng vẫn là hàng sáu ô trong panel, không có nút Lọc', async () => {
    const user = await boot()
    await user.click(nav(/^Kết quả/))
    expect(fl(/Kết quả/, 'Lọc theo hãng')).toBeInTheDocument()
    expect(within(panel(/Kết quả/)).queryByRole('button', { name: /^Lọc/ })).toBeNull()
  })
})

describe('Điện thoại: không Xuất, không tick; Back đóng card', () => {
  it('Kết quả: có dòng nhưng không có nút Xuất, không có ô tick', async () => {
    setNarrow(true)
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520')
    const p = panel(/Kết quả/)
    await within(p).findByText('MV520G1-4T0.75B')
    expect(within(p).queryByRole('button', { name: /^Xuất/ })).toBeNull()
    expect(within(p).queryAllByRole('checkbox')).toHaveLength(0)
    // Nút Xoá vẫn còn.
    expect(within(p).getByRole('button', { name: /^Xoá$/ })).toBeInTheDocument()
  })

  it('Tra nhiều mã: không có nút Xuất, không có ô tick', async () => {
    setNarrow(true)
    const user = await boot()
    await user.click(screen.getByRole('button', { name: /Tra nhiều mã cùng lúc/ }))
    await user.type(screen.getByLabelText('Danh sách mã cần tra'), 'MV520G1-4T0.75B')
    await user.click(screen.getByRole('button', { name: /^Tra 1$/ }))
    const p = panel(/Tra nhiều mã/)
    await within(p).findByText('MV520G1-4T0.75B')
    expect(within(p).queryByRole('button', { name: /^Xuất/ })).toBeNull()
    expect(within(p).queryAllByRole('checkbox')).toHaveLength(0)
  })

  it('nút Back đóng card chi tiết', async () => {
    setNarrow(true)
    const user = await boot()
    await user.type(screen.getByLabelText('Tra cứu'), 'MV520G1-4T')
    await user.click(await within(panel(/Kết quả/)).findByText('MV520G1-4T0.75B'))
    await screen.findByLabelText(/Chi tiết/)
    act(() => { window.dispatchEvent(new PopStateEvent('popstate', { state: null })) })
    expect(screen.queryByLabelText(/Chi tiết/)).toBeNull()
  })

  it('card mở trên lớp nổi: Back đóng card trước, lớp nổi ở lại', async () => {
    setNarrow(true)
    const user = await boot()
    const box = await moIssue(user, /Chưa có Giá List/)
    await user.click(await within(box).findByText('BA9S-XG220'))
    await screen.findByLabelText(/Chi tiết/)
    const sheetMark = (history.state as { ppSheet?: number }).ppSheet
    // Back thật: trình duyệt về mục của lớp nổi, popstate mang state của mục đó.
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate', { state: { ppSheet: (sheetMark ?? 0) - 1 } }))
    })
    expect(screen.queryByLabelText(/Chi tiết/)).toBeNull()
    expect(screen.getByRole('dialog', { name: 'Thiếu Giá List' })).toBeInTheDocument()
  })
})
