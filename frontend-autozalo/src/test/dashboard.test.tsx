import {test,expect,afterEach,vi} from 'vitest';
import {render,screen,fireEvent,within,waitFor} from '@testing-library/react';
import App from '../App';
import {giaApi,trangThai} from './giaApi';
afterEach(()=>{vi.unstubAllGlobals();sessionStorage.clear()});

test('thanh_tren_ba_nut_khong_con_doi_app',async()=>{
 giaApi({autozalo_trang_thai:trangThai('dang_nghe',{cap_nhat:{luc:1,gio:'',ok:true,tu_dong:true,loi:null,head:'x',so_file:3}})});
 render(<App/>);
 for(const ten of ['Đồng bộ','Hàm zca-js (3)','Cài đặt'])expect(await screen.findByRole('button',{name:ten})).toBeInTheDocument();
 expect(screen.queryByText('Đổi app')).toBeNull();
});

test('ham_zca_js_mo_lop_phu_esc_dong_giu_ham_dang_chon',async()=>{
 giaApi();render(<App/>);
 const nut=await screen.findByRole('button',{name:'Hàm zca-js'});fireEvent.click(nut);
 const lop=await screen.findByRole('dialog',{name:'Hàm zca-js'});
 fireEvent.click(await within(lop).findByText('getAllGroups'));
 expect(await within(lop).findByRole('heading',{name:'getAllGroups'})).toBeInTheDocument();
 fireEvent.keyDown(lop,{key:'Escape'});
 expect(screen.queryByRole('dialog',{name:'Hàm zca-js'})).toBeNull();expect(nut).toHaveFocus();
 fireEvent.click(nut);
 expect(await screen.findByRole('heading',{name:'getAllGroups'})).toBeInTheDocument();
});

test('dau_lop_phu_co_moc_zca_js_nut_dong_tra_focus',async()=>{
 giaApi();render(<App/>);
 const nut=await screen.findByRole('button',{name:'Hàm zca-js'});fireEvent.click(nut);
 const lop=await screen.findByRole('dialog',{name:'Hàm zca-js'});
 expect(await within(lop).findByText('zca-js 2.4.0+7d514b9')).toHaveAttribute('title','Mốc port zca-js: 7d514b9c1b761521d5763a391858efe64b291430');
 expect(within(lop).getByRole('button',{name:'Cập nhật zca-js'})).toBeInTheDocument();
 fireEvent.click(within(lop).getByRole('button',{name:'Đóng'}));
 expect(screen.queryByRole('dialog',{name:'Hàm zca-js'})).toBeNull();expect(nut).toHaveFocus();
});

test('nut_doi_nen_sang_toi_luu_ui_theme',async()=>{
 const goi=giaApi({ui_settings:{values:{'ui.theme':'light'}},ui_settings_set:(b:{values:unknown})=>b});
 render(<App/>);
 const nut=await screen.findByRole('button',{name:'Chuyển sang nền tối'});
 fireEvent.click(nut);
 expect(document.documentElement.dataset.theme).toBe('dark');
 expect(await screen.findByRole('button',{name:'Chuyển sang nền sáng'})).toBeInTheDocument();
 await waitFor(()=>expect(goi.find(g=>g.ten==='ui_settings_set')?.body).toEqual({values:{'ui.theme':'dark'}}));
 document.documentElement.removeAttribute('data-theme');
});
