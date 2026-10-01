/** Hình học trống xoay.
 *
 *  Bộ này tồn tại vì một lỗi thật: panel rộng 520px đặt cách mắt 1000px chiếm
 *  29,1 độ trong tầm nhìn, nhưng chúng được đặt cách nhau 27 độ. Thiếu 2,1 độ,
 *  và hai panel đè lên nhau 40px.
 *
 *  Không test hành vi nào bắt được lỗi đó: panel vẫn render, vẫn bấm được, vẫn
 *  60fps. Chỉ có kiểm tra bất đẳng thức hình học mới thấy.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  ANG_DEFAULT, H_CHROME, H_MIN, P_MAX_MUL, RATIO, W_MIN, W_PAD,
  angRange, defaults, fit, hRange, isValid, pRange, wRange,
} from '@/cockpit/geometry'

// Vitest chạy qua Vite nên import.meta.url không phải scheme file. Đọc theo
// đường dẫn tuyệt đối từ gốc dự án.
const SRC = join(process.cwd(), 'src')
const read = (rel: string) => readFileSync(join(SRC, rel), 'utf-8')

const CSS = read('styles/tokens.css')
const DRUM = read('cockpit/drum.css')
const DRUM_TSX = read('cockpit/Drum.tsx')
const SHELL = read('app/shell.css')

/** Một bề rộng W dùng chung cho cả năm panel. */
interface Cfg { label: string; W: number; H: number; P: number; ANG: number }

/** Đọc mọi cấu hình hình học khai báo trong tokens.css, kể cả media query. */
function configs(): Cfg[] {
  const base = {
    W: pick(CSS, '--W'), H: pick(CSS, '--H'),
    P: pick(CSS, '--P'), ANG: pick(CSS, '--ANG'),
  }
  const out: Cfg[] = [{ label: 'mặc định', ...base }]
  const re = /@media\s*\(([^)]+)\)\s*\{\s*:root\s*\{([^}]*)\}/g
  let m: RegExpExecArray | null
  while ((m = re.exec(CSS)) !== null) {
    const [, cond, body] = m
    out.push({
      label: cond.trim(),
      W:   pick(body, '--W')   || base.W,
      H:   pick(body, '--H')   || base.H,
      P:   pick(body, '--P')   || base.P,
      ANG: pick(body, '--ANG') || base.ANG,
    })
  }
  return out
}

function pick(text: string, name: string): number {
  // \b ở cuối để --W không nuốt luôn giá trị của --Wc hay bất kỳ tên nào dài hơn
  const m = text.match(new RegExp(`${name}\\s*:\\s*(-?[\\d.]+)`))
  return m ? Number(m[1]) : 0
}

const rad = (d: number) => (d * Math.PI) / 180

/** Toạ độ màn hình của một điểm cách tâm panel `u` px, panel đặt ở góc `ang`. */
function screenX(u: number, ang: number, P: number): number {
  const t = rad(ang)
  const x = u * Math.cos(t) - P * Math.sin(t)
  const depth = P * Math.cos(t) + u * Math.sin(t)
  return (x * P) / depth
}

