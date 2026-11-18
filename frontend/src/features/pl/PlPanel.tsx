/** Khung P&L (mặt thứ 8, chỉ trên máy tính): tính lời lãi một báo giá.
 *
 *  Người dùng nhập bảng Model · SL · Giá đang báo (dán từ Excel) rồi bấm Tính:
 *  server khớp mã với Master, lấy Giá vốn (VND), tính thành tiền / vốn / tổng /
 *  VAT / profit. Mã trùng không gộp, giữ thứ tự nhập. Không lưu gì.
 *
 *  Sửa bất kỳ ô nhập nào sau khi Tính thì kết quả cũ mờ đi và Xuất khoá tới khi
 *  Tính lại — file xuất luôn khớp bảng đang thấy. Xuất gửi lại ĐÚNG các dòng đã
 *  tính; mọi con số trong file do server tính lại từ DB.
 *
 *  Chưa mở khung thì không gọi gì. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '@/app/store'
import {
  BangNhap, donDongBang, slHopLe, type CotNhap, type DongBang,
} from '@/components/BangNhap'
import { api, ApiError } from '@/services/api'
import {docTrangThai,capNhatTrangThai} from '@/services/trangThai'
import { num, when } from '@/services/format'
import type { PlDongVao, PlKetQua } from '@/services/types'
import './pl.css'

const loiChu = (e: unknown) => (e instanceof ApiError ? e.message : String(e))
/** Giá copy từ ô định dạng tiền: bỏ ký hiệu tiền như server (app/pl.py: doc_gia). */
const giaHopLe = (s: string) => slHopLe(s.replace(/₫|vnđ|vnd|đ/gi, ''))

// Tên ô riêng ("Model báo giá dòng n"): bảng nhập Đặt hàng cùng nằm trên trống
// cũng có "Model dòng n" / "SL dòng n".
const COTS: CotNhap[] = [
  { key: 'ma', nhan: 'Model', aria: 'Model báo giá', goiY: 'Dán từ Excel: Model · SL · Giá' },
  { key: 'sl', nhan: 'SL', aria: 'SL báo giá', so: true, goiY: 'SL' },
  { key: 'gia', nhan: 'Giá báo', so: true, goiY: 'Giá đang báo', hopLe: giaHopLe },
]

/** Các dòng gửi server: bỏ dòng trống, giữ thứ tự. */
const thanhDong = (rows: DongBang[]): PlDongVao[] => rows
  .map((d) => ({ ma: (d.ma ?? '').trim(), sl: (d.sl ?? '').trim(), gia: (d.gia ?? '').trim() }))
  .filter((d) => d.ma || d.sl || d.gia)

/** Tiền làm tròn tới đồng, phẩy ngăn hàng nghìn như Master. */
const tien = (v: number | null) => (v === null ? '' : num(Math.round(v)))
const phanTram = (v: number) => `${(v * 100).toFixed(1)}%`

interface Xuat { dang: boolean; file: string | null; loi: string | null }
const XUAT_TRONG: Xuat = { dang: false, file: null, loi: null }

