import {test,expect,vi,afterEach} from 'vitest';
import {render,screen,fireEvent,act} from '@testing-library/react';
import {AppSwitch,dieuHuong} from '../components/AppSwitch';
import * as trangThai from '../services/trangThai';
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals()});
test('an_khi_tu_xa',()=>{vi.spyOn(trangThai,'laTaiMay').mockReturnValue(false);render(<AppSwitch hienTai="autozalo" truocKhiDi={()=>{}}/>);expect(screen.queryByRole('button')).toBeNull()});
test('ba_muc_muc_hien_tai_co_dau_tick',()=>{
 render(<AppSwitch hienTai="autozalo" truocKhiDi={()=>{}}/>);
 fireEvent.click(screen.getByRole('button',{name:/AutoZalo/}));
 expect(screen.getAllByRole('menuitemradio').map(b=>b.textContent)).toEqual(['Product Planner','FlowDeck','✓ AutoZalo']);
 expect(screen.getByRole('menuitemradio',{name:/AutoZalo/})).toHaveAttribute('aria-checked','true');
});
test('chon_flowdeck_luu_roi_dieu_huong',async()=>{
 const su:string[]=[];vi.spyOn(dieuHuong,'assign').mockImplementation(url=>{su.push(url)});
 vi.stubGlobal('fetch',vi.fn(async(url:string,init:RequestInit)=>{su.push(`${url} ${String(init.body)}`);return new Response('{}')}));
 render(<AppSwitch hienTai="autozalo" truocKhiDi={()=>{su.push('luu')}}/>);
 fireEvent.click(screen.getByRole('button',{name:/AutoZalo/}));fireEvent.click(screen.getByRole('menuitemradio',{name:'FlowDeck'}));await act(async()=>{});
 expect(su).toEqual(['luu','/api/ui_settings_set {"values":{"ui.app":"flowdeck"}}','/flowdeck/']);
});
test('luu_hong_thi_khong_di',async()=>{
 const assign=vi.spyOn(dieuHuong,'assign').mockImplementation(()=>{});
 render(<AppSwitch hienTai="autozalo" truocKhiDi={()=>{throw new Error('đầy bộ nhớ')}}/>);
 fireEvent.click(screen.getByRole('button',{name:/AutoZalo/}));fireEvent.click(screen.getByRole('menuitemradio',{name:'Product Planner'}));await act(async()=>{});
 expect(assign).not.toHaveBeenCalled();expect(screen.getByRole('alert')).toHaveTextContent('đầy bộ nhớ');
});
test('phim_esc_dong_menu_va_tra_focus',()=>{
 render(<AppSwitch hienTai="autozalo" truocKhiDi={()=>{}}/>);
 const nut=screen.getByRole('button',{name:/AutoZalo/});fireEvent.click(nut);
 fireEvent.keyDown(screen.getByRole('menu'),{key:'Escape'});expect(screen.queryByRole('menu')).toBeNull();expect(nut).toHaveFocus();
});
