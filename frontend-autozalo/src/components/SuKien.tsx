import {useState} from 'react';
import type {SuKien as MotSuKien} from '../services/types';

/** Mục trong danh sách ẩn: ẩn tin do chính tài khoản này gửi (`tu_uid` = uid của phiên). */
export const TIN_CUA_TOI='tin_cua_toi';
const gio=(luc:number)=>new Date(luc).toLocaleTimeString('vi-VN',{hour12:false});

/** Khung dưới: sự kiện trực tiếp (mới nhất trước), lọc theo 17 loại và "Tin của tôi"; bấm một dòng xem JSON đầy đủ. */
export function SuKien({ds,loai,uid,an,onAn}:{ds:MotSuKien[];loai:string[];uid:string|null;an:string[];onAn:(an:string[])=>void}){
 const [xem,setXem]=useState<MotSuKien|null>(null);
 const bo=new Set(an);
 const hien=ds.filter(e=>!bo.has(e.loai)&&!(bo.has(TIN_CUA_TOI)&&uid!==null&&e.tu_uid===uid));
 const doi=(k:string)=>onAn(bo.has(k)?an.filter(x=>x!==k):[...an,k]);
 const chip=(k:string,nhan:string)=><button type="button" key={k} className={`ev${bo.has(k)?'':' on'}`} aria-pressed={!bo.has(k)} onClick={()=>doi(k)}>{nhan}</button>;
 return <>
  <div className="dau">
   <b>Sự kiện trực tiếp</b><span className="muted">{loai.length} loại · lọc:</span>
   <span className="cac-ev" role="group" aria-label="Lọc loại sự kiện">{loai.map(l=>chip(l,l))}</span>
   {chip(TIN_CUA_TOI,'Tin của tôi')}
  </div>
  <div className="bang">
   <table aria-label="Sự kiện"><thead><tr><th style={{width:80}}>Lúc</th><th style={{width:150}}>Loại</th><th style={{width:240}}>Hội thoại</th><th>Tóm tắt</th></tr></thead>
    <tbody>{hien.map((e,i)=><tr key={e.so??`${e.luc}-${i}`} className="dong-su-kien" onClick={()=>setXem(e)}>
     <td className="mono">{gio(e.luc)}</td><td><code>{e.loai}</code></td>
     <td className="mono">{e.thread_id?`${e.thread_id} (${e.thread_type??'?'})`:'—'}</td><td>{e.tom_tat}</td></tr>)}</tbody></table>
   {!hien.length&&<div className="muted trong">Chưa có sự kiện.</div>}
  </div>
  {xem&&<div className="lop mo" onClick={e=>{if(e.target===e.currentTarget)setXem(null)}}>
   <div className="hop" role="dialog" aria-modal="true" aria-label={`Sự kiện ${xem.loai}`}>
    <h2>{xem.loai} · {gio(xem.luc)}</h2>
    <pre className="mono">{JSON.stringify(xem,null,2)}</pre>
    <div className="nut-cuoi"><button type="button" className="btn" onClick={()=>setXem(null)}>Đóng</button></div>
   </div>
  </div>}
 </>;
}
