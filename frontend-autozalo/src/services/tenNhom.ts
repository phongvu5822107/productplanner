import {LoiApi,az} from './api';
import type {TenNhom} from './types';

/** Số groupID mỗi lần gọi getGroupInfo. */
export const LO_TEN_NHOM=50;
/** Giới hạn của `ui.azTenNhom` phía server: tên tối đa 200 ký tự. */
const TEN_TOI_DA=200;
/** Số lần gọi một lô khi bị giới hạn tần suất (server trả `cho_ms`). */
const LAN_THU=3;

/** Map tên nhóm trong `ui_settings` (khoá `ui.azTenNhom`): chỉ giữ mục có groupID số, tên khác rỗng, `luc` nguyên. */
export function docTenNhom(values:Record<string,unknown>):TenNhom{
 const tho=values['ui.azTenNhom'];const kq:TenNhom={};
 if(!tho||typeof tho!=='object'||Array.isArray(tho))return kq;
 for(const [id,v] of Object.entries(tho as Record<string,unknown>)){
  if(!/^\d{1,40}$/.test(id)||!v||typeof v!=='object')continue;
  const {ten,luc}=v as {ten?:unknown;luc?:unknown};
  if(typeof ten==='string'&&ten.trim()&&typeof luc==='number'&&Number.isInteger(luc)&&luc>=0)kq[id]={ten,luc};
 }
 return kq;
}

/** Tên hiện cho một hội thoại nhóm: tên trong map, chưa có thì groupID. */
export const tenHienThi=(threadId:string,map:TenNhom)=>map[threadId]?.ten??threadId;

const cho=(ms:number)=>new Promise<void>(r=>{setTimeout(r,ms)});

/** Một lô getGroupInfo; bị giới hạn tần suất thì chờ `cho_ms` rồi gọi lại (tối đa `LAN_THU` lần). */
async function goiLo(lo:string[]):Promise<unknown>{
 for(let lan=1;;lan++){
  try{return (await az.goi({ham:'getGroupInfo',tham_so:{groupId:lo}})).ket_qua}
  catch(e){
   if(lan<LAN_THU&&e instanceof LoiApi&&typeof e.cho_ms==='number'){await cho(e.cho_ms+50);continue}
   throw e;
  }
 }
}

/** Lấy tên các nhóm `ids` bằng getGroupInfo, lô `LO_TEN_NHOM` id (lời gọi qua route thử hàm: có giới hạn tần suất và
 *  nhật ký). Điền `gridInfoMap[id].name` (cắt khoảng trắng) với `luc = bayGio`; nhóm Zalo không trả về thì giữ như
 *  cũ. Lô lỗi thì bỏ qua, tiếp lô sau; mọi lô đều lỗi thì ném lỗi của lô đầu. */
export async function layTenNhom(ids:string[],map:TenNhom,bayGio:number):Promise<{map:TenNhom;dien:number;tong:number}>{
 const moi:TenNhom={...map};let dien=0;let soLoi=0;let loiDau:unknown=null;
 const soLo=Math.ceil(ids.length/LO_TEN_NHOM);
 for(let i=0;i<ids.length;i+=LO_TEN_NHOM){
  const lo=ids.slice(i,i+LO_TEN_NHOM);
  try{
   const kq=await goiLo(lo);
   const bang=kq&&typeof kq==='object'?(kq as {gridInfoMap?:unknown}).gridInfoMap:undefined;
   const theoId=bang&&typeof bang==='object'?bang as Record<string,{name?:unknown}|undefined>:{};
   for(const id of lo){
    const ten=theoId[id]?.name;
    if(typeof ten==='string'&&ten.trim()){moi[id]={ten:[...ten.trim()].slice(0,TEN_TOI_DA).join(''),luc:bayGio};dien++}
   }
  }catch(e){soLoi++;if(soLoi===1)loiDau=e}
 }
 if(soLo>0&&soLoi===soLo)throw loiDau;
 return {map:moi,dien,tong:ids.length};
}
