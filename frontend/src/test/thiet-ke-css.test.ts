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

/** Bộ token sau khi gộp bảng gốc với khối riêng của thiết kế, bản nền sáng hoặc tối. */
function bang(id: DesignId, toi: boolean): Record<string, string> {
  const css = DESIGNS[id].css ? docFile(id) : TOKENS
  const g = `:root[data-design="${id}"]`
  const goc = khoi(TOKENS, ':root')!
  if (!toi) return { ...goc, ...khoi(css, g)! }
  return { ...goc, ...khoi(TOKENS, "[data-theme='dark']")!, ...khoi(css, g)!, ...khoi(css, `${g}[data-theme="dark"]`)! }
}
const BE_MAT = ['--panel-a', '--panel-b', '--raise', '--raise-2']
const CHU_CO_NGHIA = ['--ok', '--warn', '--err', '--kin', '--b-tengen', '--b-megmeet', '--b-shizuma', '--b-hao', '--b-other']
/** Mọi chữ, gồm nhãn trạng thái và nhãn hãng, đọc được trên bốn bề mặt có chữ. */
function kiemBonBeMat(id: DesignId) {
  for (const toi of [false, true]) {
    const t = bang(id, toi)
    for (const chu of ['--tx', '--tx-2', '--tx-3', '--sakura', ...CHU_CO_NGHIA]) {
      for (const nen of BE_MAT) {
        expect(tuongPhan(t[chu], t[nen]), `${id} ${toi ? 'tối' : 'sáng'}: ${chu} trên ${nen}`).toBeGreaterThanOrEqual(4.5)
      }
    }
    expect(tuongPhan(t['--sakura-ink'], t['--sakura-btn']), `${id}: chữ nút chính`).toBeGreaterThanOrEqual(4.5)
  }
}