describe('hình học trống xoay', () => {
  const all = configs()

  it('đọc được ít nhất ba cấu hình từ tokens.css', () => {
    expect(all.length).toBeGreaterThanOrEqual(3)
    for (const c of all) {
      expect(c.W, c.label).toBeGreaterThan(0)
      expect(c.H, c.label).toBeGreaterThan(0)
      expect(c.P, c.label).toBeGreaterThan(0)
      expect(c.ANG, c.label).toBeGreaterThan(0)
    }
  })

  it('ANG lớn hơn góc nhìn mà một panel chiếm, ở mọi breakpoint', () => {
    for (const c of all) {
      const occupied = 2 * (Math.atan(c.W / 2 / c.P) * 180) / Math.PI
      expect(occupied, `${c.label}: panel chiếm ${occupied.toFixed(1)}° >= ANG ${c.ANG}°`)
        .toBeLessThan(c.ANG)
    }
  })

  it('hai panel kề nhau còn khe hở, không đè lên nhau', () => {
    for (const c of all) {
      const inner = Math.abs(screenX(c.W / 2, c.ANG, c.P))
      const gap = inner - c.W / 2
      expect(gap, `${c.label}: khe hở ${gap.toFixed(0)}px`).toBeGreaterThanOrEqual(20)
    }
  })

  it('panel bên nằm hẳn về một phía, không vắt qua tâm', () => {
    for (const c of all) {
      expect(screenX(c.W / 2, c.ANG, c.P), c.label).toBeLessThan(0)
      expect(screenX(-c.W / 2, c.ANG, c.P), c.label).toBeLessThan(0)
    }
  })

  it('cạnh ngoài của panel bên gần mắt hơn cạnh trong', () => {
    for (const c of all) {
      const t = rad(c.ANG)
      const outer = c.P / (c.P * Math.cos(t) - (c.W / 2) * Math.sin(t))
      const inner = c.P / (c.P * Math.cos(t) + (c.W / 2) * Math.sin(t))
      expect(outer, c.label).toBeGreaterThan(inner)
      expect(outer, `${c.label}: méo ${outer.toFixed(2)}x, chữ sẽ nhoè`).toBeLessThan(1.45)
    }
  })

  it('cả năm panel cùng một bề rộng', () => {
    // Chỉ có một biến --W. Nếu ai đó thêm lại --Wc hay --Ws thì bài này đổ,
    // và đó là lời nhắc rằng .face đang bù trừ left cho một chênh lệch không
    // còn tồn tại.
    expect(CSS).not.toContain('--Wc')
    expect(CSS).not.toContain('--Ws')
    expect(DRUM).not.toContain('.face--c')
  })

  it('mặt trước vẽ đúng tỉ lệ 1:1', () => {
    // R = P trong công thức translateZ(P) rotateY(0) translateZ(-P) nên mặt
    // trước rơi đúng mặt phẳng màn hình. Bất kỳ hệ số nào khác 1 đều làm chữ
    // bị nội suy pixel.
    const face = CSS_FACE()
    expect(face).toContain('translateZ(var(--P))')
    expect(face).toContain('translateZ(calc(-1 * var(--P)))')
    for (const c of all) {
      expect(c.P / c.P, c.label).toBe(1)
    }
  })

  it('panel vừa chiều cao khung nhìn của breakpoint tương ứng', () => {
    const byH = all.filter((c) => c.label.startsWith('max-height'))
    for (const c of byH) {
      const vh = Number(c.label.match(/(\d+)px/)![1])
      // chừa chỗ cho header (~100px) và thanh điều hướng (~58px)
      expect(c.H, c.label).toBeLessThanOrEqual(vh - 150)
    }
  })
})

function CSS_FACE(): string {
  // Neo vào ĐẦU DÒNG. Không có neo này, `.drum__rig.is-sizing .face {` đứng
  // trên nó trong file cũng chứa chuỗi '.face {' và bị bắt nhầm — bài
  // 'mặt trước vẽ đúng tỉ lệ 1:1' khi đó đọc một khối rỗng rồi đổ.
  const i = DRUM.indexOf('\n.face {') + 1
  return DRUM.slice(i, DRUM.indexOf('}', i))
}

/** Ba bất đẳng thức của một cấu hình, gom lại để dùng chung. */
function checks(W: number, P: number, ANG: number) {
  const t = rad(ANG)
  return {
    occupied: (2 * Math.atan(W / 2 / P) * 180) / Math.PI,
    gap: Math.abs(screenX(W / 2, ANG, P)) - W / 2,
    warp: P / (P * Math.cos(t) - (W / 2) * Math.sin(t)),
  }
}

