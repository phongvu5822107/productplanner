import {vi} from 'vitest';
import danhMuc from './danh_muc.json';
export type LanGoi={ten:string;body:Record<string,unknown>};
/** Thay `fetch`: POST `/api/<ten>` trả `traLoi[ten]` (giá trị, Promise, hay hàm của body); không có thì mặc định
 *  (danh mục mẫu, nhật ký rỗng…). Giá trị có `error` → HTTP 400 như server. Trả danh sách lần gọi để kiểm. */
export function giaApi(traLoi:Record<string,unknown>={}):LanGoi[]{
 const goi:LanGoi[]=[];
 const macDinh:Record<string,unknown>={
  autozalo_danh_muc:danhMuc,autozalo_nhat_ky:{items:[]},autozalo_huy:{ok:true,da_huy:true},
 };
 vi.stubGlobal('fetch',vi.fn(async(url:string,init?:RequestInit)=>{
  const ten=String(url).replace(/^\/api\//,'');
  const body=JSON.parse(String(init?.body??'{}')) as Record<string,unknown>;
  goi.push({ten,body});
  const tl=ten in traLoi?traLoi[ten]:macDinh[ten];
  const v=await (typeof tl==='function'?(tl as (b:unknown)=>unknown)(body):tl);
  if(v===undefined)return new Response(JSON.stringify({error:`route ${ten} chưa giả trong test`}),{status:404});
  return new Response(JSON.stringify(v),{status:v&&typeof v==='object'&&'error' in v?400:200});
 }));
 return goi;
}
