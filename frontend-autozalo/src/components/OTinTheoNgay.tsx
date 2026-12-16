import {ngayNgan,soVi} from '../lib/dinhDang';
import {tenHienThi} from '../services/tenNhom';
import type {TenNhom,ThongKe} from '../services/types';

/** Chiều cao tối đa của cột (px); cột 0 tin vẫn cao 3px để thấy đủ 14 ngày. */
const CAO=110;

/** Ô Tin theo ngày + Top 3 nhóm (spec 2026-12-16 mục 8): 14 cột tin nhận theo giờ gửi, kết thúc hôm nay; ba nhóm nhiều
 *  tin nhận nhất, tên lấy trong bảng tên nhóm, chưa có thì hiện groupID. */
export function OTinTheoNgay({tk,tenNhom={}}:{tk:ThongKe|null;tenNhom?:TenNhom}){
 const ngay=tk?.theo_ngay??[];const max=Math.max(1,...ngay.map(d=>d.so_tin));
 const nhom=(tk?.nhom??[]).slice(0,3);
 return <section className="o-ngay noi" aria-label="Tin theo ngày">
  <h2>Tin theo ngày</h2>
  {!tk?<p className="muted">Đang đọc…</p>:<ol className="bieu-do" aria-label="Tin nhận theo ngày">
   {ngay.map(d=><li key={d.ngay} title={`${ngayNgan(d.ngay)}: ${soVi(d.so_tin)} tin`}>
    <span className="so-cot" aria-hidden="true">{d.so_tin>0?soVi(d.so_tin):''}</span>
    <span className="cot" style={{height:`${d.so_tin>0?Math.max(3,Math.round(d.so_tin/max*CAO)):3}px`}}/>
    <span className="ngay-cot" aria-hidden="true">{d.ngay.slice(8,10)}</span>
    <span className="chi-doc">{ngayNgan(d.ngay)}: {soVi(d.so_tin)} tin</span>
   </li>)}
  </ol>}
  <h2>Top 3 nhóm</h2>
  {tk&&(nhom.length?<table className="top-nhom" aria-label="Top 3 nhóm">
   <thead><tr><th>Nhóm</th><th>Tin nhận</th></tr></thead>
   <tbody>{nhom.map(n=><tr key={n.thread_id}><td title={tenNhom[n.thread_id]?n.thread_id:undefined}>{tenHienThi(n.thread_id,tenNhom)}</td><td>{soVi(n.so_tin)}</td></tr>)}</tbody>
  </table>:<p className="muted">Chưa có tin nhóm</p>)}
 </section>;
}