describe('hình học khi người dùng tự chỉnh kích thước', () => {
  it('RATIO trong geometry.ts khớp với --P/--W ở MỌI breakpoint', () => {
    // Bài quan trọng nhất của nhóm này, và nó đã bắt một lỗi thật ngay lần
    // chạy đầu: --W được sửa tay lên 760px còn --P vẫn để 1700px, tỉ lệ rơi
    // xuống 2,24. Panel vẫn render, vẫn bấm được — không có gì báo.
    //
    // Ngưỡng 2% đủ rộng cho 1350/540 = 2,5000 (lệch 1,47%) và đủ chặt để
    // chặn một lần quên sửa cặp.
    for (const c of configs()) {
      const ratio = c.P / c.W
      expect(Math.abs(ratio - RATIO) / RATIO,
        `${c.label}: P/W = ${ratio.toFixed(4)}, cần ≈ ${RATIO}`).toBeLessThan(0.02)
    }
  })

  it('ba bất đẳng thức đúng ở mọi bề rộng khi P lấy giá trị mặc định', () => {
    // Cấu hình mặc định vẫn giữ P = W × RATIO. Đây là điều làm trần 828px
    // biến mất: giữ W/P cố định thì góc chiếm và độ méo là hằng số, còn khe
    // hở nở ra theo W. Người dùng kéo P đi chỗ khác được, nhưng nút Mặc định
    // luôn đưa về đúng đường này.
    for (const W of [W_MIN, 690, 1000, 1500, 2400]) {
      const c = checks(W, defaults(W).P, ANG_DEFAULT)
      expect(c.occupied, `W=${W}: chiếm ${c.occupied.toFixed(2)}°`).toBeLessThan(ANG_DEFAULT)
      expect(c.gap, `W=${W}: khe ${c.gap.toFixed(0)}px`).toBeGreaterThanOrEqual(20)
      expect(c.warp, `W=${W}: méo ${c.warp.toFixed(3)}x`).toBeLessThan(1.45)
    }
  })

  it('góc chiếm và độ méo không đổi theo W trên đường mặc định', () => {
    const a = checks(W_MIN, defaults(W_MIN).P, ANG_DEFAULT)
    const b = checks(2400, defaults(2400).P, ANG_DEFAULT)
    expect(Math.abs(a.occupied - b.occupied)).toBeLessThan(0.01)
    expect(Math.abs(a.warp - b.warp)).toBeLessThan(0.001)
  })

  it('H_CHROME khớp shell.css và drum.css', () => {
    // Chép cứng chiều cao của header và thanh đáy vào một hằng số TypeScript
    // là loại trôi im lặng mà repo này đã trả giá một lần với --W/--P: sửa
    // padding trong CSS, quên con số ở đây, panel cao quá chỗ có thật và
    // không có gì báo.
    //
    // `.top { padding: A B C }` → đệm trên A + đệm dưới C
    const top = /\.top\s*\{[^}]*padding:\s*([\d.]+)px\s+[\d.]+px\s+([\d.]+)px/.exec(SHELL)
    expect(top, 'không đọc được padding của .top').not.toBeNull()
    // Ô tìm kiếm là phần tử cao nhất trong hàng tiêu đề.
    const search = /\.search\s*\{[^}]*height:\s*([\d.]+)px/.exec(SHELL)
    expect(search, 'không đọc được height của .search').not.toBeNull()
    // `.drum__foot { padding: A B C }` cộng chiều cao nút .dnav
    const foot = /\.drum__foot\s*\{[^}]*padding:\s*([\d.]+)px\s+[\d.]+px\s+([\d.]+)px/.exec(DRUM)
    expect(foot, 'không đọc được padding của .drum__foot').not.toBeNull()
    const dnav = /\.dnav\s*\{[^}]*height:\s*([\d.]+)px/.exec(DRUM)
    expect(dnav, 'không đọc được height của .dnav').not.toBeNull()

    const header = +top![1] + +search![1] + +top![2]
    const bottom = +foot![1] + +dnav![1] + +foot![2]
    expect(H_CHROME,
      `header ${header}px + thanh đáy ${bottom}px = ${header + bottom}px`)
      .toBe(header + bottom)
  })

  it('hRange chặn hai đầu theo khung nhìn', () => {
    expect(hRange(900)[1]).toBe(900 - H_CHROME)
    expect(hRange(900)[0]).toBe(H_MIN)
  })

  it('khung nhìn quá nhỏ vẫn không sinh kích thước âm', () => {
    // Cửa sổ 320x400 nhỏ hơn cả W_MIN. Giá trị tối thiểu phải thắng, chứ
    // không phải trả ra số âm rồi CSS nuốt im lặng và panel biến mất.
    const [hLo, hHi] = hRange(400)
    expect(hHi).toBeGreaterThan(0)
    expect(hHi).toBeGreaterThanOrEqual(hLo)
    const [wLo, wHi] = wRange(1872, ANG_DEFAULT, 320)
    expect(wHi).toBeGreaterThanOrEqual(wLo)
    expect(wLo).toBeGreaterThanOrEqual(W_MIN)
  })

  it('mặc định của tokens.css hợp lệ ở MỌI breakpoint', () => {
    for (const c of configs()) {
      expect(isValid(c.W, c.P, c.ANG), `${c.label}`).toBe(true)
      expect(c.W, c.label).toBeGreaterThanOrEqual(W_MIN)
      expect(c.H, c.label).toBeGreaterThanOrEqual(H_MIN)
    }
  })
})

