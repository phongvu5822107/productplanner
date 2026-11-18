import {useEffect,useState} from 'react'
export interface TrangThai {v:1;khung:string;bung:boolean;tuKhoa:string;loc:Record<string,string>;cuon:Record<string,number>;cardSku:string|null;traNhieuMa:string;bom:string;datHang:string;pl:string}
export const KHOA='pp.trangThai.v1'
const trong:TrangThai={v:1,khung:'overview',bung:false,tuKhoa:'',loc:{},cuon:{},cardSku:null,traNhieuMa:'',bom:'',datHang:'',pl:''}
export function laTaiMay(){return ['127.0.0.1','localhost'].includes(window.location.hostname)}
export function luuTrangThai(t:TrangThai){try{sessionStorage.setItem(KHOA,JSON.stringify(t))}catch{/* bộ nhớ trình duyệt bị tắt/đầy */}}
export function docTrangThai():TrangThai|null {
 try {
  const t:unknown=JSON.parse(sessionStorage.getItem(KHOA)??'null');if(!t||typeof t!=='object')return null
  const p=t as Partial<TrangThai>
  if(p.v!==1||typeof p.bung!=='boolean'||!['khung','tuKhoa','traNhieuMa','bom','datHang','pl'].every(k=>typeof (t as Record<string,unknown>)[k]==='string')||!(p.cardSku===null||typeof p.cardSku==='string'))return null
  if(!p.loc||typeof p.loc!=='object'||!Object.values(p.loc).every(v=>typeof v==='string')||!p.cuon||typeof p.cuon!=='object'||!Object.values(p.cuon).every(v=>typeof v==='number'&&Number.isFinite(v)))return null
  return p as TrangThai
 }catch{return null}
}
export function capNhatTrangThai(p:Partial<TrangThai>){luuTrangThai({...trong,...docTrangThai(),...p,v:1})}
export function useNoiDung(key:'bom'|'datHang'|'pl') {
 const [text,setText]=useState(()=>docTrangThai()?.[key]??'')
 useEffect(()=>{capNhatTrangThai({[key]:text})},[key,text])
 return [text,setText] as const
}
function duong(el:Element):string {
 if(el===document.body)return 'body'
 const parent=el.parentElement;if(!parent)return ''
 return `${duong(parent)} > ${el.tagName.toLowerCase()}:nth-child(${Array.from(parent.children).indexOf(el)+1})`
}
export function luuCuon(){const cuon:Record<string,number>={};document.querySelectorAll<HTMLElement>('body *').forEach(el=>{if(el.scrollTop>0)cuon[duong(el)]=el.scrollTop});capNhatTrangThai({cuon})}
export function khoiPhucCuon(){for(const [path,y] of Object.entries(docTrangThai()?.cuon??{})){try{const el=document.querySelector<HTMLElement>(path);if(el)el.scrollTop=y}catch{/* cấu trúc trang đã đổi */}}}
