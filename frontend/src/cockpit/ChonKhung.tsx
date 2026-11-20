/** Chọn khung trên điện thoại: một nút ở đáy, bấm thì danh sách khung bật lên phía trên.
 *
 *  Dãy tab chia đều không còn đủ chỗ ở bề ngang 360px khi có sáu khung ("Tổng quan" cần
 *  ~57px, mỗi tab chỉ còn ~46px), nên màn hẹp dồn cả dãy vào một nút ghi khung đang mở.
 *  Một khung KHÁC có cảnh báo thì nút mang chấm màu và tên truy cập có "có cảnh báo" —
 *  cảnh báo của chính khung đang mở đã hiện ở số đếm trên nút.
 *
 *  Đóng danh sách: chọn một dòng, Esc (focus về nút), bấm ra ngoài, hoặc nút Back của
 *  điện thoại (useBackClose). */
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useBackClose } from '@/services/useBackClose'
import type { Face } from './Drum'
import { DESIGNS, trongLuongIcon, type DesignId } from '@/design/designs'
import { IconNut } from '@/design/icons'

interface Props {
  faces: Face[]
  cur: number
  onChon: (i: number) => void
  /** Thiết kế đang dùng — nét icon */
  design?: DesignId
}

export function ChonKhung({ faces, cur, onChon, design = 'coban' }: Props) {
  const kieu = DESIGNS[design].icon
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const nut = useRef<HTMLButtonElement>(null)
  const id = useId()
  const dong = useCallback(() => setOpen(false), [])
  useBackClose(open, dong)

  // Bấm ra ngoài thì đóng (như AppSwitch). Mở thì đưa focus vào dòng của khung đang mở,
  // để bàn phím đi tiếp từ đúng chỗ.
  useEffect(() => {
    if (!open) return
    const ngoai = (e: PointerEvent) => {
      if (e.target instanceof Node && !root.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', ngoai)
    root.current?.querySelector<HTMLButtonElement>('.chon__muc[aria-current="true"]')?.focus()
    return () => document.removeEventListener('pointerdown', ngoai)
  }, [open])

  const chon = (i: number) => {
    setOpen(false)
    if (i !== cur) onChon(i)
    nut.current?.focus()
  }

  const f = faces[cur]
  // Cảnh báo của khung khác: lỗi nặng hơn cảnh báo.
  const khac = faces.filter((x, i) => i !== cur && x.tone)
  const canhBao = khac.some((x) => x.tone === 'err') ? 'err' : khac.length ? 'warn' : undefined

  return (
    <div
      className="chon"
      ref={root}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        e.preventDefault()
        e.stopPropagation()
        setOpen(false)
        nut.current?.focus()
      }}
    >
      <button
        ref={nut}
        type="button"
        className="chon__nut"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen((v) => !v)}
      >
        <IconNut icon={f?.icon} size={16} w={trongLuongIcon(kieu, true)} />
        {f?.label}
        {f?.count !== undefined && (
          <b className={f.tone ? `dnav__n--${f.tone}` : undefined}>{f.count}</b>
        )}
        {canhBao && (
          <>
            <i className={`chon__cham chon__cham--${canhBao}`} aria-hidden="true" />
            <span className="sr-only">, có cảnh báo</span>
          </>
        )}
        <span className="chon__mui" aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="chon__ds" id={id}>
          {faces.map((x, i) => (
            <button
              key={x.id}
              type="button"
              className="chon__muc"
              aria-current={i === cur ? 'true' : undefined}
              onClick={() => chon(i)}
            >
              <IconNut icon={x.icon} size={16} w={trongLuongIcon(kieu, i === cur)} />
              {x.label}
              {x.count !== undefined && (
                <b className={x.tone ? `dnav__n--${x.tone}` : undefined}>{x.count}</b>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
