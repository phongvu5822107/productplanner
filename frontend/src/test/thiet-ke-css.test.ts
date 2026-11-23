/** File thiết kế và token Cơ bản (Task 2): cấu trúc, phạm vi, tài nguyên cục bộ, tương phản chữ. */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { DESIGN_IDS, DESIGNS, type DesignId } from '@/design/designs'

const FE = process.cwd()
const TOKENS = readFileSync(join(FE, 'src/styles/tokens.css'), 'utf-8')
const COS = DESIGN_IDS.filter((id) => DESIGNS[id].css) as DesignId[]
const docFile = (id: DesignId) => readFileSync(join(FE, 'public', DESIGNS[id].css!), 'utf-8')

interface Luat { dau: string; than: string }
/** Tách luật cấp ngoài cùng (bỏ chú thích); at-rule giữ nguyên thân. */
function luat(css: string): Luat[] {
  const s = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const out: Luat[] = []
  let sau = 0, sau2 = 0, sau3 = -1
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '{') { if (sau === 0) sau3 = i; sau++ }
    else if (s[i] === '}') {
      sau--
      if (sau === 0) { out.push({ dau: s.slice(sau2, sau3).trim(), than: s.slice(sau3 + 1, i) }); sau2 = i + 1 }
    }
  }
  return out
}
function bien(than: string): Record<string, string> {
  const o: Record<string, string> = {}
  for (const m of than.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) o[m[1]] = m[2].trim()
  return o
}
const khoi = (css: string, dau: string) => {
  const l = luat(css).find((x) => x.dau === dau)
  return l ? bien(l.than) : undefined
}

