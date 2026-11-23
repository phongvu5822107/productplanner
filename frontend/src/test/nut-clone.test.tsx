import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { AppShell } from '@/app/AppShell'
import { AppProvider } from '@/app/store'
import { ToastRegion } from '@/components/Toasts'
import { api } from '@/services/api'
import { installServer, type FakeServer } from './server'
import { setNarrow } from './narrow'

const tenExcel = 'Chọn file Excel nguồn'
const tenNhom = 'Nguồn và clone'
const moi = 'D:\\Dữ liệu\\Product Master (copy).xlsx'
const dom = (globalThis as typeof globalThis & { jsdom: { reconfigure(o: { url: string }): void } }).jsdom
const url = window.location.href
let srv: FakeServer

beforeEach(() => { srv = installServer() })
afterEach(() => { dom.reconfigure({ url }) })

async function mo() {
  await act(async () => {
    render(<AppProvider><AppShell query="" onQuery={() => {}}><ToastRegion /></AppShell></AppProvider>)
  })
}
const excel = () => screen.getByRole('button', { name: tenExcel })
const clone = () => screen.getByRole('button', { name: 'Clone' })

// Giữ đúng một phản hồi giữa hai lần bấm, không phụ thuộc tốc độ máy chạy test.
function choPhanHoi(name: string) {
  const fetchGoc = globalThis.fetch
  let xong!: () => void
  const cho = new Promise<void>((resolve) => { xong = resolve })
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    const response = await fetchGoc(url, init)
    if (url === 'api/' + name) await cho
    return response
  })
  return () => act(async () => { xong() })
}

it('tai_may_co_hai_ngan', async () => {
  await mo()
  expect(screen.getByRole('group', { name: tenNhom })).toContainElement(clone())
  expect(excel()).toHaveAttribute('title', srv.source.path)
  expect(excel().querySelector('svg')).toHaveAttribute('width', '15')
})

it('title_khi_chua_co_nguon', async () => {
  srv.source.path = ''
  await mo()
  expect(excel()).toHaveAttribute('title', 'Chưa chọn file nguồn')
})

it.each([['tu_xa_khong_co_nut', false], ['dien_thoai_tu_xa_khong_co_nut', true]] as const)(
  '%s', async (_, hep) => {
    dom.reconfigure({ url: 'https://may.tail1234.ts.net/' })
    setNarrow(hep)
    await mo()
    expect(screen.queryByRole('group', { name: tenNhom })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Clone' })).toBeNull()
    expect(screen.queryByRole('button', { name: tenExcel })).toBeNull()
  })

it('bam_excel_ok', async () => {
  srv.source.pick = { path: moi, ok: true }
  const luuXong = choPhanHoi('set_source')
  await mo()
  fireEvent.click(excel())
  await waitFor(() => expect(srv.last('set_source')).toEqual({ source_path: moi }))
  expect(excel()).toHaveAttribute('aria-pressed', 'true')
  expect(excel()).toHaveClass('is-down')
  expect(clone()).toHaveAttribute('aria-pressed', 'false')
  expect(clone()).toHaveAttribute('aria-disabled', 'true')
  expect(clone()).not.toBeDisabled()
  expect(clone()).not.toHaveClass('is-down')
  await luuXong()
  expect(screen.getByText('Nguồn clone: Product Master (copy).xlsx')).toBeInTheDocument()
  expect(excel()).toHaveAttribute('title', moi)
  expect(excel()).not.toHaveClass('is-down')
  expect(srv.names()).not.toContain('clone_now')
})

it('bam_excel_loi', async () => {
  const error = "File không có sheet 'Master_Data'"
  srv.source.pick = { path: moi, ok: false, error }
  await mo()
  fireEvent.click(excel())
  expect((await screen.findByText(error)).closest('.toast')).toHaveClass('toast--warn')
  expect(excel()).toHaveAttribute('title', srv.source.path)
  expect(srv.names()).not.toContain('set_source')
  await expect(api.sourcePick()).resolves.toEqual(srv.source.pick)
})

it('bam_excel_huy', async () => {
  await mo()
  await act(async () => { fireEvent.click(excel()) })
  expect(srv.names()).toContain('source_pick')
  expect(srv.names()).not.toContain('set_source')
  expect(document.querySelector('.toast')).toBeNull()
  expect(excel()).toHaveAttribute('aria-pressed', 'false')
})

it('bam_excel_hai_lan_chi_goi_mot_lan', async () => {
  const xong = choPhanHoi('source_pick')
  await mo()
  const nut = excel()
  act(() => { nut.click(); nut.click() })
  expect(srv.names().filter((name) => name === 'source_pick')).toHaveLength(1)
  await xong()
})

it('dang_chon_bam_clone_khong_goi', async () => {
  const xong = choPhanHoi('source_pick')
  await mo()
  fireEvent.click(excel())
  fireEvent.click(clone())
  expect(srv.names()).not.toContain('clone_now')
  await xong()
})

it('dang_clone_clone_lom_excel_giu_nguyen', async () => {
  const xong = choPhanHoi('clone_now')
  await mo()
  fireEvent.click(clone())
  const dangClone = screen.getByRole('button', { name: 'Đang clone…' })
  expect(dangClone).toHaveClass('is-down')
  expect(dangClone).toHaveAttribute('aria-pressed', 'true')
  expect(dangClone).not.toBeDisabled()
  expect(excel()).toHaveAttribute('aria-pressed', 'false')
  expect(excel()).toHaveAttribute('aria-disabled', 'true')
  expect(excel()).not.toHaveClass('is-down')
  fireEvent.click(excel())
  expect(srv.names()).not.toContain('source_pick')
  await xong()
  expect(clone()).toHaveAttribute('aria-pressed', 'false')
})
