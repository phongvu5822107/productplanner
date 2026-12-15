import {test,expect,afterEach,vi} from 'vitest';
import {render,screen,fireEvent,waitFor,act,within} from '@testing-library/react';
import App from '../App';
import {ThanhTrangThai} from '../components/ThanhTrangThai';
import type {TrangThaiAz} from '../services/types';
import {usePoll} from '../hooks/usePoll';
import {CAI_DAT,UID,giaApi,trangThai} from './giaApi';
afterEach(()=>{
 vi.useRealTimers();vi.unstubAllGlobals();sessionStorage.clear();
 delete (document as unknown as Record<string,unknown>).visibilityState;document.documentElement.removeAttribute('data-theme');
});

test('poll_400_khi_hien_2000_khi_an',async()=>{
 vi.useFakeTimers({toFake:['setTimeout','clearTimeout']});
 let an:'visible'|'hidden'='visible';
 Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>an});
 const goi=giaApi();const dem=()=>goi.filter(g=>g.ten==='autozalo_poll').length;
 const nhan:unknown[]=[];
 function Thu(){usePoll('autozalo_poll',d=>{nhan.push(d)},()=>({since:nhan.length}));return null}
 render(<Thu/>);
 const qua=async(ms:number)=>{await act(async()=>{await vi.advanceTimersByTimeAsync(ms)})};
 await qua(0);expect(dem()).toBe(1);
 await qua(399);expect(dem()).toBe(1);
 await qua(1);expect(dem()).toBe(2);
 expect(goi.filter(g=>g.ten==='autozalo_poll').map(g=>g.body)).toEqual([{since:0},{since:1}]);
 an='hidden';
 await qua(400);expect(dem()).toBe(3); // hẹn từ lúc còn hiện
 await qua(1999);expect(dem()).toBe(3);
 await qua(1);expect(dem()).toBe(4);
 // hiện lại: gọi ngay, không chờ hết 2 s
 an='visible';document.dispatchEvent(new Event('visibilitychange'));
 await qua(0);expect(dem()).toBe(5);
 await qua(400);expect(dem()).toBe(6);
});

test('nut_bat_dau_nghe_chi_hien_khi_thieu_khoa',async()=>{
 let nghe='dang_nghe';
 const goi=giaApi({autozalo_trang_thai:()=>trangThai(nghe),autozalo_poll:()=>({events:[],next:0,trang_thai:nghe}),autozalo_bat_dau_nghe:{ok:true}});
 render(<App/>);
 expect(await screen.findByText('Nhận tin · đang nghe')).toBeInTheDocument();
 expect(screen.getByText('Chrome 9222 · đã nối')).toBeInTheDocument();
 expect(screen.getByText(`Zalo · uid ${UID}`)).toBeInTheDocument();
 expect(screen.getByText('zca-js 2.4.0+7d514b9')).toBeInTheDocument();
 expect(screen.queryByRole('button',{name:'Bắt đầu nhận tin (tải lại tab Zalo)'})).toBeNull();
 nghe='thieu_khoa';
 fireEvent.click(await screen.findByRole('button',{name:'Bắt đầu nhận tin (tải lại tab Zalo)'}));
 await waitFor(()=>expect(goi.some(g=>g.ten==='autozalo_bat_dau_nghe')).toBe(true));
});

test('chip_tab_dong_khi_dong_tab_zalo',async()=>{
 giaApi({autozalo_trang_thai:trangThai('chua_dang_nhap',{tab:false,dang_nhap:false,uid:null}),
  autozalo_poll:{events:[],next:0,trang_thai:'chua_dang_nhap'}});
 render(<App/>);
 expect(await screen.findByText('Zalo · Tab đóng')).toBeInTheDocument();
 expect(screen.getByText('Nhận tin · tab đóng')).toBeInTheDocument();
 expect(screen.getByText('Chrome 9222 · đã nối')).toBeInTheDocument();
});

test('chip_chua_dang_nhap_khi_tab_con_ma_dang_xuat',async()=>{
 giaApi({autozalo_trang_thai:trangThai('chua_dang_nhap',{tab:true,dang_nhap:false,uid:null}),
  autozalo_poll:{events:[],next:0,trang_thai:'chua_dang_nhap'}});
 render(<App/>);
 expect(await screen.findByText('Zalo · Chưa đăng nhập')).toBeInTheDocument();
 expect(screen.getByText('Nhận tin · chưa đăng nhập')).toBeInTheDocument();
});

test('ket_noi_va_dang_nhap',async()=>{
 const goi=giaApi({autozalo_trang_thai:trangThai('mat_chrome',{chrome:false,tab:false,dang_nhap:false,uid:null}),
  autozalo_ket_noi:{error:'Chưa mở Chrome Automating'},autozalo_dang_nhap:{ok:true}});
 render(<App/>);
 expect(await screen.findByText('Zalo · Chưa đăng nhập')).toBeInTheDocument();
 expect(screen.getByText('Chrome 9222 · chưa nối')).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Kết nối'}));
 expect(await screen.findByText('Chưa mở Chrome Automating')).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Đăng nhập'}));
 await waitFor(()=>expect(goi.some(g=>g.ten==='autozalo_dang_nhap')).toBe(true));
});

