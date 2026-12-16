import {test,expect,afterEach,vi} from 'vitest';
import {render,screen,fireEvent,waitFor,within} from '@testing-library/react';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import App from '../App';
import {SuKien} from '../components/SuKien';
import {gioGui,hoiThoai} from '../lib/suKien';
import type {SuKien as MotSuKien} from '../services/types';
import {UID,giaApi} from './giaApi';
afterEach(()=>{vi.unstubAllGlobals();sessionStorage.clear()});

const ts=1797327114504;
const ev=(them:Partial<MotSuKien>):MotSuKien=>({so:1,loai:'message',luc:ts,thread_id:'111',thread_type:'user',tu_uid:'111',tom_tat:'a',du_lieu:{},...them});

test('gio_gui_lay_data_ts_hoac_luc',()=>{
 render(<SuKien ds={[ev({luc:ts+3600000,du_lieu:{data:{ts:String(ts),dName:'Hữu'}}}),
  ev({so:2,loai:'closed',thread_id:null,thread_type:null,tu_uid:null,tom_tat:'b'})]} loai={[]} uid={null} an={[]} onAn={()=>{}} tenNhom={{}}/>);
 const dong=screen.getAllByRole('row').slice(1);
 expect(dong[0]).toHaveTextContent(new Date(ts).toLocaleTimeString('vi-VN',{hour12:false}));
 expect(dong[0]).toHaveTextContent('Hữu');
 expect(within(dong[0]!).queryByTitle('giờ ghi')).toBeNull();
 expect(within(dong[1]!).getByTitle('giờ ghi')).toBeInTheDocument();
 expect(screen.getAllByRole('columnheader').map(c=>c.textContent)).toEqual(['Giờ gửi','Loại','Hội thoại','Tóm tắt']);
 expect(gioGui(ev({du_lieu:{data:{ts}}}))).toEqual({ms:ts,laGioGhi:false});
 expect(gioGui(ev({luc:5,du_lieu:{data:{ts:'abc'}}}))).toEqual({ms:5,laGioGhi:true});
 expect(gioGui(ev({luc:5,du_lieu:[{data:{ts}}]}))).toEqual({ms:5,laGioGhi:true});
 expect(gioGui(ev({luc:5,du_lieu:null}))).toEqual({ms:5,laGioGhi:true});
});

test('hoi_thoai_nhom_theo_map',()=>{
 const nhom=ev({thread_id:'1002',thread_type:'group',du_lieu:{data:{dName:'Người gửi'}}});
 expect(hoiThoai(nhom,{'1002':{ten:'Nhóm B',luc:1}})).toBe('Nhóm B');
 expect(hoiThoai(nhom,{})).toBe('1002');
 // cá nhân: tên người gửi khi là tin đến; tin tự gửi hay không có dName thì uid
 expect(hoiThoai(ev({du_lieu:{isSelf:false,data:{dName:'Hữu'}}}),{})).toBe('Hữu');
 expect(hoiThoai(ev({du_lieu:{isSelf:true,data:{dName:'Tôi'}}}),{})).toBe('111');
 expect(hoiThoai(ev({loai:'typing',du_lieu:{data:{uid:'111'}}}),{})).toBe('111');
 expect(hoiThoai(ev({thread_id:null,thread_type:null}),{})).toBe('—');
 render(<SuKien ds={[nhom]} loai={[]} uid={null} an={[]} onAn={()=>{}} tenNhom={{'1002':{ten:'Nhóm B',luc:1}}}/>);
 expect(within(screen.getByRole('table',{name:'Sự kiện'})).getByText('Nhóm B')).toHaveAttribute('title','1002 (group)');
});

test('loc_17_loai_va_tin_cua_toi',async()=>{
 const ds=[
  {so:1,loai:'message',luc:1733300000000,thread_id:'111',thread_type:'User',tu_uid:'111',tom_tat:'Chào bạn',du_lieu:{data:{content:'Chào bạn'}}},
  {so:2,loai:'message',luc:1733300001000,thread_id:'111',thread_type:'User',tu_uid:UID,tom_tat:'Tin tôi gửi',du_lieu:{isSelf:true}},
  {so:3,loai:'typing',luc:1733300002000,thread_id:'222',thread_type:'Group',tu_uid:'333',tom_tat:'đang gõ…',du_lieu:{}},
 ];
 let lan=0;
 const goi=giaApi({autozalo_poll:()=>lan++===0?{events:ds,next:3,trang_thai:'dang_nghe'}:{events:[],next:3,trang_thai:'dang_nghe'}});
 render(<App/>);
 const bang=await screen.findByRole('table',{name:'Sự kiện'});
 expect(await within(bang).findByText('Chào bạn')).toBeInTheDocument();
 expect(screen.queryByRole('group',{name:'Lọc loại sự kiện'})).toBeNull();
 const nut=screen.getByRole('button',{name:'Lọc'});fireEvent.click(nut);
 const pop=screen.getByRole('dialog',{name:'Lọc sự kiện'});
 await waitFor(()=>expect(within(within(pop).getByRole('group',{name:'Lọc loại sự kiện'})).getAllByRole('button')).toHaveLength(17));
 fireEvent.click(within(pop).getByRole('button',{name:'typing'}));
 expect(within(bang).queryByText('đang gõ…')).toBeNull();
 const toi=within(pop).getByRole('button',{name:'Tin của tôi'});expect(toi).toHaveAttribute('aria-pressed','true');
 fireEvent.click(toi);
 expect(within(bang).queryByText('Tin tôi gửi')).toBeNull();
 expect(within(bang).getByText('Chào bạn')).toBeInTheDocument();
 fireEvent.keyDown(pop,{key:'Escape'});
 expect(screen.queryByRole('dialog',{name:'Lọc sự kiện'})).toBeNull();expect(nut).toHaveFocus();
 expect(nut).toHaveAttribute('title','Đang ẩn 2 mục');
 fireEvent.click(within(bang).getByText('Chào bạn'));
 expect(await screen.findByText(/"content": "Chào bạn"/)).toBeInTheDocument();
 await waitFor(()=>expect(goi.filter(g=>g.ten==='autozalo_poll').at(-1)?.body).toEqual({since:3}));
});

test('dashboard_dung_ten_nhom_cho_su_kien_va_bang_cao_11_dong',async()=>{
 const tin={so:1,loai:'message',luc:ts,thread_id:'1002',thread_type:'group',tu_uid:'7',tom_tat:'xin chào nhóm',du_lieu:{data:{ts:String(ts)}}};
 let lan=0;
 giaApi({ui_settings:{values:{'ui.azTenNhom':{'1002':{ten:'Nhóm B',luc:1}}}},
  autozalo_poll:()=>lan++===0?{events:[tin],next:1,trang_thai:'dang_nghe'}:{events:[],next:1,trang_thai:'dang_nghe'}});
 render(<App/>);
 const bang=await screen.findByRole('table',{name:'Sự kiện'});
 expect(await within(bang).findByText('Nhóm B')).toBeInTheDocument();
 const css=readFileSync(resolve(process.cwd(),'src/styles/app.css'),'utf8');
 expect(css).toMatch(/\.o-su-kien \.bang\{[^}]*min-height:372px[^}]*overflow:auto/);
});
