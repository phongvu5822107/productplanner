/** Panel Kết quả (sort nhanh, thông số giữa dòng) và card chi tiết (copy từng mục). */
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProvider } from '@/app/store'
import { ResultsPanel } from '@/features/search/ResultsPanel'
import { ProductCard } from '@/features/search/ProductCard'
import * as fx from './fixtures'
import { installServer } from './server'
import { setNarrow } from './narrow'
import type { SortDir } from '@/services/types'

beforeEach(() => { installServer() })

const tick = { count: 0, picked: new Set<number>(), toggle: vi.fn(), setAll: vi.fn(), clear: vi.fn() }

function panel(order = 'model', direction: SortDir = 'asc', items = fx.products) {
  const onSort = vi.fn()
  render(
    <AppProvider>
      <ResultsPanel query="mv" active items={items} total={items.length} loading={false} more={false}
                    error={null} onMore={() => {}} onOpen={() => {}} onClear={() => {}} onExport={() => {}}
                    tick={tick as never} filters={{}} onPatch={() => {}}
                    order={order} direction={direction} onSort={onSort} />
    </AppProvider>,
  )
  return onSort
}

describe('Kết quả: sort nhanh trên tiêu đề Mã / Giá List', () => {
  it('bấm Giá List khi đang sắp theo Mã → giá tăng dần', async () => {
    const onSort = panel('model', 'asc')
    await userEvent.setup().click(screen.getByRole('button', { name: /^Giá List/ }))
    expect(onSort).toHaveBeenCalledWith('list_price', 'asc')
  })

  it('bấm lại cột đang sắp → đảo chiều; tiêu đề đang sắp có mũi tên', async () => {
    const onSort = panel('list_price', 'asc')
    const gia = screen.getByRole('button', { name: /^Giá List/ })
    expect(gia).toHaveAttribute('data-dir', 'asc')
    expect(gia).toHaveTextContent('▲')
    expect(screen.getByRole('button', { name: /^Mã/ })).not.toHaveAttribute('data-dir')
    await userEvent.setup().click(gia)
    expect(onSort).toHaveBeenCalledWith('list_price', 'desc')
  })

  it('đang giảm dần thì mũi tên xuống; bấm Mã → Mã A→Z', async () => {
    const onSort = panel('list_price', 'desc')
    expect(screen.getByRole('button', { name: /^Giá List/ })).toHaveTextContent('▼')
    await userEvent.setup().click(screen.getByRole('button', { name: /^Mã/ }))
    expect(onSort).toHaveBeenCalledWith('model', 'asc')
  })
})

describe('Kết quả: thông số ở giữa dòng', () => {
  const sp = [fx.product({ sku_id: 9, model: 'MX1N-1250LA1', product_name: 'Cuộn cắt MCCB',
                           specs: 'Khung: 1250A | Vị trí: Bên trái | Tiêu chuẩn: IEC 60947-2 | Điện áp: AC220V' })]

  it('máy tính: hiện thông số, bỏ phần Tiêu chuẩn', () => {
    panel('model', 'asc', sp)
    const tsb = screen.getByText('Khung: 1250A · Vị trí: Bên trái · Điện áp: AC220V')
    expect(tsb).toHaveAttribute('title', 'Khung: 1250A · Vị trí: Bên trái · Điện áp: AC220V')
    expect(screen.queryByText(/IEC 60947/)).toBeNull()
  })

  it('điện thoại: ẩn thông số', () => {
    act(() => setNarrow(true))
    panel('model', 'asc', sp)
    expect(screen.queryByText(/Khung: 1250A/)).toBeNull()
  })
})

describe('Card: copy nhanh từng mục', () => {
  async function mo() {
    // userEvent.setup() tự gắn clipboard giả của nó — gắn spy SAU đó.
    const user = userEvent.setup()
    const write = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: write }, configurable: true })
    render(
      <AppProvider>
        <ProductCard meta={fx.meta} skuId={1} onClose={() => {}} onOpenSku={() => {}} onAddTodo={() => {}} />
      </AppProvider>,
    )
    const card = await screen.findByRole('dialog')
    await within(card).findByText('MV520G1-4T0.75B')
    return { user, card, write }
  }

  it('copy Model, tên, giá List (giữ dấu phẩy ngăn hàng nghìn)', async () => {
    const { user, card, write } = await mo()
    await user.click(within(card).getByRole('button', { name: 'Copy Model' }))
    expect(write).toHaveBeenLastCalledWith('MV520G1-4T0.75B')
    await user.click(within(card).getByRole('button', { name: 'Copy Tên sản phẩm' }))
    expect(write).toHaveBeenLastCalledWith('Biến tần 380/480V 3 pha 0.75kW')
    await user.click(within(card).getByRole('button', { name: 'Copy Giá List' }))
    expect(write).toHaveBeenLastCalledWith('3,163,000')
    await user.click(within(card).getByRole('button', { name: 'Copy Hãng' }))
    expect(write).toHaveBeenLastCalledWith('Megmeet')
  })

  it('mỗi dòng trường có nút copy; số lẻ copy dạng 88.2; bấm xong hiện đã copy', async () => {
    const { user, card, write } = await mo()
    await user.click(within(card).getByRole('button', { name: /Mở rộng/ }))
    // FOB và Giá vốn nằm trong nhóm Giá nhập — mặc định thu gọn.
    await user.click(within(card).getByRole('button', { name: /Giá nhập/ }))
    const nut = within(card).getByRole('button', { name: 'Copy FOB' })
    await user.click(nut)
    expect(write).toHaveBeenLastCalledWith('88.2')
    await waitFor(() => expect(nut).toHaveAttribute('data-ok', '1'))
    await user.click(within(card).getByRole('button', { name: 'Copy Giá vốn' }))
    expect(write).toHaveBeenLastCalledWith('2,843,200')
  })

  it('không còn dòng "Còn n trường nữa"', async () => {
    const { card } = await mo()
    expect(within(card).queryByText(/trường nữa/)).toBeNull()
  })
})