export function PlPanel({ active: _active }: { active: boolean }) {
  const { status, dataVersion, pushToast } = useApp()
  const [nhap, setNhap] = useState<DongBang[]>(()=>donDongBang((docTrangThai()?.pl??'').split('\n').map(line=>{const [ma='',sl='',gia='']=line.split('\t');return {ma,sl,gia}}),COTS))
  useEffect(()=>{capNhatTrangThai({pl:nhap.filter(r=>r.ma||r.sl||r.gia).map(r=>[r.ma,r.sl,r.gia].join('\t')).join('\n')})},[nhap])
  const gui = useMemo(() => thanhDong(nhap), [nhap])
  const [kq, setKq] = useState<PlKetQua | null>(null)
  /** Các dòng của lần Tính đang hiện — Xuất gửi lại đúng chúng. */
  const [daTinh, setDaTinh] = useState<PlDongVao[] | null>(null)
  const [dang, setDang] = useState(false)
  const [loi, setLoi] = useState<string | null>(null)
  const [xuat, setXuat] = useState<Xuat>(XUAT_TRONG)
  /** Chỉ câu trả lời của lần Tính mới nhất được vào bảng. */
  const lan = useRef(0)

  const chay = useCallback(async (dong: PlDongVao[]) => {
    const n = ++lan.current
    setDang(true)
    setLoi(null)
    try {
      const r = await api.plTinh(dong)
      if (n !== lan.current) return
      setKq(r)
      setDaTinh(dong)
    } catch (e) {
      if (n === lan.current) setLoi(loiChu(e))
    } finally {
      if (n === lan.current) setDang(false)
    }
  }, [])

  // Clone xong (giá vốn Master có thể đổi) thì tính lại cùng các dòng, để bảng
  // đang thấy khớp với file Xuất (server lấy giá vốn lúc xuất).
  const dv = useRef(dataVersion)
  useEffect(() => {
    if (dv.current === dataVersion) return
    dv.current = dataVersion
    if (daTinh) void chay(daTinh)
  }, [dataVersion, daTinh, chay])

  const bamTinh = () => {
    // Dồn dòng trống ở giữa: STT kết quả = số dòng trên bảng nhập.
    setNhap(donDongBang(nhap, COTS))
    setXuat(XUAT_TRONG)
    void chay(gui)
  }

  const xoaHet = () => {
    lan.current += 1            // câu trả lời của lần Tính đang bay (nếu có) bị bỏ
    setKq(null)
    setDaTinh(null)
    setLoi(null)
    setDang(false)
    setXuat(XUAT_TRONG)
  }

  const cu = daTinh !== null && JSON.stringify(daTinh) !== JSON.stringify(gui)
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
    <section className="panel pl">
      <div className="panel__hd">
        <div className="panel__top">
          <h2 className="panel__t">P&amp;L</h2>
          <span className="panel__sub">{`Dữ liệu Master lúc ${when(status?.last_run?.finished_at)}`}</span>
        </div>
      </div>

      <div className="panel__bd pl__bd">
        <div className="pl__vao">
          <BangNhap cots={COTS} rows={nhap} onChange={setNhap} nhanBang="Danh sách báo giá" ghep="trai-phai"
                    huongDan="Dán 3 cột Model · SL · Giá đang báo vào ô Model, hoặc dán từng cột"
                    onXoaHet={xoaHet} />
          <div className="pl__row">
            <button type="button" className="btn btn--go pl__go" disabled={gui.length === 0 || dang}
                    onClick={bamTinh}>{dang ? 'Đang tính…' : 'Tính'}</button>
          </div>
        </div>

        {loi && <p className="pl__loi" role="alert">{loi}</p>}

        {kq && t && (
          <div className={`pl__kq${cu ? ' is-cu' : ''}`}>
            {cu && <p className="pl__cu">Đã sửa — bấm Tính lại</p>}
            <div className="pl__wrap">
              <table className="pl__t" aria-label="Kết quả P&L">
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
                      <td className="n mono">{x.stt}</td>
                      <td>
                        <span className="pl__ma">
                          <span>{x.ma}</span>
                          {x.model && x.model !== x.ma.trim() && <span className="pl__mm">→ <b>{x.model}</b></span>}
                        </span>
                      </td>
                      <td className="n mono">{num(x.sl)}</td>
                      <td className="n mono">{tien(x.gia)}</td>
                      {x.trang_thai === 'tinh' ? (
                        <>
                          <td className="n mono">{tien(x.thanh_tien)}</td>
                          <td className="n mono">{tien(x.gia_von)}</td>
                          <td className="n mono">{tien(x.thanh_tien_von)}</td>
                        </>
                      ) : <td colSpan={3} className="pl__gc">{x.ghi_chu}</td>}
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr><th colSpan={4}>Tổng (chưa VAT)</th><td className="n mono">{tien(t.ban)}</td>
                    <td /><td className="n mono">{tien(t.von)}</td></tr>
                  <tr><th colSpan={4}>{vat}</th><td className="n mono">{tien(t.vat_ban)}</td>
                    <td /><td className="n mono">{tien(t.vat_von)}</td></tr>
                  <tr><th colSpan={4}>Tổng gồm VAT</th><td className="n mono">{tien(t.ban_gom_vat)}</td>
                    <td /><td className="n mono">{tien(t.von_gom_vat)}</td></tr>
                  <tr className="pl__profit"><th colSpan={4}>Profit (chưa VAT)</th>
                    <td className="n mono">{tien(t.profit)}</td>
                    <td colSpan={2} className="mono">{phanTram(t.pct)}</td></tr>
                </tfoot>
              </table>
            </div>
            <div className="pl__row">
              {kq.chua_tinh > 0 && <span className="pl__nho">{`${kq.chua_tinh} dòng chưa tính`}</span>}
              <button type="button" className="btn btn--go pl__go" disabled={!duocXuat}
                      onClick={() => void bamXuat()}>{xuat.dang ? 'Đang xuất…' : 'Xuất Excel'}</button>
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
    </section>
  )
}
