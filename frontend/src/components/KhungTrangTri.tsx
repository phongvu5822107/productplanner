/** Trang trí của panel theo thiết kế: hoạ tiết góc (cành hoa, cánh hoa, bánh răng, vòng
 *  thiên văn) và khung kim loại có đinh tán (Steampunk).
 *
 *  Mọi phần tử chỉ để nhìn: aria-hidden, không bắt chuột, nằm dưới chữ (trừ khung kim loại
 *  ở mép), tan cùng panel theo --panel-op. Hình học lấy từ trang mẫu đã duyệt
 *  (docs/superpowers/specs/2026-11-21-mau-giao-dien.html). */
import { useThietKe } from '@/design/context'
import type { HoaTiet } from '@/design/designs'
import './khung.css'

/** Bánh răng n răng: răng hình thang, lỗ trục tròn (fill-rule evenodd). */
function gearPath(n: number, ro: number, ri: number, rh: number): string {
  const step = (Math.PI * 2) / n
  const pts: [number, number][] = []
  for (let k = 0; k < n; k++) {
    const a = k * step
    pts.push([ri, a], [ro, a + step * 0.16], [ro, a + step * 0.42], [ri, a + step * 0.58])
  }
  const f = (v: number) => v.toFixed(2)
  return pts.map((p, i) => `${i ? 'L' : 'M'}${f(p[0] * Math.cos(p[1]))} ${f(p[0] * Math.sin(p[1]))}`).join(' ') +
    ` Z M ${rh} 0 A ${rh} ${rh} 0 1 0 ${-rh} 0 A ${rh} ${rh} 0 1 0 ${rh} 0 Z`
}