/** Màu → [r, g, b] (bỏ alpha: nền panel đo ở mức đục). */
function rgb(v: string): [number, number, number] {
  const hex = v.match(/^#([0-9a-f]{6})$/i)
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)) as [number, number, number]
  const fn = v.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i)
  if (fn) return [Number(fn[1]), Number(fn[2]), Number(fn[3])]
  throw new Error(`không đọc được màu: ${v}`)
}
function doSang([r, g, b]: [number, number, number]): number {
  const k = (c: number) => { const x = c / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }
  return 0.2126 * k(r) + 0.7152 * k(g) + 0.0722 * k(b)
}
function tuongPhan(a: string, b: string): number {
  const [x, y] = [doSang(rgb(a)), doSang(rgb(b))].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

describe('File thiết kế', () => {
  it('moi_thiet_ke_co_file_va_ba_khoi', () => {
    expect(COS).toEqual(['kinh', 'hoanghon', 'dongthau', 'anhtrang'])
    for (const id of COS) {
      const css = docFile(id)
      const dau = luat(css).map((l) => l.dau)
      const g = `:root[data-design="${id}"]`
      expect(dau, id).toContain(g)
      expect(dau, id).toContain(`${g}[data-theme="dark"]`)
      expect(dau, id).toContain(`${g} :is(.card, .dial__pop, .fsheet, .isheet)`)
      expect(dau, id).toContain(`${g}[data-theme="dark"] :is(.card, .dial__pop, .fsheet, .isheet)`)
    }
  })

  it('chi_dinh_nghia_lai_token_da_khai_bao', () => {
    const coSan = new Set([...TOKENS.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]))
    for (const id of COS) {
      for (const l of luat(docFile(id))) {
        if (l.dau.startsWith('@')) continue
        for (const ten of Object.keys(bien(l.than))) expect(coSan.has(ten), `${id}: ${ten}`).toBe(true)
      }
    }
  })

  it('moi_luat_kep_duoi_data_design', () => {
    for (const id of COS) {
      for (const l of luat(docFile(id))) {
        if (l.dau.startsWith('@font-face') || l.dau.startsWith('@keyframes')) continue
        for (const phan of l.dau.split(/,(?![^(]*\))/)) {
          expect(phan.trim().startsWith(`:root[data-design="${id}"]`), `${id}: ${l.dau}`).toBe(true)
        }
      }
    }
  })

  it('khong_goi_mang_va_phong_ton_tai', () => {
    for (const id of COS) {
      const css = docFile(id)
      expect(css, id).not.toMatch(/https?:\/\//)
      expect(css, id).not.toMatch(/@import/)
      for (const m of css.matchAll(/url\('([^']+)'\)/g)) {
        expect(m[1].startsWith('/fonts/'), `${id}: ${m[1]}`).toBe(true)
        expect(existsSync(join(FE, 'public', m[1])), `${id}: ${m[1]}`).toBe(true)
      }
    }
    expect(existsSync(join(FE, 'public/fonts/OFL-playfair-display.txt'))).toBe(true)
  })

  it('tuong_phan_dat_4_5', () => {
    const coBanSang = khoi(TOKENS, ':root')!
    const coBanToi = { ...coBanSang, ...khoi(TOKENS, "[data-theme='dark']")! }
    const bo: [string, Record<string, string>][] = [['coban sáng', coBanSang], ['coban tối', coBanToi]]
    for (const id of COS) {
      const css = docFile(id)
      const sang = { ...coBanSang, ...khoi(css, `:root[data-design="${id}"]`)! }
      const toi = { ...coBanToi, ...sang, ...khoi(css, `:root[data-design="${id}"][data-theme="dark"]`)! }
      bo.push([`${id} sáng`, sang], [`${id} tối`, toi])
    }
    for (const [ten, t] of bo) {
      for (const chu of ['--tx', '--tx-2', '--tx-3', '--sakura']) {
        for (const nen of ['--panel-b', '--raise']) {
          expect(tuongPhan(t[chu], t[nen]), `${ten}: ${chu} trên ${nen}`).toBeGreaterThanOrEqual(4.5)
        }
      }
      expect(tuongPhan(t['--lamp-ink'], t['--lamp-core']), `${ten}: chữ trên đèn`).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('Chữ nằm thẳng trên ảnh nền', () => {
  it('chu_thuong_hieu_doc_duoc_tren_anh_steampunk', () => {
    // Chữ "Product Planner / n SKU" ở góc trên trái không có nền riêng. Ảnh steampunk tối ở
    // cả hai chế độ: chỗ đó đo được trung bình #151312, phân vị 90 #201d1e.
    const NEN = '#201d1e'
    const coBan = khoi(TOKENS, ':root')!
    expect(coBan['--mark-tx']).toBe('var(--tx)')
    expect(coBan['--mark-tx-2']).toBe('var(--tx-3)')
    const shell = readFileSync(join(FE, 'src/app/shell.css'), 'utf-8')
    expect(shell).toMatch(/\.mark__n\s*\{[^}]*color:\s*var\(--mark-tx\)/)
    expect(shell).toMatch(/\.mark__n span\s*\{[^}]*color:\s*var\(--mark-tx-2\)/)
    for (const id of ['dongthau', 'anhtrang'] as DesignId[]) {
      const b = khoi(docFile(id), `:root[data-design="${id}"]`)!
      for (const t of ['--mark-tx', '--mark-tx-2']) {
        expect(b[t], `${id} ${t}`).toBeDefined()
        expect(tuongPhan(b[t], NEN), `${id} ${t}`).toBeGreaterThanOrEqual(4.5)
      }
    }
  })
})

describe('Token Cơ bản mới', () => {
  it('token_moi_co_gia_tri_co_ban', () => {
    const r = khoi(TOKENS, ':root')!
    const can = ['--panel-glow', '--panel-sun', '--shadow-rgb', '--shadow-a', '--inset-rgb', '--inset-a', '--scrim',
      '--nav-tx', '--orn', '--orn-2', '--rim-1', '--rim-2', '--rim-3', '--rim-s', '--rim-i',
      '--bezel-1', '--bezel-2', '--bezel-3', '--bezel-4', '--rivet-1', '--rivet-2', '--rivet-3',
      '--lamp', '--lamp-core', '--lamp-ink', '--lamp-halo', '--lamp-on', '--lamp-i', '--lamp-boost', '--lamp-hover-bg',
      '--title-font', '--title-size', '--title-weight']
    for (const id of DESIGN_IDS) can.push(`--sw-${id}-a`, `--sw-${id}-b`, `--sw-${id}-line`)
    for (const ten of can) expect(r[ten], ten).toBeDefined()
    expect(r['--lamp-on']).toBe('0')
    expect(r['--title-size']).toBe('12.5px')
    expect(r['--title-weight']).toBe('500')
    expect(r['--panel-glow']).toBe('none')
    const toi = khoi(TOKENS, "[data-theme='dark']")!
    // Nền Cơ bản: sáng 90%, tối 10% (HSL). Lớp phủ tối cùng màu nền nên không kéo nền tối đi.
    expect(r['--ink-0']).toBe('#e4e0eb')
    expect(toi['--ink-0']).toBe('#150f24')
    expect(toi['--scrim']).toBe('rgb(21 15 36 / .58)')
    expect(toi['--lamp-boost']).toBe('1')
  })
})
