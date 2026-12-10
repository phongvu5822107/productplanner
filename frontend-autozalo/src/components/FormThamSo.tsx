import {Fragment} from 'react';
import type {GiaTriTep,TepDoc,ThamSo} from '../lib/thamSo';
import {loaiO} from '../lib/thamSo';

/** Ảnh tối đa (MB) để báo sớm ở form: `sharefile.max_size_photo` của mẫu P0. Server kiểm lại theo phiên (R3). */
export const ANH_TOI_DA_MB=10;

/** Đọc tệp bằng FileReader thành `{ten, mime, base64}`. */
export function docTep(f:File):Promise<TepDoc>{
 return new Promise((ok,hong)=>{
  const r=new FileReader();
  r.onload=()=>{const s=String(r.result);ok({ten:f.name,mime:f.type||'application/octet-stream',base64:s.slice(s.indexOf(',')+1)})};
  r.onerror=()=>hong(r.error);
  r.readAsDataURL(f);
 });
}

const kb=(n:number)=>`${Math.max(1,Math.round(n/1024)).toLocaleString('vi-VN')} KB`;

/** Ô nhập cho từng tham số theo kiểu (lib/thamSo.ts: loaiO). Ô chọn tệp bật cho hàm có tệp không thuộc nhóm Gửi tin/file
 *  (khoá cứng); tệp đọc vào `tep` (không lưu sessionStorage), quá ANH_TOI_DA_MB thì báo lỗi ngay. */
export function FormThamSo({ds,giaTri,onDoi,khoa,tep,onTep,phienTep}:{ds:ThamSo[];giaTri:Record<string,string>;
 onDoi:(form:Record<string,string>)=>void;khoa:string;tep:Record<string,GiaTriTep>;onTep:(ten:string,t:GiaTriTep|null)=>void;
 phienTep:number}){
 const chonTep=async(ten:string,f:File|undefined)=>{
  if(!f){onTep(ten,null);return}
  if(f.size>ANH_TOI_DA_MB*1024*1024){onTep(ten,`Tệp ${f.name} quá ${ANH_TOI_DA_MB} MB`);return}
  try{onTep(ten,await docTep(f))}catch{onTep(ten,`Không đọc được tệp ${f.name}`)}
 };
 return <div className="thamso">{ds.map(p=>{
  const id=`ts-${p.ten}`;const v=giaTri[p.ten]??'';
  const doi=(e:{target:{value:string}})=>onDoi({...giaTri,[p.ten]:e.target.value});
  const macDinh=p.macDinh?`(mặc định ${p.macDinh})`:'—';
  let o;
  switch(loaiO(p.kieu)){
   case 'chon_bool':o=<select id={id} value={v} onChange={doi}><option value="">{macDinh}</option><option value="false">false</option><option value="true">true</option></select>;break;
   case 'chon_thread':o=<select id={id} value={v} onChange={doi}><option value="">{macDinh}</option><option value="User">User</option><option value="Group">Group</option></select>;break;
   case 'tep':{
    if(khoa==='gui'){o=<input id={id} type="file" disabled title="Gửi tin/file khoá cứng trong bản này"/>;break}
    const t=tep[p.ten];
    o=<div className="o-tep">
     <input key={`${p.ten}-${phienTep}`} id={id} type="file" onChange={e=>void chonTep(p.ten,e.target.files?.[0])}/>
     {typeof t==='string'?<span className="loi" role="alert">{t}</span>:t&&<small className="muted">{t.ten} · {t.mime} · {kb(t.base64.length*3/4)}</small>}
    </div>;
    break;
   }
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