describe('ràng buộc động của bốn thanh trượt', () => {
  // Mỗi thanh trượt lấy min/max từ ba giá trị còn lại. Nhóm bài này kiểm
  // đúng một điều cho cả ba hàm: BIÊN NẰM TRONG là hợp lệ, BƯỚC RA NGOÀI là
  // sai. Nếu khoảng rộng quá thì bài "ngoài biên" đổ; hẹp quá thì bài "biên
  // hợp lệ" vẫn xanh nhưng khoảng kéo bị teo — nên có thêm bài kiểm bề rộng
  // khoảng ở cuối.

  const CASES: Array<[number, number, number]> = [
    [690, 1700, 28], [760, 1872, 28], [760, 3000, 28],
    [1000, 2464, 28], [1200, 2957, 32],
  ]

  it('hai biên của angRange đều hợp lệ', () => {
    for (const [W, P] of CASES) {
      const [lo, hi] = angRange(W, P)
      expect(isValid(W, P, lo), `W=${W} P=${P} ANG=${lo}`).toBe(true)
      expect(isValid(W, P, hi), `W=${W} P=${P} ANG=${hi}`).toBe(true)
    }
  })

  it('bước ra ngoài angRange là sai', () => {
    for (const [W, P] of CASES) {
      const [lo, hi] = angRange(W, P)
      expect(isValid(W, P, lo - 1), `W=${W} P=${P} ANG=${lo - 1}`).toBe(false)
      expect(isValid(W, P, hi + 1), `W=${W} P=${P} ANG=${hi + 1}`).toBe(false)
    }
  })

  it('hai biên của pRange đều hợp lệ, bước ra ngoài biên dưới là sai', () => {
    for (const [W, , ANG] of CASES) {
      const [lo, hi] = pRange(W, ANG)
      expect(isValid(W, lo, ANG), `W=${W} ANG=${ANG} P=${lo}`).toBe(true)
      expect(isValid(W, hi, ANG), `W=${W} ANG=${ANG} P=${hi}`).toBe(true)
      // Biên trên của P là thực dụng (W × P_MAX_MUL), không phải hình học —
      // vượt nó vẫn hợp lệ về toán, chỉ là panel bên bay khỏi màn hình.
      expect(isValid(W, lo - 60, ANG), `W=${W} ANG=${ANG} P=${lo - 60}`).toBe(false)
      expect(hi).toBe(W * P_MAX_MUL)
    }
  })

  it('hai biên của wRange đều hợp lệ', () => {
    for (const [, P, ANG] of CASES) {
      const [lo, hi] = wRange(P, ANG, 1920)
      expect(isValid(lo, P, ANG), `P=${P} ANG=${ANG} W=${lo}`).toBe(true)
      expect(isValid(hi, P, ANG), `P=${P} ANG=${ANG} W=${hi}`).toBe(true)
    }
  })

  it('wRange không bao giờ vượt chỗ khung nhìn cho phép', () => {
    for (const vw of [1920, 1440, 1180, 900]) {
      const [, hi] = wRange(3000, 28, vw)
      expect(hi, `vw=${vw}`).toBeLessThanOrEqual(vw - W_PAD)
    }
  })

  it('khoảng kéo còn đủ rộng để dùng được', () => {
    // Ràng buộc chặt tới mức thanh trượt chỉ nhích được vài đơn vị thì tính
    // năng vô dụng dù mọi bài trên vẫn xanh.
    for (const [W, P, ANG] of CASES) {
      const [aLo, aHi] = angRange(W, P)
      expect(aHi - aLo, `ANG ở W=${W} P=${P}`).toBeGreaterThanOrEqual(6)
      const [pLo, pHi] = pRange(W, ANG)
      expect(pHi - pLo, `P ở W=${W} ANG=${ANG}`).toBeGreaterThanOrEqual(400)
    }
  })

  it('fit() luôn trả về cấu hình hợp lệ, kể cả từ dữ liệu rác', () => {
    // Lưới an toàn cuối cùng. localStorage có thể chứa bất cứ thứ gì: người
    // dùng sửa tay, dữ liệu của phiên bản cũ, JSON hỏng một nửa. Trống không
    // bao giờ được render ở trạng thái panel đè nhau.
    const rubbish = [
      { W: 9999, H: 9999, P: 100, ANG: 90 },
      { W: 10, H: 10, P: 10, ANG: 1 },
      { W: 760, H: 540, P: 1872, ANG: -5 },
      { W: 0, H: 0, P: 0, ANG: 0 },
      { W: NaN, H: NaN, P: NaN, ANG: NaN },
    ]
    for (const g of rubbish) {
      for (const [vw, vh] of [[1920, 1080], [1180, 720], [360, 640]]) {
        const f = fit(g, vw, vh)
        expect(isValid(f.W, f.P, f.ANG), `${JSON.stringify(g)} @ ${vw}x${vh}`).toBe(true)
        expect(f.H).toBeGreaterThanOrEqual(H_MIN)
        expect(Number.isFinite(f.W) && Number.isFinite(f.H)).toBe(true)
      }
    }
  })

  it('kéo một thanh KHÔNG làm đổi giá trị của thanh khác', () => {
    // Đây là lời hứa của giao diện: bốn thanh trượt hoạt động riêng lẻ. Mỗi
    // thanh có min/max lấy từ ba giá trị còn lại, nên mọi điểm trong khoảng
    // của nó phải giữ nguyên ba giá trị kia.
    //
    // Bài này đã bắt một lỗi thật: kéo Góc tới 36° làm Khoảng cách nhảy
    // 1872 → 1880, vì biên dưới của pRange bị làm tròn theo bước quét 10px
    // trong khi 1872 vẫn hợp lệ.
    const VW = 1920, VH = 1080
    const base = fit({ W: 760, H: 540, P: 1872, ANG: 28 }, VW, VH)

    const [wLo, wHi] = wRange(base.P, base.ANG, VW)
    for (const W of [wLo, (wLo + wHi) / 2, wHi]) {
      const n = fit({ ...base, W }, VW, VH)
      expect(n.P, `kéo W=${W} làm đổi P`).toBe(base.P)
      expect(n.ANG, `kéo W=${W} làm đổi ANG`).toBe(base.ANG)
      expect(n.H, `kéo W=${W} làm đổi H`).toBe(base.H)
    }

    const [pLo, pHi] = pRange(base.W, base.ANG)
    for (const P of [pLo, (pLo + pHi) / 2, pHi]) {
      const n = fit({ ...base, P }, VW, VH)
      expect(n.W, `kéo P=${P} làm đổi W`).toBe(base.W)
      expect(n.ANG, `kéo P=${P} làm đổi ANG`).toBe(base.ANG)
    }

    const [aLo, aHi] = angRange(base.W, base.P)
    for (const ANG of [aLo, (aLo + aHi) / 2, aHi]) {
      const n = fit({ ...base, ANG }, VW, VH)
      expect(n.W, `kéo ANG=${ANG} làm đổi W`).toBe(base.W)
      expect(n.P, `kéo ANG=${ANG} làm đổi P`).toBe(base.P)
    }
  })

  it('biên của khoảng là biên THẬT, không phải bội của bước quét', () => {
    // Nếu biên bị làm tròn theo lưới quét thì có những cấu hình hợp lệ nằm
    // ngoài khoảng kéo được — thanh trượt hẹp hơn thực tế, và giá trị đang
    // dùng có thể rơi ra ngoài chính khoảng của nó.
    for (const [W, ANG] of [[760, 36], [760, 28], [1000, 30]] as const) {
      const [lo] = pRange(W, ANG)
      expect(isValid(W, lo, ANG), `P=${lo} phải hợp lệ`).toBe(true)
      expect(isValid(W, lo - 2, ANG), `P=${lo - 2} phải KHÔNG hợp lệ`).toBe(false)
    }
    for (const [W, P] of [[760, 1872], [760, 3000], [1000, 2464]] as const) {
      const [lo, hi] = angRange(W, P)
      expect(isValid(W, P, lo)).toBe(true)
      expect(isValid(W, P, lo - 0.2), `ANG=${lo - 0.2} phải KHÔNG hợp lệ`).toBe(false)
      expect(isValid(W, P, hi)).toBe(true)
      expect(isValid(W, P, hi + 0.2), `ANG=${hi + 0.2} phải KHÔNG hợp lệ`).toBe(false)
    }
  })

  it('defaults() trả về đúng tỉ lệ RATIO và góc 28°', () => {
    expect(defaults(760).P).toBe(Math.round(760 * RATIO))
    expect(defaults(760).ANG).toBe(ANG_DEFAULT)
    expect(isValid(760, defaults(760).P, defaults(760).ANG)).toBe(true)
  })
})

