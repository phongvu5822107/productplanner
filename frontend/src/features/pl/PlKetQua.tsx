/** Phần kết quả P&L: bảng lời lãi, tổng, Xuất Excel, Mở file / Mở thư mục.
 *
 *  Mỗi lần `lenh` tăng là một lần bấm Tính: server khớp mã với Master, lấy Giá vốn
 *  (VND), tính thành tiền / vốn / tổng / VAT / profit cho đúng `dong` lúc đó. Mã trùng
 *  không gộp, giữ thứ tự nhập. Không lưu gì.
 *
 *  `dong` đổi sau khi Tính thì kết quả cũ mờ đi và Xuất khoá tới khi Tính lại — file xuất
 *  luôn khớp bảng đang thấy. Xuất gửi lại ĐÚNG các dòng đã tính; mọi con số trong file do
 *  server tính lại từ DB. `lenh` = 0: không gọi gì. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useApp } from '@/app/store'
import { api, ApiError } from '@/services/api'
import { num } from '@/services/format'
import { So } from '@/components/Vfx'
import type { PlDongVao, PlKetQua as KetQua } from '@/services/types'
import '@/components/ketqua.css'
import './pl.css'

const loiChu = (e: unknown) => (e instanceof ApiError ? e.message : String(e))
/** Tiền làm tròn tới đồng, phẩy ngăn hàng nghìn như Master. */
const tien = (v: number | null) => (v === null ? '' : num(Math.round(v)))
const phanTram = (v: number) => `${(v * 100).toFixed(1)}%`

interface Xuat { dang: boolean; file: string | null; loi: string | null }
const XUAT_TRONG: Xuat = { dang: false, file: null, loi: null }

interface Props {
  /** Số lần bấm Tính; 0 = chưa bấm. */
  lenh: number
  /** Các dòng của bảng nhập hiện tại (đã bỏ dòng trống). */
  dong: PlDongVao[]
  /** Báo đang tính — khung nhập dùng để khoá nút. */
  onDang?: (dang: boolean) => void
}

