import {useEffect,useMemo,useRef,useState} from 'react';
import type {Ham} from '../services/types';
import {NHAN_KHOA,NHOM_THU_TU,dongTong} from '../lib/danhMuc';

type Loc='tat'|'chay'|'chua_port'|'khoa';
const NUT_LOC:readonly [Loc,string][]=[['tat','Tất cả'],['chay','Chạy được'],['chua_port','Chưa port'],['khoa','Đang khoá']];

/** Nhãn cạnh tên hàm: nhóm khoá (hàm khoá, Chrome đảm nhiệm) hoặc "Chưa port"; hàm chạy được không có nhãn. */
export function NhanHam({ham}:{ham:Ham}){
 if(ham.trang_thai_ham==='chay')return null;
 if(ham.trang_thai_ham==='chua_port')return <span className="k chua-port">Chưa port</span>;
 return <span className="k" style={{background:`var(--${ham.khoa})`}}>{NHAN_KHOA[ham.khoa]??ham.khoa}</span>;
}

/** Cột trái: tìm, lọc theo trạng thái, 9 nhóm chức năng gập được, dòng tổng. */
export function DanhSachHam({ham,chon,onChon,cuon,onCuon}:{ham:Ham[];chon:string|null;onChon:(ten:string)=>void;cuon:number;onCuon:(y:number)=>void}){
 const [tim,setTim]=useState('');const [loc,setLoc]=useState<Loc>('tat');const [gap,setGap]=useState<ReadonlySet<string>>(new Set());
 const ds=useRef<HTMLDivElement>(null);
 const cuonDau=useRef(cuon);
 useEffect(()=>{if(ds.current)ds.current.scrollTop=cuonDau.current},[]);
 const hien=useMemo(()=>{
  const q=tim.trim().toLowerCase();
  return ham.filter(h=>(loc==='tat'||h.trang_thai_ham===loc)&&(!q||[h.ten,h.nhan,h.mo_ta,...h.endpoint].join(' ').toLowerCase().includes(q)));
 },[ham,tim,loc]);
 const nhom=[...NHOM_THU_TU,...new Set(ham.map(h=>h.nhom).filter(n=>!NHOM_THU_TU.includes(n)))];
 const doiGap=(n:string)=>setGap(s=>{const t=new Set(s);if(t.has(n))t.delete(n);else t.add(n);return t});
 return <>
  <div className="tim">
   <input placeholder="Tìm hàm (tên, mô tả, endpoint)…" aria-label="Tìm hàm" value={tim} onChange={e=>setTim(e.target.value)}/>
   <div className="loc">{NUT_LOC.map(([k,nhan])=>
    <button type="button" key={k} className={`btn${loc===k?' on':''}`} aria-pressed={loc===k} onClick={()=>setLoc(k)}>{nhan}</button>)}</div>
   <div className="tong">{dongTong(ham)}</div>
   <div className="tong">đang hiện {hien.length}</div>
  </div>
  <div className="ds" ref={ds} role="listbox" aria-label="Hàm zca-js" onScroll={e=>onCuon(e.currentTarget.scrollTop)}>
   {nhom.map(n=>{
    const a=hien.filter(h=>h.nhom===n).sort((p,q)=>p.ten.localeCompare(q.ten));
    if(!a.length)return null;
    const mo=!gap.has(n);
    return <div key={n} role="group" aria-label={n}>
     <button type="button" className="nhom" aria-expanded={mo} onClick={()=>doiGap(n)}>
      <span>{n}</span><span>{a.length} · {a.filter(h=>h.trang_thai_ham==='chay').length} chạy được</span></button>
     {mo&&a.map(h=><div key={h.ten} role="option" aria-selected={h.ten===chon} tabIndex={0} className={`ham${h.ten===chon?' on':''}`}
       onClick={()=>onChon(h.ten)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onChon(h.ten)}}}>
       <span className="t mono">{h.ten}</span>{' '}<NhanHam ham={h}/></div>)}
    </div>;
   })}
   {!hien.length&&<div className="muted trong">Không có hàm khớp.</div>}
  </div>
 </>;
}
