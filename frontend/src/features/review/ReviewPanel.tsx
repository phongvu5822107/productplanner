/** Khung Review: một bảng nhập Model · SL · Giá đang báo cho ba việc.
 *
 *  - **Review**: tra nhiều mã (Tra nhiều mã cũ) kèm tồn MB / MN / Tổng và SL đã nhập.
 *  - **P&L**: lời lãi báo giá. Giá trống → server lấy Giá List.
 *  - **Đặt hàng**: review đặt hàng theo sale plan (+10% bảo hành ở server).
 *
 *  SL trống = 1 ở cả ba (server điền). Bấm một nút: dồn dòng trống rồi chạy nút đó với bảng
 *  hiện tại; vùng kết quả hiện kết quả của nút vừa bấm, hai kết quả kia giữ nguyên (ẩn).
 *  P&L, Đặt hàng và hàng tuỳ chọn chỉ có trên máy tính tại chỗ (cửa sổ không hẹp).
 *
 *  Bảng nhập và nút đang hiện lưu theo phiên: mở lại khung lần đầu thì chạy lại nút đó.
 *  Chưa tới khung thì không gọi gì. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '@/app/store'
import { BangNhap, donDongBang, type DongBang } from '@/components/BangNhap'
import { DatHangKetQua } from '@/features/dathang/DatHangKetQua'
import { PlKetQua } from '@/features/pl/PlKetQua'
import type { ExportInput } from '@/features/search/useExport'
import { when } from '@/services/format'
import { Ngay } from '@/components/Vfx'
import { load, save } from '@/services/storage'
import { capNhatTrangThai, docTrangThai, laTaiMay, type NutReview } from '@/services/trangThai'
import { useNarrow } from '@/services/useNarrow'
import { chuDatHang, choTra, coMa, COTS, docNhap, luuNhap, thanhDong } from './nhap'
import { TraKetQua } from './TraKetQua'
import './review.css'
import { Panel } from '@/components/Panel'
import { IconKhung } from '@/design/icons'

type Nut = Exclude<NutReview, ''>
const NUT: [Nut, string][] = [['review', 'Review'], ['pl', 'P&L'], ['dathang', 'Đặt hàng']]
const THANG = Array.from({ length: 12 }, (_, i) => i + 1)
const thangSau = () => (new Date().getMonth() + 1) % 12 + 1
const LENH_TRONG: Record<Nut, number> = { review: 0, pl: 0, dathang: 0 }

interface Props {
  active: boolean
  onOpen: (sku: number) => void
  onExport: (p: ExportInput) => void
}

export function ReviewPanel({ active, onOpen, onExport }: Props) {
  const { status } = useApp()
  const narrow = useNarrow()
  /** P&L và Đặt hàng ghi file / đọc DB riêng của máy: chỉ trên máy tính tại chỗ. */
  const dayDu = laTaiMay() && !narrow

  const [rows, setRows] = useState<DongBang[]>(() => docNhap(docTrangThai()?.review ?? ''))
  useEffect(() => { capNhatTrangThai({ review: luuNhap(rows) }) }, [rows])
  const [nut, setNut] = useState<NutReview>(() => docTrangThai()?.reviewNut ?? '')
  useEffect(() => { capNhatTrangThai({ reviewNut: nut }) }, [nut])
  const [thang, setThang] = useState(thangSau)
  const [nguoi, setNguoi] = useState(() => load<string>('dhNguoiDeNghi', ''))
  /** Số lần bấm từng nút; "Xoá hết" đặt lại 0 và dựng lại ba kết quả (key) cho trống. */
  const [lenh, setLenh] = useState(LENH_TRONG)
  const [xoa, setXoa] = useState(0)

  const tra = useMemo(() => choTra(rows), [rows])
  const dong = useMemo(() => thanhDong(rows), [rows])
  const text = useMemo(() => chuDatHang(rows), [rows])
  const co = coMa(rows)
  const coNut = (n: NutReview): n is Nut => n === 'review' || ((n === 'pl' || n === 'dathang') && dayDu)
  /** Kết quả đang hiện: nút vừa bấm, nếu nút đó dùng được ở đây. */
  const hien = coNut(nut) ? nut : ''

  const bam = (n: Nut) => {
    // Dồn dòng trống ở giữa: số dòng trên bảng = "Dòng n"/STT mà kết quả báo.
    setRows((r) => donDongBang(r, COTS))
    setNut(n)
    setLenh((l) => ({ ...l, [n]: l[n] + 1 }))
  }

  // Lần đầu tới khung sau khi tải trang: chạy lại nút đang hiện của phiên trước.
  const daMo = useRef(false)
  const nay = useRef({ nut, co, coNut })
  nay.current = { nut, co, coNut }
  useEffect(() => {
    if (!active || daMo.current) return
    daMo.current = true
    const { nut: n, co: c, coNut: dung } = nay.current
    if (c && dung(n)) setLenh((l) => ({ ...l, [n]: l[n] + 1 }))
  }, [active])

  const xoaHet = () => {
    setLenh(LENH_TRONG)
    setNut('')
    setXoa((x) => x + 1)
  }

  // Ba nút nằm bên phải hàng "N dòng · Xoá hết" của bảng nhập.
  const nut3 = NUT.filter(([n]) => coNut(n)).map(([n, ten]) => (
    <button key={n} type="button" className={`btn rvp__go${hien === n ? ' is-on' : ''}`}
            aria-current={hien === n ? 'true' : undefined} disabled={!co}
            onClick={() => bam(n)}>{ten}</button>
  ))

  return (
    <Panel className="rvp">
      <div className="panel__hd">
        <div className="panel__top">
          <IconKhung id="review" />
          <h2 className="panel__t">Review</h2>
          <span className="panel__sub">Dữ liệu Master lúc <Ngay>{when(status?.last_run?.finished_at)}</Ngay></span>
        </div>
      </div>

      <div className="panel__bd rvp__bd">
        <div className="rvp__vao">
          <BangNhap cots={COTS} rows={rows} onChange={setRows} nhanBang="Danh sách mã" ghep="trai-phai"
                    huongDan="Dán 3 cột Model · SL · Giá đang báo vào ô Model, hoặc dán từng cột"
                    onXoaHet={xoaHet} benPhai={nut3} />
          {dayDu && (
            <div className="rvp__opt">
              <span className="rvp__sel">
                <span>Plan tháng</span>
                <select aria-label="Tháng plan" value={thang} onChange={(e) => setThang(Number(e.target.value))}>
                  {THANG.map((m) => <option key={m} value={m}>{`T${m}`}</option>)}
                </select>
              </span>
              <span className="rvp__sel">
                <span>Người đề nghị</span>
                <input className="rvp__nguoi" aria-label="Người đề nghị" maxLength={60} value={nguoi}
                       onChange={(e) => { setNguoi(e.target.value); save('dhNguoiDeNghi', e.target.value) }} />
              </span>
            </div>
          )}
        </div>

        {/* Ba kết quả luôn mount để mỗi nút giữ kết quả lần chạy cuối; chỉ hiện của nút vừa bấm. */}
        <div hidden={hien !== 'review'}>
          <TraKetQua key={`r${xoa}`} lenh={lenh.review} nhap={tra} onOpen={onOpen} onExport={onExport} />
        </div>
        <div hidden={hien !== 'pl'}>
          <PlKetQua key={`p${xoa}`} lenh={lenh.pl} dong={dong} />
        </div>
        <div hidden={hien !== 'dathang'}>
          <DatHangKetQua key={`d${xoa}`} lenh={lenh.dathang} text={text} thang={thang} nguoi={nguoi} />
        </div>
      </div>
    </Panel>
  )
}
