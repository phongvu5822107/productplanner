import {gioPhutNgay,kichThuoc,soVi} from '../lib/dinhDang';
import type {ThongKe} from '../services/types';

/** Ô Sự kiện đã ghi (spec 2026-12-16 mục 5): đếm mọi dòng đã ghi, kể cả tin tự gửi; 5 loại nhiều nhất và ô "khác";
 *  chân ô là dung lượng autozalo.db (cả file -wal) và giờ ghi gần nhất. */
export function OSuKienDaGhi({tk}:{tk:ThongKe|null}){
 const ds=tk?.su_kien??[];const dau=ds.slice(0,5);const con=ds.slice(5);
 return <section className="o-ghi noi" aria-label="Sự kiện đã ghi" data-vfx-khoi="trong">
  <h2>Sự kiện đã ghi</h2>
  {!tk?<p className="muted">Đang đọc…</p>:!ds.length?<p className="muted">Chưa có sự kiện</p>
   :<ul className="o-loai" aria-label="Sự kiện đã ghi theo loại">
    {dau.map(s=><li key={s.loai} className="lom"><b data-vfx="so">{soVi(s.so)}</b><span title={s.loai}>{s.loai}</span>
     {s.loai==='message'&&<small>gồm cả tin gửi đi</small>}</li>)}
    {con.length>0&&<li className="lom"><b data-vfx="so">{soVi(con.reduce((a,s)=>a+s.so,0))}</b><span>khác ({con.length} loại)</span></li>}
   </ul>}
  {tk&&<p className="chan-o"><span>autozalo.db · {tk.db.kich_thuoc===null?'—':kichThuoc(tk.db.kich_thuoc)}</span>
   {tk.db.ghi_gan_nhat!==null&&<span>Ghi gần nhất {gioPhutNgay(tk.db.ghi_gan_nhat)}</span>}</p>}
 </section>;
}
