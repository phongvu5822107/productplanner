/** Khung Đặt hàng (mặt thứ 7, chỉ trên máy tính): review đặt hàng theo sale plan.
 *
 *  Người dùng nhập bảng Model · SL (= sale plan của tháng cần đặt, xem NhapMa) rồi bấm
 *  Review; phần kết quả (đèn, sửa, Xuất, Lịch sử xuất) nằm ở DatHangKetQua và chỉ chạy
 *  khi `lenh` tăng.
 *
 *  Chưa mở khung thì không gọi gì: lần đầu `active` mới nạp lịch sử. */
import { useEffect, useMemo, useState } from 'react'
import { useApp } from '@/app/store'
import { when } from '@/services/format'
import { load, save } from '@/services/storage'
import {docTrangThai,capNhatTrangThai} from '@/services/trangThai'
import { DatHangKetQua } from './DatHangKetQua'
import { donDong, NhapMa, thanhChu, type DongNhap } from './NhapMa'
import './dathang.css'

const THANG = Array.from({ length: 12 }, (_, i) => i + 1)
const thangSau = () => (new Date().getMonth() + 1) % 12 + 1

export function DatHangPanel({ active }: { active: boolean }) {
  const { status } = useApp()
  const [nhap, setNhap] = useState<DongNhap[]>(()=>donDong((docTrangThai()?.datHang??'').split('\n').map(line=>{const [ma='',sl='']=line.split('\t');return {ma,sl}})))
  const text = useMemo(() => thanhChu(nhap), [nhap])
  useEffect(()=>{capNhatTrangThai({datHang:text})},[text])
  const [thang, setThang] = useState(thangSau)
  const [nguoi, setNguoi] = useState(() => load<string>('dhNguoiDeNghi', ''))
  /** Số lần bấm Review. */
  const [lenh, setLenh] = useState(0)
  const [dang, setDang] = useState(false)

  const bamReview = () => {
    // Dồn dòng trống ở giữa: số dòng trên bảng nhập = "Dòng n" server báo. Chữ
    // gửi đi không đổi (thanhChu đã bỏ dòng trống).
    setNhap(donDong(nhap))
    setLenh((n) => n + 1)
  }

  return (
    <section className="panel dh">
      <div className="panel__hd">
        <div className="panel__top">
          <h2 className="panel__t">Đặt hàng</h2>
          {/* Không đặt nút Clone thứ hai ở đây: nút Clone của thanh trên luôn thấy,
              clone xong thì khung tự review lại (dataVersion). */}
          <span className="panel__sub">{`Dữ liệu Master lúc ${when(status?.last_run?.finished_at)}`}</span>
        </div>
      </div>

      <div className="panel__bd dh__bd">
        <div className="dh__vao">
          <NhapMa rows={nhap} onChange={setNhap} />
          <div className="dh__opt">
            <span className="dh__sel">
              <span>Plan tháng</span>
              <select aria-label="Tháng plan" value={thang} onChange={(e) => setThang(Number(e.target.value))}>
                {THANG.map((m) => <option key={m} value={m}>{`T${m}`}</option>)}
              </select>
            </span>
            <span className="dh__sel">
              <span>Người đề nghị</span>
              <input className="dh__nguoi" aria-label="Người đề nghị" maxLength={60} value={nguoi}
                     onChange={(e) => { setNguoi(e.target.value); save('dhNguoiDeNghi', e.target.value) }} />
            </span>
            <button type="button" className="btn btn--go dh__go" disabled={!text.trim() || dang}
                    onClick={bamReview}>{dang ? 'Đang review…' : 'Review'}</button>
          </div>
        </div>

        <DatHangKetQua lenh={lenh} text={text} thang={thang} nguoi={nguoi} active={active} onDang={setDang} />
      </div>
    </section>
  )
}
