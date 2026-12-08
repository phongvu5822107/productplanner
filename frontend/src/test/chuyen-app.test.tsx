import {test,expect,vi,afterEach} from 'vitest';
import {render,screen,fireEvent,act} from '@testing-library/react';
import {AppSwitch,dieuHuong} from '@/components/AppSwitch';
import * as state from '@/services/trangThai';
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals()});
test('dropdown_an_khi_tu_xa',()=>{vi.spyOn(state,'laTaiMay').mockReturnValue(false);render(<AppSwitch hienTai="planner" truocKhiDi={()=>{}}/>);expect(screen.queryByRole('button')).toBeNull()});
test('chon_flowdeck_luu_roi_dieu_huong',async()=>{
 vi.spyOn(state,'laTaiMay').mockReturnValue(true);const events:string[]=[];vi.spyOn(dieuHuong,'assign').mockImplementation(url=>{events.push(url)});vi.stubGlobal('fetch',vi.fn(async()=>{events.push('api');return new Response('{}')}));
 render(<AppSwitch hienTai="planner" truocKhiDi={()=>{events.push('save')}}/>);fireEvent.click(screen.getByRole('button',{name:/Product Planner/}));fireEvent.click(screen.getByRole('menuitemradio',{name:'FlowDeck'}));await act(async()=>{});expect(events).toEqual(['save','api','/flowdeck/']);
});
test('json_hong_khong_vo_app',()=>{sessionStorage.setItem(state.KHOA,'{');expect(state.docTrangThai()).toBeNull()});
test('phim_esc_dong_menu_va_tra_focus',()=>{
 vi.spyOn(state,'laTaiMay').mockReturnValue(true);render(<AppSwitch hienTai="planner" truocKhiDi={()=>{}}/>);
 const button=screen.getByRole('button',{name:/Product Planner/});fireEvent.click(button);
 fireEvent.keyDown(screen.getByRole('menu'),{key:'Escape'});expect(screen.queryByRole('menu')).toBeNull();expect(button).toHaveFocus();
});
test('khoi_phuc_tu_khoa_bo_loc_khung_va_noi_dung',()=>{
 state.capNhatTrangThai({tuKhoa:'MCCB',loc:{brand:'CHINT'},khung:'bom',bom:'BOM đang dán',review:'A\t2\t10',reviewNut:'pl',bung:true});
 expect(state.docTrangThai()).toMatchObject({tuKhoa:'MCCB',loc:{brand:'CHINT'},khung:'bom',bom:'BOM đang dán',review:'A\t2\t10',reviewNut:'pl',bung:true});
});
test('ba_muc_chon_autozalo',async()=>{
 vi.spyOn(state,'laTaiMay').mockReturnValue(true);const events:string[]=[];vi.spyOn(dieuHuong,'assign').mockImplementation(url=>{events.push(url)});
 vi.stubGlobal('fetch',vi.fn(async(_url:string,init:RequestInit)=>{events.push(String(init.body));return new Response('{}')}));
 render(<AppSwitch hienTai="planner" truocKhiDi={()=>{}}/>);fireEvent.click(screen.getByRole('button',{name:/Product Planner/}));
 expect(screen.getAllByRole('menuitemradio').map(b=>b.textContent)).toEqual(['✓ Product Planner','FlowDeck','AutoZalo']);
 fireEvent.click(screen.getByRole('menuitemradio',{name:'AutoZalo'}));await act(async()=>{});
 expect(events).toEqual(['{"values":{"ui.app":"autozalo"}}','/autozalo/']);
});
