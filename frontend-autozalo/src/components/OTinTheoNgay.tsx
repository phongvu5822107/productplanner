import {ngayNgan,soVi} from '../lib/dinhDang';
import {tenHienThi} from '../services/tenNhom';
import type {TenNhom,ThongKe} from '../services/types';

/** Chiều cao tối đa của cột (px); cột 0 tin vẫn cao 3px để thấy đủ 14 ngày. */
const CAO=110;

/** Ô Tin theo ngày + Top 3 nhóm (spec 2026-12-16 mục 8): 14 cột tin nhận theo giờ gửi, kết thúc hôm nay (tiêu đề phụ ghi
 *  khoảng ngày, nhãn cột chỉ ghi ngày cho vừa chỗ); bảng ba nhóm nhiều tin nhận nhất: #, tên (bảng tên nhóm, chưa có thì
 *  groupID), số tin, thanh tỷ trọng so với nhóm đứng đầu; tiêu đề phụ là số nhóm và tổng tin nhận trong nhóm. */
export function OTinTheoNgay({tk,tenNhom={}}:{tk:ThongKe|null;tenNhom?:TenNhom}){
 const ngay=tk?.theo_ngay??[];const max=Math.max(1,...ngay.map(d=>d.so_tin));
 const tatCaNhom=tk?.nhom??[];const nhom=tatCaNhom.slice(0,3);const dau=Math.max(1,nhom[0]?.so_tin??1);
 const tu=ngay[0];const den=ngay[ngay.length-1];
 return <section className="o-ngay noi" aria-label="Tin theo ngày">
  <div className="dau-o"><h2>Tin theo ngày</h2>
   {tu&&den&&<small>tin nhận theo giờ gửi · {ngayNgan(tu.ngay)}–{ngayNgan(den.ngay)}</small>}</div>
  {!tk?<p className="muted">Đang đọc…</p>:<ol className="bieu-do" aria-label="Tin nhận theo ngày" data-vfx-khoi="trong">
   {ngay.map(d=><li key={d.ngay} title={`${ngayNgan(d.ngay)}: ${soVi(d.so_tin)} tin`}>
    <span className="so-cot" aria-hidden="true" data-vfx="so">{d.so_tin>0?soVi(d.so_tin):''}</span>
    <span className="cot" style={{height:`${d.so_tin>0?Math.max(3,Math.round(d.so_tin/max*CAO)):3}px`}} data-vfx-thanh="y"/>
    <span className="ngay-cot" aria-hidden="true">{d.ngay.slice(8,10)}</span>
    <span className="chi-doc">{ngayNgan(d.ngay)}: {soVi(d.so_tin)} tin</span>
   </li>)}
  </ol>}
  <div className="dau-o"><h2>Top 3 nhóm</h2>
   {tatCaNhom.length>0&&<small>{soVi(tatCaNhom.length)} nhóm · {soVi(tatCaNhom.reduce((a,n)=>a+n.so_tin,0))} tin</small>}</div>
  {tk&&(nhom.length?<table className="top-nhom" aria-label="Top 3 nhóm" data-vfx-khoi="trong">
   <thead><tr><th>#</th><th>Nhóm</th><th>Số tin</th><th>Tỷ trọng</th></tr></thead>
   <tbody>{nhom.map((n,i)=>{const pt=Math.round(n.so_tin/dau*100);return <tr key={n.thread_id}>
    <td>{i+1}</td><td title={tenNhom[n.thread_id]?n.thread_id:undefined}>{tenHienThi(n.thread_id,tenNhom)}</td><td data-vfx="so">{soVi(n.so_tin)}</td>
    <td className="ty-trong"><span className="thanh-ty-trong" style={{width:`${pt}%`}} data-vfx-thanh="x"/><span className="chi-doc">{pt}% so với nhóm đầu</span></td>
   </tr>})}</tbody>
  </table>:<p className="muted">Chưa có tin nhóm</p>)}
 </section>;
}
