import {ngayNgan,soVi} from '../lib/dinhDang';
import type {ThongKe} from '../services/types';

/** Hai ô số (spec 2026-12-16 mục 4), chỉ tính tin nhận: Tin hôm nay (kèm tổng và ngày của tin cũ nhất), Hội thoại có
 *  tin (cá nhân · nhóm). Chưa đọc được thì hiện "—" và lỗi đọc nếu có. */
export function OSoLieu({tk,loi=''}:{tk:ThongKe|null;loi?:string}){
 const phu=!tk?(loi?`Không đọc được thống kê: ${loi}`:'Đang đọc…')
  :tk.tong.tu_ngay?`Tổng ${soVi(tk.tong.so_tin)} tin nhận từ ${ngayNgan(tk.tong.tu_ngay)}`:'Chưa có tin nhận';
 return <div className="hai-o-so" data-vfx-khoi="1">
  <section className="o-the noi" aria-label="Tin hôm nay">
   <h2>{tk?`Tin hôm nay · ${ngayNgan(tk.hom_nay.ngay)}`:'Tin hôm nay'}</h2>
   <b className="so-lon" data-vfx="so" data-vfx-khoi="trong">{tk?soVi(tk.hom_nay.so_tin):'—'}</b>
   <small>{phu}</small>
  </section>
  <section className="o-the noi" aria-label="Hội thoại có tin">
   <h2>Hội thoại có tin</h2>
   <b className="so-lon" data-vfx="so" data-vfx-khoi="trong">{tk?soVi(tk.tong.hoi_thoai_ca_nhan+tk.tong.hoi_thoai_nhom):'—'}</b>
   {tk&&<small>{soVi(tk.tong.hoi_thoai_ca_nhan)} cá nhân · {soVi(tk.tong.hoi_thoai_nhom)} nhóm</small>}
  </section>
 </div>;
}
