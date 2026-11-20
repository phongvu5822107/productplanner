/** Thiết kế trên giao diện: vỏ panel, hoạ tiết, khung kim loại (Task 3), icon, đèn,
 *  chuyển động (Task 4), ảnh nền (Task 7). */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '@/app/App'
import { seedSettings } from '@/services/storage'
import { installServer } from './server'

const SRC = join(process.cwd(), 'src')
const read = (rel: string) => readFileSync(join(SRC, rel), 'utf-8')

beforeEach(() => { installServer() })

async function boot(design: string) {
  seedSettings({ 'ui.design': design })
  const r = render(<App />)
  await screen.findByRole('button', { name: /^Clone$/i })
  return r
}
const panels = () => [...document.querySelectorAll<HTMLElement>('.face > .panel')]

describe('Vỏ panel và hoạ tiết', () => {
  it('bay_panel_dung_vo_panel', async () => {
    await boot('kinh')
    const ps = panels()
    expect(ps).toHaveLength(7)
    for (const p of ps) expect(p.querySelectorAll('.orn--canh-hoa')).toHaveLength(1)
    // Định nghĩa SVG dùng chung chỉ có một bản trong trang.
    expect(document.querySelectorAll('#pp-canh')).toHaveLength(1)
    expect(document.querySelectorAll('#pp-dong')).toHaveLength(1)
  })

  it('hoa_tiet_theo_thiet_ke', async () => {
    const ca: [string, string | null, boolean][] = [
      ['hoanghon', 'orn--canh-roi', false],
      ['dongthau', 'orn--banh-rang', true],
      ['anhtrang', 'orn--thien-van', true],
      ['coban', null, false],
    ]
    for (const [id, lop, khung] of ca) {
      const { unmount } = await boot(id)
      for (const p of panels()) {
        if (lop) expect(p.querySelectorAll(`.${lop}`), id).toHaveLength(1)
        else expect(p.querySelector('.orn'), id).toBeNull()
        expect(!!p.querySelector('.bezel') && !!p.querySelector('.rivets'), id).toBe(khung)
      }
      if (id === 'dongthau') expect(panels()[0].querySelectorAll('.orn--banh-rang .spin')).toHaveLength(3)
      unmount()
    }
  })

  it('trang_tri_tan_theo_panel_op', () => {
    const k = read('components/khung.css')
    for (const sel of ['.orn', '.bezel', '.rivets']) {
      const m = k.match(new RegExp(`(^|\\n)[^{}]*\\${sel}[^{}]*\\{([^}]*)\\}`))
      expect(m, sel).not.toBeNull()
    }
    expect(k).toMatch(/\.orn\s*\{[^}]*opacity:\s*var\(--panel-op\)/)
    expect(k).toMatch(/\.bezel,\s*\.rivets\s*\{[^}]*opacity:\s*var\(--panel-op\)/)
    const drum = read('cockpit/drum.css')
    const i = drum.indexOf('.panel {')
    const khoi = drum.slice(i, drum.indexOf('}', i))
    expect(khoi).not.toMatch(/(^|[^-])opacity\s*:/)
  })

  it('trang_tri_khong_bat_chuot', async () => {
    await boot('dongthau')
    for (const el of document.querySelectorAll('.face .orn, .face .bezel, .face .rivets')) {
      expect(el.getAttribute('aria-hidden')).toBe('true')
    }
    const k = read('components/khung.css')
    expect(k).toMatch(/\.orn\s*\{[^}]*pointer-events:\s*none/)
    expect(k).toMatch(/\.bezel,\s*\.rivets\s*\{[^}]*pointer-events:\s*none/)
  })
})