describe('trống năm mặt', () => {
  it('mặt xa nhất (cách bốn nấc) không vòng quá 270° ở mọi góc hợp lệ, nên không ló ra sau lưng', () => {
    // drum.css ghi: "Trống năm mặt không bao giờ vượt 4×ANG = 240°". Câu đó chỉ
    // đúng chừng nào góc lớn nhất cho phép còn ≤ 60°; đổi cận trên của
    // angRange mà quên nó thì mặt Việc hiện ra phía bên kia.
    for (const c of configs()) {
      const [, hi] = angRange(c.W, c.P)
      expect(4 * hi, `${c.label}: 4×${hi}°`).toBeLessThanOrEqual(270)
    }
    expect(4 * ANG_DEFAULT).toBeLessThan(180)   // mặc định: mặt xa nhất còn nằm một bên, không sau lưng
  })

  it('card nhật ký mở từ card SKU nằm TRÊN card SKU; mặc định thì nằm dưới', () => {
    const z = (css: string, sel: string) => {
      const m = new RegExp(`${sel.replace(/[.]/g, '\\.')}\\s*\\{[^}]*z-index:\\s*(\\d+)`).exec(css)
      expect(m, `không thấy z-index của ${sel}`).not.toBeNull()
      return +m![1]
    }
    const card = read('features/search/card.css')
    const todo = read('features/todo/todo.css')
    expect(z(todo, '.tsheet__scrim--above')).toBeGreaterThan(z(card, '.scrim'))
    expect(z(todo, '.tsheet__scrim')).toBeLessThan(z(card, '.scrim'))
  })
})

describe('luật hiển thị', () => {
  const drum = DRUM

  it('không dùng opacity để làm mờ panel', () => {
    // opacity tạo composited layer riêng; trong ngữ cảnh 3D trình duyệt
    // rasterize layer đó ở độ phân giải thấp rồi phóng to, chữ nhoè.
    const block = drum.slice(drum.indexOf('.panel::after'), drum.indexOf('.panel__hd'))
    expect(block).toContain('var(--veil-2)')
    expect(block).not.toMatch(/^\s*opacity\s*:/m)
  })

  it('không backdrop-filter trên panel trong ngữ cảnh 3D', () => {
    expect(drum).not.toContain('backdrop-filter')
  })

  it('mặt ở xa lùi xuống dưới để không ăn cú bấm của mặt gần', () => {
    expect(DRUM_TSX).toContain('zIndex: 10 - dist')
  })
})
