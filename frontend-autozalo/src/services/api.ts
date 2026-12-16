/** Client cho route AutoZalo: POST `/api/<tên>` JSON (đường dẫn tuyệt đối — trang nằm ở /autozalo/). Lỗi của server
 *  (`{error, khoa?, cho_ms?, chua_port?, can_xac_nhan?, ma_loi?}`, HTTP 400/500), lỗi mạng và JSON hỏng đều thành
 *  `LoiApi`, giữ các trường đi kèm để giao diện báo đúng loại lỗi. */
import type {CaiDat,DanhMuc,DanhSachDongBo,DongNhatKy,KetQuaCapNhat,KetQuaGoi,LichSuCapNhat,Poll,SuKien,ThongKe,TrangThaiAz,TrangTinDongBo,
 YeuCauGoi} from './types';
export type ChiTietLoi={khoa?:string;cho_ms?:number;chua_port?:boolean;can_xac_nhan?:boolean;ma_loi?:number};
export class LoiApi extends Error {
 constructor(message:string,readonly chiTiet:ChiTietLoi={},readonly status?:number){super(message);this.name='LoiApi'}
 get khoa(){return this.chiTiet.khoa}
 get cho_ms(){return this.chiTiet.cho_ms}
}
export async function goiApi<T>(ten:string,payload:unknown={}):Promise<T>{
 let res:Response;
 try{res=await fetch(`/api/${ten}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload??{})})}
 catch{throw new LoiApi('Không kết nối được tới ProductPlanner. App còn chạy không?')}
 const text=await res.text();
 let data:unknown;
 try{data=text?JSON.parse(text):{}}catch{throw new LoiApi(`Phản hồi không đọc được (HTTP ${res.status})`,{},res.status)}
 if(data&&typeof data==='object'&&'error' in data&&(data as {error:unknown}).error){
  const d=data as Record<string,unknown>;
  const chiTiet:ChiTietLoi={};
  if(typeof d.khoa==='string')chiTiet.khoa=d.khoa;
  if(typeof d.cho_ms==='number')chiTiet.cho_ms=d.cho_ms;
  if(d.chua_port===true)chiTiet.chua_port=true;
  if(d.can_xac_nhan===true)chiTiet.can_xac_nhan=true;
  if(typeof d.ma_loi==='number')chiTiet.ma_loi=d.ma_loi;
  throw new LoiApi(String(d.error),chiTiet,res.status);
 }
 if(!res.ok)throw new LoiApi(`HTTP ${res.status}`,{},res.status);
 return data as T;
}

type Ok={ok:true};
/** Mọi route AutoZalo giao diện dùng (rust/tests/quet_nguon.rs đối chiếu danh sách này với bảng route của server). */
export const az={
 trangThai:()=>goiApi<TrangThaiAz>('autozalo_trang_thai'),
 ketNoi:()=>goiApi<TrangThaiAz>('autozalo_ket_noi'),
 dangNhap:()=>goiApi<Ok>('autozalo_dang_nhap'),
 batDauNghe:()=>goiApi<Ok>('autozalo_bat_dau_nghe'),
 ngat:()=>goiApi<TrangThaiAz>('autozalo_ngat'),
 danhMuc:()=>goiApi<DanhMuc>('autozalo_danh_muc'),
 goi:(yc:YeuCauGoi)=>goiApi<KetQuaGoi>('autozalo_goi',yc),
 huy:(id_goi:string)=>goiApi<Ok&{da_huy:boolean}>('autozalo_huy',{id_goi}),
 poll:(since:number)=>goiApi<Poll>('autozalo_poll',{since}),
 suKienList:(loc:{loai?:string;tu?:number;gioi_han?:number}={})=>goiApi<{items:SuKien[]}>('autozalo_su_kien_list',loc),
 suKienXoa:()=>goiApi<Ok&{da_xoa:number}>('autozalo_su_kien_xoa'),
 thongKe:()=>goiApi<ThongKe>('autozalo_thong_ke'),
 nhatKy:()=>goiApi<{items:DongNhatKy[]}>('autozalo_nhat_ky'),
 caiDatGet:()=>goiApi<CaiDat>('autozalo_cai_dat_get'),
 caiDatSet:(khoa:string,gia_tri:unknown,xac_nhan?:string)=>goiApi<CaiDat>('autozalo_cai_dat_set',{khoa,gia_tri,xac_nhan}),
 capNhatKiem:()=>goiApi<KetQuaCapNhat>('autozalo_cap_nhat_kiem'),
 capNhatLichSu:()=>goiApi<LichSuCapNhat>('autozalo_cap_nhat_lich_su'),
 phieuPort:()=>goiApi<Ok&{tep:string}>('autozalo_phieu_port'),
 dongBoList:()=>goiApi<DanhSachDongBo>('autozalo_dong_bo_list'),
 dongBoTin:(partition:string,truoc?:number,so?:number)=>goiApi<TrangTinDongBo>('autozalo_dong_bo_tin',{partition,truoc,so}),
 dongBoXoa:()=>goiApi<Ok&{da_xoa:{lan:number;hoi_thoai:number;tin:number}}>('autozalo_dong_bo_xoa'),
 uiSettings:()=>goiApi<{values:Record<string,unknown>}>('ui_settings'),
 uiSettingsSet:(values:Record<string,unknown>)=>goiApi<{values:Record<string,unknown>}>('ui_settings_set',{values}),
};