test('loc_17_loai_va_tin_cua_toi',async()=>{
 const ev=[
  {so:1,loai:'message',luc:1733300000000,thread_id:'111',thread_type:'User',tu_uid:'111',tom_tat:'Chào bạn',du_lieu:{data:{content:'Chào bạn'}}},
  {so:2,loai:'message',luc:1733300001000,thread_id:'111',thread_type:'User',tu_uid:UID,tom_tat:'Tin tôi gửi',du_lieu:{isSelf:true}},
  {so:3,loai:'typing',luc:1733300002000,thread_id:'222',thread_type:'Group',tu_uid:'333',tom_tat:'đang gõ…',du_lieu:{}},
 ];
 let lan=0;
 const goi=giaApi({autozalo_poll:()=>lan++===0?{events:ev,next:3,trang_thai:'dang_nghe'}:{events:[],next:3,trang_thai:'dang_nghe'}});
 render(<App/>);
 const bang=await screen.findByRole('table',{name:'Sự kiện'});
 expect(await within(bang).findByText('Chào bạn')).toBeInTheDocument();
 await waitFor(()=>expect(within(screen.getByRole('group',{name:'Lọc loại sự kiện'})).getAllByRole('button')).toHaveLength(17));
 fireEvent.click(screen.getByRole('button',{name:'typing'}));
 expect(within(bang).queryByText('đang gõ…')).toBeNull();
 const toi=screen.getByRole('button',{name:'Tin của tôi'});expect(toi).toHaveAttribute('aria-pressed','true');
 fireEvent.click(toi);
 expect(within(bang).queryByText('Tin tôi gửi')).toBeNull();
 expect(within(bang).getByText('Chào bạn')).toBeInTheDocument();
 fireEvent.click(within(bang).getByText('Chào bạn'));
 expect(await screen.findByText(/"content": "Chào bạn"/)).toBeInTheDocument();
 await waitFor(()=>expect(goi.filter(g=>g.ten==='autozalo_poll').at(-1)?.body).toEqual({since:3}));
});

test('mo_khoa_can_go_ten_nhom',async()=>{
 const goi=giaApi({autozalo_cai_dat_set:{...CAI_DAT,mo_khoa:{...CAI_DAT.mo_khoa,rieng:true}}});
 render(<App/>);
 fireEvent.click(await screen.findByRole('button',{name:'Cài đặt'}));
 const hop=await screen.findByRole('dialog',{name:'Cài đặt AutoZalo'});
 const sw=await within(hop).findByRole('switch',{name:'Ghi riêng tư'});expect(sw).not.toBeChecked();
 fireEvent.click(sw);
 const o=within(hop).getByLabelText(/Gõ đúng "Ghi riêng tư"/);const nut=within(hop).getByRole('button',{name:'Mở khoá'});
 fireEvent.change(o,{target:{value:'ghi rieng tu'}});expect(nut).toBeDisabled();
 fireEvent.change(o,{target:{value:'Ghi riêng tư'}});expect(nut).toBeEnabled();fireEvent.click(nut);
 await waitFor(()=>expect(goi.find(g=>g.ten==='autozalo_cai_dat_set')?.body).toEqual({khoa:'mo_khoa.rieng',gia_tri:true,xac_nhan:'Ghi riêng tư'}));
 await waitFor(()=>expect(within(hop).getByRole('switch',{name:'Ghi riêng tư'})).toBeChecked());
 await waitFor(()=>expect(goi.filter(g=>g.ten==='autozalo_danh_muc')).toHaveLength(2)); // danh mục tải lại theo khoá mới
});

