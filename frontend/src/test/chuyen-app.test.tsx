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
 const muc=screen.getAllByRole('menuitemradio');expect(muc).toHaveLength(3);
 expect(muc[0]).toHaveAccessibleName('Product Planner');expect(muc[0]).toHaveAttribute('aria-checked','true');
 expect(muc[1]).toHaveAccessibleName('FlowDeck');expect(muc[1]).toHaveAccessibleDescription('Workflow dạng node');expect(muc[1]).toHaveAttribute('aria-checked','false');
 expect(muc[2]).toHaveAccessibleName('AutoZalo');expect(muc[2]).toHaveAccessibleDescription('Sự kiện Zalo · thống kê');
 for(const m of muc)expect(m.querySelector('img,svg')).not.toBeNull();
 fireEvent.click(screen.getByRole('menuitemradio',{name:'AutoZalo'}));await act(async()=>{});
 expect(events).toEqual(['{"values":{"ui.app":"autozalo"}}','/autozalo/']);
});
test('nut_chuyen_app_la_icon_ung_dung',()=>{
 vi.spyOn(state,'laTaiMay').mockReturnValue(true);const {container}=render(<AppSwitch hienTai="planner" truocKhiDi={()=>{}}/>);
 const nut=screen.getByRole('button',{name:'Chuyển ứng dụng (đang ở Product Planner)'});
 expect(nut).toHaveAttribute('aria-haspopup','menu');expect(nut.querySelector('svg')).not.toBeNull();expect(nut.querySelector('[data-vfx-icon-goc]')).not.toBeNull();
 expect(nut.querySelector('img')).toBeNull();
 expect(container.textContent).not.toContain('Product Planner');
});
test('tu_xa_van_hien_icon_nhung_khong_bam_duoc',()=>{
 vi.spyOn(state,'laTaiMay').mockReturnValue(false);const {container}=render(<AppSwitch hienTai="planner" truocKhiDi={()=>{}}/>);
 expect(screen.queryByRole('button')).toBeNull();expect(container.querySelector('svg')).not.toBeNull();expect(container.querySelector('[data-vfx-icon-goc]')).not.toBeNull();
});
