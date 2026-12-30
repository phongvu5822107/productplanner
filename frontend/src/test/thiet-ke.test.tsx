/** Thiết kế giao diện: danh mục, nạp file thiết kế, trạng thái trong store (Task 1). */
import { readFileSync } from 'node:fs'
import { act, render, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProvider, useApp } from '@/app/store'
import { DESIGN_IDS, DESIGNS, NHOM_CAI_DAT, docThietKe, trongLuongIcon } from '@/design/designs'
import { daHong, datLaiLoader, kichHoatThietKe, taiThietKe } from '@/design/loader'
import { load, seedSettings } from '@/services/storage'
import { installServer } from './server'

beforeEach(() => { installServer() })
afterEach(() => { datLaiLoader(); vi.useRealTimers() })

const link = (id: string) => document.querySelector<HTMLLinkElement>(`link[data-design-css="${id}"]`)
const phat = (id: string, ev: 'load' | 'error') => {
  const l = link(id)
  if (!l) throw new Error(`không có link ${id}`)
  l.dispatchEvent(new Event(ev))
}

let ctx: ReturnType<typeof useApp>
function Probe() { ctx = useApp(); return null }
const moStore = () => render(<AppProvider><Probe /></AppProvider>)

describe('Danh mục thiết kế', () => {
  it('danh_muc_dung_bang_spec', () => {
    expect(DESIGN_IDS).toEqual(['kinh', 'hoanghon', 'dongthau', 'anhtrang', 'tinhvan', 'lamtinh', 'coban'])
    expect(NHOM_CAI_DAT.flatMap((n) => n.ids)).toEqual(DESIGN_IDS)
    expect(DESIGNS.kinh).toMatchObject({ ten: 'Kính hoa', nhom: 'Sakura', css: 'designs/kinh.css', nen: 'bg/sakura.webp',
      hoaTiet: 'canh-hoa', chuyenDong: 'canh-hoa-troi', khungKimLoai: false, icon: 'dac-khi-chon' })
    expect(DESIGNS.hoanghon).toMatchObject({ ten: 'Hoàng hôn', nhom: 'Sakura', css: 'designs/hoanghon.css', nen: 'bg/sakura.webp',
      hoaTiet: 'canh-roi', chuyenDong: 'vet-sang', khungKimLoai: false, icon: 'regular' })
    expect(DESIGNS.dongthau).toMatchObject({ ten: 'Vàng kim', nhom: 'Steampunk', css: 'designs/dongthau.css', nen: 'bg/steampunk.webp',
      hoaTiet: 'banh-rang', chuyenDong: 'co-khi', khungKimLoai: true, icon: 'duotone' })
    expect(DESIGNS.anhtrang).toMatchObject({ ten: 'Ánh trăng', nhom: 'Steampunk', css: 'designs/anhtrang.css', nen: 'bg/steampunk.webp',
      hoaTiet: 'thien-van', chuyenDong: 'vet-sang', khungKimLoai: true, icon: 'regular' })
    expect(DESIGNS.tinhvan).toMatchObject({ ten: 'Tinh vân', nhom: 'Thiên hà', css: 'designs/tinhvan.css', nen: 'bg/thienha.webp',
      hoaTiet: 'thien-ha', chuyenDong: 'vet-sang', khungKimLoai: false, icon: 'duotone' })
    expect(DESIGNS.lamtinh).toMatchObject({ ten: 'Lam tinh', nhom: 'Thiên hà', css: 'designs/lamtinh.css', nen: 'bg/thienha.webp',
      hoaTiet: 'lam-tinh', chuyenDong: 'sao-troi', khungKimLoai: false, icon: 'dac-khi-chon' })
    expect(DESIGNS.coban).toMatchObject({ ten: 'Cơ bản', nhom: null, css: null, nen: null,
      hoaTiet: null, chuyenDong: null, khungKimLoai: false, icon: 'regular' })
    expect(trongLuongIcon('dac-khi-chon', true)).toBe('fill')
    expect(trongLuongIcon('dac-khi-chon', false)).toBe('regular')
    expect(trongLuongIcon('duotone', false)).toBe('duotone')
  })

  it('doc_thiet_ke_mac_dinh_va_gia_tri_la', () => {
    seedSettings({})
    expect(docThietKe()).toBe('kinh')
    seedSettings({ 'ui.design': 'dongthau' })
    expect(docThietKe()).toBe('dongthau')
    seedSettings({ 'ui.design': 'lamtinh' })
    expect(docThietKe()).toBe('lamtinh')
    seedSettings({ 'ui.design': 'xyz' })
    expect(docThietKe()).toBe('kinh')
  })
})