test('gui_mo_bang_ten_nhom',async()=>{
 const goi=giaApi();render(<App/>);
 fireEvent.click(await screen.findByRole('button',{name:'Cài đặt'}));
 const hop=await screen.findByRole('dialog',{name:'Cài đặt AutoZalo'});
 const gui=await within(hop).findByRole('switch',{name:'Gửi tin/file'});
 expect(gui).toBeEnabled();expect(gui).not.toBeChecked();expect(within(hop).queryByText('Khoá cứng')).toBeNull();
 fireEvent.click(gui);
 const o=within(hop).getByLabelText('Gõ đúng "Gửi tin/file" để mở nhóm này');
 const nut=within(hop).getByRole('button',{name:'Mở khoá'});
 fireEvent.change(o,{target:{value:'Gửi tin/file'}});expect(nut).toBeEnabled();fireEvent.click(nut);
 await waitFor(()=>expect(goi.find(g=>g.ten==='autozalo_cai_dat_set')?.body).toEqual({khoa:'mo_khoa.gui',gia_tri:true,xac_nhan:'Gửi tin/file'}));
});
test('mo_khoa_go_ten_to_hop',async()=>{
 // Review Focus 1 (R11): bộ gõ kiểu tổ hợp (NFD) vẫn mở được; gửi đi tên đã chuẩn hoá NFC
 const goi=giaApi();render(<App/>);
 fireEvent.click(await screen.findByRole('button',{name:'Cài đặt'}));
 const hop=await screen.findByRole('dialog',{name:'Cài đặt AutoZalo'});
 fireEvent.click(await within(hop).findByRole('switch',{name:'Ghi riêng tư'}));
 const o=within(hop).getByLabelText('Gõ đúng "Ghi riêng tư" để mở nhóm này');
 const nut=within(hop).getByRole('button',{name:'Mở khoá'});
 const nfd='Ghi riêng tư'.normalize('NFD');expect(nfd).not.toBe('Ghi riêng tư');
 fireEvent.change(o,{target:{value:nfd}});expect(nut).toBeEnabled();fireEvent.click(nut);
 await waitFor(()=>expect(goi.find(g=>g.ten==='autozalo_cai_dat_set')?.body).toEqual({khoa:'mo_khoa.rieng',gia_tri:true,xac_nhan:'Ghi riêng tư'}));
});
test('doc_luon_mo_8_switch_khong_con_bu',async()=>{
 giaApi();render(<App/>);
 fireEvent.click(await screen.findByRole('button',{name:'Cài đặt'}));
 const hop=await screen.findByRole('dialog',{name:'Cài đặt AutoZalo'});
 await within(hop).findByRole('switch',{name:'Gửi tin/file'});
 const doc=within(hop).getByRole('switch',{name:'Đọc'});expect(doc).toBeChecked();expect(doc).toBeDisabled();
 expect(within(hop).getAllByRole('switch')).toHaveLength(8); // 7 nhóm khoá + lưu sự kiện (bù tin lỡ đã gỡ)
 expect(within(hop).queryByText('Bù tin lỡ')).toBeNull();
 fireEvent.click(within(hop).getByRole('button',{name:'Đóng'}));
 expect(screen.queryByRole('dialog')).toBeNull();
});

test('nen_theo_ui_theme',async()=>{
 giaApi({ui_settings:{values:{'ui.theme':'dark'}}});render(<App/>);
 await waitFor(()=>expect(document.documentElement.dataset.theme).toBe('dark'));
});

test('loi_ket_noi_tu_xoa_khi_ba_chip_xanh',async()=>{
 // Kết nối báo lỗi (tab ở trang lỗi mạng, đã tải lại); vòng nền nối xong thì dòng lỗi đỏ không còn đúng nữa.
 let tt=trangThai('chua_dang_nhap',{dang_nhap:false,uid:null});
 const loi='Tab Zalo đang ở trang lỗi mạng của Chrome: đã tải lại tab, app tự nối khi tab tải xong';
 giaApi({autozalo_trang_thai:()=>tt,autozalo_poll:()=>({events:[],next:0,trang_thai:tt.nghe}),autozalo_ket_noi:{error:loi}});
 render(<App/>);
 fireEvent.click(await screen.findByRole('button',{name:'Kết nối'}));
 expect(await screen.findByRole('alert')).toHaveTextContent(loi);
 // đã có phiên nhưng Nhận tin chưa xanh: lỗi vẫn hiện
 tt=trangThai('thieu_khoa');
 await waitFor(()=>expect(screen.getByText('Nhận tin · chờ tải lại tab Zalo')).toBeInTheDocument());
 expect(screen.getByRole('alert')).toHaveTextContent(loi);
 // ba chip xanh: xoá lỗi
 tt=trangThai('dang_nghe');
 expect(await screen.findByText('Nhận tin · đang nghe')).toBeInTheDocument();
 await waitFor(()=>expect(screen.queryByRole('alert')).toBeNull());
});

test('chip_nhan_tin_dang_ket_noi_va_can_kich_hoat',()=>{
 const khong=()=>{};
 const ve=(nghe:string)=>render(<ThanhTrangThai tt={trangThai(nghe) as TrangThaiAz} dangLam={false} loi='' onKetNoi={khong}
  onDangNhap={khong} onBatDauNghe={khong} onCapNhat={khong} onDongBo={khong} onCaiDat={khong}/>);
 const a=ve('dang_ket_noi');
 expect(screen.getByText('Nhận tin · đang kết nối Zalo Web')).toBeTruthy();a.unmount();
 ve('can_kich_hoat');
 const chip=screen.getByText('Nhận tin · cần kích hoạt');
 expect(chip.getAttribute('title')).toBe('Zalo Web đang chờ bấm "Kích hoạt" trong tab Zalo (nút Đăng nhập đưa tab lên trước)');
 expect(chip.querySelector('.dot.vang')).toBeTruthy();
});
