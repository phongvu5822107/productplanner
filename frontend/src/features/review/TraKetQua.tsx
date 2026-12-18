/** Kết quả nút Review: tra nhiều mã như "Tra nhiều mã" cũ, thêm tồn MB / MN / Tổng và SL.
 *
 *  Mỗi lần `lenh` tăng là một lần bấm Review: tra đúng cặp mã + SL của bảng nhập lúc đó và
 *  giữ cặp ấy — clone xong thì tra lại đúng cặp ấy (dữ liệu Master đổi), sửa bảng nhập thì
 *  KHÔNG tự tra lại. Mã trùng KHÔNG gộp: mỗi dòng nhập một dòng kết quả, đúng thứ tự và SL
 *  đã nhập; dòng có SL không đọc được tô đỏ.
 *
 *  Xuất y như khung Kết quả: đã tick thì đúng các dòng đó, chưa tick thì mọi mã của bảng
 *  đang hiện. Tick xoá sạch sau mỗi lần tra. Điện thoại không có tick và Xuất.
 *
 *  Bố cục chung với kết quả P&L và Đặt hàng (components/ketqua.css): tóm tắt + "Xoá review"
 *  và nút Xuất cùng một hàng ở đầu, cảnh báo, bảng. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Warning } from '@phosphor-icons/react'
import { useApp } from '@/app/store'
import { ErrorState, Spinner } from '@/components/Bits'
import { Empty } from '@/components/List'
import type { ExportInput } from '@/features/search/useExport'
import { useTick } from '@/features/search/useTick'
import { api, ApiError } from '@/services/api'
import { count, num } from '@/services/format'
import { So } from '@/components/Vfx'
import type { LookupResult } from '@/services/types'
import { useNarrow } from '@/services/useNarrow'
import '@/components/ketqua.css'
import './review.css'

interface Props {
  /** Số lần bấm Review; 0 = chưa bấm, không tra gì. */
  lenh: number
  /** Cặp mã + SL của bảng nhập hiện tại (cùng thứ tự). */
  nhap: { models: string[]; sl: string[] }
  onOpen: (sku: number) => void
  onExport: (p: ExportInput) => void
}

const loiChu = (e: unknown) => (e instanceof ApiError ? e.message : String(e))
const so = (v: unknown) => (typeof v === 'number' ? num(v) : '—')

