import {useEffect,useRef,type ReactNode} from 'react';
import type {TrangThaiAz} from '../services/types';

/** Lớp phủ "Hàm zca-js" trong khung, dưới lớp kim loại (spec 2026-12-16 mục 12): đầu có mốc zca-js đã port (tooltip
 *  commit), nút Cập nhật zca-js (kèm số file lệch), Đóng; thân là ba cột bàn thử hàm. Luôn mount, đóng thì `hidden`,
 *  để giữ state và lời gọi đang chạy. Mở thì đưa focus vào lớp phủ; Esc đóng. */
export function LopPhuHam({mo,moc,soFileLech,onDong,onCapNhat,children}:{mo:boolean;moc:TrangThaiAz['moc']|null;
 soFileLech:number;onDong:()=>void;onCapNhat:()=>void;children:ReactNode}){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(mo)ref.current?.focus()},[mo]);
 return <div ref={ref} className="lop-phu-ham" role="dialog" aria-label="Hàm zca-js" hidden={!mo} tabIndex={-1}
  onKeyDown={e=>{if(e.key==='Escape'&&!e.nativeEvent.isComposing){e.stopPropagation();onDong()}}}>
  <div className="khung-ham noi">
  <div className="dau-lop-phu">
   <h2>Hàm zca-js</h2>
   {moc&&<span className="chip" title={`Mốc port zca-js: ${moc.commit}`}>zca-js {moc.phien_ban}</span>}
   <span className="sp"/>
   <button type="button" className="btn" onClick={onCapNhat}>{soFileLech>0?`Cập nhật zca-js (${soFileLech})`:'Cập nhật zca-js'}</button>
   <button type="button" className="btn" onClick={onDong}>Đóng</button>
  </div>
  <div className="main">{children}</div>
  </div>
 </div>;
}
