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
