/** Biểu đồ Trạng thái tồn kho: một thanh 100% (tổng hợp) + bảng dòng (chi tiết).
 *
 *  Một tông màu cho mọi đoạn; trạng thái nhận ra bằng icon và chữ. Thanh là
 *  aria-hidden — bảng dòng mới là thứ trình đọc màn hình và bàn phím dùng.
 */
import { useState } from 'react'
import { So } from '@/components/Vfx'
import { count, money, num } from '@/services/format'
import type { SearchFilters, StatusSlice } from '@/services/types'
import { AN, iconOf, locCua, MIN_ICON, NHAN_TRONG, phanTram, tachAn } from './statusChartLogic'

export function StatusChart({ rows: tatCa, onPick }: {
  rows: StatusSlice[]
  onPick: (f: SearchFilters) => void
}) {
  const [hot, setHot] = useState<number | null>(null)
  // Tổng và % tính trên các dòng ĐANG HIỆN — trạng thái bị ẩn ghi riêng ở
  // chú thích dưới, không lặng lẽ biến mất khỏi con số.
  const { hien: rows, an } = tachAn(tatCa)
  const tong = rows.reduce((s, r) => s + r.stock_value, 0)
  const sku = rows.reduce((s, r) => s + r.total, 0)
  const ten = (r: StatusSlice) => r.status ?? NHAN_TRONG
  const len = (i: number) => ({
    onMouseEnter: () => setHot(i), onMouseLeave: () => setHot(null),
  })

  return (
    <div className="btile btile--status">
      <div className="stc__hd">
        <p className="btile__k">Trạng thái tồn kho</p>
        <p className="stc__sum mono" title={`${num(tong)} VNĐ`}>
          {/* Mỗi số một nút chữ kèm chữ của nó: số chạy được mà chữ trên màn không đổi. */}
          <span data-vfx="so">{`${count(sku)} SKU`}</span>{' '}<span data-vfx="so">{`· ${money(tong)}`}</span>
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="stc__empty">Chưa có SKU nào có tổng tồn kho</p>
      ) : (
        <>
          <div className="stc__bar" aria-hidden="true" data-vfx-thanh="x">
            {rows.map((r, i) => {
              const w = tong > 0 ? r.stock_value / tong : 0
              if (w <= 0) return null
              const { C, tone } = iconOf(r.status)
              return (
                <span key={ten(r)} className="stc__seg" data-tone={tone}
                      data-hot={hot === i ? '1' : undefined}
                      style={{ flex: `${w} 1 0` }}
                      title={`${ten(r)} · ${count(r.total)} SKU · ${money(r.stock_value)}`}
                      onClick={() => onPick(locCua(r.status))} {...len(i)}>
                  {w >= MIN_ICON && <C size={14} weight="bold" />}
                </span>
              )
            })}
          </div>

          <ul className="stc__rows" aria-label="Trạng thái tồn kho">
            {rows.map((r, i) => {
              const { name, C, tone } = iconOf(r.status)
              const w = tong > 0 ? r.stock_value / tong : 0
              const pt = phanTram(r.stock_value, tong)
              return (
                <li key={ten(r)}>
                  {/* aria-label: các ô trong nút là span liền nhau, trình đọc
                      màn hình sẽ đọc dính "TỒN CHẾT287 SKU3,55 tỷ" — và không
                      nói bấm vào thì đi đâu. */}
                  <button type="button" className="stc__row" data-tone={tone}
                          aria-label={`${ten(r)}: ${count(r.total)} SKU, ${money(r.stock_value)}, ${pt} giá trị tồn — mở Tồn kho`}
                          data-hot={hot === i ? '1' : undefined}
                          onClick={() => onPick(locCua(r.status))}
                          onFocus={() => setHot(i)} onBlur={() => setHot(null)}
                          {...len(i)}>
                    <span className="stc__ic" data-icon={name} aria-hidden="true">
                      <C size={16} />
                    </span>
                    <span className="stc__name">{ten(r)}</span>
                    <span className="stc__n mono"><So>{count(r.total)}</So> SKU</span>
                    <span className="stc__v mono" title={`${num(r.stock_value)} VNĐ`} data-vfx="so">
                      {money(r.stock_value)}
                    </span>
                    <span className="stc__p mono" data-vfx="so">{pt}</span>
                    <span className="stc__mini" aria-hidden="true">
                      <i style={{ width: `${w * 100}%` }} data-vfx-thanh="x" />
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      )}

      {an.total > 0 && (
        <p className="stc__foot" data-vfx="so">
          {`Ẩn ${AN.join(', ')} · ${count(an.total)} SKU${an.stock_value > 0 ? ` · ${money(an.stock_value)}` : ''}`}
        </p>
      )}
    </div>
  )
}
