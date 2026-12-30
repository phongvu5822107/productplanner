/** Thiết kế trên giao diện: vỏ panel, hoạ tiết, khung kim loại (Task 3), icon, đèn,
 *  chuyển động (Task 4), ảnh nền (Task 7). */
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '@/app/App'
import { seedSettings } from '@/services/storage'
import { installServer } from './server'
import { mucChonKhung, nutChonKhung, setNarrow } from './narrow'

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
    expect(document.querySelectorAll('#pp-tinh')).toHaveLength(1)
  })

  it('hoa_tiet_theo_thiet_ke', async () => {
    const ca: [string, string | null, boolean][] = [
      ['hoanghon', 'orn--canh-roi', false],
      ['dongthau', 'orn--banh-rang', true],
      ['anhtrang', 'orn--thien-van', true],
      ['tinhvan', 'orn--thien-ha', false],
      ['lamtinh', 'orn--lam-tinh', false],
      ['coban', null, false],
    ]
    for (const [id, lop, khung] of ca) {
      const { unmount } = await boot(id)
      for (const p of panels()) {
        if (lop) expect(p.querySelectorAll(`.${lop}`), id).toHaveLength(1)
        else expect(p.querySelector('.orn'), id).toBeNull()
        expect(!!p.querySelector('.bezel') && !!p.querySelector('.rivets'), id).toBe(khung)
      }
      if (id === 'dongthau') expect(panels()[0].querySelectorAll('.orn--banh-rang .orn__quay')).toHaveLength(3)
      if (id === 'tinhvan') expect(panels()[0].querySelectorAll('.orn--thien-ha .orn__quay')).toHaveLength(1)
      if (id === 'lamtinh') expect(panels()[0].querySelectorAll('.orn--lam-tinh .orn__quay')).toHaveLength(2)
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

  it('lop_trang_tri_khong_trung_lop_toan_cuc', async () => {
    // `.spin` của nút Clone (shell.css) từng lọt vào nhóm bánh răng: mọi mặt bên quay 900ms.
    // Mọi tên lớp dùng trong hoạ tiết và khung chỉ được có luật trong khung.css.
    const ten = new Set<string>()
    for (const id of ['kinh', 'hoanghon', 'dongthau', 'anhtrang', 'tinhvan', 'lamtinh']) {
      const r = await boot(id)
      for (const el of document.querySelectorAll('.face .orn, .face .orn *, .face .bezel, .face .rivets')) {
        for (const c of el.classList) ten.add(c)
      }
      r.unmount()
    }
    expect(ten.size).toBeGreaterThan(5)
    const khac = (readdirSync(SRC, { recursive: true }) as string[])
      .filter((f) => f.endsWith('.css') && !f.endsWith('khung.css'))
    expect(khac.length).toBeGreaterThan(10)
    for (const f of khac) {
      const sach = read(f).replace(/\/\*[\s\S]*?\*\//g, '')
      for (const c of ten) {
        expect(sach, `${f} có luật cho .${c}`).not.toMatch(new RegExp(`\\.${c.replace(/[-]/g, '\\-')}(?![\\w-])`))
      }
    }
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

/** Tên icon Phosphor theo thứ tự khung trong trống (Tổng quan … Review). */
const TEN = ['SquaresFour', 'ListMagnifyingGlass', 'ClockCounterClockwise', 'Warehouse',
  'ListChecks', 'TreeStructure', 'ClipboardText']
const nutThanh = () => within(screen.getByRole('navigation', { name: 'Chuyển khung' })).getAllByRole('button')
const matTruoc = () => document.querySelector<HTMLElement>('.face.is-front')!
const LOP_CD = '.cd, .cd-canh, .cd-quang'

describe('Icon, đèn và chuyển động', () => {
  it('icon_tren_nut_danh_sach_va_tieu_de', async () => {
    const { unmount } = await boot('kinh')
    const nut = nutThanh()
    expect(nut).toHaveLength(7)
    expect(nut[0]).toHaveAttribute('aria-current', 'true')
    nut.forEach((b, i) => {
      const svg = b.querySelector('svg[data-icon]')
      expect(svg?.getAttribute('data-icon'), `nút ${i}`).toBe(TEN[i])
      expect(svg).toHaveAttribute('aria-hidden', 'true')
      expect(svg).toHaveAttribute('data-weight', i === 0 ? 'fill' : 'regular')
      expect(b.getAttribute('aria-current'), `nút ${i}`).toBe(i === 0 ? 'true' : null)
    })
    // Icon aria-hidden nên tên truy cập của nút giữ nguyên.
    const thanh = within(screen.getByRole('navigation', { name: 'Chuyển khung' }))
    for (const ten of ['Tổng quan', 'Lịch sử', 'BOM', 'Review']) {
      expect(thanh.getByRole('button', { name: ten })).toBeInTheDocument()
    }
    panels().forEach((p, i) => {
      const ic = p.querySelector('.panel__hd .panel__ic')
      expect(ic?.getAttribute('data-icon'), `panel ${i}`).toBe(TEN[i])
      expect(ic?.querySelector('svg')).toHaveAttribute('data-weight', 'fill')
      expect(ic?.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    })
    unmount()

    for (const [id, w] of [['dongthau', 'duotone'], ['tinhvan', 'duotone'], ['coban', 'regular']] as const) {
      const r = await boot(id)
      const svgs = [...document.querySelectorAll('.drum__nav svg[data-icon], .panel__ic svg')]
      expect(svgs, id).toHaveLength(14)
      for (const svg of svgs) expect(svg.getAttribute('data-weight'), id).toBe(w)
      r.unmount()
    }

    // Lam tinh tô đặc nút đang chọn, như Kính hoa.
    await boot('lamtinh')
    expect(nutThanh().map((b) => b.querySelector('svg')?.getAttribute('data-weight')))
      .toEqual(['fill', ...Array(6).fill('regular')])
  })

  it('icon_trong_chon_khung', async () => {
    setNarrow(true)
    const user = userEvent.setup()
    await boot('kinh')
    const nut = nutChonKhung()
    expect(nut.querySelector('svg[data-icon]')).toHaveAttribute('data-icon', 'SquaresFour')
    expect(nut.querySelector('svg[data-icon]')).toHaveAttribute('data-weight', 'fill')
    await user.click(nut)
    const muc = mucChonKhung()
    // Màn hẹp không có BOM.
    expect(muc.map((m) => m.querySelector('svg[data-icon]')?.getAttribute('data-icon')))
      .toEqual(['SquaresFour', 'ListMagnifyingGlass', 'ClockCounterClockwise', 'Warehouse', 'ListChecks', 'ClipboardText'])
    muc.forEach((m, i) => {
      expect(m.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
      expect(m.querySelector('svg')).toHaveAttribute('data-weight', i === 0 ? 'fill' : 'regular')
    })
  })

  it('lop_chuyen_dong_chi_o_mat_truoc', async () => {
    const user = userEvent.setup()
    let r = await boot('kinh')
    expect(matTruoc().querySelector('.cd-canh')?.querySelectorAll('i')).toHaveLength(4)
    expect(matTruoc().querySelector('.cd--vien')).not.toBeNull()
    expect(document.querySelectorAll('.cd-canh')).toHaveLength(1)
    for (const el of document.querySelectorAll(LOP_CD)) expect(el).toHaveAttribute('aria-hidden', 'true')
    // Xoay sang khung khác: lớp đi theo mặt trước, vẫn chỉ một bản.
    await user.click(screen.getByRole('button', { name: 'Lịch sử' }))
    expect(matTruoc().dataset.slot).toBe('2')
    expect(matTruoc().querySelector('.cd-canh')).not.toBeNull()
    expect(document.querySelectorAll('.cd-canh')).toHaveLength(1)
    r.unmount()

    r = await boot('hoanghon')
    expect(matTruoc().querySelector('.cd-quang')).not.toBeNull()
    expect(matTruoc().querySelector('.cd--vet')).not.toBeNull()
    // Vành và quầng đều có lớp xoay bên trong.
    expect(matTruoc().querySelectorAll('.cd--vet > i')).toHaveLength(2)
    expect(document.querySelector('.cd-canh')).toBeNull()
    expect(document.querySelectorAll('.face:not(.is-front) :is(.cd, .cd-canh, .cd-quang)')).toHaveLength(0)
    r.unmount()

    r = await boot('tinhvan')
    expect(matTruoc().querySelectorAll('.cd--vet > i')).toHaveLength(2)
    expect(document.querySelector('.cd-canh')).toBeNull()
    r.unmount()

    // Sao trôi: cùng đường chạy với cánh hoa, thêm lớp đổi hình.
    r = await boot('lamtinh')
    expect(matTruoc().querySelectorAll('.cd-canh.cd-canh--sao > i')).toHaveLength(4)
    expect(matTruoc().querySelector('.cd--vien')).not.toBeNull()
    expect(document.querySelectorAll('.cd-canh')).toHaveLength(1)
    for (const el of document.querySelectorAll(LOP_CD)) expect(el).toHaveAttribute('aria-hidden', 'true')
    r.unmount()

    for (const id of ['dongthau', 'coban']) {
      r = await boot(id)
      expect(document.querySelector(LOP_CD), id).toBeNull()
      r.unmount()
    }

    setNarrow(true)
    r = await boot('kinh')
    expect(document.querySelector(LOP_CD), 'màn hẹp').toBeNull()
    r.unmount()
  })

  it('den_chay_theo_token', () => {
    const drum = read('cockpit/drum.css')
    const i = drum.indexOf('.dnav {')
    expect(i).toBeGreaterThanOrEqual(0)
    const dnav = drum.slice(i, drum.indexOf('}', i))
    expect(dnav).toContain('var(--lamp-on)')
    expect(dnav).toContain('var(--lamp-i)')
    const khoi = [...drum.matchAll(/([^{}]*\.dnav[^{}]*)\{([^}]*)\}/g)]
    expect(khoi.length).toBeGreaterThan(3)
    for (const [, sel, body] of khoi) {
      expect(body, sel.trim()).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i)
    }
    // Nhịp thở chỉ đổi opacity của lớp quầng (::after) — không vẽ lại bóng mỗi khung hình
    // (rust/tests/mau_sac.rs: keyframes chỉ được animate transform/opacity).
    const tho = /@keyframes\s+pp-tho\s*\{((?:[^{}]*\{[^}]*\})*)\s*\}/.exec(drum)
    expect(tho, '@keyframes pp-tho').not.toBeNull()
    expect(tho![1]).toMatch(/opacity:\s*\.55/)
    expect(tho![1]).not.toMatch(/--breath/)
    expect(drum).toMatch(/\.dnav::after,\s*\.chon__nut::after\s*\{[^}]*box-shadow:\s*var\(--lamp-glow\)/)
    expect(drum).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[^@]*\.dnav::after,\s*\.chon__nut::after\s*\{\s*animation:\s*none\s*!important/)
    const cd = read('cockpit/chuyendong.css')
    // Vệt sáng xoay bằng transform (rotate), không animate biến góc.
    expect(cd).toMatch(/@keyframes\s+pp-vet\s*\{\s*to\s*\{\s*rotate:\s*360deg/)
    expect(cd).not.toMatch(/@property\s+--a\b/)
    expect(cd).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[^@]*animation:\s*none/)
  })
})

describe('Ảnh nền theo thiết kế', () => {
  it('nen_theo_nhom_thiet_ke', async () => {
    const ca: [string, string][] = [
      ['kinh', 'bg/sakura.webp'], ['hoanghon', 'bg/sakura.webp'],
      ['dongthau', 'bg/steampunk.webp'], ['anhtrang', 'bg/steampunk.webp'],
      ['tinhvan', 'bg/thienha.webp'], ['lamtinh', 'bg/thienha.webp'],
    ]
    for (const [id, nen] of ca) {
      const r = await boot(id)
      const img = document.querySelector('img.bg__media')
      expect(img?.getAttribute('src'), id).toBe(nen)
      expect(img).toHaveAttribute('alt', '')
      expect(document.querySelector('.bg__grid')).toBeNull()
      r.unmount()
    }
  })

  it('co_ban_ve_luoi_khong_anh', async () => {
    const { container } = await boot('coban')
    const bg = container.querySelector('.bg')!
    expect(bg.querySelector('img')).toBeNull()
    for (const lop of ['.bg__grid', '.bg__scrim', '.bg__vig']) {
      expect(bg.querySelector(lop)).toBeInTheDocument()
    }
  })

  it('doi_tu_co_ban_sang_kinh_het_luoi_va_ghi_chu_lam_mo', async () => {
    const { container } = await boot('coban')
    const bg = container.querySelector('.bg')!
    fireEvent.click(screen.getByRole('button', { name: 'Cài đặt' }))
    const ghiChu = 'Không áp dụng cho nền lưới'
    expect(screen.getByText(ghiChu)).toBeInTheDocument()
    expect(bg.querySelector('.bg__grid')).toBeInTheDocument()
    fireEvent.change(screen.getByRole('combobox', { name: 'Thiết kế' }), { target: { value: 'kinh' } })
    await act(async () => {
      document.querySelector('link[data-design-css="kinh"]')!.dispatchEvent(new Event('load'))
    })
    expect(bg.querySelector('img')).toHaveAttribute('src', 'bg/sakura.webp')
    expect(bg.querySelector('.bg__grid')).toBeNull()
    expect(screen.queryByText(ghiChu)).toBeNull()
  })
})
