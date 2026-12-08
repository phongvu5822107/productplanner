import {Fragment} from 'react';
import type {ThamSo} from '../lib/thamSo';
import {loaiO} from '../lib/thamSo';

/** Ô nhập cho từng tham số theo kiểu (lib/thamSo.ts: loaiO). Ô chọn file luôn tắt: bản này chưa gửi file. */
export function FormThamSo({ds,giaTri,onDoi}:{ds:ThamSo[];giaTri:Record<string,string>;onDoi:(form:Record<string,string>)=>void}){
 return <div className="thamso">{ds.map(p=>{
  const id=`ts-${p.ten}`;const v=giaTri[p.ten]??'';
  const doi=(e:{target:{value:string}})=>onDoi({...giaTri,[p.ten]:e.target.value});
  const macDinh=p.macDinh?`(mặc định ${p.macDinh})`:'—';
  let o;
  switch(loaiO(p.kieu)){
   case 'chon_bool':o=<select id={id} value={v} onChange={doi}><option value="">{macDinh}</option><option value="false">false</option><option value="true">true</option></select>;break;
   case 'chon_thread':o=<select id={id} value={v} onChange={doi}><option value="">{macDinh}</option><option value="User">User</option><option value="Group">Group</option></select>;break;
   case 'tep':o=<input id={id} type="file" disabled title="Gửi file chưa mở trong bản này"/>;break;
   case 'so':o=<input id={id} type="number" value={v} placeholder={p.macDinh} onChange={doi}/>;break;
   case 'chu':o=<input id={id} value={v} placeholder={p.macDinh||(p.kieu.includes('[]')?'chuỗi, hoặc mảng JSON ["…", "…"]':'')} onChange={doi}/>;break;
   default:o=<textarea id={id} rows={3} className="mono" value={v} placeholder={`JSON — ${p.kieu}${p.macDinh?` = ${p.macDinh}`:''}`} onChange={doi}/>;
  }
  return <Fragment key={p.ten}>
   <label htmlFor={id}>{p.ten}{p.tuyChon&&<span className="muted"> (tuỳ chọn)</span>}<small className="mono">{p.kieu}{p.macDinh?` = ${p.macDinh}`:''}</small></label>
   {o}
  </Fragment>;
 })}</div>;
}
