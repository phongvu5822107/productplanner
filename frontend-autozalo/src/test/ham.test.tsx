import {test,expect,afterEach,vi} from 'vitest';
import {render,screen,fireEvent,act,waitFor} from '@testing-library/react';
import App from '../App';
import {giaApi} from './giaApi';
import danhMuc from './danh_muc.json';
afterEach(()=>{vi.unstubAllGlobals();sessionStorage.clear()});
async function moApp(traLoi:Record<string,unknown>={}){const goi=giaApi(traLoi);render(<App/>);await screen.findByText(/^174 hàm/);return goi}
const chonHam=(ten:string)=>fireEvent.click(screen.getByRole('option',{name:new RegExp(`^${ten}\\b`)}));
/** Số hàm theo trạng thái trong mẫu danh mục (đầu ra thật của route; P3 port dần nên không ghi số cố định). */
const dem=(tt:string)=>danhMuc.ham.filter(h=>h.trang_thai_ham===tt).length;
test('hien_du_174',async()=>{
 await moApp();
 expect(screen.getAllByRole('option')).toHaveLength(174);
 expect(dem('khoa')).toBe(98);expect(dem('chrome')).toBe(3);expect(dem('chay')+dem('chua_port')).toBe(73);
 expect(screen.getByText(`174 hàm · ${dem('chay')} chạy được · ${dem('chua_port')} chưa port · 98 khoá · 3 Chrome đảm nhiệm`)).toBeInTheDocument();
});
test('loc_theo_trang_thai_chay_chua_port_khoa',async()=>{
 await moApp();
 for(const [nut,n] of [['Chạy được',dem('chay')],['Chưa port',dem('chua_port')],['Đang khoá',98],['Tất cả',174]] as const){
  fireEvent.click(screen.getByRole('button',{name:nut}));expect(screen.queryAllByRole('option'),nut).toHaveLength(n);
 }
 fireEvent.change(screen.getByPlaceholderText(/Tìm hàm/),{target:{value:'getlg'}});
 expect(screen.getAllByRole('option').map(o=>o.textContent)).toEqual([expect.stringMatching(/^getAllGroups/)]);
});
test('ham_khoa_nut_tat_va_ly_do',async()=>{
 await moApp();chonHam('sendMessage');
 expect(screen.getByRole('heading',{name:'sendMessage'})).toBeInTheDocument();
 expect(screen.getByRole('button',{name:'Chạy'})).toBeDisabled();
 expect(screen.getByText(/Đang khoá — Gửi tin\/file/)).toBeInTheDocument();
});
test('ham_chua_port_nut_tat',async()=>{
 // sau P3 không còn hàm Đọc chưa port: đánh dấu tay một hàm trong mẫu để thử giao diện
 await moApp({autozalo_danh_muc:{...danhMuc,ham:danhMuc.ham.map(h=>h.ten==='getAliasList'?{...h,trang_thai_ham:'chua_port'}:h)}});
 chonHam('getAliasList');
 expect(screen.getByRole('button',{name:'Chạy'})).toBeDisabled();
 expect(screen.getByText(/Chưa port \(P3\)/,{selector:'.the *'})).toBeInTheDocument();
});
test('chay_goi_autozalo_goi_dung_tham_so',async()=>{
 const goi=await moApp({autozalo_goi:{ok:true,ket_qua:{changed_profiles:{'123':{displayName:'Thử'}}}}});
 chonHam('getUserInfo');
 fireEvent.change(screen.getByLabelText(/^userId/),{target:{value:'123'}});
 fireEvent.click(screen.getByRole('button',{name:'Chạy'}));
 expect(await screen.findByText(/changed_profiles/)).toBeInTheDocument();
 expect(goi.find(g=>g.ten==='autozalo_goi')?.body).toEqual({ham:'getUserInfo',tham_so:{userId:'123'},id_goi:expect.any(String)});
});
test('hien_loi_gioi_han',async()=>{
 await moApp({autozalo_goi:{error:'Giới hạn tần suất: chờ 800 ms',cho_ms:800}});chonHam('getAllGroups');
 fireEvent.click(screen.getByRole('button',{name:'Chạy'}));
 expect(await screen.findByText(/Chờ 0,8 s/)).toBeInTheDocument();
});
test('pha_huy_hoi_ten_ham',async()=>{
 // Nhóm Phá huỷ đã mở trong Cài đặt (route trả can_xac_nhan); giả hàm đã port để nút Chạy bật được
 const dm=JSON.parse(JSON.stringify(danhMuc)) as typeof danhMuc;
 const h=dm.ham.find(x=>x.khoa==='pha_huy')!;Object.assign(h,{trang_thai_ham:'chay',ly_do_khoa:null,can_xac_nhan:true});
 const goi=await moApp({autozalo_danh_muc:dm,autozalo_goi:{ok:true,ket_qua:{status:0}}});chonHam(h.ten);
 const chay=screen.getByRole('button',{name:'Chạy'});expect(chay).toBeDisabled();
 const o=screen.getByLabelText(/Gõ đúng tên hàm/);
 fireEvent.change(o,{target:{value:h.ten.toLowerCase()}});expect(chay).toBeDisabled();
 fireEvent.change(o,{target:{value:h.ten}});expect(chay).toBeEnabled();fireEvent.click(chay);
 await waitFor(()=>expect(goi.find(g=>g.ten==='autozalo_goi')?.body).toMatchObject({ham:h.ten,xac_nhan:h.ten}));
});
test('huy_khi_dang_chay',async()=>{
 let xong!:(v:unknown)=>void;
 const goi=await moApp({autozalo_goi:()=>new Promise(r=>{xong=r})});
 chonHam('getAllGroups');fireEvent.click(screen.getByRole('button',{name:'Chạy'}));
 fireEvent.click(await screen.findByRole('button',{name:'Huỷ'}));
 await waitFor(()=>expect(goi.some(g=>g.ten==='autozalo_huy')).toBe(true));
 const id=goi.find(g=>g.ten==='autozalo_goi')?.body.id_goi;
 expect(typeof id).toBe('string');expect(goi.find(g=>g.ten==='autozalo_huy')?.body).toEqual({id_goi:id});
 await act(async()=>xong({error:'Đã huỷ'}));
 expect(await screen.findByText('Đã huỷ')).toBeInTheDocument();
 expect(screen.queryByRole('button',{name:'Huỷ'})).toBeNull();
});
test('nhat_ky_hien_cac_lan_goi',async()=>{
 await moApp({autozalo_nhat_ky:{items:[{id:2,luc:1733300000000,ham:'findUser',ket_qua:'gioi_han',ma_loi:null,thoi_gian_ms:1,tham_so_rut_gon:'phoneNumber(10)'}]}});
 fireEvent.click(screen.getByRole('tab',{name:'Nhật ký gọi'}));
 expect(await screen.findByText('phoneNumber(10)')).toBeInTheDocument();
 expect(screen.getByText('gioi_han')).toBeInTheDocument();
});
