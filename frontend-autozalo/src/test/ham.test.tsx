import {test,expect,afterEach,vi} from 'vitest';
import {render,screen,fireEvent,act,waitFor} from '@testing-library/react';
import App from '../App';
import {giaApi} from './giaApi';
import danhMuc from './danh_muc.json';
afterEach(()=>{vi.unstubAllGlobals();sessionStorage.clear()});
async function moApp(traLoi:Record<string,unknown>={}){const goi=giaApi(traLoi);render(<App/>);fireEvent.click(await screen.findByRole('button',{name:/^Hàm zca-js/}));await screen.findByText(/^173 hàm/);return goi}
const chonHam=(ten:string)=>fireEvent.click(screen.getByRole('option',{name:new RegExp(`^${ten}\\b`)}));
/** Số hàm theo trạng thái trong mẫu danh mục (đầu ra thật của route; P3 port dần nên không ghi số cố định). */
const dem=(tt:string)=>danhMuc.ham.filter(h=>h.trang_thai_ham===tt).length;
test('hien_du_173',async()=>{
 await moApp();
 expect(screen.getAllByRole('option')).toHaveLength(173);
 expect(dem('khoa')).toBe(100);expect(dem('chrome')).toBe(3);expect(dem('chay')+dem('chua_port')).toBe(70);
 expect(screen.getByText(`173 hàm · ${dem('chay')} chạy được · ${dem('chua_port')} chưa port · 100 khoá · 3 Chrome đảm nhiệm`)).toBeInTheDocument();
});
test('loc_theo_trang_thai_chay_chua_port_khoa',async()=>{
 await moApp();
 for(const [nut,n] of [['Chạy được',dem('chay')],['Chưa port',dem('chua_port')],['Đang khoá',100],['Tất cả',173]] as const){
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
 // R11: nhóm Gửi tin mở được trong Cài đặt như các nhóm khác
 expect(screen.getByText(/Mở trong Cài đặt → Khoá theo nhóm \(gõ tên nhóm để xác nhận\)\./,{selector:'.the *'})).toBeInTheDocument();
 expect(screen.queryByText(/Khoá cứng/)).toBeNull();
});
test('ham_chua_port_nut_tat',async()=>{
 // sau P3 không còn hàm Đọc chưa port: đánh dấu tay một hàm trong mẫu để thử giao diện
 await moApp({autozalo_danh_muc:{...danhMuc,ham:danhMuc.ham.map(h=>h.ten==='getAliasList'?{...h,trang_thai_ham:'chua_port'}:h)}});
 chonHam('getAliasList');
 expect(screen.getByRole('button',{name:'Chạy'})).toBeDisabled();
 expect(screen.getByText(/^Chưa port\.$/,{selector:'.the *'})).toBeInTheDocument();
 expect(screen.queryByText(/\(P3\)/)).toBeNull();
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
/** Mẫu danh mục với một hàm đã mở khoá (chạy được). */
function moKhoa(ten:string){
 const dm=JSON.parse(JSON.stringify(danhMuc)) as typeof danhMuc;
 Object.assign(dm.ham.find(x=>x.ten===ten)!,{trang_thai_ham:'chay',ly_do_khoa:null});
 return dm;
}
test('o_tep_bat_cho_ham_mo_khoa_duoc',async()=>{
 await moApp();
 chonHam('changeAccountAvatar');
 expect(screen.getByLabelText(/^avatarSource/)).toBeEnabled();
});
test('o_tep_bat_cho_nhom_gui',async()=>{
 // R11: nhóm Gửi tin/file không còn khoá cứng nên ô tệp bật như mọi nhóm
 await moApp();
 chonHam('uploadAttachment');
 const o=screen.getByLabelText(/^sources/);
 expect(o).toBeEnabled();expect(o).not.toHaveAttribute('title');
});
test('tep_qua_lon_bao_loi_khong_goi',async()=>{
 const goi=await moApp({autozalo_danh_muc:moKhoa('changeAccountAvatar'),autozalo_goi:{ok:true,ket_qua:''}});
 chonHam('changeAccountAvatar');
 const lon=new File([new Uint8Array(11*1024*1024)],'lon.png',{type:'image/png'});
 fireEvent.change(screen.getByLabelText(/^avatarSource/),{target:{files:[lon]}});
 expect(await screen.findByText(/lon\.png quá 10 MB/,{selector:'[role=alert]'})).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Chạy'}));
 // lỗi hiện cả ở cột kết quả, không gọi server
 await waitFor(()=>expect(screen.getAllByText(/lon\.png quá 10 MB/)).toHaveLength(2));
 expect(goi.some(g=>g.ten==='autozalo_goi')).toBe(false);
});
test('khong_luu_tep_vao_session',async()=>{
 const goi=await moApp({autozalo_danh_muc:moKhoa('changeAccountAvatar'),autozalo_goi:{ok:true,ket_qua:''}});
 chonHam('changeAccountAvatar');
 const anh=new File([new Uint8Array([137,80,78,71,13,10,26,10])],'a.png',{type:'image/png'});
 fireEvent.change(screen.getByLabelText(/^avatarSource/),{target:{files:[anh]}});
 await screen.findByText(/a\.png/,{selector:'small'});
 fireEvent.click(screen.getByRole('button',{name:'Chạy'}));
 await waitFor(()=>expect(goi.find(g=>g.ten==='autozalo_goi')?.body).toMatchObject(
  {ham:'changeAccountAvatar',tham_so:{avatarSource:{ten:'a.png',mime:'image/png',base64:'iVBORw0KGgo='}}}));
 const luu=Array.from({length:sessionStorage.length},(_,i)=>sessionStorage.getItem(sessionStorage.key(i)!)).join('');
 expect(luu).not.toContain('iVBORw0KGgo');
 expect(luu).toContain('changeAccountAvatar');
});
