import {tenHienThi} from '../services/tenNhom';
import type {SuKien,TenNhom} from '../services/types';

/** Giờ gửi của sự kiện: `du_lieu.data.ts` (chuỗi số hay số) nếu có, không thì giờ ghi `luc` (`laGioGhi`). */
export function gioGui(e:SuKien):{ms:number;laGioGhi:boolean}{
 const d=e.du_lieu;
 const ts=d&&typeof d==='object'&&!Array.isArray(d)?(d as {data?:{ts?:unknown}}).data?.ts:undefined;
 const n=typeof ts==='number'?ts:typeof ts==='string'&&/^\d+$/.test(ts)?Number(ts):NaN;
 return Number.isFinite(n)&&n>0?{ms:n,laGioGhi:false}:{ms:e.luc,laGioGhi:true};
}

/** Tên hội thoại: nhóm thì tên trong bảng tên nhóm (chưa có thì groupID); cá nhân thì `data.dName` của chính sự kiện khi
 *  là tin đến (`isSelf` không phải true), còn lại uid (`thread_id`). Không lưu thêm gì. */
export function hoiThoai(e:SuKien,map:TenNhom):string{
 if(e.thread_id&&e.thread_type?.toLowerCase()==='group')return tenHienThi(e.thread_id,map);
 const d=e.du_lieu;
 if(d&&typeof d==='object'&&!Array.isArray(d)){
  const {isSelf,data}=d as {isSelf?:unknown;data?:{dName?:unknown}};
  const ten=data?.dName;
  if(isSelf!==true&&typeof ten==='string'&&ten.trim())return ten;
 }
 return e.thread_id??'—';
}
