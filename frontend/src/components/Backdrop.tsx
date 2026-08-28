/** Nền: lưới chân trời chạy về điểm tụ, và cánh hoa anh đào.
 *
 *  Đúng 15 cánh, rơi chậm, mờ. Không phải mưa hoa — nó ở đó để người dùng nhận
 *  ra sau vài giây chứ không phải để gây chú ý. Tắt hoàn toàn khi hệ điều hành
 *  báo prefers-reduced-motion.
 */
import { useMemo } from 'react'
import './backdrop.css'

const PETALS = 15

export function Backdrop() {
  const reduced = typeof matchMedia === 'function' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches

  const petals = useMemo(
    () => Array.from({ length: PETALS }, (_, i) => {
      const scale = .55 + ((i * 37) % 80) / 100
      return {
        left: ((i * 53) % 96) + 'vw',
        dur: (12 + ((i * 29) % 13)) + 's',
        delay: -((i * 41) % 24) + 's',
        size: (11 * scale).toFixed(1) + 'px',
      }
    }),
    [],
  )

  return (
    <>
      <div className="bg" aria-hidden="true">
        <div className="bg__glow" />
        <div className="bg__grid" />
        <div className="bg__horizon" />
        <div className="bg__vig" />
      </div>
      {!reduced && (
        <div className="petals" aria-hidden="true">
          {petals.map((p, i) => (
            <span
              key={i} className="petal"
              style={{
                left: p.left, width: p.size, height: p.size,
                animationDuration: p.dur, animationDelay: p.delay,
              }}
            />
          ))}
        </div>
      )}
    </>
  )
}
