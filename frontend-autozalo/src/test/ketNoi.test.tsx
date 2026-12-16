import {test,expect,afterEach,vi} from 'vitest';
import {render,screen,fireEvent,waitFor,within} from '@testing-library/react';
import App from '../App';
import {OKetNoi} from '../components/OKetNoi';
import {nutKetNoi,type HanhDongKetNoi} from '../lib/ketNoi';
import type {TrangThaiAz} from '../services/types';
import {UID,giaApi,trangThai} from './giaApi';
afterEach(()=>{vi.unstubAllGlobals();sessionStorage.clear()});

const tt=(nghe:string,them:Record<string,unknown>={})=>trangThai(nghe,them) as TrangThaiAz;
/** Vẽ riêng ô Kết nối; trả danh sách hành động đã bấm. */
function ve(p:Partial<Parameters<typeof OKetNoi>[0]>={}){
 const da:HanhDongKetNoi[]=[];
 const r=render(<OKetNoi tt={tt('dang_nghe')} dangLam={null} loi="" soDongSuKien={null} luuSuKien={null} onHanhDong={h=>{da.push(h)}} {...p}/>);
 return {da,unmount:r.unmount};
}

test.each([
 [null,null,'Kết nối','ket_noi'],
 [trangThai('mat_chrome',{chrome:false,tab:false,dang_nhap:false}),null,'Kết nối','ket_noi'],
 [trangThai('chua_dang_nhap',{tab:false,dang_nhap:false}),null,'Kết nối','ket_noi'],
 [trangThai('bi_da'),null,'Kết nối','ket_noi'],
 [trangThai('chua_dang_nhap',{dang_nhap:false}),null,'Đăng nhập','dang_nhap'],
 [trangThai('can_kich_hoat'),null,'Kích hoạt','dang_nhap'],
 [trangThai('thieu_khoa'),null,'Bắt đầu nhận tin','bat_dau_nghe'],
 [trangThai('dang_nghe'),null,'Đang nghe','ngat'],
 [trangThai('dang_ket_noi'),null,'Đang kết nối…',null],
 [trangThai('dang_nghe'),'ngat','Đang ngắt…',null],
 [trangThai('mat_chrome',{chrome:false}),'ket_noi','Đang kết nối…',null],
 [trangThai('tat'),null,'Kết nối','ket_noi'],
])('nut_ket_noi_%#',(tt,lam,nhan,hd)=>{expect(nutKetNoi(tt as TrangThaiAz|null,lam as 'ket_noi'|'ngat'|null)).toMatchObject({nhan,hanhDong:hd})});

test('dong_phu_bi_da_va_can_kich_hoat',()=>{
 expect(nutKetNoi(tt('bi_da'),null).dongPhu).toBe('Zalo Web đang mở ở nơi khác');
 expect(nutKetNoi(tt('can_kich_hoat'),null).dongPhu).toBe('Bấm Kích hoạt trong tab Zalo');
 expect(nutKetNoi(tt('dang_nghe'),null).dangNghe).toBe(true);
 expect(nutKetNoi(tt('dang_nghe'),'ngat').dangNghe).toBe(false);
});

test('ngat_hoi_xac_nhan_huy_khong_goi_ngat_thi_goi',async()=>{
 const goi=giaApi({autozalo_ngat:trangThai('chua_dang_nhap',{tab:false,dang_nhap:false})});render(<App/>);
 const nut=await screen.findByRole('button',{name:'Đang nghe. Bấm để ngắt và đóng tab Zalo'});
 expect(nut).toHaveAttribute('title','Ngắt và đóng tab Zalo');
 expect(screen.queryByText(/Bấm để ngắt/)).toBeNull();
 fireEvent.click(nut);
 const hop=screen.getByRole('alertdialog',{name:'Ngắt nghe và đóng tab Zalo?'});
 expect(within(hop).getByRole('button',{name:'Huỷ'})).toHaveFocus();
 fireEvent.keyDown(hop,{key:'Escape'});expect(goi.some(g=>g.ten==='autozalo_ngat')).toBe(false);
 expect(screen.queryByRole('alertdialog')).toBeNull();expect(nut).toHaveFocus();
 fireEvent.click(nut);fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button',{name:'Huỷ'}));
 expect(screen.queryByRole('alertdialog')).toBeNull();expect(goi.some(g=>g.ten==='autozalo_ngat')).toBe(false);
 fireEvent.click(nut);fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button',{name:'Ngắt'}));
 await waitFor(()=>expect(goi.some(g=>g.ten==='autozalo_ngat')).toBe(true));
});

test('nut_phu_khi_co_tab_chua_nghe',()=>{
 const a=ve({tt:tt('thieu_khoa')});
 fireEvent.click(screen.getByRole('button',{name:'Mở tab Zalo'}));
 fireEvent.click(screen.getByRole('button',{name:'Ngắt'}));
 fireEvent.click(within(screen.getByRole('alertdialog',{name:'Ngắt nghe và đóng tab Zalo?'})).getByRole('button',{name:'Ngắt'}));
 expect(a.da).toEqual(['dang_nhap','ngat']);a.unmount();
 for(const t of [tt('dang_nghe'),tt('chua_dang_nhap',{tab:false,dang_nhap:false})]){
  const b=ve({tt:t});
  expect(screen.queryByRole('button',{name:'Mở tab Zalo'})).toBeNull();expect(screen.queryByRole('button',{name:'Ngắt'})).toBeNull();
  b.unmount();
 }
 // đang chờ lời gọi trước: nút phụ khoá
 ve({tt:tt('thieu_khoa'),dangLam:'ket_noi'});
 expect(screen.getByRole('button',{name:'Mở tab Zalo'})).toBeDisabled();expect(screen.getByRole('button',{name:'Ngắt'})).toBeDisabled();
});

