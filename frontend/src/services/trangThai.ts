import {useEffect,useState} from 'react'
export interface TrangThai {v:1;khung:string;bung:boolean;tuKhoa:string;loc:Record<string,string>;cuon:Record<string,number>;cardSku:string|null;bom:string;review:string;reviewNut:NutReview}
/** Nút đang hiện của khung Review; rỗng = chưa bấm nút nào. */
export type NutReview=''|'review'|'pl'|'dathang'
const NUT_REVIEW:readonly string[]=['','review','pl','dathang']
export const KHOA='pp.trangThai.v1'
const trong:TrangThai={v:1,khung:'overview',bung:false,tuKhoa:'',loc:{},cuon:{},cardSku:null,bom:'',review:'',reviewNut:''}
export function laTaiMay(){return ['127.0.0.1','localhost'].includes(window.location.hostname)}
export function luuTrangThai(t:TrangThai){try{sessionStorage.setItem(KHOA,JSON.stringify(t))}catch{/* bộ nhớ trình duyệt bị tắt/đầy */}}
export function docTrangThai():TrangThai|null {
 try {
  const t:unknown=JSON.parse(sessionStorage.getItem(KHOA)??'null');if(!t||typeof t!=='object')return null
  const p=t as Partial<TrangThai>
  if(p.v!==1||typeof p.bung!=='boolean'||!['khung','tuKhoa','bom'].every(k=>typeof (t as Record<string,unknown>)[k]==='string')||!(p.cardSku===null||typeof p.cardSku==='string'))return null
  if(!p.loc||typeof p.loc!=='object'||!Object.values(p.loc).every(v=>typeof v==='string')||!p.cuon||typeof p.cuon!=='object'||!Object.values(p.cuon).every(v=>typeof v==='number'&&Number.isFinite(v)))return null
  // Khoá có sau này thiếu/sai kiểu thì coi là rỗng, không bỏ cả phiên. Khoá của bản cũ
  // (traNhieuMa, datHang, pl) bị bỏ qua.
  const chu=(k:keyof TrangThai)=>{const v=(t as Record<string,unknown>)[k];return typeof v==='string'?v:''}
  // Đặt hàng và P&L đã gộp vào khung Review.
  const khung=p.khung==='dathang'||p.khung==='pl'?'review':p.khung
  const nut=chu('reviewNut')
  const {traNhieuMa:_a,datHang:_b,pl:_c,...con}=p as Partial<TrangThai>&Record<'traNhieuMa'|'datHang'|'pl',unknown>
  return {...con,khung,review:chu('review'),reviewNut:(NUT_REVIEW.includes(nut)?nut:'') as NutReview} as TrangThai
 }catch{return null}
}
export function capNhatTrangThai(p:Partial<TrangThai>){luuTrangThai({...trong,...docTrangThai(),...p,v:1})}
export function useNoiDung(key:'bom') {
 const [text,setText]=useState(()=>docTrangThai()?.[key]??'')
 useEffect(()=>{capNhatTrangThai({[key]:text})},[key,text])
 return [text,setText] as const
}
/** Đường dẫn CSS của phần tử, neo ở #root: lớp phủ của hiệu ứng chuyển app đứng cạnh #root trong <body>, tính từ <body>
 *  thì mọi chỉ số lệch một lúc trang mới khôi phục vị trí cuộn. Phần tử ngoài #root vẫn neo ở <body>. */
function duong(el:Element):string {
 if(el.id==='root')return '#root'
 if(el===document.body)return 'body'
 const parent=el.parentElement;if(!parent)return ''
 return `${duong(parent)} > ${el.tagName.toLowerCase()}:nth-child(${Array.from(parent.children).indexOf(el)+1})`
}
export function luuCuon(){const cuon:Record<string,number>={};document.querySelectorAll<HTMLElement>('body *').forEach(el=>{if(el.scrollTop>0)cuon[duong(el)]=el.scrollTop});capNhatTrangThai({cuon})}
export function khoiPhucCuon(){for(const [path,y] of Object.entries(docTrangThai()?.cuon??{})){try{const el=document.querySelector<HTMLElement>(path);if(el)el.scrollTop=y}catch{/* cấu trúc trang đã đổi */}}}