describe('Nạp file thiết kế', () => {
  it('tai_thiet_ke_chen_link_cho_load', async () => {
    let xong: boolean | undefined
    const p = taiThietKe('kinh').then((v) => { xong = v })
    const l = link('kinh')
    expect(l).not.toBeNull()
    expect(l!.getAttribute('href')).toBe('designs/kinh.css')
    expect(l!.rel).toBe('stylesheet')
    await Promise.resolve()
    expect(xong).toBeUndefined()
    phat('kinh', 'load')
    await p
    expect(xong).toBe(true)
    expect(link('kinh')!.dataset.loaded).toBe('1')
  })

  it('tai_thiet_ke_loi_hoac_het_gio', async () => {
    const p = taiThietKe('kinh')
    phat('kinh', 'error')
    expect(await p).toBe(false)
    expect(link('kinh')).toBeNull()
    expect(daHong('kinh')).toBe(true)

    vi.useFakeTimers()
    const q = taiThietKe('hoanghon')
    vi.advanceTimersByTime(1500)
    expect(await q).toBe(false)
    expect(link('hoanghon')).toBeNull()
  })

  it('co_ban_khong_can_link', async () => {
    expect(await taiThietKe('coban')).toBe(true)
    expect(document.querySelector('link[data-design-css]')).toBeNull()
    const p = taiThietKe('kinh'); phat('kinh', 'load'); await p
    kichHoatThietKe('coban')
    expect(document.documentElement.dataset.design).toBe('coban')
    expect(document.querySelector('link[data-design-css]')).toBeNull()
  })

  it('kich_hoat_go_link_khac', async () => {
    const a = taiThietKe('kinh'); phat('kinh', 'load'); await a
    const b = taiThietKe('dongthau'); phat('dongthau', 'load'); await b
    kichHoatThietKe('dongthau')
    expect(document.documentElement.dataset.design).toBe('dongthau')
    expect(link('kinh')).toBeNull()
    expect(link('dongthau')).not.toBeNull()
  })
})

describe('Khung hình đầu đúng nền', () => {
  // Trình duyệt vẽ khung đầu khi CSS vừa về, trước khi main.tsx chạy: đặt nền trong JS của app thì nền đen mở ra bằng một
  // nháy sáng. Nên việc này nằm ở script nhúng thẳng trong <head>, sau chỗ server thay bằng window.__ppSettings.
  const goc = document.documentElement
  const HTML = readFileSync('index.html', 'utf-8')
  const [, ma] = /<meta name="pp-settings"[^>]*>\s*<script>([\s\S]*?)<\/script>/.exec(HTML) ?? []
  const chay = (s?: Record<string, unknown>) => { window.__ppSettings = s; new Function(ma)() }
  afterEach(() => { delete goc.dataset.theme; delete goc.dataset.design; delete window.__ppSettings })

  it('script_trong_head_truoc_file_cua_app', () => {
    expect(ma).toBeTruthy()
    expect(HTML.indexOf(ma)).toBeLessThan(HTML.indexOf('</head>'))
  })

  it('dat_nen_va_dat_luon_co_ban', () => {
    chay({ 'ui.theme': 'dark', 'ui.design': 'coban' })
    expect([goc.dataset.theme, goc.dataset.design]).toEqual(['dark', 'coban'])
  })

  it('chua_luu_gi_thi_nen_sang_va_cho_file_thiet_ke', () => {
    chay({ 'ui.design': 'anhtrang' })
    expect([goc.dataset.theme, goc.dataset.design]).toEqual(['light', undefined])
    chay(undefined) // Vite dev: không có server nhúng setting
    expect([goc.dataset.theme, goc.dataset.design]).toEqual(['light', undefined])
  })

  it('store_dat_truoc_khi_ve', () => {
    expect(readFileSync('src/app/store.tsx', 'utf-8')).toMatch(/useLayoutEffect\(\(\) => \{\s*document\.documentElement\.dataset\.theme = theme/)
  })
})

describe('Thiết kế trong store', () => {
  it('chon_hai_lan_lien_tiep_cai_sau_thang', async () => {
    moStore()
    let p1!: Promise<boolean>, p2!: Promise<boolean>
    act(() => { p1 = ctx.setDesign('dongthau'); p2 = ctx.setDesign('anhtrang') })
    await act(async () => { phat('anhtrang', 'load'); await p2 })
    await act(async () => {
      link('dongthau')?.dispatchEvent(new Event('load'))
      await p1
    })
    expect(ctx.design).toBe('anhtrang')
    expect(document.documentElement.dataset.design).toBe('anhtrang')
    expect(load('design', '')).toBe('anhtrang')
  })

  it('doi_thiet_ke_loi_bao_va_giu_nguyen', async () => {
    moStore()
    const truoc = ctx.design
    let p!: Promise<boolean>
    act(() => { p = ctx.setDesign('hoanghon') })
    let kq: boolean | undefined
    await act(async () => { phat('hoanghon', 'error'); kq = await p })
    expect(kq).toBe(false)
    expect(ctx.design).toBe(truoc)
    expect(load('design', 'chua-luu')).toBe('chua-luu')
    expect(ctx.toasts.some((t) => t.text === 'Không tải được thiết kế Hoàng hôn')).toBe(true)
  })

  it('mo_app_file_hong_ve_bang_co_ban', async () => {
    seedSettings({ 'ui.design': 'dongthau' })
    const p = taiThietKe('dongthau'); phat('dongthau', 'error'); await p
    moStore()
    expect(ctx.design).toBe('coban')
    await waitFor(() => expect(document.documentElement.dataset.design).toBe('coban'))
  })

  it('wheel_speed_doc_va_luu', () => {
    seedSettings({})
    moStore()
    expect(ctx.wheelSpeed).toBe(4)
    act(() => ctx.setWheelSpeed(2, { flush: true }))
    expect(ctx.wheelSpeed).toBe(2)
    expect(load('wheelSpeed', 0)).toBe(2)
  })

  it('wheel_speed_gia_tri_la_ve_mac_dinh', () => {
    seedSettings({ 'ui.wheelSpeed': 9 })
    moStore()
    expect(ctx.wheelSpeed).toBe(4)
  })
})
