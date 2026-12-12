import {vi} from 'vitest';
import danhMuc from './danh_muc.json';
export type LanGoi={ten:string;body:Record<string,unknown>};
export const UID='8000000000000000001';
/** Trạng thái như route `autozalo_trang_thai`. */
export const trangThai=(nghe:string,them:Record<string,unknown>={})=>({chrome:true,tab:true,dang_nhap:true,nghe,chu:'',uid:UID,ten:null,
 cong:9222,moc:{commit:'7d514b9c1b761521d5763a391858efe64b291430',phien_ban:'2.4.0+7d514b9'},...them});
/** Cài đặt mặc định như route `autozalo_cai_dat_get`. */
export const CAI_DAT={mo_khoa:{gui:false,rieng:false,cong_khai:false,pha_huy:false,phien:false,nang_cao:false},
 nhom_khoa:[{ma:'gui',nhan:'Gửi tin/file'},{ma:'rieng',nhan:'Ghi riêng tư'},
  {ma:'cong_khai',nhan:'Ghi công khai'},{ma:'pha_huy',nhan:'Phá huỷ'},{ma:'phien',nhan:'Phiên'},
  {ma:'nang_cao',nhan:'Nâng cao'}],
 gioi_han:{moi_giay:1,don_toi_da:3,tra_sdt_moi_gio:10},chrome:{shortcut:null},luu_su_kien:true,bu:{bat:false,moc:{}}};
/** Thay `fetch`: POST `/api/<ten>` trả `traLoi[ten]` (giá trị, Promise, hay hàm của body); không có thì mặc định
 *  (danh mục mẫu, nhật ký rỗng…). Giá trị có `error` → HTTP 400 như server. Trả danh sách lần gọi để kiểm. */
export function giaApi(traLoi:Record<string,unknown>={}):LanGoi[]{
 const goi:LanGoi[]=[];
 const macDinh:Record<string,unknown>={
  autozalo_danh_muc:danhMuc,autozalo_nhat_ky:{items:[]},autozalo_huy:{ok:true,da_huy:true},
  autozalo_trang_thai:trangThai('dang_nghe'),autozalo_poll:{events:[],next:0,trang_thai:'dang_nghe'},ui_settings:{values:{}},
  autozalo_cai_dat_get:CAI_DAT,
  autozalo_cap_nhat_lich_su:{moc:trangThai('dang_nghe').moc,lan_kiem:null,moi_nhat:null,cac_lan:[]},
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