/** Ngôi sao sáu cánh (hai tam giác lồng nhau) bán kính r. */
function starPath(r: number): string {
  const pt = (deg: number) => {
    const a = (deg * Math.PI) / 180
    return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`
  }
  return `M${pt(-90)} L${pt(30)} L${pt(150)} Z M${pt(90)} L${pt(210)} L${pt(330)} Z`
}

/** Hai nhánh xoắn của thiên hà, bán kính r: r(θ) tăng đều từ .16r tới r trong 1,15 vòng. */
function xoanPath(r: number): string {
  const nhanh = (lech: number) => Array.from({ length: 27 }, (_, i) => {
    const t = i / 26, a = lech + t * Math.PI * 2.3, q = r * (0.16 + 0.84 * t)
    return `${i ? 'L' : 'M'}${(q * Math.cos(a)).toFixed(2)} ${(q * Math.sin(a)).toFixed(2)}`
  }).join(' ')
  return `${nhanh(0)} ${nhanh(Math.PI)}`
}

/** Tia sao bốn cánh, bán kính r. */
const tiaPath = (r: number) => `M0 ${-r}Q0 0 ${r} 0Q0 0 0 ${r}Q0 0 ${-r} 0Q0 0 0 ${-r}Z`

const XOAN = xoanPath(17)
const BANH_LON = gearPath(14, 21, 17, 5)
const BANH_VUA = gearPath(9, 13.5, 10.5, 3.6)
const BANH_NHO = gearPath(6, 8.5, 6.4, 2.2)
const SAO = starPath(15)

function Bong({ r }: { r: number }) {
  return (
    <>
      {[0, 72, 144, 216, 288].map((a) => <use key={a} className="pt" href="#pp-canh" transform={`rotate(${a})`} />)}
      <circle className="ctr" r={r} />
    </>
  )
}

function HoaTietSvg({ kieu }: { kieu: HoaTiet }) {
  const cls = `orn orn--${kieu}`
  switch (kieu) {
    case 'canh-hoa':
      return (
        <svg className={cls} viewBox="0 0 150 50" aria-hidden="true" focusable="false">
          <path className="br" strokeWidth="1.6" d="M150 4C128 9 108 13 92 21S60 37 26 43" />
          <path className="br" strokeWidth="1.1" d="M104 15C107 8 113 4 121 2" />
          <path className="br" strokeWidth="1.1" d="M70 31C67 38 61 43 53 46" />
          <g transform="translate(92 21)"><Bong r={1.5} /></g>
          <g transform="translate(121 3) scale(.8)"><Bong r={1.4} /></g>
          <g transform="translate(54 45) scale(.7)"><Bong r={1.4} /></g>
          <circle className="ctr" cx="74" cy="29" r="1.9" />
          <circle className="ctr" cx="38" cy="41" r="1.5" />
        </svg>
      )
    case 'canh-roi':
      return (
        <svg className={cls} viewBox="0 0 120 44" aria-hidden="true" focusable="false">
          <use className="pt" href="#pp-canh" transform="translate(106 14) rotate(28) scale(1.2)" />
          <use className="pt" href="#pp-canh" transform="translate(86 31) rotate(-40) scale(.95)" />
          <use className="pt" href="#pp-canh" transform="translate(62 15) rotate(70) scale(.8)" />
          <use className="pt" href="#pp-canh" transform="translate(38 34) rotate(-15) scale(.62)" />
        </svg>
      )
    case 'banh-rang':
      return (
        <svg className={cls} viewBox="0 0 120 60" aria-hidden="true" focusable="false">
          <g transform="translate(92 24)">
            <g className="orn__quay" style={{ ['--k' as string]: 1 }}>
              <path className="gr" d={BANH_LON} /><circle className="hub" r="11" /><circle className="hub" r="7.5" />
            </g>
          </g>
          <g transform="translate(65 39)">
            <g className="orn__quay ccw" style={{ ['--k' as string]: 0.64 }}>
              <path className="gr" d={BANH_VUA} /><circle className="hub" r="6.5" />
            </g>
          </g>
          <g transform="translate(50 26)">
            <g className="orn__quay" style={{ ['--k' as string]: 0.43 }}><path className="gr" d={BANH_NHO} /></g>
          </g>
        </svg>
      )
    case 'thien-van':
      return (
        <svg className={cls} viewBox="0 0 120 60" aria-hidden="true" focusable="false">
          <g transform="translate(92 28)">
            <g className="orn__quay" style={{ ['--k' as string]: 1.4 }}>
              <circle className="hub" r="24" /><circle className="hub tick" r="20.5" />
            </g>
            <g className="orn__quay ccw" style={{ ['--k' as string]: 2.2 }}>
              <ellipse className="hub" rx="24" ry="8.5" transform="rotate(-24)" /><path className="hub" d={SAO} />
            </g>
            <circle className="ctr" r="1.8" />
          </g>
          <g transform="translate(52 40)">
            <g className="orn__quay" style={{ ['--k' as string]: 1 }}>
              <circle className="hub" r="10" /><path className="hub" d="M-10 0H10M0-10V10" />
            </g>
          </g>
        </svg>
      )
    case 'thien-ha':
      return (
        <svg className={cls} viewBox="0 0 120 60" aria-hidden="true" focusable="false">
          <g transform="translate(47 33) rotate(-20) scale(1 .52)">
            <g className="orn__quay" style={{ ['--k' as string]: 3 }}>
              <circle className="nen" r="17" /><path className="xoan" d={XOAN} />
            </g>
            <circle className="ctr" r="3" />
          </g>
          <g transform="translate(93 25) rotate(-18)">
            <path className="vanh" d="M-20 0A20 5.6 0 0 1 20 0" /><path className="vanh" d="M-16.4 0A16.4 4.3 0 0 1 16.4 0" />
            <circle className="than" r="10.5" />
            <path className="vanh" d="M-20 0A20 5.6 0 0 0 20 0" /><path className="vanh" d="M-16.4 0A16.4 4.3 0 0 0 16.4 0" />
          </g>
          <path className="ctr" d={tiaPath(4.2)} transform="translate(68 11)" />
          <path className="ctr" d={tiaPath(2.8)} transform="translate(20 17)" />
          <path className="ctr" d={tiaPath(2.6)} transform="translate(112 50)" />
          <circle className="ctr" cx="79" cy="47" r=".9" /><circle className="ctr" cx="33" cy="9" r=".8" /><circle className="ctr" cx="10" cy="38" r=".7" />
        </svg>
      )
    case 'lam-tinh':
      return (
        <svg className={cls} viewBox="0 0 120 60" aria-hidden="true" focusable="false">
          <g transform="translate(88 29)">
            <circle className="than" r="12" />
            <path className="may" d="M-9.6-4.2C-6-6.6-2.4-3.4 1.6-5.4S7.6-7.4 8.6-6.6M-11-.4C-7.4-2-4.2 1.4.4-.4S7.4-1.6 10.6-1.6M-9.8 4.6C-6.2 3-3.4 6 1 4.4S6.2 3.4 9.6 4.4" />
            <g className="orn__quay" style={{ ['--k' as string]: 1.1 }}>
              <circle className="hub tick" r="19" /><circle className="ctr" cx="19" r="2.6" /><circle cx="-19" r="2.6" fill="none" />
            </g>
            <g className="orn__quay ccw" style={{ ['--k' as string]: 1.9 }}>
              <circle className="hub" r="25.5" /><circle className="ctr" cy="-25.5" r="1.6" /><circle cy="25.5" r="1.6" fill="none" />
            </g>
          </g>
          <path className="ctr" d={tiaPath(4)} transform="translate(46 14)" />
          <path className="ctr" d={tiaPath(2.7)} transform="translate(54 43)" />
          <path className="ctr" d={tiaPath(2.3)} transform="translate(26 32)" />
          <circle className="ctr" cx="36" cy="49" r=".8" /><circle className="ctr" cx="14" cy="16" r=".7" />
        </svg>
      )
  }
}

export function KhungTrangTri() {
  const d = useThietKe()
  return (
    <>
      {d.hoaTiet && <HoaTietSvg kieu={d.hoaTiet} />}
      {d.khungKimLoai && (
        <>
          <span className="bezel" aria-hidden="true" />
          <span className="rivets" aria-hidden="true" />
        </>
      )}
    </>
  )
}

/** Định nghĩa SVG dùng chung (cánh hoa, dải màu đồng thau), một bản trong trang. */
export function DinhNghiaSvg() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <path id="pp-canh" d="M0 0C-3.4-2.2-3.8-7-1.1-8.6L0-7.3L1.1-8.6C3.8-7 3.4-2.2 0 0Z" />
        <linearGradient id="pp-dong" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--bezel-3)' }} />
          <stop offset=".45" style={{ stopColor: 'var(--bezel-2)' }} />
          <stop offset="1" style={{ stopColor: 'var(--bezel-1)' }} />
        </linearGradient>
        <radialGradient id="pp-tinh" cx=".34" cy=".3" r=".85">
          <stop offset="0" style={{ stopColor: 'var(--rim-3)' }} />
          <stop offset=".38" style={{ stopColor: 'var(--rim-1)' }} />
          <stop offset="1" style={{ stopColor: 'var(--ink-0)' }} />
        </radialGradient>
      </defs>
    </svg>
  )
}
