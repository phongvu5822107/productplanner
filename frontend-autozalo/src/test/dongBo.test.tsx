import {test,expect,afterEach,vi} from 'vitest';
import {render,screen,fireEvent,within,waitFor} from '@testing-library/react';
import App from '../App';
import {giaApi} from './giaApi';
import danhMuc from './danh_muc.json';
afterEach(()=>{vi.unstubAllGlobals();sessionStorage.clear()});

/** P5: hộp Dữ liệu đồng bộ (route autozalo_dong_bo_list / _tin) và tiến trình syncMessages trong khung Kết quả. */
const DS={
 lan:[{id:1,bat_dau:1793845800000,ket_thuc:1793845805000,tu_ms:1792602000000,trang_thai:'xong',so_hoi_thoai:2,so_tin:3,loi:[]}],
 hoi_thoai:[
  {partition:'group/nz-g',thread_id:'2000000000000000002',thread_type:'group',last_ts:1765000500000,last_msg_id:'7200000000000000010',
   last_cli_msg_id:'1765000500001',responded_by_me:false,lan_dong_bo:1,so_tin:2},
  {partition:'oneone/nz-1',thread_id:null,thread_type:'user',last_ts:1765000350000,last_msg_id:'7200000000000000003',
   last_cli_msg_id:'1765000350000',responded_by_me:true,lan_dong_bo:1,so_tin:1},
 ]};
const tin=(content:string,ts:number)=>({partition:'group/nz-g',khoa:`k${ts}`,msg_id:`m${ts}`,cli_msg_id:String(ts),uid_from:'1000000000000000001',
 ts,msg_type:1,status:3,content,meta:null,lan_dong_bo:1});

test('dong_bo_hien_hoi_thoai_roi_tin',async()=>{
 const goi=giaApi({autozalo_dong_bo_list:DS,autozalo_dong_bo_tin:(b:{truoc?:number})=>b.truoc===undefined
  ?{items:[tin('Tin mới',1765000500000)],con:true}:{items:[tin('Tin cũ',1765000400000)],con:false}});
 render(<App/>);
 fireEvent.click(await screen.findByRole('button',{name:'Đồng bộ'}));
 const hop=await screen.findByRole('dialog',{name:'Dữ liệu đồng bộ'});
 const nhom=await within(hop).findByRole('option',{name:/2000000000000000002/});
 expect(nhom).toHaveTextContent('Nhóm · 2 tin');
 expect(within(hop).getByRole('option',{name:/oneone\/nz-1/})).toHaveTextContent('Cá nhân · 1 tin');
 expect(within(hop).getByText(/Lần gần nhất: .*xong · 2 hội thoại · 3 tin/)).toBeInTheDocument();
 fireEvent.click(nhom);
 await waitFor(()=>expect(goi.find(g=>g.ten==='autozalo_dong_bo_tin')?.body).toEqual({partition:'group/nz-g'}));
 expect(await within(hop).findByText('Tin mới')).toBeInTheDocument();
 fireEvent.click(within(hop).getByRole('button',{name:'Tải thêm'}));
 await waitFor(()=>expect(goi.filter(g=>g.ten==='autozalo_dong_bo_tin')[1]?.body).toEqual({partition:'group/nz-g',truoc:1765000500000}));
 expect(await within(hop).findByText('Tin cũ')).toBeInTheDocument();
 expect(within(hop).getByText('Tin mới')).toBeInTheDocument();
 expect(within(hop).queryByRole('button',{name:'Tải thêm'})).toBeNull();
});

test('dong_bo_chua_co_du_lieu',async()=>{
 giaApi({autozalo_dong_bo_list:{lan:[],hoi_thoai:[]}});render(<App/>);
 fireEvent.click(await screen.findByRole('button',{name:'Đồng bộ'}));
 const hop=await screen.findByRole('dialog',{name:'Dữ liệu đồng bộ'});
 expect(await within(hop).findByText(/Chưa có dữ liệu đồng bộ/)).toBeInTheDocument();
 fireEvent.click(within(hop).getByRole('button',{name:'Đóng'}));
 expect(screen.queryByRole('dialog',{name:'Dữ liệu đồng bộ'})).toBeNull();
});

test('ket_qua_hien_tien_trinh_dong_bo',async()=>{
 const dm={...danhMuc,ham:danhMuc.ham.map(h=>h.ten==='syncMessages'?{...h,trang_thai_ham:'chay',ly_do_khoa:null}:h)};
 let tienTrinh:unknown={loai:'dien_thoai',trang_thai:3,chu:'Hãy xác nhận trên điện thoại'};
 giaApi({autozalo_danh_muc:dm,autozalo_goi:new Promise(()=>{}),
  autozalo_poll:()=>({events:[],next:0,trang_thai:'dang_nghe',dong_bo:tienTrinh})});
 render(<App/>);fireEvent.click(await screen.findByRole('button',{name:/^Hàm zca-js/}));await screen.findByText(/^173 hàm/);
 fireEvent.click(screen.getByRole('option',{name:/^syncMessages\b/}));
 fireEvent.click(screen.getByRole('button',{name:'Chạy'}));
 expect(await screen.findByText('Hãy xác nhận trên điện thoại',{},{timeout:3000})).toBeInTheDocument();
 tienTrinh={loai:'hoi_thoai',tong:12};
 expect(await screen.findByText('12 hội thoại',{},{timeout:3000})).toBeInTheDocument();
 tienTrinh={loai:'tin',hoi_thoai:12,tong_hoi_thoai:12,tin:340};
 expect(await screen.findByText('340 tin (12/12 hội thoại)',{},{timeout:3000})).toBeInTheDocument();
});
