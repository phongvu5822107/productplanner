import type {TrangThaiAz,TrangThaiNghe} from '../services/types';

export type HanhDongKetNoi='ket_noi'|'dang_nhap'|'bat_dau_nghe'|'ngat';

/** Chữ của trạng thái Nhận tin (bảng của thanh trạng thái cũ). */
export const NGHE:Record<TrangThaiNghe,string>={tat:'tắt',mat_chrome:'mất Chrome',chua_dang_nhap:'chưa đăng nhập',
 thieu_khoa:'chờ tải lại tab Zalo',dang_nghe:'đang nghe',bi_da:'Zalo Web mở ở nơi khác',dang_ket_noi:'đang kết nối Zalo Web',
 can_kich_hoat:'cần kích hoạt'};

/** Nhãn và hành động của nút Kết nối theo bảng mục 3 của spec 2026-12-16, xét đúng thứ tự trong bảng. `tt = null`
 *  (trạng thái chưa tải) xử lý như mất Chrome. `dongPhu` là gợi ý dưới nút (đang nghe thì ô hiện số sự kiện đã ghi). */
export function nutKetNoi(tt:TrangThaiAz|null,dangLam:'ket_noi'|'ngat'|null):
 {nhan:string;hanhDong:HanhDongKetNoi|null;dongPhu:string|null;dangNghe:boolean}{
 const kq=(nhan:string,hanhDong:HanhDongKetNoi|null,dongPhu:string|null=null)=>({nhan,hanhDong,dongPhu,dangNghe:false});
 if(dangLam)return kq(dangLam==='ngat'?'Đang ngắt…':'Đang kết nối…',null);
 if(tt?.nghe==='dang_ket_noi')return kq('Đang kết nối…',null);
 if(!tt||!tt.chrome||tt.nghe==='mat_chrome')return kq('Kết nối','ket_noi','Nối Chrome và mở tab Zalo');
 if(!tt.tab)return kq('Kết nối','ket_noi','Tab Zalo đã đóng — bấm để mở lại');
 if(tt.nghe==='bi_da')return kq('Kết nối','ket_noi','Zalo Web đang mở ở nơi khác');
 if(!tt.dang_nhap)return kq('Đăng nhập','dang_nhap','Đưa tab Zalo lên để quét mã');
 if(tt.nghe==='can_kich_hoat')return kq('Kích hoạt','dang_nhap','Bấm Kích hoạt trong tab Zalo');
 if(tt.nghe==='thieu_khoa')return kq('Bắt đầu nhận tin','bat_dau_nghe','Tải lại tab Zalo một lần để nhận tin');
 if(tt.nghe==='dang_nghe')return {nhan:'Đang nghe',hanhDong:'ngat',dongPhu:null,dangNghe:true};
 return kq('Kết nối','ket_noi','Chưa nhận tin — bấm để kết nối');
}
