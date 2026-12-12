import {useEffect,useState} from 'react';
import {az} from '../services/api';
import {gioNgay} from '../lib/gio';
import type {DanhSachDongBo,LanDongBo,TinDongBo} from '../services/types';

const TRANG_THAI:Record<string,string>={xong:'xong',loi:'lỗi',huy:'đã huỷ'};
const moTaLan=(l:LanDongBo)=>`Lần gần nhất: ${gioNgay(l.bat_dau)} · ${TRANG_THAI[l.trang_thai??'']??'?'} · ${l.so_hoi_thoai??0} hội thoại · ${l.so_tin??0} tin`;

/** Hộp "Dữ liệu đồng bộ" (thanh trên, nút Đồng bộ): dữ liệu `syncMessages` đã lưu trong autozalo.db. Cột trái các hội
 *  thoại (thread_id, loại, số tin, giờ tin cuối, mới nhất trước); cột phải tin của hội thoại đang chọn, mới nhất trước,
 *  "Tải thêm" lấy tin cũ hơn tin cuối đang hiện. */
export function DongBo({onDong}:{onDong:()=>void}){
 const [ds,setDs]=useState<DanhSachDongBo|null>(null);const [loi,setLoi]=useState('');
 const [chon,setChon]=useState<string|null>(null);const [tin,setTin]=useState<TinDongBo[]>([]);
 const [con,setCon]=useState(false);const [dangTai,setDangTai]=useState(false);
 useEffect(()=>{az.dongBoList().then(setDs,(e:Error)=>setLoi(e.message))},[]);
 const tai=async(partition:string,truoc?:number)=>{
  setDangTai(true);
  try{
   const t=await az.dongBoTin(partition,truoc);
   setTin(cu=>truoc===undefined?t.items:[...cu,...t.items]);setCon(t.con);setLoi('');
  }catch(e){setLoi((e as Error).message)}finally{setDangTai(false)}
 };
 const chonHoiThoai=(partition:string)=>{setChon(partition);setTin([]);setCon(false);void tai(partition)};
 const cuoi=tin.length?tin[tin.length-1]:null;
 return <div className="lop mo" onClick={e=>{if(e.target===e.currentTarget)onDong()}}>
  <div className="hop rong" role="dialog" aria-modal="true" aria-label="Dữ liệu đồng bộ">
   <h2>Dữ liệu đồng bộ từ điện thoại</h2>
   {ds?.lan[0]&&<div className="muted">{moTaLan(ds.lan[0])}</div>}
   {loi&&<div className="loi" role="alert">{loi}</div>}
   {!ds?<div className="muted trong">Đang tải…</div>
    :!ds.hoi_thoai.length?<div className="muted trong">Chưa có dữ liệu đồng bộ. Chạy syncMessages (nhóm Phiên) để lấy tin từ điện thoại.</div>
    :<div className="dong-bo">
     <ul className="ds-ht" role="listbox" aria-label="Hội thoại đã đồng bộ">
      {ds.hoi_thoai.map(h=><li key={h.partition} role="option" aria-selected={chon===h.partition} className={chon===h.partition?'on':''}
        onClick={()=>chonHoiThoai(h.partition)}>
       <span className="mono">{h.thread_id??h.partition}</span>
       <span className="muted">{h.thread_type==='group'?'Nhóm':'Cá nhân'} · {h.so_tin} tin · {gioNgay(h.last_ts)}</span>
      </li>)}
     </ul>
     <div className="ds-tin" aria-label="Tin đã đồng bộ">
      {!chon?<p className="muted">Chọn một hội thoại.</p>:<>
       {!tin.length&&!dangTai&&<p className="muted">Không có tin.</p>}
       {tin.map(t=><div key={t.khoa} className="tin-db">
        <div className="muted">{gioNgay(t.ts)} · <span className="mono">{t.uid_from??'?'}</span></div>
        <div>{t.content}</div>
       </div>)}
       {con&&cuoi&&<button type="button" className="btn" disabled={dangTai} onClick={()=>void tai(chon,cuoi.ts??undefined)}>Tải thêm</button>}
      </>}
     </div>
    </div>}
   <div className="nut-cuoi"><button type="button" className="btn" onClick={onDong}>Đóng</button></div>
  </div>
 </div>;
}
