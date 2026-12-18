import {test,expect,vi,afterEach} from 'vitest';
import {render,screen,fireEvent,act} from '@testing-library/react';
import {AppSwitch,dieuHuong} from '../components/AppSwitch';
import * as trangThai from '../services/trangThai';
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals()});
test('tu_xa_khong_co_nut_van_hien_icon',()=>{
 vi.spyOn(trangThai,'laTaiMay').mockReturnValue(false);const {container}=render(<AppSwitch hienTai="autozalo" truocKhiDi={()=>{}}/>);
 expect(screen.queryByRole('button')).toBeNull();expect(container.querySelector('svg')).not.toBeNull();
});
test('nut_chuyen_app_la_icon_ung_dung',()=>{
 const {container}=render(<AppSwitch hienTai="autozalo" truocKhiDi={()=>{}}/>);
 const nut=screen.getByRole('button',{name:'Chuyển ứng dụng (đang ở AutoZalo)'});
 expect(nut).toHaveAttribute('aria-haspopup','menu');expect(nut.querySelector('svg')).not.toBeNull();expect(nut.querySelector('[data-vfx-icon-goc]')).not.toBeNull();
 expect(container.textContent).not.toContain('AutoZalo');
});
test('ba_muc_muc_hien_tai_co_dau_tick',()=>{
 render(<AppSwitch hienTai="autozalo" truocKhiDi={()=>{}}/>);
 fireEvent.click(screen.getByRole('button',{name:/AutoZalo/}));
 const muc=screen.getAllByRole('menuitemradio');expect(muc).toHaveLength(3);
 expect(muc[0]).toHaveAccessibleName('Product Planner');expect(muc[0]).toHaveAccessibleDescription('Danh mục · tồn kho · BOM');
 expect(muc[0]?.querySelector('svg')).not.toBeNull();expect(muc[0]?.querySelector('img')).toBeNull();
 expect(muc[1]).toHaveAccessibleName('FlowDeck');expect(muc[1]).toHaveAttribute('aria-checked','false');
 expect(muc[2]).toHaveAccessibleName('AutoZalo');expect(muc[2]).toHaveAccessibleDescription('Sự kiện Zalo · thống kê');
 expect(muc[2]).toHaveAttribute('aria-checked','true');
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
