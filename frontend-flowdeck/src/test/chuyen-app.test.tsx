import {test,expect,vi} from 'vitest';
import {render,screen,fireEvent,act} from '@testing-library/react';
import {AppSwitch,dieuHuong} from '../components/AppSwitch';
import {docTrangThai,luuTrangThai,KHOA} from '../services/trangThai';
test('json_hong_khong_vo_app',()=>{sessionStorage.setItem(KHOA,'{');expect(docTrangThai()).toBeNull()});
test('khoi_phuc_workflow_viewport_node_chon',()=>{
 const t={v:1 as const,workflowId:'a',viewport:{x:2,y:3,zoom:1.5},nodeChon:'n',bang:'log' as const};luuTrangThai(t);expect(docTrangThai()).toEqual(t);
});
test('doi_tu_luu_xong_moi_di',async()=>{
 let finish!:()=>void;const save=new Promise<void>(r=>{finish=r});const assign=vi.spyOn(dieuHuong,'assign').mockImplementation(()=>{});vi.stubGlobal('fetch',vi.fn(async()=>({ok:true,json:async()=>({})})));
 render(<AppSwitch hienTai="flowdeck" truocKhiDi={()=>save}/>);fireEvent.click(screen.getByRole('button',{name:/FlowDeck/}));fireEvent.click(screen.getByRole('menuitemradio',{name:/Product Planner/}));
 await act(async()=>{});expect(assign).not.toHaveBeenCalled();await act(async()=>finish());expect(assign).toHaveBeenCalledWith('/');assign.mockRestore();vi.unstubAllGlobals();
});
test('phim_esc_dong_menu',()=>{render(<AppSwitch hienTai="flowdeck" truocKhiDi={()=>{}}/>);fireEvent.click(screen.getByRole('button',{name:/FlowDeck/}));fireEvent.keyDown(screen.getByRole('menu'),{key:'Escape'});expect(screen.queryByRole('menu')).toBeNull()});
test('menu_nam_ngoai_thanh_cong_cu_va_mo_xuong_duoi_nut',()=>{
 // Thanh công cụ FlowDeck có overflow-y: hidden: menu nằm trong nó bị cắt và focus cuộn
 // thanh lên (trông như menu lộn ngược). Menu phải render ra body, fixed ngay dưới nút.
 render(<header style={{overflow:'hidden'}} data-testid="bar"><AppSwitch hienTai="flowdeck" truocKhiDi={()=>{}}/></header>);
 const nut=screen.getByRole('button',{name:/FlowDeck/});
 vi.spyOn(nut,'getBoundingClientRect').mockReturnValue({left:16,bottom:44,top:20,right:120,width:104,height:24,x:16,y:20,toJSON:()=>({})} as DOMRect);
 fireEvent.click(nut);
 const menu=screen.getByRole('menu');
 expect(screen.getByTestId('bar').contains(menu)).toBe(false);
 expect(menu.style.position).toBe('fixed');expect(menu.style.top).toBe('52px');expect(menu.style.left).toBe('16px');
 // Bấm vào mục trong menu (nằm ngoài khối nút) không bị coi là bấm ra ngoài.
 fireEvent.pointerDown(screen.getByRole('menuitemradio',{name:/Product Planner/}));
 expect(screen.queryByRole('menu')).not.toBeNull();
 fireEvent.pointerDown(document.body);expect(screen.queryByRole('menu')).toBeNull();
});
test('ba_muc_chon_autozalo',async()=>{
 const events:string[]=[];const assign=vi.spyOn(dieuHuong,'assign').mockImplementation(url=>{events.push(url)});
 vi.stubGlobal('fetch',vi.fn(async(_url:string,init:RequestInit)=>{events.push(String(init.body));return {ok:true,json:async()=>({})}}));
 render(<AppSwitch hienTai="flowdeck" truocKhiDi={()=>{}}/>);fireEvent.click(screen.getByRole('button',{name:/FlowDeck/}));
 const muc=screen.getAllByRole('menuitemradio');expect(muc).toHaveLength(3);
 expect(muc[0]).toHaveAccessibleName('Product Planner');expect(muc[0]).toHaveAccessibleDescription('Danh mục · tồn kho · BOM');expect(muc[0]).toHaveAttribute('aria-checked','false');
 expect(muc[0]?.querySelector('svg')).not.toBeNull();expect(muc[0]?.querySelector('img')).toBeNull();
 expect(muc[1]).toHaveAccessibleName('FlowDeck');expect(muc[1]).toHaveAttribute('aria-checked','true');
 expect(muc[2]).toHaveAccessibleName('AutoZalo');
 fireEvent.click(screen.getByRole('menuitemradio',{name:'AutoZalo'}));await act(async()=>{});
 expect(events).toEqual(['{"values":{"ui.app":"autozalo"}}','/autozalo/']);assign.mockRestore();vi.unstubAllGlobals();
});
test('nut_chuyen_app_la_icon_ung_dung',()=>{
 const {container}=render(<AppSwitch hienTai="flowdeck" truocKhiDi={()=>{}}/>);
 const nut=screen.getByRole('button',{name:'Chuyển ứng dụng (đang ở FlowDeck)'});
 expect(nut).toHaveAttribute('aria-haspopup','menu');expect(nut.querySelector('svg')).not.toBeNull();expect(nut.querySelector('[data-vfx-icon-goc]')).not.toBeNull();
 expect(container.textContent).not.toContain('FlowDeck');
});
