/** Khung P&L (mặt thứ 8, chỉ trên máy tính): tính lời lãi một báo giá.
 *
 *  Người dùng nhập bảng Model · SL · Giá đang báo (dán từ Excel) rồi bấm Tính; phần
 *  kết quả (bảng, tổng, Xuất) nằm ở PlKetQua và chỉ chạy khi `lenh` tăng.
 *
 *  Chưa mở khung thì không gọi gì. */
import { useEffect, useMemo, useState } from 'react'
import { useApp } from '@/app/store'
import { BangNhap, donDongBang, type DongBang } from '@/components/BangNhap'
import { COTS, thanhDong } from '@/features/review/nhap'
import {docTrangThai,capNhatTrangThai} from '@/services/trangThai'
import { when } from '@/services/format'
import { PlKetQua } from './PlKetQua'
import './pl.css'

export function PlPanel({ active: _active }: { active: boolean }) {
  const { status } = useApp()
  const [nhap, setNhap] = useState<DongBang[]>(()=>donDongBang((docTrangThai()?.pl??'').split('\n').map(line=>{const [ma='',sl='',gia='']=line.split('\t');return {ma,sl,gia}}),COTS))
  useEffect(()=>{capNhatTrangThai({pl:nhap.filter(r=>r.ma||r.sl||r.gia).map(r=>[r.ma,r.sl,r.gia].join('\t')).join('\n')})},[nhap])
  const gui = useMemo(() => thanhDong(nhap), [nhap])
  /** Số lần bấm Tính; "Xoá hết" đặt lại 0 và dựng lại phần kết quả (key) cho trống. */
  const [lenh, setLenh] = useState(0)
  const [xoa, setXoa] = useState(0)
  const [dang, setDang] = useState(false)

  const bamTinh = () => {
    // Dồn dòng trống ở giữa: STT kết quả = số dòng trên bảng nhập.
    setNhap(donDongBang(nhap, COTS))
    setLenh((n) => n + 1)
  }

  const xoaHet = () => {
    setLenh(0)
    setXoa((n) => n + 1)
    setDang(false)
  }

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

        <PlKetQua key={xoa} lenh={lenh} dong={gui} onDang={setDang} />
      </div>
    </section>
  )
}
