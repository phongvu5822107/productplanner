import {useEffect,useRef,useState} from 'react';
import {gioGui,hoiThoai} from '../lib/suKien';
import type {SuKien as MotSuKien,TenNhom} from '../services/types';

/** Mục trong danh sách ẩn: ẩn tin do chính tài khoản này gửi (`tu_uid` = uid của phiên). */
export const TIN_CUA_TOI='tin_cua_toi';
const hai=(n:number)=>String(n).padStart(2,'0');
/** Giờ:phút:giây theo giờ máy; khác ngày hôm nay thì thêm DD/MM. */
const gio=(ms:number)=>{
 const d=new Date(ms);const g=d.toLocaleTimeString('vi-VN',{hour12:false});
 return d.toDateString()===new Date().toDateString()?g:`${g} ${hai(d.getDate())}/${hai(d.getMonth()+1)}`;
};

/** Ô Sự kiện trực tiếp (spec 2026-12-16 mục 11): mới nhất trước; cột Giờ gửi (giờ gửi thật `data.ts`, không có thì giờ
 *  ghi in nghiêng), Loại, Hội thoại (tên nhóm theo bảng tên nhóm, tên người gửi của tin cá nhân đến), Tóm tắt. Nút Lọc
 *  mở popover chứa chip 17 loại và "Tin của tôi" (Esc hay bấm ra ngoài thì đóng); bấm một dòng xem JSON đầy đủ. */
export function SuKien({ds,loai,uid,an,onAn,tenNhom}:{ds:MotSuKien[];loai:string[];uid:string|null;an:string[];onAn:(an:string[])=>void;
 tenNhom:TenNhom}){
 const [xem,setXem]=useState<MotSuKien|null>(null);const [moLoc,setMoLoc]=useState(false);
 const khungLoc=useRef<HTMLDivElement>(null);const nutLoc=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  if(!moLoc)return;
  const ngoai=(e:PointerEvent)=>{if(e.target instanceof Node&&!khungLoc.current?.contains(e.target))setMoLoc(false)};
  document.addEventListener('pointerdown',ngoai);return()=>document.removeEventListener('pointerdown',ngoai);
 },[moLoc]);
 const bo=new Set(an);
 const hien=ds.filter(e=>!bo.has(e.loai)&&!(bo.has(TIN_CUA_TOI)&&uid!==null&&e.tu_uid===uid));
 const doi=(k:string)=>onAn(bo.has(k)?an.filter(x=>x!==k):[...an,k]);
 const chip=(k:string,nhan:string)=><button type="button" key={k} className={`ev${bo.has(k)?'':' on'}`} aria-pressed={!bo.has(k)} onClick={()=>doi(k)}>{nhan}</button>;
 return <>
  <div className="dau">
   <h2>Sự kiện trực tiếp</h2>
   <span className="muted">{hien.length===ds.length?`${ds.length} sự kiện`:`${hien.length}/${ds.length} sự kiện`}</span>
   <span className="sp"/>
   <div className="loc-su-kien" ref={khungLoc}
    onKeyDown={e=>{if(e.key==='Escape'&&moLoc){e.stopPropagation();setMoLoc(false);nutLoc.current?.focus()}}}>
    <button type="button" className="btn" ref={nutLoc} aria-expanded={moLoc} aria-haspopup="dialog" onClick={()=>setMoLoc(m=>!m)}
     title={an.length?`Đang ẩn ${an.length} mục`:undefined}>Lọc{an.length>0&&<span className="dem-loc" aria-hidden="true">{an.length}</span>}</button>
    {moLoc&&<div className="pop-loc noi" role="dialog" aria-label="Lọc sự kiện">
     <span className="cac-ev" role="group" aria-label="Lọc loại sự kiện">{loai.map(l=>chip(l,l))}</span>
     {chip(TIN_CUA_TOI,'Tin của tôi')}
    </div>}
   </div>
  </div>
  <div className="bang">
   <table aria-label="Sự kiện"><thead><tr><th style={{width:140}}>Giờ gửi</th><th style={{width:150}}>Loại</th><th style={{width:240}}>Hội thoại</th><th>Tóm tắt</th></tr></thead>
    <tbody data-vfx-khoi-con="4">{hien.map((e,i)=>{
     const g=gioGui(e);const ht=hoiThoai(e,tenNhom);
     return <tr key={e.so??`${e.luc}-${i}`} className="dong-su-kien" onClick={()=>setXem(e)}>
      <td className="mono gio">{g.laGioGhi?<i title="giờ ghi">{gio(g.ms)}</i>:gio(g.ms)}</td><td><code>{e.loai}</code></td>
      <td className={ht===e.thread_id?'mono':undefined} title={e.thread_id?`${e.thread_id} (${e.thread_type??'?'})`:undefined}>{ht}</td>
      <td>{e.tom_tat}</td></tr>;
    })}</tbody></table>
   {!hien.length&&<div className="muted trong">Chưa có sự kiện.</div>}
  </div>
  {xem&&<div className="lop mo" onClick={e=>{if(e.target===e.currentTarget)setXem(null)}}>
   <div className="hop" role="dialog" aria-modal="true" aria-label={`Sự kiện ${xem.loai}`}>
    <h2>{xem.loai} · {gio(gioGui(xem).ms)}</h2>
    <pre className="mono">{JSON.stringify(xem,null,2)}</pre>
    <div className="nut-cuoi"><button type="button" className="btn" onClick={()=>setXem(null)}>Đóng</button></div>
   </div>
  </div>}
 </>;
}