export function PlKetQua({ lenh, dong, onDang }: Props) {
  const { dataVersion, pushToast } = useApp()
  const [kq, setKq] = useState<KetQua | null>(null)
  /** Các dòng của lần Tính đang hiện — Xuất gửi lại đúng chúng. */
  const [daTinh, setDaTinh] = useState<PlDongVao[] | null>(null)
  const [dang, setDang] = useState(false)
  const [loi, setLoi] = useState<string | null>(null)
  const [xuat, setXuat] = useState<Xuat>(XUAT_TRONG)
  /** Chỉ câu trả lời của lần Tính mới nhất được vào bảng. */
  const lan = useRef(0)

  const baoDang = useRef(onDang)
  baoDang.current = onDang
  useEffect(() => { baoDang.current?.(dang) }, [dang])

  const chay = useCallback(async (d: PlDongVao[]) => {
    const n = ++lan.current
    setDang(true)
    setLoi(null)
    try {
      const r = await api.plTinh(d)
      if (n !== lan.current) return
      setKq(r)
      setDaTinh(d)
    } catch (e) {
      if (n === lan.current) setLoi(loiChu(e))
    } finally {
      if (n === lan.current) setDang(false)
    }
  }, [])

  // Bấm Tính (lenh tăng) → tính đúng các dòng của lần bấm đó.
  const dongNay = useRef(dong)
  dongNay.current = dong
  useEffect(() => {
    if (lenh === 0) return
    setXuat(XUAT_TRONG)
    void chay(dongNay.current)
  }, [lenh, chay])

  // Clone xong (giá vốn Master có thể đổi) thì tính lại cùng các dòng, để bảng
  // đang thấy khớp với file Xuất (server lấy giá vốn lúc xuất).
  const dv = useRef(dataVersion)
  useEffect(() => {
    if (dv.current === dataVersion) return
    dv.current = dataVersion
    if (daTinh) void chay(daTinh)
  }, [dataVersion, daTinh, chay])

  /** Bỏ kết quả và hộp file vừa xuất; bảng nhập giữ nguyên (xoá nó là "Xoá hết"). */
  const xoaReview = () => {
    lan.current += 1            // câu trả lời của lần Tính đang bay (nếu có) bị bỏ
    setKq(null)
    setDaTinh(null)
    setLoi(null)
    setDang(false)
    setXuat(XUAT_TRONG)
  }

  const cu = daTinh !== null && JSON.stringify(daTinh) !== JSON.stringify(dong)
  const coTinh = kq?.dong.some((x) => x.trang_thai === 'tinh') ?? false
  const duocXuat = kq !== null && daTinh !== null && !cu && !dang && !xuat.dang && coTinh

  const bamXuat = async () => {
    if (!duocXuat || !daTinh) return
    setXuat({ dang: true, file: null, loi: null })
    try {
      const r = await api.plXuat(daTinh)
      setXuat({ dang: false, file: r.file, loi: null })
      pushToast({ tone: 'ok', text: `Đã xuất ${r.file} vào outputs/` })
    } catch (e) {
      setXuat({ dang: false, file: null, loi: loiChu(e) })
    }
  }

  const mo = async (file: string, kieu: 'file' | 'thu_muc') => {
    try { await api.plMo(file, kieu) } catch (e) { pushToast({ tone: 'err', text: loiChu(e) }) }
  }

  const t = kq?.tong
  const vat = kq ? `VAT ${Math.round(kq.vat * 100)}%` : ''

  return (
    <div className="kq">
      {loi && <p className="pl__loi" role="alert">{loi}</p>}

      {kq && t && (
        <div className={`pl__kq${cu ? ' is-cu' : ''}`}>
          <div className="kq__dem">
            <span><So>{kq.dong.length}</So> dòng</span>
            {kq.chua_tinh > 0 && <span className="kq__nho">{`${kq.chua_tinh} dòng chưa tính`}</span>}
            <button type="button" className="btn kq__btn" onClick={xoaReview}
                    title="Bỏ kết quả P&L, giữ bảng nhập">Xoá review</button>
            <button type="button" className="btn kq__btn" disabled={!duocXuat}
                    onClick={() => void bamXuat()}>{xuat.dang ? 'Đang xuất…' : 'Xuất Excel'}</button>
          </div>
          {cu && <p className="pl__cu">Đã sửa — bấm P&amp;L để tính lại</p>}
          <div className="kq__wrap">
            <table className="kq__t pl__t" aria-label="Kết quả P&L">
              <thead>
                <tr>
                  <th className="n">STT</th>
                  <th>Model</th>
                  <th className="n">SL</th>
                  <th className="n">Giá đang báo</th>
                  <th className="n">Thành tiền</th>
                  <th className="n">Giá vốn</th>
                  <th className="n">Thành tiền vốn</th>
                </tr>
              </thead>
              <tbody>
                {kq.dong.map((x) => (
                  <tr key={x.stt} className={`pl__r${x.lo ? ' is-lo' : ''}${x.trang_thai !== 'tinh' ? ' is-chua' : ''}`}>
                    <td className="n mono" data-vfx-tinh="">{x.stt}</td>
                    <td>
                      <span className="pl__ma">
                        <span>{x.ma}</span>
                        {x.model && x.model !== x.ma.trim() && <span className="pl__mm">→ <b data-vfx="ma">{x.model}</b></span>}
                      </span>
                    </td>
                    <td className="n mono" data-vfx="so">{num(x.sl)}</td>
                    <td className="n mono" data-vfx="so">{tien(x.gia)}</td>
                    {x.trang_thai === 'tinh' ? (
                      <>
                        <td className="n mono" data-vfx="so">{tien(x.thanh_tien)}</td>
                        <td className="n mono" data-vfx="so">{tien(x.gia_von)}</td>
                        <td className="n mono" data-vfx="so">{tien(x.thanh_tien_von)}</td>
                      </>
                    ) : <td colSpan={3} className="pl__gc">{x.ghi_chu}</td>}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr><th colSpan={4}>Tổng (chưa VAT)</th><td className="n mono" data-vfx="so">{tien(t.ban)}</td>
                  <td /><td className="n mono" data-vfx="so">{tien(t.von)}</td></tr>
                <tr><th colSpan={4}>{vat}</th><td className="n mono" data-vfx="so">{tien(t.vat_ban)}</td>
                  <td /><td className="n mono" data-vfx="so">{tien(t.vat_von)}</td></tr>
                <tr><th colSpan={4}>Tổng gồm VAT</th><td className="n mono" data-vfx="so">{tien(t.ban_gom_vat)}</td>
                  <td /><td className="n mono" data-vfx="so">{tien(t.von_gom_vat)}</td></tr>
                <tr className="pl__profit"><th colSpan={4}>Profit (chưa VAT)</th>
                  <td className="n mono" data-vfx="so">{tien(t.profit)}</td>
                  <td colSpan={2} className="mono" data-vfx="so">{phanTram(t.pct)}</td></tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {xuat.loi && <p className="pl__loi" role="alert">{xuat.loi}</p>}
      {xuat.file && (
        <section className="pl__file" aria-label="Kết quả xuất">
          <b className="mono">{xuat.file}</b>
          <button type="button" className="btn pl__btn" onClick={() => void mo(xuat.file!, 'file')}>Mở file</button>
          <button type="button" className="btn pl__btn" onClick={() => void mo(xuat.file!, 'thu_muc')}>Mở thư mục</button>
        </section>
      )}
    </div>
  )
}
