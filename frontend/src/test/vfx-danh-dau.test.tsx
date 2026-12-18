/** Hiệu ứng chuyển app (spec 2026-12-18): mọi số, ngày giờ đang thấy ở mỗi khung đều được đánh dấu `data-vfx`
 *  để cảnh in cho chạy; số đánh dấu phải đọc được; thanh, cột biểu đồ và mã model có dấu riêng. */
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { App } from '@/app/App'
import { tachSo } from '@chung/chuyen-app/chu'
import * as fx from './fixtures'
import { installServer } from './server'

beforeEach(() => { installServer() })
type User = ReturnType<typeof userEvent.setup>

// Product Planner viết số kiểu en-US (format.ts: phẩy nghìn, chấm thập phân; money thêm " tỷ"/" tr").
const SO_TRON = /^\s*[−+-]?(\d{1,3}(,\d{3})+|\d+)(\.\d+)?\s*(%|₫|tỷ|tr)?\s*$/
// Ngày (cả khi nằm giữa câu, vd "cập nhật 28/08/2026 16:00") hoặc giờ đứng riêng.
const NGAY = /\b(0?[1-9]|[12]\d|3[01])\/(0?[1-9]|1[0-2])\b|^\s*\d{1,2}:\d{2}(:\d{2})?\s*$/
/** Chữ người dùng tự gõ (tên việc, nhật ký việc): không đánh dấu dù có ngày trong đó. */
const CHU_NGUOI_DUNG = '.todo__t,.todo__log,.ctodo__t'
/** Chữ trông như số hay ngày giờ mà chưa đánh dấu (bỏ qua ô nhập, ô chọn và phần trang trí). */
function soBoSot(goc: Element) {
  const ra: string[] = []
  const w = document.createTreeWalker(goc, NodeFilter.SHOW_TEXT)
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.nodeValue ?? '', p = n.parentElement!
    if (p.closest('input,textarea,select,[contenteditable],[data-vfx],[data-vfx-tinh],[aria-hidden="true"]')) continue
    if (p.closest(CHU_NGUOI_DUNG)) continue
    if (SO_TRON.test(t) || NGAY.test(t)) ra.push(t)
  }
  return ra
}

async function boot() {
  const user = userEvent.setup()
  render(<App />)
  await screen.findByRole('button', { name: /^Clone$/i })
  await screen.findByRole('navigation', { name: 'Chuyển khung' })
  return user
}
const nav = (name: RegExp) =>
  within(screen.getByRole('navigation', { name: 'Chuyển khung' })).getByRole('button', { name })
const truoc = () => document.querySelector('.face.is-front')!
/** Chờ khung trước hết vòng xoay tải và dữ liệu về. */
async function yen() {
  await waitFor(() => expect(truoc().querySelector('.spinner')).toBeNull())
  await act(async () => { await new Promise((r) => setTimeout(r, 60)) })
}
const reviewNut = (ten: string) =>
  within(screen.getByRole('heading', { name: 'Review' }).closest('.panel') as HTMLElement).getByRole('button', { name: ten })
async function moReview(user: User, nut: string, bang: string) {
  await user.click(nav(/^Review$/))
  const khung = screen.getByRole('heading', { name: 'Review' }).closest('.panel') as HTMLElement
  await user.click(within(khung).getByLabelText('Model báo giá dòng 1'))
  await user.paste('MV520G1-4T0.75B\t2\t10\nTGM1NE-160L/3300 160A\t1\t5\n')
  await user.click(reviewNut(nut))
  await screen.findByRole('table', { name: bang })
}

const KHUNG: [string, (u: User) => Promise<void>][] = [
  ['tong_quan', async () => { await screen.findByText(fx.overview.brands[0]!.brand) }],
  ['ket_qua', async (u) => {
    await u.type(screen.getByLabelText('Tra cứu'), 'MV520')
    await waitFor(() => expect(nav(/^Kết quả/)).toHaveAttribute('aria-current', 'true'))
    await within(truoc() as HTMLElement).findByText('MV520G1-4T0.75B')
  }],
  ['lich_su', async (u) => { await u.click(nav(/^Lịch sử/)) }],
  ['ton_kho', async (u) => {
    await u.click(nav(/^Tồn kho/))
    await within(truoc() as HTMLElement).findByText(fx.stockPage.items[0]!.model)
  }],
  ['viec', async (u) => { await u.click(nav(/^Việc/)) }],
  ['bom', async (u) => { await u.click(nav(/^BOM/)) }],
  ['review', (u) => moReview(u, 'Review', 'Kết quả Review')],
  ['pl', (u) => moReview(u, 'P&L', 'Kết quả P&L')],
  ['dat_hang', (u) => moReview(u, 'Đặt hàng', 'Kết quả review')],
]

for (const [ten, mo] of KHUNG) {
  test(`khung_${ten}_khong_bo_sot_so`, async () => {
    const user = await boot()
    await mo(user)
    await yen()
    expect(soBoSot(truoc())).toEqual([])
    expect(soBoSot(document.querySelector('.drum__nav')!)).toEqual([])
    expect(soBoSot(document.querySelector('header.top')!)).toEqual([])
  })
  test(`khung_${ten}_so_doc_duoc`, async () => {
    const user = await boot()
    await mo(user)
    await yen()
    // Có chữ số thì phải đọc được là một số (ô '—', 'chưa có giá' hiệu ứng tự bỏ qua).
    for (const e of Array.from(document.querySelectorAll('.face.is-front [data-vfx="so"], header.top [data-vfx="so"], .drum__nav [data-vfx="so"]')))
      if (/\d/.test(e.textContent ?? '')) expect(tachSo(e.textContent ?? '', 'en'), `"${e.textContent}"`).not.toBeNull()
    // Hiệu ứng chỉ đổi phần tử có đúng một nút chữ: đánh dấu phải ôm sát chữ.
    for (const e of Array.from(truoc().querySelectorAll('[data-vfx]')))
      if (e.childNodes.length) expect(e.childNodes.length === 1 && e.firstChild!.nodeType === Node.TEXT_NODE, `${e.outerHTML} chỉ chứa đúng một đoạn chữ`).toBe(true)
  })
}

test('tong_quan_co_thanh_va_ngay', async () => {
  await boot()
  await KHUNG[0]![1](undefined as unknown as User)
  await yen()
  // Biểu đồ Trạng thái tồn kho là thanh ngang: thanh xếp chồng và thanh nhỏ ở từng dòng.
  expect(truoc().querySelector('.stc__bar[data-vfx-thanh="x"]')).not.toBeNull()
  expect(truoc().querySelector('.stc__mini > i[data-vfx-thanh="x"]')).not.toBeNull()
  expect(truoc().querySelector('[data-vfx="ngay"]')).not.toBeNull()
})

test('ton_kho_va_ket_qua_co_ma', async () => {
  const user = await boot()
  await KHUNG[1]![1](user)
  await yen()
  expect(Array.from(truoc().querySelectorAll('[data-vfx="ma"]')).map((e) => e.textContent)).toContain('MV520G1-4T0.75B')
  await user.click(nav(/^Tồn kho/))
  await within(truoc() as HTMLElement).findByText(fx.stockPage.items[0]!.model)
  await yen()
  const ma = Array.from(truoc().querySelectorAll('[data-vfx="ma"]')).map((e) => e.textContent)
  expect(ma).toEqual(expect.arrayContaining(fx.stockPage.items.map((i) => i.model)))
})
