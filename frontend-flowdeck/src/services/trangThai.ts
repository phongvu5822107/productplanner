export interface TrangThai {v:1;workflowId:string|null;viewport:{x:number;y:number;zoom:number};nodeChon:string|null;bang:'inspector'|'log'|'lich'|'lichSu'|null}
export const KHOA='fd.trangThai.v1';
export function laTaiMay(){return ['127.0.0.1','localhost'].includes(window.location.hostname)}
export function luuTrangThai(t:TrangThai){try{sessionStorage.setItem(KHOA,JSON.stringify(t))}catch{/* storage có thể bị tắt */}}
export function docTrangThai():TrangThai|null {
 try{
  const t:unknown=JSON.parse(sessionStorage.getItem(KHOA)??'null');
  if(!t||typeof t!=='object')return null;
  const v=t as Partial<TrangThai>;
  if(v.v!==1||!(v.workflowId===null||typeof v.workflowId==='string')||!(v.nodeChon===null||typeof v.nodeChon==='string')||![null,'inspector','log','lich','lichSu'].includes(v.bang??null))return null;
  if(!v.viewport||![v.viewport.x,v.viewport.y,v.viewport.zoom].every(n=>typeof n==='number'&&Number.isFinite(n))||v.viewport.zoom<=0)return null;
  return v as TrangThai;
 }catch{return null}
}