describe('File thiết kế', () => {
  it('moi_thiet_ke_co_file_va_ba_khoi', () => {
    expect(COS).toEqual(['kinh', 'hoanghon', 'dongthau', 'anhtrang', 'tinhvan', 'lamtinh'])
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
    const bo = COS.flatMap((id) =>
      [[`${id} sáng`, bang(id, false)], [`${id} tối`, bang(id, true)]] as [string, Record<string, string>][])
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

describe('Nhóm Thiên hà', () => {
  it('moi_chu_doc_duoc_tren_bon_be_mat', () => {
    kiemBonBeMat('tinhvan')
    kiemBonBeMat('lamtinh')
  })

  it('chu_thuong_hieu_doc_duoc_tren_anh_thien_ha', () => {
    // Ảnh tối ở cả hai nền. Vùng chữ góc trên trái: phân vị 90 ở cửa sổ sáng nhất trong sáu cỡ đã đo.
    const NEN = '#2c1e4a'
    for (const id of ['tinhvan', 'lamtinh'] as DesignId[]) {
      for (const toi of [false, true]) {
        for (const t of ['--mark-tx', '--mark-tx-2']) {
          expect(tuongPhan(bang(id, toi)[t], NEN), `${id} ${toi} ${t}`).toBeGreaterThanOrEqual(4.5)
        }
      }
    }
  })

  it('den_bat_va_hai_ban_khac_mau', () => {
    const [tv, lt] = [bang('tinhvan', true), bang('lamtinh', true)]
    for (const t of [tv, lt]) expect(t['--lamp-on']).toBe('1')
    for (const ten of ['--lamp', '--sakura', '--rim-1', '--rim-s', '--panel-a']) expect(tv[ten], ten).not.toBe(lt[ten])
    // Chỉ Tinh vân có nhịp thở; hoạ tiết của cả hai chỉ quay ở mặt trước, không quay trên điện thoại.
    expect(docFile('tinhvan')).toContain('animation: pp-tho')
    expect(docFile('lamtinh')).not.toContain('pp-tho')
    for (const id of ['tinhvan', 'lamtinh'] as DesignId[]) {
      expect(docFile(id)).toContain(`:root[data-design="${id}"] .drum:not(.is-narrow) .face.is-front .orn .orn__quay { animation-play-state: running; }`)
    }
  })
})

describe('Cơ bản đen và trắng tuyệt đối', () => {
  const G = ':root[data-design="coban"]'

  it('nen_panel_card_den_trang_va_nut_theo_mau_chu', () => {
    for (const [toi, nen, chu] of [[false, '#ffffff', '#000000'], [true, '#000000', '#ffffff']] as const) {
      const t = bang('coban', toi)
      expect(t['--ink-0']).toBe(nen)
      for (const m of ['--panel-a', '--panel-b', '--raise', '--sakura-ink']) expect(rgb(t[m]), m).toEqual(rgb(nen))
      // Nút, icon panel, viền chọn cùng một màu với chữ.
      for (const m of ['--tx', '--sakura', '--sakura-btn']) expect(t[m], m).toBe(chu)
      expect(t['--nav-tx']).toBe('var(--tx)')
      expect(t['--nut-tx']).toBe('var(--tx)')
      expect(t['--scrim']).toBe('transparent')
      expect(t['--sheen']).toBe('transparent')
      expect(t['--hover-fx']).toBe('opacity(.8)')
    }
  })

  it('card_va_hop_noi_duc_du_keo_thanh_trong_suot', () => {
    const LOP = ':is(.card, .dial__pop, .fsheet, .isheet)'
    for (const [dau, nen] of [[`${G} ${LOP}`, 'rgb(255 255 255)'], [`${G}[data-theme="dark"] ${LOP}`, 'rgb(0 0 0)']]) {
      expect(khoi(TOKENS, dau), dau).toEqual({ '--panel-a': nen, '--panel-b': nen })
    }
  })

  it('moi_chu_doc_duoc_tren_bon_be_mat', () => kiemBonBeMat('coban'))

  it('o_mau_xem_truoc_trang_vien_den_va_den_vien_trang', () => {
    const [s, t] = [bang('coban', false), bang('coban', true)]
    expect([s['--sw-coban-a'], s['--sw-coban-b'], s['--sw-coban-line']]).toEqual(['#ffffff', '#ffffff', '#000000'])
    expect([t['--sw-coban-a'], t['--sw-coban-b'], t['--sw-coban-line']]).toEqual(['#000000', '#000000', '#ffffff'])
  })

  it('bang_goc_giu_nguyen_cho_cac_thiet_ke_khac', () => {
    // Khối Cơ bản nằm sau và tách khỏi bảng gốc; thiết kế có file riêng không thừa hưởng gì từ nó.
    expect(TOKENS.indexOf(G)).toBeGreaterThan(TOKENS.indexOf("[data-theme='dark'] {"))
    const r = khoi(TOKENS, ':root')!
    expect(r['--hover-fx']).toBe('brightness(1.08)')
    expect(r['--nut-tx']).toBe('var(--tx-3)')
    for (const id of COS) for (const t of ['--hover-fx', '--nut-tx']) expect(docFile(id), `${id} ${t}`).not.toContain(`${t}:`)
  })

  it('nut_phu_va_nut_chinh_dung_token', () => {
    const PHU: [string, string][] = [
      ['cockpit/sizedial.css', '.dial__btn'], ['cockpit/sizedial.css', '.dial__x'], ['cockpit/drum.css', '.panel__clear'],
      ['features/todo/todo.css', '.todo__ib'], ['app/shell.css', '.search__x'], ['components/toasts.css', '.toast__x'],
      ['features/issues/issues.css', '.isheet__x'], ['features/search/export.css', '.xp__x'], ['features/search/card.css', '.card__x'],
    ]
    for (const [f, lop] of PHU) {
      const than = luat(readFileSync(join(FE, 'src', f), 'utf-8')).find((l) => l.dau === lop)?.than
      expect(than, `${f} ${lop}`).toMatch(/(^|[;\s])color: var\(--nut-tx\)/)
    }
    for (const [f, lop] of [['app/shell.css', '.btn--go'], ['features/todo/todo.css', '.todo__btn--pri']]) {
      const than = luat(readFileSync(join(FE, 'src', f), 'utf-8')).find((l) => l.dau === `${lop}:hover:not(:disabled)`)?.than
      expect(than, `${f} ${lop}`).toContain('filter: var(--hover-fx)')
    }
  })
})

describe('Token của bảng gốc', () => {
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
    // Nền của bảng gốc: sáng 90%, tối 10% (HSL). Lớp phủ tối cùng màu nền nên không kéo nền tối đi.
    expect(r['--ink-0']).toBe('#e4e0eb')
    expect(toi['--ink-0']).toBe('#150f24')
    expect(toi['--scrim']).toBe('rgb(21 15 36 / .58)')
    expect(toi['--lamp-boost']).toBe('1')
  })
})