export function TraKetQua({ lenh, nhap, onOpen, onExport }: Props) {
  const { dataVersion } = useApp()
  // Điện thoại không xuất file — và tick chỉ phục vụ xuất, nên cũng bỏ.
  const narrow = useNarrow()
  const root = useRef<HTMLDivElement>(null)
  /** Cặp đã tra của kết quả đang hiện — clone xong tra lại đúng cặp này. */
  const [daTra, setDaTra] = useState<{ models: string[]; sl: string[] } | null>(null)
  const [result, setResult] = useState<LookupResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  /** Chỉ câu trả lời của lần tra mới nhất được vào bảng; cũng là khoá xoá tick. */
  const lan = useRef(0)
  const [luot, setLuot] = useState(0)
  const tick = useTick(String(luot))

  const tra = useCallback(async (cap: { models: string[]; sl: string[] }) => {
    const n = ++lan.current
    setLuot(n)
    setDaTra(cap)
    setLoading(true)
    setError(null)
    try {
      const r = await api.lookupMany(cap.models, cap.sl)
      if (n === lan.current) setResult(r)
    } catch (e) {
      if (n === lan.current) { setError(loiChu(e)); setResult(null) }
    } finally {
      if (n === lan.current) setLoading(false)
    }
  }, [])

  // Bấm Review (lenh tăng) → tra với bảng nhập của đúng lần bấm đó.
  const nhapNay = useRef(nhap)
  nhapNay.current = nhap
  useEffect(() => {
    if (lenh > 0) void tra(nhapNay.current)
  }, [lenh, tra])

  // Clone xong thì tra lại cùng cặp (tồn, giá trong Master có thể đã đổi).
  const dv = useRef(dataVersion)
  useEffect(() => {
    if (dv.current === dataVersion) return
    dv.current = dataVersion
    if (daTra) void tra(daTra)
  }, [dataVersion, daTra, tra])

  const onClear = () => {
    lan.current += 1            // câu trả lời đang bay (nếu có) bị bỏ
    setResult(null)
    setDaTra(null)
    setError(null)
    setLoading(false)
  }

  if (!loading && !error && !result) return null

  const tong = result ? result.items.length + result.missing.length : 0
  /** Mã khác nhau của bảng (mã trùng chỉ một dòng trong file xuất). */
  const soXuat = result ? new Set(result.rows.map((r) => r.product ? `s${r.product.sku_id}` : `m${r.input.toUpperCase()}`)).size : 0
  const soSku = result ? new Set(result.items.map((h) => h.product.sku_id)).size : 0
  const xuat = () => {
    if (!result) return
    onExport(tick.count > 0 ? { sku_ids: [...tick.picked] } : { models: result.rows.map((r) => r.input) })
  }

  return (
    <div className="rv kq" ref={root}>
      <div className="kq__dem">
        {result && <span><So>{count(tong)}</So> mã</span>}
        {result && <span className="kq__nho">trên <So>{count(result.asked)}</So> mã đã hỏi</span>}
        <button type="button" className="btn kq__btn" onClick={onClear} title="Bỏ kết quả Review, giữ bảng nhập">
          Xoá review
        </button>
        {result && tong > 0 && !narrow && (
          <button type="button" className="btn kq__btn" onClick={xuat} title="Xuất ra file Excel trong outputs/">
            Xuất <So>{count(tick.count > 0 ? tick.count : soXuat)}</So>
          </button>
        )}
      </div>

      {loading && <Spinner label="Đang tra" />}
      {!loading && error && <ErrorState message={error} onRetry={daTra ? () => void tra(daTra) : undefined} />}

      {!loading && !error && result && (
        <>
          {/* Tóm tắt ở đầu, chi tiết ở cuối bảng — bấm là nhảy tới dòng đầu tiên không có. */}
          {result.missing.length > 0 && (
            <button type="button" className="rv__jump"
                    onClick={() => root.current?.querySelector('.rv__row.is-missing')?.scrollIntoView({ block: 'center' })}>
              <Warning size={13} weight="fill" aria-hidden="true" />
              {count(result.missing.length)} mã không tìm thấy
              <span className="rv__jhint">bấm để xem</span>
            </button>
          )}
          {result.duplicates.length > 0 && (
            <p className="kq__warn">
              {count(result.duplicates.length)} mã bị lặp trong danh sách bạn nhập, mỗi mã chỉ tra
              một lần và SL được cộng dồn: {result.duplicates.slice(0, 5).join(', ')}
              {result.duplicates.length > 5 && '…'}
            </p>
          )}
          {result.overflow > 0 && (
            <p className="kq__warn">
              Danh sách vượt 500 mã. {count(result.overflow)} mã cuối bị bỏ qua. Chia nhỏ ra rồi tra lại.
            </p>
          )}

          {tong === 0 ? (
            <Empty>Không mã nào trong danh sách khớp danh mục.</Empty>
          ) : (
            <div className="kq__wrap rv__wrap">
              <table className="kq__t rv__t" aria-label="Kết quả Review">
                <thead>
                  <tr>
                    {/* Chỉ dòng tìm thấy mới tick được: dòng không tìm thấy không có sku_id để xuất. */}
                    {!narrow && (
                      <th className="rv__tk">
                        <input type="checkbox" aria-label="Chọn tất cả"
                               checked={tick.count > 0 && tick.count >= soSku}
                               onChange={() => tick.setAll(result.items.map((h) => h.product.sku_id))} />
                      </th>
                    )}
                    <th>Mã</th>
                    <th className="n">Giá List</th>
                    <th className="n">Tồn MB</th>
                    <th className="n">Tồn MN</th>
                    <th className="n">Tồn tổng</th>
                    <th className="n">SL</th>
                  </tr>
                </thead>
                <tbody>
                  {/* `rows`: MỌI mã theo đúng thứ tự đã nhập, kể cả mã không tìm thấy —
                      bảng này là bản xem trước của file sắp xuất. */}
                  {result.rows.map((r, i) => {
                    const sl = (
                      <td className={`n mono rv__sl${r.sl_loi ? ' is-loi' : ''}`}
                          title={r.sl_loi ? 'SL không đọc được' : undefined} data-vfx="so">
                        {r.sl === undefined ? '' : num(r.sl)}
                      </td>
                    )
                    const p = r.product
                    if (!p) {
                      return (
                        <tr key={`miss-${i}`} className="rv__row is-missing">
                          {!narrow && <td className="rv__tk" />}
                          <td className="rv__ma">
                            <span className="rv__m">{r.input}</span>
                            <span className="rv__s">không tìm thấy</span>
                          </td>
                          <td className="n rv__kt" colSpan={4}>không tìm thấy</td>
                          {sl}
                        </tr>
                      )
                    }
                    const gia = p.list_price as number | null
                    return (
                      <tr key={`${p.sku_id}-${i}`} className="rv__row" tabIndex={0}
                          onClick={() => onOpen(p.sku_id)}
                          onKeyDown={(e) => { if (e.key === 'Enter') onOpen(p.sku_id) }}>
                        {!narrow && (
                          // Ô tick không mở card: chặn cú bấm trước khi tới dòng.
                          <td className="rv__tk" onClick={(e) => e.stopPropagation()}>
                            <input type="checkbox" checked={tick.picked.has(p.sku_id)}
                                   onChange={() => tick.toggle(p.sku_id)} aria-label={`Chọn ${p.model}`} />
                          </td>
                        )}
                        <td className="rv__ma">
                          <span className="rv__m" data-vfx="ma">{p.model}</span>
                          <span className="rv__s">{(p.product_name as string) || (p.series as string)}</span>
                        </td>
                        <td className={`n mono rv__g${gia ? '' : ' rv__warn'}`} data-vfx="so">{gia ? num(gia) : 'chưa có giá'}</td>
                        <td className="n mono rv__mb" data-vfx="so">{so(p.stock_mb)}</td>
                        <td className="n mono rv__mn" data-vfx="so">{so(p.stock_mn)}</td>
                        <td className="n mono rv__tong" data-vfx="so">{so(p.stock_total)}</td>
                        {sl}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

        </>
      )}
    </div>
  )
}