test('canh_bao_tat_luu_su_kien',()=>{
 const a=ve({luuSuKien:false});
 expect(screen.getByText('Đang tắt lưu sự kiện — mở trong Cài đặt')).toBeInTheDocument();a.unmount();
 for(const luu of [true,null]){const b=ve({luuSuKien:luu});expect(screen.queryByText(/Đang tắt lưu sự kiện/)).toBeNull();b.unmount()}
});

test('ghi_chu_dang_nghe',()=>{
 const a=ve({soDongSuKien:10});
 expect(screen.getByText('Đã ghi 10 sự kiện vào autozalo.db')).toBeInTheDocument();a.unmount();
 // chưa nghe: dòng ghi chú là gợi ý của trạng thái, không phải số đã ghi
 ve({tt:tt('can_kich_hoat'),soDongSuKien:10});
 expect(screen.getByText('Bấm Kích hoạt trong tab Zalo')).toBeInTheDocument();
 expect(screen.queryByText(/Đã ghi/)).toBeNull();
});

test('ba_dong_trang_thai',()=>{
 const a=ve();
 let vung=screen.getByRole('status');
 expect(within(vung).getByText('Chrome (cổng 9222)')).toBeInTheDocument();
 expect(within(vung).getByText('đã nối')).toBeInTheDocument();
 expect(within(vung).getByText(`uid ${UID}`)).toBeInTheDocument();
 expect(within(vung).getByText('đang nghe')).toBeInTheDocument();
 expect(vung.querySelectorAll('.dot.chua')).toHaveLength(0);a.unmount();
 const b=ve({tt:tt('chua_dang_nhap',{tab:false,dang_nhap:false,uid:null})});
 vung=screen.getByRole('status');
 expect(within(vung).getByText('tab đóng')).toBeInTheDocument();
 expect(vung.querySelectorAll('.dot.chua')).toHaveLength(2);b.unmount();
 // còn tab nhưng đã đăng xuất; hai trạng thái Nhận tin của Zalo Web
 const c=ve({tt:tt('chua_dang_nhap',{dang_nhap:false,uid:null})});
 expect(within(screen.getByRole('status')).getByText('chưa')).toBeInTheDocument();c.unmount();
 const d=ve({tt:tt('dang_ket_noi')});
 expect(within(screen.getByRole('status')).getByText('đang kết nối Zalo Web')).toBeInTheDocument();d.unmount();
 ve({tt:tt('can_kich_hoat')});
 expect(within(screen.getByRole('status')).getByText('cần kích hoạt')).toBeInTheDocument();
});

test('bam_nut_goi_dung_route',async()=>{
 const goi=giaApi({autozalo_trang_thai:trangThai('thieu_khoa'),autozalo_poll:{events:[],next:0,trang_thai:'thieu_khoa'},
  autozalo_bat_dau_nghe:{ok:true},autozalo_dang_nhap:{ok:true}});
 render(<App/>);
 fireEvent.click(await screen.findByRole('button',{name:'Bắt đầu nhận tin'}));
 await waitFor(()=>expect(goi.some(g=>g.ten==='autozalo_bat_dau_nghe')).toBe(true));
 await waitFor(()=>expect(screen.getByRole('button',{name:'Mở tab Zalo'})).toBeEnabled());
 fireEvent.click(screen.getByRole('button',{name:'Mở tab Zalo'}));
 await waitFor(()=>expect(goi.some(g=>g.ten==='autozalo_dang_nhap')).toBe(true));
});

test('loi_ket_noi_tu_xoa_khi_dang_nghe',async()=>{
 // Kết nối báo lỗi (tab ở trang lỗi mạng, đã tải lại); vòng nền nối xong thì dòng lỗi đỏ không còn đúng nữa.
 let t=trangThai('chua_dang_nhap',{tab:false,dang_nhap:false,uid:null});
 const loi='Tab Zalo đang ở trang lỗi mạng của Chrome: đã tải lại tab, app tự nối khi tab tải xong';
 giaApi({autozalo_trang_thai:()=>t,autozalo_poll:()=>({events:[],next:0,trang_thai:t.nghe}),autozalo_ket_noi:{error:loi}});
 render(<App/>);
 const o=await screen.findByRole('region',{name:'Kết nối'});
 fireEvent.click(await within(o).findByRole('button',{name:'Kết nối'}));
 expect(await within(o).findByRole('alert')).toHaveTextContent(loi);
 // có tab nhưng chưa nghe: lỗi vẫn hiện
 t=trangThai('thieu_khoa');
 expect(await within(o).findByRole('button',{name:'Bắt đầu nhận tin'},{timeout:3000})).toBeInTheDocument();
 expect(within(o).getByRole('alert')).toHaveTextContent(loi);
 // đang nghe: xoá lỗi
 t=trangThai('dang_nghe');
 expect(await within(o).findByRole('button',{name:'Đang nghe. Bấm để ngắt và đóng tab Zalo'},{timeout:3000})).toBeInTheDocument();
 await waitFor(()=>expect(within(o).queryByRole('alert')).toBeNull());
});
