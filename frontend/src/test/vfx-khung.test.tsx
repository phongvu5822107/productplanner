/** Hiệu ứng chuyển app (spec 2026-12-18): Product Planner đánh dấu vai trò skeleton và báo sẵn sàng. */
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import { App } from '@/app/App'
import { sanSang } from '@chung/chuyen-app'
import { installServer } from './server'

vi.mock('@chung/chuyen-app', async (goc) => ({ ...(await goc<typeof import('@chung/chuyen-app')>()), sanSang: vi.fn() }))

beforeEach(() => { installServer(); vi.mocked(sanSang).mockClear() })

async function boot() {
  render(<App />)
  await screen.findByRole('button', { name: /^Clone$/i })
}
const nutKhung = () => within(screen.getByRole('navigation', { name: 'Chuyển khung' })).getAllByRole('button')
const dem = (v: string) => document.querySelectorAll(`[data-vfx-khoi="${v}"]`).length

test('vai_tro_skeleton', async () => {
  await boot()
  for (const v of ['0', '2', '4', '5']) expect(dem(v), `vai trò ${v}`).toBe(1)
  expect(document.querySelector('header.top')).toHaveAttribute('data-vfx-khoi', '0')
  expect(document.querySelector('.search')).toHaveAttribute('data-vfx-khoi', '5')
  expect(document.querySelector('nav.drum__nav')).toHaveAttribute('data-vfx-khoi', '4')
  expect(document.querySelector('.face.is-front')).toHaveAttribute('data-vfx-khoi', '2')
  expect(document.querySelector('.face.is-front section.panel')).toHaveAttribute('data-vfx-khoi-con', '8')
  fireEvent.click(nutKhung()[2]!)
  await waitFor(() => expect(dem('1')).toBe(1))
  expect(dem('3')).toBe(1)
  const front = Number(document.querySelector('.face.is-front')!.getAttribute('data-slot'))
  expect(document.querySelector('[data-vfx-khoi="1"]')).toHaveAttribute('data-slot', String(front - 1))
  expect(document.querySelector('[data-vfx-khoi="3"]')).toHaveAttribute('data-slot', String(front + 1))
})

test('mat_ben_tinh', async () => {
  await boot()
  const mat = Array.from(document.querySelectorAll('.face'))
  expect(mat.length).toBeGreaterThan(1)
  for (const f of mat) {
    expect(f.hasAttribute('data-vfx-tinh')).toBe(!f.classList.contains('is-front'))
    // Mặt không ở trước không góp khối trong cho skeleton (khối trong lấy ở panel đang xem).
    expect(f.hasAttribute('data-vfx-khoi-bo')).toBe(!f.classList.contains('is-front'))
  }
})

test('bung_khong_co_mat_ben', async () => {
  await boot()
  fireEvent.click(nutKhung()[2]!)
  await waitFor(() => expect(dem('3')).toBe(1))
  fireEvent.click(nutKhung()[2]!)
  await waitFor(() => expect(document.querySelector('.drum__rig.is-blown')).not.toBeNull())
  expect(dem('1')).toBe(0)
  expect(dem('3')).toBe(0)
})

test('san_sang_sau_boot', async () => {
  await boot()
  await waitFor(() => expect(sanSang).toHaveBeenCalledTimes(1))
  await new Promise((r) => setTimeout(r, 50))
  expect(sanSang).toHaveBeenCalledTimes(1)
})
